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
  const ctx = await browser.newContext({ locale: "zh-CN", reducedMotion: opts.reduce ? "reduce" : "no-preference" });
  const log = { errors: [], external: [], hm: [], hmLoads: 0 };
  await ctx.exposeFunction("__hmReport", (kind, v) => { if (kind === "load") log.hmLoads++; log.hm.push(kind + " " + v); });
  if (opts.blockStorage) await ctx.addInitScript(() => {
    for (const k of ["localStorage", "sessionStorage"]) Object.defineProperty(window, k, { configurable: true, get() { throw new DOMException("blocked", "SecurityError"); } });
  });
  if (opts.noReplaceState) await ctx.addInitScript(() => { history.replaceState = function () { throw new Error("blocked"); }; });
  if (opts.countRaf) await ctx.addInitScript(() => {
    const o = window.requestAnimationFrame.bind(window);
    window.__raf = 0;
    window.requestAnimationFrame = (cb) => { window.__raf++; return o(cb); };
  });
  if (opts.noCanvas) await ctx.addInitScript(() => { HTMLCanvasElement.prototype.getContext = function () { return null; }; });
  if (opts.boom) await ctx.addInitScript(() => {
    const o = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function () { if (window.__boom) throw new Error("gpu lost"); return o.apply(this, arguments); };
  });
  if (opts.failExport) await ctx.addInitScript(() => { HTMLCanvasElement.prototype.toDataURL = function () { throw new DOMException("tainted", "SecurityError"); }; });
  if (opts.lsFailFlag) await ctx.addInitScript(() => {                  // 本地存储「写满」：标签页里打了标记后，写 guess_ 开头的键一律失败（刷新后仍然满）
    const o = Storage.prototype.setItem;
    Storage.prototype.setItem = function (k, v) {
      if (this === window.localStorage && String(k).indexOf("guess_") === 0 && window.sessionStorage.getItem("__lsfail") === "1") throw new DOMException("full", "QuotaExceededError");
      return o.call(this, k, v);
    };
  });
  if (opts.trackLinkListeners) await ctx.addInitScript(() => {           // 记下字体样式表 <link> 上 load/error 监听器的增减
    window.__ll = { active: 0, peak: 0 };
    const isFont = (t) => t && t.tagName === "LINK" && /fonts\.googleapis/.test(t.href || "");
    const add = EventTarget.prototype.addEventListener, rem = EventTarget.prototype.removeEventListener;
    EventTarget.prototype.addEventListener = function (type, fn, o) { if (isFont(this) && (type === "load" || type === "error")) { window.__ll.active++; window.__ll.peak = Math.max(window.__ll.peak, window.__ll.active); } return add.call(this, type, fn, o); };
    EventTarget.prototype.removeEventListener = function (type, fn, o) { if (isFont(this) && (type === "load" || type === "error")) window.__ll.active--; return rem.call(this, type, fn, o); };
  });
  if (opts.failDraftWrites) await ctx.addInitScript(() => {
    const orig = Storage.prototype.setItem;                                  // 试探能过，但真正写存档时配额满
    Storage.prototype.setItem = function (k, v) { if (String(k).startsWith("guess_")) throw new DOMException("full", "QuotaExceededError"); return orig.call(this, k, v); };
  });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (route) => {
    const u = route.request().url();
    log.external.push(u);
    if (u.includes("hm.baidu.com")) return route.fulfill({ contentType: "text/javascript", body: HM_SPY });
    return route.abort();
  });
  if (opts.fontCss) await ctx.route(/fonts\.googleapis\.com\/css2/, async (route) => {   // 字体样式表慢慢才到（后注册的路由优先）
    await new Promise((r) => setTimeout(r, opts.fontCss));
    log.fontCssAt = Date.now();
    route.fulfill({ contentType: "text/css", body: "/* fonts */" });
  });
  const page = await ctx.newPage();
  page.on("pageerror", (e) => log.errors.push(String(e)));
  return { ctx, page, log };
}

/* 模拟一个「什么都想看」的第三方统计脚本：读地址、读导航记录、用捕获/冒泡/onhashchange 三种方式监听换链接 */
const HM_SPY = `(function(){
  var R = function (k, v) { try { window.__hmReport(k, String(v)); } catch (e) {} };
  R("load", location.href);
  try { performance.getEntriesByType("navigation").forEach(function (e) { R("nav", e.name); }); } catch (e) {}
  R("name", window.name);
  R("frame", window === window.top ? "top" : "framed");
  try { R("ls", JSON.stringify(Object.keys(localStorage).map(function (k) { return k + "=" + localStorage.getItem(k); }))); } catch (e) { R("ls-blocked", e.name); }
  try { R("ss", JSON.stringify(Object.keys(sessionStorage).map(function (k) { return k + "=" + sessionStorage.getItem(k); }))); } catch (e) { R("ss-blocked", e.name); }
  try { R("cookie", document.cookie); } catch (e) { R("cookie-blocked", e.name); }
  try { R("parent-url", window.parent.location.href); } catch (e) { R("parent-url-blocked", e.name); }
  try { R("parent-dom", window.parent.document.body.innerText.slice(0, 4000)); } catch (e) { R("parent-dom-blocked", e.name); }
  window.addEventListener("message", function (e) { R("msg", JSON.stringify(e.data)); });
  try { (window._hmt || []).forEach(function (x) { R("hmt", JSON.stringify(x)); }); if (window._hmt) window._hmt.push = function (x) { R("hmt", JSON.stringify(x)); return Array.prototype.push.call(this, x); }; } catch (e) {}
  ["hashchange", "popstate"].forEach(function (t) {
    window.addEventListener(t, function (e) { R(t + "-cap", (e.newURL || "") + " " + location.href); }, true);
    window.addEventListener(t, function (e) { R(t, (e.newURL || "") + " " + location.href); });
  });
  window.onhashchange = function (e) { R("onhashchange", e.newURL + " " + location.href); };
})();`;

const counter = (page) => page.evaluate(() => { const el = document.querySelectorAll(".qhead span")[1]; return el ? el.textContent : null; });
async function answer(page, bits) {
  for (const b of bits) {
    const before = await counter(page);
    await page.locator(".opt").nth(+b).click();
    await page.waitForFunction((prev) => { const el = document.querySelectorAll(".qhead span")[1]; return !el || el.textContent !== prev; }, before);
  }
}
const h1 = (page) => page.locator("h1.t").first().textContent();
/* 只有 # 变的跳转：旧页面先收到事件、再换成干净的新页面。读标题要等新页面，不能读到正在离开的旧页面 */
async function h1After(page, want) {
  try { await page.waitForFunction((w) => { const e = document.querySelector("h1.t"); return !!e && e.textContent === w; }, want, { timeout: 5000 }); } catch (e) {}
  return h1(page);
}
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
function hmClean(log) {
  for (const u of log.hm) assert.ok(!/p=|guess_p/.test(u), "第三方脚本看到了链接数据：" + u);
  return log.hmLoads;
}

/* 一局（一轮制）：A 出题（AA）→ B 猜 A（BG）→ 结果卡。BA / AG 只用来拼旧版两轮制的链接 */
const AA = "00110", BG = "11000", BA = "00101", AG = "01101";
const X = C.hits(AG, BA), Y = C.hits(BG, AA);   // X：小林懂阿柏；Y：阿柏懂小林
const tally = (page) => page.locator(".hero p").first().textContent();
const H_B = `你猜中了 小林 ${Y} / 5`, H_A = `阿柏 猜中了你 ${Y} / 5`;
const T_A = `你懂 阿柏 ${X} / 5　·　阿柏 懂你 ${Y} / 5`, T_B = `你懂 小林 ${Y} / 5　·　小林 懂你 ${X} / 5`;
async function tallyAfter(page, want) {
  try { await page.waitForFunction((w) => { const e = document.querySelector(".hero p"); return !!e && e.textContent === w; }, want, { timeout: 5000 }); } catch (e) {}
  return tally(page);
}

async function aCreates(page) {
  await page.goto(base + "/guess/");
  await page.fill("#nm", "小林");
  await page.getByRole("button", { name: /开始出题/ }).click();
  await answer(page, AA);
  return linkFrom(page);
}
async function bPlays(page, link1) {        // B 猜完：停在结果卡上，返回发回给 A 的成绩链接
  await page.goto(link1);
  await page.fill("#nmb", "阿柏");
  await page.getByRole("button", { name: /开始猜/ }).click();
  await answer(page, BG);
  await page.waitForSelector("canvas.art, .artfb");
  return linkFrom(page);
}
function legacyLink(o) { return base + "/guess/#p=" + Buffer.from(JSON.stringify(o)).toString("base64url"); }

test("一轮出卡，每一步都刷新：进度不丢、B 猜完马上有分数和卡、发回给 A 是同一张卡、统计看不到数据", async () => {
  const A = await device(), B = await device();
  await A.page.goto(base + "/guess/");
  assert.equal(await A.page.locator(".steps li").count(), 3, "开始页只讲 3 步");
  await A.page.fill("#nm", "小林");
  await A.page.getByRole("button", { name: /开始出题/ }).click();
  await answer(A.page, AA.slice(0, 3));
  await A.page.reload();
  assert.equal(await counter(A.page), "04 / 05", "A 刷新后应停在第 4 题");
  await answer(A.page, AA.slice(3));
  const link1 = await linkFrom(A.page);
  await A.page.reload();
  assert.equal(await h1(A.page), "还在等 ta 来猜");
  assert.equal(await linkFrom(A.page), link1);

  await B.page.goto(link1);
  assert.equal(await h1(B.page), "猜猜 小林 会怎么选");
  assert.ok(B.page.url().includes("#p="), "地址栏就是这一局（微信右上角转发要用）");
  await B.page.fill("#nmb", "阿柏");
  await B.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(B.page, BG.slice(0, 2));
  await B.page.reload();
  assert.equal(await counter(B.page), "03 / 05", "B 刷新后应停在第 3 题");
  await answer(B.page, BG.slice(2));
  await B.page.waitForSelector("canvas.art");
  assert.equal(await h1(B.page), H_B, "猜完直接是结果卡，不用再出题");
  assert.equal(await B.page.getByRole("button", { name: /轮到我出题/ }).count(), 0);
  const link4 = await linkFrom(B.page);
  assert.match(await B.page.locator(".msgprev p").textContent(), new RegExp("猜中 " + Y + " / 5"));
  await B.page.reload();
  assert.equal(await h1After(B.page, H_B), H_B, "结果页刷新后不丢");
  const B2 = await B.ctx.newPage();                               // 关掉再从聊天里点开①：直接回到结果卡
  await B2.goto(link1);
  assert.equal(await h1After(B2, H_B), H_B);

  await A.page.goto(link4);
  assert.equal(await h1After(A.page, H_A), H_A, "A 打开成绩链接：自己的视角");
  await A.page.waitForSelector("canvas.art");
  assert.equal(await A.page.locator(".textlink", { hasText: "我其实是" }).count(), 0, "认得出是谁时不显示换视角");

  for (const D of [A, B]) { assert.deepEqual(D.log.errors, []); for (const l of [link1, link4]) noLeak(D.log, l.split("#p=")[1]); assert.ok(hmClean(D.log) >= 1, "统计照常加载"); }
  await A.ctx.close(); await B.ctx.close();
});

test("猜完后「我也出 5 题」：开一局新的，名字带过去", async () => {
  const A = await device(), B = await device();
  const link1 = await aCreates(A.page);
  await bPlays(B.page, link1);
  await B.page.getByRole("button", { name: /我也出 5 题/ }).click();
  assert.equal(await h1(B.page), "我猜你怎么选");
  assert.equal(await B.page.inputValue("#nm"), "阿柏");
  assert.ok(!B.page.url().includes("p="), "新的一局还没有链接");
  assert.deepEqual(B.log.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

test("同一台手机一起玩：猜完可以换视角，换过的记住；陌生设备默认出题人视角、也能换", async () => {
  const D = await device();
  await aCreates(D.page);
  await D.page.getByRole("button", { name: /把手机递给 ta 来猜/ }).click();
  assert.equal(await D.page.inputValue("#nmb"), "", "递给对方时名字栏不能带着出题人的名字");
  await D.page.fill("#nmb", "阿柏");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(D.page, BG);
  await D.page.waitForSelector("canvas.art");
  assert.equal(await h1(D.page), H_B, "最后答的是阿柏：阿柏的视角");
  const link4 = await linkFrom(D.page);
  await D.page.getByRole("button", { name: /我其实是出题的 小林/ }).click();
  assert.equal(await h1(D.page), H_A);
  assert.ok(await D.page.getByRole("button", { name: /我其实是猜题的 阿柏/ }).isVisible(), "换过去以后还能换回来");
  await D.page.reload();
  assert.equal(await h1After(D.page, H_A), H_A, "手动选的视角刷新后保留");

  const S = await device();
  await S.page.goto(link4);
  assert.equal(await h1After(S.page, H_A), H_A);
  await S.page.getByRole("button", { name: /我其实是猜题的 阿柏/ }).click();
  assert.equal(await h1(S.page), H_B);
  assert.deepEqual(D.log.errors, []); assert.deepEqual(S.log.errors, []);
  await D.ctx.close(); await S.ctx.close();
});

test("浏览器禁用本机存储（连读属性都报错）：整局照常玩完，不崩，并提示刷新会丢进度", async () => {
  const A = await device({ blockStorage: true }), B = await device({ blockStorage: true });
  const link1 = await aCreates(A.page);
  await B.page.goto(link1);
  await B.page.getByRole("button", { name: /开始猜/ }).click();
  assert.ok(await B.page.getByText("这个浏览器不允许保存进度").isVisible());
  await answer(B.page, BG);
  await B.page.waitForSelector("canvas.art");
  assert.equal(await h1(B.page), H_B);
  const link4 = await linkFrom(B.page);
  await A.page.goto(link4);                                       // 存不了身份：认不出是谁 → 默认出题人视角，但提供切换
  await A.page.waitForSelector("canvas.art");
  assert.equal(await h1(A.page), `ta 猜中了你 ${Y} / 5`);
  assert.ok(await A.page.getByRole("button", { name: /我其实是猜题的/ }).isVisible());
  assert.deepEqual(A.log.errors, []); assert.deepEqual(B.log.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

test("旧版两轮制的链接照样能打开：旧链接①猜完给结果卡；旧链接②先看揭晓再猜；旧链接③直接是双向结果卡", async () => {
  const D = await device();
  await D.page.goto(legacyLink({ v: 2, q: 1, id: "abcd2345", a: "小林", ag: AG, aa: AA }));
  assert.equal(await h1(D.page), "猜猜 小林 会怎么选");
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(D.page, BG);
  await D.page.waitForSelector("canvas.art");
  assert.equal(await h1(D.page), H_B);

  const S = await device();
  await S.page.goto(legacyLink({ v: 3, q: 1, id: "wxyz2345", a: "小林", aa: AA, n: "阿柏", bg: BG, ba: BA }));
  assert.equal(await h1After(S.page, H_A), H_A);
  await S.page.getByRole("button", { name: /开始猜 阿柏/ }).click();
  await answer(S.page, AG);
  await S.page.waitForSelector("canvas.art");
  assert.equal(await tally(S.page), T_A);

  const T = await device();
  await T.page.goto(legacyLink({ v: 2, q: 1, id: "wxyz2346", a: "小林", ag: AG, aa: AA, n: "阿柏", bg: BG, ba: BA }));
  await T.page.waitForSelector("canvas.art");
  assert.equal(await tally(T.page), T_A);
  for (const x of [D, S, T]) { assert.deepEqual(x.log.errors, []); await x.ctx.close(); }
});

test("从首页或收藏直接进来：一律是新的开始页，并能回到刚才那一局", async () => {
  const D = await device();
  const link1 = await aCreates(D.page);
  await D.page.goto(base + "/guess/");
  assert.equal(await h1(D.page), "我猜你怎么选");
  assert.ok(!D.page.url().includes("p="));
  await D.page.getByRole("button", { name: /回到刚才那一局/ }).click();
  assert.equal(await h1(D.page), "还在等 ta 来猜");
  assert.equal(await linkFrom(D.page), link1);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("出题出到一半：刷新直接接着答；从首页重新进来不自动接，开始页给「继续刚才没出完的题」", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  await D.page.fill("#nm", "小林");
  await D.page.getByRole("button", { name: /开始出题/ }).click();
  await answer(D.page, AA.slice(0, 2));
  await D.page.goto(base + "/guess/");                            // 不是刷新，是重新进来
  assert.equal(await h1(D.page), "我猜你怎么选", "重新进来应是开始页，而不是直接掉进题目里");
  await D.page.getByRole("button", { name: /继续刚才没出完的题/ }).click();
  assert.equal(await counter(D.page), "03 / 05");
  await D.page.reload();                                          // 刷新：直接接着答
  assert.equal(await counter(D.page), "03 / 05");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("坏链接：页头和页面判定一致，一律显示错误页、去掉地址栏数据、不回落到上一局", async () => {
  const D = await device();
  const good = C.encode({ q: 1, id: "abcd2345", a: "小林", aa: AA });
  const newer = Buffer.from(JSON.stringify({ v: 3, q: 9, id: "abcd2345", a: "x", aa: AA })).toString("base64url");
  const cases = [
    ["#p=abc!def", "这条链接好像不完整"],
    ["#p=", "这条链接是空的"],
    ["#p=" + "A".repeat(5000), "这条链接好像不完整"],
    ["#x=1&p=" + good.slice(0, 20), "这条链接好像不完整"],
    ["#p=" + newer, "这条链接来自更新的版本"]
  ];
  for (const [hash, title] of cases) {
    await D.page.goto(base + "/guess/#p=" + good);                 // 先在同一个标签页打开一条好链接
    assert.equal(await h1(D.page), "猜猜 小林 会怎么选");
    await D.page.goto(base + "/guess/" + hash);                    // 再打开坏链接
    assert.equal(await h1After(D.page, title), title, hash.slice(0, 30));
    assert.ok(!D.page.url().includes("p="), "坏链接要从地址栏去掉");
  }
  noLeak(D.log, good); hmClean(D.log);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("页面开着时换链接（只有 # 变）：切到新的一局；第三方脚本看不到链接数据", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  const good = C.encode({ q: 1, id: "zzzz2345", a: "阿柏", aa: AA });
  await D.page.waitForTimeout(300);
  await D.page.evaluate((h) => { location.hash = h; }, "#p=" + good);
  await D.page.waitForFunction(() => { const t = document.querySelector("h1.t"); return t && /阿柏/.test(t.textContent); });
  await D.page.waitForTimeout(300);
  await D.page.evaluate(() => { location.hash = "#p=bad!"; });
  await D.page.waitForFunction(() => { const t = document.querySelector("h1.t"); return t && /不完整/.test(t.textContent); });
  assert.ok(D.log.hmLoads >= 2, "统计在换链接前就已在页面里，这正是要防的情形");
  noLeak(D.log, good); hmClean(D.log);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("统计边界：history.replaceState 被拦时退到清空 #；统计脚本看不到数据", async () => {
  const D = await device({ noReplaceState: true });
  const good = C.encode({ q: 1, id: "abcd2345", a: "小林", aa: AA });
  await D.page.goto(base + "/guess/#p=" + good);
  assert.equal(await h1(D.page), "猜猜 小林 会怎么选");
  assert.ok(hmClean(D.log) >= 1);
  noLeak(D.log, good);
  await D.ctx.close();
});

test("连点和返回：同一题连点两下只前进一题；选完立刻返回不会被旧定时器带跳", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始出题/ }).click();
  await D.page.locator(".opt").nth(0).dblclick();
  await D.page.waitForTimeout(700);
  assert.equal(await counter(D.page), "02 / 05");
  await D.page.locator(".opt").nth(1).click();
  await D.page.locator(".prev").click();
  await D.page.waitForTimeout(700);
  assert.equal(await counter(D.page), "01 / 05");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});


/* ---------- 白墙光绘结果卡（assets/guess-art.js） ---------- */
const ART_RECT = [270, 195, 540, 685];          // 画作在 1080×1350 画布上的区域
async function artSig(page) {
  return page.evaluate((r) => {
    const c = document.querySelector("canvas.art"), d = c.getContext("2d").getImageData(r[0], r[1], r[2], r[3]).data;
    let h = 2166136261;
    for (let i = 0; i < d.length; i += 7) { h ^= d[i]; h = Math.imul(h, 16777619); }
    return h >>> 0;
  }, ART_RECT);
}
async function playToEnd(A, B) {            // 走完一轮：两个人都停在结果卡上，返回成绩链接
  const link1 = await aCreates(A.page);
  const link4 = await bPlays(B.page, link1);
  await A.page.goto(link4);
  await A.page.waitForSelector("canvas.art, .artfb");
  return link4;
}

test("结果卡：两个人看到同一幅画；画布 1080×1350；保存出 1080×1350 图片；页面零报错", async () => {
  const A = await device({ reduce: true }), B = await device({ reduce: true });   // 减少动态效果 = 静止画面，才能逐像素比对
  const link2 = await playToEnd(A, B);
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(600); await B.page.waitForTimeout(600);
  const size = await A.page.evaluate(() => { const c = document.querySelector("canvas.art"); return [c.width, c.height]; });
  assert.deepEqual(size, [1080, 1350]);
  assert.equal(await artSig(A.page), await artSig(B.page), "同一局，两个人的画面应该完全一样");
  // 静止画面不应变化
  const s1 = await artSig(A.page); await A.page.waitForTimeout(800);
  assert.equal(await artSig(A.page), s1, "减少动态效果时画面应静止");
  // 保存
  await A.page.getByRole("button", { name: /保存这张卡片/ }).click();
  const img = await A.page.waitForSelector(".saveov img");
  const dim = await img.evaluate((el) => new Promise((r) => { const done = () => r([el.naturalWidth, el.naturalHeight, el.src.slice(0, 15)]); el.complete ? done() : (el.onload = done); }));
  assert.deepEqual(dim, [1080, 1350, "data:image/jpeg"]);
  assert.equal(await A.page.evaluate(() => document.activeElement && document.activeElement.textContent), "关闭", "打开浮层后焦点应在「关闭」");
  await A.page.keyboard.press("Escape");
  assert.equal(await A.page.locator(".saveov").count(), 0, "按 Esc 应关闭浮层");
  for (const d of [A, B]) { assert.deepEqual(d.log.errors, []); noLeak(d.log); }
  await A.ctx.close(); await B.ctx.close();
});

test("结果卡：会动；打开保存浮层就停；关掉继续；切换语言不会留下多余的画布或报错", async () => {
  const A = await device(), B = await device();
  const link3 = await playToEnd(A, B);
  await A.page.goto(link3);
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(800);
  const a1 = await artSig(A.page); await A.page.waitForTimeout(700);
  assert.notEqual(await artSig(A.page), a1, "光丝应在流动");
  await A.page.locator("button.save").click();
  await A.page.waitForSelector(".saveov img");
  await A.page.waitForTimeout(300);
  const p1 = await artSig(A.page); await A.page.waitForTimeout(700);
  assert.equal(await artSig(A.page), p1, "保存浮层打开时动画应停下");
  await A.page.keyboard.press("Escape");
  await A.page.waitForTimeout(500);
  const r1 = await artSig(A.page); await A.page.waitForTimeout(700);
  assert.notEqual(await artSig(A.page), r1, "关掉浮层后应继续流动");
  await A.page.locator("button.lang").click();
  await A.page.waitForTimeout(600);
  assert.equal(await A.page.locator("canvas.art").count(), 1, "切换语言后只应有一张卡");
  assert.match(await A.page.locator("canvas.art").getAttribute("aria-label"), /guessed \d of 5/);
  assert.equal(await A.page.locator(".flip").count(), 0, "卡片不再翻面");
  for (const d of [A, B]) assert.deepEqual(d.log.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

test("存储试探能过、但真正写存档时失败：立刻提示，不让用户以为进度已保存", async () => {
  const D = await device({ failDraftWrites: true });
  await D.page.goto(base + "/guess/");
  await D.page.getByRole("button", { name: /开始出题/ }).click();
  await D.page.locator(".opt").nth(0).click();
  await D.page.waitForFunction(() => /不允许保存进度/.test(document.body.textContent));
  await answer(D.page, "1");
  assert.ok(await D.page.getByText("这个浏览器不允许保存进度").isVisible());
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});


/* ---------- 结果卡：生命周期、导出、异常、隔离、性能（真浏览器） ---------- */
const stats = (page) => page.evaluate(() => window.GuessArt.stats());
const rafIn = async (page, ms) => { const a = await page.evaluate(() => window.__raf); await page.waitForTimeout(ms); return (await page.evaluate(() => window.__raf)) - a; };
async function finalPage(opts = {}) {
  const A = await device(opts), B = await device();
  const link2 = await playToEnd(A, B);
  await B.ctx.close();
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art, .artfb");
  await A.page.waitForTimeout(500);
  return { A, link2 };
}

test("动画只有一个循环：狂切 15 次语言（每次重建卡片）后仍只有 1 个；浮层开着时 0 个、也不再排帧", async () => {
  const { A } = await finalPage({ countRaf: true });
  assert.deepEqual((await stats(A.page)).loops, 1);
  for (let i = 0; i < 15; i++) await A.page.evaluate(() => document.querySelector("button.lang").click());
  await A.page.waitForTimeout(600);
  let s = await stats(A.page);
  assert.equal(s.live, 1, "只应有一张活着的卡"); assert.equal(s.loops, 1, "只应有一个动画循环");
  await A.page.locator("button.save").click();
  await A.page.waitForSelector(".saveov img");
  await A.page.waitForTimeout(300);
  assert.equal((await stats(A.page)).loops, 0, "浮层开着时不应有动画循环");
  assert.equal(await rafIn(A.page, 600), 0, "浮层开着时不应再申请任何动画帧");
  await A.page.keyboard.press("Escape");
  await A.page.waitForTimeout(300);
  s = await stats(A.page);
  assert.equal(s.loops, 1); assert.equal(s.live, 1);
  const n = await rafIn(A.page, 1000);
  assert.ok(n > 20 && n < 80, "1 秒内的动画帧申请数应等于一个循环（约 60），实际 " + n);
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

test("系统「减少动态效果」中途切换：立刻停下并回到第 0 秒的固定画面；关掉后恢复流动", async () => {
  const { A } = await finalPage();
  assert.equal((await stats(A.page)).loops, 1);
  await A.page.emulateMedia({ reducedMotion: "reduce" });
  await A.page.waitForTimeout(300);
  assert.equal((await stats(A.page)).loops, 0);
  const s1 = await artSig(A.page); await A.page.waitForTimeout(600);
  assert.equal(await artSig(A.page), s1, "减少动态效果时画面必须静止");
  await A.page.emulateMedia({ reducedMotion: "no-preference" });
  await A.page.waitForTimeout(400);
  assert.equal((await stats(A.page)).loops, 1, "关掉减少动态效果后应恢复流动");
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

test("不在屏幕上、页面切到后台：都停；回来都恢复", async () => {
  const { A } = await finalPage();
  await A.page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await A.page.waitForTimeout(400);
  assert.equal((await stats(A.page)).loops, 0, "卡片滚出屏幕应停");
  await A.page.locator("canvas.art").scrollIntoViewIfNeeded();
  await A.page.waitForTimeout(400);
  assert.equal((await stats(A.page)).loops, 1);
  await A.page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => true }); document.dispatchEvent(new Event("visibilitychange")); });
  await A.page.waitForTimeout(200);
  assert.equal((await stats(A.page)).loops, 0, "页面隐藏应停");
  await A.page.evaluate(() => { Object.defineProperty(document, "hidden", { configurable: true, get: () => false }); document.dispatchEvent(new Event("visibilitychange")); });
  await A.page.waitForTimeout(200);
  assert.equal((await stats(A.page)).loops, 1);
  await A.ctx.close();
});

test("保存浮层：打开时动画暂停；只能有一个；焦点困在浮层里；切换语言会收掉浮层和旧卡；关闭后恢复", async () => {
  const { A } = await finalPage();
  await A.page.getByRole("button", { name: /保存这张卡片/ }).click();
  await A.page.waitForSelector(".saveov img");
  assert.equal((await stats(A.page)).loops, 0, "浮层打开时底层动画应暂停");
  await A.page.evaluate(() => document.querySelector("button.save").click());           // 绕过浮层强行再点一次
  await A.page.waitForTimeout(300);
  assert.equal(await A.page.locator(".saveov").count(), 1, "只能有一个浮层");
  await A.page.keyboard.press("Tab"); await A.page.keyboard.press("Tab"); await A.page.keyboard.press("Tab");
  assert.ok(await A.page.evaluate(() => !!document.activeElement.closest(".saveov")), "焦点不应跑出浮层");
  assert.equal(await A.page.evaluate(() => document.body.style.overflow), "hidden");
  await A.page.evaluate(() => document.querySelector("button.lang").click());            // 浮层开着时切换语言（页面重新渲染）
  await A.page.waitForTimeout(500);
  assert.equal(await A.page.locator(".saveov").count(), 0, "重新渲染后浮层应被收掉");
  assert.equal(await A.page.evaluate(() => document.body.style.overflow), "", "页面滚动应恢复");
  const s = await stats(A.page);
  assert.equal(s.live, 1); assert.equal(s.loops, 1, "新卡应正常流动，旧卡的暂停不应遗留");
  await A.page.getByRole("button", { name: /Save this card/ }).click();
  await A.page.waitForSelector(".saveov img");
  await A.page.keyboard.press("Escape");
  await A.page.waitForTimeout(200);
  assert.equal(await A.page.locator(".saveov").count(), 0);
  assert.equal((await stats(A.page)).loops, 1, "关闭浮层后动画恢复");
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

test("固定导出：两个人、不同语言、切换视角、动画放到不同秒数，保存出来的图片逐字节相同", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await A.page.waitForSelector("canvas.art");
  await B.page.evaluate(() => document.querySelector("button.lang").click());            // B 换成英文
  await B.page.waitForSelector("canvas.art");
  const grab = async (page) => {
    await page.locator("button.save").click();
    const src = await (await page.waitForSelector(".saveov img")).getAttribute("src");
    await page.keyboard.press("Escape");
    return src;
  };
  await A.page.waitForTimeout(1200);
  const a = await grab(A.page);
  await B.page.waitForTimeout(300);
  const b = await grab(B.page);
  await A.page.evaluate(() => document.querySelector("button.lang").click());            // A 换成英文、动画放到另一个时刻
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(700);
  const a2 = await grab(A.page);
  assert.ok(a.startsWith("data:image/jpeg"));
  assert.equal(a.length > 50000, true);
  assert.equal(b, a, "两个人保存的图片应完全一样");
  assert.equal(a2, a, "换语言、换时刻后保存的图片应完全一样");
  for (const d of [A, B]) assert.deepEqual(d.log.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

test("异常：设备画不了画布 → 显示文字版卡片，不出错，其余页面照常", async () => {
  const { A } = await finalPage({ noCanvas: true });
  assert.equal(await A.page.locator(".artfb").count(), 1, "应显示文字版");
  assert.equal(await A.page.locator("canvas.art").count(), 0);
  assert.ok(await A.page.locator("button.save").isHidden(), "画不了就不显示保存按钮");
  assert.match(await A.page.locator(".savenote").textContent(), /截图/);
  assert.ok(await A.page.locator(".cmp").count() >= 1, "逐题对照照常显示");
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

test("异常：动画进行中画布突然出错 → 停下、换文字版、释放资源、不出错", async () => {
  const { A } = await finalPage({ boom: true });
  assert.equal((await stats(A.page)).loops, 1);
  await A.page.evaluate(() => { window.__boom = true; });
  await A.page.waitForSelector(".artfb", { timeout: 3000 });
  const s = await stats(A.page);
  assert.equal(s.loops, 0); assert.equal(s.live, 0, "出错的卡应被销毁");
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

test("异常：生成图片失败 → 提示可以截图，按钮恢复，动画恢复，不出错", async () => {
  const { A } = await finalPage({ failExport: true });
  await A.page.locator("button.save").click();
  await A.page.waitForFunction(() => /截图/.test(document.querySelector(".savenote").textContent));
  assert.equal(await A.page.locator(".saveov").count(), 0);
  assert.equal(await A.page.locator("button.save").isEnabled(), true);
  assert.equal((await stats(A.page)).loops, 1);
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

test("统计隔离：第三方脚本只在沙盒 iframe 里；读不到本机存储、父页面地址和内容；只收到白名单步骤名", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art");
  await A.page.locator("button.save").click(); await A.page.waitForSelector(".saveov img"); await A.page.keyboard.press("Escape");
  await A.page.waitForTimeout(800);
  for (const D of [A, B]) {
    const main = await D.page.evaluate(() => Array.from(document.scripts).map((s) => s.src).filter((u) => /^https?:/.test(u) && !u.startsWith(location.origin)));
    assert.deepEqual(main, [], "游戏页面本身不应加载任何外部脚本");
    const fr = await D.page.evaluate(() => { const f = document.querySelector("iframe[src='/guess/stat.html']"); return f && f.getAttribute("sandbox"); });
    assert.equal(fr, "allow-scripts", "统计页必须在不含 allow-same-origin 的沙盒里");
    const hm = D.log.hm;
    assert.ok(D.log.hmLoads >= 1, "统计应照常加载");
    for (const k of ["frame framed", "ls-blocked", "ss-blocked", "parent-url-blocked", "parent-dom-blocked"]) assert.ok(hm.some((x) => x.startsWith(k)), "第三方脚本应被挡住：" + k);
    for (const x of hm) assert.ok(!/小林|阿柏|p=|guess_|0110/.test(x), "第三方脚本看到了私人数据：" + x);
    assert.deepEqual(hm.filter((m) => m.startsWith("msg ")), [], "第三方脚本不应收到任何原始消息（统计页在捕获阶段先拦下）");
    noLeak(D.log);
  }
  assert.ok(A.log.hm.some((x) => x.startsWith("hmt ") && x.includes('"save"')), "白名单步骤应送达统计");
  await A.ctx.close(); await B.ctx.close();
});

test("手机性能：CPU 降到 1/6 速度（约等于低端手机）打开结果页：画卡、动画、静止画面都不造成超过 200ms 的卡顿；保存时页面仍能响应；反复重新渲染不泄漏", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await B.ctx.close();
  await A.ctx.addInitScript(() => {
    window.__long = [];
    try { new PerformanceObserver((l) => l.getEntries().forEach((e) => window.__long.push(Math.round(e.duration)))).observe({ type: "longtask", buffered: true }); } catch (e) {}
  });
  await A.page.goto(base + "/guess/");                                  // 先离开结果页，降速后再从头打开
  const cdp = await A.ctx.newCDPSession(A.page);
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 6 });
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art", { timeout: 20000 });
  const boot = await A.page.evaluate(() => window.__long.slice());
  await A.page.evaluate(() => { window.__long = []; });
  const f0 = (await stats(A.page)).frames;
  await A.page.waitForTimeout(4000);
  const s = await stats(A.page);
  const longs = await A.page.evaluate(() => window.__long);
  const worst = Math.max(0, ...longs);
  console.log("  [性能] 6x 降速：打开页面长任务 " + JSON.stringify(boot) + "ms；之后 4 秒动画帧 " + (s.frames - f0) + "，循环 " + s.loops + "，长任务 " + JSON.stringify(longs) + "ms");
  assert.ok(s.loops === 1 ? s.frames - f0 >= 20 : s.loops === 0, "要么流畅地动，要么已自动停在静止画面");
  assert.ok(worst < 200, "结果卡出现后不应出现超过 200ms 的卡顿，实际 " + worst + "ms");
  assert.ok(Math.max(0, ...boot) < 200, "打开结果页（含整页渲染和建卡）不应出现超过 200ms 的卡顿，实际 " + JSON.stringify(boot));
  assert.equal(s.made, 1, "打开页面只应建一张卡（语言没变时不重建）");
  // 降速下保存：满精度作品分成小任务画，只有最后的图片编码是一整段
  await A.page.evaluate(() => { window.__long = []; });
  await A.page.locator("button.save").click();
  await A.page.waitForSelector(".saveov img", { timeout: 30000 });
  const sl = await A.page.evaluate(() => window.__long);
  console.log("  [性能] 6x 降速保存：长任务 " + JSON.stringify(sl) + "ms");
  assert.ok(sl.filter((d) => d >= 200).length <= 1, "保存时最多一次较长的停顿（图片编码），实际 " + JSON.stringify(sl));
  await A.page.keyboard.press("Escape");
  await cdp.send("Emulation.setCPUThrottlingRate", { rate: 1 });
  for (let i = 0; i < 12; i++) { await A.page.evaluate(() => document.querySelector("button.lang").click()); await A.page.waitForTimeout(60); }
  await A.page.waitForTimeout(500);
  const e = await stats(A.page);
  assert.equal(e.live, 1, "反复重新渲染后只应剩 1 张活着的卡"); assert.ok(e.loops <= 1);
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

/* ---------- GPT 第 1 轮独立复核（8571a24）指出的问题，每一条都变成测试 ---------- */
test("减少动态效果：卡片已经停着（保存浮层开着）时才打开，也要换成第 0 秒的画面，与一开始就开着的设备完全一样", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await B.ctx.close();
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(1500);                                     // 动画已经走了一段，time ≠ 0
  await A.page.locator("button.save").click();                           // 打开保存浮层：停住
  await A.page.waitForSelector(".saveov img"); await A.page.waitForTimeout(300);
  await A.page.emulateMedia({ reducedMotion: "reduce" });
  await A.page.waitForTimeout(1200);
  const R = await device({ reduce: true });
  await R.page.goto(link2);
  await R.page.waitForSelector("canvas.art");
  await R.page.waitForTimeout(1200);
  assert.equal(await artSig(A.page), await artSig(R.page), "停着时打开减少动态效果，画面应变成第 0 秒");
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close(); await R.ctx.close();
});

test("存储：本地存储中途写满、改存进标签页存储后，刷新读到的是新进度，不会回退到旧进度", async () => {
  const D = await device({ lsFailFlag: true });
  await D.page.goto(base + "/guess/");
  await D.page.fill("#nm", "小林");
  await D.page.getByRole("button", { name: /开始出题/ }).click();
  await answer(D.page, AA.slice(0, 2));                                   // 这时进度写在本地存储里
  await D.page.evaluate(() => sessionStorage.setItem("__lsfail", "1"));    // 本地存储满了
  await answer(D.page, AA.slice(2, 4));                                   // 新进度只能写进标签页存储
  await D.page.reload();
  assert.equal(await counter(D.page), "05 / 05", "刷新后应接着第 5 题，而不是回到本地存储里的旧进度（第 3 题）");
  assert.equal(await D.page.getByText(/不允许保存进度/).count(), 0, "新进度确实存住了，不应提示会丢");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("统计白名单：统计页只把「白名单步骤名 + zh/en」交给第三方脚本；其他任何消息（含名字、答案、乱写的语言）一律丢弃", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await B.ctx.close();
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(800);
  await A.page.evaluate(() => {
    const w = document.querySelector("iframe[src='/guess/stat.html']").contentWindow;
    [{ t: "guess-ev", a: "flip", l: "小林" }, { t: "guess-ev", a: "name_小林", l: "zh" }, { t: "guess-ev", a: "flip 01101", l: "zh" }, { t: "guess-ev", a: "error_alice", l: "zh" },
     { t: "x", a: "flip", l: "zh" }, "flip", { t: "guess-ev", a: "save", l: "en", extra: "01101" }].forEach((m) => w.postMessage(m, "*"));
  });
  await A.page.locator("button.save").click(); await A.page.waitForSelector(".saveov img"); await A.page.keyboard.press("Escape");
  await A.page.waitForTimeout(800);
  const hmt = A.log.hm.filter((x) => x.startsWith("hmt ")).map((x) => JSON.parse(x.slice(4)));
  assert.ok(hmt.length >= 1, "真实步骤应送达");
  for (const e of hmt) {
    if (e[0] !== "_trackEvent") continue;
    assert.equal(e.length, 4); assert.equal(e[1], "guess");
    assert.match(e[2], /^(start|b_open|b_start|b_mid|b_guess|b_final|a_link|a_final|copy_[ab]|share_[ab]|flip|save|again|same_device|swap_view|error_(empty|malformed|old_format|newer_version|art|save|render))$/);
    assert.ok(e[3] === "zh" || e[3] === "en", "语言只能是 zh/en：" + JSON.stringify(e));
  }
  assert.ok(hmt.some((e) => e[2] === "save" && e[3] === "en"), "白名单内的消息（多余字段被忽略）应只传步骤名和语言");
  assert.ok(!hmt.some((e) => JSON.stringify(e).includes("01101") || JSON.stringify(e).includes("小林") || JSON.stringify(e).includes("alice")));
  assert.deepEqual(A.log.hm.filter((m) => m.startsWith("msg ")), [], "第三方脚本连原始消息（含多余字段）都收不到");
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

/* ---------- GPT 第 2 轮独立复核（efdbe6f）指出的问题 ---------- */
test("打开结果页只建一张卡：全站语言脚本就绪时再发的 langchange（语言没变）不会把卡重建一次；真切换语言才重建", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await B.ctx.close();
  const C2 = await device();
  await C2.page.goto(link2);
  await C2.page.waitForSelector("canvas.art");
  await C2.page.waitForTimeout(1000);
  assert.equal((await stats(C2.page)).made, 1);
  await C2.page.evaluate(() => document.querySelector("button.lang").click());
  await C2.page.waitForTimeout(400);
  const s = await stats(C2.page);
  assert.equal(s.made, 2); assert.equal(s.live, 1);
  assert.deepEqual(C2.log.errors, []);
  await A.ctx.close(); await C2.ctx.close();
});

test("保存时等字体样式表：样式表晚到 2 秒，导出也要等它到了才画字；样式表加载失败时不白等", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await A.ctx.close(); await B.ctx.close();
  const S = await device({ fontCss: 2000 });
  const t0 = Date.now();
  await S.page.goto(link2, { waitUntil: "domcontentloaded" });
  await S.page.waitForSelector("canvas.art");
  await S.page.locator("button.save").click();
  await S.page.waitForSelector(".saveov img", { timeout: 15000 });
  const tImg = Date.now();
  assert.ok(S.log.fontCssAt && tImg >= S.log.fontCssAt, "导出应在字体样式表到达之后才完成");
  assert.deepEqual(S.log.errors, []);
  await S.ctx.close();
  const F = await device();                                              // 默认：外部字体全部被拦（加载失败）
  await F.page.goto(link2);
  await F.page.waitForSelector("canvas.art");
  const t1 = Date.now();
  await F.page.locator("button.save").click();
  await F.page.waitForSelector(".saveov img", { timeout: 15000 });
  assert.ok(Date.now() - t1 < 4000, "样式表失败时不应白等 6 秒，实际 " + (Date.now() - t1) + "ms（t0 " + (tImg - t0) + "ms）");
  assert.deepEqual(F.log.errors, []);
  await F.ctx.close();
});

/* ---------- GPT 第 3 轮独立复核（60d1caf）指出的问题 ---------- */
test("字体样式表等待不泄漏监听器：样式表还在加载时反复重建卡片 8 次，整页始终只有一对监听器，样式表一到全部摘掉", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await A.ctx.close(); await B.ctx.close();
  const D = await device({ fontCss: 3000, trackLinkListeners: true });
  await D.page.goto(link2, { waitUntil: "domcontentloaded" });
  await D.page.waitForSelector("canvas.art");
  for (let i = 0; i < 8; i++) { await D.page.evaluate(() => document.querySelector("button.lang").click()); await D.page.waitForTimeout(80); }
  const mid = await D.page.evaluate(() => window.__ll);
  assert.ok(mid.peak <= 2, "最多一对 load/error 监听器，实际峰值 " + mid.peak);
  await D.page.waitForFunction(() => document.querySelector('link[rel="stylesheet"][href*="fonts.googleapis"]').media === "all", null, { timeout: 8000 });
  await D.page.waitForTimeout(300);
  const end = await D.page.evaluate(() => window.__ll);
  assert.equal(end.active, 0, "样式表到达后监听器应全部摘掉");
  for (let i = 0; i < 3; i++) { await D.page.evaluate(() => document.querySelector("button.lang").click()); await D.page.waitForTimeout(80); }
  assert.equal((await D.page.evaluate(() => window.__ll)).active, 0, "样式表已到，之后建卡不再挂监听器");
  assert.equal((await stats(D.page)).live, 1);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

/* ---------- 画像页（/me/）：同一套画框与光绘 ---------- */
async function seedPortrait(ctx, mood) {
  const now = Date.now(), d = new Date(), k = d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const st = { v: 2, since: now - 864e5 * 9, profile: { mbti: [{ id: "t" + (now - 1e6), at: now - 1e6, code: "ENFJ", pct: [68, 72, 60, 61] }], attach: [], draws: {}, mood: { [k]: { v: mood, tags: [], at: now } }, notes: {} }, log: [] };
  await ctx.addInitScript((v) => { if (!sessionStorage.getItem("__seeded")) { localStorage.setItem("amber_portrait_v2", v); sessionStorage.setItem("__seeded", "1"); } }, JSON.stringify(st));
  return k;
}
test("画像：数据一变（哪怕天数没变）画就重画；画不出来时不留一个点了没反应的保存按钮", async () => {
  const D = await device();
  const k = await seedPortrait(D.ctx, 4);
  await D.page.goto(base + "/me/");
  await D.page.waitForSelector("canvas.pc");
  assert.equal(await D.page.locator("#ptitle").textContent(), "晴天里的理想主义者");
  await D.page.evaluate((day) => window.Portrait.mood(day, { v: 1, tags: [] }), k);
  await D.page.waitForFunction(() => /雨天里的/.test(document.querySelector("canvas.pc").getAttribute("aria-label")));
  assert.equal(await D.page.locator("canvas.pc").count(), 1, "只留一张画");
  assert.deepEqual(D.log.errors, []);
  const N = await device({ noCanvas: true });
  await seedPortrait(N.ctx, 4);
  await N.page.goto(base + "/me/");
  await N.page.waitForTimeout(400);
  assert.equal(await N.page.locator("#bSave").isHidden(), true, "画不出来就不显示保存");
  assert.match(await N.page.locator("#msg").textContent(), /截图/);
  assert.deepEqual(N.log.errors, []);
  await D.ctx.close(); await N.ctx.close();
});
