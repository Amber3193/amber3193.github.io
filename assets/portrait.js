/*!
 * Portrait v2 · amber319.com 的本地个人档案（数据层）
 *
 * 数据边界（核心不变量，见 AGENTS.md「Portrait 数据规则」与 tests/portrait.test.mjs）：
 *   profile  长期档案，只存“事实”，永不自动淘汰：
 *              mbti / attach   每一次答题的结果，id = 答题开始的时间（"t" + 13 位毫秒）
 *              draws           每一次抽牌，id = "d" + 日期（每日一张）或 "r" + 13 位毫秒（一次占卜）
 *              mood / notes    每天一条，键是真实存在的日期
 *            牌的收藏、每天的牌、统计数字都是从事实“算出来”的，不单独存——所以合并永远精确。
 *   log      行为流水（听歌），可滚动淘汰，丢了不影响档案。
 *   所有写入先经 SCHEMA 白名单清洗；只存语言无关的 id，显示名查 portrait-names.js。
 *   唯一允许的自由文字是「今日一问」的回答（notes）。
 *   每次写入整份序列化、一次 setItem；失败返回 {ok:false, err}，并广播 portraitchange，
 *   没有自己处理失败的页面会自动弹出提示（autoToast），不会静默失败。
 *   读到损坏的数据时，先把原文另存一份再继续，绝不直接覆盖。
 */
(function (root) {
  "use strict";
  var KEY = "amber_portrait_v2", V1_KEY = "amber_portrait_v1", BAD_PREFIX = "amber_portrait_v2_damaged_";
  var LOG_MAX = 300, NOTE_MAX = 600, READING_MAX_CARDS = 10, Q_MAX = 120;
  // 导入上限要大于任何能存进 localStorage 的档案（约 5M 字符），保证“自己的备份一定能恢复”
  var IMPORT_MAX_CHARS = 12 * 1024 * 1024;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function dayOf(t) { return day(new Date(t)); }
  function store() { try { return root.localStorage || null; } catch (e) { return null; } }
  function plainObj(o) { return !!o && typeof o === "object" && !Array.isArray(o); }

  /* ---------- 白名单 ---------- */
  var RE = {
    code: /^[EI][SN][TF][JP]$/,
    type: /^TYPE-0[1-4]$/,
    card: /^(m(0\d|1\d|2[01])|(wands|cups|swords|pents)(0[1-9]|1[0-4]))$/,
    track: /^\d{2}$/,
    rid: /^t\d{13}$/,
    did: /^(d\d{4}-\d{2}-\d{2}|r\d{13})$/
  };
  var TOPICS = ["career", "love", "money", "self", "general"];               // 塔罗选的（或自动识别出的）问题类别
  var TAGS = ["work", "study", "friends", "love", "family", "alone", "sleep", "body", "music", "outside"];
  var FROM = ["today", "radio"];

  function realDate(k) {
    if (typeof k !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(k)) return false;
    var y = +k.slice(0, 4), m = +k.slice(5, 7), d = +k.slice(8, 10), t = new Date(y, m - 1, d);
    return y >= 2017 && y <= 2100 && t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;
  }
  function int(x, lo, hi) { if (typeof x !== "number" && typeof x !== "string") return null; if (x === "") return null; x = Math.round(+x); return isFinite(x) && x >= lo && x <= hi ? x : null; }
  function time(x) { if (typeof x !== "number" && typeof x !== "string") return null; x = +x; return isFinite(x) && x > 1.5e12 && x < 4.1e12 ? Math.round(x) : null; }   // 2017–2099
  function str(x, re) { return typeof x === "string" && re.test(x); }
  function card(c) { return c && str(c.id, RE.card) ? { id: c.id, rev: !!c.rev } : null; }

  /* 页面交来的数据 → 清洗后的记录；不合格返回 null。ts = 这次答题/占卜开始的时间，是它的身份。 */
  var SCHEMA = {
    "mbti": function (d) {
      if (!d || !str(d.code, RE.code) || !time(d.ts)) return null;
      var pct = Array.isArray(d.pct) && d.pct.length === 4 ? d.pct.map(function (p) { return int(p, 0, 100); }) : null;
      if (pct && pct.indexOf(null) > -1) pct = null;
      return { ts: time(d.ts), code: d.code, pct: pct || [50, 50, 50, 50] };
    },
    "attach": function (d) {
      if (!d || !str(d.type, RE.type) || !time(d.ts)) return null;
      var anx = int(d.anx, 0, 100), avo = int(d.avo, 0, 100);
      if (anx === null || avo === null) return null;
      return { ts: time(d.ts), type: d.type, anx: anx, avo: avo };
    },
    "tarot-daily": function (d) { return card(d); },
    "tarot-reading": function (d) {
      if (!d || !time(d.ts) || !Array.isArray(d.cards) || !d.cards.length || d.cards.length > READING_MAX_CARDS) return null;
      var cs = d.cards.map(card), q = cleanQ(d.q);
      if (cs.indexOf(null) > -1) return null;
      var out = { ts: time(d.ts), cards: cs };
      if (q) out.q = q;
      if (TOPICS.indexOf(d.tp) > -1) out.tp = d.tp;                                                     // 用户同意（2026-12-02）：记下抽牌时自己写的问题，只存本机
      return out;
    },
    "radio": function (d) {
      if (!d || !str(d.f, RE.track)) return null;
      return { f: d.f, from: FROM.indexOf(d.from) > -1 ? d.from : "radio" };
    }
  };
  function cleanMood(m) {
    if (!plainObj(m)) return null;
    var v = int(m.v, 1, 5); if (v === null) return null;
    var tags = [];
    (Array.isArray(m.tags) ? m.tags : []).forEach(function (t) { if (TAGS.indexOf(t) > -1 && tags.indexOf(t) < 0 && tags.length < 6) tags.push(t); });
    return { v: v, tags: tags, at: time(m.at) || time(m.t) || Date.now() };
  }
  function cleanQ(s) { s = typeof s === "string" ? s.replace(/\s+/g, " ").trim().slice(0, Q_MAX) : ""; return s || null; }
  function cleanNote(s) { s = typeof s === "string" ? s.slice(0, NOTE_MAX) : ""; return s.trim() ? s : null; }
  function cleanResult(kind, r) {
    if (!plainObj(r) || !str(r.id, RE.rid) || !time(r.at)) return null;
    var d = SCHEMA[kind]({ ts: +r.id.slice(1), code: r.code, pct: r.pct, type: r.type, anx: r.anx, avo: r.avo });
    if (!d) return null;
    var out = { id: r.id, at: time(r.at) }; Object.keys(d).forEach(function (k) { if (k !== "ts") out[k] = d[k]; });
    return out;
  }
  function cleanDraw(id, w) {
    if (!str(id, RE.did) || !plainObj(w) || !time(w.at) || !Array.isArray(w.c) || !w.c.length || w.c.length > READING_MAX_CARDS) return null;
    if (id[0] === "d" && (!realDate(id.slice(1)) || w.c.length !== 1)) return null;
    var c = []; for (var i = 0; i < w.c.length; i++) { var x = w.c[i]; if (!Array.isArray(x) || x.length !== 2 || !str(x[0], RE.card) || (x[1] !== 0 && x[1] !== 1)) return null; c.push([x[0], x[1]]); }
    var out = { at: time(w.at), c: c };
    if (id[0] === "r" && w.q != null) { var q = cleanQ(w.q); if (q) out.q = q; }
    if (id[0] === "r" && TOPICS.indexOf(w.tp) > -1) out.tp = w.tp;
    return out;
  }

  /* ---------- 状态 ---------- */
  function blank() { return { v: 2, since: Date.now(), profile: { mbti: [], attach: [], draws: {}, mood: {}, notes: {} }, log: [] }; }
  function byAt(a, b) { return a.at - b.at; }

  /* 任意来源（存储、v1、导入文件）→ 干净的 v2。不认识的一律丢弃并计数。 */
  function normalize(x) {
    var s = blank(), st = { kept: 0, dropped: 0 };
    function keep(ok) { if (ok) st.kept++; else st.dropped++; }
    if (!plainObj(x)) return { s: s, stats: st };
    s.since = time(x.since) || s.since;
    if (x.v === 1) {
      (Array.isArray(x.events) ? x.events : []).forEach(function (e) {
        if (!plainObj(e) || !plainObj(e.d)) { keep(false); return; }
        var at = time(e.t) || Date.now(), d = e.d;
        // v1 没有答题 id：用当时的记录时间作为身份（v1 每条事件本来就是一次独立记录）
        if (e.k === "mbti" || e.k === "attach") keep(addResult(s, e.k, SCHEMA[e.k]({ ts: time(d.ts) || at, code: d.code, pct: d.pct, type: d.type, anx: d.anx, avo: d.avo }), at));
        else if (e.k === "tarot-daily") keep(addDraw(s, "d" + dayOf(at), at, [card(d)]));
        else if (e.k === "tarot-reading") keep(addDraw(s, "r" + at, at, Array.isArray(d.cards) ? d.cards.map(card) : [null]));
        else if (e.k === "radio") { var r = SCHEMA.radio(d); if (r) pushLog(s, { k: "radio", at: at, d: r }); keep(!!r); }
        else keep(false);
      });
      eachKey(x.mood, function (k, v) { keep(put(s, "mood", k, v)); });
      eachKey(x.notes, function (k, v) { keep(put(s, "notes", k, v)); });
    } else if (x.v === 2 && plainObj(x.profile)) {
      var p = x.profile, SHAPE = { mbti: "a", attach: "a", draws: "o", mood: "o", notes: "o" }, TOP = ["v", "since", "profile", "log", "app", "exported"];
      Object.keys(x).forEach(function (k) { if (TOP.indexOf(k) < 0) keep(false); });   // 顶层不认识的字段也算丢失
      Object.keys(p).forEach(function (k) {
        var want = Object.prototype.hasOwnProperty.call(SHAPE, k) ? SHAPE[k] : null;   // 不能被 constructor 这类继承属性骗过
        if (!want || (want === "a" ? !Array.isArray(p[k]) : !plainObj(p[k]))) keep(false);   // 不认识的字段或容器类型不对
      });
      if (x.log !== undefined && !Array.isArray(x.log)) keep(false);
      ["mbti", "attach"].forEach(function (k) {
        (Array.isArray(p[k]) ? p[k] : []).forEach(function (r) {
          var c = cleanResult(k, r);
          if (c && !s.profile[k].some(function (y) { return y.id === c.id; })) { s.profile[k].push(c); keep(covers(c, r)); } else keep(false);
        });
        s.profile[k].sort(byAt);
      });
      eachKey(p.draws, function (id, w) { var c = cleanDraw(id, w); if (c) s.profile.draws[id] = c; keep(!!c && covers(c, w)); });
      eachKey(p.mood, function (k, v) { keep(put(s, "mood", k, v)); });
      eachKey(p.notes, function (k, v) { keep(put(s, "notes", k, v)); });
      (Array.isArray(x.log) ? x.log : []).forEach(function (e) {
        var d = plainObj(e) && e.k === "radio" ? SCHEMA.radio(e.d) : null, at = plainObj(e) ? time(e.at) : null;
        var le = d && at ? { k: "radio", at: at, d: d } : null;
        if (le) s.log.push(le); keep(!!le && covers(le, e));
      });
      s.log.sort(byAt); if (s.log.length > LOG_MAX) s.log = s.log.slice(-LOG_MAX);
    }
    return { s: s, stats: st };
  }
  /* 清洗后的 b 是否完整保留了原文 a 的每个字段（多出来的派生字段不算丢失） */
  function covers(b, a) {
    if (a === b) return true;
    if (Array.isArray(a)) return Array.isArray(b) && a.length === b.length && a.every(function (x, i) { return covers(b[i], x); });
    if (plainObj(a)) return plainObj(b) && Object.keys(a).every(function (k) { return covers(b[k], a[k]); });
    return typeof a === "number" && typeof b === "number" ? Math.abs(a - b) < 1e-9 : false;
  }
  function eachKey(o, fn) { if (plainObj(o)) Object.keys(o).forEach(function (k) { fn(k, o[k]); }); }
  function put(s, field, k, val) {
    if (!realDate(k)) return false;
    var c = field === "mood" ? cleanMood(val) : cleanNote(val);
    if (c === null) return false;
    s.profile[field][k] = c; return covers(c, val);   // 截断、过滤掉的标签都算“有损”
  }
  function addResult(s, kind, d, at) {
    if (!d) return false;
    var id = "t" + d.ts, list = s.profile[kind];
    for (var i = 0; i < list.length; i++) if (list[i].id === id) return false;
    var r = { id: id, at: at || d.ts }; Object.keys(d).forEach(function (k) { if (k !== "ts") r[k] = d[k]; });
    list.push(r); list.sort(byAt); return true;
  }
  function addDraw(s, id, at, cards, q, tp) {
    if (!str(id, RE.did) || s.profile.draws[id] || !cards.length || cards.indexOf(null) > -1) return false;
    s.profile.draws[id] = { at: at, c: cards.map(function (c) { return [c.id, c.rev ? 1 : 0]; }) };
    if (q && id[0] === "r") s.profile.draws[id].q = q;
    if (tp && id[0] === "r") s.profile.draws[id].tp = tp;
    return true;
  }
  function pushLog(s, e) { s.log.push(e); s.log.sort(byAt); if (s.log.length > LOG_MAX) s.log = s.log.slice(-LOG_MAX); }

  /* ---------- 读写 ---------- */
  var problem = null;     // 这一次读取的状态：null | "unavailable" | "unreadable"
  var recovered = false;  // 这次打开页面期间是否从损坏数据中恢复过（只用于提示）
  function read() {
    problem = null;
    var ls = store(); if (!ls) { problem = "unavailable"; return blank(); }
    var raw; try { raw = ls.getItem(KEY); } catch (e) { problem = "unreadable"; return blank(); }
    if (raw) {
      var x = null; try { x = JSON.parse(raw); } catch (e) {}
      var n = (plainObj(x) && x.v === 2 && plainObj(x.profile)) ? normalize(x) : null;
      if (n && !n.stats.dropped) return n.s;
      // 有任何读不懂、会被丢掉的内容：先把原文完整另存，再用能读懂的部分继续。原文永远找得回来。
      if (!keepDamaged(ls, raw)) { problem = "unreadable"; return n ? n.s : blank(); }
      recovered = true;
      if (n) write(n.s); else { try { ls.removeItem(KEY); } catch (e) {} }
      return n ? n.s : blank();
    }
    var old; try { old = ls.getItem(V1_KEY); } catch (e) { problem = "unreadable"; return blank(); }   // v1 读不出：不写，免得新档案遮住旧历史
    if (old) {
      var m = null; try { m = JSON.parse(old); } catch (e) {}
      if (plainObj(m) && m.v === 1) { var s = normalize(m).s; if (write(s).ok) return s; problem = "unreadable"; return s; }
      recovered = true;   // v1 坏了：v1 原文本来就保留着，不动它
    }
    return blank();
  }
  /* 原文按内容另存：同一份坏数据只存一次；不同内容即使哈希相同也不会互相覆盖 */
  function keepDamaged(ls, raw) {
    var a = 2166136261, b = 5381;
    for (var i = 0; i < raw.length; i++) { var c = raw.charCodeAt(i); a ^= c; a = Math.imul(a, 16777619); b = (Math.imul(b, 33) ^ c) | 0; }
    var base = BAD_PREFIX + (a >>> 0).toString(36) + (b >>> 0).toString(36) + "_" + raw.length;
    try {
      for (var n = 0; n < 50; n++) {
        var k = n ? base + "_" + n : base, cur = ls.getItem(k);
        if (cur === raw) return true;
        if (cur == null) { ls.setItem(k, raw); return ls.getItem(k) === raw; }
      }
    } catch (e) {}
    return false;
  }
  function write(s) {
    var ls = store();
    if (!ls) return { ok: false, err: "unavailable" };
    if (problem === "unreadable") return { ok: false, err: "unreadable" };   // 读不出来时绝不写，避免覆盖
    try { ls.setItem(KEY, JSON.stringify(s)); return { ok: true }; }
    catch (e) { return { ok: false, err: /quota/i.test((e && (e.name + " " + e.message)) || "") ? "quota" : "unavailable" }; }
  }
  function emit(res) {
    try { root.dispatchEvent(new CustomEvent("portraitchange", { detail: res })); } catch (e) {}
    if (res && !res.ok && api.autoToast) toast(res.err);
  }
  function commit(mutate) {
    var s = read();
    if (problem) { var r0 = { ok: false, err: problem }; emit(r0); return r0; }
    var changed = mutate(s);
    if (!changed) return { ok: true, changed: false };
    var res = write(s); res.changed = res.ok; emit(res); return res;
  }

  function record(kind, data) {
    if (!SCHEMA.hasOwnProperty(kind)) { try { console.error("[portrait] unknown record kind " + kind); } catch (e) {} return { ok: false, err: "invalid" }; }
    var d = SCHEMA[kind](data);
    if (!d) { try { root.console && console.error("[portrait] invalid " + kind + " record — page passed data the schema rejects"); } catch (e) {} return { ok: false, err: "invalid" }; }
    return commit(function (s) {
      var now = Date.now();
      if (kind === "mbti" || kind === "attach") return addResult(s, kind, d, now);
      if (kind === "tarot-daily") return addDraw(s, "d" + day(), now, [d]);
      if (kind === "tarot-reading") return addDraw(s, "r" + d.ts, now, d.cards, d.q, d.tp);
      pushLog(s, { k: "radio", at: now, d: d }); return true;
    });
  }
  function mood(date, m) {
    var k = date || day(); if (!realDate(k)) return { ok: false, err: "invalid" };
    if (m && m.v != null && !cleanMood(m)) return { ok: false, err: "invalid" };
    return commit(function (s) {
      if (!m || m.v == null) { if (!s.profile.mood[k]) return false; delete s.profile.mood[k]; return true; }
      var c = cleanMood({ v: m.v, tags: m.tags, at: Date.now() }), o = s.profile.mood[k];
      if (o && o.v === c.v && o.tags.join() === c.tags.join()) return false;
      s.profile.mood[k] = c; return true;
    });
  }
  function note(date, text) {
    var k = date || day(); if (!realDate(k)) return { ok: false, err: "invalid" };
    return commit(function (s) {
      var c = cleanNote(text), o = s.profile.notes[k];
      if (c === null) { if (o == null) return false; delete s.profile.notes[k]; return true; }
      if (o === c) return false;
      s.profile.notes[k] = c; return true;
    });
  }

  /* ---------- 从事实算出来的视图 ---------- */
  function cards(s) {
    var out = {};
    Object.keys(s.profile.draws).forEach(function (id) {
      var w = s.profile.draws[id];
      w.c.forEach(function (x) {
        var e = out[x[0]] || (out[x[0]] = { n: 0, rev: 0, first: w.at, last: w.at });
        e.n++; e.rev += x[1]; e.first = Math.min(e.first, w.at); e.last = Math.max(e.last, w.at);
      });
    });
    return out;
  }
  function dailyCard(s, k) { var w = s.profile.draws["d" + (k || day())]; return w ? { id: w.c[0][0], rev: !!w.c[0][1], at: w.at } : null; }

  function legacy() {
    var out = { mindCount: 0 }, ls = store(); if (!ls) return out;
    try { var m = JSON.parse(ls.getItem("xj2_saved_results") || "[]"); if (Array.isArray(m)) out.mindCount = m.length; } catch (e) {}
    return out;
  }
  function get() { var s = read(); s.legacy = legacy(); s.cards = cards(s); return s; }
  function latest(kind) {
    var s = read();
    if (kind === "mbti" || kind === "attach") { var l = s.profile[kind]; return l.length ? l[l.length - 1] : null; }
    for (var i = s.log.length - 1; i >= 0; i--) if (s.log[i].k === kind) return s.log[i];
    return null;
  }
  function status() {
    var ls = store(); if (!ls) return "unavailable";
    read(); if (problem) return "unavailable";
    try { ls.setItem("__portrait_probe", "1"); ls.removeItem("__portrait_probe"); } catch (e) { return "unavailable"; }
    return recovered ? "recovered" : "ok";
  }
  function exp() { var s = read(); if (problem) return null; s.app = "amber-portrait"; s.exported = Date.now(); return JSON.stringify(s); }

  function resultBody(r) { var o = {}; Object.keys(r).sort().forEach(function (k) { if (k !== "at") o[k] = r[k]; }); return JSON.stringify(o); }

  /* 导入：整份校验 → 按事实 id 求并集 → 一次写入。并集天然精确：同一次抽牌/答题永远只算一次。 */
  function imp(json) {
    if (typeof json !== "string") return { ok: false, err: "not-json" };
    if (json.length > IMPORT_MAX_CHARS) return { ok: false, err: "too-large" };
    var x; try { x = JSON.parse(json); } catch (e) { return { ok: false, err: "not-json" }; }
    if (!plainObj(x) || (x.v === 1 && !Array.isArray(x.events)) || (x.v === 2 && !plainObj(x.profile)) || (x.v !== 1 && x.v !== 2)) return { ok: false, err: "not-portrait" };
    var inc = normalize(x);
    if (!inc.stats.kept && inc.stats.dropped) return { ok: false, err: "empty", dropped: inc.stats.dropped };   // 全是读不懂的内容
    var cur = read(), before = JSON.stringify(cur), conflicts = 0, P = cur.profile, Q = inc.s.profile;
    ["mbti", "attach"].forEach(function (k) {
      Q[k].forEach(function (r) {
        var mine = null; P[k].forEach(function (y) { if (y.id === r.id) mine = y; });
        if (!mine) P[k].push(r);
        else if (resultBody(mine) !== resultBody(r)) conflicts++;   // 同一次答题、结果却不同：保留本机，并告诉用户（写入时间不算）
      });
      P[k].sort(byAt);
    });
    Object.keys(Q.draws).forEach(function (id) {
      if (!P.draws[id]) P.draws[id] = Q.draws[id];
      else if (JSON.stringify(P.draws[id].c) !== JSON.stringify(Q.draws[id].c)) conflicts++;
    });
    ["mood", "notes"].forEach(function (f) {
      Object.keys(Q[f]).forEach(function (k) {
        if (P[f][k] == null) P[f][k] = Q[f][k];
        else if (JSON.stringify(P[f][k].v !== undefined ? [P[f][k].v, P[f][k].tags] : P[f][k]) !== JSON.stringify(Q[f][k].v !== undefined ? [Q[f][k].v, Q[f][k].tags] : Q[f][k])) conflicts++;
      });
    });
    var seen = {}; cur.log.forEach(function (e) { seen[e.at + "|" + e.d.f] = 1; });
    inc.s.log.forEach(function (e) { if (!seen[e.at + "|" + e.d.f]) pushLog(cur, e); });
    // 流水只留最近 LOG_MAX 条：备份里更早的听歌记录放不进来，要如实告诉用户
    var kept = {}; cur.log.forEach(function (e) { kept[e.at + "|" + e.d.f] = 1; });
    var expired = inc.s.log.filter(function (e) { return !kept[e.at + "|" + e.d.f]; }).length;
    cur.since = Math.min(cur.since, inc.s.since);
    var res = JSON.stringify(cur) === before ? { ok: true, changed: false } : write(cur);
    if (res.ok && res.changed !== false) res.changed = true;
    res.kept = inc.stats.kept; res.dropped = inc.stats.dropped; res.conflicts = conflicts; res.expired = expired;
    if (res.changed || !res.ok) emit(res);
    return res;
  }

  /* 清空：只清画像，不碰各测试自己的数据；逐个回读确认，部分成功也如实报告 */
  /* 列出所有键；列不出来时返回 null（清空就不能说成功） */
  function allKeys(ls) {
    try {
      if (typeof ls.length === "number" && typeof ls.key === "function") { var out = []; for (var i = 0; i < ls.length; i++) out.push(ls.key(i)); return out; }
      if (ls.m) return Array.from(ls.m.keys());
    } catch (e) {}
    return null;
  }
  function clear() {
    var ls = store(); if (!ls) return { ok: false, err: "unavailable" };
    var all = allKeys(ls);
    if (!all) { var rb = { ok: false, err: "blocked" }; emit(rb); return rb; }
    var keys = [KEY, V1_KEY].concat(all.filter(function (k) { return k && k.indexOf(BAD_PREFIX) === 0; }));
    var had = keys.filter(function (k) { try { return ls.getItem(k) != null; } catch (e) { return true; } });
    had.forEach(function (k) { try { ls.removeItem(k); } catch (e) {} });
    var left = had.filter(function (k) { try { return ls.getItem(k) != null; } catch (e) { return true; } });
    var res = !left.length ? { ok: true, changed: true } : { ok: false, err: left.length < had.length ? "partial" : "blocked" };
    emit(res); return res;
  }

  function name(kind, id, lang) {
    var N = root.PORTRAIT_NAMES || {}, t = N[kind] && N[kind][id];
    if (!t) return id;
    return lang === "en" ? t[1] : t[0];
  }

  /* 自动提示：没有自己处理失败的页面（测试页、塔罗）也不会静默失败 */
  function toast(err) {
    var d = root.document; if (!d || !d.body) return;
    var en = (d.documentElement.lang || "").indexOf("en") === 0;
    var msg = err === "quota" ? (en ? "Your portrait couldn't be updated: storage on this device is full." : "没能存进你的画像：这台设备的存储满了。")
      : (en ? "Your portrait couldn't be updated: this browser isn't allowing saves (private mode?)." : "没能存进你的画像：这个浏览器现在不允许保存（可能是无痕模式）。");
    var el = d.getElementById("portrait-toast");
    if (!el) {
      el = d.createElement("div"); el.id = "portrait-toast"; el.setAttribute("role", "status");
      el.style.cssText = "position:fixed;left:50%;bottom:calc(16px + env(safe-area-inset-bottom));transform:translateX(-50%);max-width:min(92vw,420px);padding:10px 14px;background:#1c1a18;color:#ece6dc;border:1px solid rgba(214,140,108,.6);font:13px/1.5 -apple-system,BlinkMacSystemFont,sans-serif;z-index:2147483647;border-radius:2px";
      d.body.appendChild(el);
    }
    el.textContent = msg; clearTimeout(el._t); el._t = setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 6000);
  }

  // 隐私友好的计数：只发事件名，不发任何内容。调用方只在状态真的改变后调用。
  function ev(cat, nm) { try { (root._hmt = root._hmt || []).push(["_trackEvent", cat, nm]); } catch (e) {} }

  var api = { record: record, mood: mood, note: note, get: get, latest: latest, status: status, name: name, dailyCard: function (k) { return dailyCard(read(), k); },
    day: day, "export": exp, "import": imp, clear: clear, ev: ev, autoToast: true, KEY: KEY, V1_KEY: V1_KEY, BAD_PREFIX: BAD_PREFIX,
    _: { normalize: normalize, SCHEMA: SCHEMA, LOG_MAX: LOG_MAX, TAGS: TAGS, RE: RE, realDate: realDate, cards: cards } };
  root.Portrait = api;
})(typeof window !== "undefined" ? window : globalThis);
