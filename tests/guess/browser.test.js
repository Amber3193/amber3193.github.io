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
  const log = { errors: [], external: [], scripts: [], relay: [] };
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
    if (route.request().resourceType() === "script") log.scripts.push(u);
    return route.abort();
  });
  /* 假中转站：opts.relay 是一个 Map，几台设备共用同一个 Map = 连着同一个服务器。不传 opts.relay = 中转站连不上（走上面的 abort） */
  if (opts.relay) await ctx.route(/^https:\/\/amber319-guess-relay\.netlify\.app\//, (route) => {
    const req = route.request(), url = req.url(), slot = new URL(url).pathname.replace(/^\/r\//, "");
    const cors = { "access-control-allow-origin": req.headers()["origin"] || "*" };
    log.relay.push({ method: req.method(), url, body: req.postData() });
    if (req.method() === "POST") { opts.relay.set(slot, req.postData()); return route.fulfill({ status: 204, headers: cors }); }
    const v = opts.relay.get(slot);
    return v ? route.fulfill({ status: 200, headers: cors, contentType: "text/plain", body: v }) : route.fulfill({ status: 404, headers: cors, body: "" });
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
/* 隐私边界：游戏页面一个第三方脚本都不请求（同一页面里的脚本能读到存储、变量和屏幕上的结果，藏是藏不住的） */
function noThirdParty(log) { assert.deepEqual(log.scripts, [], "游戏页面请求了第三方脚本"); }

const AG = "01101", AA = "00110", BA = "00101", BG = "11000";
const X = C.hits(AG, BA), Y = C.hits(BG, AA);   // X：小林懂阿柏；Y：阿柏懂小林

/* 页面上不再有「发回给 ta」：结果链接由链接①加上 B 的名字和作答拼出（模拟 A 拿到这一局的结果） */
function finalLink(link1) {
  const r = C.decode(link1.split("#p=")[1]); assert.ok(r.ok, "链接①应能解析");
  const p = r.p, full = { v: 2, q: p.q, id: p.id, a: p.a, ag: p.ag, aa: p.aa, n: "阿柏", bg: BG, ba: BA, round: 2, len: p.len };
  return base + "/guess/#p=" + C.encode(full);
}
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
  await B.page.fill("#nm2", "阿柏"); await B.page.getByRole("button", { name: /开始作答/ }).click();
  await answer(B.page, BA.slice(0, 2));
  await B.page.reload();
  assert.equal(await counter(B.page), "03 / 05", "B 刷新后应停在第 3 题");
  await answer(B.page, BA.slice(2));
  assert.equal(await h1(B.page), `小林 猜中了你 ${X} / 5`);
  await B.page.reload();
  assert.equal(await h1(B.page), `小林 猜中了你 ${X} / 5`, "上半场揭晓刷新后不丢");
  await B.page.getByRole("button", { name: /猜回/ }).click();
  await answer(B.page, BG.slice(0, 4));
  await B.page.reload();
  assert.equal(await counter(B.page), "05 / 05");
  await answer(B.page, BG.slice(4));
  assert.equal(await h1(B.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`);
  const link2 = finalLink(link1);
  await B.page.reload();
  assert.equal(await h1(B.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`, "总账单刷新后不丢");
  const B2 = await B.ctx.newPage();                              // 关掉再从聊天里点开①：直接回到总账单
  await B2.goto(link1);
  assert.equal(await h1(B2), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`);

  // A：打开②，直接看到自己视角的同一张总账单
  await A.page.goto(link2);
  assert.equal(await h1After(A.page, `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`);
  assert.ok(!A.page.url().includes("#"));

  for (const D of [A, B]) { assert.deepEqual(D.log.errors, []); noLeak(D.log, link1.split("#p=")[1]); noLeak(D.log, link2.split("#p=")[1]); noThirdParty(D.log); }
  await A.ctx.close(); await B.ctx.close();
});

test("同一台手机一起玩：身份和视角分开，可以切换，切换结果记住；陌生设备默认发起人视角", async () => {
  const D = await device();
  const link1 = await aCreates(D.page);
  await D.page.getByRole("button", { name: /让 ta 在这台手机上作答/ }).click();
  await D.page.fill("#nm2", "阿柏"); await D.page.getByRole("button", { name: /开始作答/ }).click();
  await answer(D.page, BA);
  await D.page.getByRole("button", { name: /猜回/ }).click();
  await answer(D.page, BG);
  assert.equal(await h1(D.page), `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`, "刚答完的人看到自己的视角");
  const link2 = finalLink(link1);
  await D.page.getByRole("button", { name: /我其实是 小林/ }).click();
  assert.equal(await h1(D.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`, "切到发起人视角，数字跟着对调");
  await D.page.reload();
  assert.equal(await h1(D.page), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`, "手动选的视角刷新后保留");
  await D.page.goto(link2);
  assert.equal(await h1After(D.page, `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`);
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
  await B.page.fill("#nm2", "阿柏"); await B.page.getByRole("button", { name: /开始作答/ }).click();
  assert.ok(await B.page.getByText("这个浏览器现在不让保存进度").isVisible());
  await answer(B.page, BA);
  await B.page.getByRole("button", { name: /猜回/ }).click();
  await answer(B.page, BG);
  const link2 = finalLink(link1);
  await A.page.goto(link2);
  assert.equal(await h1After(A.page, `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`), `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`);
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
async function playToEnd(A, B) {
  const link1 = await aCreates(A.page);
  await B.page.goto(link1);
  await B.page.fill("#nm2", "阿柏"); await B.page.getByRole("button", { name: /开始作答/ }).click();
  await answer(B.page, BA);
  await B.page.getByRole("button", { name: /猜回/ }).click();
  await answer(B.page, BG);
  await B.page.waitForSelector("canvas.art");
  return finalLink(link1);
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

test("结果卡：会动；翻到背面就停；翻回来继续；切换语言不会留下多余的画布或报错", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(800);
  const a1 = await artSig(A.page); await A.page.waitForTimeout(700);
  assert.notEqual(await artSig(A.page), a1, "正面朝上时光丝应在流动");
  await A.page.locator(".flip").click();
  await A.page.waitForTimeout(500);
  const p1 = await artSig(A.page); await A.page.waitForTimeout(700);
  assert.equal(await artSig(A.page), p1, "翻到背面后动画应停下");
  await A.page.locator(".flip").click();
  await A.page.waitForTimeout(500);
  const r1 = await artSig(A.page); await A.page.waitForTimeout(700);
  assert.notEqual(await artSig(A.page), r1, "翻回正面后应继续流动");
  await A.page.locator("button.lang").click();
  await A.page.waitForTimeout(600);
  assert.equal(await A.page.locator("canvas.art").count(), 1, "切换语言后只应有一张卡");
  assert.match(await A.page.locator("canvas.art").getAttribute("aria-label"), /Two-way tally/);
  for (const d of [A, B]) assert.deepEqual(d.log.errors, []);
  await A.ctx.close(); await B.ctx.close();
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

test("动画只有一个循环：狂点翻面 15 次后仍只有 1 个；翻面时 0 个、也不再排帧；卡片数量始终为 1", async () => {
  const { A } = await finalPage({ countRaf: true });
  assert.deepEqual((await stats(A.page)).loops, 1);
  for (let i = 0; i < 15; i++) await A.page.locator(".flip").click({ delay: 0 });   // 奇数次：停在背面
  await A.page.waitForTimeout(300);
  assert.equal((await stats(A.page)).loops, 0, "背面朝上时不应有动画循环");
  assert.equal(await rafIn(A.page, 600), 0, "背面朝上时不应再申请任何动画帧");
  await A.page.locator(".flip").click();
  await A.page.waitForTimeout(300);
  const s = await stats(A.page);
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

test("固定导出：同一种语言下，两个人、切换视角、动画放到不同秒数，保存出来的图片逐字节相同；换成英文只换卡片上的字", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art");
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
  await A.page.getByRole("button", { name: /换成我的视角/ }).click();
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(700);
  const a2 = await grab(A.page);
  assert.ok(a.startsWith("data:image/jpeg"));
  assert.equal(a.length > 50000, true);
  assert.equal(b, a, "两个人保存的图片应完全一样");
  assert.equal(a2, a, "切换视角后保存的图片应完全一样");
  for (const D of [A, B]) {                                                             // 两个人都换成英文
    await D.page.evaluate(() => document.querySelector("button.lang").click());
    await D.page.waitForFunction(() => /^Tap/.test(document.querySelector(".flip").getAttribute("aria-label")));
    await D.page.waitForSelector("canvas.art");
  }
  await A.page.waitForTimeout(900);
  const ea = await grab(A.page);
  await B.page.waitForTimeout(300);
  const eb = await grab(B.page);
  assert.equal(eb, ea, "英文界面下两个人保存的图片也应完全一样");
  assert.notEqual(ea, a, "英文卡片上的字是英文，和中文卡片不是同一张图");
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
test("减少动态效果：卡片已经停着（翻到背面）时才打开，也要换成第 0 秒的画面，与一开始就开着的设备完全一样", async () => {
  const A = await device(), B = await device();
  const link2 = await playToEnd(A, B);
  await B.ctx.close();
  await A.page.goto(link2);
  await A.page.waitForSelector("canvas.art");
  await A.page.waitForTimeout(1500);                                     // 动画已经走了一段，time ≠ 0
  await A.page.locator(".flip").click();                                  // 翻到背面：停住
  await A.page.waitForTimeout(300);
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
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await answer(D.page, AG.slice(0, 3));                                   // 这时进度写在本地存储里
  await D.page.evaluate(() => sessionStorage.setItem("__lsfail", "1"));    // 本地存储满了
  await answer(D.page, AG.slice(3, 5));                                   // 新进度只能写进标签页存储
  await D.page.reload();
  assert.equal(await counter(D.page), "06 / 10", "刷新后应接着第 6 题，而不是回到本地存储里的旧进度（第 4 题）");
  assert.equal(await D.page.getByText(/不允许保存进度/).count(), 0, "新进度确实存住了，不应提示会丢");
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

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

test("入口展品：开场页挂 1 张示例卡；开始答题后销毁归零；设备画不了画布时整块隐藏、页面照常", async () => {
  const D = await device();
  await D.page.goto(base + "/guess/");
  await D.page.waitForFunction(() => window.GuessArt && GuessArt.stats().live === 1);
  assert.ok(await D.page.locator(".exhibit canvas").isVisible());
  await D.page.getByRole("button", { name: /开始猜/ }).click();
  await D.page.waitForFunction(() => GuessArt.stats().live === 0);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
  const N = await device({ noCanvas: true });
  await N.page.goto(base + "/guess/");
  await N.page.waitForTimeout(400);
  assert.equal(await N.page.locator(".exhibit").isVisible(), false);
  await N.page.getByRole("button", { name: /开始猜/ }).click();
  assert.equal(await counter(N.page), "01 / 10");
  assert.deepEqual(N.log.errors, []);
  await N.ctx.close();
});


/* ---------- 结果自动回传 ---------- */
const RELAY_RE = /^https:\/\/amber319-guess-relay\.netlify\.app\/r\/[A-Za-z0-9_-]{43}$/;
const TALLY_A = `你懂 阿柏 ${X}/5 · 阿柏 懂你 ${Y}/5`, TALLY_B = `你懂 小林 ${Y}/5 · 小林 懂你 ${X}/5`;
const waitH1 = (page, want, timeout = 20000) => page.waitForFunction((w) => { const e = document.querySelector("h1.t"); return !!e && e.textContent === w; }, want, { timeout });
const sendNote = (page) => page.evaluate(() => { const e = document.querySelector(".sendnote"); return e ? e.textContent : null; });
const waitNote = (page, re) => page.waitForFunction((src) => { const e = document.querySelector(".sendnote"); return !!e && new RegExp(src).test(e.textContent); }, re.source, { timeout: 20000 });
async function bPlays(B, link1) {
  await B.page.goto(link1);
  await B.page.fill("#nm2", "阿柏"); await B.page.getByRole("button", { name: /开始作答/ }).click();
  await answer(B.page, BA);
  await B.page.getByRole("button", { name: /猜回/ }).click();
  await answer(B.page, BG);
  await B.page.waitForSelector("canvas.art");
}
/* 发往中转站的每个请求：地址只有存放位置，地址和内容里都找不到钥匙、链接数据 */
function relayOpaque(log, secrets) {
  for (const r of log.relay) {
    assert.match(r.url, RELAY_RE, "中转站请求的地址只能是 /r/<存放位置>");
    const blob = r.url + " " + (r.body || "");
    for (const sec of secrets) assert.ok(!blob.includes(sec), "发给中转站的内容里出现了不该有的数据");
  }
}

test("自动回传：B 答完，A 停在「发给 ta」那一页什么都不用做，页面自己变成结果；中转站只拿到密文", async () => {
  const relay = new Map();
  const A = await device({ relay }), B = await device({ relay });
  const link1 = await aCreates(A.page), raw1 = link1.split("#p=")[1], p1 = C.decode(raw1).p;
  assert.match(p1.k, /^[A-Za-z0-9_-]{22}$/, "新生成的链接应带回传钥匙");
  assert.match(await A.page.locator(".autoback").textContent(), /自动出现在这一页/);
  assert.match(await A.page.locator(".shareblk p.muted").textContent(), /加密传回给你/, "发起人发出去之前就知道结果会加密回传");

  await B.page.goto(link1);
  assert.match(await B.page.locator("section.blk p.muted").last().textContent(), /加密传给 小林/, "作答人开始之前就知道结果会加密传给对方");
  await bPlays(B, link1);
  assert.equal(await h1(B.page), TALLY_B, "B 照常当场看到总账单");
  await waitNote(B.page, /已自动传给 小林/);

  assert.equal(relay.size, 1, "中转站应该正好存了一份");
  const [slot, body] = [...relay.entries()][0];
  assert.equal(slot, await C.relaySlot(p1.k));
  const raw2 = await C.unseal(p1.k, body), m = C.matchReturn(p1, raw2);
  assert.ok(m, "密文用链接里的钥匙解开，就是这一局的第二程");
  assert.equal(m.ba, BA); assert.equal(m.bg, BG); assert.equal(m.n, "阿柏");

  await waitH1(A.page, TALLY_A);                                 // A 没有任何操作
  assert.equal(await A.page.locator(".cmp li").count(), 5, "A 看到 5 道题的逐题对照");
  await A.page.reload();
  assert.equal(await h1(A.page), TALLY_A, "刷新后还在结果页");

  assert.equal(B.log.relay.filter((r) => r.method === "POST").length, 1, "B 只上传一次");
  assert.equal(A.log.relay.filter((r) => r.method === "POST").length, 0, "A 不上传任何东西");
  await B.page.reload();
  await B.page.waitForSelector("canvas.art");
  assert.match(await sendNote(B.page), /已自动传给 小林/);
  assert.equal(B.log.relay.filter((r) => r.method === "POST").length, 1, "B 刷新后不重复上传");
  for (const D of [A, B]) {
    assert.deepEqual(D.log.errors, []);
    relayOpaque(D.log, [p1.k, raw1.slice(0, 24), raw1.slice(-24), raw2.slice(0, 24), raw2.slice(-24), "小林", "阿柏", encodeURIComponent("阿柏")]);
    noLeak(D.log, raw1); noLeak(D.log, raw2); noThirdParty(D.log);
  }
  await A.ctx.close(); await B.ctx.close();
});

test("自动回传：A 关掉页面，之后再点开自己发的那条链接，直接看到结果", async () => {
  const relay = new Map();
  const A = await device({ relay }), B = await device({ relay });
  const link1 = await aCreates(A.page);
  await A.page.close();
  await bPlays(B, link1);
  await waitNote(B.page, /已自动传给 小林/);
  const A2 = await A.ctx.newPage();
  const errs = []; A2.on("pageerror", (e) => errs.push(String(e)));
  await A2.goto(link1);
  await waitH1(A2, TALLY_A, 8000);
  assert.ok(!A2.url().includes("#"));
  assert.deepEqual(errs, []);
  await A.ctx.close(); await B.ctx.close();
});

test("中转站连不上：B 的结果页照常、如实说没传成；手动「发回给 ta」的链接 A 一点就看到结果；A 的等待页不报错", async () => {
  const A = await device(), B = await device();                 // 不给 relay = 请求全部失败
  const link1 = await aCreates(A.page), raw1 = link1.split("#p=")[1];
  await bPlays(B, link1);
  assert.equal(await h1(B.page), TALLY_B, "传不上不影响 B 看结果");
  await waitNote(B.page, /没能自动传给 小林/);
  await B.page.waitForTimeout(5500);                             // 等自动重试那一次也失败
  assert.match(await sendNote(B.page), /没能自动传给 小林/);
  assert.ok(await B.page.getByRole("button", { name: /复制，发回给 ta/ }).isVisible());
  const link2 = await linkFrom(B.page);
  assert.equal(await h1(A.page), "发给 ta", "A 的页面停在原地");
  await A.page.goto(link2);
  assert.equal(await h1After(A.page, TALLY_A), TALLY_A);
  for (const D of [A, B]) { assert.deepEqual(D.log.errors, []); noLeak(D.log, raw1); noLeak(D.log, link2.split("#p=")[1]); noThirdParty(D.log); }
  for (const u of A.log.external.concat(B.log.external)) if (/netlify/.test(u)) assert.match(u, RELAY_RE);
  await A.ctx.close(); await B.ctx.close();
});

test("没有钥匙的旧链接：照常能玩，完全不联系中转站，说明文字不说结果会传回去", async () => {
  const relay = new Map();
  const B = await device({ relay });
  const link1 = base + "/guess/#p=" + C.encode({ q: 1, id: "abcd2345", a: "小林", ag: AG, aa: AA });
  await B.page.goto(link1);
  assert.doesNotMatch(await B.page.locator("section.blk p.muted").last().textContent(), /也会看到结果/);
  await bPlays(B, link1);
  assert.equal(await h1(B.page), TALLY_B);
  await B.page.waitForTimeout(800);
  assert.equal(await sendNote(B.page), null, "旧链接没有自动回传，也就不显示回传状态");
  assert.ok(await B.page.getByRole("button", { name: /复制，发回给 ta/ }).isVisible(), "手动发回的按钮还在");
  assert.equal(relay.size, 0); assert.deepEqual(B.log.relay, []);
  assert.deepEqual(B.log.external.filter((u) => /netlify/.test(u)), []);
  assert.deepEqual(B.log.errors, []);
  await B.ctx.close();
});

test("同一台手机一起玩：发起人就在这台手机上，不上传", async () => {
  const relay = new Map();
  const D = await device({ relay });
  await aCreates(D.page);
  await D.page.getByRole("button", { name: /让 ta 在这台手机上作答/ }).click();
  assert.doesNotMatch(await D.page.locator("section.blk p.muted").last().textContent(), /也会看到结果/);
  await D.page.fill("#nm2", "阿柏"); await D.page.getByRole("button", { name: /开始作答/ }).click();
  await answer(D.page, BA);
  await D.page.getByRole("button", { name: /猜回/ }).click();
  await answer(D.page, BG);
  await D.page.waitForSelector("canvas.art");
  await D.page.waitForTimeout(800);
  assert.equal(await h1(D.page), TALLY_B);
  assert.equal(await sendNote(D.page), null);
  assert.equal(relay.size, 0);
  assert.equal(D.log.relay.filter((r) => r.method === "POST").length, 0);
  assert.deepEqual(D.log.errors, []);
  await D.ctx.close();
});

test("中转站上放的是垃圾、别的局、被改过的结果：A 的页面一律不动、不报错", async () => {
  const relay = new Map();
  const A = await device({ relay });
  const link1 = await aCreates(A.page), p1 = C.decode(link1.split("#p=")[1]).p, slot = await C.relaySlot(p1.k);
  const other = C.encode({ q: 1, id: "zzzz2345", a: "小林", ag: p1.ag, aa: p1.aa, n: "阿柏", bg: BG, ba: BA, k: p1.k });
  const changed = C.encode({ q: 1, id: p1.id, a: "小林", ag: p1.ag, aa: "11111" === p1.aa ? "00000" : "11111", n: "阿柏", bg: BG, ba: BA, k: p1.k });
  const good = await C.seal(p1.k, C.encode({ q: 1, id: p1.id, a: "小林", ag: p1.ag, aa: p1.aa, n: "阿柏", bg: BG, ba: BA, k: p1.k }));
  const wrongKey = await C.seal(C.newKey(), C.encode({ q: 1, id: p1.id, a: "小林", ag: p1.ag, aa: p1.aa, n: "阿柏", bg: BG, ba: BA }));
  for (const junk of ["hello", "A".repeat(3000), "<script>alert(1)</script>", await C.seal(p1.k, "not a link"), await C.seal(p1.k, other), await C.seal(p1.k, changed), wrongKey, good.slice(0, -2) + "AA"]) {
    relay.set(slot, junk);
    const n = A.log.relay.length, P = await A.ctx.newPage();     // 每次新开一页 = 重新点开自己发的链接，一打开就会去看一眼
    P.on("pageerror", (e) => A.log.errors.push(String(e)));
    await P.goto(link1);
    for (let i = 0; i < 60 && A.log.relay.length === n; i++) await P.waitForTimeout(50);
    assert.ok(A.log.relay.length > n, "A 的等待页应该去中转站看过");
    await P.waitForTimeout(300);
    assert.equal(await h1(P), "等 ta 来答", "不认的内容不能把页面换成结果页");
    await P.close();
  }
  relay.set(slot, good);                                        // 对照：换成真的，就认
  const G = await A.ctx.newPage();
  G.on("pageerror", (e) => A.log.errors.push(String(e)));
  await G.goto(link1);
  await waitH1(G, TALLY_A, 8000);
  assert.deepEqual(A.log.errors, []);
  await A.ctx.close();
});

test("自动回传的文字：英文界面、手机宽度 390 下都完整显示，不撑破页面", async () => {
  const relay = new Map();
  const A = await device({ relay }), B = await device({ relay });
  for (const D of [A, B]) await D.page.setViewportSize({ width: 390, height: 844 });
  const link1 = await aCreates(A.page);
  const wide = (page) => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  assert.ok(await wide(A.page) <= 0, "发起人页面不应出现横向滚动");
  const en1 = link1.replace("/guess/#", "/guess/?lang=en#");
  await B.page.goto(en1);
  assert.match(await B.page.locator("section.blk p.muted").last().textContent(), /sent to 小林 encrypted/);
  await B.page.fill("#nm2", "Bo"); await B.page.getByRole("button", { name: /Start/ }).click();
  await answer(B.page, BA);
  await B.page.getByRole("button", { name: /Guess 小林 back/ }).click();
  await answer(B.page, BG);
  await B.page.waitForSelector("canvas.art");
  await waitNote(B.page, /Sent to 小林 automatically/);
  assert.ok(await B.page.getByRole("heading", { name: "Let 小林 see it too" }).isVisible());
  assert.ok(await wide(B.page) <= 0, "作答人结果页不应出现横向滚动");
  await waitH1(A.page, `你懂 Bo ${X}/5 · Bo 懂你 ${Y}/5`);
  assert.ok(await wide(A.page) <= 0);
  for (const D of [A, B]) assert.deepEqual(D.log.errors, []);
  await A.ctx.close(); await B.ctx.close();
});

/* ---------- 英文界面里不能剩中文 ---------- */
test("英文界面：从开始页到结果页，页面文字、无障碍说明、卡片上的字都没有中文（只有切换语言的「中文」按钮例外）；中文界面的卡片文字不变", async () => {
  const hook = (D) => D.ctx.addInitScript(() => {                                        // 记下每次画卡片时交给画布的文字
    window.__cardTexts = [];
    const t = setInterval(() => {
      if (!window.GuessArt || window.GuessArt.__h) return;
      const Card = window.GuessArt.Card;
      window.GuessArt.Card = function (cv, m, texts, o) { window.__cardTexts.push(texts); return new Card(cv, m, texts, o); };
      window.GuessArt.Card.prototype = Card.prototype; window.GuessArt.__h = true; clearInterval(t);
    }, 1);
  });
  const chinese = (page) => page.evaluate(() => {
    const re = /[㐀-鿿　-〿＀-￯]/, hits = [];
    const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = w.nextNode());) {
      const el = n.parentElement;
      if (!el || el.closest("script,style,[hidden],button.lang")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      if (re.test(n.nodeValue)) hits.push("文字：" + n.nodeValue.trim().slice(0, 40));
    }
    for (const el of document.body.querySelectorAll("[aria-label],[placeholder],[title],[alt]")) {
      if (el.closest("button.lang")) continue;
      for (const a of ["aria-label", "placeholder", "title", "alt"]) { const v = el.getAttribute(a); if (v && re.test(v)) hits.push(a + "：" + v.slice(0, 40)); }
    }
    for (const t of window.__cardTexts || []) for (const k in t) if (re.test(String(t[k]))) hits.push("卡片 " + k + "：" + t[k]);
    return hits;
  });
  const A = await device(), B = await device();
  await hook(A); await hook(B);
  await A.page.goto(base + "/guess/?lang=en");
  await A.page.waitForFunction(() => (window.__cardTexts || []).length > 0);
  assert.deepEqual(await chinese(A.page), [], "开始页");
  const start = await A.page.evaluate(() => window.__cardTexts[0]);
  assert.equal(start.title, "Guess Me"); assert.equal(start.who, "You & Them"); assert.equal(start.s1l, "You → Them"); assert.equal(start.s2l, "Them → You");
  await A.page.fill("#nm", "Amber");
  await A.page.getByRole("button", { name: /Start guessing/ }).click();
  assert.deepEqual(await chinese(A.page), [], "答题页");
  await answer(A.page, AG + AA);
  assert.deepEqual(await chinese(A.page), [], "发链接页");
  const link1 = await linkFrom(A.page);
  assert.ok(link1.includes("?lang=en"), "英文界面发出去的链接带着英文");
  await B.page.goto(link1);
  assert.deepEqual(await chinese(B.page), [], "作答人开始页");
  await B.page.fill("#nm2", "Bo"); await B.page.getByRole("button", { name: /^Start/ }).click();
  await answer(B.page, BA);
  assert.deepEqual(await chinese(B.page), [], "上半场揭晓");
  await B.page.getByRole("button", { name: /Guess Amber back/ }).click();
  await answer(B.page, BG);
  await B.page.waitForSelector("canvas.art");
  assert.deepEqual(await chinese(B.page), [], "结果页");
  const fin = await B.page.evaluate(() => window.__cardTexts[window.__cardTexts.length - 1]);
  assert.equal(fin.who, "Amber & Bo"); assert.equal(fin.topR, "JUST FOR FUN"); assert.equal(fin.kn, "KNOWS");
  await B.page.locator(".flip").first().click();
  assert.deepEqual(await chinese(B.page), [], "卡片背面");

  const Z = await device(); await hook(Z);                                               // 中文界面：卡片文字和原来一模一样
  await Z.page.goto(base + "/guess/");
  await Z.page.waitForFunction(() => (window.__cardTexts || []).length > 0);
  assert.deepEqual(await Z.page.evaluate(() => window.__cardTexts[0]), {
    topL: "AMBER — ROOM 02", topR: "趣味小游戏 · JUST FOR FUN", who: "你 & TA", title: "我猜你怎么选", en: "Guess Me",
    med1: "光，十个选择，两个人。", med2: "Light, ten choices, two people.", kn: "懂 · KNOWS",
    s1: "?/5", s1l: "你 → TA", s2: "?/5", s2l: "TA → 你", edL: "ROOM 02 / ∞", edR: "AMBER319.COM/GUESS"
  });
  assert.equal(await Z.page.locator("header.hero p.en").textContent(), "Guess Me", "中文界面标题下的英文名照旧");
  for (const D of [A, B, Z]) { assert.deepEqual(D.log.errors, []); await D.ctx.close(); }
});
