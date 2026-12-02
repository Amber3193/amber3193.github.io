/* 画像页（/me/）真浏览器测试：标题只说数据撑得住的话、数据一变画就重画、画不出来时不留没反应的按钮
 * 运行：PLAYWRIGHT_MODULE=/绝对路径/node_modules/playwright node --test tests/portrait-browser.test.js */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const http = require("node:http");
const fs = require("node:fs");
const path = require("node:path");

let pw = null;
for (const m of [process.env.PLAYWRIGHT_MODULE, "playwright"].filter(Boolean)) { try { pw = require(m); break; } catch (e) {} }
if (!pw) { test("画像浏览器测试", { skip: "没找到 playwright。请设置 PLAYWRIGHT_MODULE" }, () => {}); return; }

const ROOT = path.resolve(__dirname, "..");
const TYPES = { ".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css", ".jpg": "image/jpeg", ".png": "image/png" };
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

async function device(opts = {}) {
  const ctx = await browser.newContext({ locale: "zh-CN" });
  if (opts.noCanvas) await ctx.addInitScript(() => { HTMLCanvasElement.prototype.getContext = function () { return null; }; });
  await ctx.route(/^https?:\/\/(?!127\.0\.0\.1)/, (r) => r.abort());
  const page = await ctx.newPage(), log = { errors: [] };
  page.on("pageerror", (e) => log.errors.push(String(e)));
  return { ctx, page, log };
}
async function seed(ctx, mood, days) {
  const now = Date.now(), key = (d) => d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0");
  const moods = {}; for (let i = 0; i < days; i++) { const d = new Date(now - i * 864e5); moods[key(d)] = { v: mood, tags: [], at: now - i * 864e5 }; }
  const st = { v: 2, since: now - 864e5 * 9, profile: { mbti: [{ id: "t" + (now - 1e6), at: now - 1e6, code: "ENFJ", pct: [68, 28, 40, 61] }], attach: [], draws: {}, mood: moods, notes: {} }, log: [] };
  await ctx.addInitScript((v) => { if (!sessionStorage.getItem("__seeded")) { localStorage.setItem("amber_portrait_v2", v); sessionStorage.setItem("__seeded", "1"); } }, JSON.stringify(st));
  return key(new Date(now));
}

test("画像：数据不够不起名；够了按平均天气和清楚的维度起名，每句有依据；数据一变画就重画", async () => {
  const F = await device();
  await seed(F.ctx, 4, 1);
  await F.page.goto(base + "/me/");
  await F.page.waitForSelector("canvas.pc");
  assert.equal(await F.page.locator("#ptitle").textContent(), "还在显影", "只有 1 天心情：不起名");
  assert.match(await F.page.locator("#seen").textContent(), /再记 6 天心情/);
  const D = await device();
  const k = await seed(D.ctx, 4, 7);
  await D.page.goto(base + "/me/");
  await D.page.waitForSelector("canvas.pc");
  assert.equal(await D.page.locator("#ptitle").textContent(), "常在晴天里的理想主义者");
  assert.match(await D.page.locator("#seen").textContent(), /依据：你 7 天的心情记录/);
  await D.page.evaluate((day) => { window.Portrait.mood(day, { v: 1, tags: [] }); [1, 2].forEach((i) => window.Portrait.mood(window.Portrait.day(new Date(Date.now() - i * 864e5)), { v: 1, tags: [] })); }, k);
  await D.page.waitForFunction(() => /多半是晴天的/.test(document.querySelector("canvas.pc").getAttribute("aria-label")));   // 4/7 天是晴：过半但不到七成 →「多半」
  assert.equal(await D.page.locator("canvas.pc").count(), 1, "只留一张画");
  for (const x of [F, D]) { assert.deepEqual(x.log.errors, []); await x.ctx.close(); }
});

test("画像：靠近 50% 的维度不拿来起名", async () => {
  const D = await device();
  const now = Date.now(), moods = {};
  for (let i = 0; i < 7; i++) { const d = new Date(now - i * 864e5); moods[d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")] = { v: 3, tags: [], at: now - i * 864e5 }; }
  const st = { v: 2, since: now - 1e9, profile: { mbti: [{ id: "t" + (now - 1e6), at: now - 1e6, code: "ENFJ", pct: [68, 47, 40, 61] }], attach: [], draws: {}, mood: moods, notes: {} }, log: [] };
  await D.ctx.addInitScript((v) => localStorage.setItem("amber_portrait_v2", v), JSON.stringify(st));
  await D.page.goto(base + "/me/");
  await D.page.waitForSelector("canvas.pc");
  assert.equal(await D.page.locator("#ptitle").textContent(), "常在云下的人", "实感/直觉 53% 几乎各半：不说是理想主义者");
  assert.match(await D.page.locator("#seen").textContent(), /两边都有/);
  assert.deepEqual(D.log.errors, []); await D.ctx.close();
});

test("画像：最常见的天气不到一半就不拿天气起名；旧记录没有百分比时不评人格；依恋只报分数", async () => {
  const D = await device();
  const now = Date.now(), moods = {}, vs = [2, 2, 2, 4, 4, 4, 5];
  vs.forEach((v, i) => { const d = new Date(now - i * 864e5); moods[d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")] = { v, tags: [], at: now - i * 864e5 }; });
  const st = { v: 2, since: now - 1e9, profile: { mbti: [{ id: "t" + (now - 1e6), at: now - 1e6, code: "ENFJ", pct: [50, 50, 50, 50] }], attach: [{ id: "t" + (now - 2e6), at: now - 2e6, type: "TYPE-01", anx: 20, avo: 20 }], draws: {}, mood: moods, notes: {} }, log: [] };
  await D.ctx.addInitScript((v) => localStorage.setItem("amber_portrait_v2", v), JSON.stringify(st));
  await D.page.goto(base + "/me/");
  await D.page.waitForSelector("canvas.pc");
  assert.equal(await D.page.locator("#ptitle").textContent(), "天气多变的人", "晴 3/7 不到一半；百分比全是 50 = 不知道");
  const seen = await D.page.locator("#seen").textContent();
  assert.doesNotMatch(seen, /两边都有|明显偏向/, "没有百分比就不评人格");
  assert.doesNotMatch(seen, /安心|受伤|退一步/, "依恋只报分数和含义");
  assert.match(seen, /「雾」和「晴」一样多，各 3 天/, "一样多就都说出来，不偷偷挑一个");
  assert.deepEqual(D.log.errors, []); await D.ctx.close();
});

test("画像：画不出来时不留一个点了没反应的保存按钮", async () => {
  const N = await device({ noCanvas: true });
  await seed(N.ctx, 4, 7);
  await N.page.goto(base + "/me/");
  await N.page.waitForTimeout(400);
  assert.equal(await N.page.locator("#bSave").isHidden(), true);
  assert.match(await N.page.locator("#msg").textContent(), /截图/);
  assert.deepEqual(N.log.errors, []); await N.ctx.close();
});

test("画像（GPT 第 2 轮）：正好一半不算「多半」；七成但起伏大不说「常」；一样多的天气在概览里也都写出来", async () => {
  async function title(vs) {
    const D = await device(), now = Date.now(), moods = {};
    vs.forEach((v, i) => { const d = new Date(now - i * 864e5); moods[d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0")] = { v, tags: [], at: now - i * 864e5 }; });
    await D.ctx.addInitScript((v) => localStorage.setItem("amber_portrait_v2", v), JSON.stringify({ v: 2, since: now - 1e9, profile: { mbti: [], attach: [], draws: {}, mood: moods, notes: {} }, log: [] }));
    await D.page.goto(base + "/me/"); await D.page.waitForSelector("canvas.pc");
    const t = await D.page.locator("#ptitle").textContent(), f = await D.page.locator("#facts").textContent();
    assert.deepEqual(D.log.errors, []); await D.ctx.close();
    return { t, f };
  }
  assert.equal((await title([4, 4, 4, 4, 2, 2, 3, 3])).t, "天气多变的人");
  assert.equal((await title([1, 1, 1, 1, 1, 1, 1, 5, 5, 5])).t, "多半在雨里的人");
  assert.match((await title([2, 2, 2, 4, 4, 4, 5])).f, /一样多：雾、晴（各 3 天）/);
});
