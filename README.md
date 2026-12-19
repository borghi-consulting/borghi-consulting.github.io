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

### 2026-12-19: home, reviews moved up and a second Quick Check button (branch `home-front-door-2026-12-19`, not on `main` until approved)
- Why (Clarity, 30 days): on mobile half of the visitors left before a quarter of the page; reviews sat at screen 11.5 of 17.5 and the second Quick Check button at screen 14.9. Option A of the 19 Dec flow: keep every section, change only the order and add one button.
- `index.html`: section `#reviews` moved from after Hive Block Strategy to right after `#what-is` and before `#solved` (From problem to structure), keeping its light background; `#solved` changed from light to white so the colour alternation still holds (white, light, white, black, white, azure, black, light); new button `Take the 2-minute Quick Check` under the reviews (`.rv-cta`). Section ids unchanged, so every `/#reviews`, `/#how`, `/#connect` link still works (they land on the new position).
- Reviews: added Dave K. (Google, 5 stars, July 2026), copied as written from the Google Business Profile read on 19 Dec (the profile shows 3 reviews: Sonia, Giulia Palombi, Dave Kitchen; Sonia left stars only and is every review card carries the label Client (Alessandro, 19 Dec), with the business description after it for the four that have one; Sonia is shown as a stars-only card, decided by Alessandro: a rating without text is still a review). OPEN: the home also shows a review by "Paul H." labelled Google that is NOT on the profile; source to confirm before it stays labelled Google.
- Measure: Clarity funnels (Home > Services > Quick Check and the others) and the home scroll depth, two weeks after the merge, against the 30 days before (mobile 50% left by 25% of the page; Quick Check clicked on 4 of 83 home views).
- Rollback: `git revert` the merge commit; branch `backup-main-2026-12-19-pre-phase1b` is `main` before this phase.

### 2026-12-19: workshop of 4 February 2027 ON HOLD pending OKX, and how to publish it from a phone
Status (decided by Alessandro, 19 Dec). Nothing about the workshop is public. Online workshop "Crypto and Your Family", Thursday 4 February 2027, 4:30 pm Perth, Google Meet, 15 seats, free. It waits for an answer from OKX (one of the largest crypto exchanges). If OKX accepts the proposal in full, the workshop is run together with OKX: more seats and the OKX logo on the page and graphics. Until then the Humanitix event stays a draft and the site pages stay off `main`. Alessandro is away from 20 Dec to about 15 Jan with a phone only (no terminal, no commits). Everything below runs in a cloud Claude session started from the Claude app in the "Borghi Consulting | Web and Apps" project.

Where everything is:
- Site pages: branch `events-page` (`events.html`, `crypto-and-your-family.html`, sitemap and llms.txt entries, footer and menu links). Brought level with `main` on 19 Dec, so publishing is one merge. Preview: `https://events-page-borghi-consulting.alessandro-borghi.workers.dev/events` and `/crypto-and-your-family` (checked 19 Dec: 200, 15 seats, button to Humanitix, `verify.py` 0 problems).
- Humanitix: draft event `6b23ae359f3c327ead8aba94` (console.humanitix.com, account signed in as Giulia). Public address once published: `events.humanitix.com/crypto-and-your-family`, already used by the site buttons.
- Graphics: two Canva designs, in the project handoff `claude/handoff-2026-12-17-contact-form-workshop.md`. Google Meet link and calendar event exist.
- Still to build before 4 Feb: the Workshop Guide PDF promised in the copy.

Trigger, from the phone: write in that project "Workshop go" for the plan as it is (15 seats, no OKX logo), or "OKX accepted, N seats" for the partner version. Nothing is published without one of these two messages.

What the cloud session does, in order:
1. Partner version only: change seats 15 to N in the site page, JSON-LD and meta text; add the OKX logo from the files OKX sent (fetched from the Gmail connector, never redrawn or retyped; the logo is used only after the agreement is signed and following OKX brand rules); remake the two Canva graphics and the site poster (new `-vN` file names, browsers cache `.webp`).
2. Merge `main` into `events-page` if `main` moved, run `python3 tools/verify.py .`, push; check the preview.
3. Backup branch `backup-main-<date>-pre-workshop`, merge `events-page` into `main`, push. Cloudflare deploys by itself.
4. Check the live site: `/events`, `/crypto-and-your-family`, sitemap, button target, no 404 or noindex.
5. Humanitix: set capacity (N), banner, copy, then Publish; reload and re-read; open the public address as an outsider. This step needs a browser: the built-in browser works only while Alessandro's Mac is on with the Claude desktop app open. If the Mac is off, Giulia, who owns the Humanitix login, does the same checklist on her side (the session writes it out). The Humanitix create-events API is beta and only on request to support; not used.
6. Tell Alessandro in one message what is live, with the two links.

Rollback: before the merge delete nothing; after it, `git revert` the merge commit and set the Humanitix event back to Draft.

Not decided (his call): the date by which an OKX answer is needed (every week of delay shortens the promotion; a decision by about 8 Jan leaves four weeks) and what to do if no answer arrives by then.

### 2026-12-19: CSP header deferred
A Content-Security-Policy was planned in report-only mode. Not shipped: with Alessandro away for four weeks nobody would read the reports, and an enforcing policy could silently break the embeds (YouTube thumbnails, Clarity, Cloudflare beacon, the Humanitix links) with nobody checking. Revisit after 15 Jan: external origins in use today are youtube, i.ytimg, media.beehiiv, clarity.ms and static.cloudflareinsights.

### 2026-12-19: Quick Check funnel events (Microsoft Clarity)
- `check.js?v=20261219a`: `track()` sends `clarity("event", name)` and `tag()` sends `clarity("set", key, value)`. Both do nothing unless Clarity is loaded, and `site-nav.js` loads it only after the Statistics opt-in. Events carry no answers.
- Events: `qc_start` (Start pressed), `qc_screen_01` ... `qc_screen_NN` (screen reached, once per visit), `qc_consent_screen`, `qc_complete`, `qc_booking_offered`, `qc_submit_error`. Custom tag `qc_last_question` = key of the last question reached (the drop-off point). Screen numbers differ by path; the tag gives the question.
- Source: Microsoft Clarity API page (event and set calls; no documented limits), read 19 Dec 2026.
- Checked: `node --check`, `tools/verify.py` (0 problems), `tools/check_lists_vs_hbm.mjs` (24 lists identical, HBM d58c3a6). Answers, entry ids and the Worker are untouched.
- Rollback: branch `backup-main-2026-12-19-pre-phase1-2` = `main` before this change (978c830). `git revert <commit>`, or restore `check.js` and the version in `check.html`.

## 2026-12-19 SEO: titles, descriptions, JSON-LD on /check and /contact
- 18 sitemap pages: title at most 60 characters (shortened brand ending "Uncrypto The Crypto™"), description 110 to 160 characters, og:title and twitter:title aligned. Proposal table: project doc `claude/titles-descriptions-proposal-2026-12-19.md`. Wording only shortened or extended from the live copy; the About description adds "based in Perth, Western Australia", present on the page.
- `/check` (WebPage) and `/contact` (ContactPage) now carry JSON-LD linked to the home `#website` and `#org` nodes. Both stay `index,follow`; the visible intro already exists in the static HTML.
- `services_pricing.html` (not in the sitemap) still has a 61-character title; left as is.
- Rollback: branch `backup-main-2026-12-19-pre-titles` (main before this change), or revert the merge commit.

## 2026-12-19 Members area (`/members`), OFFLINE: preview only, not merged to main

Second version (evening, after the first test): the guide is now a step-by-step page, one question per screen, not one long form.

- Path: welcome (name) > where crypto sits (coin from a searchable list or typed, where it sits with a plain explanation and the exchange or wallet name, Block suggested from the coin with the reason, why as tappable chips) > milestone > three gaps (yes / not yet) > milestone > routes and rule > milestone > family map (chips, review date) > accounts (filled from the holdings, nothing to type) > milestone > first steps > final screen.
- Final screen: summary, preview of the report, and the way to the full PDF: Quick Check once, then the PDF unlocks. Booking is only in the Quick Check, not here.
- Consent tick on the final screen: only if ticked are the answers also kept on the member's account (KV `a`), so the guide opens from any device.
- Events `started`, `completed`, `quickcheck` are stored on the member and sent to HBM when the Worker secret `HBM_EVENTS_URL` exists. Spec for the HBM project: `docs/hbm-workshop-guide-events.md`.
- Removed: the tagline "We take our clients by the hand. Not by the wallet." from the guide (the motto is Structure before speculation), the dates on the steps, the blank accounts table.
- Block suggestions per coin live in `worker/guides/crypto-and-your-family.js` (`data.suggest`). SEED: stablecoins. CORE: Bitcoin, Ethereum. YIELD: staked Ethereum. All others: INNOVATION. To be reviewed by Alessandro.
- Tests: `node tools/members_test.mjs` (17 checks) and a browser run through every screen at 390 and 1440 px (0 console errors, no overflow, resume at the final screen).
- Rollback: branch `backup-main-2026-12-19-pre-members`; this branch is not merged to `main`.


### 2026-12-19 (late) Members guide: Block mapping rebuilt from the Hive Block Strategy manual V5
The first coin to Block map was a guess and is retired. Rules now follow the Operating System Manual V5 (Blocks, Hive Risk Ladder zones): SEED = recognised stablecoins; CORE = BTC, ETH and proven top layer-1 networks (SOL, ADA, DOT, AVAX, LINK; BNB on stricter lines); INNOVATION = emerging leaders (ARB, OP, POL, AAVE, UNI) and anything unknown, which is NOT guessed (Not sure yet, placed later with the five-criteria scoring). YIELD is never chosen by coin: a new step asks whether the holding is staked, lent, pooled, not working or unsure; staked, lent or pooled goes to YIELD whatever the coin, with the note that these operations need an adequate level of knowledge. For coins that can be staked a hint says that doing it later moves them to YIELD. Files: worker/guides/crypto-and-your-family.js (data.suggest, working, stakeable, yieldNote), guide-engine.js (screen `work:`). Rollback: revert this commit on branch members-area-2026-12-19.

### 2026-12-19 (night) Members guide: multi-select cue and fades
Screens that allow several answers now say Choose as many as you like, with tick boxes on cards and plus or tick marks on chips. Each new screen fades in (opacity and a small rise, staggered, off when reduced motion is set); taps on the same screen do not replay it. Files: guide-engine.js, members.css, members.html (assets ?v=20261219d). Rollback: revert this commit.

### 2026-12-19 (night) Unlock path made explicit
Guide final screen now lists the three steps (tick to keep answers, Get my full guide, finish the Quick Check and press Back to your guide). /check shows a banner when it is reached from the guide (code in the URL) and its done screen leads with Your Workshop Guide is unlocked plus the Back to your guide button. No change for visitors who do not come from the guide. Files: guide-engine.js, members.css, check.js (?v=20261219c), check.html, members.html (?v=20261219e). The workshop email with the members link is sent after the workshop; terms and privacy are the existing Terms and the Australian Privacy Act, no new legal line needed (owner decision). Open: HBM workshop drafts (the Quick Check draft is still generic).

### 2026-12-20 Worker wired to the HBM receiver (HBM build 2026-12-19.115)
`worker/members.js` now posts each guide event to the secret `HBM_EVENTS_URL` (Apps Script /exec) with the shared secret `HBM_EVENTS_KEY` inside the JSON body as `key` (Apps Script cannot read headers). Body: key, source, workshop, event (started, part1..part5, completed, quickcheck), email, first name, at, role "workshop". Server side only, `redirect: follow`, `ctx.waitUntil` so the member never waits; up to two retries (700 ms, 1400 ms) on network error, busy or server_error; refused or bad_request are logged and not retried (refused logs a CONFIG ERROR line without the key). No secrets, no call, one config-error log line, no crash. Each event once per person except quickcheck, which can repeat (HBM de-duplicates by email, workshop, event). The Quick Check from the guide still goes to Google and HBM as before: the quickcheck event is additional. Contract: docs/GAS - Workshop Guide Receiver.md in the HBM repo. Tests: tools/members_test.mjs (22 checks, six new). Rollback: revert this commit; without the two secrets nothing is sent. To switch on: create HBM_EVENTS_URL and HBM_EVENTS_KEY as Worker secrets (production, and for the preview deployment if you want to test there). Never paste them in chat or commit them.

## 2026-12-20 HBM link live (preview and production secrets)
- HBM receiver deployed as web app (Execute as me, Anyone, key in body). `HBM_EVENTS_URL` and `HBM_EVENTS_KEY` set as Worker secrets on production and on the members preview (never in the repo).
- Live test from the preview with a test member: started, part1, part2, completed all recorded in HBM (ledger "Form Submissions", Form = Workshop Guide), lead C-0651 created, Gmail draft made at completed.
- Found: HBM takes about 15 s to finish a completed event, the old 8 s timeout caused a retry and TWO drafts. Fix: 25 s timeout, a timeout is never retried (test added).
- Rollback: delete the two secrets, or revert the commit; without secrets nothing is sent and the guide works as before.
- Test leftovers for the operator to delete: HBM lead C-0651 (hbm.wiring.test@example.com), its two draft emails, ledger rows.
