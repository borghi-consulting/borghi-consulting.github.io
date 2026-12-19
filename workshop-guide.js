/* Interactive workshop guide. No network calls: everything lives in this browser (localStorage) and in the page. */
(function () {
  'use strict';
  var KEY = 'bc-workshop-guide-v1';
  var BOOK = [['Book with Alessandro', 'https://calendar.app.google/3esCHEhRyxo4A9hN7'], ['Book with Giulia', 'https://calendar.app.google/DDAH687Z8kctR2Ve6']];
  var WHERE = ['', 'Exchange account', 'My own wallet', 'Both', 'Not sure yet'];
  var BLOCKS = ['', 'SEED Block™', 'CORE Block™', 'YIELD Block™', 'INNOVATION Block™', 'Not sure yet'];
  var BLOCK_HINT = {
    'SEED Block™': 'Base of value. Stablecoins, the reserve.',
    'CORE Block™': 'Conviction. Proven coins held for years.',
    'YIELD Block™': 'Coins that work in place, such as staked Ethereum.',
    'INNOVATION Block™': 'Measured bets. Newer projects, kept small, with a written reason to enter and to leave.'
  };
  var GAPS = [
    ['Gap one, access', [
      ['a1', 'I know whether each holding sits in an exchange account or in a wallet I control myself.'],
      ['a2', 'One trusted person knows that these crypto holdings exist and roughly where to start looking.'],
      ['a3', 'That person knows where the written instructions are kept, even though they cannot open anything today.'],
      ['a4', 'The email account and phone behind every exchange login can be reached by someone I trust in an emergency.']]],
    ['Gap two, structure', [
      ['s1', 'I can say in one sentence why I hold each asset and what role it plays.'],
      ['s2', 'My long term holdings and the amounts I might use soon are kept in different places.'],
      ['s3', 'I chose on purpose which holdings sit on an exchange and which sit in a wallet.'],
      ['s4', 'If I run a business, my business funds and my personal funds are clearly separated.']]],
    ['Gap three, documentation', [
      ['d1', 'There is one written page that lists every exchange account and wallet, with no secrets on it.'],
      ['d2', 'The page says where the seed phrase backup is kept and who is meant to be able to reach it.'],
      ['d3', 'I keep a note of important dates and decisions, such as when I moved holdings and why.'],
      ['d4', 'I know the warning signs of a crypto scam, and my family knows them too.']]]
  ];
  var ROUTES_GAIN = [
    ['rg1', 'Liquidity Pathway', 'The amount settles in SEED Block™ at once.'],
    ['rg2', 'Reinvest Pathway', 'The amount goes back into the same coin, week by week.'],
    ['rg3', 'New Asset Pathway', 'The amount goes into another coin, week by week.'],
    ['rg4', 'Personal Pathway', 'The amount goes to you through the Gateway, when you withdraw.']
  ];
  var ROUTES_RISK = [
    ['rr1', 'Safety Reserve', 'The amount settles in SEED Block™ at once.'],
    ['rr2', 'Recovery Position', 'The amount goes into Bitcoin and Ethereum, week by week, from the low.'],
    ['rr3', 'Core Consolidation', 'The amount goes into the strongest CORE Block™ coin, week by week.']
  ];
  var STEPS = [
    ['p1', 'List what you hold on the family map, with no amounts and no secrets.', 'This week'],
    ['p2', 'Choose the person who should know the map exists, and tell them where it is kept.', 'This week'],
    ['p3', 'Write one sentence for each holding saying why you hold it. Mark any you cannot explain for review.', 'This month'],
    ['p4', 'Check the email account and phone number tied to every exchange login, and make sure they can be reached in an emergency.', 'This month'],
    ['p5', 'Complete the written plan on one page, keep it with your other important papers and review it twice a year.', 'Within three months']
  ];

  var mem = null;
  function load() {
    try { var r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch (e) {}
    return mem || null;
  }
  var S = load() || { name: '', holdings: [{}, {}, {}], gaps: {}, routes: {}, rule: '', map: {}, steps: {} };
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { mem = S; }
    var el = document.getElementById('saved'); if (el) el.textContent = 'Saved on this device';
    progress();
  }
  function $(id) { return document.getElementById(id); }
  function el(tag, attrs, html) { var e = document.createElement(tag); for (var k in attrs || {}) e.setAttribute(k, attrs[k]); if (html != null) e.innerHTML = html; return e; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }

  /* A seed phrase is 12 or 24 short lowercase words. Refuse to keep anything shaped like one. */
  function looksLikeSeed(v) {
    var w = String(v).trim().split(/\s+/);
    if (w.length < 12) return false;
    var ok = 0; w.forEach(function (x) { if (/^[a-z]{3,8}$/.test(x)) ok++; });
    return ok >= 12 && ok / w.length > 0.9;
  }
  function guard(input) {
    if (looksLikeSeed(input.value)) { input.value = ''; $('warn').hidden = false; $('warn').scrollIntoView({ block: 'center' }); return false; }
    $('warn').hidden = true; return true;
  }
  function getPath(k) { return k.split('.').reduce(function (o, p) { return o && o[p]; }, S) || ''; }
  function setPath(k, v) { var p = k.split('.'), o = S; while (p.length > 1) { var q = p.shift(); o[q] = o[q] || {}; o = o[q]; } o[p[0]] = v; }

  /* bound simple fields */
  document.querySelectorAll('[data-k]').forEach(function (i) {
    i.value = getPath(i.getAttribute('data-k'));
    i.addEventListener('input', function () { if (guard(i)) { setPath(i.getAttribute('data-k'), i.value); save(); } else { setPath(i.getAttribute('data-k'), ''); save(); } });
  });

  /* holdings */
  function selectHtml(opts, val, id, label) {
    return '<label for="' + id + '">' + label + '</label><select class="f" id="' + id + '">' + opts.map(function (o) { return '<option value="' + esc(o) + '"' + (o === val ? ' selected' : '') + '>' + (o || 'Choose') + '</option>'; }).join('') + '</select>';
  }
  function renderHold() {
    var box = $('hold'); box.innerHTML = '';
    S.holdings.forEach(function (h, i) {
      var r = el('div', { 'class': 'row' });
      r.innerHTML =
        '<div class="full"><label for="hn' + i + '">Holding, for example Bitcoin or Ethereum</label><input class="f" id="hn' + i + '" maxlength="60" value="' + esc(h.n) + '"></div>' +
        '<div>' + selectHtml(WHERE, h.w, 'hw' + i, 'Where it sits') + '</div>' +
        '<div>' + selectHtml(BLOCKS, h.b, 'hb' + i, 'Which Block') + '</div>' +
        '<p class="hint" id="hh' + i + '">' + esc(BLOCK_HINT[h.b] || '') + '</p>' +
        '<div class="full"><label for="hr' + i + '">In one sentence, why I hold it</label><input class="f" id="hr' + i + '" maxlength="160" value="' + esc(h.r) + '"></div>' +
        '<button type="button" class="rm" data-i="' + i + '" aria-label="Remove holding ' + (i + 1) + '">Remove</button>';
      box.appendChild(r);
      ['n', 'r'].forEach(function (f) {
        var inp = $('h' + f + i); inp.addEventListener('input', function () { if (guard(inp)) h[f] = inp.value; else h[f] = ''; save(); });
      });
      $('hw' + i).addEventListener('change', function (e) { h.w = e.target.value; save(); });
      $('hb' + i).addEventListener('change', function (e) { h.b = e.target.value; $('hh' + i).textContent = BLOCK_HINT[h.b] || ''; save(); });
    });
    box.querySelectorAll('.rm').forEach(function (b) { b.addEventListener('click', function () { S.holdings.splice(+b.getAttribute('data-i'), 1); if (!S.holdings.length) S.holdings.push({}); renderHold(); save(); }); });
  }
  $('addrow').addEventListener('click', function () { S.holdings.push({}); renderHold(); save(); var last = $('hn' + (S.holdings.length - 1)); if (last) last.focus(); });

  /* ticks */
  function tick(id, text, store, sub) {
    var l = el('label', { 'class': 'tk' });
    l.innerHTML = '<input type="checkbox" id="t_' + id + '"' + (store[id] ? ' checked' : '') + '><span>' + (sub ? '<b>' + esc(text) + '</b> ' + esc(sub) : esc(text)) + '</span>';
    l.firstChild.addEventListener('change', function (e) { store[id] = e.target.checked; save(); score(); });
    return l;
  }
  function renderGaps() {
    var box = $('gaps'); box.innerHTML = '';
    GAPS.forEach(function (g) { box.appendChild(el('h3', { 'class': 'gh' }, esc(g[0]))); g[1].forEach(function (i) { box.appendChild(tick(i[0], i[1], S.gaps)); }); });
  }
  function gapCount() { var t = 0, n = 0; GAPS.forEach(function (g) { g[1].forEach(function (i) { t++; if (S.gaps[i[0]]) n++; }); }); return { total: t, ticked: n, empty: t - n }; }
  function verdict(empty) {
    if (empty <= 2) return 'You are well placed. A short review is enough.';
    if (empty <= 6) return 'A focused afternoon will close most of it.';
    return 'This is a common starting point. The family map is the best place to begin.';
  }
  function score() {
    var c = gapCount();
    $('score').innerHTML = '<b>Your result.</b> ' + c.empty + ' empty box' + (c.empty === 1 ? '' : 'es') + ' out of ' + c.total + '. ' + verdict(c.empty);
  }
  function renderRoutes() {
    [['routes-gain', ROUTES_GAIN], ['routes-risk', ROUTES_RISK]].forEach(function (p) {
      var box = $(p[0]); box.innerHTML = ''; p[1].forEach(function (r) { box.appendChild(tick(r[0], r[1] + '.', S.routes, r[2])); });
    });
  }
  function renderSteps() {
    var box = $('steps'); box.innerHTML = '';
    STEPS.forEach(function (s) {
      var d = S.steps[s[0]] || (S.steps[s[0]] = {});
      var row = el('div', { 'class': 'step' });
      var l = el('label', { 'class': 'tk' }); l.innerHTML = '<input type="checkbox"' + (d.done ? ' checked' : '') + '><span><b>' + esc(s[2]) + '.</b> ' + esc(s[1]) + '</span>';
      l.firstChild.addEventListener('change', function (e) { d.done = e.target.checked; save(); });
      var dt = el('input', { type: 'date', 'aria-label': 'Date for: ' + s[1] }); dt.value = d.date || '';
      dt.addEventListener('input', function () { d.date = dt.value; save(); });
      row.appendChild(l); row.appendChild(dt); box.appendChild(row);
    });
  }

  function progress() {
    var c = gapCount(), parts = 0, done = 0;
    function p(v) { parts++; if (v) done++; }
    p(S.name); p(S.holdings.some(function (h) { return h.n; })); p(c.ticked > 0);
    p(Object.keys(S.routes).some(function (k) { return S.routes[k]; }) || S.rule); p(S.map.trusted && S.map.page);
    p(Object.keys(S.steps).some(function (k) { return S.steps[k] && S.steps[k].done; }));
    var pc = Math.round(done / parts * 100), bar = document.querySelector('.bar');
    $('barfill').style.width = pc + '%'; bar.setAttribute('aria-valuenow', pc);
  }

  /* the composed guide */
  function fmtDate(v) { if (!v) return ''; var d = new Date(v + 'T12:00:00'); return isNaN(d) ? v : d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }); }
  function compose() {
    var c = gapCount(), today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    var rows = S.holdings.filter(function (h) { return h.n || h.w || h.b || h.r; });
    var blank = rows.length ? 0 : 5;
    var h = '<div class="dtop"><div class="wm">UNCRYPTO <span>THE CRYPTO™</span><small>by Borghi Consulting™</small></div><div class="small">Workshop Guide</div></div>' +
      '<p class="script">Crypto and Your Family</p><h1>My guide' + (S.name ? ', ' + esc(S.name) : '') + '</h1><p class="small">Made on ' + today + ' from my own answers. Structure before speculation.</p>';
    h += '<h2>Who holds the keys</h2><table><tr><th style="width:24%">Holding</th><th style="width:19%">Where it sits</th><th style="width:19%">Block</th><th>Why I hold it</th></tr>';
    rows.forEach(function (r) { h += '<tr><td>' + esc(r.n) + '</td><td>' + esc(r.w) + '</td><td>' + esc(r.b) + '</td><td>' + esc(r.r) + '</td></tr>'; });
    for (var i = 0; i < blank; i++) h += '<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>';
    h += '</table>';
    h += '<h2>The three gaps</h2>';
    GAPS.forEach(function (g) { h += '<h3>' + esc(g[0]) + '</h3><ul>' + g[1].map(function (i) { return '<li class="' + (S.gaps[i[0]] ? 'on' : '') + '">' + esc(i[1]) + '</li>'; }).join('') + '</ul>'; });
    h += '<div class="note"><b>My result.</b> ' + c.empty + ' empty box' + (c.empty === 1 ? '' : 'es') + ' out of ' + c.total + '. ' + verdict(c.empty) + '</div>';
    var rg = ROUTES_GAIN.filter(function (r) { return S.routes[r[0]]; }), rr = ROUTES_RISK.filter(function (r) { return S.routes[r[0]]; });
    h += '<h2>Where capital goes, in my own words</h2>';
    h += '<h3>Routes I want to understand better when part of a holding is taken out at a target</h3>' + (rg.length ? '<ul>' + rg.map(function (r) { return '<li class="on"><b>' + esc(r[1]) + '.</b> ' + esc(r[2]) + '</li>'; }).join('') + '</ul>' : '<p class="small">None chosen.</p>');
    h += '<h3>Routes I want to understand better when risk is reduced at a line</h3>' + (rr.length ? '<ul>' + rr.map(function (r) { return '<li class="on"><b>' + esc(r[1]) + '.</b> ' + esc(r[2]) + '</li>'; }).join('') + '</ul>' : '<p class="small">None chosen.</p>');
    h += '<h3>My rule, decided before the market moves</h3><p>' + (S.rule ? esc(S.rule) : '&nbsp;') + '</p><p class="small">A mapping exercise about how I think, not an instruction for any coin.</p>';
    var m = S.map || {};
    h += '<h2>My family map</h2><div class="kv"><b>The person who knows this map exists</b><span>' + esc(m.trusted) + '</span><b>The person who can help with the technical side</b><span>' + esc(m.helper) + '</span><b>Where the written page is kept</b><span>' + esc(m.page) + '</span><b>Where the seed phrase backup is kept</b><span>' + esc(m.seed) + '</span><b>I will review this map on</b><span>' + esc(fmtDate(m.review)) + '</span></div>';
    h += '<div class="note"><b>Never on this page.</b> Seed phrases, passwords, private keys and recovery codes. The map only points to where things are and who can help.</div>';
    h += '<h2>My first steps</h2><ul>' + STEPS.map(function (s) { var d = S.steps[s[0]] || {}; return '<li class="' + (d.done ? 'on' : '') + '"><b>' + esc(s[2]) + '.</b> ' + esc(s[1]) + (d.date ? ' <i>By ' + esc(fmtDate(d.date)) + '.</i>' : '') + '</li>'; }).join('') + '</ul>';
    h += '<div class="note"><b>Where to go from here.</b> The free 2-minute Quick Check at borghiconsulting.com/check, or a free 30 minute call with Alessandro or Giulia. There is no obligation.</div>';
    h += '<p class="script">We take our clients by the hand. Not by the wallet.</p>';
    h += '<p class="foot">Educational information only. Not financial, legal or tax advice. Nothing in this guide is a recommendation about any asset. Uncrypto The Crypto™ by Borghi Consulting™.</p>';
    $('doc').innerHTML = h;
  }
  function ctaLinks() {
    var s6 = $('s6'), box = el('div', { 'class': 'links', style: 'margin-top:1rem' });
    box.appendChild(el('a', { 'class': 'btn ghost', href: '/check' }, 'Take the 2-minute Quick Check'));
    BOOK.forEach(function (b) { box.appendChild(el('a', { 'class': 'btn ghost', href: b[1], rel: 'noopener', target: '_blank' }, esc(b[0]))); });
    s6.appendChild(el('p', { 'class': 'small', style: 'margin-top:1.2rem' }, 'When you are ready for the next step, both are free and there is no obligation.')); s6.appendChild(box);
  }

  $('build').addEventListener('click', function () { compose(); $('form').hidden = true; $('out').hidden = false; window.scrollTo(0, 0); });
  $('edit').addEventListener('click', function () { $('out').hidden = true; $('form').hidden = false; window.scrollTo(0, 0); });
  $('print').addEventListener('click', function () { compose(); window.print(); });
  window.addEventListener('beforeprint', function () { compose(); });
  $('reset').addEventListener('click', function () {
    if (!confirm('This clears everything you wrote on this device. Continue?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {} mem = null; location.reload();
  });

  renderHold(); renderGaps(); renderRoutes(); renderSteps(); score(); ctaLinks(); progress();
})();
