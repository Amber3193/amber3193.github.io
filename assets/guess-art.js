/*! 我猜你怎么选 · 白墙光绘结果卡（纯 Canvas，无依赖，零成本）
 *
 * 整张正面卡画在一块 canvas 上：墙面 + 画框 + 卡纸 + 光绘 + 展签。
 * 这样「保存图片」得到的就是屏幕上看到的这一张，不会有偏差。
 *
 * 光绘含义：两束光沿对角线穿过 5 个「站点」（5 道题）。
 *   两人都猜中 → 两束光交汇并亮起；一人猜中 → 靠近；都没中 → 分开。
 *   画面由这一局的答案和局号决定，每一局都独一无二。
 *
 * 动画：光丝沿路径缓慢流动。省电规则：减少动态效果 / 不在屏幕上 / 页面隐藏 / 翻到背面 / 设备太慢 → 停在静止画面。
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
    var A0 = [-14, h * 0.97], A1 = [w + 14, h * 0.04];
    var dx = A1[0] - A0[0], dy = A1[1] - A0[1], L = Math.hypot(dx, dy), nx = -dy / L, ny = dx / L;
    function bowAt(t) { return -Math.sin(t * Math.PI) * 30; }
    function ctrl(sign) {
      var pts = [];
      for (var k = 0; k <= n + 1; k++) {
        var t = k / (n + 1), off;
        if (k === 0 || k === n + 1) off = sign * (26 + R() * 16);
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
    return { seed: seed, ribbons: [ribbon(-1, seed + 1), ribbon(1, seed + 2)], rgb: ["126,156,255", "255,178,142"], glows: glows };
  }

  /* 一束光：step 控制画多少根光丝（动画时少画一些，静止和导出时画满） */
  function drawRibbon(g, rb, rgb, time, step) {
    var n = rb.base.length, i, s, j;
    var flow = time * 0.32, breathe = 1 + Math.sin(time * 0.5 + rb.phase) * 0.06;
    for (j = 0; j < rb.strands.length; j += step) {
      s = rb.strands[j];
      var edge = Math.abs(s.k);
      g.strokeStyle = "rgba(" + rgb + "," + Math.min(0.2, (0.05 * (1 - edge * 0.55) + s.a) * step * 0.8 + (step > 1 ? 0.01 : 0)).toFixed(3) + ")";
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
    for (j = 0; j < rb.cores.length; j++) {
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
  Art.prototype.render = function (scale, time, full) {
    var w = ART.w, h = ART.h, pl = this.pl;
    var B = this.buf(scale), out = B.out, ctx = out.getContext("2d");
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over"; ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, out.width, out.height);
    ctx.setTransform(scale, 0, 0, scale, 0, 0);
    var bg = ctx.createLinearGradient(0, 0, w, h);
    bg.addColorStop(0, "#04060c"); bg.addColorStop(1, "#090b14");
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    var off = B.off, og = off.getContext("2d");
    og.setTransform(1, 0, 0, 1, 0, 0);
    og.globalCompositeOperation = "source-over"; og.clearRect(0, 0, off.width, off.height);
    og.setTransform(scale, 0, 0, scale, 0, 0);
    og.globalCompositeOperation = "lighter";
    var step = full ? 1 : 3;
    drawRibbon(og, pl.ribbons[0], pl.rgb[0], time, step);
    drawRibbon(og, pl.ribbons[1], pl.rgb[1], time, step);
    for (var g = 0; g < pl.glows.length; g++) {
      var x = pl.glows[g][0], y = pl.glows[g][1], pulse = 0.85 + 0.15 * Math.sin(time * 1.1 + pl.glows[g][2] * 1.7);
      var rg = og.createRadialGradient(x, y, 0, x, y, 22);
      rg.addColorStop(0, "rgba(255,248,236," + (0.55 * pulse).toFixed(3) + ")"); rg.addColorStop(0.3, "rgba(255,226,206,.16)"); rg.addColorStop(1, "rgba(255,226,206,0)");
      og.fillStyle = rg; og.beginPath(); og.arc(x, y, 22, 0, 7); og.fill();
      var lg = og.createLinearGradient(x - 46, y, x + 46, y);
      lg.addColorStop(0, "rgba(220,230,255,0)"); lg.addColorStop(0.5, "rgba(236,240,255," + (0.22 * pulse).toFixed(3) + ")"); lg.addColorStop(1, "rgba(220,230,255,0)");
      og.fillStyle = lg; og.fillRect(x - 46, y - 0.35, 92, 0.7);
    }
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
    var ts = fit(ctx, t.title, "500 {s}px " + F.serif, 18, 168);
    ctx.fillText(t.title, lx, 435);
    var tw = ctx.measureText(t.title).width;
    ctx.font = "italic 400 " + Math.round(ts * 0.98) + "px " + F.disp; ctx.fillText(t.year, lx + tw + 1, 435);
    ctx.globalAlpha = 0.7; fit(ctx, t.en, "italic 400 {s}px " + F.disp, 15.5, 170); ctx.fillText(t.en, lx, 452); ctx.globalAlpha = 1;
    ctx.globalAlpha = 0.72;
    fit(ctx, t.med1, "400 {s}px " + F.sans, 9.5, 176); ctx.fillText(t.med1, lx, 470);
    fit(ctx, t.med2, "400 {s}px " + F.sans, 9.5, 176); ctx.fillText(t.med2, lx, 484); ctx.globalAlpha = 1;
    // 分数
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

  /* ---------- 对外接口 ---------- */
  function Card(canvas, model, texts) {
    this.canvas = canvas;
    canvas.width = W * S; canvas.height = H * S;
    this.ctx = canvas.getContext("2d");
    this.art = new Art(plan(model));
    this.texts = texts;
    this.time = 0;
    this.running = false;
    this.visible = true;
    this.paused = false;
    this.slow = 0;
    this.wall = null;
    this.reduce = !!(root.matchMedia && root.matchMedia("(prefers-reduced-motion: reduce)").matches);
    this.drawStatic();
    this.full();
    var self = this;
    if (document.fonts && document.fonts.load) {
      Promise.race([
        Promise.all([
          document.fonts.load("500 16px " + F.serif.split(",")[0], texts.title + texts.med1 + texts.med2 + texts.s1l + texts.s2l + texts.who),
          document.fonts.load("italic 400 14px " + F.disp.split(",")[0]),
          document.fonts.load("400 25px " + F.disp.split(",")[0]),
          document.fonts.load("400 7px " + F.mono.split(",")[0])
        ]),
        new Promise(function (r) { setTimeout(r, 2500); })
      ]).then(function () { if (self.canvas) { self.drawStatic(); self.full(); } }, function () {});
    }
    if (root.IntersectionObserver) {
      this.io = new IntersectionObserver(function (es) { self.visible = es[0].isIntersecting; self.kick(); }, { threshold: 0.05 });
      this.io.observe(canvas);
    }
    this.onVis = function () { self.kick(); };
    document.addEventListener("visibilitychange", this.onVis);
    this.kick();
  }
  Card.prototype.drawStatic = function () {
    this.wall = mk(W * S, H * S);
    drawWall(this.wall.getContext("2d"), this.texts);
  };
  Card.prototype.compose = function (artCanvas) {
    var c = this.ctx;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.drawImage(this.wall, 0, 0);
    c.imageSmoothingEnabled = true;
    c.drawImage(artCanvas, ART.x * S, ART.y * S, ART.w * S, ART.h * S);
  };
  Card.prototype.full = function () { this.compose(this.art.render(S, this.time, true)); };
  Card.prototype.canAnimate = function () { return !this.reduce && !this.paused && this.visible && !document.hidden && this.slow < 3; };
  Card.prototype.kick = function () {
    var self = this;
    if (!this.canvas) return;
    if (!this.canAnimate()) { if (this.running) { this.running = false; this.full(); } return; }
    if (this.running) return;
    this.running = true;
    var last = 0;
    function frame(ts) {
      if (!self.running || !self.canvas) return;
      if (!self.canAnimate()) { self.running = false; self.full(); return; }
      if (ts - last >= 66) {                            // 约 15 帧/秒：够流畅，也省电
        var t0 = (root.performance && performance.now()) || Date.now();
        self.time += last ? Math.min(0.2, (ts - last) / 1000) : 0;
        last = ts;
        self.compose(self.art.render(1.6, self.time, false));
        var cost = ((root.performance && performance.now()) || Date.now()) - t0;
        self.slow = cost > 45 ? self.slow + 1 : Math.max(0, self.slow - 1);   // 连续太慢就停在静止画面
      }
      root.requestAnimationFrame(frame);
    }
    root.requestAnimationFrame(frame);
  };
  Card.prototype.setPaused = function (p) { this.paused = !!p; this.kick(); };
  /* 导出：用满精度重画当前这一帧，得到 1080 × 1350 的 JPEG */
  Card.prototype.toDataURL = function () {
    this.full();
    var url = this.canvas.toDataURL("image/jpeg", 0.92);
    this.kick();
    return url;
  };
  Card.prototype.destroy = function () {
    this.running = false;
    if (this.art) { var bs = this.art.bufs; for (var k in bs) for (var n in bs[k]) { bs[k][n].width = 0; bs[k][n].height = 0; } this.art.bufs = {}; }
    if (this.wall) { this.wall.width = 0; this.wall.height = 0; this.wall = null; }
    if (this.io) this.io.disconnect();
    document.removeEventListener("visibilitychange", this.onVis);
    this.canvas = null;
  };

  root.GuessArt = { Card: Card, plan: plan, size: { w: W, h: H, scale: S } };
})(window);
