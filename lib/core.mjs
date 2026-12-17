// 牌桌中转站：斗地主、跑得快（3 个位子）、掼蛋（4 个位子，对面是队友），空位由电脑坐；21 点（最多 6 人，庄家是电脑）
// 每个人只拿得到自己该看到的牌。规则在 rules.cjs，和网页用的是同一份。
import R from './rules.cjs';
import GD from './gd-rules.cjs';
import PDK from './pdk-rules.cjs';
import Beans from './beans.cjs';
const { ddz, bj, rnd } = R, { gd } = GD, { pdk } = PDK;
const E = { ddz, gd, pdk }, SEATS = { ddz: 3, pdk: 3, gd: 4 }, MAX = { ...SEATS, bj: 6 };
export const AL = '23456789abcdefghjkmnpqrstuvwxyz';
export const WAIT = { ddz: 40e3, bet: 25e3, bj: 40e3, bot: 1100, away: 1500 };
const str = n => Array.from({ length: n }, () => AL[rnd(AL.length)]).join(''), day = t => Math.floor(t / 864e5) % 30;
export const newCode = now => AL[day(now)] + str(5); // 第一位是日期，过期清理只看它
export const expired = (code, now) => ![0, 1].some(d => AL[day(now - d * 864e5)] === code[0]);
const bad = e => { throw Object.assign(new Error(e), { e }); };
const name = x => Array.from(String(x ?? '').replace(/[\p{C}\s]+/gu, ' ').trim()).slice(0, 8).join('');
const human = p => !p.bot && !p.out, live = S => S.P.map((p, i) => i).filter(i => human(S.P[i]));
const int = (x, a, b, d) => Number.isSafeInteger(x) && x >= a && x <= b ? x : d;
const seat = (a, k) => ({ n: name(a.n), k, f: int(a.f, 0, 5, 0), pt: 0, chip: int(a.b, 0, 1e7, 1000) });
const bot = () => ({ bot: 1, n: '', pt: 0, chip: 1000 });
const ev = (S, t, i, x) => { S.ev = { n: (S.ev?.n || 0) + 1, t, i, ...x }; };

function deal(S) {
  S.id = (S.id || 0) + 1; delete S.dl;
  if (S.g !== 'bj') S.P.forEach(p => { if (p.chip < Beans.LOW) { p.chip += Beans.GIFT; p.re = (p.re || 0) + 1; } });
  if (S.g === 'gd') { const m = S.m; S.s = gd.fresh(m && m.lvs, m && m.prev); }
  else if (S.g === 'pdk') S.s = pdk.fresh();
  else if (S.g === 'ddz') { S.first = S.first === undefined ? rnd(3) : (S.first + 1) % 3; S.s = ddz.fresh(S.first); }
  else { for (const i of live(S)) if (S.P[i].chip < 10) { S.P[i].chip += 1000; S.P[i].re = (S.P[i].re || 0) + 1; } S.s = bj.fresh(live(S)); }
  S.P.forEach(p => { delete p.away; });
}
// 一局刚结束：记分
function settle(S) {
  if (S.s.st !== 'over' || S.paid === S.id) return; S.paid = S.id;
  if (S.g !== 'bj') { S.dl = Beans.pay(Beans.owe(S.g, S.s.res), S.P.map(p => p.chip)); S.dl.forEach((x, i) => { S.P[i].chip += x; }); if (S.g === 'gd') S.m = S.s.res.win ? null : { lvs: S.s.lvs, prev: { order: S.s.res.order } }; }
  else for (const i in S.s.h) { const h = S.s.h[i]; if (h.w !== undefined) S.P[i].chip += h.w; }
}
// 时间到了该发生的事：电脑出牌、掉线的人由电脑代打、不下注的先歇一局。返回有没有变化
function tick(S, now) {
  const s = S.s; if (!s || s.st === 'over') return false; const t = now - S.upd;
  // 掼蛋还贡：轮到谁还，谁就还；电脑很快还，人等 40 秒
  if (S.g === 'gd' && s.st === 'back') {
    let did = false; for (const x of s.trib.g) if (x.back === null) { const p = S.P[x.to]; if (t >= (p.bot ? WAIT.bot : p.away ? WAIT.away : WAIT.ddz)) { if (!p.bot) p.away = 1; gd.auto(s, x.to); ev(S, 'give', x.to); did = true; } }
    return did;
  }
  if (S.g !== 'bj') {
    const i = s.turn, p = S.P[i]; if (t < (p.bot ? WAIT.bot : p.away ? WAIT.away : WAIT.ddz)) return false;
    if (!p.bot) p.away = 1; E[S.g].auto(s, i); ev(S, 'auto', i);
  } else {
    // 这一步的计时从下注或发牌那一刻算起，有人动了也不重来
    if (now - (S.t0 || S.upd) < (s.st === 'bet' ? WAIT.bet : WAIT.bj)) return false;
    for (const i in s.h) { const p = s.h[i]; if (s.st === 'bet' && p.st === 'bet') bj.sit(s, i); else if (s.st === 'play' && p.st === 'play') bj.stand(s, i); }
    ev(S, 'auto', -1);
  }
  settle(S); return true;
}
const ACT = {
  start(S, i) { S.host === i || bad('host'); S.s && bad('stale'); deal(S); ev(S, 'start', i); },
  again(S, i, a) { S.s?.st === 'over' && a.id === S.id || bad('stale'); deal(S); ev(S, 'start', i); },
  bid(S, i, a) { on(S, 'ddz'); ddz.bid(S.s, i, a.x); ev(S, S.s.re && S.s.bids.every(b => b === null) ? 'redeal' : 'bid', i); },
  play(S, i, a) { on(S, 'ddz', 'gd', 'pdk'); E[S.g].play(S.s, i, a.x); ev(S, 'play', i); },
  pass(S, i) { on(S, 'ddz', 'gd', 'pdk'); E[S.g].pass(S.s, i); ev(S, 'pass', i); },
  give(S, i, a) { on(S, 'gd'); Number.isInteger(a.x) || bad('input'); gd.back(S.s, i, a.x); ev(S, 'give', i); },
  // 说一句（六句里挑）、换头像
  say(S, i, a) { const x = int(a.x, 0, 5, -1); x < 0 && bad('input'); S.P[i].q = { x, t: (S.P[i].q?.t || 0) + 1 }; ev(S, 'say', i); },
  face(S, i, a) { S.P[i].f = int(a.x, 0, 5, 0); ev(S, 'face', i); },
  bet(S, i, a) { on(S, 'bj'); a.x <= S.P[i].chip || bad('chip'); bj.bet(S.s, i, a.x); ev(S, 'bet', i); },
  hit(S, i) { on(S, 'bj'); bj.hit(S.s, i); ev(S, 'hit', i); },
  stand(S, i) { on(S, 'bj'); bj.stand(S.s, i); ev(S, 'stand', i); },
  dbl(S, i) { on(S, 'bj'); const h = S.s.h[i]; h && S.P[i].chip >= h.b * 2 || bad('chip'); bj.dbl(S.s, i); ev(S, 'dbl', i); },
  back(S, i) { S.P[i].away || bad('stale'); ev(S, 'back', i); },
  leave(S, i) {
    const p = S.P[i]; if (S.host === i) S.host = live(S).find(j => j !== i) ?? i;
    if (S.g !== 'bj') S.P[i] = { ...bot(), pt: p.pt };
    else { p.out = 1; p.k = ''; const h = S.s?.h[i]; if (h?.st === 'bet') bj.sit(S.s, i); else if (h?.st === 'play') bj.stand(S.s, i); }
    ev(S, 'leave', i, { who: p.n });
  },
};
const on = (S, ...g) => { g.includes(S.g) && S.s || bad('stale'); };
function join(S, a, k) {
  let i;
  if (S.g !== 'bj') { i = S.P.findIndex(p => p.bot); i < 0 && bad('full'); S.P[i] = { ...seat(a, k), pt: S.s ? S.P[i].pt : 0 }; }
  else { live(S).length >= 6 && bad('full'); S.P.length >= 40 && bad('full'); i = S.P.push(seat(a, k)) - 1; if (S.s?.st === 'bet') S.s.h[i] = { b: 0, c: [], st: 'bet' }; }
  ev(S, 'join', i); return i;
}
export function view(S, i, now) {
  const s = S.s, o = { v: S.v, g: S.g, me: i, host: S.host, id: S.id || 0, ev: S.ev || null, P: S.P.map(p => ({ n: p.n, bot: p.bot ? 1 : 0, out: p.out ? 1 : 0, away: p.away ? 1 : 0, pt: p.pt, chip: p.chip, re: p.re || 0, f: p.f || 0, q: p.q || null })), s: null };
  if (s) { o.s = S.g === 'bj' ? bj.view(s) : E[S.g].view(s, i); if (s.st === 'over' && S.dl) o.dl = S.dl; o.left = s.st === 'over' ? 0 : Math.max(0, S.g !== 'bj' ? WAIT.ddz - now + S.upd : (s.st === 'bet' ? WAIT.bet : WAIT.bj) - now + (S.t0 || S.upd)); }
  return o;
}
// db: get(code) -> {data, etag} | null；put(code, data, etag|null) -> 有没有写成功（别人先写了就 false）
export async function run(db, a, now = Date.now()) {
  if (a.a === 'new') {
    Object.hasOwn(MAX, a.g) || bad('input');
    for (let t = 0; t < 5; t++) {
      const c = newCode(now), k = str(24), me = seat(a, k);
      const S = { v: 1, g: a.g, host: 0, upd: now, P: a.g === 'bj' ? [me] : [me, ...Array.from({ length: SEATS[a.g] - 1 }, bot)], s: null, ev: null };
      if (await db.put(c, S, null)) return { c, k, ...view(S, 0, now) };
    }
    bad('busy');
  }
  const c = String(a.c || '').toLowerCase(); /^[2-9a-hjkmnp-z]{6}$/.test(c) || bad('gone');
  for (let t = 0; t < 8; t++) {
    const r = expired(c, now) ? null : await db.get(c); if (!r) bad('gone'); const S = r.data, st = S.s?.st, id = S.id;
    if (a.a === 'peek') return { g: S.g, host: S.P[S.host].n, n: live(S).length, max: MAX[S.g], on: S.s ? 1 : 0 };
    let i = typeof a.k === 'string' && a.k.length === 24 ? S.P.findIndex(p => p.k === a.k) : -1, k;
    if (a.a === 'join') { if (i >= 0) return { c, k: a.k, ...view(S, i, now) }; k = str(24); i = join(S, a, k); }
    else {
      i < 0 && bad('seat');
      if (a.a === 'poll') { if (!tick(S, now)) return a.v === S.v ? { same: 1 } : view(S, i, now); }
      else { Object.hasOwn(ACT, a.a) || bad('input'); ACT[a.a](S, i, a); if (S.P[i].away) delete S.P[i].away; }
    }
    if (S.s) settle(S);
    if (S.s && (S.s.st !== st || S.id !== id)) S.t0 = now;
    S.v++;
    // 坐下、离开、回来，不重置轮到的人的时间
    if (!['join', 'leave', 'back', 'say', 'face'].includes(a.a) || !S.s) S.upd = now;
    if (await db.put(c, S, r.etag)) return k ? { c, k, ...view(S, i, now) } : view(S, i, now);
    if (a.a === 'poll') return { same: 1 };
    await new Promise(f => setTimeout(f, 20 + rnd(60 * (t + 1))));
  }
  bad('busy');
}
const OK = ['https://amber319.com', 'https://www.amber319.com'];
export async function handle(req, db, allow = OK) {
  const o = req.headers.get('origin') || ''; if (!allow.includes(o)) return new Response('no', { status: 403 });
  const h = { 'access-control-allow-origin': o, vary: 'origin', 'cache-control': 'no-store', 'content-type': 'application/json' }, out = x => new Response(JSON.stringify(x), { headers: h });
  if (req.method === 'OPTIONS') return new Response('ok', { headers: { ...h, 'access-control-allow-methods': 'POST', 'access-control-allow-headers': 'content-type', 'access-control-max-age': '86400' } });
  try { const t = await req.text(); if (t.length > 600) bad('input'); let a; try { a = JSON.parse(t); } catch { bad('input'); } a && typeof a === 'object' || bad('input'); return out(await run(db, a)); }
  catch (e) { if (e.e) return out({ err: e.e }); console.error(e); return out({ err: 'down' }); }
}
