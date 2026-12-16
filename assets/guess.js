/*! 我猜你怎么选 · Guess Me · 页面逻辑（数据与计分在 guess-core.js）
 *
 * 只要两条链接，双方都拿到完整的双向总账单：
 *   A：猜 ta 5 道 + 选自己 5 道 → 发链接①
 *   B：选自己 5 道 → 立刻看到 A 猜中几道 → 猜 A 5 道 → 立刻看到双向总账单 → 发链接②
 *   A：打开链接② → 直接看到同一张双向总账单（不用再答题）
 * 选择只写在链接 # 后面（服务器和统计都收不到）；本机只存答题进度和「这局我当过谁」。
 * 唯一离开设备的东西：带回传钥匙的链接，B 答完后会把结果加密、经中转站带给 A（中转站只拿到密文，见下面「结果回传」）。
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
  /* 结果中转站：只收发密文（见 guess-core.js「结果回传」）。这个地址同时写在 guess/index.html 的 connect-src 里，要改两处一起改 */
  var RELAY = "https://amber319-guess-relay.netlify.app/r/";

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
  function ev(action) {}                                                // 这一页不加载任何统计（隐私边界），步骤打点保留为空操作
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
  /* 每份存档都带一个递增序号；读取时从所有存储（含内存）里挑序号最大的一份 ——
   * 不依赖「旧值能删掉」，也不依赖系统时钟（时钟回拨不影响）：新序号 = 各处已有的最大序号 + 1 */
  function stamp(t, v) { return "\u0001" + t + "\u0001" + v; }
  function unstamp(x) {
    if (typeof x !== "string") return null;
    if (x.charAt(0) !== "\u0001") return { t: 0, v: x };                 // 没有时间戳的旧数据：最旧
    var j = x.indexOf("\u0001", 1);
    return j < 0 ? { t: 0, v: x } : { t: Number(x.slice(1, j)) || 0, v: x.slice(j + 1) };
  }
  function maxT(chain, k) {
    var m = 0, all = [MEM].concat(chain);
    for (var i = 0; i < all.length; i++) { try { var x = unstamp(all[i].getItem(k)); if (x && x.t > m) m = x.t; } catch (e) {} }
    return m;
  }
  function rd(chain, k) {
    var best = null, all = [MEM].concat(chain);
    for (var i = 0; i < all.length; i++) {
      try { var x = unstamp(all[i].getItem(k)); if (x && (!best || x.t > best.t)) best = x; } catch (e) {}
    }
    return best ? best.v : null;
  }
  function wr(chain, k, v) {
    var sv = stamp(maxT(chain, k) + 1, v);
    for (var i = 0; i < chain.length; i++) {
      try {
        chain[i].setItem(k, sv);
        if (chain[i].getItem(k) === sv) {
          MEM.removeItem(k);
          for (var j = 0; j < chain.length; j++) if (j !== i) { try { chain[j].removeItem(k); } catch (e) {} }   // 能删就顺手删，删不掉也无妨
          return true;
        }
      } catch (e) {}
    }
    MEM.setItem(k, sv); PERSIST = false;
    return false;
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
    return { a: g.a === true, b: g.b === true, v: g.v === "a" || g.v === "b" ? g.v : null, u: g.u === true };
  }
  function putRole(id, patch) {
    var m = prune(jGet("guess_games") || {}, 30, 60 * DAY), cur = rolesOf(id);
    var g = { a: cur.a, b: cur.b, t: Date.now() };
    if (cur.v) g.v = cur.v;
    if (cur.u) g.u = true;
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

  /* ---------- 状态 ---------- */
  var S, timer = null;
  function fresh() { return { view: "intro", p: null, name: "", quiz: null, phase: null, bank: C.CURRENT_BANK, ag: "", aa: "", ba: "", bg: "", err: null, viewer: "a", ambiguous: false }; }

  function apply(res) {
    S.ag = res.ag || S.ag; S.aa = res.aa || S.aa; S.ba = res.ba; S.bg = res.bg; S.name = res.n;
    if (res.view === "q") { S.phase = res.phase; S.quiz = res.quiz; }
    S.view = res.view;
  }
  function setViewer(source) {
    var v = C.pickViewer(rolesOf(S.p.id), source, rolesOf(S.p.id).v);
    S.viewer = v.viewer; S.ambiguous = v.ambiguous;
  }

  /* raw === null：没有在看任何链接；其余一律交给 decode 判定（空串、坏串都会得到明确的错误页） */
  function load(raw) {
    S = fresh();
    if (raw == null) {
      var resA = C.resume(draftGet("new"), BANKS[S.bank].length, "a");   // 发起人答到一半刷新了
      if (resA) apply(resA);
      return;
    }
    var r = C.decode(raw);
    if (!r.ok) { S.view = "error"; S.err = r.reason; ev("error_" + r.reason); return; }
    var p = r.p, roles = rolesOf(p.id);
    S.p = p; S.bank = p.q;
    if (p.round === 1) {
      var resB = C.resume(draftGet(p.id), p.len, "b");                  // 作答进度优先于「自己的链接」：同一台手机一起玩时也能续上
      if (resB) {
        apply(resB);
        if (S.view === "final") { S.p = full2(); setViewer("draft"); }
        return;
      }
      if (roles.a) { S.view = "own"; return; }                           // 发起人点开了自己的链接
      S.view = "intro1"; ev("b_open"); return;
    }
    S.view = "final"; setViewer("link2");
    if (S.viewer === "a") ev("a_final");
  }

  /* 把当前进度写进本机存档。只在答题、上半场揭晓、答完这几步写；其他页面不动存档 */
  function save() {
    if (!S) return;
    var key = !S.p || (S.phase && S.phase.charAt(0) === "a" && S.view === "q") ? "new" : S.p.id;
    var d = null;
    if (S.view === "q" && S.quiz) d = { ph: S.phase, i: S.quiz.i, pk: C.pkStr(S.quiz), ag: S.ag, ba: S.ba, n: S.name };
    else if (S.view === "mid") d = { ph: "mid", ba: S.ba, n: S.name };
    else if (S.view === "final" && S.p && S.p.id && C.bitsOk(S.bg, S.p.len) && C.bitsOk(S.ba, S.p.len) && rolesOf(S.p.id).b) d = { ph: "final", ba: S.ba, bg: S.bg, n: S.name };
    if (d) draftPut(key, d);
  }
  function full2() {
    var p = S.p, o = { v: 2, q: p.q, id: p.id, a: p.a, ag: p.ag, aa: p.aa, n: S.name, bg: S.bg, ba: S.ba, round: 2, len: p.len };
    if (p.k) o.k = p.k;
    return o;
  }

  /* ---------- 结果回传 ----------
   * 作答的一方答完：把第二程的内容加密后存到中转站（sendResult）。
   * 发起的一方停在「发给 ta / 等 ta 来答」这两页时：隔一会儿去中转站看一眼，有了就直接换成结果页（startWatch）。
   * 传不上、取不到都不影响各自的页面：作答方照常看到结果，并且还有「复制，发回给 ta」这个手动办法。 */
  var sendState = {}, sendTries = {}, sendNote = null, watch = null;
  /* C.canRelay 先判断存在：发布后的几分钟里，浏览器可能还缓存着旧的 guess-core.js（没有这些函数），那就当作不支持回传 */
  function canSend(p) { return !!(p && p.k && typeof C.canRelay === "function" && C.canRelay() && typeof fetch === "function"); }
  function xfetch(url, opts) {
    var ctl = typeof AbortController === "function" ? new AbortController() : null, t = null;
    if (ctl) { opts.signal = ctl.signal; t = setTimeout(function () { ctl.abort(); }, 10000); }
    opts.mode = "cors"; opts.credentials = "omit"; opts.cache = "no-store";
    return fetch(url, opts).then(function (r) { clearTimeout(t); return r; }, function (e) { clearTimeout(t); throw e; });
  }
  function sendText(p) {
    var on = nm(p.a), st = rolesOf(p.id).u ? "ok" : sendState[p.id];
    if (st === "ok") return L("已自动传给 " + on + "。" + on + " 再点开自己发的那条链接，就能看到逐题对照。",
      "Sent to " + on + " automatically. When " + on + " reopens the link they sent, they'll see the full side-by-side.");
    if (st === "fail") return L("没能自动传给 " + on + "。点下面的按钮，把结果发给 ta。",
      "Couldn't send it to " + on + " automatically. Use the button below to send it over.");
    if (st === "sending") return L("正在把结果传给 " + on + "…", "Sending the result to " + on + "…");
    return "";
  }
  var shareRefresh = null;
  function paintSend(p) { if (sendNote && S && S.p && S.p.id === p.id) sendNote.textContent = sendText(p); if (shareRefresh) try { shareRefresh(); } catch (e) {} }
  function sendResult(p) {
    var r = rolesOf(p.id);
    if (!canSend(p) || p.round !== 2 || !r.b || r.a || r.u) return;          // 同一台手机上两个人一起玩：发起人已经在这里，不用传
    if (sendState[p.id] === "sending" || sendState[p.id] === "ok") return;
    var raw;
    try { raw = C.encode(p); } catch (e) { sendState[p.id] = "fail"; paintSend(p); return; }
    sendState[p.id] = "sending"; sendTries[p.id] = (sendTries[p.id] || 0) + 1; paintSend(p);
    Promise.all([C.relaySlot(p.k), C.seal(p.k, raw)]).then(function (x) {
      return xfetch(RELAY + x[0], { method: "POST", headers: { "content-type": "text/plain" }, body: x[1] });
    }).then(function (res) {
      if (!res.ok) throw new Error("relay " + res.status);
      sendState[p.id] = "ok"; putRole(p.id, { u: true }); paintSend(p);
    }).catch(function () {
      sendState[p.id] = "fail"; paintSend(p);
      if (sendTries[p.id] < 2) setTimeout(function () {                      // 自动再试一次；这 4 秒里要是已经另起了一次上传（或已成功），就不插手
        if (sendState[p.id] !== "fail") return;
        sendState[p.id] = null;
        if (S && S.view === "final" && S.p && S.p.id === p.id) sendResult(S.p);
      }, 4000);
    });
  }
  function stopWatch() {
    if (!watch) return;
    clearTimeout(watch.t); document.removeEventListener("visibilitychange", watch.vis);
    watch.dead = true; watch = null;
  }
  function startWatch(p) {
    if (watch && watch.id === p.id) { watch.kick(); return; }             // 已经在等这一局：又点开了同一条链接，就马上再看一眼
    stopWatch();
    if (!canSend(p) || p.round !== 1) return;
    var w = { id: p.id, n: 0, t: null, busy: false, last: 0, dead: false }, gaps = [5, 5, 10, 10, 15, 15];   // 秒；之后每 30 秒一次
    function check() {
      if (w.dead || document.visibilityState === "hidden") return;            // 页面在后台时不查
      if (w.busy && Date.now() - w.last < 20000) return;                       // 上一次还没回来；卡住超过 20 秒就不再等它
      w.busy = true; w.last = Date.now();
      C.relaySlot(p.k).then(function (slot) { return xfetch(RELAY + slot, { method: "GET" }); })
        .then(function (res) { return res.status === 200 ? res.text() : null; })
        .then(function (body) { return body ? C.unseal(p.k, body) : null; })
        .then(function (raw2) {
          w.busy = false;
          if (w.dead || !raw2 || !C.matchReturn(p, raw2)) return;
          stopWatch(); sSet("guess_p", raw2); clearTimeout(timer); timer = null;
          load(raw2); render(true);
        }, function () { w.busy = false; });
    }
    function loop() {
      if (w.dead) return;
      check();
      if (w.n < 24) w.t = setTimeout(loop, (w.n < gaps.length ? gaps[w.n] : 30) * 1000);   // 大约 10 分钟后不再定时查，只在回到页面时查
      w.n++;
    }
    w.vis = function () { if (document.visibilityState === "visible" && Date.now() - w.last > 3000) check(); };
    w.kick = function () { if (Date.now() - w.last > 1000) check(); };
    document.addEventListener("visibilitychange", w.vis);
    watch = w;
    loop();
  }
  function autoBackNote(p) {
    return canSend(p) ? h("p", { class: "muted autoback", style: "margin-top:14px" }, [L("ta 答完后，结果会自动出现在这一页。之后再点开你发的这条链接，也能看到。",
      "When they finish, the result appears on this page by itself. You can also reopen the link you sent later.")]) : null;
  }

  function go(view) { clearTimeout(timer); timer = null; S.view = view; save(); render(true); }
  function startQuiz(phase) { clearTimeout(timer); timer = null; S.phase = phase; S.quiz = C.createQuiz(BANKS[S.bank].length); S.view = "q"; save(); render(true); }
  function reset() { clearTimeout(timer); timer = null; sDel("guess_p"); draftDel("new"); window.__gp = null; S = fresh(); render(true); }

  /* ---------- 通用块 ---------- */
  function hero(eb, title, body, en) {
    return h("header", { class: "hero" }, [h("div", { class: "eyebrow mono" }, [eb]), h("h1", { class: "t" }, [title]), en ? h("p", { class: "en" }, [en]) : null, body ? h("p", {}, [body]) : null]);
  }
  /* 入口展品：用结果卡同一套画法挂一幅示意作品（固定的示例答案），让人一进来就看到「玩完会拿到什么」。
   * 和结果卡走同一个生命周期（artCard）：换页即销毁，画不出来就整块隐藏。 */
  /* 卡片正面的固定文字：跟着当前界面语言走，英文界面一个中文字都不出现。
   * 中文：中文作品名 + 英文名小字 + 中英两行说明；英文：英文作品名 + 一行说明。光绘画面本身与语言无关。 */
  function cardWords(zhTitle, enTitle) {
    return I18N.lang === "en"
      ? { topR: "JUST FOR FUN", title: enTitle, en: "Light, ten choices, two people.", med1: "", med2: "", kn: "KNOWS" }
      : { topR: "趣味小游戏 · JUST FOR FUN", title: zhTitle, en: enTitle, med1: "光，十个选择，两个人。", med2: "Light, ten choices, two people.", kn: "懂 · KNOWS" };
  }
  function exhibit() {
    var cv = h("canvas", { class: "art", role: "img", "aria-label": L("示例作品：两束光在彼此猜中的地方交汇。玩完你们会得到一幅只属于你们俩的光绘。", "Sample piece: two beams of light meet where you guessed each other right. Finish a game to get one that's only yours.") });
    var box = h("figure", { class: "exhibit" }, [cv]);
    var cw = cardWords("我猜你怎么选", "Guess Me");
    var texts = {
      topL: "AMBER — ROOM 02", topR: cw.topR,
      who: L("你 & TA", "You & Them"), title: cw.title, en: cw.en,
      med1: cw.med1, med2: cw.med2, kn: cw.kn,
      s1: "?/5", s1l: L("你 → TA", "You → Them"), s2: "?/5", s2l: L("TA → 你", "Them → You"),
      edL: "ROOM 02 / ∞", edR: "AMBER319.COM/GUESS"
    };
    after.push(function () {
      if (!window.GuessArt) { box.hidden = true; return; }
      var card = null;
      try { card = new GuessArt.Card(cv, { id: "room0002", ag: "10110", aa: "01001", bg: "01011", ba: "10111" }, texts, { onFail: function () { box.hidden = true; if (card) { card.destroy(); if (artCard === card) artCard = null; } } }); }
      catch (e) { box.hidden = true; card = null; }
      if (card) artCard = card;
    });
    return box;
  }
  function nameField(id) {
    var inp = h("input", { type: "text", id: id, maxlength: "24", autocomplete: "off", enterkeyhint: "done", placeholder: L("会显示给对方看", "They'll see this") });
    inp.value = S.name;
    return { el: [h("label", { class: "fld", for: id }, [L("你的名字（选填）", "Your name (optional)")]), inp], get: function () { return C.cleanName(inp.value); } };
  }
  function justForFun() { return h("p", { class: "muted fun" }, [L("仅供娱乐", "Just for fun")]); }
  function moreLink() {
    return h("a", { class: "more", href: "/attachment/" }, [
      h("span", {}, [h("span", { class: "mono", style: "color:var(--dim);display:block;margin-bottom:6px" }, [L("想多了解一点自己", "Curious about yourself?")]),
        h("span", { class: "t" }, [L("恋爱安全感说明书", "Your Love Security Guide")])]),
      h("span", { class: "go mono" }, [L("去看看 →", "Take a look →")])
    ]);
  }
  function againBtn() { return h("button", { class: "textlink", on: { click: function () { ev("again"); reset(); } } }, [L("自己开一局新的", "Start a new game of my own")]); }

  /* 复制 + 系统分享 */
  function shareBlock(p, kind) {
    var url = linkFor(p);
    var msg = kind === "a"
      ? L("我刚盲猜了你 5 个相处习惯，敢不敢点开看看我猜对了几道？👉 ", "I just bet on 5 of your relationship habits — let's see how well I actually know you 👀 ")
      : L("我也猜完你了，我们俩的双向总账单出来了，点开看看 👉 ", "I guessed you back — our two-way tally is ready 👀 ");
    /* 结果已经自动传回去了：发回的话里就不用再带那串很长的链接，对方点开自己发的那条就行 */
    function sent() { return kind === "b" && (rolesOf(p.id).u ? "ok" : sendState[p.id]) === "ok"; }
    var shortMsg = L("我也猜完你了！再点开你发给我的那条链接，就能看到我们俩的双向总账单 👀", "I guessed you back! Reopen the link you sent me to see our two-way tally 👀");
    var text = msg + url;
    var box = h("textarea", { class: "sharebox", readonly: true, rows: "5", "aria-label": L("要发出去的文字", "The message to send") });
    function fill() { text = sent() ? shortMsg : msg + url; box.value = text; box.rows = sent() ? 2 : 5; }
    fill(); shareRefresh = fill;
    var status = h("p", { class: "status", "aria-live": "polite" });
    function ok() { status.textContent = L("已复制，去微信粘贴给 ta", "Copied — now paste it to them"); ev("copy_" + kind); }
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
    var acts = [h("button", { class: "btn pri big", on: { click: copy } }, [kind === "a" ? L("复制，发给 ta", "Copy & send") : L("复制，发回给 ta", "Copy & send it back")])];
    if (navigator.share) acts.push(h("button", { class: "btn", on: { click: function () { navigator.share(sent() ? { text: shortMsg } : { text: msg, url: url }).then(function () { ev("share_" + kind); }, function () {}); } } }, [L("用系统分享", "Share via…")]));
    return h("div", { class: "shareblk" }, [box, status, h("div", { class: "acts" }, acts),
      h("p", { class: "muted", style: "margin-top:14px" }, [kind === "a"
        ? (canSend(p)
          ? L("链接里有你猜的和你自己的选择，没有加密，只发给 ta。页面会等 ta 先猜完你，才揭晓你的答案。ta 答完后，结果会加密传回给你：服务器只存密文，看不到内容。",
              "The link holds your guesses and your own answers and isn't encrypted — send it only to them. The page only reveals your answers after they've guessed you. When they finish, the result comes back to you encrypted: the server stores only ciphertext and can't read it.")
          : L("链接里有你猜的和你自己的选择。页面会等 ta 先猜完你，才揭晓你的答案。选择不上传服务器，但链接没有加密，只发给 ta。",
              "The link holds your guesses and your own answers. The page only reveals your answers after they've guessed you. Nothing is uploaded, but the link isn't encrypted — send it only to them."))
        : L("这条链接里有你们俩的选择，没有加密，只发给 ta。", "This link holds both of your choices and isn't encrypted — send it only to them.")])
    ]);
  }

  /* ---------- 结果卡 ---------- */
  function stickerText(k) {
    return { perfect: L("你是我肚子里的蛔虫吧", "Are you living in my head?"), one_off: L("就差一题", "One away from perfect"),
      half: L("懂一半，猜一半", "Half known, half guessed"), learn: L("还有很多可以了解", "Plenty left to learn"),
      reintro: L("建议重新认识一下", "Maybe re-introduce yourselves") }[k];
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
  function card(front, back) {
    var c = h("div", { class: "flip", role: "button", tabindex: "0", "aria-label": L("点一下翻面", "Tap to flip") }, [
      h("div", { class: "inner" }, [h("div", { class: "face" }, front), h("div", { class: "face face-back" }, back)])
    ]);
    function t() { c.classList.toggle("on"); if (c.classList.contains("on")) ev("flip"); }
    c.addEventListener("click", t);
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
    return h("div", { class: "cardwrap" }, [c, h("p", { class: "muted hint" }, [L("点卡片翻面 · 截图就能收藏和分享", "Tap to flip · screenshot to keep or share")])]);
  }
  function compareList(title, rows) {
    var Q = BANKS[S.bank];
    return h("section", { class: "blk" }, [
      h("div", { class: "bh" }, [h("h2", {}, [title])]),
      h("ol", { class: "cmp" }, Q.map(function (q, i) {
        return h("li", {}, [h("div", { class: "k mono" }, [pad(i + 1) + " · " + L(q.tag[0], q.tag[1])])].concat(rows.map(function (r) {
          var ok = r.ans.charAt(i) === r.guess.charAt(i);
          return h("div", { class: "r " + (ok ? "hit" : "miss") }, [
            h("span", { class: "lab" }, [r.who]), h("span", { class: "v" }, [full(q, r.ans.charAt(i))]),
            h("span", { class: "g" }, [r.gw + L("：", ": ") + short(q, r.guess.charAt(i))]),
            h("span", { class: "mark", "aria-label": ok ? L("猜中", "match") : L("没猜中", "miss") }, [ok ? "✓" : "✕"])
          ]);
        })));
      }))
    ]);
  }

  /* ---------- 页面 ---------- */
  function vIntro() {
    var f = nameField("nm");
    return [
      hero(L("ROOM 02 · 双人小游戏 · 约 2 分钟", "ROOM 02 · A two-player game · about 2 min"), L("我猜你怎么选", "Guess Me"),
        L("猜 ta 怎么选，再让 ta 猜回你。", "Guess their picks, then let them guess you back."),
        L("Guess Me", "")),
      exhibit(),
      h("section", { class: "blk" }, [].concat(f.el).concat([
        h("button", { class: "btn pri big", on: { click: function () { S.name = f.get(); ev("start"); startQuiz("a_guess"); } } }, [L("开始猜 →", "Start guessing →")]),
        justForFun()
      ]))
    ];
  }
  function vIntro1() {
    var a = S.p.a, f = nameField("nm2");
    return [
      hero(L("有人在猜你", "Someone's guessing you"),
        a ? L(a + " 猜了你 5 道题", a + " made 5 guesses about you") : L("有人猜了你 5 道题", "Someone made 5 guesses about you"),
        L("先按真实的你选 5 道，马上揭晓 " + nm(a) + " 猜中几道。再猜回 " + nm(a) + "，解锁你们俩的双向总账单。",
          "Answer 5 as yourself and see how many " + nm(a) + " got right. Then guess " + nm(a) + " back to unlock your two-way tally.")),
      h("section", { class: "blk" }, f.el.concat([
        h("button", { class: "btn pri big", on: { click: function () { S.name = f.get(); ev("b_start"); startQuiz("b_self"); } } }, [L("开始作答 →", "Start →")]),
        h("p", { class: "muted" }, [canSend(S.p) && !rolesOf(S.p.id).a
          ? L("答完后，结果会加密传给 " + nm(a) + "：服务器只存密文，看不到内容。进度只存在这台设备上。",
              "When you finish, the result is sent to " + nm(a) + " encrypted: the server stores only ciphertext and can't read it. Progress stays on this device.")
          : L("你的选择不上传服务器，进度只存在这台设备上。", "Your answers aren't uploaded; progress stays on this device.")])
      ]))
    ];
  }
  function vOwn() {
    return [
      hero(L("这是你发出去的链接", "This is the link you sent"), L("等 ta 来答", "Waiting on them"),
        L("把它发给 ta 就好。你们要是在同一台手机上一起玩，也可以直接让 ta 在这里作答。", "Just send it to them. Playing together on one phone? They can answer right here.")),
      h("section", { class: "blk" }, [shareBlock(S.p, "a"), autoBackNote(S.p), sameDeviceBtn(), againBtn()])
    ];
  }
  function vQ() {
    var st = S.quiz, Q = BANKS[S.bank], q = Q[st.i], ph = S.phase;
    var self = ph === "a_self" || ph === "b_self";
    var tgt = ph === "b_guess" ? S.p.a : "";
    var prompt = self ? L(q.self[0], q.self[1])
      : L(q.other[0].replace("{t}", tgt || "ta"), q.other[1].replace("{t}", tgt || "they").replace("{o}", tgt || "them"));
    var head = self ? L("按真实的你来选", "Answer as yourself") : L("猜猜 " + (tgt || "ta") + " 会选哪个", "Guess what " + (tgt || "they") + " would pick");
    var total = ph.charAt(0) === "a" ? Q.length * 2 : Q.length;
    var at = (ph === "a_self" ? Q.length : 0) + st.i;
    var prog = h("div", { class: "prog", style: "grid-template-columns:repeat(" + total + ",1fr)", "aria-hidden": "true" },
      Array.apply(null, Array(total)).map(function (_, i) { return h("i", { class: i <= at ? "on" : "" }); }));
    var opts = q.o.map(function (o, k) {
      return h("button", { class: "opt", "aria-pressed": st.picks[st.i] === k ? "true" : "false", on: { click: function (e) {
        var idx = st.i;
        if (!C.pick(st, idx, k)) return;                                     // 锁定中 / 过期点击：忽略
        var was = PERSIST; save();
        if (was && !PERSIST) render(false);                                  // 刚发现存不进去：马上提示，不等下一题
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
    var me = S.name, who = self
      ? (me ? [L("现在答题：", "Answering: "), h("b", {}, [me]), L(" · 说说你自己", " · about yourself")] : [L("现在答题：", "Answering: "), h("b", {}, [L("你自己", "you")])])
      : [L("现在是 ", "Now "), h("b", {}, [me || L("你", "you")]), L(" 在猜 ", " guessing "), h("b", {}, [tgt || L("ta", "them")])];
    return [h("section", { class: "qwrap fade" }, [
      h("p", { class: "qwho" }, who),
      h("div", { class: "qhead mono" }, [h("span", {}, [head]), h("span", {}, [pad(at + 1) + " / " + pad(total)])]),
      prog,
      ph === "a_self" && st.i === 0 ? h("p", { class: "lead" }, [L("接下来 5 道选你自己。ta 猜你的时候，拿它们对答案。", "Now 5 about you. They'll be scored against these when they guess you.")]) : null,
      h("p", { class: "qp" }, [prompt]),
      h("div", { class: "opts", role: "group" }, opts),
      st.i > 0 ? h("button", { class: "prev mono", on: { click: function () { clearTimeout(timer); timer = null; if (C.back(st)) { save(); render(false); } } } }, [L("← 上一题", "← Back")]) : null,
      PERSIST ? null : h("p", { class: "muted", style: "margin-top:14px" }, [L("这个浏览器现在不让保存进度，刷新后可能回不到这一题。", "This browser isn't letting the page save progress right now — after a refresh you may not come back to this question.")])
    ])];
  }
  function finishPhase() {
    var bits = C.quizBits(S.quiz);
    if (!bits) return;
    if (S.phase === "a_guess") { S.ag = bits; startQuiz("a_self"); return; }
    if (S.phase === "a_self") {
      S.aa = bits;
      var id = C.newId();
      S.p = { v: 2, q: S.bank, id: id, a: S.name, ag: S.ag, aa: S.aa, round: 1, len: BANKS[S.bank].length };
      var k = typeof C.newKey === "function" ? C.newKey() : null;
      if (k) S.p.k = k;                                                     // 浏览器不支持加密时就不带钥匙：玩法不变，只是没有自动回传
      markGame(id, "a"); draftDel("new");
      sSet("guess_p", C.encode(S.p));                                       // 刷新后还能回到这条链接
      ev("a_link"); go("share"); return;
    }
    if (S.phase === "b_self") { S.ba = bits; ev("b_mid"); go("mid"); return; }
    if (S.phase === "b_guess") {
      S.bg = bits;
      markGame(S.p.id, "b");
      S.p = full2(); S.viewer = "b"; S.ambiguous = rolesOf(S.p.id).a; ev("b_final"); go("final");
    }
  }
  function vShare() {
    return [
      hero(L("链接已生成", "Link ready"), L("发给 ta", "Send it over"),
        L("只发这一次。ta 作答、猜回你之后，当场就能看到你们俩的双向总账单。", "Just this once. When they answer and guess you back, they see your two-way tally right away.")),
      h("section", { class: "blk" }, [shareBlock(S.p, "a"), autoBackNote(S.p), sameDeviceBtn(), againBtn()])
    ];
  }
  function sameDeviceBtn() {
    return h("button", { class: "btn", style: "width:100%;margin-top:6px", on: { click: function () { ev("same_device"); go("intro1"); } } }, [L("让 ta 在这台手机上作答", "Let them answer on this phone")]);
  }
  function vMid() {
    var p = S.p, a = nm(p.a), x = C.hits(p.ag, S.ba);
    return [
      hero(L("揭晓 · 上半场", "The reveal · first half"),
        p.a ? L(p.a + " 猜中了你 " + x + " / " + p.len, p.a + " got " + x + " of " + p.len + " about you") : L("ta 猜中了你 " + x + " / " + p.len, "They got " + x + " of " + p.len + " about you"),
        null),
      h("div", { class: "badge" }, [stickerText(C.stickerKey(x, p.len))]),
      compareList(L("逐题对照", "Side by side"), [{ who: L("你选", "You"), ans: S.ba, guess: p.ag, gw: L(a + " 猜", cap(a) + " guessed") }]),
      h("section", { class: "blk" }, [
        h("div", { class: "bh" }, [h("h2", {}, [L("下半场：猜回去", "Second half: guess back")])]),
        h("p", { class: "muted", style: "margin:-6px 0 16px;font-size:14px" }, [L("猜猜 " + a + " 的 5 个选择，解锁你们俩的双向总账单。", "Guess " + a + "'s 5 choices to unlock your two-way tally.")])
      ].concat([
        h("button", { class: "btn pri big", on: { click: function () { ev("b_guess"); startQuiz("b_guess"); } } }, [L("猜回 " + a + " →", "Guess " + a + " back →")]),
        justForFun()
      ]))
    ];
  }
  function vFinal() {
    var p = S.p, Q = BANKS[S.bank], len = p.len, sc = C.scores(p), isA = S.viewer === "a";
    var me = isA ? { name: p.a, ans: p.aa, guess: p.ag } : { name: p.n, ans: p.ba, guess: p.bg };
    var ot = isA ? { name: p.n, ans: p.ba, guess: p.bg } : { name: p.a, ans: p.aa, guess: p.ag };
    var on = nm(ot.name), x = isA ? sc.aKnowsB : sc.bKnowsA, y = isA ? sc.bKnowsA : sc.aKnowsB;
    var cb = comboText(C.comboKey(x, y, len), on);
    /* 收藏卡（正面画布 + 背面手记）与「谁在看」无关：固定 A 在前、B 在后，同一局双方得到同一幅光绘；正面的固定文字跟着各自的界面语言（见 cardWords）。
     * 只有页面顶部的标题和下面的逐题对照，按当前视角显示（可随时切换）。 */
    var an = p.a || "A", bn = p.n || "B";
    var names = comboNames(C.comboKey(sc.aKnowsB, sc.bKnowsA, len));
    var no = editionNo(p.id);
    var cv = h("canvas", { class: "art", role: "img",
      "aria-label": L("双向总账单：" + names[0] + "。" + an + " 懂 " + bn + " " + sc.aKnowsB + "/" + len + "，" + bn + " 懂 " + an + " " + sc.bKnowsA + "/" + len + "。",
        "Two-way tally: " + names[1] + ". " + an + " knows " + bn + " " + sc.aKnowsB + "/" + len + "; " + bn + " knows " + an + " " + sc.bKnowsA + "/" + len + ".") });
    var cw = cardWords(names[0], names[1]);
    var texts = {
      topL: "AMBER — ROOM 02", topR: cw.topR,
      who: an + " & " + bn, title: cw.title, en: cw.en,
      med1: cw.med1, med2: cw.med2, kn: cw.kn,
      s1: sc.aKnowsB + "/" + len, s1l: an + " → " + bn,
      s2: sc.bKnowsA + "/" + len, s2l: bn + " → " + an,
      edL: "EDITION " + no + " / ∞", edR: "AMBER319.COM/GUESS"
    };
    var ta = teaseLines(p.aa), tb = teaseLines(p.ba);
    var same = ta[0] === tb[0] && ta[1] === tb[1];
    var back = [
      h("div", { class: "gtop" }, [h("span", {}, ["AMBER — ROOM 02"]), h("span", {}, [L("背面 · 策展人手记", "BACK · CURATOR'S NOTE")])]),
      h("h3", { class: "cn" }, [L("策展人手记", "Curator's note")]),
      h("p", { class: "legend" }, [L("蓝光是 " + an + "，暖光是 " + bn + "。", "Blue light: " + an + ". Warm light: " + bn + ".")])
    ].concat(same
      ? [h("div", { class: "who" }, [h("div", { class: "mono wl" }, [L("你们俩，一模一样", "You two, identical")]), h("p", { class: "tease" }, [ta[0]]), h("p", { class: "tease2" }, [ta[1]])])]
      : [h("div", { class: "who" }, [h("div", { class: "mono wl" }, [an]), h("p", { class: "tease" }, [ta[0]]), h("p", { class: "tease2" }, [ta[1]])]),
         h("div", { class: "who" }, [h("div", { class: "mono wl" }, [bn]), h("p", { class: "tease" }, [tb[0]]), h("p", { class: "tease2" }, [tb[1]])])]
    ).concat([h("div", { class: "ged" }, [h("span", {}, ["EDITION " + no + " / ∞"]), h("span", {}, [L("趣味小游戏 · 不作判断", "Just for fun · not a verdict")])])]);
    var model = { id: p.id, ag: p.ag, aa: p.aa, bg: p.bg, ba: p.ba };
    var otRole = isA ? L("作答的一方", "the one who answered") : L("发起的一方", "the one who started");
    var swap = h("button", { class: "textlink", style: S.ambiguous ? "color:var(--amber)" : null, on: { click: function () {
      S.viewer = isA ? "b" : "a"; S.ambiguous = false; putRole(p.id, { v: S.viewer }); ev("swap_view"); render(true);
    } } }, [L("我其实是 " + (ot.name || otRole) + "，换成我的视角", "I'm actually " + (ot.name || otRole) + " — show my side")]);
    var out = [
      hero(L("双向总账单", "The two-way tally"), L("你懂 " + on + " " + x + "/" + len + " · " + on + " 懂你 " + y + "/" + len, "You know " + on + " " + x + "/" + len + " · " + cap(on) + " knows you " + y + "/" + len), null),
      swap,
      galleryCard(cv, back, model, texts, no)
    ];
    if (!isA) {
      var rr = rolesOf(p.id);
      sendNote = canSend(p) && rr.b && !rr.a ? h("p", { class: "status sendnote", "aria-live": "polite" }, [sendText(p)]) : null;
      out.push(h("section", { class: "blk backblk" }, [
        h("div", { class: "bh" }, [h("h2", {}, [L("让 " + on + " 也看到", "Let " + on + " see it too")])]),
        sendNote,
        shareBlock(p, "b")
      ]));
    }
    out.push(compareList(L("逐题对照", "Side by side"), [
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
    var c = h("div", { class: "flip", role: "button", tabindex: "0", "aria-label": L("点一下翻面", "Tap to flip") }, [
      h("div", { class: "inner" }, [h("div", { class: "face gal" }, [cv]), h("div", { class: "face face-back gal" }, back)])
    ]);
    function t() { c.classList.toggle("on"); var flipped = c.classList.contains("on"); if (flipped) ev("flip"); if (artCard) artCard.hold("flip", flipped); }
    c.addEventListener("click", t);
    c.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); t(); } });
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
    return h("div", { class: "cardwrap" }, [c, h("p", { class: "muted hint" }, [L("点卡片翻面，看背面的策展人手记", "Tap the card to read the curator's note")]), save, note]);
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

  function render(top) {
    document.body.setAttribute("data-view", S.view);
    shownLang = I18N.lang;
    if (overlay) overlay.close(false);
    if (artCard) { artCard.destroy(); artCard = null; }
    after = []; sendNote = null;
    var map = { intro: vIntro, intro1: vIntro1, own: vOwn, q: vQ, share: vShare, mid: vMid, final: vFinal, error: vError };
    var nodes;
    try { nodes = (map[S.view] || vIntro)(); }
    catch (e) { S.view = "error"; S.err = "render"; nodes = vError(); ev("error_render"); }
    app.textContent = "";
    nodes.forEach(function (n) { if (n) app.appendChild(n); });
    after.forEach(function (f) { f(); }); after = [];
    if ((S.view === "share" || S.view === "own") && S.p) startWatch(S.p); else stopWatch();
    if (S.view === "final" && S.p) sendResult(S.p);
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

  /* 页头脚本取到的链接优先；没有就用这个标签页上次在看的那一局（刷新） */
  var start = window.__gp != null ? window.__gp : sGet("guess_p");
  if (start != null) sSet("guess_p", start);
  load(start);
  save();                                                                // 打开就实际写一次：存不进去的话，第一屏就能看到提示
  render(false);
})();
