// Members area: a reserved page for people who attended one of our workshops (and later, for clients).
// Runs only in the Worker (the worker folder is not published as a page).
//
// What is stored (KV namespace MEMBERS, no raw email addresses):
//   m:<sha256 of the lowercase email>  ->  { n: first name, w: [workshop slugs], role: 'workshop', t: accepted-terms time, u: { slug: unlocked-at } }
//   m:... also holds a: { slug: { at, d } } (the answers, only when the member agreed) and ev: { slug: { started, completed, quickcheck } } (times)
//   c:<code>                           ->  { h: member hash, slug, e: email }   (Quick Check code, 30 days)
// Events (started, part1..part5, completed, quickcheck) are also posted to HBM_EVENTS_URL when that Worker secret exists; HBM_EVENTS_KEY travels in the JSON body as field key.
//   rl:<sha256 of ip>:<hour>           ->  attempt counter (1 hour)
// The session is a signed cookie (HMAC-SHA256 with the MEMBERS_SECRET Worker secret), valid 30 days.
// Roles: 'workshop' signs in with the email used to register. 'client' (later) will also carry a password hash in `p`;
// until that exists, a record with a `p` field is refused here instead of being let in on the email alone.
import { GUIDES } from './guides/index.js';

const DAY = 86400;
const SESSION_DAYS = 30;
const COOKIE = 'bc_m';
const enc = new TextEncoder();

const json = (status, body, headers) => new Response(JSON.stringify(body), { status, headers: { 'content-type': 'application/json', 'cache-control': 'no-store', ...headers } });

const hex = buf => [...new Uint8Array(buf)].map(b => b.toString(16).padStart(2, '0')).join('');
const b64u = s => btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64u = s => atob(s.replace(/-/g, '+').replace(/_/g, '/'));
export const sha256 = async s => hex(await crypto.subtle.digest('SHA-256', enc.encode(s)));
export const emailKey = async email => 'm:' + await sha256(String(email).trim().toLowerCase());

async function hmac(secret, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(secret), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  return hex(await crypto.subtle.sign('HMAC', key, enc.encode(data)));
}
const same = (a, b) => { if (a.length !== b.length) return false; let r = 0; for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i); return r === 0; };

export async function makeToken(secret, key, now = Date.now(), email = '') {
  const body = b64u(JSON.stringify({ k: key, e: email, exp: Math.floor(now / 1000) + SESSION_DAYS * DAY }));
  return body + '.' + await hmac(secret, body);
}
export async function readToken(secret, token, now = Date.now()) {
  if (!secret || typeof token !== 'string' || token.length > 400) return null;
  const [body, sig] = token.split('.');
  if (!body || !sig || !same(sig, await hmac(secret, body))) return null;
  try { const t = JSON.parse(unb64u(body)); return t.exp > now / 1000 && /^m:[0-9a-f]{64}$/.test(t.k) ? t : null; } catch (e) { return null; }
}
const cookieOf = (request, name) => (request.headers.get('cookie') || '').split(/;\s*/).map(c => c.split('=')).find(p => p[0] === name)?.[1] || '';
const setCookie = (value, maxAge) => `${COOKIE}=${value}; Path=/; Max-Age=${maxAge}; HttpOnly; Secure; SameSite=Lax`;

async function session(request, env) {
  if (!env.MEMBERS_SECRET || !env.MEMBERS) return null;
  const t = await readToken(env.MEMBERS_SECRET, cookieOf(request, COOKIE));
  if (!t) return null;
  const rec = await env.MEMBERS.get(t.k, 'json');
  return rec ? { key: t.k, rec, email: t.e || '' } : null;
}

const view = (rec) => ({
  name: rec.n || '',
  workshops: (rec.w || []).filter(s => GUIDES[s]).map(s => ({ slug: s, title: GUIDES[s].title, date: GUIDES[s].date, unlocked: !!(rec.u && rec.u[s]) }))
});

// One place that records an event on the member and tells the Hive Manager. A failure to tell HBM never blocks the member.
async function noteEvent(env, key, rec, email, slug, event, ctx) {
  const at = new Date().toISOString();
  rec.ev = { ...(rec.ev || {}) }; rec.ev[slug] = { ...(rec.ev[slug] || {}) };
  if (rec.ev[slug][event] && event !== 'quickcheck') return;
  rec.ev[slug][event] = at;
  await env.MEMBERS.put(key, JSON.stringify(rec));
  await tellHbm(env, { source: 'workshop-guide', workshop: slug, event, email, name: String(rec.n || '').trim().split(/\s+/)[0].slice(0, 60), at, role: 'workshop' }, ctx);
}

const HBM_EVENTS = /^(started|part[1-5]|completed|quickcheck)$/;
// Server side only. The shared key travels in the JSON body (Apps Script cannot read headers) and is never logged or returned.
// Fire and forget: ctx.waitUntil when the platform gives one, with two short retries on a network error, busy or server_error.
function tellHbm(env, p, ctx) {
  if (!env.HBM_EVENTS_URL || !env.HBM_EVENTS_KEY) { console.log('hbm events: config error, HBM_EVENTS_URL or HBM_EVENTS_KEY is not set'); return; }
  if (!HBM_EVENTS.test(p.event) || !/^[a-z0-9-]{1,60}$/.test(p.workshop) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(p.email || ''))) { console.log('hbm events: payload not sent (event, workshop or email invalid)'); return; }
  const body = JSON.stringify({ key: env.HBM_EVENTS_KEY, ...p });
  const wait = ms => new Promise(r => setTimeout(r, ms));
  const run = async () => {
    const gap = Number(env.HBM_RETRY_MS ?? 700);
    for (let i = 0; i < 3; i++) {
      let retry = false;
      try {
        const r = await fetch(env.HBM_EVENTS_URL, { method: 'POST', redirect: 'follow', headers: { 'content-type': 'application/json' }, body, signal: AbortSignal.timeout(Number(env.HBM_TIMEOUT_MS ?? 25000)) });
        let j = null; try { j = await r.json(); } catch (e) { /* not JSON */ }
        if (j && j.ok === true) return;
        if (j && (j.error === 'busy' || j.error === 'server_error')) retry = true;
        else { console.log('hbm events: not accepted' + (j && j.error ? ' (' + j.error + (j.detail ? ': ' + j.detail : '') + ')' : '') + (j && j.error === 'refused' ? ', CONFIG ERROR: check HBM_EVENTS_KEY' : '')); return; }
      } catch (e) {
        // A timeout is never retried: HBM may still be working on it (a draft takes about 15 s), and a second call would make a second draft.
        if (e && e.name === 'TimeoutError') { console.log('hbm events: no answer in time, not retried'); return; }
        retry = true; console.log('hbm events: network error');
      }
      if (retry && i < 2) await wait(gap * (i + 1)); else return;
    }
  };
  const done = run().catch(() => {});
  if (ctx && ctx.waitUntil) ctx.waitUntil(done); else return done;
}

// Quick Check hook, called by the Worker after Google took a Quick Check submission that carried a guide code.
// It never changes what is sent to Google or to the Hive Manager: it only marks the PDF as unlocked.
export async function markUnlocked(env, code, ctx) {
  if (!env.MEMBERS || !/^[0-9a-f]{24}$/.test(String(code || ''))) return false;
  const c = await env.MEMBERS.get('c:' + code, 'json');
  if (!c) return false;
  const rec = await env.MEMBERS.get(c.h, 'json');
  if (!rec) return false;
  rec.u = { ...(rec.u || {}), [c.slug]: new Date().toISOString() };
  await noteEvent(env, c.h, rec, c.e || '', c.slug, 'quickcheck', ctx);
  return true;
}

async function limited(env, request, max, scope) {
  const ip = request.headers.get('cf-connecting-ip') || 'x';
  const k = `rl:${scope}:${(await sha256(ip)).slice(0, 24)}:${Math.floor(Date.now() / 3600000)}`;
  const n = Number(await env.MEMBERS.get(k)) || 0;
  if (n >= max) return true;
  await env.MEMBERS.put(k, String(n + 1), { expirationTtl: 3700 });
  return false;
}

export async function handle(request, env, url, ctx) {
  const p = url.pathname.replace(/\/$/, '');
  if (!env.MEMBERS || !env.MEMBERS_SECRET) return json(503, { ok: false, error: 'setup' });
  const post = request.method === 'POST';
  if (post) {
    const origin = request.headers.get('origin');
    if (!origin || new URL(origin).host !== url.host) return json(403, { ok: false, error: 'origin' });
  }

  if (p === '/api/members/enter' && post) {
    let d; try { const raw = await request.text(); if (raw.length > 2000) return json(413, { ok: false, error: 'size' }); d = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'json' }); }
    if (d.hp || !(d.ms > 1500)) return json(400, { ok: false, error: 'check' });
    if (d.accept !== true) return json(400, { ok: false, error: 'terms' });
    const email = String(d.email || '').trim().toLowerCase();
    if (!/^[^@\s]{1,64}@[^@\s]{1,190}\.[^@\s]{2,}$/.test(email)) return json(400, { ok: false, error: 'email' });
    if (await limited(env, request, 12, 'enter')) return json(429, { ok: false, error: 'slow' });
    const key = await emailKey(email);
    const rec = await env.MEMBERS.get(key, 'json');
    if (!rec || rec.p) return json(404, { ok: false, error: 'unknown' });          // a record with a password is never opened by email alone
    if (!rec.t) { rec.t = new Date().toISOString(); await env.MEMBERS.put(key, JSON.stringify(rec)); }   // time the Terms and Privacy Policy were accepted
    const token = await makeToken(env.MEMBERS_SECRET, key, Date.now(), email);
    return json(200, { ok: true, ...view(rec) }, { 'set-cookie': setCookie(token, SESSION_DAYS * DAY) });
  }

  if (p === '/api/members/leave' && post) return json(200, { ok: true }, { 'set-cookie': setCookie('', 0) });

  const s = await session(request, env);
  if (!s) return json(401, { ok: false, error: 'session' });

  if (p === '/api/members/me') return json(200, { ok: true, ...view(s.rec) });

  const g = p.match(/^\/api\/members\/guide\/([a-z0-9-]{1,60})$/);
  if (g) {
    if (!(s.rec.w || []).includes(g[1]) || !GUIDES[g[1]]) return json(404, { ok: false, error: 'none' });
    return json(200, { ok: true, unlocked: !!(s.rec.u && s.rec.u[g[1]]), guide: GUIDES[g[1]], name: s.rec.n || '', answers: (s.rec.a && s.rec.a[g[1]] && s.rec.a[g[1]].d) || null });
  }

  const c = p.match(/^\/api\/members\/code\/([a-z0-9-]{1,60})$/);
  if (c && post) {
    if (!(s.rec.w || []).includes(c[1]) || !GUIDES[c[1]]) return json(404, { ok: false, error: 'none' });
    const code = hex(crypto.getRandomValues(new Uint8Array(12)));
    await env.MEMBERS.put('c:' + code, JSON.stringify({ h: s.key, slug: c[1], e: s.email }), { expirationTtl: SESSION_DAYS * DAY });
    return json(200, { ok: true, code });
  }

  // Progress events: 'started' when the member begins the guide, 'part1'..'part5' when a part is first reached (shows where they stopped), 'completed' when the last screen is reached.
  const ev = p.match(/^\/api\/members\/(event|save)\/([a-z0-9-]{1,60})$/);
  if (ev && post) {
    const slug = ev[2];
    if (!(s.rec.w || []).includes(slug) || !GUIDES[slug]) return json(404, { ok: false, error: 'none' });
    let d; try { const raw = await request.text(); if (raw.length > 40000) return json(413, { ok: false, error: 'size' }); d = JSON.parse(raw); } catch (e) { return json(400, { ok: false, error: 'json' }); }
    if (await limited(env, request, 120, 'save')) return json(429, { ok: false, error: 'slow' });
    if (ev[1] === 'event') {
      if (!/^(started|completed|part[1-5])$/.test(String(d.type))) return json(400, { ok: false, error: 'type' });
      await noteEvent(env, s.key, s.rec, s.email, slug, d.type, ctx);
      return json(200, { ok: true });
    }
    // save: only with the member's explicit consent, and only a plain object of answers
    if (d.consent !== true || !d.answers || typeof d.answers !== 'object') return json(400, { ok: false, error: 'consent' });
    s.rec.a = { ...(s.rec.a || {}), [slug]: { at: new Date().toISOString(), d: d.answers } };
    await env.MEMBERS.put(s.key, JSON.stringify(s.rec));
    return json(200, { ok: true });
  }
  return json(404, { ok: false, error: 'route' });
}
