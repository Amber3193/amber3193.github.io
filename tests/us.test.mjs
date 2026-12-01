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

test("加锁：没有口令打不开，错误口令打不开，正确口令（不分大小写）能打开", async () => {
  const p = C.summarize(PROFILE, { mbti: true, attach: true }, "crush", "A");
  const token = await C.encode(p, "ABC234");
  assert.ok(token.startsWith("k."));
  assert.equal((await C.decode(token)).err, "locked");
  assert.equal((await C.decode(token, "ABC235")).err, "wrong-code");
  const r = await C.decode(token, " abc234 ");
  assert.equal(r.ok, true); assert.deepEqual(plain(r.p), plain(C.validate(p)));
  const raw = Buffer.from(token.slice(2).replace(/-/g, "+").replace(/_/g, "/"), "base64").toString("latin1");
  assert.ok(!raw.includes("INFP") && !raw.includes("TYPE"));
  const t2 = await C.encode(p, "ABC234");
  assert.notEqual(t2, token, "每次加密的盐和 IV 都不同");
});

test("篡改、伪造、多余字段、过期一律拒绝", async () => {
  const ok = C.summarize(PROFILE, { mbti: true, attach: true }, "love", "");
  const enc = o => "p." + Buffer.from(JSON.stringify(o)).toString("base64url");
  const bad = [
    { ...ok, extra: 1 }, { ...ok, v: 2 }, { ...ok, rel: "boss" }, { ...ok, m: { c: "XXXX", s: [1, 1, 1, 1] } },
    { ...ok, m: { c: "INFP", s: [1, 1, 1] } }, { ...ok, m: { c: "INFP", s: [1, 1, 1, 9] } }, { ...ok, m: { c: "INFP", s: [1, 1, 1, 1], pct: [43] } },
    { ...ok, a: { t: "TYPE-02", x: 2, y: 0, anx: 72 } }, { ...ok, nick: "<img src=x onerror=alert(1)>" }, { ...ok, nick: "x".repeat(40) },
    { v: 1, rel: "love", exp: ok.exp }, { ...ok, re: 2 }, { ...ok, exp: "tomorrow" }];
  for (const o of bad) assert.equal((await C.decode(enc(o))).ok, false, JSON.stringify(o).slice(0, 80));
  assert.equal((await C.decode(enc({ ...ok, exp: "2020-01-01" }))).err, "expired");
  for (const t of ["", "x", "p.", "p.!!!", "k.AAAA", "p." + "A".repeat(5000)]) assert.equal((await C.decode(t)).ok, false, t.slice(0, 10));
  const good = await C.decode(enc(ok)); assert.equal(good.ok, true);
});

test("昵称清洗：去掉尖括号、引号、控制字符，最多 12 个字", () => {
  const p = C.summarize(PROFILE, { mbti: true }, "love", "  <b>小\"鱼'\u0007  </b> ");
  assert.equal(p.nick, "小鱼");
  assert.equal(C.summarize(PROFILE, { mbti: true }, "love", "一二三四五六七八九十十一十二").nick.length, 12);
});

test("说明书：不出现分数、匹配度或预测；每种组合都有完整文字（中英文）", () => {
  const codes = ["INFP", "ESTJ", "ENTP", "ISFJ"], types = ["TYPE-01", "TYPE-02", "TYPE-03", "TYPE-04"];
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
  }
});

test("只有一方做了某个测试时，不生成那一节", () => {
  const me = { v: 1, rel: "friend", exp: "2099-01-01", m: { c: "INFP", s: [1, 1, 1, 1] } };
  const you = { v: 1, rel: "friend", exp: "2099-01-01", a: { t: "TYPE-03", x: 0, y: 2 } };
  const ks = R.build(me, you).sections.map(s => s.k);
  assert.ok(!ks.includes("dims") && !ks.includes("att"));
});
