/*!
 * Our Portrait · 核心（无界面，可在 node 里测试）
 *
 * 不需要服务器：分享内容整个放在链接的 #片段 里。浏览器不会把 # 后面的内容发给任何服务器，
 * 页面读到后立刻把它从地址栏抹掉，再加载统计脚本，所以统计也看不到。
 *
 * 数据最小化：链接里只有对方主动勾选的“粗粒度摘要”——
 *   人格四个字母 + 每项偏好强弱（3 档），依恋类型 + 两个维度（3 档），关系类型，可选昵称，有效期。
 *   没有答题、没有精确百分比、没有时间、没有设备信息。
 * 加锁（默认开）：用口令派生密钥（PBKDF2-SHA256 21 万次）做 AES-GCM 加密；链接和口令分开发，
 *   别人只拿到链接也看不到内容。
 * 无法撤回：没有服务器就没有“删除链接”，所以有效期写在内容里，过期后页面拒绝显示。
 */
(function (root) {
  "use strict";
  var V = 1, TTL_DAYS = 30, ITER = 210000;
  var RELS = ["love", "crush", "friend", "family", "work"];
  var RE_CODE = /^[EI][SN][TF][JP]$/, RE_TYPE = /^TYPE-0[1-4]$/, RE_DAY = /^\d{4}-\d{2}-\d{2}$/;

  function lvl(x) { return x === 0 || x === 1 || x === 2 ? x : null; }
  function strength(p) { var d = Math.abs((+p || 50) - 50); return d < 7.5 ? 0 : d < 22.5 ? 1 : 2; }
  function band(p) { p = +p; return p < 35 ? 0 : p < 65 ? 1 : 2; }
  function day(d) { d = d || new Date(); var z = function (n) { return (n < 10 ? "0" : "") + n; }; return d.getFullYear() + "-" + z(d.getMonth() + 1) + "-" + z(d.getDate()); }
  function addDays(n) { var d = new Date(); d.setDate(d.getDate() + n); return day(d); }
  function cleanNick(s) {
    s = typeof s === "string" ? s.replace(/<[^>]*>/g, "").replace(/[\u0000-\u001f\u007f<>&"'`\\]/g, "").replace(/\s+/g, " ").trim() : "";
    return Array.from(s).slice(0, 12).join("");
  }

  /* 从本机档案生成“可以分享的摘要”。share = {mbti:bool, attach:bool} */
  function summarize(profile, share, rel, nick) {
    var p = { v: V, rel: RELS.indexOf(rel) > -1 ? rel : "love", exp: addDays(TTL_DAYS) };
    var n = cleanNick(nick); if (n) p.nick = n;
    var mb = profile && profile.mbti && profile.mbti.length ? profile.mbti[profile.mbti.length - 1] : null;
    var at = profile && profile.attach && profile.attach.length ? profile.attach[profile.attach.length - 1] : null;
    if (share.mbti && mb && RE_CODE.test(mb.code)) p.m = { c: mb.code, s: (mb.pct || [50, 50, 50, 50]).map(strength) };
    if (share.attach && at && RE_TYPE.test(at.type)) p.a = { t: at.type, x: band(at.anx), y: band(at.avo) };
    return p;
  }

  /* 严格校验：多一个字段、格式不对，一律拒绝 */
  function validate(o) {
    if (!o || typeof o !== "object" || Array.isArray(o)) return null;
    var keys = Object.keys(o), ok = ["v", "rel", "exp", "nick", "m", "a", "re"];
    if (keys.some(function (k) { return ok.indexOf(k) < 0; })) return null;
    if (o.v !== V || RELS.indexOf(o.rel) < 0 || !RE_DAY.test(o.exp)) return null;
    var out = { v: V, rel: o.rel, exp: o.exp };
    if (o.re !== undefined) { if (o.re !== 1) return null; out.re = 1; }
    if (o.nick !== undefined) { var n = cleanNick(o.nick); if (!n || n !== o.nick) return null; out.nick = n; }
    if (o.m !== undefined) {
      var m = o.m;
      if (!m || typeof m !== "object" || Object.keys(m).sort().join() !== "c,s" || !RE_CODE.test(m.c) || !Array.isArray(m.s) || m.s.length !== 4 || m.s.some(function (x) { return lvl(x) === null; })) return null;
      out.m = { c: m.c, s: m.s.slice() };
    }
    if (o.a !== undefined) {
      var a = o.a;
      if (!a || typeof a !== "object" || Object.keys(a).sort().join() !== "t,x,y" || !RE_TYPE.test(a.t) || lvl(a.x) === null || lvl(a.y) === null) return null;
      out.a = { t: a.t, x: a.x, y: a.y };
    }
    if (!out.m && !out.a) return null;
    return out;
  }
  function expired(p, today) { return (today || day()) > p.exp; }

  /* ---------- 编码 ---------- */
  function b64u(bytes) { var s = ""; for (var i = 0; i < bytes.length; i++) s += String.fromCharCode(bytes[i]); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); }
  function unb64u(str) { str = str.replace(/-/g, "+").replace(/_/g, "/"); while (str.length % 4) str += "="; var s = atob(str), b = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) b[i] = s.charCodeAt(i); return b; }
  var enc = new TextEncoder(), dec = new TextDecoder();
  function subtle() { return (root.crypto && root.crypto.subtle) || null; }
  function key(code, salt) {
    return subtle().importKey("raw", enc.encode(String(code).trim().toUpperCase()), "PBKDF2", false, ["deriveKey"]).then(function (k) {
      return subtle().deriveKey({ name: "PBKDF2", salt: salt, iterations: ITER, hash: "SHA-256" }, k, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
    });
  }
  /* 口令：6 位，去掉容易看错的字符（0/O、1/I/L） */
  function newCode() {
    var A = "ABCDEFGHJKMNPQRSTUVWXYZ23456789", b = new Uint8Array(6), s = "";
    root.crypto.getRandomValues(b); for (var i = 0; i < 6; i++) s += A[b[i] % A.length]; return s;
  }
  function encode(payload, code) {
    var p = validate(payload); if (!p) return Promise.reject(new Error("invalid"));
    var bytes = enc.encode(JSON.stringify(p));
    if (!code) return Promise.resolve("p." + b64u(bytes));
    var salt = new Uint8Array(16), iv = new Uint8Array(12);
    root.crypto.getRandomValues(salt); root.crypto.getRandomValues(iv);
    return key(code, salt).then(function (k) { return subtle().encrypt({ name: "AES-GCM", iv: iv }, k, bytes); }).then(function (ct) {
      var out = new Uint8Array(28 + ct.byteLength); out.set(salt, 0); out.set(iv, 16); out.set(new Uint8Array(ct), 28);
      return "k." + b64u(out);
    });
  }
  /* 返回 {ok, p} 或 {ok:false, err: bad|locked|wrong-code|expired} */
  function decode(token, code) {
    if (typeof token !== "string" || token.length > 4000 || !/^[pk]\.[A-Za-z0-9_-]+$/.test(token)) return Promise.resolve({ ok: false, err: "bad" });
    function done(json) {
      var o; try { o = JSON.parse(json); } catch (e) { return { ok: false, err: "bad" }; }
      var p = validate(o); if (!p) return { ok: false, err: "bad" };
      if (expired(p)) return { ok: false, err: "expired" };
      return { ok: true, p: p };
    }
    var raw; try { raw = unb64u(token.slice(2)); } catch (e) { return Promise.resolve({ ok: false, err: "bad" }); }
    if (token[0] === "p") { try { return Promise.resolve(done(dec.decode(raw))); } catch (e) { return Promise.resolve({ ok: false, err: "bad" }); } }
    if (!code) return Promise.resolve({ ok: false, err: "locked" });
    if (raw.length < 29 || !subtle()) return Promise.resolve({ ok: false, err: "bad" });
    return key(code, raw.slice(0, 16)).then(function (k) { return subtle().decrypt({ name: "AES-GCM", iv: raw.slice(16, 28) }, k, raw.slice(28)); })
      .then(function (pt) { return done(dec.decode(pt)); }, function () { return { ok: false, err: "wrong-code" }; });
  }

  root.UsCore = { summarize: summarize, validate: validate, encode: encode, decode: decode, newCode: newCode, expired: expired, strength: strength, band: band, RELS: RELS, TTL_DAYS: TTL_DAYS };
})(typeof window !== "undefined" ? window : globalThis);
