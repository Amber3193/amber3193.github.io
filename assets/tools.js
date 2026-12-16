/*! 小工具三页共用：复制、提示条、细线画、统计（只统计打开次数，不含任何输入内容） */
(function (w, d) {
  "use strict";
  var T = w.Tools = {}, tm;
  T.toast = function (s) { var t = d.getElementById("toast"); if (!t) { t = d.createElement("div"); t.id = "toast"; t.setAttribute("role", "status"); d.body.appendChild(t); } t.textContent = s; void t.offsetWidth; t.classList.add("on"); clearTimeout(tm); tm = setTimeout(function () { t.classList.remove("on"); }, 1800); };
  T.copy = function (s, ok) {
    function old() { var a = d.createElement("textarea"); a.value = s; a.setAttribute("readonly", ""); a.style.cssText = "position:fixed;top:0;left:-999px;font-size:16px"; d.body.appendChild(a); a.select(); a.setSelectionRange(0, s.length); var r = false; try { r = d.execCommand("copy"); } catch (e) {} a.remove(); return r; }
    function done(r) { T.toast(r ? (ok || I18N.pick({ zh: "已复制", en: "Copied" })) : I18N.pick({ zh: "没复制成功，长按文字可以手动复制", en: "Couldn't copy. Long-press the text instead" })); }
    if (navigator.clipboard && w.isSecureContext) navigator.clipboard.writeText(s).then(function () { done(true); }, function () { done(old()); }); else done(old());
  };
  T.load = function (k) { try { return JSON.parse(localStorage.getItem(k) || "null"); } catch (e) { return null; } };
  T.save = function (k, v) { try { localStorage.setItem(k, JSON.stringify(v)); return true; } catch (e) { return false; } };
  /* 标题后的细线画：cue = 一口气的声波；say = 两段话来回；kit = 一叠纸被翻开 */
  T.art = function (kind) {
    var cv = d.getElementById("art"); if (!cv) return; var c = cv.getContext("2d"), W, H, t0 = performance.now(), G = "154,116,68", I = "31,28,25";
    function size() { var r = Math.min(devicePixelRatio || 1, 2); W = cv.clientWidth; H = cv.clientHeight; cv.width = W * r; cv.height = H * r; c.setTransform(r, 0, 0, r, 0, 0); }
    var P = {
      cue: function (t) { var x0 = W * .42, L = W * .62, k, j; for (k = 0; k < 22; k++) { c.strokeStyle = "rgba(" + (k % 7 === 3 ? G + ",.55" : I + "," + (.15 - .004 * k)) + ")"; c.beginPath(); for (j = 0; j <= 120; j++) { var u = j / 120, env = Math.pow(Math.sin(Math.PI * Math.min(1, u * 1.04)), 1.6) * (.45 + .55 * Math.sin(u * 9.4 + .6) * Math.sin(u * 9.4 + .6)), y = 96 + (k - 11) * env * 6.2 + Math.sin(u * 5 + t * .35 + k * .09) * 3; j ? c.lineTo(x0 + u * L, y) : c.moveTo(x0, y); } c.stroke(); } },
      say: function (t) { var cx = W > 760 ? W * .66 : W * .8, k, s; for (s = 0; s < 2; s++) for (k = 0; k < 13; k++) { var r = 22 + k * 5.4, x = cx + (s ? 46 : -34), y = 92 + (s ? 34 : -8), a = s ? -.5 : 2.5; c.strokeStyle = "rgba(" + (s ? G + "," + (.6 - k * .034) : I + "," + (.17 - k * .008)) + ")"; c.beginPath(); c.ellipse(x, y, r * 1.28, r * .86, .06 * Math.sin(t * .3 + s), a + k * .035, a + k * .035 + 5.55); c.stroke(); } },
      kit: function (t) { var cx = W > 760 ? W * .68 : W * .82, k; for (k = 0; k < 17; k++) { c.save(); c.translate(cx, 150); c.rotate((k - 8) * .058 + .012 * Math.sin(t * .4 + k * .3)); c.strokeStyle = "rgba(" + (k === 11 ? G + ",.7" : I + "," + (.09 + .006 * k)) + ")"; c.strokeRect(-32, -128, 64, 92); if (k === 11) for (var j = 0; j < 6; j++) { c.beginPath(); c.moveTo(-22, -112 + j * 11); c.lineTo(j === 5 ? 2 : 22, -112 + j * 11); c.stroke(); } c.restore(); } }
    };
    function draw(t) { c.clearRect(0, 0, W, H); c.lineWidth = .7; P[kind](t); }
    size(); addEventListener("resize", function () { size(); draw(6); });
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { draw(6); return; }
    (function loop(n) { if (scrollY < 420 && !d.hidden) draw((n - t0) / 1000); requestAnimationFrame(loop); })(t0);
  };
  if (/(^|\.)amber319\.com$/.test(location.hostname)) { var off = false; try { var q = location.search; if (/[?&]me=1(&|$)/.test(q)) localStorage.setItem("amber_me", "1"); if (/[?&]me=0(&|$)/.test(q)) localStorage.removeItem("amber_me"); off = localStorage.getItem("amber_me") === "1"; } catch (e) {} if (!off) { w._hmt = w._hmt || []; var h = d.createElement("script"); h.src = "https://hm.baidu.com/hm.js?9387b5eb6ae265e030af4c2337022430"; d.head.appendChild(h); } }
})(window, document);
