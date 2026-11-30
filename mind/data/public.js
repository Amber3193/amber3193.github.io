/* 公开范围开关：按站点所有者明确指令恢复原有完整量表目录。授权核查记录仍保留，恢复展示不代表已取得授权。 */
(function (root) {
  var CLOSED = {};
  var A = root.Analysis;
  if (A && A.ORDER) for (var i = A.ORDER.length - 1; i >= 0; i--) if (CLOSED[A.ORDER[i]]) A.ORDER.splice(i, 1);
  root.MIND_CLOSED = CLOSED;
})(this);
