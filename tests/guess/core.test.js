/* 我猜你怎么选 · 核心逻辑回归测试
 * 运行：node --test 'tests/guess/*.test.js'（Node 18+；浏览器测试见 browser.test.js 顶部说明） */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../../assets/guess-core.js");

const LEN = C.BANKS[C.CURRENT_BANK];
const ALL = [];
for (let i = 0; i < 1 << LEN; i++) ALL.push(i.toString(2).padStart(LEN, "0"));
const ref = (x, y) => { let c = 0; for (let i = 0; i < x.length; i++) if (x[i] === y[i]) c++; return c; };
const enc = (o) => Buffer.from(JSON.stringify(o), "utf8").toString("base64url");
const base1 = () => ({ q: 1, id: "abcd2345", a: "小林", ag: "01101", aa: "00110" });
const base2 = () => Object.assign(base1(), { n: "阿柏", bg: "11000", ba: "00101" });

test("计分：32×32 全部答案组合与参考实现一致", () => {
  for (const x of ALL) for (const y of ALL) assert.equal(C.hits(x, y), ref(x, y));
});

test("双向计分：四份答案的全部 1,048,576 种组合，方向不颠倒", () => {
  let n = 0;
  for (const ag of ALL) for (const aa of ALL) for (const bg of ALL) for (const ba of ALL) {
    const s = C.scores({ ag, aa, bg, ba });
    if (s.aKnowsB !== ref(ag, ba) || s.bKnowsA !== ref(bg, aa)) assert.fail(`mismatch ${ag} ${aa} ${bg} ${ba}`);
    n++;
  }
  assert.equal(n, 1 << (LEN * 4));
});

test("编码往返：第一程、第二程、中文/表情名字、空名字", () => {
  const names = ["", "小林", "Amber", "🌙夜曲🌙", "a".repeat(12), "混合 Mix 名字😊"];
  for (const a of names) for (const n of names) {
    const p1 = Object.assign(base1(), { a });
    const r1 = C.decode(C.encode(p1));
    assert.ok(r1.ok); assert.equal(r1.p.round, 1); assert.equal(r1.p.a, C.cleanName(a)); assert.equal(r1.p.bg, undefined);
    const p2 = Object.assign(base2(), { a, n });
    const r2 = C.decode(C.encode(p2));
    assert.ok(r2.ok); assert.equal(r2.p.round, 2); assert.equal(r2.p.n, C.cleanName(n));
    for (const k of ["ag", "aa", "bg", "ba", "id", "q"]) assert.equal(r2.p[k], p2[k]);
  }
});

test("编码往返：随机 5000 局全部还原", () => {
  for (let i = 0; i < 5000; i++) {
    const pick = () => ALL[Math.floor(Math.random() * ALL.length)];
    const p = { q: 1, id: C.newId(), a: "名" + i, ag: pick(), aa: pick(), n: "B" + i, bg: pick(), ba: pick() };
    const r = C.decode(C.encode(p));
    assert.ok(r.ok);
    assert.deepEqual([r.p.ag, r.p.aa, r.p.bg, r.p.ba, r.p.id], [p.ag, p.aa, p.bg, p.ba, p.id]);
  }
});

test("最长链接也在长度上限内，并能解开", () => {
  const big = "😊".repeat(40);
  const raw = C.encode(Object.assign(base2(), { a: big, n: big }));
  assert.ok(raw.length < C.MAX_RAW, `length ${raw.length}`);
  assert.ok(C.decode(raw).ok);
});

test("链接校验：各种坏链接都被拒绝，并给出原因", () => {
  const bad = [
    [undefined, "empty"], ["", "empty"], [null, "empty"],
    ["%%%", "malformed"], ["abc def", "malformed"], ["a".repeat(C.MAX_RAW + 1), "malformed"],
    ["Zm9v", "malformed"],                                   // "foo" 不是 JSON
    ["_w", "malformed"],                                     // 非 UTF-8 字节
    [enc([1, 2]), "malformed"], [enc(null), "malformed"], [enc("str"), "malformed"],
    [enc({ v: 1, a: "x", g: "01101" }), "old_format"],
    [enc(Object.assign(base1(), { v: 4 })), "newer_version"],
    [enc({ v: 3, q: 1, id: "abcd2345", a: "x" }), "malformed"],                 // 第三版：出题人的答案必须有
    [enc({ v: 3, q: 1, id: "abcd2345", aa: "01101", ag: "011" }), "malformed"],  // 带了 ag 就必须完整
    [enc({ v: 3, q: 1, id: "abcd2345", aa: "01101", ag: "00000", bg: "11000" }), "malformed"],// 有 ag、bg 却没有 ba：不是任何一步
    [enc({ v: 2, q: 1, id: "abcd2345", a: "x", aa: "01101" }), "malformed"],     // 上一版的链接一定带 ag
    [enc(Object.assign(base1(), { v: "2" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, q: 2 })), "newer_version"],
    [enc(Object.assign(base1(), { v: 2, q: "1" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, q: 0 })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, q: "__proto__" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, id: "x" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, id: "ABCD2345" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, ag: "0110" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, ag: "011011" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, ag: "01201" })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, aa: 1101 })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, a: { x: 1 } })), "malformed"],
    [enc(Object.assign(base1(), { v: 2, bg: "11000" })), "malformed"],      // 第二程字段不全
    [enc(Object.assign(base2(), { v: 2, ba: "1" })), "malformed"],
    [enc(Object.assign(base2(), { v: 2, n: 5 })), "malformed"]
  ];
  for (const [raw, reason] of bad) {
    const r = C.decode(raw);
    assert.equal(r.ok, false, `should reject ${raw}`);
    assert.equal(r.reason, reason, `reason for ${raw}`);
  }
});

test("链接校验：多余字段被丢弃，__proto__ 不会污染对象", () => {
  const raw = enc(Object.assign(base1(), { v: 2, extra: "<script>", ["__proto__"]: { polluted: 1 } }));
  const r = C.decode(raw);
  assert.ok(r.ok);
  assert.equal(r.p.extra, undefined);
  assert.equal({}.polluted, undefined);
  assert.equal(r.p.polluted, undefined);
});

test("拒绝生成坏链接", () => {
  assert.throws(() => C.encode(Object.assign(base1(), { ag: "012" })));
  assert.throws(() => C.encode(Object.assign(base1(), { q: 9 })));
  assert.throws(() => C.encode(Object.assign(base1(), { id: "bad" })));
});

test("名字清洗：去尖括号/控制符/方向符/零宽字符，表情不被切断，最多 12 字", () => {
  assert.equal(C.cleanName("<b>x</b>"), "bx/b");
  assert.equal(C.cleanName("<img src=x onerror=alert(1)>"), "img src=x on");   // 同时被截到 12 字
  assert.equal(C.cleanName("a\u202eb\u200bc\u0000d"), "abcd");
  assert.equal(C.cleanName("  多   空格  "), "多 空格");
  assert.equal(C.cleanName("😊".repeat(20)), "😊".repeat(12));
  assert.equal(Array.from(C.cleanName("一二三四五六七八九十十一十二")).length, 12);
  assert.equal(C.cleanName(42), "");
  assert.equal(C.cleanName(undefined), "");
});

test("局号：格式固定，1000 个不重复", () => {
  const seen = new Set();
  for (let i = 0; i < 1000; i++) { const id = C.newId(); assert.match(id, /^[a-z0-9]{8}$/); seen.add(id); }
  assert.equal(seen.size, 1000);
});

test("地址解析：只认 #p=", () => {
  assert.equal(C.fromHash("#p=abc_-9"), "abc_-9");
  assert.equal(C.fromHash("#x=1&p=abc"), "abc");
  assert.equal(C.fromHash("#xp=abc"), null);
  assert.equal(C.fromHash(""), null);
  assert.equal(C.fromHash(undefined), null);
});

test("组合称号与贴纸：0–5 分全部边界", () => {
  const seen = {};
  for (let x = 0; x <= LEN; x++) for (let y = 0; y <= LEN; y++) {
    const k = C.comboKey(x, y, LEN);
    seen[k] = 1;
    if (x >= 4 && y >= 4) assert.equal(k, "both_high");
    else if (x <= 2 && y <= 2) assert.equal(k, "both_low");
    else if (x - y >= 2) assert.equal(k, "you_ahead");
    else if (y - x >= 2) assert.equal(k, "they_ahead");
    else assert.equal(k, "even");
  }
  assert.deepEqual(Object.keys(seen).sort(), ["both_high", "both_low", "even", "they_ahead", "you_ahead"]);
  assert.deepEqual([0, 1, 2, 3, 4, 5].map((s) => C.stickerKey(s, LEN)), ["reintro", "reintro", "learn", "half", "one_off", "perfect"]);
});

test("答题状态机：连点同一题只记第一次", () => {
  const st = C.createQuiz(5);
  assert.equal(C.pick(st, 0, 1), true);
  assert.equal(C.pick(st, 0, 0), false);      // 锁定中，第二下无效
  assert.equal(st.picks[0], 1);
  assert.equal(C.advance(st, 0), "next");
  assert.equal(C.advance(st, 0), null);       // 第二个定时器过期
  assert.equal(st.i, 1);
});

test("答题状态机：返回键让旧定时器作废，不会跳题", () => {
  const st = C.createQuiz(5);
  C.pick(st, 0, 0); C.advance(st, 0);
  C.pick(st, 1, 1);                            // 选了第 2 题，定时器还没到
  assert.equal(C.back(st), true);              // 马上点返回
  assert.equal(C.advance(st, 1), null);        // 第 2 题的定时器到了：被拒绝
  assert.equal(st.i, 0);
  assert.equal(C.pick(st, 0, 1), true);        // 可以改第 1 题
  assert.equal(st.picks[0], 1);
});

test("答题状态机：错题号、非法选项、做完之后的点击都无效", () => {
  const st = C.createQuiz(5);
  assert.equal(C.pick(st, 1, 0), false);
  assert.equal(C.pick(st, 0, 2), false);
  assert.equal(C.pick(st, 0, "1"), false);
  for (let i = 0; i < 5; i++) { assert.equal(C.pick(st, i, i % 2), true); assert.equal(C.advance(st, i), i < 4 ? "next" : "done"); }
  assert.equal(C.quizBits(st), "01010");
  assert.equal(C.pick(st, 4, 1), false);
  assert.equal(C.back(st), false);
  assert.equal(C.advance(st, 4), null);
});

test("答题状态机：没做完拿不到答案", () => {
  const st = C.createQuiz(5);
  C.pick(st, 0, 1); C.advance(st, 0);
  assert.equal(C.quizBits(st), null);
});

test("答题状态机：随机连点/返回 2000 局，最终答案始终是 5 位且与记录一致", () => {
  for (let run = 0; run < 2000; run++) {
    const st = C.createQuiz(5), pending = [];
    for (let step = 0; step < 60 && !st.done; step++) {
      const r = Math.random();
      if (r < 0.45) { const i = st.i; if (C.pick(st, Math.random() < 0.9 ? i : i + 1, Math.random() < 0.5 ? 0 : 1)) pending.push(i); }
      else if (r < 0.85 && pending.length) C.advance(st, pending.shift());
      else if (r < 0.92) C.back(st);
      else if (pending.length) C.advance(st, pending[pending.length - 1]);
      assert.ok(st.i >= 0 && st.i < 5);
    }
    if (st.done) { const b = C.quizBits(st); assert.match(b, /^[01]{5}$/); assert.equal(b, st.picks.slice(0, 5).join("")); }
  }
});

test("第三版链接：三个阶段只由字段决定；上一版的链接照样能打开", () => {
  const s1 = C.decode(C.encode({ q: 1, id: "abcd2345", a: "小林", aa: "01101" })).p;
  assert.equal(s1.stage, 1); assert.equal(s1.ag, undefined); assert.equal(s1.v, 3);
  const s2 = C.decode(C.encode({ q: 1, id: "abcd2345", a: "小林", aa: "01101", n: "阿柏", bg: "01001", ba: "11010" })).p;
  assert.equal(s2.stage, 2); assert.equal(s2.ag, undefined);
  const s3 = C.decode(C.encode({ q: 1, id: "abcd2345", a: "小林", aa: "01101", ag: "11000", n: "阿柏", bg: "01001", ba: "11010" })).p;
  assert.equal(s3.stage, 3);
  assert.deepEqual(C.scores(s3), { aKnowsB: C.hits("11000", "11010"), bKnowsA: C.hits("01001", "01101"), total: 5 });
  const v2a = C.decode(enc({ v: 2, q: 1, id: "abcd2345", a: "x", ag: "01010", aa: "11111" })).p;
  assert.equal(v2a.stage, 1); assert.equal(v2a.ag, "01010");                   // 上一版链接①：A 已经猜过 B，B 答完直接出结果卡
  const v2b = C.decode(enc({ v: 2, q: 1, id: "abcd2345", a: "x", ag: "01010", aa: "11111", n: "y", bg: "00000", ba: "10101" })).p;
  assert.equal(v2b.stage, 3);
});

test("一轮制成绩链接（stage 4）：只有 n + bg；带 ag 不带 ba 的一律拒绝", () => {
  const base = { v: 3, q: 1, id: "abcd2345", a: "小林", aa: "01010" };
  const raw = C.encode({ ...base, n: "阿柏", bg: "01011" });
  const r = C.decode(raw);
  assert.equal(r.ok, true); assert.equal(r.p.stage, 4); assert.equal(r.p.ba, undefined); assert.equal(C.hits(r.p.bg, r.p.aa), 4);
  const enc = (o) => Buffer.from(JSON.stringify(o)).toString("base64url");
  assert.equal(C.decode(enc({ ...base, n: "x", bg: "01011", ag: "00000" })).ok, false, "有 ag 没有 ba：不是合法的任何一步");
  assert.equal(C.decode(enc({ ...base, n: "x", bg: "0101" })).ok, false, "bg 长度不对");
  assert.equal(C.decode(enc({ ...base, n: "x", bg: "01011", ba: "11111" })).p.stage, 2, "旧版链接②照旧");
});
