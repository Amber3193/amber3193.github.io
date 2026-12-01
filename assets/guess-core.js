/*! 我猜你怎么选 · 核心逻辑（无界面、无依赖，浏览器和 Node 测试共用）
 *
 * 链接数据格式 v2（base64url 编码的 JSON，放在 #p= 后面；这是编码，不是加密）
 *   第一程 A→B：{v:2, q:题库号, id:局号, a:A名字, ag:A猜B, aa:A自己的答案}
 *   第二程 B→A：再加 {n:B名字, bg:B猜A, ba:B自己的答案}
 * 两程合起来，双方都能算出完整的双向成绩：
 *   A 懂 B = ag 对 ba；B 懂 A = bg 对 aa
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GuessCore = factory();
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var FORMAT = 2;
  var BANKS = { 1: 5 };          // 题库号 → 题数。改题目必须开新题库号，旧链接继续按旧题库算分
  var CURRENT_BANK = 1;
  var MAX_RAW = 900;             // 链接数据最长字符数；正常最长约 400
  var NAME_MAX = 12;             // 名字最多 12 个字（按字符算，表情不会被切成乱码）
  var ID_RE = /^[a-z0-9]{8}$/;
  var RAW_RE = /^[A-Za-z0-9_-]+$/;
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
    var any2 = has(o, "n") || has(o, "bg") || has(o, "ba");
    if (any2) {
      if (o.n != null && typeof o.n !== "string") return { ok: false, reason: "malformed" };
      if (!bitsOk(o.bg, len) || !bitsOk(o.ba, len)) return { ok: false, reason: "malformed" };
    }
    var p = { v: FORMAT, q: o.q, id: o.id, a: cleanName(o.a), ag: o.ag, aa: o.aa, round: 1, len: len };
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

  /* 从地址里取 #p= 的值 */
  function fromHash(hash) {
    var m = /(?:^#|&)p=([A-Za-z0-9_-]+)/.exec(String(hash || ""));
    return m ? m[1] : null;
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

  return {
    FORMAT: FORMAT, BANKS: BANKS, CURRENT_BANK: CURRENT_BANK, MAX_RAW: MAX_RAW, NAME_MAX: NAME_MAX,
    cleanName: cleanName, bitsOk: bitsOk, hits: hits, scores: scores,
    encode: encode, decode: decode, validate: validate, fromHash: fromHash, newId: newId,
    comboKey: comboKey, stickerKey: stickerKey,
    createQuiz: createQuiz, pick: pick, advance: advance, back: back, quizBits: quizBits
  };
});
