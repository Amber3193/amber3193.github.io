/* 提灯夜行 · 验证和烘焙。
   node tests/trek-solve.cjs         把六处整条路走通，重算灯火的位置（game/trek-coins.js）和测试用的按键（tests/trek-auto.json）
   改了 game/trek-world.js 的地形必须重跑 */
const path = require('path'), fs = require('fs'), R = path.join(__dirname, '..');
const W = require(path.join(R, 'game/trek-world.js')), DT = 1 / 60;
const cl = s => ({ ...s, tr: { ...s.tr } });
/* 一层一层往前搜。N：每几帧才能改一次手势；m：离危险至少留几个单位；star：必须先碰到这颗星 */
function solve(w, st, goal, { N = 5, m = 6, star } = {}) {
  let L = [{ s: st, c: 0, p: null, h: false }];
  for (let d = 0; d < 400; d++) {
    const M = new Map();
    for (const q of L) for (const h of [false, true]) {
      const s = cl(q.s), e = h && !q.h; let got = q.g, pen = 0;
      for (let i = 0; i < N && !s.dead; i++) {
        const ob = s.on, E = W.step(w, s, h, e && i === 0, DT, m);
        if (E.includes('land')) { const o = w.sol.find(q => q.id === s.on), g = Math.min(s.x - o.x, o.x + o.w - s.x); if (g < 22) pen += (22 - g) / 11; }
        if (E.includes('jump')) { if (ob < 0) pen += 2.5; else { const o = w.sol.find(q => q.id === ob), g = o.x + o.w - s.x; if (g < 14) pen += (14 - g) / 7; } }
        if (star && !got && Math.abs(s.x - star.x) < 24 && Math.abs(s.y - 18 - star.y) < 34) got = 1;
      }
      if (s.dead || (star && !got && s.x > star.x + 30)) continue;
      const c = q.c + pen + (e ? 1 : 0) + (h ? .02 : 0) + (q.s.wall ? 1 : 0), n = { s, c, p: q, h, g: got };
      if (s.x >= goal && s.on >= 0) return n;
      const k = [Math.round(s.y / 5), Math.round(s.vy / 50), s.jn, h, s.on >= 0, Math.round(s.x / 6), got ? 1 : 0].join(), z = M.get(k);
      if (!z || z.c > c) M.set(k, n);
    }
    L = [...M.values()]; if (L.length > 2500) { L.sort((a, b) => a.c - b.c); L.length = 2500; }
    if (!L.length) return null;
  }
  return null;
}
const goal = (w, ci) => ci + 1 < w.cp.length ? w.cp[ci + 1].x : w.len - 20;
module.exports = { W, solve, goal, cl, DT };
if (require.main === module) {
  const coins = {}, auto = {};
  W.SCENES.forEach((S, i) => {
    const w = W.build(i, 1); let st = W.spawn(w, 0), last = -99; const C = [], A = [];
    S.ch.forEach((c, ci) => {
      const g = ci + 1 < w.cp.length ? w.cp[ci + 1].x + 10 : w.len - 30; let N = 5;
      let q = solve(w, st, g, { m: 9 }) || solve(w, st, g, { m: 4 }) || (N = 3, solve(w, st, g, { m: 1, N }));
      if (!q) { console.error('走不通', S.id, ci + 1); process.exit(1); }
      const end = q, H = []; while (q.p) { H.unshift(q); q = q.p; }
      const s = cl(st); let h = false;
      for (const n of H) { for (let k = 0; k < N; k++) { W.step(w, s, n.h, n.h && !h && k === 0, DT, 0); A.push(n.h ? 1 : 0); const y = s.y - 20; if (s.x - last > 62 && s.on < 0 && !w.star.some(t => Math.hypot(t.x - s.x, t.y - y) < 50)) { C.push(Math.round(s.x), Math.round(y)); last = s.x; } } h = n.h; }
      st = cl(end.s); st.hold = false;
    });
    while (st.x < w.len - 30) { W.step(w, st, false, false, DT, 0); A.push(0); }
    for (let k = 0; k < 30; k++) A.push(0);
    coins[S.id] = C; auto[S.id] = A.join('').replace(/(.)\1*/g, m => m.length + (m[0] === '1' ? 'a' : 'b'));
    console.log(S.id, C.length / 2 + ' 盏灯火', (A.length / 60).toFixed(0) + ' 秒');
  });
  fs.writeFileSync(path.join(R, 'game/trek-coins.js'), '/* 提灯夜行：灯火的位置。由 tests/trek-solve.cjs 算出来，不要手改 */\nwindow.TREK_COINS=' + JSON.stringify(coins) + ';\n');
  fs.writeFileSync(path.join(__dirname, 'trek-auto.json'), JSON.stringify(auto, null, 1) + '\n');
}
