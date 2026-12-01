// Our Portrait：分享链接的数据最小化、加密、校验与内容规则。运行：node --test tests/us.test.mjs
import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import path from "node:path";
import { webcrypto } from "node:crypto";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
function load() {
  const ctx = { crypto: webcrypto, TextEncoder, TextDecoder, atob, btoa, console };
  ctx.window = ctx; vm.createContext(ctx);
  for (const f of ["assets/us-core.js", "assets/us-report.js"]) vm.runInContext(fs.readFileSync(path.join(ROOT, f), "utf8"), ctx);
  return { C: ctx.UsCore, R: ctx.UsReport };
}
const { C, R } = load();
const PROFILE = {
  mbti: [{ id: "t1800000000000", at: 1.8e12, code: "INFP", pct: [43, 81, 30, 60] }],
  attach: [{ id: "t1800000000001", at: 1.8e12, type: "TYPE-02", anx: 72, avo: 18 }],
  notes: { "2026-01-01": "非常私密的日记" }, mood: { "2026-01-01": { v: 1, tags: ["love"] } }
};
const plain = x => JSON.parse(JSON.stringify(x));

test("链接里只有粗粒度摘要：没有百分比、没有回答、没有心情、没有时间", async () => {
  const p = C.summarize(PROFILE, { mbti: true, attach: true }, "love", "小鱼");
  assert.deepEqual(Object.keys(p).sort(), ["a", "exp", "m", "nick", "rel", "v"]);
  assert.deepEqual(plain(p.m), { c: "INFP", s: [0, 2, 1, 1] });
  assert.deepEqual(plain(p.a), { t: "TYPE-02", x: 2, y: 0 });
  const token = await C.encode(p);
  const raw = Buffer.from(token.slice(2).replace(/-/g, "+").replace(/_/g, "/"), "base64").toString();
  for (const leak of ["43", "81", "72", "18", "日记", "t1800", "love\"", "mood"]) if (leak !== "love\"") assert.ok(!raw.includes(leak), leak);
});

test("只分享勾选的部分", () => {
  const p = C.summarize(PROFILE, { mbti: false, attach: true }, "friend", "");
  assert.ok(!p.m && p.a && !p.nick);
});

test("口令：10 位、约 49.5 bit、字符表里没有易混字符、分布无明显偏差", () => {
  const counts = {};
  for (let i = 0; i < 3000; i++) {
    const c = C.newCode(); assert.match(c, /^[A-HJKMNP-Z2-9]{5}-[A-HJKMNP-Z2-9]{5}$/);
    for (const ch of c.replace("-", "")) counts[ch] = (counts[ch] || 0) + 1;
  }
  const v = Object.values(counts), mean = 30000 / 31;
  assert.equal(v.length, 31);
  assert.ok(Math.max(...v) < mean * 1.15 && Math.min(...v) > mean * 0.85, "分布：" + Math.min(...v) + "–" + Math.max(...v));
});

test("加锁：没有口令打不开，错误口令打不开，正确口令（不分大小写、横线可省）能打开", async () => {
  const p = C.summarize(PROFILE, { mbti: true, attach: true }, "crush", "A");
  const code = C.newCode();
  const token = await C.encode(p, code);
  assert.ok(token.startsWith("k."));
  assert.equal((await C.decode(token)).err, "locked");
  assert.equal((await C.decode(token, code.slice(0, 10) + (code[10] === "A" ? "B" : "A"))).err, "wrong-code");
  const r = await C.decode(token, " " + code.replace("-", "").toLowerCase() + " ");
  assert.equal(r.ok, true); assert.deepEqual(plain(r.p), plain(C.validate(p)));
  const raw = Buffer.from(token.slice(2).replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("latin1");
  assert.ok(!raw.includes("INFP") && !raw.includes("TYPE"));
  const t2 = await C.encode(p, code);
  assert.notEqual(t2, token, "每次加密的盐和 IV 都不同");
});

test("篡改、伪造、多余字段、过期一律拒绝", async () => {
  const ok = C.summarize(PROFILE, { mbti: true, attach: true }, "love", "");
  const enc = o => "p." + Buffer.from(JSON.stringify(o)).toString("base64url");
  const bad = [
    { ...ok, extra: 1 }, { ...ok, v: 2 }, { ...ok, rel: "boss" }, { ...ok, m: { c: "XXXX", s: [1, 1, 1, 1] } },
    { ...ok, m: { c: "INFP", s: [1, 1, 1] } }, { ...ok, m: { c: "INFP", s: [1, 1, 1, 9] } }, { ...ok, m: { c: "INFP", s: [1, 1, 1, 1], pct: [43] } },
    { ...ok, a: { t: "TYPE-02", x: 2, y: 0, anx: 72 } }, { ...ok, nick: "<img src=x onerror=alert(1)>" }, { ...ok, nick: "x".repeat(40) },
    { v: 1, rel: "love", exp: ok.exp }, { ...ok, re: 2 }, { ...ok, exp: "tomorrow" }, { ...ok, exp: "9999-99-99" }, { ...ok, exp: "2099-01-01" }, { ...ok, exp: "2026-02-30" }];
  for (const o of bad) assert.equal((await C.decode(enc(o))).ok, false, JSON.stringify(o).slice(0, 80));
  assert.equal((await C.decode(enc({ ...ok, exp: "2020-01-01" }))).err, "expired");
  for (const t of ["", "x", "p.", "p.!!!", "k.AAAA", "p." + "A".repeat(5000)]) assert.equal((await C.decode(t)).ok, false, t.slice(0, 10));
  const good = await C.decode(enc(ok)); assert.equal(good.ok, true);
});

test("0 分和 100 分都是“明显”偏好（边界不被当成缺省值）", () => {
  assert.deepEqual([C.strength(0), C.strength(100), C.strength(50), C.strength(57), C.strength(58), C.strength(72), C.strength(73)], [2, 2, 0, 0, 1, 1, 2]);
  assert.deepEqual([C.band(0), C.band(34), C.band(35), C.band(64), C.band(65), C.band(100)], [0, 0, 1, 1, 2, 2]);
  const p = C.summarize({ mbti: [{ code: "ESTJ", pct: [100, 0, 100, 100] }], attach: [{ type: "TYPE-01", anx: 0, avo: 0 }] }, { mbti: true, attach: true }, "love", "");
  assert.deepEqual([...p.m.s], [2, 2, 2, 2]); assert.deepEqual([p.a.x, p.a.y], [0, 0]);
});

test("昵称清洗：去掉尖括号、引号、控制字符，最多 12 个字", () => {
  const p = C.summarize(PROFILE, { mbti: true }, "love", "  <b>小\"鱼'\u0007  </b> ");
  assert.equal(C.summarize(PROFILE, { mbti: true }, "love", "<img src=x onerror=alert(1)>").nick, undefined);
  assert.equal(p.nick, "小鱼");
  assert.equal(C.summarize(PROFILE, { mbti: true }, "love", "一二三四五六七八九十十一十二").nick.length, 12);
});

test("说明书：不出现分数、匹配度或预测；每种组合都有完整文字（中英文）", () => {
  const codes = [], types = ["TYPE-01", "TYPE-02", "TYPE-03", "TYPE-04"];
  for (const a of "EI") for (const b of "SN") for (const c of "TF") for (const d of "JP") codes.push(a + b + c + d);   // 全部 16 型
  for (const a of codes) for (const b of codes) for (const ta of types) for (const tb of types) for (const rel of C.RELS) {
    const me = { v: 1, rel, exp: "2099-01-01", m: { c: a, s: [0, 1, 2, 1] }, a: { t: ta, x: 1, y: 1 } };
    const you = { v: 1, rel, exp: "2099-01-01", m: { c: b, s: [1, 1, 0, 2] }, a: { t: tb, x: 2, y: 0 } };
    const out = R.build(me, you), json = JSON.stringify(out);
    assert.ok(!/\d+\s*%|匹配度|compatib|will (last|fail)|注定|分手/.test(json), "forbidden wording " + a + b + ta + tb);
    (function walk(o) {
      if (o && typeof o === "object" && "zh" in o && "en" in o) { assert.ok(o.zh && o.en, JSON.stringify(o)); return; }
      if (o && typeof o === "object") Object.values(o).forEach(walk);
    })(out);
    assert.equal(out.sections.find(s => s.k === "dims").items.length, 4);
    // 关于依恋的判断必须是可以一起核对的可能性，不能是断言
    const att = out.sections.find(s => s.k === "att");
    const dims = out.sections.find(s => s.k === "dims").items.map(i => i.t);
    const manuals = out.sections.filter(s => s.k === "manual" || s.k === "mine").flatMap(s => s.items);
    for (const t of [att.pattern, att.you.tip, att.me.self, att.intro, ...dims, ...manuals].filter(Boolean)) {
      assert.ok(/可能|也许|如果|往往|通常|有时|不一定|试试|可以/.test(t.zh), "zh 需要留有余地：" + t.zh);
      assert.ok(/\b(may|might|if|often|usually|sometimes|necessarily|try|can|could)\b/i.test(t.en), "en needs hedging: " + t.en);
    }
  }
});

test("伪造的类型（数组、数字代替字符串）一律拒绝，不会让报告崩溃", async () => {
  const enc = o => "p." + Buffer.from(JSON.stringify(o)).toString("base64url");
  const exp = C.summarize(PROFILE, { mbti: true }, "love", "").exp;
  for (const o of [{ v: 1, rel: "love", exp, m: { c: ["INFP"], s: [1, 1, 1, 1] } }, { v: 1, rel: "love", exp, a: { t: ["TYPE-01"], x: 1, y: 1 } },
    { v: 1, rel: ["love"], exp, m: { c: "INFP", s: [1, 1, 1, 1] } }, { v: 1, rel: "love", exp, nick: ["x"], m: { c: "INFP", s: [1, 1, 1, 1] } },
    { v: 1, rel: "love", exp, m: { c: "INFP", s: ["1", 1, 1, 1] } }, { v: 1, rel: "love", exp, m: [] }])
    assert.equal((await C.decode(enc(o))).ok, false, JSON.stringify(o));
});

test("没有加密能力时，生成加锁链接会明确失败（不会卡住）", async () => {
  const ctx = { crypto: { getRandomValues: webcrypto.getRandomValues.bind(webcrypto) }, TextEncoder, TextDecoder, atob, btoa, console };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(ROOT, "assets/us-core.js"), "utf8"), ctx);
  const p = ctx.UsCore.summarize(PROFILE, { mbti: true }, "love", "");
  await assert.rejects(ctx.UsCore.encode(p, "ABCDE-23456"));
  const locked = await C.encode(p, "ABCDE-23456");
  assert.equal((await ctx.UsCore.decode(locked, "ABCDE-23456")).err, "no-crypto");
  assert.equal((await ctx.UsCore.decode(locked)).err, "no-crypto");
  assert.equal((await ctx.UsCore.decode("k.AAAA", "ABCDE-23456")).err, "bad");
  assert.ok((await ctx.UsCore.encode(p)).startsWith("p."));
});

test("只有一方做了某个测试时，不生成那一节", () => {
  const me = { v: 1, rel: "friend", exp: "2099-01-01", m: { c: "INFP", s: [1, 1, 1, 1] } };
  const you = { v: 1, rel: "friend", exp: "2099-01-01", a: { t: "TYPE-03", x: 0, y: 2 } };
  const ks = R.build(me, you).sections.map(s => s.k);
  assert.ok(!ks.includes("dims") && !ks.includes("att"));
});
