/*!
 * Amber 站点统一国际化（i18n）模块 · amber319.com
 * 沿用夜曲塔罗已验证的规则：?lang= 参数 > 用户手动选择（本地记住）> 浏览器语言 > 英文
 * 新增语言（如韩语 ko）：SUPPORTED 加一项，再为各页面 I18N.add("ko", {...})；缺的词条自动回落到中文原文并在控制台提示
 *
 * 用法：
 *   静态文字   <h2 data-i18n="home.tests">测试</h2>        HTML 里写的中文就是中文原文，不必再写进中文字典
 *   含标签文字 <p data-i18n-html="home.intro">…</p>
 *   属性       <input data-i18n-attr="placeholder:q.ph;aria-label:q.aria">
 *   脚本里     I18N.t("key", {n: 3})   字典值可以是字符串（支持 {n} 占位）或函数
 *              I18N.pick({zh: "…", en: "…"})  数据里的一次性短句
 *   切换按钮   <button data-i18n-switch></button>
 *   监听       document.addEventListener("langchange", e => rerender())
 */
(function (w, d) {
  "use strict";

  // Load site-wide, privacy-limited analytics and browser error monitoring.
  var obs = d.createElement("script");
  obs.src = "/assets/observability.js?v=1";
  obs.async = true;
  (d.head || d.documentElement).appendChild(obs);
  var SUPPORTED = ["zh", "en"];            // 以后加韩语：["zh", "en", "ko"]
  var NAMES = { zh: "中文", en: "English", ko: "한국어" };
  var HTML_LANG = { zh: "zh-CN", en: "en", ko: "ko" };
  var KEY = "amber_lang";
  var LEGACY = ["nocturne_lang"];          // 塔罗旧键，双向同步

  function norm(v) {
    v = String(v || "").toLowerCase();
    for (var i = 0; i < SUPPORTED.length; i++) if (v === SUPPORTED[i] || v.indexOf(SUPPORTED[i] + "-") === 0) return SUPPORTED[i];
    return null;
  }
  function getS(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function setS(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }

  function detect() {
    var p = null; try { p = norm(new URLSearchParams(location.search).get("lang")); } catch (e) {}
    if (p) { try { sessionStorage.setItem(KEY, p); } catch (e) {} return p; }   // 链接里指定的语言只在这次访问内有效
    var s = norm(getS(KEY));                                                      // 用户手动选过的：长期记住
    if (s) return s;
    try { s = norm(sessionStorage.getItem(KEY)); } catch (e) {}
    if (s) return s;
    for (var i = 0; i < LEGACY.length; i++) { s = norm(getS(LEGACY[i])); if (s) return s; }
    var navs = (navigator.languages && navigator.languages.length) ? navigator.languages : [navigator.language || ""];
    for (var j = 0; j < navs.length; j++) { var n = norm(navs[j]); if (n) return n; }
    return "en";   // 浏览器既不是中文也不是英文（日语、法语等）→ 给英文
  }

  var lang = detect();
  var dict = {};
  var original = new WeakMap();            // 元素的中文原文缓存
  d.documentElement.lang = HTML_LANG[lang] || lang;
  if (lang !== "zh") d.documentElement.classList.add("i18n-pending");

  function fmt(v, vars) {
    if (typeof v === "function") return v(vars || {});
    if (typeof v !== "string" || !vars) return v;
    return v.replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }
  function has(key, l) { l = l || lang; return !!dict[l] && Object.prototype.hasOwnProperty.call(dict[l], key); }
  function warn(key) { if (lang !== "zh" && w.console) console.warn("[i18n] missing " + lang + ": " + key); }
  function t(key, vars) {
    if (has(key)) return fmt(dict[lang][key], vars);
    warn(key);
    if (has(key, "zh")) return fmt(dict.zh[key], vars);
    if (has(key, "en")) return fmt(dict.en[key], vars);
    return key;
  }
  function pick(o) { if (!o || typeof o !== "object") return o; return o[lang] != null ? o[lang] : (o.zh != null ? o.zh : o.en); }

  function orig(el, slot, cur) {
    var m = original.get(el); if (!m) { m = {}; original.set(el, m); }
    if (!(slot in m)) m[slot] = cur;
    return m[slot];
  }
  function val(key, zhOriginal) {   // 有当前语言词条就用；没有就用中文原文
    if (has(key)) return t(key);
    if (lang !== "zh") warn(key);
    return zhOriginal;
  }
  function apply(root) {
    root = root || d;
    var els, i, el;
    els = root.querySelectorAll("[data-i18n]");
    for (i = 0; i < els.length; i++) { el = els[i]; el.textContent = val(el.getAttribute("data-i18n"), orig(el, "text", el.textContent)); }
    els = root.querySelectorAll("[data-i18n-html]");
    for (i = 0; i < els.length; i++) { el = els[i]; el.innerHTML = val(el.getAttribute("data-i18n-html"), orig(el, "html", el.innerHTML)); }
    els = root.querySelectorAll("[data-i18n-attr]");
    for (i = 0; i < els.length; i++) {
      el = els[i];
      el.getAttribute("data-i18n-attr").split(";").forEach(function (pair) {
        var p = pair.split(":"); if (p.length < 2) return;
        var a = p[0].trim(), key = p.slice(1).join(":").trim();
        el.setAttribute(a, val(key, orig(el, "@" + a, el.getAttribute(a))));
      });
    }
    els = root.querySelectorAll("[data-i18n-switch]");
    for (i = 0; i < els.length; i++) renderSwitch(els[i]);
    autoWalk(root === d ? d.querySelectorAll("[data-i18n-auto]") : [root]);
  }

  /* ---------- 短语表模式：中文原文就是键（适合大段中文写在 HTML/脚本里的页面） ----------
   * I18N.phrases("en", {"中文原文": "English"})
   * 页面里给根元素加 data-i18n-auto，apply 时会把其中「整段等于原文」的文字节点和属性换掉
   * 脚本里用 I18N.tp("中文原文") 取当前语言 */
  var phr = {};
  var textOrig = new WeakMap();
  function phrases(l, map) { phr[l] = phr[l] || {}; for (var k in map) if (Object.prototype.hasOwnProperty.call(map, k)) phr[l][k] = map[k]; }
  function tp(s) {
    if (lang === "zh" || s == null) return s;
    var m = phr[lang];
    if (m && Object.prototype.hasOwnProperty.call(m, s)) return m[s];
    if (/[\u3400-\u9fff]/.test(s)) warn("phrase: " + String(s).slice(0, 40));
    return s;
  }
  function tpTrim(s) {   // 保留前后空白，只换中间
    var mm = /^(\s*)([\s\S]*?)(\s*)$/.exec(s);
    if (!mm[2]) return s;
    var m = phr[lang];
    if (m && Object.prototype.hasOwnProperty.call(m, mm[2])) return mm[1] + m[mm[2]] + mm[3];
    if (m && Object.prototype.hasOwnProperty.call(m, s)) return m[s];
    if (lang !== "zh" && /[\u3400-\u9fff]/.test(s)) warn("phrase: " + mm[2].slice(0, 40));
    return s;
  }
  var ATTRS = ["placeholder", "aria-label", "title", "alt"];
  function autoWalk(roots) {
    for (var r = 0; r < roots.length; r++) {
      var root = roots[r]; if (!root) continue;
      var tw = d.createTreeWalker(root, NodeFilter.SHOW_TEXT, null), n;
      while ((n = tw.nextNode())) {
        var p = n.parentNode; if (!p || p.nodeName === "SCRIPT" || p.nodeName === "STYLE") continue;
        if (p.closest && p.closest("[data-i18n],[data-i18n-html],[data-i18n-skip],[data-i18n-switch]")) continue;
        var o = textOrig.get(n);
        if (o === undefined) { if (!/[\u3400-\u9fff]/.test(n.nodeValue)) continue; o = n.nodeValue; textOrig.set(n, o); }
        var v = lang === "zh" ? o : tpTrim(o);
        if (n.nodeValue !== v) n.nodeValue = v;
      }
      var els = root.querySelectorAll("[" + ATTRS.join("],[") + "]");
      for (var i = 0; i < els.length; i++) {
        var el = els[i]; if (el.closest("[data-i18n-attr],[data-i18n-skip],[data-i18n-switch]")) continue;
        for (var j = 0; j < ATTRS.length; j++) {
          var a = ATTRS[j], cur = el.getAttribute(a); if (cur == null) continue;
          var oo = orig(el, "@@" + a, cur);
          if (!/[\u3400-\u9fff]/.test(oo)) { if (cur !== oo) orig(el, "@@" + a, cur); continue; }
          el.setAttribute(a, lang === "zh" ? oo : tpTrim(oo));
        }
      }
    }
    var tt = d.querySelector("title[data-i18n-auto], html[data-i18n-auto] title");
    if (tt) { if (!textOrig.has(tt)) textOrig.set(tt, d.title); d.title = lang === "zh" ? textOrig.get(tt) : tpTrim(textOrig.get(tt)); }
  }

  function nextLang() { var i = SUPPORTED.indexOf(lang); return SUPPORTED[(i + 1) % SUPPORTED.length]; }
  function renderSwitch(el) {
    if (!el.__i18n) {
      el.__i18n = true;
      if (el.tagName === "BUTTON" && !el.getAttribute("type")) el.setAttribute("type", "button");
      el.addEventListener("click", function (e) { e.preventDefault(); setLang(nextLang()); });
    }
    var n = nextLang();
    el.textContent = NAMES[n];
    el.setAttribute("lang", HTML_LANG[n]);
    el.setAttribute("aria-label", lang === "zh" ? "切换到" + NAMES[n] : "Switch to " + NAMES[n]);
  }

  function setLang(l) {
    l = norm(l); if (!l || l === lang) return;
    lang = l;
    setS(KEY, l); LEGACY.forEach(function (k) { setS(k, l); });
    d.documentElement.lang = HTML_LANG[l] || l;
    try {
      var u = new URL(location.href);
      if (u.searchParams.has("lang")) { u.searchParams.set("lang", l); history.replaceState(history.state, "", u); }
    } catch (e) {}
    ev("语言切换", l);
    d.dispatchEvent(new CustomEvent("langchange", { detail: { lang: l } }));   // 先让页面用新语言重画动态内容
    apply();                                                                    // 再统一替换静态文字
  }

  /* 匿名统计（复用现有的百度统计）：只记「哪种语言、哪个页面」，不含任何答题内容或个人信息 */
  function ev(action, label) { try { (w._hmt = w._hmt || []).push(["_trackEvent", action, label, location.pathname.replace(/index\.html$/, "")]); } catch (e) {} }
  function add(l, obj) { dict[l] = dict[l] || {}; for (var k in obj) if (Object.prototype.hasOwnProperty.call(obj, k)) dict[l][k] = obj[k]; }

  function ready() {
    apply();   // 自动识别的结果不写入长期偏好：只有用户手动切换才记住
    ev("语言", lang);
    d.documentElement.classList.remove("i18n-pending");
    d.dispatchEvent(new CustomEvent("langchange", { detail: { lang: lang, initial: true } }));
  }
  try {
    var st = d.createElement("style");
    st.textContent = "html.i18n-pending body{visibility:hidden}" +
      /* 通用悬浮切换按钮：<button class=\"i18n-fab\" data-i18n-switch></button>，颜色跟随页面文字色 */
      ".i18n-fab{position:absolute;z-index:9999;top:calc(10px + env(safe-area-inset-top));right:calc(10px + env(safe-area-inset-right));" +
      "font:500 12px/1 -apple-system,BlinkMacSystemFont,'Helvetica Neue',sans-serif;letter-spacing:.04em;color:inherit;" +
      "background:rgba(127,127,127,.14);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);" +
      "border:1px solid rgba(127,127,127,.32);border-radius:999px;padding:7px 11px;cursor:pointer;opacity:.85}" +
      ".i18n-fab:hover,.i18n-fab:focus-visible{opacity:1}@media print{.i18n-fab{display:none}}";
    (d.head || d.documentElement).appendChild(st);
    setTimeout(function () { d.documentElement.classList.remove("i18n-pending"); }, 1200);
  } catch (e) {}
  if (d.readyState === "loading") d.addEventListener("DOMContentLoaded", ready); else setTimeout(ready, 0);

  w.I18N = {
    get lang() { return lang; },
    get en() { return lang === "en"; },
    supported: SUPPORTED.slice(),
    names: NAMES,
    t: t, pick: pick, add: add, apply: apply, setLang: setLang, has: has,
    phrases: phrases, tp: tp,
    /* 分享用的网址：英文给 /en/ 入口（带英文分享卡片），中文给干净的原网址 */
    shareUrl: function () {
      var path = location.pathname.replace(/index\.html$/, "").replace(/^\/en\//, "/");
      return "https://amber319.com" + (lang === "en" ? "/en" : "") + path;
    }
  };

  /* 全站共用词条：返回首页、「接着玩」作品链接、版权页脚 */
  add("en", {
    "site.back": "← Amber's site",
    "site.more": "Keep exploring",
    "site.mbti": "16 Personalities", "site.mbti.d": "See which personality type fits you these days",
    "site.attach": "Your Love Security Guide", "site.attach.d": "22 questions · about 4 min",
    "site.mind": "Mood Check-in", "site.mind.d": "A look at how you've been. Not a diagnosis.",
    "site.tarot": "Nocturne Tarot", "site.tarot.d": "Draw three cards and hear what they say",
    "site.radio": "Not by the Script Radio", "site.radio.d": "7 tracks",
    "site.all": "Amber's site · All projects",
    "site.rights": "© 2026 Amber · All rights reserved",
    "site.share": "Feel free to share. For commercial use or adaptations, please ask for written permission first."
  });
})(window, document);
