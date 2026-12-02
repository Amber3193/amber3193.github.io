/* 我猜你怎么选 · 结果回传（钥匙、加密、核对）回归测试
 * 运行：node --test 'tests/guess/*.test.js' */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const C = require("../../assets/guess-core.js");

const K = "AAECAwQFBgcICQoLDA0ODw";                       // 16 个字节 0..15 的 base64url
const K2 = "Dw4NDAsKCQgHBgUEAwIBAA";                      // 另一把钥匙
const enc = (o) => Buffer.from(JSON.stringify(o), "utf8").toString("base64url");
const base1 = () => ({ q: 1, id: "abcd2345", a: "小林", ag: "01101", aa: "00110" });
const base2 = () => Object.assign(base1(), { n: "阿柏", bg: "11000", ba: "00101" });

test("钥匙：新钥匙是 22 位 base64url，1000 把不重复", () => {
  const seen = new Set();
  for (let i = 0; i < 1000; i++) { const k = C.newKey(); assert.match(k, /^[A-Za-z0-9_-]{22}$/); seen.add(k); }
  assert.equal(seen.size, 1000);
});

test("链接里的钥匙：第一程、第二程都原样往返；没有钥匙的旧链接照常能用", () => {
  const r1 = C.decode(C.encode(Object.assign(base1(), { k: K })));
  assert.ok(r1.ok); assert.equal(r1.p.k, K); assert.equal(r1.p.round, 1);
  const r2 = C.decode(C.encode(Object.assign(base2(), { k: K })));
  assert.ok(r2.ok); assert.equal(r2.p.k, K); assert.equal(r2.p.round, 2);
  const old1 = C.decode(C.encode(base1())), old2 = C.decode(C.encode(base2()));
  assert.ok(old1.ok && old2.ok);
  assert.equal(old1.p.k, undefined); assert.equal(old2.p.k, undefined);
  assert.ok(!Object.prototype.hasOwnProperty.call(JSON.parse(Buffer.from(C.encode(base1()), "base64url").toString()), "k"), "没有钥匙时链接里不该出现 k");
});

test("链接里的钥匙：格式不对的一律拒绝", () => {
  for (const bad of ["", "short", K + "A", K.slice(0, 21) + "!", 123, null, {}, [K]]) {
    const r = C.decode(enc(Object.assign(base1(), { v: 2, k: bad })));
    assert.equal(r.ok, false, JSON.stringify(bad)); assert.equal(r.reason, "malformed");
    if (bad !== null) assert.throws(() => C.encode(Object.assign(base1(), { k: bad })), JSON.stringify(bad));   // null = 没有钥匙，照常生成
  }
});

test("带钥匙的最长链接也在长度上限内；加密后不超过中转站上限", async () => {
  const big = "😊".repeat(40);
  const raw = C.encode(Object.assign(base2(), { a: big, n: big, k: K }));
  assert.ok(raw.length < C.MAX_RAW, `length ${raw.length}`);
  const sealed = await C.seal(K, raw);
  assert.ok(sealed.length <= C.SEALED_MAX, `sealed ${sealed.length}`);
  const longest = await C.seal(K, "A".repeat(C.MAX_RAW));
  assert.ok(longest.length <= C.SEALED_MAX, `longest ${longest.length}`);
});

test("存放位置：同一把钥匙永远算出同一个位置；不同钥匙不同；从位置看不出钥匙", async () => {
  const s1 = await C.relaySlot(K), s1b = await C.relaySlot(K), s2 = await C.relaySlot(K2);
  assert.match(s1, /^[A-Za-z0-9_-]{43}$/);
  assert.equal(s1, s1b); assert.notEqual(s1, s2);
  assert.ok(!s1.includes(K) && !s1.includes(K.slice(0, 8)));
  await assert.rejects(C.relaySlot("bad"));
  await assert.rejects(C.relaySlot(undefined));
});

test("加密往返：200 局随机内容全部原样解开；密文里看不到原文；同一内容每次密文都不同", async () => {
  const raw = C.encode(Object.assign(base2(), { k: K }));
  const a = await C.seal(K, raw), b = await C.seal(K, raw);
  assert.notEqual(a, b, "每次加密都应该用新的随机数");
  assert.match(a, /^[A-Za-z0-9_-]+$/);
  assert.ok(!a.includes(raw.slice(0, 16)) && !a.includes(raw.slice(-16)), "密文里不该出现原文片段");
  assert.equal(await C.unseal(K, a), raw);
  for (let i = 0; i < 200; i++) {
    const k = C.newKey(), text = C.encode(Object.assign(base2(), { k, a: "名字" + i, n: "🌙" + i }));
    assert.equal(await C.unseal(k, await C.seal(k, text)), text);
  }
});

test("解密：钥匙不对、被改过一个字符、被截短、格式不对、超长，一律失败", async () => {
  const raw = C.encode(Object.assign(base2(), { k: K }));
  const sealed = await C.seal(K, raw);
  await assert.rejects(C.unseal(K2, sealed), "钥匙不对");
  for (const i of [0, 5, 20, sealed.length - 3]) {
    const ch = sealed[i] === "A" ? "B" : "A";
    await assert.rejects(C.unseal(K, sealed.slice(0, i) + ch + sealed.slice(i + 1)), "改了第 " + i + " 个字符");
  }
  await assert.rejects(C.unseal(K, sealed.slice(0, -4)));
  await assert.rejects(C.unseal(K, sealed.slice(0, 30)));
  for (const bad of ["", "!!!", "a b", null, undefined, 42, {}, "A".repeat(C.SEALED_MAX + 1)]) await assert.rejects(C.unseal(K, bad), JSON.stringify(bad));
  await assert.rejects(C.unseal("bad", sealed));
});

test("回传核对：只认同一局、同一份我猜的和我选的、带着对方作答的结果", () => {
  const p1 = C.decode(C.encode(Object.assign(base1(), { k: K }))).p;
  const good = C.encode(Object.assign(base2(), { k: K }));
  const m = C.matchReturn(p1, good);
  assert.ok(m); assert.equal(m.round, 2); assert.equal(m.bg, "11000"); assert.equal(m.ba, "00101"); assert.equal(m.n, "阿柏");
  const cases = {
    "别的局": Object.assign(base2(), { id: "zzzz2345" }),
    "我猜的被改了": Object.assign(base2(), { ag: "11111" }),
    "我选的被改了": Object.assign(base2(), { aa: "11111" }),
    "只有第一程": base1(),
  };
  for (const [name, o] of Object.entries(cases)) assert.equal(C.matchReturn(p1, C.encode(o)), null, name);
  for (const junk of ["", "not-a-link", null, undefined, enc({ v: 2 }), "A".repeat(2000)]) assert.equal(C.matchReturn(p1, junk), null);
  assert.equal(C.matchReturn(null, good), null);
});
