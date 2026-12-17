/*! 测试封面（只在生成封面时用，不发给用户）。
 * 每个测试一张自己的图：从 PAL 的六种底色里选一种 + 一个一眼看得出是这个测试的画面（奶白的实心形状为主）+ 少量墨色细节 + 一点金。
 * 对标：测测 App 每个测试都有一张对应内容的彩色插画；Co-Star 用克制的单色和留白做出高级感。我们两样都要。
 * 加新测试：在 C 里加一项 { bg: PAL.xxx（只能用 PAL 里的；页面上挨着的两张不要同色）, what 画的是什么（一句话）, draw(g, u) }。u = 边长的 1%，画布是 100u × 100u。
 * 画完跑 python3 tests/gen-play.py --covers && python3 tests/covers.py
 */
(function (root) {
  "use strict";
  var CREAM = "#f1ebdd", GOLD = "#c9a063", GOLD2 = "#b07f38", INK = "#2a2421";
  /* 全站封面只用这六种底色：亮度接近、低饱和，放在暖白页面上是一家人。不用接近黑、接近白的底，不用紫色。
     画法也只有一种：奶白的实心形状 + 少量墨色细节 + 一点金。在奶白形状上的金用深一点的 GOLD2。 */
  var PAL = {"clay": "#b77f63", "rose": "#b98a86", "ochre": "#b8975a", "sage": "#8f9c84", "teal": "#6f8f94", "slate": "#6c7a86"};
  function L(g, u, w, col, a) { g.lineWidth = u * w; g.lineCap = "round"; g.lineJoin = "round"; g.strokeStyle = col || CREAM; g.globalAlpha = a == null ? 1 : a; }
  function dot(g, x, y, r, col, a) { g.globalAlpha = a == null ? 1 : a; g.fillStyle = col; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.globalAlpha = 1; }
  function poly(g, u, P, close) { g.beginPath(); P.forEach(function (p, i) { i ? g.lineTo(p[0] * u, p[1] * u) : g.moveTo(p[0] * u, p[1] * u); }); if (close) g.closePath(); }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  /* 一层很轻的纸纹和暗角，让色块不像屏幕上的纯色 */
  function paper(g, S, seed) { var r = rng(seed), i; for (i = 0; i < S * 14; i++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,.035)" : "rgba(0,0,0,.035)"; g.fillRect(r() * S, r() * S, 1.2, 1.2); }
    var v = g.createRadialGradient(S / 2, S / 2, S * 0.35, S / 2, S / 2, S * 0.78); v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.10)"); g.fillStyle = v; g.fillRect(0, 0, S, S); }

  var C = {
    battery: { bg: PAL.teal, what: "一节电池，四格电亮了三格，上面一点金色的电光", draw: function (g, u) {
      L(g, u, 1.5); g.strokeRect(22 * u, 36 * u, 52 * u, 28 * u); g.fillStyle = CREAM; g.fillRect(75.6 * u, 44.5 * u, 3.6 * u, 11 * u);
      [0, 1, 2].forEach(function (i) { g.fillRect((26.4 + i * 11.1) * u, 40.4 * u, 8.6 * u, 19.2 * u); }); g.globalAlpha = 0.25; g.fillRect((26.4 + 3 * 11.1) * u, 40.4 * u, 8.6 * u, 19.2 * u); g.globalAlpha = 1;
      g.fillStyle = GOLD; poly(g, u, [[52, 14], [44.5, 25], [49.5, 25], [47, 32], [55.5, 21.5], [50.5, 21.5]], true); g.fill();
      L(g, u, 0.4, CREAM, 0.6); g.beginPath(); g.moveTo(16 * u, 80 * u); g.lineTo(84 * u, 80 * u); g.stroke(); g.globalAlpha = 1; } },

    argue: { bg: PAL.rose, what: "一个奶白色的喇叭，前面三道声波，最外面一道是金色", draw: function (g, u) {
      g.fillStyle = CREAM; poly(g, u, [[26, 43], [36, 43], [56, 30], [56, 70], [36, 57], [26, 57]], true); g.fill(); g.fillRect(29 * u, 57 * u, 5 * u, 13 * u);
      g.beginPath(); g.ellipse(56 * u, 50 * u, 2.6 * u, 20 * u, 0, 0, 7); g.fill();
      [[8, 0.9, CREAM], [15, 0.9, CREAM], [22, 1.1, GOLD]].forEach(function (a) { L(g, u, a[1], a[2], a[2] === GOLD ? 1 : 0.85); g.beginPath(); g.arc(58 * u, 50 * u, a[0] * u, -0.72, 0.72); g.stroke(); }); g.globalAlpha = 1; } },

    big5: { bg: PAL.sage, what: "一个五边形雷达图：五条轴上各一个点连成一圈，其中一个顶点是金色", draw: function (g, u) {
      var V = [0.82, 0.58, 0.7, 0.46, 0.92], pt = function (i, r) { var a = i * 72 * Math.PI / 180 - Math.PI / 2; return [50 + Math.cos(a) * r, 52 + Math.sin(a) * r]; }, ring = function (r) { return [0, 1, 2, 3, 4].map(function (i) { return pt(i, r); }); };
      L(g, u, 0.3, CREAM, 0.4); poly(g, u, ring(34), true); g.stroke(); poly(g, u, ring(17), true); g.stroke(); [0, 1, 2, 3, 4].forEach(function (i) { poly(g, u, [[50, 52], pt(i, 34)]); g.stroke(); }); g.globalAlpha = 1;
      var P5 = V.map(function (v, i) { return pt(i, 34 * v); }); poly(g, u, P5, true); g.fillStyle = CREAM; g.globalAlpha = 0.92; g.fill(); g.globalAlpha = 1; L(g, u, 0.35, INK, 0.5); [0, 1, 2, 3, 4].forEach(function (i) { poly(g, u, [[50, 52], P5[i]]); g.stroke(); }); g.globalAlpha = 1;
      P5.forEach(function (p, i) { if (i === 4) { dot(g, p[0] * u, p[1] * u, 5.4 * u, GOLD, 0.3); dot(g, p[0] * u, p[1] * u, 2.8 * u, GOLD2); } else dot(g, p[0] * u, p[1] * u, 1.5 * u, INK); }); } },

    age: { bg: PAL.ochre, what: "一块生日蛋糕，上面那一层是树的年轮，插着一支点着的蜡烛", draw: function (g, u) {
      g.fillStyle = "rgba(60,40,20,.16)"; g.beginPath(); g.ellipse(50 * u, 80 * u, 33 * u, 5 * u, 0, 0, 7); g.fill();
      g.fillStyle = "#6d4a34"; g.beginPath(); g.moveTo(20 * u, 52 * u); g.lineTo(20 * u, 74 * u); g.bezierCurveTo(26 * u, 86 * u, 74 * u, 86 * u, 80 * u, 74 * u); g.lineTo(80 * u, 52 * u); g.closePath(); g.fill();
      g.fillStyle = CREAM; g.beginPath(); g.ellipse(50 * u, 52 * u, 30 * u, 11 * u, 0, 0, 7); g.fill(); [25, 20.5, 16, 11.5, 7].forEach(function (r, i) { L(g, u, 0.5, i === 1 ? GOLD2 : INK, i === 1 ? 1 : 0.5); g.beginPath(); g.ellipse(50 * u, 52 * u, r * u, r * 0.367 * u, 0, 0, 7); g.stroke(); }); g.globalAlpha = 1;
      g.fillStyle = CREAM; g.fillRect(48.6 * u, 30 * u, 2.8 * u, 22 * u); L(g, u, 0.3, INK, 0.5); g.strokeRect(48.6 * u, 30 * u, 2.8 * u, 22 * u); g.globalAlpha = 1; dot(g, 50 * u, 23 * u, 9 * u, GOLD, 0.2); g.fillStyle = "#e9c684"; g.beginPath(); g.moveTo(50 * u, 15 * u); g.bezierCurveTo(54.5 * u, 21 * u, 53.5 * u, 28 * u, 50 * u, 28 * u); g.bezierCurveTo(46.5 * u, 28 * u, 45.5 * u, 21 * u, 50 * u, 15 * u); g.fill(); } },

    holland: { bg: PAL.slate, what: "七格蜂巢，六格是奶白色，其中一格装满了金色的蜜，往下滴了一滴", draw: function (g, u) {
      var R = 13, hex = function (x, y, r) { return [0, 1, 2, 3, 4, 5].map(function (i) { var a = i * Math.PI / 3 - Math.PI / 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }); }, d = R * 1.732 + 1.6;
      [0, 1, 2, 3, 4, 5].forEach(function (i) { var a = i * Math.PI / 3, x = 50 + Math.cos(a) * d, y = 48 + Math.sin(a) * d; g.fillStyle = i === 1 ? GOLD : CREAM; poly(g, u, hex(x, y, R), true); g.fill(); L(g, u, 0.4, INK, 0.35); poly(g, u, hex(x, y, R * 0.68), true); g.stroke(); g.globalAlpha = 1; if (i === 1) { g.fillStyle = GOLD; g.fillRect((x - 1) * u, (y + R - 1.5) * u, 2 * u, 6 * u); dot(g, x * u, (y + R + 5.4) * u, 2.2 * u, GOLD); } });
      L(g, u, 0.7, CREAM, 0.8); poly(g, u, hex(50, 48, R), true); g.stroke(); g.globalAlpha = 1; dot(g, 50 * u, 48 * u, 2.4 * u, CREAM); } },

    likely: { bg: PAL.clay, what: "一个白盘子里只剩最后一块蛋糕，左右两把叉子同时伸过来", draw: function (g, u) {
      dot(g, 50 * u, 52 * u, 27 * u, "#8a5540", 0.35); dot(g, 50 * u, 50 * u, 27 * u, CREAM); L(g, u, 0.4, INK, 0.3); g.beginPath(); g.arc(50 * u, 50 * u, 20 * u, 0, 7); g.stroke(); g.globalAlpha = 1;
      g.fillStyle = GOLD2; poly(g, u, [[50, 62], [39, 41], [61, 41]], true); g.fill(); g.fillStyle = "#7a3f35"; poly(g, u, [[39, 41], [61, 41], [60, 38], [40, 38]], true); g.fill(); dot(g, 50 * u, 45.5 * u, 2.3 * u, "#a8483a");
      [-1, 1].forEach(function (s) { var X = function (v) { return (50 + s * v) * u; }; g.fillStyle = INK; [-3, 0, 3].forEach(function (t) { g.fillRect(Math.min(X(15), X(25)), (50 + t - 0.5) * u, 10 * u, 1.1 * u); }); g.fillRect(Math.min(X(25), X(28.5)), 46.4 * u, 3.5 * u, 7.2 * u); g.fillRect(Math.min(X(28), X(48)), 49.2 * u, 20 * u, 1.7 * u); }); } },

    tea: { bg: PAL.sage, what: "一杯珍珠奶茶：奶白色的杯子，杯底几颗珍珠，一根金色的吸管", draw: function (g, u) {
      g.fillStyle = "rgba(40,50,36,.16)"; g.beginPath(); g.ellipse(50 * u, 81.5 * u, 17 * u, 2.2 * u, 0, 0, 7); g.fill();
      g.fillStyle = CREAM; poly(g, u, [[33, 30], [67, 30], [62, 80], [38, 80]], true); g.fill();
      g.fillStyle = "#b98d66"; poly(g, u, [[35.6, 41], [64.4, 41], [60.9, 77.4], [39.1, 77.4]], true); g.fill();
      g.fillStyle = CREAM; g.fillRect(30 * u, 26.6 * u, 40 * u, 3.6 * u);
      L(g, u, 2.2, GOLD); g.beginPath(); g.moveTo(58.5 * u, 10 * u); g.lineTo(52 * u, 60 * u); g.stroke();
      [[43.5, 72.5], [49.5, 74], [55.5, 72.5], [46.5, 67.3], [52.6, 68], [58, 67.4]].forEach(function (p) { dot(g, p[0] * u, p[1] * u, 2.3 * u, "#2a211c"); }); } },

    crush: { bg: PAL.rose, what: "一颗奶白色的心，玫瑰红从下往上涨到七成，旁边一个金色的刻度点", draw: function (g, u) {
      function heart() { g.beginPath(); g.moveTo(50 * u, 78 * u); g.bezierCurveTo(14 * u, 56 * u, 22 * u, 22 * u, 50 * u, 38 * u); g.bezierCurveTo(78 * u, 22 * u, 86 * u, 56 * u, 50 * u, 78 * u); g.closePath(); }
      dot(g, 50 * u, 52 * u, 34 * u, CREAM, 0.06); heart(); g.fillStyle = CREAM; g.fill();
      g.save(); heart(); g.clip(); g.fillStyle = "#b25a66"; g.beginPath(); g.moveTo(0, 46 * u); g.bezierCurveTo(30 * u, 42.5 * u, 40 * u, 49.5 * u, 50 * u, 46 * u); g.bezierCurveTo(62 * u, 42.5 * u, 74 * u, 49.5 * u, 100 * u, 46 * u); g.lineTo(100 * u, 100 * u); g.lineTo(0, 100 * u); g.closePath(); g.fill(); g.restore();
      L(g, u, 0.4, CREAM, 0.55); g.beginPath(); g.moveTo(76 * u, 46 * u); g.lineTo(84 * u, 46 * u); g.stroke(); g.globalAlpha = 1; dot(g, 86.5 * u, 46 * u, 1.5 * u, GOLD); } },

    words: { bg: PAL.sage, what: "两个交叠的对话气泡，各装着几个点，重合处的那个点是金色", draw: function (g, u) {
      g.fillStyle = CREAM; g.beginPath(); g.arc(40 * u, 44 * u, 20 * u, 0, 7); g.fill(); poly(g, u, [[25, 56], [20, 68], [34, 62]], true); g.fill();
      g.fillStyle = "rgba(241,235,221,.2)"; g.beginPath(); g.arc(61 * u, 56 * u, 20 * u, 0, 7); g.fill();
      L(g, u, 0.6); g.beginPath(); g.arc(61 * u, 56 * u, 20 * u, 0, 7); g.stroke(); poly(g, u, [[75.5, 69.5], [81, 80], [67, 75]]); g.stroke();
      dot(g, 29 * u, 42 * u, 2 * u, INK); dot(g, 38 * u, 36 * u, 2 * u, INK); dot(g, 64 * u, 66 * u, 2 * u, CREAM); dot(g, 73 * u, 58 * u, 2 * u, CREAM);
      dot(g, 50.5 * u, 50 * u, 5.4 * u, GOLD, 0.25); dot(g, 50.5 * u, 50 * u, 2.8 * u, GOLD); } },

    ennea: { bg: PAL.slate, what: "一个奶白色的圆盘上画着九型图，九个点里有一个是金色", draw: function (g, u) {
      var R = 27, pt = function (n) { var a = n * 40 * Math.PI / 180 - Math.PI / 2; return [50 + Math.cos(a) * R, 50 + Math.sin(a) * R]; }, i, q;
      dot(g, 50 * u, 50 * u, 36 * u, CREAM);
      L(g, u, 0.45, INK, 0.75); g.beginPath(); g.arc(50 * u, 50 * u, R * u, 0, 7); g.stroke(); [[9, 3, 6], [1, 4, 2, 8, 5, 7]].forEach(function (A) { poly(g, u, A.map(pt), true); g.stroke(); }); g.globalAlpha = 1;
      for (i = 1; i <= 9; i++) { q = pt(i); if (i === 4) { dot(g, q[0] * u, q[1] * u, 5.6 * u, GOLD2, 0.22); dot(g, q[0] * u, q[1] * u, 2.8 * u, GOLD2); } else dot(g, q[0] * u, q[1] * u, 1.3 * u, INK); } } },

    chakra: { bg: PAL.sage, what: "一条奶白色的长条上，从下到上排着七个圆，是七个脉轮各自的颜色", draw: function (g, u) {
      var K = ["#a8483a", "#c57f3a", "#c9a548", "#6f8f6a", "#5d86a0", "#4a5488", "#8a6a7a"];
      g.fillStyle = CREAM; g.beginPath(); g.arc(50 * u, 16 * u, 9 * u, Math.PI, 0); g.lineTo(59 * u, 84 * u); g.arc(50 * u, 84 * u, 9 * u, 0, Math.PI); g.closePath(); g.fill();
      K.forEach(function (c, i) { dot(g, 50 * u, (83 - i * 11) * u, 4.3 * u, c); });
      L(g, u, 0.4, CREAM, 0.6); [[26, 50, 34, 50], [66, 50, 74, 50]].forEach(function (l) { g.beginPath(); g.moveTo(l[0] * u, l[1] * u); g.lineTo(l[2] * u, l[3] * u); g.stroke(); }); g.globalAlpha = 1; } },

    birth: { bg: PAL.slate, what: "一张立着的塔罗牌：奶白色的牌面上开着一扇拱形的窗，窗里一颗金色的星和一弯月亮，牌脚下一支点着的生日蜡烛", draw: function (g, u) {
      var D = "#46525c";
      g.fillStyle = "rgba(40,32,48,.2)"; g.beginPath(); g.ellipse(50 * u, 84.5 * u, 24 * u, 2.2 * u, 0, 0, 7); g.fill();
      /* 牌 */
      g.fillStyle = CREAM; g.beginPath(); g.moveTo(35 * u, 16 * u); g.arcTo(69 * u, 16 * u, 69 * u, 84 * u, 3 * u); g.arcTo(69 * u, 84 * u, 31 * u, 84 * u, 3 * u); g.arcTo(31 * u, 84 * u, 31 * u, 16 * u, 3 * u); g.arcTo(31 * u, 16 * u, 69 * u, 16 * u, 3 * u); g.closePath(); g.fill();
      /* 拱窗 */
      g.fillStyle = D; g.beginPath(); g.moveTo(37 * u, 66 * u); g.lineTo(37 * u, 37 * u); g.arc(50 * u, 37 * u, 13 * u, Math.PI, 0); g.lineTo(63 * u, 66 * u); g.closePath(); g.fill();
      /* 月亮 */
      g.save(); g.beginPath(); g.arc(56 * u, 56 * u, 5 * u, 0, 7); g.fillStyle = CREAM; g.fill(); g.beginPath(); g.arc(58.2 * u, 54.6 * u, 4.4 * u, 0, 7); g.fillStyle = D; g.fill(); g.restore();
      /* 星 */
      g.fillStyle = GOLD; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, r = (i % 2 ? 2 : 7.5) * u, x = 47 * u + Math.cos(a) * r, y = 39 * u + Math.sin(a) * r; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.closePath(); g.fill();
      dot(g, 57 * u, 34 * u, 0.7 * u, CREAM, 0.8); dot(g, 42 * u, 52 * u, 0.6 * u, CREAM, 0.7);
      /* 牌面下方的两道细线，像牌名的位置 */
      L(g, u, 0.5, D, 0.7); g.beginPath(); g.moveTo(42 * u, 73 * u); g.lineTo(58 * u, 73 * u); g.moveTo(45.5 * u, 77 * u); g.lineTo(54.5 * u, 77 * u); g.stroke(); g.globalAlpha = 1;
      /* 生日蜡烛 */
      g.fillStyle = CREAM; g.fillRect(77 * u, 66 * u, 3 * u, 18 * u); g.fillStyle = GOLD; g.beginPath(); g.moveTo(78.5 * u, 57 * u); g.bezierCurveTo(82 * u, 61 * u, 80.5 * u, 65 * u, 78.5 * u, 65 * u); g.bezierCurveTo(76.5 * u, 65 * u, 75 * u, 61 * u, 78.5 * u, 57 * u); g.fill(); dot(g, 78.5 * u, 61.5 * u, 6 * u, GOLD, 0.14); } },

    city: { bg: PAL.clay, what: "夕阳下一排小房子，有一扇窗亮着灯", draw: function (g, u) {
      var D = "#7d4331", B = [[14, 12, 16], [26, 9, 24], [35, 13, 14], [48, 10, 30], [58, 14, 18], [72, 8, 22], [80, 9, 12]];
      dot(g, 64 * u, 38 * u, 21 * u, CREAM, 0.14); dot(g, 64 * u, 38 * u, 13 * u, CREAM);
      g.fillStyle = D; B.forEach(function (b) { g.fillRect(b[0] * u, (70 - b[2]) * u, b[1] * u, b[2] * u); });
      poly(g, u, [[33, 56], [41.5, 47], [50, 56]], true); g.fill();            /* 一个尖屋顶 */
      g.beginPath(); g.arc(53 * u, 40 * u, 5 * u, Math.PI, 0); g.fill();        /* 一个圆顶 */
      g.fillRect(8 * u, 70 * u, 84 * u, 0.6 * u);
      g.fillStyle = CREAM; g.globalAlpha = 0.75; [[17, 60], [21, 60], [29, 52], [29, 58], [62, 58], [66, 58], [62, 64], [75, 54], [83, 62]].forEach(function (p) { g.fillRect(p[0] * u, p[1] * u, 1.6 * u, 2.4 * u); }); g.globalAlpha = 1;
      g.fillStyle = GOLD; g.fillRect(40 * u, 60 * u, 3 * u, 4 * u); dot(g, 41.5 * u, 62 * u, 5 * u, GOLD, 0.22); } },

    love: { bg: PAL.ochre, what: "一封情书：奶白色的信封，封口是一颗酒红色的心", draw: function (g, u) {
      g.fillStyle = "rgba(90,40,40,.16)"; g.fillRect(25.5 * u, 37.5 * u, 51 * u, 33 * u);
      g.fillStyle = CREAM; g.fillRect(24 * u, 35 * u, 52 * u, 33 * u);
      L(g, u, 0.4, "#c9b9a6"); poly(g, u, [[24, 35], [50, 54], [76, 35]]); g.stroke(); poly(g, u, [[24, 68], [43, 49]]); g.stroke(); poly(g, u, [[76, 68], [57, 49]]); g.stroke();
      g.fillStyle = "#8a3340"; g.beginPath(); g.moveTo(50 * u, 60 * u); g.bezierCurveTo(41 * u, 54 * u, 43 * u, 46.5 * u, 50 * u, 50.5 * u); g.bezierCurveTo(57 * u, 46.5 * u, 59 * u, 54 * u, 50 * u, 60 * u); g.fill();
      dot(g, 70 * u, 28 * u, 1.1 * u, GOLD); L(g, u, 0.3, CREAM, 0.6); g.beginPath(); g.moveTo(14 * u, 82 * u); g.lineTo(86 * u, 82 * u); g.stroke(); g.globalAlpha = 1; } },

    animal: { bg: PAL.teal, what: "弯月下坐着一只猫，两只眼睛是金色", draw: function (g, u, P) {
      var K = INK; dot(g, 60 * u, 38 * u, 30 * u, CREAM, 0.10);
      var m = P.mk(Math.round(100 * u), Math.round(100 * u)), mg = m.getContext("2d"); dot(mg, 60 * u, 38 * u, 20 * u, CREAM); mg.globalCompositeOperation = "destination-out"; dot(mg, 69 * u, 32 * u, 18 * u, "#000"); g.drawImage(m, 0, 0);
      [[18, 20, .5], [30, 34, .35], [84, 60, .45], [22, 52, .3], [76, 14, .3], [44, 14, .4]].forEach(function (s) { dot(g, s[0] * u, s[1] * u, s[2] * u, CREAM, 0.8); });
      g.fillStyle = K; g.fillRect(10 * u, 76 * u, 80 * u, 1.2 * u);
      g.beginPath(); g.ellipse(34 * u, 66 * u, 7 * u, 10.5 * u, 0, 0, 7); g.fill(); g.beginPath(); g.arc(34 * u, 52 * u, 5.8 * u, 0, 7); g.fill();
      poly(g, u, [[28.6, 50], [29.6, 42.5], [34, 47.5]], true); g.fill(); poly(g, u, [[39.4, 50], [38.4, 42.5], [34, 47.5]], true); g.fill();
      L(g, u, 2, K); g.beginPath(); g.moveTo(39 * u, 74.6 * u); g.bezierCurveTo(48 * u, 76 * u, 52 * u, 70 * u, 49 * u, 64 * u); g.stroke();
      dot(g, 31.8 * u, 52 * u, 0.9 * u, GOLD); dot(g, 36.2 * u, 52 * u, 0.9 * u, GOLD); } },

    ten: { bg: PAL.ochre, what: "一只奶白色的秒表：一圈刻度，金色的指针走到快十秒的地方", draw: function (g, u) {
      var i, a, on; g.fillStyle = CREAM; g.fillRect(47.6 * u, 8 * u, 4.8 * u, 7 * u); g.fillRect(44.5 * u, 6 * u, 11 * u, 3 * u); dot(g, 50 * u, 53 * u, 36 * u, CREAM);
      for (i = 0; i < 60; i++) { a = i / 60 * 6.2832 - 1.5708; on = i < 52; L(g, u, on ? 0.8 : 0.35, INK, on ? 0.85 : 0.3); g.beginPath(); g.moveTo((50 + Math.cos(a) * 26) * u, (53 + Math.sin(a) * 26) * u); g.lineTo((50 + Math.cos(a) * 32) * u, (53 + Math.sin(a) * 32) * u); g.stroke(); }
      g.globalAlpha = 1; a = 52 / 60 * 6.2832 - 1.5708; L(g, u, 1, GOLD2); g.beginPath(); g.moveTo(50 * u, 53 * u); g.lineTo((50 + Math.cos(a) * 30) * u, (53 + Math.sin(a) * 30) * u); g.stroke(); dot(g, 50 * u, 53 * u, 2.2 * u, GOLD2); } },

    ancient: { bg: PAL.ochre, what: "一幅卷轴上盖着一枚朱红色的印章", draw: function (g, u) {
      var K = "#1a1816", R = "#a23b2c"; g.fillStyle = "#efe7d3"; g.fillRect(26 * u, 16 * u, 48 * u, 68 * u);
      g.fillStyle = K; [14, 84].forEach(function (y) { g.fillRect(22 * u, y * u, 56 * u, 1.6 * u); dot(g, 22 * u, (y + 0.8) * u, 1.6 * u, K); dot(g, 78 * u, (y + 0.8) * u, 1.6 * u, K); });
      L(g, u, 0.3, K, 0.3); [32, 68].forEach(function (x) { g.beginPath(); g.moveTo(x * u, 20 * u); g.lineTo(x * u, 80 * u); g.stroke(); }); g.globalAlpha = 1;
      g.fillStyle = R; g.fillRect(37 * u, 37 * u, 26 * u, 26 * u);
      L(g, u, 1.1, "#efe7d3"); g.strokeRect(40.4 * u, 40.4 * u, 19.2 * u, 19.2 * u);
      [[[44, 44.6], [56, 44.6]], [[44, 44.6], [44, 50]], [[44, 50], [51, 50]], [[51, 47.4], [51, 55.4]], [[56, 44.6], [56, 55.4]], [[44, 55.4], [56, 55.4]], [[44, 52.8], [47.4, 52.8]]].forEach(function (s) { poly(g, u, s); g.stroke(); });
      dot(g, 50 * u, 72 * u, 0.9 * u, GOLD); } },

    talent: { bg: PAL.teal, what: "一颗奶白色的切面宝石，中间一面是金色，上面有光", draw: function (g, u) {
      poly(g, u, [[36, 34], [64, 34], [74, 47], [50, 78], [26, 47]], true); g.fillStyle = CREAM; g.fill();
      poly(g, u, [[43, 47], [57, 47], [50, 78]], true); g.fillStyle = GOLD2; g.fill();
      L(g, u, 0.45, INK, 0.7); poly(g, u, [[26, 47], [74, 47]]); g.stroke(); poly(g, u, [[36, 34], [43, 47], [50, 34], [57, 47], [64, 34]]); g.stroke(); poly(g, u, [[43, 47], [50, 78], [57, 47]]); g.stroke();
      L(g, u, 0.6, CREAM, 0.85); [[-90, 8, 14], [-125, 9, 13], [-55, 9, 13], [-155, 11, 14], [-25, 11, 14]].forEach(function (r) { var a = r[0] * Math.PI / 180; g.beginPath(); g.moveTo((50 + Math.cos(a) * r[1] * 1.7) * u, (33 + Math.sin(a) * r[1]) * u); g.lineTo((50 + Math.cos(a) * r[2] * 1.7) * u, (33 + Math.sin(a) * r[2]) * u); g.stroke(); }); g.globalAlpha = 1; } },

    dusk: { bg: PAL.rose, what: "落日：半个金色的太阳沉在海面上，海面是一片深色，上面几道奶白的波光", draw: function (g, u) {
      dot(g, 50 * u, 62 * u, 30 * u, CREAM, 0.14); dot(g, 50 * u, 62 * u, 19 * u, "#e2bd7c");
      g.fillStyle = "#7d5f66"; g.fillRect(0, 62 * u, 100 * u, 38 * u);
      g.fillStyle = CREAM; [[66, 22], [71, 15], [76, 9], [81, 5]].forEach(function (l, i) { g.globalAlpha = 0.85 - i * 0.17; g.fillRect((50 - l[1]) * u, l[0] * u, l[1] * 2 * u, 1.1 * u); }); g.globalAlpha = 1;
      dot(g, 22 * u, 24 * u, 0.9 * u, CREAM, 0.9); dot(g, 80 * u, 16 * u, 0.7 * u, CREAM, 0.8); } },

    work: { bg: PAL.clay, what: "一杯冒着热气的咖啡", draw: function (g, u) {
      L(g, u, 1.7); g.beginPath(); g.arc(64.5 * u, 53 * u, 5.4 * u, -1.35, 1.35); g.stroke();
      g.fillStyle = CREAM; g.beginPath(); g.moveTo(35 * u, 44 * u); g.lineTo(65 * u, 44 * u); g.lineTo(62 * u, 62 * u); g.quadraticCurveTo(50 * u, 68 * u, 38 * u, 62 * u); g.closePath(); g.fill();
      g.fillStyle = "#3b2b23"; g.beginPath(); g.ellipse(50 * u, 44 * u, 15 * u, 2.2 * u, 0, 0, 7); g.fill(); L(g, u, 0.5); g.beginPath(); g.ellipse(50 * u, 44 * u, 15 * u, 2.2 * u, 0, 0, 7); g.stroke();
      L(g, u, 0.6); g.beginPath(); g.ellipse(50 * u, 70.5 * u, 22 * u, 2.4 * u, 0, 0, 7); g.stroke();
      L(g, u, 0.6, CREAM, 0.75); [43, 50, 57].forEach(function (x, i) { g.beginPath(); g.moveTo(x * u, 37 * u); g.bezierCurveTo((x - 4) * u, 31 * u, (x + 4) * u, 27 * u, x * u, (20 - (i === 1 ? 4 : 0)) * u); g.stroke(); }); g.globalAlpha = 1;
      dot(g, 50 * u, 13.5 * u, 1.1 * u, GOLD); } },

    stroke: { bg: PAL.sage, what: "一笔画出来的一道墨线，像一条飘起来的带子，末端一点金", draw: function (g, u) {
      function path(o) { g.beginPath(); g.moveTo(16 * u, (76 + o) * u); g.bezierCurveTo(48 * u, (84 + o) * u, 34 * u, (30 - o) * u, 62 * u, (30 - o * 0.4) * u); g.bezierCurveTo(74 * u, (30 - o * 0.4) * u, 80 * u, (36 - o * 0.2) * u, 84 * u, 42 * u); }
      L(g, u, 5.4, CREAM); path(0); g.stroke(); L(g, u, 1.3, INK, 0.9); path(-1.2); g.stroke(); L(g, u, 0.5, INK, 0.6); path(1.6); g.stroke(); g.globalAlpha = 1;
      dot(g, 84 * u, 42 * u, 5 * u, GOLD, 0.25); dot(g, 84 * u, 42 * u, 2.4 * u, GOLD); } },

    /* 不在小测试引擎里的几个测试，也各有一张封面（「全部测试」页用） */
    mbti: { bg: PAL.ochre, extra: true, what: "四乘四十六个圆点，代表十六型，其中一个是亮的", draw: function (g, u) {
      var i, j; for (i = 0; i < 4; i++) for (j = 0; j < 4; j++) { var x = (27.5 + j * 15) * u, y = (27.5 + i * 15) * u, me = i === 1 && j === 2;
        if (me) { dot(g, x, y, 8.4 * u, CREAM, 0.3); dot(g, x, y, 5.2 * u, CREAM); } else dot(g, x, y, 4.2 * u, "#3b2b23", 0.88); } } },

    attachment: { bg: PAL.clay, extra: true, what: "一把伞下面有一颗心：被好好护着的安全感", draw: function (g, u) {
      g.fillStyle = CREAM; g.beginPath(); g.arc(50 * u, 46 * u, 27 * u, Math.PI, 0); g.closePath(); g.fill();
      g.fillStyle = PAL.clay; [32, 50, 68].forEach(function (x) { g.beginPath(); g.arc(x * u, 46 * u, 9 * u, Math.PI, 0); g.fill(); });
      g.fillStyle = CREAM; g.fillRect(49.3 * u, 17 * u, 1.4 * u, 4 * u);
      L(g, u, 1.2); g.beginPath(); g.moveTo(50 * u, 38 * u); g.lineTo(50 * u, 76 * u); g.arc(46.5 * u, 76 * u, 3.5 * u, 0, Math.PI); g.stroke();
      g.fillStyle = GOLD; g.beginPath(); g.moveTo(66 * u, 70 * u); g.bezierCurveTo(58.5 * u, 65 * u, 60.5 * u, 58.5 * u, 66 * u, 62 * u); g.bezierCurveTo(71.5 * u, 58.5 * u, 73.5 * u, 65 * u, 66 * u, 70 * u); g.fill(); } },

    mind: { bg: PAL.teal, extra: true, what: "一朵云后面露出半个太阳：心情像天气", draw: function (g, u) {
      dot(g, 62 * u, 40 * u, 21 * u, GOLD, 0.25); dot(g, 62 * u, 40 * u, 13 * u, "#dcb26a");
      g.fillStyle = CREAM; [[36, 58, 10], [48, 51, 13], [61, 56, 10.5], [70, 60, 8]].forEach(function (c) { g.beginPath(); g.arc(c[0] * u, c[1] * u, c[2] * u, 0, 7); g.fill(); }); g.fillRect(36 * u, 58 * u, 34 * u, 10 * u);
      L(g, u, 0.4, CREAM, 0.6); [[30, 78, 44], [48, 83, 70]].forEach(function (l) { g.beginPath(); g.moveTo(l[0] * u, l[1] * u); g.lineTo(l[2] * u, l[1] * u); g.stroke(); }); g.globalAlpha = 1; } },

    guess: { bg: PAL.rose, extra: true, what: "两张牌：一张翻开了，一张还扣着、上面是问号", draw: function (g, u) {
      g.save(); g.translate(37 * u, 51 * u); g.rotate(-0.14); g.fillStyle = CREAM; g.fillRect(-13 * u, -19 * u, 26 * u, 38 * u); dot(g, 0, 0, 5 * u, GOLD2); L(g, u, 0.35, INK, 0.4); g.strokeRect(-10.4 * u, -16.4 * u, 20.8 * u, 32.8 * u); g.restore();
      g.save(); g.translate(64 * u, 51 * u); g.rotate(0.12); g.fillStyle = INK; g.fillRect(-13 * u, -19 * u, 26 * u, 38 * u); L(g, u, 0.5, CREAM, 0.9); g.strokeRect(-13 * u, -19 * u, 26 * u, 38 * u); g.globalAlpha = 1;
      g.fillStyle = CREAM; g.font = "300 " + Math.round(22 * u) + "px Georgia,'Times New Roman',serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("?", 0, 1 * u); g.restore(); } },

    tarot: { bg: PAL.slate, extra: true, what: "三张摊开的塔罗牌，中间那张牌面上一颗金色的星", draw: function (g, u) {
      function card(x, rot, face) { g.save(); g.translate(x * u, 54 * u); g.rotate(rot); g.fillStyle = face ? CREAM : "#e3dccb"; g.fillRect(-13 * u, -21 * u, 26 * u, 42 * u); L(g, u, 0.35, INK, 0.45); g.strokeRect(-10.6 * u, -18.6 * u, 21.2 * u, 37.2 * u); g.globalAlpha = 1;
        if (face) { g.fillStyle = GOLD2; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4 - Math.PI / 2, r = (i % 2 ? 2.2 : 8) * u; i ? g.lineTo(Math.cos(a) * r, -3 * u + Math.sin(a) * r) : g.moveTo(Math.cos(a) * r, -3 * u + Math.sin(a) * r); } g.closePath(); g.fill(); L(g, u, 0.5, INK, 0.6); g.beginPath(); g.moveTo(-5 * u, 12 * u); g.lineTo(5 * u, 12 * u); g.stroke(); g.globalAlpha = 1; }
        else { L(g, u, 0.4, INK, 0.35); g.beginPath(); g.arc(0, 0, 5 * u, 0, 7); g.stroke(); g.globalAlpha = 1; } g.restore(); }
      card(30, -0.2, false); card(70, 0.2, false); card(50, 0, true); } },

    radio: { bg: PAL.clay, extra: true, what: "一张黑胶唱片，中间的唱片标是奶白色，一点金，旁边一根唱针", draw: function (g, u) {
      dot(g, 46 * u, 54 * u, 31 * u, INK); L(g, u, 0.3, CREAM, 0.22); [25, 20, 15].forEach(function (r) { g.beginPath(); g.arc(46 * u, 54 * u, r * u, 0, 7); g.stroke(); }); g.globalAlpha = 1;
      dot(g, 46 * u, 54 * u, 9.5 * u, CREAM); dot(g, 46 * u, 54 * u, 1.6 * u, GOLD2);
      L(g, u, 1.3, CREAM); g.beginPath(); g.moveTo(84 * u, 18 * u); g.lineTo(66 * u, 44 * u); g.stroke(); dot(g, 84 * u, 18 * u, 3.2 * u, CREAM); dot(g, 66 * u, 44 * u, 2 * u, GOLD); } },

    os: { bg: PAL.teal, extra: true, what: "中间一个奶白色的圆，连着周围六个小圆：一个人和六个工作台", draw: function (g, u) {
      var i, a, P = []; for (i = 0; i < 6; i++) { a = i * Math.PI / 3 - Math.PI / 2; P.push([50 + Math.cos(a) * 30, 50 + Math.sin(a) * 30]); }
      L(g, u, 0.5, CREAM, 0.7); P.forEach(function (q) { g.beginPath(); g.moveTo(50 * u, 50 * u); g.lineTo(q[0] * u, q[1] * u); g.stroke(); }); g.globalAlpha = 1;
      P.forEach(function (q, i) { dot(g, q[0] * u, q[1] * u, 5.4 * u, CREAM); if (i === 1) dot(g, q[0] * u, q[1] * u, 2.2 * u, GOLD2); });
      dot(g, 50 * u, 50 * u, 16 * u, CREAM, 0.16); dot(g, 50 * u, 50 * u, 10.5 * u, CREAM); dot(g, 50 * u, 50 * u, 3 * u, INK); } },
  };

  function draw(g, S, id, P, flat) { var c = C[id]; if (!c) throw new Error("没有为「" + id + "」设计封面：在 tests/cover-art.js 里加一项"); g.save(); if (c.bg !== "sky") { g.fillStyle = c.bg; g.fillRect(0, 0, S, S); } c.draw(g, S / 100, P); g.restore(); g.globalAlpha = 1; if (!flat) paper(g, S, id.length * 97 + id.charCodeAt(0)); }   /* flat：不加纸纹和暗角，给首页的宽画框用（画框底色 = 同一个底色，图居中） */
  var api = { C: C, draw: draw, PAL: PAL };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.CoverArt = api;
})(typeof window !== "undefined" ? window : globalThis);
