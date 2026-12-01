/* 我猜你怎么选 · 状态层回归测试：链接解析一致性、题库保护、进度恢复、身份与视角
 * 运行：node --test 'tests/guess/*.test.js' */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../../assets/guess-core.js");

const LEN = C.BANKS[C.CURRENT_BANK];
const p1 = { q: 1, id: "abcd2345", a: "小林", ag: "01101", aa: "00110" };
const p2 = Object.assign({}, p1, { n: "阿柏", bg: "11000", ba: "00101" });

test("题库保护：已发布题库的内容指纹不变；题数由内容推出", () => {
  assert.deepEqual(C.checkBanks(), [], "旧题库被改动了 —— 改题必须新开题库号，不能改旧的");
  assert.equal(C.FINGERPRINTS[1], "9e5343e5");
  for (const k of Object.keys(C.QUESTIONS)) assert.equal(C.BANKS[k], C.QUESTIONS[k].length);
});

test("题库保护：哪怕只改一个字，指纹也会变", () => {
  const copy = JSON.parse(JSON.stringify(C.QUESTIONS[1]));
  copy[0].o[0][0] = copy[0].o[0][0] + "。";
  assert.notEqual(C.fingerprint(copy), C.FINGERPRINTS[1]);
  const swapped = JSON.parse(JSON.stringify(C.QUESTIONS[1])).reverse();
  assert.notEqual(C.fingerprint(swapped), C.FINGERPRINTS[1]);
});

test("链接解析一致：只要带 p= 就取出原值，合法与否只由 decode 判定", () => {
  const good = C.encode(p1);
  const cases = [
    ["#p=" + good, good, true],
    ["#x=1&p=" + good, good, true],
    ["#p=" + good + "&from=wx", good, true],
    ["#p=abc!def", "abc!def", false],          // 旧版页头认为「没有链接」、旧版页面却截成 abc —— 两边不一致
    ["#p=", "", false],
    ["#p=%E4%BD%A0", "%E4%BD%A0", false],
    ["#p=" + "A".repeat(5000), "A".repeat(C.MAX_RAW + 1), false]
  ];
  for (const [hash, raw, ok] of cases) {
    assert.equal(C.fromHash(hash), raw, hash.slice(0, 40));
    assert.equal(C.decode(C.fromHash(hash)).ok, ok, hash.slice(0, 40));
  }
  assert.equal(C.fromHash("#xp=abc"), null);
  assert.equal(C.fromHash("#"), null);
  assert.equal(C.fromHash("#top"), null);
});

function fakeWin(hash, opts = {}) {
  const w = {
    location: { pathname: "/guess/", search: "?lang=en", _h: hash, get hash() { return this._h; }, set hash(v) { if (opts.hashLocked) return; this._h = v ? "#" + String(v).replace(/^#/, "") : ""; } },
    history: { state: null, replaceState(s, t, url) { if (opts.noReplace) throw new Error("blocked"); w.location._h = url.includes("#") ? url.slice(url.indexOf("#")) : ""; } }
  };
  return w;
}

test("去掉地址栏数据：好链接、坏链接、空链接一律去掉；去不掉就报告 clean=false", () => {
  for (const h of ["#p=" + C.encode(p2), "#p=abc!def", "#p=", "#x=1&p=zz"]) {
    const w = fakeWin(h), r = C.takeHash(w);
    assert.notEqual(r.raw, null); assert.equal(r.clean, true); assert.equal(w.location.hash, "");
  }
  const none = C.takeHash(fakeWin("#top"));
  assert.deepEqual(none, { raw: null, clean: true });
  const fb = fakeWin("#p=abc", { noReplace: true });           // replaceState 被拦 → 退到清空 #
  assert.equal(C.takeHash(fb).clean, true); assert.equal(fb.location.hash, "");
  const stuck = fakeWin("#p=abc", { noReplace: true, hashLocked: true });
  assert.equal(C.takeHash(stuck).clean, false);               // 去不掉 → 页面不加载统计
});

test("进度恢复：出题、猜、轮到你出题、猜回，每一步刷新都能接上", () => {
  const mk = C.resume({ ph: "mk", i: 3, pk: "010--", n: "小林" }, LEN);
  assert.equal(mk.view, "q"); assert.equal(mk.phase, "mk"); assert.equal(mk.quiz.i, 3); assert.equal(mk.n, "小林");
  assert.deepEqual(mk.quiz.picks.slice(0, 3), [0, 1, 0]);
  assert.equal(C.resume({ ph: "g1", i: 2, pk: "01---" }, LEN).phase, "g1");
  const rv = C.resume({ ph: "rev1", bg: "01001", n: "" }, LEN);
  assert.equal(rv.view, "rev1"); assert.equal(rv.bg, "01001");
  const m2 = C.resume({ ph: "mk2", i: 1, pk: "1----", bg: "01001", n: "阿柏" }, LEN);
  assert.equal(m2.phase, "mk2"); assert.equal(m2.bg, "01001"); assert.equal(m2.quiz.i, 1); assert.equal(m2.n, "阿柏");
  const s2 = C.resume({ ph: "sent2", bg: "01001", ba: "11010", n: "阿柏" }, LEN);
  assert.equal(s2.view, "sent2"); assert.equal(s2.ba, "11010");
  assert.equal(C.resume({ ph: "g2", i: 4, pk: "1100-" }, LEN).quiz.i, 4);
});

test("进度恢复：坏存档、上一版存档一律丢弃或修正，不会崩、不会跳题", () => {
  for (const d of [null, 1, "x", [], {}, { ph: "zzz" }, { ph: "rev1", bg: "0" }, { ph: "mk2", bg: "012" }, { ph: "sent2", bg: "01001" },
                   { ph: "a_guess", i: 2, pk: "01---" }, { ph: "a_self", ag: "11001" }, { ph: "b_self", i: 1 }, { ph: "mid", ba: "00101" }, { ph: "a_pair" }]) {
    const r = C.resume(d, LEN);
    assert.ok(r === null || r.view === "q" || r.view === "rev1" || r.view === "sent2", JSON.stringify(d));
  }
  assert.equal(C.resume({ ph: "final", ba: "00101", bg: "11000" }, LEN).view, "sent2");   // 上一版答完的：当作已发出第二条链接
  const holes = C.resume({ ph: "g1", i: 4, pk: "0-1--" }, LEN);
  assert.equal(holes.quiz.i, 1);                               // 第 2 题没答 → 退回第 2 题
  assert.equal(C.resume({ ph: "g1", i: 99, pk: "bad" }, LEN).quiz.i, 0);
  assert.equal(C.resume({ ph: "mk", i: -3 }, LEN).quiz.i, 0);
});

test("进度恢复：存档 → 恢复 → 接着答，最终答案与一口气答完完全一致（随机 3000 局）", () => {
  for (let run = 0; run < 3000; run++) {
    const want = Array.from({ length: LEN }, () => (Math.random() < 0.5 ? 0 : 1));
    let st = C.createQuiz(LEN);
    for (let i = 0; i < LEN; i++) {
      C.pick(st, i, want[i]);
      if (Math.random() < 0.4) { st = C.restoreQuiz(LEN, st.i, C.pkStr(st)); C.pick(st, st.i, want[st.i]); }   // 选完还没跳题就刷新
      C.advance(st, i);
      if (Math.random() < 0.4 && !st.done) st = C.restoreQuiz(LEN, st.i, C.pkStr(st));                       // 跳题后刷新
    }
    assert.equal(C.quizBits(st), want.join(""));
  }
});

test("身份与视角分开", () => {
  assert.deepEqual(C.pickViewer({ a: true }, "link2"), { viewer: "a", ambiguous: false });
  assert.deepEqual(C.pickViewer({ b: true }, "link2"), { viewer: "b", ambiguous: false });
  assert.deepEqual(C.pickViewer({}, "link2"), { viewer: "a", ambiguous: true });                 // 陌生设备打开第二条链接：默认发起人，但可切换
  assert.deepEqual(C.pickViewer({ a: true, b: true }, "link2"), { viewer: "a", ambiguous: true }); // 同一台手机两人都玩过
  assert.deepEqual(C.pickViewer({ a: true, b: true }, "draft"), { viewer: "b", ambiguous: true });
  assert.equal(C.pickViewer({ a: true, b: true }, "link2", "b").viewer, "b");                     // 手动切过的以手动为准
  assert.equal(C.pickViewer({ a: true }, "link2", "b").viewer, "b");
});

test("视角切换后计分方向正确：A 视角的「你懂 ta」= B 视角的「ta 懂你」", () => {
  const r = C.decode(C.encode(p2)).p, s = C.scores(r);
  assert.equal(s.aKnowsB, C.hits(p2.ag, p2.ba));
  assert.equal(s.bKnowsA, C.hits(p2.bg, p2.aa));
});
