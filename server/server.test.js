import test from 'node:test';
import assert from 'node:assert/strict';
import { make } from './server.js';
const O = 'http://ok', K = 'K'.repeat(24), R = 'ABCDEFGH', I = 'A'.repeat(12);
const run = async fn => { const s = make({ origins: [O] }); await new Promise(r => s.listen(0, r)); const u = `http://127.0.0.1:${s.address().port}`;
  const post = (p, b, h = {}) => fetch(u + p, { method: 'POST', body: typeof b === 'string' ? b : JSON.stringify(b), headers: { Origin: O, ...h } });
  const listen = async p => { const r = await fetch(u + p, { headers: { Origin: O } }), rd = r.body?.getReader(), d = new TextDecoder(); let buf = '';
    return { status: r.status, close: () => rd.cancel(), next: async () => { for (;;) { const m = buf.match(/event: (\w+)\ndata: (.*)\n\n/); if (m) { buf = buf.slice(m.index + m[0].length); return [m[1], JSON.parse(m[2])]; } const c = await rd.read(); if (c.done) return null; buf += d.decode(c.value); } } }; };
  try { await fn({ u, post, listen }); } finally { s.closeAllConnections(); s.close(); } };
test('host state reaches guests, guest messages reach only the host', () => run(async ({ post, listen }) => {
  assert.equal((await listen(`/r/${R}/guest?i=${I}`)).status, 404);
  assert.equal((await post(`/r/${R}/state`, { k: K, s: { a: 1 } })).status, 200);
  const h = await listen(`/r/${R}/host?k=${K}`); assert.deepEqual((await h.next())[1].g, {});
  const g = await listen(`/r/${R}/guest?i=${I}`); assert.deepEqual((await g.next())[1].s, { a: 1 });
  assert.equal((await h.next())[1].on, true);
  await post(`/r/${R}/msg`, { i: I, d: 'x' }); const m = (await h.next())[1]; assert.equal(m.d, 'x'); assert.equal(m.q, 1);
  await post(`/r/${R}/state`, { k: K, s: { a: 2 } }); assert.deepEqual((await g.next())[1].s, { a: 2 });
  await g.close(); assert.equal((await h.next())[1].on, false);
  const h2 = await listen(`/r/${R}/host?k=${K}`); assert.equal((await h2.next())[1].g[I].d, 'x');
}));
test('refuses wrong key, wrong origin, bad and oversized input', () => run(async ({ u, post, listen }) => {
  await post(`/r/${R}/state`, { k: K, s: 1 });
  assert.equal((await post(`/r/${R}/state`, { k: 'X'.repeat(24), s: 2 })).status, 403);
  assert.equal((await listen(`/r/${R}/host?k=${'X'.repeat(24)}`)).status, 403);
  assert.equal((await post(`/r/${R}/state`, { k: K, s: 2 }, { Origin: 'http://evil' })).status, 403);
  assert.equal((await post(`/r/${R}/state`, '{')).status, 400);
  assert.equal((await post(`/r/${R}/state`, 'null')).status, 400);
  assert.equal((await post(`/r/${R}/msg`, { i: I, d: 'x'.repeat(2000) })).status, 413);
  assert.equal((await post('/r/__proto__/state', { k: K, s: 1 })).status, 404);
  assert.equal((await fetch(u + '/health')).status, 200);
}));
test('limits requests per address', () => run(async ({ post }) => {
  const c = await Promise.all([...Array(200)].map(() => post(`/r/${R}/state`, { k: K, s: 1 }).then(r => r.status)));
  assert.ok(c.includes(429)); assert.ok(c.includes(200));
}));
