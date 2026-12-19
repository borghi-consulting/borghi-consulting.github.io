// Receives the on-site Quick Check (/check) and contact message (/contact) and hands them to the Google
// Forms the Hive Manager reads. No secrets, no storage: it validates, forwards, and reports whether Google took it.
// Everything else on the site is served directly from the static files.
import { ACTION, Q, path, validValue } from '../check-form.js';
import * as contact from '../contact-form.js';
import { qualifies } from './qualify.js';
import { handle as members, markUnlocked } from './members.js';

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

async function forward(action, body, extra) {
  try {
    const res = await fetch(action, { method: 'POST', body, signal: AbortSignal.timeout(15000) });
    if (res.status === 200) return json(200, { ok: true, ...extra });
    console.log('Google Form answered ' + res.status);
  } catch (e) { console.log('Google Form unreachable: ' + e.message); }
  return json(502, { ok: false, error: 'form' });
}

export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.pathname.startsWith('/api/members/')) return members(request, env, url, ctx);
    const isContact = url.pathname === '/api/contact';
    if (url.pathname !== '/api/check' && !isContact) return env.ASSETS.fetch(request);
    if (request.method !== 'POST') return json(405, { ok: false, error: 'method' });
    const origin = request.headers.get('origin');
    if (origin && new URL(origin).host !== url.host) return json(403, { ok: false, error: 'origin' });

    let data;
    try {
      const raw = await request.text();
      if (raw.length > 10000) return json(413, { ok: false, error: 'size' });
      data = JSON.parse(raw);
    } catch (e) { return json(400, { ok: false, error: 'json' }); }

    // spam protection: a hidden field people never see, and a minimum time to answer
    if (data.hp || !(data.ms > (isContact ? 3000 : 8000))) return json(400, { ok: false, error: 'check' });

    const a = data.answers || {};
    if (isContact) {
      const msg = new URLSearchParams();
      for (const [key, d] of Object.entries(contact.FIELDS)) {
        if (!contact.validField(key, a[key])) return json(400, { ok: false, error: 'answers', field: key });
        if (a[key]) msg.append('entry.' + d.entry, a[key]);
      }
      msg.set('fvv', '1');
      msg.set('pageHistory', '0');
      return forward(env.CONTACT_ACTION || contact.ACTION, msg);
    }
    if (!validValue('profile', a.profile)) return json(400, { ok: false, error: 'answers', field: 'profile' });
    const route = path(a.profile);
    const body = new URLSearchParams();
    for (const key of route.keys) {
      if (!validValue(key, a[key])) return json(400, { ok: false, error: 'answers', field: key });
      const v = a[key];
      if (v === undefined || v === '') continue;
      for (const one of [].concat(v)) body.append('entry.' + Q[key].entry, one);
    }
    body.set('fvv', '1');
    body.set('pageHistory', route.pages);

    const res = await forward(env.FORM_ACTION || ACTION, body, { book: qualifies(a) });
    // A Quick Check done from the members area unlocks the guide PDF. Worker-only: nothing extra goes to Google or the Hive Manager.
    if (res.status === 200 && data.gcode) { try { await markUnlocked(env, data.gcode, ctx); } catch (e) { console.log('unlock failed: ' + e.message); } }
    return res;
  }
};
