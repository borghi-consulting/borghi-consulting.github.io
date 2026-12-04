#!/usr/bin/env python3
"""Rebuild the Naughty Seal collection page from nft-collection.json.

Reads  nft-collection.json  (cards, texts, image files, background colours).
Writes collection.html between the NFT-FACTS, NFT-CARDS and NFT-LD markers.
Standard library only. Run from the repository root:  python3 .github/scripts/build_collection.py
The page is static HTML on purpose: search engines and AI assistants read it without JavaScript.
"""
import json
import re
import sys
from html import escape
from pathlib import Path

ROOT = Path(__file__).resolve().parents[2]
SITE = "https://borghi-consulting.github.io"
WORDS = {1: "one", 2: "two", 3: "three", 4: "four", 5: "five", 6: "six", 7: "seven", 8: "eight", 9: "nine",
         10: "ten", 11: "eleven", 12: "twelve", 13: "thirteen", 14: "fourteen", 15: "fifteen", 16: "sixteen",
         17: "seventeen", 18: "eighteen", 19: "nineteen", 20: "twenty"}


def esc(s):
    return escape(s, quote=True)


def region(text, name, body):
    pat = re.compile(r"(<!--%s:START-->).*?(<!--%s:END-->)" % (name, name), re.S)
    if not pat.search(text):
        sys.exit("marker %s not found in collection.html" % name)
    return pat.sub(lambda m: m.group(1) + "\n" + body + "\n" + m.group(2), text)


def item_url(data, it):
    return "https://opensea.io/item/ethereum/%s/%d" % (data["contract"], it["token_id"])


def main():
    data = json.loads((ROOT / "nft-collection.json").read_text(encoding="utf-8"))
    items = data["items"]
    n = len(items)
    avail = int(data["available_per_character"])
    count_word = WORDS.get(n, str(n))

    facts = [
        ("Collection", esc(data["collection"]), "#seals", "See the seals"),
        ("Characters", str(n), "#seals", "Meet them"),
        ("Network", esc(data["chain"]), "glossary.html#term-ethereum-eth", "What is Ethereum?"),
        ("Edition", "Limited", "#nft-unique", "What this means"),
    ]
    facts_html = '<div class="nft-facts" role="group" aria-label="The collection at a glance">' + "".join(
        '<a class="nft-fact" href="%s"><span class="nf-k">%s</span><span class="nf-v">%s</span><span class="nf-go">%s <span aria-hidden="true">&rarr;</span></span></a>' % (href, k, v, go)
        for k, v, href, go in facts) + "</div>"

    cards = []
    for it in items:
        traits = "".join("<div><dt>%s</dt><dd>%s</dd></div>" % (esc(k), esc(v)) for k, v in it["traits"].items())
        lv = it.get("level")
        if lv:  # the card's strength: one little accessory icon per point
            traits = ('<div class="nft-level"><dt>%s</dt><dd><img src="%s" width="%d" height="%d" alt="%s: %d %s" loading="lazy" decoding="async"></dd></div>'
                      % (esc(lv["label"]), esc(lv["image"]), lv["width"], lv["height"], esc(lv["label"]), lv["count"], esc(lv["icon"]))) + traits
        tagline = '<p class="nft-tag">%s</p>' % esc(it["tagline"]) if it.get("tagline") else ""
        story = "".join("<p>%s</p>" % esc(p) for p in it["story"])
        url = esc(item_url(data, it))
        name = esc(it["name"])
        cards.append(
            '<article class="nft-card" id="%s" style="--c:%s">'
            '<div class="nft-tile"><img src="%s" width="%d" height="%d" alt="%s" loading="lazy" decoding="async"></div>'
            '<div class="nft-body"><h3>%s</h3>%s<dl class="nft-traits">%s</dl>'
            '<div class="nft-actions"><button type="button" class="nft-read" data-story="story-%s" aria-haspopup="dialog">Read the story</button>'
            '<a class="nft-link" href="%s" target="_blank" rel="noopener" aria-label="View %s on OpenSea (opens in a new tab)">View on OpenSea <span aria-hidden="true">&rarr;</span></a></div></div>'
            '<dialog class="nft-dialog" id="story-%s" aria-labelledby="story-%s-t" style="--c:%s"><div class="nft-dialog-in">'
            '<button type="button" class="nft-close" aria-label="Close the story">&times;</button>'
            '<h3 id="story-%s-t">%s</h3>%s<div class="nft-story">%s</div>'
            '<a class="nft-link" href="%s" target="_blank" rel="noopener" aria-label="View %s on OpenSea (opens in a new tab)">View on OpenSea <span aria-hidden="true">&rarr;</span></a>'
            '</div></dialog></article>'
            % (esc(it["slug"]), esc(it["bg"]), esc(it["image"]), it["width"], it["height"], esc(it["alt"]),
               name, tagline, traits, esc(it["slug"]), url, name,
               esc(it["slug"]), esc(it["slug"]), esc(it["bg"]), esc(it["slug"]), name, tagline, story, url, name))
    cards_html = '<div class="nft-grid">' + "".join(cards) + "</div>"

    page = "%s/collection.html" % SITE
    ld = {
        "@context": "https://schema.org",
        "@graph": [
            {"@type": "CollectionPage", "@id": page + "#page", "url": page,
             "name": "Naughty Seal: an NFT collection of cartoon seals | Uncrypto The Crypto™",
             "description": "Naughty Seal is an NFT collection of %s cartoon seals created by Borghi Consulting™ on Ethereum. Each seal has its own story and four traits." % count_word,
             "inLanguage": "en", "isPartOf": {"@id": SITE + "/#website"}, "publisher": {"@id": SITE + "/#org"},
             "breadcrumb": {"@id": page + "#breadcrumb"}, "mainEntity": {"@id": page + "#collection"}},
            {"@type": "BreadcrumbList", "@id": page + "#breadcrumb", "itemListElement": [
                {"@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/"},
                {"@type": "ListItem", "position": 2, "name": "Naughty Seal", "item": page}]},
            {"@type": "ItemList", "@id": page + "#collection", "name": data["collection"],
             "numberOfItems": n, "sameAs": data["url"],
             "itemListElement": [
                 {"@type": "ListItem", "position": i + 1, "item": {
                     "@type": "VisualArtwork", "@id": "%s#%s" % (page, it["slug"]), "name": it["name"],
                     "description": " ".join(([it["tagline"]] if it.get("tagline") else []) + it["story"][:1]),
                     "url": item_url(data, it), "image": "%s/%s" % (SITE, it["image"]), "creator": {"@id": SITE + "/#org"},
                     "artform": "Digital illustration"}}
                 for i, it in enumerate(items)]},
        ],
    }
    ld_html = '<script type="application/ld+json">\n%s\n</script>' % json.dumps(ld, ensure_ascii=False)

    f = ROOT / "collection.html"
    text = f.read_text(encoding="utf-8")
    text = region(text, "NFT-FACTS", facts_html)
    text = region(text, "NFT-CARDS", cards_html)
    text = region(text, "NFT-LD", ld_html)
    f.write_text(text, encoding="utf-8")
    print("collection.html rebuilt: %d cards" % n)


if __name__ == "__main__":
    main()
