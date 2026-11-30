/* 不按剧本听歌台 · 现场引擎
 * 把 songs.json 里的「谱」用 s/ 里的采样现场演奏出来：每一遍的配器、调、速度、取舍都不同。
 * 只依赖 Web Audio，不依赖页面；同一份代码既能实时播放，也能在 OfflineAudioContext 里离线渲染做测试。 */
(function (g) {
  "use strict";
  var NOTE = { C: 0, "C#": 1, Db: 1, D: 2, "D#": 3, Eb: 3, E: 4, F: 5, "F#": 6, G: 7, "G#": 8, Ab: 8, A: 9, Bb: 10, B: 11 };
  var QUAL = { "": [0, 4, 7], m: [0, 3, 7], maj7: [0, 4, 7, 11], m7: [0, 3, 7, 10], m9: [0, 3, 7, 10, 14], "7": [0, 4, 7, 10], maj9: [0, 4, 7, 11, 14], add9: [0, 4, 7, 14], sus2: [0, 2, 7], m6: [0, 3, 7, 9], madd9: [0, 3, 7, 14], "5": [0, 7, 12] };
  var GAIN = { kick: .6, snare: .8, pad: 3.0, gtr: 2.4, keys: 1.4, bell: 2.0, arp: 2.6, hat: 1.8, perc: .8, bass: 1, lead: 1, fx: 1 };
  //            pan  send  delay[beats, feedback, mix]
  var MIX = { gtr: [-.25, .5, null], keys: [.15, .45, null], pad: [0, .5, null], bass: [0, .03, null], kick: [0, .04, null], snare: [0, .3, null], hat: [.2, .12, null], perc: [-.3, .35, null], lead: [.05, .55, [.75, .35, .3]], arp: [.3, .4, [.75, .4, .35]], bell: [-.15, .7, [1.5, .4, .4]], fx: [0, .5, null] };
  var DUCKED = { pad: 1, bass: 1, arp: 1, keys: 1, gtr: 1 };
  var KEYINST = { ks: "gtr", mute: "mute", ep: "ep", pno: "pno", bell: "bell", str: "str", saw: "l_saw", sq: "l_sq", whistle: "l_whistle", flute: "l_flute", pluck: "pluck" };
  var REL = { gtr: .3, gtrb: .35, mute: .05, ep: .4, pno: .35, bell: .8, str: .9, l_saw: .35, l_sq: .35, l_whistle: .3, l_flute: .3, pluck: .15 };
  var JIT = { soft: .006, machine: .0012, club: .0008, "break": .004 };

  function chord(name, tr) {
    var r = /^[A-G][#b]?/.exec(name)[0], root = 48 + NOTE[r];
    if (root > 55) root -= 12;
    root += tr || 0;
    return [root, QUAL[name.slice(r.length)].map(function (i) { return root + i; })];
  }
  function gauss() { return (Math.random() + Math.random() + Math.random() + Math.random() - 2) * .87; }
  function vel(lo) { lo = lo == null ? .8 : lo; return lo + Math.random() * (1 - lo); }

  /* 一首谱需要哪些采样（按需加载，首次播放只下 1–2 MB） */
  function needs(T) {
    var s = { drums: 1, fx: 1, ir: 1 };
    if (T.vinyl) s.vinyl = 1;
    s["b_" + (T.bsnd || "round")] = 1;
    T.secs.forEach(function (sec) {
      Object.keys(sec[2]).forEach(function (key) {
        var o = sec[2][key] === true ? {} : sec[2][key], name = key.split(":")[0];
        if (name === "keys") s[keyInst(o.inst || "ks", o)] = 1;
        else if (name === "pad") s[o.kind === "choir" ? (o.vowel === "o" ? "choo" : "choa") : o.kind === "str" ? "str" : "pad"] = 1;
        else if (name === "lead" || name === "bell") { s[keyInst(o.inst || (name === "lead" ? "ep" : "bell"), o)] = 1; (T.leadAlts || []).forEach(function (a) { s[KEYINST[a]] = 1; }); }
        else if (name === "arp") s.pluck = 1;
      });
    });
    return Object.keys(s);
  }
  function keyInst(I, o) { return I === "ks" && (o.bright || 0) > .5 ? "gtrb" : KEYINST[I]; }

  var cache = {};   // 采样只解码一次，跨谱复用
  function load(ctx, base, names, onProgress) {
    var done = 0, todo = names.filter(function (n) { return !cache[n]; });
    if (onProgress) onProgress(todo.length ? 0 : 1);
    return Promise.all(todo.map(function (n) {
      return fetch(base + n + ".mp3").then(function (r) { if (!r.ok) throw new Error("sample " + n + " " + r.status); return r.arrayBuffer(); })
        .then(function (ab) { return new Promise(function (res, rej) { ctx.decodeAudioData(ab, res, rej); }); })
        .then(function (buf) { cache[n] = buf; done++; if (onProgress) onProgress(done / todo.length); });
    })).then(function () { return cache; });
  }

  function Engine(ctx, meta, dest) {
    var self = this; this.ctx = ctx; this.meta = meta; this.bufs = cache;
    this.out = ctx.createGain(); this.out.gain.value = 1;
    this.tone = ctx.createBiquadFilter(); this.tone.type = "lowpass"; this.tone.frequency.value = 14000; this.tone.Q.value = .5;
    this.comp = ctx.createDynamicsCompressor();
    this.comp.threshold.value = -16; this.comp.knee.value = 12; this.comp.ratio.value = 3; this.comp.attack.value = .012; this.comp.release.value = .22;
    this.music = ctx.createGain(); this.music.gain.value = .6;
    this.music.connect(this.tone); this.trim = ctx.createGain(); this.trim.gain.value = .8;   /* 压缩器自带补偿增益，这里留出峰值余量 */
    this.tone.connect(this.comp); this.comp.connect(this.trim); this.trim.connect(this.out); this.out.connect(dest || ctx.destination);
    this.conv = ctx.createConvolver(); this.conv.normalize = false;
    this.wet = ctx.createGain(); this.conv.connect(this.wet); this.wet.connect(this.music);
    this.lfo = ctx.createOscillator(); this.lfo.frequency.value = 5; this.lfoAmt = ctx.createGain(); this.lfoAmt.gain.value = 0; this.lfo.connect(this.lfoAmt); this.lfo.start();
    this.bus = {};
    Object.keys(MIX).forEach(function (n) {
      var b = { in: ctx.createGain(), duck: ctx.createGain(), pan: ctx.createStereoPanner(), send: ctx.createGain() };
      b.in.connect(b.duck); b.duck.connect(b.pan); b.pan.connect(self.music); b.pan.connect(b.send); b.send.connect(self.conv);
      if (n === "gtr") self.lfoAmt.connect(b.duck.gain);
      if (MIX[n][2]) {
        b.dl = ctx.createDelay(2.5); b.fb = ctx.createGain(); b.lp = ctx.createBiquadFilter(); b.lp.type = "lowpass"; b.lp.frequency.value = 3000; b.dmix = ctx.createGain();
        b.pan.connect(b.dl); b.dl.connect(b.lp); b.lp.connect(b.fb); b.fb.connect(b.dl); b.lp.connect(b.dmix); b.dmix.connect(self.music); b.dmix.connect(b.send);
      }
      self.bus[n] = b;
    });
    this.vinylG = ctx.createGain(); this.vinylG.gain.value = 0; this.vinylG.connect(this.music);
    this.events = [];            // 给画面用：{t, k, m, g, d}
    this.mood = { x: .3, y: .3 }; this.focus = false; this.playing = false;
    this.tBar = 0; this.bar = 0; this.T = null; this.queue = null;
    this.onSeed = null; this.pickNext = null; this.onBar = null;
  }
  Engine.prototype.ready = function () { if (!this.conv.buffer && cache.ir) this.conv.buffer = cache.ir; };

  /* 发声：从采样条里取最近的音，变速到目标音高 */
  Engine.prototype.note = function (inst, m, t, dur, gain, bus, o) {
    var sp = this.meta[inst], buf = cache[inst]; if (!sp || !buf || !(gain > 0)) return;
    o = o || {}; var ctx = this.ctx, bi = 0, bd = 1e9, i;
    for (i = 0; i < sp.notes.length; i++) { var d = Math.abs(sp.notes[i] - m); if (d < bd) { bd = d; bi = i; } }
    var rate = o.rate || Math.pow(2, (m - sp.notes[bi]) / 12);
    if (t < ctx.currentTime - .05) return;      // 迟到太多的音直接不弹，避免卡顿后一口气全砸下来
    t = Math.max(t, ctx.currentTime + .005);
    var src = ctx.createBufferSource(); src.buffer = buf; src.playbackRate.value = rate;
    var vg = ctx.createGain(), lvl = gain * sp.gain, end = t + (sp.slot - .07) / rate;
    vg.gain.setValueAtTime(lvl, t);
    if (dur != null) {
      var rel = o.rel || REL[inst] || .3;
      if (t + dur < end) { vg.gain.setValueAtTime(lvl, t + dur); vg.gain.setTargetAtTime(0, t + dur, rel / 4); end = Math.min(end, t + dur + rel * 1.6); }
    }
    var node = src;
    if (o.cut) { var f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = Math.min(o.cut, 16000); f.Q.value = .6; src.connect(f); node = f; }
    node.connect(vg); vg.connect(this.bus[bus].in);
    src.start(t, bi * sp.slot, sp.slot - .06); src.stop(end + .05);
  };
  Engine.prototype.drum = function (name, t, gain, bus, rate) {
    var i = this.meta.drums.names.indexOf(name); if (i < 0) return;
    this.note("drums", i, t, null, gain, bus, { rate: rate || 1 });
  };
  Engine.prototype.ev = function (t, k, m, gn, d) { if (this.events.length < 600) this.events.push({ t: t, k: k, m: m, g: gn, d: d }); };

  /* 换谱：设置这首的总线电平、混响量、颤音、延时 */
  Engine.prototype.setSeed = function (T, when, opt) {
    var ctx = this.ctx, self = this; opt = opt || {};
    this.T = T; this.si = opt.si || 0; this.j = 0; this.kit = T.kit || "soft";
    this.tr = opt.tr || 0; this.leadInst = opt.lead || null; this.passStart = when; this.leadAt = null;
    this.spb = 60 / (T.bpm * this.tempoMul());
    var mix = {}; Object.keys(MIX).forEach(function (n) { mix[n] = (T.mix && T.mix[n]) ? [T.mix[n][0], T.mix[n][2], T.mix[n][3]] : MIX[n]; });
    Object.keys(this.bus).forEach(function (n) {
      var b = self.bus[n], gn = GAIN[n] * ((T.gain && T.gain[n]) || 1);
      b.in.gain.setTargetAtTime(gn, when, .03); b.pan.pan.setTargetAtTime(mix[n][0], when, .03); b.send.gain.setTargetAtTime(mix[n][1], when, .03);
      if (b.dl) { var dl = mix[n][2] || MIX[n][2]; b.dl.delayTime.setTargetAtTime(Math.min(dl[0] * self.spb, 2.4), when, .15); b.fb.gain.setTargetAtTime(dl[1], when, .03); b.dmix.gain.setTargetAtTime(dl[2], when, .03); }
      b.duck.gain.cancelScheduledValues(when); b.duck.gain.setTargetAtTime(n === "gtr" && T.trem ? .725 : 1, when, .03);
    });
    this.lfo.frequency.setValueAtTime(T.trem || 5, when); this.lfoAmt.gain.setTargetAtTime(T.trem ? .275 : 0, when, .05);
    this.wet.gain.setValueAtTime(this.meta.irGain * (T.wet || 1), when);
    this.vinylLevel = T.vinyl ? T.vinyl / .01 : 0; this.applyMood(when);
    if (T.vinyl && cache.vinyl && !this.vinylSrc) { var v = ctx.createBufferSource(); v.buffer = cache.vinyl; v.loop = true; v.loopEnd = 10; v.connect(this.vinylG); v.start(when); this.vinylSrc = v; }
    if (this.onSeed) this.onSeed(T, when);
  };
  Engine.prototype.tempoMul = function () { return .965 + .07 * this.mood.y; };
  /* 气氛坐标的连续影响：越暖越像磁带（高频收一点、底噪多一点），专注时再收一点 */
  Engine.prototype.applyMood = function (when) {
    var t = when || this.ctx.currentTime, x = this.mood.x;
    var fc = (8500 + 7500 * x) * (this.focus ? .62 : 1);
    this.tone.frequency.setTargetAtTime(fc, t, .4);
    this.vinylG.gain.setTargetAtTime((this.vinylLevel || 0) * this.meta.vinyl.gain * (1.1 - x), t, .5);
  };
  Engine.prototype.setMood = function (x, y) { this.mood.x = x; this.mood.y = y; if (this.T) { this.spb = 60 / (this.T.bpm * this.tempoMul()); this.applyMood(); } };
  Engine.prototype.setFocus = function (on) { this.focus = !!on; if (this.T) this.applyMood(); };

  Engine.prototype.scheduleBar = function () {
    var T = this.T, sec = T.secs[this.si], nb = sec[0], prog = T.progs[sec[1]], L = sec[2], j = this.j, self = this;
    var c = chord(prog[j % prog.length], this.tr), root = c[0], ch = c[1], spb = this.spb, t0 = this.tBar, last = j === nb - 1;
    var jit = JIT[this.kit], sw = T.swing || 0, focus = this.focus, energy = this.mood.y;
    var hz = function () { return gauss() * jit; };
    var bs = "b_" + (T.bsnd || "round"), brel = bs === "b_round" ? .25 : .1;
    this.ev(t0, "bar", root, 1, 4 * spb);
    Object.keys(L).forEach(function (key) {
      var o = L[key] === true ? {} : L[key], name = key.split(":")[0], gn = o.g == null ? 1 : o.g, bus = o.bus, i, tones;
      if (name === "keys") {
        var I = o.inst || "ks", smp = keyInst(I, o), oc = o.oct == null ? 12 : o.oct; bus = bus || (I === "ks" || I === "mute" ? "gtr" : "keys");
        if (o.pat) {
          var st = o.step || .5; tones = ch.concat([ch[0] + 12, ch[1] + 12]);
          for (i = 0; i < o.pat.length; i++) {
            var p = o.pat[i]; if (p == null || i * st >= 4) continue;
            var off = (i % 2 && st <= .5) ? sw * st * spb : 0, m = tones[p % tones.length] + oc, v = gn * vel();
            self.note(smp, m, t0 + i * st * spb + off + hz(), (o.len || st * 1.9) * spb, v, bus);
            self.ev(t0 + i * st * spb + off, bus === "bell" ? "bell" : "key", m, v);
          }
        } else o.beats.forEach(function (b) {
          ch.forEach(function (m, k) { self.note(smp, m + oc, t0 + b[0] * spb + hz() + k * (o.roll == null ? .012 : o.roll), b[1] * spb, gn * vel(.85) * .8, bus); });
          self.ev(t0 + b[0] * spb, "chord", ch[0] + oc, gn);
        });
      } else if (name === "pad") {
        var kind = o.kind || "saw", d = 4 * spb, cut = (o.cut || 1500) * 1.25;
        if (kind === "choir") { var gg = gn * (focus ? .5 : 1); ch.slice(0, 3).forEach(function (m) { self.note(o.vowel === "o" ? "choo" : "choa", m + 12, t0, d, gg, "pad", { rel: 1.6 }); }); }
        else if (kind === "str") ch.slice(0, 4).forEach(function (m) { self.note("str", m + 12, t0, d, gn, "pad", { rel: 1.4, cut: (o.cut || 3000) * 1.2 }); });
        else ch.forEach(function (m) { self.note("pad", m + (o.oct || 0), t0, d, gn, "pad", { rel: 1.8, cut: cut }); });
        self.ev(t0, "pad", root, gn, d);
      } else if (name === "bass") {
        var kindb = o.kind || "round", br = root - 12;
        if (kindb === "round") {
          self.note(bs, br, t0, 3.4 * spb, gn, "bass", { rel: brel });
          if (o.pick && j % 2) self.note(bs, br + 7, t0 + 3.5 * spb, .45 * spb, gn * .8, "bass", { rel: brel });
        } else if (kindb === "p8") o.pat.forEach(function (p, i) { if (p != null) self.note(bs, br + p, t0 + i * .5 * spb + hz(), .46 * spb, gn * (i % 2 ? .82 : 1) * vel(.9), "bass", { rel: brel }); });
        else o.riff.forEach(function (r) { self.note(bs, br + r[1], t0 + r[0] * spb + hz(), r[2] * spb, gn * vel(.9), "bass", { rel: brel }); });
      } else if (name === "drums") {
        var dg = gn * (focus ? .62 : 1) * (.8 + .3 * energy), step = spb / 4, hg = dg * (focus ? .6 : 1);
        var hits = function (k, fn) {
          var s = o[k]; if (!s) return; if (Array.isArray(s)) s = s[j % s.length];
          for (var i = 0; i < s.length; i++) if (s[i] !== "-") fn(i * step + (i % 2 ? sw * step : 0), s[i] === "x" ? 1 : .45);
        };
        hits("k", function (tt, v) {
          self.drum("k_" + self.kit, t0 + tt, dg * v, "kick"); self.ev(t0 + tt, "kick", 0, v);
          if (T.duck) { var rel = .16 * 120 / T.bpm + .06; Object.keys(DUCKED).forEach(function (n) { var p = self.bus[n].duck.gain, base = (n === "gtr" && T.trem) ? .725 : 1; p.setValueAtTime(base * (1 - T.duck * v), t0 + tt); p.setTargetAtTime(base, t0 + tt + .004, rel); }); }
        });
        hits("s", function (tt, v) { self.drum("s_" + self.kit, t0 + tt + hz(), dg * v * vel(.9), "snare"); self.ev(t0 + tt, "snare", 0, v); });
        hits("c", function (tt, v) { self.drum("clap", t0 + tt, dg * v, "snare"); self.ev(t0 + tt, "snare", 0, v); });
        hits("r", function (tt, v) { self.drum("rim", t0 + tt + hz(), dg * v, "perc"); });
        hits("h", function (tt, v) { self.drum("hat", t0 + tt + hz(), hg * v * vel(.7), "hat"); });
        hits("o", function (tt, v) { self.drum("ohat", t0 + tt + hz(), hg * v, "hat"); });
        hits("sh", function (tt, v) { self.drum("shaker", t0 + tt + hz(), hg * v * vel(.7), "perc"); });
        if (o.fill && last) (o.toms || [50, 47, 45, 43]).forEach(function (m, i) { self.drum("tom", t0 + (3 + i * .25) * spb, dg, "perc", Math.pow(2, (m - 45) / 12)); });
      } else if (name === "lead" || name === "bell") {
        if (focus && !o.keep) return;
        var mel = T.mel[o.mel], I2 = o.inst || (name === "lead" ? "ep" : "bell");
        if (name === "lead" && key === "lead" && self.leadInst && (T.leadAlts || []).indexOf(I2) >= 0) I2 = self.leadInst;
        var smp2 = keyInst(I2, o), bar = mel[(j + (o.at || 0)) % mel.length];
        if (name === "lead" && self.leadAt == null) self.leadAt = t0;
        bar.forEach(function (n) {
          var m = n[1] + (o.oct || 0) + self.tr, v = gn * vel(.88);
          self.note(smp2, m, t0 + n[0] * spb + hz(), n[2] * spb * (o.leg || 1), v, bus || name);
          self.ev(t0 + n[0] * spb, name, m, v, n[2] * spb);
        });
      } else if (name === "arp") {
        var sta = o.step || .25, cc = o.cut == null ? 900 : o.cut, c0 = Array.isArray(cc) ? cc[0] : cc, c1 = Array.isArray(cc) ? cc[1] : cc;
        var cutA = (c0 + (c1 - c0) * j / Math.max(nb - 1, 1)) * 1.5; tones = ch.concat([ch[0] + 12, ch[1] + 12]);
        for (i = 0; i < Math.round(4 / sta); i++) {
          var pa = o.pat[i % o.pat.length]; if (pa == null) continue;
          var ma = tones[pa % tones.length] + (o.oct == null ? 12 : o.oct);
          self.note("pluck", ma, t0 + i * sta * spb, sta * .9 * spb, gn * (i % 4 ? .75 : 1), "arp", { cut: cutA });
          if (i % 2 === 0) self.ev(t0 + i * sta * spb, "arp", ma, gn);
        }
      } else if (name === "rise" && last) self.note("fx", 1, t0, null, gn, "fx", { rate: 1 / spb });
      else if (name === "hit" && j === 0) { self.note("fx", 0, t0, null, gn, "fx", { rate: 1 }); self.ev(t0, "hit", 0, gn); }
    });
    if (this.onBar) this.onBar(t0, this.si, j);
    this.tBar += 4 * spb; this.bar++; this.j++;
    if (this.j >= nb) {
      this.j = 0; this.si++;
      if (this.queue) { var q = this.queue; this.queue = null; this.setSeed(q.T, this.tBar, q.opt); }
      else if (this.si >= T.secs.length) { var nx = this.pickNext ? this.pickNext() : { T: T, opt: {} }; this.tBar += spb * 2; this.setSeed(nx.T, this.tBar, nx.opt); }
    } else if (this.queue && this.j % 2 === 0) { var q2 = this.queue; this.queue = null; this.setSeed(q2.T, this.tBar, q2.opt); }
  };
  /* 把 [现在, 现在+ahead] 之间的小节排进时间线。后台标签页定时器会变慢，所以多排一点 */
  Engine.prototype.schedule = function (ahead) {
    var now0 = this.ctx.currentTime; if (this.tBar < now0 - .25) this.tBar = now0 + .06;
    var lim = now0 + ahead, n = 0;
    while (this.playing && this.tBar < lim && n++ < 400) this.scheduleBar();
    var now = this.ctx.currentTime - 1; while (this.events.length && this.events[0].t < now - 4) this.events.shift();
  };
  Engine.prototype.start = function (T, opt) {
    this.ready(); this.playing = true; var t = this.ctx.currentTime + .12;
    this.tBar = t; this.out.gain.cancelScheduledValues(t); this.out.gain.setValueAtTime(0, this.ctx.currentTime); this.out.gain.linearRampToValueAtTime(this.vol == null ? 1 : this.vol, t + .6);
    this.setSeed(T, t, opt);
  };
  /* 换到另一首谱：在下一个偶数小节接上，不硬切 */
  Engine.prototype.jump = function (T, opt) { this.queue = { T: T, opt: opt || {} }; };
  Engine.prototype.setVolume = function (v) { this.vol = v; if (this.playing) this.out.gain.setTargetAtTime(v, this.ctx.currentTime, .05); };
  Engine.prototype.passTime = function () { return this.ctx.currentTime - (this.passStart || 0); };

  g.RadioEngine = { Engine: Engine, load: load, needs: needs, chord: chord, cache: cache };
})(typeof window !== "undefined" ? window : this);
