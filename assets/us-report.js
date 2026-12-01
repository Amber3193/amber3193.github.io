/*!
 * Our Portrait · 关系说明书的内容规则（纯函数）
 * 原则：不预测关系成败，不给匹配度分数；只讲“你们怎么不一样、怎么好好相处”。
 * 输入两份已校验的摘要（UsCore.validate 的结果），输出段落数组。
 */
(function (root) {
  "use strict";
  function T(zh, en) { return { zh: zh, en: en }; }

  var REL = {
    love: T("恋人", "partners"), crush: T("暧昧对象", "almost-something"), friend: T("朋友", "friends"),
    family: T("家人", "family"), work: T("同事", "colleagues")
  };
  var ATT = {
    "TYPE-01": T("稳定港湾型", "The Safe Harbor"), "TYPE-02": T("确认雷达型", "The Reassurance Radar"),
    "TYPE-03": T("独立星球型", "The Independent Planet"), "TYPE-04": T("靠近又后退型", "The Push-and-Pull")
  };
  var NEEDS = {
    "TYPE-01": T("稳定、真诚的回应", "steady, honest responses"),
    "TYPE-02": T("被回应、被确认", "being answered and reassured"),
    "TYPE-03": T("有自己的空间，被信任而不是被追问", "room of their own — trust, not questioning"),
    "TYPE-04": T("慢一点、可预期的温柔", "slow, predictable warmth")
  };
  var FOR_PARTNER = {
    "TYPE-01": T("直接说出你的需要，通常就是和 TA 相处最好的方式。", "Saying plainly what you need is usually the best way with them."),
    "TYPE-02": T("忙的时候发一句「我在忙，晚点找你」，往往比事后解释十句更让 TA 安心。", "When you're busy, a quick “busy now, talk later” often reassures them more than ten explanations afterwards."),
    "TYPE-03": T("TA 可能需要一点空间来整理自己，很多这样的人想清楚了会主动回来。可以试着把「你怎么不理我」换成「你需要的时候我在」。", "They may need some room to sort things out; many people like this come back on their own once they have. You might try swapping “why are you ignoring me” for “I'm here when you need me”."),
    "TYPE-04": T("如果 TA 靠近又后退，不一定是不在乎。对这样的人来说，稳定往往比热烈更让人安心。", "If they come close and then pull back, it doesn't necessarily mean they don't care. For people like this, steadiness often reassures more than intensity.")
  };
  var FOR_SELF = {
    "TYPE-01": T("你的稳定是这段关系的锚。也别忘了说出你自己的需要。", "Your steadiness anchors this. Don't forget to voice your own needs too."),
    "TYPE-02": T("感到不安时，先说出感受（「我有点慌」），而不是去查证。", "When you feel uneasy, name the feeling (“I'm a bit anxious”) instead of checking up."),
    "TYPE-03": T("需要空间时说一声：「我需要一点时间，不是不在乎你。」", "When you need space, say so: “I need a little time — it's not that I don't care.”"),
    "TYPE-04": T("察觉到自己想后退时，试着说出来，而不是直接消失。", "When you notice yourself pulling away, try saying it rather than going quiet.")
  };
  var DIMS = [
    { h: T("充电方式", "How you recharge"), a: "E", same: {
        E: T("你们都从人群和聊天里充电。日程可以排满，也记得留一点只属于两个人的安静时刻。", "You both recharge around people. Fill the calendar — and keep a little quiet time that's just yours."),
        I: T("你们都需要独处回血。一起安静待着也是亲密，不必每次见面都安排活动。", "You both recharge alone. Being quiet together is closeness too; not every meet-up needs a plan.") },
      diff: T("一个靠见人充电，一个靠独处回血。热闹之后，给安静的那位一段不被打扰的时间；安静久了，也陪外向的那位出去走走。这不是谁更在乎谁，只是电池不一样。", "One recharges with people, one alone. After a busy stretch, give the quieter one undisturbed time; after a quiet one, go out with the outgoing one. It isn't about who cares more — just different batteries.") },
    { h: T("关注什么", "What you notice"), a: "S", same: {
        S: T("你们都看重具体的事。说「我在乎你」，不如记得对方提过想去的那家店。", "You both value the concrete. Remembering the place they wanted to try says more than “I care”."),
        N: T("你们都爱聊想法和可能性，很容易聊到深夜。别忘了把聊出来的计划落到日历上。", "You both love ideas and possibilities — talks run late. Put the plans you dream up into the calendar.") },
      diff: T("一个关注眼前的细节，一个关注背后的意义。聊天时，务实的那位可以多问一句「你为什么这么想」，爱想象的那位可以多给一个具体例子。", "One notices details, one notices meaning. The practical one can ask “why do you see it that way?”; the imaginative one can offer a concrete example.") },
    { h: T("怎么说话", "How you talk things through"), a: "T", same: {
        T: T("你们说话都直接，讲道理很高效。情绪上来时，先说一句「我听到了」，再谈对错。", "You're both direct and efficient with reasons. When feelings run high, say “I hear you” before deciding who's right."),
        F: T("你们都很在意对方的感受，很少说重话。小心别为了不伤和气，把真正的不满藏起来。", "You both care how the other feels and rarely say harsh things. Watch that real frustrations don't get buried to keep the peace.") },
      diff: T("一个先讲逻辑，一个先讲感受。有分歧时，讲道理的那位先回应情绪，讲感受的那位把需求说具体——你们往往在说同一件事，只是入口不同。", "One leads with logic, one with feelings. In a disagreement, the logical one responds to the feeling first; the feeling one names the concrete need. You're often saying the same thing from different doors.") },
    { h: T("节奏与计划", "Plans and pace"), a: "J", same: {
        J: T("你们都喜欢提前定好，生活会很稳。偶尔留一个什么都不安排的周末，给意外一点位置。", "You both like things settled — life feels steady. Leave the odd weekend unplanned to make room for surprises."),
        P: T("你们都随性，在一起很轻松。涉及钱、搬家、旅行这类大事，约好一个「必须定下来」的时间点。", "You're both easygoing — it's relaxed together. For money, moves or trips, agree on a “decide by” date.") },
      diff: T("一个喜欢提前定好，一个喜欢临时决定。大事按喜欢计划的那位的节奏提前商量，小事给随性的那位留白——各让一半。", "One likes it planned, one likes it open. Plan the big things ahead, leave the small things loose — each gives half.") }
  ];
  var LETTER = { E: T("外向", "outgoing"), I: T("内向", "reserved"), S: T("务实", "practical"), N: T("爱想象", "imaginative"), T: T("讲道理", "logic-first"), F: T("讲感受", "feeling-first"), J: T("爱计划", "planner"), P: T("随性", "spontaneous") };

  function pairPattern(a, b) {
    var t = [a, b].sort().join("+");
    if (t === "TYPE-02+TYPE-03") return T("这种组合有时会出现「追与逃」：一个越不安越想靠近，一个越被追越想后退。如果你们认出了这种感觉，可以试试：靠近的一方先说感受、不追问；后退的一方先给一句确定的话，再去冷静。", "This pairing sometimes falls into chase-and-retreat: one moves closer when uneasy, the other steps back when pursued. If that feels familiar, try this: the one reaching out names the feeling without interrogating; the one stepping back gives one clear sentence before taking space.");
    if (t === "TYPE-02+TYPE-02") return T("你们可能都需要确认，不安有时会被彼此放大。可以约定一个固定的「报平安」方式，把猜测换成说出来。", "You may both need reassurance, so worries can sometimes echo. A simple check-in habit can help — say things instead of guessing.");
    if (t === "TYPE-03+TYPE-03") return T("你们可能都很独立，吵架不多，但也可能很久没有真正聊过。可以不定期留点时间，聊聊「最近我们怎么样」。", "You may both be independent — perhaps few fights, but maybe few real talks too. Now and then, set aside time for “how are we doing?”.");
    if (t === "TYPE-01+TYPE-01") return T("你们可能都比较能直接表达，分歧多半能摊开说清。如果是这样，保持这个习惯就好。", "You may both find it easy to speak plainly, so disagreements often get talked through. If so, keep that habit.");
    if (t.indexOf("TYPE-04") > -1) return T("你们之中可能有一位会在靠近和后退之间摇摆。如果是这样，可预期往往最重要：说到做到，可能比偶尔的大惊喜更有用。", "One of you may swing between closeness and distance. If so, predictability often matters most — keeping small promises may help more than grand gestures.");
    return T("你们之中有一位更像稳定的港湾，这可能会让另一位慢慢放松下来。港湾也需要被照顾，别让 TA 一直只做接住的那个人。", "One of you is more of a safe harbor, which may help the other settle over time. Harbors need care too — don't let them always be the one who catches.");
  }

  /* 给某个人的三条「使用说明」：只用 TA 分享的内容 */
  function manual(p) {
    var out = [];
    if (p.m) {
      var c = p.m.c;
      out.push(c[0] === "E" ? T("有心事时，TA 需要说出来才能消化，陪 TA 聊聊。", "When something's on their mind, they process by talking — listen.")
        : T("TA 需要独处来消化情绪；安静不等于生气。", "They process alone; quiet doesn't mean upset."));
      out.push(c[2] === "T" ? T("和 TA 商量事情，直接说重点和理由。", "When deciding things together, give them the point and the reason.")
        : T("和 TA 商量事情，先让 TA 知道你在乎 TA 的感受。", "When deciding things together, show first that you care how they feel."));
    }
    if (p.a) out.push(FOR_PARTNER[p.a.t]);
    else if (p.m) out.push(p.m.c[3] === "J" ? T("要临时改计划，提前打个招呼。", "Give them a heads-up before changing plans.") : T("别把计划定得太死，给 TA 留点即兴的空间。", "Don't lock plans too tight; leave room for spontaneity."));
    return out;
  }

  /* 生成说明书。me / you 是两份摘要（me = 正在看的人）。返回 [{h, p:[...]}]，每个文本都是 {zh, en}。 */
  function build(me, you) {
    var S = [], rel = REL[me.rel] || REL.love;
    if (me.m && you.m) {
      var items = [];
      DIMS.forEach(function (D, i) {
        var a = me.m.c[i], b = you.m.c[i], t = a === b ? D.same[a] : D.diff;
        var soft = (me.m.s[i] === 0 || you.m.s[i] === 0) && a !== b;
        items.push({ h: D.h, t: t, note: soft ? T("其中一位在这一项接近中间，两种方式都用得上，差别会小很多。", "One of you is near the middle here and can switch modes, so the gap is smaller than it sounds.") : null,
          tag: T(LETTER[a].zh + (a === b ? " · " + LETTER[b].zh : " / " + LETTER[b].zh), LETTER[a].en + (a === b ? " · " : " / ") + LETTER[b].en) });
      });
      S.push({ k: "dims", h: T("你们的相处方式", "How you two work"), items: items });
    }
    if (me.a && you.a) {
      S.push({ k: "att", h: T("各自的安全感从哪里来", "Where each of you finds security"),
        intro: me.rel === "love" || me.rel === "crush" ? null : T("依恋风格不只出现在恋爱里，也会影响朋友、家人之间的相处。", "Attachment style isn't only about romance — it shapes friendships and family ties too."),
        me: { name: ATT[me.a.t], need: NEEDS[me.a.t], self: FOR_SELF[me.a.t] },
        you: { name: ATT[you.a.t], need: NEEDS[you.a.t], tip: FOR_PARTNER[you.a.t] },
        pattern: pairPattern(me.a.t, you.a.t) });
    }
    S.push({ k: "manual", h: T("TA 的使用说明", "Their user guide"), items: manual(you) });
    S.push({ k: "mine", h: T("你的使用说明（给 TA 看的）", "Your user guide (for them)"), items: manual(me) });
    return { rel: rel, sections: S };
  }

  root.UsReport = { build: build, ATT: ATT, REL: REL, LETTER: LETTER };
})(typeof window !== "undefined" ? window : globalThis);
