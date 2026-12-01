/*! 我猜你怎么选 · Guess Me · amber319.com/guess/
 * 纯前端：所有选择只写在链接的 #p= 里（# 后面的部分不会发给服务器），页面加载时先读出再从地址栏去掉，统计脚本看不到答案。
 * 这是编码（base64url），不是加密：懂技术的人能解出来，所以只说「不存数据」，不说「加密」。
 * 链接数据：{v:1, a:A的名字, g:A猜B, b:B的真实选择, n:B的名字, h:B猜A}
 */
(function () {
  "use strict";
  var L = function (zh, en) { return I18N.pick({ zh: zh, en: en }); };
  var app = document.getElementById("app");

  /* 5 道具体场景二选一（从恋爱安全感说明书的几个维度里提炼：冲突、等回复、表达不满、独处、被在乎） */
  var Q = [
    { self: ["吵完架，你更想？", "After an argument, you'd rather…"],
      other: ["吵完架，{t} 更想？", "After an argument, {t} would rather…"],
      o: [["当场说清楚", "Talk it out right away"], ["先冷静一晚再聊", "Cool off overnight first"]],
      tag: ["吵架后", "After a fight"] },
    { self: ["消息很久没被回，你会？", "Left on read for hours, you would…"],
      other: ["消息很久没被回，{t} 会？", "Left on read for hours, {t} would…"],
      o: [["忍不住再发几条", "Send a few more messages"], ["先等等，忙完会回的", "Wait it out"]],
      tag: ["等消息时", "Left on read"] },
    { self: ["心里有点不舒服，你会？", "When something's bothering you, you…"],
      other: ["心里有点不舒服，{t} 会？", "When something's bothering {o}, {t} would…"],
      o: [["直接说出来", "Say it straight out"], ["嘴上说没事", "Say “I'm fine”"]],
      tag: ["不开心时", "When upset"] },
    { self: ["周末空出一整天，你想？", "Given a whole free Saturday, you'd want to…"],
      other: ["周末空出一整天，{t} 想？", "Given a whole free Saturday, {t} would want to…"],
      o: [["整天待在一起", "Spend all of it together"], ["留半天给自己", "Keep half the day alone"]],
      tag: ["空出一天时", "A free day"] },
    { self: ["哪一种在乎，你更吃？", "Which kind of care lands for you?"],
      other: ["哪一种在乎，{t} 更吃？", "Which kind of care lands for {o}?"],
      o: [["听到：多说几句想你", "Hearing it said"], ["看到：用行动表示", "Seeing it in actions"]],
      tag: ["怎样算在乎", "Feeling cared for"] }
  ];

  /* ---------- 工具 ---------- */
  function h(tag, attrs, kids) {
    var el = document.createElement(tag);
    if (attrs) for (var k in attrs) {
      var v = attrs[k];
      if (v == null || v === false) continue;
      if (k === "class") el.className = v;
      else if (k === "on") { for (var e in v) el.addEventListener(e, v[e]); }
      else el.setAttribute(k, v === true ? "" : v);
    }
    (kids || []).forEach(function (c) {
      if (c == null || c === false) return;
      el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);   // 名字等用户输入一律当纯文字，不当 HTML
    });
    return el;
  }
  function ev(action) { try { (window._hmt = window._hmt || []).push(["_trackEvent", "guess", action, I18N.lang]); } catch (e) {} }   // 只记步骤，不记答案
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function cleanName(n) { return typeof n === "string" ? n.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 12) : ""; }
  function nm(n) { return n || L("ta", "your friend"); }
  function hits(x, y) { var c = 0; for (var i = 0; i < 5; i++) if (x.charAt(i) === y.charAt(i)) c++; return c; }
  function optText(q, bit) { return L(q.o[+bit][0], q.o[+bit][1]); }

  var BITS = /^[01]{5}$/;
  function enc(o) {
    var b = btoa(unescape(encodeURIComponent(JSON.stringify(o))));
    return b.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function dec(s) {
    try {
      s = String(s).replace(/-/g, "+").replace(/_/g, "/");
      while (s.length % 4) s += "=";
      var o = JSON.parse(decodeURIComponent(escape(atob(s))));
      if (!o || o.v !== 1 || !BITS.test(o.g)) return null;
      o.a = cleanName(o.a);
      if (o.b != null) { if (!BITS.test(o.b) || !BITS.test(o.h)) return null; o.n = cleanName(o.n); }
      return o;
    } catch (e) { return null; }
  }
  function linkFor(p) { return "https://amber319.com/guess/" + (I18N.lang === "en" ? "?lang=en" : "") + "#p=" + enc(p); }

  /* ---------- 状态 ---------- */
  var S;
  function fresh() { return { view: "intro", p: null, mode: null, i: 0, picks: [], name: "", mine: "", round: 1, p2: null }; }
  S = fresh();
  var raw = null;
  try { raw = sessionStorage.getItem("guess_p"); } catch (e) {}
  raw = raw || window.__gp;
  if (raw) { var got = dec(raw); if (got) { S.p = got; S.view = got.b ? "intro2" : "intro1"; } }

  function go(view, top) { S.view = view; render(top !== false); }
  function startQ(mode) { S.mode = mode; S.i = 0; S.picks = []; go("q"); }
  function reset() { try { sessionStorage.removeItem("guess_p"); } catch (e) {} window.__gp = null; S = fresh(); render(true); }

  /* ---------- 通用块 ---------- */
  function hero(eb, title, body) {
    return h("header", { class: "hero" }, [
      h("div", { class: "eyebrow mono" }, [eb]),
      h("h1", { class: "t" }, [title]),
      body ? h("p", {}, [body]) : null
    ]);
  }
  function nameField(id) {
    var inp = h("input", { type: "text", id: id, maxlength: "12", autocomplete: "off", enterkeyhint: "go",
      placeholder: L("会显示给对方看", "They'll see this") });
    inp.value = S.name;
    return { el: [h("label", { class: "fld", for: id }, [L("你的名字（选填）", "Your name (optional)")]), inp], get: function () { return cleanName(inp.value); } };
  }
  function moreLink() {
    return h("a", { class: "more", href: "/attachment/" }, [
      h("span", {}, [h("span", { class: "mono", style: "color:var(--dim);display:block;margin-bottom:6px" }, [L("想看完整版", "Want the full picture?")]),
        h("span", { class: "t" }, [L("恋爱安全感说明书", "Your Love Security Guide")])]),
      h("span", { class: "go mono" }, [L("去测 →", "Take it →")])
    ]);
  }

  /* ---------- 结果卡（正面 + 背面，点一下翻面） ---------- */
  function sticker(n) {
    var t = n === 5 ? L("你是我肚子里的蛔虫吧", "Are you living in my head?")
      : n === 4 ? L("就差一题", "One away from perfect")
      : n === 3 ? L("懂一半，猜一半", "Half known, half guessed")
      : n === 2 ? L("还有很多可以了解", "Plenty left to learn")
      : L("建议重新认识一下", "Maybe re-introduce yourselves");
    return h("div", { class: "sticker" }, [t]);
  }
  function tease(b) {
    var one = {
      "00": L("情绪直球选手：有事当场说，说完就翻篇。", "Emotional fastballer: says it now, drops it after."),
      "01": L("嘴上说「没事」，下一秒又想当场聊清楚。", "Says “I'm fine” — then wants to talk it all out, right now."),
      "10": L("要先冷静一晚，冷静完会递上一篇小作文。", "Needs a night to cool off, then comes back with an essay."),
      "11": L("表面云淡风轻，心里已经开了三次会。", "Calm on the outside. Three meetings already held on the inside.")
    }[b.charAt(0) + b.charAt(2)];
    var two = b.charAt(3) === "0"
      ? L("周末的日程表上，只写了一个名字。", "Only one name on the weekend schedule.")
      : L("很爱你，但周六下午请勿打扰。", "Loves you — but Saturday afternoon is do-not-disturb.");
    return [h("p", { class: "tease" }, [one]), h("p", { class: "tease" }, [two])];
  }
  function manual(bits) {
    return h("div", { class: "manual" }, [
      h("div", { class: "mh mono" }, [L("我的相处说明书 · 使用须知", "My manual · read before use")]),
      h("ul", {}, Q.map(function (q, i) {
        return h("li", {}, [h("span", { class: "k" }, [L(q.tag[0], q.tag[1])]), h("span", {}, [optText(q, bits.charAt(i))])]);
      }))
    ]);
  }
  function cfoot() { return h("div", { class: "cfoot mono" }, [h("span", {}, ["amber319.com/guess"]), h("span", {}, [L("我猜你怎么选", "Guess Me")])]); }
  function card(front, back) {
    var c = h("div", { class: "flip", role: "button", tabindex: "0", "aria-label": L("点一下翻面", "Tap to flip") }, [
      h("div", { class: "inner" }, [h("div", { class: "face" }, front), h("div", { class: "face face-back" }, back)])
    ]);
    function t() { c.classList.toggle("on"); if (c.classList.contains("on")) ev("flip"); }
    c.addEventListener("click", t);
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
    return h("div", { class: "cardwrap" }, [c, h("p", { class: "muted hint" }, [L("点卡片翻面 · 截图就能发", "Tap the card to flip · screenshot to share")])]);
  }
  function backFace(bits) {
    return [h("div", { class: "ce mono" }, [L("背面 · 大实话", "The back · honestly")])].concat(tease(bits)).concat([cfoot()]);
  }
  function compare(mine, guess, l1, l2) {
    return h("section", { class: "blk" }, [
      h("div", { class: "bh" }, [h("h2", {}, [L("逐题对照", "Side by side")]), h("span", { class: "mono" }, [hits(mine, guess) + " / 5"])]),
      h("ol", { class: "cmp" }, Q.map(function (q, i) {
        var ok = mine.charAt(i) === guess.charAt(i);
        return h("li", { class: ok ? "hit" : "miss" }, [
          h("div", { class: "k mono" }, [pad(i + 1) + " · " + L(q.tag[0], q.tag[1])]),
          h("div", { class: "r" }, [h("span", { class: "lab" }, [l1]), h("span", {}, [optText(q, mine.charAt(i))])]),
          h("div", { class: "r" }, [h("span", { class: "lab" }, [l2]), h("span", {}, [optText(q, guess.charAt(i))])]),
          h("span", { class: "mark", "aria-label": ok ? L("猜中", "match") : L("没猜中", "miss") }, [ok ? "✓" : "✕"])
        ]);
      }))
    ]);
  }

  /* ---------- 各个页面 ---------- */
  function vIntro() {
    var f = nameField("nm");
    return [
      hero(L("双人小游戏 · 约 1 分钟", "A two-player game · about a minute"), L("我猜你怎么选", "Guess Me"),
        L("你先猜 ta 在 5 个相处场景里会怎么选，把链接发过去。ta 按真实的自己作答，当场揭晓你猜中几道。然后轮到 ta 猜你。",
          "Guess how they'd choose in 5 everyday relationship moments, then send them the link. They answer as themselves and instantly see how many you got right. Then it's their turn to guess you.")),
      h("section", { class: "blk" }, [
        h("ol", { class: "steps" }, [
          h("li", {}, [L("你猜 ta 的 5 个选择", "You guess their 5 choices")]),
          h("li", {}, [L("把链接发给 ta", "Send them the link")]),
          h("li", {}, [L("ta 作答，揭晓你猜中几道", "They answer — your score is revealed")]),
          h("li", {}, [L("ta 反过来猜你", "They guess you back")])
        ])
      ].concat(f.el).concat([
        h("button", { class: "btn pri big", on: { click: function () { S.name = f.get(); ev("start"); startQ("guess1"); } } }, [L("开始猜 →", "Start guessing →")]),
        h("p", { class: "muted" }, [L("不用注册，也不存任何数据：你们的选择只写在链接里。", "No sign-up, nothing stored: your choices live only inside the link.")])
      ]))
    ];
  }
  function vIntro1() {
    var a = S.p.a;
    return [
      hero(L("有人在猜你", "Someone's guessing you"),
        a ? L(a + " 猜了你 5 道题", a + " made 5 guesses about you") : L("有人猜了你 5 道题", "Someone made 5 guesses about you"),
        L("先别想 ta 猜了什么，按真实的你来选。选完马上揭晓 ta 猜中几道。",
          "Don't think about what they guessed — just answer as yourself. You'll see how many they got right as soon as you finish.")),
      h("section", { class: "blk" }, [
        h("button", { class: "btn pri big", on: { click: function () { ev("answer1"); startQ("answer1"); } } }, [L("开始作答 →", "Start →")]),
        h("p", { class: "muted" }, [L("你的选择只显示在你自己的屏幕上；要不要发回给 ta，由你决定。", "Your answers only show on your own screen. Sending anything back is up to you.")])
      ])
    ];
  }
  function vIntro2() {
    var n = S.p.n;
    return [
      hero(L("第二回合", "Round two"),
        n ? L(n + " 也猜了你", n + " guessed you back") : L("ta 也猜了你", "They guessed you back"),
        L("你猜 ta 的结果，ta 已经看过了。现在 ta 也猜了你 5 道，按真实的你来选，看看谁更懂谁。",
          "They've seen how well you guessed them. Now they've guessed you too — answer as yourself and find out who knows who better.")),
      h("section", { class: "blk" }, [
        h("button", { class: "btn pri big", on: { click: function () { ev("answer2"); startQ("answer2"); } } }, [L("开始作答 →", "Start →")]),
        h("button", { class: "textlink", on: { click: reset } }, [L("不玩这局，自己从头开一局", "Skip this — start a new game of my own")])
      ])
    ];
  }
  function vQ() {
    var q = Q[S.i];
    var self = S.mode === "answer1" || S.mode === "answer2";
    var tgt = S.mode === "guess2" ? S.p.a : "";
    var prompt = self ? L(q.self[0], q.self[1])
      : L(q.other[0].replace("{t}", tgt || "ta"), q.other[1].replace("{t}", tgt || "they").replace("{o}", tgt || "them"));
    var head = self ? L("按真实的你来选", "Answer as yourself")
      : L("猜猜 " + (tgt || "ta") + " 会选哪个", "Guess what " + (tgt || "they") + " would pick");
    var prog = h("div", { class: "prog", "aria-hidden": "true" }, Q.map(function (_, i) { return h("i", { class: i <= S.i ? "on" : "" }); }));
    var opts = q.o.map(function (o, k) {
      return h("button", { class: "opt", "aria-pressed": S.picks[S.i] === String(k) ? "true" : "false", on: { click: function (e) {
        S.picks[S.i] = String(k);
        var bs = e.currentTarget.parentNode.children;
        for (var j = 0; j < bs.length; j++) bs[j].setAttribute("aria-pressed", j === k ? "true" : "false");
        setTimeout(next, 260);
      } } }, [h("i", {}, [k ? "B" : "A"]), h("span", {}, [L(o[0], o[1])])]);
    });
    return [
      h("section", { class: "qwrap fade" }, [
        h("div", { class: "qhead mono" }, [h("span", {}, [head]), h("span", {}, [pad(S.i + 1) + " / 05"])]),
        prog,
        h("p", { class: "qp" }, [prompt]),
        h("div", { class: "opts", role: "group" }, opts),
        S.i > 0 ? h("button", { class: "prev mono", on: { click: function () { S.i--; render(false); } } }, [L("← 上一题", "← Back")]) : null
      ])
    ];
  }
  var busy = false;
  function next() {
    if (busy) return; busy = true; setTimeout(function () { busy = false; }, 200);
    if (S.picks[S.i] == null) return;
    if (S.i < 4) { S.i++; render(false); return; }
    var bits = S.picks.join("");
    if (S.mode === "guess1") { S.p = { v: 1, a: S.name, g: bits }; S.round = 1; ev("link1"); go("share"); }
    else if (S.mode === "answer1") { S.mine = bits; ev("reveal1"); go("reveal1"); }
    else if (S.mode === "guess2") { S.p2 = { v: 1, a: S.p.a, g: S.p.g, b: S.mine, n: S.name, h: bits }; S.round = 2; ev("link2"); go("share"); }
    else { S.mine = bits; ev("reveal2"); go("reveal2"); }
  }
  function vShare() {
    var p = S.round === 1 ? S.p : S.p2;
    var url = linkFor(p);
    var to = S.round === 2 ? S.p.a : "";
    var msg = S.round === 1
      ? L("我刚盲猜了你 5 个相处习惯，敢不敢点开看看我猜对了几道？👉 ", "I just bet on 5 of your relationship habits — let's see how well I actually know you 👀 ")
      : L("你猜我的结果我看完了。现在轮到我猜你了，点开看看谁更懂谁 👉 ", "Saw how well you know me. Now I've guessed you back — let's see who knows who better 👀 ");
    var text = msg + url;
    var box = h("textarea", { class: "sharebox", readonly: true, rows: "5", "aria-label": L("要发出去的文字", "The message to send") });
    box.value = text;
    var status = h("p", { class: "status", "aria-live": "polite" });
    function ok() { status.textContent = L("已复制，去微信粘贴给 ta", "Copied — paste it to them"); ev("copy"); }
    function manualCopy() {
      box.focus(); box.select();
      try { box.setSelectionRange(0, text.length); } catch (e) {}
      var done = false;
      try { done = document.execCommand("copy"); } catch (e) {}
      if (done) ok(); else status.textContent = L("自动复制被拦了，长按上面的文字手动复制", "Auto-copy was blocked — long-press the text above to copy it");
    }
    function copy() {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, manualCopy);
      else manualCopy();
    }
    var acts = [h("button", { class: "btn pri big", on: { click: copy } }, [L("复制，发给 ta", "Copy & send")])];
    if (navigator.share) acts.push(h("button", { class: "btn", on: { click: function () { navigator.share({ text: msg, url: url }).then(function () { ev("share"); }, function () {}); } } }, [L("用系统分享", "Share via…")]));
    return [
      hero(L("链接已生成", "Link ready"),
        S.round === 1 ? L("发给 ta", "Send it over") : L("发回给 " + nm(to), "Send it back to " + nm(to)),
        S.round === 1 ? L("ta 点开作答完，就能看到你猜中几道。", "Once they answer, they'll see how many you got right.")
          : L("ta 作答完，会看到你们俩的双向总账单。", "Once they answer, they'll get the two-way tally for you both.")),
      h("section", { class: "blk" }, [box, status, h("div", { class: "acts" }, acts),
        h("p", { class: "muted", style: "margin-top:14px" }, [S.round === 1
          ? L("你的猜测只写在这条链接里，我们不存任何数据。", "Your guesses live only in this link. Nothing is stored.")
          : L("这条链接里带着你们两个人的选择，只发给 ta 一个人。", "This link carries both of your choices — send it only to them.")]),
        h("button", { class: "textlink", on: { click: reset } }, [L("重新开一局", "Start over")])
      ])
    ];
  }
  function vReveal1() {
    var a = S.p.a, x = hits(S.p.g, S.mine), f = nameField("nm2");
    var front = [
      h("div", { class: "ce mono" }, ["AMBER · " + L("我猜你怎么选", "Guess Me")]),
      h("div", { class: "score" }, [String(x), h("small", {}, ["/5"])]),
      h("p", { class: "cap" }, [L(nm(a) + " 懂你几分", "How well " + nm(a) + " knows you")]),
      sticker(x), manual(S.mine), cfoot()
    ];
    return [
      hero(L("揭晓", "The reveal"), a ? L(a + " 猜中了 " + x + " / 5", a + " got " + x + " of 5") : L("ta 猜中了 " + x + " / 5", "They got " + x + " of 5"), null),
      card(front, backFace(S.mine)),
      compare(S.mine, S.p.g, L("你选", "You"), L(nm(a) + " 猜", cap(nm(a)) + " guessed")),
      h("section", { class: "blk" }, [
        h("div", { class: "bh" }, [h("h2", {}, [L("轮到你了", "Your turn")])]),
        h("p", { class: "muted", style: "margin:-6px 0 16px;font-size:14px" }, [L("反过来猜猜 " + nm(a) + " 会怎么选，生成链接发回去。", "Now guess how " + nm(a) + " would choose, and send it back.")])
      ].concat(f.el).concat([
        h("button", { class: "btn pri big", on: { click: function () { S.name = f.get(); ev("reverse"); startQ("guess2"); } } }, [L("反过来猜 " + nm(a) + " →", "Guess " + nm(a) + " back →")])
      ])),
      moreLink()
    ];
  }
  function combo(x, y, n) {
    if (x >= 4 && y >= 4) return [L("双向透视眼", "Mutual X-ray vision"), L("你们几乎能替对方答题。", "You could answer for each other.")];
    if (x <= 2 && y <= 2) return [L("互相开盲盒", "Two mystery boxes"), L("还有很多可以拆开看看。", "Plenty left to unwrap.")];
    if (x - y >= 2) return [L("单向透视眼", "One-way mirror"), L("你更懂 " + n + "，" + n + " 还在努力。", "You read " + n + " better than they read you.")];
    if (y - x >= 2) return [L("单向透视眼", "One-way mirror"), L(n + " 更懂你，你还得多看看 ta。", cap(n) + " reads you better than you read them.")];
    return [L("半熟搭档", "Half-known duo"), L("懂得差不多，各有各的盲区。", "Pretty even — each with a few blind spots.")];
  }
  function vReveal2() {
    var p = S.p, n = nm(p.n), x = hits(p.g, p.b), y = hits(p.h, S.mine), c = combo(x, y, n);
    var front = [
      h("div", { class: "ce mono" }, ["AMBER · " + L("双向总账单", "The two-way tally")]),
      h("div", { class: "combo" }, [c[0]]),
      h("p", { class: "cap" }, [c[1]]),
      h("div", { class: "duo2" }, [
        h("div", {}, [h("b", {}, [x + "/5"]), h("span", {}, [L("你懂 " + n, "You know " + n)])]),
        h("div", {}, [h("b", {}, [y + "/5"]), h("span", {}, [L(n + " 懂你", cap(n) + " knows you")])])
      ]),
      manual(S.mine), cfoot()
    ];
    return [
      hero(L("双向总账单", "The two-way tally"), L("你懂 " + n + " " + x + "/5 · " + n + " 懂你 " + y + "/5", "You know " + n + " " + x + "/5 · " + cap(n) + " knows you " + y + "/5"), null),
      card(front, backFace(S.mine)),
      compare(S.mine, p.h, L("你选", "You"), L(n + " 猜", cap(n) + " guessed")),
      h("section", { class: "blk" }, [
        h("button", { class: "btn pri big", on: { click: function () { ev("again"); reset(); } } }, [L("再来一局 →", "Play again →")])
      ]),
      moreLink()
    ];
  }

  function render(top) {
    var map = { intro: vIntro, intro1: vIntro1, intro2: vIntro2, q: vQ, share: vShare, reveal1: vReveal1, reveal2: vReveal2 };
    var nodes = (map[S.view] || vIntro)();
    app.textContent = "";
    nodes.forEach(function (n) { if (n) app.appendChild(n); });
    if (top) window.scrollTo(0, 0);
  }
  document.addEventListener("langchange", function () { render(false); });
  /* 已经开着这个页面时又点了一条新链接（只有 # 后面变了，页面不会重新加载） */
  window.addEventListener("hashchange", function () {
    var m = location.hash.match(/[#&]p=([A-Za-z0-9_-]+)/);
    if (!m) return;
    try { sessionStorage.setItem("guess_p", m[1]); } catch (e) {}
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    var g = dec(m[1]);
    if (g) { S = fresh(); S.p = g; S.view = g.b ? "intro2" : "intro1"; render(true); }
  });
  render(false);
})();
