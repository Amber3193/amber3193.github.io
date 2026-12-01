/*! amber319.com · 全站「进出口」（每个作品风格各不相同，这里只管怎么进、怎么出）
 *
 * 页面里放两种占位，本文件负责填内容：
 *   <a data-site-back href="/"></a>        → 「← Amber 的个人网站」
 *   <div data-site-more style="…"></div>   → 「接着玩」：只列测试（不含当前页）+ 「全部作品 →」
 * 不带任何颜色和字体：一律继承所在页面（color:inherit、透明度、半透明灰线），
 * 所以放进奶油色、粉色、深蓝或白墙页面都跟着那一页的风格走。
 * 测试清单只在这里维护：以后加一个新测试，所有页面的「接着玩」一起更新。
 * 语言跟随 <html lang>：页面切换语言时自动换成对应文字。
 */
(function () {
  "use strict";
  var TESTS = [
    { href: "/mbti/", zh: ["16型人格", "看看最近的你是哪一型"], en: ["16 Personalities", "Which type are you lately?"] },
    { href: "/attachment/", zh: ["恋爱安全感说明书", "你在爱里的“出厂设置”"], en: ["Attachment Guide", "Your default settings in love"] },
    { href: "/mind/", zh: ["心境自评", "了解最近的状态，不是诊断"], en: ["Mood Check", "How you have been lately, not a diagnosis"] },
    { href: "/tarot/", zh: ["夜曲塔罗", "抽三张牌，听听牌面怎么说"], en: ["Nocturne Tarot", "Draw three cards and hear what they say"] }
  ];
  var T = {
    zh: { back: "← Amber 的个人网站", more: "接着玩", all: "Amber 的个人网站 · 全部作品" },
    en: { back: "← Amber's site", more: "Keep exploring", all: "Amber's site · all works" }
  };
  var ROW = "display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:13px 0;border-top:1px solid rgba(127,127,127,.28);color:inherit;text-decoration:none";

  function lang() { return /^en/i.test(document.documentElement.getAttribute("lang") || "") ? "en" : "zh"; }
  function here() { var p = location.pathname.replace(/index\.html$/, ""); return p.replace(/^\/en\//, "/"); }
  function el(tag, style, text) { var e = document.createElement(tag); if (style) e.setAttribute("style", style); if (text != null) e.textContent = text; return e; }

  function fillMore(box, L) {
    box.textContent = "";
    box.appendChild(el("p", "font-size:12px;letter-spacing:.16em;opacity:.6;margin:0 0 10px", T[L].more));
    var cur = here();
    TESTS.forEach(function (t) {
      if (cur.indexOf(t.href) === 0) return;                             // 不推荐自己
      var a = el("a", ROW); a.href = t.href;
      var name = el("span", null, t[L][0]);
      name.appendChild(el("span", "opacity:.55;font-size:.85em;margin-left:10px", t[L][1]));
      a.appendChild(name); a.appendChild(el("span", "opacity:.55", "→"));
      box.appendChild(a);
    });
    var all = el("a", "display:flex;justify-content:space-between;padding:13px 0;border-top:1px solid rgba(127,127,127,.28);border-bottom:1px solid rgba(127,127,127,.28);color:inherit;text-decoration:none;font-weight:600");
    all.href = "/";
    all.appendChild(el("span", null, T[L].all)); all.appendChild(el("span", null, "→"));
    box.appendChild(all);
  }

  var shown = null;
  function render() {
    var L = lang();
    if (L === shown) return;
    shown = L;
    var backs = document.querySelectorAll("[data-site-back]");
    for (var i = 0; i < backs.length; i++) backs[i].textContent = T[L].back;
    var mores = document.querySelectorAll("[data-site-more]");
    for (var j = 0; j < mores.length; j++) fillMore(mores[j], L);
  }

  function start() {
    render();
    try { new MutationObserver(render).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] }); } catch (e) {}
    document.addEventListener("langchange", render);
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start); else start();
  window.AmberSite = { tests: TESTS, render: function () { shown = null; render(); } };
})();
