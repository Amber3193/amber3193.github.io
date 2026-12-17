// 朋友榜 · 只存昵称和成绩。每个人每次只写自己的那一条，所以一群人同时交成绩也不会互相盖掉。
// 一条记录就是一个键名（值是空的），一次 list 就能拿到整张榜：
//   <榜号>/h/<日期>~<昵称>                                  谁开的榜
//   <榜号>/s/<游戏>/<周>/<人>/<次数>~<最好>~<第一次>~<总和>~<日期>~<昵称>
//   <榜号>/b/<游戏>/<人>/<最好>~<日期>~<昵称>                 历史最高，不按周清零
import { createHash } from 'node:crypto';
export const AL = '23456789abcdefghjkmnpqrstuvwxyz';
// 每个游戏的成绩上限；once：只算第一次，不按周清零
export const GAMES = { circle: { max: 1000 }, stack: { max: 3000 }, know: { max: 10, once: true }, trek: { max: 200000 } };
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
  const R = { host: '', hostKey: '', recs: [], old: [], tops: [] }, best = new Map(), top = new Map();
  for (const key of [...keys].sort()) {
    const p = key.split('/');
    if (p[1] === 'h' && !R.hostKey) { R.hostKey = key; R.host = un(p[2].split('~')[1] || ''); }
    if (p[1] === 'b' && p.length === 5) {
      const v = p[4].split('~'); if (v.length !== 3) continue;
      const r = { key, g: p[2], p: p[3], s: +v[0], d: +v[1], n: un(v[2]) }, k = r.g + '/' + r.p, o = top.get(k);
      if (o && o.s >= r.s) R.old.push(r.key); else { if (o) R.old.push(o.key); top.set(k, r); }
      continue;
    }
    if (p[1] !== 's' || p.length !== 6) continue;
    const v = p[5].split('~'); if (v.length !== 6) continue;
    const r = { key, g: p[2], w: p[3], p: p[4], c: +v[0], s: +v[1], f: +v[2], t: +v[3], d: +v[4], n: un(v[5]) };
    const k = r.g + '/' + r.w + '/' + r.p, o = best.get(k);
    if (o && (o.c > r.c || o.c === r.c && o.s >= r.s)) R.old.push(r.key); else { if (o) R.old.push(o.key); best.set(k, r); }
  }
  R.recs = [...best.values()]; R.tops = [...top.values()]; return R;
}
const order = (a, b) => b.s - a.s || a.c - b.c || a.d - b.d || (a.p < b.p ? -1 : 1);
// 历史最高：单独存的那份，加上还没转存过去的每周成绩
const ever = (R, g) => { const m = new Map(); for (const r of [...R.tops, ...R.recs]) if (r.g === g) { const o = m.get(r.p); if (!o || r.s > o.s || r.s === o.s && r.d < o.d) m.set(r.p, r); } return [...m.values()].sort((a, b) => b.s - a.s || a.d - b.d || (a.p < b.p ? -1 : 1)); };
export function board(R, g, me, now) {
  const w = GAMES[g].once ? '0' : String(weekOf(now)), at = x => R.recs.filter(r => r.g === g && r.w === x).sort(order), rows = at(w), last = GAMES[g].once ? null : at(String(weekOf(now) - 1))[0];
  return { host: R.host, rows: rows.map(r => ({ n: r.n, s: r.s, c: r.c, f: r.f, a: Math.round(r.t / r.c), ...(r.p === me ? { me: 1 } : {}) })), ...(last ? { last: { n: last.n, s: last.s } } : {}), ...(GAMES[g].once ? {} : all(ever(R, g), me)) };
}
function all(e, me) { const i = e.findIndex(r => r.p === me); return e.length ? { all: { n: e[0].n, s: e[0].s, ...(i === 0 ? { me: 1 } : i > 0 ? { my: e[i].s } : {}) } } : {}; }
// db: list(prefix) -> 键名数组；put(key)；del(key)
export async function run(db, a, now = Date.now()) {
  if (a.a === 'new') {                                                  // 开榜：榜号由手机自己生成，重复开不会覆盖
    const r = room(a.r), n = cleanName(a.n) || bad('name'); who(a.id, r);
    const has = await db.list(r + '/h/'); if (has.length) return { ok: 1 };
    await db.put(`${r}/h/${dayOf(now)}~${b64(n)}`); return { ok: 1 };
  }
  if (a.a === 'top') { const r = room(a.r), g = game(a.g); return board(parse(await db.list(r + '/')), g, who(a.id, r), now); }
  if (a.a === 'out') { const r = room(a.r), me = who(a.id, r); for (const k of await db.list(r + '/')) { const p = k.split('/'); if (p[1] === 's' && p[4] === me || p[1] === 'b' && p[3] === me) await db.del(k); } return { ok: 1 }; }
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
  if (!G.once) {
    const t = R.tops.find(x => x.g === g && x.p === me), b = ever(R, g).find(x => x.p === me), m = !b || s > b.s ? { s, d: v.d } : b;   // 以前的每周成绩也算进来
    if (!t || m.s > t.s || t.n !== n) { const k = `${r}/b/${g}/${me}/${m.s}~${m.d}~${b64(n)}`; if (k !== t?.key) { await db.put(k); if (t) await db.del(t.key).catch(() => {}); } R.tops = R.tops.filter(x => x !== t).concat({ key: k, g, p: me, s: m.s, d: m.d, n }); }
  }
  R.recs = R.recs.filter(x => x !== o).concat({ key, g, w, p: me, ...v });
  return board(R, g, me, now);
}
// 每天清一次：两个月没人玩的榜整张删；按周的成绩只留这周和上周
export function stale(keys, now) {
  const rooms = new Map(), out = []; for (const k of keys) { const r = k.split('/')[0]; rooms.has(r) ? rooms.get(r).push(k) : rooms.set(r, [k]); }
  for (const ks of rooms.values()) {
    const R = parse(ks), last = Math.max(0, ...R.recs.map(r => r.d), ...R.tops.map(r => r.d), ...ks.filter(k => k.split('/')[1] === 'h').map(k => +k.split('/')[2].split('~')[0]));
    if (last < dayOf(now) - KEEP_DAYS) { out.push(...ks); continue; }
    // 某人的历史最高还只记在旧的一周里时，先留着那条
    const kept = r => R.tops.some(t => t.g === r.g && t.p === r.p && t.s >= r.s) || R.recs.some(x => x !== r && x.g === r.g && x.p === r.p && (x.s > r.s || x.s === r.s && +x.w > +r.w));
    out.push(...R.old, ...R.recs.filter(r => r.w !== '0' && +r.w < weekOf(now) - 1 && kept(r)).map(r => r.key));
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
