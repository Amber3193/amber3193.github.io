// 朋友榜 · 只存昵称和成绩。每个人每次只写自己的那一条，所以一群人同时交成绩也不会互相盖掉。
// 一条记录就是一个键名（值是空的），一次 list 就能拿到整张榜：
//   <榜号>/h/<日期>~<昵称>                                  谁开的榜
//   <榜号>/s/<游戏>/<周>/<人>/<次数>~<最好>~<第一次>~<总和>~<日期>~<昵称>
import { createHash } from 'node:crypto';
export const AL = '23456789abcdefghjkmnpqrstuvwxyz';
// 每个游戏的成绩上限；once：只算第一次，不按周清零
export const GAMES = { circle: { max: 1000 }, stack: { max: 3000 }, know: { max: 10, once: true } };
export const MAX = 100, KEEP_DAYS = 60;
const DAY = 864e5;
export const dayOf = t => Math.floor((t + 8 * 36e5) / DAY);          // 按北京时间算天
export const weekOf = t => Math.floor((dayOf(t) - 4) / 7);           // 1970-01-05 是周一
const bad = e => { throw Object.assign(new Error(e), { e }); };
const b64 = s => Buffer.from(s, 'utf8').toString('base64url'), un = s => Buffer.from(s, 'base64url').toString('utf8');
export const cleanName = x => Array.from(String(x ?? '').normalize('NFC').replace(/[\p{C}\p{Z}\s]+/gu, ' ').replace(/\p{M}{3,}/gu, '').trim()).slice(0, 10).join('').trim();
const room = c => { c = String(c || ''); return /^[2-9a-hjkmnp-z]{8}$/.test(c) ? c : bad('room'); };
const game = g => Object.hasOwn(GAMES, g) ? g : bad('input');
const who = (id, r) => typeof id === 'string' && /^[\w-]{16,40}$/.test(id) ? createHash('sha256').update(r + ':' + id).digest('hex').slice(0, 16) : bad('input');

export function parse(keys) {
  const R = { host: '', hostKey: '', recs: [], old: [] }, best = new Map();
  for (const key of [...keys].sort()) {
    const p = key.split('/');
    if (p[1] === 'h' && !R.hostKey) { R.hostKey = key; R.host = un(p[2].split('~')[1] || ''); }
    if (p[1] !== 's' || p.length !== 6) continue;
    const v = p[5].split('~'); if (v.length !== 6) continue;
    const r = { key, g: p[2], w: p[3], p: p[4], c: +v[0], s: +v[1], f: +v[2], t: +v[3], d: +v[4], n: un(v[5]) };
    const k = r.g + '/' + r.w + '/' + r.p, o = best.get(k);
    if (o && (o.c > r.c || o.c === r.c && o.s >= r.s)) R.old.push(r.key); else { if (o) R.old.push(o.key); best.set(k, r); }
  }
  R.recs = [...best.values()]; return R;
}
const order = (a, b) => b.s - a.s || a.c - b.c || a.d - b.d || (a.p < b.p ? -1 : 1);
export function board(R, g, me, now) {
  const w = GAMES[g].once ? '0' : String(weekOf(now)), at = x => R.recs.filter(r => r.g === g && r.w === x).sort(order), rows = at(w), last = GAMES[g].once ? null : at(String(weekOf(now) - 1))[0];
  return { host: R.host, rows: rows.map(r => ({ n: r.n, s: r.s, c: r.c, f: r.f, a: Math.round(r.t / r.c), ...(r.p === me ? { me: 1 } : {}) })), ...(last ? { last: { n: last.n, s: last.s } } : {}) };
}
// db: list(prefix) -> 键名数组；put(key)；del(key)
export async function run(db, a, now = Date.now()) {
  if (a.a === 'new') {                                                  // 开榜：榜号由手机自己生成，重复开不会覆盖
    const r = room(a.r), n = cleanName(a.n) || bad('name'); who(a.id, r);
    const has = await db.list(r + '/h/'); if (has.length) return { ok: 1 };
    await db.put(`${r}/h/${dayOf(now)}~${b64(n)}`); return { ok: 1 };
  }
  if (a.a === 'top') { const r = room(a.r), g = game(a.g); return board(parse(await db.list(r + '/')), g, who(a.id, r), now); }
  if (a.a === 'out') { const r = room(a.r), me = who(a.id, r); for (const k of await db.list(r + '/s/')) if (k.split('/')[4] === me) await db.del(k); return { ok: 1 }; }
  if (a.a !== 'add') bad('input');
  const r = room(a.r), g = game(a.g), G = GAMES[g], n = cleanName(a.n) || bad('name'), s = a.s, me = who(a.id, r);
  Number.isInteger(s) && s >= 0 && s <= G.max || bad('input');
  const R = parse(await db.list(r + '/')), w = G.once ? '0' : String(weekOf(now)), o = R.recs.find(x => x.g === g && x.w === w && x.p === me);
  if (!o && new Set(R.recs.filter(x => x.g === g && x.w === w).map(x => x.p)).size >= MAX) bad('full');
  if (o && G.once) return { ...board(R, g, me, now), again: 1 };
  const v = { c: (o?.c || 0) + 1, s: Math.max(o?.s || 0, s), f: o ? o.f : s, t: (o?.t || 0) + s, d: dayOf(now), n };
  const key = `${r}/s/${g}/${w}/${me}/${String(v.c).padStart(5, '0')}~${v.s}~${v.f}~${v.t}~${v.d}~${b64(n)}`;
  await db.put(key);
  if (o) await db.del(o.key).catch(() => {});                          // 旧的删不掉也没关系，读的时候只认次数最多的那条
  R.recs = R.recs.filter(x => x !== o).concat({ key, g, w, p: me, ...v });
  return board(R, g, me, now);
}
// 每天清一次：两个月没人玩的榜整张删；按周的成绩只留这周和上周
export function stale(keys, now) {
  const rooms = new Map(), out = []; for (const k of keys) { const r = k.split('/')[0]; rooms.has(r) ? rooms.get(r).push(k) : rooms.set(r, [k]); }
  for (const ks of rooms.values()) {
    const R = parse(ks), last = Math.max(0, ...R.recs.map(r => r.d), ...ks.filter(k => k.split('/')[1] === 'h').map(k => +k.split('/')[2].split('~')[0]));
    if (last < dayOf(now) - KEEP_DAYS) { out.push(...ks); continue; }
    out.push(...R.old, ...R.recs.filter(r => r.w !== '0' && +r.w < weekOf(now) - 1).map(r => r.key));
  }
  return out;
}
const OK = ['https://amber319.com', 'https://www.amber319.com'];
export async function handle(req, db, allow = OK) {
  const o = req.headers.get('origin') || ''; if (!allow.includes(o)) return new Response('no', { status: 403 });
  const h = { 'access-control-allow-origin': o, vary: 'origin', 'cache-control': 'no-store', 'content-type': 'application/json' }, out = x => new Response(JSON.stringify(x), { headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: { ...h, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
  try { const t = await req.text(); if (t.length > 500) bad('input'); let a; try { a = JSON.parse(t); } catch { bad('input'); } a && typeof a === 'object' || bad('input'); return out(await run(db, a)); }
  catch (e) { if (e.e) return out({ err: e.e }); console.error(e); return out({ err: 'down' }); }
}
