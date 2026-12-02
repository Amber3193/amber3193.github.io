/*! amber319.com · 全站「进出口」（每个作品风格各不相同，这里只管怎么进、怎么出）
 *
 * 页面里放两种占位，本文件负责填内容：
 *   <a data-site-back href="/"></a>        → 「← Amber 的个人网站」
 *   <div data-site-more style="…"></div>   → 页尾唯一出口：「回到 / Amber 的个人网站 →」
 * 不带任何颜色和字体：一律继承所在页面（color:inherit、透明度、半透明灰线），
 * 所以放进奶油色、粉色、深蓝或白墙页面都跟着那一页的风格走。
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
    zh: { back: "← Amber 的个人网站", more: "回到", all: "Amber 的个人网站" },
    en: { back: "← Amber's site", more: "Back to", all: "Amber's site" }
  };
  var ROW = "display:flex;justify-content:space-between;align-items:baseline;gap:12px;padding:13px 0;border-top:1px solid rgba(127,127,127,.28);color:inherit;text-decoration:none";

  function lang() { return /^en/i.test(document.documentElement.getAttribute("lang") || "") ? "en" : "zh"; }
  function here() { var p = location.pathname.replace(/index\.html$/, ""); return p.replace(/^\/en\//, "/"); }
  function el(tag, style, text) { var e = document.createElement(tag); if (style) e.setAttribute("style", style); if (text != null) e.textContent = text; return e; }

  /* 页尾只留一个出口：像书的版权页那样居中收尾——一道短线、一行小字、一行站名 */
  function fillMore(box, L) {
    box.textContent = "";
    var a = el("a", "display:flex;flex-direction:column;align-items:center;gap:12px;padding:28px 0 8px;color:inherit;text-decoration:none;text-align:center");
    a.href = "/";
    a.appendChild(el("span", "display:block;width:28px;height:1px;background:currentColor;opacity:.35"));
    a.appendChild(el("span", "font-size:11px;letter-spacing:.32em;opacity:.5;text-transform:uppercase", T[L].more));
    var name = el("span", "font-size:21px;font-weight:300;letter-spacing:" + (L === "en" ? ".04em" : ".14em") + ";line-height:1.3", T[L].all);
    name.appendChild(el("span", "display:inline-block;margin-left:.6em;opacity:.55;letter-spacing:0;transition:transform .3s", "→"));
    a.appendChild(name);
    box.appendChild(a);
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
