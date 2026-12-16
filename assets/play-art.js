/*! 小测试 · 画面（纯 Canvas，无图片素材、无依赖）
 *
 * 一套画法：一组细线经过一个看不见的形状，被它顶起来、照亮——和首页「一根金线」是同一种语言。
 * 形状取自系统自带的图形字（只拿轮廓和明暗，不直接显示），六个答题类各用一种线：
 *   h 横线（城市）  v 竖线（古代）  s 螺旋（恋爱）  d 斜线（天赋）  c 同心圆（动物）  x 波纹（打工人）
 * 十秒 = 一圈光；天黑 = 你说「已经是夜」那一刻的天；一笔 = 你自己画的那条线。
 */
(function (root) {
  "use strict";
  var BG = "#0c0b0a", IV = [236, 230, 220], AM = [214, 172, 126];
  var F = { serif: '"Noto Serif SC","Songti SC","STSong","Noto Serif CJK SC",serif', disp: '"Cormorant Garamond","Cormorant",Georgia,"Times New Roman",serif',
    mono: '"DM Mono",ui-monospace,Menlo,monospace', sans: '-apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue","Microsoft YaHei",sans-serif' };
  function mk(w, h) { var c = document.createElement("canvas"); c.width = w; c.height = h; return c; }
  function rgba(c, a) { return "rgba(" + c[0] + "," + c[1] + "," + c[2] + "," + a + ")"; }
  function mix(a, b, t) { return [0, 1, 2].map(function (i) { return Math.round(a[i] + (b[i] - a[i]) * t); }); }
  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

  /* 把图形字变成一张「高度图」：alpha 决定哪里隆起，明暗决定哪里亮 */
  var N = 220, cache = {};
  function field(emoji) {
    if (cache[emoji]) return cache[emoji];
    var c = mk(N, N), g = c.getContext("2d", { willReadFrequently: true });
    g.textAlign = "center"; g.textBaseline = "middle"; g.font = Math.round(N * 0.6) + 'px "Apple Color Emoji","Segoe UI Emoji","Noto Color Emoji",sans-serif';
    g.fillStyle = "#fff"; g.fillText(emoji, N / 2, N / 2);
    var d = g.getImageData(0, 0, N, N).data, A = new Float32Array(N * N), L = new Float32Array(N * N), i, x, y, sx = 0, sy = 0, m = 0;
    for (i = 0; i < N * N; i++) { A[i] = d[i * 4 + 3] / 255; L[i] = (d[i * 4] * 0.35 + d[i * 4 + 1] * 0.5 + d[i * 4 + 2] * 0.15) / 255; x = i % N; y = (i / N) | 0; sx += x * A[i]; sy += y * A[i]; m += A[i]; }
    /* 明暗按这个图形自己的范围拉开，黑猫和白兔都看得清 */
    var lo = 1, hi = 0; for (i = 0; i < N * N; i++) if (A[i] > 0.8) { if (L[i] < lo) lo = L[i]; if (L[i] > hi) hi = L[i]; }
    for (i = 0; i < N * N; i++) L[i] = A[i] * (0.4 + 0.6 * Math.pow(hi - lo > 0.08 ? Math.max(0, Math.min(1, (L[i] - lo) / (hi - lo))) : 0.7, 0.75));
    function blur(src, r) { var t = new Float32Array(N * N), o = new Float32Array(N * N), a, b, k, s, p;
      for (b = 0; b < N; b++) { s = 0; for (k = -r; k <= r; k++) s += src[b * N + Math.max(0, Math.min(N - 1, k))]; for (a = 0; a < N; a++) { t[b * N + a] = s / (2 * r + 1); s += src[b * N + Math.min(N - 1, a + r + 1)] - src[b * N + Math.max(0, a - r)]; } }
      for (a = 0; a < N; a++) { s = 0; for (k = -r; k <= r; k++) s += t[Math.max(0, Math.min(N - 1, k)) * N + a]; for (b = 0; b < N; b++) { o[b * N + a] = s / (2 * r + 1); p = Math.min(N - 1, b + r + 1); s += t[p * N + a] - t[Math.max(0, b - r) * N + a]; } }
      return o; }
    var res = { h: blur(blur(A, 5), 4), l: blur(L, 1), a: blur(A, 1), cx: m ? sx / m : N / 2, cy: m ? sy / m : N / 2, ok: m > N * N * 0.02 };
    return cache[emoji] = res;
  }
  function at(arr, x, y) { if (x < 0 || y < 0 || x >= N - 1 || y >= N - 1) return 0; var x0 = x | 0, y0 = y | 0, fx = x - x0, fy = y - y0, i = y0 * N + x0;
    return (arr[i] * (1 - fx) + arr[i + 1] * fx) * (1 - fy) + (arr[i + N] * (1 - fx) + arr[i + N + 1] * fx) * fy; }

  /* k：0 = 一组平静的细线，1 = 形状完全浮现；t：轻轻的呼吸 */
  function emblem(g, w, h, emoji, style, k, t, gap) {
    var f = field(emoji), S = Math.min(w, h), u = S / 1000, scale = N / (S * 1.04), ox = w / 2, oy = h / 2, LV = 9, paths = [], i;
    t = t || 0; gap = (gap || 9.5) * u; var amp = 20 * u * k, stp = 5 * u;
    for (i = 0; i < LV; i++) paths.push(new Path2D());
    function smp(x, y) { var fx = (x - ox) * scale + f.cx, fy = (y - oy) * scale + f.cy; return [at(f.h, fx, fy), at(f.l, fx, fy), at(f.a, fx, fy)]; }
    function line(fn, n) {   /* fn(j) → [x, y, 法线x, 法线y, 边缘淡出] */
      var px, py, has = false, lv0 = -1;
      for (var j = 0; j <= n; j++) { var q = fn(j), s = smp(q[0], q[1]), d = s[0] * amp + Math.sin(q[0] * 0.006 / u + q[1] * 0.004 / u + t * 0.5) * 2.2 * u,
          x = q[0] + q[2] * d, y = q[1] + q[3] * d, b = q[4] * (0.1 + 0.02 * (1 - k)) * (1 - 0.35 * s[2] * k) + s[1] * k * 0.95, lv = Math.max(0, Math.min(LV - 1, Math.round(b * (LV - 1))));
        if (has) { if (lv !== lv0) { paths[lv].moveTo(px, py); lv0 = lv; } paths[lv].lineTo(x, y); }
        px = x; py = y; if (!has) { has = true; lv0 = -1; } }
    }
    function fade(x, y) { var r = Math.hypot((x - ox) / (w * 0.56), (y - oy) / (h * 0.56)); return Math.max(0, Math.min(1, (1.05 - r) * 2.4)); }
    var a, b, n;
    if (style === "h" || style === "x") { for (b = gap / 2; b < h; b += gap) (function (b) { line(function (j) { var x = j * stp, y = b + (style === "x" ? Math.sin(x / (46 * u)) * 5 * u : 0); return [x, y, 0, -1, fade(x, y)]; }, Math.ceil(w / stp)); })(b); }
    else if (style === "v") { for (a = gap / 2; a < w; a += gap) (function (a) { line(function (j) { var y = j * stp; return [a, y, -1, 0, fade(a, y)]; }, Math.ceil(h / stp)); })(a); }
    else if (style === "d") { var R2 = Math.hypot(w, h) / 2, c45 = Math.SQRT1_2; for (a = -R2; a < R2; a += gap) (function (a) { line(function (j) { var q = -R2 + j * stp, x = ox + (q + a) * c45, y = oy + (-q + a) * c45; return [x, y, -c45, -c45, fade(x, y)]; }, Math.ceil(2 * R2 / stp)); })(a); }
    else if (style === "c") { for (a = gap; a < Math.hypot(w, h) / 2; a += gap) (function (a) { n = Math.max(24, Math.ceil(2 * Math.PI * a / stp)); line(function (j) { var q = j / n * 2 * Math.PI, cx = Math.cos(q), cy = Math.sin(q), x = ox + cx * a, y = oy + cy * a; return [x, y, cx * 0.7, cy * 0.7, fade(x, y)]; }, n); })(a); }
    else { /* s 螺旋：整幅画是一根线 */ var turns = Math.hypot(w, h) / 2 / gap, total = turns * 2 * Math.PI, pts = [], q0 = 0.6;
      while (q0 < total) { pts.push(q0); q0 += stp / Math.max(stp * 1.5, gap * q0 / (2 * Math.PI)); }
      line(function (j) { var q = pts[j], r = gap * q / (2 * Math.PI), cx = Math.cos(q), cy = Math.sin(q), x = ox + cx * r, y = oy + cy * r; return [x, y, cx * 0.7, cy * 0.7, fade(x, y)]; }, pts.length - 1); }
    g.save(); g.lineJoin = "round";
    for (i = 1; i < LV; i++) { var v = i / (LV - 1); g.strokeStyle = rgba(mix(IV, v > 0.75 ? [255, 226, 186] : AM, Math.min(1, v * 1.7)), (0.1 + 0.86 * v).toFixed(3)); g.lineWidth = (0.9 + v * 2.4) * u; g.stroke(paths[i]); }
    g.restore();
  }
  function glow(g, x, y, r, c, a) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, rgba(c, a)); q.addColorStop(1, rgba(c, 0)); g.fillStyle = q; g.fillRect(x - r, y - r, 2 * r, 2 * r); }

  /* 十秒：外圈是真正的十秒，金线是你的十秒；多出来的部分绕进里圈 */
  function ring(g, w, h, sec, k, t) {
    var S = Math.min(w, h), x = w / 2, y = h / 2, R = S * 0.33, i, total = sec / 10 * 2 * Math.PI * k, n = 46;
    glow(g, x, y, S * 0.62, AM, 0.10);
    for (i = 0; i < 100; i++) { var a = i / 100 * 2 * Math.PI - Math.PI / 2, big = i % 10 === 0; g.strokeStyle = rgba(IV, big ? 0.5 : 0.16); g.lineWidth = S * 0.0014; g.beginPath(); g.moveTo(x + Math.cos(a) * R * 1.2, y + Math.sin(a) * R * 1.2); g.lineTo(x + Math.cos(a) * R * (big ? 1.27 : 1.235), y + Math.sin(a) * R * (big ? 1.27 : 1.235)); g.stroke(); }
    for (i = 0; i < n; i++) { var e = (i / (n - 1) - 0.5) * 2; g.strokeStyle = rgba(mix(AM, [255, 232, 200], 1 - Math.abs(e)), (0.10 + 0.5 * (1 - Math.abs(e))).toFixed(3)); g.lineWidth = S * 0.0016; g.beginPath();
      for (var q = 0; ; q += 0.03) { if (q > total) q = total; var rr = R * (1 - 0.09 * q / (2 * Math.PI)) + e * S * 0.034 * Math.sin(q * 1.5 + 0.6 + (t || 0) * 0.25) + Math.sin(q * 5 + i) * S * 0.0012, an = q - Math.PI / 2; q ? g.lineTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr) : g.moveTo(x + Math.cos(an) * rr, y + Math.sin(an) * rr); if (q >= total) break; } g.stroke(); }
    var end = total - Math.PI / 2, er = R * (1 - 0.09 * total / (2 * Math.PI)); glow(g, x + Math.cos(end) * er, y + Math.sin(end) * er, S * 0.07, [255, 236, 210], 0.9);
  }

  /* 天：t 0 = 日落前的金色，1 = 全黑的夜。颜色都压过饱和度 */
  var SKY = [[0, [92, 104, 124], [206, 150, 106], [232, 188, 136]], [0.28, [56, 66, 92], [150, 104, 92], [214, 148, 104]], [0.5, [32, 40, 64], [78, 74, 96], [160, 110, 92]], [0.72, [17, 21, 36], [34, 40, 62], [74, 64, 76]], [1, [7, 8, 13], [10, 12, 19], [15, 17, 25]]];
  function skyAt(t) { for (var i = 1; i < SKY.length; i++) if (t <= SKY[i][0]) { var a = SKY[i - 1], b = SKY[i], k = (t - a[0]) / (b[0] - a[0]); return [1, 2, 3].map(function (j) { return mix(a[j], b[j], k); }); } return SKY[4].slice(1); }
  function sky(g, w, h, t, line) {
    var c = skyAt(t), hy = h * 0.7, q = g.createLinearGradient(0, 0, 0, hy), i; q.addColorStop(0, rgba(c[0], 1)); q.addColorStop(0.62, rgba(c[1], 1)); q.addColorStop(1, rgba(c[2], 1)); g.fillStyle = q; g.fillRect(0, 0, w, hy + 1);
    q = g.createLinearGradient(0, hy, 0, h); q.addColorStop(0, rgba(mix(c[2], [8, 8, 10], 0.55), 1)); q.addColorStop(1, rgba(mix(c[0], [8, 8, 10], 0.72), 1)); g.fillStyle = q; g.fillRect(0, hy, w, h - hy);
    var r = rng(7), st = Math.max(0, (t - 0.42) / 0.58); for (i = 0; i < 90; i++) { var x = r() * w, y = Math.pow(r(), 1.4) * hy * 0.9, m = r(), s = r(); if (m < st) { g.fillStyle = rgba([240, 236, 226], (0.25 + 0.6 * s) * Math.min(1, (st - m) * 3)); g.beginPath(); g.arc(x, y, w * (0.0009 + 0.0012 * s), 0, 7); g.fill(); } }
    g.lineWidth = Math.max(0.6, w * 0.001); for (i = 0; i < 22; i++) { var yy = hy + Math.pow(i / 21, 1.7) * (h - hy); g.strokeStyle = rgba(mix(c[2], IV, 0.3), 0.16 * (1 - i / 24)); g.beginPath(); for (x = 0; x <= w; x += w / 60) { var y2 = yy + Math.sin(x / w * 18 + i * 1.7) * w * 0.0012 * (1 + i * 0.3); x ? g.lineTo(x, y2) : g.moveTo(x, y2); } g.stroke(); }
    g.strokeStyle = line ? rgba([255, 214, 160], 0.95) : rgba(IV, 0.22); g.lineWidth = line ? w * 0.002 : Math.max(0.6, w * 0.001); g.beginPath(); g.moveTo(0, hy); g.lineTo(w, hy); g.stroke();
  }

  /* 一笔：用你画的那条线，拉出一束光 */
  function strokeArt(g, w, h, pts, k, t) {
    var minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9; pts.forEach(function (p) { minx = Math.min(minx, p[0]); maxx = Math.max(maxx, p[0]); miny = Math.min(miny, p[1]); maxy = Math.max(maxy, p[1]); });
    var S = Math.min(w, h), tiny = Math.hypot(maxx - minx, maxy - miny) < 0.07, sc = tiny ? S * 0.5 : Math.min(w * 0.7 / Math.max(0.2, maxx - minx), h * 0.66 / Math.max(0.2, maxy - miny)), cx = (minx + maxx) / 2, cy = (miny + maxy) / 2, P = [], i, j;
    pts.forEach(function (p) { var x = w / 2 + (p[0] - cx) * sc, y = h / 2 + (p[1] - cy) * sc, l = P[P.length - 1]; if (!l || Math.hypot(x - l[0], y - l[1]) > S * 0.006) P.push([x, y]); });
    for (var r = 0; r < 3; r++) P = P.map(function (p, i) { var a = P[i - 1], b = P[i + 1]; return a && b ? [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4] : p; });
    var m = P.length, L = Math.max(1, Math.round((m - 1) * k));
    if (tiny || m < 4) { glow(g, w / 2, h / 2, S * 0.5 * k, AM, 0.22); glow(g, w / 2, h / 2, S * 0.13 * k, [255, 238, 214], 0.95); for (i = 1; i < 40; i++) { g.strokeStyle = rgba(AM, (0.26 * (1 - i / 40) * k).toFixed(3)); g.lineWidth = S * 0.0013; g.beginPath(); g.arc(w / 2, h / 2, S * 0.013 * i * k, 0, 7); g.stroke(); } return; }
    var nn = P.map(function (p, i) { var a = P[Math.max(0, i - 2)], b = P[Math.min(m - 1, i + 2)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l, (b[0] - a[0]) / l]; });
    g.globalCompositeOperation = "lighter"; g.lineJoin = "round";
    for (j = 0; j < 64; j++) { var e = (j / 63 - 0.5) * 2; g.strokeStyle = rgba(mix([196, 150, 112], [255, 234, 206], Math.pow(1 - Math.abs(e), 1.5)), (0.07 + 0.24 * (1 - Math.abs(e))).toFixed(3)); g.lineWidth = S * 0.0015; g.beginPath();
      for (i = 0; i <= L; i++) { var q = i / (m - 1), o = e * S * 0.075 * (0.25 + Math.sin(q * Math.PI)) * Math.cos(q * 5 + 0.5 + (t || 0) * 0.3), x = P[i][0] + nn[i][0] * o, y = P[i][1] + nn[i][1] * o; i ? g.lineTo(x, y) : g.moveTo(x, y); } g.stroke(); }
    g.globalCompositeOperation = "source-over"; glow(g, P[L][0], P[L][1], S * 0.06, [255, 238, 214], 0.85);
  }

  function art(g, w, h, o, k, t) {
    g.fillStyle = BG; g.fillRect(0, 0, w, h);
    if (o.kind === "ten") ring(g, w, h, o.sec, k, t); else if (o.kind === "dusk") { sky(g, w, h, k < 1 ? o.t * k : o.t, true); }
    else if (o.kind === "stroke") strokeArt(g, w, h, o.pts, k, t);
    else { glow(g, w / 2, h / 2, Math.min(w, h) * 0.6, AM, 0.07 * k); emblem(g, w, h, o.e, o.style, k, t, o.gap); }
  }

  /* 结果卡 1080×1440：上面是画，下面像展签一样写字 */
  function wrap(g, s, max, en) { var out = [], line = "", parts = en ? s.split(/(?<= )/) : s.split(""); parts.forEach(function (p) { if (g.measureText(line + p).width > max && line) { if (!en && /[，。、！？”：；]/.test(p)) { line += p; return; } out.push(line.trim()); line = p; } else line += p; }); if (line.trim()) out.push(line.trim()); return out; }
  function card(o) {
    var W = 1080, H = 1440, c = mk(W, H), g = c.getContext("2d"), en = o.en, M = 84, aH = 930; g.fillStyle = BG; g.fillRect(0, 0, W, H);
    var a = mk(W, aH), ag = a.getContext("2d"); art(ag, W, aH, o.art, 1, 0); g.drawImage(a, 0, 0);
    if (o.art.kind !== "dusk") { var q = g.createLinearGradient(0, aH - 160, 0, aH); q.addColorStop(0, "rgba(12,11,10,0)"); q.addColorStop(1, BG); g.fillStyle = q; g.fillRect(0, aH - 160, W, 160); }
    g.textBaseline = "alphabetic"; g.fillStyle = rgba(IV, 0.62); g.font = "300 " + (en ? 32 : 28) + "px " + (en ? F.disp : F.serif); g.fillText(o.title, M, 92);
    if (o.num) { g.textAlign = "center"; g.fillStyle = rgba(IV, 1); g.font = "300 168px " + F.disp; g.fillText(o.num, W / 2, aH * (o.art.kind === "dusk" ? 0.4 : 0.5) + 44); g.font = "300 " + (en ? 36 : 30) + "px " + (en ? F.disp : F.serif); g.fillStyle = rgba(IV, 0.72); g.fillText(o.unit || "", W / 2, aH * (o.art.kind === "dusk" ? 0.4 : 0.5) + 108); g.textAlign = "left"; }
    var y = aH + 104, big = en ? 92 : 78; g.fillStyle = rgba(IV, 1); do { g.font = "300 " + big + "px " + (en ? F.disp : F.serif); big -= 4; } while (g.measureText(o.name).width > W - 2 * M && big > 40); g.fillText(o.name, M, y);
    y += 76; g.fillStyle = rgba(AM, 1); g.font = "300 " + (en ? 42 : 36) + "px " + (en ? F.disp : F.serif); wrap(g, o.line, W - 2 * M, en).slice(0, 2).forEach(function (l) { g.fillText(l, M, y); y += 56; });
    if (o.sub) { y += 14; g.fillStyle = rgba(IV, 0.58); g.font = "300 " + (en ? 32 : 27) + "px " + (en ? F.disp : F.serif); wrap(g, o.sub, W - 2 * M, en).slice(0, 2).forEach(function (l) { g.fillText(l, M, y); y += 44; }); }
    g.strokeStyle = rgba(IV, 0.16); g.lineWidth = 1; g.beginPath(); g.moveTo(M, H - 116); g.lineTo(W - M, H - 116); g.stroke();
    g.fillStyle = rgba(IV, 0.6); g.font = "24px " + F.mono; g.fillText("amber319.com/play", M, H - 66); g.textAlign = "right"; g.font = "300 " + (en ? 28 : 24) + "px " + (en ? F.disp : F.serif); g.fillText(en ? "Just for fun" : "仅供娱乐", W - M, H - 66);
    return c;
  }
  root.PlayArt = { art: art, card: card, sky: sky, strokeArt: strokeArt, mk: mk, BG: BG };
})(window);
