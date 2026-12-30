// Room relay for games.arnodece.com. No dependencies, nothing on disk, no message contents in logs.
// One host phone owns a room and publishes its state; guests read it and each send one small message slot to the host.
import http from 'node:http';
import { timingSafeEqual, createHash } from 'node:crypto';

const LIM = { rooms: 500, guests: 40, state: 8192, msg: 1024, idle: 12 * 3600e3, perIp: 80, burst: 120, rate: 20 };
const sha = s => createHash('sha256').update(String(s)).digest();
const ROOM = /^[A-Z]{8}$/, ID = /^[A-Z]{12}$/, KEY = /^[A-Z]{24}$/;

export function make({ origins = ['https://games.arnodece.com'], now = Date.now, beat = 25000 } = {}) {
  const rooms = new Map(), ips = new Map();
  const ev = (res, type, data) => res.write(`event: ${type}\ndata: ${JSON.stringify({ ...data, now: now() })}\n\n`);
  const end = (res, code, body = '') => { res.writeHead(code, { 'Content-Type': 'application/json' }); res.end(body && JSON.stringify(body)); };
  const ipOf = req => String(req.headers['cf-connecting-ip'] || req.socket.remoteAddress);
  const ipRec = ip => { let r = ips.get(ip); if (!r) ips.set(ip, r = { t: now(), left: LIM.burst, open: 0 }); return r; };
  const allow = ip => { const r = ipRec(ip), t = now(); r.left = Math.min(LIM.burst, r.left + (t - r.t) / 1000 * LIM.rate); r.t = t; return r.left >= 1 && (r.left--, true); };
  const view = g => ({ d: g.d, on: g.streams.size > 0, q: g.q });

  const body = (req, max) => new Promise((ok, no) => {
    let s = '', n = 0;
    req.on('data', c => { n += c.length; if (n > max) { no(413); req.resume(); } else s += c; });
    req.on('end', () => { try { const v = JSON.parse(s); v && typeof v === 'object' ? ok(v) : no(400); } catch { no(400); } });
    req.on('error', () => no(400));
  });

  const stream = (req, res, ip, gone) => {
    const r = ipRec(ip);
    if (r.open >= LIM.perIp) { end(res, 429); return false; }
    r.open++;
    res.writeHead(200, { 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-store, no-transform', 'X-Accel-Buffering': 'no' });
    res.write('retry: 2000\n\n');
    const t = setInterval(() => res.write(':\n\n'), beat);
    res.on('error', () => {});
    res.on('close', () => { clearInterval(t); r.open--; gone(); });
    return true;
  };

  const server = http.createServer(async (req, res) => {
    const o = req.headers.origin, url = new URL(req.url, 'http://x'), [, a, id, act] = url.pathname.split('/');
    if (o && origins.includes(o)) { res.setHeader('Access-Control-Allow-Origin', o); res.setHeader('Vary', 'Origin'); }
    if (req.method === 'GET' && url.pathname === '/health') return end(res, 200, { ok: true, rooms: rooms.size });
    if (o && !origins.includes(o)) return end(res, 403);
    const ip = ipOf(req);
    if (!allow(ip)) return end(res, 429);
    if (a !== 'r' || !ROOM.test(id || '')) return end(res, 404);
    let room = rooms.get(id);
    const own = k => KEY.test(k || '') && timingSafeEqual(sha(k), room.key);
    try {
      if (req.method === 'POST' && act === 'state') {
        const { k, s } = await body(req, LIM.state);
        room = rooms.get(id);
        if (!KEY.test(k || '') || s === undefined) return end(res, 400);
        if (!room) {
          if (rooms.size >= LIM.rooms) return end(res, 503);
          rooms.set(id, room = { key: sha(k), s: null, hosts: new Set(), guests: new Map(), q: 0, t: now() });
        } else if (!own(k)) return end(res, 403);
        room.s = s; room.t = now();
        for (const g of room.guests.values()) for (const r of g.streams) ev(r, 'state', { s });
        return end(res, 200, { now: now() });
      }
      if (!room) { req.resume(); return end(res, 404); }
      if (req.method === 'GET' && act === 'host') {
        if (!own(url.searchParams.get('k'))) return end(res, 403);
        if (!stream(req, res, ip, () => { room.hosts.delete(res); room.t = now(); })) return;
        room.hosts.add(res); room.t = now();
        return ev(res, 'hello', { g: Object.fromEntries([...room.guests].map(([i, g]) => [i, view(g)])) });
      }
      const i = req.method === 'GET' ? url.searchParams.get('i') : null;
      const guest = i => {
        let g = room.guests.get(i);
        if (!g) {
          if (room.guests.size >= LIM.guests) { const old = [...room.guests].find(([, x]) => !x.streams.size); if (!old) return null; room.guests.delete(old[0]); }
          room.guests.set(i, g = { d: null, q: 0, streams: new Set() });
        }
        return g;
      };
      const tell = (i, g) => { for (const h of room.hosts) ev(h, 'guest', { i, ...view(g) }); };
      if (req.method === 'GET' && act === 'guest') {
        if (!ID.test(i || '')) return end(res, 400);
        const g = guest(i); if (!g) return end(res, 503);
        if (!stream(req, res, ip, () => { g.streams.delete(res); room.t = now(); if (!g.streams.size) tell(i, g); })) return;
        g.streams.add(res); room.t = now(); tell(i, g);
        return ev(res, 'state', { s: room.s });
      }
      if (req.method === 'POST' && act === 'msg') {
        const { i, d } = await body(req, LIM.msg);
        if (!ID.test(i || '') || d === undefined) return end(res, 400);
        const g = guest(i); if (!g) return end(res, 503);
        g.d = d; g.q = ++room.q; room.t = now(); tell(i, g);
        return end(res, 200, { now: now() });
      }
      end(res, 404);
    } catch (e) { if (!res.headersSent) end(res, Number.isInteger(e) ? e : 500); }
  });
  const sweep = setInterval(() => {
    for (const [i, r] of rooms) if (now() - r.t > LIM.idle && !r.hosts.size && ![...r.guests.values()].some(g => g.streams.size)) rooms.delete(i);
    for (const [i, r] of ips) if (!r.open && now() - r.t > 600e3) ips.delete(i);
  }, 600e3);
  sweep.unref();
  return server;
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const server = make({ origins: (process.env.ORIGINS || 'https://games.arnodece.com').split(',') });
  server.listen(+process.env.PORT || 8787, () => console.log('listening'));
  for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => { server.close(); server.closeAllConnections(); process.exit(0); });
}
