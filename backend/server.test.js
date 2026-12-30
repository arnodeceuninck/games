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
test('one address cannot use up all rooms, and a used room is never removed', () => run(async ({ u, listen }) => {
  const mk = (n, ip) => fetch(`${u}/r/${'ROOMAA' + String.fromCharCode(65 + (n / 26 | 0), 65 + n % 26)}/state`, { method: 'POST', headers: { Origin: O, 'cf-connecting-ip': ip }, body: JSON.stringify({ k: K, s: n }) }).then(r => r.status);
  await mk(0, '1.1.1.1'); const h = await listen(`/r/ROOMAAAA/host?k=${K}`); await h.next();
  for (let n = 1; n < 40; n++) assert.equal(await mk(n, '1.1.1.1'), 200);
  assert.equal((await (await fetch(u + '/health')).json()).rooms, 20);
  assert.equal(await mk(0, '1.1.1.1'), 200);
  const g = await listen(`/r/ROOMAAAA/guest?i=${I}`); assert.equal(g.status, 200); assert.equal((await g.next())[1].s, 0); assert.equal((await h.next())[1].i, I);
}));
test('a guest never learns the id of another guest or the host key', () => run(async ({ post, listen }) => {
  await post(`/r/${R}/state`, { k: K, s: { a: 1 } });
  const a = await listen(`/r/${R}/guest?i=${I}`); await a.next();
  await post(`/r/${R}/msg`, { i: 'B'.repeat(12), d: { stoel: 1 } }); await post(`/r/${R}/state`, { k: K, s: { a: 2 } });
  const m = JSON.stringify(await a.next()); assert.ok(!m.includes('BBBB') && !m.includes('KKKK')); assert.ok(m.includes('"a":2'));
}));
test('every song has a preview id that the big screen accepts', async () => {
  const songs = JSON.parse(await (await import('node:fs/promises')).readFile(new URL('../frontend/site/discobal/songs.json', import.meta.url)));
  assert.deepEqual(songs.filter(s => !/^[0-9a-f]{40}$/.test(s[5])).map(s => s[2]), []);
});
