# Borghi Consulting™ website

Source of **https://borghiconsulting.com**: Uncrypto The Crypto™ by Borghi Consulting™, independent crypto education and portfolio-structuring practice.

- Static site (HTML, CSS, JavaScript), no build step.
- Deployed automatically by Cloudflare Workers (static assets) on every push to `main`. Configuration: `wrangler.jsonc`, `_headers`, `_redirects`.
- Branches other than `main` get a preview at `https://<branch>-borghi-consulting.alessandro-borghi.workers.dev` (not indexed).
- `tools/verify.py` checks internal links and anchors before a release.
- The Quick Check (`/check`) is served by this site (`check.html`, `check.js`, `check-form.js`) and submits through `worker/index.js` to a Google Form. `tools/check_form_sync.mjs` (daily workflow) fails if the form and the page no longer match.

Only files the site serves (and the files that deploy it) belong in this repository. Everything else about the site, including internal documentation, working files and procedures, is kept in a private repository.

The content of this site is educational and is not financial advice.

## The funnel (do not add other calls to action)
- Every page offers only the Quick Check (`/check`) and "Send us a message" (`/contact`); channels: Telegram and the Facebook group. No WhatsApp links.
- The booking links (Alessandro, Giulia) appear only at the end of the Quick Check, as a pop-up for a qualified result.
  `worker/qualify.js` decides it and must match the Hive Manager scoring (parity test in the Hive Manager repository: `tests/site_qualify_parity.test.cjs`).
- The closing block of each page comes from one file: edit `tools/closing.py`, run it, never edit the block in a page.
- `python3 tools/verify.py .` must report `funnel errors: 0`.

