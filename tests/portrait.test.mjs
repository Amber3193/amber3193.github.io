// Portrait 数据层的回归测试与不变量（属性测试）。零依赖。
// 运行：node --test tests/portrait.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = fs.readFileSync(path.join(ROOT, "assets/portrait.js"), "utf8");
const NAMES = fs.readFileSync(path.join(ROOT, "assets/portrait-names.js"), "utf8");

/* ---------- 夹具 ---------- */
function fakeStorage(opts = {}) {
  const m = new Map();
  return {
    m, opts,
    getItem: k => { if (opts.unreadable) throw new Error("SecurityError"); return m.has(k) ? m.get(k) : null; },
    setItem: (k, v) => {
      if (opts.quota && String(v).length > opts.quota) { const e = new Error("exceeded the quota"); e.name = "QuotaExceededError"; throw e; }
      if (opts.readonly) throw new Error("SecurityError");
      m.set(k, String(v));
    },
    removeItem: k => { if (opts.sticky && opts.sticky.includes(k)) return; m.delete(k); }
  };
}
function load(ls, withNames) {
  const ctx = { localStorage: ls, CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } }, dispatchEvent() {}, console };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  if (withNames) vm.runInContext(NAMES, ctx);
  vm.runInContext(SRC, ctx);
  return ctx.Portrait;
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const CARDS = ["m00", "m13", "m21", "cups01", "wands14", "swords07", "pents10"];
const CODES = ["INFP", "ESTJ", "ENTP", "ISFJ"];
const TYPES = ["TYPE-01", "TYPE-02", "TYPE-03", "TYPE-04"];
const plain = x => JSON.parse(JSON.stringify(x));
const T0 = 1.8e12;

/* 存储里只能出现：白名单 id、数字、日期键，以及 notes 里的用户文字 */
function assertOnlyWhitelisted(P) {
  const s = JSON.parse(P.export()); delete s.app; delete s.exported;
  const notes = s.profile.notes; s.profile.notes = {};
  const qs = []; Object.values(s.profile.draws).forEach(w => { if ("q" in w) { qs.push(w.q); delete w.q; } });
  const KEY = /^(v|since|profile|log|mbti|attach|draws|mood|notes|id|at|code|pct|type|anx|avo|c|v|tags|k|d|f|from|tp|\d+|\d{4}-\d{2}-\d{2}|d\d{4}-\d{2}-\d{2}|r\d{13})$/;
  const VAL = /^([EI][SN][TF][JP]|TYPE-0[1-4]|m\d\d|(wands|cups|swords|pents)\d\d|\d{2}|today|radio|work|study|friends|love|family|alone|sleep|body|music|outside|career|money|self|general|t\d{13})$/;
  (function walk(o, where) {
    if (Array.isArray(o)) return o.forEach((x, i) => walk(x, where + "[" + i + "]"));
    if (o && typeof o === "object") return Object.keys(o).forEach(k => { assert.ok(KEY.test(k), "unexpected key " + where + "." + k); walk(o[k], where + "." + k); });
    if (typeof o === "string") assert.ok(VAL.test(o), "unexpected string at " + where + ": " + o);
  })(s, "$");
  Object.values(notes).forEach(t => assert.ok(typeof t === "string" && t.length <= 600));
  qs.forEach(t => assert.ok(typeof t === "string" && t.length > 0 && t.length <= 120, "塔罗问题：" + t));
}

/* ---------- 审查发现的每一条：一条一个回归测试 ---------- */
test("长期档案不会被行为流水挤掉", () => {
  const P = load(fakeStorage());
  P.record("mbti", { code: "INFP", pct: [40, 70, 30, 60], ts: T0 });
  P.record("attach", { type: "TYPE-02", anx: 70, avo: 20, ts: T0 + 1 });
  P.mood("2026-01-02", { v: 4, tags: ["friends"] }); P.note("2026-01-02", "第一天");
  P.record("tarot-daily", { id: "m13", rev: true });
  for (let i = 0; i < 3000; i++) P.record("tarot-reading", { ts: T0 + 10 + i, cards: [{ id: "m00" }] });
  for (let i = 0; i < 5000; i++) P.record("radio", { f: "0" + (1 + i % 4), from: "today" });
  const s = P.get();
  assert.equal(s.profile.mbti.length, 1); assert.equal(s.profile.attach.length, 1);
  assert.equal(s.profile.mood["2026-01-02"].v, 4); assert.equal(s.profile.notes["2026-01-02"], "第一天");
  assert.equal(s.cards.m00.n, 3000); assert.equal(s.cards.m13.rev, 1);
  assert.equal(P.dailyCard().id, "m13");
  assert.ok(s.log.length <= P._.LOG_MAX);
});

test("测试结果没有数量上限：第 501 次及以后照样保存", () => {
  const P = load(fakeStorage());
  for (let i = 0; i < 1200; i++) assert.equal(P.record("mbti", { code: CODES[i % 4], ts: T0 + i }).changed, true);
  assert.equal(P.get().profile.mbti.length, 1200);
});

test("敏感字段白名单：除了塔罗问题（用户要求记下），自由文字、未知字段一律进不来", () => {
  const P = load(fakeStorage());
  P.record("tarot-reading", { ts: T0, q: "我该不该分手", answer: "长文", cards: [{ id: "m06", rev: false, name: "恋人", note: "x" }] });
  P.record("attach", { ts: T0, type: "TYPE-01", anx: 10, avo: 20, name: "稳定港湾型", answers: [1, 2, 3] });
  P.record("mbti", { ts: T0, code: "ENTP", pct: [60, 60, 60, 60], answers: { 1: 3 }, email: "a@b.c" });
  const json = P.export();
  for (const bad of ["长文", "恋人", "稳定港湾型", "answers", "email", "\"note\""]) assert.ok(!json.includes(bad), bad);
  assert.equal(P.get().profile.draws["r" + T0].q, "我该不该分手", "抽牌时写的问题要记下");
  assertOnlyWhitelisted(P);
});

test("事件类型与字段校验：非法值、缺少身份、假日期一律拒绝", () => {
  const P = load(fakeStorage());
  const bad = [["attach", { ts: T0, type: "TYPE-09", anx: 1, avo: 1 }], ["attach", { ts: T0, type: "TYPE-01", anx: 120, avo: 1 }],
    ["attach", { ts: T0, type: "TYPE-01", anx: null, avo: 1 }], ["attach", { type: "TYPE-01", anx: 1, avo: 1 }],
    ["mbti", { code: "ENTP" }], ["mbti", { ts: T0, code: "XXXX" }], ["mbti", { ts: true, code: "ENTP" }], ["radio", { f: "1" }],
    ["tarot-reading", { ts: T0, cards: [] }], ["tarot-reading", { ts: T0, cards: [{ id: "m99" }] }], ["tarot-reading", { cards: [{ id: "m01" }] }],
    ["tarot-daily", { id: "../../etc" }], ["evil", { x: 1 }]];
  for (const [k, d] of bad) assert.equal(P.record(k, d).ok, false, k + JSON.stringify(d));
  for (const d of ["2026-13-99", "2026-02-30", "1999-01-01", "2026-1-1"]) assert.equal(P.mood(d, { v: 3 }).ok, false, d);
  assert.equal(P.mood("2026-01-01", { v: 9 }).ok, false);
  assert.equal(P.mood("2024-02-29", { v: 3 }).ok, true);
  assert.equal(P.get().profile.mbti.length, 0);
});

test("身份 = 这一次的开始时间：重复打开不重复，独立两次同结果都保留", () => {
  const P = load(fakeStorage());
  assert.equal(P.record("mbti", { code: "INFJ", ts: T0 }).changed, true);
  assert.equal(P.record("mbti", { code: "INFJ", ts: T0 }).changed, false);           // 重新打开同一份报告
  assert.equal(P.record("attach", { type: "TYPE-01", anx: 10, avo: 10, ts: T0 }).changed, true);
  assert.equal(P.record("attach", { type: "TYPE-01", anx: 10, avo: 10, ts: T0 + 60000 }).changed, true);   // 同一天再测一次，结果相同
  assert.equal(P.record("tarot-reading", { ts: T0, cards: [{ id: "m01" }] }).changed, true);
  assert.equal(P.record("tarot-reading", { ts: T0, cards: [{ id: "m01" }] }).changed, false);  // 同一次占卜重渲染
  assert.equal(P.record("tarot-reading", { ts: T0 + 5, cards: [{ id: "m01" }] }).changed, true); // 独立的一次，牌一样
  P.record("tarot-daily", { id: "m00" }); P.record("tarot-daily", { id: "m00" });
  const s = P.get();
  assert.equal(s.profile.attach.length, 2); assert.equal(s.cards.m01.n, 2); assert.equal(s.cards.m00.n, 1);
});

test("中英文一致：只存 id，Portrait.name 按语言给出正确名字", () => {
  const P = load(fakeStorage(), true);
  P.record("attach", { ts: T0, type: "TYPE-03", anx: 20, avo: 80 });
  P.record("tarot-daily", { id: "cups01", rev: false });
  const r = P.get().profile.attach[0];
  assert.deepEqual(Object.keys(r).sort(), ["anx", "at", "avo", "id", "type"]);
  assert.equal(P.name("attach", r.type, "zh"), "独立星球型");
  assert.equal(P.name("attach", r.type, "en"), "The Independent Planet");
  assert.equal(P.name("card", "cups01", "zh"), "圣杯王牌");
  assert.equal(P.name("card", "cups01", "en"), "Ace of Cups");
  assert.equal(P.name("card", "m21", "en"), "The World");
  const N = (() => { const c = {}; vm.createContext(c); c.window = c; vm.runInContext(NAMES, c); return c.PORTRAIT_NAMES; })();
  assert.equal(Object.keys(N.card).length, 78); assert.equal(Object.keys(N.attach).length, 4);
  Object.values(N.card).concat(Object.values(N.attach)).forEach(([zh, en]) => { assert.ok(/[一-鿿]/.test(zh), zh); assert.ok(/^[A-Za-z][A-Za-z -]+$/.test(en), en); });
});

test("存储失败要报告，且不改动已存数据", () => {
  const ls = fakeStorage(); const P = load(ls);
  P.mood("2026-02-01", { v: 3 });
  const before = ls.getItem(P.KEY);
  ls.opts.quota = 10;
  const r = P.note("2026-02-01", "写不进去");
  assert.deepEqual([r.ok, r.err], [false, "quota"]);
  assert.equal(ls.getItem(P.KEY), before);
  ls.opts.quota = 0; ls.opts.readonly = true;
  assert.equal(P.mood("2026-02-02", { v: 1 }).ok, false);
  assert.equal(load(fakeStorage({ readonly: true })).status(), "unavailable");
});

test("读不出来时绝不写入（避免用空档案覆盖）", () => {
  const ls = fakeStorage(); const P = load(ls);
  P.mood("2026-02-01", { v: 3 });
  const before = ls.m.get(P.KEY);
  ls.opts.unreadable = true;
  assert.equal(P.mood("2026-02-02", { v: 5 }).ok, false);
  ls.opts.unreadable = false;
  assert.equal(ls.m.get(P.KEY), before);
});

test("损坏的数据：原文另存一份，不被静默覆盖", () => {
  for (const junk of ["{not json", JSON.stringify({ v: 2, profile: [] }), JSON.stringify([1])]) {
    const ls = fakeStorage(); ls.setItem("amber_portrait_v2", junk);
    const P = load(ls);
    assert.equal(P.status(), "recovered");
    P.mood("2026-02-01", { v: 3 });
    const saved = [...ls.m.keys()].filter(k => k.startsWith(P.BAD_PREFIX));
    assert.equal(saved.length, 1); assert.equal(ls.m.get(saved[0]), junk);
  }
});

test("清空：失败、部分失败都如实报告；成功时只删画像", () => {
  const ls = fakeStorage();
  ls.setItem("t16p", "{}"); ls.setItem("xj2_saved_results", "[]"); ls.setItem("nocturne_daily", "2026-01-01");
  ls.setItem("amber_portrait_v1", JSON.stringify({ v: 1, events: [] }));
  const P = load(ls);
  P.mood("2026-02-01", { v: 3 });
  ls.opts.sticky = ["amber_portrait_v2", "amber_portrait_v1"];
  assert.deepEqual([P.clear().ok, P.clear().err], [false, "blocked"]);
  ls.opts.sticky = ["amber_portrait_v1"];
  assert.equal(P.clear().err, "partial");
  ls.opts.sticky = [];
  assert.equal(P.clear().ok, true);
  assert.equal(ls.getItem(P.KEY), null); assert.equal(ls.getItem(P.V1_KEY), null);
  for (const k of ["t16p", "xj2_saved_results", "nocturne_daily"]) assert.notEqual(ls.getItem(k), null, k);
});

test("v1 → v2 迁移：不丢历史，v1 原样保留", () => {
  const ls = fakeStorage();
  const v1 = { v: 1, since: 1.79e12, events: [
    { k: "mbti", t: 1.795e12, d: { code: "INFP", pct: [50, 50, 50, 50], ts: 1.795e12 } },
    { k: "attach", t: 1.796e12, d: { type: "TYPE-01", name: "稳定港湾型", en: null, anx: 45, avo: 50 } },
    { k: "attach", t: 1.7961e12, d: { type: "TYPE-01", name: "稳定港湾型", en: null, anx: 45, avo: 50 } },
    { k: "tarot-daily", t: 1.796e12, d: { id: "pents04", name: "星币四", en: "Four of Pentacles", rev: true } },
    { k: "tarot-reading", t: 1.7961e12, d: { cards: [{ id: "m01", name: null, en: "The Magician", rev: false }] } },
    { k: "radio", t: 1.7962e12, d: { f: "01", from: "today" } }],
    mood: { "2026-12-01": { v: 4, tags: ["friends", "music", "bogus"], t: 1.796e12 } }, notes: { "2026-12-01": "测试一句回答" } };
  ls.setItem("amber_portrait_v1", JSON.stringify(v1));
  const P = load(ls), s = P.get();
  assert.equal(s.profile.mbti[0].code, "INFP");
  assert.equal(s.profile.attach.length, 2);       // v1 里两条独立记录，迁移后仍是两条
  assert.equal(s.cards.pents04.rev, 1); assert.equal(s.cards.m01.n, 1);
  assert.deepEqual(plain(s.profile.mood["2026-12-01"].tags), ["friends", "music"]);
  assert.equal(s.profile.notes["2026-12-01"], "测试一句回答");
  assert.equal(s.since, 1.79e12); assert.equal(s.log.length, 1);
  assert.equal(ls.getItem("amber_portrait_v1"), JSON.stringify(v1));
  assertOnlyWhitelisted(P);
});

test("备份恢复：导出→清空→导入完全还原；导回自己的备份不翻倍", () => {
  const P = load(fakeStorage());
  P.record("mbti", { code: "ISTP", pct: [30, 30, 70, 30], ts: 1.81e12 });
  P.record("tarot-daily", { id: "m21", rev: false });
  P.record("tarot-reading", { ts: T0, cards: [{ id: "m21", rev: true }, { id: "cups03", rev: false }] });
  P.mood("2026-03-03", { v: 5, tags: ["love"] }); P.note("2026-03-03", "春天");
  const backup = P.export(), before = plain(P.get().profile);
  assert.equal(P.clear().ok, true);
  const r = P.import(backup);
  assert.equal(r.ok, true); assert.equal(r.dropped, 0);
  assert.deepEqual(plain(P.get().profile), before);
  assert.equal(P.import(backup).changed, false);
  assert.deepEqual(plain(P.get().profile), before);
});

test("部分重叠的两份备份合并后精确（审查里的复现用例）", () => {
  const A = load(fakeStorage()), B = load(fakeStorage());
  A.record("tarot-daily", { id: "m00" });
  B.import(A.export());                                   // 共同的历史
  A.record("tarot-reading", { ts: T0 + 1, cards: [{ id: "m00" }, { id: "m01" }] });
  B.record("tarot-reading", { ts: T0 + 2, cards: [{ id: "m00" }, { id: "m02" }] });
  const r = A.import(B.export());
  const c = A.get().cards;
  assert.deepEqual([c.m00.n, c.m01.n, c.m02.n], [3, 1, 1]);
  assert.equal(r.dropped, 0);
  assert.equal(A.import(B.export()).changed, false);
});

test("同一次答题在备份里内容不同：保留本机并报告冲突", () => {
  const P = load(fakeStorage());
  P.record("mbti", { ts: T0, code: "INTJ" });
  const b = JSON.parse(P.export()); b.profile.mbti[0].code = "ENFP";
  const r = P.import(JSON.stringify(b));
  assert.equal(r.conflicts, 1); assert.equal(P.get().profile.mbti[0].code, "INTJ");
  const same = JSON.parse(P.export()); same.profile.mbti[0].at += 5000;   // 只有写入时间不同
  assert.equal(P.import(JSON.stringify(same)).conflicts, 0);
});

test("备份里的旧听歌记录超出保留范围时，如实报告", () => {
  const P = load(fakeStorage());
  P.record("radio", { f: "01" });
  const old = P.export();
  for (let i = 0; i < 400; i++) P.record("radio", { f: "02" });
  const r = P.import(old);
  assert.equal(r.expired, 1); assert.equal(r.changed, false);
});

test("另一台设备：同日心情以本机为准并报告冲突", () => {
  const A = load(fakeStorage()), B = load(fakeStorage());
  A.mood("2026-05-01", { v: 2 });
  B.mood("2026-05-01", { v: 5 }); B.mood("2026-05-02", { v: 4 });
  const r = A.import(B.export()), s = A.get();
  assert.equal(s.profile.mood["2026-05-01"].v, 2); assert.equal(s.profile.mood["2026-05-02"].v, 4);
  assert.equal(r.conflicts, 1);
});

test("恢复校验：坏文件、超大文件、错结构、伪造字段都被挡住并计数", () => {
  const P = load(fakeStorage());
  assert.equal(P.import("not json").err, "not-json");
  assert.equal(P.import(JSON.stringify({ v: 3 })).err, "not-portrait");
  assert.equal(P.import(JSON.stringify([1, 2])).err, "not-portrait");
  assert.equal(P.import(JSON.stringify({ v: 2 })).err, "not-portrait");
  assert.equal(P.import(JSON.stringify({ v: 2, profile: [] })).err, "not-portrait");
  assert.equal(P.import(JSON.stringify({ v: 2, profile: {} })).changed, false);
  assert.equal(P.import(JSON.stringify({ v: 2, profile: { mbti: [{ id: "x" }] } })).err, "empty");
  assert.equal(P.import("x".repeat(12 * 1024 * 1024 + 1)).err, "too-large");
  assert.equal(P.import(JSON.stringify({ v: 2, profile: { mbti: "invalid", draws: [1], notes: ["lost"] } })).err, "empty");
  const forged = { v: 2, since: T0, profile: {
    mbti: [{ id: "t" + T0, at: T0, code: "ENFP", pct: [1, 2, 3, 4], secret: "x" }, { id: "secret-hiv", at: T0, code: "ENFP" }, { id: "t1800000000001", at: T0, code: "ZZZZ" }],
    attach: [{ id: "t" + (T0 + 5), at: T0, type: "TYPE-02", anx: 50, avo: 50, q: "隐私" }],
    draws: { "d2026-01-01": { at: T0, c: [["m05", 1]] }, "hack": { at: T0, c: [["m05", 0]] }, "d2026-02-30": { at: T0, c: [["m05", 0]] },
      ["r" + T0]: { at: T0, c: [["m06", 3]] }, ["r" + (T0 + 1)]: { at: T0, c: [["m06", 0], "x"] } },
    mood: { "2026-04-01": { v: 3, tags: ["work", "<b>"] }, "2026-13-01": { v: 1 }, "2026-04-02": { v: 0 } },
    notes: { "2026-04-01": "x".repeat(5000), "2026-04-03": { html: 1 } }, extra: "x" },
    log: [{ k: "radio", at: T0, d: { f: "02" } }, { k: "mbti", at: T0, d: { code: "ENFP" } }, { k: "evil", at: 1 }] };
  const r = P.import(JSON.stringify(forged));
  assert.equal(r.ok, true);
  assert.ok(r.dropped >= 11, "dropped=" + r.dropped);
  const s = P.get();
  assert.equal(s.profile.mbti.length, 1); assert.equal(s.profile.attach.length, 1);
  assert.equal(s.profile.notes["2026-04-01"].length, 600);
  assert.deepEqual(Object.keys(s.profile.draws), ["d2026-01-01"]);
  assertOnlyWhitelisted(P);
});

test("内部结构损坏（容器类型不对、旧格式字段）：原文另存，能读懂的部分保留", () => {
  const cases = [
    { v: 2, since: T0, profile: { mbti: [{ id: "t" + T0, at: T0, code: "INFP", pct: [1, 2, 3, 4] }], draws: [], notes: { "2026-01-01": "留下" } } },
    { v: 2, since: T0, profile: { mbti: [], attach: [], cards: { m00: { n: 3 } }, daily: { "2026-01-01": { id: "m00" } }, notes: { "2026-01-01": "留下" } }, log: [] }   // d90b526 分支的旧格式
  ];
  for (const bad of cases) {
    const ls = fakeStorage(), raw = JSON.stringify(bad); ls.setItem("amber_portrait_v2", raw);
    const P = load(ls);
    assert.equal(P.status(), "recovered");
    assert.equal(P.get().profile.notes["2026-01-01"], "留下");
    P.note("2026-01-02", "新的一天");
    const saved = [...ls.m.keys()].filter(k => k.startsWith(P.BAD_PREFIX));
    assert.equal(saved.length, 1); assert.equal(ls.m.get(saved[0]), raw);
    assert.equal(P.get().profile.notes["2026-01-02"], "新的一天");
  }
});

test("单个字段会被清洗掉（超长回答、未知标签、多余字段）也先另存原文", () => {
  const variants = [
    p => { p.notes["2026-01-01"] = "长".repeat(900); },
    p => { p.mood["2026-01-01"] = { v: 3, tags: ["work", "mystery"], at: T0 }; },
    p => { p.mbti[0].extra = "x"; },
    p => { p.draws["d2026-01-01"].c[0].push(9); }
  ];
  for (const mut of variants) {
    const base = { v: 2, since: T0, profile: { mbti: [{ id: "t" + T0, at: T0, code: "INFP", pct: [1, 2, 3, 4] }], attach: [], draws: { "d2026-01-01": { at: T0, c: [["m00", 0]] } }, mood: {}, notes: {} }, log: [] };
    mut(base.profile);
    const ls = fakeStorage(), raw = JSON.stringify(base); ls.setItem("amber_portrait_v2", raw);
    const P = load(ls);
    P.note("2026-02-02", "新");
    const saved = [...ls.m.keys()].filter(k => k.startsWith(P.BAD_PREFIX));
    assert.equal(saved.length, 1, "backup for " + mut); assert.equal(ls.m.get(saved[0]), raw);
  }
  // 干净的数据不误报
  const ls = fakeStorage(); const P = load(ls);
  P.record("mbti", { code: "INFP", ts: T0 }); P.mood("2026-01-01", { v: 2, tags: ["work"] }); P.note("2026-01-01", "x".repeat(600));
  for (let i = 0; i < 400; i++) P.record("radio", { f: "01" });
  const Q = load(ls); Q.note("2026-01-02", "y");
  assert.equal([...ls.m.keys()].filter(k => k.startsWith(P.BAD_PREFIX)).length, 0);
  assert.equal(Q.status(), "ok");
});

test("暂时读不出来之后恢复：同一个页面能继续写；读不出时不给空备份", () => {
  const ls = fakeStorage(); const P = load(ls);
  P.note("2026-01-01", "原来的");
  ls.opts.unreadable = true;
  assert.equal(P.export(), null);
  assert.equal(P.note("2026-01-02", "x").ok, false);
  ls.opts.unreadable = false;
  assert.equal(P.note("2026-01-02", "恢复后").ok, true);
  assert.equal(P.get().profile.notes["2026-01-01"], "原来的");
  assert.equal(P.status(), "ok");
});

test("损坏原文另存时，不同内容即使撞上同一个键也不会互相覆盖", () => {
  const ls = fakeStorage();
  const raw = JSON.stringify({ v: 2, profile: { draws: [] } });
  // 抢先占住它会用到的键，模拟哈希碰撞
  const P0 = load(fakeStorage()); const probe = fakeStorage(); probe.setItem("amber_portrait_v2", raw); load(probe).status();
  const key = [...probe.m.keys()].find(k => k.startsWith(P0.BAD_PREFIX));
  ls.setItem(key, "别人的原文"); ls.setItem("amber_portrait_v2", raw);
  const P = load(ls); P.status();
  assert.equal(ls.getItem(key), "别人的原文");
  assert.ok([...ls.m.entries()].some(([k, v]) => k.startsWith(P.BAD_PREFIX) && k !== key && v === raw));
});

test("v2 顶层不认识的字段也先另存原文", () => {
  const ls = fakeStorage(), raw = JSON.stringify({ v: 2, since: T0, profile: { mbti: [], attach: [], draws: {}, mood: {}, notes: {} }, log: [], notes: { "2026-01-01": "私密原文" } });
  ls.setItem("amber_portrait_v2", raw);
  const P = load(ls); P.note("2026-01-02", "新");
  assert.ok([...ls.m.entries()].some(([k, v]) => k.startsWith(P.BAD_PREFIX) && v === raw));
});

test("读不出来时，删除回答也必须报失败（不能说成功）", () => {
  const ls = fakeStorage(); const P = load(ls);
  P.note("2026-01-01", "私密回答");
  ls.opts.unreadable = true;
  const r = P.note("2026-01-01", "");
  assert.equal(r.ok, false);
  ls.opts.unreadable = false;
  assert.equal(P.note("2026-01-01", "").changed, true);
  assert.equal(P.get().profile.notes["2026-01-01"], undefined);
});

test("继承属性名（constructor、toString）不能骗过字段检查", () => {
  for (const k of ["constructor", "toString", "__proto__", "hasOwnProperty"]) {
    const ls = fakeStorage(), raw = '{"v":2,"since":1800000000000,"profile":{"mbti":[],"attach":[],"draws":{},"mood":{},"notes":{},"' + k + '":{"2026-01-01":"私密原文"}},"log":[]}';
    ls.setItem("amber_portrait_v2", raw);
    const P = load(ls); P.note("2026-01-02", "新");
    assert.ok([...ls.m.entries()].some(([kk, v]) => kk.startsWith(P.BAD_PREFIX) && v === raw), k);
  }
});

test("列不出存储里的键时，清空不能说成功", () => {
  const ls = fakeStorage(); const P = load(ls);
  P.note("2026-01-01", "x");
  ls.length = 3; ls.key = () => { throw new Error("SecurityError"); };
  assert.equal(P.clear().ok, false);
});

test("全部清空也删除另存的损坏副本（里面可能有私密回答）", () => {
  const ls = fakeStorage();
  ls.setItem("amber_portrait_v2", JSON.stringify({ v: 2, since: T0, profile: { mbti: [], attach: [], draws: {}, mood: {}, notes: { "2026-01-01": "长".repeat(900) } }, log: [] }));
  ls.setItem("t16p", "{}");
  const P = load(ls); P.status();
  assert.ok([...ls.m.keys()].some(k => k.startsWith(P.BAD_PREFIX)));
  assert.equal(P.clear().ok, true);
  assert.ok(![...ls.m.keys()].some(k => k.startsWith("amber_portrait")), [...ls.m.keys()].join());
  assert.equal(ls.getItem("t16p"), "{}");
});

test("v1 读不出来时不写入，免得新档案遮住旧历史", () => {
  const ls = fakeStorage();
  ls.setItem("amber_portrait_v1", JSON.stringify({ v: 1, events: [{ k: "attach", t: T0, d: { type: "TYPE-01", anx: 1, avo: 1 } }] }));
  const real = ls.getItem; let first = true;
  ls.getItem = k => { if (k === "amber_portrait_v1" && first) { first = false; throw new Error("SecurityError"); } return real(k); };
  const P = load(ls);
  assert.equal(P.note("2026-01-01", "x").ok, false);
  assert.equal(ls.m.has("amber_portrait_v2"), false);
  const Q = load(ls);
  assert.equal(Q.get().profile.attach.length, 1);
});

test("自己的备份一定能恢复：接近存储上限的档案也能导入", () => {
  const P = load(fakeStorage());
  const big = { v: 2, since: T0, profile: { mbti: [], attach: [], draws: {}, mood: {}, notes: {} }, log: [] };
  const d = new Date(2017, 0, 1);
  for (let i = 0; i < 7800; i++) { d.setDate(d.getDate() + 1); const k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); big.profile.notes[k] = "长".repeat(600); }
  const json = JSON.stringify(big);
  assert.ok(json.length > 4.5e6, "size " + json.length);
  const r = P.import(json);
  assert.equal(r.ok, true); assert.equal(r.dropped, 0);
});

/* ---------- 属性测试：随机操作序列 vs. 独立的参考模型 ---------- */
// 参考模型只按“操作的语义”更新，不看被测函数的返回值，避免错误去重也能蒙混过关。
test("属性测试：任意操作序列下，档案与独立参考模型一致，且只含白名单数据", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const R = rng(seed), ls = fakeStorage(), P = load(ls);
    const M = { mbti: new Set(), attach: new Set(), mood: {}, notes: {}, readings: new Map(), daily: null };
    const pick = a => a[Math.floor(R() * a.length)];
    let failing = false;
    const apply = (ok, fn) => { if (!failing) fn(); };   // 存储失败时，参考模型也不变
    for (let i = 0; i < 400; i++) {
      failing = R() < .05; ls.opts.quota = failing ? 5 : 0;
      const op = R();
      if (op < .1) { const ts = T0 + Math.floor(R() * 30) * 1000; P.record("mbti", { code: pick(CODES), ts }); apply(0, () => M.mbti.add("t" + ts)); }
      else if (op < .17) { const ts = T0 + Math.floor(R() * 30); P.record("attach", { type: pick(TYPES), anx: Math.floor(R() * 101), avo: Math.floor(R() * 101), ts }); apply(0, () => M.attach.add("t" + ts)); }
      else if (op < .4) P.record("radio", { f: "0" + (1 + Math.floor(R() * 4)) });
      else if (op < .55) { const k = "2026-06-" + String(1 + Math.floor(R() * 28)).padStart(2, "0"); if (R() < .2) { P.mood(k, null); apply(0, () => delete M.mood[k]); } else { const v = 1 + Math.floor(R() * 5); P.mood(k, { v, tags: ["work", "x"] }); apply(0, () => M.mood[k] = v); } }
      else if (op < .65) { const k = "2026-06-" + String(1 + Math.floor(R() * 28)).padStart(2, "0"); const t = R() < .2 ? "  " : "note" + i; P.note(k, t); apply(0, () => { if (t.trim()) M.notes[k] = t; else delete M.notes[k]; }); }
      else if (op < .8) {   // 新占卜或重复渲染同一次占卜
        const ts = M.readings.size && R() < .3 ? pick([...M.readings.keys()]) : T0 + 1000 + i;
        const cs = M.readings.get(ts) || [{ id: pick(CARDS), rev: R() < .5 }, { id: pick(CARDS), rev: R() < .5 }];
        P.record("tarot-reading", { ts, cards: cs, q: "secret" + i }); apply(0, () => { if (!M.readings.has(ts)) M.readings.set(ts, cs); });
      }
      else if (op < .83) { const c = { id: pick(CARDS), rev: R() < .5 }; P.record("tarot-daily", c); apply(0, () => { if (!M.daily) M.daily = c; }); }
      else if (op < .9) { ls.opts.quota = 0; failing = false; assert.ok(P.import(P.export()).ok); }
      else P.record(pick(["mbti", "attach", "x", "tarot-daily"]), { garbage: R(), code: "?" });
    }
    ls.opts.quota = 0;
    const s = P.get();
    const want = {}; [...M.readings.values()].concat(M.daily ? [[M.daily]] : []).forEach(cs => cs.forEach(c => { want[c.id] = (want[c.id] || 0) + 1; }));
    assert.deepEqual(new Set(s.profile.mbti.map(r => r.id)), M.mbti, "mbti seed " + seed);
    assert.deepEqual(new Set(s.profile.attach.map(r => r.id)), M.attach, "attach seed " + seed);
    assert.deepEqual(Object.fromEntries(Object.entries(s.profile.mood).map(([k, v]) => [k, v.v])), M.mood, "mood seed " + seed);
    assert.deepEqual(plain(s.profile.notes), M.notes, "notes seed " + seed);
    assert.deepEqual(Object.fromEntries(Object.entries(s.cards).map(([k, v]) => [k, v.n])), want, "cards seed " + seed);
    Object.values(s.cards).forEach(c => assert.ok(c.rev <= c.n && c.first <= c.last));
    assert.ok(s.log.length <= P._.LOG_MAX);
    Object.entries(s.profile.draws).forEach(([id, w]) => { if (id[0] === "d") assert.ok(!("q" in w), "每日一张牌没有问题"); });
    assertOnlyWhitelisted(P);
    const Q = load(fakeStorage()); assert.equal(Q.import(P.export()).ok, true);
    assert.deepEqual(plain(Q.get().profile), plain(s.profile), "roundtrip seed " + seed);
  }
});

test("塔罗问题：去掉多余空白、最长 120 字、空的不记；每日一张牌不带问题；导出再导入原样保留", () => {
  const P = load(fakeStorage());
  P.record("tarot-reading", { ts: T0, q: "  要不要\n  换工作？  ", cards: [{ id: "m01" }] });
  P.record("tarot-reading", { ts: T0 + 1, q: "x".repeat(300), cards: [{ id: "m02" }] });
  P.record("tarot-reading", { ts: T0 + 2, q: "   ", cards: [{ id: "m03" }] });
  P.record("tarot-reading", { ts: T0 + 3, q: 42, cards: [{ id: "m04" }] });
  P.record("tarot-daily", { id: "m05", q: "不该出现" });
  const d = P.get().profile.draws;
  assert.equal(d["r" + T0].q, "要不要 换工作？");
  assert.equal(d["r" + (T0 + 1)].q.length, 120);
  assert.ok(!("q" in d["r" + (T0 + 2)]) && !("q" in d["r" + (T0 + 3)]));
  Object.keys(d).filter(k => k[0] === "d").forEach(k => assert.ok(!("q" in d[k])));
  const Q = load(fakeStorage()); assert.equal(Q.import(P.export()).ok, true);
  assert.deepEqual(plain(Q.get().profile.draws), plain(d));
  assertOnlyWhitelisted(P);
});

test("塔罗类别：只认 5 种，记在这次占卜上；每日一张牌不带；导出再导入保留", () => {
  const P = load(fakeStorage());
  P.record("tarot-reading", { ts: T0, tp: "love", cards: [{ id: "m06" }] });
  P.record("tarot-reading", { ts: T0 + 1, tp: "hack", q: "问", cards: [{ id: "m07" }] });
  P.record("tarot-daily", { id: "m05", tp: "love" });
  const d = P.get().profile.draws;
  assert.equal(d["r" + T0].tp, "love");
  assert.ok(!("tp" in d["r" + (T0 + 1)]) && d["r" + (T0 + 1)].q === "问");
  Object.keys(d).filter(k => k[0] === "d").forEach(k => assert.ok(!("tp" in d[k])));
  const Q = load(fakeStorage()); assert.equal(Q.import(P.export()).ok, true);
  assert.deepEqual(plain(Q.get().profile.draws), plain(d));
  assertOnlyWhitelisted(P);
});
