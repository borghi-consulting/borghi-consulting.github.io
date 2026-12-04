"""Builds search-index.json for "Ask the hive" from the published pages.
Run from the repo folder:  python3 build_search_index.py [repo_dir]
Entries: glossary terms, FAQ answers, page sections and pages, each with its exact link."""
import html, json, re, sys, os

ROOT = sys.argv[1] if len(sys.argv) > 1 else '.'
PAGES = {  # page -> label shown in answers (services_pricing.html is unlisted: left out)
    'index.html': 'Home', 'faq.html': 'Questions', 'collection.html': 'Naughty Seal', 'services.html': 'Services', 'scenarios.html': 'Scenarios', 'insights.html': 'Insights',
    'tools.html': 'Free tools', 'about.html': 'About', 'uncrypto_live_and_history.html': 'Live converter',
    'gain_loss_calculator.html': 'Gain / Loss calculator', 'glossary.html': 'Glossary',
    'what-does-diversification-mean-in-crypto.html': 'Guide: diversification',
    'terms_UtC.html': 'Terms: Uncrypto The Crypto™', 'terms_MtM.html': 'Terms: Managing The Management™',
}
def url(page):  # clean URLs: about.html -> about, index.html -> /
    return '/' if page == 'index.html' else page[:-5]


SKIP_IDS = {'top', 'main', 'ask', 'toc', 'glossary-tools'}


def text(fragment):
    fragment = re.sub(r'<(script|style|nav|svg|template)\b.*?</\1>', ' ', fragment, flags=re.S | re.I)
    fragment = re.sub(r'<!--.*?-->', ' ', fragment, flags=re.S)
    t = re.sub(r'\s+', ' ', html.unescape(re.sub(r'<[^>]+>', ' ', fragment))).strip()
    return re.sub(r'\s+([,.;:?!])', r'\1', t)


def snippet(t, n=300):
    if len(t) <= n:
        return t
    cut = t[:n]
    end = max(cut.rfind('. '), cut.rfind('? '), cut.rfind('! '))
    return (cut[:end + 1] if end > 120 else cut.rsplit(' ', 1)[0] + '…').strip()


def slug(name):
    return re.sub(r'^-+|-+$', '', re.sub(r'[^a-z0-9]+', '-', re.sub(r'[™®]', '', name.lower())))


entries = []

# glossary terms (from the page's own data, so links always match)
g = open(os.path.join(ROOT, 'glossary.html'), encoding='utf-8').read()
js = [m for m in re.findall(r'<script(?![^>]*ld\+json)[^>]*>(.*?)</script>', g, re.S) if 'const terms' in m][0]
arr = js[js.find('const terms = [') + len('const terms = '):]
arr = arr[:arr.find('\n];') + 3]
for line in arr.strip()[1:-1].strip().split('\n'):
    line = line.strip().rstrip(',')
    if not line.startswith('{'):
        continue
    obj = json.loads(re.sub(r'([{,]\s*)(letter|name|tag|def|note): ', r'\1"\2": ', line))
    note = obj.get('note') or ''
    entries.append({'t': 'term', 'ti': obj['name'], 'x': obj['def'] + (' ' + note if note else ''), 'u': 'glossary#term-' + slug(obj['name']), 'p': 'Glossary', 'g': obj['tag']})

for page, label in PAGES.items():
    s = open(os.path.join(ROOT, page), encoding='utf-8').read()
    main = re.sub(r'<!--.*?-->', ' ', s[s.find('<body'):], flags=re.S)  # commented-out sections are not live
    # FAQ answers
    for fid, q, a in re.findall(r'<details class="faq-item" id="([^"]+)"><summary><h3>(.*?)</h3></summary>(.*?)</details>', main, re.S):
        a = re.sub(r'(\s*<a [^>]*>[^<]*</a>\.?\s*)+(</p>)?\s*(</div>)?\s*$', '', a.strip())   # drop the closing "Read more" style links
        entries.append({'t': 'faq', 'ti': text(q), 'x': text(a), 'u': ('/#' + fid) if page == 'index.html' else f'{url(page)}#{fid}', 'p': label})
    # sections with an id and a heading
    for m in re.finditer(r'<(section|div)\b[^>]*\bid="([^"]+)"[^>]*>', main):
        sid = m.group(2)
        if sid in SKIP_IDS or sid.startswith(('faq-', 'term-', 'scenario-1-', 'scenario-2-', 'scenario-3-', 'letter-')):
            continue
        start = m.end()
        nxt = re.search(r'<(section|div)\b[^>]*\bclass="[^"]*\b(section|legal-section|part-header)\b[^"]*"[^>]*\bid="', main[start:])
        body = main[start:start + (nxt.start() if nxt else 20000)]
        h = re.search(r'<h[23][^>]*>(.*?)</h[23]>', body, re.S)
        if not h:
            continue
        title = text(h.group(1))
        eyebrow = re.search(r'class="eyebrow">(.*?)</span>', body[:600], re.S)
        rest = text(body[h.end():])
        if len(rest) < 40:
            continue
        entries.append({'t': 'section', 'ti': title, 'x': snippet(rest), 'u': ('/#' + sid) if page == 'index.html' else f'{url(page)}#{sid}', 'p': label, 'k': text(eyebrow.group(1)) if eyebrow else ''})
    # the page itself
    t = re.search(r'<title>(.*?)</title>', s, re.S)
    dsc = re.search(r'<meta name="description" content="([^"]*)"', s)
    entries.append({'t': 'page', 'ti': text(t.group(1)).split(' | ')[0], 'x': html.unescape(dsc.group(1)) if dsc else '', 'u': url(page), 'p': label})

# drop duplicates by link, keep the first (terms and FAQ before sections)
seen, out = set(), []
for e in entries:
    if e['u'] in seen:
        continue
    seen.add(e['u'])
    out.append(e)

with open(os.path.join(ROOT, 'search-index.json'), 'w', encoding='utf-8') as f:
    json.dump({'v': 1, 'entries': out}, f, ensure_ascii=False, separators=(',', ':'))
counts = {}
for e in out:
    counts[e['t']] = counts.get(e['t'], 0) + 1
print('search-index.json:', len(out), 'entries', counts, os.path.getsize(os.path.join(ROOT, 'search-index.json')) // 1024, 'KB')
