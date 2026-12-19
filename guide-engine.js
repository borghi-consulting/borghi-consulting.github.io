/* Interactive workshop guide for the members area. Content comes from the Worker (G), answers stay in this browser (localStorage). */
(function () {
  'use strict';
  window.BCGuide = { start: start };
  function start(G, hooks) {
  var D = G.data, X = G.explain, KEY = 'bc-guide-' + G.slug + '-v1';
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
        '<div>' + selectHtml(D.where, h.w, 'hw' + i, 'Where it sits') + '</div>' +
        '<div>' + selectHtml(D.blocks, h.b, 'hb' + i, 'Which Block') + '</div>' +
        '<p class="hint" id="hh' + i + '">' + esc(D.hint[h.b] || '') + '</p>' +
        '<div class="full"><label for="hr' + i + '">In one sentence, why I hold it</label><input class="f" id="hr' + i + '" maxlength="160" value="' + esc(h.r) + '"></div>' +
        '<button type="button" class="rm" data-i="' + i + '" aria-label="Remove holding ' + (i + 1) + '">Remove</button>';
      box.appendChild(r);
      ['n', 'r'].forEach(function (f) {
        var inp = $('h' + f + i); inp.addEventListener('input', function () { if (guard(inp)) h[f] = inp.value; else h[f] = ''; save(); });
      });
      $('hw' + i).addEventListener('change', function (e) { h.w = e.target.value; save(); });
      $('hb' + i).addEventListener('change', function (e) { h.b = e.target.value; $('hh' + i).textContent = D.hint[h.b] || ''; save(); });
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
    D.gaps.forEach(function (g) { box.appendChild(el('h3', { 'class': 'gh' }, esc(g[0]))); g[1].forEach(function (i) { box.appendChild(tick(i[0], i[1], S.gaps)); }); });
  }
  function gapCount() { var t = 0, n = 0; D.gaps.forEach(function (g) { g[1].forEach(function (i) { t++; if (S.gaps[i[0]]) n++; }); }); return { total: t, ticked: n, empty: t - n }; }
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
    [['routes-gain', D.routesGain], ['routes-risk', D.routesRisk]].forEach(function (p) {
      var box = $(p[0]); box.innerHTML = ''; p[1].forEach(function (r) { box.appendChild(tick(r[0], r[1] + '.', S.routes, r[2])); });
    });
  }
  function renderSteps() {
    var box = $('steps'); box.innerHTML = '';
    D.steps.forEach(function (s) {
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
  function paras(list) { return list.filter(function (x) { return typeof x === 'string'; }).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); }
  function chosen(list) { return '<ul>' + list.map(function (r) { return '<li class="' + (S.routes[r[0]] ? 'on' : '') + '"><b>' + esc(r[1]) + '.</b> ' + esc(r[2]) + '</li>'; }).join('') + '</ul>'; }
  function compose() {
    var c = gapCount(), today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' });
    var rows = S.holdings.filter(function (h) { return h.n || h.w || h.b || h.r; });
    var blank = rows.length ? 0 : 5, m = S.map || {};
    var h = '<div class="dtop"><div class="wm">UNCRYPTO <span>THE CRYPTO™</span><small>by Borghi Consulting™</small></div><div class="small">' + esc(G.subtitle) + '</div></div>' +
      '<p class="script">' + esc(G.title) + '</p><h1>My guide' + (S.name ? ', ' + esc(S.name) : '') + '</h1><p class="small">Made on ' + today + ' from my own answers, with the explanations from the workshop. Structure before speculation.</p>';
    h += '<h2>1. Who holds the keys</h2>' + paras(X.exchangeWallet);
    h += '<h3>What I hold</h3><table><tr><th style="width:24%">Holding</th><th style="width:19%">Where it sits</th><th style="width:19%">Block</th><th>Why I hold it</th></tr>';
    rows.forEach(function (r) { h += '<tr><td>' + esc(r.n) + '</td><td>' + esc(r.w) + '</td><td>' + esc(r.b) + '</td><td>' + esc(r.r) + '</td></tr>'; });
    for (var i = 0; i < blank; i++) h += '<tr><td>&nbsp;</td><td></td><td></td><td></td></tr>';
    h += '</table><p class="small">Amounts are left out on purpose. This page never holds a secret.</p>';
    h += '<h2 class="brk">2. The Blocks</h2><p>' + esc(X.blocks[0]) + '</p><div class="kv">' + X.blocks.filter(function (x) { return typeof x !== 'string'; }).map(function (b) { return '<b>' + esc(b[0]) + '</b><span>' + esc(b[1]) + '</span>'; }).join('') + '</div><p>' + esc(X.blocks[X.blocks.length - 1]) + '</p>';
    h += '<h3>Where my holdings sit in the Blocks</h3>' + (function () {
      var by = {}; rows.forEach(function (r) { var b = r.b || 'Not placed yet'; (by[b] = by[b] || []).push(r.n || 'Unnamed'); });
      var keys = Object.keys(by); if (!keys.length) return '<p class="small">Nothing placed yet. Return to your answers, add a holding and choose its Block.</p>';
      return '<div class="kv">' + keys.map(function (k) { return '<b>' + esc(k) + '</b><span>' + esc(by[k].join(', ')) + '</span>'; }).join('') + '</div>';
    })();
    h += '<h2 class="brk">3. The three gaps</h2>';
    D.gaps.forEach(function (g) { h += '<h3>' + esc(g[0]) + '</h3><p>' + esc(X.gaps[g[0]] || '') + '</p><ul>' + g[1].map(function (i) { return '<li class="' + (S.gaps[i[0]] ? 'on' : '') + '">' + esc(i[1]) + '</li>'; }).join('') + '</ul>'; });
    h += '<div class="note"><b>My result.</b> ' + c.empty + ' empty box' + (c.empty === 1 ? '' : 'es') + ' out of ' + c.total + '. ' + verdict(c.empty) + '</div>';
    h += '<h2 class="brk">4. Where capital goes</h2>' + paras(X.routes);
    h += '<h3>When part of a holding is taken out at a target. Ticked: the routes I want to understand better</h3>' + chosen(D.routesGain);
    h += '<h3>When risk is reduced at a line. Ticked: the routes I want to understand better</h3>' + chosen(D.routesRisk);
    h += '<h3>My rule, decided before the market moves</h3><p>' + (S.rule ? esc(S.rule) : '&nbsp;') + '</p><p class="small">A mapping exercise about how I think, not an instruction for any coin.</p>';
    h += '<h3>When something other than the market goes wrong</h3>' + paras(X.shield);
    h += '<h2 class="brk">5. My family map</h2><div class="kv"><b>The person who knows this map exists</b><span>' + esc(m.trusted) + '</span><b>The person who can help with the technical side</b><span>' + esc(m.helper) + '</span><b>Where the written page is kept</b><span>' + esc(m.page) + '</span><b>Where the seed phrase backup is kept</b><span>' + esc(m.seed) + '</span><b>I will review this map on</b><span>' + esc(fmtDate(m.review)) + '</span></div>';
    h += '<h3>Accounts and wallets, names only</h3><table><tr><th style="width:30%">Name</th><th style="width:22%">Exchange or wallet</th><th>Where the login email or the device is kept</th></tr>' + '<tr><td>&nbsp;</td><td></td><td></td></tr>'.repeat(6) + '</table>';
    h += '<div class="note"><b>Never on this page.</b> Seed phrases, passwords, private keys and recovery codes. The map only points to where things are and who can help.</div>';
    h += '<h2>6. My first steps</h2><ul>' + D.steps.map(function (s) { var d = S.steps[s[0]] || {}; return '<li class="' + (d.done ? 'on' : '') + '"><b>' + esc(s[2]) + '.</b> ' + esc(s[1]) + (d.date ? ' <i>By ' + esc(fmtDate(d.date)) + '.</i>' : '') + '</li>'; }).join('') + '</ul>';
    h += '<h2 class="brk">7. Spotting a scam</h2><p>Scams change shape, but they lean on the same few things. Watch for these.</p><ul class="plain">' + X.scam.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p><b>' + esc(X.scamClose) + '</b></p>';
    h += '<h2>8. A short glossary</h2><div class="kv">' + X.glossary.map(function (g) { return '<b>' + esc(g[0]) + '</b><span>' + esc(g[1]) + '</span>'; }).join('') + '</div>';
    h += '<h2>9. What comes next</h2><p>' + esc(X.ladder) + '</p>';
    h += '<div class="note"><b>Where to go from here.</b> The free 2-minute Quick Check at <a href="https://borghiconsulting.com/check">borghiconsulting.com/check</a>. At the end you can book a free 30 minute call with Alessandro or Giulia. There is no obligation.</div>';
    h += '<p class="script">We take our clients by the hand. Not by the wallet.</p>';
    h += '<div class="foot"><p>Educational information only. Not financial, legal or tax advice. Nothing in this guide is a recommendation about any asset. Our <a href="https://borghiconsulting.com/terms_UtC">Terms</a> and <a href="https://borghiconsulting.com/terms_UtC#privacy">Privacy Policy</a> apply.</p>' +
      '<p class="who"><b>Uncrypto The Crypto™ · Borghi Consulting™</b><br>Alessandro Borghi · Giulia D’Agostino<br>Perth, Western Australia</p></div>';
    $('doc').innerHTML = h;
  }
  function ctaLinks() {
    var s6 = $('s6'), box = el('div', { 'class': 'links', style: 'margin-top:1rem' });
    box.appendChild(el('a', { 'class': 'btn ghost', href: '/check' }, 'Take the 2-minute Quick Check'));
    s6.appendChild(el('p', { 'class': 'small', style: 'margin-top:1.2rem' }, 'When you are ready for the next step. It is free, takes about two minutes, and at the end you can book a free 30 minute call.')); s6.appendChild(box);
  }

  /* Saving as a PDF needs the Quick Check once. The guide itself is free to use. */
  function lockPanel(show) { var p = $('lock'); if (p) p.hidden = !show; }
  function wantPdf() {
    compose();
    if (hooks.unlocked()) { lockPanel(false); window.print(); return; }
    lockPanel(true); $('lock').scrollIntoView({ block: 'center' });
  }
  $('lockgo').addEventListener('click', function () {
    var b = $('lockgo'); b.disabled = true; b.textContent = 'One moment';
    hooks.code().then(function (code) { location.href = '/check?guide=' + encodeURIComponent(code); }, function () { b.disabled = false; b.textContent = 'Take the Quick Check'; $('lockerr').textContent = 'That did not work. Please try again.'; });
  });
  $('lockrefresh').addEventListener('click', function () {
    hooks.refresh().then(function (ok) { if (ok) { lockPanel(false); $('lockerr').textContent = ''; wantPdf(); } else $('lockerr').textContent = 'The Quick Check is not finished yet. Complete it, then come back and try again.'; });
  });

  $('build').addEventListener('click', function () { compose(); $('form').hidden = true; $('out').hidden = false; lockPanel(false); window.scrollTo(0, 0); });
  $('edit').addEventListener('click', function () { $('out').hidden = true; $('form').hidden = false; window.scrollTo(0, 0); });
  $('print').addEventListener('click', wantPdf);
  window.addEventListener('beforeprint', function () { if (!$('out').hidden) compose(); });
  $('reset').addEventListener('click', function () {
    if (!confirm('This clears everything you wrote on this device. Continue?')) return;
    try { localStorage.removeItem(KEY); } catch (e) {} mem = null; location.reload();
  });

  renderHold(); renderGaps(); renderRoutes(); renderSteps(); score(); ctaLinks(); progress();
  }
})();
