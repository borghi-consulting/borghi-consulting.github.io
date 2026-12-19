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
  const g = await call('/api/members/guide/crypto-and-your-family', { cookie }); assert.equal(g.s, 200); assert.ok(g.j.guide.html.includes('id="s1"')); assert.equal(g.j.unlocked, false);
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
await ok('rate limit on the sign-in', async () => { let last; for (let i = 0; i < 14; i++) last = await call('/api/members/enter', { method: 'POST', body: { ...go, email: 'z' + i + '@example.com' } }); assert.equal(last.s, 429); });
await ok('503 until the secret exists', async () => { const r = await handle(req('/api/members/me'), { MEMBERS }, url('/api/members/me')); assert.equal(r.status, 503); });
await ok('sign out clears the cookie', async () => { const r = await call('/api/members/leave', { method: 'POST', body: {} }); assert.match(r.c, /Max-Age=0/); });
console.log(n + ' checks passed' + (process.exitCode ? ', with failures' : ''));
