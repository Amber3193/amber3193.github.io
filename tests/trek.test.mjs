/* 提灯夜行：每一段从复活点出发都走得通，而且离危险留了余地；每颗星都够得着；第二遍更快也走得通 */
import test from 'node:test'; import assert from 'node:assert/strict'; import { createRequire } from 'node:module';
const { W, solve, goal } = createRequire(import.meta.url)('./trek-solve.cjs');
for (const F of [1, 1.1]) W.SCENES.forEach((S, i) => {
  test(`${S.id} ×${F}`, () => {
    const w = W.build(i, F);
    S.ch.forEach((c, ci) => { const t = [[8, 5], [5, 5], [3, 4]].some(([m, N]) => solve(w, W.spawn(w, ci), goal(w, ci), { m, N })); assert.ok(t, `第 ${ci + 1} 段走不通`); });
    if (F === 1) w.star.forEach((s, k) => assert.ok(solve(w, W.spawn(w, s.c), goal(w, s.c), { m: 3, star: s }), `第 ${k + 1} 颗星够不着`));
  });
});
test('每处两颗星，复活点脚下有路、身边没有危险', () => W.SCENES.forEach((S, i) => {
  const w = W.build(i, 1); assert.equal(w.star.length, 2, S.id);
  w.cp.forEach((p, k) => { const s = W.spawn(w, k); for (let t = 0; t < 12; t++) W.step(w, s, false, false, 1 / 60, 6); assert.ok(s.on >= 0 && !s.dead, `${S.id} 复活点 ${k + 1} ${s.dead}`); });
}));
test('复活时的样子，和一路走到这里时一样', () => W.SCENES.forEach((S, i) => {
  const w = W.build(i, 1);
  w.cp.forEach((p, k) => { const s = W.spawn(w, k); w.hz.forEach(h => { if (h.id !== undefined && h.x - h.ld < p.x) assert.ok(Math.abs(s.tr[h.id] - (h.x - h.ld) / w.v) < .001, `${S.id} 复活点 ${k + 1}：前面出发的东西会从头再来`); }); });
}));
