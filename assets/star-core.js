/*! 星盘与每日运势 · 计算（不碰页面，浏览器和 node 都能用）
 * 行星位置：Astronomy Engine（MIT，Don Cross；VSOP87 + NOVAS，误差 1 角分以内），回归黄道、当日真春分点。
 * 宫位：普拉西德制；纬度超过 66° 时算不出来，改用整宫制。时区：浏览器自带的 IANA 历史时区（含 1986–1991 年中国夏令时）。 */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(require("./astronomy.min.js")); else root.StarCore = make(root.Astronomy); })(typeof self !== "undefined" ? self : this, function (A) {
  "use strict";
  var RAD = Math.PI / 180, DAY = 864e5;
  var P = ["Sun", "Moon", "Mercury", "Venus", "Mars", "Jupiter", "Saturn", "Uranus", "Neptune", "Pluto"];
  var ASP = [[0, "conj"], [60, "sext"], [90, "squa"], [120, "trin"], [180, "oppo"]];
  function norm(x) { x %= 360; return x < 0 ? x + 360 : x; }
  function diff(a, b) { var d = Math.abs(norm(a - b)); return d > 180 ? 360 - d : d; }
  function sd(a, b) { return norm(a - b + 180) - 180; }   // 带方向的差，-180..180
  function lon(body, date) { var t = A.MakeTime(date); return body === "Sun" ? A.SunPosition(t).elon : A.Ecliptic(A.GeoVector(body, t, true)).elon; }
  function sky(date) { var o = {}; P.forEach(function (p) { var l = lon(p, date), v = sd(lon(p, new Date(+date + DAY / 4)), lon(p, new Date(+date - DAY / 4))) * 2; o[p] = { lon: l, sign: Math.floor(l / 30), deg: l % 30, speed: v, retro: v < 0 }; }); return o; }

  /* 当地钟表时间 → 世界时。夏令时开始那天不存在的一小时顺延 */
  var FM = {};
  function offset(tz, ms) {
    var f = FM[tz] || (FM[tz] = new Intl.DateTimeFormat("en-US", { timeZone: tz, hourCycle: "h23", era: "short", year: "numeric", month: "numeric", day: "numeric", hour: "numeric", minute: "numeric", second: "numeric" })), o = {};
    f.formatToParts(new Date(ms)).forEach(function (x) { o[x.type] = x.value; });
    return utc(+o.year, +o.month, +o.day, +o.hour % 24, +o.minute, +o.second) - Math.floor(ms / 1000) * 1000;
  }
  function utc(y, m, d, h, i, s) { var t = new Date(0); t.setUTCFullYear(y, m - 1, d); t.setUTCHours(h, i, s || 0, 0); return +t; }
  function toUTC(y, m, d, h, i, tz) { var w = utc(y, m, d, h, i), a = w - offset(tz, w - 12 * 36e5), b = w - offset(tz, a), c = w - offset(tz, b); return new Date(b === c ? b : Math.max(b, c)); }
  function isDST(y, m, d, h, i, tz) { var at = +toUTC(y, m, d, h, i, tz), o = offset(tz, at), j = offset(tz, utc(y, 1, 5, 0, 0)), k = offset(tz, utc(y, 7, 5, 0, 0)); return j !== k && o === Math.max(j, k) && o - Math.min(j, k) === 36e5; }

  function houses(date, lat, lng) {
    var t = A.MakeTime(date), ramc = norm(A.SiderealTime(t) * 15 + lng), e = A.e_tilt(t).tobl * RAD, f = lat * RAD, r = ramc * RAD;
    var mc = norm(Math.atan2(Math.sin(r), Math.cos(r) * Math.cos(e)) / RAD);
    var asc = norm(Math.atan2(Math.cos(r), -(Math.sin(r) * Math.cos(e) + Math.tan(f) * Math.sin(e))) / RAD);
    if (Math.abs(lat) > 66) { var s0 = Math.floor(asc / 30) * 30, w = []; for (var i = 0; i < 12; i++) w.push(norm(s0 + i * 30)); return { asc: asc, mc: mc, cusps: w, system: "whole" }; }
    function cusp(off, frac, night) {   // 半日弧按比例切分，反复迭代到不动
      var ra = norm(ramc + off), l = 0;
      for (var n = 0; n < 60; n++) { var dec = Math.asin(Math.sin(e) * Math.sin(l = Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(e)))), ad = Math.asin(Math.max(-1, Math.min(1, Math.tan(f) * Math.tan(dec)))) / RAD, nx = norm(night ? ramc + 180 - (90 - ad) * frac : ramc + (90 + ad) * frac); if (Math.abs(sd(nx, ra)) < 1e-9) break; ra = nx; }
      return norm(Math.atan2(Math.sin(ra * RAD), Math.cos(ra * RAD) * Math.cos(e)) / RAD);
    }
    var c11 = cusp(30, 1 / 3), c12 = cusp(60, 2 / 3), c2 = cusp(120, 2 / 3, true), c3 = cusp(150, 1 / 3, true), o = function (x) { return norm(x + 180); };
    return { asc: asc, mc: mc, cusps: [asc, c2, c3, o(mc), o(c11), o(c12), o(asc), o(c2), o(c3), mc, c11, c12], system: "placidus" };
  }
  function houseOf(l, cusps) { for (var i = 0; i < 12; i++) if (norm(l - cusps[i]) < norm(cusps[(i + 1) % 12] - cusps[i])) return i + 1; return 1; }

  /* 本命相位容许度：合冲拱 8°、刑 7°、六合 5°；有日月时各加 2°（六合加 1°） */
  function aspects(pos) {
    var out = [];
    for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) { var a = P[i], b = P[j]; if (i > 6) continue; var d = diff(pos[a].lon, pos[b].lon), lum = i < 2;
      ASP.forEach(function (s) { var orb = Math.abs(d - s[0]), mx = s[0] === 60 ? 5 + (lum ? 1 : 0) : s[0] === 90 ? 7 + (lum ? 2 : 0) : 8 + (lum ? 2 : 0); if (orb <= mx) out.push({ a: a, b: b, k: s[1], orb: orb, w: (1 - orb / mx) * (i < 2 ? 1.5 : i < 5 ? 1.15 : .7) * (j < 5 ? 1.2 : 1) }); }); }
    return out.sort(function (x, y) { return y.w - x.w; });
  }
  /* b = {y,m,d,h,i,tz,lat,lng}；h 为 null 表示不知道几点：按当地正午算，不给上升和宫位 */
  function chart(b) {
    var known = b.h != null, date = toUTC(b.y, b.m, b.d, known ? b.h : 12, known ? b.i : 0, b.tz), pos = sky(date), h = known ? houses(date, b.lat, b.lng) : null;
    if (h) P.forEach(function (p) { pos[p].house = houseOf(pos[p].lon, h.cusps); });
    var r = { date: date, known: known, pos: pos, h: h, asp: aspects(pos), dst: isDST(b.y, b.m, b.d, known ? b.h : 12, known ? b.i : 0, b.tz) };
    if (!known) { var s = Math.floor(lon("Moon", toUTC(b.y, b.m, b.d, 0, 0, b.tz)) / 30), e = Math.floor(lon("Moon", toUTC(b.y, b.m, b.d, 23, 59, b.tz)) / 30); if (s !== e) r.moon2 = [s, e]; var s1 = Math.floor(lon("Sun", toUTC(b.y, b.m, b.d, 0, 0, b.tz)) / 30), e1 = Math.floor(lon("Sun", toUTC(b.y, b.m, b.d, 23, 59, b.tz)) / 30); if (s1 !== e1) r.sun2 = [s1, e1]; }
    return r;
  }

  /* ---------- 每日 ---------- */
  var AREA = ["love", "work", "money", "mood"];
  var TW = { love: { Venus: 1, Moon: .7, Mars: .5, Jupiter: .35, Saturn: .35 }, work: { Mercury: .9, Sun: .8, Mars: .6, Saturn: .5, Jupiter: .45 }, money: { Venus: .7, Jupiter: .75, Mercury: .6, Saturn: .45, Moon: .35 }, mood: { Moon: 1.1, Sun: .5, Mars: .45, Venus: .45, Saturn: .4 } };
  var NW = { love: { Venus: 1, Moon: .7, Mars: .5, Asc: .4 }, work: { Sun: .7, Mercury: .7, MC: .9, Saturn: .5, Mars: .5 }, money: { Venus: .7, Jupiter: .8, Mercury: .4, Saturn: .4 }, mood: { Moon: 1.1, Sun: .5, Asc: .6, Venus: .3 } };
  /* 月亮走到哪一宫，哪方面就被照亮：5、7 宫感情，10、6 宫做事，2、8、11 宫收支，4、1 宫心情 */
  var HB = { love: { 5: 1, 7: 1, 11: .3, 12: -.5, 6: -.3 }, work: { 10: 1, 6: .8, 3: .5, 12: -.7, 4: -.4 }, money: { 2: 1, 8: .4, 11: .6, 10: .3, 12: -.5, 5: -.4 }, mood: { 4: .8, 1: .7, 9: .5, 5: .5, 8: -.6, 12: -.3, 6: -.2 } };
  var CONJ = { Sun: .6, Moon: .4, Mercury: .4, Venus: 1, Mars: -.3, Jupiter: 1, Saturn: -.7, Uranus: -.2, Neptune: -.2, Pluto: -.4 };
  function pol(k, p) { return k === "conj" ? CONJ[p] : k === "trin" ? 1 : k === "sext" ? .75 : k === "squa" ? -.9 : -.7; }
  var WHOLE = { 0: "conj", 2: "sext", 10: "sext", 4: "trin", 8: "trin", 3: "squa", 9: "squa", 6: "oppo" };
  function dayStart(d) { return new Date(d.getFullYear(), d.getMonth(), d.getDate()); }
  function addDays(d, n) { return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n); }

  /* 这一天里，月亮和某个黄经成准相位的时刻 */
  function moonHits(day, targets) {
    var end = addDays(day, 1), step = 36e5, out = [], prev = null;
    for (var t = +day; t <= +end; t += step) { var m = lon("Moon", new Date(t)), cur = {}; 
      Object.keys(targets).forEach(function (k) { var tl = typeof targets[k] === "function" ? targets[k](t) : targets[k]; cur[k] = norm(m - tl); });
      if (prev) Object.keys(cur).forEach(function (k) { [0, 60, 90, 120, 180, 240, 270, 300].forEach(function (g) { var x = sd(prev[k], g), y = sd(cur[k], g); if (x < 0 && y >= 0 && y - x < 5) out.push({ p: "Moon", n: k, k: ({ 0: "conj", 60: "sext", 300: "sext", 90: "squa", 270: "squa", 120: "trin", 240: "trin", 180: "oppo" })[g], at: new Date(t - step + step * (-x / (y - x))) }); }); });
      prev = cur; }
    return out;
  }
  function phase(date) { return A.MoonPhase(A.MakeTime(date)); }

  /* who = {sign: 0..11} 或 {chart: chart()} */
  function daily(day, who) {
    day = dayStart(day); var noon = new Date(+day + 432e5), s = sky(noon), C = who.chart, sun = C ? C.pos.Sun.sign : who.sign, F = [], house;
    if (C) {
      var N = {}; P.slice(0, 7).forEach(function (p) { if (p === "Moon" && !C.known) return; N[p] = C.pos[p].lon; }); if (C.h) { N.Asc = C.h.asc; N.MC = C.h.mc; }
      P.forEach(function (p) { if (p === "Moon") return; var mx = P.indexOf(p) < 5 ? 2 : 1.2; Object.keys(N).forEach(function (n) { var d = diff(s[p].lon, N[n]); ASP.forEach(function (a) { var o = Math.abs(d - a[0]); if (o <= mx) F.push({ p: p, n: n, k: a[1], orb: o, v: pol(a[1], p) * (1 - o / mx * .6) }); }); }); });
      moonHits(day, N).forEach(function (h) { h.v = pol(h.k, h.n === "Saturn" ? "Saturn" : "Moon") * .7; F.push(h); });
      house = C.h ? houseOf(s.Moon.lon, C.h.cusps) : norm((s.Moon.sign - sun) * 30) / 30 + 1;
    } else {
      P.slice(0, 7).forEach(function (p) { var k = WHOLE[(s[p].sign - sun + 12) % 12]; if (k) F.push({ p: p, n: "sign", k: k, v: pol(k, p) * (p === "Jupiter" || p === "Saturn" ? .45 : .8) }); });
      house = (s.Moon.sign - sun + 12) % 12 + 1;
    }
    /* 天上正在发生的：月亮今天碰到谁（大家都一样的背景天气） */
    var T = {}; P.slice(0, 7).forEach(function (p) { if (p !== "Moon") T[p] = function (t) { return s[p].lon + s[p].speed * (t - noon) / DAY; }; });
    var air = moonHits(day, T).map(function (h) { return { p: h.n, n: "sky", k: h.k, at: h.at, v: pol(h.k, h.n) * .55 }; });
    var all = F.concat(air), sc = {}, why = {};
    AREA.forEach(function (a) {
      var sum = (HB[a][house] || 0) * .8, top = [];
      all.forEach(function (f) { var w = (TW[a][f.p] || 0) * (f.n === "sign" || f.n === "sky" ? 1 : .55) + (NW[a][f.n] || 0) * .55, x = w * f.v; if (!x) return; sum += x; if (f.p in TW[a]) top.push({ f: f, x: x * (f.at ? 1.8 : f.n === "sign" && f.p !== "Moon" ? .5 : 1) }); });   // 挑哪一条来说：先说今天才有的，慢慢挪的往后放
      top.sort(function (x, y) { return Math.abs(y.x) - Math.abs(x.x); });
      sc[a] = Math.round(75 + 21 * Math.tanh(sum / 2.1)); why[a] = (top.filter(function (x) { return (x.x > 0) === (sum > 0); })[0] || top[0] || { f: null }).f;
    });
    var total = Math.round((sc.love + sc.work + sc.money + sc.mood) / 4), good = all.filter(function (f) { return f.v > 0 && P.indexOf(f.p) < 7; }).sort(function (x, y) { return y.v * (y.p === "Moon" ? .8 : 1) - x.v * (x.p === "Moon" ? .8 : 1); })[0];
    var best = F.filter(function (f) { return f.at && f.v > 0 && f.at.getHours() >= 8 && f.at.getHours() < 23; }).sort(function (x, y) { return (NW.mood[y.n] || .3) + (NW.love[y.n] || 0) - (NW.mood[x.n] || .3) - (NW.love[x.n] || 0); })[0];
    if (!best) best = air.filter(function (f) { return f.v > 0 && f.at.getHours() >= 8 && f.at.getHours() < 23; }).sort(function (x, y) { return y.v - x.v; })[0];
    var lead = all.filter(function (f) { return P.indexOf(f.p) < 7 && (f.v > 0) === (total >= 75); }).map(function (f) { return { f: f, x: Math.abs(f.v) * (f.at ? 1.5 : f.n === "sign" && f.p !== "Moon" ? .5 : 1) }; }).sort(function (x, y) { return y.x - x.x; })[0];
    return { lead: lead ? lead.f : null, day: day, sky: s, sign: sun, house: house, score: sc, total: total, why: why, star: good ? good.p : "Moon", best: best ? best.at : null, phase: phase(noon), factors: F };
  }

  /* 接下来的天象：新月满月、行星换座、水星金星火星停滞 */
  function events(from, days) {
    var out = [], t0 = dayStart(from), end = +addDays(t0, days), q = A.SearchMoonQuarter(A.MakeTime(t0));
    while (+q.time.date < end) { if (q.quarter % 2 === 0) { var d = q.time.date; out.push({ t: d, k: q.quarter ? "full" : "new", s: Math.floor(lon("Moon", d) / 30 + (0)) }); } q = A.NextMoonQuarter(q); }
    ["Sun", "Mercury", "Venus", "Mars", "Jupiter", "Saturn"].forEach(function (p) {
      var pl = lon(p, t0), pv = sd(lon(p, new Date(+t0 + 36e5)), pl);
      for (var t = +t0 + DAY; t <= end; t += DAY) { var l = lon(p, new Date(t)), v = sd(lon(p, new Date(t + 36e5)), l);
        if (Math.floor(l / 30) !== Math.floor(pl / 30)) { var a = t - DAY, b = t, s0 = Math.floor(pl / 30); while (b - a > 6e4) { var m = (a + b) / 2; if (Math.floor(lon(p, new Date(m)) / 30) === s0) a = m; else b = m; } out.push({ t: new Date(b), k: "in", p: p, s: Math.floor(l / 30) }); }
        if (p !== "Sun" && v * pv < 0) { var x = t - DAY, y = t; while (y - x > 3e5) { var c = (x + y) / 2, vv = sd(lon(p, new Date(c + 18e5)), lon(p, new Date(c - 18e5))); if (vv * pv > 0) x = c; else y = c; } out.push({ t: new Date(y), k: v < 0 ? "rx" : "dx", p: p, s: Math.floor(l / 30) }); }
        pl = l; pv = v; } });
    return out.sort(function (a, b) { return a.t - b.t; });
  }
  return { P: P, AREA: AREA, norm: norm, diff: diff, lon: lon, sky: sky, toUTC: toUTC, isDST: isDST, houses: houses, houseOf: houseOf, chart: chart, daily: daily, events: events, phase: phase, addDays: addDays, dayStart: dayStart };
});
