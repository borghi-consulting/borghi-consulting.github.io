# Borghi Consulting™ website

Source of **https://borghiconsulting.com**: Uncrypto The Crypto™ by Borghi Consulting™, independent crypto education and portfolio-structuring practice.

- Static site (HTML, CSS, JavaScript), no build step.
- Deployed automatically by Cloudflare Workers (static assets) on every push to `main`. Configuration: `wrangler.jsonc`, `_headers`, `_redirects`.
- Branches other than `main` get a preview at `https://<branch>-borghi-consulting.alessandro-borghi.workers.dev` (not indexed).
- `tools/verify.py` checks internal links and anchors before a release.
- "Send us a message" (`/contact`, `contact.html`, `contact.js`, `contact-form.js`) posts through `worker/index.js` to the Hive Manager message form: name, email, country (required, Quick Check list), mobile (dial code shown; the Hive Manager stores it as +<code>), message, consent (Privacy Act 1988 (Cth) + Privacy Policy link). 2026-12-16: Country added (HBM build .114, entry 153532503).
- The Quick Check (`/check`) is served by this site (`check.html`, `check.js`, `check-form.js`) and submits through `worker/index.js` to a Google Form. `tools/check_form_sync.mjs` (daily workflow) fails if the form and the page no longer match.

Only files the site serves (and the files that deploy it) belong in this repository. Everything else about the site, including internal documentation, working files and procedures, is kept in a private repository.

The content of this site is educational and is not financial advice.

## The funnel (do not add other calls to action)
- Every page offers only the Quick Check (`/check`) and "Send us a message" (`/contact`); channels: Telegram and the Facebook group. No WhatsApp links.
- The booking links (Alessandro, Giulia) appear only at the end of the Quick Check, as a pop-up for a qualified result.
  `worker/qualify.js` decides it and must match the Hive Manager scoring (parity test in the Hive Manager repository: `tests/site_qualify_parity.test.cjs`).
- The closing block of each page comes from one file: edit `tools/closing.py`, run it, never edit the block in a page.
- `python3 tools/verify.py .` must report `funnel errors: 0`.

## Quick Check mirror (read before touching `/check`)
The site is a MIRROR of the Google Form "Make Crypto Make Sense™ - Quick Check", and the form feeds the Hive Manager (HBM). The site posts to the form by entry id and sends the exact labels; it never decides what the form or HBM decide.
- Never touch the Google Form and never run "Create or update Quick Check form" in HBM: it recreates the questions and breaks the entry ids. The form is edited in place; every question keeps its entry id.
- Source of truth for wording: `QC` / `QC_CHOICES` in `hive-beehive-manager-gas/30_Lead_Qualification.gs`. Old labels HBM still reads (`QC_LEGACY`) must never be sent.
- Wording uses "crypto"; never "invest", "buy", "sell", "predict". Education, never advice.
- **Before every commit** (enable once per clone: `git config core.hooksPath tools/hooks`): `tools/hooks/pre-commit` runs a syntax check, `node tools/check_lists_vs_hbm.mjs` (every option list, grid row and title in `check-form.js` against HBM, character for character; the lists are read from HBM, never retyped) and HBM's `tests/site_qualify_parity.test.cjs`. Set `HBM_DIR` if the HBM repo is not next to this one. The live form comparison `tools/check_form_sync.mjs` runs daily in `.github/workflows/check-quiz.yml`.
- Booking pop-up (`worker/qualify.js`): every partner gets `book = true`; customers get it when HBM would give "ICP - Customer Profile". The site shows no fit label next to a result. If one is ever added, use HBM's rule: next to "To Qualify" only "Moderate Fit" (a genuine fit of 3 with every answer given) or "Pending Assessment"; never "Strong Fit", "Perfect Match", "Low Fit" or "Not a Fit".
- Entry ids (31): the 30 of `claude/quick-check-form-baseline-2026-12-14.md` plus `1225389983` (optional partner question).

### Change history
- **2026-12-14, Quick Check re-aligned with the form and HBM build 2026-12-14.113.** Channel list now 15 options; profile option 5 "None of the above describes me right now"; profession "Other" replaced by "Insurance or wealth adviser" (no real estate agent); role "Other" replaced by "I work in the practice as an employee or contractor"; the three income questions lose "Prefer not to say" (savings levels keep it); help text under income and savings "A rough feel is enough."; "Crypto" in the three assets lists; trigger question "What brings you here now?" with the two crypto-holder options; grid rows 2 and 3 renamed; new optional partner question (shown after the licence question, can be skipped); Worker: partners always `book = true`. New test `tools/check_lists_vs_hbm.mjs` and `tools/hooks/pre-commit`. Cache-busting version of `check.js` / `check-form.js` is now `20261214a`.
  Checked: 31/31 questions (id, title, options, required) identical to the live form; list test 24/24; parity 60,000 answer sets, 0 mismatches.
- **Rollback:** branch `backup-main-2026-12-14-pre-quickcheck-mirror` = `main` before this change (`e6fd94a`). To return: `git revert <merge commit>` on `main` (or restore the three files `check-form.js`, `check.js`, `worker/qualify.js`, plus `check.html`, from that branch). Rolling back the site alone leaves it out of step with the form: the daily sync check will then fail until the form or the site is aligned again.


## Site navigation and motion (done in pieces, 14 Dec 2026)
Plan agreed with the owner: (1) navigation fixes, (2) coherence fixes (info icons, old graphics, glossary focus ring), (3) one motion system applied by default to every section (sober and uniform, not static; no new libraries), (4) table hover / highlight, (5) Quick Check start screen. Each piece is its own commit.
- **Piece 1, navigation (`site-nav.js?v=20261214b`).** The mega menu is closed whenever the browser shows the page again (`pageshow`): before, Back returned to the page with the menu still open. The page index ("How we work", "The system" ...) and the Top button scroll in place and replace the address (`history.replaceState`) instead of adding history entries, so the browser's Back button leaves the page in one step; the "Back" pill (previous place on the same page) is unchanged. Modified clicks (ctrl / cmd / shift / middle) and the skip link are left to the browser.
  Test: `JSDOM=<path to jsdom/lib/api.js> node tools/test_nav.mjs .` (14 checks on services, faq, index; the same test fails 8 checks on the previous `site-nav.js`). Not covered: real Safari back/forward cache behaviour (check by hand: open the menu, tap a link, press Back).
  Rollback: branch `backup-main-2026-12-14-pre-nav-fixes` = `main` before piece 1 (`faf0b12`); or `git revert <commit>`.
- Pricing / Stripe idea parked: see the Project note `claude/note-prezzi-fine-quiz-2026-12-14.md`.
- **Piece 2a, "How the system fits together" (`services.html`, section `#hive-system`).** Same text, new arrangement: the Risk Ladder and the Flow Routes are now two full-width layers (before: two columns of very different length with a large empty area under Flow Routes). Inside the Risk Ladder the six zones sit on two columns, and "Severity setting" and "Pre-set responses" sit side by side; the two routing maps sit side by side. Below 820 px everything stacks as before. At 560 px and below the five Hive Shield steps show the number beside the text (about 65 px per step instead of 95). Section height: 820 px wide 2431 -> 2231 px, 390 px wide 3877 -> 3812 px; at 1440 px it is about the same (1897 -> 1916 px) but without the dead space.
  Checked: visible text of the section identical to `main` (4051 characters), div balance 0, no horizontal overflow at 390 / 820 / 1024 / 1440 px, navigation test 14/14, `tools/verify.py` funnel errors 0 (its 40 "missing anchor" lines for search-index terms are the same on `main`: not caused by this change; to be looked at separately).
  Rollback: `git revert <commit>` (or branch `backup-main-2026-12-14-pre-nav-fixes` for everything of this plan).


### Piece 2b-1 (14 Dec 2026): info icons everywhere in "The system"
- Cause of the "i" only on FLOW Block: `terms.js` marks a term only on its first mention per page, and the Hive Black Zone™ was not in its list.
- Fix: Hive Black Zone™ added to `terms.js` (same text as the glossary); `data-tm-all` on the zones list and on both five-block diagrams (every name gets its "i"); Block names inside zone sentences are left plain (`notm`). `terms.js` cache-bust `20261214b` on 16 pages.
- Rollback: branch `backup-main-2026-12-14-pre-nav-fixes` or revert this commit.

### 2026-12-17: founders order in photos
- Names on the site read "Alessandro & Giulia"; two images showed Giulia first. `about.html` hero now uses `about-founders-v2.webp` (same two portraits, halves swapped: Alessandro left). The joint photo on the home page is unchanged (not mirrored); its caption and bee icons now read Giulia then Alessandro.
- Rollback: `git revert` this commit.

### 2026-12-17: events pages (branch `events-page`, not on `main` yet)
- New pages `events.html` and `crypto-and-your-family.html` (first free online workshop, 4 February 2027, registration on Humanitix). "Events" added to the footer and to the "Work with us" menu; sitemap and `llms.txt` updated.
- Poster files: `event-crypto-and-your-family-v3.webp` and `event-crypto-and-your-family-og-v3.jpg` (same artwork as the Humanitix banner).
- Publish only after the Humanitix event is published: until then the registration buttons point to a draft.
- Rollback: before merge, delete the branch; after merge, `git revert` the merge commit.

### 2026-12-19: audit follow-up (cache, social tags, CI)
- Source: external audit of 19 Dec 2026, checked point by point against the files before acting. Dropped on purpose: SearchAction (Google removed the sitelinks search box on 21 Nov 2024); a canonical/OG on `404.html` (it is `noindex` by design); any change to `services_pricing.html` (it stays `noindex`, unlinked and out of the sitemap, prices are parked).
- `_headers`: `/search-index.json` now has `max-age=300, stale-while-revalidate=3600`. The file was already revalidated with ETag (304), so the gain is one skipped round trip per visit.
- `ask-hive.js`: fetch uses the normal HTTP cache (was `cache: 'no-cache'`). Versions bumped: `ask-hive.js?v=20261219a` (in `site-nav.js`) and `site-nav.js?v=20261219a` (every page).
- Twitter card tags added to `check.html` and `contact.html`; `twitter:title` and `twitter:description` added to `scenarios.html`, `collection.html`, `insights.html`.
- `tools/verify.py`: glossary `#term-` anchors are no longer reported (ids are generated in the browser); new head checks (title, description, lang, canonical, Open Graph, Twitter card, img alt); guard rule for `services_pricing`; exit code 1 on any problem.
- New workflow `.github/workflows/verify-site.yml`: runs `verify.py` on push, pull request and manually. Warn-only for now (`continue-on-error: true`); remove that line to make it blocking.
- Not done (optional, not asked): font preloads, `fetchpriority`/lazy images, `color-scheme`, apple-touch-icon 180x180 (needs the logo source).
- Rollback: tag `backup-2026-12-19-pre-audit` = branch state before this change. `git revert <commit>`, or restore the single files from the tag.

### 2026-12-19: home meta description
- `index.html`: the description repeated "Take the 2-minute Quick Check" twice (198 characters). The repeat is removed; nothing else in the sentence changed (wording is the owner's).
- Rollback: `git revert <commit>`; branch `backup-main-2026-12-19-pre-phase1-2` = `main` before this change.

### 2026-12-19: sitemap lastmod from git, security.txt
- New `tools/sitemap_lastmod.py`: sets every `<lastmod>` in `sitemap.xml` to the date of the last git commit that touched that page (needs full history). `tools/lastmod_ignore.txt` lists meta-only bulk commits to skip (978c830, Twitter cards). Run `python3 tools/sitemap_lastmod.py .` before a release. First run: 17 of 18 dates were 2026-12-11, now they follow the real edits (home 19 Dec, /check 19 Dec).
- New `/.well-known/security.txt` (RFC 9116): contact admin@borghiconsulting.com, Expires 2027-12-19. Renew the Expires line every year (calendar reminder).
- Rollback: branch `backup-main-2026-12-19-pre-phase1b` = `main` before this change; `git revert <commit>`.

### 2026-12-19: Quick Check funnel events (Microsoft Clarity)
- `check.js?v=20261219a`: `track()` sends `clarity("event", name)` and `tag()` sends `clarity("set", key, value)`. Both do nothing unless Clarity is loaded, and `site-nav.js` loads it only after the Statistics opt-in. Events carry no answers.
- Events: `qc_start` (Start pressed), `qc_screen_01` ... `qc_screen_NN` (screen reached, once per visit), `qc_consent_screen`, `qc_complete`, `qc_booking_offered`, `qc_submit_error`. Custom tag `qc_last_question` = key of the last question reached (the drop-off point). Screen numbers differ by path; the tag gives the question.
- Source: Microsoft Clarity API page (event and set calls; no documented limits), read 19 Dec 2026.
- Checked: `node --check`, `tools/verify.py` (0 problems), `tools/check_lists_vs_hbm.mjs` (24 lists identical, HBM d58c3a6). Answers, entry ids and the Worker are untouched.
- Rollback: branch `backup-main-2026-12-19-pre-phase1-2` = `main` before this change (978c830). `git revert <commit>`, or restore `check.js` and the version in `check.html`.
