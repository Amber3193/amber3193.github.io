/* 今天 · 每日一分钟体验。数据只写入 Portrait（本地）。 */
(function () {
  "use strict";
  var P = window.Portrait, $ = function (id) { return document.getElementById(id); };
  var L = function (zh, en) { return I18N.pick({ zh: zh, en: en }); };
  var today = P.day();

  function hash(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  /* 今日一问：好奇，而不是治疗。开心的人也愿意回答。 */
  var QS = [
    ["今天有什么小事，让你多看了一眼？", "What small thing made you look twice today?"],
    ["如果今天是一部电影里的一场戏，它的背景音乐是什么？", "If today were a scene in a film, what would the soundtrack be?"],
    ["最近你在偷偷期待什么？", "What are you quietly looking forward to?"],
    ["你最近一次笑出声，是因为什么？", "What made you laugh out loud most recently?"],
    ["有什么事你以前很在意，现在不在意了？", "What did you use to care about that you no longer do?"],
    ["今天的你，比一年前的你多懂了哪一件事？", "What do you understand now that you didn't a year ago?"],
    ["你身边谁让你觉得最放松？为什么？", "Who around you makes you feel most at ease — and why?"],
    ["如果明天突然多出一个小时，你会怎么用？", "If tomorrow had one extra hour, what would you do with it?"],
    ["你最近在什么时候感觉时间过得很快？", "When did time fly for you recently?"],
    ["你希望别人怎么形容你？现在的你接近吗？", "How would you like people to describe you? Are you close?"],
    ["有哪一个习惯，是你悄悄为自己保留的？", "Which small habit do you keep just for yourself?"],
    ["今天你做的哪个决定，其实挺勇敢的？", "Which choice you made today was quietly brave?"],
    ["最近有什么东西，你觉得美得刚刚好？", "What have you seen lately that was beautiful in just the right way?"],
    ["你更想被理解，还是被需要？今天是哪一个？", "Would you rather be understood or needed? Which was today?"],
    ["如果给现在的生活起一个章节名，会叫什么？", "If this stretch of your life were a chapter, what would it be called?"],
    ["你最近对什么好奇？", "What are you curious about lately?"],
    ["有什么话，你想对三年后的自己说？", "What would you tell yourself three years from now?"],
    ["今天谁让你的一天变好了一点？", "Who made your day a little better today?"],
    ["你在什么地方最像你自己？", "Where do you feel most like yourself?"],
    ["你最近一次说“不”，是什么时候？感觉如何？", "When did you last say no? How did it feel?"],
    ["如果今天的心情是一种颜色，它会是什么颜色？", "If today's mood were a colour, which would it be?"],
    ["有什么东西你一直想学，却还没开始？", "What have you been meaning to learn but haven't started?"],
    ["你最近给自己的一句好话是什么？", "What's the kindest thing you've told yourself lately?"],
    ["什么样的周末会让你觉得“值了”？", "What kind of weekend feels truly worth it to you?"],
    ["你和谁在一起时，会不自觉地变得更好？", "Who brings out a better version of you without trying?"],
    ["最近有什么事，让你重新相信了一点什么？", "What recently restored a little of your faith in something?"],
    ["如果可以把今天的一个瞬间存起来，你会存哪一个？", "If you could save one moment from today, which one?"],
    ["你最想被别人记住的一个小细节是什么？", "What small detail about you would you like people to remember?"],
    ["你现在的生活里，有什么是十年前的你会羡慕的？", "What in your life now would your younger self envy?"],
    ["今天有没有一个瞬间，你觉得“就这样也挺好”？", "Was there a moment today when you thought, 'this is enough'?"],
    ["你在关系里最需要的是空间，还是确认？", "In relationships, do you need more space or more reassurance?"],
    ["最近有哪首歌，一直在你脑子里转？", "Which song has been stuck in your head lately?"],
    ["你什么时候最有创造力？", "When are you at your most creative?"],
    ["如果要你用三个词介绍这周，会是哪三个？", "Three words for this week?"],
    ["你最近在为什么事情努力？它值得吗？", "What are you working hard on lately — and is it worth it?"],
    ["有什么让你安心的气味、声音或地方？", "What smell, sound or place makes you feel safe?"],
    ["你羡慕过谁？那份羡慕在提醒你想要什么？", "Who have you envied? What does that tell you that you want?"],
    ["今天你对谁最有耐心？对自己呢？", "Who were you most patient with today? And with yourself?"],
    ["如果不用考虑别人的看法，你会先做哪件事？", "If no one's opinion mattered, what would you do first?"],
    ["你最近一次感到被看见，是什么时候？", "When did you last feel truly seen?"],
    ["有什么旧东西，你一直舍不得扔？", "What old thing can't you bring yourself to throw away?"],
    ["今天的你，想对身体说声谢谢吗？谢它什么？", "Is there something you'd thank your body for today?"],
    ["你心里的“理想的一天”，从几点开始？", "What time does your ideal day begin?"],
    ["你最近放下了什么？", "What have you let go of recently?"],
    ["如果今天写一封信给喜欢的人，第一句会是什么？", "If you wrote to someone you like today, what would the first line be?"],
    ["你觉得自己身上最被低估的一点是什么？", "What's the most underrated thing about you?"],
    ["此刻，你最想去哪里？", "Right now, where would you most like to be?"],
    ["今天有没有哪件事，比你预想的要好？", "Did anything today go better than you expected?"]
  ];

  var WX = [
    { v: 1, zh: "雨", en: "Rain", c: "#6f8296" },
    { v: 2, zh: "雾", en: "Fog", c: "#8d8783" },
    { v: 3, zh: "云", en: "Cloud", c: "#b9ae9f" },
    { v: 4, zh: "晴", en: "Clear", c: "#dcbb8c" },
    { v: 5, zh: "光", en: "Glow", c: "#f2c06e" }
  ];
  var TAGS = [["work", "工作", "Work"], ["study", "学习", "Study"], ["friends", "朋友", "Friends"], ["love", "恋爱", "Love"],
    ["family", "家人", "Family"], ["alone", "独处", "Alone time"], ["sleep", "睡眠", "Sleep"], ["body", "身体", "Body"],
    ["music", "音乐", "Music"], ["outside", "出门", "Outdoors"]];
  var TRACKS = [
    { f: "01", zh: "静谧轨道", en: "Quiet Orbit", nzh: "毛毡钢琴、柔和弦乐", nen: "Felt piano and soft strings" },
    { f: "02", zh: "丝绒胶片", en: "Velvet Frames", nzh: "温暖爵士、电影氛围", nen: "Warm cinematic jazz" },
    { f: "03", zh: "金色暗流", en: "Golden Current", nzh: "柔和电子、沉稳律动", nen: "Mellow electronic groove" },
    { f: "04", zh: "失重之外", en: "Beyond Gravity", nzh: "氛围电子、深邃碎拍", nen: "Atmospheric electronic breakbeats" }
  ];
  window.AMBER_WX = WX;

  var qi, track;
  function pickDay() { qi = hash("q|" + today) % QS.length; track = TRACKS[hash("s|" + today) % TRACKS.length]; }
  pickDay();
  var state = { tags: [] };

  function render() {
    // 页面显示的日期 = 页面正在记录的那一天（跨午夜但还没换天时，不会显示成新的一天）
    var d = new Date(+today.slice(0, 4), +today.slice(5, 7) - 1, +today.slice(8, 10), new Date().getHours()), s = P.get();
    var fmt = I18N.en ? d.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" })
      : (d.getMonth() + 1) + "月" + d.getDate() + "日 · 星期" + "日一二三四五六"[d.getDay()];
    $("date").textContent = fmt;
    var h = d.getHours();
    $("greet").textContent = h < 5 ? (I18N.en ? "Late night" : "夜深了") : h < 11 ? (I18N.en ? "Morning" : "早上好") : h < 18 ? (I18N.en ? "Today" : "今天") : (I18N.en ? "Evening" : "晚上好");
    $("question").textContent = L(QS[qi][0], QS[qi][1]);
    $("qno").textContent = "No." + String(qi + 1).padStart(2, "0");
    if (document.activeElement !== $("ans") && !dirty) $("ans").value = s.profile.notes[today] || "";

    var m = s.profile.mood[today];
    state.tags = m ? (m.tags || []).slice() : state.tags;
    $("wx").innerHTML = WX.map(function (x) {
      return '<button type="button" style="--c:' + x.c + '" data-v="' + x.v + '" aria-pressed="' + (m && m.v === x.v) + '"><i class="orb" aria-hidden="true"></i><span>' + L(x.zh, x.en) + "</span></button>";
    }).join("");
    $("tags").className = "tags" + (m ? "" : " off");
    $("tags").innerHTML = TAGS.map(function (t) {
      return '<button type="button" data-t="' + t[0] + '" aria-pressed="' + (state.tags.indexOf(t[0]) > -1) + '">' + L(t[1], t[2]) + "</button>";
    }).join("");

    // 最近 14 天
    var cells = [];
    for (var i = 13; i >= 0; i--) {
      var dd = new Date(); dd.setDate(dd.getDate() - i);
      var k = P.day(dd), mm = s.profile.mood[k];
      cells.push('<i class="' + (i === 0 ? "today" : "") + '" title="' + k + '" style="' + (mm ? "background:" + WX[mm.v - 1].c + ";border-color:transparent" : "") + '"></i>');
    }
    $("strip").innerHTML = cells.join("");
    var n = Object.keys(s.profile.mood).length;
    $("wxCount").textContent = n ? (I18N.en ? n + (n > 1 ? " days" : " day") : n + " 天") : "";
    $("insight").textContent = insight(s.profile.mood);

    // 牌：从档案里“每天的那张牌”读，不依赖可淘汰的流水
    var c = P.dailyCard(today), seen = !!c;
    $("cardName").textContent = seen ? P.name("card", c.id, I18N.lang) + (c.rev ? L(" · 逆位", " · reversed") : "") : (I18N.en ? "Nocturne" : "夜曲塔罗");
    $("cardGo").textContent = seen ? I18N.t("d.cardSeen") : I18N.t("d.cardGo");
    $("cardTile").href = "/tarot/" + (I18N.en ? "?lang=en" : "") + "#daily";

    // 歌
    $("songName").textContent = L(track.zh, track.en);
    $("songNote").textContent = L(track.nzh, track.nen);

    // 画像一句
    var parts = [];
    var mb = P.latest("mbti"), at = P.latest("attach");
    if (mb) parts.push(mb.code);
    if (at) parts.push(P.name("attach", at.type, I18N.lang));
    if (n) parts.push(I18N.en ? n + " days of weather" : n + " 天的天气");
    $("meLine").textContent = parts.length ? parts.join(" · ") : L("每做一个测试、记一次心情，它就多一笔", "Every test and every mood adds a stroke to it");
  }

  /* 只在数据够时说话；说“在你的记录里”，不说因果 */
  function insight(mood) {
    var ks = Object.keys(mood); if (ks.length < 5) return ks.length ? L("再记几天，这里会出现只属于你的小发现。", "A few more days and a small pattern of your own will show up here.") : "";
    var all = 0; ks.forEach(function (k) { all += mood[k].v; }); all /= ks.length;
    var best = null;
    TAGS.forEach(function (t) {
      var vs = ks.filter(function (k) { return (mood[k].tags || []).indexOf(t[0]) > -1; }).map(function (k) { return mood[k].v; });
      if (vs.length < 2) return;
      var a = vs.reduce(function (x, y) { return x + y; }, 0) / vs.length, diff = a - all;
      if (!best || Math.abs(diff) > Math.abs(best.diff)) best = { t: t, diff: diff, n: vs.length };
    });
    if (!best || Math.abs(best.diff) < 0.45) return L("你的天气挺稳定的：最近记录的日子里，没有哪件事明显左右它。", "Your weather has been steady — nothing in your notes clearly moves it.");
    var name = L(best.t[1], best.t[2]);
    return best.diff > 0
      ? L("在你记录的日子里，和「" + name + "」有关的那几天，天气通常更晴一些。", "In your notes, days involving “" + name + "” tend to be clearer.")
      : L("在你记录的日子里，和「" + name + "」有关的那几天，天气通常更阴一些。也许值得多留意它。", "In your notes, days involving “" + name + "” tend to be cloudier. Maybe worth a look.");
  }

  // 交互
  /* 存储不可用 / 写入失败：明确告诉用户，而不是假装存上了。
     按来源分别记：回答没存上时，另一次成功的心情操作不会把这条提示抹掉。 */
  P.autoToast = false;
  var fails = {};
  function warn(res, src) {
    var w = $("warn"); if (!w || !res) return;
    if (!res.ok && res.err !== "invalid") fails[src] = res.err; else if (res.ok) { delete fails[src]; if (res.changed) delete fails.init; }
    var errs = Object.keys(fails).map(function (k) { return fails[k]; });
    if (errs.length) { w.textContent = I18N.t(errs.indexOf("quota") > -1 ? "d.full" : "d.warn"); w.hidden = false; } else w.hidden = true;
  }
  var st = P.status();
  if (st === "unavailable") warn({ ok: false, err: "unavailable" }, "init");
  if (st === "recovered") { var w0 = $("warn"); w0.textContent = I18N.t("d.recovered"); w0.hidden = false; }

  /* 回答：边写边存（最多晚 300ms），离开页面、切走、失焦时立刻补存，快速退出也不丢 */
  var tSave, dirty = false, noteDay = today;   // 输入框里的字属于哪一天（就是当时显示的那个问题的那一天）
  function flushNote() {
    clearTimeout(tSave); if (!dirty) return;
    var res = P.note(noteDay, $("ans").value); dirty = !res.ok; warn(res, "note");
    if (res.ok && res.changed) flash();
  }
  /* 页面跨过午夜：先把旧的一天存好，再换成新的一天（正在打字时不打断，等离开输入框再换） */
  function rollover() {
    if (P.day() === today) return false;
    if (document.activeElement === $("ans")) return false;
    flushNote();
    if (dirty) return false;   // 旧的一天还没存上：不换天、不清空，留着字等存储恢复后再存
    today = P.day(); noteDay = today; pickDay();
    state.tags = []; dirty = false; $("ans").value = "";
    if (!playing) { au.removeAttribute("src"); counted = false; }
    render(); return true;
  }
  setInterval(rollover, 30000);
  window.addEventListener("focus", rollover);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "visible") rollover(); });
  function count() { var n = $("ans").value.length, c = $("cnt"); if (c) c.textContent = n > 480 ? n + " / 600" : ""; }
  $("ans").addEventListener("input", function () { dirty = true; count(); clearTimeout(tSave); tSave = setTimeout(flushNote, 300); });
  $("ans").addEventListener("blur", function () { setTimeout(rollover, 0); });
  $("ans").addEventListener("blur", flushNote);
  window.addEventListener("pagehide", flushNote);
  document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") flushNote(); });
  function flash() { var e = $("ansSaved"); e.classList.add("on"); setTimeout(function () { e.classList.remove("on"); }, 1600); }

  $("wx").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (P.day() !== today) { rollover(); return; }   // 日期变了：先换到新的一天再点；换不了（旧回答没存上）就什么都不改
    var v = +b.dataset.v, cur = P.get().profile.mood[today], res;
    if (cur && cur.v === v) { res = P.mood(today, null); if (res.ok) state.tags = []; }
    else { res = P.mood(today, { v: v, tags: state.tags }); if (res.ok && res.changed && !cur) P.ev("今天", "记录心情"); }
    warn(res, "mood");
    if (navigator.vibrate) try { navigator.vibrate(8); } catch (_) {}
  });
  $("tags").addEventListener("click", function (e) {
    var b = e.target.closest("button"); if (!b) return;
    if (P.day() !== today) { rollover(); return; }
    var t = b.dataset.t, i = state.tags.indexOf(t);
    if (i > -1) state.tags.splice(i, 1); else if (state.tags.length < 6) state.tags.push(t);
    var cur = P.get().profile.mood[today]; if (cur) warn(P.mood(today, { v: cur.v, tags: state.tags }), "mood"); else render();
  });

  var au = $("au"), playing = false;
  $("play").addEventListener("click", function () {
    var want = "/radio/vol01/" + track.f + ".mp3?v=3";
    if (!playing && au.getAttribute("src") !== want) { au.src = want; counted = false; }   // 换天后再按播放：放的就是页面上显示的那首
    if (playing) au.pause(); else au.play().catch(function () {});
  });
  /* 真正开始出声才算一次播放（播放失败不计数）；同一次加载只记一次 */
  var counted = false;
  au.addEventListener("playing", function () {
    if (counted) return;
    var res = P.record("radio", { f: track.f, from: "today" }); warn(res, "radio");
    if (res.ok) { counted = true; P.ev("今天", "播放今日一首"); }
  });
  au.addEventListener("play", function () { playing = true; syncPlay(); });
  au.addEventListener("pause", function () { playing = false; syncPlay(); });
  au.addEventListener("timeupdate", function () { if (au.duration) $("prog").style.width = (au.currentTime / au.duration * 100) + "%"; });
  function syncPlay() {
    var b = $("play"); b.setAttribute("aria-pressed", playing);
    b.querySelector("i").textContent = playing ? "❚❚" : "▶";
    b.querySelector("span").textContent = I18N.t(playing ? "d.pause" : "d.play");
  }

  window.addEventListener("portraitchange", render);
  document.addEventListener("langchange", function () { render(); syncPlay(); });
  window.addEventListener("storage", function (e) { if (e.key === P.KEY) render(); });   // 另一个标签页改了档案
  render();
  P.ev("今天", "打开");
})();
