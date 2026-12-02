/* 我的画像：把本地档案画成一幅会慢慢长大的画。全部在浏览器里完成。 */
(function () {
  "use strict";
  var P = window.Portrait, $ = function (id) { return document.getElementById(id); };
  var L = function (zh, en) { return I18N.pick({ zh: zh, en: en }); };
  var WX = [
    { v: 1, zh: "雨", en: "Rain", c: "#6f8296" }, { v: 2, zh: "雾", en: "Fog", c: "#8d8783" },
    { v: 3, zh: "云", en: "Cloud", c: "#b9ae9f" }, { v: 4, zh: "晴", en: "Clear", c: "#dcbb8c" },
    { v: 5, zh: "光", en: "Glow", c: "#f2c06e" }
  ];
  // 四种气质的底色（与首页同一调色板，低饱和）
  function groupOf(code) {
    if (!code) return null;
    if (code[1] === "N") return code[2] === "T" ? { k: "NT", c: [143, 163, 184] } : { k: "NF", c: [158, 176, 150] };
    return code[3] === "J" ? { k: "SJ", c: [201, 162, 122] } : { k: "SP", c: [214, 140, 108] };
  }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { var a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }

  /* 画像只读长期档案（profile）；流水（log）只用于时间线里的“最近发生” */
  function model() {
    var s = P.get(), p = s.profile;
    var mb = p.mbti.length ? p.mbti[p.mbti.length - 1] : null, at = p.attach.length ? p.attach[p.attach.length - 1] : null;
    var cards = Object.keys(s.cards).map(function (id) { var c = s.cards[id]; return { id: id, n: c.n, rev: c.rev, last: c.last }; })
      .sort(function (a, b) { return b.last - a.last; });
    var draws = cards.reduce(function (x, c) { return x + c.n; }, 0);
    var moods = Object.keys(p.mood).sort().map(function (k) { return { k: k, v: p.mood[k].v, tags: p.mood[k].tags }; });
    var plays = s.log.filter(function (e) { return e.k === "radio"; }).length;
    return { s: s, mb: mb, at: at, cards: cards, draws: draws, moods: moods, plays: plays, notes: Object.keys(p.notes).length, mind: s.legacy.mindCount };
  }

  /* ---------- 画：挂在白墙上的一幅光绘（和「我猜你怎么选」同一套画框与光丝，见 guess-art.js） ----------
   * 每一束光对应一样东西，数据变了画就变：
   *   人格 → 主光束：颜色是四种气质之一，四个维度越鲜明，光束弯得越厉害
   *   依恋 → 第二束：怕靠近越多，离主光束越远；怕失去越多，缠绕得越紧
   *   心情 → 第三束：颜色是你最常见的天气，记得越多天越宽
   *   塔罗 → 光束上的亮点：每张见过的牌一颗（最多 9 颗），同一张牌永远在同一处 */
  var TEMP = { NT: { rgb: "126,156,255", zh: "思考者", en: "Thinker" }, NF: { rgb: "120,214,176", zh: "理想主义者", en: "Idealist" },
    SJ: { rgb: "255,196,128", zh: "守护者", en: "Guardian" }, SP: { rgb: "255,150,128", zh: "探险家", en: "Explorer" } };
  var WXN = { 1: ["雨天里的", "in the Rain"], 2: ["雾里的", "in the Fog"], 3: ["云下的", "under Clouds"], 4: ["晴天里的", "in Clear Weather"], 5: ["发着光的", "Aglow"] };
  function tempOf(code) { return code ? (code[1] === "N" ? (code[2] === "T" ? "NT" : "NF") : (code[3] === "J" ? "SJ" : "SP")) : null; }
  function domMood(m) { if (!m.moods.length) return null; var c = [0, 0, 0, 0, 0, 0]; m.moods.forEach(function (x) { c[x.v]++; }); return c.indexOf(Math.max.apply(null, c)); }
  function strokes(m) { return m.s.profile.mbti.length + m.s.profile.attach.length + m.moods.length + m.draws + m.notes; }
  /* ---------- 「它看到的你」：只说数据撑得住的话，每句都写出依据 ----------
   * 依据（只是自我了解的参考，不是诊断）：
   *  · 心情：每天记一次的日记研究里，一个人平均心情要记上一周左右才稳定 → 少于 7 天不起名、不下结论
   *  · 心情只说三件事：平均在什么天气、起伏大不大、哪些事和好天/坏天一起出现（Russell 情绪环形模型的「愉快程度」一轴）
   *  · 16 型：四个字母重测时常会变，变的几乎都是接近 50% 的维度 → 只写离 50% 远的维度，接近的写「两边都有」，不靠近的才用来起名
   *  · 依恋：按「怕失去 / 怕靠近」两个分数说（ECR 焦虑—回避两个维度），不只给一个类型名
   *  · 塔罗：不拿来推断性格，只记录你问过什么
   *  · 避免「巴纳姆效应」（笼统的话人人觉得准）：每句话都具体、能对上你自己的记录 */
  var MIN_DAYS = 7;
  var WXW = { 1: ["雨", "Rain"], 2: ["雾", "Fog"], 3: ["多云", "Cloud"], 4: ["晴", "Clear"], 5: ["光", "Glow"] };
  var STEADY = { 1: "常在雨里的", 2: "常在雾里的", 3: "常在云下的", 4: "常在晴天里的", 5: "常发着光的" };
  var MOSTLY = { 1: "多半在雨里的", 2: "多半在雾里的", 3: "多半在云下的", 4: "多半是晴天的", 5: "多半发着光的" };
  var DIMN = [["外向", "内向", "Extraversion", "Introversion"], ["实感", "直觉", "Sensing", "Intuition"], ["思考", "情感", "Thinking", "Feeling"], ["判断", "感知", "Judging", "Perceiving"]];
  function clear(p) { return Math.abs(p - 50) >= 7.5; }                  // 与 16 型结果页「几乎各占一半」的界线一致
  function md(t) { var d = new Date(t); return I18N.en ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : (d.getMonth() + 1) + "月" + d.getDate() + "日"; }
  function moodStats(m) {
    var vs = m.moods.map(function (x) { return x.v; }), n = vs.length;
    if (!n) return null;
    var mean = vs.reduce(function (a, b) { return a + b; }, 0) / n;
    var sd = Math.sqrt(vs.reduce(function (a, b) { return a + (b - mean) * (b - mean); }, 0) / n);
    var tags = {};
    m.moods.forEach(function (x) { (x.tags || []).forEach(function (t) { (tags[t] = tags[t] || []).push(x.v); }); });
    var links = [];
    Object.keys(tags).forEach(function (t) {
      var w = tags[t], wo = n - w.length;
      if (w.length < 3 || wo < 3) return;                                   // 两边都至少 3 天才比较
      var mw = w.reduce(function (a, b) { return a + b; }, 0) / w.length, mo = (mean * n - mw * w.length) / wo;
      var diff = (mw < mo ? -1 : 1) * Math.round(Math.abs(mw - mo) * 10) / 10;   // 正负对称取整                           // 先按显示的一位小数取整，再和 0.6 比
      if (Math.abs(diff) >= 0.6) links.push({ t: t, d: diff, k: w.length });
    });
    links.sort(function (a, b) { return Math.abs(b.d) - Math.abs(a.d); });
    var cnt = [0, 0, 0, 0, 0, 0]; vs.forEach(function (v) { cnt[v]++; });
    var mx = Math.max.apply(null, cnt), top = cnt.indexOf(mx), ties = [];
    cnt.forEach(function (c, v) { if (v && c === mx) ties.push(v); });      // 一样多的几种天气都要说出来
    return { n: n, mean: mean, sd: sd, w: top, k: mx, ties: ties, share: ties.length > 1 ? 0 : mx / n, lo: Math.min.apply(null, vs), hi: Math.max.apply(null, vs), links: links.slice(0, 3) };
  }
  function hasPct(mb) { return !!mb && Array.isArray(mb.pct) && mb.pct.some(function (v) { return v !== 50; }); }   // 全是 50 = 旧记录没有百分比
  function codeOf(p) { return (p[0] > 50 ? "E" : "I") + (p[1] > 50 ? "S" : "N") + (p[2] > 50 ? "T" : "F") + (p[3] > 50 ? "J" : "P"); }
  function nounOf(mb) {                                                     // 只看百分比；决定气质的两个维度都不靠近 50% 时才用气质起名
    if (!hasPct(mb)) return null;
    var p = mb.pct, sn = p[1], key = tempOf(codeOf(p));
    if (!clear(sn)) return null;
    if (key === "NT" || key === "NF") return clear(p[2]) ? TEMP[key] : null;
    return clear(p[3]) ? TEMP[key] : null;
  }
  function insight(m) {
    var st = moodStats(m), need = MIN_DAYS - (st ? st.n : 0), noun = nounOf(m.mb), lines = [];
    var title;
    if (need > 0) title = ["还在显影", "Still Developing"];
    else {
      var nz = noun ? noun.zh : "人", ne = noun ? noun.en : "Soul";       // 某种天气占一半以上才用它起名；占七成以上才说「常」
      var often = st.share >= 0.7 && st.sd < 1.1;                           // 「常」：占七成以上，而且整体起伏不大
      title = st.share <= 0.5 ? ["天气多变的" + nz, "A Changeable-Weather " + ne]
        : [(often ? STEADY : MOSTLY)[st.w] + nz, (often ? "A Steady " : "A Mostly ") + WXW[st.w][1] + "-Day " + ne];
    }
    if (st && st.n >= MIN_DAYS) {
      var basis = L("依据：你 " + st.n + " 天的心情记录", "Based on " + st.n + " days of mood notes");
      lines.push([st.ties.length > 1
        ? L("这 " + st.n + " 天里，" + st.ties.map(function (v) { return "「" + WXW[v][0] + "」"; }).join("和") + "一样多，各 " + st.k + " 天。", "Of these " + st.n + " days, " + st.ties.map(function (v) { return "“" + WXW[v][1] + "”"; }).join(" and ") + " tie at " + st.k + " days each.")
        : L("这 " + st.n + " 天里，「" + WXW[st.w][0] + "」最多，有 " + st.k + " 天。", "Of these " + st.n + " days, “" + WXW[st.w][1] + "” came up most: " + st.k + " days."), basis]);
      lines.push([st.sd < 0.7 ? L("起伏不大，大多数日子都差不多。", "Not much swing — most days feel alike.")
        : st.sd >= 1.1 ? L("起伏比较大：最低到「" + WXW[st.lo][0] + "」，最高到「" + WXW[st.hi][0] + "」。", "Quite a swing: from “" + WXW[st.lo][1] + "” to “" + WXW[st.hi][1] + "”.")
        : L("有起伏，但不算大。", "Some swing, not a lot."), basis]);
      st.links.forEach(function (x) {
        var nm = window.DailyQ ? DailyQ.tagName(x.t, I18N.en) : x.t, up = x.d > 0, g = Math.abs(x.d).toFixed(1);
        lines.push([up ? L("有「" + nm + "」的日子，你的天气平均高 " + g + " 档。", "On days with “" + nm + "” your weather is " + g + " steps brighter.")
          : L("有「" + nm + "」的日子，你的天气平均低 " + g + " 档。", "On days with “" + nm + "” your weather is " + g + " steps lower."),
          L("依据：" + x.k + " 天带「" + nm + "」的记录，和其余日子比", "Based on " + x.k + " tagged days vs. the rest")]);
      });
    } else if (st) lines.push([L("再记 " + need + " 天心情，它才开始总结你的天气。只有 " + st.n + " 天，说了也不准。", "Note your mood " + need + " more day" + (need > 1 ? "s" : "") + " before it sums up your weather — with only " + st.n + ", anything it said would be a guess."), L("规则：至少 7 天心情记录才开始总结", "Rule: at least 7 days of mood notes before any summary")]);
    if (hasPct(m.mb)) {
      var p = m.mb.pct, strong = [], even = [];
      p.forEach(function (v, d) {
        var a = v > 50, pc = Math.round(a ? v : 100 - v), nm = DIMN[d];
        if (Math.abs(v - 50) >= 15) strong.push(L((a ? nm[0] : nm[1]) + " " + pc + "%", (a ? nm[2] : nm[3]) + " " + pc + "%"));
        else if (!clear(v)) even.push(L(nm[0] + "和" + nm[1], nm[2] + " and " + nm[3]));
      });
      var b = L("依据：16 型人格测试，" + md(m.mb.at), "Based on 16 Personalities, " + md(m.mb.at));
      if (strong.length) lines.push([L("你明显偏向：" + strong.join("、") + "。", "Clear leanings: " + strong.join(", ") + "."), b]);
      if (even.length) lines.push([L(even.join("、") + "，你两边都有——这几项最容易在重测时变。", even.join("; ") + ": you're close to even — these flip most often on a retest."), b]);
      var codes = m.s.profile.mbti.map(function (r) { return r.code; }).filter(function (c, i, a) { return a.indexOf(c) === i; });
      if (codes.length > 1) lines.push([L("你测过 " + m.s.profile.mbti.length + " 次，结果有 " + codes.join("、") + "。这里只按最近一次的百分比来说。", "You've taken it " + m.s.profile.mbti.length + " times (" + codes.join(", ") + "). This uses your latest percentages only."), b]);
    }
    if (m.at) {
      var anx = m.at.anx, avo = m.at.avo;
      lines.push([L("这次测试里：怕失去 " + anx + " 分，怕靠近 " + avo + " 分（满分 100）。前者越高，越容易担心对方离开；后者越高，越想保持距离。",
        "In this test: fear of loss " + anx + ", fear of closeness " + avo + " (out of 100). The higher the first, the more you worry they'll leave; the higher the second, the more you tend to want some distance."),
        L("依据：恋爱安全感说明书（参考 ECR 量表的「焦虑—回避」两个维度），" + md(m.at.at), "Based on the Love Security Guide (anxiety–avoidance, after the ECR), " + md(m.at.at))]);
    }
    return { title: title, need: need, lines: lines };
  }
  function titleOf(m) { return insight(m).title; }
  function portraitPlan(m) {
    var GA = window.PortraitArt, A = GA.art, w = A.w, h = A.h;
    var seed = hash("portrait|" + m.s.since), R = GA.rng(seed);
    var pct = m.mb ? m.mb.pct : [50, 50, 50, 50], amp = pct.map(function (p) { return Math.abs(p - 50) / 50; });
    // 主光束：从左下到右上，四个控制点的偏移来自四个维度
    function line(off, sgn) {
      var pts = [];
      for (var k = 0; k <= 5; k++) {
        var t = k / 5, x = -14 + (w + 28) * t, y = h * 0.95 - h * 0.9 * t;
        var o = (k > 0 && k < 5 ? (amp[k - 1] * 34 + 6) * (k % 2 ? 1 : -1) * sgn : 0) + off * Math.sin(t * Math.PI) + (R() - 0.5) * 6;
        pts.push([x + o * 0.75, y + o * 0.65]);
      }
      return pts;
    }
    var ribbons = [], rgb = [], glows = [];
    var main = m.mb ? TEMP[tempOf(m.mb.code)].rgb : "236,230,220";
    ribbons.push(GA.ribbonFrom(line(0, 1), seed + 1, m.mb ? 16 : 9)); rgb.push(main);
    if (m.at) {
      var avo = m.at.avo / 100, anx = m.at.anx / 100, r2 = GA.ribbonFrom(line(-(12 + avo * 46), -1), seed + 2, 12);
      r2.twists = 1 + anx * 2.2; ribbons.push(r2); rgb.push("255,178,142");
    }
    var ms0 = moodStats(m), d = ms0 ? ms0.w : null;                       // 和标题用同一个「平均天气」
    if (d) {
      var col = hex(WX[d - 1].c).join(","), r3 = GA.ribbonFrom(line(30 + R() * 14, 1), seed + 3, 6 + Math.min(14, m.moods.length / 3));
      ribbons.push(r3); rgb.push(col);
    }
    m.cards.slice(0, 9).forEach(function (c, i) {
      var rb = ribbons[i % ribbons.length], hsh = hash("card|" + c.id), at = 0.12 + ((hsh % 1000) / 1000) * 0.76;
      var pt = rb.base[Math.floor(at * (rb.base.length - 1))];
      glows.push([pt[0], pt[1], i]);
    });
    return { seed: seed, ribbons: ribbons, rgb: rgb, glows: glows };
  }
  function cardTexts(m) {
    var t = titleOf(m), n = strokes(m), d = P.day().replace(/-/g, ".");
    if (I18N.en) return {                                                  // 英文版：卡片上一个中文字都不留
      topL: "AMBER — ROOM 01", topR: "MY PORTRAIT",
      who: m.mb ? m.mb.code : "YOU",
      title: t[1], en: "Light, " + n + " moment" + (n === 1 ? "" : "s") + ", one person.",
      med1: "", med2: "",
      kn: "DEVELOPED",
      s1: String(m.moods.length), s1l: m.moods.length === 1 ? "mood day" : "mood days",
      s2: String(m.cards.length), s2l: m.cards.length === 1 ? "card" : "cards",
      edL: "EDITION " + d, edR: "AMBER319.COM/ME"
    };
    return {
      topL: "AMBER — ROOM 01", topR: "我的画像 · PORTRAIT",
      who: m.mb ? m.mb.code : "YOU",
      title: t[0], en: t[1],
      med1: "光，" + n + " 个瞬间，一个人。", med2: "Light, " + n + " moment" + (n === 1 ? "" : "s") + ", one person.",
      kn: "显影 · DEVELOPED",
      s1: String(m.moods.length), s1l: "天心情 · days",
      s2: String(m.cards.length), s2l: "张牌 · cards",
      edL: "EDITION " + d, edR: "AMBER319.COM/ME"
    };
  }
  var card = null, shownKey = null;
  function drawScreen(m) {
    var t = titleOf(m), key = JSON.stringify([m.s.since, m.mb, m.at, m.moods.map(function (x) { return x.v; }), m.cards.map(function (c) { return c.id; }), strokes(m), I18N.lang]);   // 画用到的每一样都在里面：变了就重画
    $("ptitle").textContent = L(t[0], t[1]);
    if (key === shownKey && card) return;                                 // 数据没变：不重建画
    shownKey = key;
    if (card) { card.destroy(); card = null; }
    var wrap = $("artwrap"), cv = document.createElement("canvas");
    cv.className = "pc"; cv.setAttribute("role", "img"); cv.setAttribute("aria-label", L("你的画像：", "Your portrait: ") + L(t[0], t[1]));
    wrap.querySelector(".pc") && wrap.removeChild(wrap.querySelector(".pc"));
    wrap.insertBefore(cv, wrap.firstChild);
    function broken() { if (card) card.destroy(); card = null; $("bSave").style.display = "none"; say(L("这台设备画不出画像，截图也能保存。", "This device couldn't draw the portrait — a screenshot works too."), true); }
    try { card = new PortraitArt.Card(cv, null, cardTexts(m), { plan: portraitPlan(m), onFail: broken }); $("bSave").style.display = ""; }
    catch (e) { broken(); }
    develop(m);
  }
  /* 惊喜：每次打开都像在暗房里显影；比上次多了几笔，会告诉你 */
  function develop(m) {
    var wrap = $("artwrap"), n = strokes(m), seen = 0, k = "amber_me_seen";
    try { seen = +localStorage.getItem(k) || 0; localStorage.setItem(k, String(n)); } catch (e) {}
    var fresh = $("fresh");
    if (n > seen && seen > 0) { fresh.textContent = L("比上次多了 " + (n - seen) + " 笔", (n - seen) + " new stroke" + (n - seen > 1 ? "s" : "") + " since last time"); fresh.hidden = false; }
    else fresh.hidden = true;
    wrap.classList.remove("dev"); void wrap.offsetWidth;
    if (window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    wrap.classList.add("dev");
  }

  /* ---------- 文字部分 ---------- */
  function fmtDate(t) { var d = new Date(t); return I18N.en ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : (d.getMonth() + 1) + "月" + d.getDate() + "日"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cardName(id) { return P.name("card", id, I18N.lang); }
  function attName(type) { return P.name("attach", type, I18N.lang); }

  var tlDays = 7, tlKind = "all", tlOpen = {};
  var TPN = { career: ["工作 / 学业", "Work / Study"], love: ["感情", "Love"], money: ["物质", "Money"], self: ["自我状态", "Myself"], general: ["其他", "Other"] };
  document.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("#tlMore, #tlKinds button") : null;
    if (!t) return;
    if (t.id === "tlMore") tlDays += 14; else { tlKind = t.getAttribute("data-k"); tlDays = 7; }
    render();
  });
  document.addEventListener("toggle", function (e) { var d = e.target; if (d && d.tagName === "DETAILS" && d.dataset.day) tlOpen[d.dataset.day] = d.open; }, true);   // 记住哪天被展开，重画时不收回去
  function render() {
    var m = model(), s = m.s, p = s.profile, any = m.mb || m.at || m.moods.length || m.draws || m.mind || m.notes;
    $("since").textContent = any ? (I18N.en ? "Since " : "开始于 ") + fmtDate(s.since) : "My Portrait";
    drawScreen(m);
    var ins = insight(m);
    $("seen").innerHTML = ins.lines.length ? ins.lines.map(function (x) { return '<li><p class="sl">' + esc(x[0]) + '</p><p class="sb mono">' + esc(x[1]) + "</p></li>"; }).join("")
      : '<li><p class="sl">' + esc(L("还没有可以说的。记几天心情、做一个测试，它才开始认识你。", "Nothing to say yet. Note a few days of mood or take a test, and it starts to know you.")) + "</p></li>";

    var lq = I18N.en ? "?lang=en" : "";
    var F = [];
    F.push(m.mb
      ? fact(L("人格", "Personality"), m.mb.code, L("最近一次 · ", "Latest · ") + fmtDate(m.mb.at) + (p.mbti.length > 1 ? L(" · 共 " + p.mbti.length + " 次", " · " + p.mbti.length + " results") : ""), "/mbti/" + lq, L("再测一次 →", "Retake →"))
      : fact(L("人格", "Personality"), "—", L("做完 16 型人格，这里会出现你的星云。", "Finish the 16 Personalities test to add your nebula."), "/mbti/" + lq, L("去测 →", "Take it →")));
    F.push(m.at
      ? fact(L("依恋", "Attachment"), attName(m.at.type), L("怕失去 ", "Fear of loss ") + m.at.anx + "% · " + L("怕靠近 ", "Fear of closeness ") + m.at.avo + "%", "/attachment/" + lq, L("看说明书 →", "Open guide →"), true)
      : fact(L("依恋", "Attachment"), "—", L("做完恋爱安全感说明书，画里会多出两颗互相绕行的星。", "Take the Love Security Guide to add two orbiting stars."), "/attachment/" + lq, L("去测 →", "Take it →")));
    var dom = null;
    if (m.moods.length) { var cnt = [0, 0, 0, 0, 0, 0]; m.moods.forEach(function (x) { cnt[x.v]++; }); dom = WX[cnt.indexOf(Math.max.apply(null, cnt)) - 1]; }
    F.push(fact(L("心情天气", "Inner weather"), m.moods.length ? String(m.moods.length) : "0",
      dom ? (m.moods.length >= MIN_DAYS ? (function (q) { var nm = q.ties.map(function (v) { return L(WXW[v][0], WXW[v][1]); }); return (q.ties.length > 1 ? L("一样多：", "Tied: ") + nm.join(L("、", ", ")) + L("（各 ", " (") + q.k + L(" 天）", " days each)") : L("最多：", "Most often: ") + nm[0] + L("（" + q.k + "/" + m.moods.length + " 天）", " (" + q.k + "/" + m.moods.length + " days)")); })(moodStats(m)) : L("还差 " + (MIN_DAYS - m.moods.length) + " 天才开始总结", (MIN_DAYS - m.moods.length) + " more days before any summary")) : L("在「今天」里点一下，就是一天。", "One tap in Today adds a day."), "/today/" + lq, L("今天 →", "Today →")));
    F.push(fact(L("塔罗", "Tarot"), String(m.draws), m.cards.length ? L("见过 " + m.cards.length + " / 78 张牌，每一张都是画里的一颗星。", m.cards.length + " of 78 cards seen — each one a star in the picture.") : L("每一张牌都是画里的一颗星。", "Every card becomes a star in the picture."), "/tarot/" + lq, L("抽一张 →", "Draw →")));
    if (m.mind) F.push(fact(L("心境自评", "Mood check-ins"), String(m.mind), L("保存在心境自评里，分数不在画像中显示。", "Kept inside Mood Check-in; scores are not shown here."), "/mind/" + lq, L("查看 →", "View →")));
    if (m.notes) F.push(fact(L("写给今天", "Notes to today"), String(m.notes), L("你写下的话，只有你看得到。", "What you've written — visible only to you."), "/today/" + lq, ""));
    $("facts").innerHTML = '<div class="facts">' + F.join("") + "</div>";

    // 日历：最近 12 周，周一开头
    var today = new Date(), start = new Date(); start.setDate(start.getDate() - 7 * 11 - ((today.getDay() + 6) % 7));
    var cells = [], d0 = new Date(start);
    while (d0 <= today) {
      var k = P.day(d0), mm = p.mood[k];
      cells.push('<i title="' + k + '"' + (mm ? ' style="background:' + WX[mm.v - 1].c + '"' : "") + "></i>");
      d0.setDate(d0.getDate() + 1);
    }
    $("cal").innerHTML = '<div class="cal">' + cells.join("") + "</div>";
    $("calHead").textContent = L("最近 12 周", "Last 12 weeks");

    // 牌的收藏（长期档案，按最近一次抽到排序）
    var cs = m.cards.slice(0, 30);
    $("cardsBlk").style.display = cs.length ? "" : "none";
    $("cardsN").textContent = m.cards.length ? m.cards.length + " / 78" : "";
    $("cards").innerHTML = cs.map(function (t) {
      return '<a href="/tarot/' + lq + '"><img loading="lazy" alt="" src="/tarot/cards/' + esc(t.id) + '.jpg"><span>' + esc(cardName(t.id)) + (t.n > 1 ? " ×" + t.n : "") + "</span></a>";
    }).join("");

    // 时间线：每一条都写清「当时被问了什么」和「你的回答 / 选择」。测试、抽牌、心情、回答来自长期档案；听歌来自最近的流水
    var rows = [], DQ = window.DailyQ, en = I18N.en;
    function noon(k) { return new Date(+k.slice(0, 4), +k.slice(5, 7) - 1, +k.slice(8, 10), 12).getTime(); }
    // 每条：[时间, 种类, 标签, 内容, 收起时的一句短摘要]
    p.mbti.forEach(function (r) { rows.push([r.at, "test", L("16 型人格测试", "16 Personalities"), r.code, r.code]); });
    p.attach.forEach(function (r) { rows.push([r.at, "test", L("恋爱安全感说明书", "Love Security Guide"), attName(r.type), attName(r.type)]); });
    Object.keys(p.draws).forEach(function (id) {
      var w = p.draws[id], names = w.c.map(function (x) { return cardName(x[0]) + (x[1] ? L("（逆位）", " (reversed)") : ""); }).join(" · ");
      if (id[0] === "d") rows.push([w.at, "card", L("今日一张牌", "Card of the day"), names, L("今日牌 ", "Card: ") + names]);
      else rows.push([w.at, "tarot", L("夜曲塔罗", "Nocturne Tarot") + (w.tp ? " · " + L(TPN[w.tp][0], TPN[w.tp][1]) : "") + (w.q ? L(" · 你问：" + w.q, " · you asked: " + w.q) : w.tp ? "" : L(" · 这次没有记下问题", " · no question saved this time")),
        names, w.tp ? L("塔罗 · " + TPN[w.tp][0], "Tarot · " + TPN[w.tp][1]) : L("塔罗 " + w.c.length + " 张", "Tarot ×" + w.c.length)]);   // 收起时写问的是哪一类
    });
    Object.keys(p.notes).forEach(function (k) { rows.push([noon(k), "note", L("写给今天", "A note to today"), p.notes[k], L("写了一段", "a note")]); });
    Object.keys(p.mood).forEach(function (k) {
      var mm = p.mood[k], w = WX[mm.v - 1], tags = (mm.tags || []).map(function (t) { return DQ ? DQ.tagName(t, en) : t; });
      rows.push([mm.at || noon(k), "mood", L("心情", "Mood"), L(w.zh, w.en) + (tags.length ? L(" · 因为" + tags.join("、"), " · because of " + tags.join(", ")) : ""), L("心情 " + w.zh, "Mood: " + w.en)]);
    });
    s.log.forEach(function (e) { if (e.k === "radio") rows.push([e.at, "radio", L("听歌台", "Radio"), L("听了一首歌", "Played a track") + " · " + e.d.f, L("听歌", "music")]); });
    rows.sort(function (a, b) { return b[0] - a[0]; });

    // 筛选：只看某一类；每类后面写有几条，一眼知道记了什么
    var KINDS = [["all", L("全部", "All")], ["mood", L("心情", "Mood")], ["note", L("写给今天", "Notes")], ["card", L("今日牌", "Daily card")], ["tarot", L("塔罗", "Tarot")], ["test", L("测试", "Tests")], ["radio", L("听歌", "Music")]];
    var count = {}; rows.forEach(function (r) { count[r[1]] = (count[r[1]] || 0) + 1; });
    $("tlKinds").innerHTML = rows.length ? KINDS.filter(function (x) { return x[0] === "all" || count[x[0]]; }).map(function (x) {
      return '<button type="button" data-k="' + x[0] + '" aria-pressed="' + (tlKind === x[0]) + '">' + esc(x[1]) + ' <i>' + (x[0] === "all" ? rows.length : count[x[0]]) + "</i></button>";
    }).join("") : "";
    var list = tlKind === "all" ? rows : rows.filter(function (r) { return r[1] === tlKind; });

    // 按天收起：一天一行摘要（这天记了什么），点开看全部；最近一天默认展开；先显示 7 天，其余点「更早」
    var days = [], byDay = {};
    list.forEach(function (r) { var k = P.day(new Date(r[0])); if (!byDay[k]) { byDay[k] = []; days.push(k); } byDay[k].push(r); });
    var shown = days.slice(0, tlDays), more = days.length - shown.length;
    var items = shown.map(function (k, i) {
      var rs = byDay[k], sum = rs.map(function (r) { return r[4]; }).join(" · ");
      return '<li><details' + (i === 0 || tlOpen[k] ? " open" : "") + ' data-day="' + k + '"><summary><span class="mono">' + fmtDate(rs[0][0]) + '</span><span class="sum">' + esc(sum) + "</span></summary><div class=\"ents\">" + rs.map(function (r) {
        return '<p class="ent"><b>' + esc(r[2]) + '</b><span class="ta">' + esc(r[3]) + "</span></p>";
      }).join("") + "</div></details></li>";
    });
    if (more > 0) items.push('<li class="more"><button class="btn" id="tlMore">' + esc(L("更早的 " + Math.min(more, 14) + " 天", "Earlier — " + Math.min(more, 14) + " more days")) + "</button></li>");
    $("tl").innerHTML = items.length ? items.join("")
      : '<li style="display:block" class="empty">' + L('还没有痕迹。从<a href="/today/">今天</a>开始，或者去做一个<a href="/mbti/">测试</a>。',
        'Nothing here yet. Start with <a href="/today/?lang=en">Today</a>, or take a <a href="/mbti/?lang=en">test</a>.') + "</li>";
  }
  function fact(k, v, s, href, go, cn) {
    var isCn = cn || /[一-鿿]/.test(v);
    return '<div class="fact"><span class="k mono">' + esc(k) + '</span><span class="v' + (isCn ? " cn" : "") + '">' + esc(v) + '</span><span class="s">' + esc(s) + "</span>" +
      (go ? '<a class="s mono" href="' + href + '">' + esc(go) + "</a>" : "") + "</div>";
  }

  /* ---------- 动作 ---------- */
  function save() {
    if (!card) { say(L("这台设备画不出画像，截图也能保存。", "This device couldn't draw the portrait — a screenshot works too."), true); return; }
    var btn = $("bSave"); btn.disabled = true;
    P.ev("画像", "保存图片");
    card.exportImage().then(function (url) {
      btn.disabled = false;
      var name = "amber-portrait-" + P.day() + ".jpg";
      fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
        try {
          var f = new File([b], name, { type: "image/jpeg" });
          if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; }
        } catch (e) {}
        var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click();
        setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
      });
    }, function () { btn.disabled = false; say(L("这台设备生成图片失败，直接截图也能保存。", "Couldn't create the image — a screenshot works too."), true); });
  }
  $("bSave").onclick = save;
  $("artwrap").addEventListener("click", function () { develop(model()); });   // 点一下画，再显影一次
  /* 每个操作都给出真实结果，失败时说明原因 */
  P.autoToast = false;
  function say(text, bad) { var e = $("msg"); e.textContent = text; e.className = "msg" + (bad ? " bad" : ""); e.hidden = !text; }
  function errText(err) { return I18N.t({ "quota": "me.eQuota", "too-large": "me.eLarge", "not-json": "me.bad", "not-portrait": "me.bad", "empty": "me.bad" }[err] || "me.eStore"); }
  $("bExp").onclick = function () {
    var data = P["export"]();
    if (data == null) { say(I18N.t("me.eExport"), true); return; }
    var b = new Blob([data], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "amber-portrait-backup-" + P.day() + ".json"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); P.ev("画像", "备份");
    say(I18N.t("me.exported"));
  };
  $("bImp").onclick = function () { $("file").click(); };
  $("file").onchange = function () {
    var f = this.files[0]; this.value = ""; if (!f) return;
    if (f.size > 36 * 1024 * 1024) { say(errText("too-large"), true); return; }   // 12M 字符 × 最多 3 字节
    var r = new FileReader();
    r.onerror = function () { say(errText("not-json"), true); };
    r.onload = function () {
      var res = P["import"](String(r.result));
      if (!res.ok) { say(errText(res.err), true); return; }
      if (res.changed) P.ev("画像", "恢复");
      /* 提示要和实际结果一致：有新内容 / 只有冲突 / 完全一样 */
      // 完全一致才说“都有了”；有冲突或被跳过的内容时，只说“没有恢复新的内容”，再逐项说明
      var head = res.changed ? I18N.t("me.ok") : (res.conflicts || res.dropped || res.expired) ? I18N.t("me.nothing") : I18N.t("me.same");
      say([head, res.conflicts ? I18N.t("me.conf", { c: res.conflicts }) : "", res.dropped ? I18N.t("me.dropped", { d: res.dropped }) : "",
        res.expired ? I18N.t("me.expired", { e: res.expired }) : ""].filter(Boolean).join(" "));
    };
    r.readAsText(f);
  };
  $("bClr").onclick = function () {
    if (!confirm(I18N.t("me.confirm"))) return;
    var res = P.clear();
    say(res.ok ? I18N.t("me.cleared") : I18N.t(res.err === "partial" ? "me.ePartial" : "me.eClear"), !res.ok);
  };
  var st = P.status();
  if (st === "unavailable") say(I18N.t("me.eStore"), true);
  if (st === "recovered") say(I18N.t("me.recovered"), true);

  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { drawScreen(model()); }, 150); });
  window.addEventListener("portraitchange", render);
  window.addEventListener("storage", function (e) { if (e.key === P.KEY) render(); });
  document.addEventListener("langchange", render);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {});
  render();
  P.ev("画像", "打开");
})();
