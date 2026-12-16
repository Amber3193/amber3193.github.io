// 小测试：内容完整性 + 计分公平性 + 三个上手玩的判定。零依赖：node --test tests/play.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import { createRequire } from "node:module";
const P = createRequire(import.meta.url)("../assets/play-data.js");
const quizzes = P.ORDER.filter(id => P.T[id].q && !P.T[id].kind), zhRe = /[㐀-鿿]/;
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

const WORDS_V1 = "83c022b5ad75";   // 「朋友眼中的我」第一版词表的指纹
const pcts = P.ORDER.filter(id => P.T[id].kind === "pct");
test("指数类（恋爱脑）：每题四个选项正好是 0/1/2/3 分；全选最低 = 0%，全选最高 = 100%；0–100 每个数都落在一档里，五档都拿得到；依据是分数最高的两个选择", () => {
  assert.ok(pcts.includes("crush"));
  for (const id of pcts) { const t = P.T[id], n = t.q.length; assert.ok(n >= 6);
    for (const q of t.q) { assert.deepEqual(q.o.map(o => o[0]).sort(), [0, 1, 2, 3], q.zh); assert.ok(q.o.every(o => o[1] && o[2])); }
    const pick = v => t.q.map(q => q.o.findIndex(o => o[0] === v));
    assert.equal(P.pctOf(id, pick(0)), 0); assert.equal(P.pctOf(id, pick(3)), 100); assert.equal(P.pctOf(id, pick(1)), 33); assert.equal(P.pctOf(id, pick(2)), 67);
    const seen = new Set(); for (let p = 0; p <= 100; p++) { const b = P.pctBand(p); assert.ok(t.r[b], "p=" + p); seen.add(b); } assert.equal(seen.size, Object.keys(t.r).length);
    assert.equal(P.pctBand(0), "b0"); assert.equal(P.pctBand(50), "b2"); assert.equal(P.pctBand(100), "b4");
    for (let k = 0; k < 500; k++) { const a = t.q.map((_, i) => (k * 7 + i * 13 + (k >> i)) % 4), w = P.pctWhy(id, a), sc = a.map((x, i) => t.q[i].o[x][0]).sort((x, y) => y - x);
      assert.equal(w.length, 2); assert.deepEqual(w.map(z => z.s).sort((x, y) => y - x), sc.slice(0, 2)); assert.ok(w.every(z => a[z.q] === z.a)); assert.deepEqual(P.pctWhy(id, a), w);
      const p = P.pctOf(id, a); assert.ok(Number.isInteger(p) && p >= 0 && p <= 100); } } });
test("朋友眼中的我：24 个词中英文齐且不重复；词表指纹不变（旧链接靠它读）；所有选法打包再读回来一样；坏链接读不出来；重合算得对", () => {
  const t = P.T.words, zh = t.w.map(w => w[0]), en = t.w.map(w => w[1]); assert.equal(t.w.length, 24); assert.equal(new Set(zh).size, 24); assert.equal(new Set(en).size, 24); assert.ok(en.every(w => w && !zhRe.test(w)));
  assert.equal(createHash("sha1").update(zh.join("|")).digest("hex").slice(0, 12), WORDS_V1, "词表改了：旧链接会读错。要换词，另开版本");
  let n = 0; for (let a = 0; a < 24; a++) for (let b = a + 1; b < 24; b++) for (let c = b + 1; c < 24; c++) { const s = P.duoPack("小安", [c, a, b]), r = P.duoRead(s); assert.deepEqual(r, { name: "小安", picks: [a, b, c] }, s); n++; } assert.equal(n, 2024);
  assert.equal(P.duoPack("Amber", [0, 4, 13]), "Amber-khg"); assert.deepEqual(P.duoRead("-khg"), { name: "", picks: [0, 4, 13] });
  for (const bad of [null, "", "Amber", "Amber-kh", "Amber-khgg", "Amber-kkh", "Amber-kh1", "Amber-KHG", "Amber-kio", "a-b-khg", "x".repeat(13) + "-khg"]) assert.equal(P.duoRead(bad), null, String(bad));
  assert.equal(P.duoName("  A-m&b=e#r?<script>  "), "Amberscript"); assert.equal(P.duoName("一二三四五六七八九十一二三四"), "一二三四五六七八九十一二"); assert.equal(P.duoRead(P.duoPack("a-b c", [1, 2, 3])).name, "abc");
  assert.deepEqual(P.duoCompare([0, 4, 13], [0, 13, 20]), { both: [0, 13], friend: [20], self: [4] }); assert.deepEqual(P.duoCompare([1, 2, 3], [4, 5, 6]).both, []); assert.equal(P.duoCompare([1, 2, 3], [3, 2, 1]).both.length, 3);
  for (const k of ["n0", "n1", "n2", "n3"]) assert.ok(t.r[k]); });
test("每个测试都有自己设计的封面（tests/cover-art.js），并写清楚画的是什么", async () => { const { createRequire } = await import("node:module"); const C = createRequire(import.meta.url)("./cover-art.js").C;
  for (const id of P.ORDER) { assert.ok(C[id], id + " 没有设计封面"); assert.ok((C[id].what || "").length >= 6, id + " 没写封面画的是什么"); assert.ok(C[id].bg, id + " 没有底色"); } });

test("生命牌：按 Greer 的算法（日 + 月 + 年，各位相加，超过 22 再加）；和公开资料里的例子对得上；每个生日都有结果", () => {
  const c = (y, m, d) => P.birthCalc(y, m, d);
  assert.deepEqual(c(1969, 4, 7).chain, [18, 9]); assert.equal(c(1969, 4, 7).n, 1980);          // Biddy Tarot 的例子：月亮 + 隐士
  assert.deepEqual(c(1947, 10, 14).chain, [18, 9]);                                              // 10 + 14 + 1947 = 1971 → 18 → 9
  assert.deepEqual(c(1970, 10, 10).chain, [19, 10, 1]);                                          // 只有 19 有三张：太阳、命运之轮、魔术师
  assert.deepEqual(c(1980, 6, 7).chain, [22, 4]);                                                // 22 = 愚人，灵魂牌是皇帝
  assert.deepEqual(c(1975, 12, 12).chain, [10, 1]); assert.deepEqual(c(1975, 12, 12).steps, [[1999, 28], [28, 10], [10, 1]]);   // 超过 22 再加一次
  assert.deepEqual(c(1990, 6, 6).chain, [4]);                                                    // 一位数：两张是同一张
  assert.equal(P.T.birth.r.p22.zh[0], "愚人 · 皇帝"); assert.equal(P.T.birth.r.p19.en[0], "The Sun · Wheel of Fortune · The Magician"); assert.equal(P.T.birth.r.p9.zh[0], "隐士");
  assert.equal(P.MAJ.length, 22); assert.equal(Object.keys(P.T.birth.r).length, 22);
  for (const m of P.MAJ) { assert.equal(m.length, 6); assert.ok(m.every(Boolean) && !zhRe.test(m[1] + m[3] + m[5]) && zhRe.test(m[0] + m[2] + m[4])); }
  const seen = new Set(), end = new Date(2026, 11, 17);
  for (let t = new Date(1900, 0, 1); t <= end; t.setDate(t.getDate() + 1)) { const r = c(t.getFullYear(), t.getMonth() + 1, t.getDate()); assert.ok(P.T.birth.r["p" + r.p], String(t)); assert.ok(r.p >= 1 && r.p <= 22);
    assert.deepEqual(r.chain, P.T.birth.r["p" + r.p].nums); assert.equal(r.chain.at(-1), ((r.n - 1) % 9) + 1); seen.add(r.p); }
  assert.ok(seen.size >= 19, "常见生日至少覆盖 19 种：" + [...seen]);
  assert.ok(P.birthValid(2000, 2, 29, end) && !P.birthValid(1999, 2, 29, end) && !P.birthValid(2026, 12, 18, end) && !P.birthValid(1899, 12, 31, end) && !P.birthValid(2000, 13, 1, end) && P.birthValid(2026, 12, 17, end));
  assert.ok(/不是预测/.test(P.T.birth.note.zh) && /Not a prediction/.test(P.T.birth.note.en));
});
