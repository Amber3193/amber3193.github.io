/*! 小测试 · 页面逻辑（答题 / 十秒 / 天黑 / 一笔，共用一个结果页）
 * 本机只记「每个测试最近一次的结果」，用来在列表里显示「你是……」；存不了就不显示，不影响玩。
 * 统计只数总数（assets/count.js）：动作名、做到第几题、测出来的结果名；不发每一题选了什么。双人页走隔离的 stat.html。 */
(function () {
  "use strict";
  var D = window.PlayData, A = window.PlayArt, I = window.I18N, app = document.getElementById("app"), KEY = "amber_play_v1";
  var ONE = !!window.PLAY_ONEPAGE;   // 预览用的单文件版：用 #city 代替 /play/city/
  var RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  I.add("zh", { title: "小测试", home: "← 全部测试", pick: "随便点一个", you: "你：", back: "上一题", why: "因为你选了", good: "最合拍", bad: "容易互相气死", save: "保存图片", share: "发给朋友", again: "再来一次", all: "全部测试", next: "下一个",
    fun: "仅供娱乐", hold: "长按图片，保存到相册", dl: "下载", close: "关闭", copied: "已复制，去粘贴给朋友吧", copyfail: "没能自动复制，网址是：", press: "开始", running: "……", tenA: "不看钟，不数数。\n觉得到十秒了，再按一下。", tenB: "觉得到十秒了，按一下", sec: "秒 · 你的十秒", tenF: "按你的感觉，一天有 {h} 小时。",
    dusk: "还是傍晚", night: "已经是夜", duskQ: "现在，天黑了吗？", duskU: "你说“天黑了”的时间", duskF: "你说“夜”的那一刻，太阳在地平线{d}。{s}", da: "上 {n}°", db: "下 {n}°", ds0: "天文上，这时还没日落。", ds1: "天文上这一段叫“民用昏影”，蓝调时刻就在这里。", ds2: "天文上这一段叫“航海昏影”，海上已经看不清地平线。", ds3: "天文上这一段叫“天文昏影”，过了它才算真正的黑夜。", dl0: "路灯一般在太阳落到地平线下 6° 前后亮起，你比路灯早。", dl1: "路灯一般在太阳落到地平线下 6° 前后亮起，你和路灯差不多同时。", dl2: "路灯一般在太阳落到地平线下 6° 前后亮起，你比路灯晚。", st: "别想，画一笔。", stS: "用手指在下面画，抬手就算画完", stF: "你画了 {s} 秒，{b}{r}。", sb0: "没有急弯", bn: "转了 {n} 个急弯", r0: "，收笔和起笔差不多高", r1: "，收笔比起笔高", r2: "，收笔比起笔低", tg: "这一笔：{a}、{b}、{c}。", p0: "慢", p1: "不快不慢", p2: "快", z0: "小", z1: "不大不小", z2: "大", e0: "圆", e1: "有弯有角", e2: "带角", mT: "这一笔量到的", mP: "速度", mZ: "大小", mE: "弯和角", vP: "每秒走过 {v} 个纸宽", vZ: "占了纸的 {v}%", vE0: "没有急弯", vE: "{n} 个急弯", nP0: "慢的线，看的人觉得安静。", nP1: "", nP2: "快的线，看的人觉得有劲。", nZ0: "小的线更收着。", nZ1: "", nZ2: "大的线更放得开。", nE0: "圆的线，看的人觉得温和。", nE1: "", nE2: "带角的线，看的人觉得干脆、有力。", mS: "这些说法来自线条给人什么感觉的实验研究，说的是线。",
    rpT: "九个类型，你各像几分", rpL: "七个脉轮，现在各有多亮", rpH: "点开每一项，看它的解释", f0: "核心渴望", f1: "核心害怕", f2: "状态好的时候", f3: "压力大的时候", f4: "成长的方向", cen: "所属中心", c0: "本能中心（8、9、1 号）：先用直觉和行动回应世界", c1: "情感中心（2、3、4 号）：先用感受和关系回应世界", c2: "思考中心（5、6、7 号）：先用分析和计划回应世界", wing: "你的侧翼更靠近「{n}」：相邻的两型里，你在这一型上分数更高，会带上一点它的味道。", b0: "明亮", b1: "平稳", b2: "想被照顾", mid: "这一处现在是平稳的，不用特别做什么。", try1: "可以试试：",
    sc0: "很像我", sc1: "有点像", sc2: "说不准", sc3: "不太像", sc4: "完全不像", near: "也很接近：{a}、{b}", low: "最想被照顾的是「{n}」：{t}",
    bq: "你的生日是？", bY: "年", bM: "月", bD: "日", bGo: "看我的生命牌", bPriv: "生日只用来在你的设备上算这一次，不保存，也不上传。", bBad: "这一天好像不存在，再看一眼日期。", bPick: "先选好年、月、日。", bLate: "这一天还没到呢。", bOver: "超过 22，再加一次：", bWhy: "怎么算出来的",
    bSum: "日 {d} + 月 {m} + 年 {y} = {n}", bNo: "第 {k} 号是「{n}」", bFool: "22 在塔罗里记作 0 号「{n}」", bP: "人格牌，你平时给人的样子", bS: "灵魂牌，你心里一直绕着的主题", bMid: "夹在中间的一张，只有 19 号的人有", bOne: "人格牌和灵魂牌是同一张",
    sh: "我测出来是「{n}」，你呢？", artErr: "图片没能生成，截个图也可以。",
    tT: "五个维度，你各在什么位置", tB1: "偏高", tB2: "偏低", tB3: "中间", tWhat: "这一项在看什么", tYou: "你的位置",
    tBase: "分数怎么来的：每个维度 {n} 句，一半正着问、一半反着问，反着问的倒过来计分，加起来换成 0–100%。这是你自己回答的位置，不是和别人比出来的排名。",
    tSrc: "五个维度来自心理学的五因素模型；句子参考公共领域的 IPIP 题库的写法（Goldberg，1992），全部是自己写的简版。",
    pBase: "{n} 道题，每个选项 0–3 分；你的总分 ÷ {m} = {p}%。", pF: "{n} 道题加起来，你的指数是 {p}%。", shP: "我是 {p}%（{n}），你呢？",
    dA: "TA", dB: "朋友", dQA: "选三个最像你的词。", dPA: "选完会生成一条链接。朋友也选三个，看看你们重合几个。", dQB: "你觉得最像 {a} 的三个词是？", dPB: "{a} 已经给自己选了三个。你选完，马上看重合几个。",
    dName: "你的名字（可不填）", dGo: "生成链接", dGoB: "看结果", dMore: "再选 {n} 个", dMax: "最多三个。想换的话，先点掉一个。", dSendH: "发给朋友。", dSendP: "朋友打开就能选。选完 TA 会看到结果，也可以把结果发回给你。", dCopy: "复制链接", dRedo: "重选",
    dMsgA: "我选了三个最像自己的词。你觉得我是哪三个？", dMsgR: "「朋友眼中的我」：{a} 和 {b} 重合 {n} 个。", dBack: "把结果发给 {a}", dMine: "我也来选三个词", dG0: "两个人都选了", dG1: "{b} 看见、{a} 没选的", dG2: "{a} 选了、{b} 没选的",
    dBase: "分法来自心理学里的「乔哈里窗」（Luft 和 Ingham，1955）：自己和别人都看见的、只有别人看见的、只有自己知道的。三个词只在链接里，不经过服务器，也不进统计。", dBad: "这条链接不完整。可以从这里重新开始。" });
  I.add("en", { title: "Little Tests", home: "← All tests", pick: "Pick any one", you: "You: ", back: "Back", why: "Because you chose", good: "Best match", bad: "Will drive you mad", save: "Save image", share: "Send to a friend", again: "Play again", all: "All tests", next: "Next",
    fun: "Just for fun", hold: "Press and hold the image to save it", dl: "Download", close: "Close", copied: "Copied. Paste it to a friend", copyfail: "Couldn't copy. The link is: ", press: "Start", running: "…", tenA: "No clock. No counting.\nWhen it feels like ten seconds, tap again.", tenB: "Tap when it feels like ten", sec: "seconds · your ten", tenF: "At your pace, a day has {h} hours.",
    dusk: "Still dusk", night: "It's night", duskQ: "Is it night yet?", duskU: "is when you called it night", duskF: "When you said “night”, the sun was {d} the horizon. {s}", da: "{n}° above", db: "{n}° below", ds0: "Astronomically, the sun had not set yet.", ds1: "Astronomers call this civil twilight. The blue hour happens here.", ds2: "Astronomers call this nautical twilight: at sea, the horizon is already hard to see.", ds3: "Astronomers call this astronomical twilight. True night begins only after it.", dl0: "Streetlights usually come on when the sun is about 6° below the horizon. You were ahead of them.", dl1: "Streetlights usually come on when the sun is about 6° below the horizon. You were right in step.", dl2: "Streetlights usually come on when the sun is about 6° below the horizon. You were later than them.", st: "Don't think. Draw one line.", stS: "Use your finger. Lifting it ends the line", stF: "It took you {s} s, with {b}{r}.", sb0: "no sharp turns", bn: function (v) { return v.n + (v.n === 1 ? " sharp turn" : " sharp turns"); }, r0: ", ending about level with the start", r1: ", ending higher than you began", r2: ", ending lower than you began", tg: "This line: {a}, {b}, {c}.", p0: "slow", p1: "unhurried", p2: "fast", z0: "small", z1: "medium", z2: "big", e0: "round", e1: "curves and corners", e2: "angular", mT: "What this line measured", mP: "Speed", mZ: "Size", mE: "Curves and corners", vP: "{v} page-widths a second", vZ: "{v}% of the page", vE0: "no sharp turns", vE: function (v) { return v.n + (v.n === 1 ? " sharp turn" : " sharp turns"); }, nP0: "Slow lines read as quiet.", nP1: "", nP2: "Fast lines read as energetic.", nZ0: "Small lines read as held in.", nZ1: "", nZ2: "Big lines read as open.", nE0: "Round lines read as gentle.", nE1: "", nE2: "Angular lines read as crisp and strong.", mS: "These come from experiments on how lines feel to people. They describe the line.",
    rpT: "How much of each type is in you", rpL: "How bright each chakra is right now", rpH: "Tap any row to read about it", f0: "Core desire", f1: "Core fear", f2: "At your best", f3: "Under stress", f4: "How you grow", cen: "Centre", c0: "Body centre (types 8, 9, 1): you meet the world through instinct and action first", c1: "Heart centre (types 2, 3, 4): you meet the world through feeling and relationship first", c2: "Head centre (types 5, 6, 7): you meet the world through analysis and planning first", wing: "Your wing leans toward {n}: of your two neighbouring types, you scored higher on this one, so you carry a little of its flavour.", b0: "Bright", b1: "Steady", b2: "Wants care", mid: "This one is steady right now. Nothing special to do.", try1: "You could try: ",
    sc0: "That's me", sc1: "Somewhat", sc2: "Not sure", sc3: "Not really", sc4: "Not me at all", near: "Also close: {a}, {b}", low: "The one asking for care is {n}: {t}",
    bq: "When is your birthday?", bY: "Year", bM: "Month", bD: "Day", bGo: "Show my birth card", bPriv: "Your birthday is only used on your device for this one sum. It isn't saved or sent anywhere.", bBad: "That date doesn't seem to exist. Have another look.", bPick: "Pick the year, month and day first.", bLate: "That day hasn't come yet.", bOver: "over 22, so add again: ", bWhy: "How it was worked out",
    bSum: "Day {d} + month {m} + year {y} = {n}", bNo: "No. {k} is {n}", bFool: "in tarot, 22 counts as No. 0, {n}", bP: "your personality card: how you come across day to day", bS: "your soul card: the theme you keep circling back to", bMid: "the card in between, which only 19s have", bOne: "your personality card and soul card are the same one",
    sh: "I got “{n}”. What are you?", artErr: "The image didn't render. A screenshot works too.",
    tT: "Where you sit on each of the five", tB1: "High", tB2: "Low", tB3: "Middle", tWhat: "What this measures", tYou: "Where you are",
    tBase: "How the scores work: {n} statements per dimension, half asked one way and half the other, with the reversed ones flipped before adding up to 0–100%. It shows where your own answers put you. It is not a ranking against other people.",
    tSrc: "The five dimensions come from the five-factor model in psychology. The statements follow the style of the public-domain IPIP item pool (Goldberg, 1992) and are our own short form.",
    pBase: "{n} questions, 0–3 points per answer. Your total ÷ {m} = {p}%.", pF: "Across {n} questions, your score is {p}%.", shP: "I got {p}% ({n}). You?",
    dA: "Player 1", dB: "Player 2", dQA: "Pick the three words most like you.", dPA: "You'll get a link. Your friend picks three as well, and you see how many match.", dQB: "Which three words are most like {a}?", dPB: "{a} has already picked three. Choose yours and see how many match.",
    dName: "Your name (optional)", dGo: "Make the link", dGoB: "See the result", dMore: "Pick {n} more", dMax: "Three at most. Tap one off to swap.", dSendH: "Send it to a friend.", dSendP: "They open it and pick. They'll see the result and can send it back to you.", dCopy: "Copy link", dRedo: "Pick again",
    dMsgA: "I picked the three words most like me. Which three would you pick for me?", dMsgR: "As Friends See Me: {a} and {b} have {n} in common.", dBack: "Send the result to {a}", dMine: "Pick my own three", dG0: "Both picked", dG1: "{b} sees it, {a} didn't pick it", dG2: "{a} picked it, {b} didn't",
    dBase: "The three groups come from the Johari window (Luft & Ingham, 1955): what you and others both see, what only others see, and what only you know. The words live in the link only. No server, no analytics.", dBad: "This link is incomplete. You can start fresh here." });
  var t = I.t, en = function () { return I.lang === "en"; }, L = function (o) { return en() ? o.en : o.zh; };

  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function remember(id, r) { try { var v = load(); v[id] = r; localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  var DUO = { start: "开始", link: "生成链接", share: "分享", done: "看到结果", save: "保存" };
  function ev(id, a) { if (D.T[id].kind === "duo") { if (C && DUO[a]) C.ev("小测试动作", D.T[id].zh[0], DUO[a]); return; } try { (window._hmt = window._hmt || []).push(["_trackEvent", "play", id + "_" + a]); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function href(id) { return ONE ? (id ? "#" + id : "#") : id ? "/play/" + id + "/" : "/quiz/"; }   // 列表只有一页：/quiz/
  function toast(s) { var o = document.querySelector(".toast"); if (o) o.remove(); var e = el("div", "toast", s); e.setAttribute("role", "status"); document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }

  var id = ONE ? (location.hash || "").slice(1) : (window.PLAY_ID || ""); if (!D.T[id]) id = "";
  var C = window.Count; function step(T) { if (C) C.step(T.zh[0], S.ans.length, (T.q || T.items).length, S); }
  var S = null, raf = 0;                       // S：这一局的状态；语言切换时原样重画
  function reset() { S = { ans: [], res: null, art: null, fresh: false, step: 0, lo: 0.06, hi: 0.96, running: 0, duo: null };
    if (D.T[id] && D.T[id].kind === "duo") duoInit(); }
  /* 双人：两个人选的词都在网址 # 后面（名字-三个字母）。有 a 没 b = 朋友来选；a、b 都有 = 直接看结果 */
  function duoInit() { var q = null, raw = ONE ? "" : (location.hash || "").slice(1); try { q = new URLSearchParams(raw); } catch (e) {} var a = q && D.duoRead(q.get("a")), b = a && D.duoRead(q.get("b"));
    S.duo = { a: a || null, b: b || null, picks: [], name: "", sent: false, mine: false, bad: !!raw && /(^|&)a=/.test(raw) && !a };
    if (a && b) { var n = D.duoCompare(a.picks, b.picks).both.length; S.res = "n" + n; S.art = { kind: "venn", n: n }; } }
  /* 中文句子里，中文名字两边不留空格（「阿波看小安看得很准」）；英文名字保留 */
  function tight(s) { if (en() || !S.duo) return s; var nm = duoNames(); [nm.a, nm.b].forEach(function (n) { if (/[^\x00-\x7f]/.test(n)) s = s.split(" " + n + " ").join(n).split(n + " ").join(n).split(" " + n).join(n); }); return s; }
  function td(k, v) { return tight(t(k, v)); }
  function duoNames() { var d = S.duo; return { a: (d.a && d.a.name) || t("dA"), b: (d.b && d.b.name) || t("dB") }; }
  function duoUrl(both) { var d = S.duo; return "https://amber319.com/play/" + id + "/" + (en() ? "?lang=en" : "") + "#a=" + encodeURIComponent(D.duoPack(d.a.name, d.a.picks)) + (both ? "&b=" + encodeURIComponent(D.duoPack(d.b.name, d.b.picks)) : ""); }
  function copy(s, url) { function old() { var a = el("textarea"); a.value = s; a.style.cssText = "position:fixed;opacity:0"; document.body.appendChild(a); a.select(); var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); toast(ok ? t("copied") : t("copyfail") + url); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { toast(t("copied")); }, old); else old(); }
  function send(txt, url) { if (navigator.share && /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent)) navigator.share({ text: txt, url: url }).catch(function (e) { if (!e || e.name !== "AbortError") copy(txt + " " + url, url); }); else copy(txt + " " + url, url); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function clear() { stop(); app.textContent = ""; }
  function top() { window.scrollTo(0, 0); }

  function list() {
    document.title = t("title") + " · Amber"; clear(); var box = el("div", "pl"), g = el("div", "tiles"), mem = load(); box.appendChild(el("h1", "", t("title"))); box.appendChild(g);
    D.ORDER.forEach(function (k) { var T = D.T[k], a = el("a"), f = el("div", "f"), im = el("img"); a.href = href(k); im.alt = ""; im.loading = "lazy"; im.width = 480; im.height = 480; im.src = (window.PLAY_COVERS && window.PLAY_COVERS[k]) || "/assets/play/" + k + ".webp"; f.appendChild(im); a.appendChild(f); a.appendChild(el("b", "", L(T)[0]));
      if (mem[k] && T.r[mem[k]]) a.appendChild(el("i", "", t("you") + L(T.r[mem[k]])[0])); g.appendChild(a); });
    app.appendChild(box);
  }
  if (!id && !ONE) { location.replace("/quiz/" + location.search); return; }
  function head(T) { document.title = L(T)[0] + " · Amber"; var b = el("div", "pl"); app.appendChild(b); return b; }

  function quiz(T) {
    var i = S.ans.length, q = T.q[i], b = head(T), tt = el("div", "tt", L(T)[0]), bars = el("div", "bars"), o = el("div", "oo"), n;
    b.appendChild(tt); bars.setAttribute("aria-hidden", "true"); T.q.forEach(function (_, j) { bars.appendChild(el("i", j <= i ? "on" : "")); }); b.appendChild(bars);
    var w = el("div", "fade"), h = el("h1", "qq", L(q)); h.tabIndex = -1; w.appendChild(h); w.appendChild(o); b.appendChild(w);
    var busy = false;
    q.o.forEach(function (x, j) { var k = el("button", "", en() ? x[2] : x[1]); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; k.className = "on"; if (!i) ev(id, "start");
      setTimeout(function () { S.ans.push(j); step(T); if (S.ans.length === T.q.length) { if (T.kind === "pct") { var p = D.pctOf(id, S.ans); finish(D.pctBand(p), { style: "p", pct: p, num: true, shape: T.shape }); return; } var r = D.score(id, S.ans); finish(r, { e: T.r[r].e, style: T.style }); } else { render(); top(); } }, RM ? 0 : 220); }; o.appendChild(k); });
    if (i) { n = el("button", "bk", t("back")); n.type = "button"; n.onclick = function () { S.ans.pop(); render(); }; b.appendChild(n); }
    if (i) h.focus({ preventScroll: true });
  }

  function traitArt(T, top) { var v = {}; D.traitScores(id, S.ans).forEach(function (x) { v[x[0]] = x[1]; }); return { e: top, style: T.style, v: v, lab: true }; }
  /* 大五人格的报告：五个维度各一条，点开是「这一项在看什么」和「你的位置」 */
  function reportTrait(T, w) {
    var box = el("div", "rp"), top = S.res.charAt(0); box.appendChild(el("h2", "", t("tT"))); box.appendChild(el("p", "fn", t("rpH")));
    D.traitScores(id, S.ans).forEach(function (x) { var dm = T.dims[x[0]], m = L(dm.more), band = D.traitBand(x[1]), d = el("details", x[0] === top ? "on" : ""), sm = el("summary"), bar = el("span", "bar"), fill = el("i"), body = el("div", "bd");
      if (x[0] === top) d.open = true; fill.style.width = Math.max(2, x[1]) + "%"; bar.appendChild(fill); sm.appendChild(el("b", "", L(dm)[0])); sm.appendChild(bar); sm.appendChild(el("u", band === 3 ? "" : "b0", t("tB" + band))); sm.appendChild(el("em", "", x[1] + "%")); d.appendChild(sm);
      [["tWhat", m[0]], ["tYou", m[band]]].forEach(function (z) { var r = el("p"); r.appendChild(el("span", "", t(z[0]))); r.appendChild(document.createTextNode(z[1])); body.appendChild(r); }); d.appendChild(body); box.appendChild(d); });
    box.appendChild(el("p", "fn lg", t("tBase", { n: T.items.length / Object.keys(T.dims).length }))); box.appendChild(el("p", "fn lg", t("tSrc"))); w.appendChild(box);
  }
  function scaleArt(T) { var k = D.rank(id, S.ans), v = {}; k.forEach(function (x) { v[x[0]] = x[2]; }); return { e: k[0][0], style: T.style, v: v }; }
  /* 量表类的报告：每一项的比例画成条，点开是这一项的解释 */
  function report(T, w) {
    var rk = D.rank(id, S.ans), pc = {}, keys = Object.keys(T.r), type = T.report === "type", box = el("div", "rp"); rk.forEach(function (x) { pc[x[0]] = x[2]; });
    box.appendChild(el("h2", "", t(type ? "rpT" : "rpL"))); box.appendChild(el("p", "fn", t("rpH")));
    (type ? keys : keys.slice().reverse()).forEach(function (k) {
      var R = T.r[k], m = L(R.more), d = el("details", k === S.res ? "on" : ""), sm = el("summary"), bar = el("span", "bar"), fill = el("i"), body = el("div", "bd"), p = pc[k];
      if (k === S.res) d.open = true; fill.style.width = Math.max(2, p) + "%"; bar.appendChild(fill);
      sm.appendChild(el("b", "", L(R)[0])); sm.appendChild(bar); sm.appendChild(el("em", "", p + "%")); d.appendChild(sm);
      function row(a, b) { var r = el("p"); r.appendChild(el("span", "", a)); r.appendChild(document.createTextNode(b)); body.appendChild(r); }
      if (type) { [0, 1, 2, 3, 4].forEach(function (i) { row(t("f" + i), m[i]); }); var n = +k.slice(1); row(t("cen"), t("c" + (n === 8 || n === 9 || n === 1 ? 0 : n <= 4 ? 1 : 2))); }
      else { var band = p >= 70 ? 0 : p >= 40 ? 1 : 2; sm.insertBefore(el("u", "b" + band, t("b" + band)), sm.lastChild); body.appendChild(el("p", "", m[0])); body.appendChild(el("p", "", band === 0 ? m[1] : band === 2 ? m[2] : t("mid"))); if (band === 2) body.appendChild(el("p", "", t("try1") + L(R.tip))); }
      d.appendChild(body); box.appendChild(d); });
    if (type) { var n = +S.res.slice(1), a = "t" + (n === 1 ? 9 : n - 1), b = "t" + (n === 9 ? 1 : n + 1); box.appendChild(el("p", "wg", t("wing", { n: L(T.r[pc[a] >= pc[b] ? a : b])[0] }))); }
    w.appendChild(box);
  }
  /* 量表类：一句话，五个回答；先显示一句说明（不是诊断） */
  function scale(T) {
    var i = S.ans.length, it = T.items[i], b = head(T), bars = el("div", "bars fine"), o = el("div", "oo five"), n, busy = false;
    b.appendChild(el("div", "tt", L(T)[0])); bars.setAttribute("aria-hidden", "true"); T.items.forEach(function (_, j) { bars.appendChild(el("i", j <= i ? "on" : "")); }); b.appendChild(bars);
    var w = el("div", "fade"), h = el("h1", "qq", en() ? it[2] : it[1]); h.tabIndex = -1; w.appendChild(h); w.appendChild(o); b.appendChild(w);
    [4, 3, 2, 1, 0].forEach(function (v, j) { var k = el("button", "", t("sc" + j)); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; k.className = "on"; if (!i) ev(id, "start");
      setTimeout(function () { S.ans.push(v); step(T); if (S.ans.length === T.items.length) { if (T.kind === "trait") { var tp = D.traitTop(id, S.ans); finish(tp, traitArt(T, tp)); } else finish(D.rank(id, S.ans)[0][0], scaleArt(T)); } else { render(); top(); } }, RM ? 0 : 180); }; o.appendChild(k); });
    if (i) { n = el("button", "bk", t("back")); n.type = "button"; n.onclick = function () { S.ans.pop(); render(); }; b.appendChild(n); h.focus({ preventScroll: true }); }
    else b.appendChild(el("p", "fn", L(T.note)));
  }

  function ten(T) {
    var b = head(T), h = el("button", "hold" + (S.running ? " run" : "")), orb = el("span", "orb", S.running ? t("running") : t("press")), p = el("p"); b.appendChild(el("div", "tt", L(T)[0])); h.type = "button";
    (S.running ? t("tenB") : t("tenA")).split("\n").forEach(function (x, i) { if (i) p.appendChild(el("br")); p.appendChild(document.createTextNode(x)); }); h.appendChild(orb); h.appendChild(p); b.appendChild(h);
    /* 用按下的那一刻计时，不用抬起；键盘用 click 兜底 */
    var last = 0; function press(e) { var now = performance.now(); if (e.type === "click" && now - last < 700) return; last = now;
      if (!S.running) { S.running = now; ev(id, "start"); h.className = "hold run"; orb.textContent = t("running"); p.textContent = t("tenB"); }
      else if (now - S.running > 600) { var sec = (now - S.running) / 1000; S.running = 0; S.sec = sec; finish(D.tenType(sec), { kind: "ten", sec: Math.min(sec, 60) }); } }
    h.addEventListener("pointerdown", press); h.addEventListener("click", press);
  }

  function dusk(T) {
    var b = head(T), w = el("div", "stage duskw"), c = A.mk(900, 1080), o = el("div", "oo"), x = el("div", "bars"), h = el("h1", "qq", t("duskQ")), mid = (S.lo + S.hi) / 2, i; h.style.marginBottom = "16px"; x.style.marginBottom = "18px";
    b.appendChild(el("div", "tt", L(T)[0])); for (i = 0; i < 7; i++) x.appendChild(el("i", i <= S.step ? "on" : "")); b.appendChild(x); b.appendChild(h); w.appendChild(c); w.appendChild(o); b.appendChild(w); c.setAttribute("role", "img"); c.setAttribute("aria-label", t("duskQ"));
    var g = c.getContext("2d"), from = S.prev == null ? mid : S.prev, t0 = performance.now(), busy = false; function dr(now) { var k = RM ? 1 : Math.min(1, (now - t0) / 500); A.sky(g, 900, 1080, from + (mid - from) * k); if (k < 1) raf = requestAnimationFrame(dr); } dr(t0); if (!RM) raf = requestAnimationFrame(dr);
    [["dusk", 0], ["night", 1]].forEach(function (z) { var k = el("button", "", t(z[0])); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; if (!S.step) ev(id, "start"); S.prev = mid; if (z[1]) S.hi = mid; else S.lo = mid; S.step++;
      if (S.step >= 7) { S.t = (S.lo + S.hi) / 2; finish(D.duskType(S.t), { kind: "dusk", t: S.t }); } else render(); }; o.appendChild(k); });
  }

  function stroke(T) {
    var b = head(T), h = el("h1", "qq", t("st")), s = el("p", "tt", t("stS")), c = el("canvas", "pad"); h.style.marginBottom = "8px"; s.style.marginBottom = "18px"; b.appendChild(h); b.appendChild(s); b.appendChild(c); c.setAttribute("aria-label", t("stS"));
    var P = [], W, g, on = null; function size() { W = c.clientWidth || 340; var d = Math.min(2, window.devicePixelRatio || 1); c.width = W * d; c.height = W * 1.08 * d; g = c.getContext("2d"); g.scale(d, d); g.lineCap = g.lineJoin = "round"; } size();
    function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width, performance.now()]; }
    function seg(a, z) { g.strokeStyle = "#1a1816"; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0] * W, a[1] * W); g.lineTo(z[0] * W, z[1] * W); g.stroke(); }
    c.addEventListener("pointerdown", function (e) { if (on !== null) return; e.preventDefault(); on = e.pointerId; try { c.setPointerCapture(on); } catch (x) {} P = [pos(e)]; seg(P[0], [P[0][0] + 0.0001, P[0][1]]); ev(id, "start"); });
    c.addEventListener("pointermove", function (e) { if (e.pointerId !== on) return; e.preventDefault(); (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (z) { var p = pos(z); if (P.length < 4000) { seg(P[P.length - 1], p); P.push(p); } }); });
    c.addEventListener("pointerup", function (e) { if (e.pointerId !== on) return; on = -1; P.push(pos(e)); S.f = D.strokeFacts(P); var pts = P; setTimeout(function () { finish(D.strokeType(S.f), { kind: "stroke", pts: pts }); }, RM ? 0 : 350); });
    c.addEventListener("pointercancel", function (e) { if (e.pointerId === on) { on = null; P = []; g.clearRect(0, 0, W, W * 1.1); } });
  }

  /* 双人 · 朋友眼中的我：24 个词里选 3 个。自己选完生成链接；朋友从链接进来再选 3 个，当场出结果 */
  function duo(T) {
    var d = S.duo, b = head(T), nm = duoNames(), x;
    b.appendChild(el("div", "tt", L(T)[0]));
    if (d.sent) {
      x = el("h1", "qq", t("dSendH")); x.style.marginTop = "clamp(26px,6vh,54px)"; x.style.marginBottom = "12px"; b.appendChild(x); b.appendChild(el("p", "dp", t("dSendP")));
      var shown = duoUrl(false).replace("https://", ""); try { shown = decodeURIComponent(shown); } catch (e) {} x = el("div", "lk", shown); b.appendChild(x);
      var ac = el("div", "ac"), cp = el("button", "btn pri", t("dCopy")), re = el("button", "btn", t("dRedo")); cp.type = re.type = "button";
      cp.onclick = function () { ev(id, "share"); send(t("dMsgA"), duoUrl(false)); }; re.onclick = function () { d.picks = d.a.picks.slice(); d.name = d.a.name; d.a = null; d.sent = false; render(); top(); };
      ac.appendChild(cp); ac.appendChild(re); b.appendChild(ac); b.appendChild(el("p", "fn lg", t("dBase"))); return; }
    var friend = !!d.a, h = el("h1", "qq", friend ? td("dQB", nm) : t("dQA")), g = el("div", "chips"), inp = el("input", "nmi"), go = el("button", "btn pri go"), bs = [];
    h.style.marginTop = "clamp(22px,5vh,44px)"; h.style.marginBottom = "10px"; b.appendChild(h); b.appendChild(el("p", "dp", friend ? td("dPB", nm) : t("dPA"))); if (d.bad) b.appendChild(el("p", "dp", t("dBad")));
    function sync() { bs.forEach(function (k, i) { var on = d.picks.indexOf(i) >= 0; k.className = on ? "on" : ""; k.setAttribute("aria-pressed", on ? "true" : "false"); }); var left = 3 - d.picks.length; go.disabled = left > 0; go.textContent = left > 0 ? t("dMore", { n: left }) : t(friend ? "dGoB" : "dGo"); }
    T.w.forEach(function (w, i) { var k = el("button", "", w[en() ? 1 : 0]); k.type = "button"; k.onclick = function () { var at = d.picks.indexOf(i); if (at >= 0) d.picks.splice(at, 1); else if (d.picks.length >= 3) { toast(t("dMax")); return; } else { if (!d.started) { d.started = true; ev(id, "start"); } d.picks.push(i); } sync(); }; bs.push(k); g.appendChild(k); });
    b.appendChild(g); inp.type = "text"; inp.maxLength = 12; inp.placeholder = t("dName"); inp.setAttribute("aria-label", t("dName")); inp.autocomplete = "off"; inp.value = d.name; inp.oninput = function () { d.name = inp.value; }; b.appendChild(inp);
    go.type = "button"; go.onclick = function () { if (d.picks.length !== 3) return; var me = { name: D.duoName(d.name), picks: d.picks.slice().sort(function (p, q) { return p - q; }) };
      if (!friend) { d.a = me; d.sent = true; ev(id, "link"); render(); top(); return; }
      d.b = me; d.mine = true; var n = D.duoCompare(d.a.picks, d.b.picks).both.length; try { history.replaceState(null, "", location.pathname + location.search + "#" + duoUrl(true).split("#")[1]); } catch (e) {} finish("n" + n, { kind: "venn", n: n }); };
    b.appendChild(go); sync();
  }

  /* 生命牌：只问一个生日。三个下拉框（手机上是系统自带的滚轮，不用打字）；生日只留在这一局的内存里，不写进本机存储 */
  function birth(T) {
    var b = head(T), h = el("h1", "qq", t("bq")), w = el("div", "bsel"), go = el("button", "btn pri bgo", t("bGo")), msg = el("p", "fn bmsg"), now = new Date(), cur = S.b || {}, sel = {};
    b.appendChild(el("div", "tt", L(T)[0])); h.style.marginBottom = "18px"; b.appendChild(h);
    function mk(key, from, to, step) { var s = el("select"), o = el("option", "", t("b" + key.toUpperCase())), v; o.value = ""; s.appendChild(o); s.setAttribute("aria-label", t("b" + key.toUpperCase()));
      for (v = from; step > 0 ? v <= to : v >= to; v += step) { o = el("option", "", String(v)); o.value = v; s.appendChild(o); } if (cur[key]) s.value = cur[key];
      s.onchange = function () { S.b = S.b || {}; S.b[key] = +s.value || 0; msg.textContent = ""; }; sel[key] = s; w.appendChild(s); }
    mk("y", now.getFullYear(), 1900, -1); mk("m", 1, 12, 1); mk("d", 1, 31, 1); b.appendChild(w);
    go.type = "button"; go.onclick = function () { var y = +sel.y.value, m = +sel.m.value, d = +sel.d.value; if (!y || !m || !d) { msg.textContent = t("bPick"); return; } if (!D.birthValid(y, m, d)) { msg.textContent = t(D.birthValid(y, m, d, new Date(9999, 0, 1)) ? "bLate" : "bBad"); return; }
      S.b = { y: y, m: m, d: d }; ev(id, "start"); var c = D.birthCalc(y, m, d); finish("p" + c.p, { style: "b", e: "p" + c.p, nums: c.chain }); };
    b.appendChild(go); msg.setAttribute("role", "alert"); b.appendChild(msg); b.appendChild(el("p", "fn", t("bPriv"))); b.appendChild(el("p", "fn", L(T.note)));
  }
  /* 生命牌的依据：把算式原样写出来，再说每个号码是哪张牌、算哪一种 */
  /* full = 页面上给本人看的完整算式（带生日）；分享图上只写各位相加的那几步，不把生日印上去 */
  function birthSum(full) { var c = D.birthCalc(S.b.y, S.b.m, S.b.d), st = c.steps.map(function (z, i) { return (full && i && z[0] > 22 ? t("bOver") : "") + String(z[0]).split("").join(" + ") + " = " + z[1]; });
    return (full ? [t("bSum", { d: S.b.d, m: S.b.m, y: S.b.y, n: c.n })] : []).concat(st).join(en() ? "; " : "；") + (en() ? "." : "。"); }
  function birthCards() { var c = D.birthCalc(S.b.y, S.b.m, S.b.d).chain, nm = function (k) { return D.MAJ[k === 22 ? 0 : k][en() ? 1 : 0]; };
    return c.map(function (k, i) { var a = k === 22 ? t("bFool", { n: nm(k) }) : t("bNo", { k: k, n: nm(k) }), role = c.length === 1 ? t("bOne") : i === 0 ? t("bP") : i === c.length - 1 ? t("bS") : t("bMid");
      a = a.charAt(0).toUpperCase() + a.slice(1); return a + (en() ? ", " : "，") + role + (en() ? "." : "。"); }); }

  function finish(r, art) { S.res = r; S.art = art; S.fresh = true; if (!S.duo) remember(id, r); ev(id, "done"); if (C && D.T[id].kind !== "birth") C.result(D.T[id].zh[0], D.T[id].r[r].zh[0]);   /* 生命牌是从生日算出来的，不数是哪张 */
    render(); top(); }

  function clock(x) { var m = Math.round(17 * 60 + 50 + x * 120);   /* 假设 18:20 日落；每 6° 约半小时 */ return Math.floor(m / 60) + ":" + ("0" + m % 60).slice(-2); }
  function facts() {   // 上手玩的三个：只说量到的；量表类：说排在后面的
    var T = D.T[id]; if (T.kind === "pct") return t("pF", { n: T.q.length, p: S.art.pct }); if (T.kind === "trait") return D.traitScores(id, S.ans).map(function (x) { return L(T.dims[x[0]])[1] + " " + x[1]; }).join(" · "); if (T.items) { var k = D.rank(id, S.ans), nm = function (x) { return L(T.r[x[0]])[0]; }, lo = T.r[k[k.length - 1][0]];
      return lo.tip ? t("low", { n: nm(k[k.length - 1]), t: L(lo.tip) }) : t("near", { a: nm(k[1]), b: nm(k[2]) }); }
    if (S.art.style === "b") return birthSum();
    if (S.art.kind === "ten") return t("tenF", { h: (240 / S.sec).toFixed(1) });
    if (S.art.kind === "dusk") { var al = D.duskAlt(S.t); return t("duskF", { d: t(al >= 0 ? "da" : "db", { n: Math.abs(al).toFixed(1) }), s: t("ds" + (al >= 0 ? 0 : al > -6 ? 1 : al > -12 ? 2 : 3)) }) + (en() ? " " : "") + t("dl" + (al > -4 ? 0 : al >= -8 ? 1 : 2)); }
    if (S.art.kind === "stroke") { var f = S.f, n = f.bends, r = f.size < 0.07 || Math.abs(f.rise) < Math.max(0.05, f.size * 0.15) ? "r0" : f.rise > 0 ? "r1" : "r2"; var q = D.strokeTraits(f); return t("tg", { a: t("p" + q.pace), b: t("z" + q.span), c: t("e" + q.edge) }) + (en() ? " " : "") + t("stF", { s: Math.max(0.1, f.ms / 1000).toFixed(1), b: n ? t("bn", { n: n }) : t("sb0"), r: t(r) }); }
    return "";
  }
  /* 一笔：三个量到的数，各配一句「这样的线给人什么感觉」（依据见 docs/stroke-dusk-prompt.md） */
  function measured(w) {
    var q = D.strokeTraits(S.f), box = el("div", "ms"); box.appendChild(el("span", "", t("mT")));
    [["mP", "p" + q.pace, t("vP", { v: q.v.toFixed(1) }), "nP" + q.pace], ["mZ", "z" + q.span, t("vZ", { v: q.area }), "nZ" + q.span], ["mE", "e" + q.edge, S.f.bends ? t("vE", { n: S.f.bends }) : t("vE0"), "nE" + q.edge]].forEach(function (r) {
      var d = el("div"); d.appendChild(el("b", "", t(r[0]) + (en() ? ": " : "：") + t(r[1]))); d.appendChild(el("i", "", r[2])); if (t(r[3])) d.appendChild(el("p", "", t(r[3]))); box.appendChild(d); });
    box.appendChild(el("p", "fn", t("mS"))); w.appendChild(box);
  }
  function result(T) {
    var R = T.r[S.res], isDuo = T.kind === "duo", nm = isDuo ? duoNames() : null, r = L(R).map(function (s) { return isDuo ? tight(s.replace(/\{a\}/g, nm.a).replace(/\{b\}/g, nm.b)) : s; }), b = head(T), st = el("div", "stage"), c = A.mk(900, 800), g = c.getContext("2d"), w = el("div", "ap"), x; st.appendChild(c); b.appendChild(st); b.appendChild(w); c.setAttribute("role", "img"); c.setAttribute("aria-label", r[0]);
    function num() { if (S.art.kind === "ten") A.plate(g, 900, 800, S.art, S.sec.toFixed(2), t("sec"), en()); else if (S.art.kind === "dusk") A.plate(g, 900, 800, S.art, clock(S.t), t("duskU"), en()); }
    var t0 = performance.now(), go = S.fresh && !RM; S.fresh = false;
    function dr(now) { var k = go ? Math.min(1, (now - t0) / 1900) : 1, e = 1 - Math.pow(1 - k, 3); A.art(g, 900, 800, S.art, e, 0); if (k > 0.75) num(); if (k > 0.55) w.className = "ap on"; if (k < 1) raf = requestAnimationFrame(dr); } dr(t0);
    w.appendChild(el("div", "tt", L(T)[0] + (isDuo ? " · " + nm.a + " × " + nm.b : ""))); w.appendChild(el("h1", "nm", r[0])); w.appendChild(el("p", "ln", r[1])); w.appendChild(el("p", "de", r[2]));
    x = el("div", "wy"); if (isDuo) { x.className = "wy dg"; var cmp = D.duoCompare(S.duo.a.picks, S.duo.b.picks); [["dG0", cmp.both], ["dG1", cmp.friend], ["dG2", cmp.self]].forEach(function (z) { x.appendChild(el("span", "", td(z[0], nm))); x.appendChild(el("div", "", duoWords(T, z[1]))); }); }
    else if (T.q) { x.appendChild(el("span", "", t("why"))); (T.kind === "pct" ? D.pctWhy(id, S.ans) : D.why(id, S.ans, S.res)).forEach(function (z) { var o = T.q[z.q].o[z.a]; x.appendChild(el("div", "", en() ? o[2] : o[1])); }); } else if (T.kind === "birth") { x.appendChild(el("span", "", t("bWhy"))); x.appendChild(el("div", "", birthSum(true))); birthCards().forEach(function (z) { x.appendChild(el("div", "", z)); }); } else x.textContent = facts(); w.appendChild(x);
    if (S.art.kind === "stroke") measured(w);
    if (T.kind === "pct") w.appendChild(el("p", "fn lg", t("pBase", { n: T.q.length, m: T.q.length * 3, p: S.art.pct })));
    if (T.kind === "trait") reportTrait(T, w); else if (T.items) report(T, w);
    if (R.good) { x = el("div", "pr"); [["good", R.good], ["bad", R.bad]].forEach(function (z) { var d = el("div"); d.appendChild(el("span", "", t(z[0]))); d.appendChild(el("b", "", L(T.r[z[1]])[0])); x.appendChild(d); }); w.appendChild(x); }
    x = el("div", "ac"); var sv = el("button", "btn pri", t("save")), sh = el("button", "btn", isDuo && S.duo.mine ? td("dBack", nm) : t("share")); sv.type = sh.type = "button"; sv.onclick = function () { save(T, r); }; sh.onclick = function () { share(T, r); }; x.appendChild(sv); x.appendChild(sh); w.appendChild(x);
    var mem = load(), i = D.ORDER.indexOf(id), nx = null; for (var j = 1; j < D.ORDER.length; j++) { var k = D.ORDER[(i + j) % D.ORDER.length]; if (!mem[k]) { nx = k; break; } } if (!nx) nx = D.ORDER[(i + 1) % D.ORDER.length];
    x = el("a", "nx"); x.href = href(nx); x.appendChild(el("span", "", L(D.T[nx])[0])); x.appendChild(el("i", "", "→")); w.appendChild(x);
    x = el("div", "two"); var ag = el("button", "fn", t("again")), al = el("a", "fn", t("all")); ag.type = "button"; if (isDuo) ag.textContent = t("dMine"); ag.onclick = function () { if (isDuo) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} } reset(); render(); top(); }; al.href = href(""); x.appendChild(ag); x.appendChild(al); w.appendChild(x); if (C && (!isDuo || S.duo.mine)) C.who(x, T.zh[0]);
    if (T.note) w.appendChild(el("p", "fn", L(T.note).split(/[。.] ?\d/)[0] + (en() ? "." : "。")));
    if (isDuo) w.appendChild(el("p", "fn lg", t("dBase")));
    if (T.kind !== "trait") w.appendChild(el("p", "fn", t("fun")));   // 大五人格有依据，上面已经写了「不是诊断」
  }
  function duoWords(T, a) { return a.length ? a.map(function (i) { return T.w[i][en() ? 1 : 0]; }).join(en() ? ", " : "、") : "—"; }

  function save(T, r) {
    ev(id, "save"); var R = T.r[S.res], o = { en: en(), title: L(T)[0], name: r[0], line: r[1], art: S.art, sub: S.duo ? duoSub(T) : R.good ? t("good") + (en() ? ": " : "：") + L(T.r[R.good])[0] + (en() ? "   ·   " : "　") + t("bad") + (en() ? ": " : "：") + L(T.r[R.bad])[0] : facts() };
    if (S.art.kind === "ten") { o.num = S.sec.toFixed(2); o.unit = t("sec"); } if (S.art.kind === "dusk") { o.num = clock(S.t); o.unit = t("duskU"); }
    var url; try { url = A.card(o).toDataURL("image/jpeg", 0.93); } catch (e) { toast(t("artErr")); return; }
    var v = el("div", "ov"), im = el("img"), p = el("p", "", t("hold")), w = el("div", "row2"), d = el("a", "btn pri", t("dl")), x = el("button", "btn", t("close")), was = document.activeElement; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", t("save"));
    im.src = url; im.alt = r[0] + " — " + r[1]; d.href = url; d.download = "amber-" + id + ".jpg"; x.type = "button"; function close() { v.remove(); document.removeEventListener("keydown", esc); if (was && was.focus) was.focus(); } function esc(e) { if (e.key === "Escape") close(); } x.onclick = close; v.onclick = function (e) { if (e.target === v) close(); }; document.addEventListener("keydown", esc);
    v.appendChild(im); v.appendChild(p); if (!/MicroMessenger/i.test(navigator.userAgent)) w.appendChild(d); w.appendChild(x); v.appendChild(w); document.body.appendChild(v); x.focus();
  }
  function duoSub(T) { var nm = duoNames(), c = D.duoCompare(S.duo.a.picks, S.duo.b.picks); return nm.a + " × " + nm.b + (c.both.length ? (en() ? "  ·  " : "　") + t("dG0") + (en() ? ": " : "：") + duoWords(T, c.both) : ""); }
  function share(T, r) {
    ev(id, "share"); if (S.duo) { var nm = duoNames(); send(td("dMsgR", { a: nm.a, b: nm.b, n: S.art.n }), duoUrl(true)); return; }
    var url = "https://amber319.com/play/" + id + "/" + (en() ? "?lang=en" : ""), txt = L(T)[0] + (en() ? " " : "？").replace("？", /[？?]$/.test(L(T)[0]) ? "" : "？") + (S.art.pct != null ? t("shP", { p: S.art.pct, n: r[0] }) : t("sh", { n: r[0] }));
    send(txt, url);
  }

  function render() { var T = D.T[id]; if (!T) { list(); return; } clear(); if (S.res) result(T); else if (T.q) quiz(T); else if (T.items) scale(T); else ({ ten: ten, dusk: dusk, stroke: stroke, duo: duo, birth: birth })[T.kind](T); }
  if (!ONE) window.addEventListener("hashchange", function () { if (D.T[id] && D.T[id].kind === "duo") { reset(); render(); top(); } });   // 同一个页面里又粘贴了一条新链接
  window.addEventListener("pageshow", function (e) { if (e.persisted && !id) list(); });   // 从测试退回列表时，刷新「你：……」
  if (ONE) window.addEventListener("hashchange", function () { id = location.hash.slice(1); if (!D.T[id]) id = ""; reset(); render(); top(); });
  document.addEventListener("langchange", function (e) { if (!(e.detail && e.detail.initial)) render(); });
  reset(); render();
})();
