/* Uncrypto The Crypto(TM) - plain-language popovers for our trademark names.
   Definitions are copied from the glossary (glossary.html, DefinedTerm data). Only the first mention of each
   name in the page body gets a popover. Hover (mouse), tap or keyboard focus opens it; Esc, a click outside
   or leaving it with the mouse closes it. Nothing loads from other sites. */
(function(){
  if (!document.querySelector || /\/(glossary|terms_[A-Za-z]+)(\.html)?$/.test(location.pathname)) return;
  var T = [{"k":["Amber Hive Zone™"],"n":"Amber Hive Zone™","d":"Emerging leaders. An Amber holding can enter the INNOVATION Block™, with the YIELD Block™ where suitable. It is watched more closely: earlier steps, shorter reviews and a time limit on every position.","s":"amber-hive-zone"},{"k":["CORE Block™"],"n":"CORE Block™","d":"One of the five blocks of the Hive Block Strategy™. It holds the long-term foundation of a portfolio, with Bitcoin and Ethereum as its backbone and other proven assets beside them. A review comes before any discretionary profit-taking, and it never holds back a risk exit.","s":"core-block"},{"k":["FLOW Block™"],"n":"FLOW Block™","d":"One of the five blocks of the Hive Block Strategy™. It holds stablecoins and fiat: what covers the person's expenses, plus a reserve ready to act with intent. It is released only on set conditions and is never concentrated in a single issuer.","s":"flow-block"},{"k":["Green Hive Zone™"],"n":"Green Hive Zone™","d":"The ultra-stable foundation of the Hive Risk Ladder™. A Green holding can enter the SEED Block™, CORE Block™ and FLOW Block™. It is watched by time: scheduled reviews and issuer news, with no profit or drawdown steps.","s":"green-hive-zone"},{"k":["Hive Assessment Lab™"],"n":"Hive Assessment Lab™","d":"The assessment instrument of Uncrypto The Crypto™. It turns what you share about yourself into a structured personal profile: basic on Uncrypto Access™ and Insight™ (intake, Know Your Profile and your Hive Risk Ladder™ position), full from Uncrypto Framework™, with behavioural analysis and financial positioning on Uncrypto Pathway™.","s":"hive-assessment-lab"},{"k":["Hive Block Strategy™"],"n":"Hive Block Strategy™","d":"The method at the centre of Uncrypto The Crypto™. It organises a portfolio into five blocks: the SEED Block™, CORE Block™, FLOW Block™, YIELD Block™ and INNOVATION Block™. Each block has its own purpose, its own rules and its own way of being watched. A block is a structural container: not a fund and not a recommendation.","s":"hive-block-strategy"},{"k":["Hive Core Admin™"],"n":"Hive Core Admin™","d":"The wallet-management toolkit of the programmes: accounts, a security checklist, compliance records and a simple portfolio tracking sheet from Uncrypto Framework™. On Uncrypto Pathway™ it adds your Hive Block Strategy Sheet™, your Hive Flow Routes™ allocation document and versioned portfolio snapshots.","s":"hive-core-admin"},{"k":["Hive Flow Routes™"],"n":"Hive Flow Routes™","d":"The rules that decide where money goes before the market asks. Every move has its destination fixed in advance, in two families: Take Profit routes, when a gain is taken, and Exit & Defense routes, when risk is reduced.","s":"hive-flow-routes"},{"k":["Hive Risk Ladder™"],"n":"Hive Risk Ladder™","d":"The five-zone classification of asset risk. Every asset is placed in a Hive Zone from criteria: liquidity, track record, security, volatility and how clear its purpose is. Each zone sets how large a position may be, how often it is reviewed and which triggers apply.","s":"hive-risk-ladder"},{"k":["Hive Risk Profile™"],"n":"Hive Risk Profile™","d":"The guided questionnaire every Uncrypto programme begins with. It reads a person's capacity, knowledge and behaviour, sets their Client Zone, and decides which blocks open and how much each may hold.","s":"hive-risk-profile"},{"k":["Hive Shield Protocol™"],"n":"Hive Shield Protocol™","d":"The security framework of Uncrypto The Crypto™: preventive practices, recognition and response for wallet compromise, exchange issues and phishing, and a structured way back when something goes wrong. It is not a market stop.","s":"hive-shield-protocol"},{"k":["Hive Strategy Layer™"],"n":"Hive Strategy Layer™","d":"The reporting layer of the programmes: educational reports and periodic wallet reviews based on the information you share. Basic on Uncrypto Framework™ (current position, thinking direction, awareness notes and a scenario outline); full on Uncrypto Pathway™ (Portfolio Structure, Decision Log, Scenario Planning, Risk Adjustment records and a Personal Playbook built with you).","s":"hive-strategy-layer"},{"k":["Hive Workspace™"],"n":"Hive Workspace™","d":"Your private client space: the folder we build with you in Session 1, where your profile, session reports and documents are kept and shared with you.","s":"hive-workspace"},{"k":["HQEA™","Hive Quantum Enhanced Algorithm™"],"n":"HQEA™ (Hive Quantum Enhanced Algorithm™)","d":"The analysis engine of Uncrypto The Crypto™. It puts the market and the person on one map: a Market Map read through four pillars (fundamentals, on-chain, technical, sentiment and narrative), a Client Profile built from the Hive Risk Profile™, and a Structural Map that sets one against the other.","s":"hqea-hive-quantum-enhanced-algorithm"},{"k":["INNOVATION Block™"],"n":"INNOVATION Block™","d":"One of the five blocks of the Hive Block Strategy™. It holds thesis-driven positions in the Amber, Orange and Red Hive Zones, with measured exposure. Every position carries a written thesis and its exit triggers in advance; sizes are capped and get smaller as the zone gets riskier.","s":"innovation-block"},{"k":["Lime Hive Zone™"],"n":"Lime Hive Zone™","d":"Proven conviction assets. A Lime holding can enter the CORE Block™, and the YIELD Block™ on a conservative basis. It is watched by the full set of triggers: profit-taking steps, drawdown steps and a regular review.","s":"lime-hive-zone"},{"k":["Make Crypto Make Sense™"],"n":"Make Crypto Make Sense™","d":"The free 2-minute Quick Check: the first step to define your situation and find the right next step.","s":"make-crypto-make-sense"},{"k":["Orange Hive Zone™"],"n":"Orange Hive Zone™","d":"High-risk opportunities. An Orange holding can enter the INNOVATION Block™ only, in smaller, capped positions, with early steps and a short clock.","s":"orange-hive-zone"},{"k":["Red Hive Zone™"],"n":"Red Hive Zone™","d":"Speculative edge cases. A Red holding can enter the INNOVATION Block™, strictly capped at the smallest size. It is watched most closely and leaves on a fixed clock.","s":"red-hive-zone"},{"k":["Risk Ladder Severity™"],"n":"Risk Ladder Severity™","d":"A reading from 1 to 5 that sets an asset's zone against the person: how large the position is in their portfolio and how well they know that kind of asset. The same asset can carry a different severity for different people.","s":"risk-ladder-severity"},{"k":["SEED Block™"],"n":"SEED Block™","d":"One of the five blocks of the Hive Block Strategy™, and the first to open. It holds long-term holdings in custody built to last, and the most stable reserves. No trading: it is reviewed rarely, and larger amounts call for stronger custody.","s":"seed-block"},{"k":["Uncrypto Access™"],"n":"Uncrypto Access™","d":"The group programme: one session a month in a small group of 4 to 8, formed on request. A group starts only once at least 4 people have joined.","s":"uncrypto-access"},{"k":["Uncrypto Framework™"],"n":"Uncrypto Framework™","d":"Structured direction for your decisions: two one-to-one sessions a month, the full Hive Assessment Lab™ and periodic wallet analysis.","s":"uncrypto-framework"},{"k":["Uncrypto Insight™"],"n":"Uncrypto Insight™","d":"One-to-one support to build your understanding: one session a month, with a Strategy Report, Visual Deck and Visual Snapshot after every session.","s":"uncrypto-insight"},{"k":["Uncrypto Pathway™"],"n":"Uncrypto Pathway™","d":"The complete system, built around your own portfolio: three one-to-one sessions a month, full HQEA™ readings applied to your own portfolio and a video recording of every session. Every decision stays yours.","s":"uncrypto-pathway"},{"k":["YIELD Block™"],"n":"YIELD Block™","d":"One of the five blocks of the Hive Block Strategy™. It works as a tag on an eligible position, such as a staked asset, and as an income quota. Each strategy is limited in size, audited where it depends on a protocol, and exits when the income drops sharply or the protocol is exploited. No leverage.","s":"yield-block"}];
  var main = document.getElementById('main'); if (!main) return;
  var byKey = {}, keys = [];
  T.forEach(function(t){ t.k.forEach(function(k){ byKey[k] = t; keys.push(k); }); });
  keys.sort(function(a,b){ return b.length - a.length; });
  var esc = function(s){ return s.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'); };
  var re = new RegExp('(' + keys.map(esc).join('|') + ')');
  var SKIP = /^(A|BUTTON|SCRIPT|STYLE|H1|H2|H3|H4|H5|H6|NAV|SUMMARY|LABEL|TEXTAREA|SELECT|OPTION|svg|TITLE)$/;
  var done = {}, nodes = [];
  var w = document.createTreeWalker(main, NodeFilter.SHOW_TEXT, { acceptNode: function(n){
    for (var p = n.parentNode; p && p !== main; p = p.parentNode) {
      if (SKIP.test(p.nodeName) || (p.classList && (p.classList.contains('tm-term') || p.classList.contains('notm'))) || p.getAttribute && p.getAttribute('aria-hidden') === 'true') return NodeFilter.FILTER_REJECT;
    }
    return re.test(n.nodeValue) ? NodeFilter.FILTER_ACCEPT : NodeFilter.FILTER_SKIP;
  }});
  while (w.nextNode()) nodes.push(w.currentNode);
  var n = 0;
  nodes.forEach(function(node){
    var text = node.nodeValue, m, frag = null, last = 0, g = new RegExp(re.source, 'g');
    while ((m = g.exec(text))) {
      var t = byKey[m[1]]; if (!t || done[t.s]) continue;
      done[t.s] = 1; frag = frag || document.createDocumentFragment();
      frag.appendChild(document.createTextNode(text.slice(last, m.index)));
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'tm-term'; b.textContent = m[1];
      b.setAttribute('aria-expanded', 'false'); b.setAttribute('aria-controls', 'tm-pop'); b.dataset.s = t.s;
      frag.appendChild(b); last = m.index + m[1].length; n++;
    }
    if (frag) { frag.appendChild(document.createTextNode(text.slice(last))); node.parentNode.replaceChild(frag, node); }
  });
  if (!n) return;
  var css = '.tm-term{all:unset;cursor:help;border-bottom:1.5px dotted currentColor;font:inherit;color:inherit}'
    + '.tm-term::after{content:"i";display:inline-grid;place-items:center;width:1.05em;height:1.05em;margin-left:.18em;border-radius:50%;background:#FFD100;color:#111;font:700 .62em/1 "DM Sans",sans-serif;vertical-align:.32em}'
    + '.tm-term:focus-visible{outline:2px solid #00A3E0;outline-offset:2px;border-radius:2px}'
    + '#tm-pop{position:fixed;z-index:9999;max-width:min(340px,calc(100vw - 24px));padding:14px 16px 12px;border-radius:14px;background:#111;color:#fff;font:400 14px/1.5 "DM Sans",system-ui,sans-serif;box-shadow:0 12px 30px rgba(0,0,0,.28)}'
    + '#tm-pop[hidden]{display:none}#tm-pop b{display:block;margin:0 0 4px;color:#FFD100;font-weight:700}'
    + '#tm-pop a{display:inline-block;margin-top:8px;color:#00A3E0;font-weight:700;text-decoration:none}#tm-pop a:hover{text-decoration:underline}'
    + '#tm-pop .tm-x{all:unset;position:absolute;top:6px;right:8px;cursor:pointer;color:#bbb;font-size:18px;line-height:1;padding:4px 6px}#tm-pop .tm-x:hover{color:#fff}';
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
  var pop = document.createElement('div'); pop.id = 'tm-pop'; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-modal', 'false'); pop.hidden = true;
  document.body.appendChild(pop);
  var cur = null, hideT = null, fine = window.matchMedia && matchMedia('(hover:hover) and (pointer:fine)').matches;
  function place(b){
    var r = b.getBoundingClientRect(), pw = pop.offsetWidth, ph = pop.offsetHeight, vw = innerWidth, vh = innerHeight;
    var x = Math.min(Math.max(12, r.left + r.width/2 - pw/2), vw - pw - 12);
    var y = r.bottom + 8; if (y + ph > vh - 12 && r.top - ph - 8 > 12) y = r.top - ph - 8;
    pop.style.left = x + 'px'; pop.style.top = y + 'px';
  }
  function show(b){
    clearTimeout(hideT); if (cur === b && !pop.hidden) return; if (cur) cur.setAttribute('aria-expanded', 'false');
    var t = T.filter(function(x){ return x.s === b.dataset.s; })[0]; if (!t) return;
    pop.innerHTML = ''; var h = document.createElement('b'); h.textContent = t.n; var p = document.createElement('span'); p.textContent = t.d;
    var a = document.createElement('a'); a.href = '/glossary#term-' + t.s; a.textContent = 'More in the glossary →';
    var x = document.createElement('button'); x.type = 'button'; x.className = 'tm-x'; x.setAttribute('aria-label', 'Close'); x.textContent = '×';
    x.onclick = function(){ hide(true); };
    pop.appendChild(x); pop.appendChild(h); pop.appendChild(p); pop.appendChild(document.createElement('br')); pop.appendChild(a);
    pop.setAttribute('aria-label', t.n); pop.hidden = false; cur = b; b.setAttribute('aria-expanded', 'true'); place(b);
  }
  function hide(focusBack){ clearTimeout(hideT); if (pop.hidden) return; pop.hidden = true; if (cur) { cur.setAttribute('aria-expanded', 'false'); if (focusBack) cur.focus(); } cur = null; }
  function later(){ clearTimeout(hideT); hideT = setTimeout(function(){ hide(false); }, 280); }
  main.addEventListener('click', function(e){ var b = e.target.closest && e.target.closest('.tm-term'); if (!b) return; e.preventDefault(); (cur === b && !pop.hidden) ? hide(false) : show(b); });
  if (fine) {
    main.addEventListener('mouseover', function(e){ var b = e.target.closest && e.target.closest('.tm-term'); if (b) { clearTimeout(hideT); hideT = setTimeout(function(){ show(b); }, 120); } });
    main.addEventListener('mouseout', function(e){ var b = e.target.closest && e.target.closest('.tm-term'); if (b) later(); });
    pop.addEventListener('mouseenter', function(){ clearTimeout(hideT); });
    pop.addEventListener('mouseleave', later);
  }
  main.addEventListener('focusin', function(e){ if (e.target.classList && e.target.classList.contains('tm-term') && e.target.matches(':focus-visible')) show(e.target); });
  document.addEventListener('keydown', function(e){ if (e.key === 'Escape' && !pop.hidden) hide(true); });
  document.addEventListener('click', function(e){ if (!pop.hidden && !pop.contains(e.target) && !(e.target.closest && e.target.closest('.tm-term'))) hide(false); });
  window.addEventListener('scroll', function(){ if (cur && !pop.hidden) place(cur); }, { passive: true });
  window.addEventListener('resize', function(){ if (cur && !pop.hidden) place(cur); });
})();
