# Borghi Consulting™ website — README and handoff

Live site: **https://borghiconsulting.com** · Repo: `borghi-consulting/borghi-consulting.github.io`, branch `main`
Last updated: **8 December 2026**. This file is not published on the site (listed in `.assetsignore`).

Read this first when resuming work. Everything needed to rebuild, check or roll back the site is here.

**Who is speaking (rule from 8 Dec 2026).** Alessandro and Giulia both work with Claude, sometimes from the same Claude account (Giulia's iMac). Claude cannot tell them apart by voice or account. At the start of every session, Claude asks who is writing. **Alessandro is the administrator: his decisions are final and Claude proceeds on them.**

---

## 1. How the site is built

- **Static site, no build step, no dependencies.** Each page is one HTML file with its own inline CSS.
- **Shared files:**
  - `site-nav.css`: self-hosted fonts, the in-page section bar, the cookie banner.
  - `site-nav.js`: page bar, cookie consent and statistics, invitations, the menu overlay, scroll motion, carousels, 3D tilt, back-to-top.
  - `site.css`: the v4 design system (sheets, pills, menu cards, footer, tables, FAQ, motion), plus the "bridge" (`body.vb`) that restyles the inner pages.
  - `ask-hive.js`: the "Ask the hive" assistant. It searches `search-index.json`.
- **Version rule:** shared files are cached for a year. After any change to them, bump `?v=YYYYMMDDx` in **every** HTML page. For `ask-hive.js`, also bump it inside `site-nav.js`.
  - Current versions: `site-nav.css/js?v=20261205e`, `site.css?v=20261205e`, `ask-hive.js?v=20261205d`.
- **Automatic jobs (GitHub Actions):**
  - `.github/scripts/build_search_index.py` rebuilds `search-index.json` and commits "Update search index".
  - `build_collection.py` builds the NFT data.
  - Always run `git pull --rebase` before pushing.

## 2. Hosting and deploy (Cloudflare)

- **Cloudflare Workers static assets**, free plan. Worker name `borghi-consulting`.
- **Deploy:** automatic on every push to `main` (Workers Builds). It takes 1–4 minutes; short links can take a few minutes longer.
- **Config files:**
  - `wrangler.jsonc`: assets directory `./`, `not_found_handling: "404-page"` (serves `404.html`).
  - `.assetsignore`: never published (`.git`, `.github`, `wrangler.jsonc`, `.assetsignore`, `nft-collection.json`, `CNAME`, `README.md`).
  - `_headers`: security headers on everything; 1-year immutable cache for the versioned CSS/JS and for `/fonts/*`; 1-day cache for images; `noindex` on the workers.dev preview.
  - `_redirects`: short links (section 6).
- **Clean URLs:** `/about.html` redirects to `/about`. Internal links always use the clean form, and the home is `/`.
- **Preview URL:** borghi-consulting.alessandro-borghi.workers.dev (noindex).
- **Branch previews (working since 8 Dec 2026):** every push to a branch other than `main` builds a Preview with `npx wrangler preview` at `https://<branch>-borghi-consulting.alessandro-borghi.workers.dev` (noindex). Use them to show new designs before merging. They need the `"previews": {}` block in `wrangler.jsonc`: without it every branch build failed with "configuration is missing a `previews` block", which is why previews returned 404 until 8 Dec.

## 3. Domain, DNS and redirects

- **Domain:** registered at **GoDaddy** (renews 21 Feb 2028). DNS is managed at **Cloudflare**, nameservers `armfazh.ns.cloudflare.com` and `nora.ns.cloudflare.com`. DNSSEC is off.
- **DNS records (Cloudflare, all "DNS only"):**
  - 7 × MX for Google Workspace mail;
  - TXT: SPF, DMARC, Google DKIM;
  - CNAME `k2._domainkey` and `k3._domainkey` → `dkim2/dkim3.mcsv.net` (Mailchimp);
  - CNAME `documenti` → `ghs.google.com`;
  - **TXT `google-site-verification=…`**, added 5 Dec 2026 for Search Console. **Never delete it**, or Google loses the verification;
  - root and `www` are Worker custom domains.
- **Redirects:**
  - **www → root:** Cloudflare Redirect Rule "WWW to root", 301, query string kept.
  - **http → https:** Cloudflare SSL/TLS → Edge Certificates → **Always Use HTTPS = on** (5 Dec 2026). HSTS is sent by `_headers`; the Cloudflare "Enable HSTS" button is left off on purpose.
  - **Old site borghi-consulting.github.io → borghiconsulting.com, same path, 301:** GitHub → repo Settings → Pages → Custom domain = `borghiconsulting.com` (5 Dec 2026). GitHub added the `CNAME` file to the repo; it is excluded from Cloudflare. Leave "Enforce HTTPS" there unticked: GitHub only redirects, and Cloudflare serves the site.

## 4. Google Search Console (5 Dec 2026)

- **Property:** type **Domain** `borghiconsulting.com`, owned by `alessandro.borghi@borghiconsulting.com` (in Chrome it is the `/u/1/` account). It was verified with the automatic Cloudflare TXT record.
- **Sitemap:** submitted as the full URL `https://borghiconsulting.com/sitemap.xml`. Status on 8 Dec 2026: **Success, 14 pages** (includes `/faq`). The private `services_pricing` page is not listed and is `noindex`. It must be the **only** entry in Sitemaps.
- **Indexing requested** for `/`, `/services`, `/about` (5 Dec) and `/faq` (8 Dec: already "URL is on Google", re-crawl requested after the FAQ wording change).
- **Known pitfall (happened twice, 7–8 Dec):** a page address (e.g. `https://borghiconsulting.com/faq`) typed into **Sitemaps → "Add a new sitemap"** is saved as a fake sitemap with "1 error". Page addresses go only in the grey **"Inspect any URL"** bar at the top of Search Console, then **Request indexing**.
  - **To remove a wrong entry:** Sitemaps → click the wrong row → **⋮** (top right) → **Remove sitemap** → **Remove**. The ⋮ on the row itself only offers "See page indexing".
- **Claude access:** Claude can operate Search Console directly through the Claude in Chrome extension (Alessandro's Chrome, `/u/1/` account). The built-in browser of the Claude app is signed out of Google.
- **Platform properties (social channels):** YouTube @BorghiConsulting, Instagram @borghiconsulting, TikTok @uncryptothecrypto and X @BConsulting2B are all linked (checked 7 Dec 2026). Switch between them with the property selector at the top left.
- **Users:** `giulia.dagostino@borghiconsulting.com` added with **Full** permission on the domain property (7 Dec 2026). Each social platform property is separate: to give her those too, repeat Settings → Users and permissions → Add user on each one.

## 5. Privacy, cookies and statistics

- **Cookie banner** on every page (in `site-nav.js`, with `site-nav.css` styles): "Accept all", "Necessary only", "Choose" (Statistics / Preferences). The choice is kept for 12 months and can be reopened with "Cookie settings" in the footer. This matches Privacy Policy section 36 (`terms_UtC#s36`).
- **Cloudflare Web Analytics** loads **only after consent**. Token `5a4a93a41f68414b8f08f4e0ef65087a` (site borghiconsulting.com). In the Cloudflare dashboard → Web Analytics → borghiconsulting.com → Manage site, the setup must stay on **"Enable with JS Snippet installation"**. "Enable" would inject the counter without consent.
- **Totals from all visitors**, with no consent needed, come from the server: Cloudflare → borghiconsulting.com → Analytics & Logs → HTTP Traffic.
- **Fonts are self-hosted** in `/fonts/` (section 7), so no request goes to Google when someone visits.
- **Ask Cloudflare's "Agent Lee" AI** was **not** enabled: it is not needed.

## 6. Short links (`_redirects`, 302 on purpose so a target can change)

| Short link | Goes to |
|---|---|
| /instagram | https://www.instagram.com/borghiconsulting/ |
| /tiktok | https://www.tiktok.com/@uncryptothecrypto |
| /youtube | https://www.youtube.com/@BorghiConsulting |
| /linkedin | https://www.linkedin.com/company/borghiconsulting |
| /x | https://x.com/BConsulting2B |
| /facebook | https://www.facebook.com/uncryptothecrypto |
| /facebook-group | https://www.facebook.com/share/g/14QjBqbLdYQ/ |
| /telegram | https://t.me/uncryptothecrypto |
| /whatsapp | https://whatsapp.com/channel/0029VbBU2QfHbFV6K93Rki3Y |
| /newsletter | https://thehive5dispatch.beehiiv.com |
| /quickcheck | https://forms.gle/SapWaQJCXMnXCYEQA |
| /chat-alessandro | https://calendar.app.google/3esCHEhRyxo4A9hN7 |
| /chat-giulia | https://calendar.app.google/DDAH687Z8kctR2Ve6 |
| /reviews | https://share.google/frMY7Q1NJkDhjcDo5 |

**To change a link:** edit the line in `_redirects`, then commit and push. Everything already printed keeps working.

## 7. Fonts (self-hosted, 5 Dec 2026)

- **Fonts:** Bebas Neue 400; DM Sans 300/400/500/600/700; Dancing Script 600/700. Each comes as a `latin` and a `latin-ext` woff2 file in `/fonts/` (17 files, about 250 KB in total; browsers download only what a page uses).
- **Source and licence:** `@fontsource/*` 5.3.0, released 19 Jul 2026, SIL Open Font License 1.1 (see `fonts/LICENSE-OFL.txt`).
- **Where they are wired:** the `@font-face` rules are at the top of `site-nav.css`, and every page preloads Bebas Neue and DM Sans 400.

## 8. Design system (v4, live 5 Dec 2026)

- **Inspired by the structure of metamask.com, not copied:**
  - continuous scroll of rounded colour "sheets" that overlap;
  - pill buttons;
  - a full-screen menu overlay with tabs (Learn / Work with us / About) of big colour cards (diagonal band, hexagons, bees);
  - scroll reveal (cards rise in, 1.2 s ease);
  - hero build-up on load;
  - a ticker of pills under the home hero;
  - 3D tilt on the bee cards.
- **Brand:**
  - colours: black #111, Hive Yellow #FFD100, Tech Azure #00A3E0, light #F5F7FA;
  - fonts: Bebas Neue / DM Sans / Dancing Script;
  - hexagons point left/right only.
- **Menu content:** generated by a small Python helper (header + overlay, the same on every page). The private pricing page keeps a logo-only header and a reduced footer. The Terms pages keep their legal footer.
- **Social icons:** in the "Join the hive" section of the home page and in the menu overlay (YouTube, Instagram, TikTok, LinkedIn, X, Facebook). The footer lists them with names too.
- **Quick Check, booking and newsletter links open in the same tab**, so Back returns to the site. Social links open in a new tab.
- **"Independent crypto education and portfolio-structuring practice"** appears in the home hero, the What-is text, the footer of every page, the FAQ "What is…" and `llms.txt`.
- **Founder titles:** Alessandro Borghi, Co-Founder & Strategic Director; Giulia D'Agostino, Co-Founder & Operations Director.

## 9. Compliance rules (site copy)

- Never use "invest", "buy", "sell" or "predict" in our own copy. Legal text in the Terms is exempt. No returns, figures, prices, weights or thresholds.
- The disclaimer stays visible: the hero note on home and the footer on every page.
- Copy every URL from the live files; never retype one.
- Affiliate or referral codes (MetaMask, Bybit, Ledger) stay **off** the site (advice given: ASIC risk; Bybit is not licensed in Australia).

## 10. Release checklist (run before every push)

1. Run `python3 tools/verify.py .` (links and anchors). 117 "term-" errors are expected: glossary ids are created at runtime.
2. Run `node --check site-nav.js ask-hive.js`.
3. Scan the copy for the banned words in section 9.
4. Render the pages at 390, 820, 1024 and 1440 px. Check: no sideways scroll, the menu opens and closes, the comparison table scrolls sideways, and Ask the hive lands under the bar.
5. Bump `?v=` if a shared file changed.
6. `git pull --rebase`, then commit and push. Check the live site after about 3 minutes.

## 11. Backups and rollback

- **Git tags on GitHub** (each is a full snapshot):

| Tag | What it is |
|---|---|
| `backup-2026-12-05-pre-redesign` | before the cookie banner |
| `backup-2026-12-05-pre-v3` | before the redesign |
| `backup-2026-12-05-v3-live` | first redesign |
| `backup-2026-12-05-pre-v4` | before the menu overlay and motion |
| `backup-2026-12-05-v4-live` | v4 live |
| `backup-2026-12-05-night` | this README, fonts, social icons, short links |
| `backup-2026-12-05-bees3d` | 3D bee mascots live |
| `backup-2026-12-07-pre-404` | before the v4 restyle of the 404 page (tag kept in the 7 Dec bundle; on GitHub the same snapshot is commit `d265f11`) |

  Older tags: `backup-2026-12-04-pre-collection`, `-pre-clean-urls`, `-pre-domain`, `-pre-ux`, `backup-2026-12-05-pre-what-is`.
- **Zip and bundle files** are delivered in the chat after each release and kept by Alessandro in the desktop folder `Backups/`.
- **To roll back the live site:** restore the files from a tag (or a zip) to `main` and push; Cloudflare redeploys automatically. In an emergency, Cloudflare → Workers & Pages → borghi-consulting → Deployments → pick an earlier deployment → Rollback.

## 12. Open items

1. 3D bees: done (see change log). The other Gemini renders (duo, alternative poses) are kept by Alessandro for future use.
2. Later: Quick Check inside the site (Workers + Turnstile), still sending answers to Google Form / Hive Manager.
3. GitHub tokens: deleted by Alessandro (confirmed 7 Dec 2026). GitHub is connected in claude.ai, so Claude pushes without tokens. Never paste tokens in chat again.
4. **Move this README (and other working documents) to a private repo.** This repo is public, so `.assetsignore` only keeps README out of the Cloudflare site, not out of GitHub. Decided 8 Dec 2026: make it private; waiting for the private repo to be created.
5. Sitemap: done 8 Dec 2026 (see §4).

## 13. Change log

| Date | Change |
|---|---|
| 4 Dec 2026 | Moved from GitHub Pages to Cloudflare Workers; clean URLs; DNS to Cloudflare; www redirect; headers; 404 page; Ask the hive fixes |
| 5 Dec 2026 (morning) | Giulia's role across the site; FAQ fixes; What-is section; founder titles; cookie banner; statistics only with consent |
| 5 Dec 2026 (afternoon) | Redesign v3 (sheets, pills, dropdown menu) on all 15 pages |
| 5 Dec 2026 (evening) | v4: menu overlay of colour cards, scroll motion, ticker, tilt; fixed tables, FAQ and back-to-top on mobile; same-tab forms; "Independent" wording; github.io redirect; Always Use HTTPS |
| 5 Dec 2026 (night) | Search Console verified, sitemap submitted; short links; self-hosted fonts; social icons on home and in the menu; this README |
| 5 Dec 2026 (late) | 3D bees (Gemini renders) replace the flat ones in the same places, same file names `bee-alessandro.webp` / `bee-giulia.webp` (266×384 / 250×384, transparent). Originals stay in Git history |
| 7 Dec 2026 | 404 page restyled with the v4 design (menu overlay, yellow sheet, pill buttons, small bee, full footer); all links absolute so it works at any missing path. Only `404.html` changed |
| 7 Dec 2026 | Search Console: confirmed Instagram, TikTok, X and YouTube platform properties; Giulia added as Full user on the domain property. GitHub connected to claude.ai |
| 8 Dec 2026 | FAQ "Are you financial advisers?" reworded (HTML, JSON-LD, `search-index.json`): generic "everything is educational" line replaced by concrete wording; `/faq` added to `sitemap.xml` (14 URLs); obsolete branch `fix-what-is-block` discarded (its changes were already on `main` in the v4 redesign). Rollback tag: `backup-2026-12-08-pre-faq-sitemap` |
| 8 Dec 2026 | Rule added at the top of this README: Claude asks who is writing at the start of every session; Alessandro is the administrator. Local folder on Giulia's iMac (`~/borghi-consulting.github.io`) reorganised into `Site current/`, `Web pages not published/` (renamed from the misspelt name), `Backups/` (latest only) and `Archive/` (everything superseded, by date); see its `README (folder map).md` |
| 8 Dec 2026 | Search Console: wrong "sitemap" entry `/faq` (1 error) removed; `sitemap.xml` is the only entry (Success, 14 pages); re-crawl of `/faq` requested. Pitfall and fix documented in §4 |
| 8 Dec 2026 | Branch previews fixed: `"previews": {}` added to `wrangler.jsonc` (preview builds had always failed without it). Tested on branch `preview-check` (Ready, `/faq` served). Rollback: remove the block |
| 8 Dec 2026 | Branches `preview-check` (merged into `main`) and `design-soft` (old 4 Dec experiment, superseded by v4) deleted on GitHub. `design-soft` is still inside `Backups/Borghi Consulting full history 2026-12-08.bundle` on Giulia's iMac. Only `main` remains |
