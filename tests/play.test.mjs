// 小测试：内容完整性 + 计分公平性 + 三个上手玩的判定。零依赖：node --test tests/play.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { createRequire } from "node:module";
const P = createRequire(import.meta.url)("../assets/play-data.js");
const quizzes = P.ORDER.filter(id => P.T[id].q), zhRe = /[㐀-鿿]/;
test("中英文都齐、英文里没有中文", () => {
  for (const id of P.ORDER) { const t = P.T[id]; assert.equal(t.zh.length, 2); assert.equal(t.en.length, 2); assert.ok(!zhRe.test(t.en.join("")), id);
    for (const [k, r] of Object.entries(t.r)) { assert.equal(r.zh.length, 3, id + k); assert.equal(r.en.length, 3, id + k); assert.ok(!zhRe.test(r.en.join("")), id + k); }
    for (const q of t.q || []) { assert.ok(!zhRe.test(q.en)); for (const o of q.o) { assert.equal(o.length, 3); assert.ok(!zhRe.test(o[2]), o[2]); } } } });
test("每道题里 8 个结果各出现一次；合拍/气死都指向存在的另一个结果", () => {
  for (const id of quizzes) { const t = P.T[id], keys = Object.keys(t.r).sort(); assert.equal(keys.length, 8);
    t.q.forEach((q, i) => assert.deepEqual(q.o.flatMap(o => o[0].split(" ")).sort(), keys, `${id} Q${i + 1}`));
    for (const [k, r] of Object.entries(t.r)) { assert.ok(t.r[r.good] && t.r[r.bad] && r.good !== k && r.bad !== k && r.good !== r.bad, `${id}.${k}`); assert.ok(r.e); } } });
test("4096 种答法全跑：每个结果都拿得到，没有谁特别难或特别容易；结果至少由两个选择支撑", () => {
  for (const id of quizzes) { const c = {}; for (let n = 0; n < 4096; n++) { const a = [0, 1, 2, 3, 4, 5].map(i => (n >> (2 * i)) & 3), r = P.score(id, a); c[r] = (c[r] || 0) + 1; assert.ok(P.why(id, a, r).length >= 2, id + a); }
    const s = Object.values(c).map(x => x / 4096); if (process.env.SHOW) console.log(id, c);
    assert.equal(s.length, 8, id); assert.ok(Math.min(...s) > 0.08 && Math.max(...s) < 0.18, id + JSON.stringify(c)); } });
test("十秒 / 天黑 的分段连续覆盖", () => { for (let x = 0; x < 40; x += .05) assert.ok(P.T.ten.r[P.tenType(x)]); for (let x = 0; x <= 1; x += .01) assert.ok(P.T.dusk.r[P.duskType(x)]); assert.equal(P.tenType(10), "exact"); });
const mk = (f, n = 80) => Array.from({ length: n }, (_, i) => { const [x, y] = f(i / (n - 1)); return [x, y, i * 16]; });
const S = { dot: t => [.5 + t * .02, .5], circle: t => [.5 + .25 * Math.cos(t * 6.2), .5 + .25 * Math.sin(t * 6.2)], straight: t => [.1 + .8 * t, .5 + .1 * t],
  zigzag: t => { const k = t * 5, i = Math.floor(k) % 2; return [.1 + .8 * t, i ? .7 - .4 * (k % 1) : .3 + .4 * (k % 1)]; }, knot: t => [.5 + .2 * Math.cos(t * 22), .5 + .2 * Math.sin(t * 21)],
  up: t => [.1 + .7 * t, .9 - .7 * t * t], down: t => [.1 + .7 * t, .1 + .7 * t * t], wave: t => [.1 + .8 * t, .5 + .12 * Math.sin(t * 9)] };
test("一笔：典型的 8 种线都认得出，而且跟画得快慢（取点疏密）无关", () => { for (const [k, f] of Object.entries(S)) for (const n of [40, 80, 400]) { const g = P.strokeFacts(mk(f, n)); assert.equal(P.strokeType(g), k, `${k} n=${n} ${JSON.stringify(g)}`); } });

test("量表类：每类句数相同、每一项有详细解释、百分比 0–100、中英文齐、把某一类全选「很像我」就得到它、全选中间也有结果、同样回答结果不变", () => {
  for (const id of P.ORDER.filter(i => P.T[i].items)) { const t = P.T[id], keys = Object.keys(t.r);
    const per = t.items.length / keys.length; assert.ok(per >= 3 && Number.isInteger(per), id);
    for (const k of keys) { assert.equal(t.items.filter(i => i[0] === k).length, per, id + k); const m = t.r[k].more; assert.ok(m && m.zh.length === m.en.length && m.zh.length >= 3 && m.zh.every(Boolean) && !zhRe.test(m.en.join("")), id + k + " 详细解释"); }
    const full = P.rank(id, t.items.map(() => 4)), none = P.rank(id, t.items.map(() => 0)); assert.ok(full.every(x => x[2] === 100) && none.every(x => x[2] === 0), id + " 百分比");
    for (const it of t.items) { assert.ok(t.r[it[0]] && it[1] && it[2] && !zhRe.test(it[2]), it[1]); }
    assert.ok(t.note.zh && t.note.en && !zhRe.test(t.note.en));
    for (const k of keys) { const a = t.items.map(i => i[0] === k ? 4 : 2); assert.equal(P.rank(id, a)[0][0], k); const b = t.items.map(i => i[0] === k ? 0 : 2); assert.equal(P.rank(id, b).at(-1)[0], k); }
    const mid = t.items.map(() => 2); assert.ok(t.r[P.rank(id, mid)[0][0]]); assert.deepEqual(P.rank(id, mid), P.rank(id, mid)); assert.equal(P.rank(id, mid).length, keys.length); } });
import { readFileSync, readdirSync } from "node:fs"; import { createHash } from "node:crypto";
test("封面不能重复：每个测试一张不一样的图", () => { const dir = new URL("../assets/play/", import.meta.url), seen = new Map();
  for (const f of readdirSync(dir).filter(f => f.endsWith(".webp"))) { const h = createHash("md5").update(readFileSync(new URL(f, dir))).digest("hex"); assert.ok(!seen.has(h), `${f} 和 ${seen.get(h)} 是同一张图`); seen.set(h, f); }
  for (const id of P.ORDER) assert.ok([...seen.values()].includes(id + ".webp"), id + " 没有封面"); });

test("每个测试都有自己设计的封面（tests/cover-art.js），并写清楚画的是什么", async () => { const { createRequire } = await import("node:module"); const C = createRequire(import.meta.url)("./cover-art.js").C;
  for (const id of P.ORDER) { assert.ok(C[id], id + " 没有设计封面"); assert.ok((C[id].what || "").length >= 6, id + " 没写封面画的是什么"); assert.ok(C[id].bg, id + " 没有底色"); } });
