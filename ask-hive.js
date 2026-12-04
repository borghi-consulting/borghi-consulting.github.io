/* Ask the hive: answers questions from the pages of this website only.
   No AI, no outside data, nothing sent anywhere. The index (search-index.json) is
   built from the published pages and loaded only when someone opens the panel. */
(function () {
  var d = document;
  var BEES = ['bee-alessandro.webp', 'bee-giulia.webp'];
  var LINKS = {
    converter: 'uncrypto_live_and_history.html#converter', history: 'uncrypto_live_and_history.html#history',
    quick: 'https://forms.gle/SapWaQJCXMnXCYEQA',
    chatA: 'https://calendar.app.google/3esCHEhRyxo4A9hN7', chatG: 'https://calendar.app.google/DDAH687Z8kctR2Ve6',
    advisers: 'faq.html#faq-advisers'
  };
  var STARTERS = ['What is the Hive Block Strategy™?', 'How do I get started?', 'What are the Hive Flow Routes™?',
    'Do you hold my crypto?', 'What is the Quick Check?', 'What are the Scenarios?'];
  var STOP = ('a an the of to in on at for and or is are was be been do does did i me my mine you your we our us it its ' +
    'this that these those with about what whats which who whom why when where how can could should would will shall ' +
    'please tell explain mean means meaning there any some just also than then so if as by from into more most much very ' +
    'like want need know get give show define definition difference between vs versus').split(' ');
  var SYN = {
    start: ['begin', 'started', 'first', 'step'], begin: ['start', 'first'], cost: ['price', 'programme', 'programmes', 'session'],
    fee: ['price', 'programme'], pricing: ['programme', 'price'], programme: ['programmes', 'program'], program: ['programme'],
    contact: ['chat', 'book', 'call', 'connect'], call: ['chat', 'book', 'session'], book: ['chat', 'call'],
    telegram: ['community', 'connect'], social: ['connect', 'follow', 'youtube', 'instagram'], newsletter: ['dispatch', 'subscribe'],
    safe: ['security', 'shield'], security: ['shield', 'protocol'], hack: ['security', 'shield', 'compromise'],
    stablecoin: ['flow'], cash: ['flow', 'liquidity'], risk: ['zone', 'ladder'], zone: ['ladder', 'risk'],
    route: ['routes', 'flow'], routes: ['route', 'flow'], block: ['blocks', 'strategy'], blocks: ['block', 'strategy'],
    hold: ['custody', 'funds'], keys: ['custody', 'seed', 'wallet'], cancel: ['cancellation', 'cancellations', 'refund'],
    refund: ['cancellation', 'refunds'], privacy: ['personal', 'information', 'data'], advice: ['advisers', 'educational']
  };
  var MARKET = /\b(price|prices|worth|chart|value)\b[^?]*\b(btc|bitcoin|eth|ethereum|sol|solana|xrp|bnb|ltc|litecoin|ada|cardano|link|chainlink|coin|coins|token|crypto)\b|\b(btc|bitcoin|eth|ethereum|solana|xrp|bnb|litecoin|cardano|chainlink)\b[^?]*\b(price|worth|today|now|pump|moon|crash|dump|rally)\b|\b(predict\w*|forecast\w*|prediction|bull run|go up|go down|next week|tomorrow|this year)\b/i;
  var ADVICE = /\b(should i|shall i|good time|good investment|worth (buying|it)|which coin|what coin|best coin|recommend\w*|buy\w*|sell\w*|invest\w*|tax\w*|legal advice|financial advice for me|make (some |more |quick |easy )?money|get rich|earn money|quick profit|guaranteed|double my)\b/i;
  /* questions with a clear intent go straight to the right places */
  var INTENTS = [
    [/\b(nfts?|naughty seals?|opensea|cartoon seals?|mascot)\b/i, ['collection.html']],
    [/\b(currenc\w*|aud|eur|euros?|dollars?|usdt|stripe|card|payments?|pay (with|in|by))\b/i, ['faq.html#faq-payments', 'terms_UtC.html#s9']],
    [/\b(reviews?|testimonials?|what (do )?(clients|people) say|case (history|histories|studies)|results?)\b/i, ['index.html#reviews', 'index.html#solved']],
    [/\b(consultan\w*|advis\w*|licensed|who are you)\b/i, ['faq.html#faq-advisers', 'faq.html#faq-what-is', 'about.html']],
    [/\b(consumer|rights|acl|guarantee\w*)\b/i, ['faq.html#faq-consumer-rights', 'terms_UtC.html#s8']],
    [/\b(pause|suspend\w*|holiday)\b/i, ['faq.html#faq-pause', 'terms_UtC.html#s10']],
    [/\b(lock.?in|contract|minimum|how long|duration|commit\w*)\b/i, ['faq.html#faq-commitment', 'services.html#programmes']],
    [/\b(reschedul\w*|move (a|my) session|cancel (a|my) session|miss (a|my) session)\b/i, ['faq.html#faq-move-session', 'terms_UtC.html#s10']],
    [/\b(cancel\w*|refund\w*|stop my|end my|leave the programme)\b/i, ['faq.html#faq-cancel', 'terms_UtC.html#s10']],
    [/\b(famil\w*|business\w*|kids|children|partner|company)\b/i, ['faq.html#faq-families', 'faq.html#faq-who']],
    [/\b(online|in person|face to face|zoom|meet in person|where are (the )?sessions)\b/i, ['faq.html#faq-online', 'faq.html#faq-sessions']],
    [/\b(group|groups|uncrypto access)\b/i, ['faq.html#faq-access', 'services.html#programmes']],
    [/\b(free|quiz|quizzes|free resources?)\b/i, ['faq.html#faq-free', 'tools.html', 'faq.html#faq-follow']],
    [/\b(cost|costs|price|prices|pricing|fee|fees|how much|subscription|subscribe to a programme|pay)\b/i, ['faq.html#faq-programmes', 'services.html#programmes', 'faq.html#faq-commitment']],
    [/\b(telegram|whatsapp|facebook|instagram|youtube|linkedin|tiktok|social|community|follow)\b/i, ['faq.html#faq-follow', 'index.html#connect']],
    [/\b(contact|talk to|speak to|book|call|meeting|email)\b/i, ['faq.html#faq-start', 'faq.html#still']],
    [/\b(start|begin|get started|first step|new to crypto|beginner)\b/i, ['faq.html#faq-start', 'faq.html#faq-experience', 'scenarios.html#start']],
    [/\b(privacy|private data|my data|personal (data|information|details)|cookies?|tracking)\b/i, ['terms_UtC.html#s28', 'terms_UtC.html#s33', 'terms_UtC.html#s35']],
    [/\b(hold|custody|move|keys)\b.*\b(my|our)\b|\b(my|our)\b.*\b(hold|custody|keys|seed phrase)\b/i, ['faq.html#faq-hold-funds']]
  ];
  var HELLO = /^\s*(hi|hello|hey|ciao|g'?day|good (morning|afternoon|evening))\b/i;

  var idx = null, loading = null, beeTurn = 0;

  function norm(s) {
    return s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[™®]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
  }
  function stem(w) {
    if (w.length > 4 && /ies$/.test(w)) return w.slice(0, -3) + 'y';
    if (w.length > 5 && /ing$/.test(w)) return w.slice(0, -3);
    if (w.length > 3 && /s$/.test(w) && !/ss$/.test(w)) return w.slice(0, -1);
    return w;
  }
  function tokens(s) { return norm(s).split(' ').filter(function (w) { return w && STOP.indexOf(w) < 0; }).map(stem); }

  function load() {
    if (idx) return Promise.resolve(idx);
    if (loading) return loading;
    loading = fetch('search-index.json', { cache: 'no-cache' }).then(function (r) { return r.json(); }).then(function (j) {
      idx = j.entries.map(function (e) {
        e._ti = tokens(e.ti); e._tx = tokens(e.x + ' ' + (e.k || '')); e._nt = norm(e.ti);
        return e;
      });
      return idx;
    });
    return loading;
  }

  function search(q) {
    var base = tokens(q);
    if (!base.length) return [];
    var extra = [];
    base.forEach(function (w) { (SYN[w] || []).forEach(function (x) { extra.push(stem(x)); }); });
    var core = norm(q).split(' ').filter(function (w) { return w && STOP.indexOf(w) < 0; }).join(' ');
    var all = norm(q).split(' ').filter(Boolean);
    var boost = {};
    INTENTS.forEach(function (it) { if (it[0].test(q)) it[1].forEach(function (u, i) { boost[u] = Math.max(boost[u] || 0, 18 - i * 3); }); });
    return idx.map(function (e) {
      var s = 0, hit = 0;
      base.forEach(function (w) {
        var inT = e._ti.indexOf(w) >= 0, inX = e._tx.indexOf(w) >= 0;
        if (!inT && w.length >= 4) inT = e._ti.some(function (x) { return x.indexOf(w) === 0; }) && (s -= 0.6, true);   /* cancel -> cancellation */
        if (!inX && w.length >= 4) inX = e._tx.some(function (x) { return x.indexOf(w) === 0; });
        if (inT) s += 3; if (inX) s += 1; if (inT || inX) hit++;
      });
      var tw = norm(e.ti).split(' ');
      all.forEach(function (w) { if (tw.indexOf(w) >= 0) s += 0.5; });   /* the whole question, small words included */
      extra.forEach(function (w) { if (e._ti.indexOf(w) >= 0) s += 1; else if (e._tx.indexOf(w) >= 0) s += 0.3; });
      if (core && e._nt === core) s += 12; else if (core.length > 3 && e._nt.indexOf(core) >= 0) s += 6;
      var cov = hit / base.length;
      if (boost[e.u]) { s += boost[e.u]; cov = Math.max(cov, 1); }
      s *= (0.4 + 0.6 * cov) * ({ term: 1.15, faq: 1.2, section: 1, page: 0.6 }[e.t] || 1);
      return { e: e, s: s, cov: cov };
    }).filter(function (r) { return r.s > 0; }).sort(function (a, b) { return b.s - a.s; });
  }

  /* ---------- interface ---------- */
  var launch, panel, log, input, opened = false;
  function el(tag, cls, html) { var x = d.createElement(tag); if (cls) x.className = cls; if (html != null) x.innerHTML = html; return x; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function bee(i) { return '<img class="ah-bee" src="' + BEES[i] + '" width="22" height="32" alt="" decoding="async">'; }
  function short(t, n) { if (t.length <= n) return t; var c = t.slice(0, n), e = Math.max(c.lastIndexOf('. '), c.lastIndexOf('? ')); return e > 80 ? c.slice(0, e + 1) : c.replace(/\s+\S*$/, '') + '…'; }
  function cta(e) { return e.t === 'term' ? 'Open in the glossary' : e.t === 'faq' ? 'Open the full answer' : e.t === 'page' ? 'Open the page' : 'Go to this section'; }
  function badge(e) { return e.t === 'term' ? 'Glossary' : e.t === 'faq' ? (e.p === 'Questions' ? 'Questions people ask us' : 'FAQ · ' + e.p) : e.p; }

  function say(html, who) {
    var row = el('div', 'ah-row ' + (who === 'me' ? 'ah-me' : 'ah-bot'));
    if (who !== 'me') { row.innerHTML = bee(beeTurn); beeTurn = 1 - beeTurn; }
    var b = el('div', 'ah-msg', html); row.appendChild(b); log.appendChild(row);
    /* a new answer is read from its first line; anything else keeps the bottom in view */
    log.scrollTop = (who !== 'me' && row.offsetHeight > log.clientHeight * 0.6) ? row.offsetTop - log.offsetTop - 8 : log.scrollHeight;
    return row;
  }
  function typing() { var r = say('<span class="ah-dots" aria-label="Looking through the site"><i></i><i></i><i></i></span>'); beeTurn = 1 - beeTurn; return r; }
  function link(u, t, ext, sub) { return '<a href="' + u + '"' + (ext ? ' target="_blank" rel="noopener"' : '') + '>' + t + ' <span aria-hidden="true">&rarr;</span>' + (sub ? '<small>' + sub + '</small>' : '') + '</a>'; }

  function answer(q) {
    say(esc(q), 'me');
    var t = typing();
    load().then(function () {
      setTimeout(function () {
        t.remove();
        if (HELLO.test(q) && tokens(q).length <= 2) {
          say('Hello! Ask me anything about the method, the programmes, the free tools or the words you meet in crypto. I answer from the pages of this website and show you exactly where to read more.');
        } else if (ADVICE.test(q)) {
          say('<p>I cannot tell anyone what to do with their own crypto: everything here is education, not personal advice. The Quick Check is the first step to see where your portfolio sits, or you can talk it through in a free 30-minute chat.</p><div class="ah-links">' +
            link(LINKS.quick, 'Take the Quick Check', true) + link(LINKS.chatA, 'Chat with Alessandro', true) + link(LINKS.chatG, 'Chat with Giulia', true) + link(LINKS.advisers, 'Are you financial advisers?') + '</div>');
        } else if (MARKET.test(q)) {
          say('<p>I only know what is on this website, so I cannot give prices, charts or market calls.</p><div class="ah-links">' +
            link(LINKS.converter, 'Live prices: Live converter') + link(LINKS.history, 'A price on a past date') + '</div>');
        } else {
          var r = search(q);
          if (!r.length || r[0].s < 3 || r[0].cov < 0.5) {
            say('<p>I could not find that on the site. Try other words, or ask us directly:</p><div class="ah-links">' +
              link(LINKS.chatA, 'Chat with Alessandro', true) + link(LINKS.chatG, 'Chat with Giulia', true) + link('glossary.html', 'Browse the glossary') + '</div>');
          } else {
            var top = r[0].e, seen = {}, rel = [];
            seen[top.u] = 1;
            for (var i = 1; i < r.length && rel.length < 3; i++) {
              var e = r[i].e; if (seen[e.u] || r[i].s < r[0].s * 0.25) continue; seen[e.u] = 1; rel.push(e);
            }
            say('<span class="ah-badge">' + esc(badge(top)) + '</span><p class="ah-ti">' + esc(top.ti) + '</p><p>' + esc(short(top.x, 300)) + '</p>' +
              '<div class="ah-links ah-main">' + link(top.u, cta(top)) + '</div>' +
              (rel.length ? '<p class="ah-more">To go deeper</p><div class="ah-links">' + rel.map(function (e) { return link(e.u, esc(e.ti), false, esc(e.p)); }).join('') + '</div>' : ''));
          }
        }
      }, 450);
    }).catch(function () { t.remove(); say('Sorry, I could not load the site index. Please try again in a moment.'); });
  }

  /* phone: full-screen sheet that follows the visible area above the keyboard; the page behind is locked */
  function isPhone() { return window.matchMedia('(max-width: 560px)').matches; }
  var lockY = 0, locked = false;
  function lock(on) {
    var b = d.body;
    if (on && !locked) { lockY = window.scrollY; b.style.position = 'fixed'; b.style.top = -lockY + 'px'; b.style.left = '0'; b.style.right = '0'; b.style.width = '100%'; locked = true; }
    else if (!on && locked) { b.style.position = b.style.top = b.style.left = b.style.right = b.style.width = ''; window.scrollTo({ top: lockY, left: 0, behavior: 'instant' }); locked = false; }
  }
  function fitVV() {
    if (!panel || panel.hidden) return;
    var v = window.visualViewport;
    if (!isPhone() || !v) { panel.style.top = panel.style.height = ''; return; }
    panel.style.top = Math.round(v.offsetTop) + 'px'; panel.style.height = Math.round(v.height) + 'px';
  }
  if (window.visualViewport) { window.visualViewport.addEventListener('resize', fitVV); window.visualViewport.addEventListener('scroll', fitVV); }
  window.addEventListener('resize', fitVV);
  function open() {
    if (!panel) build();
    panel.hidden = false; launch.setAttribute('aria-expanded', 'true'); d.body.classList.add('ah-open'); if (isPhone()) lock(true);
    requestAnimationFrame(function () { panel.classList.add('on'); });
    fitVV(); load(); opened = true; if (!isPhone()) input.focus(); else panel.querySelector('.ah-x').focus({ preventScroll: true });
  }
  function close() {
    panel.classList.remove('on'); launch.setAttribute('aria-expanded', 'false'); d.body.classList.remove('ah-open');
    lock(false); setTimeout(function () { panel.hidden = true; panel.style.top = panel.style.height = ''; }, 250); launch.focus({ preventScroll: true });
  }

  function build() {
    panel = el('section', 'ah-panel'); panel.id = 'ah-panel'; panel.hidden = true;
    panel.setAttribute('role', 'dialog'); panel.setAttribute('aria-label', 'Ask the hive');
    panel.innerHTML =
      '<header class="ah-head"><span class="ah-pair" aria-hidden="true"><img src="' + BEES[0] + '" width="31" height="44" alt=""><img src="' + BEES[1] + '" width="29" height="44" alt=""><b class="ah-talk"><i></i><i></i><i></i></b></span>' +
      '<span class="ah-title"><b>Ask the hive</b><small>Answers from this website</small></span><button type="button" class="ah-x" aria-label="Close">&times;</button></header>' +
      '<div class="ah-log" aria-live="polite"></div>' +
      '<form class="ah-form" autocomplete="off"><label class="sr-only" for="ah-q">Your question</label><input id="ah-q" type="text" maxlength="160" placeholder="Type your question…"><button type="submit" aria-label="Send">&rarr;</button></form>' +
      '<p class="ah-note">Answers come only from the pages of this website. Educational information, not financial advice.</p>';
    d.body.appendChild(panel);
    log = panel.querySelector('.ah-log'); input = panel.querySelector('#ah-q');
    log.appendChild(el('div', 'ah-hello', '<span class="ah-hello-bees" aria-hidden="true"><img src="' + BEES[0] + '" width="42" height="60" alt=""><img src="' + BEES[1] + '" width="39" height="60" alt=""></span>' +
      '<p>Ask a question in your own words, or tap one below. Every answer comes from this website, with a link to read more.</p>'));
    var chips = el('div', 'ah-chips');
    STARTERS.forEach(function (s) { var c = el('button', 'ah-chip', esc(s)); c.type = 'button'; c.addEventListener('click', function () { answer(s); }); chips.appendChild(c); });
    log.appendChild(chips);
    panel.querySelector('.ah-x').addEventListener('click', close);
    panel.querySelector('.ah-form').addEventListener('submit', function (e) { e.preventDefault(); var q = input.value.trim(); if (!q) return; input.value = ''; if (isPhone()) input.blur(); answer(q); });
    panel.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    /* phone: touching the answers puts the keyboard away, so nothing is hidden behind it */
    log.addEventListener('touchstart', function () { if (isPhone() && d.activeElement === input) input.blur(); }, { passive: true });
    log.addEventListener('click', function (e) {
      if (e.target.closest('a') && window.matchMedia('(max-width: 700px)').matches) close();   /* on a phone, show the page */
    });
  }

  function init() {
    launch = el('button', 'ah-launch');
    launch.type = 'button'; launch.setAttribute('aria-haspopup', 'dialog'); launch.setAttribute('aria-controls', 'ah-panel'); launch.setAttribute('aria-expanded', 'false');
    launch.innerHTML = '<span class="ah-pair" aria-hidden="true"><img src="' + BEES[0] + '" width="22" height="32" alt=""><img src="' + BEES[1] + '" width="21" height="32" alt=""><b class="ah-talk"><i></i><i></i><i></i></b></span><span class="ah-label">Ask the hive</span>';
    launch.addEventListener('click', function () { if (panel && !panel.hidden) close(); else open(); });
    d.body.appendChild(launch);
    d.body.classList.add('has-ah');
    /* any element with data-ask-hive opens the panel; a value is asked straight away */
    d.addEventListener('click', function (e) {
      var t = e.target.closest && e.target.closest('[data-ask-hive]'); if (!t) return;
      e.preventDefault(); if (!panel || panel.hidden) open();
      var q = t.getAttribute('data-ask-hive'); if (q) answer(q);
    });
    var fitW = function () { d.documentElement.style.setProperty('--ah-w', launch.offsetWidth + 'px'); };
    fitW(); window.addEventListener('resize', fitW);
  }
  if (d.readyState === 'loading') d.addEventListener('DOMContentLoaded', init); else init();
})();
