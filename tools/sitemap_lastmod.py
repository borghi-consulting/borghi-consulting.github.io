#!/usr/bin/env python3
"""NOT USED IN THE RELEASE FLOW since 2026-12-21: .github/workflows/update-sitemap.yml (tools/update_sitemap.py) maintains sitemap.xml. Do not run this while resolving merges: it rewrites every date.
Set every <lastmod> in sitemap.xml to the date of the last git commit that touched that page.
Usage: python3 tools/sitemap_lastmod.py [repo_root]   (needs full git history, not a shallow clone)
Commits listed in tools/lastmod_ignore.txt (meta-only bulk edits) are skipped. Run it before a release; it only rewrites dates, never URLs or priorities."""
import pathlib, re, subprocess, sys
root = pathlib.Path(sys.argv[1] if len(sys.argv) > 1 else '.').resolve()
sm = root / 'sitemap.xml'
text = sm.read_text()
def page(url):
    path = url.split('://', 1)[1].split('/', 1)[1].strip('/')
    return root / ('index.html' if path == '' else path + '.html')
ignore = {l.split()[0] for l in (root / 'tools' / 'lastmod_ignore.txt').read_text().splitlines() if l.strip() and not l.startswith('#')} if (root / 'tools' / 'lastmod_ignore.txt').exists() else set()
def last_commit_date(f):
    out = subprocess.run(['git', '-C', str(root), 'log', '--format=%H %cs', '--', f.name],
                         capture_output=True, text=True, check=True).stdout.splitlines()
    for line in out:
        h, d = line.split()
        if h not in ignore: return d
    return ''

def fix(m):
    url, old = m.group(1), m.group(2)
    f = page(url)
    if not f.exists(): sys.exit(f'no file for {url}')
    new = last_commit_date(f)
    if not new: sys.exit(f'no git history for {f.name} (shallow clone?)')
    if new != old: print(f'{url}: {old} -> {new}')
    return f'<loc>{url}</loc><lastmod>{new}</lastmod>'
new_text = re.sub(r'<loc>([^<]+)</loc><lastmod>([^<]+)</lastmod>', fix, text)
sm.write_text(new_text)
