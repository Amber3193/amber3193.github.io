/*! 小测试 · 画面（纯 Canvas，无图片素材、无依赖）
 *
 * 一套画法：画面分成黑、白两块，同一个形象横跨两边——在白纸上是黑线，进到黑里翻成白线。
 * 形状取自系统自带的图形字（只拿轮廓和明暗，不直接显示），六个答题类各用一种线：
 *   h 横线（城市）  v 竖线（古代）  s 螺旋（恋爱）  d 斜线（天赋）  c 同心圆（动物）  x 波纹（打工人）
 * 十秒 = 一圈 100 根线；天黑 = 黑线一点点变粗，把白吃掉；一笔 = 你自己画的那条线。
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

  /* 把图形字变成一张「高度图」：alpha 决定哪里隆起，明暗决定哪里亮 */
  var N = 340, cache = {};
  function field(emoji) {
    if (cache[emoji]) return cache[emoji];
    var c = mk(N, N), g = c.getContext("2d", { willReadFrequently: true });
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = Math.round(N * 0.6) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.fillStyle = "#fff"; g.fillText(emoji, N / 2, N / 2);
    var d = g.getImageData(0, 0, N, N).data, A = new Float32Array(N * N), L = new Float32Array(N * N), i, x, y, sx = 0, sy = 0, m = 0;
    for (i = 0; i < N * N; i++) { A[i] = d[i * 4 + 3] / 255; L[i] = (d[i * 4] * 0.35 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.15) / 255; x = i % N; y = (i / N) | 0; sx += x * A[i]; sy += y * A[i]; m += A[i]; }
    /* 明暗按这个图形自己的范围拉开，黑猫和白兔都看得清 */
    var B = new Uint32Array(64), cnt = 0, acc = 0, lo = 0, hi = 1; for (i = 0; i < N * N; i++) if (A[i] > 0.8) { B[Math.min(63, (L[i] * 64) | 0)]++; cnt++; }
    for (i = 0; i < 64; i++) { acc += B[i]; if (acc < cnt * 0.06) lo = (i + 1) / 64; if (acc < cnt * 0.94) hi = (i + 1) / 64; }
    for (i = 0; i < N * N; i++) L[i] = A[i] * (hi - lo > 0.06 ? Math.max(0, Math.min(1, (L[i] - lo) / (hi - lo))) : 0.6);
    function blur(src, r) { var t = new Float32Array(N * N), o = new Float32Array(N * N), a, b, k, s, p;
      for (b = 0; b < N; b++) { s = 0; for (k = -r; k <= r; k++) s += src[b * N + Math.max(0, Math.min(N - 1, k))]; for (a = 0; a < N; a++) { t[b * N + a] = s / (2 * r + 1); s += src[b * N + Math.min(N - 1, a + r + 1)] - src[b * N + Math.max(0, a - r)]; } }
      for (a = 0; a < N; a++) { s = 0; for (k = -r; k <= r; k++) s += t[Math.max(0, Math.min(N - 1, k)) * N + a]; for (b = 0; b < N; b++) { o[b * N + a] = s / (2 * r + 1); p = Math.min(N - 1, b + r + 1); s += t[p * N + a] - t[Math.max(0, b - r) * N + a]; } }
      return o; }
    var res = { h: blur(blur(A, 7), 6), l: blur(L, 1), a: blur(A, 1), cx: m ? sx / m : N / 2, cy: m ? sy / m : N / 2, ok: m > N * N * 0.02 };
    return cache[emoji] = res;
  }
  function at(arr, x, y) { if (x < 0 || y < 0 || x >= N - 1 || y >= N - 1) return 0; var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * N + x0;
    return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fy) + (arr[i + N] * (1 - fx) + arr[i + N + 1] * fx) * fy; }

  /* ---------- 黑白各占一块 ----------
   * 参考：瓦萨雷里《斑马》（没有轮廓线，只靠黑白条纹显形）、布里奇特·莱利（黑白的边界就是画面）、
   *       比亚兹莱（大块黑对大块白）、杉本博司《海景》（一条海平线分开明暗）。只取方法，画面全部由代码生成。
   * 黑的那一块怎么切，跟测试内容有关： */
  function zone(g, w, h, style) {
    var S = Math.min(w, h), x = w / 2, y = h / 2, i; g.beginPath();
    if (style === "h") { g.moveTo(0, h * 0.56); for (i = 0; i <= 40; i++) g.lineTo(w * i / 40, h * 0.56 + Math.sin(i / 40 * 7 + 0.6) * S * 0.018 + Math.sin(i / 40 * 3) * S * 0.02); g.lineTo(w, h); g.lineTo(0, h); }   // 城市：天和地
    else if (style === "s") { g.moveTo(x, 0); g.bezierCurveTo(x + S * 0.34, h * 0.28, x - S * 0.34, h * 0.72, x, h); g.lineTo(w, h); g.lineTo(w, 0); }        // 恋爱：两个人，边界互相让一点
    else if (style === "c") g.arc(x + S * 0.13, y - S * 0.07, S * 0.33, 0, 7);                                                                                 // 深夜动物：一轮黑月亮
    else if (style === "v") { var d = S * 0.25; g.moveTo(x - d, h); g.lineTo(x - d, y - S * 0.1); g.arc(x, y - S * 0.1, d, Math.PI, 0); g.lineTo(x + d, h); }   // 古代：一道门
    else if (style === "d") { g.moveTo(w, 0); g.lineTo(w, h); g.lineTo(0, h); }                                                                                // 天赋：一半露在外面，一半藏着
    else { g.rect(0, 0, x, y); g.rect(x, y, w - x, h - y); }                                                                                                   // 打工人：格子间
    g.closePath();
  }
  function clipOut(g, w, h, fn) { g.beginPath(); fn(g); g.rect(0, 0, w, h); g.clip("evenodd"); }

  /* k：0 = 一组平静的细线，1 = 形状完全浮现。线的粗细就是明暗 */
  function emblem(g, w, h, emoji, style, k, t, gap) {
    var f = field(emoji), S = Math.min(w, h), u = S / 1000, scale = N / (S * 1.04), ox = w / 2, oy = h / 2, stp = 6 * u, amp = 9 * u * k; gap = (gap || 10.5) * u;
    function smp(x, y) { var fx = (x - ox) * scale + f.cx, fy = (y - oy) * scale + f.cy; return [at(f.h, fx, fy), at(f.l, fx, fy), at(f.a, fx, fy)]; }
    var INKP = new Path2D(), PAPP = new Path2D();
    function line(fn, n) {
      var P = [], j, q, s, d;
      for (j = 0; j <= n; j++) { q = fn(j); s = smp(q[0], q[1]); d = s[0] * amp; var A = Math.max(0, Math.min(1, (s[2] - 0.3) * 2.5)) * k, l = s[2] > 0.05 ? Math.min(1, s[1] / s[2]) : 0;
        P.push([q[0] + q[2] * d, q[1] + q[3] * d, 0.06 * (1 - A) + A * (0.3 + 0.62 * (1 - l)), 0.06 * (1 - A) + A * (0.3 + 0.62 * l), q[2], q[3]]); }
      [[INKP, 2], [PAPP, 3]].forEach(function (o) { var p = o[0], c = o[1], i; for (i = 0; i <= n; i++) { var z = P[i], r = z[c] * gap / 2; i ? p.lineTo(z[0] + z[4] * r, z[1] + z[5] * r) : p.moveTo(z[0] + z[4] * r, z[1] + z[5] * r); } for (i = n; i >= 0; i--) { z = P[i]; r = z[c] * gap / 2; p.lineTo(z[0] - z[4] * r, z[1] - z[5] * r); } p.closePath(); });
    }
    var a, b, n;
    if (style === "h" || style === "x") { for (b = gap / 2; b < h; b += gap) (function (b) { line(function (j) { return [j * stp, b, 0, -1]; }, Math.ceil(w / stp)); })(b); }
    else if (style === "v") { for (a = gap / 2; a < w; a += gap) (function (a) { line(function (j) { return [a, j * stp, -1, 0]; }, Math.ceil(h / stp)); })(a); }
    else if (style === "d") { var R2 = Math.hypot(w, h) / 2, c45 = Math.SQRT1_2; for (a = -R2; a < R2; a += gap) (function (a) { line(function (j) { var q = -R2 + j * stp; return [ox + (q + a) * c45, oy + (-q + a) * c45, -c45, -c45]; }, Math.ceil(2 * R2 / stp)); })(a); }
    else if (style === "c") { for (a = gap * 0.5; a < Math.hypot(w, h) / 2; a += gap) (function (a) { n = Math.max(24, Math.ceil(2 * Math.PI * a / stp)); line(function (j) { var q = j / n * 2 * Math.PI, cx = Math.cos(q), cy = Math.sin(q); return [ox + cx * a, oy + cy * a, cx, cy]; }, n); })(a); }
    else { var total = Math.hypot(w, h) / 2 / gap * 2 * Math.PI, pts = [], q0 = 0.4; while (q0 < total) { pts.push(q0); q0 += stp / Math.max(stp * 1.5, gap * q0 / (2 * Math.PI)); }
      line(function (j) { var q = pts[j], r = gap * q / (2 * Math.PI), cx = Math.cos(q), cy = Math.sin(q); return [ox + cx * r, oy + cy * r, cx, cy]; }, pts.length - 1); }
    var rule = style === "s" || style === "c" ? "nonzero" : "nonzero";
    g.fillStyle = INK; g.save(); clipOut(g, w, h, function (g) { zoneInto(g, w, h, style); }); g.fill(INKP, rule); g.restore();
    g.save(); zone(g, w, h, style); g.fillStyle = INK; g.fill(); g.clip(); g.fillStyle = BG; g.fill(PAPP, rule); g.restore();
  }
  /* evenodd 反选：同一条边界再描一次，不清掉当前路径 */
  function zoneInto(g, w, h, style) { var bp = g.beginPath; g.beginPath = function () {}; zone(g, w, h, style); g.beginPath = bp; }

  /* 十秒：一圈 100 根线 = 十秒。你等到哪里，黑就铺到哪里；超过十秒的部分反过来吃掉黑 */
  function ring(g, w, h, sec, k) {
    var S = Math.min(w, h), x = w / 2, y = h / 2, r0 = S * 0.235, r1 = S * 0.43, v = sec * k, M = 100, i, half = Math.PI / M;
    for (i = 0; i < M; i++) { var a = i / M * 2 * Math.PI - Math.PI / 2 + half, e = i / M * 10, over = v - 10 > e, on = v > e, q = on ? (over ? 0.36 : 0.86) : 0.09, rr = r1 * (on ? 1 : 0.965) + (over ? S * 0.03 : 0);
      g.fillStyle = INK; g.beginPath(); g.moveTo(x + Math.cos(a - half * q) * r0, y + Math.sin(a - half * q) * r0); g.lineTo(x + Math.cos(a - half * q) * rr, y + Math.sin(a - half * q) * rr); g.lineTo(x + Math.cos(a + half * q) * rr, y + Math.sin(a + half * q) * rr); g.lineTo(x + Math.cos(a + half * q) * r0, y + Math.sin(a + half * q) * r0); g.closePath(); g.fill(); }
    var z = (v % 10) / 10 * 2 * Math.PI - Math.PI / 2; g.strokeStyle = GOLD; g.lineWidth = S * 0.005; g.beginPath(); g.moveTo(x + Math.cos(z) * r0 * 0.94, y + Math.sin(z) * r0 * 0.94); g.lineTo(x + Math.cos(z) * r1 * 1.09, y + Math.sin(z) * r1 * 1.09); g.stroke();
  }

  /* 天黑：整片天由横线织成，夜不是变暗，是黑线一点点变粗，把白吃掉。t 0 = 白天的末尾，1 = 全黑 */
  function sky(g, w, h, t, line) {
    var S = Math.min(w, h), hy = h * 0.7, gap = S * 0.0165, y, i; g.fillStyle = BG; g.fillRect(0, 0, w, h); g.fillStyle = INK;
    function cov(v) { return Math.max(0.05, Math.min(1, v)); }
    for (y = hy - gap / 2, i = 0; y > -gap; y -= gap, i++) { var up = (hy - y) / hy, c = cov(t * 1.28 - 0.2 + (up - 0.42) * 0.5 * (1 - Math.abs(t - 0.5))); g.fillRect(0, y - gap * c / 2, w, gap * c + (c >= 1 ? 1 : 0)); }
    for (y = hy + gap / 2; y < h + gap; y += gap) { var dn = (y - hy) / (h - hy); c = cov(0.34 + t * 0.95 + dn * 0.25); g.beginPath(); for (var x = 0; x <= w + 1; x += w / 70) { var o = Math.sin(x / w * 26 + y * 0.11) * gap * 0.16 * (1 - c); x ? g.lineTo(x, y - gap * c / 2 + o) : g.moveTo(x, y - gap * c / 2 + o); } for (x = w; x >= -1; x -= w / 70) g.lineTo(x, y + gap * c / 2 + Math.sin(x / w * 26 + y * 0.11) * gap * 0.16 * (1 - c) + (c >= 1 ? 1 : 0)); g.closePath(); g.fill(); }
    /* 一轮太阳慢慢落下去，颜色永远和天相反 */
    var R = S * 0.105, sy = h * 0.3 + t * h * 0.36; g.save(); g.beginPath(); g.rect(0, 0, w, hy); g.clip(); g.beginPath(); g.arc(w * 0.68, sy, R, 0, 7); g.fillStyle = t < 0.5 ? INK : BG; g.fill(); g.restore();
    g.fillStyle = line ? GOLD : INK; g.fillRect(0, hy - S * 0.002, w, S * (line ? 0.006 : 0.004));
  }

  /* 一笔：你画的那条线变成一束墨线；穿过黑圆的那一段，翻成白 */
  function strokeArt(g, w, h, pts, k) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; pts.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    var S = Math.min(w, h), tiny = Math.hypot(maxx - minx, maxy - miny) < 0.07, sc = Math.min(w * 0.72 / Math.max(0.2, maxx - minx), h * 0.66 / Math.max(0.2, maxy - miny)), cx = (minx + maxx) / 2, cy = (miny + maxy) / 2, P = [], i, j, x = w / 2, y = h / 2;
    if (tiny) { g.fillStyle = INK; g.beginPath(); g.arc(x, y, S * 0.31 * k, 0, 7); g.fill(); g.fillStyle = BG; g.beginPath(); g.arc(x + S * 0.07, y - S * 0.06, S * 0.022 * k, 0, 7); g.fill(); return; }
    pts.forEach(function (p) { var X = x + (p[0] - cx) * sc, Y = y + (p[1] - cy) * sc, l = P[P.length - 1]; if (!l || Math.hypot(X - l[0], Y - l[1]) > S * 0.006) P.push([X, Y]); });
    for (var r = 0; r < 4; r++) P = P.map(function (p, i) { var a = P[i - 1], b = P[i + 1]; return a && b ? [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4] : p; });
    var m = P.length, L = Math.max(1, Math.round((m - 1) * k)), mid = P[Math.round((m - 1) * 0.6)], nn = P.map(function (p, i) { var a = P[Math.max(0, i - 3)], b = P[Math.min(m - 1, i + 3)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    var C = [x + (mid[0] - x) * 0.5, y + (mid[1] - y) * 0.5, S * 0.25];
    function draw(col) { g.strokeStyle = col; g.lineJoin = "round"; g.lineCap = "butt"; for (j = 0; j < 13; j++) { var e = (j / 12 - 0.5) * 2; g.lineWidth = S * (0.0018 + 0.0062 * (1 - Math.abs(e))); g.beginPath(); for (i = 0; i <= L; i++) { var q = i / (m - 1), o = e * S * 0.062 * (0.12 + Math.pow(Math.sin(q * Math.PI), 0.8)) * Math.cos(q * 4.2 + 0.35), X = P[i][0] + nn[i][0] * o, Y = P[i][1] + nn[i][1] * o; i ? g.lineTo(X, Y) : g.moveTo(X, Y); } g.stroke(); } }
    draw(INK); g.save(); g.beginPath(); g.arc(C[0], C[1], C[2], 0, 7); g.fillStyle = INK; g.fill(); g.clip(); draw(BG); g.restore();
    g.fillStyle = GOLD; g.beginPath(); g.arc(P[L][0], P[L][1], S * 0.011, 0, 7); g.fill();
  }

  function art(g, w, h, o, k, t) {
    g.fillStyle = BG; g.fillRect(0, 0, w, h);
    if (o.kind === "ten") ring(g, w, h, o.sec, k); else if (o.kind === "dusk") sky(g, w, h, k < 1 ? o.t * k : o.t, true); else if (o.kind === "stroke") strokeArt(g, w, h, o.pts, k); else emblem(g, w, h, o.e, o.style, k, t, o.gap);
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
    g.fillStyle = rgba(IV, 0.6); g.font = "24px " + F.mono; g.fillText("amber319.com/play", M, H - 66); g.textAlign = "right"; g.font = "300 " + (en ? 28 : 24) + "px " + (en ? F.disp : F.serif); g.fillText(en ? "Just for fun" : "仅供娱乐", W - M, H - 66);
    return c;
  }
  root.PlayArt = { art: art, card: card, plate: plate, sky: sky, mk: mk, BG: BG };
})(window);
