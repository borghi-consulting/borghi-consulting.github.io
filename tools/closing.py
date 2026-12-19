#!/usr/bin/env python3
"""Single source of the closing block. Edit BLOCK here, then run:  python3 tools/closing.py
It rewrites the block between the <!-- closing --> markers on every page listed in PAGES."""
import pathlib, re, sys

PAGES = ['index', 'about', 'services', 'services_pricing', 'uncrypto_live_and_history', 'faq', 'tools',
         'collection', 'scenarios', 'insights', 'gain_loss_calculator',
         'what-does-diversification-mean-in-crypto', 'how-is-crypto-taxed-in-australia', 'what-happens-to-your-crypto-if-something-happens-to-you', 'why-would-a-bank-block-a-payment-to-a-crypto-exchange', 'how-can-you-tell-if-a-crypto-offer-is-a-scam', 'what-should-you-check-before-using-a-crypto-exchange', 'what-is-a-stablecoin-and-what-can-go-wrong', 'glossary']

BLOCK = '''<!-- closing: edit in tools/closing.py -->
<section class="nx" id="connect" aria-labelledby="connect-t"><div class="nx-in">
  <p class="nx-k">Your next step</p>
  <h2 id="connect-t">Start with the <em>Quick Check</em></h2>
  <p class="nx-l">About 2 minutes, free. It helps us understand who you are and what you are looking for, so we can point you to the right next step.</p>
  <p class="nx-cta"><a class="nx-b" href="/check">Take the 2-minute Quick Check</a></p>
  <p class="nx-m">Prefer to write? <a href="/contact">Send us a message</a></p>
  <p class="nx-f"><span>Follow along</span><a href="https://t.me/uncryptothecrypto" target="_blank" rel="noopener">Telegram channel</a><a href="https://www.facebook.com/share/g/14QjBqbLdYQ/" target="_blank" rel="noopener">Facebook group</a></p>
</div></section>
<!-- /closing -->'''

MARK = re.compile(r'<!-- closing:.*?<!-- /closing -->', re.S)

def main(root):
    for name in PAGES:
        f = root / (name + '.html')
        s = f.read_text()
        if not MARK.search(s):
            sys.exit(f'{f.name}: closing markers missing')
        f.write_text(MARK.sub(lambda m: BLOCK, s))
    print(f'closing block written to {len(PAGES)} pages')

if __name__ == '__main__':
    main(pathlib.Path(__file__).resolve().parent.parent)
