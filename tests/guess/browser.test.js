/* 我猜你怎么选 · 真浏览器回归测试（Chromium，真实页面 /guess/，不是只测核心模块）
 * 运行：PLAYWRIGHT_MODULE=/绝对路径/node_modules/playwright node --test 'tests/guess/*.test.js'
 * 本机可用：PLAYWRIGHT_MODULE=$HOME/.claude/skills/guizang-ppt-skill/node_modules/playwright
 * 找不到 playwright 时这组测试会标为 skipped（会明确写出原因），不会假装通过。 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");
const C = require("../../assets/guess-core.js");

let pw = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"].filter(Boolean)) { try { pw = require(m); break; } catch (e) {} }
if (!pw) {
  test("浏览器测试", { skip: "没找到 playwright。请设置 PLAYWRIGHT_MODULE=/绝对路径/node_modules/playwright" }, () => {});
  return;
}

const ROOT = path.resolve(__dirname, "../..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml" };
let server, base, browser;

test.before(async () => {
  server = http.createServer((req, res) => {
    let p = decodeURIComponent(new URL(req.url, "http://x").pathname);
    if (p.endsWith("/")) p += "index.html";
    const f = path.join(ROOT, p);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { res.writeHead(404); return res.end("nf"); }
    res.writeHead(200, { "content-type": TYPES[path.extname(f)] || "application/octet-stream" });
    fs.createReadStream(f).pipe(res);
  });
  await new Promise((r) => server.listen(0, "127.0.0.1", r));
  base = "http://127.0.0.1:" + server.address().port;
  browser = await pw.chromium.launch();
});
test.after(async () => { if (browser) await browser.close(); if (server) server.close(); });

/* 每个上下文 = 一台设备。记录：页面报错、所有发往外部的请求、统计脚本加载时看到的地址 */
async function device(opts = {}) {
  const ctx = await browser.newContext({ locale: "zh-CN" });
  const log = { errors: [], external: [], scripts: [] };
  if (opts.blockStorage) await ctx.addInitScript(() => {
    for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { configurable: true, get() { throw new DOMException("blocked", "SecurityError"); } });
  });
  if (opts.noReplaceState) await ctx.addInitScript(() => { history.replaceState = function () { throw new Error("blocked"); }; });
  if (opts.failDraftWrites) await ctx.addInitScript(() => {
    const orig = Storage.prototype.setItem;                                  // 试探能过，但真正写存档时配额满
    Storage.prototype.setItem = function (k, v) { if (String(k).startsWith("guess_")) throw new DOMException("full", "QuotaExceededError"); return orig.call(this, k, v); };
  });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => {
    const u = route.request().url();
    log.external.push(u);
    if (route.request().resourceType() === "script") log.scripts.push(u);
    return route.abort();
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => log.errors.push(String(e)));
  return { ctx, page, log };
}

const counter = (page) => page.evaluate(() => { const el = document.querySelectorAll(".qhead span")[1]; return el ? el.textContent : null; });
async function answer(page, bits) {
  for (const b of bits) {
    const before = await counter(page);
    await page.locator(".opt").nth(+b).click();
    await page.waitForFunction((prev) => { const el = document.querySelectorAll(".qhead span")[1]; return !el || el.textContent !== prev; }, before);
  }
}
const h1 = (page) => page.locator("h1.t").first().textContent();
async function linkFrom(page) {
  const t = await page.locator(".sharebox").first().inputValue();
  const m = /https:\/\/amber319\.com\/guess\/\S*/.exec(t);
  assert.ok(m, "分享文字里应该有链接");
  return m[0].replace("https://amber319.com", base);
}
function noLeak(log, raw) {
  for (const u of log.external) {
    assert.ok(!u.includes("p=") && !(raw && u.includes(raw.slice(0, 24))), "外部请求里带了链接数据：" + u);
  }
}
/* 隐私边界：游戏页面一个第三方脚本都不请求（同一页面里的脚本能读到存储、变量和屏幕上的结果，藏是藏不住的） */
function noThirdParty(log) { assert.deepEqual(log.scripts, [], "游戏页面请求了第三方脚本"); }

const AG = "01101", AA = "00110", BA = "00101", BG = "11000";
const X = C.hits(AG, BA), Y = C.hits(BG, AA);   // X：小林懂阿柏；Y：阿柏懂小林

async function aCreates(page) {
  await page.goto(base + "/guess/");
  await page.fill("#nm", "小林");
  await page.getByRole("button", { name: /开始猜/ }).click();
  await answer(page, AG + AA);
  return linkFrom(page);
}

test("两条链接完整流程，双方每一步都刷新：进度不丢、计分方向正确、统计看不到数据", async () => {
  const A = await device(), B = await device();
  // A：猜到第 3 题刷新，再选自己到第 2 题刷新
  await A.page.goto(base + "/guess/");
  await A.page.fill("#nm", "小林");
  await A.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(A.page, AG.slice(0, 3));
  await A.page.reload();
  assert.equal(await counter(A.page), "04 / 10", "A 刷新后应停在第 4 题");
  await answer(A.page, AG.slice(3) + AA.slice(0, 2));
  await A.page.reload();
  assert.equal(await counter(A.page), "08 / 10");
  await answer(A.page, AA.slice(2));
  const link1 = await linkFrom(A.page);
  await A.page.reload();                                        // 生成链接后刷新：链接还在
  assert.equal(await h1(A.page), "等 ta 来答");
  assert.equal(await linkFrom(A.page), link1);

  // B：打开①，地址栏立刻干净
  await B.page.goto(link1);
  assert.ok(!B.page.url().includes("#"), "地址栏应已去掉 #p=");
  await B.page.getByRole("button", { name: /开始作答/ }).click();
  await answer(B.page, BA.slice(0, 2));
  await B.page.reload();
  assert.equal(await counter(B.page), "03 / 05", "B 刷新后应停在第 3 题");
  await answer(B.page, BA.slice(2));
  assert.equal(await h1(B.page), `小林 猜中了你 ${X} / 5`);
  await B.page.reload();
  assert.equal(await h1(B.page), `小林 猜中了你 ${X} / 5`, "上半场揭晓刷新后不丢");
  await B.page.fill("#nm2", "阿柏");
  await B.page.getByRole("button", { name: /猜回/ }).click();
  await answer(B.page, BG.slice(0, 4));
  await B.page.reload();
  assert.equal(await counter(B.page), "05 / 05");
  await answer(B.page, BG.slice(4));
  assert.equal(await h1(B.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`);
  const link2 = await linkFrom(B.page);
  await B.page.reload();
  assert.equal(await h1(B.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`, "总账单刷新后不丢");
  const B2 = await B.ctx.newPage();                              // 关掉再从聊天里点开①：直接回到总账单
  await B2.goto(link1);
  assert.equal(await h1(B2), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`);

  // A：打开②，直接看到自己视角的同一张总账单
  await A.page.goto(link2);
  assert.equal(await h1(A.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`);
  assert.ok(!A.page.url().includes("#"));

  for (const D of [A, B]) { assert.deepEqual(D.log.errors, []); noLeak(D.log, link1.split("#p=")[1]); noLeak(D.log, link2.split("#p=")[1]); noThirdParty(D.log); }
  await A.ctx.close(); await B.ctx.close();
});

test("同一台手机一起玩：身份和视角分开，可以切换，切换结果记住；陌生设备默认发起人视角", async () => {
  const D = await device();
  const link1 = await aCreates(D.page);
  await D.page.getByRole("button", { name: /让 ta 在这台手机上作答/ }).click();
  await D.page.getByRole("button", { name: /开始作答/ }).click();
  await answer(D.page, BA);
  await D.page.fill("#nm2", "阿柏");
  await D.page.getByRole("button", { name: /猜回/ }).click();
  await answer(D.page, BG);
  assert.equal(await h1(D.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`, "刚答完的人看到自己的视角");
  const link2 = await linkFrom(D.page);
  await D.page.getByRole("button", { name: /我其实是 小林/ }).click();
  assert.equal(await h1(D.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`, "切到发起人视角，数字跟着对调");
  await D.page.reload();
  assert.equal(await h1(D.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`, "手动选的视角刷新后保留");
  await D.page.goto(link2);
  assert.equal(await h1(D.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`);
  await D.page.getByRole("button", { name: /我其实是 阿柏/ }).click();
  assert.equal(await h1(D.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`);
  await D.page.goto(link1);                                       // 再点①：不会把 B 当成发起人送回「等 ta 来答」
  assert.match(await h1(D.page), /懂你/);

  const S = await device();                                       // 第三台设备打开②
  await S.page.goto(link2);
  assert.equal(await h1(S.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`);
  await S.page.getByRole("button", { name: /我其实是 阿柏/ }).click();
  assert.equal(await h1(S.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`);
  assert.deepEqual(D.log.errors, []); assert.deepEqual(S.log.errors, []);
  await D.ctx.close(); await S.ctx.close();
});

test("浏览器禁用本机存储（连读属性都报错）：整局照常玩完，不崩，并提示刷新会丢进度", async () => {
  const A = await device({ blockStorage: true }), B = await device({ blockStorage: true });
  const link1 = await aCreates(A.page);
  await B.page.goto(link1);
  await B.page.getByRole("button", { name: /开始作答/ }).click();
  assert.ok(await B.page.getByText("这个浏览器现在不让保存进度").isVisible());
  await answer(B.page, BA);
  await B.page.fill("#nm2", "阿柏");
  await B.page.getByRole("button", { name: /猜回/ }).click();
  await answer(B.page, BG);
  const link2 = await linkFrom(B.page);
  await A.page.goto(link2);
  assert.equal(await h1(A.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`);
  assert.deepEqual(A.log.errors, []); assert.deepEqual(B.log.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

test("坏链接：页头和页面判定一致，一律显示错误页、去掉地址栏数据、不回落到上一局", async () => {
  const D = await device();
  const good = C.encode({ q: 1, id: "abcd2345", a: "小林", ag: AG, aa: AA });
  const newer = Buffer.from(JSON.stringify({ v: 2, q: 9, id: "abcd2345", a: "x", ag: AG, aa: AA })).toString("base64url");
  const cases = [
    ["#p=abc!def", "这条链接好像不完整"],
    ["#p=", "这条链接是空的"],
    ["#p=" + "A".repeat(5000), "这条链接好像不完整"],
    ["#x=1&p=" + good.slice(0, 20), "这条链接好像不完整"],
    ["#p=" + newer, "这条链接来自更新的版本"]
  ];
  for (const [hash, title] of cases) {
    await D.page.goto(base + "/guess/#p=" + good);                 // 先在同一个标签页打开一条好链接
    assert.equal(await h1(D.page), "小林 猜了你 5 道题");
    await D.page.goto(base + "/guess/" + hash);                    // 再打开坏链接
    assert.equal(await h1(D.page), title, hash.slice(0, 30));
    assert.ok(!D.page.url().includes("p="), "坏链接也要从地址栏去掉");
  }
  noLeak(D.log, good); noThirdParty(D.log);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("页面开着时换链接（只有 # 变）：立刻去掉地址栏数据并切到新的一局", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  const good = C.encode({ q: 1, id: "zzzz2345", a: "阿柏", ag: AG, aa: AA });
  await D.page.waitForTimeout(300);
  await D.page.evaluate((h) => { location.hash = h; }, "#p=" + good);
  await D.page.waitForFunction(() => { const t = document.querySelector("h1.t"); return t && /阿柏/.test(t.textContent); });
  assert.ok(!D.page.url().includes("p="));
  await D.page.waitForTimeout(300);
  await D.page.evaluate(() => { location.hash = "#p=bad!"; });
  await D.page.waitForFunction(() => { const t = document.querySelector("h1.t"); return t && /不完整/.test(t.textContent); });
  noLeak(D.log, good); noThirdParty(D.log);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("history.replaceState 被拦时退到清空 #，地址栏照样干净", async () => {
  const D = await device({ noReplaceState: true });
  const good = C.encode({ q: 1, id: "abcd2345", a: "小林", ag: AG, aa: AA });
  await D.page.goto(base + "/guess/#p=" + good);
  assert.equal(await h1(D.page), "小林 猜了你 5 道题");
  assert.ok(!D.page.url().includes("p="));
  noThirdParty(D.log);
  noLeak(D.log, good);
  await D.ctx.close();
});

test("连点和返回：同一题连点两下只前进一题；选完立刻返回不会被旧定时器带跳", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await D.page.locator(".opt").nth(0).dblclick();
  await D.page.waitForTimeout(700);
  assert.equal(await counter(D.page), "02 / 10");
  await D.page.locator(".opt").nth(1).click();
  await D.page.locator(".prev").click();
  await D.page.waitForTimeout(700);
  assert.equal(await counter(D.page), "01 / 10");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("存储试探能过、但真正写存档时失败：立刻提示，不让用户以为进度已保存", async () => {
  const D = await device({ failDraftWrites: true });
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await D.page.locator(".opt").nth(0).click();
  await D.page.waitForFunction(() => /不让保存进度/.test(document.body.textContent));
  await answer(D.page, "1");
  assert.ok(await D.page.getByText("这个浏览器现在不让保存进度").isVisible());
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("隐私边界由浏览器强制：页面里被塞进外部脚本也会被拦下，根本发不出请求", async () => {
  const D = await device();
  const good = C.encode({ q: 1, id: "abcd2345", a: "小林", ag: AG, aa: AA });
  await D.page.goto(base + "/guess/#p=" + good);
  await D.page.evaluate(() => { const s = document.createElement("script"); s.src = "https://evil.example/spy.js"; document.head.appendChild(s); });
  await D.page.waitForTimeout(500);
  assert.ok(!D.log.external.some((u) => u.includes("evil.example")), "外部脚本不应被请求");
  noThirdParty(D.log);
  await D.ctx.close();
});

test("中途 localStorage 写满、改存到 sessionStorage：刷新后读到的是最新进度，不会倒退", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(D.page, "0");
  assert.equal(await counter(D.page), "02 / 10");
  await D.page.evaluate(() => {
    const orig = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (this === localStorage && String(k).startsWith("guess_")) throw new DOMException("full", "QuotaExceededError"); return orig.call(this, k, v); };
  });
  await answer(D.page, "1");
  assert.equal(await counter(D.page), "03 / 10");
  await D.page.reload();
  assert.equal(await counter(D.page), "03 / 10", "刷新后应停在第 3 题，而不是退回第 2 题");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("旧存档写不进、也删不掉（故障注入）：刷新后仍读最新进度", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(D.page, "0");
  await D.page.evaluate(() => {
    const set = Storage.prototype.setItem, del = Storage.prototype.removeItem;
    Storage.prototype.setItem = function (k, v) { if (this === localStorage && String(k).startsWith("guess_")) throw new DOMException("full", "QuotaExceededError"); return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (this === localStorage && String(k).startsWith("guess_")) throw new DOMException("no", "SecurityError"); return del.call(this, k); };
  });
  await answer(D.page, "1");
  assert.equal(await counter(D.page), "03 / 10");
  await D.page.reload();
  assert.equal(await counter(D.page), "03 / 10", "旧值删不掉时，也要按时间戳读到最新的");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("旧存档写不进、删不掉，同时系统时钟回拨 60 秒：刷新后仍读最新进度（不依赖时钟）", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(D.page, "0");
  await D.page.evaluate(() => {
    const set = Storage.prototype.setItem, del = Storage.prototype.removeItem, now = Date.now;
    Storage.prototype.setItem = function (k, v) { if (this === localStorage && String(k).startsWith("guess_")) throw new DOMException("full", "QuotaExceededError"); return set.call(this, k, v); };
    Storage.prototype.removeItem = function (k) { if (this === localStorage && String(k).startsWith("guess_")) throw new DOMException("no", "SecurityError"); return del.call(this, k); };
    Date.now = () => now() - 60000;
  });
  await answer(D.page, "1");
  await D.page.reload();
  assert.equal(await counter(D.page), "03 / 10");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("两种存储都写不进、刷新后仍写不进：刷新后的第一屏就有如实的提示", async () => {
  const D = await device();
  await D.ctx.addInitScript(() => {
    if (window.name !== "FAIL_WRITES") return;                             // 故障从这一刻起一直存在（刷新后也在）
    const set = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) { if (String(k).startsWith("guess_")) throw new DOMException("full", "QuotaExceededError"); return set.call(this, k, v); };
  });
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(D.page, "0");
  await D.page.evaluate(() => { window.name = "FAIL_WRITES"; });
  await D.page.reload();
  await D.page.waitForFunction(() => /不让保存进度/.test(document.body.textContent));
  assert.ok(await D.page.getByText("刷新后可能回不到这一题").isVisible());
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});
