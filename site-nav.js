/* Site navigation, shared by every page. No dependencies.
   1. Measures the fixed header and the section bar so sticky elements stack exactly.
   2. Highlights the section you are in.
   3. "Back" returns to the exact point before an in-page jump.
   4. Cookie consent: a first-visit banner and a "Cookie settings" panel. Visit statistics
      (Cloudflare Web Analytics, Google Analytics,
      Microsoft Clarity) load only after an opt-in; remembering invitations for
      30 days needs the "preferences" opt-in. The choice is kept 12 months.
   6. v3 header: dropdown groups, mobile menu, carousels, scrolled state, back-to-top.
   5. One invitation per page view, chosen by the page: newsletter, Quick Check,
      Telegram or social. Closed: it rests until the browser closes. Used: it rests
      30 days. Other invitations keep showing. Nothing on the Terms pages. */
(function () {
  /* ---- settings ---- */
  var CF_TOKEN = '5a4a93a41f68414b8f08f4e0ef65087a';
  var CLARITY_ID = 'zqw43ja75y';                                               /* Microsoft Clarity project (borghiconsulting.com): loaded only with the Statistics consent */                       /* Cloudflare Web Analytics site token (borghiconsulting.com); automatic injection must stay OFF so consent is respected */
  var GA_EVENT = 'bc_pageview';            /* Google Analytics 4 (tag in Cloudflare Zaraz): its trigger must be this event, never "Pageview" */
  var USED_DAYS = 30;                      /* an invitation someone used rests this many days */
  var NUDGE_DEPTH = 0.5;                   /* share of the page read before it shows */
  var NUDGE_MIN_SECONDS = 10;              /* and at least this long on the page */
  var PAGES = {};                          /* automatic invitations are off (11 Dec 2026): add a page here to turn one on again */
  /* links copied from the live pages */
  var NUDGES = {
    newsletter: { k: 'Free newsletter', t: 'Structure before speculation, in your inbox.', p: 'Plain-language posts on crypto structure and risk. Free, and you can unsubscribe at any time.',
      links: [['Subscribe', 'https://thehive5dispatch.beehiiv.com']] },
    quickcheck: { k: 'Make Crypto Make Sense\u2122', t: 'Where does your portfolio sit?', p: 'The free 2-minute Quick Check is the first step. It points you to the right next step.',
      links: [['Take the Quick Check', '/check']] },
    telegram: { k: 'Community', t: 'Join the hive on Telegram.', p: 'Updates from Uncrypto The Crypto\u2122, straight to your phone.',
      links: [['Open the Telegram channel', 'https://t.me/uncryptothecrypto']] },
    social: { k: 'Follow us', t: 'Follow Uncrypto The Crypto\u2122.', p: 'Videos, posts and short lessons on the channels you already use.', chips: true,
      links: [['YouTube', 'https://www.youtube.com/@BorghiConsulting'], ['Instagram', 'https://www.instagram.com/borghiconsulting/'], ['LinkedIn', 'https://www.linkedin.com/company/borghiconsulting'],
              ['X', 'https://x.com/BConsulting2B'], ['TikTok', 'https://www.tiktok.com/@uncryptothecrypto'], ['Facebook', 'https://www.facebook.com/uncryptothecrypto']] }
  };
  var d = document, root = d.documentElement.style;
  var gnav = d.querySelector('.gnav'), bar = d.querySelector('.pnav');

  function fit() {
    var gh = gnav ? gnav.offsetHeight : 0;
    var top = gh + (bar ? bar.offsetHeight : 0);
    root.setProperty('--gnav-h', gh + 'px');
    root.setProperty('--sc-top', top + 'px');
    if (bar) bar.querySelectorAll('a[href^="#"]').forEach(function (a) {
      var t = d.getElementById(a.getAttribute('href').slice(1));
      if (t) t.style.scrollMarginTop = (top + 14) + 'px';
    });
  }
  /* the questions moved from the home page to faq: old links follow them */
  if (/^#faq(-|$)/.test(location.hash) && /(^|\/)(index(\.html)?)?$/.test(location.pathname)) {
    location.replace('/faq' + (location.hash === '#faq' ? '' : location.hash)); return;
  }
  /* a link to a question opens its answer: faq#faq-quick-check */
  function openTarget() {
    if (location.hash.length < 2) return;
    var el = d.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    var det = el.tagName === 'DETAILS' ? el : el.closest('details');
    if (det && !det.open) { det.open = true; el.scrollIntoView({ block: 'start' }); }
  }
  /* keep a linked section in place while fonts and images finish loading:
     the browser jumps once, then the layout can still move under it */
  var settleTimer = null, userMoved = false;
  function settle(delay) {
    if (location.hash.length < 2) return;
    var el = d.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (!el) return;
    clearTimeout(settleTimer); userMoved = false;
    var end = Date.now() + 2500;
    (function tick() {
      if (userMoved) return;
      var want = parseFloat(getComputedStyle(el).scrollMarginTop) || 0;
      var top = el.getBoundingClientRect().top;
      var atBottom = window.innerHeight + window.scrollY >= d.documentElement.scrollHeight - 2;
      if (Math.abs(top - want) > 6 && !(atBottom && top > want)) el.scrollIntoView({ block: 'start', behavior: 'instant' });
      if (Date.now() < end) settleTimer = setTimeout(tick, 200);
    })();
  }
  ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (ev) {
    window.addEventListener(ev, function () { userMoved = true; }, { passive: true });
  });
  openTarget();
  window.addEventListener('hashchange', function () { openTarget(); setTimeout(settle, 700); });
  window.addEventListener('load', function () { settle(); });
  if (d.fonts && d.fonts.ready) d.fonts.ready.then(function () { settle(); });

  fit();
  window.addEventListener('resize', fit);
  window.addEventListener('load', fit);

  var back = d.createElement('button');
  back.type = 'button'; back.className = 'sc-back'; back.hidden = true;
  back.innerHTML = '&larr; Back'; back.setAttribute('aria-label', 'Back to where you were');
  d.body.appendChild(back);
  var stack = [];
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (!a || a.getAttribute('href').length < 2) return;
    stack.push(window.scrollY);
    if (stack.length > 20) stack.shift();
    back.hidden = false;
  });
  /* the page index (How we work, The system ...) and Top scroll in place and replace the
     address instead of adding to it, so the browser's Back button leaves the page in one step
     (the Back pill above is the way to return to the previous place on the same page) */
  d.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('.pnav a[href^="#"], .to-top[href^="#"]');
    if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button) return;
    var id = a.getAttribute('href').slice(1);
    var el = id ? d.getElementById(decodeURIComponent(id)) : d.body;
    if (!el || !window.history || !history.replaceState) return;
    e.preventDefault();
    el.scrollIntoView({ block: 'start' });
    history.replaceState(null, '', id ? '#' + id : location.pathname + location.search);
    setTimeout(settle, 700);
  });
  back.addEventListener('click', function () {
    if (!stack.length) return;
    var y = stack.pop();
    window.scrollTo({ top: y, behavior: 'instant' });
    setTimeout(function () { if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' }); }, 250);
    if (!stack.length) back.hidden = true;
  });


  /* ---- Ask the hive: the site assistant, loaded after the page ---- */
  var ah = d.createElement('script'); ah.src = '/ask-hive.js?v=20261219a'; ah.defer = true; d.body.appendChild(ah);

  /* ---- cookie consent ---- */
  var CONSENT_KEY = 'bc-consent', CONSENT_DAYS = 365, consent = null;
  try { consent = JSON.parse(localStorage.getItem(CONSENT_KEY) || 'null'); } catch (e) {}
  if (consent && !(consent.v === 1 && Date.now() < consent.until)) consent = null;
  var cfLoaded = false;
  function sendGA(tries) {                       /* waits up to 10 s for the Zaraz script */
    if (!(consent && consent.stats)) return;
    if (window.zaraz && typeof window.zaraz.track === 'function') window.zaraz.track(GA_EVENT);
    else if (tries < 50) setTimeout(function () { sendGA(tries + 1); }, 200);
  }
  function loadStats() {
    if (cfLoaded || !CF_TOKEN) return; cfLoaded = true;
    sendGA(0);
    var cf = d.createElement('script');
    cf.type = 'module'; cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    d.body.appendChild(cf);
    if (CLARITY_ID) {
      (function (c, l, a, r, i, t, y) {
        c[a] = c[a] || function () { (c[a].q = c[a].q || []).push(arguments); };
        t = l.createElement(r); t.async = 1; t.src = 'https://www.clarity.ms/tag/' + i;
        y = l.getElementsByTagName(r)[0]; y.parentNode.insertBefore(t, y);
      })(window, d, 'clarity', 'script', CLARITY_ID);
      window.clarity('consent');
    }
  }
  function saveConsent(stats, prefs) {
    var hadStats = consent && consent.stats;
    consent = { v: 1, stats: !!stats, prefs: !!prefs, until: Date.now() + CONSENT_DAYS * 864e5 };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(consent)); } catch (e) {}
    if (!prefs) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('bc-used-') === 0) localStorage.removeItem(k); }); } catch (e) {} }
    if (stats) loadStats();
    if (hadStats && !stats) location.reload();     /* a loaded statistics script stops only with a reload */
    startNudges();
  }
  function consentUI(open) {
    var old = d.querySelector('.cc'); if (old) old.remove();
    var box = d.createElement('section');
    box.className = 'cc' + (open ? ' cc-open' : ''); box.setAttribute('role', 'dialog'); box.setAttribute('aria-labelledby', 'cc-t');
    var st = consent ? consent.stats : false, pr = consent ? consent.prefs : false;
    box.innerHTML = '<p class="cc-t" id="cc-t">Cookies and your privacy</p>' +
      '<p class="cc-p">We use what the site needs to work. With your OK we also count visits (Cloudflare Web Analytics, Google Analytics), see how pages are used (Microsoft Clarity: clicks and scrolling, with what you type hidden), and remember the invitations you have used. No advertising. ' +
      '<a href="/terms_UtC#s36">Privacy Policy, section 36</a>.</p>' +
      '<div class="cc-opts">' +
      '<label class="cc-o"><input type="checkbox" checked disabled><span><b>Necessary</b> Always on: your cookie choice and the site assistant.</span></label>' +
      '<label class="cc-o"><input type="checkbox" name="stats"' + (st ? ' checked' : '') + '><span><b>Statistics</b> Visit counts and how pages are used (Cloudflare Web Analytics, Google Analytics, Microsoft Clarity).</span></label>' +
      '<label class="cc-o"><input type="checkbox" name="prefs"' + (pr ? ' checked' : '') + '><span><b>Preferences</b> Remember invitations you used for 30 days.</span></label></div>' +
      '<div class="cc-b"><button type="button" class="cc-btn cc-all">Accept all</button><button type="button" class="cc-btn cc-min">Necessary only</button>' +
      '<button type="button" class="cc-btn cc-save">Save my choice</button><button type="button" class="cc-link cc-more" aria-expanded="false">Choose</button></div>';
    d.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('on'); });
    var done = function (a, b) { saveConsent(a, b); box.classList.remove('on'); setTimeout(function () { box.remove(); }, 300); };
    box.querySelector('.cc-all').addEventListener('click', function () { done(true, true); });
    box.querySelector('.cc-min').addEventListener('click', function () { done(false, false); });
    box.querySelector('.cc-save').addEventListener('click', function () {
      done(box.querySelector('[name=stats]').checked, box.querySelector('[name=prefs]').checked);
    });
    box.querySelector('.cc-more').addEventListener('click', function () { box.classList.add('cc-open'); this.setAttribute('aria-expanded', 'true'); });
    if (open) box.querySelector('[name=stats]').focus();
  }
  window.bcCookieSettings = function () { consentUI(true); };
  d.addEventListener('click', function (e) {
    var t = e.target.closest && e.target.closest('[data-cookie-settings]');
    if (t) { e.preventDefault(); consentUI(true); }
  });
  var foot = d.querySelector('footer');
  if (foot && !d.querySelector('[data-cookie-settings]')) {
    var cs = d.createElement('p'); cs.className = 'cc-foot';
    cs.innerHTML = '<button type="button" data-cookie-settings>Cookie settings</button>';
    foot.appendChild(cs);
  }
  if (consent) { if (consent.stats) loadStats(); } else consentUI(false);

  /* ---- one invitation per page view ---- */
  var page = (location.pathname.split('/').pop() || '').toLowerCase().replace(/\.html$/, '');  /* clean URLs: /about and /about.html */
  function closed(k) { try { return sessionStorage.getItem('bc-closed-' + k) === '1'; } catch (e) { return false; } }
  function store() { return consent && consent.prefs ? localStorage : sessionStorage; }   /* 30-day memory only with the preferences opt-in */
  function used(k) { try { return Date.now() < +(store().getItem('bc-used-' + k) || 0); } catch (e) { return false; } }
  function markClosed(k) { try { sessionStorage.setItem('bc-closed-' + k, '1'); } catch (e) {} }
  function markUsed(k) { try { store().setItem('bc-used-' + k, String(Date.now() + USED_DAYS * 864e5)); } catch (e) {} }
  var nudgesOn = false;
  function startNudges() {
  if (nudgesOn) return; nudgesOn = true;
  var kind = (PAGES[page] || []).filter(function (k) { return NUDGES[k] && !closed(k) && !used(k); })[0];
  if (kind) {
    var t0 = Date.now(), shown = false;
    var check = function () {
      if (shown) return;
      var de = d.documentElement, depth = (window.scrollY + window.innerHeight) / de.scrollHeight;
      if (depth < NUDGE_DEPTH || (Date.now() - t0) / 1000 < NUDGE_MIN_SECONDS) return;
      shown = true; window.removeEventListener('scroll', check); clearInterval(timer); show(kind, NUDGES[kind]);
    };
    window.addEventListener('scroll', check, { passive: true });
    var timer = setInterval(check, 1000);     /* also fires for a reader who stops scrolling */
  }
  }
  if (consent) startNudges();               /* otherwise it starts once the cookie choice is made */
  function show(k, n) {
    var box = d.createElement('aside');
    box.className = 'nudge nudge-' + k; box.setAttribute('aria-label', n.k);
    var links = n.links.map(function (l) {
      return '<a class="' + (n.chips ? 'nudge-chip' : 'nudge-cta') + '" href="' + l[1] + '"' + (/^\/check|forms\.gle|calendar\.app\.google|beehiiv/.test(l[1]) ? '' : ' target="_blank" rel="noopener"') + '>' + l[0] + (n.chips ? '' : ' <span aria-hidden="true">&rarr;</span>') + '</a>';
    }).join('');
    box.innerHTML = '<button type="button" class="nudge-x" aria-label="Close">&times;</button>' +
      '<span class="nudge-k">' + n.k + '</span><p class="nudge-t">' + n.t + '</p><p class="nudge-p">' + n.p + '</p>' +
      '<div class="' + (n.chips ? 'nudge-chips' : 'nudge-ctas') + '">' + links + '</div>';
    d.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('on'); });
    var close = function () { box.classList.remove('on'); setTimeout(function () { box.remove(); }, 300); d.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') { markClosed(k); close(); } };
    box.querySelector('.nudge-x').addEventListener('click', function () { markClosed(k); close(); });
    box.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function () { markUsed(k); setTimeout(close, 200); }); });
    d.addEventListener('keydown', esc);
  }

  /* ---- v3 header: dropdown menu, mobile menu, carousels, header state ---- */
  (function () {
  /* dropdown menu, mobile menu, carousels, header state. No dependencies. */
  var body = d.body, head = d.getElementById('gnav');
  /* menu overlay: tabs of colour cards, opened from the bar or the burger */
  var mm = d.getElementById('mm'), burger = d.querySelector('.mx-burger'), lastFocus = null;
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  function tab(k) {
    if (!mm) return;
    [].forEach.call(mm.querySelectorAll('.mm-tab'), function (t) {
      var on = t.getAttribute('data-tab') === k;
      t.setAttribute('aria-selected', on ? 'true' : 'false'); t.tabIndex = on ? 0 : -1;
    });
    [].forEach.call(mm.querySelectorAll('.mm-panel'), function (p) { p.hidden = p.id !== 'mm-p-' + k; });
    mm.classList.remove('on'); void mm.offsetWidth; mm.classList.add('on');      /* replays the card entrance */
  }
  function openMenu(k, from) {
    if (!mm) return;
    lastFocus = from || d.activeElement;
    mm.hidden = false; body.classList.add('mm-lock');
    if (burger) burger.setAttribute('aria-expanded', 'true');
    tab(k || 'learn');
    var sel = mm.querySelector('.mm-tab[aria-selected=true]'); if (sel) sel.focus();
  }
  function closeMenu() {
    if (!mm || mm.hidden) return;
    mm.classList.remove('on'); body.classList.remove('mm-lock');
    if (burger) burger.setAttribute('aria-expanded', 'false');
    setTimeout(function () { mm.hidden = true; }, reduce ? 0 : 220);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  /* coming back with the browser's Back button restores the page as it was left:
     a menu that was open when the visitor tapped a link must not come back open */
  window.addEventListener('pageshow', function () {
    if (!mm) return;
    mm.hidden = true; mm.classList.remove('on'); body.classList.remove('mm-lock');
    if (burger) burger.setAttribute('aria-expanded', 'false');
  });
  [].forEach.call(d.querySelectorAll('.mx-tab-open'), function (b) {
    b.addEventListener('click', function () { openMenu(b.getAttribute('data-tab'), b); });
  });
  if (burger) burger.addEventListener('click', function () { openMenu('learn', burger); });
  if (mm) {
    mm.addEventListener('click', function (e) {
      var t = e.target.closest('.mm-tab'); if (t) { tab(t.getAttribute('data-tab')); return; }
      if (e.target.closest('.mm-x') || e.target === mm) { closeMenu(); return; }
      var a = e.target.closest('a[href]'); if (a) closeMenu();                     /* same-page anchors scroll after closing */
    });
    mm.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') { closeMenu(); return; }
      var t = e.target.closest('.mm-tab');
      if (t && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) {
        var all = [].slice.call(mm.querySelectorAll('.mm-tab')), i = all.indexOf(t);
        var n = all[(i + (e.key === 'ArrowRight' ? 1 : all.length - 1)) % all.length]; tab(n.getAttribute('data-tab')); n.focus(); e.preventDefault();
      }
      if (e.key === 'Tab') {                                                       /* keep focus inside the open menu */
        var f = [].slice.call(mm.querySelectorAll('a[href],button:not([tabindex="-1"])')).filter(function (x) { return x.offsetParent !== null; });
        if (!f.length) return;
        if (e.shiftKey && d.activeElement === f[0]) { f[f.length - 1].focus(); e.preventDefault(); }
        else if (!e.shiftKey && d.activeElement === f[f.length - 1]) { f[0].focus(); e.preventDefault(); }
      }
    });
  }

  /* ---- motion system: ONE default rule for every page, no whitelist ----
     Headlines: each word rises out of a mask, line by line. Blocks and cards rise from below.
     Everything plays once, when it first enters the screen. Cards lift on hover (CSS).
     The targets are found from the page structure, so a new section animates without being listed.
     Reduced motion: nothing is hidden and nothing moves. */
  if ('IntersectionObserver' in window && !reduce) (function () {
    var scope = d.getElementById('main') || d.querySelector('main') || d.body;
    var SKIP = '.mm,.hero,.gnav,.cc,.nudge,.ah-panel,.pnav,.foot,footer,header,nav,script,style,template,noscript,[hidden],[aria-hidden="true"],[data-no-motion],#tm-pop,dialog';
    var BLOCK = /^(P|UL|OL|TABLE|FIGURE|BLOCKQUOTE|IMG|PICTURE|SVG|VIDEO|CANVAS|IFRAME|PRE|DETAILS|FORM|DL|H3|H4|H5|H6|A|BUTTON|HR)$/;
    var INLINE = /^(A|SPAN|EM|STRONG|B|I|BR|SMALL|CODE|MARK|BUTTON|SVG|IMG|SUP|SUB|LABEL|INPUT|TIME|ABBR|U)$/;
    var list = [], MAX = 500;
    function cs(e) { return getComputedStyle(e); }
    function shown(e) {
      var s = cs(e);
      if (s.display === 'none' || s.visibility === 'hidden' || /^(fixed|sticky|absolute)$/.test(s.position)) return false;
      var r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0;
    }
    function boxed(e) {
      var s = cs(e), bg = s.backgroundColor;
      return (bg !== 'rgba(0, 0, 0, 0)' && bg !== 'transparent') || parseFloat(s.borderTopWidth) > 0 || parseFloat(s.borderLeftWidth) > 0 || s.boxShadow !== 'none';
    }
    function onlyInline(e) {
      if (!e.children.length) return !!e.textContent.trim();
      return [].every.call(e.children, function (k) { return INLINE.test(k.tagName); });
    }
    function add(e, idx, card) {
      if (e.__mo || list.length >= MAX) return;
      e.__mo = 1; e.classList.add('mo-x');
      e.style.setProperty('--mo-d', (Math.min(idx || 0, 5) * 0.07).toFixed(2) + 's');
      if (card && !e.hasAttribute('data-tilt') && boxed(e)) e.classList.add('mo-card');
      list.push(e);
    }
    /* a headline is split into words, each inside its own mask; the line a word sits on is read at reveal time */
    function head(h) {
      if (h.__mo || list.length >= MAX) return;
      if (h.querySelector('a,button,input,svg,img,[data-tm],.tm-term') || /flex|grid/.test(cs(h).display)) { add(h, 0); return; }
      h.__mo = 1;
      var tw = d.createTreeWalker(h, NodeFilter.SHOW_TEXT), nodes = [], n;
      while ((n = tw.nextNode())) if (n.nodeValue.trim()) nodes.push(n);
      nodes.forEach(function (t) {
        var f = d.createDocumentFragment();
        t.nodeValue.split(/(\s+)/).forEach(function (part) {
          if (!part) return;
          if (/^\s+$/.test(part)) { f.appendChild(d.createTextNode(part)); return; }
          var w = d.createElement('span'), i = d.createElement('span');
          w.className = 'mo-w'; i.className = 'mo-wi'; i.textContent = part; w.appendChild(i); f.appendChild(w);
        });
        t.parentNode.replaceChild(f, t);
      });
      h.classList.add('mo-h'); list.push(h);
    }
    function walk(el) {
      [].forEach.call(el.children, function (c) {
        if (c.matches(SKIP) || !shown(c)) return;
        var s = cs(c), tag = c.tagName;
        if (/^H[12]$/.test(tag) || c.classList.contains('h-xl')) { head(c); return; }
        var kids = [].filter.call(c.children, function (k) { return !k.matches(SKIP) && shown(k); });
        var multi = kids.length >= 2 && kids.length <= 24 && s.overflowX === 'visible' && !/^(TABLE|FORM|SELECT)$/.test(tag) &&
          (/grid/.test(s.display) || (/flex/.test(s.display) && s.flexDirection.indexOf('column') < 0) || (/^(UL|OL)$/.test(tag) && boxed(kids[0])));
        if (multi) {
          kids.forEach(function (k, i) { if (/^H[12]$/.test(k.tagName)) head(k); else add(k, i, true); });
          return;
        }
        if (BLOCK.test(tag) || s.overflowX !== 'visible' || onlyInline(c)) { add(c, 0); return; }
        walk(c);
      });
    }
    walk(scope);
    if (!list.length) return;
    d.documentElement.classList.add('mo-on');
    function lines(h) {                                   /* line number of each word, for the stagger */
      var ws = h.querySelectorAll('.mo-w'), top = null, ln = -1;
      [].forEach.call(ws, function (w) {
        var y = Math.round(w.getBoundingClientRect().top / 4);
        if (top === null || Math.abs(y - top) > 1) { ln++; top = y; }
        w.firstChild.style.setProperty('--mo-l', ln);
      });
    }
    function done(e) {                                    /* once the entrance has played, hand the element's transitions back to hover */
      setTimeout(function () { e.classList.add('mo-done'); }, 1800);
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (en) {
        if (!en.isIntersecting) return;
        var e = en.target; io.unobserve(e);
        if (e.classList.contains('mo-h')) lines(e);
        e.classList.add('mo-in'); done(e);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    list.forEach(function (e) { io.observe(e); });
    /* print shows everything */
    window.addEventListener('beforeprint', function () { list.forEach(function (e) { e.classList.add('mo-in', 'mo-done'); }); });
  })();

  /* 3D tilt on the bee cards, pointer devices only */
  if (!reduce && window.matchMedia('(hover:hover) and (pointer:fine)').matches) {
    [].forEach.call(d.querySelectorAll('[data-tilt]'), function (el) {
      var base = getComputedStyle(el).transform; base = base === 'none' ? '' : base;
      el.addEventListener('pointermove', function (e) {
        var r = el.getBoundingClientRect(), x = (e.clientX - r.left) / r.width - .5, y = (e.clientY - r.top) / r.height - .5;
        el.classList.add('tilting');
        el.style.transform = 'perspective(900px) rotateY(' + (x * 12).toFixed(2) + 'deg) rotateX(' + (-y * 10).toFixed(2) + 'deg) translateZ(0)';
      });
      el.addEventListener('pointerleave', function () { el.classList.remove('tilting'); el.style.transform = ''; });
    });
  }

  /* carousels: arrow buttons appear only when the row overflows */
  [].slice.call(d.querySelectorAll('.rail-nav')).forEach(function (nav) {
    var rail = d.getElementById(nav.getAttribute('data-rail'));
    if (!rail) return;
    var btns = nav.querySelectorAll('.rail-btn');
    function upd() {
      var max = rail.scrollWidth - rail.clientWidth;
      nav.hidden = max < 8;
      btns[0].disabled = rail.scrollLeft < 8; btns[1].disabled = rail.scrollLeft > max - 8;
    }
    [].forEach.call(btns, function (b) {
      b.addEventListener('click', function () {
        var card = rail.firstElementChild, step = card ? card.getBoundingClientRect().width + 16 : rail.clientWidth * .8;
        rail.scrollBy({ left: step * +b.getAttribute('data-dir'), behavior: 'smooth' });
      });
    });
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); window.addEventListener('load', upd); upd();
  });

  /* header border and back-to-top once the reader scrolls */
  var top = d.querySelector('.to-top');
  function onScroll() {
    var y = window.scrollY;
    if (head) head.classList.toggle('scrolled', y > 8);
    if (top) top.classList.toggle('on', y > 900);
  }
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  })();

  if (!bar) return;
  /* section bar: the current section is the last one whose top has passed the reading line */
  var links = [].slice.call(bar.querySelectorAll('a[href^="#"]:not([data-filter])')), current = null, queued = false;
  var spots = links.map(function (a) { return { link: a, el: d.getElementById(a.getAttribute('href').slice(1)) }; })
    .filter(function (s) { return s.el; });
  function mark() {
    queued = false;
    var top = (gnav ? gnav.offsetHeight : 0) + bar.offsetHeight;
    var line = top + (window.innerHeight - top) * 0.35, found = null, best = -Infinity;
    var atBottom = window.innerHeight + window.scrollY >= d.documentElement.scrollHeight - 2;
    spots.forEach(function (s) {
      var y = s.el.getBoundingClientRect().top;
      if ((y <= line || atBottom && y < window.innerHeight) && y > best) { best = y; found = s.link; }
    });
    if (found === current) return;
    current = found;
    links.forEach(function (a) { a.removeAttribute('aria-current'); });
    if (!found) return;
    found.setAttribute('aria-current', 'true');
    var ul = found.closest('ul');
    if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = found.parentNode.offsetLeft - ul.offsetLeft - 24;
  }
  function queue() { if (!queued) { queued = true; requestAnimationFrame(mark); } }
  window.addEventListener('scroll', queue, { passive: true });
  window.addEventListener('resize', queue);
  window.addEventListener('load', queue);
  mark();
})();
