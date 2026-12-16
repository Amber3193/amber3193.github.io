// 联机桌 · 规则和发牌都在这里。每个人只拿得到自己该看到的东西。
export const AL = '23456789abcdefghjkmnpqrstuvwxyz';
const GAMES = ['cards', 'dice', 'mine', 'bomb'], KEEP = [2, 5, 6, 8, 10], MAX = 12;
const rnd = n => { const a = new Uint32Array(1), m = Math.floor(4294967296 / n) * n; do crypto.getRandomValues(a); while (a[0] >= m); return a[0] % n; };
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const str = n => Array.from({ length: n }, () => AL[rnd(AL.length)]).join('');
const day = t => Math.floor(t / 864e5) % 30;
// 桌号第一位是日期，过期清理只看第一位
export const newCode = now => AL[day(now)] + str(5);
export const expired = (code, now) => ![0, 1].some(d => AL[day(now - d * 864e5)] === code[0]);
const bad = e => { throw Object.assign(new Error(e), { e }); };
const int = (x, a, b) => Number.isInteger(x) && x >= a && x <= b ? x : bad('input');
const name = x => Array.from(String(x ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()).slice(0, 8).join('');

const live = S => S.P.map((p, i) => i).filter(i => !S.P[i].out);
// 骰子进行中时，只在这一局摇过的人之间轮
const seats = S => S.s && S.g === 'dice' && S.s.st !== 'shake' ? live(S).filter(i => S.s.v[i]) : live(S);
const next = (S, i) => { const n = S.P.length, ok = seats(S); for (let k = 1; k <= n; k++) if (ok.includes((i + k) % n)) return (i + k) % n; return i; };
// 留最近 6 件事：有人亮牌后下一个人马上就抽，慢一拍的手机也不会漏看
const ev = (S, t, i, x) => { S.ev = [...(S.ev || []), { n: (S.ev?.at(-1)?.n || 0) + 1, t, i, ...x }].slice(-6); };
const sip = (S, i) => { S.P[i].d++; };

function fresh(S, o = {}) {
  const id = (S.s?.id || 0) + 1, g = S.g, old = S.s || {};
  if (g === 'cards') { const deck = []; for (let s = 0; s < 4; s++) for (const r of ['A', 2, 3, 4, 5, 6, 7, 8, 9, 10, 'J', 'Q', 'K']) deck.push({ s, r }); S.s = { id, deck: shuffle(deck), kings: 0, top: null, who: -1, h: {}, su: {} }; }
  if (g === 'dice') S.s = { id, st: 'shake', v: {}, bid: null, wild: true };
  if (g === 'mine') { const sz = int(o.sz ?? old.sz ?? 5, 4, 6), b = int(o.b ?? old.b ?? 1, 1, 3); S.s = { id, sz, b, m: shuffle(Array.from({ length: sz * sz }, (_, i) => i)).slice(0, b), o: {}, end: false }; }
  if (g === 'bomb') S.s = { id, x: 2 + rnd(98), lo: 1, hi: 100, last: null, end: false };
  if (S.P[S.turn]?.out) S.turn = next(S, S.turn);
}
const over = S => S.s && (S.g === 'cards' ? !S.s.deck.length : S.g === 'dice' ? S.s.st === 'open' : S.s.end);
// 都摇好了就开始喊；先喊的人若没摇，轮到下一个摇过的
function begin(S) { S.s.st = 'bid'; if (!S.s.v[S.turn]) S.turn = next(S, S.turn); }
const ready = S => { const l = live(S); return l.length > 1 && l.every(i => S.s.v[i]); };

const ACT = {
  start(S, i, a, host) { host || bad('host'); S.s && bad('stale'); live(S).length < 2 && bad('few'); fresh(S); },
  game(S, i, a, host) { host || bad('host'); GAMES.includes(a.g) || bad('input'); S.g = a.g; const id = S.s?.id || 0; S.s = S.s ? { id } : null; if (S.s) fresh(S); ev(S, 'game', i); },
  again(S, i, a, host) { S.s || bad('stale'); a.id === S.s.id || bad('stale'); over(S) || host || bad('host'); fresh(S, host ? { sz: a.sz, b: a.b } : {}); ev(S, 'again', i); },
  leave(S, i) { drop(S, i); },
  kick(S, i, a, host) { host || bad('host'); const j = int(a.i, 0, S.P.length - 1); j === i && bad('input'); drop(S, j); },
  skip(S, i, a, host, now) {
    S.s || bad('stale'); a.i === S.turn || bad('stale'); host || now - S.upd > 25e3 || bad('wait');
    if (S.g === 'dice' && S.s.st === 'shake') { live(S).filter(j => S.s.v[j]).length < 2 && bad('few'); begin(S); }
    else { over(S) && bad('stale'); S.turn = next(S, S.turn); }
    ev(S, 'skip', a.i);
  },
  draw(S, i) {
    on(S, i, 'cards'); const s = S.s, c = s.deck.pop() || bad('stale'); if (c.r === 'K') c.k = s.kings++;
    if (KEEP.includes(c.r)) { if (c.r === 2) for (const k in s.h) s.h[k] = s.h[k].filter(x => x !== 2); (s.h[i] ||= []).push(c.r); c.hid = c.r !== 2; (s.su[i + '_' + c.r] ||= []).push(c.s); }
    s.top = c; s.who = i; S.turn = next(S, i); ev(S, 'draw', i);
  },
  show(S, i, a) { S.g === 'cards' && S.s || bad('stale'); const h = S.s.h[i] || [], j = h.indexOf(a.r); (j < 0 || a.r === 2) && bad('stale'); h.splice(j, 1); if (S.s.top?.hid && S.s.who === i && S.s.top.r === a.r) { S.s.top.hid = false; } ev(S, 'show', i, { r: a.r, s: S.s.su[i + '_' + a.r].shift() }); },
  roll(S, i) { S.g === 'dice' && S.s?.st === 'shake' && !S.s.v[i] || bad('stale'); S.s.v[i] = Array.from({ length: 5 }, () => rnd(6) + 1); if (ready(S)) begin(S); ev(S, 'roll', i); },
  bid(S, i, a) {
    on(S, i, 'dice'); const s = S.s; s.st === 'bid' || bad('stale');
    const q = int(a.q, 1, Object.keys(s.v).length * 5), f = int(a.f, 1, 6), hi = x => x === 1 ? 7 : x;
    s.bid && !(q > s.bid.q || q === s.bid.q && hi(f) > hi(s.bid.f)) && bad('low');
    if (f === 1) s.wild = false; s.bid = { q, f, i }; S.turn = next(S, i); ev(S, 'bid', i);
  },
  open(S, i) {
    on(S, i, 'dice'); const s = S.s; s.st === 'bid' && s.bid || bad('stale');
    const c = Object.values(s.v).flat().filter(x => x === s.bid.f || s.wild && x === 1).length, l = c >= s.bid.q ? i : s.bid.i;
    s.res = { c, l, by: i }; s.st = 'open'; sip(S, l); S.turn = S.P[l].out ? next(S, l) : l; ev(S, 'open', i);
  },
  tap(S, i, a) {
    on(S, i, 'mine'); const s = S.s, k = int(a.x, 0, s.sz * s.sz - 1); s.end && bad('stale'); k in s.o && bad('stale');
    const hit = s.m.includes(k); s.o[k] = hit ? 1 : 0; if (hit) { sip(S, i); s.end = s.m.every(x => x in s.o); } S.turn = next(S, i); ev(S, hit ? 'hit' : 'safe', i, { k });
  },
  guess(S, i, a) {
    on(S, i, 'bomb'); const s = S.s; s.end && bad('stale'); const g = int(a.x, 1, 100); (g <= s.lo || g >= s.hi) && bad('range');
    const hit = g === s.x; s.last = { i, k: g }; if (hit) { s.end = true; sip(S, i); } else if (g < s.x) s.lo = g; else s.hi = g; S.turn = next(S, i); ev(S, hit ? 'hit' : 'safe', i, { k: g });
  },
};
function on(S, i, g) { S.g === g && S.s || bad('stale'); S.turn === i || bad('turn'); }
function drop(S, i) {
  const p = S.P[i]; if (p.out) return; if (S.turn === i) S.turn = next(S, i); p.out = true; p.k = '';
  if (S.turn === i) S.turn = next(S, i);
  if (S.host === i) S.host = live(S)[0] ?? i;
  if (S.g === 'cards' && S.s) delete S.s.h[i];
  if (S.g === 'dice' && S.s) { if (S.s.st === 'shake') { delete S.s.v[i]; if (ready(S)) begin(S); } else if (S.s.st === 'bid' && seats(S).length < 2) fresh(S); }
  ev(S, 'leave', i);
}

export function view(S, i) {
  const o = { v: S.v, g: S.g, me: i, host: S.host, turn: S.turn, P: S.P.map(p => ({ n: p.n, d: p.d, out: p.out ? 1 : 0 })), ev: S.ev || [], s: null }, s = S.s;
  if (!s) return o;
  if (S.g === 'cards') {
    const t = s.top, see = t && (!t.hid || s.who === i);
    o.s = { id: s.id, left: s.deck.length, kings: s.kings, who: s.who, top: t && (see ? { s: t.s, r: t.r, k: t.k, hid: t.hid ? 1 : 0 } : { hid: 1 }), two: +(Object.keys(s.h).find(k => s.h[k].includes(2)) ?? -1), c: S.P.map((_, j) => (s.h[j] || []).filter(x => x !== 2).length), mine: (s.h[i] || []).filter(x => x !== 2) };
  }
  if (S.g === 'dice') o.s = { id: s.id, st: s.st, in: Object.keys(s.v).map(Number), v: s.st === 'open' ? s.v : s.v[i] ? { [i]: s.v[i] } : {}, bid: s.bid, wild: s.wild, res: s.res || null };
  if (S.g === 'mine') o.s = { id: s.id, sz: s.sz, b: s.b, o: s.o, left: s.m.filter(x => !(x in s.o)).length, end: s.end, m: s.end ? s.m : undefined };
  if (S.g === 'bomb') o.s = { id: s.id, lo: s.lo, hi: s.hi, last: s.last, end: s.end, x: s.end ? s.x : undefined };
  return o;
}

// db: get(code) -> {data, etag} | null；put(code, data, etag|null) -> 是否写成功（有人先写了就 false）
export async function run(db, a, now = Date.now()) {
  if (a.a === 'new') {
    GAMES.includes(a.g) || bad('input');
    for (let t = 0; t < 5; t++) { const c = newCode(now), k = str(24), S = { v: 1, g: a.g, host: 0, turn: 0, upd: now, P: [{ n: name(a.n), k, d: 0 }], s: null, ev: [] }; if (await db.put(c, S, null)) return { c, k, ...view(S, 0) }; }
    bad('busy');
  }
  const c = String(a.c || '').toLowerCase(); /^[2-9a-hjkmnp-z]{6}$/.test(c) || bad('gone');
  for (let t = 0; t < 8; t++) {
    const r = expired(c, now) ? null : await db.get(c); if (!r) bad('gone'); const S = r.data;
    if (a.a === 'peek') return { g: S.g, host: S.P[S.host].n, hi: S.host, n: live(S).length, on: S.s ? 1 : 0 };
    let i = typeof a.k === 'string' && a.k.length === 24 ? S.P.findIndex(p => !p.out && p.k === a.k) : -1, k;
    if (a.a === 'join') { if (i >= 0) return { c, k: a.k, ...view(S, i) }; live(S).length >= MAX && bad('full'); S.P.length >= 60 && bad('full'); k = str(24); i = S.P.push({ n: name(a.n), k, d: 0 }) - 1; ev(S, 'join', i); }
    else {
      i < 0 && bad('seat');
      if (a.a === 'poll') return a.v === S.v ? { same: 1 } : view(S, i);
      Object.hasOwn(ACT, a.a) || bad('input'); ACT[a.a](S, i, a, S.host === i, now);
    }
    S.v++; S.upd = now;
    if (await db.put(c, S, r.etag)) return k ? { c, k, ...view(S, i) } : view(S, i);
    await new Promise(f => setTimeout(f, 20 + rnd(60 * (t + 1))));
  }
  bad('busy');
}

const OK = ['https://amber319.com', 'https://www.amber319.com'];
export async function handle(req, db, allow = OK) {
  const o = req.headers.get('origin') || ''; if (!allow.includes(o)) return new Response('no', { status: 403 });
  const h = { 'access-control-allow-origin': o, vary: 'origin', 'cache-control': 'no-store', 'content-type': 'application/json' }, out = x => new Response(JSON.stringify(x), { headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: { ...h, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type' } });
  try { const t = await req.text(); if (t.length > 600) bad('input'); let a; try { a = JSON.parse(t); } catch { bad('input'); } a && typeof a === 'object' || bad('input'); return out(await run(db, a)); }
  catch (e) { if (e.e) return out({ err: e.e }); console.error(e); return out({ err: 'down' }); }
}
