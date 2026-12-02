/*! 我猜你怎么选 · 核心逻辑（无界面、无依赖，浏览器和 Node 测试共用）
 *
 * 链接数据格式 v2（base64url 编码的 JSON，放在 #p= 后面；这是编码，不是加密）
 *   第一程 A→B：{v:2, q:题库号, id:局号, a:A名字, ag:A猜B, aa:A自己的答案}
 *   第二程 B→A：再加 {n:B名字, bg:B猜A, ba:B自己的答案}
 *   可选 k：回传钥匙（16 个随机字节）。有它，B 答完后会把第二程的内容加密，经中转站自动带给 A（见文末「结果回传」）
 * 两程合起来，双方都能算出完整的双向成绩：
 *   A 懂 B = ag 对 ba；B 懂 A = bg 对 aa
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GuessCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var FORMAT = 2;

  /* 题库（唯一来源）。每道题：self/other 题干 [中, 英]，o 两个选项全文，s 选项短名，tag 场景名。
   * 规则：已经发出去的题库永远不能改 —— 旧链接里只存了 0/1，改了题目，旧链接的答案就对不上了。
   * 要改题，必须新开一个题库号，并在 FINGERPRINTS 里登记它的指纹；测试会核对每个题库的指纹。 */
  var QUESTIONS = {
    1: [
      { self: ["吵完架，你更想？", "After an argument, you'd rather…"],
        other: ["吵完架，{t} 更想？", "After an argument, {t} would rather…"],
        o: [["当场说清楚", "Talk it out right away"], ["先冷静一晚再聊", "Cool off overnight first"]],
        s: [["当场说清", "Talk now"], ["先冷静", "Cool off"]],
        tag: ["吵架后", "After a fight"] },
      { self: ["消息很久没被回，你会？", "Left on read for hours, you would…"],
        other: ["消息很久没被回，{t} 会？", "Left on read for hours, {t} would…"],
        o: [["忍不住再发几条", "Send a few more messages"], ["先等等，忙完会回的", "Wait it out"]],
        s: [["再发几条", "Text again"], ["先等等", "Wait"]],
        tag: ["等消息时", "Left on read"] },
      { self: ["心里有点不舒服，你会？", "When something's bothering you, you…"],
        other: ["心里有点不舒服，{t} 会？", "When something's bothering {o}, {t} would…"],
        o: [["直接说出来", "Say it straight out"], ["嘴上说没事", "Say \u201cI'm fine\u201d"]],
        s: [["直接说", "Say it"], ["说没事", "\u201cI'm fine\u201d"]],
        tag: ["不开心时", "When upset"] },
      { self: ["周末空出一整天，你想？", "Given a whole free Saturday, you'd want to…"],
        other: ["周末空出一整天，{t} 想？", "Given a whole free Saturday, {t} would want to…"],
        o: [["整天待在一起", "Spend all of it together"], ["留半天给自己", "Keep half the day alone"]],
        s: [["黏一整天", "Together"], ["留半天", "Half alone"]],
        tag: ["空出一天时", "A free day"] },
      { self: ["哪一种在乎，你更吃？", "Which kind of care lands for you?"],
        other: ["哪一种在乎，{t} 更吃？", "Which kind of care lands for {o}?"],
        o: [["听到：多说几句想你", "Hearing it said"], ["看到：用行动表示", "Seeing it in actions"]],
        s: [["听到", "Words"], ["看到", "Actions"]],
        tag: ["怎样算在乎", "Feeling cared for"] }
    ]
  };
  var FINGERPRINTS = { 1: "9e5343e5" };   // 题库号 → 内容指纹。只允许新增，不允许修改
  var BANKS = {};                         // 题库号 → 题数（由内容推出，不再单独手写）
  Object.keys(QUESTIONS).forEach(function (k) { BANKS[k] = QUESTIONS[k].length; });
  var CURRENT_BANK = 1;
  var MAX_RAW = 900;             // 链接数据最长字符数；正常最长约 400
  var NAME_MAX = 12;             // 名字最多 12 个字（按字符算，表情不会被切成乱码）
  var ID_RE = /^[a-z0-9]{8}$/;
  var RAW_RE = /^[A-Za-z0-9_-]+$/;
  var K_RE = /^[A-Za-z0-9_-]{22}$/;     // 回传钥匙：16 个随机字节的 base64url
  var SEALED_MAX = 1600;               // 密文最长字符数（与中转站的上限一致）
  var KEYS1 = ["v", "q", "id", "a", "ag", "aa"];
  var KEYS2 = ["n", "bg", "ba"];

  function has(o, k) { return Object.prototype.hasOwnProperty.call(o, k); }

  /* 名字：去掉控制字符、尖括号、零宽字符和文字方向控制符，合并空白，最多 12 个字 */
  function cleanName(n) {
    if (typeof n !== "string") return "";
    var s = n.replace(/[\u0000-\u001f\u007f-\u009f<>\u200b-\u200f\u2028-\u202e\u2060-\u2069\ufeff]/g, "")
      .replace(/\s+/g, " ").trim();
    return Array.from(s).slice(0, NAME_MAX).join("");
  }

  function bitsOk(b, len) { return typeof b === "string" && b.length === len && /^[01]+$/.test(b); }

  function hits(x, y) {
    if (x.length !== y.length) throw new Error("length mismatch");
    var c = 0;
    for (var i = 0; i < x.length; i++) if (x.charAt(i) === y.charAt(i)) c++;
    return c;
  }

  /* 双向成绩：aKnowsB = A 猜 B 猜中几道；bKnowsA = B 猜 A 猜中几道 */
  function scores(p) { return { aKnowsB: hits(p.ag, p.ba), bKnowsA: hits(p.bg, p.aa), total: p.ag.length }; }

  /* ---------- base64url（UTF-8） ---------- */
  function b64e(str) {
    var bytes = new TextEncoder().encode(str), bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64d(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  }

  function newId() {
    var c = "abcdefghijkmnpqrstuvwxyz23456789", out = "", buf = new Uint8Array(8);
    if (typeof crypto !== "undefined" && crypto.getRandomValues) crypto.getRandomValues(buf);
    else for (var j = 0; j < 8; j++) buf[j] = Math.floor(Math.random() * 256);
    for (var i = 0; i < 8; i++) out += c.charAt(buf[i] % c.length);
    return out;
  }

  /* 只写入白名单字段，顺序固定 */
  function encode(p) {
    var o = { v: FORMAT, q: p.q, id: p.id, a: cleanName(p.a), ag: p.ag, aa: p.aa };
    if (p.k != null) o.k = p.k;
    if (p.bg != null) { o.n = cleanName(p.n); o.bg = p.bg; o.ba = p.ba; }
    var chk = validate(o);
    if (!chk.ok) throw new Error("refusing to encode invalid payload: " + chk.reason);
    return b64e(JSON.stringify(o));
  }

  /* 校验一个已解析的对象。返回 {ok:true, p} 或 {ok:false, reason} */
  function validate(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return { ok: false, reason: "malformed" };
    if (o.v === 1) return { ok: false, reason: "old_format" };
    if (o.v !== FORMAT) return { ok: false, reason: typeof o.v === "number" && o.v > FORMAT ? "newer_version" : "malformed" };
    if (typeof o.q !== "number" || !has(BANKS, String(o.q))) return { ok: false, reason: typeof o.q === "number" && o.q > CURRENT_BANK ? "newer_version" : "malformed" };
    var len = BANKS[o.q];
    if (typeof o.id !== "string" || !ID_RE.test(o.id)) return { ok: false, reason: "malformed" };
    if (o.a != null && typeof o.a !== "string") return { ok: false, reason: "malformed" };
    if (!bitsOk(o.ag, len) || !bitsOk(o.aa, len)) return { ok: false, reason: "malformed" };
    if (has(o, "k") && (typeof o.k !== "string" || !K_RE.test(o.k))) return { ok: false, reason: "malformed" };
    var any2 = has(o, "n") || has(o, "bg") || has(o, "ba");
    if (any2) {
      if (o.n != null && typeof o.n !== "string") return { ok: false, reason: "malformed" };
      if (!bitsOk(o.bg, len) || !bitsOk(o.ba, len)) return { ok: false, reason: "malformed" };
    }
    var p = { v: FORMAT, q: o.q, id: o.id, a: cleanName(o.a), ag: o.ag, aa: o.aa, round: 1, len: len };
    if (has(o, "k")) p.k = o.k;
    if (any2) { p.n = cleanName(o.n); p.bg = o.bg; p.ba = o.ba; p.round = 2; }
    return { ok: true, p: p };
  }

  /* 解析链接里 #p= 后面的字符串 */
  function decode(raw) {
    if (typeof raw !== "string" || raw === "") return { ok: false, reason: "empty" };
    if (raw.length > MAX_RAW) return { ok: false, reason: "malformed" };
    if (!RAW_RE.test(raw)) return { ok: false, reason: "malformed" };
    var o;
    try { o = JSON.parse(b64d(raw)); } catch (e) { return { ok: false, reason: "malformed" }; }
    return validate(o);
  }

  /* 从地址里取 #p= 的值。
   * 只要 # 里出现 p= 这个参数，就原样取出（可能是坏的、空的、超长的），交给 decode 统一判断；
   * 没有 p= 参数才返回 null。页头脚本、换链接、刷新都只用这一个函数，结果不会互相矛盾。 */
  function fromHash(hash) {
    var h = String(hash || "");
    if (h.charAt(0) === "#") h = h.slice(1);
    if (!h) return null;
    var parts = h.split("&");
    for (var i = 0; i < parts.length; i++) {
      if (parts[i].slice(0, 2) === "p=") return parts[i].slice(2, 2 + MAX_RAW + 1);   // 超长的只留够判定「超长」的长度
    }
    return null;
  }

  /* 把 #p= 从地址栏去掉（在统计脚本加载之前调用）。返回 {raw, clean}：
   * raw = 取出的原始值（没有则 null）；clean = 地址栏里确实已经没有 p= 了。
   * clean 为 false 时，页面不加载第三方统计。 */
  function takeHash(w) {
    var raw = null;
    try { raw = fromHash(w.location.hash); } catch (e) { return { raw: null, clean: false }; }
    if (raw === null) return { raw: null, clean: true };
    try { w.history.replaceState(w.history.state, "", w.location.pathname + w.location.search); } catch (e) {}
    try { if (fromHash(w.location.hash) !== null) w.location.hash = ""; } catch (e) {}
    var clean = false;
    try { clean = fromHash(w.location.hash) === null; } catch (e) {}
    return { raw: raw, clean: clean };
  }

  /* 双向组合称号（只是好玩的标签，不是关系判断） */
  function comboKey(x, y, len) {
    var hi = len - 1, lo = Math.floor(len / 2);
    if (x >= hi && y >= hi) return "both_high";
    if (x <= lo && y <= lo) return "both_low";
    if (x - y >= 2) return "you_ahead";
    if (y - x >= 2) return "they_ahead";
    return "even";
  }
  function stickerKey(score, len) {
    if (score === len) return "perfect";
    if (score === len - 1) return "one_off";
    if (score * 2 > len) return "half";
    if (score >= 2) return "learn";
    return "reintro";
  }

  /* ---------- 答题状态机：防连点、防自动跳题和返回键打架 ----------
   * pick：只接受「当前题、未锁定、0/1」的选择，选中后锁定
   * advance：只有当前题仍被锁定、且题号没变时才前进（过期的定时器会被拒绝）
   * back：解锁并退一题；旧定时器因此作废 */
  function createQuiz(len) { return { len: len, i: 0, picks: [], locked: false, done: false }; }
  function pick(st, qIndex, choice) {
    if (st.done || st.locked || qIndex !== st.i || (choice !== 0 && choice !== 1)) return false;
    st.picks[st.i] = choice; st.locked = true; return true;
  }
  function advance(st, qIndex) {
    if (st.done || !st.locked || qIndex !== st.i) return null;
    st.locked = false;
    if (st.i < st.len - 1) { st.i++; return "next"; }
    st.done = true; return "done";
  }
  function back(st) {
    if (st.done || st.i === 0) return false;
    st.locked = false; st.i--; return true;
  }
  function quizBits(st) {
    if (!st.done) return null;
    var s = "";
    for (var i = 0; i < st.len; i++) { if (st.picks[i] !== 0 && st.picks[i] !== 1) return null; s += st.picks[i]; }
    return s;
  }

  /* ---------- 题库指纹（FNV-1a 32 位，对题库全部文字取指纹） ---------- */
  function fingerprint(qs) {
    var str = JSON.stringify(qs), h = 0x811c9dc5;
    for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return ("0000000" + h.toString(16)).slice(-8);
  }
  /* 返回内容与登记指纹不一致的题库号列表；空数组 = 旧题库都没被改过 */
  function checkBanks() {
    var bad = [];
    Object.keys(QUESTIONS).forEach(function (k) { if (FINGERPRINTS[k] !== fingerprint(QUESTIONS[k])) bad.push(Number(k)); });
    Object.keys(FINGERPRINTS).forEach(function (k) { if (!has(QUESTIONS, k)) bad.push(Number(k)); });
    return bad;
  }

  /* ---------- 进度存档（只存在本机，用于刷新后接着答） ----------
   * 存档格式：{ph:阶段, i:当前题, pk:"01-1-"（每题 0/1，没答是 -）, ag, aa, ba, bg, n:名字}
   * A 侧阶段：a_guess → a_self；B 侧阶段：b_self → mid → b_guess → final */
  function pkStr(st) {
    var s = "";
    for (var i = 0; i < st.len; i++) s += st.picks[i] === 0 || st.picks[i] === 1 ? String(st.picks[i]) : "-";
    return s;
  }
  function restoreQuiz(len, i, pk) {
    var st = createQuiz(len);
    if (typeof pk === "string" && pk.length === len && /^[01-]+$/.test(pk)) {
      for (var k = 0; k < len; k++) if (pk.charAt(k) !== "-") st.picks[k] = +pk.charAt(k);
    }
    var n = typeof i === "number" && i >= 0 && i < len ? Math.floor(i) : 0;
    for (var j = 0; j < n; j++) if (st.picks[j] !== 0 && st.picks[j] !== 1) { n = j; break; }   // 前面有空题就退回那一题
    st.i = n;
    return st;
  }
  /* 根据存档决定从哪里接着来。side = "a"（发起人，还没生成链接）或 "b"（作答人）。
   * 返回 null（存档无效/不完整）或 {view, phase?, quiz?, ag, aa, ba, bg, n} */
  function resume(d, len, side) {
    if (!d || typeof d !== "object") return null;
    var r = { ag: "", aa: "", ba: "", bg: "", n: cleanName(d.n) };
    function quizAt(ph) { r.view = "q"; r.phase = ph; r.quiz = restoreQuiz(len, d.i, d.pk); return r; }
    if (side === "a") {
      if (d.ph === "a_self" && bitsOk(d.ag, len)) { r.ag = d.ag; return quizAt("a_self"); }
      if (d.ph === "a_guess") return quizAt("a_guess");
      return null;
    }
    if (bitsOk(d.ba, len)) {
      r.ba = d.ba;
      if (bitsOk(d.bg, len)) { r.bg = d.bg; r.view = "final"; return r; }
      if (d.ph === "b_guess") return quizAt("b_guess");
      r.view = "mid"; return r;
    }
    if (d.ph === "b_self") return quizAt("b_self");
    return null;
  }

  /* ---------- 身份与查看视角分开 ----------
   * 身份 roles：这台设备在这局里当过谁（可能两个都当过：同一台手机一起玩）。
   * 视角 viewer：结果页此刻以谁的角度显示。用户手动切换过就以手动为准；
   * 否则：只当过一方 → 那一方；两方都当过或都没当过 → 看来源：
   *   第二条链接本来就是发给发起人的 → "a"；刚在本机答完 / 恢复作答进度 → "b"。
   * ambiguous 为 true 时页面应该醒目地提供切换。 */
  function pickViewer(roles, source, preferred) {
    roles = roles || {};
    if (preferred === "a" || preferred === "b") return { viewer: preferred, ambiguous: !!(roles.a && roles.b) || (!roles.a && !roles.b) };
    if (roles.a && !roles.b) return { viewer: "a", ambiguous: false };
    if (roles.b && !roles.a) return { viewer: "b", ambiguous: false };
    return { viewer: source === "link2" ? "a" : "b", ambiguous: true };
  }

  /* ---------- 结果回传：B 答完后，把第二程的内容加密，经中转站带给 A ----------
   * 链接里的 k 是 16 个随机字节，由它算出两样东西：
   *   存放位置 slot = SHA-256(k + "guess/slot/v1")   中转站只看到这个
   *   加密钥匙 key  = SHA-256(k + "guess/key/v1")    AES-GCM；只在两台设备上算出来，从不发给服务器
   * k 跟着链接放在 # 后面，浏览器不会把 # 后面的内容发给任何服务器，所以中转站只存得到一串密文。 */
  function subtle() { return typeof crypto !== "undefined" && crypto && crypto.subtle ? crypto.subtle : null; }
  function canRelay() { return !!(subtle() && typeof crypto.getRandomValues === "function" && typeof Promise === "function"); }
  function bytesToB64u(bytes) {
    var bin = "";
    for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }
  function b64uToBytes(s) {
    s = s.replace(/-/g, "+").replace(/_/g, "/");
    while (s.length % 4) s += "=";
    var bin = atob(s), bytes = new Uint8Array(bin.length);
    for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
    return bytes;
  }
  function newKey() {
    if (!canRelay()) return null;
    var b = new Uint8Array(16);
    crypto.getRandomValues(b);
    return bytesToB64u(b);
  }
  function guarded(fn) { try { return Promise.resolve(fn()); } catch (e) { return Promise.reject(e); } }
  function derive(k, label) {
    if (typeof k !== "string" || !K_RE.test(k)) throw new Error("bad key");
    var raw = b64uToBytes(k), tag = new TextEncoder().encode(label), buf = new Uint8Array(raw.length + tag.length);
    buf.set(raw, 0); buf.set(tag, raw.length);
    return subtle().digest("SHA-256", buf);
  }
  function relaySlot(k) {
    return guarded(function () { return derive(k, "guess/slot/v1"); }).then(function (d) { return bytesToB64u(new Uint8Array(d)); });
  }
  function relayKey(k) {
    return guarded(function () { return derive(k, "guess/key/v1"); })
      .then(function (d) { return subtle().importKey("raw", d, { name: "AES-GCM" }, false, ["encrypt", "decrypt"]); });
  }
  /* 加密：输出 = base64url(12 字节随机数 + 密文 + 16 字节校验) */
  function seal(k, text) {
    return relayKey(k).then(function (key) {
      var iv = new Uint8Array(12);
      crypto.getRandomValues(iv);
      return subtle().encrypt({ name: "AES-GCM", iv: iv }, key, new TextEncoder().encode(String(text))).then(function (ct) {
        var c = new Uint8Array(ct), out = new Uint8Array(12 + c.length);
        out.set(iv, 0); out.set(c, 12);
        return bytesToB64u(out);
      });
    });
  }
  /* 解密：钥匙不对、内容被改过、格式不对，一律失败（不会返回半截内容） */
  function unseal(k, body) {
    return guarded(function () {
      if (typeof body !== "string" || body.length > SEALED_MAX || !RAW_RE.test(body)) throw new Error("bad body");
      var all = b64uToBytes(body);
      if (all.length < 12 + 16 + 1) throw new Error("bad body");
      return relayKey(k).then(function (key) { return subtle().decrypt({ name: "AES-GCM", iv: all.slice(0, 12) }, key, all.slice(12)); })
        .then(function (pt) { return new TextDecoder("utf-8", { fatal: true }).decode(pt); });
    });
  }
  /* 发起人收到回传后的核对：必须是同一局、同一个题库、同一份「我猜的」和「我选的」，并且带着对方的作答。
   * 通过返回解析好的第二程数据，否则返回 null。 */
  function matchReturn(p1, raw2) {
    var r = decode(raw2);
    if (!r.ok || r.p.round !== 2 || !p1) return null;
    if (r.p.id !== p1.id || r.p.q !== p1.q || r.p.ag !== p1.ag || r.p.aa !== p1.aa) return null;
    return r.p;
  }

  return {
    canRelay: canRelay, newKey: newKey, relaySlot: relaySlot, seal: seal, unseal: unseal, matchReturn: matchReturn, SEALED_MAX: SEALED_MAX,
    QUESTIONS: QUESTIONS, FINGERPRINTS: FINGERPRINTS, fingerprint: fingerprint, checkBanks: checkBanks,
    takeHash: takeHash, pkStr: pkStr, restoreQuiz: restoreQuiz, resume: resume, pickViewer: pickViewer,
    FORMAT: FORMAT, BANKS: BANKS, CURRENT_BANK: CURRENT_BANK, MAX_RAW: MAX_RAW, NAME_MAX: NAME_MAX,
    cleanName: cleanName, bitsOk: bitsOk, hits: hits, scores: scores,
    encode: encode, decode: decode, validate: validate, fromHash: fromHash, newId: newId,
    comboKey: comboKey, stickerKey: stickerKey,
    createQuiz: createQuiz, pick: pick, advance: advance, back: back, quizBits: quizBits
  };
});
