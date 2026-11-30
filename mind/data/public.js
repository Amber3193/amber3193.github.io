/* 公开范围开关（2026-12-01 按 Amber 要求）：
 * 中文界面：20 份全部公开。
 * 非中文界面（英文等，面向海外推广）：下面 10 份授权未确认的量表不展示，只放 10 份。
 * 题目、计分、文案全部保留在 instruments.js / copy.js，没有删除。
 * 某份取得授权后，把它的 id 从 CLOSED_ABROAD 里删掉，英文界面也会出现。 */
(function (root) {
  var CLOSED_ABROAD = {
    mdq:   "版权方发布渠道注明仅限研究/教育、不得商用；未取得许可",
    ocir:  "版权属 Foa，公开部署需书面许可；未取得",
    des2:  "作者仅许可研究/临床用途；网页自测未确认",
    msi:   "未找到作者对网页自测的使用条款",
    npi16: "仅公开供研究使用；网页自测未确认",
    ecrr:  "商业/公开用途需作者许可；未在作者页找到正式条款",
    scoff: "使用条款未核验",
    audit: "WHO 对公开展示的具体条款未核实",
    pss10: "官方页面要求经 MAPI ePROVIDE 提交使用申请；尚未申请",
    sias:  "「公有领域」说法只来自二手机构页面，未见作者或出版方声明"
  };
  var A = root.Analysis;
  if (!A || !A.ORDER) return;
  var FULL = A.ORDER.slice();
  function apply(lang) {
    var list = FULL.filter(function (id) { return lang === "zh" || !CLOSED_ABROAD[id]; });
    A.ORDER.length = 0;
    Array.prototype.push.apply(A.ORDER, list);   // 原地改，app.js 拿到的引用不变
    var closed = {};
    if (lang !== "zh") for (var k in CLOSED_ABROAD) closed[k] = CLOSED_ABROAD[k];
    root.MIND_CLOSED = closed;
  }
  apply(root.I18N ? root.I18N.lang : "zh");
  if (root.document) root.document.addEventListener("langchange", function (e) { apply(e.detail && e.detail.lang); if (!(e.detail && e.detail.initial) && root.App && root.App.refresh) root.App.refresh(); });
})(this);
