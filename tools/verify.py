import re, json, pathlib, html, sys
sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent)); sys.dont_write_bytecode = True
root = pathlib.Path(sys.argv[1]); pages = {p.stem: p for p in root.glob('*.html')}
ids = {k: set(re.findall(r'\bid="([^"]+)"', v.read_text())) for k, v in pages.items()}
errs = []
def resolve(u, cur):
    u = html.unescape(u)
    if re.match(r'^(https?:|mailto:|tel:|javascript:|data:)', u):
        m = re.match(r'https://borghiconsulting\.com(/[^"#?]*)?(#.*)?', u)
        if not m: return
        path, frag = (m.group(1) or '/'), m.group(2)
    else:
        path, _, frag = u.partition('#'); frag = '#' + frag if frag else None
        path = path.split('?')[0]
    if path in ('', None): name = cur
    elif path in ('/', './'): name = 'index'
    else:
        p = path.lstrip('/').lstrip('./')
        if (root / p).is_file(): return
        if p.endswith('.html'): errs.append((cur, u, 'still .html')); return
        name = p
    if name not in pages: errs.append((cur, u, 'missing page')); return
    # Glossary term ids (#term-...) are generated in the browser from glossary.html's data, so they are not in the HTML.
    if name == 'glossary' and frag and frag.startswith('#term-'): return
    if frag and len(frag) > 1 and frag[1:] not in ids[name]: errs.append((cur, u, 'missing anchor'))
for k, v in pages.items():
    s = v.read_text()
    body = re.sub(r'<script\b[^>]*>.*?</script>', '', s, flags=re.S)
    for u in re.findall(r'\b(?:href|src)="([^"]+)"', body): resolve(u, k)
    if len(re.findall(r'<h1\b', s)) != 1: errs.append((k, 'h1 count', len(re.findall(r'<h1\b', s))))
    d = [i for i in re.findall(r'\bid="([^"]+)"', s)]; dup = {i for i in d if d.count(i) > 1}
    if dup: errs.append((k, 'dup ids', dup))
    for j in re.findall(r'<script type="application/ld\+json">(.*?)</script>', s, re.S):
        try: json.loads(j)
        except Exception as e: errs.append((k, 'jsonld', str(e)))
        for u in re.findall(r"https://borghiconsulting\.com[^\"#]*", j): resolve(u, k)
    for tag in ('div', 'section', 'main', 'ul', 'a', 'details', 'nav', 'footer', 'header'):
        o, c = len(re.findall(r'<%s\b' % tag, body)), len(re.findall(r'</%s>' % tag, body))
        if o != c: errs.append((k, 'unbalanced', tag, o, c))
for u in re.findall(r'<loc>([^<]+)</loc>', (root/'sitemap.xml').read_text()): resolve(u, 'sitemap')
for u in re.findall(r'https://borghiconsulting\.com[^)\s]*', (root/'llms.txt').read_text()): resolve(u, 'llms')
for e in json.loads((root/'search-index.json').read_text())['entries']: resolve(e['u'], 'search-index')
for u in re.findall(r"'((?:/|[a-z_A-Z-]+)(?:#[\w-]+)?)'", (root/'ask-hive.js').read_text()):
    if u.split('#')[0] in pages or u.startswith('/'): resolve(u, 'ask-hive')
print('errors:', len(errs)); [print(e) for e in errs[:40]]

# Funnel rule: the booking links are offered only at the end of the Quick Check; no WhatsApp.
funnel = []
for f in list(root.glob('*.html')) + list(root.glob('*.js')) + [root / 'llms.txt']:
    if f.name == 'check.js' or f.name.startswith('terms'): continue
    t = f.read_text()
    funnel += [(f.name, w) for w in ('calendar.app.google', 'whatsapp.com') if w in t]
for n in __import__('closing').PAGES:
    if (__import__('closing').BLOCK) not in (root / (n + '.html')).read_text(): funnel.append((n, 'closing block differs from tools/closing.py'))
print('funnel errors:', len(funnel)); [print(e) for e in funnel]

# Blog bylines: Olga and Julian are pen names, so any article carrying their byline must disclose it
# and must not describe them as a Person in structured data.
pen = []
for k, v in pages.items():
    s = v.read_text()
    for name in ('Olga Kristiansen-Williams', 'Julian Conti'):
        if re.search(r'class="art-meta">[^<]*By ' + name, s):
            if name + ' is an editorial pen name of Borghi Consulting' not in s: pen.append((k, name, 'pen-name line missing'))
            if re.search(r'"@type": ?"Person",[^}]*"name": ?"' + name, s): pen.append((k, name, 'Person schema not allowed'))
print('byline errors:', len(pen)); [print(e) for e in pen]

# Head and asset rules for every page. services_pricing.html is deliberately private: noindex, not linked, not in the sitemap
# (prices are parked, see the project note of 14 Dec 2026). Do not "fix" it with a canonical, a link or a sitemap entry.
head = []
private = {'services_pricing'}
sitemap = (root / 'sitemap.xml').read_text()
titles = {}
for k, v in pages.items():
    s = v.read_text()
    robots = re.search(r'<meta name="robots" content="([^"]*)"', s)
    noindex = bool(robots and 'noindex' in robots.group(1))
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    if not t: head.append((k, 'no title'))
    elif t.group(1).strip() in titles: head.append((k, 'duplicate title with', titles[t.group(1).strip()]))
    else: titles[t.group(1).strip()] = k
    if not re.search(r'<meta name="description" content="[^"]+"', s): head.append((k, 'no meta description'))
    if not re.search(r'<html[^>]*\blang="en"', s): head.append((k, 'html lang is not en'))
    for img in re.findall(r'<img\b[^>]*>', s):
        if not re.search(r'\balt="', img): head.append((k, 'img without alt', img[:60]))
    if k in private:
        if not noindex: head.append((k, 'must stay noindex'))
        if '/' + k in sitemap or k + '.html' in sitemap: head.append((k, 'must stay out of the sitemap'))
        for o, ov in pages.items():
            if o != k and re.search(r'href="/?' + k + r'(\.html)?["#?]', ov.read_text()): head.append((o, 'links to private page', k))
        continue
    if noindex: continue
    if not re.search(r'<link rel="canonical" href="https://borghiconsulting\.com[^"]*"', s): head.append((k, 'no canonical'))
    for p in ('og:title', 'og:description', 'og:image', 'og:url'):
        if 'property="%s"' % p not in s: head.append((k, 'missing', p))
    for p in ('twitter:card', 'twitter:image', 'twitter:title', 'twitter:description'):
        if 'name="%s"' % p not in s: head.append((k, 'missing', p))
print('head errors:', len(head)); [print(e) for e in head]

# Exit code: lets a CI job fail (or warn) when anything above is wrong.
total = len(errs) + len(funnel) + len(pen) + len(head)
print('TOTAL problems:', total)
sys.exit(1 if total else 0)
