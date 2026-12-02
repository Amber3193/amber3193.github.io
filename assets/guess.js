/*! 我猜你怎么选 · Guess Me · 页面逻辑（数据与计分在 guess-core.js）
 *
 * 一轮就出卡（用户反馈「发两轮太麻烦」）：
 *   A：答 5 道关于自己的题 → 发链接①
 *   B：猜完 → 马上看到猜中几道和光绘卡 → 可以把成绩发回给 A（链接 stage 4），也可以自己开一局出题
 *   旧版的两轮链接（stage 2 / 3）照样能打开，相关页面只为它们保留
 * 不上传服务器：选择只写在链接 # 后面（服务器和统计都收不到）；本机只存答题进度和「这局我当过谁」。
 *
 * 状态分三层，各管各的：
 *   链接（guess_p）    —— 这个标签页正在看哪一局；刷新后靠它找回来
 *   存档（guess_drafts）—— 这台设备在某一局里答到哪了；刷新、关掉再开都能接着答
 *   身份（guess_games） —— 这台设备在某一局里当过谁（a / b / 两个都当过），和「结果页以谁的视角显示」分开
 */
(function () {
  "use strict";
  var C = window.GuessCore;
  var L = function (zh, en) { return I18N.pick({ zh: zh, en: en }); };
  var app = document.getElementById("app");

  var BANKS = C.QUESTIONS;          // 题库只在 guess-core.js 里维护

  /* ---------- 小工具 ---------- */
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
      el.appendChild(typeof c === "string" || typeof c === "number" ? document.createTextNode(String(c)) : c);   // 名字一律当纯文字
    });
    return el;
  }
  /* 统计隔离：第三方统计只在 /guess/stat.html 里运行，那一页装在 sandbox="allow-scripts" 的 iframe 里（没有 allow-same-origin，
   * 是独立的「不透明来源」）——读不到这个页面的地址、存储、页面内容和画布。
   * 发过去的只有两样：白名单里的步骤名，和界面语言（只能是 "zh" / "en"）。介绍页的说明文字与此一致。 */
  var EV = /^(start|b_open|b_start|b_mid|b_guess|b_final|a_link|a_final|copy_[ab]|share_[ab]|flip|save|again|same_device|swap_view|error_(empty|malformed|old_format|newer_version|art|save|render))$/;   // 与 guess/stat.html、测试里的白名单逐字一致
  var statFrame = null, statReady = false, statQ = [];
  function ev(action) {
    if (!EV.test(action) || !statFrame) return;
    var msg = { t: "guess-ev", a: action, l: I18N.lang === "en" ? "en" : "zh" };
    if (!statReady) { if (statQ.length < 20) statQ.push(msg); return; }
    try { statFrame.contentWindow.postMessage(msg, "*"); } catch (e) {}
  }
  function mountStat() {
    if (statFrame || !window.__gclean || window.__gleaving || !document.body) return;
    var f = document.createElement("iframe");
    f.src = "/guess/stat.html";
    f.setAttribute("sandbox", "allow-scripts");
    f.setAttribute("aria-hidden", "true");
    f.tabIndex = -1; f.title = "";
    f.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden";
    f.addEventListener("load", function () {
      statReady = true;
      var q = statQ; statQ = [];
      q.forEach(function (m) { try { f.contentWindow.postMessage(m, "*"); } catch (e) {} });
    });
    statFrame = f;
    document.body.appendChild(f);
  }
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function cap(s) { return s ? s.charAt(0).toUpperCase() + s.slice(1) : s; }
  function nm(n) { return n || L("ta", "your friend"); }
  function full(q, bit) { return L(q.o[+bit][0], q.o[+bit][1]); }
  function short(q, bit) { return L(q.s[+bit][0], q.s[+bit][1]); }

  /* ---------- 本机存储：任何一步被浏览器拦下（无痕模式、禁 Cookie、配额满）都不能让页面崩 ----------
   * 连「读 window.localStorage 这个属性」本身都可能抛错，所以先试探一次；不能用就退到另一种，再不行就只放在内存里 */
  function probe(kind) {
    try { var st = window[kind], k = "__guess_probe"; st.setItem(k, "1"); st.removeItem(k); return st; } catch (e) { return null; }
  }
  function memStore() {
    var m = {};
    return { getItem: function (k) { return has(m, k) ? m[k] : null; }, setItem: function (k, v) { m[k] = String(v); }, removeItem: function (k) { delete m[k]; } };
  }
  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }
  var LS0 = probe("localStorage"), SS0 = probe("sessionStorage"), MEM = memStore();
  /* 启动时能用不代表一直能用（配额满、权限中途变化）：每次写入都看真实结果，
   * 写不进就依次换下一种存储，全都写不进就放内存，并把 PERSIST 置为 false，页面立刻提示「刷新会从头开始」 */
  var PERSIST = !!(LS0 || SS0);
  var LONG = [LS0, SS0].filter(Boolean), TAB = [SS0, LS0].filter(Boolean);
  function rd(chain, k) {
    if (MEM.getItem(k) != null) return MEM.getItem(k);
    for (var i = 0; i < chain.length; i++) { try { var v = chain[i].getItem(k); if (v != null) return v; } catch (e) {} }
    return null;
  }
  /* 写进第 i 种存储后，排在它前面的存储里可能还留着旧值（比如本地存储满了、改写进了标签页存储），
   * 读的时候会先读到旧值、刷新就回退。所以：删掉前面的旧值，再按「读」的顺序核对一遍读出来的就是新值；
   * 核对不上就当作没存住（放内存、提示刷新会丢）。 */
  function rdStores(chain, k) {
    for (var i = 0; i < chain.length; i++) { try { var v = chain[i].getItem(k); if (v != null) return v; } catch (e) {} }
    return null;
  }
  function wr(chain, k, v) {
    for (var i = 0; i < chain.length; i++) {
      var ok = false;
      try { chain[i].setItem(k, v); ok = chain[i].getItem(k) === v; } catch (e) {}
      if (!ok) continue;
      for (var j = 0; j < i; j++) { try { chain[j].removeItem(k); } catch (e) {} }
      if (rdStores(chain, k) === v) { MEM.removeItem(k); return true; }
      break;
    }
    MEM.setItem(k, v); PERSIST = false; return false;
  }
  function rm(chain, k) { MEM.removeItem(k); chain.forEach(function (st) { try { st.removeItem(k); } catch (e) {} }); }
  function sGet(k) { return rd(TAB, k); }
  function sSet(k, v) { wr(TAB, k, v); }
  function sDel(k) { rm(TAB, k); }
  function jGet(k) { try { var v = JSON.parse(rd(LONG, k)); return v && typeof v === "object" && !Array.isArray(v) ? v : null; } catch (e) { return null; } }
  function jSet(k, v) { var s; try { s = JSON.stringify(v); } catch (e) { return; } wr(LONG, k, s); }
  function prune(m, keep, maxAge) {
    var now = Date.now();
    Object.keys(m).forEach(function (k) { if (!m[k] || typeof m[k] !== "object" || now - (m[k].t || 0) > maxAge) delete m[k]; });
    Object.keys(m).sort(function (x, y) { return (m[y].t || 0) - (m[x].t || 0); }).slice(keep).forEach(function (k) { delete m[k]; });
    return m;
  }
  var DAY = 864e5;

  /* 身份：这台设备在这局里当过谁。两个都当过（同一台手机一起玩）也如实记下，不互相覆盖 */
  function rolesOf(id) {
    var m = jGet("guess_games"), g = m && has(m, id) ? m[id] : null;
    if (!g || typeof g !== "object") return { a: false, b: false, v: null };
    if (g.r === "a" || g.r === "b") { var o = { a: false, b: false, v: null }; o[g.r] = true; return o; }   // 兼容上一版的存法
    return { a: g.a === true, b: g.b === true, v: g.v === "a" || g.v === "b" ? g.v : null };
  }
  function putRole(id, patch) {
    var m = prune(jGet("guess_games") || {}, 30, 60 * DAY), cur = rolesOf(id);
    var g = { a: cur.a, b: cur.b, t: Date.now() };
    if (cur.v) g.v = cur.v;
    for (var k in patch) g[k] = patch[k];
    m[id] = g;
    jSet("guess_games", m);
  }
  function markGame(id, role) { var o = {}; o[role] = true; putRole(id, o); }

  /* 存档：key 是局号；发起人还没生成链接时用 "new" */
  function draftGet(key) {
    var m = jGet("guess_drafts"), d = m && has(m, key) ? m[key] : null;
    if (!d || typeof d !== "object") return null;
    if (Date.now() - (d.t || 0) > (key === "new" ? DAY / 4 : 14 * DAY)) return null;
    return d;
  }
  function draftPut(key, d) { var m = prune(jGet("guess_drafts") || {}, 30, 14 * DAY); d.t = Date.now(); m[key] = d; jSet("guess_drafts", m); }
  function draftDel(key) { var m = jGet("guess_drafts"); if (m && has(m, key)) { delete m[key]; jSet("guess_drafts", m); } }

  function linkFor(p) { return "https://amber319.com/guess/" + (I18N.lang === "en" ? "?lang=en" : "") + "#p=" + C.encode(p); }

  /* ---------- 状态 ----------
   * 对标同类产品（出题 → 朋友猜 → 立刻出分）：每一屏只做一件事。
   *   A 出题（mk）→ 链接① → B 猜（g1）→ 结果卡（one，链接 stage 4）→ B 可把成绩发回给 A，或自己开一局
   * 旧版两轮制的链接②③（stage 2 / 3）仍走 rev2 / g2 / sent2 / final。链接里有哪些字段就是第几步（见 guess-core.js）。 */
  var S, timer = null;
  function fresh() { return { view: "intro", p: null, name: "", quiz: null, phase: null, bank: C.CURRENT_BANK, aa: "", ag: "", bg: "", ba: "", err: null, viewer: "a", ambiguous: false }; }
  function setViewer(source) {
    var v = C.pickViewer(rolesOf(S.p.id), source, rolesOf(S.p.id).v);
    S.viewer = v.viewer; S.ambiguous = v.ambiguous;
  }
  function navType() { try { var n = performance.getEntriesByType("navigation")[0]; return n ? n.type : ""; } catch (e) { return ""; } }
  function bKey(id) { return id; }
  function aKey(id) { return "a:" + id; }
  function next2() {
    var p = S.p, o = { v: 3, q: p.q, id: p.id, a: p.a, aa: p.aa, n: S.name, bg: S.bg, ba: S.ba, len: p.len };
    if (p.ag) o.ag = p.ag;                                                  // 上一版的链接①里 A 已经猜过 B：直接就是最后一步
    o.stage = o.ag ? 3 : 2; o.round = 2;
    return o;
  }
  function oneResult(p, n, bg) { return { v: 3, q: p.q, id: p.id, a: p.a, aa: p.aa, n: n, bg: bg, len: p.len, stage: 4 }; }
  function next3() { var p = S.p; return { v: 3, q: p.q, id: p.id, a: p.a, aa: p.aa, ag: S.ag, n: p.n, bg: p.bg, ba: p.ba, len: p.len, stage: 3, round: 2 }; }

  /* raw === null：没有在看任何一局；其余一律交给 decode 判定（空串、坏串都会得到明确的错误页） */
  function load(raw) {
    S = fresh();
    if (raw == null) {
      /* 出题出到一半：只有「刷新」才直接接着答；从首页、收藏、新标签页进来一律是开始页，页上给「继续刚才没出完的题」 */
      var r0 = C.resume(draftGet("new"), BANKS[S.bank].length);
      if (r0 && r0.phase === "mk") {
        if (navType() === "reload") { S.view = "q"; S.phase = "mk"; S.quiz = r0.quiz; S.name = r0.n; }
        else S.pending = r0;
      }
      return;
    }
    var r = C.decode(raw);
    if (!r.ok) { S.view = "error"; S.err = r.reason; ev("error_" + r.reason); return; }
    var p = r.p, roles = rolesOf(p.id), len = p.len;
    S.p = p; S.bank = p.q;
    if (p.stage === 4) { S.view = "one"; S.viewer = roles.b && !roles.a ? "b" : roles.a && !roles.b ? "a" : (roles.v || "a"); S.ambiguous = roles.a === roles.b && !roles.v; if (S.viewer === "a") ev("a_final"); return; }
    if (p.stage === 3) { S.view = "final"; setViewer("link2"); if (S.viewer === "a") ev("a_final"); return; }
    if (p.stage === 2) {
      var da = C.resume(draftGet(aKey(p.id)), len);
      if (da && da.phase === "g2") { S.view = "q"; S.phase = "g2"; S.quiz = da.quiz; return; }   // 猜到一半
      if (roles.b && !roles.a) { S.view = "sent2"; S.bg = p.bg; S.ba = p.ba; S.name = p.n; return; }   // B 点开了自己发出去的链接
      S.view = "rev2"; ev("a_final"); return;
    }
    var d = C.resume(draftGet(bKey(p.id)), len);                             // 作答进度优先：同一台手机一起玩时也能续上
    if (d) {
      S.name = d.n; S.bg = d.bg; S.ba = d.ba;
      if (d.view === "q") { S.view = "q"; S.phase = d.phase; S.quiz = d.quiz; return; }
      if (d.view === "rev1") { S.p = oneResult(p, d.n, d.bg); S.view = "one"; S.viewer = "b"; return; }   // 上一版停在「揭晓」：直接给结果卡
      if (d.view === "sent2") {
        S.p = next2();
        if (S.p.stage === 3) { S.view = "final"; S.viewer = "b"; S.ambiguous = rolesOf(p.id).a; } else S.view = "sent2";
        return;
      }
    }
    if (roles.a && !roles.b) { S.view = "own"; return; }                     // 出题人点开了自己的链接
    S.view = "intro1"; ev("b_open");
  }

  /* 把当前进度写进本机存档（答题中、看揭晓时）。发出第二条链接时在 finishPhase 里单独写 */
  function save() {
    if (!S) return;
    var d = null, key = null;
    if (S.view === "q" && S.quiz) {
      d = { ph: S.phase, i: S.quiz.i, pk: C.pkStr(S.quiz), n: S.name, bg: S.bg };
      key = S.phase === "mk" ? "new" : S.phase === "g2" ? aKey(S.p.id) : bKey(S.p.id);
    }
    if (d) draftPut(key, d);
  }

  function go(view) { clearTimeout(timer); timer = null; S.view = view; save(); render(true); }
  function startQuiz(phase) { clearTimeout(timer); timer = null; S.phase = phase; S.quiz = C.createQuiz(BANKS[S.bank].length); S.view = "q"; save(); render(true); }
  function reset() { clearTimeout(timer); timer = null; sDel("guess_p"); draftDel("new"); window.__gp = null; S = fresh(); render(true); }

  function finishPhase() {
    var bits = C.quizBits(S.quiz), len = BANKS[S.bank].length;
    if (!bits) return;
    if (S.phase === "mk") {
      S.aa = bits;
      var id = C.newId();
      S.p = { v: 3, q: S.bank, id: id, a: S.name, aa: bits, len: len, stage: 1, round: 1 };
      markGame(id, "a"); draftDel("new");
      sSet("guess_p", C.encode(S.p));
      ev("a_link"); go("share"); return;
    }
    if (S.phase === "g1") {
      S.bg = bits;
      markGame(S.p.id, "b"); draftPut(bKey(S.p.id), { ph: "rev1", bg: bits, n: S.name });   // 关掉后从聊天里再点开链接①，直接回到结果卡
      S.p = oneResult(S.p, S.name, bits); sSet("guess_p", C.encode(S.p));
      S.viewer = "b"; S.ambiguous = rolesOf(S.p.id).a; ev("b_guess"); go("one"); return;
    }
    if (S.phase === "mk2") {
      S.ba = bits;
      markGame(S.p.id, "b");
      draftPut(bKey(S.p.id), { ph: "sent2", bg: S.bg, ba: S.ba, n: S.name });
      S.p = next2(); sSet("guess_p", C.encode(S.p)); ev("b_final");
      if (S.p.stage === 3) { S.viewer = "b"; S.ambiguous = rolesOf(S.p.id).a; go("final"); } else go("sent2");
      return;
    }
    if (S.phase === "g2") {
      S.ag = bits;
      markGame(S.p.id, "a"); draftDel(aKey(S.p.id));
      S.p = next3(); sSet("guess_p", C.encode(S.p));
      S.viewer = "a"; S.ambiguous = rolesOf(S.p.id).b; go("final");
    }
  }

  /* ---------- 通用块 ---------- */
  function hero(eb, title, body) {
    return h("header", { class: "hero" }, [h("div", { class: "eyebrow mono" }, [eb]), h("h1", { class: "t" }, [title]), body ? h("p", {}, [body]) : null]);
  }
  function nameField(id, to) {
    var inp = h("input", { type: "text", id: id, maxlength: "24", autocomplete: "off", enterkeyhint: "done", placeholder: L("写个名字或昵称", "A name or nickname") });
    inp.value = S.name;
    return { el: [h("label", { class: "fld", for: id }, [to ? L("你的名字（选填，" + to + " 会看到）", "Your name (optional — " + to + " will see it)") : L("你的名字（选填，对方会看到）", "Your name (optional — they'll see it)")]), inp], get: function () { return C.cleanName(inp.value); } };
  }
  function justForFun() { return h("p", { class: "muted fun" }, [L("5 道趣味题，只是好玩，说明不了你们合不合适。", "Five playful questions — just for fun, not a verdict on your relationship.")]); }
  function moreLink() {
    return h("a", { class: "more", href: "/attachment/" }, [
      h("span", {}, [h("span", { class: "mono", style: "color:var(--dim);display:block;margin-bottom:6px" }, [L("想多了解一点自己", "Curious about yourself?")]),
        h("span", { class: "t" }, [L("恋爱安全感说明书", "Your Love Security Guide")])]),
      h("span", { class: "go mono" }, [L("去看看 →", "Take a look →")])
    ]);
  }
  function againBtn() { return h("button", { class: "textlink", on: { click: function () { ev("again"); reset(); } } }, [L("自己开一局新的", "Start a new game of my own")]); }

  /* 发链接。第一性原理：用户只需要「把这条消息发到 ta 的聊天框里」。
   * - 不把一长串链接乱码摆在眼前：预览只显示消息和一个链接标记，复制出去的才是完整文字+链接
   * - 在微信里：系统分享会绕一圈，改为「复制」+「右上角 ··· 发送给朋友」（地址栏里就是这条链接，见 syncUrl）
   * - 其他浏览器：复制 + 系统分享 */
  var IN_WX = /MicroMessenger/i.test(navigator.userAgent || "");
  function shareBlock(p, kind, done) {
    var url = linkFor(p);
    var msg = p.stage === 4 ? L("你出的题我猜完了，猜中 " + C.hits(p.bg, p.aa) + " / " + p.len + "，点开看看 👉 ", "I guessed your questions — " + C.hits(p.bg, p.aa) + " of " + p.len + ". Take a look 👉 ")
      : done ? L("我们俩的光绘卡出来了，点开看看谁更懂谁 👉 ", "Our light-painting card is ready — see who knows whom better 👉 ")
      : p.stage === 1 ? L("我出了 5 道关于我的小题，猜猜我会怎么选？👉 ", "I made 5 little questions about me — can you guess my answers? 👉 ")
      : L("我猜完你啦，也出了 5 道题，轮到你猜我 👉 ", "I guessed you — now I made 5 for you. Your turn 👉 ");
    var text = msg + url;
    var preview = h("div", { class: "msgprev", "aria-label": L("要发出去的消息", "The message to send") }, [
      h("p", {}, [msg.replace(/\s*👉\s*$/, "")]),
      h("span", { class: "lnk mono" }, ["🔗 amber319.com/guess"])
    ]);
    var box = h("textarea", { class: "sharebox", readonly: true, rows: "3", tabindex: "-1", "aria-hidden": "true" });   // 只在自动复制被拦时露出来，方便长按
    box.value = text;
    var status = h("p", { class: "status", "aria-live": "polite" });
    function ok() { status.textContent = IN_WX ? L("已复制。去和 ta 的聊天框里粘贴发送就行", "Copied — paste it into your chat with them") : L("已复制，去聊天框里粘贴给 ta", "Copied — now paste it to them"); ev("copy_" + kind); }
    function manualCopy() {
      box.classList.add("show"); box.focus(); box.select();
      try { box.setSelectionRange(0, text.length); } catch (e) {}
      var done = false;
      try { done = document.execCommand("copy"); } catch (e) {}
      if (done) { box.classList.remove("show"); ok(); } else status.textContent = L("自动复制被拦了，长按上面的文字手动复制", "Auto-copy was blocked — long-press the text above to copy it");
    }
    function copy() {
      if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(ok, manualCopy);
      else manualCopy();
    }
    var acts = [h("button", { class: "btn pri big", on: { click: copy } }, [kind === "a" ? L("复制，发给 ta", "Copy & send") : L("复制，发回给 ta", "Copy & send it back")])];
    if (IN_WX) acts.push(h("p", { class: "wxhint" }, [L("或者点右上角 ··· →「发送给朋友」，发出去的就是这一局", "Or tap ··· at the top right → Send to Chat — it sends this game")]));
    else if (navigator.share) acts.push(h("button", { class: "btn", on: { click: function () { navigator.share({ text: msg, url: url }).then(function () { ev("share_" + kind); }, function () {}); } } }, [L("用其他 App 发送", "Send with another app")]));
    return h("div", { class: "shareblk" }, [preview, box, h("div", { class: "acts" }, acts), status,
      h("p", { class: "muted", style: "margin-top:14px" }, [L("链接里带着答案（不上传服务器，ta 猜完才会看到），只发给 ta 本人。", "The link carries the answers (nothing is uploaded; they're only shown after guessing). Send it only to them.")])
    ]);
  }

  /* ---------- 结果卡 ---------- */
  function stickerText(k) {
    return { perfect: L("你是我肚子里的蛔虫吧", "Are you living in my head?"), one_off: L("就差一题", "One away from perfect"),
      half: L("懂一半，猜一半", "Half known, half guessed"), learn: L("还有很多可以了解", "Plenty left to learn"),
      reintro: L("建议重新认识一下", "Maybe re-introduce yourselves") }[k];
  }
  /* 「你们俩的相处说明」：5 道题逐题对得上——每人一行写自己选了什么，再按「一样 / 不一样」给一句。
   * 不一样时的那句有研究依据（趣味参考，不是诊断）：
   *  Q1 Gottman：争吵中情绪被「淹没」时，平均约 20 分钟才平复，先暂停、说好何时回来再聊；
   *  Q2 依恋与发消息研究：回复慢对更在意的一方影响更大（Drouin & Landgraff 2012 等）；
   *  Q3 情绪压抑研究：藏起情绪与亲密感、被回应感下降有关（Gross & John 2003；Impett 等）；
   *  Q4 自主感研究：在关系里感到能做自己，满意度更高；
   *  Q5 Impett、Park、Muise 2024 年综述：多数人各种表达方式都看重，不只一种。 */
  var NOTES = [
    { o: [["吵完想马上说开", "wants to talk it out right away"], ["吵完要先缓一缓", "needs time to cool off first"]],
      same: [["你们都想当场说开。说的时候慢一点，先听完对方。", "You both want to talk it out now. Slow down and hear each other first."],
             ["你们都要先缓一缓。约好什么时候再聊，别让冷静变成冷战。", "You both need to cool off. Agree when you'll talk again so it doesn't turn into silence."]],
      diff: ["一个想马上聊，一个要先缓缓。研究建议，情绪上头时可以先停 20 分钟左右再聊——关键是说一句「我会回来聊」。", "One wants to talk now, one needs a pause. Researchers suggest a ~20-minute break when feelings run hot — just say you'll come back to it."] },
    { o: [["没回消息会忍不住再发几条", "texts again when there's no reply"], ["没回消息也能先等等", "can wait when there's no reply"]],
      same: [["你们都爱热热闹闹地聊。也给对方留点忙的时间。", "You both love a lively chat. Leave room for each other's busy hours too."],
             ["你们都不催。很自在，重要的事记得直接说。", "Neither of you chases. Easygoing — just say the important things directly."]],
      diff: ["一个等不住，一个不着急。研究提示，回复慢可能更容易让在意的一方不安——忙的时候回一句「在忙，晚点说」就好。", "One can't wait, one's in no hurry. Research suggests slow replies may unsettle the one who cares about timing — a quick “busy, talk later” helps."] },
    { o: [["不舒服会直接说", "says it when something's off"], ["不舒服时嘴上说没事", "says “I'm fine” when something's off"]],
      same: [["你们都有话直说，省掉很多猜来猜去。", "You both say it straight — a lot less guessing."],
             ["你们都习惯说「没事」。研究提示，长期把情绪藏起来，可能会让人觉得没那么亲近——可以试着多说一句真实感受。", "You both tend to say “I'm fine”. Research suggests that hiding feelings over time may leave people feeling less close — try one more honest sentence."]],
      diff: ["一个直说，一个说「没事」。研究提示，藏起情绪可能让双方都觉得没那么亲近——听到「没事」时，可以再温柔地问一句。", "One says it, one says “I'm fine”. Research suggests hidden feelings may leave both feeling less close — when you hear “fine”, gently ask once more."] },
    { o: [["空出一天想整天待在一起", "wants the whole free day together"], ["空出一天想留半天给自己", "wants half the day to themselves"]],
      same: [["你们都想黏一整天。好好享受，也别冷落了各自的朋友和爱好。", "You both want the whole day together. Enjoy it — and keep your own friends and hobbies too."],
             ["你们都需要自己的时间。各自充好电再见面，也许会更有精神。", "You both need some time alone. Recharging first may make your time together better."]],
      diff: ["一个想黏一天，一个想留点自己的时间。研究提示，在关系里能做自己，往往和更高的满意度有关——想留半天不等于不爱。", "One wants the whole day, one wants some time alone. Research links feeling free to be yourself with higher satisfaction — wanting half a day isn't loving less."] },
    { o: [["在乎要「听到」：多说几句想你", "feels cared for by hearing it"], ["在乎要「看到」：用行动表示", "feels cared for by seeing it done"]],
      same: [["你们都爱听。那就别吝啬多说几句想你。", "You both love hearing it. Say it often."],
             ["你们都看行动。做比说更打动你们。", "You both watch what's done. Actions speak loudest for you two."]],
      diff: ["一个要听到，一个要看到。研究提示：多数人其实各种表达都看重，不只一种——说和做都可以多一点。", "One wants to hear it, one wants to see it. Research suggests most people value many kinds of care — words and actions both count."] }
  ];
  function pairNotes(p, an, bn) {
    if (S.bank !== 1) return [];                                         // 按第 1 题库逐题写的，别的题库不套用
    return h("ol", { class: "pnotes" }, NOTES.map(function (nt, i) {
      var q = BANKS[S.bank][i], a = +p.aa.charAt(i), b = +p.ba.charAt(i);
      return h("li", {}, [
        h("div", { class: "k mono" }, [pad(i + 1) + " · " + L(q.tag[0], q.tag[1])]),
        h("p", { class: "pw" }, [h("b", {}, [an]), " " + L(nt.o[a][0], nt.o[a][1])]),
        h("p", { class: "pw" }, [h("b", {}, [bn]), " " + L(nt.o[b][0], nt.o[b][1])]),
        h("p", { class: "tip" + (a === b ? " same" : "") }, [a === b ? L(nt.same[a][0], nt.same[a][1]) : L(nt.diff[0], nt.diff[1])])
      ]);
    }));
  }
  function teaseLines(b) {
    if (S.bank !== 1) return ["", ""];                                   // 「大实话」按第 1 题库的题位写的，别的题库不套用
    var one = {
      "00": L("情绪直球选手：有事当场说，说完就翻篇。", "Emotional fastballer: says it now, drops it after."),
      "01": L("嘴上说「没事」，下一秒又想当场聊清楚。", "Says “I'm fine” — then wants to talk it all out, right now."),
      "10": L("要先冷静一晚，冷静完会递上一篇小作文。", "Needs a night to cool off, then comes back with an essay."),
      "11": L("表面云淡风轻，心里已经开了三次会。", "Calm on the outside. Three meetings already held inside.")
    }[b.charAt(0) + b.charAt(2)];
    var two = b.charAt(3) === "0" ? L("周末的日程表上，只写了一个名字。", "Only one name on the weekend schedule.")
      : L("很爱你，但周六下午请勿打扰。", "Loves you — but Saturday afternoon is do-not-disturb.");
    return [one, two];
  }
  function comboText(k, on) {
    return {
      both_high: [L("双向透视眼", "Mutual X-ray vision"), L("你们几乎能替对方答题。", "You could almost answer for each other.")],
      both_low: [L("互相开盲盒", "Two mystery boxes"), L("还有很多可以拆开看看。", "Plenty left to unwrap.")],
      you_ahead: [L("单向透视眼", "One-way mirror"), L("这一局，你更懂 " + on + "。", "This round, you read " + on + " better.")],
      they_ahead: [L("单向透视眼", "One-way mirror"), L("这一局，" + on + " 更懂你。", "This round, " + on + " read you better.")],
      even: [L("半熟搭档", "Half-known duo"), L("懂得差不多，各有各的盲区。", "Pretty even — each with a few blind spots.")]
    }[k];
  }
  function cfoot() { return h("div", { class: "cfoot mono" }, [h("span", {}, ["amber319.com/guess"]), h("span", {}, [L("趣味小游戏 · 不作判断", "Just for fun")])]); }

  function compareList(title, rows) {
    var Q = BANKS[S.bank];
    return h("section", { class: "blk" }, [
      h("div", { class: "bh" }, [h("h2", {}, [title])]),
      h("ol", { class: "cmp" }, Q.map(function (q, i) {
        return h("li", {}, [h("div", { class: "k mono" }, [pad(i + 1) + " · " + L(q.tag[0], q.tag[1])])].concat(rows.map(function (r) {
          var ok = r.ans.charAt(i) === r.guess.charAt(i);
          return h("div", { class: "r " + (ok ? "hit" : "miss") }, [
            h("span", { class: "lab" }, [r.who]), h("span", { class: "v" }, [full(q, r.ans.charAt(i))]),
            h("span", { class: "g" }, [r.gw + "：" + short(q, r.guess.charAt(i))]),
            h("span", { class: "mark", "aria-label": ok ? L("猜中", "match") : L("没猜中", "miss") }, [ok ? "✓" : "✕"])
          ]);
        })));
      }))
    ]);
  }

  /* ---------- 页面 ---------- */
  var PRIV = function () { return h("p", { class: "muted" }, [L("不用注册。答案不上传服务器：写在你们互发的链接里；答到一半的进度只暂存在这台设备上，方便刷新后接着答。本站只统计访问量、界面语言和用到了哪些步骤，不记录名字和答案。", "No sign-up. Answers aren't uploaded: they travel in the links you send each other, and unfinished progress is kept only on this device so a refresh won't lose it. The site counts visits, the interface language and which steps get used — never names or answers.")]); };

  /* A：开始页 */
  function vIntro() {
    var f = nameField("nm");
    var last = sGet("guess_p"), lastOk = last && C.decode(last).ok;
    return [
      hero(L("双人小游戏 · 约 1 分钟", "A game for two · about 1 min"), L("我猜你怎么选", "Guess Me"),
        L("答 5 道关于你自己的小题，发给 ta，看 ta 能猜中几道。",
          "Answer 5 little questions about yourself, send them over, and see how many they get right.")),
      h("section", { class: "blk" }, [
        h("ol", { class: "steps" }, [
          h("li", {}, [L("你答 5 道关于自己的题", "You answer 5 about yourself")]),
          h("li", {}, [L("发给 ta 来猜", "Send it to them to guess")]),
          h("li", {}, [L("ta 猜完马上看到分数和光绘卡", "They see the score and a light-painting card right away")])
        ])
      ].concat(f.el).concat([
        h("button", { class: "btn pri big", on: { click: function () { S.name = f.get(); ev("start"); startQuiz("mk"); } } }, [L("开始出题 →", "Start →")]),
        S.pending ? h("button", { class: "textlink", style: "margin:0 0 12px", on: { click: function () { var r0 = S.pending; S.pending = null; S.view = "q"; S.phase = "mk"; S.quiz = r0.quiz; S.name = r0.n; render(true); } } }, [L("继续刚才没出完的题 →", "Continue the questions I started →")])
          : lastOk ? h("button", { class: "textlink", style: "margin:0 0 12px", on: { click: function () { load(last); render(true); } } }, [L("回到刚才那一局 →", "Back to my last game →")]) : null,
        PRIV(), justForFun()
      ]))
    ];
  }

  /* 答题：每屏一道题、一个问题。出题时问「你」，猜的时候问「ta」 */
  function vQ() {
    var st = S.quiz, Q = BANKS[S.bank], n = Q.length, q = Q[st.i], ph = S.phase;
    var self = ph === "mk" || ph === "mk2";
    var tgt = ph === "g1" ? S.p.a : ph === "g2" ? S.p.n : "";
    var prompt = self ? L(q.self[0], q.self[1])
      : L(q.other[0].replace("{t}", tgt || "ta"), q.other[1].replace("{t}", tgt || "they").replace("{o}", tgt || "them"));
    var head = self ? L("关于你自己 · 选真实的", "About you · be honest") : L("猜猜 " + (tgt || "ta") + " 会选哪个", "Guess what " + (tgt || "they") + " would pick");
    var prog = h("div", { class: "prog", style: "grid-template-columns:repeat(" + n + ",1fr)", "aria-hidden": "true" },
      Array.apply(null, Array(n)).map(function (_, i) { return h("i", { class: i <= st.i ? "on" : "" }); }));
    var opts = q.o.map(function (o, k) {
      return h("button", { class: "opt", "aria-pressed": st.picks[st.i] === k ? "true" : "false", on: { click: function (e) {
        var idx = st.i;
        if (!C.pick(st, idx, k)) return;                                     // 锁定中 / 过期点击：忽略
        var was = PERSIST; save();
        if (was && !PERSIST) render(false);                                  // 刚发现存不进去：马上提示
        var bs = e.currentTarget.parentNode.children;
        for (var j = 0; j < bs.length; j++) bs[j].setAttribute("aria-pressed", j === k ? "true" : "false");
        clearTimeout(timer);
        timer = setTimeout(function () {
          timer = null;
          if (S.quiz !== st || S.view !== "q") return;                        // 已经离开这一轮
          var r = C.advance(st, idx);
          if (r === "next") { save(); render(false); } else if (r === "done") finishPhase();
        }, 260);
      } } }, [h("i", {}, [k ? "B" : "A"]), h("span", {}, [L(o[0], o[1])])]);
    });
    /* 每道题上方都写清楚：现在是谁在答、在猜谁 */
    var me = S.name, who = self
      ? (me ? [L("现在答题：", "Answering: "), h("b", {}, [me]), L(" · 说说你自己", " · about yourself")] : [L("现在答题：", "Answering: "), h("b", {}, [L("你自己", "you")])])
      : [L("现在是 ", "Now "), h("b", {}, [me || L("你", "you")]), L(" 在猜 ", " guessing "), h("b", {}, [tgt || L("ta", "them")])];
    return [h("section", { class: "qwrap fade" + (self ? "" : " guessing") }, [
      h("p", { class: "qwho" }, who),
      h("div", { class: "qhead mono" }, [h("span", {}, [head]), h("span", {}, [pad(st.i + 1) + " / " + pad(n)])]),
      prog,
      h("p", { class: "qp" }, [prompt]),
      h("div", { class: "opts", role: "group" }, opts),
      st.i > 0 ? h("button", { class: "prev mono", on: { click: function () { clearTimeout(timer); timer = null; if (C.back(st)) { save(); render(false); } } } }, [L("← 上一题", "← Back")]) : null,
      PERSIST ? null : h("p", { class: "muted", style: "margin-top:14px" }, [L("这个浏览器不允许保存进度，中途刷新会从头开始。", "This browser won't let the page save progress — refreshing will start over.")])
    ])];
  }

  /* A：出完题，发给 ta */
  function vShare() {
    return [
      hero(L("出好了 · 下一步", "Done · next"), L("发给 ta 来猜你", "Send it — let them guess you"),
        L("ta 点开就能猜，猜完马上看到猜中几道和一张光绘卡，也可以把成绩发回给你。", "They open it, guess, and see their score and a light-painting card right away — and can send the result back to you.")),
      h("section", { class: "blk" }, [shareBlock(S.p, "a"), handOver(L("ta 就在旁边？把手机递给 ta 来猜 →", "They're right here? Hand them the phone →"), "intro1"), againBtn()])
    ];
  }
  /* A：点开了自己发出去的链接 */
  function vOwn() {
    return [
      hero(L("你出的题", "Your questions"), L("还在等 ta 来猜", "Waiting for them to guess"),
        L("ta 猜完可以把成绩发回给你。还没发给 ta 的话，现在发：", "When they're done they can send you the result. Haven't sent it yet? Send it now:")),
      h("section", { class: "blk" }, [shareBlock(S.p, "a"), handOver(L("ta 就在旁边？把手机递给 ta 来猜 →", "They're right here? Hand them the phone →"), "intro1"), againBtn()])
    ];
  }
  function handOver(label, view) {
    return h("button", { class: "textlink", style: "display:block;margin:18px 0 6px", on: { click: function () { ev("same_device"); if (view === "intro1") S.name = ""; go(view); } } }, [label]);   // 递给对方：名字栏不能带着出题人的名字
  }

  /* B：收到链接 */
  function vIntro1() {
    var a = nm(S.p.a), f = nameField("nmb", a);
    return [
      hero(S.p.a ? L(S.p.a + " 发来的双人小游戏", "A game for two, from " + S.p.a) : L("朋友发来的双人小游戏", "A game for two, from a friend"),
        L("猜猜 " + a + " 会怎么选", "Guess how " + a + " would choose"),
        L(a + " 答了 5 道关于自己的小题。你来猜，猜完马上看到猜中几道和一张光绘卡。", cap(a) + " answered 5 little questions about themselves. Guess their answers — you'll see your score and a light-painting card right away.")),
      h("section", { class: "blk" }, f.el.concat([
        h("button", { class: "btn pri big", on: { click: function () { S.name = f.get(); ev("b_start"); startQuiz("g1"); } } }, [L("开始猜 →", "Start guessing →")]),
        PRIV(), justForFun()
      ]))
    ];
  }
  /* B：出完题，发回给 A */
  function vSent2() {
    var p = S.p, a = nm(p.a), x = C.hits(p.bg, p.aa);
    return [
      hero(L("出好了 · 最后一步", "Done · last step"), L("发回给 " + a, "Send it back to " + a),
        L(a + " 点开会先看到你猜中了 ta 几道（" + x + " / " + p.len + "），再来猜你。ta 猜完会得到你们俩的光绘卡，再发给你。", cap(a) + " will first see how you did on them (" + x + " of " + p.len + "), then guess you. When they finish they get your card and send it to you.")),
      h("section", { class: "blk" }, [shareBlock(p, "b"), handOver(L(a + " 就在旁边？把手机递给 ta →", cap(a) + " is right here? Hand them the phone →"), "rev2"), againBtn()])
    ];
  }
  /* A：收到 B 发回的题 → 先看 B 猜得怎样 → 轮到你猜 */
  function vRev2() {
    var p = S.p, b = nm(p.n), x = C.hits(p.bg, p.aa);
    return [
      hero(L(b + " 回来了", b + " is back"), L(b + " 猜中了你 " + x + " / " + p.len, cap(b) + " got " + x + " of " + p.len + " about you"), null),
      h("div", { class: "badge" }, [stickerText(C.stickerKey(x, p.len))]),
      compareList(L("逐题揭晓", "Question by question"), [{ who: L("你选", "You"), ans: p.aa, guess: p.bg, gw: L(b + " 猜", cap(b) + " guessed") }]),
      h("section", { class: "blk turn" }, [
        h("div", { class: "bh" }, [h("h2", {}, [L("轮到你猜 " + b, "Your turn to guess " + b)])]),
        h("p", { class: "muted", style: "margin:-6px 0 16px;font-size:14px;line-height:1.7" }, [L(b + " 也出了 5 道题。猜完，你们俩的光绘卡就出来了。", cap(b) + " made 5 questions too. Guess them and your card appears.")]),
        h("button", { class: "btn pri big", on: { click: function () { startQuiz("g2"); } } }, [L("开始猜 " + b + " →", "Guess " + b + " →")]),
        justForFun()
      ])
    ];
  }
  /* 一轮制结果：B 猜完看到的、A 打开成绩链接看到的，是同一张卡 */
  var ONE_NAMES = { perfect: ["完全看穿", "Read Like a Book"], one_off: ["就差一题", "One Away"], half: ["懂一半", "Half Known"],
    learn: ["慢慢了解", "Still Learning"], reintro: ["重新认识", "Almost Strangers"] };
  function vOne() {
    var p = S.p, len = p.len, x = C.hits(p.bg, p.aa), isB = S.viewer === "b";
    var an = p.a || "A", bn = p.n || "B", a = nm(p.a), b = nm(p.n);
    var key = C.stickerKey(x, len), names = ONE_NAMES[key], no = editionNo(p.id);
    var cv = h("canvas", { class: "art", role: "img", "aria-label": L(names[0] + "。" + bn + " 猜中了 " + an + " " + x + "/" + len + "。", names[1] + ". " + bn + " guessed " + x + " of " + len + " about " + an + ".") });
    var texts = {
      topL: "AMBER — ROOM 02", topR: "趣味小游戏 · JUST FOR FUN",
      who: an + " & " + bn, title: names[0], en: names[1],
      med1: "光，五个选择，两个人。", med2: "Light, five choices, two people.", kn: "懂 · KNOWS",
      s1: x + "/" + len, s1l: bn + " → " + an, s2: "", s2l: "",
      edL: "EDITION " + no + " / ∞", edR: "AMBER319.COM/GUESS"
    };
    var model = { id: p.id, ag: p.bg, aa: p.aa, bg: p.bg, ba: p.aa };     // 两束光在猜中的题上交汇
    var swap = h("button", { class: "textlink", style: "color:var(--amber)", on: { click: function () {
      S.viewer = isB ? "a" : "b"; S.ambiguous = false; putRole(p.id, { v: S.viewer }); ev("swap_view"); render(true);
    } } }, [isB ? L("我其实是出题的 " + a + "，换成我的视角", "I'm actually " + a + ", who made the questions") : L("我其实是猜题的 " + b + "，换成我的视角", "I'm actually " + b + ", who guessed")]);
    var out = [
      hero(isB ? L("揭晓", "The reveal") : L(b + " 猜完了", b + " has guessed"),
        isB ? L("你猜中了 " + a + " " + x + " / " + len, "You got " + x + " of " + len + " about " + a)
          : L(b + " 猜中了你 " + x + " / " + len, cap(b) + " got " + x + " of " + len + " about you"),
        stickerText(key)),
      S.ambiguous || (rolesOf(p.id).a && rolesOf(p.id).b) ? swap : null,   // 同一台手机两人都玩过：一直可以换回来
      galleryCard(cv, null, model, texts, no)
    ];
    if (isB) out.push(h("section", { class: "blk" }, [
      h("div", { class: "bh" }, [h("h2", {}, [L("把成绩发给 " + a, "Send the result to " + a)])]),
      h("p", { class: "muted", style: "margin:-6px 0 14px;font-size:14px" }, [L(a + " 点开就能看到同一张卡和每一题的对错。", cap(a) + " will see this same card and every answer.")]),
      shareBlock(p, "b")
    ]));
    out.push(compareList(L("逐题揭晓", "Question by question"), [{ who: isB ? L(a + " 选", cap(a)) : L("你选", "You"), ans: p.aa, guess: p.bg, gw: isB ? L("你猜", "You guessed") : L(b + " 猜", cap(b) + " guessed") }]));
    out.push(h("section", { class: "blk turn" }, [
      h("div", { class: "bh" }, [h("h2", {}, [isB ? L("换你出题", "Your turn") : L("再来一局", "Play again")])]),
      h("p", { class: "muted", style: "margin:-6px 0 16px;font-size:14px;line-height:1.7" }, [isB ? L("你也答 5 道关于自己的题，发给 " + a + "，看 ta 有多懂你。", "Answer 5 about yourself and send them to " + a + " — see how well they know you.")
        : L("换个人发，或者让 " + b + " 也出题给你猜。", "Send it to someone else, or let " + b + " make theirs for you.")]),
      h("button", { class: "btn pri big", on: { click: function () { var keep = isB ? S.name || p.n : p.a; ev(isB ? "b_mid" : "again"); reset(); S.name = keep; render(true); } } }, [isB ? L("我也出 5 题 →", "Make my 5 →") : L("再出一局 →", "Make a new one →")]),
      justForFun()
    ]));
    return out;
  }
  function vFinal() {
    var p = S.p, Q = BANKS[S.bank], len = p.len, sc = C.scores(p), isA = S.viewer === "a";
    var me = isA ? { name: p.a, ans: p.aa, guess: p.ag } : { name: p.n, ans: p.ba, guess: p.bg };
    var ot = isA ? { name: p.n, ans: p.ba, guess: p.bg } : { name: p.a, ans: p.aa, guess: p.ag };
    var on = nm(ot.name), x = isA ? sc.aKnowsB : sc.bKnowsA, y = isA ? sc.bKnowsA : sc.aKnowsB;
    var cb = comboText(C.comboKey(x, y, len), on);
    /* 收藏卡（正面画布 + 背面手记）与「谁在看」无关：固定 A 在前、B 在后，正面文字双语固定，同一局双方得到同一件作品。
     * 只有页面顶部的标题和下面的逐题对照，按当前视角显示（可随时切换）。 */
    var an = p.a || "A", bn = p.n || "B";
    var names = comboNames(C.comboKey(sc.aKnowsB, sc.bKnowsA, len));
    var no = editionNo(p.id);
    var cv = h("canvas", { class: "art", role: "img",
      "aria-label": L("双向总账单：" + names[0] + "。" + an + " 懂 " + bn + " " + sc.aKnowsB + "/" + len + "，" + bn + " 懂 " + an + " " + sc.bKnowsA + "/" + len + "。",
        "Two-way tally: " + names[1] + ". " + an + " knows " + bn + " " + sc.aKnowsB + "/" + len + "; " + bn + " knows " + an + " " + sc.bKnowsA + "/" + len + ".") });
    var texts = {
      topL: "AMBER — ROOM 02", topR: "趣味小游戏 · JUST FOR FUN",
      who: an + " & " + bn, title: names[0], en: names[1],
      med1: "光，十个选择，两个人。", med2: "Light, ten choices, two people.", kn: "懂 · KNOWS",
      s1: sc.aKnowsB + "/" + len, s1l: an + " → " + bn,
      s2: sc.bKnowsA + "/" + len, s2l: bn + " → " + an,
      edL: "EDITION " + no + " / ∞", edR: "AMBER319.COM/GUESS"
    };
    /* 「你们俩的相处说明」：不再藏在卡片背面，直接写在卡片下面；5 道题逐题对得上 */
    var back = [
      h("div", { class: "bh" }, [h("h2", {}, [L("你们俩的相处说明", "How you two work")])]),
      h("p", { class: "legend" }, [L("画里的蓝光是 " + an + "，暖光是 " + bn + "。下面按你们真实选的答案，一题一题写。", "In the piece, blue is " + an + " and warm is " + bn + ". Below, question by question, from your real answers.")]),
      pairNotes(p, an, bn),
      h("p", { class: "muted refs" }, [L("参考：Gottman 夫妇关于争吵与暂停的研究；依恋与发消息的研究；情绪压抑与亲密感的研究（Gross、Impett 等）；关系中自主感的研究；Impett、Park、Muise 2024 年关于「爱的语言」的综述。只是趣味参考，不是诊断。",
        "Based on: the Gottmans' research on conflict and breaks; studies on attachment and texting; research on emotional suppression and closeness (Gross, Impett et al.); research on autonomy in relationships; Impett, Park & Muise's 2024 review of “love languages”. Just for fun — not a diagnosis.")])
    ];
    var model = { id: p.id, ag: p.ag, aa: p.aa, bg: p.bg, ba: p.ba };
    var otRole = isA ? L("作答的一方", "the one who answered") : L("发起的一方", "the one who started");
    var swap = h("button", { class: "textlink", style: S.ambiguous ? "color:var(--amber)" : null, on: { click: function () {
      S.viewer = isA ? "b" : "a"; S.ambiguous = false; putRole(p.id, { v: S.viewer }); ev("swap_view"); render(true);
    } } }, [L("我其实是 " + (ot.name || otRole) + "，换成我的视角", "I'm actually " + (ot.name || otRole) + " — show my side")]);
    var both = rolesOf(p.id);
    var out = [
      hero(L("你们俩的结果", "Your result together"), L(names[0], names[1]),
        L("你懂 " + on + " " + x + " / " + len + "　·　" + on + " 懂你 " + y + " / " + len, "You know " + on + " " + x + " of " + len + "  ·  " + cap(on) + " knows you " + y + " of " + len)),
      S.ambiguous || (both.a && both.b) ? swap : null,                      // 同一台手机两人都答过、或陌生设备认不出是谁时，才需要「换成我的视角」
      galleryCard(cv, back, model, texts, no)
    ];
    out.push(h("section", { class: "blk" }, [                               // 把这张卡发给对方：ta 点开就是同一张，不用再答
      h("div", { class: "bh" }, [h("h2", {}, [L("发给 " + on, "Send it to " + on)])]),
      h("p", { class: "muted", style: "margin:-6px 0 14px;font-size:14px" }, [L(on + " 点开就能看到同一张卡，不用再答题。", cap(on) + " will see this same card — no more questions.")]),
      shareBlock(p, isA ? "a" : "b", true)
    ]));
    out.push(h("section", { class: "blk cnote" }, back));
    out.push(compareList(L("逐题对照：谁猜中了", "Side by side: who guessed right"), [
      { who: L("你选", "You"), ans: me.ans, guess: ot.guess, gw: L(on + " 猜", cap(on) + " guessed") },
      { who: L(on + " 选", cap(on)), ans: ot.ans, guess: me.guess, gw: L("你猜", "You guessed") }
    ]));
    out.push(h("section", { class: "blk" }, [justForFun(), isA ? h("button", { class: "btn pri big", on: { click: function () { ev("again"); reset(); } } }, [L("再来一局 →", "Play again →")]) : againBtn()]));
    return out;
  }
  function vError() {
    var t = {
      old_format: [L("这是测试版的旧链接", "This is an old test link"), L("请对方用新版重新发一条。", "Ask them to send a new one.")],
      newer_version: [L("这条链接来自更新的版本", "This link is from a newer version"), L("刷新一下页面再试；还不行，就请对方重发一条。", "Refresh and try again. If it still won't open, ask them to resend it.")],
      empty: [L("这条链接是空的", "This link is empty"), L("可能复制时少了一截。请对方重新复制完整的链接发给你。", "Part of it may have been lost when copying. Ask them to copy the full link again.")],
      malformed: [L("这条链接好像不完整", "This link looks incomplete"), L("可能复制时少了一截。请对方重新复制完整的链接发给你。", "Part of it may have been lost when copying. Ask them to copy the full link again.")]
    }[S.err] || [L("这条链接打不开", "This link can't be opened"), L("请对方重新发一条。", "Ask them to resend it.")];
    return [hero(L("出了点小状况", "Something's off"), t[0], t[1]),
      h("section", { class: "blk" }, [h("button", { class: "btn pri big", on: { click: reset } }, [L("自己开一局 →", "Start my own game →")])])];
  }

  /* ---------- 白墙光绘结果卡（画面在 guess-art.js） ---------- */
  function comboNames(k) {
    return {
      both_high: ["双向透视眼", "Mutual X-ray Vision"], both_low: ["互相开盲盒", "Two Mystery Boxes"],
      you_ahead: ["单向透视眼", "One-way Mirror"], they_ahead: ["单向透视眼", "One-way Mirror"], even: ["半熟搭档", "Half-known Duo"]
    }[k];
  }
  function editionNo(id) { var x = 0; for (var i = 0; i < id.length; i++) x = (x * 31 + id.charCodeAt(i)) % 997; return ("00" + (x + 1)).slice(-3); }
  /* ---------- 结果卡的生命周期：画卡、降级、保存浮层（画面本身在 guess-art.js） ----------
   * 不变量：页面上最多一张活着的卡（artCard）、最多一个保存浮层（overlay）；每次 render() 先把它们都收掉。 */
  var artCard = null, after = [], overlay = null, saving = false, shownLang = null;
  function artFallback(texts) {
    return h("div", { class: "artfb", role: "img", "aria-label": texts.title + " — " + texts.s1l + " " + texts.s1 + ", " + texts.s2l + " " + texts.s2 }, [
      h("div", { class: "fbt mono" }, [texts.topL]),
      h("div", {}, [h("p", { class: "fbh" }, [texts.title]), h("p", { class: "fben" }, [texts.en])]),
      h("div", { class: "fbs" }, [h("p", {}, [texts.s1l + "　" + texts.s1]), h("p", {}, [texts.s2l + "　" + texts.s2])]),
      h("div", { class: "fbt mono" }, [texts.edL])
    ]);
  }
  function galleryCard(cv, back, model, texts, no) {
    var c = h("div", { class: "cardart" }, [cv]);                            // 静止的画框：不翻面、不响应点按（防止误触和双击放大）
    var note = h("p", { class: "muted savenote", "aria-live": "polite" });
    var save = h("button", { class: "btn big save", on: { click: function () { saveCard(no, save, note); } } }, [L("保存这张卡片", "Save this card")]);
    var degraded = false;
    function degrade() {
      if (degraded) return; degraded = true;
      if (cv.parentNode) cv.parentNode.replaceChild(artFallback(texts), cv);
      save.hidden = true;
      note.textContent = L("这台设备画不出光绘，先显示文字版；截图就能保存。", "This device couldn't draw the light piece, so here's the text version — a screenshot saves it.");
      ev("error_art");
    }
    after.push(function () {
      if (!window.GuessArt) { degrade(); return; }
      var card = null, failed = false;
      try {
        card = new GuessArt.Card(cv, model, texts, { onFail: function () {
          failed = true; degrade();
          if (card) { card.destroy(); if (artCard === card) artCard = null; }
        } });
      } catch (e) { failed = true; degrade(); }
      if (card && !failed) artCard = card; else if (card) card.destroy();
    });
    return h("div", { class: "cardwrap" }, [c, save, note]);
  }
  /* 保存：生成期间按钮不可再点、底层动画暂停；图片按固定规则导出（与谁在看、看到第几秒无关） */
  function saveCard(no, btn, note) {
    if (!artCard || saving || overlay) return;
    var card = artCard, label = btn.textContent;
    saving = true; btn.disabled = true; btn.textContent = L("正在生成…", "Preparing…"); note.textContent = "";
    card.hold("save", true);
    function reset() { saving = false; btn.disabled = false; btn.textContent = label; }
    card.exportImage().then(function (url) {
      reset();
      if (card !== artCard) return;                                         // 生成期间页面已经换了：不弹浮层
      openOverlay(url, no, card); ev("save");
    }, function () {
      reset();
      if (card === artCard) card.hold("save", false);
      note.textContent = L("这台设备生成图片失败，直接截图也能保存。", "Couldn't create the image on this device — a screenshot works too.");
      ev("error_save");
    });
  }
  function openOverlay(url, no, card) {
    var prev = document.activeElement, bodyOverflow = document.body.style.overflow, api = {};
    var close = h("button", { class: "textlink", on: { click: function () { done(true); } } }, [L("关闭", "Close")]);
    var dl = h("a", { class: "btn", href: url, download: "guess-me-" + no + ".jpg" }, [L("或者下载图片", "Or download it")]);
    var ov = h("div", { class: "saveov", role: "dialog", "aria-modal": "true", "aria-label": L("保存卡片", "Save the card") }, [
      h("img", { src: url, alt: L("双向总账单卡片", "Two-way tally card") }),
      h("p", {}, [L("长按图片，保存到相册", "Long-press the image to save it")]),
      dl, close
    ]);
    function done(restore) {
      if (overlay !== api) return;
      overlay = null;
      if (ov.parentNode) ov.parentNode.removeChild(ov);
      document.body.style.overflow = bodyOverflow;
      if (card && !card.dead) card.hold("save", false);
      if (restore && prev && prev.focus && document.contains(prev)) prev.focus();
    }
    api.close = done;
    ov.addEventListener("keydown", function (e) {
      if (e.key === "Escape") { e.preventDefault(); done(true); }
      else if (e.key === "Tab") {                                           // 焦点只在浮层里的两个按钮之间循环
        e.preventDefault();
        var f = [dl, close], i = f.indexOf(document.activeElement);
        f[(i + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus();
      }
    });
    ov.addEventListener("click", function (e) { if (e.target === ov) done(true); });
    overlay = api;
    document.body.appendChild(ov);
    document.body.style.overflow = "hidden";
    close.focus();
  }

  /* 地址栏 = 当前这一局的链接。微信等 App 用右上角「···」转发时发的是地址栏里的网址，
   * 所以在一局里（作答、等待、结果）地址栏必须带着这一局；没有在任何一局里（首页进来、出错）就不带。
   * 第三方统计在沙盒 iframe 里，读不到这个地址（见 mountStat），所以这不影响统计隔离。 */
  function syncUrl() {
    var want = "";
    if (S && S.p && S.view !== "error") { try { want = "#p=" + C.encode(S.p); } catch (e) { want = ""; } }
    if (location.hash === want) return;
    try { history.replaceState(history.state, "", location.pathname + location.search + want); } catch (e) {}
  }
  function render(top) {
    document.body.setAttribute("data-view", S.view);
    shownLang = I18N.lang;
    if (overlay) overlay.close(false);
    if (artCard) { artCard.destroy(); artCard = null; }
    after = [];
    var map = { intro: vIntro, intro1: vIntro1, own: vOwn, q: vQ, share: vShare, one: vOne, sent2: vSent2, rev2: vRev2, final: vFinal, error: vError };
    var nodes;
    try { nodes = (map[S.view] || vIntro)(); }
    catch (e) { S.view = "error"; S.err = "render"; nodes = vError(); ev("error_render"); }
    app.textContent = "";
    nodes.forEach(function (n) { if (n) app.appendChild(n); });
    after.forEach(function (f) { f(); }); after = [];
    syncUrl();
    if (top) window.scrollTo(0, 0);
  }

  /* 全站 i18n.js 在页面就绪时会再发一次 langchange（语言其实没变）：语言没变就不重画，免得把结果卡白白重建一次 */
  document.addEventListener("langchange", function () { if (I18N.lang === shownLang) return; render(false); });
  /* 页面开着时又点了一条新链接（只有 # 变了）：页头脚本已经先把 # 去掉，再通知这里 */
  window.addEventListener("guess:link", function (e) {
    var raw = e && e.detail != null ? String(e.detail) : null;
    if (raw === null) return;
    sSet("guess_p", raw);
    clearTimeout(timer); timer = null;
    load(raw); render(true);
  });

  if (window.__gleaving) return;                                        // 页头正在换成干净页面，这一页不渲染
  /* 页头脚本取到的链接优先；没有就用这个标签页上次在看的那一局（刷新） */
  /* 只认地址里带来的这一局；从首页、收藏直接进来一律是新的开始页（开始页上有「回到刚才那一局」） */
  var start = window.__gp != null ? window.__gp : null;
  if (start != null) sSet("guess_p", start);
  mountStat();
  load(start);
  render(false);
})();
