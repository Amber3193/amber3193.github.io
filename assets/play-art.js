/*! 小测试 · 画面（纯 Canvas，无图片素材、无依赖）
 *
 * 暖白纸、细墨线、一点金，不画具体形象。答题类六种线；十秒 = 一圈 100 根刻度；天黑 = 一片渐变；一笔 = 你自己画的那条线。
 */
(function (root) {
  "use strict";
  var BG = "#f3efe8", INK = "#1a1816", GOLD = "#9a7444", IV = [26, 24, 22], AM = [140, 102, 56];   /* 和三个测试内页同一张暖白纸、同一种墨、同一点金 */
  var F = { serif: '"Noto Serif SC","Songti SC","STSong","Noto Serif CJK SC",serif', disp: '"Cormorant Garamond","Cormorant",Georgia,"Times New Roman",serif',
    mono: '"DM Mono",ui-monospace,Menlo,monospace', sans: '-apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue","Microsoft YaHei",sans-serif' };
  function mk(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(a, b, t) { return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); }); }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* 答题类的画面：一条极细的墨线加一点金，像展厅白墙上的一件小作品。不画具体形象。
     六类各用一种线：h 地平线  v 立线  s 螺旋  d 斜线  c 圆  x 波纹。k：0 → 1 线慢慢画出来 */
  function emblem(g, w, h, e, style, k, o) {
    var S = Math.min(w, h), x = w / 2, y = h / 2, R = S * 0.27, n = 160, P = [], i, q;
    k = Math.max(0, Math.min(1, k)); g.save(); g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = Math.max(1, S * 0.0042); g.strokeStyle = INK;
    if (style === "e") {   /* 九型图：圆上九个点，3-6-9 三角形，1-4-2-8-5-7 六边线；你的那一型是金色 */
      var pt = function (n) { var a = n * 40 * Math.PI / 180 - Math.PI / 2; return [x + Math.cos(a) * R, y + Math.sin(a) * R]; }, me = +String(e || "").replace(/\D/g, "") || 0;
      g.beginPath(); g.arc(x, y, R, -Math.PI / 2, -Math.PI / 2 + 6.2832 * k); g.stroke(); g.globalAlpha = 0.55 * k; g.lineWidth = Math.max(1, S * 0.0026);
      [[9, 3, 6, 9], [1, 4, 2, 8, 5, 7, 1]].forEach(function (L) { g.beginPath(); L.forEach(function (n, i) { var q = pt(n); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.stroke(); });
      g.globalAlpha = k; for (i = 1; i <= 9; i++) { q = pt(i); g.fillStyle = i === me ? GOLD : INK; g.beginPath(); g.arc(q[0], q[1], S * (i === me ? 0.024 : 0.007), 0, 7); g.fill(); }
      if (me) { q = pt(me); var a2 = me * 40 * Math.PI / 180 - Math.PI / 2; g.fillStyle = INK; g.font = "300 " + Math.round(S * 0.07) + "px " + F.disp; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(String(me), q[0] + Math.cos(a2) * S * 0.075, q[1] + Math.sin(a2) * S * 0.075); }
      g.restore(); return; }
    if (style === "k") {   /* 脉轮：一条中线上七个圆，从下到上是海底轮到顶轮；越亮的越大，最亮的是金色 */
      var KS = ["root", "sacral", "solar", "heart", "throat", "eye", "crown"], v = (o && o.v) || {}, hi = e || "heart", H2 = R * 1.25;
      g.globalAlpha = 0.5; g.lineWidth = Math.max(1, S * 0.0026); g.beginPath(); g.moveTo(x, y + H2); g.lineTo(x, y + H2 - 2 * H2 * k); g.stroke(); g.globalAlpha = 1;
      KS.forEach(function (key, i) { var cy = y + H2 - i / 6 * 2 * H2, pc = v[key] == null ? 55 : v[key], r = S * (0.012 + 0.026 * pc / 100) * Math.min(1, k * 7 - i * 0.6 > 0 ? k * 7 - i * 0.6 : 0); if (r <= 0) return;
        g.beginPath(); g.arc(x, cy, r, 0, 7); g.fillStyle = key === hi ? GOLD : BG; g.fill(); if (key !== hi) { g.lineWidth = Math.max(1, S * 0.0036); g.stroke(); } });
      g.restore(); return; }
    if (style === "t") {   /* 生命牌：几张细线的牌并排微微错开；牌上是它的号码（罗马数字，愚人是 0）；人格牌在最前面，带一点金。封面不写号码 */
      var nums = (o && o.nums) || [0, 0], N = nums.length, cw = R * 0.98, ch = R * 1.62, rr = cw * 0.09, blank = !(o && o.nums);
      var lay = N === 1 ? [[0, 0, 0]] : N === 2 ? [[-0.4, 0.03, -0.12], [0.4, -0.03, 0.1]] : [[-0.78, 0.05, -0.17], [0, -0.04, 0], [0.78, 0.05, 0.17]];
      var roman = function (v) { if (v === 22 || !v) return "0"; var out = ""; [[10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]].forEach(function (z) { while (v >= z[0]) { out += z[1]; v -= z[0]; } }); return out; };
      var box = function (a, b, r) { g.beginPath(); g.moveTo(-a / 2 + r, -b / 2); g.arcTo(a / 2, -b / 2, a / 2, b / 2, r); g.arcTo(a / 2, b / 2, -a / 2, b / 2, r); g.arcTo(-a / 2, b / 2, -a / 2, -b / 2, r); g.arcTo(-a / 2, -b / 2, a / 2, -b / 2, r); g.closePath(); };
      for (i = N - 1; i >= 0; i--) { q = lay[i]; g.save(); g.translate(x + q[0] * cw * (0.35 + 0.65 * k), y + q[1] * ch); g.rotate(q[2] * k);
        box(cw, ch, rr); g.fillStyle = BG; g.fill(); g.globalAlpha = k; g.lineWidth = Math.max(1, S * 0.0042); g.stroke();
        g.globalAlpha = 0.3 * k; g.lineWidth = Math.max(1, S * 0.002); box(cw * 0.84, ch * 0.9, rr * 0.6); g.stroke(); g.globalAlpha = k;
        if (!blank) { g.fillStyle = INK; g.font = "300 " + Math.round(S * 0.085) + "px " + F.disp; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(roman(nums[i]), 0, ch * 0.04); }
        if (i === 0) { g.fillStyle = GOLD; g.beginPath(); g.arc(0, blank ? 0 : -ch * 0.3, S * (blank ? 0.022 : 0.014), 0, 7); g.fill(); }
        g.restore(); }
      g.restore(); return; }
    if (style === "u") {   /* 天黑的封面：半个太阳沉在一条线上，下面三道水纹 */
      g.beginPath(); g.moveTo(x - R * 1.15, y + R * 0.1); g.lineTo(x + R * 1.15, y + R * 0.1); g.stroke();
      g.save(); g.beginPath(); g.rect(0, 0, w, y + R * 0.1 - S * 0.004); g.clip(); g.fillStyle = GOLD; g.beginPath(); g.arc(x, y + R * 0.1 + R * 0.16, R * 0.42, 0, 7); g.fill(); g.restore();
      g.globalAlpha = 0.45; g.lineWidth = Math.max(1, S * 0.0026); for (i = 1; i <= 3; i++) { var ww = R * (0.42 - i * 0.09); g.beginPath(); g.moveTo(x - ww, y + R * 0.1 + i * S * 0.034); g.lineTo(x + ww, y + R * 0.1 + i * S * 0.034); g.stroke(); }
      g.restore(); return; }
    if (style === "p" && o && o.shape === "bat") {   /* 社交电量：一节横放的电池，电从左往右铺到你的百分比；金点停在电量的边上 */
      var bp = Math.max(0, Math.min(100, o.pct != null ? o.pct : 68)), bw = S * 0.5, bh = S * 0.23, by = (o.num ? y - S * 0.075 : y) - bh / 2, bx = x - bw / 2 - S * 0.012, pad = S * 0.022, fw = (bw - 2 * pad) * bp * k / 100;
      g.strokeRect(bx, by, bw, bh); g.fillStyle = INK; g.fillRect(bx + bw + S * 0.008, by + bh * 0.32, S * 0.022, bh * 0.36);
      g.fillStyle = rgba(IV, 0.82); g.fillRect(bx + pad, by + pad, fw, bh - 2 * pad); g.fillStyle = GOLD; g.beginPath(); g.arc(bx + pad + fw, by - S * 0.034, S * 0.015, 0, 7); g.fill();
      if (o.num) { g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = "300 " + Math.round(S * 0.135) + "px " + F.disp; g.fillText(Math.round(bp * k) + "%", x, by + bh + S * 0.19); }
      g.restore(); return; }
    if (style === "a") {   /* 精神年龄：一截树的年轮，几岁就是几圈（真的可以数）；最外面这一圈是今年，金色 */
      var N = Math.max(1, (o && o.age) || 30), cy = o && o.num ? y - S * 0.075 : y, Ra = S * 0.27, m = Math.max(1, Math.round(N * k)), j;
      var rr = function (f, a) { return Ra * (0.035 + 0.965 * f) * (1 + (0.035 * Math.sin(a * 2 + 0.7) + 0.022 * Math.sin(a * 3 + 2.1) + 0.008 * Math.sin(a * 7 + f * 5)) * (0.35 + 0.65 * f)); };
      for (j = 1; j <= m; j++) { var f = j / N, last = j === N, cx = x + S * 0.02 * (1 - f); g.strokeStyle = last ? GOLD : INK; g.globalAlpha = last ? 1 : 0.5 + 0.35 * ((j * 7) % 5) / 4; g.lineWidth = last ? Math.max(1.5, S * 0.0065) : Math.max(0.8, Math.min(S * 0.0034, Ra / N * 0.42)); g.beginPath(); for (i = 0; i <= 120; i++) { var a6 = i / 120 * 6.28319, q6 = rr(f, a6); i ? g.lineTo(cx + Math.cos(a6) * q6, cy + Math.sin(a6) * q6 * 0.96) : g.moveTo(cx + Math.cos(a6) * q6, cy + Math.sin(a6) * q6 * 0.96); } g.closePath(); g.stroke(); }
      g.globalAlpha = 1; if (o && o.num) { var tx = (o.u || "{n}").replace("{n}", String(m)), cj = /[^\x00-\x7f]/.test(tx); g.fillStyle = INK; g.textBaseline = "alphabetic"; g.font = "300 " + Math.round(S * 0.135) + "px " + F.disp; var ns = String(m), nw = g.measureText(ns).width, us = cj ? tx.replace(ns, "").trim() : ""; g.textAlign = "left"; var uw = 0; if (us) { g.font = "300 " + Math.round(S * 0.05) + "px " + F.serif; uw = g.measureText(us).width + S * 0.02; } g.font = "300 " + Math.round(S * 0.135) + "px " + F.disp; g.fillText(ns, x - (nw + uw) / 2, cy + Ra + S * 0.165); if (us) { g.font = "300 " + Math.round(S * 0.05) + "px " + F.serif; g.fillText(us, x - (nw + uw) / 2 + nw + S * 0.02, cy + Ra + S * 0.165); } }
      g.restore(); return; }
    if (style === "6") {   /* 职业兴趣：六边形，六个角按霍兰德的顺序；离中心多远 = 这一种的百分比；最想做的那一角是金色 */
      var HK = ["R", "I", "A", "S", "E", "C"], hv = (o && o.v) || {}, R6 = S * 0.27, p6 = function (i, r) { var a = i * Math.PI / 3 - Math.PI / 2; return [x + Math.cos(a) * r, y + Math.sin(a) * r]; }, hx = function (f) { g.beginPath(); HK.forEach(function (_, i) { var q = p6(i, R6 * f); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); }, ln6 = function (d) { return R6 * (0.08 + 0.92 * (hv[d] == null ? 50 : hv[d]) / 100) * k; };
      g.globalAlpha = 0.28; g.lineWidth = Math.max(1, S * 0.002); hx(1); g.stroke(); hx(0.54); g.stroke(); HK.forEach(function (_, i) { var q = p6(i, R6); g.beginPath(); g.moveTo(x, y); g.lineTo(q[0], q[1]); g.stroke(); });
      g.globalAlpha = 1; g.lineWidth = Math.max(1, S * 0.0042); g.beginPath(); HK.forEach(function (d, i) { var q = p6(i, ln6(d)); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = rgba(IV, 0.08); g.fill(); g.stroke();
      HK.forEach(function (d, i) { var q = p6(i, ln6(d)), me = d === e; g.fillStyle = me ? GOLD : INK; g.beginPath(); g.arc(q[0], q[1], S * (me ? 0.02 : 0.008), 0, 7); g.fill();
        if (o && o.names) { var c6 = /[^\x00-\x7f]/.test(o.names[i]), up = i === 0, dn = i === 3; q = p6(i, R6 + S * 0.035); g.fillStyle = me ? GOLD : rgba(IV, 0.66); g.font = "300 " + Math.round(S * (c6 ? 0.036 : 0.042)) + "px " + (c6 ? F.serif : F.disp); g.textAlign = up || dn ? "center" : i < 3 ? "left" : "right"; g.textBaseline = up ? "bottom" : dn ? "top" : "middle"; g.fillText(o.names[i], q[0], q[1]); } });
      g.restore(); return; }
    if (style === "y") {   /* 谁更可能：两根立线是两个人，中间 8 条横线是 8 件事。空圈 = 第一个人投的，墨点 = 第二个人投的；投到一起就合成一个金点 */
      var va = (o && o.a) || [0, 1, 1, 0, 1, 0, 0, 1], vb = (o && o.b) || [0, 1, 0, 0, 1, 1, 0, 1], X = S * 0.25, top8 = y - S * 0.27, gp = S * 0.06, r8 = S * 0.0165, lx = [x - X, x + X];
      g.globalAlpha = 0.9; lx.forEach(function (q) { g.beginPath(); g.moveTo(q, top8 - gp * 0.6); g.lineTo(q, top8 - gp * 0.6 + gp * 8.2 * Math.min(1, k * 1.6)); g.stroke(); });
      va.forEach(function (p, i) { var kk = Math.max(0, Math.min(1, k * 2.4 - i * 0.16)), yy = top8 + i * gp, pa = x + (lx[p] - x) * kk, pb = x + (lx[vb[i]] - x) * kk, same = p === vb[i]; if (!kk) return; g.globalAlpha = 0.26; g.lineWidth = Math.max(1, S * 0.002); g.beginPath(); g.moveTo(lx[0], yy); g.lineTo(lx[1], yy); g.stroke(); g.globalAlpha = 1; g.lineWidth = Math.max(1, S * 0.0042);
        if (same) { g.fillStyle = GOLD; g.beginPath(); g.arc(pa, yy, r8 * 1.12, 0, 7); g.fill(); } else { g.fillStyle = INK; g.beginPath(); g.arc(pb, yy, r8, 0, 7); g.fill(); g.fillStyle = BG; g.beginPath(); g.arc(pa, yy, r8, 0, 7); g.fill(); g.stroke(); } });
      if (o && o.num) { g.globalAlpha = 1; [o.na, o.nb].forEach(function (s, i) { s = String(s || ""); var c8 = /[^\x00-\x7f]/.test(s); g.fillStyle = rgba(IV, 0.72); g.font = "300 " + Math.round(S * (c8 ? 0.036 : 0.044)) + "px " + (c8 ? F.serif : F.disp); g.textAlign = "center"; g.textBaseline = "alphabetic"; g.fillText(s, lx[i], top8 - gp * 1.05); });
        g.fillStyle = INK; g.textAlign = "center"; g.font = "300 " + Math.round(S * 0.115) + "px " + F.disp; g.fillText(o.n + " / 8", x, y + S * 0.375); }
      g.restore(); return; }
    if (style === "5") {   /* 大五人格：五条轴的雷达图，每个顶点离中心多远 = 这个维度的百分比；最鲜明的那个顶点是金色 */
      var DK = ["E", "A", "C", "S", "O"], vv = (o && o.v) || { E: 72, A: 56, C: 64, S: 44, O: 82 }, top5 = String(e || "").charAt(0), R5 = S * 0.28, yc = y + S * 0.015,
        p5 = function (i, r) { var a = i * 72 * Math.PI / 180 - Math.PI / 2; return [x + Math.cos(a) * r, yc + Math.sin(a) * r]; }, ring = function (f) { g.beginPath(); DK.forEach(function (_, i) { var q = p5(i, R5 * f); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); };
      g.globalAlpha = 0.3; g.lineWidth = Math.max(1, S * 0.002); ring(1); g.stroke(); ring(0.5); g.stroke(); DK.forEach(function (_, i) { var q = p5(i, R5); g.beginPath(); g.moveTo(x, yc); g.lineTo(q[0], q[1]); g.stroke(); });
      g.globalAlpha = 1; g.lineWidth = Math.max(1, S * 0.0042); g.beginPath(); DK.forEach(function (d, i) { var q = p5(i, R5 * (0.1 + 0.9 * (vv[d] == null ? 50 : vv[d]) / 100) * k); i ? g.lineTo(q[0], q[1]) : g.moveTo(q[0], q[1]); }); g.closePath(); g.fillStyle = rgba(IV, 0.07); g.fill(); g.stroke();
      DK.forEach(function (d, i) { var q = p5(i, R5 * (0.1 + 0.9 * (vv[d] == null ? 50 : vv[d]) / 100) * k); g.fillStyle = d === top5 ? GOLD : INK; g.beginPath(); g.arc(q[0], q[1], S * (d === top5 ? 0.02 : 0.008), 0, 7); g.fill();
        if (o && o.lab) { q = p5(i, R5 + S * 0.055); g.fillStyle = rgba(IV, 0.6); g.font = "300 " + Math.round(S * 0.042) + "px " + F.disp; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(d, q[0], q[1]); } });
      g.restore(); return; }
    if (style === "p") {   /* 恋爱脑指数：一个圆，从下往上淡淡地铺到你的百分比；金点停在那条线上。带数字时数字写在圆下面 */
      var pc = Math.max(0, Math.min(100, o && o.pct != null ? o.pct : 62)), fr = pc * k / 100, cy = o && o.num ? y - S * 0.075 : y, Rp = S * 0.25, lv = cy + Rp - 2 * Rp * fr, dx = Math.sqrt(Math.max(0, Rp * Rp - (lv - cy) * (lv - cy)));
      g.save(); g.beginPath(); g.arc(x, cy, Rp, 0, 7); g.clip(); g.fillStyle = rgba(IV, 0.09); g.fillRect(x - Rp, lv, 2 * Rp, cy + Rp - lv); g.globalAlpha = 0.6; g.lineWidth = Math.max(1, S * 0.0026); g.beginPath(); g.moveTo(x - Rp, lv); g.lineTo(x + Rp, lv); g.stroke(); g.restore();
      g.beginPath(); g.arc(x, cy, Rp, 0, 7); g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.arc(x + dx, lv, S * 0.017, 0, 7); g.fill();
      if (o && o.num) { g.fillStyle = INK; g.textAlign = "center"; g.textBaseline = "alphabetic"; g.font = "300 " + Math.round(S * 0.135) + "px " + F.disp; g.fillText(Math.round(pc * k) + "%", x, cy + Rp + S * 0.165); }
      g.restore(); return; }
    g.restore();
    for (i = 0; i <= n; i++) { q = i / n;
      if (style === "v") P.push([x, y + R - 2 * R * q]);
      else if (style === "d") P.push([x - R * 0.8 + 1.6 * R * q, y + R * 0.8 - 1.6 * R * q]);
      else if (style === "c") P.push([x + Math.cos(q * 6.2832 - 1.5708) * R, y + Math.sin(q * 6.2832 - 1.5708) * R]);
      else if (style === "s") { var a = q * 15.2, r = R * (0.06 + 0.94 * q); P.push([x + Math.cos(a) * r, y + Math.sin(a) * r]); }
      else if (style === "x") P.push([x - R * 1.15 + 2.3 * R * q, y + Math.sin(q * 9.42) * R * 0.2]);
      else if (style === "z") { var zz = q * 5, zi = Math.floor(Math.min(zz, 4.999)), zf = zz - zi; P.push([x - R * 1.1 + 2.2 * R * q, y + (zi % 2 ? 1 - 2 * zf : -1 + 2 * zf) * R * 0.34]); }   /* 吵架：一道来回的折线 */
      else if (style === "b") { var ca = R * 0.62, cb = R * 0.46, ch = R * 0.82, a3 = Math.PI * (1 - (q - 0.36) / 0.28);   /* 奶茶：一笔画出杯子，上面开口 */
        if (q < 0.36) P.push([x - ca + (ca - cb) * q / 0.36, y - ch + (2 * ch - cb) * q / 0.36]); else if (q <= 0.64) P.push([x + Math.cos(a3) * cb, y + ch - cb + Math.sin(a3) * cb]); else P.push([x + cb + (ca - cb) * (q - 0.64) / 0.36, y + ch - cb - (2 * ch - cb) * (q - 0.64) / 0.36]); }
      else P.push([x - R * 1.15 + 2.3 * R * q, y + R * 0.1]); }
    var m = Math.max(1, Math.round(n * Math.max(0, Math.min(1, k))));
    g.save(); g.strokeStyle = INK; g.lineWidth = Math.max(1, S * 0.0042); g.lineCap = "round"; g.lineJoin = "round"; g.beginPath();
    for (i = 0; i <= m; i++) i ? g.lineTo(P[i][0], P[i][1]) : g.moveTo(P[i][0], P[i][1]); g.stroke();
    if (style === "b") { var ka = Math.max(0, Math.min(1, k * 2 - 1));   /* 一根吸管，杯底三颗珍珠，其中一颗是金的 */
      g.globalAlpha = 0.55 * ka; g.lineWidth = Math.max(1, S * 0.0026); g.beginPath(); g.moveTo(x + R * 0.36, y - R * 1.3); g.lineTo(x - R * 0.02, y + R * 0.2); g.stroke(); g.globalAlpha = ka; g.fillStyle = INK;
      [[-0.2, 0.52], [0.2, 0.44]].forEach(function (z) { g.beginPath(); g.arc(x + R * z[0], y + R * z[1], S * 0.011, 0, 7); g.fill(); }); }
    var d = style === "h" ? [x + R * 0.42, y - R * 0.42] : style === "x" ? [x, y - R * 0.5] : style === "b" ? [x + R * 0.02, y + R * 0.62] : P[m];
    g.globalAlpha = style === "h" || style === "x" || style === "b" ? Math.max(0, Math.min(1, k * 2 - 1)) : 1; g.fillStyle = GOLD; g.beginPath(); g.arc(d[0], d[1], S * (style === "h" ? 0.03 : 0.016), 0, 7); g.fill(); g.restore();
  }

  /* 十秒：一圈 100 根线 = 十秒。你等到哪里，黑就铺到哪里；超过十秒的部分反过来吃掉黑 */
  function ring(g, w, h, sec, k) {
    var S = Math.min(w, h), x = w / 2, y = h / 2, r0 = S * 0.235, r1 = S * 0.43, v = sec * k, M = 100, i, half = Math.PI / M;
    for (i = 0; i < M; i++) { var a = i / M * 2 * Math.PI - Math.PI / 2 + half, e = i / M * 10, over = v - 10 > e, on = v > e, q = on ? (over ? 0.36 : 0.86) : 0.09, rr = r1 * (on ? 1 : 0.965) + (over ? S * 0.03 : 0);
      g.fillStyle = INK; g.beginPath(); g.moveTo(x + Math.cos(a - half * q) * r0, y + Math.sin(a - half * q) * r0); g.lineTo(x + Math.cos(a - half * q) * rr, y + Math.sin(a - half * q) * rr); g.lineTo(x + Math.cos(a + half * q) * rr, y + Math.sin(a + half * q) * rr); g.lineTo(x + Math.cos(a + half * q) * r0, y + Math.sin(a + half * q) * r0); g.closePath(); g.fill(); }
    var z = (v % 10) / 10 * 2 * Math.PI - Math.PI / 2; g.strokeStyle = GOLD; g.lineWidth = S * 0.005; g.beginPath(); g.moveTo(x + Math.cos(z) * r0 * 0.94, y + Math.sin(z) * r0 * 0.94); g.lineTo(x + Math.cos(z) * r1 * 1.09, y + Math.sin(z) * r1 * 1.09); g.stroke();
  }

  /* 天黑：按真实的日落过程画。t 0 = 太阳在地平线上 6°，0.25 = 日落，0.5 = 民用昏影结束（蓝调时刻），
     0.75 = 航海昏影结束，1 = 天文昏影结束、全黑。颜色：暖白 → 落日橙 → 蓝调 → 深夜，星星在后半段出现 */
  var SKY = [[0, [198, 208, 218], [244, 228, 204]], [0.2, [150, 160, 184], [240, 186, 128]], [0.3, [98, 108, 148], [226, 140, 104]], [0.42, [56, 68, 112], [150, 112, 122]],
    [0.55, [30, 40, 82], [62, 74, 118]], [0.75, [13, 17, 40], [26, 32, 62]], [1, [5, 6, 12], [9, 10, 18]]];
  var STARS = (function () { var r = rng(7), o = [], i; for (i = 0; i < 60; i++) o.push([r(), r() * 0.92, 0.5 + r() * 1.1, r()]); return o; })();
  function skyCol(t, k) { var i = 1; while (i < SKY.length - 1 && SKY[i][0] < t) i++; var a = SKY[i - 1], b = SKY[i]; return mix(a[k], b[k], Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0])))); }
  function sky(g, w, h, t, line) {
    t = Math.max(0, Math.min(1, t)); var S = Math.min(w, h), hy = h * 0.7, top = skyCol(t, 1), hor = skyCol(t, 2), gr = g.createLinearGradient(0, 0, 0, hy), i;
    gr.addColorStop(0, rgba(top, 1)); gr.addColorStop(1, rgba(hor, 1)); g.fillStyle = gr; g.fillRect(0, 0, w, hy);
    var sa = Math.max(0, Math.min(1, (t - 0.5) / 0.3)); if (sa > 0) STARS.forEach(function (z) { g.fillStyle = "rgba(255,255,255," + (sa * (0.35 + 0.6 * z[3])).toFixed(3) + ")"; g.beginPath(); g.arc(z[0] * w, z[1] * hy, z[2] * S / 600, 0, 7); g.fill(); });
    /* 太阳：高度 = 6° − 24°·t，过了 0.25 就沉到地平线下 */
    var R = S * 0.075, sy = hy - (0.25 - t) / 0.25 * hy * 0.42; if (sy - R < hy) { g.save(); g.beginPath(); g.rect(0, 0, w, hy); g.clip(); var gl = g.createRadialGradient(w * 0.68, sy, R * 0.6, w * 0.68, sy, R * 4.2); gl.addColorStop(0, "rgba(255,214,150,.42)"); gl.addColorStop(1, "rgba(255,214,150,0)"); g.fillStyle = gl; g.fillRect(0, 0, w, hy);
      g.fillStyle = rgba(mix([246, 214, 150], [238, 150, 96], Math.min(1, t / 0.25)), 1); g.beginPath(); g.arc(w * 0.68, sy, R, 0, 7); g.fill(); g.restore(); }
    gr = g.createLinearGradient(0, hy, 0, h); gr.addColorStop(0, rgba(mix(hor, top, 0.45), 1)); gr.addColorStop(1, rgba(mix(top, [4, 5, 10], 0.45), 1)); g.fillStyle = gr; g.fillRect(0, hy, w, h - hy);
    if (sy - R < hy + R * 2 && t < 0.34) { g.fillStyle = "rgba(255,206,150," + (0.22 * (1 - t / 0.34)).toFixed(3) + ")"; for (i = 0; i < 7; i++) g.fillRect(w * 0.68 - R * (1 - i * 0.1), hy + S * 0.012 + i * S * 0.022, R * 2 * (1 - i * 0.1), S * 0.006); }
    g.fillStyle = line ? "rgba(233,207,134,.7)" : "rgba(255,255,255,.18)"; g.fillRect(0, hy - S * 0.0015, w, S * 0.003);
  }

  /* 一笔：你画的那条线变成一束墨线；穿过黑圆的那一段，翻成白 */
  function strokeArt(g, w, h, pts, k) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; pts.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    var S = Math.min(w, h), tiny = Math.hypot(maxx - minx, maxy - miny) < 0.07, sc = Math.min(w * 0.72 / Math.max(0.2, maxx - minx), h * 0.66 / Math.max(0.2, maxy - miny)), cx = (minx + maxx) / 2, cy = (miny + maxy) / 2, P = [], i, j, x = w / 2, y = h / 2;
    if (tiny) { g.strokeStyle = INK; g.lineWidth = S * 0.0042; g.beginPath(); g.arc(x, y, S * 0.16 * k, 0, 7); g.stroke(); g.fillStyle = GOLD; g.beginPath(); g.arc(x, y, S * 0.016, 0, 7); g.fill(); return; }
    pts.forEach(function (p) { var X = x + (p[0] - cx) * sc, Y = y + (p[1] - cy) * sc, l = P[P.length - 1]; if (!l || Math.hypot(X - l[0], Y - l[1]) > S * 0.006) P.push([X, Y]); });
    for (var r = 0; r < 4; r++) P = P.map(function (p, i) { var a = P[i - 1], b = P[i + 1]; return a && b ? [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4] : p; });
    var m = P.length, L = Math.max(1, Math.round((m - 1) * k)), mid = P[Math.round((m - 1) * 0.6)], nn = P.map(function (p, i) { var a = P[Math.max(0, i - 3)], b = P[Math.min(m - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    var C = [x + (mid[0] - x) * 0.5, y + (mid[1] - y) * 0.5, S * 0.25];
    function draw(col) { g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "butt"; for (j = 0; j < 5; j++) { var e = (j / 4 - 0.5) * 2; g.lineWidth = S * (0.0018 + 0.0062 * (1 - Math.abs(e))); g.beginPath(); for (i = 0; i <= L; i++) { var q = i / (m - 1), o = e * S * 0.062 * (0.12 + Math.pow(Math.sin(q * Math.PI), 0.8)) * Math.cos(q * 4.2 + 0.35), X = P[i][0] + nn[i][0] * o, Y = P[i][1] + nn[i][1] * o; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } }
    draw(INK);
    g.fillStyle = GOLD; g.beginPath(); g.arc(P[L][0], P[L][1], S * 0.011, 0, 7); g.fill();
  }

  /* 朋友眼中的我：两个圆，左边是自己选的三个词，右边是朋友选的三个词；重合的词是金点，落在两个圆交叠的地方 */
  function venn(g, w, h, n, k) {
    var S = Math.min(w, h), x = w / 2, y = h / 2, R = S * 0.2, off = R * (1.25 - 0.63 * k), i, m = 3 - n; g.save(); g.strokeStyle = INK; g.lineWidth = Math.max(1, S * 0.0042);
    [-1, 1].forEach(function (s) { g.beginPath(); g.arc(x + s * off, y, R, 0, 7); g.stroke(); });
    g.globalAlpha = Math.max(0, Math.min(1, k * 2 - 1));
    for (i = 0; i < n; i++) { g.fillStyle = GOLD; g.beginPath(); g.arc(x, y + (i - (n - 1) / 2) * S * 0.058, S * 0.017, 0, 7); g.fill(); }
    [-1, 1].forEach(function (s) { for (i = 0; i < m; i++) { g.fillStyle = INK; g.beginPath(); g.arc(x + s * (off + R * 0.42), y + (i - (m - 1) / 2) * S * 0.058, S * 0.009, 0, 7); g.fill(); } });
    g.restore();
  }

  function art(g, w, h, o, k, t) {
    g.fillStyle = BG; g.fillRect(0, 0, w, h);
    if (o.kind === "ten") ring(g, w, h, o.sec, k); else if (o.kind === "dusk") sky(g, w, h, k < 1 ? o.t * k : o.t, true); else if (o.kind === "stroke") strokeArt(g, w, h, o.pts, k); else if (o.kind === "venn") venn(g, w, h, o.n, k); else emblem(g, w, h, o.e, o.style, k, o);
  }

  /* 结果卡 1080×1440：上面是画，下面像展签一样写字 */
  function wrap(g, s, max, en) { var out = [], line = "", parts = en ? s.split(/(?<= )/) : s.split(""); parts.forEach(function (p) { if (g.measureText(line + p).width > max && line) { if (!en && /[，。、！？”：；]/.test(p)) { line += p; return; } out.push(line.trim()); line = p; } else line += p; }); if (line.trim()) out.push(line.trim()); return out; }
  /* 数字：十秒写在圆心的空白里；天黑写成一张展签，贴在海面上 */
  function plate(g, w, h, a, num, unit, en) {
    if (!num) return; var S = Math.min(w, h), uf = "300 " + Math.round(S * (en ? 0.034 : 0.028)) + "px " + (en ? F.disp : F.serif); g.save();
    if (a.kind === "ten") { g.textAlign = "center"; g.fillStyle = INK; g.font = "300 " + Math.round(S * 0.15) + "px " + F.disp; g.fillText(num, w / 2, h / 2 + S * 0.035); g.font = uf; g.fillStyle = rgba(IV, 0.62); g.fillText(unit, w / 2, h / 2 + S * 0.095); }
    else { g.font = uf; var pw = Math.max(S * 0.3, g.measureText(unit).width) + S * 0.08, ph = S * 0.205, x = S * 0.09, y = h - ph - S * 0.048; g.fillStyle = BG; g.fillRect(x, y, pw, ph); g.fillStyle = INK; g.font = "300 " + Math.round(S * 0.115) + "px " + F.disp; g.fillText(num, x + S * 0.036, y + S * 0.108); g.font = uf; g.fillStyle = rgba(IV, 0.62); g.fillText(unit, x + S * 0.04, y + S * 0.165); }
    g.restore();
  }
  function card(o) {
    var W = 1080, H = 1440, c = mk(W, H), g = c.getContext("2d"), en = o.en, M = 84, aH = 920; g.fillStyle = BG; g.fillRect(0, 0, W, H);
    var a = mk(W, aH), ag = a.getContext("2d"); art(ag, W, aH, o.art, 1, 0); g.drawImage(a, 0, 0);
    g.textBaseline = "alphabetic"; plate(g, W, aH, o.art, o.num, o.unit, en);
    g.fillStyle = rgba(IV, 0.58); g.font = "300 " + (en ? 32 : 27) + "px " + (en ? F.disp : F.serif); g.fillText(o.title, M, aH + 66);
    var y = aH + 162, big = en ? 92 : 78; g.fillStyle = rgba(IV, 1); do { g.font = "300 " + big + "px " + (en ? F.disp : F.serif); big -= 4; } while (g.measureText(o.name).width > W - 2 * M && big > 40); g.fillText(o.name, M, y);
    y += 70; g.fillStyle = rgba(AM, 1); g.font = "300 " + (en ? 42 : 36) + "px " + (en ? F.disp : F.serif); wrap(g, o.line, W - 2 * M, en).slice(0, 2).forEach(function (l) { g.fillText(l, M, y); y += 56; });
    if (o.sub) { y += 6; g.fillStyle = rgba(IV, 0.58); g.font = "300 " + (en ? 32 : 27) + "px " + (en ? F.disp : F.serif); wrap(g, o.sub, W - 2 * M, en).slice(0, 2).forEach(function (l) { g.fillText(l, M, y); y += 44; }); }
    g.strokeStyle = rgba(IV, 0.16); g.lineWidth = 1; g.beginPath(); g.moveTo(M, H - 116); g.lineTo(W - M, H - 116); g.stroke();
    g.fillStyle = rgba(IV, 0.6); g.font = "24px " + F.mono; g.fillText("amber319.com/play", M, H - 66); g.textAlign = "right"; g.font = "300 " + (en ? 28 : 24) + "px " + (en ? F.disp : F.serif); if (o.fun !== false) g.fillText(en ? "Just for fun" : "仅供娱乐", W - M, H - 66);
    return c;
  }
  root.PlayArt = { art: art, card: card, plate: plate, sky: sky, mk: mk, BG: BG };
})(window);
