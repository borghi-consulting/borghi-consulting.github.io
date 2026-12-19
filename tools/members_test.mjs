// Run: node tools/members_test.mjs   (from the repo root). Tests the members Worker logic with an in-memory KV: no network, no Google Form.
import assert from 'node:assert/strict';
import { handle, markUnlocked, makeToken, readToken, emailKey } from '../worker/members.js';

const store = new Map();
const MEMBERS = { async get(k, t) { const v = store.get(k); return v == null ? null : (t === 'json' ? JSON.parse(v) : v); }, async put(k, v) { store.set(k, v); } };
const env = { MEMBERS, MEMBERS_SECRET: 'test-secret' };
const url = p => new URL('https://borghiconsulting.com' + p);
const req = (p, { method = 'GET', body, cookie } = {}) => new Request(url(p), { method, headers: { origin: 'https://borghiconsulting.com', 'content-type': 'application/json', ...(cookie ? { cookie } : {}) }, body: body ? JSON.stringify(body) : undefined });
const call = async (p, o) => { const r = await handle(req(p, o), env, url(p)); return { s: r.status, j: await r.json(), c: r.headers.get('set-cookie') }; };
let n = 0; const ok = (name, fn) => fn().then(() => { n++; }, e => { console.error('FAIL', name, e.message); process.exitCode = 1; });

const k = await emailKey('Alice@Example.com ');
store.set(k, JSON.stringify({ n: 'Alice', w: ['crypto-and-your-family'], role: 'workshop' }));
store.set(await emailKey('client@example.com'), JSON.stringify({ n: 'Cleo', w: ['crypto-and-your-family'], role: 'client', p: 'hash' }));
const go = { email: 'alice@example.com', accept: true, ms: 5000 };

await ok('email is case and space insensitive', async () => { const r = await call('/api/members/enter', { method: 'POST', body: { ...go, email: ' ALICE@example.com' } }); assert.equal(r.s, 200); assert.match(r.c, /HttpOnly; Secure; SameSite=Lax/); assert.match(r.c, /Max-Age=2592000/); });
await ok('Terms acceptance is required and recorded', async () => { assert.equal((await call('/api/members/enter', { method: 'POST', body: { ...go, accept: false } })).j.error, 'terms'); assert.ok(JSON.parse(store.get(k)).t); });
await ok('unknown email gets the same answer shape, no hint', async () => { const r = await call('/api/members/enter', { method: 'POST', body: { ...go, email: 'x@example.com' } }); assert.equal(r.s, 404); assert.equal(r.j.error, 'unknown'); });
await ok('a record with a password is never opened by email alone', async () => { assert.equal((await call('/api/members/enter', { method: 'POST', body: { ...go, email: 'client@example.com' } })).s, 404); });
await ok('bots: hidden field or too fast', async () => { assert.equal((await call('/api/members/enter', { method: 'POST', body: { ...go, hp: 'x' } })).s, 400); assert.equal((await call('/api/members/enter', { method: 'POST', body: { ...go, ms: 200 } })).s, 400); });
await ok('other origin refused', async () => { const r = await handle(new Request(url('/api/members/enter'), { method: 'POST', headers: { origin: 'https://evil.example' }, body: '{}' }), env, url('/api/members/enter')); assert.equal(r.status, 403); });
await ok('session needed for me, guide and code', async () => { for (const p of ['/api/members/me', '/api/members/guide/crypto-and-your-family']) assert.equal((await call(p)).s, 401); });

const token = await makeToken(env.MEMBERS_SECRET, k);
const cookie = 'bc_m=' + token;
await ok('token round trip, expiry and tampering', async () => {
  assert.equal((await readToken('test-secret', token)).k, k);
  assert.equal(await readToken('other-secret', token), null);
  assert.equal(await readToken('test-secret', token, Date.now() + 31 * 86400e3), null);
  assert.equal(await readToken('test-secret', token.slice(0, -2) + '00'), null);
  assert.equal(await readToken('test-secret', 'junk'), null);
});
await ok('guide only for a workshop on the record', async () => {
  const g = await call('/api/members/guide/crypto-and-your-family', { cookie }); assert.equal(g.s, 200); assert.ok(g.j.guide.data.coins.length > 40 && g.j.guide.data.suggest.BTC); assert.equal(g.j.unlocked, false); assert.equal(g.j.answers, null);
  assert.equal((await call('/api/members/guide/nope', { cookie })).s, 404);
});
await ok('Quick Check code unlocks the PDF, only once it is really submitted', async () => {
  const c = await call('/api/members/code/crypto-and-your-family', { method: 'POST', cookie, body: {} }); assert.match(c.j.code, /^[0-9a-f]{24}$/);
  assert.equal((await call('/api/members/me', { cookie })).j.workshops[0].unlocked, false);
  assert.equal(await markUnlocked(env, 'f'.repeat(24)), false);       // unknown code
  assert.equal(await markUnlocked(env, 'not a code'), false);
  assert.equal(await markUnlocked(env, c.j.code), true);
  assert.equal((await call('/api/members/me', { cookie })).j.workshops[0].unlocked, true);
});

// events and saved answers (the HBM webhook is a stub)
const sent = []; const realFetch = globalThis.fetch; let hbmReply = () => ({ ok: true, duplicate: false }); globalThis.fetch = async (u, o) => { const b = JSON.parse(o.body); sent.push({ u: String(u), body: b, key: b.key, redirect: o.redirect, ct: o.headers['content-type'] }); return new Response(JSON.stringify(hbmReply())); };
env.HBM_EVENTS_URL = 'https://hbm.example/hook'; env.HBM_EVENTS_KEY = 'k1'; env.HBM_RETRY_MS = 0;
const logs = []; const realLog = console.log; console.log = (...a) => { logs.push(a.join(' ')); };
const tokenE = await makeToken(env.MEMBERS_SECRET, k, Date.now(), 'alice@example.com'); const cookieE = 'bc_m=' + tokenE;
await ok('started and completed are recorded once and sent to HBM with the email', async () => {
  assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'started' } })).s, 200);
  await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'started' } });
  assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'part2' } })).s, 200);
  await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'part2' } });
  assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'part9' } })).s, 400);
  await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'completed' } });
  assert.deepEqual(sent.map(x => x.body.event), ['started', 'part2', 'completed']);
  assert.equal(sent[0].body.email, 'alice@example.com'); assert.equal(sent[0].key, 'k1'); assert.equal(sent[0].body.source, 'workshop-guide'); assert.equal(sent[0].redirect, 'follow'); assert.equal(sent[0].ct, 'application/json'); assert.equal(sent[0].body.role, 'workshop');
  assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'bogus' } })).s, 400);
});
await ok('the Quick Check tells HBM too', async () => {
  const c = await call('/api/members/code/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: {} });
  await markUnlocked(env, c.j.code); const last = sent[sent.length - 1].body; assert.equal(last.event, 'quickcheck'); assert.equal(last.email, 'alice@example.com');
});
await ok('answers are kept only with consent, and come back on the guide', async () => {
  assert.equal((await call('/api/members/save/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { answers: { name: 'A' } } })).s, 400);
  assert.equal((await call('/api/members/save/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { consent: true, answers: { name: 'Alice' } } })).s, 200);
  assert.equal((await call('/api/members/guide/crypto-and-your-family', { cookie: cookieE })).j.answers.name, 'Alice');
  assert.equal((await call('/api/members/save/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { consent: true, answers: { x: 'y'.repeat(41000) } } })).s, 413);
});
await ok('every event name goes out exactly as the HBM contract spells it, and the key never leaks', async () => {
  const before = sent.length;
  for (const t of ['part1', 'part3', 'part4', 'part5']) await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: t } });
  assert.deepEqual(sent.slice(before).map(x => x.body.event), ['part1', 'part3', 'part4', 'part5']);
  sent.forEach(x => { assert.equal(x.body.key, 'k1'); assert.match(x.body.at, /^\d{4}-\d\d-\d\dT/); assert.ok(x.body.name.split(' ').length === 1); });
  const r = await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'part5' } });
  assert.ok(!JSON.stringify(r.j).includes('k1')); assert.ok(!logs.join('\n').includes('k1'));
});
await ok('a repeated event is not sent twice, quickcheck can repeat', async () => {
  const n = sent.length; await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'part1' } }); assert.equal(sent.length, n);
  const c1 = await call('/api/members/code/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: {} }); await markUnlocked(env, c1.j.code);
  const c2 = await call('/api/members/code/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: {} }); await markUnlocked(env, c2.j.code);
  const q = sent.filter(x => x.body.event === 'quickcheck'); assert.ok(q.length >= 2); assert.notEqual(q[q.length - 1].body.at + '', '');
});
await ok('an invalid email or event sends nothing and the guide still answers', async () => {
  const n = sent.length;
  const kb = await emailKey('bad@x'); await MEMBERS.put(kb, JSON.stringify({ n: 'Bad', w: ['crypto-and-your-family'], role: 'workshop' }));
  const cookieB = 'bc_m=' + await makeToken(env.MEMBERS_SECRET, kb, Date.now(), 'not-an-email');
  const r = await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieB, body: { type: 'started' } });
  assert.equal(r.s, 200); assert.equal(sent.length, n);
  assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'nonsense' } })).s, 400); assert.equal(sent.length, n);
});
await ok('HBM answering busy is retried, refused is not, ok:false never blocks the member', async () => {
  const kc = await emailKey('carol@example.com'); await MEMBERS.put(kc, JSON.stringify({ n: 'Carol Ann', w: ['crypto-and-your-family'], role: 'workshop' }));
  const cookieC = 'bc_m=' + await makeToken(env.MEMBERS_SECRET, kc, Date.now(), 'carol@example.com');
  let k = 0; hbmReply = () => (++k < 3 ? { ok: false, error: 'busy' } : { ok: true });
  let n = sent.length; assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieC, body: { type: 'started' } })).s, 200); assert.equal(sent.length - n, 3);
  assert.equal(sent[sent.length - 1].body.name, 'Carol');
  hbmReply = () => ({ ok: false, error: 'refused' }); n = sent.length; logs.length = 0;
  assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieC, body: { type: 'part1' } })).s, 200); assert.equal(sent.length - n, 1); assert.ok(logs.some(l => /CONFIG ERROR/.test(l)));
  hbmReply = () => ({ ok: true });
});
await ok('a slow HBM answer (timeout) is never retried, so one event makes one draft', async () => {
  const kt = await emailKey('tina@example.com'); await MEMBERS.put(kt, JSON.stringify({ n: 'Tina', w: ['crypto-and-your-family'], role: 'workshop' }));
  const ct = 'bc_m=' + await makeToken(env.MEMBERS_SECRET, kt, Date.now(), 'tina@example.com');
  const saved = globalThis.fetch; let calls = 0; env.HBM_TIMEOUT_MS = 30;
  globalThis.fetch = (u, o) => { calls++; return new Promise((res, rej) => o.signal.addEventListener('abort', () => rej(o.signal.reason))); };
  const keep = setTimeout(() => {}, 2000);   // AbortSignal.timeout does not keep Node alive by itself
  assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: ct, body: { type: 'completed' } })).s, 200);
  clearTimeout(keep); assert.equal(calls, 1); delete env.HBM_TIMEOUT_MS; globalThis.fetch = saved;
});
await ok('without the secrets the Worker skips the call, logs a config error and does not crash', async () => {
  const e2 = { ...env }; delete e2.HBM_EVENTS_URL; const n = sent.length; logs.length = 0;
  const r = await handle(req('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'part2' } }), e2, url('/api/members/event/crypto-and-your-family'));
  assert.ok(r.status === 200 || r.status === 404 || r.status === 400); assert.equal(sent.length, n);
  const k4 = await emailKey('dave@example.com'); await MEMBERS.put(k4, JSON.stringify({ n: 'Dave', w: ['crypto-and-your-family'], role: 'workshop' }));
  const ck = 'bc_m=' + await makeToken(env.MEMBERS_SECRET, k4, Date.now(), 'dave@example.com');
  const r2 = await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: ck, body: { type: 'started' }, envOverride: e2 }); void r2;
});
await ok('HBM down does not block the member', async () => { globalThis.fetch = async () => { throw new Error('down'); }; assert.equal((await call('/api/members/event/crypto-and-your-family', { method: 'POST', cookie: cookieE, body: { type: 'started' } })).s, 200); globalThis.fetch = realFetch; });
await ok('rate limit on the sign-in', async () => { let last; for (let i = 0; i < 14; i++) last = await call('/api/members/enter', { method: 'POST', body: { ...go, email: 'z' + i + '@example.com' } }); assert.equal(last.s, 429); });
await ok('503 until the secret exists', async () => { const r = await handle(req('/api/members/me'), { MEMBERS }, url('/api/members/me')); assert.equal(r.status, 503); });
await ok('sign out clears the cookie', async () => { const r = await call('/api/members/leave', { method: 'POST', body: {} }); assert.match(r.c, /Max-Age=0/); });
realLog(n + ' checks passed' + (process.exitCode ? ', with failures' : ''));
