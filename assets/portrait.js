/*!
 * Portrait v2 · amber319.com 的本地个人档案（数据层）
 *
 * 数据边界（核心不变量，见 AGENTS.md「Portrait 数据规则」与 tests/portrait.test.mjs）：
 *   profile  长期档案：测试结果历史、牌的收藏（按牌聚合）、每天的那张牌、每天的心情、每天的回答。
 *            永不被自动淘汰；每类都有天然上界（一天一条 / 78 张牌 / 结果按 id 去重）。
 *   log      行为流水：抽牌、听歌这类“发生过”的记录。可滚动淘汰，丢了也不影响档案。
 *   所有写入都先经过 SCHEMA 清洗：只保留白名单字段，字符串只能是规定格式的 id。
 *   只存语言无关的 id（牌 id、类型 id、人格代码），显示名在 portrait-names.js 里查。
 *   唯一允许的自由文字是「今日一问」的回答（notes），只由「今天」页写入，只存本地。
 *   每次写入整份序列化、一次 setItem；失败时返回 {ok:false, err}，不做部分写入。
 *
 *   Portrait.record(kind, data)   kind = mbti | attach | tarot-daily | tarot-reading | radio
 *   Portrait.mood(date, {v, tags}) / Portrait.note(date, text)
 *   Portrait.get() / Portrait.latest(kind) / Portrait.status()
 *   Portrait.export() / Portrait.import(json) / Portrait.clear()
 */
(function (root) {
  "use strict";
  var KEY = "amber_portrait_v2", V1_KEY = "amber_portrait_v1";
  var LOG_MAX = 300, RESULT_MAX = 500, NOTE_MAX = 600, IMPORT_MAX_BYTES = 2 * 1024 * 1024;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayOf(t) { return day(new Date(t)); }
  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return (h >>> 0).toString(36); }
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }

  /* ---------- 白名单 ---------- */
  var RE = {
    code: /^[EI][SN][TF][JP]$/,
    type: /^TYPE-0[1-4]$/,
    card: /^(m(0\d|1\d|2[01])|(wands|cups|swords|pents)(0[1-9]|1[0-4]))$/,
    track: /^\d{2}$/,
    date: /^\d{4}-\d{2}-\d{2}$/,
    id: /^[a-z0-9-]{1,40}$/,
    seen: /^[dr][a-z0-9-]{1,30}$/
  };
  var TAGS = ["work", "study", "friends", "love", "family", "alone", "sleep", "body", "music", "outside"];
  var FROM = ["today", "radio"];

  function int(x, lo, hi) { if (x === null || x === undefined || x === "" || typeof x === "boolean") return null; x = Math.round(+x); return isFinite(x) && x >= lo && x <= hi ? x : null; }
  function time(x) { x = +x; return isFinite(x) && x > 1.5e12 && x < 4.2e12 ? Math.round(x) : null; }   // 2017–2103
  function card(c) {
    if (!c || typeof c.id !== "string" || !RE.card.test(c.id)) return null;
    return { id: c.id, rev: !!c.rev };
  }
  function str(x, re) { return typeof x === "string" && re.test(x); }

  /* 每种记录的清洗函数：返回只含白名单字段的新对象，或 null（拒绝） */
  var SCHEMA = {
    "mbti": function (d) {
      if (!d || !str(d.code, RE.code)) return null;
      var pct = Array.isArray(d.pct) && d.pct.length === 4 ? d.pct.map(function (p) { return int(p, 0, 100); }) : null;
      if (pct && pct.indexOf(null) > -1) pct = null;
      return { code: d.code, pct: pct || [50, 50, 50, 50] };
    },
    "attach": function (d) {
      if (!d || !str(d.type, RE.type)) return null;
      var anx = int(d.anx, 0, 100), avo = int(d.avo, 0, 100);
      if (anx === null || avo === null) return null;
      return { type: d.type, anx: anx, avo: avo };
    },
    "tarot-daily": function (d) { return card(d); },
    "tarot-reading": function (d) {
      if (!d || !Array.isArray(d.cards) || !d.cards.length || d.cards.length > 10) return null;
      var cs = d.cards.map(card);
      return cs.indexOf(null) > -1 ? null : { cards: cs };
    },
    "radio": function (d) {
      if (!d || !str(d.f, RE.track)) return null;
      return { f: d.f, from: FROM.indexOf(d.from) > -1 ? d.from : "radio" };
    }
  };
  function cleanMood(m) {
    if (!m || typeof m !== "object") return null;
    var v = int(m.v, 1, 5); if (v === null) return null;
    var tags = [];
    (Array.isArray(m.tags) ? m.tags : []).forEach(function (t) { if (TAGS.indexOf(t) > -1 && tags.indexOf(t) < 0 && tags.length < 6) tags.push(t); });
    return { v: v, tags: tags, at: time(m.at || m.t) || Date.now() };
  }
  function cleanNote(s) { s = typeof s === "string" ? s.slice(0, NOTE_MAX) : ""; return s.trim() ? s : null; }

  /* ---------- 状态 ---------- */
  function blank() { return { v: 2, since: Date.now(), profile: { mbti: [], attach: [], cards: {}, seen: {}, daily: {}, mood: {}, notes: {} }, log: [] }; }

  /* 把任意来源（v2、v1、导入文件）规范化为一份干净的 v2。不认识的东西一律丢弃。 */
  function normalize(x) {
    var s = blank(), stats = { kept: 0, dropped: 0 };
    if (!x || typeof x !== "object") return { s: s, stats: stats };
    s.since = time(x.since) || s.since;
    var events = [];
    if (x.v === 1) {
      (Array.isArray(x.events) ? x.events : []).forEach(function (e) { if (e) events.push({ k: e.k, at: e.t, d: e.d }); });
      eachKey(x.mood, function (k, v) { put(s, "mood", k, v, stats); });
      eachKey(x.notes, function (k, v) { put(s, "notes", k, v, stats); });
    } else if (x.v === 2 && x.profile && typeof x.profile === "object") {
      var p = x.profile;
      (Array.isArray(p.mbti) ? p.mbti : []).forEach(function (r) { events.push({ k: "mbti", at: r && r.at, d: r, id: r && r.id }); });
      (Array.isArray(p.attach) ? p.attach : []).forEach(function (r) { events.push({ k: "attach", at: r && r.at, d: r, id: r && r.id }); });
      eachKey(p.cards, function (id, c) {
        if (!RE.card.test(id) || !c || typeof c !== "object") { stats.dropped++; return; }
        var n = int(c.n, 1, 1e6), rev = int(c.rev || 0, 0, 1e6), first = time(c.first), last = time(c.last);
        if (n === null || rev === null || rev > n || !first || !last) { stats.dropped++; return; }
        s.profile.cards[id] = { n: n, rev: rev, first: Math.min(first, last), last: Math.max(first, last) }; stats.kept++;
      });
      eachKey(p.seen, function (id) { if (RE.seen.test(id)) s.profile.seen[id] = 1; });
      eachKey(p.daily, function (k, c) { var cc = card(c); if (RE.date.test(k) && cc) { s.profile.daily[k] = cc; stats.kept++; } else stats.dropped++; });
      eachKey(p.mood, function (k, v) { put(s, "mood", k, v, stats); });
      eachKey(p.notes, function (k, v) { put(s, "notes", k, v, stats); });
      // 流水只作为流水恢复：不重新累加牌的收藏（收藏已在 cards 里）
      (Array.isArray(x.log) ? x.log : []).forEach(function (e) {
        if (!e || !SCHEMA.hasOwnProperty(e.k) || e.k === "mbti" || e.k === "attach") { stats.dropped++; return; }
        var d = SCHEMA[e.k](e.d), at = time(e.at);
        if (!d || !at) { stats.dropped++; return; }
        var le = { k: e.k, at: at, d: d }; if (typeof e.id === "string" && /^[a-z0-9-]{1,40}$/.test(e.id)) le.id = e.id;
        s.log.push(le); stats.kept++;
      });
      s.log.sort(function (a, b) { return a.at - b.at; }); if (s.log.length > LOG_MAX) s.log = s.log.slice(-LOG_MAX);
    } else return { s: s, stats: stats };
    events.sort(function (a, b) { return (+a.at || 0) - (+b.at || 0); });
    events.forEach(function (e) { if (apply(s, e.k, e.d, time(e.at), e.id)) stats.kept++; else stats.dropped++; });
    return { s: s, stats: stats };
  }
  function eachKey(o, fn) { if (o && typeof o === "object" && !Array.isArray(o)) Object.keys(o).forEach(function (k) { fn(k, o[k]); }); }
  function put(s, field, k, val, stats) {
    if (!RE.date.test(k)) { stats.dropped++; return; }
    var c = field === "mood" ? cleanMood(val) : cleanNote(val);
    if (c === null) { stats.dropped++; return; }
    s.profile[field][k] = c; stats.kept++;
  }

  /* 把一条记录应用到状态上。幂等：同一个 id 只算一次。返回是否有变化。 */
  function apply(s, kind, data, at, id) {
    if (!SCHEMA.hasOwnProperty(kind)) return false;
    var d = SCHEMA[kind](data); if (!d) return false;
    at = at || Date.now();
    var P = s.profile;
    if (kind === "mbti" || kind === "attach") {
      // 同一次答题 = 同一个 id；没有 id 时用“结果 + 当天”判断，重复打开旧报告不会算成新结果
      if (!(typeof id === "string" && RE.id.test(id))) id = (data && time(data.ts)) ? "t" + time(data.ts) : hash(kind + JSON.stringify(d) + dayOf(at));
      var list = P[kind];
      for (var i = 0; i < list.length; i++) if (list[i].id === id) return false;
      if (list.length >= RESULT_MAX) return false;
      var r = { id: id, at: at }; Object.keys(d).forEach(function (k) { r[k] = d[k]; });
      list.push(r); list.sort(function (a, b) { return a.at - b.at; });
      return true;
    }
    if (kind === "tarot-daily" || kind === "tarot-reading") {
      var cards = kind === "tarot-daily" ? [d] : d.cards;
      var lid = kind === "tarot-daily" ? "d" + dayOf(at) : "r" + hash(JSON.stringify(cards) + dayOf(at));
      // 去重看档案里的 seen 集合，而不是看可淘汰的流水
      if (P.seen[lid]) return false;
      if (kind === "tarot-daily") P.daily[dayOf(at)] = { id: d.id, rev: d.rev };
      cards.forEach(function (c) {
        var e = P.cards[c.id] || (P.cards[c.id] = { n: 0, rev: 0, first: at, last: at });
        e.n++; if (c.rev) e.rev++; e.first = Math.min(e.first, at); e.last = Math.max(e.last, at);
      });
      P.seen[lid] = 1;
      pushLog(s, { k: kind, at: at, id: lid, d: d });
      return true;
    }
    if (kind === "radio") { pushLog(s, { k: kind, at: at, d: d }); return true; }
    return false;
  }
  function pushLog(s, e) {
    s.log.push(e); s.log.sort(function (a, b) { return a.at - b.at; });
    if (s.log.length > LOG_MAX) s.log = s.log.slice(-LOG_MAX);   // 只淘汰流水，档案不受影响
  }

  /* ---------- 读写 ---------- */
  function read() {
    var ls = store(); if (!ls) return blank();
    var raw = null; try { raw = ls.getItem(KEY); } catch (e) { return blank(); }
    if (raw) { try { return normalize(JSON.parse(raw)).s; } catch (e) { return blank(); } }
    // 首次：从 v1 迁移（v1 原样保留，作为备份）
    var old = null; try { old = ls.getItem(V1_KEY); } catch (e) {}
    if (old) { try { var m = normalize(JSON.parse(old)).s; write(m); return m; } catch (e) {} }
    return blank();
  }
  function write(s) {
    var ls = store();
    if (!ls) return { ok: false, err: "unavailable" };
    try { ls.setItem(KEY, JSON.stringify(s)); return { ok: true }; }
    catch (e) { return { ok: false, err: /quota/i.test((e && (e.name + " " + e.message)) || "") ? "quota" : "unavailable" }; }
  }
  function emit(res) { try { root.dispatchEvent(new CustomEvent("portraitchange", { detail: res })); } catch (e) {} }
  function commit(mutate) {
    var s = read(), changed = mutate(s);
    if (!changed) return { ok: true, changed: false };
    var res = write(s); res.changed = res.ok; emit(res); return res;
  }

  function record(kind, data) {
    if (!SCHEMA.hasOwnProperty(kind) || !SCHEMA[kind](data)) return { ok: false, err: "invalid" };
    return commit(function (s) { return apply(s, kind, data, Date.now()); });
  }
  function mood(date, m) {
    var k = date || day(); if (!RE.date.test(k)) return { ok: false, err: "invalid" };
    if (m && m.v != null && !cleanMood(m)) return { ok: false, err: "invalid" };
    return commit(function (s) {
      if (!m || m.v == null) { if (!s.profile.mood[k]) return false; delete s.profile.mood[k]; return true; }
      var c = cleanMood({ v: m.v, tags: m.tags, at: Date.now() }), o = s.profile.mood[k];
      if (o && o.v === c.v && o.tags.join() === c.tags.join()) return false;
      s.profile.mood[k] = c; return true;
    });
  }
  function note(date, text) {
    var k = date || day(); if (!RE.date.test(k)) return { ok: false, err: "invalid" };
    return commit(function (s) {
      var c = cleanNote(text), o = s.profile.notes[k];
      if (c === null) { if (o == null) return false; delete s.profile.notes[k]; return true; }
      if (o === c) return false;
      s.profile.notes[k] = c; return true;
    });
  }

  // 测试各自保存的数据：只读汇总，不复制（心境自评只取份数，不碰分数）
  function legacy() {
    var out = { mindCount: 0 }, ls = store(); if (!ls) return out;
    try { var m = JSON.parse(ls.getItem("xj2_saved_results") || "[]"); if (Array.isArray(m)) out.mindCount = m.length; } catch (e) {}
    return out;
  }
  function get() { var s = read(); s.legacy = legacy(); return s; }
  function latest(kind) {
    var s = read();
    if (kind === "mbti" || kind === "attach") { var l = s.profile[kind]; return l.length ? l[l.length - 1] : null; }
    for (var i = s.log.length - 1; i >= 0; i--) if (s.log[i].k === kind) return s.log[i];
    return null;
  }
  function status() {
    var ls = store(); if (!ls) return "unavailable";
    try { ls.setItem("__portrait_probe", "1"); ls.removeItem("__portrait_probe"); return "ok"; } catch (e) { return "unavailable"; }
  }
  function exp() { var s = read(); s.app = "amber-portrait"; s.exported = Date.now(); return JSON.stringify(s); }

  /* 导入：整份校验 → 合并 → 一次写入。本机已有的同日心情/回答优先保留，并报告冲突数。 */
  function imp(json) {
    if (typeof json !== "string") return { ok: false, err: "not-json" };
    if (json.length > IMPORT_MAX_BYTES) return { ok: false, err: "too-large" };
    var x; try { x = JSON.parse(json); } catch (e) { return { ok: false, err: "not-json" }; }
    if (!x || typeof x !== "object" || (x.v !== 1 && x.v !== 2)) return { ok: false, err: "not-portrait" };
    if (x.v === 1 && !Array.isArray(x.events)) return { ok: false, err: "not-portrait" };
    if (x.v === 2 && (!x.profile || typeof x.profile !== "object")) return { ok: false, err: "not-portrait" };
    var inc = normalize(x), cur = read(), before = JSON.stringify(cur), conflicts = 0;
    var P = cur.profile, Q = inc.s.profile;
    ["mbti", "attach"].forEach(function (k) {
      Q[k].forEach(function (r) { if (!P[k].some(function (y) { return y.id === r.id; }) && P[k].length < RESULT_MAX) P[k].push(r); });
      P[k].sort(function (a, b) { return a.at - b.at; });
    });
    ["mood", "notes", "daily"].forEach(function (f) {
      Object.keys(Q[f]).forEach(function (k) {
        if (P[f][k] == null) P[f][k] = Q[f][k];
        else if (JSON.stringify(P[f][k]) !== JSON.stringify(Q[f][k])) conflicts++;
      });
    });
    // 牌的收藏是聚合数据：用“抽牌记录 id”判断两边是否同源。
    //   导入的抽牌全都已在本机 → 不动（导回自己的备份不会翻倍）
    //   两边完全不重叠（另一台设备）→ 相加
    //   部分重叠 → 每张牌取较大的一份（不会重复计数，可能略少，宁少勿多）
    var inSeen = Object.keys(Q.seen), fresh = inSeen.filter(function (id) { return !P.seen[id]; });
    if (fresh.length) {
      var disjoint = fresh.length === inSeen.length;
      Object.keys(Q.cards).forEach(function (id) {
        var a = P.cards[id], b = Q.cards[id];
        if (!a) P.cards[id] = { n: b.n, rev: b.rev, first: b.first, last: b.last };
        else P.cards[id] = disjoint
          ? { n: a.n + b.n, rev: a.rev + b.rev, first: Math.min(a.first, b.first), last: Math.max(a.last, b.last) }
          : { n: Math.max(a.n, b.n), rev: Math.min(Math.max(a.rev, b.rev), Math.max(a.n, b.n)), first: Math.min(a.first, b.first), last: Math.max(a.last, b.last) };
      });
      fresh.forEach(function (id) { P.seen[id] = 1; });
    }
    var seen = {}; cur.log.forEach(function (e) { seen[e.k + "|" + e.at + "|" + (e.id || "")] = 1; });
    inc.s.log.forEach(function (e) { if (!seen[e.k + "|" + e.at + "|" + (e.id || "")]) pushLog(cur, e); });
    cur.since = Math.min(cur.since, inc.s.since);
    var res = JSON.stringify(cur) === before ? { ok: true, changed: false } : write(cur);
    if (res.ok && res.changed !== false) { res.changed = true; emit(res); }
    res.kept = inc.stats.kept; res.dropped = inc.stats.dropped; res.conflicts = conflicts;
    return res;
  }
  /* 清空：只清画像，不碰各测试自己保存的结果；删完再读一遍确认真的没了 */
  function clear() {
    var ls = store(); if (!ls) return { ok: false, err: "unavailable" };
    try { ls.removeItem(KEY); ls.removeItem(V1_KEY); } catch (e) { return { ok: false, err: "unavailable" }; }
    var left = null; try { left = ls.getItem(KEY) || ls.getItem(V1_KEY); } catch (e) { left = "?"; }
    var res = left ? { ok: false, err: "unavailable" } : { ok: true, changed: true };
    emit(res); return res;
  }

  /* 名称：档案里只有 id，显示时按当前语言查 */
  function name(kind, id, lang) {
    var N = root.PORTRAIT_NAMES || {}, t = N[kind] && N[kind][id];
    if (!t) return id;
    return lang === "en" ? t[1] : t[0];
  }

  // 隐私友好的计数：只发事件名，不发任何内容。调用方只在状态真的改变后调用。
  function ev(cat, nm) { try { (root._hmt = root._hmt || []).push(["_trackEvent", cat, nm]); } catch (e) {} }

  root.Portrait = { record: record, mood: mood, note: note, get: get, latest: latest, status: status, name: name,
    day: day, "export": exp, "import": imp, clear: clear, ev: ev, KEY: KEY, V1_KEY: V1_KEY,
    _: { normalize: normalize, SCHEMA: SCHEMA, LOG_MAX: LOG_MAX, TAGS: TAGS, RE: RE } };
})(typeof window !== "undefined" ? window : globalThis);
