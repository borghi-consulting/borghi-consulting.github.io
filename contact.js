// "Send us a message" (/contact): posts to /api/contact (worker/index.js), which hands the message to the
// Google Form read by Hive Manager.
import { FIELDS, CONSENT, PRIVACY_URL, COUNTRIES, DIAL, validField } from './contact-form.js?v=20261216a';

const d = document, form = d.getElementById('f'), err = d.getElementById('err'), btn = d.getElementById('go'), card = d.getElementById('card');
const started = Date.now();
// consent text with "Privacy Policy" as a link (opens in a new tab so the form keeps what was typed)
{ const span = d.querySelector('.tick span'), [pre, post] = CONSENT.split('Privacy Policy');
  const a = d.createElement('a'); a.href = PRIVACY_URL; a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Privacy Policy';
  span.append(pre, a, post); }
// country list (same as the Quick Check) and the dial code shown next to the mobile field
const sel = d.getElementById('country'), dial = d.getElementById('dial');
COUNTRIES.forEach(c => { const o = d.createElement('option'); o.value = o.textContent = c; sel.append(o); });
sel.addEventListener('change', () => { const p = DIAL[sel.value]; dial.textContent = p ? '+' + p : ''; dial.hidden = !p; });
// same entrance as the Quick Check start screen: headline words rise, the rest follows
{ const h = card.querySelector('h1'); h.setAttribute('tabindex', '-1');
  const ws = h.textContent.trim().split(' '); h.textContent = '';
  ws.forEach((w, i) => { if (i) h.append(' '); const o = d.createElement('span'), n = d.createElement('i'); o.className = 'w'; o.style.setProperty('--n', i); n.textContent = w; o.append(n); h.append(o); });
  card.classList.add('intro'); }
const MSG = { name: 'Please enter your name.', email: 'Please enter a valid email address.', country: 'Please choose your country.', phone: 'Please check your mobile number (digits only, country code optional).', message: 'Please write your message.', consent: 'Please tick the consent box.' };

form.addEventListener('submit', async ev => {
  ev.preventDefault();
  const answers = {};
  for (const k in FIELDS) answers[k] = k === 'consent' ? (d.getElementById(k).checked ? CONSENT : '') : d.getElementById(k).value.trim();
  const bad = Object.keys(FIELDS).find(k => !validField(k, answers[k]));
  if (bad) { err.textContent = MSG[bad]; d.getElementById(bad).focus(); return; }
  err.textContent = ''; btn.disabled = true; btn.textContent = 'Sending…';
  try {
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ answers, hp: d.getElementById('hp').value, ms: Date.now() - started }) });
    if (!res.ok) throw new Error(res.status);
    card.innerHTML = '<p class="sec">Talk to us</p><h1 tabindex="-1">Thank you, we have your message</h1><p class="help">We will reply to you personally.</p><div class="nav"><a class="btn" href="/">Back to the site</a><a class="btn ghost" href="/check">Take the 2-minute Quick Check</a></div>';
    card.querySelector('h1').focus();
  } catch (e) {
    btn.disabled = false; btn.textContent = 'Send message';
    err.innerHTML = 'Your message was not sent. Please try again, or write to <a href="mailto:info@borghiconsulting.com">info@borghiconsulting.com</a>.';
  }
});
