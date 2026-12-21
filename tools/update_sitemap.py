#!/usr/bin/env python3
"""Keep sitemap.xml in step with the pages, without anybody editing it by hand.
Run by .github/workflows/update-sitemap.yml after every push to main that changes a page.
Usage: python3 tools/update_sitemap.py [repo_root] [--since <commit>] [--dry-run]   (needs full git history, not a shallow clone)

1. A root-level *.html page that is indexable and not in the sitemap is added right after the /insights entry, newest first.
   priority = 0.8 for pages with Article JSON-LD, 0.5 for the rest (existing priorities are never overwritten).
2. An existing lastmod only ever moves FORWARD, and only for a page that really changed.
Dates: with --since <commit> (what the workflow passes) a page counts as changed when the push touched its file, and its date is TODAY in Perth time
(the day it reached main, not the day the draft was written). Without --since the date is the last commit that touched the page
(tools/lastmod_ignore.txt lists meta-only bulk commits to skip). Set SITEMAP_TODAY=YYYY-MM-DD to override today (tests).
Safety: if more than MAX_BUMPS existing pages would get a new date in one run (a bulk edit), no existing date is touched, new pages are still added.
Existing URLs, priorities and order are never changed. Pages with noindex and 404.html are never added.

Why: every weekly blog branch used to edit sitemap.xml at the same spot (insights lastmod plus a new line), so each merge to main made the other branches conflict.
Branches must NOT touch sitemap.xml any more. This script is the only writer."""
import datetime, os, pathlib, re, subprocess, sys

MAX_BUMPS = 5
BASE = 'https://borghiconsulting.com/'
argv = sys.argv[1:]
dry = '--dry-run' in argv
since = None
if '--since' in argv:
    i = argv.index('--since'); since = argv[i + 1] if i + 1 < len(argv) else None
    del argv[i:i + 2]
args = [a for a in argv if not a.startswith('--')]
root = pathlib.Path(args[0] if args else '.').resolve()
sm = root / 'sitemap.xml'
text = sm.read_text()

def git(*a):
    return subprocess.run(['git', '-C', str(root), *a], capture_output=True, text=True)

if since and (set(since) <= {'0'} or git('cat-file', '-e', since + '^{commit}').returncode != 0):
    print(f'--since {since[:8]} is not usable here, falling back to commit dates'); since = None
try:
    from zoneinfo import ZoneInfo
    today = os.environ.get('SITEMAP_TODAY') or datetime.datetime.now(ZoneInfo('Australia/Perth')).date().isoformat()
except Exception:
    today = os.environ.get('SITEMAP_TODAY') or datetime.date.today().isoformat()
touched = set(git('diff', '--name-only', since, 'HEAD', '--', '*.html').stdout.split()) if since else set()

ign_file = root / 'tools' / 'lastmod_ignore.txt'
ignore = {l.split()[0] for l in ign_file.read_text().splitlines() if l.strip() and not l.startswith('#')} if ign_file.exists() else set()

def last_commit_date(name):
    for line in git('log', '--format=%H %cs', '--', name).stdout.splitlines():
        h, d = line.split()
        if h not in ignore: return d
    return ''

def new_date(name):
    if since: return today if name in touched else ''
    return last_commit_date(name)

def url_of(f):
    return BASE if f.name == 'index.html' else BASE + f.stem

def indexable(f):
    if f.name == '404.html': return False
    head = f.read_text(errors='ignore')[:20000]
    m = re.search(r'<meta[^>]+name=["\']robots["\'][^>]*>', head, re.I)
    return not (m and 'noindex' in m.group(0).lower())

def is_article(f):
    return bool(re.search(r'"@type"\s*:\s*"Article"', f.read_text(errors='ignore')))

known = set(re.findall(r'<loc>([^<]+)</loc>', text))
changes = []

# 2. existing lastmod: forward only, and not for a bulk edit
bumps = {}
for m in re.finditer(r'<url><loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>', text):
    url, old = m.group(1), m.group(2)
    f = root / ('index.html' if url == BASE else url[len(BASE):] + '.html')
    if not f.exists(): continue
    d = new_date(f.name)
    if d and d > old: bumps[url] = (old, d)
if len(bumps) > MAX_BUMPS:
    print(f'{len(bumps)} existing pages would get a new date (more than {MAX_BUMPS}): looks like a bulk edit, existing dates left untouched')
    bumps = {}
def bump(m):
    url = m.group(1)
    if url not in bumps: return m.group(0)
    old, d = bumps[url]
    changes.append(f'lastmod {url}: {old} -> {d}')
    return m.group(0).replace(f'<lastmod>{old}</lastmod>', f'<lastmod>{d}</lastmod>')
text = re.sub(r'<url><loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>.*?</url>', bump, text)

# 1. new pages
new_entries = []
for f in sorted(root.glob('*.html')):
    url = url_of(f)
    if url in known or not indexable(f): continue
    d = today if since else last_commit_date(f.name)
    if not d: sys.exit(f'no git history for {f.name} (shallow clone?)')
    new_entries.append((d, f.name, f'  <url><loc>{url}</loc><lastmod>{d}</lastmod><priority>{"0.8" if is_article(f) else "0.5"}</priority></url>'))
    changes.append(f'add {url} ({d})')
new_entries.sort(key=lambda e: (e[0], e[1]), reverse=True)
if new_entries:
    block = '\n'.join(e[2] for e in new_entries) + '\n'
    m = re.search(r'^.*<loc>' + re.escape(BASE + 'insights') + r'</loc>.*\n', text, re.M)
    pos = m.end() if m else text.index('</urlset>')
    text = text[:pos] + block + text[pos:]

print('\n'.join(changes) if changes else 'sitemap.xml already up to date')
if changes and not dry: sm.write_text(text)
