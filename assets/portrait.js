/*!
 * Portrait · amber319.com 的本地个人档案（My Portrait 的数据层）
 * 原则：只存在这台设备的浏览器里；不上传、不注册；用户可导出、导入、一键清空。
 * 各产品只写“结果摘要”，从不写答题内容、塔罗问题或自由文字以外的敏感细节。
 *
 *   Portrait.record(kind, data)   记一条：kind = mbti | attach | tarot-daily | tarot-reading | radio
 *   Portrait.mood(date, {v, tags})  记心情（v = 1..5）；date 省略为今天；v 为 null 时删除当天
 *   Portrait.note(date, text)      今日一问的回答（只存本地）
 *   Portrait.get()                 读取整份档案（含旧版产品数据的只读汇总）
 *   Portrait.export() / Portrait.import(json) / Portrait.clear()
 */
(function (w) {
  "use strict";
  var KEY = "amber_portrait_v1", MAX_EVENTS = 600;

  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function day(d) { d = d || new Date(); return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function blank() { return { v: 1, since: Date.now(), events: [], mood: {}, notes: {} }; }
  function read() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY) || "null");
      if (s && s.v === 1 && Array.isArray(s.events)) { s.mood = s.mood || {}; s.notes = s.notes || {}; return s; }
    } catch (e) {}
    return blank();
  }
  function write(s) {
    if (s.events.length > MAX_EVENTS) s.events = s.events.slice(-MAX_EVENTS);
    try { localStorage.setItem(KEY, JSON.stringify(s)); return true; } catch (e) { return false; }
  }
  function emit() { try { w.dispatchEvent(new CustomEvent("portraitchange")); } catch (e) {} }

  var ALLOWED = { "mbti": 1, "attach": 1, "tarot-daily": 1, "tarot-reading": 1, "radio": 1 };

  function record(kind, data) {
    if (!ALLOWED[kind]) return false;
    var s = read(), t = Date.now(), last = null;
    for (var i = s.events.length - 1; i >= 0; i--) if (s.events[i].k === kind) { last = s.events[i]; break; }
    // 同一天同一结果只记一次（例如反复打开报告、刷新页面）
    if (last && day(new Date(last.t)) === day(new Date(t)) && JSON.stringify(last.d) === JSON.stringify(data)) return true;
    s.events.push({ k: kind, t: t, d: data });
    var ok = write(s); emit(); return ok;
  }
  function mood(date, m) {
    var s = read(), k = date || day();
    if (!m || m.v == null) delete s.mood[k];
    else s.mood[k] = { v: Math.max(1, Math.min(5, m.v | 0)), tags: (m.tags || []).slice(0, 6), t: Date.now() };
    var ok = write(s); emit(); return ok;
  }
  function note(date, text) {
    var s = read(), k = date || day();
    text = String(text || "").slice(0, 600);
    if (!text.trim()) delete s.notes[k]; else s.notes[k] = text;
    var ok = write(s); emit(); return ok;
  }

  // 旧产品数据：只读汇总，不复制（心境自评只取份数和日期，不在档案里展示分数）
  function legacy() {
    var out = { mindCount: 0, mindDates: [], tarotDailyToday: false };
    try {
      var m = JSON.parse(localStorage.getItem("xj2_saved_results") || "[]");
      if (Array.isArray(m)) { out.mindCount = m.length; out.mindDates = m.map(function (x) { return x && x.date; }).filter(Boolean); }
    } catch (e) {}
    try { out.tarotDailyToday = localStorage.getItem("nocturne_daily") === day(); } catch (e) {}
    return out;
  }

  function get() { var s = read(); s.legacy = legacy(); return s; }
  function latest(kind) { var e = read().events; for (var i = e.length - 1; i >= 0; i--) if (e[i].k === kind) return e[i]; return null; }
  function exp() { var s = read(); s.exported = new Date().toISOString(); return JSON.stringify(s, null, 1); }
  function imp(json) {
    var x; try { x = JSON.parse(json); } catch (e) { return false; }
    if (!x || x.v !== 1 || !Array.isArray(x.events)) return false;
    var s = read(), seen = {};
    s.events.concat(x.events).forEach(function (e) { if (e && ALLOWED[e.k] && e.t) seen[e.k + "|" + e.t] = e; });
    s.events = Object.keys(seen).map(function (k) { return seen[k]; }).sort(function (a, b) { return a.t - b.t; });
    Object.keys(x.mood || {}).forEach(function (k) { if (!s.mood[k]) s.mood[k] = x.mood[k]; });
    Object.keys(x.notes || {}).forEach(function (k) { if (!s.notes[k]) s.notes[k] = String(x.notes[k]).slice(0, 600); });
    if (x.since && x.since < s.since) s.since = x.since;
    var ok = write(s); emit(); return ok;
  }
  function clear() { try { localStorage.removeItem(KEY); } catch (e) {} emit(); return true; }

  // 隐私友好的计数：只发事件名，不发任何内容
  function ev(cat, name) { try { (w._hmt = w._hmt || []).push(["_trackEvent", cat, name]); } catch (e) {} }

  w.Portrait = { record: record, mood: mood, note: note, get: get, latest: latest, day: day,
    "export": exp, "import": imp, clear: clear, ev: ev, KEY: KEY };
})(window);
