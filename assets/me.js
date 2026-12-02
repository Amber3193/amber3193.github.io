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
  function titleOf(m) {
    var t = m.mb ? TEMP[tempOf(m.mb.code)] : null, d = domMood(m), w = d ? WXN[d] : null;
    if (!t && !w) return ["还没显影", "Not Yet Developed"];
    if (!t) return [w[0] + "人", "Someone " + w[1]];
    if (!w) return ["正在显影的" + t.zh, "A " + t.en + ", Developing"];
    return [w[0] + t.zh, (/^[AEIOU]/.test(t.en) ? "An " : "A ") + t.en + " " + w[1]];
  }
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
    var d = domMood(m);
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

  function render() {
    var m = model(), s = m.s, p = s.profile, any = m.mb || m.at || m.moods.length || m.draws || m.mind || m.notes;
    $("since").textContent = any ? (I18N.en ? "Since " : "开始于 ") + fmtDate(s.since) : "My Portrait";
    drawScreen(m);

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
      dom ? L("最常见：", "Most often: ") + L(dom.zh, dom.en) : L("在「今天」里点一下，就是一天。", "One tap in Today adds a day."), "/today/" + lq, L("今天 →", "Today →")));
    F.push(fact(L("塔罗", "Tarot"), String(m.draws), m.cards.length ? L("见过 " + m.cards.length + " / 78 张牌，每一张都是画里的一颗星。", m.cards.length + " of 78 cards seen — each one a star in the picture.") : L("每一张牌都是画里的一颗星。", "Every card becomes a star in the picture."), "/tarot/" + lq, L("抽一张 →", "Draw →")));
    if (m.mind) F.push(fact(L("心境自评", "Mood check-ins"), String(m.mind), L("保存在心境自评里，分数不在画像中显示。", "Kept inside Mood Check-in; scores are not shown here."), "/mind/" + lq, L("查看 →", "View →")));
    if (m.notes) F.push(fact(L("今日一问", "Daily questions"), String(m.notes), L("你写下的回答，只有你看得到。", "Answers you've written — visible only to you."), "/today/" + lq, ""));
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
    p.mbti.forEach(function (r) { rows.push([r.at, L("16 型人格测试", "16 Personalities"), r.code]); });
    p.attach.forEach(function (r) { rows.push([r.at, L("恋爱安全感说明书", "Love Security Guide"), attName(r.type)]); });
    Object.keys(p.draws).forEach(function (id) {
      var w = p.draws[id], names = w.c.map(function (x) { return cardName(x[0]) + (x[1] ? L("（逆位）", " (reversed)") : ""); }).join(" · ");
      rows.push([w.at, id[0] === "d" ? L("今日一张牌", "Card of the day") : w.q ? L("夜曲塔罗 · 你问：" + w.q, "Nocturne Tarot · you asked: " + w.q) : L("夜曲塔罗", "Nocturne Tarot"), names]);
    });
    Object.keys(p.notes).forEach(function (k) {
      var q = DQ ? DQ.forDay(k) : null;
      rows.push([noon(k), q ? L("今日一问 · " + q[0], "Today's question · " + q[1]) : L("今日一问", "Today's question"), p.notes[k]]);
    });
    Object.keys(p.mood).forEach(function (k) {
      var mm = p.mood[k], w = WX[mm.v - 1], tags = (mm.tags || []).map(function (t) { return DQ ? DQ.tagName(t, en) : t; });
      rows.push([mm.at || noon(k), L("今天的你，是什么天气？", "What's the weather inside you today?"),
        L(w.zh, w.en) + (tags.length ? L(" · 因为" + tags.join("、"), " · because of " + tags.join(", ")) : "")]);
    });
    s.log.forEach(function (e) { if (e.k === "radio") rows.push([e.at, L("听歌台", "Radio"), L("听了一首歌", "Played a track") + " · " + e.d.f]); });
    rows.sort(function (a, b) { return b[0] - a[0]; });
    var items = rows.slice(0, 60).map(function (r) { return '<li><span class="mono">' + fmtDate(r[0]) + '</span><span><small class="tq">' + esc(r[1]) + '</small><span class="ta">' + esc(r[2]) + "</span></span></li>"; });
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
