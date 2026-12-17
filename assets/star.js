/*! 星盘与每日运势 · 页面。生日只存在这台设备（amber_star_v1），不上传，也不进统计。 */
(function () {
  "use strict";
  var S = window.StarCore, D = window.StarData, app = document.getElementById("app"), KEY = "amber_star_v1", st = read(), tab = location.hash === "#chart" ? "chart" : "today", view = null, off = 0, edit = false, C = null, shown = {};
  var X = { zh: {
      title: "今日运势和星盘 · Amber", today: "今日运势", chart: "我的星盘", ask: "你是什么星座？", pick: "不确定，或者想看只属于你的：填上生日 →", mine: "我的", total: "综合", best: "今天最顺的时候", col: "今天的颜色", doo: "一件小事", any: "不挑时间", wk: "接下来 7 天", ev: "天上最近的事", now: "今天",
      fh: "你出生的那一刻，天上是什么样？", fd: "生日", ft: "出生时间", nt: "不知道几点", fc: "出生城市", cp: "输入城市名，比如 成都", y: "年", m: "月", d: "日", h: "点", i: "分", go: "看我的星盘", priv: "生日只留在你的设备上，不上传。",
      eD: "年、月、日还没选完整。", eX: "这一天好像不存在，再看看？", eF: "这个时间还没到呢。", eT: "选一下几点几分。不知道的话，勾上「不知道几点」就好。", eC: "从下面的名单里选一个城市，上升星座要靠它来算。找不到区县，就选它所在的市。", eN: "没找到。可以换成它所在的市试试。", eL: "城市名单没加载出来，检查一下网络，再点一次。",
      one: function (a, m, s) { return a ? "第一眼是" + a + "，心里是" + m + "，骨子里是" + s : "心里是" + m + "，骨子里是" + s; }, tap: "点一颗星看看。", b3: "最重要的三个", el: "你身上的四种力气", pl: "每颗星在说什么", hs: "生活的十二块", as: "星星之间", hN: "第 {n} 宫", rx: "逆行", deg: "差 {n}°", empty: "这里没有星，说明平时不太费心，按「{w}」的方式来就好。", way: "你处理这一块的方式：{w}。", cu: "开头落在{s}",
      noT: "没有出生时间，所以不显示上升和十二宫。月亮按当天中午算。", moon2: "这天月亮正好从{a}走到{b}，知道时间才能分清。", sun2: "这天太阳正好从{a}换到{b}，知道时间才能分清。", dst: "你出生那天当地在用夏令时，已经换算好了。", polar: "出生地纬度很高，宫位用的是整宫制。",
      see: "看今天的我 →", save: "存成图片", link: "复制链接", re: "改生日", del: "清除我的生日", delq: "清掉存在这台设备上的生日？", deld: "已清除", long: "长按图片，保存到相册", dl: "下载", close: "关闭", copied: "已复制，去粘贴给朋友吧", nocopy: "没能自动复制，网址是：", noimg: "图片没做出来，再点一次试试。", nosave: "这台设备没能记住你的选择，下次要重新填。",
      fun: "仅供娱乐。行星位置按天文历计算，误差在 1 角分左右；宫位用普拉西德制。", moonin: "月亮在{a}，{t} 进{b}。今天大家容易{m}。", merc: "水星正在逆行。", cite: "因为", and: "和", yr: "你出生时的", at: "{t} ", sunS: "{p}在{s}，和{me}{k}（{g}）", skyS: "月亮 {t} 和{p}{k}（{g}）", natS: "今天的{p}和你出生时的{n}{k}（{g}）", natM: "月亮 {t} 和你出生时的{n}{k}（{g}）", evin: "{p}进入{s}", evrx: "{p}在{s}开始逆行", evdx: "{p}在{s}恢复顺行", evnew: "新月在{s}", evfull: "满月在{s}", evh: "落在你的「{h}」", shareT: "看看今天的星星怎么说你：", shareC: "出生那一刻的天空，看看你的：", tm: "明天 ", comma: "，" },
    en: {
      title: "Today's Horoscope & Birth Chart · Amber", today: "Today", chart: "My chart", ask: "What's your sign?", pick: "Not sure, or want one that's only yours? Add your birthday →", mine: "Mine", total: "Overall", best: "Smoothest moment", col: "Today's colour", doo: "One small thing", any: "Any time", wk: "The next 7 days", ev: "Coming up in the sky", now: "Today",
      fh: "What did the sky look like when you were born?", fd: "Birthday", ft: "Time of birth", nt: "I don't know the time", fc: "City of birth", cp: "Type a city, e.g. London", y: "Year", m: "Month", d: "Day", h: "Hour", i: "Min", go: "Show my chart", priv: "Your birthday stays on your device. It isn't sent anywhere.",
      eD: "The date isn't complete yet.", eX: "That date doesn't seem to exist. Another look?", eF: "That moment hasn't come yet.", eT: "Pick the hour and minute, or tick “I don't know the time”.", eC: "Pick a city from the list; your rising sign depends on it. If yours isn't there, choose the nearest bigger one.", eN: "Not found. Try the nearest bigger city.", eL: "The city list didn't load. Check your connection and tap again.",
      one: function (a, m, s) { return a ? a + " at first sight, " + m + " at heart, " + s + " all the way down" : m + " at heart, " + s + " all the way down"; }, tap: "Tap a planet.", b3: "The three that matter most", el: "Your four elements", pl: "What each planet says", hs: "Twelve areas of life", as: "Between the planets", hN: "House {n}", rx: "retrograde", deg: "{n}° off", empty: "No planets here, so it rarely needs much thought. Your way: {w}.", way: "Your way here: {w}.", cu: "begins in {s}",
      noT: "Without a birth time, the rising sign and houses aren't shown. The Moon is taken at noon.", moon2: "The Moon moved from {a} to {b} that day. The time would tell which.", sun2: "The Sun moved from {a} to {b} that day. The time would tell which.", dst: "Daylight saving time was in use that day. It's already accounted for.", polar: "Your birthplace is far north or south, so whole-sign houses are used.",
      see: "See my day →", save: "Save as image", link: "Copy link", re: "Edit birthday", del: "Clear my birthday", delq: "Clear the birthday saved on this device?", deld: "Cleared", long: "Press and hold the image to save it", dl: "Download", close: "Close", copied: "Copied. Send it to a friend", nocopy: "Couldn't copy. The link is: ", noimg: "The image didn't come out. Please try again.", nosave: "This device couldn't remember your choice, so you'll need to enter it next time.",
      fun: "Just for fun. Planet positions come from an astronomical ephemeris, within about one arcminute. Placidus houses.", moonin: "Moon in {a}, entering {b} {t}. The mood: {m}.", merc: "Mercury is retrograde.", cite: "Because ", and: " and ", yr: "your natal ", at: "{t} ", sunS: "{p} in {s} {k} {me} ({g})", skyS: "the Moon {k} {p} at {t} ({g})", natS: "{p} today {k} your natal {n} ({g})", natM: "the Moon {k} your natal {n} at {t} ({g})", evin: "{p} enters {s}", evrx: "{p} turns retrograde in {s}", evdx: "{p} turns direct in {s}", evnew: "New moon in {s}", evfull: "Full moon in {s}", evh: "In your area of {h}", shareT: "See what today's sky says about you: ", shareC: "The sky at the moment you were born. See yours: ", tm: "tomorrow ", comma: ", " } };
  function en() { return window.I18N && I18N.lang === "en"; }
  function L(a) { return a[en() ? 1 : 0]; }
  function t(k, v) { var s = X[en() ? "en" : "zh"][k]; return v ? s.replace(/\{(\w+)\}/g, function (m, x) { return v[x] == null ? m : v[x]; }) : s; }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function read() { try { var o = JSON.parse(localStorage.getItem(KEY) || "{}") || {}, b = o.b; if (b && !(b.y > 1900 && b.m >= 1 && b.m <= 12 && b.d >= 1 && b.d <= 31 && typeof b.tz === "string" && isFinite(b.lat) && isFinite(b.lng) && (b.h == null || (b.h >= 0 && b.h < 24 && b.i >= 0 && b.i < 60)))) delete o.b; if (!(o.s >= 0 && o.s < 12 && o.s % 1 === 0)) delete o.s; return o; } catch (e) { return {}; } }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) { toast(t("nosave")); } }
  function count(a, b) { var k = a + b; if (!shown[k] && window.Count) { shown[k] = 1; Count.ev("小测试动作", a, b); } }
  function sg(i) { return L(D.S[i][0]); }
  function pn(p) { return p === "Asc" ? L(D.ASC[0]) : p === "MC" ? (en() ? "Midheaven" : "天顶") : L(D.P[p][0]); }
  function gly(i) { return '<svg class="gl" viewBox="0 0 24 24" aria-hidden="true"><path d="' + D.G[i] + '"/></svg>'; }
  function p2(n) { return (n < 10 ? "0" : "") + n; }
  function hm(d) { return p2(d.getHours()) + ":" + p2(d.getMinutes()); }
  function dm(l) { var m = Math.floor((l % 30) * 60 + 1e-6); return Math.floor(m / 60) + "°" + p2(m % 60) + "′"; }
  function day(d) { return en() ? d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" }) : (d.getMonth() + 1) + " 月 " + d.getDate() + " 日 周" + "日一二三四五六"[d.getDay()]; }
  function sd(d) { return en() ? d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : (d.getMonth() + 1) + "." + d.getDate(); }
  function chart() { if (!C && st.b) try { C = S.chart(st.b); } catch (e) { delete st.b; } return C; }
  function toast(s) { var o = document.querySelector(".toast"); if (o) o.remove(); o = document.createElement("div"); o.className = "toast"; o.setAttribute("role", "status"); o.textContent = s; document.body.appendChild(o); setTimeout(function () { o.remove(); }, 2600); }

  /* ---------- 画 ---------- */
  var NAVY = "#24344a", BONE = "#efe5d1", GOLD = "#dca850", SLATE = "#8d9bb5", CLAY = "#e08a66", INK = "#1b1c26", EC = ["#e08a66", "#7d9471", "#dca850", "#8d9bb5"], SF = "'Noto Serif SC','Songti SC',STSong,serif", EF = "'Cormorant Garamond',Georgia,serif";
  function f1(x) { return Math.round(x * 10) / 10; }
  function ln(x1, y1, x2, y2, c, w, o) { return '<path d="M' + f1(x1) + " " + f1(y1) + "L" + f1(x2) + " " + f1(y2) + '" stroke="' + c + '" stroke-width="' + w + '" opacity="' + (o || 1) + '" fill="none"/>'; }
  function txt(x, y, s, z, c, o) { o = o || {}; return '<text x="' + f1(x) + '" y="' + f1(y + z * .36) + '" font-size="' + z + '" fill="' + c + '" text-anchor="' + (o.a || "middle") + '" font-family="' + (o.f || (en() ? EF : SF)) + '"' + (o.w ? ' font-weight="' + o.w + '"' : "") + (o.r ? ' transform="rotate(' + f1(o.r) + " " + f1(x) + " " + f1(y) + ')"' : "") + (o.s ? ' letter-spacing="' + o.s + '"' : "") + ">" + s + "</text>"; }
  function spread(a, gap) { a.sort(function (x, y) { return x.l - y.l; }); a.forEach(function (x) { x.q = x.l; }); for (var n = 0; n < 200; n++) { var mv = 0; for (var i = 0; i < a.length; i++) { var x = a[i], y = a[(i + 1) % a.length], g = S.norm(y.q - x.q); if (a.length > 1 && (g < gap || g > 350)) { var k = ((g > 350 ? gap + 360 - g : gap - g)) / 2 + .05; x.q -= k; y.q += k; mv = 1; } } if (!mv) break; } return a; }
  function moon(cx, cy, r, ph) { var o = "", c = Math.cos(ph * Math.PI / 180); for (var y = -r + 1.6; y < r; y += 3.2) { var w = Math.sqrt(r * r - y * y), a = ph < 180 ? w * c : -w, b = ph < 180 ? w : -w * c; o += ln(cx - w, cy + y, cx + w, cy + y, SLATE, 1, .3); if (b - a > .4) o += ln(cx + a, cy + y, cx + b, cy + y, BONE, 2.1); } return o; }
  function sky(R) {
    var cx = 200, cy = 165, o = '<rect width="400" height="330" fill="' + NAVY + '"/>', at = function (l, r) { var a = (180 + l) * Math.PI / 180; return [cx + r * Math.cos(a), cy - r * Math.sin(a)]; };
    for (var i = 0; i < 180; i++) { var p = at(i * 2, 104), q = at(i * 2, i % 15 ? 109 : 122); o += ln(p[0], p[1], q[0], q[1], EC[Math.floor(i / 15) % 4], 1, i % 15 ? .55 : .9); }
    for (i = 0; i < 12; i++) { var g = at(i * 30 + 15, 145); o += '<g transform="translate(' + f1(g[0] - 8) + " " + f1(g[1] - 8) + ') scale(.667)"><path d="' + D.G[i] + '" fill="none" stroke="' + (i === R.sign ? GOLD : SLATE) + '" stroke-width="' + (i === R.sign ? 2.6 : 1.7) + '" stroke-linecap="round" stroke-linejoin="round"/></g>'; }
    o += moon(cx, cy, 62, R.phase);
    spread(S.P.slice(0, 7).map(function (p) { return { p: p, l: R.sky[p].lon }; }), en() ? 17 : 13).forEach(function (b) { var z = at(b.q, 86), m = b.p === "Moon", e = at(b.l, 104), w = at(b.q, 96); o += ln(e[0], e[1], w[0], w[1], BONE, 1, .7) + '<circle cx="' + f1(z[0]) + '" cy="' + f1(z[1]) + '" r="10.5" fill="' + (m ? GOLD : BONE) + '" stroke="' + NAVY + '" stroke-width="2"/>' + txt(z[0], z[1], L(D.P[b.p][1]), en() ? (b.p === "Moon" || b.p === "Mars" ? 8 : 9.3) : 12.5, INK, { w: en() ? 600 : 500 }); });
    return '<svg viewBox="0 0 400 330" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="' + L(D.PHASE[phi(R.phase)]) + '">' + o + "</svg>";
  }
  function phi(p) { return Math.floor(S.norm(p + 22.5) / 45) % 8; }
  function wheel(c) {
    var A0 = c.h ? c.h.asc : 0, cx = 200, at = function (l, r) { var a = (180 + l - A0) * Math.PI / 180; return [cx + r * Math.cos(a), cx - r * Math.sin(a)]; }, o = '<circle cx="200" cy="200" r="199" fill="' + NAVY + '"/>', i, p, q;
    function ring(r, w, k) { o += '<circle cx="200" cy="200" r="' + r + '" fill="none" stroke="' + SLATE + '" stroke-width="' + w + '" opacity="' + k + '"/>'; }
    for (i = 0; i < 240; i++) { p = at(i * 1.5, 183); q = at(i * 1.5, 195); o += ln(p[0], p[1], q[0], q[1], EC[Math.floor(i / 20) % 4], 1.2, .8); }
    for (i = 0; i < 12; i++) { p = at(i * 30, 160); q = at(i * 30, 195); o += ln(p[0], p[1], q[0], q[1], BONE, 1, .55); var m = at(i * 30 + 15, 171.5), r = 90 - (180 + i * 30 + 15 - A0); r = S.norm(r); if (r > 90 && r < 270) r -= 180; o += txt(m[0], m[1], sg(i), en() ? 13 : 13, EC[i % 4], { r: r, s: en() ? .2 : 2 }); }
    ring(160, 1, .6); ring(72, 1, .6);
    if (c.h) c.h.cusps.forEach(function (l, i) { var ax = i % 3 === 0, n = c.h.cusps[(i + 1) % 12]; p = at(l, 72); q = at(l, 160); o += ln(p[0], p[1], q[0], q[1], ax ? GOLD : SLATE, ax ? 1.3 : .9, ax ? .9 : .5); p = at(l + S.norm(n - l) / 2, 84); o += txt(p[0], p[1], i + 1, 11, SLATE, { f: EF }); });
    var big = c.asp.slice(0, 16); big.forEach(function (a) { if (a.k === "conj") return; p = at(c.pos[a.a].lon, 72); q = at(c.pos[a.b].lon, 72); o += ln(p[0], p[1], q[0], q[1], a.k === "squa" || a.k === "oppo" ? CLAY : a.k === "trin" ? GOLD : SLATE, 1.1, .35 + .6 * Math.max(0, 1 - a.orb / 8)); });
    if (c.h) [["asc", en() ? "ASC" : "升"], ["mc", en() ? "MC" : "顶"]].forEach(function (z) { p = at(c.h[z[0]], 149); o += '<circle cx="' + f1(p[0]) + '" cy="' + f1(p[1]) + '" r="' + (en() ? 10 : 8.5) + '" fill="' + NAVY + '" stroke="' + GOLD + '"/>' + txt(p[0], p[1], z[1], en() ? 8 : 10.5, GOLD, { w: 600 }); });
    spread(S.P.map(function (p) { return { p: p, l: c.pos[p].lon }; }), 12.5).forEach(function (b) { var z = at(b.q, 121), e = at(b.l, 160), w = at(b.q, 133); o += ln(e[0], e[1], w[0], w[1], BONE, .8, .6) + '<g data-p="' + b.p + '" tabindex="0" role="button" aria-label="' + pn(b.p) + '"><circle cx="' + f1(z[0]) + '" cy="' + f1(z[1]) + '" r="17" fill="transparent"/><circle class="rg" cx="' + f1(z[0]) + '" cy="' + f1(z[1]) + '" r="12.2" fill="' + (b.p === "Sun" || b.p === "Moon" ? GOLD : BONE) + '" stroke="' + NAVY + '" stroke-width="1"/>' + txt(z[0], z[1], L(D.P[b.p][1]), en() ? (b.p === "Moon" || b.p === "Mars" ? 9 : 10.5) : 14, INK, { w: en() ? 600 : 500 }) + "</g>"; });
    return '<svg viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg">' + o + "</svg>";
  }

  /* ---------- 今日 ---------- */
  function who() { if (view === "me" && chart()) return { chart: C }; return { sign: view }; }
  function house(l, R) { return C && view === "me" && C.h ? S.houseOf(l, C.h.cusps) : (Math.floor(l / 30) - R.sign + 12) % 12 + 1; }
  function why(f, R) {
    if (!f) return ""; var k = D.K[f.k], v = { p: pn(f.p), k: L(k), g: k[2], t: f.at ? hm(f.at) : "", n: f.n ? (D.P[f.n] || f.n === "Asc" || f.n === "MC" ? pn(f.n) : "") : "", me: sg(R.sign), s: sg(R.sky[f.p].sign) };
    return t("cite") + t(f.n === "sky" ? "skyS" : f.n === "sign" ? "sunS" : f.at ? "natM" : "natS", v);
  }
  function nextMoon(d) { var a = Math.floor(S.lon("Moon", d) / 30), x = +d, y = x; while (Math.floor(S.lon("Moon", new Date(y)) / 30) === a) { x = y; y += 36e5; } while (y - x > 3e4) { var m = (x + y) / 2; if (Math.floor(S.lon("Moon", new Date(m)) / 30) === a) x = m; else y = m; } return new Date(y); }
  function vi(R) { var d = R.day; return (Math.round(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + R.sign) % 2; }
  function told(R) { var f = R.lead, i = vi(R); return L(f ? D.HL[f.p][f.v > 0 ? 0 : 1][i] : D.HL.Moon[R.total >= 75 ? 0 : 1][i]); }
  function area(a, R) { var g = R.score[a] >= 75, f = R.why[a], ok = f && D.T[a][f.p] && (f.v > 0) === g, p = ok ? f.p : a === "work" ? "Sun" : "Moon"; return { x: L(D.T[a][p][g ? 0 : 1][vi(R)]), w: ok ? why(f, R) : "" }; }
  var AC = { love: "#bd5238", work: "#24344a", money: "#b98a3a", mood: "#2d4f54" };
  function today() {
    if (view == null) view = chart() ? "me" : st.s != null ? st.s : null;
    if (view == null) { app.innerHTML = head() + '<div class="st"><h1>' + t("ask") + '</h1><div class="s12">' + D.S.map(function (s, i) { return '<button data-s="' + i + '">' + gly(i) + "<b>" + sg(i) + "</b><i>" + s[1] + "</i></button>"; }).join("") + '</div><button class="go1" data-go="chart"><span>' + t("pick").replace(/ →$/, "") + "</span><i>→</i></button></div>"; return; }
    var now = S.dayStart(new Date()), d = S.addDays(now, off), R = S.daily(d, who()), nm = nextMoon(off ? d : new Date()), o = head(), me = view === "me", dd = Math.round((S.dayStart(nm) - now) / 864e5), week = [];
    for (var i = 0; i < 7; i++) week.push(S.daily(S.addDays(now, i), who()));
    o += '<div class="ch">' + (chart() ? '<button data-s="me" aria-pressed="' + me + '">' + t("mine") + "</button>" : "") + D.S.map(function (s, i) { return '<button data-s="' + i + '" aria-pressed="' + (view === i) + '">' + sg(i) + "</button>"; }).join("") + "</div>";
    o += '<div class="sky">' + sky(R) + '</div><p class="cap2">' + L(D.PHASE[phi(R.phase)]) + (en() ? ". " : "。") + t("moonin", { a: sg(Math.floor(S.lon("Moon", off ? d : new Date()) / 30)), b: sg(Math.floor(S.lon("Moon", nm) / 30)), t: (dd === 0 ? "" : dd === 1 ? t("tm") : sd(nm) + " ") + hm(nm), m: L(D.MS[Math.floor(S.lon("Moon", off ? d : new Date()) / 30)]) }) + (R.sky.Mercury.retro ? (en() ? " " : "") + t("merc") : "") + "</p>";
    o += '<div class="hd"><span class="d">' + day(d) + " · " + (me ? t("mine") + " · " : "") + sg(R.sign) + "</span><h1" + (told(R).split(/[，。]/).every(function (x) { return x.length < 8; }) ? ' class="kp"' : "") + ">" + told(R) + '</h1><span class="n" aria-label="' + t("total") + " " + R.total + '"><small>' + t("total") + "</small>" + R.total + '</span></div><p class="sub">' + L(D.MH[R.house - 1]) + "</p>";
    o += '<div class="ar">' + S.AREA.map(function (a) { var z = area(a, R); return '<div><div class="r"><b>' + L(D.AREA[a]) + '</b><div class="bar1"><i style="--c:' + AC[a] + ";width:" + R.score[a] + '%"></i></div><span>' + R.score[a] + "</span></div><p>" + z.x + "</p>" + (z.w ? "<em>" + z.w + "</em>" : "") + "</div>"; }).join("") + "</div>";
    var c = D.COL[R.star]; o += '<div class="c3"><div><span>' + t("best") + "</span><b>" + (R.best ? hm(R.best) : t("any")) + "</b></div><div><span>" + t("col") + '</span><b><i style="background:' + c[2] + '"></i>' + (en() ? c[1] : c[0]) + "</b></div><div><span>" + t("doo") + "</span><b>" + L(D.DO[R.house - 1][vi(R)]) + "</b></div></div>";
    o += '<div class="sec"><h2>' + t("wk") + '</h2><div class="wk">' + week.map(function (w, i) { return '<button data-d="' + i + '" aria-pressed="' + (i === off) + '" aria-label="' + day(w.day) + " " + w.total + '"><b>' + w.total + '</b><span class="b"><i style="height:' + Math.max(6, Math.round((w.total - 55) / 45 * 84)) + 'px"></i></span>' + (i ? en() ? w.day.toLocaleDateString("en-US", { weekday: "short" }) : "周" + "日一二三四五六"[w.day.getDay()] : t("now")) + "</button>"; }).join("") + "</div></div>";
    o += '<div class="sec"><h2>' + t("ev") + "</h2>" + S.events(now, 60).filter(function (e) { return e.t > new Date(); }).slice(0, 5).map(function (e) { var l = S.lon(e.p || "Moon", new Date(+e.t + 6e4)), h = D.H[house(l, R) - 1], x = e.k === "in" ? D.EV.in_[e.p] : e.k === "rx" ? D.EV.rx[e.p] : e.k === "dx" ? D.EV.dx : D.EV[e.k]; return '<div class="ev"><i>' + sd(e.t) + "</i><div>" + t("ev" + e.k, { p: e.p ? pn(e.p) : "", s: sg(Math.floor(l / 30)) }) + "</div><span>" + L(x) + (en() ? ". " : "。") + t("evh", { h: en() ? h[2] : h[0][0] }) + (en() ? "." : "。") + "</span></div>"; }).join("") + "</div>";
    if (!chart()) o += '<button class="go1" data-go="chart"><span>' + t("pick").replace(/ →$/, "") + "</span><i>→</i></button>";
    o += '<div class="ac1"><button class="btn pri" data-act="save">' + t("save") + '</button><button class="btn" data-act="link" style="grid-column:1/-1">' + t("link") + '</button></div><p class="ft">' + t("fun") + "</p>";
    app.innerHTML = o; now = app.querySelector('.ch [aria-pressed="true"]'); if (now) now.parentNode.scrollLeft = now.offsetLeft - 90; count("每日运势", me ? "看自己的" : "看星座的"); cur = R;
  }
  var cur = null;
  function head() { return '<div class="tabs" role="tablist"><button role="tab" data-go="today" aria-selected="' + (tab === "today") + '">' + t("today") + '</button><button role="tab" data-go="chart" aria-selected="' + (tab === "chart") + '">' + t("chart") + "</button></div>"; }

  /* ---------- 星盘 ---------- */
  function opts(a, b, ph, v, rev) { var o = '<option value="">' + ph + "</option>", i; if (rev) for (i = b; i >= a; i--) o += op(i, v); else for (i = a; i <= b; i++) o += op(i, v); return o; function op(i, v) { return '<option value="' + i + '"' + (v === i ? " selected" : "") + ">" + (ph === t("h") || ph === t("i") ? p2(i) : i) + "</option>"; } }
  var city = null, F = {};
  function cname(c) { return c ? c[en() ? 1 : 0] || c[0] || c[1] : ""; }
  function form() {
    var b = F.y || F.m || F.d || F.q ? F : st.b || {}, nt = F.nt != null ? F.nt : !!(st.b && st.b.h == null); if (!city && st.b && st.b.c) city = { c: st.b.c, lat: st.b.lat, lng: st.b.lng, tz: st.b.tz };
    app.innerHTML = head() + '<div class="st"><h1>' + t("fh") + '</h1><div class="fm"><div><span class="lb">' + t("fd") + '</span><div class="g3"><select id="y" aria-label="' + t("y") + '">' + opts(1925, new Date().getFullYear(), t("y"), b.y, 1) + '</select><select id="m" aria-label="' + t("m") + '">' + opts(1, 12, t("m"), b.m) + '</select><select id="d" aria-label="' + t("d") + '">' + opts(1, 31, t("d"), b.d) + '</select></div></div><div><span class="lb">' + t("ft") + '</span><div class="g2"><select id="h" aria-label="' + t("h") + '">' + opts(0, 23, t("h"), b.h) + '</select><select id="i" aria-label="' + t("i") + '">' + opts(0, 59, t("i"), b.i) + '</select></div><label class="ck"><input type="checkbox" id="nt"' + (nt ? " checked" : "") + ">" + t("nt") + '</label></div><div id="cw"><label for="c">' + t("fc") + '</label><input type="text" id="c" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + t("cp") + '"><div class="sg" id="sg"></div></div><p class="er" id="er" role="alert"></p><button class="btn pri" id="go">' + t("go") + '</button></div><p class="ft">' + t("priv") + "</p></div>";
    var c = $("c"); c.value = city ? cname(city.c) : F.q || ""; nott(); $("nt").onchange = nott; c.oninput = function () { city = null; F.q = c.value; sug(); }; c.onfocus = load; $("go").onclick = submit; load();
    ["y", "m", "d", "h", "i"].forEach(function (k) { $(k).onchange = function () { F.y = num("y"); F.m = num("m"); F.d = num("d"); F.h = num("h"); F.i = num("i"); }; });
  }
  function $(i) { return document.getElementById(i); }
  function num(i) { var v = $(i).value; return v === "" ? null : +v; }
  function nott() { var n = $("nt").checked; F.nt = n; $("h").disabled = $("i").disabled = n; $("cw").hidden = n; }
  var loading = null, CN, WD;
  function load() {
    if (window.StarCity) { if (!CN) parse(); return Promise.resolve(true); }
    return loading || (loading = new Promise(function (ok) { var s = document.createElement("script"); s.src = "/assets/star-city.js?v=1"; s.onload = function () { parse(); ok(true); if ($("c") && !city && $("c").value) sug(); }; s.onerror = function () { loading = null; s.remove(); ok(false); }; document.head.appendChild(s); }));
  }
  function parse() { var K = window.StarCity; CN = K.cn.split(";").map(function (x) { x = x.split(","); return { c: [x[0], ""], lat: +x[1], lng: +x[2], tz: "Asia/Shanghai", cn: 1 }; }); WD = K.w.split(";").map(function (x) { x = x.split("|"); return { c: [x[6], x[0]], k: x[1], st: x[2], lat: +x[3], lng: +x[4], tz: K.tz[+x[5]] }; }); }
  function land(x) { if (x.cn) return en() ? "China" : ""; if (/^(HK|MO|TW)$/.test(x.k)) return ""; var n = x.k; try { n = new Intl.DisplayNames([en() ? "en" : "zh-CN"], { type: "region" }).of(x.k); } catch (e) {} return (x.st ? x.st + (en() ? ", " : " · ") : "") + n; }
  function plain(s) { return s.toLowerCase().normalize("NFD").replace(/[\u0300-\u036f'’.\-\s]/g, ""); }
  function find(q) {
    q = plain(q.trim()); if (!q || !CN) return []; var a = [], b = [], z = /[\u3400-\u9fff]/.test(q), q0 = z && q.length > 2 ? q.replace(/[市县]$/, "") : q;
    if (z) CN.forEach(function (x) { var i = x.c[0].indexOf(q0); if (i === 0) a.push(x); else if (i > 0) b.push(x); });
    WD.forEach(function (x) { var n = z ? x.c[0] : plain(x.c[1]); if (!n) return; var i = n.indexOf(z ? q0 : q); if (i === 0) a.push(x); else if (i > 0 && z) b.push(x); });
    var full = function (x) { var n = z ? x.c[0].replace(/[市县]$/, "") : plain(x.c[1]); return n === q0 ? 0 : 1; }; a = a.map(function (x, i) { return [full(x), i, x]; }).sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; });
    return a.concat(b).slice(0, 7);
  }
  function sug() { var box = $("sg"), q = $("c").value, r = find(q); box.textContent = ""; $("er").textContent = ""; if (!r.length) { if (q.trim() && CN) $("er").textContent = t("eN"); return; } r.forEach(function (x) { var b = document.createElement("button"), s = document.createElement("span"), i = document.createElement("i"); b.type = "button"; s.textContent = cname(x.c); i.textContent = land(x); b.appendChild(s); b.appendChild(i); b.onclick = function () { city = x; $("c").value = cname(x.c); box.textContent = ""; $("er").textContent = ""; }; box.appendChild(b); }); }
  async function submit() {
    var b = { y: num("y"), m: num("m"), d: num("d"), h: num("h"), i: num("i") }, nt = $("nt").checked, er = function (k) { $("er").textContent = t(k); };
    if (!b.y || !b.m || !b.d) return er("eD"); if (new Date(Date.UTC(b.y, b.m - 1, b.d)).getUTCDate() !== b.d) return er("eX");
    if (nt) { b.h = null; b.i = null; b.tz = en() ? Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC" : "Asia/Shanghai"; b.lat = 0; b.lng = 0; b.c = null; if (city) { b.tz = city.tz; b.lat = city.lat; b.lng = city.lng; b.c = city.c; } }
    else { if (b.h == null || b.i == null) return er("eT"); if (!city) { if (!await load()) return er("eL"); if (!$("c")) return; var r = find($("c").value), q = plain($("c").value).replace(/市$/, ""); if (r[0] && (r[0].c[0].replace(/市$/, "") === q || plain(r[0].c[1]) === q)) city = r[0]; } if (!city) { sug(); return er("eC"); } b.tz = city.tz; b.lat = city.lat; b.lng = city.lng; b.c = city.c; }
    if (S.toUTC(b.y, b.m, b.d, b.h || 0, b.i || 0, b.tz) > new Date()) return er("eF");
    st.b = b; C = null; F = {}; if (!chart()) return er("eX"); save(); edit = false; view = "me"; off = 0; render(); scrollTo(0, 0);
  }
  function inH(p, h) { if (h === 1) return L(D.H1[p]); if (D.PH[p]) return L(D.PH[p][h - 2]); var a = en() ? D.H[h - 1][2] : D.H[h - 1][0][0]; return L(D.P[p][3]).replace("{a}", a).replace("{A}", cap(a)); }
  function says(p) { var q = C.pos[p], o = D.IN[p] ? L(D.IN[p][q.sign]) : L(D.GEN); if (q.house) o += (en() ? " " : "") + inH(p, q.house); return o; }
  function place(p) { var q = C.pos[p]; return sg(q.sign) + " " + dm(q.lon) + (q.house ? " · " + t("hN", { n: q.house }) : "") + (q.retro ? " · " + t("rx") : ""); }
  function aspx(a) { var o = /Uranus|Neptune|Pluto/.test(a.b), hard = a.k === "squa" || a.k === "oppo"; if (o) return cap(L(D.ASO[a.b][hard || (a.k === "conj" && a.b === "Pluto") ? 1 : 0]).replace("{p}", en() ? D.PN[a.a][1] : D.PN[a.a][0])); return L(D.AS[a.a + "-" + a.b][a.k === "conj" ? 2 : hard ? 1 : 0]); }
  function bal() { var w = { Sun: 3, Moon: 3, Mercury: 2, Venus: 2, Mars: 2, Jupiter: 1, Saturn: 1, Uranus: .5, Neptune: .5, Pluto: .5 }, e = [0, 0, 0, 0], m = [0, 0, 0], s = 0; function add(i, k) { e[D.S[i][2]] += k; m[D.S[i][3]] += k; s += k; } S.P.forEach(function (p) { add(C.pos[p].sign, w[p]); }); if (C.h) add(Math.floor(C.h.asc / 30), 3); return { e: pct(e, s), m: pct(m, s) }; }
  function pct(a, s) { var f = a.map(function (x) { return x / s * 100; }), r = f.map(Math.floor), k = 100 - r.reduce(function (x, y) { return x + y; }, 0); f.map(function (x, i) { return [x - r[i], i]; }).sort(function (x, y) { return y[0] - x[0]; }).slice(0, k).forEach(function (x) { r[x[1]]++; }); return r; }
  function one() { return X[en() ? "en" : "zh"].one(C.h ? sg(Math.floor(C.h.asc / 30)) : "", sg(C.pos.Moon.sign), sg(C.pos.Sun.sign)); }
  function rowp(n, v, c) { return "<b>" + n + '</b><div class="bar1"><i style="--c:' + c + ";width:" + v + '%"></i></div><span class="pc">' + v + "%</span>"; }
  function mine() {
    if (!chart() || edit) return form();
    var o = head(), B = bal(), hi = B.e.indexOf(Math.max.apply(0, B.e)), lo = B.e.indexOf(Math.min.apply(0, B.e)), mo = B.m.indexOf(Math.max.apply(0, B.m)), notes = [];
    if (!C.known) notes.push(t("noT")); if (C.moon2) notes.push(t("moon2", { a: sg(C.moon2[0]), b: sg(C.moon2[1]) })); if (C.sun2) notes.push(t("sun2", { a: sg(C.sun2[0]), b: sg(C.sun2[1]) })); if (C.known && C.dst) notes.push(t("dst")); if (C.h && C.h.system === "whole") notes.push(t("polar"));
    o += '<div class="st"><h1>' + one() + '</h1></div><div class="whl">' + wheel(C) + '</div><div class="pk1" id="pk" aria-live="polite">' + t("tap") + "</div>" + (notes.length ? '<p class="cap2">' + notes.join(en() ? " " : "") + "</p>" : "");
    var b3 = []; if (C.h) b3.push([D.ASC[0], Math.floor(C.h.asc / 30), D.ASC[2], "Asc"]); b3.push([D.P.Moon[0], C.pos.Moon.sign, D.P.Moon[2], "Moon"], [D.P.Sun[0], C.pos.Sun.sign, D.P.Sun[2], "Sun"]);
    o += '<div class="sec big3"><h2>' + (C.h ? t("b3") : en() ? "The two that matter most" : "最重要的两个") + "</h2>" + b3.map(function (x) { return "<div>" + gly(x[1]) + "<b>" + L(x[0]) + " " + sg(x[1]) + "</b><i>" + L(x[2]) + "</i><p>" + L(D.IN[x[3]][x[1]]) + "</p></div>"; }).join("") + "</div>";
    o += '<div class="sec"><h2>' + t("el") + '</h2><div class="pr1">' + B.e.map(function (v, i) { return rowp(L(D.EL[i][0]), v, ["#bd5238", "#7d9471", "#b98a3a", "#24344a"][i]); }).join("") + "</div><p>" + L(D.EL[hi][1]) + "</p><p>" + L(D.EL[lo][2]) + '</p><div class="pr1">' + B.m.map(function (v, i) { return rowp(L(D.MO[i][0]), v, "#1f1c19"); }).join("") + "</div><p>" + (en() ? "Your pace: " + L(D.MO[mo][1]).toLowerCase() + " best." : "你做事最像「" + D.MO[mo][0][0] + "」：" + D.MO[mo][1][0] + "。") + "</p></div>";
    o += '<div class="sec"><h2>' + t("pl") + "</h2>" + S.P.map(function (p) { return '<details class="li" data-l="' + p + '"><summary><b>' + pn(p) + "</b><i>" + place(p) + '</i></summary><p class="why">' + cap(L(D.P[p][2])) + "</p><p>" + says(p) + "</p></details>"; }).join("") + "</div>";
    if (C.h) o += '<div class="sec"><h2>' + t("hs") + "</h2>" + D.H.map(function (h, i) { var s = Math.floor(C.h.cusps[i] / 30), ps = S.P.filter(function (p) { return C.pos[p].house === i + 1; }), w = L(D.S[s][4]); return '<details class="li"><summary><b>' + (i + 1) + " · " + L(h[0]) + "</b><i>" + (ps.length ? ps.map(pn).join(en() ? ", " : "、") : sg(s)) + '</i></summary><p class="why">' + L(h[1]) + (en() ? ". " + cap(t("cu", { s: sg(s) })) + "." : "。" + t("cu", { s: sg(s) }) + "。") + "</p><p>" + (ps.length ? t("way", { w: w }) + (en() ? " " : "") + ps.map(function (p) { return inH(p, i + 1); }).join(en() ? " " : "") : t("empty", { w: w })) + "</p></details>"; }).join("") + "</div>";
    o += '<div class="sec"><h2>' + t("as") + "</h2>" + C.asp.slice(0, 8).map(function (a) { return '<details class="li"><summary><b>' + (en() ? pn(a.a) + " " + D.K[a.k][1] + " " + pn(a.b) : pn(a.a) + "和" + pn(a.b) + D.K[a.k][0]) + "</b><i>" + D.K[a.k][2] + (en() ? ", " : "，") + t("deg", { n: f1(a.orb) }) + "</i></summary><p>" + aspx(a) + "</p></details>"; }).join("") + "</div>";
    o += '<div class="ac1"><button class="btn pri" data-go="today">' + t("see") + '</button><button class="btn" data-act="save">' + t("save") + '</button><button class="btn" data-act="link">' + t("link") + '</button></div><p class="ft"><button data-act="edit">' + t("re") + '</button><button data-act="del">' + t("del") + "</button><br>" + t("priv") + "<br>" + t("fun") + "</p>";
    app.innerHTML = o; count("星盘", "看星盘"); if (window.Count) Count.who(app.querySelector(".ac1"), "星盘");
  }
  function tapP(g) { [].forEach.call(app.querySelectorAll(".whl .on"), function (x) { x.classList.remove("on"); }); g.classList.add("on"); var p = g.getAttribute("data-p"); $("pk").innerHTML = "<b>" + pn(p) + " · " + place(p) + "</b>" + says(p); }

  /* ---------- 分享图（不印生日） ---------- */
  function wrap(s, n) { var o = [], l = ""; (en() ? s.split(/(\s+)/) : s.split("")).forEach(function (w) { if ((l + w).length > n && l && !/^[，。、：\s]$/.test(w)) { o.push(l.trim()); l = ""; } l += w; }); if (l.trim()) o.push(l.trim()); return o; }
  function inner(s) { return s.replace(/^<svg[^>]*>/, "").replace(/<\/svg>$/, ""); }
  function card() {
    var o = '<rect width="900" height="1200" fill="#f3efe8"/>', ink = "#1f1c19", y;
    if (tab === "chart") { o += '<g transform="translate(90 70) scale(1.8)">' + inner(wheel(C)) + "</g>"; y = 880; one().split(en() ? ", " : "，").forEach(function (l) { o += txt(450, y, l, en() ? 50 : 42, ink); y += en() ? 60 : 66; }); o += txt(450, 1130, "amber319.com/star", 25, "#8a6638", { f: EF, s: 2 }); }
    else { var R = cur; o += '<rect x="60" y="60" width="780" height="520" rx="18" fill="' + NAVY + '"/><g transform="translate(140 64.5) scale(1.55)">' + inner(sky(R)).replace(/^<rect[^>]*>/, "") + "</g>"; o += txt(60, 636, day(R.day) + " · " + sg(R.sign), 27, "#7b736a", { a: "start" }) + txt(840, 722, R.total, 130, ink, { a: "end", f: EF }); y = 710; (en() ? wrap(told(R), 24) : told(R).replace(/([，。])(?=.)/g, "$1\n").split("\n").reduce(function (a, x) { return a.concat(wrap(x, 11)); }, [])).forEach(function (l) { o += txt(60, y, l, en() ? 50 : 48, ink, { a: "start" }); y += 66; }); y = 900; S.AREA.forEach(function (a) { o += txt(60, y, L(D.AREA[a]), en() ? 33 : 30, ink, { a: "start" }); for (var i = 0; i < 100; i++) o += '<rect x="' + (190 + i * 5.6) + '" y="' + (y - 9) + '" width="' + (i < R.score[a] ? 2.8 : 1) + '" height="18" fill="' + (i < R.score[a] ? AC[a] : "#cfc8bd") + '"/>'; o += txt(840, y, R.score[a], 36, ink, { a: "end", f: EF }); y += 56; }); o += txt(60, 1140, "amber319.com/star", 25, "#8a6638", { f: EF, s: 2, a: "start" }) + txt(840, 1140, en() ? "Just for fun" : "仅供娱乐", 22, "#7b736a", { a: "end" }); }
    return '<svg xmlns="http://www.w3.org/2000/svg" width="900" height="1200" viewBox="0 0 900 1200">' + o + "</svg>";
  }
  function saveImg() {
    var im = new Image(), bad = function () { toast(t("noimg")); }; im.onerror = bad; im.onload = function () { try { var c = document.createElement("canvas"); c.width = 1080; c.height = 1440; c.getContext("2d").drawImage(im, 0, 0, 1080, 1440); over(c.toDataURL("image/jpeg", .93)); } catch (e) { bad(); } };
    im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(card()); count(tab === "chart" ? "星盘" : "每日运势", "存图");
  }
  function over(u) { var v = document.createElement("div"); v.className = "ov"; v.setAttribute("role", "dialog"); v.innerHTML = '<img alt=""><p>' + t("long") + '</p><div class="row2"><a class="btn" download="amber-star.jpg">' + t("dl") + '</a><button class="btn">' + t("close") + "</button></div>"; v.querySelector("img").src = u; v.querySelector("a").href = u; var b = v.querySelector("button"); function x() { v.remove(); removeEventListener("keydown", k); } function k(e) { if (e.key === "Escape") x(); } addEventListener("keydown", k); b.onclick = x; v.onclick = function (e) { if (e.target === v) x(); }; document.body.appendChild(v); b.focus(); }
  function link() { var u = "https://amber319.com/star/" + (tab === "chart" ? "#chart" : ""), s = t(tab === "chart" ? "shareC" : "shareT") + u, a = document.createElement("textarea"), ok = false; a.value = s; a.readOnly = true; a.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"; document.body.appendChild(a); a.select(); try { a.setSelectionRange(0, s.length); ok = document.execCommand("copy"); } catch (e) {} a.remove(); toast(ok ? t("copied") : t("nocopy") + u); count(tab === "chart" ? "星盘" : "每日运势", "复制链接"); }

  function render() { document.title = t("title"); if (tab === "chart") mine(); else today(); }
  app.addEventListener("click", function (e) {
    var b = e.target.closest("[data-go],[data-s],[data-d],[data-act],[data-p]"); if (!b) return; var a = b.getAttribute("data-act"), v;
    if (b.hasAttribute("data-p")) return tapP(b);
    if ((v = b.getAttribute("data-go"))) { tab = v; edit = false; if (v === "today" && b.className.indexOf("pri") > 0) view = "me"; try { history.replaceState(null, "", "#" + v); } catch (x) {} render(); return scrollTo(0, 0); }
    if ((v = b.getAttribute("data-s")) != null) { var first = view == null; view = v === "me" ? "me" : +v; off = 0; if (v !== "me" && !st.b) { st.s = +v; save(); } render(); if (first) scrollTo(0, 0); return; }
    if ((v = b.getAttribute("data-d")) != null) { off = +v; var y = scrollY; render(); scrollTo(0, y); var h = app.querySelector(".hd"); if (h) h.scrollIntoView({ block: "start", behavior: matchMedia("(prefers-reduced-motion:reduce)").matches ? "auto" : "smooth" }); return; }
    if (a === "save") saveImg(); else if (a === "link") link(); else if (a === "edit") { edit = true; city = null; render(); scrollTo(0, 0); } else if (a === "del") { if (b.getAttribute("data-sure")) { delete st.b; C = null; city = null; F = {}; view = null; save(); render(); scrollTo(0, 0); toast(t("deld")); } else { b.setAttribute("data-sure", "1"); b.textContent = t("delq"); } }
  });
  app.addEventListener("keydown", function (e) { if ((e.key === "Enter" || e.key === " ") && e.target.hasAttribute("data-p")) { e.preventDefault(); tapP(e.target); } });
  addEventListener("hashchange", function () { var h = location.hash === "#chart" ? "chart" : "today"; if (h !== tab) { tab = h; edit = false; render(); scrollTo(0, 0); } });
  var opened = new Date().toDateString(); document.addEventListener("visibilitychange", function () { if (!document.hidden && new Date().toDateString() !== opened) { opened = new Date().toDateString(); off = 0; if (tab === "today") render(); } });
  document.addEventListener("langchange", render); render();
})();
