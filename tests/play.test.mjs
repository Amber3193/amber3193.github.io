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
test("天黑：在路灯亮的时候（太阳在地平线下 6° 前后）说天黑，是「和路灯同时」，不算舍不得；五段都拿得到", () => { const alt = a => (6 - a) / 24;
  assert.equal(P.duskType(alt(-6.8)), "m"); assert.equal(P.duskType(alt(-6)), "m"); assert.equal(P.duskType(alt(2)), "a"); assert.equal(P.duskType(alt(-2)), "b"); assert.equal(P.duskType(alt(-10)), "c"); assert.equal(P.duskType(alt(-15)), "d"); assert.equal(Object.keys(P.T.dusk.r).length, 5); });
test("一笔：同一种形状，画得快慢、大小不同，读数不一样（结果不会都差不多）", () => { const line = (len, ms) => P.strokeFacts([[.5 - len / 2, .5, 0], [.5, .5, ms / 2], [.5 + len / 2, .5, ms]]);
  const a = P.strokeTraits(line(.9, 400)), b = P.strokeTraits(line(.2, 4000)); assert.equal(a.pace, 2); assert.equal(b.pace, 0); assert.equal(a.span, 1); assert.equal(b.span, 0);
  const seen = new Set(); for (const len of [.2, .6, .9]) for (const ms of [300, 1500, 6000]) { const q = P.strokeTraits(line(len, ms)); seen.add(q.pace + "" + q.span); } assert.ok(seen.size >= 5, [...seen].join()); });
const mk = (f, n = 80) => Array.from({ length: n }, (_, i) => { const [x, y] = f(i / (n - 1)); return [x, y, i * 16]; });
const S = { dot: t => [.5 + t * .02, .5], circle: t => [.5 + .25 * Math.cos(t * 6.2), .5 + .25 * Math.sin(t * 6.2)], straight: t => [.1 + .8 * t, .5 + .1 * t],
  zigzag: t => { const k = t * 5, i = Math.floor(k) % 2; return [.1 + .8 * t, i ? .7 - .4 * (k % 1) : .3 + .4 * (k % 1)]; }, knot: t => [.5 + .25 * Math.sin(t * 14) * Math.cos(t * 5), .5 + .25 * Math.sin(t * 9)], spiral: t => [.5 + (.05 + .3 * t) * Math.cos(t * 16), .5 + (.05 + .3 * t) * Math.sin(t * 16)], arc: t => [.5 + .35 * Math.cos(Math.PI * (1 + t)), .6 + .3 * Math.sin(Math.PI * (1 + t))],
  up: t => [.1 + .7 * t, .9 - .7 * t * t], down: t => [.1 + .7 * t, .1 + .7 * t * t], wave: t => [.1 + .8 * t, .5 + .12 * Math.sin(t * 9)] };
test("一笔：典型的 8 种线都认得出，而且跟画得快慢（取点疏密）无关", () => { for (const [k, f] of Object.entries(S)) for (const n of [40, 80, 400]) { const g = P.strokeFacts(mk(f, n)); assert.equal(P.strokeType(g), k, `${k} n=${n} ${JSON.stringify(g)}`); } });

test("量表类：每类句数相同、每一项有详细解释、百分比 0–100、中英文齐、把某一类全选「很像我」就得到它、全选中间也有结果、同样回答结果不变", () => {
  for (const id of P.ORDER.filter(i => P.T[i].items && P.T[i].kind === "scale")) { const t = P.T[id], keys = Object.keys(t.r);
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
test("大五人格：五个维度各 6 句、正反各 3 句；全选中间 = 每项 50%；把一个维度答到最高/最低，结果就是它的高/低那一面；反向句子倒着计分；每个维度有四段解释、十个结果中英文齐", () => {
  const t = P.T.big5, K = Object.keys(t.dims); assert.deepEqual(K, ["E", "A", "C", "S", "O"]); assert.equal(t.items.length, 30); assert.ok(pcts.includes("battery"));
  for (const k of K) { const it = t.items.filter(i => i[0] === k); assert.equal(it.length, 6); assert.equal(it.filter(i => i[3] === 1).length, 3); assert.equal(it.filter(i => i[3] === -1).length, 3);
    const m = t.dims[k].more; assert.equal(m.zh.length, 4); assert.equal(m.en.length, 4); assert.ok(m.zh.every(Boolean) && m.en.every(Boolean) && !zhRe.test(m.en.join("") + t.dims[k].en.join(""))); assert.ok(t.r[k + "h"] && t.r[k + "l"]); }
  assert.equal(Object.keys(t.r).length, 11);   // 十个偏向 + 一个「居中」
   for (const it of t.items) assert.ok(it[1] && it[2] && !zhRe.test(it[2]) && (it[3] === 1 || it[3] === -1));
  assert.deepEqual(P.traitScores("big5", t.items.map(() => 2)), K.map(k => [k, 50])); assert.deepEqual(P.traitScores("big5", []), K.map(k => [k, 50])); assert.equal(P.traitTop("big5", t.items.map(() => 2)), "mid", "五项都在中间：不能硬说哪一项偏高");
  { /* 最远的一项也还在「中间」那一档（40–59）：结果是「居中」，不说它偏高偏低；一出这一档就点名 */
    const one = (k, d) => t.items.map(it => it[0] === k && it[3] > 0 ? 2 + d : 2), sc = a => Object.fromEntries(P.traitScores("big5", a));
    const near = t.items.map(() => 2); near[t.items.findIndex(it => it[0] === "O" && it[3] > 0)] = 4;   // 开放性 58%
    assert.equal(sc(near).O, 58); assert.equal(P.traitBand(58), 3); assert.equal(P.traitTop("big5", near), "mid");
    const far = one("O", 1); assert.ok(sc(far).O >= 60); assert.equal(P.traitTop("big5", far), "Oh");
    const low = one("C", -1); assert.ok(sc(low).C < 40); assert.equal(P.traitTop("big5", low), "Cl");
    for (const l of ["zh", "en"]) { assert.equal(t.r.mid[l].length, 3); assert.ok(!/偏高|偏低|\bhigh\b|\blow\b/.test(t.r.mid[l].join(""))); } }
  assert.deepEqual(P.traitScores("big5", t.items.map(() => 4)), K.map(k => [k, 50]), "全选「很像我」：正反相抵，还是 50%");
  for (const k of K) { const hi = t.items.map(i => i[0] === k ? (i[3] > 0 ? 4 : 0) : 2), lo = t.items.map(i => i[0] === k ? (i[3] > 0 ? 0 : 4) : 2);
    assert.equal(P.traitTop("big5", hi), k + "h"); assert.equal(P.traitTop("big5", lo), k + "l"); assert.equal(Object.fromEntries(P.traitScores("big5", hi))[k], 100); assert.equal(Object.fromEntries(P.traitScores("big5", lo))[k], 0); }
  assert.equal(P.traitBand(60), 1); assert.equal(P.traitBand(59), 3); assert.equal(P.traitBand(40), 3); assert.equal(P.traitBand(39), 2);
  assert.ok(t.note.zh && t.note.en && !zhRe.test(t.note.en)); });

test("封面只用全站那六种底色（cover-art.js 的 PAL）", async () => { const { createRequire } = await import("node:module"); const A = createRequire(import.meta.url)("./cover-art.js"), pal = Object.values(A.PAL);
  assert.equal(pal.length, 6); for (const k of Object.keys(A.C)) assert.ok(pal.includes(A.C[k].bg), k + " 的底色不在 PAL 里"); });
test("每个测试的结果画面各用各的样式，不串图", () => { const seen = {};
  for (const id of P.ORDER) { const s = P.T[id].style; if (!s) continue; assert.ok(!seen[s], `${id} 和 ${seen[s]} 用了同一种画面 ${s}`); seen[s] = id; } });

const combos = function* (n) { for (let k = 0; k < 4 ** n; k++) yield Array.from({ length: n }, (_, i) => (k >> (2 * i)) & 3); };
test("精神年龄：每题四个岁数有小有老；65536 种答法全跑，岁数 = 平均数，六档都拿得到，中间两档最多，没有一档占到一半；各处岁数从小到大", () => {
  const t = P.T.age; assert.equal(t.q.length, 8); for (const q of t.q) { const v = q.o.map(o => o[0]).sort((a, b) => a - b); assert.ok(v[0] <= 13 && v[1] >= 18 && v[1] <= 27 && v[2] >= 35 && v[2] <= 46 && v[3] >= 60 && v[3] <= 75, q.zh); assert.ok(q.part[0] && q.part[1] && !zhRe.test(q.part[1])); }
  assert.ok(new Set(t.q.map(q => q.o.findIndex(o => o[0] === Math.min(...q.o.map(x => x[0]))))).size >= 3, "最小的岁数不能总在同一个位置");
  const c = {}; let n = 0; for (const a of combos(8)) { const g = P.ageOf(a), p = P.ageParts(a), b = P.ageBand(g); assert.ok(t.r[b]); c[b] = (c[b] || 0) + 1; n++; assert.ok(p[0][2] < p[7][2] && g >= p[0][2] && g <= p[7][2]); }
  assert.equal(Object.keys(c).length, Object.keys(t.r).length); assert.ok(Math.max(...Object.values(c)) / n < 0.5, JSON.stringify(c)); assert.ok(c.a2 > c.a1 && c.a3 > c.a4 && c.a4 > c.a5 && c.a1 > c.a0);
  assert.equal(P.ageOf([0, 1, 2, 3, 0, 1, 2, 3]), Math.round((21 + 69 + 24 + 9 + 26 + 5 + 8 + 71) / 8)); });
test("职业兴趣：六种各 5 件事，挨着的两件不同类；把一种全选「很想做」就是它；高低差不到 20 分算「六样都沾一点」；同样回答同样结果；15 对组合都有话；六边形上的远近算得对", () => {
  const t = P.T.holland; assert.equal(t.items.length, 30); assert.deepEqual(P.HEX, ["R", "I", "A", "S", "E", "C"]); t.items.forEach((x, i) => { assert.ok(x[1] && x[2] && !zhRe.test(x[2])); if (i) assert.notEqual(x[0], t.items[i - 1][0]); });
  for (const k of P.HEX) { assert.equal(t.items.filter(x => x[0] === k).length, 5); const m = t.r[k].more; assert.equal(m.zh.length, 4); assert.equal(m.en.length, 4); assert.ok(!zhRe.test(m.en.join("")));
    const a = t.items.map(x => x[0] === k ? 4 : 1); assert.equal(P.holTop(a), k); assert.deepEqual(Object.fromEntries(P.holScores(a))[k], 100); assert.equal(P.holTop(t.items.map(x => x[0] === k ? 2 : 1)), k); }
  for (const v of [0, 1, 2, 3, 4]) assert.equal(P.holTop(t.items.map(() => v)), "mid"); const one = t.items.map(() => 2); one[0] = 4; assert.equal(P.holTop(one), "mid");
  assert.equal(Object.keys(t.pair).length, 15); for (const a of P.HEX) for (const b of P.HEX) if (a !== b) { const q = P.holPair(a, b); assert.ok(q.tx[0] && q.tx[1] && !zhRe.test(q.tx[1])); assert.deepEqual(q, P.holPair(b, a)); assert.ok(q.gap >= 1 && q.gap <= 3); }
  assert.equal(P.holPair("R", "C").gap, 1); assert.equal(P.holPair("A", "S").gap, 1); assert.equal(P.holPair("R", "S").gap, 3); assert.equal(P.holPair("I", "E").gap, 3); assert.equal(P.holPair("A", "C").gap, 3); assert.equal(P.holPair("I", "S").gap, 2);
  assert.ok(/不替你做决定/.test(t.note.zh) && /not decisions/.test(t.note.en)); });
const LIKELY_V1 = "44637c773ec0";   // 「谁更可能」第一版题目的指纹
test("谁更可能：256 种投法打包再读回来一样；题目指纹不变（旧链接靠它读）；坏链接读不出来；对上几条、各说自己、各说对方都数得对；0–8 每个数都有结果", () => {
  const t = P.T.likely; assert.equal(t.v.length, 8); for (const q of t.v) assert.ok(q.zh && q.en && q.s[0] && q.s[1] && !zhRe.test(q.en + q.s[1]));
  assert.equal(createHash("sha1").update(t.v.map(q => q.zh).join("|")).digest("hex").slice(0, 12), LIKELY_V1, "题目改了：旧链接会读错。要换题，另开版本");
  const seen = new Set(); for (let n = 0; n < 256; n++) { const v = Array.from({ length: 8 }, (_, i) => n >> i & 1), s = P.votePack("小安", v); assert.ok(/^小安-[a-z]{2}$/.test(s)); assert.deepEqual(P.voteRead(s), { name: "小安", picks: v }); seen.add(s); } assert.equal(seen.size, 256);
  for (const bad of [null, "", "Amber", "Amber-k", "Amber-kkk", "Amber-kz1", "Amber-KK", "Amber-ks", "a-b-kk"]) assert.equal(P.voteRead(bad), null, String(bad));
  const c = P.voteCompare([0, 0, 1, 1, 0, 1, 0, 1], [0, 1, 1, 0, 0, 1, 1, 0]); assert.equal(c.n, 4); assert.deepEqual(c.w, [2, 2]); assert.equal(c.self, 2); assert.equal(c.other, 2); assert.deepEqual(c.rows[1], ["self", 0]); assert.deepEqual(c.rows[3], ["other", 1]);
  const b = new Set(); for (let n = 0; n <= 8; n++) { assert.ok(t.r[P.voteBand(n)]); b.add(P.voteBand(n)); } assert.equal(b.size, 5); assert.equal(P.voteBand(7), "s3"); assert.equal(P.voteBand(8), "s4");
  const st = readFileSync(new URL("../play/likely/stat.html", import.meta.url), "utf8"); assert.ok(st.includes(`T = "${t.zh[0]}"`)); for (const r of Object.values(t.r)) assert.ok(st.includes(r.zh[0]), "统计白名单漏了 " + r.zh[0]); });
