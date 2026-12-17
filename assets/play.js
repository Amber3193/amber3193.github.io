/*! 小测试 · 页面逻辑（答题 / 十秒 / 天黑 / 一笔，共用一个结果页）
 * 本机只记「每个测试最近一次的结果」，用来在列表里显示「你是……」；存不了就不显示，不影响玩。
 * 统计只数总数（assets/count.js）：动作名、做到第几题、测出来的结果名；不发每一题选了什么。双人页走隔离的 stat.html。 */
(function () {
  "use strict";
  var D = window.PlayData, A = window.PlayArt, I = window.I18N, app = document.getElementById("app"), KEY = "amber_play_v1";
  var ONE = !!window.PLAY_ONEPAGE;   // 预览用的单文件版：用 #city 代替 /play/city/
  var RM = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
  I.add("zh", { title: "小测试", home: "← 全部测试", pick: "随便点一个", you: "你：", back: "上一题", why: "因为你选了", good: "最合拍", bad: "容易互相气死", save: "保存图片", share: "发给朋友", again: "再来一次", all: "全部测试", next: "下一个",
    fun: "仅供娱乐", hold: "长按图片，保存到相册", dl: "下载", close: "关闭", copied: "已复制，去微信粘贴", copyfail: "没能自动复制，网址是：", press: "开始", running: "……", tenA: "不看钟，不数数。\n觉得到十秒了，再按一下。", tenB: "觉得到十秒了，按一下", sec: "秒 · 你的十秒", tenF: "按你的感觉，一天有 {h} 小时。",
    dusk: "还是傍晚", night: "已经是夜", duskQ: "现在，天黑了吗？", duskU: "你说“天黑了”的时间", duskF: "你说“夜”的那一刻，太阳在地平线{d}。{s}", da: "上 {n}°", db: "下 {n}°", ds0: "天文上，这时还没日落。", ds1: "天文上这一段叫“民用昏影”，蓝调时刻就在这里。", ds2: "天文上这一段叫“航海昏影”，海上已经看不清地平线。", ds3: "天文上这一段叫“天文昏影”，过了它才算真正的黑夜。", dl0: "路灯一般在太阳落到地平线下 6° 前后亮起，你比路灯早。", dl1: "路灯一般在太阳落到地平线下 6° 前后亮起，你和路灯差不多同时。", dl2: "路灯一般在太阳落到地平线下 6° 前后亮起，你比路灯晚。", st: "别想，画一笔。", stS: "用手指在下面画，抬手就算画完", stF: "你画了 {s} 秒，{b}{r}。", sb0: "没有急弯", bn: "转了 {n} 个急弯", r0: "，收笔和起笔差不多高", r1: "，收笔比起笔高", r2: "，收笔比起笔低", tg: "这一笔：{a}、{b}、{c}。", p0: "慢", p1: "不快不慢", p2: "快", z0: "小", z1: "不大不小", z2: "大", e0: "圆", e1: "有弯有角", e2: "带角", mT: "这一笔量到的", mP: "速度", mZ: "大小", mE: "弯和角", vP: "每秒走过 {v} 个纸宽", vZ: "占了纸的 {v}%", vE0: "没有急弯", vE: "{n} 个急弯", nP0: "慢的线，看的人觉得安静。", nP1: "", nP2: "快的线，看的人觉得有劲。", nZ0: "小的线更收着。", nZ1: "", nZ2: "大的线更放得开。", nE0: "圆的线，看的人觉得温和。", nE1: "", nE2: "带角的线，看的人觉得干脆、有力。", mS: "这些说法来自线条给人什么感觉的实验研究，说的是线。",
    rpT: "九个类型，你各像几分", rpL: "七个脉轮，现在各有多亮", rpH: "点开每一项，看它的解释", f0: "核心渴望", f1: "核心害怕", f2: "状态好的时候", f3: "压力大的时候", f4: "成长的方向", cen: "所属中心", c0: "本能中心（8、9、1 号）：先用直觉和行动回应世界", c1: "情感中心（2、3、4 号）：先用感受和关系回应世界", c2: "思考中心（5、6、7 号）：先用分析和计划回应世界", wing: "你的侧翼更靠近「{n}」：相邻的两型里，你在这一型上分数更高，会带上一点它的味道。", b0: "明亮", b1: "平稳", b2: "想被照顾", mid: "这一处现在是平稳的，不用特别做什么。", try1: "可以试试：",
    sc0: "很像我", sc1: "有点像", sc2: "说不准", sc3: "不太像", sc4: "完全不像", near: "也很接近：{a}、{b}", low: "最想被照顾的是「{n}」：{t}",
    bq: "你的生日是？", bY: "年", bM: "月", bD: "日", bGo: "看我的生命牌", bPriv: "生日只用来在你的设备上算这一次，不保存，也不上传。", bBad: "这一天好像不存在，再看一眼日期。", bPick: "先选好年、月、日。", bLate: "这一天还没到呢。", bOver: "超过 22，再加一次：", bWhy: "怎么算出来的",
    bSum: "日 {d} + 月 {m} + 年 {y} = {n}", bNo: "第 {k} 号是「{n}」", bFool: "22 在塔罗里记作 0 号「{n}」", bP: "人格牌，你平时给人的样子", bS: "灵魂牌，你心里一直绕着的主题", bMid: "夹在中间的一张，只有 19 号的人有", bOne: "人格牌和灵魂牌是同一张",
    sh: "我测出来是「{n}」，你呢？", artErr: "图片没能生成，截个图也可以。",
    tT: "五个维度，你各在什么位置", tB1: "偏高", tB2: "偏低", tB3: "中间", tWhat: "这一项在看什么", tYou: "你的位置",
   
   
    pF: "{n} 道题加起来，你的指数是 {p}%。", shP: "我是 {p}%（{n}），你呢？",
    dA: "TA", dB: "朋友", dQA: "选三个最像你的词。", dPA: "选完会生成一条链接。朋友也选三个，看看你们重合几个。", dQB: "你觉得最像 {a} 的三个词是？", dPB: "{a} 已经给自己选了三个。你选完，马上看重合几个。",
    dName: "你的名字（可不填）", dGo: "生成链接", dGoB: "看结果", dMore: "再选 {n} 个", dMax: "最多三个。想换的话，先点掉一个。", dSendH: "发给朋友。", dSendP: "朋友打开就能选。选完 TA 会看到结果，也可以把结果发回给你。", dCopy: "复制，发给朋友", dRedo: "重选",
    dMsgA: "我选了三个最像自己的词。你觉得我是哪三个？", dMsgR: "「朋友眼中的我」：{a} 和 {b} 重合 {n} 个。", dBack: "把结果发给 {a}", dMine: "我也来选三个词", dG0: "两个人都选了", dG1: "{b} 看见、{a} 没选的", dG2: "{a} 选了、{b} 没选的",
    dBad: "这条链接不完整。可以从这里重新开始。",
    agU: "{n} 岁", agT: "你身上各处，分别几岁", agF: "最小的是你的{a}，{x} 岁。最老的是你的{b}，{y} 岁。", agS: "我 {p} 岁（{n}），你呢？",
    hT: "六种兴趣，你各有多少", hm0: "它喜欢什么", hm1: "舒服的工作方式", hm2: "常见的方向", hm3: "分数低，意思是", hCode: "你的霍兰德代码", hTip: "查职业资料时，可以用这三个字母去搜。前面的字母分量更重。", hG1: "在六边形上，这两样挨着：喜欢其中一样的人，常常也喜欢另一样。", hG2: "在六边形上，这两样隔着一格：有相通的地方，也各有各的脾气。", hG3: "在六边形上，这两样正对面，差别最大。不用非得选一样：一样放在工作里，一样放在业余，也很好。",
    vMe: "我", vYou: "TA", vLeadA: "想着一个人来投。8 票投完，把链接发给 TA，看两份口供对得上几条。", vLeadB: "{a} 已经投完了。你也投 8 票，看两份口供对得上几条。", vDoneA: "8 票投完了。", vDoneB: "8 票投完了，看看对得上几条。", vDoneAp: "写上名字，TA 一眼就知道是谁发的。", vDoneBp: "写上名字，结果里会用到。", vMsgA: "我投了 8 票，全是咱俩的事。你也来投，看看口供对得上几条？", vMsgR: "「谁更可能」：{a} 和 {b} 的口供，8 条里对上了 {n} 条。", vMine: "我也来投 8 票", vT: "逐条对一对", vKey: "图里的金点是投到了一起；空圈是 {a} 投的，黑点是 {b} 投的。", vW: "都投 {n}", vS: "都说是自己", vO: "都说是对方", vSum: "8 条里对上了 {n} 条。都认的事：{a} 占 {x} 件，{b} 占 {y} 件。",
    gMax: "最多选 {n} 个，选最像的", gFull: "最多 {n} 个。想换的话，先点掉一个。", gNext: "下一题", gNone: "都不像，跳过", gFree: "大约两分钟。这是一种看自己的方式，不是诊断。", gDuel: "哪一句更像你？",
    gWhy: "因为你说过", gThin: "你选得不多，这是目前最像的一个。", gPair: "你的组合", gMap: "你的天赋地图", gZ0: "正在发光", gY0: "做得好，做完还想再来。多用。", gZ1: "还藏着", gY1: "做完很有劲，但你平时没怎么提起它。值得给它一点时间。", gZ2: "会做，但会累", gY2: "别人会夸你，你自己做完只想休息。有需要再用。", gZ3: "可以交给别人", gY3: "不擅长也不喜欢，很正常。找个喜欢做的人搭把手。",
    gBook: "你的天赋说明书", gM0: "这是什么能力", gM1: "那个“毛病”的另一面", gM2: "用过头的时候", gM3: "放在哪里会发光", gM4: "这周可以试一件小事", gMore: "想再挖深一点", gMoreP: "把你刚才的答案带走，发给你常用的 AI，让它接着问你。", gCopy: "复制这段话",
    gAI: "请帮我继续挖掘我的天赋。我刚做完一个小测试，选了这些：\n{l}\n测出来最像的是：{r}。\n\n请这样陪我聊：\n1. 一次只问我一个问题，等我答完再问下一个，最多问 8 个。\n2. 多问具体的事：当时在哪里、做了什么、做完是什么感觉。别急着下结论。\n3. 我说想不起来，就换一个问法。\n4. 每次下判断，都告诉我是根据我讲过的哪件事。\n5. 聊完以后，写一份我的天赋说明书：我最底层的两三个能力、它们从小怎么出现的、什么时候会用过头、适合放在什么工作和生活里、接下来一个月可以试的三件小事。" });
  I.add("en", { title: "Little Tests", home: "← All tests", pick: "Pick any one", you: "You: ", back: "Back", why: "Because you chose", good: "Best match", bad: "Will drive you mad", save: "Save image", share: "Send to a friend", again: "Play again", all: "All tests", next: "Next",
    fun: "Just for fun", hold: "Press and hold the image to save it", dl: "Download", close: "Close", copied: "Copied. Paste it to a friend", copyfail: "Couldn't copy. The link is: ", press: "Start", running: "…", tenA: "No clock. No counting.\nWhen it feels like ten seconds, tap again.", tenB: "Tap when it feels like ten", sec: "seconds · your ten", tenF: "At your pace, a day has {h} hours.",
    dusk: "Still dusk", night: "It's night", duskQ: "Is it night yet?", duskU: "is when you called it night", duskF: "When you said “night”, the sun was {d} the horizon. {s}", da: "{n}° above", db: "{n}° below", ds0: "Astronomically, the sun had not set yet.", ds1: "Astronomers call this civil twilight. The blue hour happens here.", ds2: "Astronomers call this nautical twilight: at sea, the horizon is already hard to see.", ds3: "Astronomers call this astronomical twilight. True night begins only after it.", dl0: "Streetlights usually come on when the sun is about 6° below the horizon. You were ahead of them.", dl1: "Streetlights usually come on when the sun is about 6° below the horizon. You were right in step.", dl2: "Streetlights usually come on when the sun is about 6° below the horizon. You were later than them.", st: "Don't think. Draw one line.", stS: "Use your finger. Lifting it ends the line", stF: "It took you {s} s, with {b}{r}.", sb0: "no sharp turns", bn: function (v) { return v.n + (v.n === 1 ? " sharp turn" : " sharp turns"); }, r0: ", ending about level with the start", r1: ", ending higher than you began", r2: ", ending lower than you began", tg: "This line: {a}, {b}, {c}.", p0: "slow", p1: "unhurried", p2: "fast", z0: "small", z1: "medium", z2: "big", e0: "round", e1: "curves and corners", e2: "angular", mT: "What this line measured", mP: "Speed", mZ: "Size", mE: "Curves and corners", vP: "{v} page-widths a second", vZ: "{v}% of the page", vE0: "no sharp turns", vE: function (v) { return v.n + (v.n === 1 ? " sharp turn" : " sharp turns"); }, nP0: "Slow lines read as quiet.", nP1: "", nP2: "Fast lines read as energetic.", nZ0: "Small lines read as held in.", nZ1: "", nZ2: "Big lines read as open.", nE0: "Round lines read as gentle.", nE1: "", nE2: "Angular lines read as crisp and strong.", mS: "These come from experiments on how lines feel to people. They describe the line.",
    rpT: "How much of each type is in you", rpL: "How bright each chakra is right now", rpH: "Tap any row to read about it", f0: "Core desire", f1: "Core fear", f2: "At your best", f3: "Under stress", f4: "How you grow", cen: "Centre", c0: "Body centre (types 8, 9, 1): you meet the world through instinct and action first", c1: "Heart centre (types 2, 3, 4): you meet the world through feeling and relationship first", c2: "Head centre (types 5, 6, 7): you meet the world through analysis and planning first", wing: "Your wing leans toward {n}: of your two neighbouring types, you scored higher on this one, so you carry a little of its flavour.", b0: "Bright", b1: "Steady", b2: "Wants care", mid: "This one is steady right now. Nothing special to do.", try1: "You could try: ",
    sc0: "That's me", sc1: "Somewhat", sc2: "Not sure", sc3: "Not really", sc4: "Not me at all", near: "Also close: {a}, {b}", low: "The one asking for care is {n}: {t}",
    bq: "When is your birthday?", bY: "Year", bM: "Month", bD: "Day", bGo: "Show my birth card", bPriv: "Your birthday is only used on your device for this one sum. It isn't saved or sent anywhere.", bBad: "That date doesn't seem to exist. Have another look.", bPick: "Pick the year, month and day first.", bLate: "That day hasn't come yet.", bOver: "over 22, so add again: ", bWhy: "How it was worked out",
    bSum: "Day {d} + month {m} + year {y} = {n}", bNo: "No. {k} is {n}", bFool: "in tarot, 22 counts as No. 0, {n}", bP: "your personality card: how you come across day to day", bS: "your soul card: the theme you keep circling back to", bMid: "the card in between, which only 19s have", bOne: "your personality card and soul card are the same one",
    sh: "I got “{n}”. What are you?", artErr: "The image didn't render. A screenshot works too.",
    tT: "Where you sit on each of the five", tB1: "High", tB2: "Low", tB3: "Middle", tWhat: "What this measures", tYou: "Where you are",
   
   
    pF: "Across {n} questions, your score is {p}%.", shP: "I got {p}% ({n}). You?",
    dA: "Player 1", dB: "Player 2", dQA: "Pick the three words most like you.", dPA: "You'll get a link. Your friend picks three as well, and you see how many match.", dQB: "Which three words are most like {a}?", dPB: "{a} has already picked three. Choose yours and see how many match.",
    dName: "Your name (optional)", dGo: "Make the link", dGoB: "See the result", dMore: "Pick {n} more", dMax: "Three at most. Tap one off to swap.", dSendH: "Send it to a friend.", dSendP: "They open it and pick. They'll see the result and can send it back to you.", dCopy: "Copy & send", dRedo: "Pick again",
    dMsgA: "I picked the three words most like me. Which three would you pick for me?", dMsgR: "As Friends See Me: {a} and {b} have {n} in common.", dBack: "Send the result to {a}", dMine: "Pick my own three", dG0: "Both picked", dG1: "{b} sees it, {a} didn't pick it", dG2: "{a} picked it, {b} didn't",
    dBad: "This link is incomplete. You can start fresh here.",
    agU: "{n}", agT: "How old each part of you is", agF: "Youngest: your {a}, aged {x}. Oldest: your {b}, aged {y}.", agS: "I'm {p} on the inside ({n}). You?",
    hT: "How much of each interest is in you", hm0: "What it enjoys", hm1: "A comfortable way to work", hm2: "Where you often find it", hm3: "What a low score means", hCode: "Your Holland code", hTip: "You can search career sites with these three letters. The first one carries the most weight.", hG1: "On the hexagon these two are neighbours: people who enjoy one often enjoy the other.", hG2: "On the hexagon these two sit one step apart: some common ground, and each with its own temper.", hG3: "On the hexagon these two face each other, as different as it gets. You don't have to choose: one can live in your work and the other in your free time.",
    vMe: "Me", vYou: "Them", vLeadA: "Think of one person. Cast eight votes, send them the link, and see how many of your stories match.", vLeadB: "{a} has voted. Cast your eight and see how many of your stories match.", vDoneA: "All eight votes are in.", vDoneB: "All eight are in. Let's compare.", vDoneAp: "Add your name so they know who sent it.", vDoneBp: "Add your name for the result.", vMsgA: "I cast eight votes about the two of us. Cast yours and see if our stories match:", vMsgR: "Who's More Likely: {a} and {b} agree on {n} out of 8.", vMine: "Cast my own eight votes", vT: "Point by point", vKey: "In the picture, gold dots are votes that match. Open circles are {a}'s votes, black dots are {b}'s.", vW: "Both say {n}", vS: "Both say “me”", vO: "Both say “you”", vSum: "You agree on {n} out of 8. Settled so far: {x} for {a}, {y} for {b}.",
    gMax: "Pick up to {n}, the ones most like you", gFull: "{n} at most. Tap one off to swap.", gNext: "Next", gNone: "None of these", gFree: "About two minutes. One way of looking at yourself, not a diagnosis.", gDuel: "Which one sounds more like you?",
    gWhy: "Because you said", gThin: "You picked only a few, so this is the closest match for now.", gPair: "Your combination", gMap: "Your talent map", gZ0: "Already shining", gY0: "You do it well and want to do it again. Use it more.", gZ1: "Still hidden", gY1: "It leaves you energised, yet you hardly mentioned it. Worth giving it some time.", gZ2: "Can do, but it drains you", gY2: "People praise you for it, and afterwards you just want to rest. Save it for when it's needed.", gZ3: "Fine to hand over", gY3: "Not your thing, and that's normal. Find someone who loves it.",
    gBook: "Your talent handbook", gM0: "What this ability is", gM1: "The other side of that “flaw”", gM2: "When it goes too far", gM3: "Where it shines", gM4: "One small thing to try this week", gMore: "Want to go deeper?", gMoreP: "Take your answers with you, paste them into the AI you use, and let it keep asking.", gCopy: "Copy this",
    gAI: "Please help me keep digging into my talents. I just took a short test and picked these:\n{l}\nThe closest matches were: {r}.\n\nPlease talk it through with me like this:\n1. Ask one question at a time, wait for my answer, and stop after 8 at most.\n2. Ask about real moments: where I was, what I did, how I felt afterwards. Don't rush to conclusions.\n3. If I can't remember, ask it another way.\n4. Whenever you make a judgement, tell me which of my stories it comes from.\n5. At the end, write my talent handbook: my two or three deepest abilities, how they showed up when I was young, when I overdo them, where they fit in work and life, and three small things to try in the next month." });
  var t = I.t, en = function () { return I.lang === "en"; }, L = function (o) { return en() ? o.en : o.zh; };

  function load() { try { var v = JSON.parse(localStorage.getItem(KEY) || "{}"); return v && typeof v === "object" && !Array.isArray(v) ? v : {}; } catch (e) { return {}; } }
  function remember(id, r) { try { var v = load(); v[id] = r; localStorage.setItem(KEY, JSON.stringify(v)); } catch (e) {} }
  function two(T) { return !!T && (T.kind === "duo" || !!T.two); }   // 两个人玩的：答案在链接里
  var DUO = { start: "开始", link: "生成链接", share: "分享", done: "看到结果", save: "保存" };
  function ev(id, a) { if (two(D.T[id])) { if (C && DUO[a]) C.ev("小测试动作", D.T[id].zh[0], DUO[a]); return; } try { (window._hmt = window._hmt || []).push(["_trackEvent", "play", id + "_" + a]); } catch (e) {} }
  function el(tag, cls, txt) { var e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; }
  function href(id) { return ONE ? (id ? "#" + id : "#") : id ? "/play/" + id + "/" : "/quiz/"; }   // 列表只有一页：/quiz/
  function toast(s) { var o = document.querySelector(".toast"); if (o) o.remove(); var e = el("div", "toast", s); e.setAttribute("role", "status"); document.body.appendChild(e); setTimeout(function () { e.remove(); }, 2600); }

  var id = ONE ? (location.hash || "").slice(1) : (window.PLAY_ID || ""); if (!D.T[id]) id = "";
  var C = window.Count; function step(T) { if (C) C.step(T.zh[0], S.ans.length, (T.q || T.items).length, S); }
  var S = null, raf = 0;                       // S：这一局的状态；语言切换时原样重画
  function reset() { S = { ans: [], res: null, art: null, fresh: false, dig: null, step: 0, lo: 0.06, hi: 0.96, running: 0, duo: null };
    if (two(D.T[id])) duoInit(); }
  /* 双人：两个人选的词都在网址 # 后面（名字-三个字母）。有 a 没 b = 朋友来选；a、b 都有 = 直接看结果 */
  function duoInit() { var q = null, raw = ONE ? "" : (location.hash || "").slice(1); try { q = new URLSearchParams(raw); } catch (e) {} var vt = D.T[id].kind === "vote", rd = vt ? D.voteRead : D.duoRead, a = q && rd(q.get("a")), b = a && rd(q.get("b"));
    S.duo = { a: a || null, b: b || null, picks: [], name: "", sent: false, mine: false, bad: !!raw && /(^|&)a=/.test(raw) && !a };
    if (a && b && vt) voteDone(); else if (a && b) { var n = D.duoCompare(a.picks, b.picks).both.length; S.res = "n" + n; S.art = { kind: "venn", n: n }; } }
  function voteDone() { var c = D.voteCompare(S.duo.a.picks, S.duo.b.picks); S.res = D.voteBand(c.n); S.art = { style: "y", a: S.duo.a.picks, b: S.duo.b.picks, n: c.n, num: true }; }
  /* 中文句子里，中文名字两边不留空格（「阿波看小安看得很准」）；英文名字保留 */
  function tight(s) { if (en() || !S.duo) return s; var nm = duoNames(); [nm.a, nm.b].forEach(function (n) { if (/[^\x00-\x7f]/.test(n)) s = s.split(" " + n + " ").join(n).split(n + " ").join(n).split(" " + n).join(n); }); return s; }
  function td(k, v) { return tight(t(k, v)); }
  function duoNames() { var d = S.duo; return { a: (d.a && d.a.name) || t("dA"), b: (d.b && d.b.name) || t("dB") }; }
  function duoUrl(both) { var d = S.duo, pk = D.T[id].kind === "vote" ? D.votePack : D.duoPack; return "https://amber319.com/play/" + id + "/" + (en() ? "?lang=en" : "") + "#a=" + encodeURIComponent(pk(d.a.name, d.a.picks)) + (both ? "&b=" + encodeURIComponent(pk(d.b.name, d.b.picks)) : ""); }
  function copy(s, url) { function old() { var a = el("textarea"); a.value = s; a.readOnly = true; a.style.cssText = "position:fixed;top:0;left:0;opacity:0;font-size:16px"; document.body.appendChild(a); a.focus(); a.select(); try { a.setSelectionRange(0, s.length); } catch (e) {} var ok = false; try { ok = document.execCommand("copy"); } catch (e) {} a.remove(); toast(ok ? t("copied") : t("copyfail") + url); }
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(s).then(function () { toast(t("copied")); }, old); else old(); }
  /* 一律先复制（和「我猜你怎么选」同一套）：微信里弹系统分享发不出去 */
  function send(txt, url) { copy(txt + " " + url, url); }
  function stop() { cancelAnimationFrame(raf); raf = 0; }
  function clear() { stop(); app.textContent = ""; }
  function top() { window.scrollTo(0, 0); }

  function list() {
    document.title = t("title") + " · Amber"; clear(); var box = el("div", "pl"), g = el("div", "tiles"), mem = load(); box.appendChild(el("h1", "", t("title"))); box.appendChild(g);
    D.ORDER.forEach(function (k) { var T = D.T[k], a = el("a"), f = el("div", "f"), im = el("img"); a.href = href(k); im.alt = ""; im.loading = "lazy"; im.width = 480; im.height = 480; im.src = (window.PLAY_COVERS && window.PLAY_COVERS[k]) || "/assets/play/" + k + ".webp"; f.appendChild(im); a.appendChild(f); a.appendChild(el("b", "", L(T)[0]));
      if (mem[k] && T.r[mem[k]]) a.appendChild(el("i", "", t("you") + L(T.r[mem[k]])[0])); g.appendChild(a); });
    app.appendChild(box);
  }
  if (!id && !ONE) { location.replace("/quiz/" + location.search); return; }
  function head(T) { document.title = L(T)[0] + " · Amber"; var b = el("div", "pl"); app.appendChild(b); return b; }

  function quiz(T) {
    var i = S.ans.length, q = T.q[i], b = head(T), tt = el("div", "tt", L(T)[0]), bars = el("div", "bars"), o = el("div", "oo"), n;
    b.appendChild(tt); bars.setAttribute("aria-hidden", "true"); T.q.forEach(function (_, j) { bars.appendChild(el("i", j <= i ? "on" : "")); }); b.appendChild(bars);
    var w = el("div", "fade"), h = el("h1", "qq", L(q)); h.tabIndex = -1; w.appendChild(h); w.appendChild(o); b.appendChild(w);
    var busy = false;
    q.o.forEach(function (x, j) { var k = el("button", "", en() ? x[2] : x[1]); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; k.className = "on"; if (!i) ev(id, "start");
      setTimeout(function () { S.ans.push(j); step(T); if (S.ans.length === T.q.length) { if (T.kind === "pct") { var p = D.pctOf(id, S.ans); finish(D.pctBand(p), { style: "p", pct: p, num: true, shape: T.shape }); return; } if (T.kind === "age") { var ag = D.ageOf(S.ans); finish(D.ageBand(ag), { style: "a", age: ag, num: true }); return; } var r = D.score(id, S.ans); finish(r, { e: T.r[r].e, style: T.style }); } else { render(); top(); } }, RM ? 0 : 220); }; o.appendChild(k); });
    if (i) { n = el("button", "bk", t("back")); n.type = "button"; n.onclick = function () { S.ans.pop(); render(); }; b.appendChild(n); }
    if (i) h.focus({ preventScroll: true });
  }

  function traitArt(T, top) { var v = {}; D.traitScores(id, S.ans).forEach(function (x) { v[x[0]] = x[1]; }); return { e: top, style: T.style, v: v, lab: true }; }
  /* 大五人格的报告：五个维度各一条，点开是「这一项在看什么」和「你的位置」 */
  function reportTrait(T, w) {
    var box = el("div", "rp"), mid = S.res === "mid", top = mid ? "" : S.res.charAt(0), first = true; box.appendChild(el("h2", "", t("tT"))); box.appendChild(el("p", "fn", t("rpH")));
    D.traitScores(id, S.ans).forEach(function (x) { var dm = T.dims[x[0]], m = L(dm.more), band = D.traitBand(x[1]), d = el("details", x[0] === top ? "on" : ""), sm = el("summary"), bar = el("span", "bar"), fill = el("i"), body = el("div", "bd");
      if (x[0] === top || (mid && first)) d.open = true; first = false; fill.style.width = Math.max(2, x[1]) + "%"; bar.appendChild(fill); sm.appendChild(el("b", "", L(dm)[0])); sm.appendChild(bar); sm.appendChild(el("u", band === 3 ? "" : "b0", t("tB" + band))); sm.appendChild(el("em", "", x[1] + "%")); d.appendChild(sm);
      [["tWhat", m[0]], ["tYou", m[band]]].forEach(function (z) { var r = el("p"); r.appendChild(el("span", "", t(z[0]))); r.appendChild(document.createTextNode(z[1])); body.appendChild(r); }); d.appendChild(body); box.appendChild(d); });
    w.appendChild(box);
  }
  /* 职业兴趣：六边形的图 + 霍兰德代码和前两名的组合 + 六种各一条 */
  function holArt(T, top) { var v = {}; D.holScores(S.ans).forEach(function (x) { v[x[0]] = x[1]; }); return { e: top, style: T.style, v: v, lab: true }; }
  function holNames(T) { return D.HEX.map(function (k) { return T.r[k].s[en() ? 1 : 0]; }); }
  function holReport(T, w) {
    var rk = D.holRank(S.ans), top = S.res === "mid" ? "" : S.res, pc = {}, box, nm = function (k) { return L(T.r[k])[0]; }; rk.forEach(function (x) { pc[x[0]] = x[1]; });
    if (top) { var pr = D.holPair(rk[0][0], rk[1][0]); box = el("div", "gp"); box.appendChild(el("span", "", t("hCode"))); box.appendChild(el("b", "code", rk[0][0] + rk[1][0] + rk[2][0])); box.appendChild(el("p", "am", nm(rk[0][0]) + " × " + nm(rk[1][0]))); box.appendChild(el("p", "", pr.tx[en() ? 1 : 0])); box.appendChild(el("p", "", t("hG" + pr.gap))); box.appendChild(el("p", "sm", t("hTip"))); w.appendChild(box); }
    box = el("div", "rp hx"); box.appendChild(el("h2", "", t("hT"))); box.appendChild(el("p", "fn", t("rpH")));
    D.HEX.forEach(function (k, j) { var m = L(T.r[k].more), d = el("details", k === top ? "on" : ""), sm = el("summary"), bar = el("span", "bar"), f = el("i"), bd = el("div", "bd"); if (k === (top || "R")) d.open = true; f.style.width = Math.max(2, pc[k]) + "%"; bar.appendChild(f);
      sm.appendChild(el("b", "", nm(k))); sm.appendChild(bar); sm.appendChild(el("em", "", pc[k] + "%")); d.appendChild(sm); (pc[k] < 40 ? [3, 0, 1, 2] : [0, 1, 2]).forEach(function (i) { var p = el("p"); p.appendChild(el("span", "", t("hm" + i))); p.appendChild(document.createTextNode(m[i])); bd.appendChild(p); }); d.appendChild(bd); box.appendChild(d); });
    w.appendChild(box);
  }
  /* 精神年龄：8 个地方各几岁，从小到大排，下面写着是选了什么 */
  function ageList(T, w) {
    var box = el("div", "ag"), P = D.ageParts(S.ans); box.appendChild(el("h2", "", t("agT")));
    P.forEach(function (x, j) { var q = T.q[x[0]], d = el("div", j === 0 || j === P.length - 1 ? "on" : ""), bar = el("span", "bar"), f = el("i"); f.style.width = Math.round(x[2] / 80 * 100) + "%"; bar.appendChild(f); d.appendChild(el("b", "", cap(q.part[en() ? 1 : 0]))); d.appendChild(bar); d.appendChild(el("em", "", t("agU", { n: x[2] }))); d.appendChild(el("p", "", q.o[x[1]][en() ? 2 : 1])); box.appendChild(d); }); w.appendChild(box);
  }
  function cap(s) { return s.charAt(0).toUpperCase() + s.slice(1); }
  function scaleArt(T) { var k = D.rank(id, S.ans), v = {}; k.forEach(function (x) { v[x[0]] = x[2]; }); return { e: k[0][0], style: T.style, v: v }; }
  /* 量表类的报告：每一项的比例画成条，点开是这一项的解释 */
  function report(T, w) {
    var rk = D.rank(id, S.ans), pc = {}, keys = Object.keys(T.r), type = T.report === "type", box = el("div", "rp"); rk.forEach(function (x) { pc[x[0]] = x[2]; });
    box.appendChild(el("h2", "", t(type ? "rpT" : "rpL"))); box.appendChild(el("p", "fn", t("rpH")));
    (type ? keys : keys.slice().reverse()).forEach(function (k) {
      var R = T.r[k], m = L(R.more), d = el("details", k === S.res ? "on" : ""), sm = el("summary"), bar = el("span", "bar"), fill = el("i"), body = el("div", "bd"), p = pc[k];
      if (k === S.res) d.open = true; fill.style.width = Math.max(2, p) + "%"; bar.appendChild(fill);
      sm.appendChild(el("b", "", L(R)[0])); sm.appendChild(bar); sm.appendChild(el("em", "", p + "%")); d.appendChild(sm);
      function row(a, b) { var r = el("p"); r.appendChild(el("span", "", a)); r.appendChild(document.createTextNode(b)); body.appendChild(r); }
      if (type) { [0, 1, 2, 3, 4].forEach(function (i) { row(t("f" + i), m[i]); }); var n = +k.slice(1); row(t("cen"), t("c" + (n === 8 || n === 9 || n === 1 ? 0 : n <= 4 ? 1 : 2))); }
      else { var band = p >= 70 ? 0 : p >= 40 ? 1 : 2; sm.insertBefore(el("u", "b" + band, t("b" + band)), sm.lastChild); body.appendChild(el("p", "", m[0])); body.appendChild(el("p", "", band === 0 ? m[1] : band === 2 ? m[2] : t("mid"))); if (band === 2) body.appendChild(el("p", "", t("try1") + L(R.tip))); }
      d.appendChild(body); box.appendChild(d); });
    if (type) { var n = +S.res.slice(1), a = "t" + (n === 1 ? 9 : n - 1), b = "t" + (n === 9 ? 1 : n + 1); box.appendChild(el("p", "wg", t("wing", { n: L(T.r[pc[a] >= pc[b] ? a : b])[0] }))); }
    w.appendChild(box);
  }
  /* 量表类：一句话，五个回答；先显示一句说明（不是诊断） */
  function scale(T) {
    var i = S.ans.length, it = T.items[i], b = head(T), bars = el("div", "bars fine"), o = el("div", "oo five"), n, busy = false;
    b.appendChild(el("div", "tt", L(T)[0])); bars.setAttribute("aria-hidden", "true"); T.items.forEach(function (_, j) { bars.appendChild(el("i", j <= i ? "on" : "")); }); b.appendChild(bars);
    var w = el("div", "fade"), h = el("h1", "qq", en() ? it[2] : it[1]); h.tabIndex = -1; if (T.ask) w.appendChild(el("p", "dp", L(T.ask))); w.appendChild(h); w.appendChild(o); b.appendChild(w);
    [4, 3, 2, 1, 0].forEach(function (v, j) { var k = el("button", "", T.sc ? L(T.sc)[j] : t("sc" + j)); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; k.className = "on"; if (!i) ev(id, "start");
      setTimeout(function () { S.ans.push(v); step(T); if (S.ans.length === T.items.length) { if (T.kind === "hol") { var ht = D.holTop(S.ans); finish(ht, holArt(T, ht)); } else if (T.kind === "trait") { var tp = D.traitTop(id, S.ans); finish(tp, traitArt(T, tp)); } else finish(D.rank(id, S.ans)[0][0], scaleArt(T)); } else { render(); top(); } }, RM ? 0 : 180); }; o.appendChild(k); });
    if (i) { n = el("button", "bk", t("back")); n.type = "button"; n.onclick = function () { S.ans.pop(); render(); }; b.appendChild(n); h.focus({ preventScroll: true }); }
    else b.appendChild(el("p", "fn", L(T.note)));
  }

  /* 隐藏天赋：内容和算法在 assets/talent.js。一屏只问一件事；问完五条线索，再对最像的几个追问两次 */
  function digN() { var G = window.PlayDig; return 3 + G.K.length + 1 + 2; }
  function dig(T) {
    var G = window.PlayDig, A0 = S.dig || (S.dig = { i: 0, a: { gain: {}, duel: [] } }), a = A0.a, i = A0.i, n = G.K.length, N = digN(), b = head(T), bars = el("div", "bars fine"), w = el("div", "fade"), o = el("div", "oo"), busy = false, x;
    b.appendChild(el("div", "tt", L(T)[0])); bars.setAttribute("aria-hidden", "true"); for (x = 0; x < N; x++) bars.appendChild(el("i", x <= i ? "on" : "")); b.appendChild(bars); b.appendChild(w);
    function next() { if (!i) ev(id, "start"); A0.i++; if (C) C.step(T.zh[0], A0.i, N, S); if (A0.i === N) { var tp = G.top(a); finish(tp[0], { e: T.r[tp[0]].e, style: T.style }); } else { render(); top(); } }
    function ask(h, sub) { var q = el("h1", "qq", h); q.tabIndex = -1; if (sub) q.style.marginBottom = "8px"; w.appendChild(q); if (sub) w.appendChild(el("p", "dp", sub)); if (i) q.focus({ preventScroll: true }); }
    function one(list, cb) { o.className = "oo"; list.forEach(function (s, j) { var k = el("button", "", s); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; k.className = "on"; setTimeout(function () { cb(j); next(); }, RM ? 0 : 240); }; o.appendChild(k); }); w.appendChild(o); }
    if (i < 3 || i === 3 + n) { var st = G.STEPS[i < 3 ? i : 4], pk = a[st.id] || (a[st.id] = []), go = el("button", "btn pri go"), bs = {}; ask(L(st), t("gMax", { n: st.max })); o.className = "oo mult";
      var sync = function () { G.K.forEach(function (k) { var on = pk.indexOf(k) >= 0; bs[k].className = on ? "on" : ""; bs[k].setAttribute("aria-pressed", on ? "true" : "false"); }); go.textContent = t(pk.length ? "gNext" : "gNone"); };
      G.K.map(function (_, j) { return G.K[(j * 3 + i * 2) % n]; }).forEach(function (k) { var d = bs[k] = el("button", "", L(st.o[k])); d.type = "button"; d.onclick = function () { var at = pk.indexOf(k); if (at >= 0) pk.splice(at, 1); else if (pk.length >= st.max) { toast(t("gFull", { n: st.max })); return; } else pk.push(k); sync(); }; o.appendChild(d); });
      w.appendChild(o); go.type = "button"; go.style.marginTop = "16px"; go.onclick = next; w.appendChild(go); sync(); }
    else if (i < 3 + n) { var g = G.STEPS[3], k = G.K[((i - 3) * 5 + 2) % n]; w.appendChild(el("div", "tt", L(g))); ask(L(g.o[k])); one(g.a.map(function (z) { return z[en() ? 1 : 0]; }), function (j) { a.gain[k] = 1 - j; }); }
    else { var m = i - 4 - n; a.duel.length = m; var d2 = G.duels(a)[m]; if (m && i % 2) d2 = d2.slice().reverse(); ask(t("gDuel")); one(d2.map(function (z) { return L(G.MORE[z])[0]; }), function (j) { a.duel.push(d2[j]); }); }
    if (i) { x = el("button", "bk", t("back")); x.type = "button"; x.onclick = function () { A0.i--; render(); }; b.appendChild(x); } else b.appendChild(el("p", "fn", t("gFree")));
  }
  /* 天赋说明书：先给证据（你自己选过的），再给组合、地图、八个天赋各自的说明，最后一段可以带走继续聊的话 */
  function digWhy(k) { var G = window.PlayDig, a = S.dig.a, r = []; G.STEPS.forEach(function (st) { if (st.a) { var g = a.gain[k]; if (g > 0) r.push([st.lab, L(st.o[k]) + (en() ? " → " : "，") + st.a[0][en() ? 1 : 0]]); } else if ((a[st.id] || []).indexOf(k) >= 0) r.push([st.lab, L(st.o[k])]); }); return r; }
  function digReport(T, w) {
    var G = window.PlayDig, a = S.dig.a, tp = G.top(a), rk = G.rank(a), box, nm = function (k) { return L(T.r[k])[0]; }, sep = en() ? ": " : "：";
    box = el("div", "gp"); box.appendChild(el("span", "", t("gPair"))); box.appendChild(el("b", "", nm(tp[0]) + " × " + nm(tp[1]))); box.appendChild(el("p", "", G.pair(tp[0], tp[1])[en() ? 1 : 0])); w.appendChild(box);
    box = el("div", "gm"); box.appendChild(el("h2", "", t("gMap"))); [0, 1, 2, 3].forEach(function (z) { var ks = G.K.filter(function (k) { return G.zone(a, k) === z; }); if (!ks.length) return; var d = el("div"); d.appendChild(el("b", "", t("gZ" + z))); d.appendChild(el("p", "", ks.map(nm).join(en() ? " · " : "、"))); d.appendChild(el("i", "", t("gY" + z))); box.appendChild(d); }); w.appendChild(box);
    box = el("div", "rp"); box.appendChild(el("h2", "", t("gBook"))); box.appendChild(el("p", "fn", t("rpH")));
    rk.slice().sort(function (p, q) { return (q[0] === tp[0]) - (p[0] === tp[0]) || (q[0] === tp[1]) - (p[0] === tp[1]) || q[1] - p[1]; }).forEach(function (x) { var k = x[0], d = el("details", k === tp[0] ? "on" : ""), sm = el("summary"), bar = el("span", "bar"), f = el("i"), bd = el("div", "bd"), m = L(G.MORE[k]);
      if (k === tp[0]) d.open = true; f.style.width = x[2] + "%"; bar.appendChild(f); sm.appendChild(el("b", "", nm(k))); sm.appendChild(bar); var zn = G.zone(a, k); if (zn === 0 || zn === 1 || zn === 2) sm.appendChild(el("u", zn < 2 ? "b0" : "", t("gZ" + zn))); d.appendChild(sm);
      m.forEach(function (s, j) { var p = el("p"); p.appendChild(el("span", "", t("gM" + j))); p.appendChild(document.createTextNode(s)); bd.appendChild(p); }); d.appendChild(bd); box.appendChild(d); }); w.appendChild(box);
    box = el("div", "gp"); box.appendChild(el("span", "", t("gMore"))); box.appendChild(el("p", "", t("gMoreP"))); var c = el("button", "btn", t("gCopy")); c.type = "button"; c.onclick = function () { ev(id, "deep");
      var all = G.STEPS.map(function (st) { var v = st.a ? G.K.filter(function (k) { return a.gain[k] > 0; }) : a[st.id] || []; return v.length ? "- " + (st.a ? st.a[0][en() ? 1 : 0] : L(st)) + sep + v.map(function (k) { return L(st.o[k]); }).join(en() ? "; " : "；") : ""; }).filter(Boolean).join("\n");
      copy(t("gAI", { l: all, r: nm(tp[0]) + (en() ? " and " : "、") + nm(tp[1]) }), ""); }; box.appendChild(c); w.appendChild(box);
  }

  function ten(T) {
    var b = head(T), h = el("button", "hold" + (S.running ? " run" : "")), orb = el("span", "orb", S.running ? t("running") : t("press")), p = el("p"); b.appendChild(el("div", "tt", L(T)[0])); h.type = "button";
    (S.running ? t("tenB") : t("tenA")).split("\n").forEach(function (x, i) { if (i) p.appendChild(el("br")); p.appendChild(document.createTextNode(x)); }); h.appendChild(orb); h.appendChild(p); b.appendChild(h);
    /* 用按下的那一刻计时，不用抬起；键盘用 click 兜底 */
    var last = 0; function press(e) { var now = performance.now(); if (e.type === "click" && now - last < 700) return; last = now;
      if (!S.running) { S.running = now; ev(id, "start"); h.className = "hold run"; orb.textContent = t("running"); p.textContent = t("tenB"); }
      else if (now - S.running > 600) { var sec = (now - S.running) / 1000; S.running = 0; S.sec = sec; finish(D.tenType(sec), { kind: "ten", sec: Math.min(sec, 60) }); } }
    h.addEventListener("pointerdown", press); h.addEventListener("click", press);
  }

  function dusk(T) {
    var b = head(T), w = el("div", "stage duskw"), c = A.mk(900, 1080), o = el("div", "oo"), x = el("div", "bars"), h = el("h1", "qq", t("duskQ")), mid = (S.lo + S.hi) / 2, i; h.style.marginBottom = "16px"; x.style.marginBottom = "18px";
    b.appendChild(el("div", "tt", L(T)[0])); for (i = 0; i < 7; i++) x.appendChild(el("i", i <= S.step ? "on" : "")); b.appendChild(x); b.appendChild(h); w.appendChild(c); w.appendChild(o); b.appendChild(w); c.setAttribute("role", "img"); c.setAttribute("aria-label", t("duskQ"));
    var g = c.getContext("2d"), from = S.prev == null ? mid : S.prev, t0 = performance.now(), busy = false; function dr(now) { var k = RM ? 1 : Math.min(1, (now - t0) / 500); A.sky(g, 900, 1080, from + (mid - from) * k); if (k < 1) raf = requestAnimationFrame(dr); } dr(t0); if (!RM) raf = requestAnimationFrame(dr);
    [["dusk", 0], ["night", 1]].forEach(function (z) { var k = el("button", "", t(z[0])); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; if (!S.step) ev(id, "start"); S.prev = mid; if (z[1]) S.hi = mid; else S.lo = mid; S.step++;
      if (S.step >= 7) { S.t = (S.lo + S.hi) / 2; finish(D.duskType(S.t), { kind: "dusk", t: S.t }); } else render(); }; o.appendChild(k); });
  }

  function stroke(T) {
    var b = head(T), h = el("h1", "qq", t("st")), s = el("p", "tt", t("stS")), c = el("canvas", "pad"); h.style.marginBottom = "8px"; s.style.marginBottom = "18px"; b.appendChild(h); b.appendChild(s); b.appendChild(c); c.setAttribute("aria-label", t("stS"));
    var P = [], W, g, on = null; function size() { W = c.clientWidth || 340; var d = Math.min(2, window.devicePixelRatio || 1); c.width = W * d; c.height = W * 1.08 * d; g = c.getContext("2d"); g.scale(d, d); g.lineCap = g.lineJoin = "round"; } size();
    function pos(e) { var r = c.getBoundingClientRect(); return [(e.clientX - r.left) / r.width, (e.clientY - r.top) / r.width, performance.now()]; }
    function seg(a, z) { g.strokeStyle = "#1a1816"; g.lineWidth = 5; g.beginPath(); g.moveTo(a[0] * W, a[1] * W); g.lineTo(z[0] * W, z[1] * W); g.stroke(); }
    c.addEventListener("pointerdown", function (e) { if (on !== null) return; e.preventDefault(); on = e.pointerId; try { c.setPointerCapture(on); } catch (x) {} P = [pos(e)]; seg(P[0], [P[0][0] + 0.0001, P[0][1]]); ev(id, "start"); });
    c.addEventListener("pointermove", function (e) { if (e.pointerId !== on) return; e.preventDefault(); (e.getCoalescedEvents && e.getCoalescedEvents().length ? e.getCoalescedEvents() : [e]).forEach(function (z) { var p = pos(z); if (P.length < 4000) { seg(P[P.length - 1], p); P.push(p); } }); });
    c.addEventListener("pointerup", function (e) { if (e.pointerId !== on) return; on = -1; P.push(pos(e)); S.f = D.strokeFacts(P); var pts = P; setTimeout(function () { finish(D.strokeType(S.f), { kind: "stroke", pts: pts }); }, RM ? 0 : 350); });
    c.addEventListener("pointercancel", function (e) { if (e.pointerId === on) { on = null; P = []; g.clearRect(0, 0, W, W * 1.1); } });
  }

  /* 双人 · 朋友眼中的我：24 个词里选 3 个。自己选完生成链接；朋友从链接进来再选 3 个，当场出结果 */
  function duo(T) {
    var d = S.duo, b = head(T), nm = duoNames(), x;
    b.appendChild(el("div", "tt", L(T)[0]));
    if (d.sent) {
      x = el("h1", "qq", t("dSendH")); x.style.marginTop = "clamp(26px,6vh,54px)"; x.style.marginBottom = "12px"; b.appendChild(x); b.appendChild(el("p", "dp", t("dSendP")));
      var shown = duoUrl(false).replace("https://", ""); try { shown = decodeURIComponent(shown); } catch (e) {} x = el("div", "lk", shown); b.appendChild(x);
      var ac = el("div", "ac"), cp = el("button", "btn pri", t("dCopy")), re = el("button", "btn", t("dRedo")); cp.type = re.type = "button";
      cp.onclick = function () { ev(id, "share"); send(t(T.kind === "vote" ? "vMsgA" : "dMsgA"), duoUrl(false)); }; re.onclick = function () { d.picks = T.kind === "vote" ? [] : d.a.picks.slice(); d.name = d.a.name; d.a = null; d.sent = false; render(); top(); };
      ac.appendChild(cp); ac.appendChild(re); b.appendChild(ac); return; }
    var friend = !!d.a, h = el("h1", "qq", friend ? td("dQB", nm) : t("dQA")), g = el("div", "chips"), inp = el("input", "nmi"), go = el("button", "btn pri go"), bs = [];
    h.style.marginTop = "clamp(22px,5vh,44px)"; h.style.marginBottom = "10px"; b.appendChild(h); b.appendChild(el("p", "dp", friend ? td("dPB", nm) : t("dPA"))); if (d.bad) b.appendChild(el("p", "dp", t("dBad")));
    function sync() { bs.forEach(function (k, i) { var on = d.picks.indexOf(i) >= 0; k.className = on ? "on" : ""; k.setAttribute("aria-pressed", on ? "true" : "false"); }); var left = 3 - d.picks.length; go.disabled = left > 0; go.textContent = left > 0 ? t("dMore", { n: left }) : t(friend ? "dGoB" : "dGo"); }
    T.w.forEach(function (w, i) { var k = el("button", "", w[en() ? 1 : 0]); k.type = "button"; k.onclick = function () { var at = d.picks.indexOf(i); if (at >= 0) d.picks.splice(at, 1); else if (d.picks.length >= 3) { toast(t("dMax")); return; } else { if (!d.started) { d.started = true; ev(id, "start"); } d.picks.push(i); } sync(); }; bs.push(k); g.appendChild(k); });
    b.appendChild(g); inp.type = "text"; inp.maxLength = 12; inp.placeholder = t("dName"); inp.setAttribute("aria-label", t("dName")); inp.autocomplete = "off"; inp.value = d.name; inp.oninput = function () { d.name = inp.value; }; b.appendChild(inp);
    go.type = "button"; go.onclick = function () { if (d.picks.length !== 3) return; var me = { name: D.duoName(d.name), picks: d.picks.slice().sort(function (p, q) { return p - q; }) };
      if (!friend) { d.a = me; d.sent = true; ev(id, "link"); render(); top(); return; }
      d.b = me; d.mine = true; var n = D.duoCompare(d.a.picks, d.b.picks).both.length; try { history.replaceState(null, "", location.pathname + location.search + "#" + duoUrl(true).split("#")[1]); } catch (e) {} finish("n" + n, { kind: "venn", n: n }); };
    b.appendChild(go); sync();
  }

  /* 双人 · 谁更可能：一屏一题，两个按钮，投「我」还是投对方。投完写名字（可不填），生成链接；朋友从链接进来投完，当场对口供 */
  function vote(T) {
    var d = S.duo, i = d.picks.length, n = T.v.length, friend = !!d.a && !d.sent, me = friend ? 1 : 0, nm = duoNames(), b, x, busy = false;
    if (d.sent) { duo(T); return; }
    b = head(T); b.appendChild(el("div", "tt", L(T)[0])); var bars = el("div", "bars"); bars.setAttribute("aria-hidden", "true"); T.v.forEach(function (_, j) { bars.appendChild(el("i", j <= i ? "on" : "")); }); b.appendChild(bars);
    var w = el("div", "fade"), h, o; b.appendChild(w);
    if (i < n) {
      if (!i) { w.appendChild(el("p", "dp", friend ? td("vLeadB", nm) : t("vLeadA"))); if (d.bad) w.appendChild(el("p", "dp", t("dBad"))); }
      h = el("h1", "qq", L(T.v[i])); h.tabIndex = -1; w.appendChild(h); o = el("div", "oo duel");
      [me, 1 - me].forEach(function (v) { var k = el("button", "", v === me ? t("vMe") : friend ? nm.a : t("vYou")); k.type = "button"; k.onclick = function () { if (busy) return; busy = true; k.className = "on"; if (!i) ev(id, "start"); setTimeout(function () { d.picks.push(v); if (C) C.step(T.zh[0], d.picks.length, n, S); render(); top(); }, RM ? 0 : 220); }; o.appendChild(k); }); w.appendChild(o);
    } else {
      h = el("h1", "qq", t(friend ? "vDoneB" : "vDoneA")); h.tabIndex = -1; h.style.marginBottom = "10px"; w.appendChild(h); w.appendChild(el("p", "dp", t(friend ? "vDoneBp" : "vDoneAp"))); var inp = el("input", "nmi"), go = el("button", "btn pri go", t(friend ? "dGoB" : "dGo")); inp.type = "text"; inp.maxLength = 12; inp.placeholder = t("dName"); inp.setAttribute("aria-label", t("dName")); inp.autocomplete = "off"; inp.value = d.name; inp.style.marginTop = "18px"; inp.oninput = function () { d.name = inp.value; }; w.appendChild(inp);
      go.type = "button"; go.onclick = function () { var p = { name: D.duoName(d.name), picks: d.picks.slice() }; if (!friend) { d.a = p; d.sent = true; ev(id, "link"); render(); top(); return; }
        d.b = p; d.mine = true; try { history.replaceState(null, "", location.pathname + location.search + "#" + duoUrl(true).split("#")[1]); } catch (e) {} voteDone(); finish(S.res, S.art); }; w.appendChild(go);
    }
    if (i) { x = el("button", "bk", t("back")); x.type = "button"; x.onclick = function () { d.picks.pop(); render(); }; b.appendChild(x); h.focus({ preventScroll: true }); }
  }
  function voteList(T, w) {
    var nm = duoNames(), c = D.voteCompare(S.duo.a.picks, S.duo.b.picks), box = el("div", "ms vt"); box.appendChild(el("span", "", t("vT")));
    c.rows.forEach(function (z, i) { var d = el("div", z[0] === "same" ? "" : "no"); d.appendChild(el("b", "", T.v[i].s[en() ? 1 : 0])); d.appendChild(el("i", "", z[0] === "same" ? td("vW", { n: z[1] ? nm.b : nm.a }) : t(z[0] === "self" ? "vS" : "vO"))); box.appendChild(d); }); if (c.n < 8) box.appendChild(el("p", "fn", td("vKey", nm))); w.appendChild(box);
  }
  function voteSum() { var nm = duoNames(), c = D.voteCompare(S.duo.a.picks, S.duo.b.picks); return td("vSum", { n: c.n, a: nm.a, b: nm.b, x: c.w[0], y: c.w[1] }); }

  /* 生命牌：只问一个生日。三个下拉框（手机上是系统自带的滚轮，不用打字）；生日只留在这一局的内存里，不写进本机存储 */
  function birth(T) {
    var b = head(T), h = el("h1", "qq", t("bq")), w = el("div", "bsel"), go = el("button", "btn pri bgo", t("bGo")), msg = el("p", "fn bmsg"), now = new Date(), cur = S.b || {}, sel = {};
    b.appendChild(el("div", "tt", L(T)[0])); h.style.marginBottom = "18px"; b.appendChild(h);
    function mk(key, from, to, step) { var s = el("select"), o = el("option", "", t("b" + key.toUpperCase())), v; o.value = ""; s.appendChild(o); s.setAttribute("aria-label", t("b" + key.toUpperCase()));
      for (v = from; step > 0 ? v <= to : v >= to; v += step) { o = el("option", "", String(v)); o.value = v; s.appendChild(o); } if (cur[key]) s.value = cur[key];
      s.onchange = function () { S.b = S.b || {}; S.b[key] = +s.value || 0; msg.textContent = ""; }; sel[key] = s; w.appendChild(s); }
    mk("y", now.getFullYear(), 1900, -1); mk("m", 1, 12, 1); mk("d", 1, 31, 1); b.appendChild(w);
    go.type = "button"; go.onclick = function () { var y = +sel.y.value, m = +sel.m.value, d = +sel.d.value; if (!y || !m || !d) { msg.textContent = t("bPick"); return; } if (!D.birthValid(y, m, d)) { msg.textContent = t(D.birthValid(y, m, d, new Date(9999, 0, 1)) ? "bLate" : "bBad"); return; }
      S.b = { y: y, m: m, d: d }; ev(id, "start"); var c = D.birthCalc(y, m, d); finish("p" + c.p, { style: "t", e: "p" + c.p, nums: c.chain }); };
    b.appendChild(go); msg.setAttribute("role", "alert"); b.appendChild(msg); b.appendChild(el("p", "fn", t("bPriv"))); b.appendChild(el("p", "fn", L(T.note)));
  }
  /* 生命牌的依据：把算式原样写出来，再说每个号码是哪张牌、算哪一种 */
  /* full = 页面上给本人看的完整算式（带生日）；分享图上只写各位相加的那几步，不把生日印上去 */
  function birthSum(full) { var c = D.birthCalc(S.b.y, S.b.m, S.b.d), st = c.steps.map(function (z, i) { return (full && i && z[0] > 22 ? t("bOver") : "") + String(z[0]).split("").join(" + ") + " = " + z[1]; });
    return (full ? [t("bSum", { d: S.b.d, m: S.b.m, y: S.b.y, n: c.n })] : []).concat(st).join(en() ? "; " : "；") + (en() ? "." : "。"); }
  function birthCards() { var c = D.birthCalc(S.b.y, S.b.m, S.b.d).chain, nm = function (k) { return D.MAJ[k === 22 ? 0 : k][en() ? 1 : 0]; };
    return c.map(function (k, i) { var a = k === 22 ? t("bFool", { n: nm(k) }) : t("bNo", { k: k, n: nm(k) }), role = c.length === 1 ? t("bOne") : i === 0 ? t("bP") : i === c.length - 1 ? t("bS") : t("bMid");
      a = a.charAt(0).toUpperCase() + a.slice(1); return a + (en() ? ", " : "，") + role + (en() ? "." : "。"); }); }

  function finish(r, art) { S.res = r; S.art = art; S.fresh = true; if (!S.duo) remember(id, r); ev(id, "done"); if (C && D.T[id].kind !== "birth") C.result(D.T[id].zh[0], D.T[id].r[r].zh[0]);   /* 生命牌是从生日算出来的，不数是哪张 */
    render(); top(); }

  function clock(x) { var m = Math.round(17 * 60 + 50 + x * 120);   /* 假设 18:20 日落；每 6° 约半小时 */ return Math.floor(m / 60) + ":" + ("0" + m % 60).slice(-2); }
  function facts() {   // 上手玩的三个：只说量到的；量表类：说排在后面的
    var T = D.T[id]; if (T.kind === "pct") return t("pF", { n: T.q.length, p: S.art.pct }); if (T.kind === "age") { var ap = D.ageParts(S.ans), ay = ap[0], ao = ap[ap.length - 1]; return t("agF", { a: T.q[ay[0]].part[en() ? 1 : 0], x: ay[2], b: T.q[ao[0]].part[en() ? 1 : 0], y: ao[2] }); } if (T.kind === "hol") { var hn = holNames(T); return D.holScores(S.ans).map(function (x, i) { return hn[i] + " " + x[1]; }).join(" · "); } if (T.kind === "trait") return D.traitScores(id, S.ans).map(function (x) { return L(T.dims[x[0]])[1] + " " + x[1]; }).join(" · "); if (T.items) { var k = D.rank(id, S.ans), nm = function (x) { return L(T.r[x[0]])[0]; }, lo = T.r[k[k.length - 1][0]];
      return lo.tip ? t("low", { n: nm(k[k.length - 1]), t: L(lo.tip) }) : t("near", { a: nm(k[1]), b: nm(k[2]) }); }
    if (S.art.style === "t") return birthSum();
    if (S.art.kind === "ten") return t("tenF", { h: (240 / S.sec).toFixed(1) });
    if (S.art.kind === "dusk") { var al = D.duskAlt(S.t); return t("duskF", { d: t(al >= 0 ? "da" : "db", { n: Math.abs(al).toFixed(1) }), s: t("ds" + (al >= 0 ? 0 : al > -6 ? 1 : al > -12 ? 2 : 3)) }) + (en() ? " " : "") + t("dl" + (al > -4 ? 0 : al >= -8 ? 1 : 2)); }
    if (S.art.kind === "stroke") { var f = S.f, n = f.bends, r = f.size < 0.07 || Math.abs(f.rise) < Math.max(0.05, f.size * 0.15) ? "r0" : f.rise > 0 ? "r1" : "r2"; var q = D.strokeTraits(f); return t("tg", { a: t("p" + q.pace), b: t("z" + q.span), c: t("e" + q.edge) }) + (en() ? " " : "") + t("stF", { s: Math.max(0.1, f.ms / 1000).toFixed(1), b: n ? t("bn", { n: n }) : t("sb0"), r: t(r) }); }
    return "";
  }
  /* 一笔：三个量到的数，各配一句「这样的线给人什么感觉」（依据见 docs/stroke-dusk-prompt.md） */
  function measured(w) {
    var q = D.strokeTraits(S.f), box = el("div", "ms"); box.appendChild(el("span", "", t("mT")));
    [["mP", "p" + q.pace, t("vP", { v: q.v.toFixed(1) }), "nP" + q.pace], ["mZ", "z" + q.span, t("vZ", { v: q.area }), "nZ" + q.span], ["mE", "e" + q.edge, S.f.bends ? t("vE", { n: S.f.bends }) : t("vE0"), "nE" + q.edge]].forEach(function (r) {
      var d = el("div"); d.appendChild(el("b", "", t(r[0]) + (en() ? ": " : "：") + t(r[1]))); d.appendChild(el("i", "", r[2])); if (t(r[3])) d.appendChild(el("p", "", t(r[3]))); box.appendChild(d); });
    box.appendChild(el("p", "fn", t("mS"))); w.appendChild(box);
  }
  /* 画面上要写的字（跟着语言变）：岁数的单位、六边形各角的名字、两个人的名字 */
  function artText(T) { if (T.kind === "age") S.art.u = t("agU", { n: "{n}" }); if (T.kind === "hol") S.art.names = holNames(T); if (T.kind === "vote") { var nm = duoNames(); S.art.na = nm.a; S.art.nb = nm.b; } }
  function result(T) {
    var R = T.r[S.res], isDuo = two(T), nm = isDuo ? duoNames() : null, r = L(R).map(function (s) { return isDuo ? tight(s.replace(/\{a\}/g, nm.a).replace(/\{b\}/g, nm.b)) : s; }), b = head(T), st = el("div", "stage"), c = A.mk(900, 800), g = c.getContext("2d"), w = el("div", "ap"), x; st.appendChild(c); b.appendChild(st); b.appendChild(w); c.setAttribute("role", "img"); c.setAttribute("aria-label", r[0]);
    function num() { if (S.art.kind === "ten") A.plate(g, 900, 800, S.art, S.sec.toFixed(2), t("sec"), en()); else if (S.art.kind === "dusk") A.plate(g, 900, 800, S.art, clock(S.t), t("duskU"), en()); }
    artText(T); var t0 = performance.now(), go = S.fresh && !RM; S.fresh = false;
    function dr(now) { var k = go ? Math.min(1, (now - t0) / 1900) : 1, e = 1 - Math.pow(1 - k, 3); A.art(g, 900, 800, S.art, e, 0); if (k > 0.75) num(); if (k > 0.55) w.className = "ap on"; if (k < 1) raf = requestAnimationFrame(dr); } dr(t0);
    w.appendChild(el("div", "tt", L(T)[0] + (isDuo ? " · " + nm.a + " × " + nm.b : ""))); w.appendChild(el("h1", "nm", r[0])); w.appendChild(el("p", "ln", r[1])); w.appendChild(el("p", "de", r[2]));
    x = el("div", "wy"); if (T.kind === "vote") x.textContent = voteSum(); else if (T.kind === "age") x.textContent = facts(); else if (isDuo) { x.className = "wy dg"; var cmp = D.duoCompare(S.duo.a.picks, S.duo.b.picks); [["dG0", cmp.both], ["dG1", cmp.friend], ["dG2", cmp.self]].forEach(function (z) { x.appendChild(el("span", "", td(z[0], nm))); x.appendChild(el("div", "", duoWords(T, z[1]))); }); }
    else if (T.q) { x.appendChild(el("span", "", t("why"))); (T.kind === "pct" ? D.pctWhy(id, S.ans) : D.why(id, S.ans, S.res)).forEach(function (z) { var o = T.q[z.q].o[z.a]; x.appendChild(el("div", "", en() ? o[2] : o[1])); }); } else if (T.kind === "birth") { x.appendChild(el("span", "", t("bWhy"))); x.appendChild(el("div", "", birthSum(true))); birthCards().forEach(function (z) { x.appendChild(el("div", "", z)); }); } else if (T.kind === "dig") { x.className = "wy gw"; x.appendChild(el("span", "", t("gWhy"))); digWhy(S.res).forEach(function (z) { var d = el("div"); d.appendChild(el("i", "", z[0][en() ? 1 : 0])); d.appendChild(document.createTextNode(z[1])); x.appendChild(d); }); if (x.childNodes.length < 2) x.textContent = t("gThin"); } else x.textContent = facts(); w.appendChild(x);
    if (T.kind === "dig") digReport(T, w);
    if (S.art.kind === "stroke") measured(w);
    if (T.kind === "age") ageList(T, w); if (T.kind === "vote") voteList(T, w); if (T.kind === "hol") holReport(T, w); else if (T.kind === "trait") reportTrait(T, w); else if (T.items) report(T, w);
    if (R.good) { x = el("div", "pr"); [["good", R.good], ["bad", R.bad]].forEach(function (z) { var d = el("div"); d.appendChild(el("span", "", t(z[0]))); d.appendChild(el("b", "", L(T.r[z[1]])[0])); x.appendChild(d); }); w.appendChild(x); }
    x = el("div", "ac"); var sv = el("button", "btn pri", t("save")), sh = el("button", "btn", isDuo && S.duo.mine ? td("dBack", nm) : t("share")); sv.type = sh.type = "button"; sv.onclick = function () { save(T, r); }; sh.onclick = function () { share(T, r); }; x.appendChild(sv); x.appendChild(sh); w.appendChild(x);
    var mem = load(), i = D.ORDER.indexOf(id), nx = null; for (var j = 1; j < D.ORDER.length; j++) { var k = D.ORDER[(i + j) % D.ORDER.length]; if (!mem[k]) { nx = k; break; } } if (!nx) nx = D.ORDER[(i + 1) % D.ORDER.length];
    x = el("a", "nx"); x.href = href(nx); x.appendChild(el("span", "", L(D.T[nx])[0])); x.appendChild(el("i", "", "→")); w.appendChild(x);
    x = el("div", "two"); var ag = el("button", "fn", t("again")), al = el("a", "fn", t("all")); ag.type = "button"; if (isDuo) ag.textContent = t(T.kind === "vote" ? "vMine" : "dMine"); ag.onclick = function () { if (isDuo) { try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {} } reset(); render(); top(); }; al.href = href(""); x.appendChild(ag); x.appendChild(al); w.appendChild(x); if (C && (!isDuo || S.duo.mine)) C.who(x, T.zh[0]);
    if (T.note) w.appendChild(el("p", "fn", L(T.note).split(/[。.] ?\d/)[0] + (en() ? "." : "。")));
    if (T.kind !== "trait" && T.kind !== "dig" && T.kind !== "hol") w.appendChild(el("p", "fn", t("fun")));   // 大五人格有依据，上面已经写了「不是诊断」
  }
  function duoWords(T, a) { return a.length ? a.map(function (i) { return T.w[i][en() ? 1 : 0]; }).join(en() ? ", " : "、") : "—"; }

  function save(T, r) {
    ev(id, "save"); artText(T); var R = T.r[S.res], o = { en: en(), title: L(T)[0], name: r[0], line: r[1], art: S.art, fun: !/^(trait|dig|hol)$/.test(T.kind || ""), sub: T.kind === "vote" ? voteSum() : S.duo ? duoSub(T) : R.good ? t("good") + (en() ? ": " : "：") + L(T.r[R.good])[0] + (en() ? "   ·   " : "　") + t("bad") + (en() ? ": " : "：") + L(T.r[R.bad])[0] : facts() };
    if (S.art.kind === "ten") { o.num = S.sec.toFixed(2); o.unit = t("sec"); } if (S.art.kind === "dusk") { o.num = clock(S.t); o.unit = t("duskU"); }
    var url; try { url = A.card(o).toDataURL("image/jpeg", 0.93); } catch (e) { toast(t("artErr")); return; }
    var v = el("div", "ov"), im = el("img"), p = el("p", "", t("hold")), w = el("div", "row2"), d = el("a", "btn pri", t("dl")), x = el("button", "btn", t("close")), was = document.activeElement; v.setAttribute("role", "dialog"); v.setAttribute("aria-modal", "true"); v.setAttribute("aria-label", t("save"));
    im.src = url; im.alt = r[0] + " — " + r[1]; d.href = url; d.download = "amber-" + id + ".jpg"; x.type = "button"; function close() { v.remove(); document.removeEventListener("keydown", esc); if (was && was.focus) was.focus(); } function esc(e) { if (e.key === "Escape") close(); } x.onclick = close; v.onclick = function (e) { if (e.target === v) close(); }; document.addEventListener("keydown", esc);
    v.appendChild(im); v.appendChild(p); if (!/MicroMessenger/i.test(navigator.userAgent)) w.appendChild(d); w.appendChild(x); v.appendChild(w); document.body.appendChild(v); x.focus();
  }
  function duoSub(T) { var nm = duoNames(), c = D.duoCompare(S.duo.a.picks, S.duo.b.picks); return nm.a + " × " + nm.b + (c.both.length ? (en() ? "  ·  " : "　") + t("dG0") + (en() ? ": " : "：") + duoWords(T, c.both) : ""); }
  function share(T, r) {
    ev(id, "share"); if (S.duo) { var nm = duoNames(); send(td(T.kind === "vote" ? "vMsgR" : "dMsgR", { a: nm.a, b: nm.b, n: S.art.n }), duoUrl(true)); return; }
    var url = "https://amber319.com/play/" + id + "/" + (en() ? "?lang=en" : ""), txt = L(T)[0] + (en() ? " " : "？").replace("？", /[？?]$/.test(L(T)[0]) ? "" : "？") + (T.kind === "age" ? t("agS", { p: S.art.age, n: r[0] }) : S.art.pct != null ? t("shP", { p: S.art.pct, n: r[0] }) : t("sh", { n: r[0] }));
    send(txt, url);
  }

  function render() { var T = D.T[id]; if (!T) { list(); return; } clear(); if (S.res) result(T); else if (T.q) quiz(T); else if (T.items) scale(T); else ({ ten: ten, dusk: dusk, stroke: stroke, duo: duo, vote: vote, birth: birth, dig: dig })[T.kind](T); }
  if (!ONE) window.addEventListener("hashchange", function () { if (two(D.T[id])) { reset(); render(); top(); } });   // 同一个页面里又粘贴了一条新链接
  window.addEventListener("pageshow", function (e) { if (e.persisted && !id) list(); });   // 从测试退回列表时，刷新「你：……」
  if (ONE) window.addEventListener("hashchange", function () { id = location.hash.slice(1); if (!D.T[id]) id = ""; reset(); render(); top(); });
  document.addEventListener("langchange", function (e) { if (!(e.detail && e.detail.initial)) render(); });
  reset(); render();
})();
