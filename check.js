// The on-site Quick Check: one question per screen. Questions come from check-form.js (same
// wording as the Google Form); answers are posted to /api/check (worker/index.js).
import { Q, path, validValue, FORM_VIEW } from './check-form.js?v=20261214a';

const d = document, card = d.getElementById('card'), bar = d.querySelector('.bar'), fill = bar.firstElementChild;
// shown only to a qualified result (the Worker answers book: true)
const BOOK = [['Book with Alessandro', 'https://calendar.app.google/3esCHEhRyxo4A9hN7'], ['Book with Giulia', 'https://calendar.app.google/DDAH687Z8kctR2Ve6']];
const STORE = 'bc-check';
// Coming from the members area: the guide code travels with the answers so the Worker can unlock the guide PDF. Nothing else changes.
const GCODE = (() => { try { const c = new URLSearchParams(location.search).get('guide'); if (c && /^[0-9a-f]{24}$/.test(c)) { sessionStorage.setItem('bc-gcode', c); return c; } const k = sessionStorage.getItem('bc-gcode'); return k && /^[0-9a-f]{24}$/.test(k) ? k : ''; } catch (e) { return ''; } })();
let answers = {}, step = -1, started = Date.now(), sending = false;
// Funnel events for Microsoft Clarity. site-nav.js loads Clarity only after the visitor's Statistics opt-in, so without it
// window.clarity does not exist and nothing is sent. Names carry no answers: only the step reached and the outcome.
const track = n => { try { if (typeof window.clarity === 'function') window.clarity('event', n); } catch (e) {} };
const tag = (k, v) => { try { if (typeof window.clarity === 'function') window.clarity('set', k, v); } catch (e) {} };
const reached = new Set();
try { const s = JSON.parse(sessionStorage.getItem(STORE) || 'null'); if (s) { answers = s.answers; step = s.step; } } catch (e) {}

const keys = () => answers.profile ? path(answers.profile).keys : ['profile', 'home'];
const screens = () => keys().filter(k => k !== 'disclaimer');           // consent and disclaimer share a screen
const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify({ answers, step })); } catch (e) {} };

function el(tag, attrs, ...kids) {
  const e = d.createElement(tag);
  for (const k in attrs || {}) { if (k === 'on') for (const ev in attrs.on) e.addEventListener(ev, attrs.on[ev]); else if (attrs[k] !== null && attrs[k] !== undefined) e.setAttribute(k, attrs[k]); }
  e.append(...kids.filter(x => x !== null && x !== undefined));
  return e;
}
const links = (list, cls) => el('div', { class: 'links' }, ...list.map(l => el('a', { class: cls || 'btn ghost', href: l[1], target: '_blank', rel: 'noopener' }, l[0])));

function go(n) {
  step = n; save(); render(); window.scrollTo(0, 0);
}

function progress() {
  const total = answers.profile ? screens().length : 16;
  const pct = Math.max(0, Math.min(100, Math.round((step < 0 ? 0 : step) / total * 100)));
  fill.style.width = pct + '%'; bar.setAttribute('aria-valuenow', pct);
}

// headline words, each in its own mask so they can rise one after the other (same idea as the site-wide motion system)
const words = t => t.split(' ').flatMap((w, i) => [i ? ' ' : null, el('span', { class: 'w', style: '--n:' + i }, el('i', null, w))]).filter(x => x !== null);

function intro() {
  return [el('p', { class: 'sec' }, 'Make Crypto Make Sense™ · Quick Check'),
    el('h1', { tabindex: '-1' }, ...words('This is the first step')),
    el('p', { class: 'help' }, 'About 2 minutes, free. The Quick Check helps us understand who you are and what you are looking for, so we can point you to the right next step.\n\nThere are no right answers. Only useful ones.'),
    el('div', { class: 'nav' }, el('button', { class: 'btn start', type: 'button', on: { click: () => { started = Date.now(); track('qc_start'); go(0); } } }, 'Start'))];
}

function question(key) {
  const q = Q[key], err = el('p', { class: 'err', role: 'alert' });
  const out = [el('p', { class: 'sec' }, q.section), el('h1', { tabindex: '-1', id: 'qt' }, key === 'consent' ? 'Privacy and consent' : q.title.replace(/ \(1 = .*\)$/, ''))];
  if (q.help && key !== 'consent') out.push(el('p', { class: 'help' }, q.help));

  const next = () => {
    const bad = (key === 'consent' ? ['consent', 'disclaimer'] : [key]).filter(k => !validValue(k, answers[k]));
    if (bad.length) { err.textContent = key === 'consent' ? 'Please tick both boxes to send your answers.' : q.type === 'email' ? 'Please enter a valid email address.' : 'Please answer to continue.'; return; }
    if (key === 'consent') send(err); else go(step + 1);
  };

  if (q.type === 'choice' || q.type === 'scale' || q.type === 'multi') {
    const multi = q.type === 'multi';
    const box = el('div', { class: q.type === 'scale' ? 'scale' : 'opts' + (q.compact ? ' two' : ''), role: multi ? 'group' : 'radiogroup', 'aria-labelledby': 'qt' });
    q.options.forEach((o, i) => {
      const on = multi ? (answers[key] || []).includes(o) : answers[key] === o;
      box.append(el('button', { type: 'button', class: 'opt', role: multi ? 'checkbox' : 'radio', 'aria-checked': String(on), 'data-n': String(i + 1), on: { click: ev => {
        if (!multi) {
          if (key === 'profile' && answers.profile !== o) answers = { home: answers.home };      // a new path starts clean
          answers[key] = o; save();
          box.querySelectorAll('.opt').forEach(b => b.setAttribute('aria-checked', 'false')); ev.currentTarget.setAttribute('aria-checked', 'true');
          setTimeout(() => go(step + 1), 180);
          return;
        }
        let v = (answers[key] || []).slice();
        if (v.includes(o)) v = v.filter(x => x !== o);
        else if (o === 'None of these') v = [o];
        else v = v.filter(x => x !== 'None of these').concat(o);
        answers[key] = v; save(); err.textContent = '';
        box.querySelectorAll('.opt').forEach((b, j) => b.setAttribute('aria-checked', String(v.includes(q.options[j]))));
      } } }, q.type === 'scale' ? o : el('b', { 'aria-hidden': 'true' }, String.fromCharCode(65 + i)), q.type === 'scale' ? null : el('span', null, o)));
    });
    out.push(box);
    if (q.ends) out.push(el('div', { class: 'ends' }, el('span', null, q.ends[0]), el('span', null, q.ends[1])));
  } else if (q.type === 'check') {
    ['consent', 'disclaimer'].forEach(k => {
      const c = el('input', { type: 'checkbox', on: { change: ev => { answers[k] = ev.target.checked ? [Q[k].options[0]] : []; save(); err.textContent = ''; } } });
      c.checked = !!(answers[k] && answers[k].length);
      if (k === 'disclaimer') out.push(el('p', { class: 'small' }, Q[k].help));
      else out.push(el('p', { class: 'small' }, 'Please read our ', el('a', { href: '/terms_UtC', target: '_blank' }, 'Terms & Conditions'), ' and ', el('a', { href: '/terms_UtC#privacy', target: '_blank' }, 'Privacy Policy'), '.'));
      out.push(el('label', { class: 'tick' }, c, el('span', null, Q[k].options[0])));
    });
    out.push(el('p', { class: 'small' }, 'If you do not consent or do not accept the disclaimer, we cannot provide any service on the basis of this form, and your answers are not sent.'));
    out.push(el('input', { class: 'hp', type: 'text', name: 'hp_check', tabindex: '-1', autocomplete: 'off', 'aria-hidden': 'true' }));
  } else {
    let input;
    if (q.type === 'select') {
      input = el('select', { class: 'f', 'aria-labelledby': 'qt' }, el('option', { value: '' }, 'Choose your country'), ...q.options.map(o => el('option', { value: o }, o)));
    } else {
      input = el('input', { class: 'f', type: q.type === 'text' ? 'text' : q.type, autocomplete: q.auto, 'aria-labelledby': 'qt', enterkeyhint: 'next', maxlength: '300' });
    }
    input.value = answers[key] || '';
    input.addEventListener(q.type === 'select' ? 'change' : 'input', () => { answers[key] = input.value.trim(); save(); err.textContent = ''; });
    input.addEventListener('keydown', ev => { if (ev.key === 'Enter') { ev.preventDefault(); next(); } });
    out.push(input);
    if (!q.required) out.push(el('p', { class: 'small' }, 'Optional.'));
  }

  const auto = (q.type === 'choice' || q.type === 'scale') && q.required;       // an optional question always shows Continue, so it can be skipped
  out.push(err, el('div', { class: 'nav' },
    auto && !answers[key] ? null : el('button', { class: 'btn', type: 'button', id: 'ok', on: { click: next } }, key === 'consent' ? 'Send my answers' : 'Continue'),
    el('button', { class: 'back', type: 'button', on: { click: () => go(step - 1) } }, '← Back')));
  return out;
}

async function send(err) {
  if (sending) return;
  sending = true;
  const btn = d.getElementById('ok'); btn.disabled = true; btn.textContent = 'Sending…'; err.textContent = '';
  const hp = d.querySelector('.hp').value;
  const clean = {}; keys().forEach(k => { if (answers[k] !== undefined) clean[k] = answers[k]; });
  let res = null;
  try {
    const r = await fetch('/api/check', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ answers: clean, hp, ms: Date.now() - started, ...(GCODE ? { gcode: GCODE } : {}) }) });
    res = await r.json();
  } catch (e) {}
  sending = false;
  if (res && res.ok) { try { sessionStorage.removeItem(STORE); sessionStorage.removeItem('bc-gcode'); } catch (e) {} track('qc_complete'); if (res.book === true) track('qc_booking_offered'); done(res.book === true); return; }
  track('qc_submit_error');
  btn.disabled = false; btn.textContent = 'Try again';
  if (res && res.error === 'answers') { err.textContent = 'One answer is missing: we took you back to it.'; const i = screens().indexOf(res.field); if (i > -1) setTimeout(() => go(i), 900); return; }
  err.textContent = 'Your answers could not be sent. Please try again, or use the form below.';
  if (!d.getElementById('fallback')) err.after(el('p', { id: 'fallback' }, el('a', { class: 'btn ghost', href: FORM_VIEW }, 'Open the Quick Check form')));
}

function done(book) {
  fill.style.width = '100%'; bar.setAttribute('aria-valuenow', 100);
  card.replaceChildren(...[el('p', { class: 'sec' }, 'Quick Check complete'),
    el('h1', { tabindex: '-1' }, "You're all set. Thanks for sharing."),
    GCODE ? el('p', { class: 'help' }, el('strong', null, 'Your Workshop Guide is unlocked.'), ' Press Back to your guide below, then Save as PDF. You can also come back any time: open your members link, sign in with your workshop email and the button is there.') : el('p', { class: 'help' }, "What you've shared helps us point you to the right next step. Keep an eye on your inbox: we will review your answers and send you the right next step shortly."),
    GCODE ? el('p', null, el('a', { class: 'btn', href: '/members#done' }, 'Back to your guide')) : null,
    GCODE ? el('p', { class: 'help' }, "We will also email you with the right next step, usually within a day.") : null,
    book ? el('p', null, el('strong', null, 'Your next step: a free 30-minute chat.')) : null, book ? links(BOOK, 'btn') : null,
    el('p', { style: 'margin-top:1.6rem' }, el('a', { href: '/' }, '← Back to the site'))].filter(Boolean));
  card.querySelector('h1').focus();
  if (book) offer();
}

// The booking pop-up. The same two buttons stay on the page, so closing it loses nothing.
function offer() {
  const box = el('dialog', { class: 'offer', 'aria-labelledby': 'offer-t' },
    el('button', { class: 'x', type: 'button', 'aria-label': 'Close', on: { click: () => box.close() } }, '×'),
    el('h2', { id: 'offer-t' }, 'Book your free 30-minute chat'),
    el('p', null, 'From what you told us, a short conversation is the right next step. Choose who you would like to talk to.'),
    links(BOOK, 'btn'));
  box.addEventListener('close', () => box.remove());
  d.body.append(box);
  box.showModal();
}

function render() {
  const list = screens();
  if (step >= list.length) step = list.length - 1;
  card.classList.remove('in'); void card.offsetWidth; card.classList.add('in');
  card.classList.toggle('intro', step < 0);
  card.replaceChildren(...(step < 0 ? intro() : question(list[step])));
  if (step >= 0 && !reached.has(step)) {                       // once per screen and visit, so Back does not count twice
    reached.add(step);
    track('qc_screen_' + String(step + 1).padStart(2, '0'));
    tag('qc_last_question', list[step]);
    if (list[step] === 'consent') track('qc_consent_screen');
  }
  const t = step < 0 ? null : card.querySelector('.f') || card.querySelector('h1');
  if (t) t.focus({ preventScroll: true });
  progress();
}

d.addEventListener('keydown', e => {
  if (step < 0 || /INPUT|SELECT|TEXTAREA/.test(e.target.tagName) || e.metaKey || e.ctrlKey || e.altKey) return;
  const opts = [...card.querySelectorAll('.opt')]; if (!opts.length) return;
  const n = /^[1-9]$/.test(e.key) ? +e.key : /^[a-j]$/i.test(e.key) ? e.key.toLowerCase().charCodeAt(0) - 96 : 0;
  if (n && opts[n - 1]) { e.preventDefault(); opts[n - 1].click(); }
});

render();

// Coming from the guide: say plainly why this page is here and how to get back.
if (GCODE) { const n = d.createElement('div'); n.setAttribute('style', 'margin:0 0 1rem;padding:.8rem 1rem;border-left:4px solid #FFD100;background:#FFFBE6;border-radius:6px;font-size:.95rem'); n.textContent = 'You are here to unlock your Workshop Guide. Answer the Quick Check, about two minutes. When you finish, press Back to your guide and your PDF is ready to save.'; card.insertBefore(n, card.firstChild); }
