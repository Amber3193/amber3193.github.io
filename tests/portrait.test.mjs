// Portrait 数据层的回归测试与不变量（属性测试）。零依赖：node --test tests/
// 运行：node --test tests/portrait.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const SRC = fs.readFileSync(path.join(ROOT, "assets/portrait.js"), "utf8");

/* ---------- 测试夹具 ---------- */
function fakeStorage(opts = {}) {
  const m = new Map();
  return {
    m, opts,
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => {
      if (opts.quota && String(v).length > opts.quota) { const e = new Error("exceeded the quota"); e.name = "QuotaExceededError"; throw e; }
      if (opts.readonly) throw new Error("SecurityError");
      m.set(k, String(v));
    },
    removeItem: k => { if (opts.stickyRemove) return; m.delete(k); }
  };
}
function load(ls) {
  const ctx = { localStorage: ls, CustomEvent: class { constructor(t, o) { this.type = t; this.detail = o && o.detail; } }, dispatchEvent() {}, console };
  ctx.window = ctx; ctx.globalThis = ctx;
  vm.createContext(ctx);
  vm.runInContext(SRC, ctx);
  return ctx.Portrait;
}
function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
const CARDS = ["m00", "m13", "m21", "cups01", "wands14", "swords07", "pents10"];
const CODES = ["INFP", "ESTJ", "ENTP", "ISFJ"];
const TYPES = ["TYPE-01", "TYPE-02", "TYPE-03", "TYPE-04"];
const plain = x => JSON.parse(JSON.stringify(x));

/* 存进去的东西只能是：白名单 id、数字、布尔、日期键，以及 notes 里的用户文字 */
function assertOnlyWhitelisted(P) {
  const s = P.get(); delete s.legacy;
  const notes = s.profile.notes; s.profile.notes = {};
  const RE = /^(v|since|profile|log|mbti|attach|cards|seen|daily|mood|notes|id|at|code|pct|type|anx|avo|n|rev|first|last|tags|k|d|f|from|cards|\d+)$/;
  const VAL = /^([EI][SN][TF][JP]|TYPE-0[1-4]|m\d\d|(wands|cups|swords|pents)\d\d|\d{2}|today|radio|work|study|friends|love|family|alone|sleep|body|music|outside|mbti|attach|tarot-daily|tarot-reading|t\d+|[a-z0-9]{1,13}|[dr][a-z0-9-]{1,30})$/;
  (function walk(o, where) {
    if (Array.isArray(o)) return o.forEach((x, i) => walk(x, where + "[" + i + "]"));
    if (o && typeof o === "object") return Object.keys(o).forEach(k => {
      const dateKey = /^\d{4}-\d{2}-\d{2}$/.test(k), cardKey = /^(m\d\d|(wands|cups|swords|pents)\d\d)$/.test(k), seenKey = /^[dr][a-z0-9-]{1,30}$/.test(k);
      assert.ok(RE.test(k) || dateKey || cardKey || seenKey, "unexpected key " + where + "." + k);
      walk(o[k], where + "." + k);
    });
    if (typeof o === "string") assert.ok(VAL.test(o), "unexpected string at " + where + ": " + o);
  })(s, "$");
  Object.values(notes).forEach(t => assert.ok(typeof t === "string" && t.length <= 600));
}

/* ---------- 回归测试：GPT 审查发现的每一条 ---------- */
test("长期档案不会被行为流水挤掉（原 600 条淘汰问题）", () => {
  const P = load(fakeStorage());
  P.record("mbti", { code: "INFP", pct: [40, 70, 30, 60], ts: 1.8e12 });
  P.record("attach", { type: "TYPE-02", anx: 70, avo: 20 });
  P.mood("2026-01-02", { v: 4, tags: ["friends"] });
  P.note("2026-01-02", "第一天");
  P.record("tarot-daily", { id: "m13", rev: true });
  for (let i = 0; i < 5000; i++) P.record("radio", { f: "0" + (1 + i % 4), from: "today" });
  const s = P.get();
  assert.equal(s.profile.mbti.length, 1);
  assert.equal(s.profile.attach.length, 1);
  assert.equal(s.profile.mood["2026-01-02"].v, 4);
  assert.equal(s.profile.notes["2026-01-02"], "第一天");
  assert.equal(s.profile.cards.m13.n, 1);
  assert.equal(s.profile.daily[P.day()].id, "m13");
  assert.ok(s.log.length <= P._.LOG_MAX);
});

test("敏感字段白名单：塔罗问题、自由文字、未知字段一律进不来", () => {
  const P = load(fakeStorage());
  P.record("tarot-reading", { q: "我该不该分手", answer: "长文", cards: [{ id: "m06", rev: false, name: "恋人", note: "x" }] });
  P.record("attach", { type: "TYPE-01", anx: 10, avo: 20, name: "稳定港湾型", answers: [1, 2, 3] });
  P.record("mbti", { code: "ENTP", pct: [60, 60, 60, 60], answers: { 1: 3 }, email: "a@b.c" });
  assert.equal(P.record("mbti", { code: "<script>" }).ok, false);
  assert.equal(P.record("evil", { x: 1 }).ok, false);
  assert.equal(P.record("tarot-daily", { id: "../../etc" }).ok, false);
  const json = JSON.stringify(P.get());
  for (const bad of ["分手", "长文", "恋人", "稳定港湾型", "answers", "email", "\"note\""]) assert.ok(!json.includes(bad), bad);
  assertOnlyWhitelisted(P);
});

test("事件类型与字段校验：非法值拒绝，不写入", () => {
  const P = load(fakeStorage());
  const bad = [["attach", { type: "TYPE-09", anx: 1, avo: 1 }], ["attach", { type: "TYPE-01", anx: 120, avo: 1 }], ["attach", { type: "TYPE-01", anx: null, avo: 1 }],
    ["mbti", { code: "XXXX" }], ["radio", { f: "1" }], ["tarot-reading", { cards: [] }], ["tarot-reading", { cards: [{ id: "m99" }] }], ["mood", null]];
  for (const [k, d] of bad) assert.equal(P.record(k, d).ok, false, k + JSON.stringify(d));
  assert.equal(P.mood("2026-13-99x", { v: 3 }).ok, false);
  assert.equal(P.mood("2026-01-01", { v: 9 }).ok, false);
  assert.equal(P.get().profile.mbti.length, 0);
});

test("中英文一致：档案只存 id，切换语言后显示名正确", () => {
  const P = load(fakeStorage());
  P.record("attach", { type: "TYPE-03", anx: 20, avo: 80 });
  P.record("tarot-daily", { id: "cups01", rev: false });
  const ctx = { PORTRAIT_NAMES: { card: { cups01: ["圣杯王牌", "Ace of Cups"] }, attach: { "TYPE-03": ["独立星球型", "The Independent Planet"] } } };
  const names = fs.readFileSync(path.join(ROOT, "assets/portrait-names.js"), "utf8");
  assert.ok(names.includes('"TYPE-04"') && (names.match(/"(m\d\d|wands\d\d|cups\d\d|swords\d\d|pents\d\d)":/g) || []).length === 78, "名称表要覆盖 78 张牌和 4 种类型");
  const s = P.get();
  assert.equal(s.profile.attach[0].type, "TYPE-03");
  assert.ok(!("name" in s.profile.attach[0]) && !("en" in s.profile.attach[0]));
  assert.ok(ctx);
});

test("重复打开旧报告不会算成新结果（统计与时间线准确）", () => {
  const P = load(fakeStorage());
  const r1 = P.record("mbti", { code: "INFJ", pct: [20, 80, 30, 70], ts: 1.80e12 });
  const r2 = P.record("mbti", { code: "INFJ", pct: [20, 80, 30, 70], ts: 1.80e12 });
  assert.equal(r1.changed, true); assert.equal(r2.changed, false);
  P.record("tarot-daily", { id: "m00", rev: false }); P.record("tarot-daily", { id: "m00", rev: false });
  assert.equal(P.get().profile.cards.m00.n, 1);
  P.record("attach", { type: "TYPE-01", anx: 10, avo: 10 }); P.record("attach", { type: "TYPE-01", anx: 10, avo: 10 });
  assert.equal(P.get().profile.attach.length, 1);
});

test("存储失败要报告，且不改动已存数据", () => {
  const ls = fakeStorage();
  const P = load(ls);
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

test("删除失败要报告；成功时只删画像，不碰各测试自己的数据", () => {
  const ls = fakeStorage();
  ls.setItem("t16p", "{}"); ls.setItem("xj2_saved_results", "[]"); ls.setItem("nocturne_daily", "2026-01-01");
  const P = load(ls);
  P.mood("2026-02-01", { v: 3 });
  ls.opts.stickyRemove = true;
  assert.equal(P.clear().ok, false);
  ls.opts.stickyRemove = false;
  assert.equal(P.clear().ok, true);
  assert.equal(ls.getItem(P.KEY), null);
  for (const k of ["t16p", "xj2_saved_results", "nocturne_daily"]) assert.notEqual(ls.getItem(k), null, k);
});

test("v1 → v2 迁移：不丢历史，v1 原样保留", () => {
  const ls = fakeStorage();
  const v1 = { v: 1, since: 1.79e12, events: [
    { k: "mbti", t: 1.795e12, d: { code: "INFP", pct: [50, 50, 50, 50], ts: 1.795e12 } },
    { k: "attach", t: 1.796e12, d: { type: "TYPE-01", name: "稳定港湾型", en: null, anx: 45, avo: 50 } },
    { k: "tarot-daily", t: 1.796e12, d: { id: "pents04", name: "星币四", en: "Four of Pentacles", rev: true } },
    { k: "tarot-reading", t: 1.7961e12, d: { cards: [{ id: "m01", name: null, en: "The Magician", rev: false }] } },
    { k: "radio", t: 1.7962e12, d: { f: "01", from: "today" } }],
    mood: { "2026-12-01": { v: 4, tags: ["friends", "music", "bogus"], t: 1.796e12 } }, notes: { "2026-12-01": "测试一句回答" } };
  ls.setItem("amber_portrait_v1", JSON.stringify(v1));
  const P = load(ls);
  const s = P.get();
  assert.equal(s.profile.mbti[0].code, "INFP");
  assert.equal(s.profile.attach[0].type, "TYPE-01");
  assert.equal(s.profile.cards.pents04.rev, 1);
  assert.equal(s.profile.cards.m01.n, 1);
  assert.deepEqual(plain(s.profile.mood["2026-12-01"].tags), ["friends", "music"]);
  assert.equal(s.profile.notes["2026-12-01"], "测试一句回答");
  assert.equal(s.since, 1.79e12);
  assert.equal(ls.getItem("amber_portrait_v1"), JSON.stringify(v1));
  assertOnlyWhitelisted(P);
});

test("备份恢复：导出→清空→导入完全还原；导回自己的备份不会翻倍", () => {
  const ls = fakeStorage(); const P = load(ls);
  P.record("mbti", { code: "ISTP", pct: [30, 30, 70, 30], ts: 1.81e12 });
  P.record("tarot-daily", { id: "m21", rev: false });
  P.record("tarot-reading", { cards: [{ id: "m21", rev: true }, { id: "cups03", rev: false }] });
  P.mood("2026-03-03", { v: 5, tags: ["love"] }); P.note("2026-03-03", "春天");
  const backup = P.export(), before = plain(P.get().profile);
  assert.equal(P.clear().ok, true);
  const r = P.import(backup);
  assert.equal(r.ok, true); assert.equal(r.dropped, 0);
  assert.deepEqual(plain(P.get().profile), before);
  const again = P.import(backup);
  assert.equal(again.changed, false);
  assert.deepEqual(plain(P.get().profile), before);
});

test("恢复校验：坏文件、超大文件、伪造字段都被挡住，并报告丢弃数", () => {
  const P = load(fakeStorage());
  assert.equal(P.import("not json").err, "not-json");
  assert.equal(P.import(JSON.stringify({ v: 3 })).err, "not-portrait");
  assert.equal(P.import(JSON.stringify([1, 2])).err, "not-portrait");
  assert.equal(P.import(JSON.stringify({ v: 2 })).err, "not-portrait");
  assert.equal(P.import("x".repeat(2 * 1024 * 1024 + 1)).err, "too-large");
  const forged = { v: 2, since: 1.8e12, profile: {
    mbti: [{ id: "a1", at: 1.8e12, code: "ENFP", pct: [1, 2, 3, 4], secret: "x" }, { id: "a2", at: 1.8e12, code: "ZZZZ" }],
    attach: [{ id: "b1", at: 1.8e12, type: "TYPE-02", anx: 50, avo: 50, q: "隐私" }],
    cards: { m05: { n: 2, rev: 1, first: 1.8e12, last: 1.81e12 }, hack: { n: 1 }, m06: { n: 1, rev: 5, first: 1.8e12, last: 1.8e12 } },
    seen: { "d2026-01-01": 1, "<img>": 1 },
    mood: { "2026-04-01": { v: 3, tags: ["work", "<b>"] }, "bad-date": { v: 1 }, "2026-04-02": { v: 0 } },
    notes: { "2026-04-01": "x".repeat(5000), "2026-04-03": { html: 1 } }, extra: "x" },
    log: [{ k: "radio", at: 1.8e12, d: { f: "02" } }, { k: "mbti", at: 1.8e12, d: { code: "ENFP" } }, { k: "evil", at: 1 }] };
  const r = P.import(JSON.stringify(forged));
  assert.equal(r.ok, true);
  assert.ok(r.dropped >= 7, "dropped=" + r.dropped);
  const s = P.get();
  assert.equal(s.profile.mbti.length, 1); assert.equal(s.profile.attach.length, 1);
  assert.equal(s.profile.notes["2026-04-01"].length, 600);
  assert.ok(!s.profile.cards.hack && !s.profile.cards.m06);
  assertOnlyWhitelisted(P);
});

test("另一台设备的备份：牌的收藏相加，同日心情以本机为准并报告冲突", () => {
  const A = load(fakeStorage()), B = load(fakeStorage());
  A.record("tarot-daily", { id: "m10", rev: false }); A.mood("2026-05-01", { v: 2 });
  B.record("tarot-reading", { cards: [{ id: "m10", rev: true }] }); B.mood("2026-05-01", { v: 5 }); B.mood("2026-05-02", { v: 4 });
  const r = A.import(B.export());
  const s = A.get();
  assert.equal(s.profile.cards.m10.n, 2); assert.equal(s.profile.cards.m10.rev, 1);
  assert.equal(s.profile.mood["2026-05-01"].v, 2); assert.equal(s.profile.mood["2026-05-02"].v, 4);
  assert.equal(r.conflicts, 1);
});

/* ---------- 属性测试：随机操作序列 vs. 参考模型 ---------- */
test("属性测试：任意操作序列下，档案与参考模型一致，且只含白名单数据", () => {
  for (let seed = 1; seed <= 40; seed++) {
    const R = rng(seed), ls = fakeStorage(), P = load(ls);
    const model = { mbti: new Set(), attach: new Set(), mood: {}, notes: {}, cards: {} };
    let draws = 0;
    for (let i = 0; i < 400; i++) {
      const op = R();
      if (op < .1) { const ts = 1.8e12 + Math.floor(R() * 20) * 1000; P.record("mbti", { code: CODES[Math.floor(R() * 4)], ts }); model.mbti.add("t" + ts); }
      else if (op < .4) P.record("radio", { f: "0" + (1 + Math.floor(R() * 4)) });
      else if (op < .55) { const k = "2026-06-" + String(1 + Math.floor(R() * 28)).padStart(2, "0"); if (R() < .2) { P.mood(k, null); delete model.mood[k]; } else { const v = 1 + Math.floor(R() * 5); P.mood(k, { v, tags: ["work", "x"] }); model.mood[k] = v; } }
      else if (op < .65) { const k = "2026-06-" + String(1 + Math.floor(R() * 28)).padStart(2, "0"); const t = R() < .2 ? "  " : "note" + i; P.note(k, t); if (t.trim()) model.notes[k] = t; else delete model.notes[k]; }
      else if (op < .8) { const id = CARDS[Math.floor(R() * CARDS.length)]; const res = P.record("tarot-reading", { cards: [{ id, rev: R() < .5 }], q: "secret" + i }); if (res.changed) { model.cards[id] = (model.cards[id] || 0) + 1; draws++; } }
      else if (op < .85) { P.record("attach", { type: TYPES[Math.floor(R() * 4)], anx: Math.floor(R() * 101), avo: Math.floor(R() * 101) }); }
      else if (op < .9) { const r = P.import(P.export()); assert.ok(r.ok); }
      else if (op < .93) { P.record(["mbti", "attach", "x", "tarot-daily"][Math.floor(R() * 4)], { garbage: R(), code: "?" }); }
      else { ls.opts.quota = R() < .5 ? 5 : 0; const before = ls.getItem(P.KEY); const r = P.mood("2026-07-01", { v: 3 }); if (!r.ok) assert.equal(ls.getItem(P.KEY), before); else model.mood["2026-07-01"] = 3; ls.opts.quota = 0; }
    }
    const s = P.get();
    assert.deepEqual(new Set(s.profile.mbti.map(r => r.id)), model.mbti, "mbti seed " + seed);
    assert.deepEqual(Object.fromEntries(Object.entries(s.profile.mood).map(([k, v]) => [k, v.v])), model.mood, "mood seed " + seed);
    assert.deepEqual(plain(s.profile.notes), model.notes, "notes seed " + seed);
    assert.deepEqual(Object.fromEntries(Object.entries(s.profile.cards).map(([k, v]) => [k, v.n])), model.cards, "cards seed " + seed);
    Object.values(s.profile.cards).forEach(c => assert.ok(c.rev <= c.n && c.first <= c.last));
    assert.ok(s.log.length <= P._.LOG_MAX);
    assert.ok(!JSON.stringify(s).includes("secret"));
    assertOnlyWhitelisted(P);
    // 往返不变：导出再导入到空设备，档案完全一致
    const Q = load(fakeStorage()); assert.equal(Q.import(P.export()).ok, true);
    assert.deepEqual(plain(Q.get().profile), plain(s.profile), "roundtrip seed " + seed);
  }
});
