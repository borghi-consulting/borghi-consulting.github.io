#!/usr/bin/env python3
"""Keep sitemap.xml in step with the pages, without anybody editing it by hand.
Run by .github/workflows/update-sitemap.yml after every push to main that changes a page. Usage: python3 tools/update_sitemap.py [repo_root] [--dry-run]
(needs full git history, not a shallow clone)

1. A root-level *.html page that is indexable and not in the sitemap is added right after the /insights entry, newest first.
   lastmod = date of the last commit that touched the page. priority = 0.8 for pages with Article JSON-LD, 0.5 for the rest (change it by hand if needed: it is never overwritten).
2. An existing lastmod only ever moves FORWARD, to the date of the last commit that touched that page. Dates never go back and unchanged pages are never rewritten.
   Commits listed in tools/lastmod_ignore.txt (meta-only bulk edits) are skipped.
Existing URLs, priorities and order are never changed. Pages with noindex and 404.html are never added.

Why: every weekly blog branch used to edit sitemap.xml at the same spot (insights lastmod plus a new line), so each merge to main made the other branches conflict.
Branches must NOT touch sitemap.xml any more. This script is the only writer."""
import pathlib, re, subprocess, sys

BASE = 'https://borghiconsulting.com/'
args = [a for a in sys.argv[1:] if not a.startswith('--')]
dry = '--dry-run' in sys.argv
root = pathlib.Path(args[0] if args else '.').resolve()
sm = root / 'sitemap.xml'
text = sm.read_text()

ign_file = root / 'tools' / 'lastmod_ignore.txt'
ignore = {l.split()[0] for l in ign_file.read_text().splitlines() if l.strip() and not l.startswith('#')} if ign_file.exists() else set()

def last_commit_date(name):
    out = subprocess.run(['git', '-C', str(root), 'log', '--format=%H %cs', '--', name],
                         capture_output=True, text=True, check=True).stdout.splitlines()
    for line in out:
        h, d = line.split()
        if h not in ignore: return d
    return ''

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

# 2. existing lastmod: forward only
def bump(m):
    url, old = m.group(1), m.group(2)
    f = root / ('index.html' if url == BASE else url[len(BASE):] + '.html')
    if not f.exists(): return m.group(0)
    new = last_commit_date(f.name)
    if new and new > old:
        changes.append(f'lastmod {url}: {old} -> {new}')
        return m.group(0).replace(f'<lastmod>{old}</lastmod>', f'<lastmod>{new}</lastmod>')
    return m.group(0)
text = re.sub(r'<url><loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>.*?</url>', bump, text)

# 1. new pages
new_entries = []
for f in sorted(root.glob('*.html')):
    url = url_of(f)
    if url in known or not indexable(f): continue
    d = last_commit_date(f.name)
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
