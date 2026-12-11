// Receives the on-site Quick Check (/check) and hands it to the same Google Form the Hive Manager
// already reads. No secrets, no storage: it validates, forwards, and reports whether Google took it.
// Everything else on the site is served directly from the static files.
import { ACTION, Q, path, validValue } from '../check-form.js';

const json = (status, body) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store' } });

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname !== '/api/check') return env.ASSETS.fetch(request);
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
    if (data.hp || !(data.ms > 8000)) return json(400, { ok: false, error: 'check' });

    const a = data.answers || {};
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

    try {
      const res = await fetch(env.FORM_ACTION || ACTION, { method: 'POST', body, signal: AbortSignal.timeout(15000) });
      if (res.status === 200) return json(200, { ok: true });
      console.log('Quick Check: Google Form answered ' + res.status);
    } catch (e) { console.log('Quick Check: Google Form unreachable: ' + e.message); }
    return json(502, { ok: false, error: 'form' });
  }
};
