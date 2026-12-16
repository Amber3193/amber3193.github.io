/*! 计数 · 全站共用的「只数总数」
 * 发到百度统计的只有固定的词：测试名、结果名、第几题、话题类别、牌阵名、歌名、性别（自愿点的）。
 * 不发：每一题选了什么、塔罗问题原文、名字、心情、网址里的内容。心境自评不发结果。
 * 打开过 ?me=1 的设备不装百度脚本，所以这里推进去的也不会发出。
 * 百度后台：访问分析 → 事件分析，按「类别 / 操作 / 标签」看。 */
(function (w, d) {
  "use strict";
  var frame = null;
  function push(a, b, c) {
    if (frame) { try { frame.contentWindow.postMessage({ t: "amber-count", a: a, b: b, c: c }, "*"); } catch (e) {} return; }
    try { (w._hmt = w._hmt || []).push(["_trackEvent", a, b, c]); } catch (e) {}
  }
  /* 双人页专用：网址 # 后面有两个人选的词，所以统计放进沙盒 iframe，它读不到这一页的网址和内容 */
  function box(src) {
    try { var q = location.search; if (/[?&]me=1(&|$)/.test(q)) localStorage.setItem("amber_me", "1"); if (/[?&]me=0(&|$)/.test(q)) localStorage.removeItem("amber_me"); } catch (e) {}
    var f = d.createElement("iframe"); frame = f; try { if (localStorage.getItem("amber_me") === "1") return; } catch (e) {}
    f.src = src; f.setAttribute("sandbox", "allow-scripts"); f.setAttribute("aria-hidden", "true"); f.tabIndex = -1;
    f.style.cssText = "position:absolute;width:0;height:0;border:0;visibility:hidden"; d.body.appendChild(f);
  }
  /* 做到第几题：12 题以内每题都数，更长的每 5 题数一次。run 是这一次答题的记录，返回上一题再答不重复数 */
  function step(test, n, total, run) {
    if (!(n > (run.mx || 0))) return; run.mx = n;
    if (total <= 12 || n % 5 === 0 || n === total) push("做到第几题", test, "第" + (n < 10 ? "0" : "") + n + "题");
  }
  function result(test, name) { if (name) push("测试结果", test, String(name)); }

  /* 自愿点的一行：「你是 女生 / 男生 / 不说」。点过一次，这台设备以后都不再出现 */
  var KEY = "amber_who";
  var TX = { zh: ["你是", "女生", "男生", "不说", "谢谢"], en: ["You are", "Female", "Male", "Skip", "Thank you"] }, VAL = [0, "女生", "男生", "不说"];
  function lang() { return w.I18N && w.I18N.lang === "en" ? "en" : "zh"; }
  function seen() { try { return !!localStorage.getItem(KEY); } catch (e) { return false; } }
  function who(after, test) {
    var old = d.querySelector(".who"); if (old) old.remove(); if (!after || seen()) return;
    var b = d.createElement("div"), s = d.createElement("span"), ks = []; b.className = "who"; b.setAttribute("role", "group"); b.appendChild(s);
    b.style.cssText = "display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:4px 6px;margin:18px 0 6px;font-size:13.5px;line-height:1.4;opacity:.82";
    [1, 2, 3].forEach(function (i) { var k = d.createElement("button"); k.type = "button"; k.style.cssText = "all:unset;box-sizing:border-box;cursor:pointer;min-height:44px;min-width:44px;padding:0 10px;display:inline-flex;align-items:center;justify-content:center;text-decoration:underline;text-underline-offset:5px;text-decoration-thickness:1px";
      k.onfocus = function () { if (k.matches(":focus-visible")) k.style.outline = "1px solid currentColor"; }; k.onblur = function () { k.style.outline = ""; };
      k.onclick = function () { try { localStorage.setItem(KEY, "1"); } catch (e) {} push("访客性别", VAL[i], test); b.textContent = TX[lang()][4]; b.style.minHeight = "44px"; }; ks.push(k); b.appendChild(k); });
    function tx() { if (!ks[0].isConnected && b.isConnected) return; var t = TX[lang()]; s.textContent = t[0]; b.setAttribute("aria-label", t[0]); ks.forEach(function (k, i) { k.textContent = t[i + 1]; }); } tx();
    d.addEventListener("langchange", tx); after.parentNode.insertBefore(b, after.nextSibling);
  }
  w.Count = { ev: push, step: step, result: result, who: who, box: box };
})(window, document);
