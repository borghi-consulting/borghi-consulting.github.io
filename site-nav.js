/* Site navigation, shared by every page. No dependencies.
   1. Measures the fixed header and the section bar so sticky elements stack exactly.
   2. Highlights the section you are in.
   3. "Back" returns to the exact point before an in-page jump.
   4. Cookie-free visit statistics (Cloudflare Web Analytics), on once CF_TOKEN is set.
   5. One invitation per page view, chosen by the page: newsletter, Quick Check, 30-minute
      chat, Telegram or social. Closed: it rests until the browser closes. Used: it rests
      30 days. Other invitations keep showing. Nothing on the Terms pages. */
(function () {
  /* ---- settings ---- */
  var CF_TOKEN = '3490d048899e4e669366015dfd65bae3';                       /* Cloudflare Web Analytics site token: paste it here */
  var USED_DAYS = 30;                      /* an invitation someone used rests this many days */
  var NUDGE_DEPTH = 0.5;                   /* share of the page read before it shows */
  var NUDGE_MIN_SECONDS = 10;              /* and at least this long on the page */
  var PAGES = {                            /* invitations in order of priority, per page */
    '': ['newsletter', 'quickcheck', 'social'], 'index': ['newsletter', 'quickcheck', 'social'],
    'services': ['quickcheck', 'call', 'newsletter'], 'services_pricing': ['call', 'quickcheck'],
    'scenarios': ['quickcheck', 'call', 'newsletter'], 'about': ['call', 'social', 'newsletter'],
    'insights': ['newsletter', 'telegram', 'social'], 'what-does-diversification-mean-in-crypto': ['newsletter', 'telegram', 'social'],
    'tools': ['newsletter', 'telegram', 'quickcheck'], 'uncrypto_live_and_history': ['newsletter', 'telegram', 'quickcheck'],
    'gain_loss_calculator': ['newsletter', 'telegram', 'quickcheck'], 'glossary': ['newsletter', 'telegram', 'quickcheck'],
    'faq': ['quickcheck', 'call', 'newsletter'], 'collection': ['newsletter', 'telegram', 'social']
  };
  /* links copied from the live pages */
  var NUDGES = {
    newsletter: { k: 'Free newsletter', t: 'Structure before speculation, in your inbox.', p: 'Plain-language posts on crypto structure and risk. Free, and you can unsubscribe at any time.',
      links: [['Subscribe', 'https://thehive5dispatch.beehiiv.com']] },
    quickcheck: { k: 'Make Crypto Make Sense\u2122', t: 'Where does your portfolio sit?', p: 'The free 2-minute Quick Check is the first step. Your answers start your Hive Risk Profile\u2122.',
      links: [['Take the Quick Check', 'https://forms.gle/SapWaQJCXMnXCYEQA']] },
    call: { k: 'Free 30-minute chat', t: 'Talk it through with us.', p: 'Bring your questions and ask us directly. Pick whoever suits you.',
      links: [['Chat with Alessandro', 'https://calendar.app.google/3esCHEhRyxo4A9hN7'], ['Chat with Giulia', 'https://calendar.app.google/DDAH687Z8kctR2Ve6']] },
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
  back.addEventListener('click', function () {
    if (!stack.length) return;
    var y = stack.pop();
    window.scrollTo({ top: y, behavior: 'instant' });
    setTimeout(function () { if (Math.abs(window.scrollY - y) > 2) window.scrollTo({ top: y, behavior: 'instant' }); }, 250);
    if (!stack.length) back.hidden = true;
  });


  /* ---- Ask the hive: the site assistant, loaded after the page ---- */
  var ah = d.createElement('script'); ah.src = '/ask-hive.js?v=20261204c'; ah.defer = true; d.body.appendChild(ah);

  /* ---- cookie-free statistics ---- */
  if (CF_TOKEN) {
    var cf = d.createElement('script');
    cf.type = 'module'; cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    d.body.appendChild(cf);
  }

  /* ---- one invitation per page view ---- */
  var page = (location.pathname.split('/').pop() || '').toLowerCase().replace(/\.html$/, '');  /* clean URLs: /about and /about.html */
  function closed(k) { try { return sessionStorage.getItem('bc-closed-' + k) === '1'; } catch (e) { return false; } }
  function used(k) { try { return Date.now() < +(localStorage.getItem('bc-used-' + k) || 0); } catch (e) { return false; } }
  function markClosed(k) { try { sessionStorage.setItem('bc-closed-' + k, '1'); } catch (e) {} }
  function markUsed(k) { try { localStorage.setItem('bc-used-' + k, String(Date.now() + USED_DAYS * 864e5)); } catch (e) {} }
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
  function show(k, n) {
    var box = d.createElement('aside');
    box.className = 'nudge nudge-' + k; box.setAttribute('aria-label', n.k);
    var links = n.links.map(function (l) {
      return '<a class="' + (n.chips ? 'nudge-chip' : 'nudge-cta') + '" href="' + l[1] + '" target="_blank" rel="noopener">' + l[0] + (n.chips ? '' : ' <span aria-hidden="true">&rarr;</span>') + '</a>';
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

  if (!bar || !('IntersectionObserver' in window)) return;
  var links = [].slice.call(bar.querySelectorAll('a[href^="#"]:not([data-filter])')), map = {};
  links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
  var obs = new IntersectionObserver(function (entries) {
    entries.forEach(function (e) {
      if (!e.isIntersecting) return;
      var k = map[e.target.id];
      if (!k) return;
      links.forEach(function (a) { a.removeAttribute('aria-current'); });
      k.setAttribute('aria-current', 'true');
      var ul = k.closest('ul');
      if (ul && ul.scrollWidth > ul.clientWidth) ul.scrollLeft = k.parentNode.offsetLeft - ul.offsetLeft - 24;
    });
  }, { rootMargin: '-140px 0px -60% 0px' });
  Object.keys(map).forEach(function (id) { var el = d.getElementById(id); if (el) obs.observe(el); });
})();
