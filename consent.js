/* Cookie consent and visit statistics, the same on every page. No dependencies; styles are in site-nav.css.
   Nothing statistical loads before the Statistics opt-in. The choice is kept 12 months.
   site-nav.js loads this file; pages without site-nav.js (/check, /contact) include it directly. */
(function () {
  if (window.bcCookieSettings) return;                 /* already running */
  var d = document;
  var CF_TOKEN = '5a4a93a41f68414b8f08f4e0ef65087a';   /* Cloudflare Web Analytics site token; automatic injection must stay OFF so consent is respected */
  var CLARITY_ID = 'zqw43ja75y';                       /* Microsoft Clarity project (borghiconsulting.com) */
  var GA_EVENT = 'bc_pageview';                        /* Google Analytics 4 (tag in Cloudflare Zaraz): its trigger must be this event, never "Pageview" */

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
  function announce() { window.bcConsent = consent; d.dispatchEvent(new CustomEvent('bc-consent')); }
  function saveConsent(stats, prefs) {
    var hadStats = consent && consent.stats;
    consent = { v: 1, stats: !!stats, prefs: !!prefs, until: Date.now() + CONSENT_DAYS * 864e5 };
    try { localStorage.setItem(CONSENT_KEY, JSON.stringify(consent)); } catch (e) {}
    if (!prefs) { try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf('bc-used-') === 0) localStorage.removeItem(k); }); } catch (e) {} }
    if (stats) loadStats();
    if (hadStats && !stats) location.reload();     /* a loaded statistics script stops only with a reload */
    announce();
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
  if (consent) { announce(); if (consent.stats) loadStats(); } else consentUI(false);
})();
