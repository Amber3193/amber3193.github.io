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
    "TYPE-01": T("你的稳定可能是这段关系里很重要的锚。也别忘了说出你自己的需要。", "Your steadiness may be an important anchor here. Don't forget to voice your own needs too."),
    "TYPE-02": T("感到不安时，可以先说出感受（「我有点慌」），而不是去查证。", "When you feel uneasy, you could name the feeling (“I'm a bit anxious”) instead of checking up."),
    "TYPE-03": T("需要空间时，可以说一声：「我需要一点时间，不是不在乎你。」", "When you need space, you could say so: “I need a little time — it's not that I don't care.”"),
    "TYPE-04": T("察觉到自己想后退时，可以试着说出来，而不是直接消失。", "When you notice yourself pulling away, you could try saying it rather than going quiet.")
  };
  var DIMS = [
    { h: T("充电方式", "How you recharge"), a: "E", same: {
        E: T("你们可能都更容易从人群和聊天里充电。日程可以排满一点，也记得留些只属于两个人的安静时刻。", "You may both recharge more easily around people. Fill the calendar if you like — and keep a little quiet time that's just yours."),
        I: T("你们可能都更需要独处来回血。一起安静待着也可以是亲密，不必每次见面都安排活动。", "You may both need time alone to recharge. Being quiet together can be closeness too; not every meet-up needs a plan.") },
      diff: T("一个可能更靠见人充电，一个更靠独处回血。热闹之后，可以给安静的那位一段不被打扰的时间；安静久了，也陪外向的那位出去走走。这通常不是谁更在乎谁，只是电池不一样。", "One of you may recharge with people, the other alone. After a busy stretch, give the quieter one some undisturbed time; after a quiet one, go out with the outgoing one. It usually isn't about who cares more — just different batteries.") },
    { h: T("关注什么", "What you notice"), a: "S", same: {
        S: T("你们可能都更看重具体的事。比起「我在乎你」，记得对方提过想去的那家店，也许更打动你们。", "You may both value the concrete. Remembering the place they wanted to try might mean more to you than “I care”."),
        N: T("你们可能都爱聊想法和可能性，容易聊到很晚。可以试着把聊出来的计划落到日历上。", "You may both love ideas and possibilities, so talks can run late. Try putting the plans you dream up into the calendar.") },
      diff: T("一个可能更关注眼前的细节，一个更关注背后的意义。聊天时，务实的那位可以多问一句「你为什么这么想」，爱想象的那位可以多给一个具体例子。", "One of you may notice details, the other meaning. The practical one can ask “why do you see it that way?”; the imaginative one can offer a concrete example.") },
    { h: T("怎么说话", "How you talk things through"), a: "T", same: {
        T: T("你们说话可能都比较直接，讲道理很高效。情绪上来时，可以先说一句「我听到了」，再谈对错。", "You may both be direct and efficient with reasons. When feelings run high, try “I hear you” before deciding who's right."),
        F: T("你们可能都很在意对方的感受，不常说重话。留意一下，别为了不伤和气把真正的不满藏起来。", "You may both care a lot about how the other feels and rarely say harsh things. Watch that real frustrations don't get buried to keep the peace.") },
      diff: T("一个可能先讲逻辑，一个先讲感受。有分歧时，讲道理的那位可以先回应情绪，讲感受的那位可以把需求说具体——你们往往在说同一件事，只是入口不同。", "One of you may lead with logic, the other with feelings. In a disagreement, the logical one can respond to the feeling first and the feeling one can name the concrete need. You're often saying the same thing from different doors.") },
    { h: T("节奏与计划", "Plans and pace"), a: "J", same: {
        J: T("你们可能都喜欢提前定好，生活会比较稳。偶尔留一个什么都不安排的周末，也许会有意外的惊喜。", "You may both like things settled, which keeps life steady. Leaving the odd weekend unplanned might bring a nice surprise."),
        P: T("你们可能都比较随性，在一起很轻松。遇到钱、搬家、旅行这类大事，可以约好一个「必须定下来」的时间点。", "You may both be easygoing, which makes things relaxed. For money, moves or trips, you could agree on a “decide by” date.") },
      diff: T("一个可能喜欢提前定好，一个喜欢临时决定。可以试试：大事按爱计划的那位的节奏提前商量，小事给随性的那位留白，各让一半。", "One of you may like it planned, the other open. Try planning the big things ahead and leaving the small things loose — each gives half.") }
  ];
  var LETTER = { E: T("外向", "outgoing"), I: T("内向", "reserved"), S: T("务实", "practical"), N: T("爱想象", "imaginative"), T: T("讲道理", "logic-first"), F: T("讲感受", "feeling-first"), J: T("爱计划", "planner"), P: T("随性", "spontaneous") };

  function pairPattern(a, b) {
    var t = [a, b].sort().join("+");
    if (t === "TYPE-02+TYPE-03") return T("这种组合有时会出现「追与逃」：一个越不安越想靠近，一个越被追越想后退。如果你们认出了这种感觉，可以试试：靠近的一方先说感受、不追问；后退的一方先给一句确定的话，再去冷静。", "This pairing sometimes falls into chase-and-retreat: one moves closer when uneasy, the other steps back when pursued. If that feels familiar, try this: the one reaching out names the feeling without interrogating; the one stepping back gives one clear sentence before taking space.");
    if (t === "TYPE-02+TYPE-02") return T("你们可能都需要确认，不安有时会被彼此放大。可以约定一个固定的「报平安」方式，把猜测换成说出来。", "You may both need reassurance, so worries can sometimes echo. A simple check-in habit can help — say things instead of guessing.");
    if (t === "TYPE-03+TYPE-03") return T("你们可能都很独立，吵架不多，但也可能很久没有真正聊过。可以不定期留点时间，聊聊「最近我们怎么样」。", "You may both be independent — perhaps few fights, but maybe few real talks too. Now and then, set aside time for “how are we doing?”.");
    if (t === "TYPE-01+TYPE-01") return T("你们可能都比较能直接表达，分歧多半能摊开说清。如果是这样，保持这个习惯就好。", "You may both find it easy to speak plainly, so disagreements often get talked through. If so, keep that habit.");
    if (t.indexOf("TYPE-04") > -1) return T("你们之中可能有一位会在靠近和后退之间摇摆。如果是这样，可预期往往最重要：说到做到，可能比偶尔的大惊喜更有用。", "One of you may swing between closeness and distance. If so, predictability often matters most — keeping small promises may help more than grand gestures.");
    return T("你们之中可能有一位更像稳定的港湾，这也许会让另一位慢慢放松下来。如果是这样，港湾也需要被照顾，别让 TA 一直只做接住的那个人。", "One of you may be more of a safe harbor, which might help the other settle over time. If so, harbors need care too — don't let them always be the one who catches.");
  }

  /* 给某个人的三条「使用说明」：只用 TA 分享的内容 */
  function manual(p) {
    var out = [];
    if (p.m) {
      var c = p.m.c;
      out.push(c[0] === "E" ? T("有心事时，TA 可能需要说出来才好消化，可以陪 TA 聊聊。", "When something's on their mind, they may need to talk it through — you could listen.")
        : T("TA 可能需要独处来消化情绪；安静不一定是生气。", "They may need time alone to process; quiet doesn't necessarily mean upset."));
      out.push(c[2] === "T" ? T("和 TA 商量事情，直接说重点和理由，通常会更顺。", "When deciding things together, giving them the point and the reason usually helps.")
        : T("和 TA 商量事情，先让 TA 知道你在乎 TA 的感受，通常会更顺。", "When deciding things together, showing first that you care how they feel usually helps."));
    }
    if (p.a) out.push(FOR_PARTNER[p.a.t]);
    else if (p.m) out.push(p.m.c[3] === "J" ? T("要临时改计划时，提前打个招呼可能会让 TA 舒服很多。", "A heads-up before changing plans may make things much easier for them.") : T("计划可以别定得太死，给 TA 留点即兴的空间。", "You could leave plans a little loose and give them room to improvise."));
    out.push(T("这些只是方向，最准的说明书往往是直接问 TA：「这条对你来说是真的吗？」", "These are only pointers — the most accurate guide is often asking them: “Is this true for you?”"));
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
        intro: me.rel === "love" || me.rel === "crush" ? null : T("依恋风格不只出现在恋爱里，也可能影响朋友、家人之间的相处。", "Attachment style isn't only about romance — it can shape friendships and family ties too."),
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
