/* Step-by-step guide for the members area. One question per screen. Content comes from the Worker (G); answers stay in this browser and,
   only if the member agrees at the end, are also kept on the member's account (hooks.save). */
(function () {
  'use strict';
  window.BCGuide = { start: start };
  function start(G, hooks) {
    var D = G.data, X = G.explain, KEY = 'bc-guide-' + G.slug + '-v2', mem = null;
    var blank = function () { return { name: hooks.name || '', h: [{}], g: {}, routes: {}, rule: '', map: {}, steps: {}, cur: 'welcome', consent: false }; };
    function load() { try { var r = localStorage.getItem(KEY); if (r) return JSON.parse(r); } catch (e) {} return mem; }
    var S = load() || hooks.answers || blank();
    if (!S.h || !S.h.length) S.h = [{}];
    var $ = function (id) { return document.getElementById(id); };
    var W = $('wiz');
    function esc(s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
    function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) { mem = S; } var el = $('saved'); if (el) el.textContent = 'Saved on this device'; }
    function looksLikeSeed(v) { var w = String(v).trim().split(/\s+/); if (w.length < 12) return false; var ok = 0; w.forEach(function (x) { if (/^[a-z]{3,8}$/.test(x)) ok++; }); return ok >= 12 && ok / w.length > 0.9; }

    var TYPE = {}; D.whereTypes.forEach(function (t) { TYPE[t[0]] = t; });
    var SECTIONS = { s1: 'Part 1 · Where your crypto sits', s2: 'Part 2 · The three gaps', s3: 'Part 3 · When a target is hit', s4: 'Part 4 · Your family map', s5: 'Part 5 · Your first steps' };

    /* the list of screens depends on how many coins were added */
    function screens() {
      var L = ['welcome', 'intro1'];
      S.h.forEach(function (h, i) { L.push('coin:' + i, 'where:' + i, 'work:' + i, 'block:' + i, 'why:' + i, 'more:' + i); });
      L.push('ms1', 'gap:0', 'gap:1', 'gap:2', 'ms2', 'routes:gain', 'routes:risk', 'rule', 'ms3', 'fam:trusted', 'fam:helper', 'fam:page', 'fam:seed', 'fam:review', 'accounts', 'ms4', 'steps', 'ms5', 'final');
      return L;
    }
    function go(id) { S.cur = id; save(); render(); window.scrollTo(0, 0); }
    function step(d) { var L = screens(), i = L.indexOf(S.cur); go(L[Math.max(0, Math.min(L.length - 1, i + d))]); }
    function progress() {
      var L = screens(), i = L.indexOf(S.cur), pc = Math.round(i / (L.length - 1) * 100);
      $('barfill').style.width = pc + '%'; $('bar').setAttribute('aria-valuenow', pc);
    }

    /* small building blocks */
    function nav(opts) {
      opts = opts || {};
      return '<div class="wnav">' + (opts.noBack ? '' : '<button type="button" class="btn ghost" id="wback">Back</button>') +
        '<button type="button" class="btn" id="wnext"' + (opts.disabled ? ' disabled' : '') + '>' + esc(opts.next || 'Continue') + '</button></div>' + (opts.skip ? '<p class="skip"><button type="button" class="linkbtn" id="wskip">Skip this one</button></p>' : '');
    }
    function opts(list, sel, multi) {
      return (multi ? '<p class="multi">Choose as many as you like</p>' : '') + '<div class="opts' + (multi ? ' mult' : '') + '" role="' + (multi ? 'group' : 'radiogroup') + '">' + list.map(function (o, i) {
        var on = multi ? sel.indexOf(o.v) > -1 : sel === o.v;
        return '<button type="button" class="opt' + (on ? ' on' : '') + '" data-i="' + i + '" role="' + (multi ? 'checkbox' : 'radio') + '" aria-checked="' + on + '"><b>' + esc(o.t) + '</b>' + (o.s ? '<span>' + esc(o.s) + '</span>' : '') + (o.tag ? '<em>' + esc(o.tag) + '</em>' : '') + '</button>';
      }).join('') + '</div>';
    }
    function chips(list, sel, multi) {
      return (multi ? '<p class="multi">Choose as many as you like</p>' : '') + '<div class="chips' + (multi ? ' mult' : '') + '">' + list.map(function (t, i) {
        var on = multi ? sel.indexOf(t) > -1 : sel === t;
        return '<button type="button" class="chip' + (on ? ' on' : '') + '" data-i="' + i + '" aria-pressed="' + on + '">' + esc(t) + '</button>';
      }).join('') + '</div>';
    }
    function head(secKey, title, lead) { return (secKey ? '<p class="sec">' + SECTIONS[secKey] + '</p>' : '') + '<h2>' + title + '</h2>' + (lead ? '<p class="lead">' + lead + '</p>' : ''); }
    function textField(id, label, val, max, ph) {
      return '<label class="fl" for="' + id + '">' + label + '</label><input class="f" id="' + id + '" maxlength="' + (max || 80) + '" value="' + esc(val) + '" placeholder="' + esc(ph || '') + '" autocomplete="off"><p class="warn" id="warn" hidden>That looks like a seed phrase. We cleared it. Never type one here.</p>';
    }
    function guardInput(inp, set) {
      inp.addEventListener('input', function () {
        var w = $('warn');
        if (looksLikeSeed(inp.value)) { inp.value = ''; if (w) w.hidden = false; set(''); } else { if (w) w.hidden = true; set(inp.value); }
        save();
      });
    }
    function bindNav(onNext, ok) {
      var b = $('wback'); if (b) b.addEventListener('click', function () { step(-1); });
      var n = $('wnext'); if (n) n.addEventListener('click', function () { if (!n.disabled) (onNext || function () { step(1); })(); });
      var s = $('wskip'); if (s) s.addEventListener('click', function () { step(1); });
    }
    function enable(ok) { var n = $('wnext'); if (n) n.disabled = !ok; }

    /* holdings helpers */
    function cur(id) { return S.h[+id.split(':')[1]]; }
    function coinName(h) { return h.n || 'this coin'; }
    function suggestFor(h) {
      if (h.y === 'staked' || h.y === 'lent' || h.y === 'pooled') return ['YIELD Block™', 'You said it is ' + (h.y === 'pooled' ? 'in a liquidity pool' : h.y) + '. Anything staked, lent or pooled sits in the YIELD Block, whatever the coin.'];
      return D.suggest[h.t] || null;
    }
    function placeLabel(h) { var t = TYPE[h.w]; if (!t) return ''; var y = h.y === 'staked' ? ' · staked' : h.y === 'lent' ? ' · lent' : h.y === 'pooled' ? ' · in a pool' : ''; return (h.w === 'unsure' ? 'Not sure yet' : (h.a ? h.a + ' · ' : '') + (h.w === 'exchange' ? 'Exchange' : h.w === 'wallet' ? 'Wallet app' : 'Hardware wallet')) + y; }
    function tidy() { S.h = S.h.filter(function (h) { return h.n; }); if (!S.h.length) S.h = [{}]; }
    function placed() { return S.h.filter(function (h) { return h.n; }); }

    /* the screens */
    var R = {};
    R.welcome = function () {
      W.innerHTML = '<p class="sec">' + esc(G.title) + ' · ' + esc(G.subtitle) + '</p><h1>Your guide, made by you</h1>' +
        '<p class="lead">Five short parts, one question at a time. It takes about five minutes. At the end you get a guide with your own answers in it.</p>' +
        '<p class="private">Never type a seed phrase, a password or an amount here. Nothing you write leaves this device unless you choose it at the end.</p>' +
        textField('nm', 'What should we call you?', S.name, 40, 'Your first name') + nav({ noBack: true, next: 'Start', disabled: !S.name });
      var i = $('nm'); guardInput(i, function (v) { S.name = v; enable(!!v.trim()); }); bindNav(function () { hooks.event('started'); step(1); });
      i.addEventListener('keydown', function (e) { if (e.key === 'Enter' && S.name.trim()) { hooks.event('started'); step(1); } });
    };
    R.intro1 = function () {
      W.innerHTML = head('s1', 'Every holding sits in one of three places', 'Neither is wrong. What matters is that you know which is which.') +
        '<div class="opts static">' + D.whereTypes.slice(0, 3).map(function (t) { return '<div class="opt"><b>' + esc(t[1]) + '</b><span>' + esc(t[2]) + '</span></div>'; }).join('') + '</div>' + nav();
      bindNav();
    };
    R.coin = function (id) {
      var h = cur(id); h.q = h.q || '';
      W.innerHTML = head('s1', 'Which coin or token do you hold?', 'Start typing and pick it from the list. If yours is not there, type its name.') +
        '<label class="fl" for="cq">Coin or token</label><input class="f" id="cq" maxlength="40" autocomplete="off" value="' + esc(h.n || '') + '" placeholder="Bitcoin, Ethereum, Solana">' +
        '<div class="pick" id="pick" role="listbox" aria-label="Matching coins"></div><p class="warn" id="warn" hidden>That looks like a seed phrase. We cleared it. Never type one here.</p>' + nav({ disabled: !h.n });
      var inp = $('cq'), box = $('pick');
      function list() {
        var q = inp.value.trim().toLowerCase(); if (!q) { box.innerHTML = ''; return; }
        var m = D.coins.filter(function (c) { return c[0].toLowerCase().indexOf(q) > -1 || c[1].toLowerCase().indexOf(q) === 0; }).slice(0, 6);
        box.innerHTML = m.map(function (c, i) { return '<button type="button" class="pk" data-i="' + i + '" role="option"><b>' + esc(c[0]) + '</b> <span>' + esc(c[1]) + '</span></button>'; }).join('') +
          (m.some(function (c) { return c[0].toLowerCase() === q; }) ? '' : '<button type="button" class="pk own" data-own="1" role="option">Use “' + esc(inp.value.trim()) + '” as I typed it</button>');
        box.querySelectorAll('.pk').forEach(function (b) {
          b.addEventListener('click', function () {
            if (b.getAttribute('data-own')) { h.n = inp.value.trim(); h.t = ''; } else { var c = m[+b.getAttribute('data-i')]; h.n = c[0]; h.t = c[1]; }
            inp.value = h.n; box.innerHTML = ''; save(); enable(true); step(1);
          });
        });
      }
      inp.addEventListener('input', function () {
        if (looksLikeSeed(inp.value)) { inp.value = ''; $('warn').hidden = false; } else $('warn').hidden = true;
        var q = inp.value.trim(), c = D.coins.filter(function (x) { return x[0].toLowerCase() === q.toLowerCase(); })[0];
        h.n = q; h.t = c ? c[1] : ''; save(); enable(!!q); list();
      });
      inp.addEventListener('keydown', function (e) { if (e.key === 'Enter' && h.n) { e.preventDefault(); step(1); } });
      bindNav(); if (!h.n) inp.focus();
    };
    R.where = function (id) {
      var h = cur(id);
      function draw() {
        var v = D.venues[h.w], venue = '';
        if (v) venue = '<p class="fl">Which one?</p>' + chips(v.concat(['Another']), h.a, false) + (h.a === 'Another' || (h.a && v.indexOf(h.a) < 0) ? '' : '') +
          (h.other ? '<label class="fl" for="vo">Its name</label><input class="f" id="vo" maxlength="40" value="' + esc(h.a === 'Another' ? '' : h.a) + '">' : '');
        W.innerHTML = head('s1', 'Where does ' + esc(coinName(h)) + ' sit?') +
          opts(D.whereTypes.map(function (t) { return { v: t[0], t: t[1], s: t[2] }; }), h.w, false) + venue + nav({ disabled: !h.w });
        W.querySelectorAll('.opts .opt').forEach(function (b) { b.addEventListener('click', function () { h.w = D.whereTypes[+b.getAttribute('data-i')][0]; h.a = ''; h.other = false; save(); draw(); }); });
        var vl = D.venues[h.w];
        W.querySelectorAll('.chips .chip').forEach(function (b) {
          b.addEventListener('click', function () {
            var t = (vl.concat(['Another']))[+b.getAttribute('data-i')];
            if (t === 'Another') { h.other = true; h.a = ''; } else { h.other = false; h.a = t; }
            save(); draw(); if (h.other) $('vo').focus();
          });
        });
        var vo = $('vo'); if (vo) vo.addEventListener('input', function () { h.a = vo.value.trim(); save(); });
        bindNav();
      }
      draw();
    };
    R.work = function (id) {
      var h = cur(id), can = D.stakeable.indexOf(h.t) > -1;
      W.innerHTML = head('s1', 'Is ' + esc(coinName(h)) + ' working in place?', 'Some holdings earn rewards while they stay where they are. That changes the Block they belong to.') +
        opts(D.working.map(function (w) { return { v: w[0], t: w[1], s: w[2] }; }), h.y, false) + nav({ disabled: !h.y });
      W.querySelectorAll('.opt').forEach(function (b) { b.addEventListener('click', function () { h.y = D.working[+b.getAttribute('data-i')][0]; h.b = ''; h.bset = false; save(); render(); }); });
      bindNav();
    };
    R.block = function (id) {
      var h = cur(id), sg = suggestFor(h), working = h.y === 'staked' || h.y === 'lent' || h.y === 'pooled';
      if (!h.b && !h.bset && sg) { h.b = sg[0]; h.bset = true; save(); }
      var list = D.blockCards.map(function (b) { return { v: b[0], t: b[0] === 'Not sure yet' ? b[0] : b[0] + ' · ' + b[1], s: b[2], tag: sg && b[0] === sg[0] ? 'Suggested for ' + coinName(h) : '' }; });
      var note = (h.b === 'YIELD Block™' || working) ? '<div class="note">' + esc(D.yieldNote) + '</div>' : (D.stakeable.indexOf(h.t) > -1 && h.y !== 'unsure' ? '<p class="small">' + esc(coinName(h)) + ' can be staked. If you do that later, it moves to the YIELD Block, which needs an adequate level of knowledge first.</p>' : '');
      W.innerHTML = head('s1', 'Which Block does ' + esc(coinName(h)) + ' belong to?', (sg ? 'We suggest one, with the reason. You can keep it or change it. ' + esc(sg[1]) : esc(D.suggestNone))) + opts(list, h.b, false) + note + nav({ disabled: !h.b });
      W.querySelectorAll('.opt').forEach(function (b) { b.addEventListener('click', function () { h.b = D.blockCards[+b.getAttribute('data-i')][0]; save(); render(); }); });
      bindNav();
    };
    R.why = function (id) {
      var h = cur(id); h.r = h.r || [];
      W.innerHTML = head('s1', 'Why do you hold ' + esc(coinName(h)) + '?', 'Tap all that apply. You can add a few words of your own if you like.') + chips(D.why, h.r, true) +
        textField('rt', 'In your own words, optional', h.rt || '', 120) + nav({ skip: false });
      W.querySelectorAll('.chip').forEach(function (b) { b.addEventListener('click', function () { var t = D.why[+b.getAttribute('data-i')], k = h.r.indexOf(t); if (k > -1) h.r.splice(k, 1); else h.r.push(t); save(); b.classList.toggle('on'); b.setAttribute('aria-pressed', k < 0); }); });
      guardInput($('rt'), function (v) { h.rt = v; }); bindNav();
    };
    R.more = function (id) {
      var i = +id.split(':')[1], h = S.h[i], last = i === S.h.length - 1;
      W.innerHTML = head('s1', esc(coinName(h)) + ' is placed.', 'Do you hold another coin?') +
        '<div class="wnav"><button type="button" class="btn" id="wadd"' + (S.h.length >= 12 ? ' disabled' : '') + '>Add another coin</button><button type="button" class="btn ghost" id="wdone">That is all</button></div><p class="skip"><button type="button" class="linkbtn" id="wback">Back</button></p>';
      $('wback').addEventListener('click', function () { step(-1); });
      $('wadd').addEventListener('click', function () { if (last) { S.h.push({}); } go('coin:' + (i + 1)); });
      $('wdone').addEventListener('click', function () { tidy(); go('ms1'); });
    };
    function milestone(title, body, next) {
      W.innerHTML = '<div class="ms"><div class="tick" aria-hidden="true">✓</div><p class="sec">Part complete</p><h2>' + title + '</h2>' + body + '</div>' + nav({ next: next || 'Continue' }); bindNav();
    }
    R.ms1 = function () {
      var p = placed(), ex = p.filter(function (h) { return h.w === 'exchange'; }).length, ow = p.filter(function (h) { return h.w === 'wallet' || h.w === 'hardware'; }).length, un = p.filter(function (h) { return h.w === 'unsure' || !h.w; }).length;
      var by = {}; p.forEach(function (h) { var b = h.b || 'Not placed'; by[b] = (by[b] || 0) + 1; });
      milestone('You have mapped ' + p.length + ' holding' + (p.length === 1 ? '' : 's') + '.',
        '<p class="lead">' + ex + ' on exchanges, ' + ow + ' in your own wallets' + (un ? ', ' + un + ' still to find out' : '') + '.</p><p>' + Object.keys(by).map(function (k) { return esc(k) + ': ' + by[k]; }).join(' · ') + '</p>' +
        '<p class="small">Most people never write this down. You now have.</p>');
    };
    R.gap = function (id) {
      var gi = +id.split(':')[1], g = D.gaps[gi], keys = g[1];
      W.innerHTML = head('s2', esc(g[0]), esc(X.gaps[g[0]] || '')) + '<div class="yn">' + keys.map(function (k) {
        var v = S.g[k[0]];
        return '<div class="ynrow"><p>' + esc(k[1]) + '</p><div class="yb"><button type="button" class="chip' + (v === true ? ' on' : '') + '" data-k="' + k[0] + '" data-v="1" aria-pressed="' + (v === true) + '">Yes</button><button type="button" class="chip' + (v === false ? ' on' : '') + '" data-k="' + k[0] + '" data-v="0" aria-pressed="' + (v === false) + '">Not yet</button></div></div>';
      }).join('') + '</div>' + nav();
      W.querySelectorAll('.yb .chip').forEach(function (b) {
        b.addEventListener('click', function () { var k = b.getAttribute('data-k'); S.g[k] = b.getAttribute('data-v') === '1'; save(); var row = b.parentNode; row.querySelectorAll('.chip').forEach(function (c) { var on = c === b; c.classList.toggle('on', on); c.setAttribute('aria-pressed', on); }); });
      });
      bindNav();
    };
    function gapCount() { var t = 0, n = 0; D.gaps.forEach(function (g) { g[1].forEach(function (i) { t++; if (S.g[i[0]] === true) n++; }); }); return { total: t, yes: n, empty: t - n }; }
    function verdict(e) { return e <= 2 ? 'You are well placed. A short review is enough.' : e <= 6 ? 'A focused afternoon will close most of it.' : 'This is a common starting point. The family map, next, is the best place to begin.'; }
    R.ms2 = function () { var c = gapCount(); milestone('You have checked the three gaps.', '<p class="lead">' + c.yes + ' of ' + c.total + ' boxes are ticked. ' + verdict(c.empty) + '</p>'); };
    R.routes = function (id) {
      var gain = id === 'routes:gain', list = gain ? D.routesGain : D.routesRisk;
      W.innerHTML = head('s3', gain ? 'When part of a holding is taken out at a target' : 'When risk is reduced at a line', esc(X.routes[0]) + ' Tap the routes you would like to understand better. This is a mapping exercise about how you think, not an instruction for any coin.') +
        opts(list.map(function (r) { return { v: r[0], t: r[1], s: r[2] }; }), Object.keys(S.routes).filter(function (k) { return S.routes[k]; }), true) + nav();
      W.querySelectorAll('.opt').forEach(function (b) { b.addEventListener('click', function () { var r = list[+b.getAttribute('data-i')][0]; S.routes[r] = !S.routes[r]; save(); var on = !!S.routes[r]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); });
      bindNav();
    };
    R.rule = function () {
      W.innerHTML = head('s3', 'Your rule, decided before the market moves', 'One sentence about what you will do when a number is hit. Writing it while the market is quiet is the point. You can skip this.') + textField('ru', 'My rule', S.rule, 160) + nav({ skip: true });
      guardInput($('ru'), function (v) { S.rule = v; }); bindNav();
    };
    R.ms3 = function () { milestone('You have thought it through before it happens.', '<p class="lead">That is the part most people do in a hurry, when the number is already on the screen.</p>'); };
    R.fam = function (id) {
      var k = id.split(':')[1], Q = {
        trusted: ['The person who knows this map exists', 'Who should know that this map exists and where to find it?', D.family.trusted, 'trusted'],
        helper: ['The person who can help with the technical side', 'Who could help them with the technical side if needed?', D.family.helper, 'helper'],
        page: ['Where the written page is kept', 'Where will the written page be kept?', D.family.page, 'page'],
        seed: ['Where the seed phrase backup is kept', 'Where is your seed phrase backup kept? A location only, never the words.', D.family.seed, 'seed'],
        review: ['', 'When will you look at this map again?', null, 'review']
      }[k];
      if (k === 'review') {
        W.innerHTML = head('s4', Q[1], 'A map that is not reviewed goes out of date. Pick a moment now.') + chips(D.review.map(function (r) { return r[0]; }), (D.review.filter(function (r) { return r[1] === S.map.rm; })[0] || [''])[0], false) + nav({ disabled: !S.map.rm });
        W.querySelectorAll('.chip').forEach(function (b) { b.addEventListener('click', function () { S.map.rm = D.review[+b.getAttribute('data-i')][1]; save(); render(); }); });
        bindNav(); return;
      }
      var val = S.map[Q[3]] || '', known = Q[2].indexOf(val) > -1;
      W.innerHTML = head('s4', Q[1], k === 'trusted' ? 'The map tells your family what exists and where to look. It contains no secrets.' : '') + chips(Q[2], val, false) +
        '<label class="fl" for="fo">Or write it in your own words</label><input class="f" id="fo" maxlength="80" value="' + (known ? '' : esc(val)) + '"><p class="warn" id="warn" hidden>That looks like a seed phrase. We cleared it. Never type one here.</p>' + nav({ disabled: !val });
      W.querySelectorAll('.chip').forEach(function (b) { b.addEventListener('click', function () { S.map[Q[3]] = Q[2][+b.getAttribute('data-i')]; save(); render(); }); });
      guardInput($('fo'), function (v) { S.map[Q[3]] = v; enable(!!v.trim()); W.querySelectorAll('.chip').forEach(function (c) { c.classList.remove('on'); }); }); bindNav();
    };
    function accounts() {
      var by = {}, order = [];
      placed().forEach(function (h) { if (!h.w) return; var name = h.w === 'unsure' ? 'Place still to find' : (h.a || (h.w === 'exchange' ? 'Exchange, name to add' : 'Wallet, name to add')); var kind = h.w === 'unsure' ? 'Not sure yet' : h.w === 'exchange' ? 'Exchange' : h.w === 'wallet' ? 'Wallet app' : 'Hardware wallet'; var k = name + '|' + kind; if (!by[k]) { by[k] = { name: name, kind: kind, coins: [] }; order.push(k); } by[k].coins.push(h.n); });
      return order.map(function (k) { return by[k]; });
    }
    R.accounts = function () {
      var a = accounts();
      W.innerHTML = head('s4', 'Your accounts and wallets', 'We filled this in from your answers, so there is nothing to type. These names go into the family map.') +
        '<div class="acc">' + (a.length ? a.map(function (x) { return '<div class="opt"><b>' + esc(x.name) + '</b><span>' + esc(x.kind) + ' · ' + esc(x.coins.join(', ')) + '</span></div>'; }).join('') : '<p>No holdings added yet.</p>') + '</div>' + nav();
      bindNav();
    };
    R.ms4 = function () { milestone('Your family map is drawn.', '<p class="lead">If something happened tomorrow, the people who matter would know where to start.</p>'); };
    R.steps = function () {
      W.innerHTML = head('s5', 'Which of these will you do?', 'Small steps, in this order. Tap the ones you commit to. They go into your guide as a checklist.') +
        opts(D.steps.map(function (s) { return { v: s[0], t: s[2], s: s[1] }; }), Object.keys(S.steps).filter(function (k) { return S.steps[k]; }), true) + nav();
      W.querySelectorAll('.opt').forEach(function (b) { b.addEventListener('click', function () { var k = D.steps[+b.getAttribute('data-i')][0]; S.steps[k] = !S.steps[k]; save(); var on = !!S.steps[k]; b.classList.toggle('on', on); b.setAttribute('aria-checked', on); }); });
      bindNav();
    };
    R.ms5 = function () { var n = Object.keys(S.steps).filter(function (k) { return S.steps[k]; }).length; milestone('You have chosen your first steps.', '<p class="lead">' + (n ? n + ' step' + (n === 1 ? '' : 's') + ' committed.' : 'You can add steps later.') + ' Your guide is ready.</p>', 'See my guide'); };

    /* final: summary, preview, and the way to the full PDF */
    function summaryHtml() {
      var c = gapCount(), p = placed();
      return '<div class="sum"><div><b>' + p.length + '</b><span>holdings mapped</span></div><div><b>' + c.yes + '/' + c.total + '</b><span>boxes ticked</span></div><div><b>' + Object.keys(S.steps).filter(function (k) { return S.steps[k]; }).length + '</b><span>first steps chosen</span></div></div>';
    }
    function previewHtml() {
      var p = placed();
      return '<div class="prev"><p class="sec">Preview of your guide</p><h3>What I hold</h3><table><tr><th>Holding</th><th>Where it sits</th><th>Block</th></tr>' + p.slice(0, 4).map(function (h) { return '<tr><td>' + esc(h.n) + '</td><td>' + esc(placeLabel(h)) + '</td><td>' + esc(h.b) + '</td></tr>'; }).join('') + '</table>' +
        (p.length > 4 ? '<p class="small">and ' + (p.length - 4) + ' more</p>' : '') + '<div class="fade"><p><b>The full guide also has</b></p><ul><li>The Blocks and where your holdings sit in them</li><li>The three gaps, explained, with your result</li><li>Your routes and your rule</li><li>Your family map and your accounts</li><li>Your first steps as a checklist</li><li>How to spot a scam, and a short glossary</li></ul></div></div>';
    }
    R.final = function () {
      hooks.event('completed');
      var u = hooks.unlocked();
      W.innerHTML = '<p class="sec">Your guide is ready</p><h2>' + (S.name ? esc(S.name) + ', here is what you built' : 'Here is what you built') + '</h2>' + summaryHtml() + previewHtml() +
        (u ? '<div class="cta"><p><b>Your full guide is unlocked.</b></p><div class="wnav"><button class="btn" type="button" id="wpdf">Save as PDF</button><button class="btn ghost" type="button" id="wview">Read it here first</button></div><p class="small">Save as PDF opens your browser’s print window. Choose Save as PDF as the destination. On a phone, use Share and then Save to Files.</p></div>' :
        '<div class="cta"><p><b>Want the complete guide as a PDF?</b></p><p>It is free. Here is how it works:</p><ol class="how"><li>Tick the box below if you want your answers kept, so you can open the guide again from any device.</li><li>Press Get my full guide. A two-minute Quick Check opens.</li><li>When you finish it, press Back to your guide. Your PDF is unlocked and the Save as PDF button appears here.</li></ol>' +
        '<label class="acc"><input type="checkbox" id="cons"' + (S.consent ? ' checked' : '') + '><span>Keep a copy of my answers on my account, so I can open the guide from any device. I can ask for it to be removed at any time.</span></label>' +
        '<div class="wnav"><button class="btn" type="button" id="wqc">Get my full guide</button></div><p class="err" id="werr" role="alert"></p><p class="skip"><button type="button" class="linkbtn" id="wfin">I have finished the Quick Check</button></p></div>') +
        '<p class="skip"><button type="button" class="linkbtn" id="wback">Back to my answers</button></p>';
      $('wback').addEventListener('click', function () { step(-1); });
      if (u) { $('wpdf').addEventListener('click', wantPdf); $('wview').addEventListener('click', showDoc); return; }
      $('cons').addEventListener('change', function (e) { S.consent = e.target.checked; save(); });
      $('wqc').addEventListener('click', function () {
        var b = $('wqc'); b.disabled = true; b.textContent = 'One moment';
        (S.consent ? hooks.save(S) : Promise.resolve()).then(function () { return hooks.code(); }).then(function (code) { location.href = '/check?guide=' + encodeURIComponent(code); },
          function () { b.disabled = false; b.textContent = 'Get my full guide'; $('werr').textContent = 'That did not work. Please try again.'; });
      });
      $('wfin').addEventListener('click', function () { hooks.refresh().then(function (ok) { if (ok) render(); else $('werr').textContent = 'The Quick Check is not finished yet. Complete it, then come back and try again.'; }); });
    };

    /* the composed guide */
    function fmtDate(months) { var d = new Date(); d.setMonth(d.getMonth() + months); return d.toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }); }
    function paras(list) { return list.filter(function (x) { return typeof x === 'string'; }).map(function (t) { return '<p>' + esc(t) + '</p>'; }).join(''); }
    function chosen(list) { return '<ul>' + list.map(function (r) { return '<li class="' + (S.routes[r[0]] ? 'on' : '') + '"><b>' + esc(r[1]) + '.</b> ' + esc(r[2]) + '</li>'; }).join('') + '</ul>'; }
    function compose() {
      var c = gapCount(), today = new Date().toLocaleDateString('en-AU', { day: 'numeric', month: 'long', year: 'numeric' }), p = placed(), m = S.map || {};
      var h = '<div class="dtop"><div class="wm">UNCRYPTO <span>THE CRYPTO™</span><small>by Borghi Consulting™</small></div><div class="small">' + esc(G.subtitle) + '</div></div>' +
        '<p class="script">' + esc(G.title) + '</p><h1>My guide' + (S.name ? ', ' + esc(S.name) : '') + '</h1><p class="small">Made on ' + today + ' from my own answers, with the explanations from the workshop. Structure before speculation.</p>';
      h += '<h2>1. Who holds the keys</h2>' + paras(X.exchangeWallet) + '<h3>What I hold</h3><table><tr><th style="width:22%">Holding</th><th style="width:24%">Where it sits</th><th style="width:20%">Block</th><th>Why I hold it</th></tr>' +
        p.map(function (x) { return '<tr><td>' + esc(x.n) + '</td><td>' + esc(placeLabel(x)) + '</td><td>' + esc(x.b) + '</td><td>' + esc((x.r || []).concat(x.rt ? [x.rt] : []).join('; ')) + '</td></tr>'; }).join('') + '</table><p class="small">Amounts are left out on purpose. This page never holds a secret.</p>';
      h += '<h2 class="brk">2. The Blocks</h2><p>' + esc(X.blocks[0]) + '</p><div class="kv">' + X.blocks.filter(function (x) { return typeof x !== 'string'; }).map(function (b) { return '<b>' + esc(b[0]) + '</b><span>' + esc(b[1]) + '</span>'; }).join('') + '</div><p>' + esc(X.blocks[X.blocks.length - 1]) + '</p>';
      h += '<h3>Where my holdings sit in the Blocks</h3>' + (function () { var by = {}; p.forEach(function (x) { var b = x.b || 'Not placed yet'; (by[b] = by[b] || []).push(x.n); }); var k = Object.keys(by); return k.length ? '<div class="kv">' + k.map(function (b) { return '<b>' + esc(b) + '</b><span>' + esc(by[b].join(', ')) + '</span>'; }).join('') + '</div>' : '<p class="small">Nothing placed yet.</p>'; })();
      h += '<h2 class="brk">3. The three gaps</h2>';
      D.gaps.forEach(function (g) { h += '<h3>' + esc(g[0]) + '</h3><p>' + esc(X.gaps[g[0]] || '') + '</p><ul>' + g[1].map(function (i) { return '<li class="' + (S.g[i[0]] === true ? 'on' : '') + '">' + esc(i[1]) + '</li>'; }).join('') + '</ul>'; });
      h += '<div class="note"><b>My result.</b> ' + c.yes + ' of ' + c.total + ' boxes ticked. ' + verdict(c.empty) + '</div>';
      h += '<h2 class="brk">4. Where capital goes</h2>' + paras(X.routes) + '<h3>When part of a holding is taken out at a target. Ticked: the routes I want to understand better</h3>' + chosen(D.routesGain) + '<h3>When risk is reduced at a line. Ticked: the routes I want to understand better</h3>' + chosen(D.routesRisk);
      h += '<h3>My rule, decided before the market moves</h3><p>' + (S.rule ? esc(S.rule) : 'Not written yet.') + '</p><p class="small">A mapping exercise about how I think, not an instruction for any coin.</p><h3>When something other than the market goes wrong</h3>' + paras(X.shield);
      h += '<h2 class="brk">5. My family map</h2><div class="kv"><b>The person who knows this map exists</b><span>' + esc(m.trusted) + '</span><b>The person who can help with the technical side</b><span>' + esc(m.helper) + '</span><b>Where the written page is kept</b><span>' + esc(m.page) + '</span><b>Where the seed phrase backup is kept</b><span>' + esc(m.seed) + '</span><b>I will review this map on</b><span>' + (m.rm ? esc(fmtDate(m.rm)) : '') + '</span></div>';
      h += '<h3>Accounts and wallets, names only</h3><table><tr><th style="width:30%">Name</th><th style="width:22%">Type</th><th>Holdings on it</th></tr>' + accounts().map(function (a) { return '<tr><td>' + esc(a.name) + '</td><td>' + esc(a.kind) + '</td><td>' + esc(a.coins.join(', ')) + '</td></tr>'; }).join('') + '</table>';
      h += '<div class="note"><b>Never on this page.</b> Seed phrases, passwords, private keys and recovery codes. The map only points to where things are and who can help.</div>';
      h += '<h2>6. My first steps</h2><ul>' + D.steps.map(function (s) { return '<li class="' + (S.steps[s[0]] ? 'on' : '') + '"><b>' + esc(s[2]) + '.</b> ' + esc(s[1]) + '</li>'; }).join('') + '</ul>';
      h += '<h2 class="brk">7. Spotting a scam</h2><p>Scams change shape, but they lean on the same few things. Watch for these.</p><ul class="plain">' + X.scam.map(function (t) { return '<li>' + esc(t) + '</li>'; }).join('') + '</ul><p><b>' + esc(X.scamClose) + '</b></p>';
      h += '<h2>8. A short glossary</h2><div class="kv">' + X.glossary.map(function (g) { return '<b>' + esc(g[0]) + '</b><span>' + esc(g[1]) + '</span>'; }).join('') + '</div>';
      h += '<h2>9. What comes next</h2><p>' + esc(X.ladder) + '</p><p class="script">Structure before speculation.</p>';
      h += '<div class="foot"><p>Educational information only. Not financial, legal or tax advice. Nothing in this guide is a recommendation about any asset. Our <a href="https://borghiconsulting.com/terms_UtC">Terms</a> and <a href="https://borghiconsulting.com/terms_UtC#privacy">Privacy Policy</a> apply.</p><p class="who"><b>Uncrypto The Crypto™ · Borghi Consulting™</b><br>Alessandro Borghi · Giulia D’Agostino<br>Perth, Western Australia</p></div>';
      $('doc').innerHTML = h;
    }
    function showDoc() { compose(); W.hidden = true; $('bar').hidden = true; $('out').hidden = false; window.scrollTo(0, 0); }
    function wantPdf() { if (!hooks.unlocked()) return; compose(); showDoc(); window.print(); }
    $('print').addEventListener('click', wantPdf);
    $('edit').addEventListener('click', function () { $('out').hidden = true; W.hidden = false; $('bar').hidden = false; render(); });
    window.addEventListener('beforeprint', function () { if (!$('out').hidden) compose(); });

    var lastShown = null;
    function render() {
      var id = S.cur, L = screens(); if (L.indexOf(id) < 0) id = S.cur = 'welcome';
      var t = id.split(':')[0]; (R[t] || R.welcome)(id); progress();
      var PART = { coin: 1, where: 1, work: 1, block: 1, why: 1, more: 1, gap: 2, routes: 3, rule: 3, fam: 4, accounts: 4, steps: 5 }; if (PART[t]) hooks.event('part' + PART[t]);
      if (id !== lastShown) { lastShown = id; W.classList.remove('enter'); void W.offsetWidth; W.classList.add('enter'); if (window.scrollY > 120) window.scrollTo({ top: 0, behavior: 'smooth' }); } var hd = W.querySelector('h1,h2'); if (hd) { hd.setAttribute('tabindex', '-1'); }
    }
    render();
    return { reset: function () { try { localStorage.removeItem(KEY); } catch (e) {} mem = null; } };
  }
})();
