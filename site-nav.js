/* Site navigation, shared by every page. No dependencies.
   1. Measures the fixed header and the section bar so sticky elements stack exactly.
   2. Highlights the section you are in.
   3. "Back" returns to the exact point before an in-page jump.
   4. Cookie-free visit statistics (Cloudflare Web Analytics), on once CF_TOKEN is set.
   5. One gentle invitation per visit, at most once every 30 days: newsletter on learning
      pages, Quick Check on Scenarios, Services and About, nothing on Terms and pricing. */
(function () {
  /* ---- settings ---- */
  var CF_TOKEN = '3490d048899e4e669366015dfd65bae3';                       /* Cloudflare Web Analytics site token: paste it here */
  var NUDGE_DAYS = 30;                     /* days before an invitation can show again */
  var NUDGE_DEPTH = 0.55;                  /* share of the page read before it shows */
  var NUDGE_MIN_SECONDS = 15;              /* and at least this long on the page */
  var PAGES = {                            /* which invitation each page shows */
    'index.html': 'newsletter', '': 'newsletter', 'insights.html': 'newsletter', 'tools.html': 'newsletter',
    'uncrypto_live_and_history.html': 'newsletter', 'gain_loss_calculator.html': 'newsletter',
    'glossary.html': 'newsletter', 'what-does-diversification-mean-in-crypto.html': 'newsletter',
    'scenarios.html': 'quickcheck', 'services.html': 'quickcheck', 'about.html': 'quickcheck'
  };
  var NUDGES = {
    newsletter: { k: 'Free newsletter', t: 'Structure before speculation, in your inbox.', p: 'Plain-language posts on crypto structure and risk. Free, and you can unsubscribe at any time.', cta: 'Subscribe', href: 'https://thehive5dispatch.beehiiv.com' },
    quickcheck: { k: 'Make Crypto Make Sense\u2122', t: 'Where does your portfolio sit?', p: 'The free 2-minute Quick Check is the first step. Your answers start your Hive Risk Profile\u2122.', cta: 'Take the Quick Check', href: 'https://forms.gle/SapWaQJCXMnXCYEQA' }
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


  /* ---- cookie-free statistics ---- */
  if (CF_TOKEN) {
    var cf = d.createElement('script');
    cf.type = 'module'; cf.src = 'https://static.cloudflareinsights.com/beacon.min.js';
    cf.setAttribute('data-cf-beacon', JSON.stringify({ token: CF_TOKEN }));
    d.body.appendChild(cf);
  }

  /* ---- one invitation per visit ---- */
  var page = (location.pathname.split('/').pop() || '').toLowerCase();
  var kind = PAGES[page];
  var KEY = 'bc-nudge-until';
  function blocked() { try { return Date.now() < +(localStorage.getItem(KEY) || 0); } catch (e) { return true; } }
  function rest() { try { localStorage.setItem(KEY, String(Date.now() + NUDGE_DAYS * 864e5)); } catch (e) {} }
  if (kind && NUDGES[kind] && !blocked()) {
    var t0 = Date.now(), shown = false;
    var check = function () {
      if (shown) return;
      var de = d.documentElement, depth = (window.scrollY + window.innerHeight) / de.scrollHeight;
      if (depth < NUDGE_DEPTH || (Date.now() - t0) / 1000 < NUDGE_MIN_SECONDS) return;
      shown = true; window.removeEventListener('scroll', check); show(NUDGES[kind]);
    };
    window.addEventListener('scroll', check, { passive: true });
  }
  function show(n) {
    var box = d.createElement('aside');
    box.className = 'nudge'; box.setAttribute('aria-label', n.k);
    box.innerHTML = '<button type="button" class="nudge-x" aria-label="Close">&times;</button>' +
      '<span class="nudge-k">' + n.k + '</span><p class="nudge-t">' + n.t + '</p><p class="nudge-p">' + n.p + '</p>' +
      '<a class="nudge-cta" href="' + n.href + '" target="_blank" rel="noopener">' + n.cta + ' <span aria-hidden="true">&rarr;</span></a>';
    d.body.appendChild(box);
    requestAnimationFrame(function () { box.classList.add('on'); });
    rest();
    var close = function () { box.classList.remove('on'); setTimeout(function () { box.remove(); }, 300); d.removeEventListener('keydown', esc); };
    var esc = function (e) { if (e.key === 'Escape') close(); };
    box.querySelector('.nudge-x').addEventListener('click', close);
    box.querySelector('.nudge-cta').addEventListener('click', function () { setTimeout(close, 200); });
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
