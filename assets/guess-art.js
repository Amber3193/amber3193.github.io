/*! 我猜你怎么选 · 白墙光绘结果卡（纯 Canvas，无依赖，零成本）
 *
 * 整张正面卡画在一块 canvas 上：墙面 + 画框 + 卡纸 + 光绘 + 展签。
 * 这样「保存图片」得到的就是屏幕上看到的这一张，不会有偏差。
 *
 * 光绘含义：两束光沿对角线穿过 5 个「站点」（5 道题）。
 *   两人都猜中 → 两束光交汇并亮起；一人猜中 → 靠近；都没中 → 分开。
 *   画面由这一局的答案和局号决定，每一局都独一无二。
 *
 * 动画：光丝沿路径缓慢流动。生命周期规则见文件末尾「对外接口」。
 */
(function (root) {
  "use strict";

  var W = 432, H = 540;                                  // 卡片坐标（CSS px）
  var S = 2.5;                                           // 显示与导出分辨率：1080 × 1350
  var FRAME = { x: 84, y: 54, w: 264, h: 322 };
  var MAT = { x: 88, y: 58, w: 256, h: 314 };
  var ART = { x: 108, y: 78, w: 216, h: 274 };
  var F = {
    serif: '"Noto Serif SC","Songti SC","STSong",serif',
    disp: '"Cormorant Garamond","Cormorant",Georgia,serif',
    mono: '"DM Mono",ui-monospace,Menlo,monospace',
    sans: '-apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue","Microsoft YaHei",sans-serif'
  };

  function rng(s) { return function () { s |= 0; s = s + 0x6D2B79F5 | 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function hashStr(str) { var h = 2166136261; for (var i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function mk(w, h) { var c = document.createElement("canvas"); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c; }

  /* ---------- 光绘的几何：只算一次，每帧复用（不闪烁） ---------- */
  function plan(model) {
    var seed = hashStr(model.id + model.ag + model.aa + model.bg + model.ba);
    var R = rng(seed), w = ART.w, h = ART.h, n = model.ag.length;
    var dist = [];
    for (var i = 0; i < n; i++) dist.push((model.ag[i] === model.ba[i] ? 0 : 1) + (model.bg[i] === model.aa[i] ? 0 : 1));
    var perfect = n > 0 && dist.every(function (d) { return d === 0; });   // 双向全对：两束光从头到尾合成一束，不分叉
    var A0 = [-14, h * 0.97], A1 = [w + 14, h * 0.04];
    var dx = A1[0] - A0[0], dy = A1[1] - A0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    function bowAt(t) { return -Math.sin(t * Math.PI) * 30; }
    function ctrl(sign) {
      var pts = [];
      for (var k = 0; k <= n + 1; k++) {
        var t = k / (n + 1), off;
        if (perfect) off = 0;
        else if (k === 0 || k === n + 1) off = sign * (26 + R() * 16);
        else off = sign * (dist[k - 1] * 22 + 1.5) + (R() - 0.5) * 5;
        off += bowAt(t);
        pts.push([A0[0] + dx * t + nx * off, A0[1] + dy * t + ny * off]);
      }
      return pts;
    }
    function sample(p, N) {
      var out = [];
      for (var s = 0; s < p.length - 1; s++) {
        var p0 = p[s - 1] || p[s], p1 = p[s], p2 = p[s + 1], p3 = p[s + 2] || p2;
        for (var j = 0; j < N; j++) {
          var t = j / N, t2 = t * t, t3 = t2 * t;
          out.push([
            0.5 * (2 * p1[0] + (-p0[0] + p2[0]) * t + (2 * p0[0] - 5 * p1[0] + 4 * p2[0] - p3[0]) * t2 + (-p0[0] + 3 * p1[0] - 3 * p2[0] + p3[0]) * t3),
            0.5 * (2 * p1[1] + (-p0[1] + p2[1]) * t + (2 * p0[1] - 5 * p1[1] + 4 * p2[1] - p3[1]) * t2 + (-p0[1] + 3 * p1[1] - 3 * p2[1] + p3[1]) * t3)
          ]);
        }
      }
      out.push(p[p.length - 1]);
      return out;
    }
    function ribbon(sign, rs) {
      var r = rng(rs), base = sample(ctrl(sign), 60), m = base.length;
      var norms = base.map(function (p, i) {
        var a = base[Math.max(0, i - 1)], b = base[Math.min(m - 1, i + 1)], ex = b[0] - a[0], ey = b[1] - a[1], l = Math.hypot(ex, ey) || 1;
        return [-ey / l, ex / l];
      });
      var strands = [];
      for (var j = 0; j < 240; j++) strands.push({ k: j / 239 * 2 - 1, a: r() * 0.02, w: 0.35 + r() * 0.35, wob: r() * 6.28 });
      var cores = [];
      for (var c = 0; c < 6; c++) cores.push({ k: (r() - 0.5) * 0.4, a: 0.05 + r() * 0.06 });
      return { base: base, norms: norms, strands: strands, cores: cores, phase: r() * 6.28, twists: 1.1 + r() * 0.8, width: 13 + r() * 4 };
    }
    var glows = [];
    for (var q = 0; q < n; q++) if (dist[q] === 0) {
      var t = (q + 1) / (n + 1), b = bowAt(t);
      glows.push([A0[0] + dx * t + nx * b, A0[1] + dy * t + ny * b, q]);
    }
    if (perfect) glows = [];                                             // 全对：不再一颗颗点亮，换成整束光的光晕 + 中心一颗星 + 星尘（见 finish）
    var rbs = [ribbon(-1, seed + 1), ribbon(1, seed + 2)];
    if (perfect) rbs.forEach(function (rb) { rb.gain = 0.62; });           // 两束叠在一起会过曝，各自收一点，合起来正好
    return { seed: seed, ribbons: rbs, rgb: ["126,156,255", "255,178,142"], glows: glows, perfect: perfect };
  }

  /* 双向全对的惊喜：整束光的光晕、正中一颗星、沿着光散开的星尘（会轻轻闪）。
   * 只用固定种子的随机数，同一局每次画出来都一样；画在柔光之前，所以会一起被晕开。 */
  function drawPerfect(g, pl, time) {
    var base = pl.ribbons[0].base, norms = pl.ribbons[0].norms, m = base.length, i, k;
    function path() { g.beginPath(); for (i = 0; i < m; i++) { if (i) g.lineTo(base[i][0], base[i][1]); else g.moveTo(base[i][0], base[i][1]); } }
    g.lineCap = "round"; g.lineJoin = "round";
    var halo = [[30, "255,232,206", 0.018], [14, "236,226,255", 0.024]];
    for (k = 0; k < halo.length; k++) { g.strokeStyle = "rgba(" + halo[k][1] + "," + halo[k][2] + ")"; g.lineWidth = halo[k][0]; path(); g.stroke(); }
    var r = rng(pl.seed + 21);
    for (k = 0; k < 110; k++) {
      var at = Math.floor(r() * m), side = r() < 0.5 ? -1 : 1, d = side * (3 + Math.pow(r(), 1.8) * 38), sz = 0.25 + r() * 0.75, ph = r() * 6.28;
      var tw = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(time * 2.2 + ph));
      var x = base[at][0] + norms[at][0] * d, y = base[at][1] + norms[at][1] * d;
      g.fillStyle = "rgba(255," + (236 + Math.floor(r() * 19)) + "," + (214 + Math.floor(r() * 41)) + "," + (0.85 * tw).toFixed(3) + ")";
      g.beginPath(); g.arc(x, y, sz, 0, 7); g.fill();
    }
    var c = base[Math.floor(m / 2)], cx = c[0], cy = c[1], pulse = 0.88 + 0.12 * Math.sin(time * 1.3);
    var rg = g.createRadialGradient(cx, cy, 0, cx, cy, 40);
    rg.addColorStop(0, "rgba(255,252,246," + (0.75 * pulse).toFixed(3) + ")"); rg.addColorStop(0.1, "rgba(255,236,214,.22)");
    rg.addColorStop(0.45, "rgba(214,206,255,.10)"); rg.addColorStop(1, "rgba(214,206,255,0)");
    g.fillStyle = rg; g.beginPath(); g.arc(cx, cy, 40, 0, 7); g.fill();
    function ray(len, ang, wid, a) {
      g.save(); g.translate(cx, cy); g.rotate(ang);
      var lg = g.createLinearGradient(-len, 0, len, 0);
      lg.addColorStop(0, "rgba(255,244,230,0)"); lg.addColorStop(0.5, "rgba(255,250,244," + (a * pulse).toFixed(3) + ")"); lg.addColorStop(1, "rgba(255,244,230,0)");
      g.fillStyle = lg; g.fillRect(-len, -wid / 2, len * 2, wid); g.restore();
    }
    ray(64, 0, 0.7, 0.42); ray(40, Math.PI / 2, 0.6, 0.3);
  }

  /* 一束光：step 控制画多少根光丝（动画时少画一些，静止和导出时画满） */
  /* 笔画编号：先是全部丝线（按 step 抽取），再是亮芯。from/to 只决定这一次画哪一段，
   * 分几次画完与一次画完，笔画和顺序完全一样，所以像素完全一样。 */
  function drawRibbon(g, rb, rgb, time, step, from, to) {
    var n = rb.base.length, i, s, j, ns = rb.strands.length;
    if (from == null) { from = 0; to = ns + rb.cores.length; }
    var flow = time * 0.32, breathe = 1 + Math.sin(time * 0.5 + rb.phase) * 0.06;
    for (j = Math.ceil(from / step) * step; j < Math.min(to, ns); j += step) {
      s = rb.strands[j];
      var edge = Math.abs(s.k);
      g.strokeStyle = "rgba(" + rgb + "," + (Math.min(0.2, (0.05 * (1 - edge * 0.55) + s.a) * step * 0.8 + (step > 1 ? 0.01 : 0)) * (rb.gain || 1)).toFixed(3) + ")";
      g.lineWidth = s.w;
      g.beginPath();
      for (i = 0; i < n; i++) {
        var tt = i / (n - 1), w = rb.width * breathe * (0.35 + Math.sin(tt * Math.PI));
        var o = s.k * w * Math.cos(rb.phase + tt * rb.twists * 6.283 - flow) + Math.sin(tt * 40 + s.wob) * 0.25;
        var x = rb.base[i][0] + rb.norms[i][0] * o, y = rb.base[i][1] + rb.norms[i][1] * o;
        if (i) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
    }
    for (j = Math.max(0, from - ns); j < Math.min(rb.cores.length, to - ns); j++) {
      s = rb.cores[j];
      g.strokeStyle = "rgba(255,250,244," + s.a.toFixed(3) + ")";
      g.lineWidth = 0.5;
      g.beginPath();
      for (i = 0; i < n; i++) {
        var t2 = i / (n - 1), w2 = rb.width * breathe * (0.35 + Math.sin(t2 * Math.PI)), o2 = s.k * w2 * Math.cos(rb.phase + t2 * rb.twists * 6.283 - flow);
        var x2 = rb.base[i][0] + rb.norms[i][0] * o2, y2 = rb.base[i][1] + rb.norms[i][1] * o2;
        if (i) g.lineTo(x2, y2); else g.moveTo(x2, y2);
      }
      g.stroke();
    }
  }

  /* 画作本身（作品坐标 216 × 274），scale = 每个作品像素对应多少画布像素 */
  function Art(pl) {
    this.pl = pl;
    this.grain = null;
    this.bufs = {};                                      // 每种分辨率一套画布，每帧复用（避免手机上频繁回收内存）
  }
  Art.prototype.buf = function (scale) {
    var k = String(scale), b = this.bufs[k];
    if (!b) {
      var w = ART.w * scale, h = ART.h * scale;
      b = this.bufs[k] = { out: mk(w, h), off: mk(w, h), small: mk(w / 10, h / 10), mid: mk(w / 4, h / 4) };
    }
    return b;
  };
  /* 一帧拆成若干小步（开头 → 每段 24 根丝线 → 收尾）。动画帧、静止画面、导出都走它：
   * render() 一口气走完；Card 的静止画面和导出分很多个小任务走完，手机上不会一次卡住几百毫秒。 */
  var CHUNK = 24;
  Art.prototype.job = function (scale, time, full) {
    var pl = this.pl, step = full ? 1 : 3, B = this.buf(scale), out = B.out, off = B.off;
    var segs = [];
    for (var r = 0; r < 2; r++) {
      var tot = pl.ribbons[r].strands.length + pl.ribbons[r].cores.length;
      for (var a = 0; a < tot; a += CHUNK * step) segs.push([r, a, Math.min(tot, a + CHUNK * step)]);
    }
    var GN = 14000, GC = 3500, gk = 0, gpart = null, gr = null;
    var k = -1;
    var J = { done: false, out: null, next: function () {
      if (J.done) return true;
      if (k < 0) { begin(); k = 0; }
      else if (!B.grain && gk < GN) grainStep();
      else if (k < segs.length) {
        var og = off.getContext("2d"), sg = segs[k++];
        og.setTransform(scale, 0, 0, scale, 0, 0); og.globalCompositeOperation = "lighter"; og.globalAlpha = 1;
        drawRibbon(og, pl.ribbons[sg[0]], pl.rgb[sg[0]], time, step, sg[1], sg[2]);
      } else { J.out = finish(); J.done = true; }
      return J.done;
    } };
    function begin() {
      var w = ART.w, h = ART.h, ctx = out.getContext("2d");
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
      ctx.clearRect(0, 0, out.width, out.height);
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      var bg = ctx.createLinearGradient(0, 0, w, h);
      bg.addColorStop(0, "#04060c"); bg.addColorStop(1, "#090b14");
      ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
      var og = off.getContext("2d");
      og.setTransform(1, 0, 0, 1, 0, 0);
      og.globalCompositeOperation = "source-over"; og.clearRect(0, 0, off.width, off.height);
      og.setTransform(scale, 0, 0, scale, 0, 0);
      og.globalCompositeOperation = "lighter";
    }
    /* 颗粒层：同一个随机序列分 4 段画完（与一次画完逐像素相同），画完才挂到缓冲区上 */
    function grainStep() {
      if (!gpart) { gpart = mk(out.width, out.height); gr = rng(pl.seed + 9); }
      var gc = gpart.getContext("2d"), w = ART.w, h = ART.h;
      gc.setTransform(scale, 0, 0, scale, 0, 0);
      for (var e = Math.min(GN, gk + GC); gk < e; gk++) { var v = gr() < 0.5 ? 255 : 0; gc.fillStyle = "rgba(" + v + "," + v + "," + v + "," + (gr() * 0.05).toFixed(3) + ")"; gc.fillRect(gr() * w, gr() * h, 0.4, 0.4); }
      if (gk >= GN) { B.grain = gpart; gpart = null; }
    }
    function finish() {
      var w = ART.w, h = ART.h, ctx = out.getContext("2d"), og = off.getContext("2d");
      og.setTransform(scale, 0, 0, scale, 0, 0); og.globalCompositeOperation = "lighter"; og.globalAlpha = 1;
      for (var g = 0; g < pl.glows.length; g++) {
        var x = pl.glows[g][0], y = pl.glows[g][1], pulse = 0.85 + 0.15 * Math.sin(time * 1.1 + pl.glows[g][2] * 1.7);
        var rg = og.createRadialGradient(x, y, 0, x, y, 22);
        rg.addColorStop(0, "rgba(255,248,236," + (0.55 * pulse).toFixed(3) + ")"); rg.addColorStop(0.3, "rgba(255,226,206,.16)"); rg.addColorStop(1, "rgba(255,226,206,0)");
        og.fillStyle = rg; og.beginPath(); og.arc(x, y, 22, 0, 7); og.fill();
        var lg = og.createLinearGradient(x - 46, y, x + 46, y);
        lg.addColorStop(0, "rgba(220,230,255,0)"); lg.addColorStop(0.5, "rgba(236,240,255," + (0.22 * pulse).toFixed(3) + ")"); lg.addColorStop(1, "rgba(220,230,255,0)");
        og.fillStyle = lg; og.fillRect(x - 46, y - 0.35, 92, 0.7);
      }
      if (pl.perfect) drawPerfect(og, pl, time);
      // 柔光：先缩小再放大（所有浏览器都支持，比 filter: blur 快得多）
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalCompositeOperation = "lighter";
      ctx.imageSmoothingEnabled = true;
      var small = B.small, mid = B.mid, sc = small.getContext("2d"), mc = mid.getContext("2d");
      sc.clearRect(0, 0, small.width, small.height); sc.drawImage(off, 0, 0, small.width, small.height);
      mc.clearRect(0, 0, mid.width, mid.height); mc.drawImage(off, 0, 0, mid.width, mid.height);
      ctx.globalAlpha = 0.9; ctx.drawImage(small, 0, 0, out.width, out.height);
      ctx.globalAlpha = 0.55; ctx.drawImage(mid, 0, 0, out.width, out.height);
      ctx.globalAlpha = 1; ctx.drawImage(off, 0, 0);
      // 暗角 + 颗粒
      ctx.globalCompositeOperation = "source-over";
      ctx.setTransform(scale, 0, 0, scale, 0, 0);
      var vg = ctx.createRadialGradient(w / 2, h / 2, h * 0.2, w / 2, h / 2, h * 0.75);
      vg.addColorStop(0, "rgba(0,0,0,0)"); vg.addColorStop(1, "rgba(0,0,0,.55)");
      ctx.fillStyle = vg; ctx.fillRect(0, 0, w, h);
      if (!B.grain) {
        B.grain = mk(out.width, out.height);
        var gc = B.grain.getContext("2d"), gr = rng(pl.seed + 9);
        gc.setTransform(scale, 0, 0, scale, 0, 0);
        for (var m = 0; m < 14000; m++) { var v = gr() < 0.5 ? 255 : 0; gc.fillStyle = "rgba(" + v + "," + v + "," + v + "," + (gr() * 0.05).toFixed(3) + ")"; gc.fillRect(gr() * w, gr() * h, 0.4, 0.4); }
      }
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.drawImage(B.grain, 0, 0);
      return out;
    }
    return J;
  };
  Art.prototype.render = function (scale, time, full) {
    var J = this.job(scale, time, full);
    while (!J.next()) {}
    return J.out;
  };

  /* ---------- 墙面、画框、展签（静态，只画一次） ---------- */
  function tracked(ctx, text, x, y, spacing, align) {
    var chars = Array.from(text), widths = chars.map(function (c) { return ctx.measureText(c).width; });
    var total = widths.reduce(function (a, b) { return a + b; }, 0) + spacing * Math.max(0, chars.length - 1);
    var cx = align === "right" ? x - total : align === "center" ? x - total / 2 : x;
    ctx.textAlign = "left";
    for (var i = 0; i < chars.length; i++) { ctx.fillText(chars[i], cx, y); cx += widths[i] + spacing; }
    return total;
  }
  function fit(ctx, text, font, size, maxW) {
    var s = size;
    ctx.font = font.replace("{s}", s);
    while (s > 5 && ctx.measureText(text).width > maxW) { s -= 0.5; ctx.font = font.replace("{s}", s); }
    return s;
  }
  function drawWall(ctx, t) {
    ctx.setTransform(S, 0, 0, S, 0, 0);
    var lin = ctx.createLinearGradient(0, 0, 0, H);
    lin.addColorStop(0, "#ebe9e4"); lin.addColorStop(1, "#dfddd7");
    ctx.fillStyle = lin; ctx.fillRect(0, 0, W, H);
    var spot = ctx.createRadialGradient(W / 2, 22, 0, W / 2, 22, W * 0.72);
    spot.addColorStop(0, "rgba(255,253,247,.95)"); spot.addColorStop(1, "rgba(255,253,247,0)");
    ctx.save(); ctx.translate(W / 2, 22); ctx.scale(1, 0.66); ctx.translate(-W / 2, -22);
    ctx.fillStyle = spot; ctx.fillRect(0, 0, W, H * 1.6); ctx.restore();
    // 投影
    ctx.save();
    ctx.shadowColor = "rgba(30,24,16,.42)"; ctx.shadowBlur = 40; ctx.shadowOffsetY = 26;
    ctx.fillStyle = "#161514"; ctx.fillRect(FRAME.x + 10, FRAME.y + 16, FRAME.w - 20, FRAME.h - 20);
    ctx.shadowColor = "rgba(30,24,16,.14)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
    ctx.fillRect(FRAME.x, FRAME.y, FRAME.w, FRAME.h);
    ctx.restore();
    ctx.fillStyle = "#161514"; ctx.fillRect(FRAME.x, FRAME.y, FRAME.w, FRAME.h);
    ctx.fillStyle = "#f6f4ef"; ctx.fillRect(MAT.x, MAT.y, MAT.w, MAT.h);
    var inner = ctx.createLinearGradient(0, MAT.y, 0, MAT.y + 8);
    inner.addColorStop(0, "rgba(0,0,0,.09)"); inner.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = inner; ctx.fillRect(MAT.x, MAT.y, MAT.w, 8);
    ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 0.5; ctx.strokeRect(ART.x - 0.25, ART.y - 0.25, ART.w + 0.5, ART.h + 0.5);

    // 顶部小字
    ctx.fillStyle = "rgba(40,38,34,.55)"; ctx.textBaseline = "alphabetic";
    ctx.font = "400 7.5px " + F.mono; tracked(ctx, t.topL, 24, 26, 1.7, "left");
    ctx.font = "400 7.5px " + F.mono + "," + F.sans; tracked(ctx, t.topR, W - 24, 26, 1.4, "right");

    // 展签
    var lx = 84, rx = 348, ink = "#1d1c1a";
    ctx.fillStyle = ink;
    ctx.globalAlpha = 0.75; ctx.font = "500 9.5px " + F.sans; tracked(ctx, t.who, lx, 411, 1.1, "left"); ctx.globalAlpha = 1;
    fit(ctx, t.title, "500 {s}px " + F.serif, 18, 168);
    ctx.fillText(t.title, lx, 435);
    ctx.globalAlpha = 0.7; fit(ctx, t.en, "italic 400 {s}px " + F.disp, 15.5, 170); ctx.fillText(t.en, lx, 452); ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.72;
    fit(ctx, t.med1, "400 {s}px " + F.sans, 9.5, 176); ctx.fillText(t.med1, lx, 470);
    fit(ctx, t.med2, "400 {s}px " + F.sans, 9.5, 176); ctx.fillText(t.med2, lx, 484); ctx.globalAlpha = 1;
    // 分数（「甲 → 乙」= 甲懂乙几分）
    ctx.globalAlpha = 0.5; ctx.font = "400 6.5px " + F.mono + "," + F.sans; tracked(ctx, t.kn, rx, 411, 1.2, "right"); ctx.globalAlpha = 1;
    ctx.font = "400 27px " + F.disp; ctx.textAlign = "right";
    ctx.fillText(t.s1, rx, 432); ctx.fillText(t.s2, rx, 471);
    ctx.textAlign = "left";
    ctx.globalAlpha = 0.6;
    fit(ctx, t.s1l, "400 {s}px " + F.sans, 8.5, 92); ctx.textAlign = "right"; ctx.fillText(t.s1l, rx, 445);
    fit(ctx, t.s2l, "400 {s}px " + F.sans, 8.5, 92); ctx.fillText(t.s2l, rx, 484);
    ctx.textAlign = "left"; ctx.globalAlpha = 1;
    // 版次线
    ctx.strokeStyle = "rgba(29,28,26,.35)"; ctx.lineWidth = 0.5;
    ctx.beginPath(); ctx.moveTo(lx, 499.5); ctx.lineTo(rx, 499.5); ctx.stroke();
    ctx.globalAlpha = 0.55; ctx.font = "400 7.5px " + F.mono;
    tracked(ctx, t.edL, lx, 512, 1.2, "left"); tracked(ctx, t.edR, rx, 512, 1.2, "right");
    ctx.globalAlpha = 1;
    // 墙面颗粒
    var gr = rng(7), n = 9000;
    for (var i = 0; i < n; i++) { ctx.fillStyle = "rgba(60,50,40," + (gr() * 0.05).toFixed(3) + ")"; ctx.fillRect(gr() * W, gr() * H, 0.5, 0.5); }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  /* ---------- 对外接口：一张卡 = 一个 Card，生命周期全部在这里 ----------
   *
   * 不变量（每一条都有浏览器测试）：
   *   1. 任何时刻每张卡最多一个动画循环：每次启动循环拿一个新编号，旧编号的帧一律作废；停下时取消已排队的帧。
   *   2. 能不能动只看一个函数 canAnimate()：已销毁 / 出错 / 减少动态效果 / 不在屏幕上 / 页面隐藏 / 太慢 / 有任何「暂停理由」（翻面、保存）→ 不动。
   *      条件一变就 kick() 重新判断，所以系统设置中途改了也会立刻响应。
   *   3. 画布出任何错 → 停下、标记失败、通知页面换成文字版，绝不抛到页面外。
   *   4. 收藏卡的导出规则固定：同一局的数据 + 第 0 秒的画面 + 满精度 + 等字体就绪，与谁在看、看到第几秒无关。
   *   5. destroy() 之后不再画任何东西，所有监听器、画布内存都释放。
   */
  var stat = { live: 0, loops: 0, frames: 0, made: 0 };
  function now() { return (root.performance && performance.now()) || Date.now(); }
  /* 网页字体的样式表是异步加载的：它到之前，fonts.load() 找不到字体会立刻返回，等于没等。
   * 所以先等样式表本身（加载成功 media 变成 all；失败页头会打上 data-f），再等字体文件。 */
  /* 整个页面只挂一对监听器（不论建过多少张卡），样式表一有结果就摘掉；每个调用方各自限时，到点清掉自己的计时器 */
  var sheetP = null;
  function sheetSettled() {
    var l = document.querySelector('link[rel="stylesheet"][href*="fonts.googleapis.com"]');
    if (!l || l.media === "all" || l.getAttribute("data-f")) return Promise.resolve();
    if (!sheetP) sheetP = new Promise(function (r) {
      function done() { l.removeEventListener("load", done); l.removeEventListener("error", done); r(); }
      l.addEventListener("load", done); l.addEventListener("error", done);
    });
    return sheetP;
  }
  function within(p, ms) {
    var t = 0;
    return Promise.race([p, new Promise(function (r) { t = setTimeout(r, ms); })]).then(function () { clearTimeout(t); }, function () { clearTimeout(t); });
  }
  function sheetReady(ms) { return within(sheetSettled(), ms); }
  function fontsReady(t, ms) {
    if (!document.fonts || !document.fonts.load) return Promise.resolve();
    var t0 = now();
    return sheetReady(ms || 2500).then(function () { return facesReady(t, Math.max(0, (ms || 2500) - (now() - t0))); });
  }
  function facesReady(t, ms) {
    var sample = [t.title, t.en, t.who, t.med1, t.med2, t.s1l, t.s2l, t.kn].join("");
    return within(
      Promise.all([
        document.fonts.load("500 16px " + F.serif.split(",")[0], sample),
        document.fonts.load("italic 400 14px " + F.disp.split(",")[0]),
        document.fonts.load("400 25px " + F.disp.split(",")[0]),
        document.fonts.load("400 7px " + F.mono.split(",")[0])
      ]), ms);
  }

  function Card(canvas, model, texts, opts) {
    opts = opts || {};
    var ctx = canvas.getContext && canvas.getContext("2d");
    if (!ctx) throw new Error("canvas 2d unavailable");
    canvas.width = W * S; canvas.height = H * S;
    this.canvas = canvas; this.ctx = ctx;
    this.texts = texts; this.onFail = opts.onFail || null;
    this.art = new Art(plan(model));
    this.time = 0; this.slow = 0; this.holds = {};
    this.visible = true; this.running = false; this.loop = 0; this.raf = 0;
    this.dead = false; this.failed = false; this.wall = null; this.gen = 0; this.refT = 0;
    this.mq = root.matchMedia ? root.matchMedia("(prefers-reduced-motion: reduce)") : null;
    this.reduce = !!(this.mq && this.mq.matches);
    stat.live++; stat.made++;
    var self = this;
    // 构造时不画任何东西，整页渲染那一段任务里没有画布开销。之后分两个小任务：先挂墙面，再点亮光绘
    this.bootT = setTimeout(function () {
      self.bootT = 0;
      if (self.dead || self.failed) return;
      self.wallStale = false;
      self.safe(function () { this.drawStatic(); var c = this.ctx; c.setTransform(1, 0, 0, 1, 0, 0); c.drawImage(this.wall, 0, 0); });
      self.bootT = setTimeout(function () {
        self.bootT = 0;
        if (self.dead || self.failed) return;
        if (self.wallStale) { self.wallStale = false; self.safe(self.drawStatic); }
        if (!self.running) self.safe(self.paintStill);
        self.kick();
      }, 0);
    }, 0);
    this.ready = fontsReady(texts).then(function () { if (self.bootT) { self.wallStale = true; return; } self.safe(function () { this.drawStatic(); if (!this.running) this.paintStill(); }); });
    this.onMQ = function () {
      self.reduce = !!self.mq.matches;
      if (self.reduce && self.time !== 0) { self.time = 0; if (!self.running && !self.bootT) self.safe(self.paintStill); }   // 已经停着（比如翻到背面）也要换成第 0 秒
      self.kick();
    };
    if (this.mq) { if (this.mq.addEventListener) this.mq.addEventListener("change", this.onMQ); else if (this.mq.addListener) this.mq.addListener(this.onMQ); }
    if (root.IntersectionObserver) {
      this.io = new IntersectionObserver(function (es) { self.visible = es[es.length - 1].isIntersecting; self.kick(); }, { threshold: 0.05 });
      this.io.observe(canvas);
    }
    this.onVis = function () { self.kick(); };
    document.addEventListener("visibilitychange", this.onVis);
  }
  Card.prototype.safe = function (fn) {
    if (this.dead || this.failed) return false;
    try { fn.call(this); return true; } catch (e) { this.fail(e); return false; }
  };
  Card.prototype.fail = function (e) {
    if (this.failed) return;
    this.failed = true; this.stop();
    if (this.onFail) { try { this.onFail(e); } catch (x) {} }
  };
  Card.prototype.drawStatic = function () {
    if (!this.wall) this.wall = mk(W * S, H * S);
    var c = this.wall.getContext("2d");
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    c.clearRect(0, 0, this.wall.width, this.wall.height);
    drawWall(c, this.texts);
  };
  Card.prototype.compose = function (artCanvas) {
    var c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = "source-over";
    c.drawImage(this.wall, 0, 0);
    c.imageSmoothingEnabled = true;
    c.drawImage(artCanvas, ART.x * S, ART.y * S, ART.w * S, ART.h * S);
  };
  /* 静止画面：减少动态效果时固定第 0 秒；暂停时停在当前这一秒（不跳帧）。
   * 先立刻画动画同档的画面（几毫秒），再把满精度版本拆成小任务悄悄补齐，主线程每次最多占 8ms。 */
  Card.prototype.paintStill = function () {
    var t = this.reduce ? 0 : this.time;
    this.cancelRefine();
    this.compose(this.art.render(1.6, t, false));
    var self = this, gen = this.gen, J = this.art.job(S, t, true);
    function tick() {
      self.refT = 0;
      if (gen !== self.gen || self.dead || self.failed || self.running) return;
      var ok = self.safe(function () { var t0 = now(); while (!J.next() && now() - t0 < 8) {} if (J.done) this.compose(J.out); });
      if (ok && !J.done) self.refT = setTimeout(tick, 0);
    }
    this.refT = setTimeout(tick, 0);
  };
  Card.prototype.cancelRefine = function () { this.gen++; if (this.refT) { clearTimeout(this.refT); this.refT = 0; } };
  Card.prototype.canAnimate = function () {
    if (this.dead || this.failed || !this.wall || this.bootT || this.reduce || !this.visible || document.hidden || this.slow >= 3) return false;
    for (var k in this.holds) if (this.holds[k]) return false;
    return true;
  };
  Card.prototype.stop = function () {
    this.loop++;                                           // 已排队的旧帧拿着旧编号，进来就作废
    if (this.raf && root.cancelAnimationFrame) root.cancelAnimationFrame(this.raf);
    this.raf = 0;
    if (this.running) { this.running = false; stat.loops--; }
  };
  Card.prototype.kick = function () {
    if (this.dead || this.failed) return;
    if (!this.canAnimate()) {
      if (this.running) { this.stop(); this.safe(this.paintStill); }
      else if (this.reduce && this.time !== 0) { this.time = 0; this.safe(this.paintStill); }
      return;
    }
    if (this.running) return;
    this.cancelRefine();
    this.running = true; stat.loops++;
    var self = this, id = ++this.loop, last = 0;
    function frame(ts) {
      if (id !== self.loop) return;
      self.raf = 0;
      if (!self.canAnimate()) { self.stop(); self.safe(self.paintStill); return; }
      if (ts - last >= 66) {                               // 约 15 帧/秒
        var t0 = now();
        self.time += last ? Math.min(0.2, (ts - last) / 1000) : 0;
        last = ts;
        if (!self.safe(function () { this.compose(this.art.render(1.6, this.time, false)); })) return;
        var cost = now() - t0;
        self.lastCost = cost; stat.frames++;
        self.slow = cost > 120 ? 3 : cost > 45 ? self.slow + 1 : Math.max(0, self.slow - 1);   // 一帧极慢或连续 3 帧太慢 → 停在静止画面
        if (self.slow >= 3) { self.stop(); self.safe(self.paintStill); return; }
      }
      if (id === self.loop) self.raf = root.requestAnimationFrame(frame);
    }
    this.raf = root.requestAnimationFrame(frame);
  };
  /* 暂停理由：翻面、保存……任意一个存在就不动；全部撤掉才恢复 */
  Card.prototype.hold = function (reason, on) {
    if (on) this.holds[reason] = true; else delete this.holds[reason];
    this.kick();
  };
  Card.prototype.setPaused = function (p) { this.hold("flip", !!p); };
  /* 固定导出：第 0 秒、满精度、等字体，画在一块独立画布上，不碰屏幕上正在动的那一张 */
  Card.prototype.exportImage = function () {
    var self = this;
    return fontsReady(self.texts, 6000).then(function () {                 // 导出只等一次字体（最多 6 秒），不先等屏幕那一次
      return new Promise(function (resolve, reject) {
        if (self.dead || self.failed) { reject(new Error("card unavailable")); return; }
        var art = new Art(self.art.pl), J = art.job(S, 0, true), wall = null, out = null;   // 独立缓冲区：不碰屏幕上那一张
        function free() {
          for (var k in art.bufs) for (var n in art.bufs[k]) { art.bufs[k][n].width = 0; art.bufs[k][n].height = 0; }
          art.bufs = {};
          if (wall) wall.width = wall.height = 0;
          if (out) out.width = out.height = 0;
        }
        function tick() {
          try {
            if (self.dead) throw new Error("card destroyed");
            var t0 = now();
            while (!J.next() && now() - t0 < 8) {}
            if (!J.done) { setTimeout(tick, 0); return; }
            wall = mk(W * S, H * S); out = mk(W * S, H * S);
            drawWall(wall.getContext("2d"), self.texts);
            var x = out.getContext("2d");
            x.drawImage(wall, 0, 0);
            x.drawImage(J.out, ART.x * S, ART.y * S, ART.w * S, ART.h * S);
            var url = out.toDataURL("image/jpeg", 0.92);
            free(); resolve(url);
          } catch (e) { free(); reject(e); }
        }
        setTimeout(tick, 0);
      });
    });
  };
  Card.prototype.destroy = function () {
    if (this.dead) return;
    this.stop(); this.cancelRefine();
    if (this.bootT) { clearTimeout(this.bootT); this.bootT = 0; }
    this.dead = true; stat.live--;
    if (this.io) this.io.disconnect();
    document.removeEventListener("visibilitychange", this.onVis);
    if (this.mq) { if (this.mq.removeEventListener) this.mq.removeEventListener("change", this.onMQ); else if (this.mq.removeListener) this.mq.removeListener(this.onMQ); }
    var bs = this.art.bufs;
    for (var k in bs) for (var n in bs[k]) { bs[k][n].width = 0; bs[k][n].height = 0; }
    this.art.bufs = {};
    if (this.wall) { this.wall.width = this.wall.height = 0; this.wall = null; }
    this.canvas = null; this.ctx = null;
  };

  root.GuessArt = {
    Card: Card, plan: plan, size: { w: W, h: H, scale: S },
    stats: function () { return { live: stat.live, loops: stat.loops, frames: stat.frames, made: stat.made }; }   // 只读计数，测试用来证明「只有一个循环、销毁后归零」
  };
})(window);
