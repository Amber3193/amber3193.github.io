// 星盘与每日运势：算得准、文字齐、不空泛。跑：node --test tests/star.test.mjs
import test from "node:test"; import assert from "node:assert"; import { createRequire } from "node:module"; import { readFileSync } from "node:fs";
const r = createRequire(import.meta.url), S = r("../assets/star-core.js"), D = r("../assets/star-data.js");
const deg = (s, d, m) => s * 30 + d + m / 60, near = (a, b, t, w) => assert.ok(S.diff(a, b) <= t, `${w}: ${a} ≠ ${b}`);
test("爱因斯坦的公开星盘（Astrotheme / Astro-Databank，1879-03-14 11:30 乌尔姆地方时）对得上", () => {
  const t = new Date(Date.UTC(1879, 2, 14, 10, 50)), p = S.sky(t), h = S.houses(t, 48.4, 10), tol = 2 / 60;
  near(p.Sun.lon, deg(11, 23, 30), tol, "太阳"); near(p.Moon.lon, deg(8, 14, 32), tol, "月亮"); near(p.Mercury.lon, deg(0, 3, 9), tol, "水星");
  near(h.asc, deg(3, 11, 38), tol, "上升"); near(h.mc, deg(11, 12, 50), tol, "天顶"); near(h.cusps[1], deg(3, 28, 37), tol, "第 2 宫"); near(h.cusps[2], deg(4, 17, 48), tol, "第 3 宫");
});
test("2026 年 12 月的公开天象对得上：满月 12-24 01:29 UTC 巨蟹 2°14′", () => {
  const e = S.events(new Date(2026, 11, 18), 12).find(x => x.k === "full"); assert.ok(Math.abs(e.t - Date.UTC(2026, 11, 24, 1, 29)) < 12e4); near(S.lon("Moon", e.t), deg(3, 2, 14), 2 / 60, "满月");
});
test("时区：中国 1986–1991 夏令时、韩国 1988 夏令时都算进去", () => {
  assert.equal(S.toUTC(1990, 7, 1, 12, 0, "Asia/Shanghai").toISOString(), "1990-07-01T03:00:00.000Z"); assert.equal(S.toUTC(1995, 7, 1, 12, 0, "Asia/Shanghai").toISOString(), "1995-07-01T04:00:00.000Z"); assert.equal(S.toUTC(1988, 7, 1, 12, 0, "Asia/Seoul").toISOString(), "1988-07-01T02:00:00.000Z"); assert.ok(S.isDST(1990, 7, 1, 12, 0, "Asia/Shanghai"));
});
test("宫位：四个角相对，每颗星都落进一个宫；高纬度和赤道、南半球都不出错", () => {
  for (const lat of [-70, -54, -33, 0, 1.3, 30, 48, 60, 65.9, 69]) for (let h = 0; h < 24; h += 3) { const c = S.chart({ y: 1997, m: 6, d: 9, h, i: 20, tz: "UTC", lat, lng: 20 }); c.h.cusps.forEach((x, i) => { assert.ok(isFinite(x)); near(x + 180, c.h.cusps[(i + 6) % 12], 1e-6, "对宫"); }); let s = 0; c.h.cusps.forEach((x, i) => s += S.norm(c.h.cusps[(i + 1) % 12] - x)); assert.ok(Math.abs(s - 360) < 1e-6, `${lat} ${h} ${s}`); for (const p of S.P) assert.ok(c.pos[p].house >= 1 && c.pos[p].house <= 12); }
});
test("不知道时间：不给上升和宫位；月亮换座的那天要说明", () => { let n = 0; for (let d = 1; d <= 28; d++) { const c = S.chart({ y: 1998, m: 2, d, h: null, i: null, tz: "Asia/Shanghai", lat: 0, lng: 0 }); assert.equal(c.h, null); assert.ok(!c.pos.Moon.house); if (c.moon2) n++; } assert.ok(n >= 9 && n <= 14); });
test("文字：中英文都有，没有英文里混中文，没有吓人或禁用的词", () => {
  const all = []; (function w(x) { if (Array.isArray(x) && x.length === 2 && x.every(y => typeof y === "string")) all.push(x); else if (x && typeof x === "object") Object.values(x).forEach(w); })(D);
  assert.ok(all.length > 480, all.length); for (const [z, e] of all) { assert.ok(z && e); assert.ok(!/[\u3400-\u9fff]/.test(e), e); assert.ok(!/免费|必须|千万|灾|死|病|破财|克夫|倒霉/.test(z), z); assert.ok(!/\b(free|must|disaster|illness)\b/i.test(e) || /keep it free|free, looking/.test(e), e); }
  for (const k in D.IN) assert.equal(D.IN[k].length, 12, k); for (const k in D.PH) assert.equal(D.PH[k].length, 11, k); assert.equal(Object.keys(D.AS).length, 21);
});
test("运势：同一天同一个人固定；分数有高有低；半年里不会连着两天说一样的话", () => {
  const me = S.chart({ y: 1998, m: 3, d: 19, h: 8, i: 30, tz: "Asia/Shanghai", lat: 30.67, lng: 104.06 }), d0 = new Date(2026, 11, 18), v = [];
  for (const w of [{ chart: me }, ...Array.from({ length: 12 }, (_, sign) => ({ sign }))]) { let last = {}; for (let n = 0; n < 180; n++) { const d = S.addDays(d0, n), a = S.daily(d, w); if (n < 3) assert.deepEqual(a.score, S.daily(d, w).score); const k = (Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + a.sign) % 2; for (const x of S.AREA) { v.push(a.score[x]); assert.ok(a.score[x] >= 54 && a.score[x] <= 96); const f = a.why[x], g = a.score[x] >= 75, p = f && D.T[x][f.p] && (f.v > 0) === g ? f.p : x === "work" ? "Sun" : "Moon", s = D.T[x][p][g ? 0 : 1][k][0]; assert.notEqual(s, last[x]); last[x] = s; } } }
  v.sort((a, b) => a - b); assert.ok(v[v.length * .9 | 0] - v[v.length * .1 | 0] >= 14);
});
test("城市：都有坐标和浏览器认得的时区；中国一律用北京时间", () => {
  globalThis.window = {}; new Function("window", readFileSync(new URL("../assets/star-city.js", import.meta.url), "utf8"))(globalThis.window); const C = window.StarCity; C.tz.forEach(z => new Intl.DateTimeFormat("en", { timeZone: z }));
  const cn = C.cn.split(";").map(x => x.split(",")), w = C.w.split(";").map(x => x.split("|")); assert.ok(cn.length > 2000 && w.length > 2500); cn.forEach(x => assert.ok(+x[1] > 3 && +x[1] < 54 && +x[2] > 73 && +x[2] < 136, x[0])); w.forEach(x => { assert.ok(Math.abs(x[3]) <= 90 && Math.abs(x[4]) <= 180); if (x[1] === "CN") assert.equal(C.tz[x[5]], "Asia/Shanghai"); });
  for (const n of ["首尔", "水原", "大邱", "东京", "香港", "台北", "纽约", "伦敦"]) assert.equal(w.filter(x => x[6] === n).length, 1, n);
});
