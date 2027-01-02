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

### 2026-12-19: review added (Alan Quinton, Google)
- `index.html`: new first card in `#rv-rail`, Google, 5 stars, text copied in full from the Google Business Profile (Reviews panel, read 19 Dec 2026, posted that day). Label "Client" confirmed by Alessandro (19 Dec). The profile now shows 4 reviews (Alan Quinton, Sonia, Giulia Palombi, Dave Kitchen), still 5.0. Badge "5.0 on Google" unchanged. `verify.py`: 0 problems.
- Routine: when the profile shows "new review", add one card at the start of `#rv-rail` with the same markup; Facebook reviews at facebook.com/uncryptothecrypto/reviews.
- "Paul H." confirmed a client by Alessandro (19 Dec). Still OPEN: the card is labelled Google but is not on the Google profile; the platform it came from is to confirm.
- Rollback: `git revert <commit>`.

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

## 2026-12-21: blog article published after a sitemap merge conflict
- Article "Why would a bank block a payment to a crypto exchange?" (`why-would-a-bank-block-a-payment-to-a-crypto-exchange.html`) is live. Its first automated merge (branch `approved-blog-2026-12-21`, commit 8b741b2) was stopped: conflict only in `sitemap.xml`, because `main` had changed every `<lastmod>` (11 to 19 Dec) after the branch was prepared. Nothing was pushed by the automation.
- Fix: `main` merged into `blog-2026-12-21` (merge commit 19e78f2). `sitemap.xml` = the version on `main` plus the new article line and `insights` lastmod 2026-12-21; all other lastmod values untouched. Then `main` fast-forwarded to 19e78f2. Pages build, "Verify the site" and live check OK (article 200, present in sitemap and /insights).
- Stacked branches updated the same way, no conflicts left: `blog-2026-12-28` (94ead6e), `blog-2027-01-04` (a724908), `blog-2027-01-11` (da3a355); `approved-blog-2026-12-21` = `blog-2026-12-21`.
- Do NOT run `tools/sitemap_lastmod.py` while resolving such a conflict: it rewrites the dates of all pages from git history and gives different values than the ones on `main`.
- (Superseded the same day by the section below: the conflict can no longer happen.) How to resolve this conflict next time: take `sitemap.xml` from `main`, add only the new `<url>` lines of the branch and set the `insights` lastmod to the publication date. Each weekly branch will hit it again while `main` and the branch both change `sitemap.xml`.
- Rollback: branch `backup-main-2026-12-21` = `main` before the merge (e61f7ab). `git revert -m 1 19e78f2`.

## 2026-12-21: sitemap.xml is maintained by a workflow, branches no longer touch it
- Cause of the recurring conflict: every weekly article branch edited `sitemap.xml` at the same spot (insights lastmod plus a new line under it), so when one article reached `main` the other branches conflicted.
- New `tools/update_sitemap.py` + `.github/workflows/update-sitemap.yml` ("Update sitemap", runs after every push to `main` that changes a `*.html` page, same pattern as "Update search index"). It adds an indexable page missing from the sitemap right after `/insights` (newest first, priority 0.8 for Article pages, 0.5 otherwise; priorities are never overwritten), and moves the lastmod of a page that the push changed forward to the day it reached `main` (today, Perth time; never backwards, unchanged pages untouched). If one push would change the date of more than 5 existing pages (bulk edit) it leaves existing dates alone. Manual run without `--since` uses commit dates and `tools/lastmod_ignore.txt`. Idempotent: a second run changes nothing. Pages with noindex and `404.html` are never added. The XML is validated before the bot commits.
- Rule from now on: branches (blog, events, features) must NOT edit `sitemap.xml`. Register a new page in `insights.html`, `llms.txt`, `tools/closing.py` PAGES and `.github/scripts/build_search_index.py` PAGES only. The sitemap line appears about a minute after the merge (commit "Update sitemap").
- The weekly blog scheduled task "Borghi blog weekly (cloud)" had `sitemap.xml` in its step 4: removed. `tools/sitemap_lastmod.py` is kept but marked as not used in the flow.
- Article branches rebuilt on 21 Dec: the old stacked branches shared ancestor commits that edited `sitemap.xml`, which would have made git conflict on the sitemap again after the first publish (two merge bases). `approved-blog-2026-12-28`, `-2027-01-04`, `-2027-01-11` and `blog-2026-12-28`, `-2027-01-04`, `-2027-01-11` now point to the same three clean commits on top of `main` (f13c5d1, d601749, 3528a9b), one per article, same message and same article files as the originals, no sitemap change. `approved-blog-X` = `blog-X`, as for 21 Dec. Tested on a copy: merged one after the other with the bot after each, for both families, no conflict, `tools/verify.py` 0 problems.
- Originals kept as `backup-<branch>-2026-12-21` (approved-blog-2026-12-28 b51ae55, approved-blog-2027-01-04 f8dc10d, approved-blog-2027-01-11 d398490, blog-2026-12-28 94ead6e, blog-2027-01-04 a724908, blog-2027-01-11 da3a355).
- Tested before release: the bot after each of three consecutive articles on a copy (entries in the right place, insights lastmod forward, second run no-op, XML valid, `tools/verify.py` 0 problems); a bulk edit of 7 pages leaves existing dates untouched; the first run of the workflow on `main` was a no-op (success).
- Rollback: branch `backup-main-2026-12-21-pre-sitemap-bot` = `main` before this change (755d0cc). To switch the bot off: delete `.github/workflows/update-sitemap.yml` (sitemap goes back to manual edits). The branch changes can be undone from the `backup-<branch>-2026-12-21` branches.


## 2026-12-29: "Update sitemap" failed on the 28 Dec publish (push race)
- Symptom: merge 5323fc5 reached `main` at 23:13:43 UTC on 27 Dec (07:13 Perth, 28 Dec). "Update sitemap" attempt 1 failed; the article was live but missing from `sitemap.xml`.
- Cause: "Update search index" runs on the same push and pushed first (7dc0ffa). The sitemap commit was then rejected: `cannot lock ref 'refs/heads/main': is at 7dc0ffa but expected 5323fc5`. The script and the XML were correct. It was not a merge conflict.
- Recovery: attempt 2 on 29 Dec 11:14 Perth succeeded (295ecec). Because a re-run dates entries with the day it runs, the article and `/insights` show lastmod 2026-12-29, not 2026-12-28. Left as is.
- Fix, on `main` since 29 Dec 11:16 Perth (45b9fa8): `update-sitemap.yml` retries pull + push up to 5 times with a growing wait. Verified by local simulation: the old step fails after 1 rejected push; the new one succeeds after 1 or 4 and fails after 5. Rollback: `git revert 45b9fa8`.
- The two points left open at first (single-push workflows, IndexNow) are closed by the section below.

## 2026-12-29: automations heal themselves
- Approved by Alessandro on 29 Dec. "Update search index", "Update blog feed" and "Update YouTube feed" now retry pull + push up to 5 times, like "Update sitemap".
- New `.github/workflows/self-heal.yml`: when "Update sitemap", "Update search index", "Update blog feed", "Update YouTube feed" or "Notify IndexNow" fails or times out, it re-runs the failed jobs up to 2 more times. GitHub still emails the first failure; if "Self-heal" fails too, a person is needed.
- "Update sitemap" now starts "Notify IndexNow" itself after every successful run (a commit made by a workflow does not trigger other workflows).
- Not covered: a run that stays "queued" on GitHub's side (seen once on 29 Dec, run 52446451938; a new manual run worked), and failures of checks ("Verify the site", Quick Check sync), which mean something to fix by hand.
- Tested: actionlint; simulated rejected pushes (1 and 4 recover, 5 fails); live self-heal test with a temporary workflow that failed on attempt 1 and passed on the automatic re-run; all four update workflows run green; IndexNow sent 20 URLs, HTTP 200.
- Rollback: branch `backup-main-2026-12-29-pre-selfheal`; or `git revert 79061a2 565b7d8` (newest first).

## 2026-12-30: Google Analytics 4, only after the Statistics opt-in
| Item | Value |
|---|---|
| GA4 property | Borghi Consulting (timezone Australia/Perth, currency AUD) |
| Measurement ID | `G-26KJBMTHX4` |
| Web stream | `https://borghiconsulting.com` |
| Installation | Cloudflare Zaraz, tool "Google Analytics 4". **Not** hardcoded in the site code: never add a second GA tag |
| Google Search Console | Domain property `sc-domain:borghiconsulting.com`, already accessible |
| Cloudflare zone | `borghiconsulting.com`, active, Free plan |

- History: activated by Muse on 30 Dec with a Pageview trigger, which fired without the opt-in; disabled by Muse the same day. Data already collected stays in GA4.
- Site side: after the Statistics opt-in (`bc-consent`, `stats: true`), `site-nav.js` calls `zaraz.track('bc_pageview')`, once per page view. Without the opt-in nothing is sent.
- Banner and `terms_UtC.html` section 36 list Google Analytics under Statistics.
- **One file for every page: `consent.js`** (banner, Cookie settings, all statistics). `site-nav.js` loads it, so new pages get it automatically; a page without `site-nav.js` (`/check`, `/contact`) must include `<script src="/consent.js?v=..." defer>`. On a change, bump `?v=` in `site-nav.js`, `check.html` and `contact.html`, and the `site-nav.js?v=` on the pages.
- `/check` and `/contact` forms carry `data-clarity-mask="true"`: Clarity must never show answers. Keep it.
- Zaraz: GA4 "pageview" action fires on trigger "Statistics pageview" (*Event Name* equals `bc_pageview`). **Never set it back to "Pageview"**: that ignores consent.
- Tested: every page, five consent cases (110/110, jsdom); Chrome on `/check`, `/contact` and an article: nothing statistical before the opt-in.
- Live check 30 Dec 2026 (GA4 enabled in Zaraz): without the opt-in only Zaraz "Pageview" runs, no GA4 trigger, no Clarity or Cloudflare analytics; with it, trigger "Statistics pageview" runs. That check stopped at the Zaraz trigger and did not prove delivery to Google (see the fix below).
- Rollback: disable the GA4 tool in Zaraz (Zaraz History holds the earlier configurations); for the site, branch `backup-main-2026-12-30-pre-consent-everywhere` (before this step) or `backup-main-2026-12-30-pre-ga4-consent` (before any change today). A revert needs a new `?v=`.

### Fix, 30 Dec 2026 (about 13:50 Perth): GA4 received nothing

- Symptom: with Accept all, GA4 Realtime stayed at 0. Zaraz debug showed the trigger and the action running, but Zaraz fetch analytics had no request to Google for the whole day.
- Cause: the Zaraz tool was incomplete. `permissions` was empty and `settings` had no `tid` (the Measurement ID was only in `defaultFields`).
- Fix (Zaraz configuration only, no site code): `settings.tid` and `defaultFields.tid` = `G-26KJBMTHX4`; `permissions` = `access_client_kv`, `server_network_requests`; stray `measurementId` field removed. Trigger and action unchanged.
- Evidence: `google-analytics.com/g/collect` returns 204 from 13:51 Perth. GA4 Realtime shows `page_view`, `session_start`, `first_visit` with page titles.
- Consent off, re-tested after the fix: a visit to `/about` with Statistics refused did not appear in GA4 Realtime; a consented visit just before did.
- A "0 in Realtime with Necessary only" result obtained before this fix proves nothing: GA4 could not receive anything then.
- Rollback: Zaraz History, or restore the previous tool values: `permissions: []`, `settings: {}`, `defaultFields: {measurementId, tid}` both `G-26KJBMTHX4`.

## 2027-01-02: technical SEO check, related articles, titles preview
- Already in place, no change: sitemap bot (only writer of `sitemap.xml`), IndexNow with key file, self-heal, one canonical per indexable page, www -> root 301 (Cloudflare rule), Organization/ProfessionalService with Perth address, Article with author and dates, FAQPage, Breadcrumb.
- Published: the "Related" line of the five articles now lists three other articles (existing links kept). Rollback: `git revert 72d9a93`, or branch `backup-main-2027-01-02-pre-related`.
- NOT published: branch `seo-perth-titles` (title, description, Open Graph and Twitter tags of home and services with "Perth"). Waiting for Alessandro. Publish = merge into `main`.
- Articles of 4 and 11 January: add three related article links after they are published (their approved branches were not edited). Both still merge cleanly and `tools/verify.py` reports 0 problems.
- Not done on purpose: per-article share images (design decision), blog cluster hubs (one list with topic tags was approved 17 Dec), removing FAQPage (Google stopped showing FAQ rich results on 7 May 2026; the markup is harmless).
- Keyword map: bank block = bank article; crypto scam check Australia = scam article; exchange check AUSTRAC = 4 Jan; stablecoin risk = 11 Jan; wallet and family access = family article and 18 Jan.
- Not checked: Search Console (needs the Mac). Bing: 10 URLs submitted 2 Jan, weekly task reads it on Saturdays.
