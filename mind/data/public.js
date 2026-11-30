/* 公开范围开关（2026-12-01）。
 * 下面这些量表的使用授权「需要许可但未取得 / 不允许 / 不明确」，暂时不在公开页面展示。
 * 题目、计分、文案全部保留在 instruments.js / copy.js，没有删除。
 * 恢复某个量表：取得授权后，把它的 id 从 CLOSED 里删掉即可。核查记录见 instruments.js 各量表的 license 字段。 */
(function (root) {
  var CLOSED = {
    mdq:   "版权方发布渠道注明仅限研究/教育、不得商用；未取得许可",
    ocir:  "版权属 Foa，公开部署需书面许可；未取得",
    des2:  "作者仅许可研究/临床用途；网页自测未确认",
    msi:   "未找到作者对网页自测的使用条款",
    npi16: "仅公开供研究使用；网页自测未确认",
    ecrr:  "商业/公开用途需作者许可；未在作者页找到正式条款",
    scoff: "使用条款未核验",
    audit: "WHO 对公开展示的具体条款未核实",
    pss10: "2026-12-01 复核：官方页面要求经 MAPI ePROVIDE 提交使用申请；尚未申请",
    sias:  "「公有领域」说法只来自二手机构页面，未见作者或出版方声明"
  };
  var A = root.Analysis;
  if (A && A.ORDER) for (var i = A.ORDER.length - 1; i >= 0; i--) if (CLOSED[A.ORDER[i]]) A.ORDER.splice(i, 1);
  root.MIND_CLOSED = CLOSED;
})(this);
