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

  function model() {
    var s = P.get(), ev = s.events;
    var mb = P.latest("mbti"), at = P.latest("attach");
    var tarot = [];
    ev.forEach(function (e) {
      if (e.k === "tarot-daily") tarot.push({ c: e.d, t: e.t });
      if (e.k === "tarot-reading") (e.d.cards || []).forEach(function (c) { tarot.push({ c: c, t: e.t }); });
    });
    var moods = Object.keys(s.mood).sort().map(function (k) { return { k: k, v: s.mood[k].v, tags: s.mood[k].tags || [] }; });
    var plays = ev.filter(function (e) { return e.k === "radio"; }).length;
    return { s: s, mb: mb, at: at, tarot: tarot, moods: moods, plays: plays, notes: Object.keys(s.notes).length, mind: s.legacy.mindCount };
  }

  /* ---------- 画 ---------- */
  function paint(cv, W, H, m, forExport) {
    var c = cv.getContext("2d"), code = m.mb ? m.mb.d.code : "", g = groupOf(code) || { c: [236, 230, 220] };
    var R = rng(hash("portrait|" + code + "|" + (m.at ? m.at.d.type : "") + "|" + m.s.since));
    var IV = [236, 230, 220], AM = [201, 162, 122];
    c.fillStyle = "#0e0d0c"; c.fillRect(0, 0, W, H);
    var cx = W / 2, cy = H * .46, U = Math.min(W, H);
    function glow(x, y, r, col, a) { var gr = c.createRadialGradient(x, y, 0, x, y, r); gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0)); c.fillStyle = gr; c.fillRect(0, 0, W, H); }

    // 背景星尘：每一张抽过的牌是一颗星，位置由牌决定（同一张牌永远在同一处）
    for (var i = 0; i < 90; i++) { c.fillStyle = rgba(IV, .05 + R() * .12); c.beginPath(); c.arc(R() * W, R() * H, R() * .9 + .2, 0, 7); c.fill(); }
    var seen = {};
    m.tarot.forEach(function (t) {
      var id = t.c.id || ""; seen[id] = (seen[id] || 0) + 1;
      var h = hash("card|" + id), x = (h % 1000) / 1000 * W, y = ((h >>> 10) % 1000) / 1000 * H * .92 + H * .02, n = seen[id];
      glow(x, y, U * (.02 + .012 * n), AM, .5);
      c.fillStyle = rgba(IV, .95); c.beginPath(); c.arc(x, y, 1.2 + .5 * Math.min(n, 4), 0, 7); c.fill();
      if (t.c.rev) { c.strokeStyle = rgba(AM, .5); c.lineWidth = 1; c.beginPath(); c.arc(x, y, 5 + n, 0, 7); c.stroke(); }
    });

    // 听歌：极淡的唱片纹
    for (var r = 0; r < Math.min(m.plays, 24); r++) { c.strokeStyle = rgba(IV, .035); c.lineWidth = 1; c.beginPath(); c.arc(cx, cy, U * (.42 + r * .006), 0, 7); c.stroke(); }

    // 人格：中心的“星云”，四个维度的强弱决定它的形状
    var pct = m.mb ? m.mb.d.pct : [50, 50, 50, 50];
    var amp = pct.map(function (p) { return Math.abs(p - 50) / 50; });
    var base = U * (m.mb ? .19 : .12);
    glow(cx, cy, base * 2.6, g.c, m.mb ? .30 : .08);
    var layers = m.mb ? 26 : 8;
    for (var l = 0; l < layers; l++) {
      var k = l / layers, rad = base * (1.15 - k * .9), ph = R() * 6.28;
      c.beginPath();
      for (var a = 0; a <= 6.3; a += .04) {
        var rr = rad * (1 + .16 * amp[0] * Math.sin(2 * a + ph) + .12 * amp[1] * Math.sin(3 * a + ph * 1.3) + .1 * amp[2] * Math.sin(4 * a - ph) + .08 * amp[3] * Math.sin(5 * a + ph * .7));
        var x = cx + rr * Math.cos(a), y = cy + rr * Math.sin(a);
        a ? c.lineTo(x, y) : c.moveTo(x, y);
      }
      c.closePath();
      c.strokeStyle = rgba(m.mb ? g.c : IV, .07 + .3 * (1 - k) * (m.mb ? 1 : .4)); c.lineWidth = 1; c.stroke();
    }

    // 依恋：两颗相互绕行的星。怕靠近 → 距离；怕失去 → 轨道的抖动
    if (m.at) {
      var avo = (m.at.d.avo == null ? 40 : m.at.d.avo) / 100, anx = (m.at.d.anx == null ? 40 : m.at.d.anx) / 100;
      var dist = base * (.35 + avo * 1.25), ang = R() * 6.28;
      c.strokeStyle = rgba(IV, .14); c.lineWidth = 1; c.beginPath();
      for (var b = 0; b <= 6.3; b += .03) { var rr2 = dist * (1 + anx * .14 * Math.sin(b * 9)); var px = cx + rr2 * Math.cos(b), py = cy + rr2 * .62 * Math.sin(b); b ? c.lineTo(px, py) : c.moveTo(px, py); }
      c.stroke();
      var ax = cx + dist * Math.cos(ang), ay = cy + dist * .62 * Math.sin(ang), bx = cx - dist * Math.cos(ang), by = cy - dist * .62 * Math.sin(ang);
      glow(ax, ay, U * .07, AM, .55); glow(bx, by, U * .06, [143, 163, 184], .45);
      c.strokeStyle = rgba(IV, .28); c.beginPath(); c.moveTo(ax, ay); c.lineTo(bx, by); c.stroke();
      c.fillStyle = rgba(IV, .95); [[ax, ay], [bx, by]].forEach(function (p) { c.beginPath(); c.arc(p[0], p[1], 2.4, 0, 7); c.fill(); });
    }

    // 心情：最外圈，每一天一粒，按时间顺时针排开
    var ms = m.moods.slice(-180), ringR = U * .38;
    ms.forEach(function (d, i) {
      var a = -Math.PI / 2 + (i / Math.max(ms.length, 30)) * Math.PI * 2, col = hex(WX[d.v - 1].c);
      var x = cx + ringR * Math.cos(a), y = cy + ringR * Math.sin(a);
      glow(x, y, U * .028, col, .35); c.fillStyle = rgba(col, .95); c.beginPath(); c.arc(x, y, U * .006 + d.v * .35, 0, 7); c.fill();
    });
    if (!ms.length) { c.setLineDash([2, 6]); c.strokeStyle = rgba(IV, .12); c.beginPath(); c.arc(cx, cy, ringR, 0, 7); c.stroke(); c.setLineDash([]); }

    // 颗粒
    var gr = c.getImageData(0, 0, W, H), d = gr.data, Rn = rng(7);
    for (var p = 0; p < d.length; p += 4) { var n = (Rn() - .5) * 14; d[p] += n; d[p + 1] += n; d[p + 2] += n; }
    c.putImageData(gr, 0, 0);

    if (forExport) {
      c.fillStyle = rgba(IV, .92); c.textBaseline = "alphabetic";
      c.font = "300 " + Math.round(W * .1) + "px 'Cormorant Garamond', Georgia, serif";
      c.fillText(code || "Portrait", W * .07, H * .9);
      c.font = Math.round(W * .024) + "px 'DM Mono', Menlo, monospace"; c.fillStyle = rgba(IV, .55);
      c.fillText(caption(m).toUpperCase(), W * .07, H * .945);
      c.textAlign = "right"; c.fillText("AMBER319.COM/ME", W * .93, H * .945); c.textAlign = "left";
      c.fillText("AMBER · PORTRAIT · " + P.day().replace(/-/g, "."), W * .07, H * .06);
    }
  }
  function caption(m) {
    var bits = [];
    if (m.at) bits.push(m.at.d.en || m.at.d.name || "");
    if (m.moods.length) bits.push(m.moods.length + (I18N.en ? " days" : " 天"));
    if (m.tarot.length) bits.push(m.tarot.length + (I18N.en ? " cards" : " 张牌"));
    return bits.filter(Boolean).join(" · ");
  }

  function drawScreen(m) {
    var cv = $("art"), d = Math.min(window.devicePixelRatio || 1, 2), w = cv.clientWidth, h = cv.clientHeight;
    cv.width = Math.round(w * d); cv.height = Math.round(h * d);
    paint(cv, cv.width, cv.height, m, false);
    $("artR").textContent = m.mb ? m.mb.d.code : "";
  }

  /* ---------- 文字部分 ---------- */
  function fmtDate(t) { var d = new Date(t); return I18N.en ? d.toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : (d.getMonth() + 1) + "月" + d.getDate() + "日"; }
  function esc(s) { return String(s == null ? "" : s).replace(/[&<>"]/g, function (c) { return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]; }); }
  function cardName(c) { return I18N.en ? (c.en || c.name) : (c.name || c.en); }
  function attName(a) { return I18N.en ? (a.en || a.name) : (a.name || a.en); }

  function render() {
    var m = model(), s = m.s, any = m.mb || m.at || m.moods.length || m.tarot.length || m.mind || m.notes;
    $("since").textContent = any ? (I18N.en ? "Since " : "开始于 ") + fmtDate(s.since) : "My Portrait";
    drawScreen(m);

    var lq = I18N.en ? "?lang=en" : "";
    var F = [];
    F.push(m.mb
      ? fact(L("人格", "Personality"), m.mb.d.code, L("最近一次 · ", "Latest · ") + fmtDate(m.mb.t), "/mbti/" + lq, L("再测一次 →", "Retake →"))
      : fact(L("人格", "Personality"), "—", L("做完 16 型人格，这里会出现你的星云。", "Finish the 16 Personalities test to add your nebula."), "/mbti/" + lq, L("去测 →", "Take it →")));
    F.push(m.at
      ? fact(L("依恋", "Attachment"), attName(m.at.d), L("怕失去 ", "Fear of loss ") + m.at.d.anx + "% · " + L("怕靠近 ", "Fear of closeness ") + m.at.d.avo + "%", "/attachment/" + lq, L("看说明书 →", "Open guide →"), true)
      : fact(L("依恋", "Attachment"), "—", L("做完恋爱安全感说明书，画里会多出两颗互相绕行的星。", "Take the Love Security Guide to add two orbiting stars."), "/attachment/" + lq, L("去测 →", "Take it →")));
    var dom = null;
    if (m.moods.length) { var cnt = [0, 0, 0, 0, 0, 0]; m.moods.forEach(function (x) { cnt[x.v]++; }); dom = WX[cnt.indexOf(Math.max.apply(null, cnt)) - 1]; }
    F.push(fact(L("心情天气", "Inner weather"), m.moods.length ? String(m.moods.length) : "0",
      dom ? L("最常见：", "Most often: ") + L(dom.zh, dom.en) : L("在「今天」里点一下，就是一天。", "One tap in Today adds a day."), "/today/" + lq, L("今天 →", "Today →")));
    F.push(fact(L("塔罗", "Tarot"), String(m.tarot.length), L("每一张牌都是画里的一颗星。", "Every card becomes a star in the picture."), "/tarot/" + lq, L("抽一张 →", "Draw →")));
    if (m.mind) F.push(fact(L("心境自评", "Mood check-ins"), String(m.mind), L("保存在心境自评里，分数不在画像中显示。", "Kept inside Mood Check-in; scores are not shown here."), "/mind/" + lq, L("查看 →", "View →")));
    if (m.notes) F.push(fact(L("今日一问", "Daily questions"), String(m.notes), L("你写下的回答，只有你看得到。", "Answers you've written — visible only to you."), "/today/" + lq, ""));
    $("facts").innerHTML = '<div class="facts">' + F.join("") + "</div>";

    // 日历：最近 12 周，周一开头
    var today = new Date(), start = new Date(); start.setDate(start.getDate() - 7 * 11 - ((today.getDay() + 6) % 7));
    var cells = [], d0 = new Date(start);
    while (d0 <= today) {
      var k = P.day(d0), mm = s.mood[k];
      cells.push('<i title="' + k + '"' + (mm ? ' style="background:' + WX[mm.v - 1].c + '"' : "") + "></i>");
      d0.setDate(d0.getDate() + 1);
    }
    $("cal").innerHTML = '<div class="cal">' + cells.join("") + "</div>";
    $("calHead").textContent = L("最近 12 周", "Last 12 weeks");

    // 牌
    var cs = m.tarot.slice(-24).reverse();
    $("cardsBlk").style.display = cs.length ? "" : "none";
    $("cardsN").textContent = m.tarot.length || "";
    $("cards").innerHTML = cs.map(function (t) {
      return '<a href="/tarot/' + lq + '"><img loading="lazy" alt="" class="' + (t.c.rev ? "rev" : "") + '" src="/tarot/cards/' + esc(t.c.id) + '.jpg"><span>' + esc(cardName(t.c)) + "</span></a>";
    }).join("");

    // 时间线
    var items = s.events.slice().reverse().slice(0, 40).map(function (e) {
      var tx = "";
      if (e.k === "mbti") tx = L("16 型人格：", "16 Personalities: ") + e.d.code;
      else if (e.k === "attach") tx = L("恋爱安全感：", "Love Security Guide: ") + attName(e.d);
      else if (e.k === "tarot-daily") tx = L("今日一张牌：", "Card of the day: ") + cardName(e.d) + (e.d.rev ? L("（逆位）", " (reversed)") : "");
      else if (e.k === "tarot-reading") tx = L("塔罗：", "Tarot: ") + (e.d.cards || []).map(cardName).join(" · ");
      else if (e.k === "radio") tx = L("听了一首歌", "Played a track") + " · " + esc(e.d.f);
      return '<li><span class="mono">' + fmtDate(e.t) + "</span><span>" + esc(tx) + "</span></li>";
    });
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
    var m = model(), cv = document.createElement("canvas"); cv.width = 1080; cv.height = 1350;
    paint(cv, 1080, 1350, m, true);
    P.ev("画像", "保存图片");
    cv.toBlob(function (b) {
      var name = "amber-portrait-" + P.day() + ".png";
      try {
        var f = new File([b], name, { type: "image/png" });
        if (navigator.canShare && navigator.canShare({ files: [f] })) { navigator.share({ files: [f] }).catch(function () {}); return; }
      } catch (e) {}
      var a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = name; a.click();
      setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000);
    }, "image/png");
  }
  $("bSave").onclick = save;
  $("bExp").onclick = function () {
    var b = new Blob([P["export"]()], { type: "application/json" }), a = document.createElement("a");
    a.href = URL.createObjectURL(b); a.download = "amber-portrait-backup-" + P.day() + ".json"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 4000); P.ev("画像", "备份");
  };
  $("bImp").onclick = function () { $("file").click(); };
  $("file").onchange = function () {
    var f = this.files[0]; if (!f) return; var r = new FileReader();
    r.onload = function () { alert(P["import"](r.result) ? I18N.t("me.ok") : I18N.t("me.bad")); };
    r.readAsText(f); this.value = "";
  };
  $("bClr").onclick = function () { if (confirm(I18N.t("me.confirm"))) P.clear(); };

  var rt; window.addEventListener("resize", function () { clearTimeout(rt); rt = setTimeout(function () { drawScreen(model()); }, 150); });
  window.addEventListener("portraitchange", render);
  window.addEventListener("storage", function (e) { if (e.key === P.KEY) render(); });
  document.addEventListener("langchange", render);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () {});
  render();
  P.ev("画像", "打开");
})();
