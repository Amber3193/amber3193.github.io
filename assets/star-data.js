/*! 星盘与每日运势 · 文字（中英文同步）。每条都是 [中文, English]。
 * 写法：按占星里公认的含义写（行星 = 哪一种力气，星座 = 用什么方式，宫位 = 落在生活哪一块），全部自己写。
 * 只做提醒，不下断言，不写健康、生死、一定会怎样。顺序不要改：星座从白羊到双鱼，宫位从 1 到 12。 */
(function (root, make) { if (typeof module === "object" && module.exports) module.exports = make(); else root.StarData = make(); })(typeof self !== "undefined" ? self : this, function () {
  "use strict";
  var D = {};
  /* 名字、日期、元素、模式、「用什么方式」 */
  D.S = [
    [["白羊", "Aries"], "3.21–4.19", 0, 0, ["直接、先做了再说", "head-on, act first"]],
    [["金牛", "Taurus"], "4.20–5.20", 1, 1, ["慢一点，但要稳、要实在", "slow, steady and solid"]],
    [["双子", "Gemini"], "5.21–6.21", 2, 2, ["多问、多聊、多试几种", "ask, talk, try a few versions"]],
    [["巨蟹", "Cancer"], "6.22–7.22", 3, 0, ["先看安不安心，再往前走", "feel safe first, then move"]],
    [["狮子", "Leo"], "7.23–8.22", 0, 1, ["大方、热情，要做就做得漂亮", "warm, generous, done with style"]],
    [["处女", "Virgo"], "8.23–9.22", 1, 2, ["看细节，一点点改到好", "details first, improve bit by bit"]],
    [["天秤", "Libra"], "9.23–10.23", 2, 0, ["商量着来，讲分寸", "talk it over, keep it fair"]],
    [["天蝎", "Scorpio"], "10.24–11.22", 3, 1, ["要么不碰，要么做到底", "all in, or not at all"]],
    [["射手", "Sagittarius"], "11.23–12.21", 0, 2, ["看远处，留着自由", "look far, keep it free"]],
    [["摩羯", "Capricorn"], "12.22–1.19", 1, 0, ["定好目标，一步一步来", "set the goal, take the steps"]],
    [["水瓶", "Aquarius"], "1.20–2.18", 2, 1, ["不跟着别人，用自己的办法", "your own way, not the usual one"]],
    [["双鱼", "Pisces"], "2.19–3.20", 3, 2, ["凭感觉，顺着流", "by feel, with the current"]]
  ];
  /* 名字、盘上一个字、管什么、在宫位里怎么说（{a} = 那一宫的名字） */
  D.P = {
    Sun: [["太阳", "Sun"], ["日", "Sun"], ["你是谁", "who you are"]],
    Moon: [["月亮", "Moon"], ["月", "Moon"], ["你需要什么才安心", "what helps you feel safe"]],
    Mercury: [["水星", "Mercury"], ["水", "Mer"], ["怎么想、怎么说", "how you think and talk"]],
    Venus: [["金星", "Venus"], ["金", "Ven"], ["喜欢什么、怎么爱", "what you like, how you love"]],
    Mars: [["火星", "Mars"], ["火", "Mars"], ["怎么行动、怎么生气", "how you act, how you get angry"]],
    Jupiter: [["木星", "Jupiter"], ["木", "Jup"], ["哪里容易打开", "where things open up"], ["「{a}」是你比较容易遇到好机会的地方。", "Good openings come to you more easily through {a}."]],
    Saturn: [["土星", "Saturn"], ["土", "Sat"], ["哪里要慢慢练", "what takes practice"], ["「{a}」对你来说起步慢，但练出来就是你的底气。", "{A} may start slowly for you, and becomes solid ground with time."]],
    Uranus: [["天王星", "Uranus"], ["天", "Ura"], ["哪里不走寻常路", "where you break the pattern"], ["在「{a}」上，你不太按大家的老路走。", "With {a}, you rarely take the usual road."]],
    Neptune: [["海王星", "Neptune"], ["海", "Nep"], ["哪里爱做梦", "where you dream"], ["你对「{a}」有很多想象，记得也看看它真实的样子。", "You imagine a lot around {a}. It helps to look at the real thing too."]],
    Pluto: [["冥王星", "Pluto"], ["冥", "Plu"], ["哪里会彻底变一次", "where you change deeply"], ["「{a}」会让你经历比较大的改变，每次都更像自己。", "{A} is where you go through bigger changes, and come out more yourself."]]
  };
  D.ASC = [["上升", "Rising"], ["升", "Asc"], ["别人第一眼看到的你", "the first impression you give"]];
  /* 宫位：名字、说明、英文句中用的小写名 */
  D.H = [
    [["自己", "Self"], ["你给人的样子，和开始一件事的方式", "How you come across and how you begin things"], "yourself"],
    [["钱和安全感", "Money & worth"], ["赚钱、花钱，还有你觉得什么最值钱", "Earning, spending, and what you value"], "money and worth"],
    [["沟通和学习", "Talk & learning"], ["说话、写字、学东西，还有兄弟姐妹和邻居", "Talking, writing, learning, siblings and neighbours"], "talking and learning"],
    [["家", "Home"], ["家人、住的地方，心里的根", "Family, where you live, your roots"], "home"],
    [["恋爱和玩", "Romance & play"], ["心动、创作、爱好，还有孩子", "Crushes, making things, hobbies, children"], "romance and play"],
    [["日常和工作", "Daily work"], ["每天要做的事、习惯，还有同事", "Daily tasks, habits and coworkers"], "daily work"],
    [["亲密关系", "Partnership"], ["伴侣、合伙人，一对一的关系", "Partners and one-to-one relationships"], "partnership"],
    [["信任和共享", "Trust & sharing"], ["信任、秘密，还有和别人共用的钱", "Trust, secrets and shared money"], "trust and sharing"],
    [["远方", "Far away"], ["旅行、留学、信念，还有更大的世界", "Travel, study abroad, beliefs, the wider world"], "travel and big ideas"],
    [["事业和名声", "Career & name"], ["你想做成什么，别人怎么提起你", "What you want to build and be known for"], "career"],
    [["朋友和愿望", "Friends & hopes"], ["圈子、同伴，还有对以后的期待", "Circles, friends and hopes for later"], "friends and hopes"],
    [["独处", "Alone time"], ["休息、梦，还有没说出口的心事", "Rest, dreams and what goes unsaid"], "time alone"]
  ];
  /* 落在第 1 宫（自己）时单独写，套句子会拗口 */
  D.H1 = { Sun: ["做自己就是你的强项，走到哪里都很难被忽略。", "Being yourself is your strength. You're hard to miss."], Moon: ["你的心情写在脸上，别人很容易感受到你。", "Your mood shows on your face, and people feel it."], Mercury: ["你一开口就给人聪明的印象。", "You sound bright from the first sentence."], Venus: ["你自带好感，打扮和举止都有自己的味道。", "You're likeable on sight, with a style of your own."], Mars: ["你给人的感觉是有劲、敢上。", "You come across as strong and ready to go."], Jupiter: ["你一出现，气氛就松快一些。", "The room eases up when you arrive."], Saturn: ["你看着比同龄人稳，越往后越从容。", "You seem steadier than your age, and ease comes later."], Uranus: ["你身上有种说不清的特别，学也学不来。", "There's something different about you that can't be copied."], Neptune: ["你给人的感觉有点朦胧，每个人看到的你都不太一样。", "There's a soft blur to you. Everyone sees someone a little different."], Pluto: ["你话不多也有分量，眼神让人记得住。", "You carry weight even in silence, and your gaze stays with people."] };
  /* 五颗走得快的星 × 第 2 到 12 宫，逐条写（第 1 宫在 H1） */
  D.PH = {
    Sun: [["靠自己的本事过上踏实日子，会让你很有底气。", "Building a solid life with your own skills gives you confidence."], ["你在说话、写东西、教别人的时候最像自己。", "You're most yourself when talking, writing or explaining."], ["家和根对你很重要，把家弄好，你就有力气出门。", "Home and roots matter. When home is good, you have strength to go out."], ["玩、恋爱、做作品的时候，你会发光。", "You shine when you play, love or make something."], ["把每天的事做漂亮，是你找到自己的方式。", "Doing everyday things well is how you find yourself."], ["你常常在和另一个人的相处里，看清自己是谁。", "You often see who you are through one other person."], ["你不怕往深处看，经历过的事会让你更有分量。", "You're not afraid of depth, and what you live through adds weight."], ["走得越远、看得越多，你越清楚自己是谁。", "The further you go, the clearer you become."], ["你想做成一件能让人记住的事。", "You want to build something people remember."], ["在志同道合的人中间，你最有存在感。", "Among like-minded people, you come alive."], ["你需要大量独处，很多力量是在没人看见的时候攒的。", "You need a lot of solitude. Much of your strength gathers unseen."]],
    Moon: [["手里有存款，心里才不慌。", "Some savings in hand keeps you calm."], ["有人愿意听你说，你就安心了一半。", "Having someone listen is half of feeling safe."], ["你很恋家，熟悉的地方就是你的充电站。", "You're a home person. Familiar places recharge you."], ["开心的时候很像小孩，喜欢被逗，也喜欢被宠。", "Happy, you're like a child: you love being teased and spoiled."], ["生活有规律，你的心情就稳。", "A steady routine keeps your mood steady."], ["身边有一个固定的人，会让你踏实很多。", "One constant person makes everything steadier."], ["你对别人的情绪很敏锐，自己的却常常藏着。", "You read others' feelings sharply and hide your own."], ["心里闷的时候，换个地方待两天就好。", "When you feel closed in, two days elsewhere helps."], ["别人怎么看你，会影响你的心情，比你承认的多一点。", "How people see you affects your mood more than you admit."], ["朋友就像家人，有他们在你就不怕。", "Friends are family. With them, you're not afraid."], ["你的难过常常只有自己知道，可以挑一个人说说。", "Often only you know you're sad. You could pick one person to tell."]],
    Mercury: [["你对数字和价值很敏感，会打算。", "You have a feel for numbers and value."], ["学东西快，也很会讲，话题接得住。", "You learn fast, explain well, and keep a conversation going."], ["你最好的想法，常常是在家里冒出来的。", "Your best ideas tend to come at home."], ["你说话有趣，适合讲故事、写东西、逗人笑。", "You're fun to listen to: stories, writing, jokes."], ["你会把乱糟糟的事理出顺序，是大家的小帮手。", "You bring order to messy things, and people count on it."], ["你喜欢和人商量，对话里能想出好办法。", "You think best in dialogue with someone."], ["你爱问为什么，适合研究别人懒得深挖的事。", "You ask why, and dig where others don't bother."], ["你对外面的世界很好奇，适合学语言、读书、到处看。", "Curious about the wider world: languages, books, travel."], ["你的表达就是你的名片，靠说和写能走很远。", "Your words are your calling card and can take you far."], ["你的点子在朋友堆里最活跃。", "Your ideas are liveliest among friends."], ["你心里想的比说的多，写下来会很动人。", "You think more than you say. Written down, it moves people."]],
    Venus: [["你懂得挑好东西，也愿意为喜欢的付钱。", "You know quality and gladly pay for what you love."], ["你说话让人舒服，很多好感是聊出来的。", "You're pleasant to talk to; affection often starts in conversation."], ["你会把家布置得很舒服，也想和喜欢的人一起待着。", "You make home lovely and want to share it with someone."], ["你容易心动，也容易让人心动。", "You fall easily, and people fall for you."], ["好感常常在一起做事的时候慢慢长出来。", "Affection grows while doing things side by side."], ["你很看重一对一的关系，也懂得怎么经营。", "Partnership matters to you, and you know how to tend it."], ["你要的是很深的连接，浅浅的喜欢不够。", "You want a deep bond. A light crush isn't enough."], ["远方的人、不同的文化，特别容易吸引你。", "People from far away and other cultures attract you."], ["你的审美和亲和力，会帮到你的事业。", "Your taste and warmth help your career."], ["喜欢的人，常常是先从朋友做起的。", "The people you love often start as friends."], ["你会悄悄喜欢一个人很久，不一定说出口。", "You can like someone quietly for a long time."]],
    Mars: [["你会为想要的生活很拼，自己挣来的最踏实。", "You work hard for the life you want. Earned things feel best."], ["你说话有劲，讲到在意的事会停不下来。", "You speak with force, and on things you care about you can't stop."], ["你很护家，对家人也最容易着急。", "You protect your home, and lose patience quickest with family."], ["喜欢就去追，玩也要玩得尽兴。", "You chase what you like and play all the way."], ["你做事麻利，看不得拖拖拉拉。", "You work fast and can't stand dragging."], ["你喜欢有主见的人，越在意越容易争。", "You like people with a mind of their own, and argue most with those you care about."], ["你平时不显，真到难的时候特别能扛。", "You don't show it, but in hard times you're remarkably strong."], ["说走就走，为了相信的事愿意出远门。", "You can leave at a moment's notice for something you believe in."], ["你有事业心，目标越高越来劲。", "You're ambitious. The higher the goal, the more energy."], ["你常常是那个带头张罗的人。", "You're often the one who gets the group moving."], ["你的劲用在别人看不见的地方，记得也让人知道。", "You put effort where no one sees. Let people know sometimes."]]
  };
  D.EL = [
    [["火", "Fire"], ["有热情，说做就做，身边的人容易被你带起来。", "Warm and quick to act. You get other people going."], ["起头的那股劲不太常有，找个会喊你出门的朋友很有用。", "The first push can be hard to find. A friend who drags you out helps."]],
    [["土", "Earth"], ["踏实，讲结果，答应的事会做到。", "Grounded and practical. You deliver what you promise."], ["想法多，落地的时候容易散。把事情写成清单会轻松很多。", "Ideas come easily, finishing less so. A short list makes it lighter."]],
    [["风", "Air"], ["脑子快，会聊，能站在别人的角度看事情。", "Quick, good at talking, able to see other sides."], ["心里想的不一定说得出来。先写下来再说，会顺一些。", "What you feel may not come out as words. Writing it first helps."]],
    [["水", "Water"], ["感受细，懂人心，别人没说的你也听得到。", "Sensitive and perceptive. You hear what isn't said."], ["不太习惯把情绪摆出来，可以慢慢练着说一句「我其实有点在意」。", "Showing feelings isn't a habit. “I do mind, a little” is a good start."]]
  ];
  D.MO = [[["开创", "Cardinal"], ["会起头", "You start things"]], [["固定", "Fixed"], ["能坚持", "You stay with things"]], [["变动", "Mutable"], ["会变通", "You adapt"]]];

  /* ---------- 行星落在星座 ---------- */
  D.IN = {
    Sun: [
      ["你靠行动认识自己。喜欢的事会第一个冲上去，慢下来等别人反而更累。", "You learn who you are by doing. You're first through the door, and waiting tires you more than running."],
      ["你要的是踏实的好日子。决定得慢，可一旦认定，很少回头。", "You want a good life you can touch. You decide slowly and rarely go back on it."],
      ["你对什么都好奇，一件事能看出三种说法。同时做几样，反而更有精神。", "You're curious about everything and see three sides of it. Juggling a few things wakes you up."],
      ["你很护着自己人。看着软，关键时候比谁都撑得住。", "You look after your people. Soft on the outside, and the one who holds up when it counts."],
      ["你身上有光，也愿意把光分给别人。被真心看见的时候，你做得最好。", "You have warmth and like to share it. You do your best work when someone truly sees you."],
      ["你看得到别人忽略的小地方，总想把事情再弄好一点。对自己也可以这么温柔。", "You notice what others miss and want it a little better. You can be that kind to yourself, too."],
      ["你在意关系里的分寸和美感。很会照顾两边，有时忘了说自己想要哪一个。", "You care about balance and beauty. You see both sides so well that you may forget to say which you want."],
      ["你看人看事都很深，不爱说场面话。认定了，就会全心放进去。", "You see deep and skip the small talk. Once you're sure, you're all in."],
      ["你需要远方，需要一个值得相信的方向。被管得太细，人就没了精神。", "You need a horizon and something to believe in. Being managed too closely drains you."],
      ["你很早就知道要靠自己。走得不快，但每一步都算数。", "You learned early to rely on yourself. You're not the fastest, and every step counts."],
      ["你有自己的一套想法，不太在意是不是和大家一样。朋友对你很重要，自由也是。", "You have your own logic and don't mind being different. Friends matter, and so does freedom."],
      ["你很会感受，常常比当事人还先难过。画面、音乐、故事，是你的另一种语言。", "You feel things early, sometimes before the person does. Images, music and stories are your second language."]
    ],
    Moon: [
      ["情绪来得快，去得也快。说出来，或者动一动，就好了一半。", "Feelings arrive fast and leave fast. Saying it or moving around is half the cure."],
      ["熟悉的味道、舒服的床、不变的人，最能让你安心。", "Familiar food, a comfortable bed, and people who stay: that's what settles you."],
      ["心里有事就想找人聊。聊着聊着，自己就想明白了。", "When something's on your mind, you need to talk. Halfway through, you work it out."],
      ["你记得每一次被好好对待。有人惦记着你，你就有力气。", "You remember every time you were treated well. Knowing someone thinks of you gives you strength."],
      ["你需要被放在心上，也很会逗喜欢的人开心。被冷落的时候，比嘴上说的更在意。", "You need to matter to someone, and you love making them laugh. Being overlooked hurts more than you say."],
      ["心里乱的时候，你会去收拾东西、列清单。把小事理顺，心也就顺了。", "When you're unsettled, you tidy up or make a list. Small order brings inner order."],
      ["气氛好，你就好。不喜欢吵架，所以委屈容易先咽下去。", "When the mood is good, you're good. You dislike fights, so you may swallow things first."],
      ["你的感情藏得深，不轻易给人看。可一旦信了，就是真的信。", "Your feelings run deep and you don't show them easily. When you trust, you really trust."],
      ["难过的时候，你想出门走走。看见大一点的天，心就松了。", "When you're low, you want to go somewhere. A bigger sky loosens things."],
      ["你习惯自己扛，不太说「我需要」。其实有人替你分一点，你会很感动。", "You carry things alone and rarely say “I need”. When someone shares the load, it moves you."],
      ["你会先退一步，把自己的情绪看清楚。需要一点空间，不代表不在乎。", "You step back to see your own feelings clearly. Needing space doesn't mean you don't care."],
      ["你很容易接住别人的情绪。每天留一点只属于自己的安静，会轻很多。", "You pick up other people's moods. A little quiet time each day makes it lighter."]
    ],
    Asc: [
      ["第一眼利落、有劲，像随时可以出发。", "At first sight: direct and lively, ready to go."],
      ["第一眼安静、稳，让人想坐在你旁边。", "At first sight: calm and steady, someone to sit next to."],
      ["第一眼机灵、好聊，表情比话还快。", "At first sight: bright and chatty, with a face that moves faster than words."],
      ["第一眼温和，有点怕生，熟了才知道你很会照顾人。", "At first sight: gentle, a bit shy. Later people learn how caring you are."],
      ["第一眼就有存在感，一进门大家会抬头。", "At first sight: presence. People look up when you walk in."],
      ["第一眼干净、有礼貌，话不多但说得准。", "At first sight: neat and polite, few words, well chosen."],
      ["第一眼舒服、好看，和谁都能说上几句。", "At first sight: graceful and easy, able to chat with anyone."],
      ["第一眼有点神秘，眼神很定，让人想多看一会儿。", "At first sight: a little mysterious, with a steady gaze that makes people look twice."],
      ["第一眼开朗、大方，笑起来很有感染力。", "At first sight: open and generous, with a laugh that spreads."],
      ["第一眼成熟、靠得住，看上去比心里镇定。", "At first sight: composed and reliable, calmer than you feel inside."],
      ["第一眼特别，说不出哪里不一样，但会被记住。", "At first sight: different in a way people can't name, and remember."],
      ["第一眼柔软，像有点走神，让人不自觉放轻声音。", "At first sight: soft, slightly dreamy. People lower their voices around you."]
    ],
    Mercury: [
      ["想到就说，反应快。重要的话停两秒再说，会更有力。", "You say it as you think it. On big things, a two-second pause adds weight."],
      ["想得慢，记得牢。你说出口的，多半已经想透了。", "You think slowly and remember well. By the time you speak, it's settled."],
      ["脑子里同时开着好几个窗口，学得快，也会讲。", "Several tabs open at once. You learn fast and explain well."],
      ["你记事情靠的是当时的感觉，很会听懂话里的情绪。", "You remember by feeling, and you hear the emotion inside the words."],
      ["说话有画面，有感染力。你一认真讲，大家会停下来听。", "You speak in pictures. When you mean it, people stop and listen."],
      ["条理清楚，一眼看出哪里不对。别人的好，也可以说出来。", "Clear and precise, you spot what's off. Say the good parts out loud, too."],
      ["说话有分寸，能把难讲的话讲得好听。", "Tactful. You can make a hard thing sound kind."],
      ["问得深，听得出话外的意思，不容易被糊弄。", "You ask deep questions and hear what's behind the answer."],
      ["喜欢讲大方向，直来直去，常常一句话点醒别人。", "Big picture, straight talk. One line from you can wake someone up."],
      ["说话讲重点，想事情会先算可行不可行。", "You get to the point and check if it's doable first."],
      ["想法跳得远，常常过一阵子大家才跟上。", "Your ideas jump ahead; people catch up later."],
      ["你用画面和感觉想事情，说不清的时候，打个比方就好了。", "You think in images. When words fail, use a comparison."]
    ],
    Venus: [
      ["喜欢就会主动，爱得热烈又直接。", "When you like someone, you go first. Warm and direct."],
      ["你的喜欢很具体：一顿饭，一个拥抱，一直都在。", "Your love is concrete: a meal, a hug, staying."],
      ["聊得来最重要。有趣的灵魂，比好看更让你心动。", "Conversation comes first. A funny mind beats a pretty face."],
      ["你爱人的方式是照顾，会记得对方随口说的小事。", "You love by taking care, and you remember small things they said."],
      ["你爱得大方，喜欢仪式感，也希望被偏爱。", "You love generously, enjoy a bit of ceremony, and like being someone's favourite."],
      ["你的爱藏在小事里：提醒、帮忙、把事情先办好。", "Your love hides in small acts: a reminder, a favour, something done in advance."],
      ["你很懂怎么让人舒服。两个人相处的美感，对你很重要。", "You know how to make people comfortable. The grace between two people matters."],
      ["你要的是独一份的感情，浅浅的来往很难打动你。", "You want the one real thing. Light flirting rarely moves you."],
      ["你喜欢能一起出发的人。给你自由的人，反而留得住你。", "You like someone to set off with. The one who gives you room is the one you stay with."],
      ["你不轻易说爱，但会把对方放进以后的计划里。", "You don't say love lightly. You put people in your plans instead."],
      ["先做朋友，再做恋人，对你来说最舒服。", "Friends first, then lovers, suits you best."],
      ["你爱得温柔，也爱得有想象力。记得看看对方真实的样子。", "You love gently and with imagination. Remember to look at the real person, too."]
    ],
    Mars: [
      ["想做就马上做，生气也不过夜。", "You act at once, and your anger doesn't last the night."],
      ["启动慢，耐力好。别人停了，你还在走。", "Slow to start, strong to last. You're still going when others stop."],
      ["行动靠兴趣。换着花样做，比硬撑更有效率。", "Interest drives you. Switching things up beats pushing through."],
      ["为了在意的人，你会突然变得很勇敢。", "For the people you love, you turn suddenly brave."],
      ["你做事有气势，有人看着时更来劲。", "You move with flair, and an audience helps."],
      ["你的力气用在把事情做对。先完成，再完美，会省很多力。", "Your energy goes into getting it right. Done first, perfect later, saves a lot."],
      ["动手之前会先想两边。定个期限，就不会一直犹豫。", "You weigh both sides before moving. A deadline ends the hesitation."],
      ["你不声张，但盯住的事很少放手。", "You're quiet about it, and rarely let go of what you've set your mind on."],
      ["有目标就有劲，最怕原地打转。", "A goal gives you energy. Going in circles doesn't."],
      ["你会把力气分配好，稳稳走到最后。", "You pace yourself and reach the end steadily."],
      ["你不爱被催，换个没人用过的办法反而做得快。", "You dislike being pushed. A method nobody tried gets you there faster."],
      ["你的行动跟着感觉走。先让自己有心情，事情就动了。", "You move by mood. Set the mood first and things start."]
    ],
    Jupiter: [
      ["敢先迈一步的时候，机会最多。", "Openings appear when you take the first step."], ["慢慢攒，好东西会留下来。", "Build slowly; the good things stay."], ["多认识人、多学一样，路就多一条。", "Meet people, learn one more thing, and there's one more road."], ["对人好，最后会绕回你身上。", "Kindness you give tends to come back."],
      ["大方站出来，好事容易找上你。", "Step forward openly and good things find you."], ["把一件小事做到最好，就是你的运气。", "Doing one small thing really well is your luck."], ["好搭档会给你带来好机会。", "A good partner brings good openings."], ["愿意往深处走，收获就大。", "Go deeper and the reward is bigger."],
      ["出门、读书、看更大的世界，你会越走越开。", "Travel, read, see more: you keep opening up."], ["有耐心的长期计划最适合你。", "Patient, long plans suit you best."], ["新点子和新朋友，常常一起来。", "New ideas and new friends often come together."], ["相信直觉的时候，常有人帮你一把。", "When you trust your instinct, someone often lends a hand."]
    ],
    Saturn: [
      ["要练的是：不急，也敢。", "Your practice: brave without rushing."], ["要练的是：相信自己配得上好东西。", "Your practice: trusting that you deserve good things."], ["要练的是：想法还没完整，也可以先说。", "Your practice: speaking before the idea is perfect."], ["要练的是：让别人也照顾你一下。", "Your practice: letting others look after you."],
      ["要练的是：不用等别人鼓掌，也认可自己。", "Your practice: valuing yourself before the applause."], ["要练的是：差不多的时候，放过自己。", "Your practice: letting good enough be enough."], ["要练的是：好好说「不」。", "Your practice: saying a kind no."], ["要练的是：慢慢把信任交出去。", "Your practice: handing over trust, a little at a time."],
      ["要练的是：给自由定一个方向。", "Your practice: giving freedom a direction."], ["要练的是：累了就停，不算输。", "Your practice: resting without calling it losing."], ["要练的是：和大家不一样，也能走近。", "Your practice: being different and still close."], ["要练的是：心软，也有边界。", "Your practice: a soft heart with edges."]
    ]
  };
  D.GEN = ["这颗星走得很慢，同龄人大多落在同一个星座，所以看它在第几宫更有意思。", "This one moves slowly, so most people your age share the sign. The house says more."];

  /* ---------- 相位：[主题, 顺（合冲拱里的拱、六合）, 较劲（刑、冲）, 合在一起] ---------- */
  D.AS = {
    "Sun-Moon": [["想做的和需要的，方向一致，很少跟自己打架。", "What you want and what you need point the same way."], ["想往前冲的你，和想歇一歇的你，常常要商量一下。", "The you who pushes on and the you who needs rest have to negotiate."], ["想要什么和感受到什么紧紧连着，你很专注，也很纯粹。", "Will and feeling are fused. You're focused and all of a piece."]],
    "Sun-Mercury": [["想法能替你说话。", "Your words speak for who you are."], ["嘴上说的，有时比心里想的快半步。", "Your words sometimes run ahead of you."], ["你怎么想，就是怎么活的，很有主见。", "You live the way you think, with opinions of your own."]],
    "Sun-Venus": [["你自带让人喜欢的气质。", "You're easy to like."], ["想被喜欢，又想做自己，两边都要一点。", "You want to be liked and to be yourself, some of each."], ["有审美，待人温柔，别人和你在一起会放松。", "Good taste and a gentle manner. People relax around you."]],
    "Sun-Mars": [["想到就能做到，行动力是你的底子。", "You can act on what you want. Drive is your base."], ["容易跟自己较劲。把劲用在一件事上就很厉害。", "You can fight yourself. Aimed at one thing, that force is impressive."], ["精力足，敢争取，闲下来反而不舒服。", "Full of energy and willing to go for it. Idleness doesn't suit you."]],
    "Sun-Jupiter": [["乐观，大方，常常有人愿意帮你。", "Optimistic and generous; people like to help you."], ["容易一口答应太多，留一点空给自己。", "You may say yes too often. Keep some room."], ["你相信事情会好，这份相信也会传给别人。", "You believe things work out, and it's catching."]],
    "Sun-Saturn": [["稳，有责任心，时间越久越占优势。", "Steady and responsible. Time is on your side."], ["对自己要求高，做到了也觉得不够。可以早一点夸自己。", "You ask a lot of yourself. You can praise yourself sooner."], ["很早懂事，做事认真，别人放心把事交给你。", "You grew up early and take things seriously. People trust you with them."]],
    "Moon-Mercury": [["心里的感受说得出来，也听得懂别人。", "You can put feelings into words and hear other people's."], ["想太多的时候，感受会被绕进去。先睡一觉再想。", "Overthinking can tangle the feeling. Sleep on it."], ["说话带着感情，讲故事很动人。", "You speak with feeling and tell stories well."]],
    "Moon-Venus": [["温柔，会疼人，也知道怎么让自己舒服。", "Tender, caring, and good at comfort."], ["需要陪伴，又怕麻烦人。说一声就好。", "You want company and fear being a bother. Just ask."], ["心软又有美感，家里和身边都会被你弄得舒服。", "Soft-hearted with an eye for beauty. You make places feel good."]],
    "Moon-Mars": [["感受到了就会去做，不闷着。", "You act on what you feel instead of bottling it."], ["情绪上来得快，出去走一圈再回消息，会好很多。", "Feelings flare fast. A walk before replying helps."], ["真性情，护短，为在意的人敢出头。", "Genuine and protective. You stand up for your people."]],
    "Moon-Jupiter": [["心大，会往好处想，也愿意给。", "Big-hearted, hopeful, happy to give."], ["高兴时容易过头：多吃一点，多买一点，多答应一点。", "Good moods overflow: a bit more food, shopping and promises."], ["很能包容人，待在你身边会觉得暖。", "You make room for people. It's warm near you."]],
    "Moon-Saturn": [["情绪稳，遇事靠得住。", "Emotionally steady, reliable in a pinch."], ["不太敢示弱，其实说出来没有人会怪你。", "You hesitate to look weak. No one would blame you for saying it."], ["感情放得深，嘴上不说，行动上一直在。", "Deep, quiet feeling. You show it by staying."]],
    "Mercury-Venus": [["说话好听，文字和声音都有美感。", "You speak beautifully, on paper and aloud."], ["想夸人又怕显得刻意，直接说就很好。", "You hold back compliments. Plain ones are lovely."], ["会说话，会写，懂得怎么让一句话更好听。", "Good with words; you know how to make a line land."]],
    "Mercury-Mars": [["反应快，讲得清，辩论很少吃亏。", "Quick and clear. You hold your own in debate."], ["一急就说重了。那句最锋利的，可以先留在草稿里。", "In a hurry, words get sharp. Leave the sharpest one in drafts."], ["脑子和嘴都快，说干就干。", "Fast mind, fast mouth, fast start."]],
    "Mercury-Jupiter": [["学东西快，会看大局，也会讲给别人听。", "You learn fast, see the whole, and can teach it."], ["想法很多，细节容易漏，多看一遍就好。", "Plenty of ideas; details slip. One more look fixes it."], ["爱学、爱讲，常有大想法。", "You love learning, talking and big ideas."]],
    "Mercury-Saturn": [["想得周全，说过的话算数。", "Careful thinking, and your word holds."], ["开口前会反复掂量。先说六成也可以。", "You weigh it again and again. Sixty percent ready is enough to speak."], ["思路严谨，能啃下别人觉得枯燥的东西。", "Rigorous. You can get through what bores others."]],
    "Venus-Mars": [["想爱就能靠近，有吸引力，也有分寸。", "You can move toward what you love, with charm and tact."], ["又想靠近，又想赢。喜欢的人不用分输赢。", "You want closeness and you want to win. Love isn't a match."], ["喜欢和冲动绑在一起，心动的时候很有感染力。", "Liking and wanting come together. Your crushes are contagious."]],
    "Venus-Jupiter": [["人缘好，懂享受，好东西常会来到你手里。", "Well-liked, good at enjoying life, and good things reach you."], ["容易花多、给多。先留一份给自己。", "You spend and give a lot. Set some aside for you."], ["大方又讨喜，把快乐分给别人是你的本事。", "Generous and charming. Sharing joy is your talent."]],
    "Venus-Saturn": [["感情里讲长久，越相处越有味道。", "You love for the long run, and it gets better with time."], ["怕被拒绝，所以先收着。其实可以多给一点信号。", "Fear of a no makes you hold back. Give a bit more of a signal."], ["对感情认真，不轻易开始，也不轻易放。", "Serious about love. Slow to begin and slow to leave."]],
    "Mars-Jupiter": [["敢想敢做，一鼓作气的事最适合你。", "Bold. Things done in one big push suit you."], ["冲得太快会漏掉一步，出发前看一眼清单。", "Rushing skips a step. Check the list before you go."], ["有冲劲，也相信能成，常常真的成了。", "Drive plus belief. It often works."]],
    "Mars-Saturn": [["能冲也能忍，做长线很厉害。", "You can push and you can wait. Great at the long game."], ["一脚油门一脚刹车，容易累。定好先后就顺了。", "One foot on the gas, one on the brake. Setting an order helps."], ["做事有耐力，越难越沉得住气。", "Real stamina. The harder it gets, the calmer you are."]],
    "Jupiter-Saturn": [["会做梦，也会算账。", "You can dream and do the maths."], ["一会儿想扩大，一会儿想保守，分阶段来就好。", "Expand or hold? Do it in stages."], ["理想和现实在你这里是一件事。", "Ideal and practical are one thing to you."]]
  };
  D.ASO = {
    Uranus: [["{p}里有一点不一样的灵气，常有新点子。", "There's a spark of the unusual in your {p}."], ["{p}这件事上变化多，给自己留点缓冲。", "Your {p} brings sudden turns. Leave some slack."]],
    Neptune: [["{p}带着想象力，适合创作。", "Your {p} comes with imagination. Good for making things."], ["{p}有时蒙着一层雾，多问一句就清楚了。", "Your {p} can get misty. One more question clears it."]],
    Pluto: [["{p}里有股很深的劲，能把事情做透。", "There's deep force in your {p}. You see things through."], ["{p}容易用力太满，松一点反而更近。", "Your {p} can grip too hard. Loosening brings it closer."]]
  };
  D.PN = { Sun: ["自我", "sense of self"], Moon: ["感受", "feelings"], Mercury: ["想法和表达", "thinking and talking"], Venus: ["喜欢和爱", "way of loving"], Mars: ["行动", "drive"], Jupiter: ["信心", "confidence"], Saturn: ["责任感", "sense of duty"] };
  D.K = { conj: ["走到一起", "meets", "0°"], sext: ["互相帮忙", "helps", "60°"], squa: ["有点较劲", "rubs against", "90°"], trin: ["很合拍", "flows with", "120°"], oppo: ["面对面", "faces", "180°"] };

  /* ---------- 每日 ---------- */
  /* 今天的一句话：最突出的那颗星 × 顺 / 慢 */
  D.HL = {
    Sun: [[["今天适合站到前面一点。", "A day to step forward a little."], ["你今天说的话，有分量。", "What you say today carries weight."]], [["今天不用急着证明什么。", "Nothing to prove today."], ["先把自己的节奏找回来。", "Find your own pace first."]]],
    Moon: [[["今天的直觉很准，信它一次。", "Your instinct is good today. Trust it once."], ["今天适合和喜欢的人待着。", "A good day to be with people you like."]], [["今天心会软一点，对自己好些。", "You're a bit tender today. Be good to yourself."], ["情绪像天气，等一等就过去了。", "Moods are weather. Give it a while."]]],
    Mercury: [[["想说的话，今天说得清楚。", "Today you can say it clearly."], ["一条消息，可能打开一件事。", "One message could open something."]], [["今天发出去之前，多看一眼。", "Read it once more before you send it."], ["没听懂就再问一遍，不丢人。", "If it isn't clear, ask again. That's fine."]]],
    Venus: [[["今天有人会觉得你特别顺眼。", "Someone will find you lovely to look at today."], ["喜欢的东西，今天会自己靠过来。", "Things you like drift your way today."]], [["今天别拿别人的热情打分。", "Don't score other people's warmth today."], ["先喜欢自己，再等回应。", "Like yourself first, then wait for the reply."]]],
    Mars: [[["拖着的那件事，今天动得起来。", "That thing you've put off can move today."], ["今天的你，有股干脆劲。", "You're decisive today."]], [["今天火气来得快，慢半拍就赢了。", "Tempers run quick. Half a beat slower wins."], ["不用每一局都上场。", "You don't have to play every round."]]],
    Jupiter: [[["今天的门，比你想的开得大。", "The door is open wider than you think."], ["可以把愿望说得再大一点。", "You can wish a size bigger today."]], [["今天先别答应太多。", "Don't promise too much today."], ["够了就好，不用更多。", "Enough is good. No need for more."]]],
    Saturn: [[["今天做的小事，会留得很久。", "Small things done today will last."], ["慢慢来，今天走的路很扎实。", "Slow is fine. Today's ground is solid."]], [["今天会有点沉，一次只拿一件。", "A heavier day. Carry one thing at a time."], ["没做完也没关系，明天还在。", "Unfinished is fine. Tomorrow is still there."]]]
  };
  /* 月亮走到第几宫：今天的重心在哪 */
  D.MH = [
    ["今天的重心在你自己，想要什么会看得更清楚。", "The focus is you. What you want gets clearer."], ["今天会多想到钱和安稳。", "Money and stability are on your mind."], ["今天话多，消息多，脑子转得快。", "More talk, more messages, a quick mind."], ["今天想回家，想待在熟悉的地方。", "You want home and familiar places."],
    ["今天想玩，也容易心动。", "You want to play, and hearts are light."], ["今天适合把杂事一件件清掉。", "Good for clearing small tasks one by one."], ["今天的事，多半和另一个人有关。", "Today mostly involves one other person."], ["今天会往深处想，也想被懂。", "You think deeper and want to be understood."],
    ["今天想往外走，看点新的。", "You want to go out and see something new."], ["今天容易被看见，做的事有人在看。", "You're visible today. People notice your work."], ["今天和朋友在一起会更有力气。", "Friends give you energy today."], ["热闹过后，心里会想一个人待一会儿。", "After the noise, you may want some time to yourself."]
  ];
  /* 今天的小事：跟着月亮走到第几宫 */
  D.DO = [
    [["穿一件最像自己的衣服", "Wear what feels most like you"], ["拍一张今天的自己", "Take a photo of yourself today"]], [["看一眼这周花了多少", "Glance at this week's spending"], ["给自己买一样小小的好东西", "Buy yourself one small good thing"]], [["回那条一直没回的消息", "Answer that one old message"], ["把一个想法写成三行", "Put one idea into three lines"]], [["给家里打个电话", "Call home"], ["换一盏暖一点的灯", "Switch to a warmer light"]],
    [["听一首很久没听的歌", "Play a song you haven't heard in ages"], ["约一个会让你笑的人", "See someone who makes you laugh"]], [["清空一个角落", "Clear one corner"], ["划掉清单上最小的那件", "Cross off the smallest task"]], [["认真夸身边的人一句", "Give someone a real compliment"], ["问一句「你今天怎么样」", "Ask someone how their day was"]], [["写一句不给别人看的话", "Write a line no one will read"], ["跟信得过的人说一件真心事", "Tell someone you trust one true thing"]],
    [["走一条没走过的路", "Take a street you've never taken"], ["查一个一直想去的地方", "Look up a place you've wanted to go"]], [["把下一步写清楚", "Write down the next step"], ["把做好的东西给人看看", "Show someone what you made"]], [["在群里先说一句话", "Be first to say something in the group"], ["跟朋友说一个明年的愿望", "Tell a friend one wish for next year"]], [["早睡半小时", "Sleep half an hour earlier"], ["关掉通知，安静一会儿", "Turn off notifications for a while"]]
  ];
  D.AREA = { love: ["感情", "Love"], work: ["做事", "Work"], money: ["钱", "Money"], mood: ["心情", "Mood"] };
  /* 每一面：那颗星 × [顺, 慢] × 两种说法 */
  D.T = {
    love: {
      Venus: [[["容易被温柔对待。想见的人，可以先开口。", "Tenderness comes easily. You can be the one to ask."], ["你的好，对方看在眼里。收到好意，大方说谢谢。", "They notice your kindness. Take theirs with a simple thank you."]], [["你在意的，对方可能还没察觉。直接说一句，比等着强。", "They may not have noticed what matters to you. Saying it beats waiting."], ["会想比较谁更在乎。今天先不算这笔账。", "You may want to compare who cares more. Leave that sum for today."]]],
      Moon: [[["两个人容易想到一块去。一起吃顿饭就很好。", "You're on the same page. A meal together is plenty."], ["感觉对，话就少了也没关系。", "The feeling's right. Silence is fine too."]], [["心里敏感一些，一句话会想很久。先问清楚，再难过。", "You're sensitive; one line can echo. Ask before you hurt."], ["想被哄，可以直接说「你哄哄我」。", "If you want comfort, you can simply ask for it."]]],
      Mars: [[["适合主动一点。约时间，比「改天」好。", "Be the one to move. Name a time instead of “someday”."], ["心动来得快，今天的你很有吸引力。", "Sparks are quick, and you're magnetic."]], [["容易为小事较真。停一下，问自己是不是真的在意。", "Small things may start a fight. Check if it really matters."], ["想说重话的时候，先喝口水。", "Before the sharp line, have some water."]]],
      Jupiter: [[["气氛轻松，适合见新的人，也适合聊以后。", "Light mood. Good for meeting people or talking about later."], ["对方比你想的更愿意靠近。", "They're more willing than you think."]], [["期待放低一点点，惊喜就会多一点点。", "Expect a little less and be surprised a little more."], ["答应对方的事，说小一点，做到更好。", "Promise small and keep it."]]],
      Saturn: [[["适合说认真的话。稳稳的陪伴，比热闹难得。", "Good for a serious talk. Steady company is rare."], ["老朋友、老感情，今天更让人安心。", "Old friends and old love feel safest today."]], [["会觉得有点远。给彼此一点空间，不是坏事。", "There may be some distance. A little room isn't bad."], ["对方话少，多半是累了，先别往心里去。", "If they're quiet, they're probably tired."]]]
    },
    work: {
      Mercury: [[["适合谈事、写东西、发出去。", "Good for talks, writing and pressing send."], ["脑子清楚，难的那件放在今天想。", "Clear head. Think through the hard one today."]], [["时间、地点、附件，再核对一遍。", "Check the time, place and attachment once more."], ["沟通容易岔开，重要的事写成文字。", "Wires cross easily. Put important things in writing."]]],
      Sun: [[["做的事容易被看见，适合汇报和展示。", "Your work gets noticed. Good for showing it."], ["你来定方向，大家会更安心。", "Set the direction. People will feel better for it."]], [["付出不一定马上有人说。先记下来，以后用得上。", "Credit may come late. Keep a record."], ["不用什么都自己来，分一件出去。", "You don't have to do it all. Hand one thing over."]]],
      Mars: [[["冲劲足，先做最难的那件。", "Plenty of drive. Start with the hardest."], ["适合一口气做完，别分心。", "Finish in one go, no detours."]], [["急着做容易返工，慢十分钟反而快。", "Rushing means redoing. Ten minutes slower is faster."], ["遇到卡住的地方，先换一件做。", "Stuck? Switch tasks for a while."]]],
      Saturn: [[["适合做需要耐心的事，今天攒的都算数。", "Good for patient work. It all counts."], ["把流程理顺，后面会轻松。", "Sort the process now and later is easier."]], [["进度会慢一些，先保住最要紧的一件。", "Progress is slower. Protect the one that matters."], ["要求多的时候，先问清楚哪个最急。", "Many demands? Ask which comes first."]]],
      Jupiter: [[["有人愿意帮忙，也可能冒出新机会。", "Someone's willing to help, and a new opening may show."], ["想法可以往大里想，先别急着删。", "Think bigger. Don't cut ideas yet."]], [["事情容易接多，先看看手里还有几件。", "You may take on too much. Count what's in hand."], ["计划很好，今天先落一小步。", "The plan is fine. Take one small step of it today."]]]
    },
    money: {
      Venus: [[["眼光好，适合挑一样能用很久的东西。", "Good eye. Pick something that will last."], ["花在喜欢的人和事上，今天很值。", "Money on what you love feels worth it."]], [["容易为了心情买单。先放购物车，明天再看。", "Mood spending is easy. Leave it in the cart till tomorrow."], ["好看的不一定用得上，想想放哪里。", "Pretty isn't always useful. Think where it would go."]]],
      Jupiter: [[["心里宽裕，容易听到有用的消息。", "You feel roomy, and useful news may come."], ["适合想想长一点的打算。", "Good for longer plans."]], [["手会松一点，先定个数再出门。", "Spending loosens. Set a number before going out."], ["听起来太好的，多问两句。", "If it sounds too good, ask two more questions."]]],
      Mercury: [[["适合比价、对账、把数字理清楚。", "Good for comparing prices and sorting numbers."], ["问一句，可能就省下一笔。", "One question could save you some."]], [["付款前再看一眼金额和对象。", "Check the amount and name before paying."], ["条款小字多看一遍，不着急点。", "Read the small print. No hurry to tap."]]],
      Saturn: [[["适合存一点，哪怕很少。", "Good for saving, even a little."], ["该省的省得下来，心里有底。", "You can hold back, and it feels solid."]], [["会觉得紧一些，先付必要的就好。", "It may feel tight. Cover the needs first."], ["不适合匆忙做大决定，缓两天。", "Not a day for rushed big choices. Give it two days."]]],
      Moon: [[["花在吃和住上，会特别舒服。", "Spending on food and home feels good."], ["凭感觉就知道什么值得。", "You sense what's worth it."]], [["心情和钱包连着，先吃饱再逛。", "Mood and wallet are linked. Eat before you shop."], ["小额花得多，晚上看一眼就好。", "Small costs add up. One look tonight will do."]]]
    },
    mood: {
      Moon: [[["心里平静，做什么都不赶。", "Calm inside, in no hurry."], ["感受很细，适合听歌、看海、写几句。", "You feel finely. Music, water, a few written lines."]], [["有点起伏，早点收工，对自己软一点。", "A bit up and down. Finish early and be soft with yourself."], ["今天不想说话，也可以不说。", "If you don't feel like talking, you don't have to."]]],
      Sun: [[["精神亮，出门走走会更亮。", "Bright energy. A walk makes it brighter."], ["你的好心情，会传给旁边的人。", "Your good mood spreads."]], [["有点没电，先做一件让自己高兴的小事。", "Low battery. Do one small happy thing first."], ["不用一直有用，今天可以只是待着。", "You don't have to be useful all day."]]],
      Mars: [[["身上有劲，动一动会很痛快。", "There's fuel in you. Moving feels great."], ["做完一件事的爽快，今天很容易得到。", "The joy of finishing is easy to get today."]], [["容易急，出门早十分钟就松快了。", "You may rush. Leave ten minutes early."], ["有点烦，是身体想动一动了。", "Restless? You may just want to move."]]],
      Venus: [[["看什么都顺眼，适合吃点好的。", "Everything looks nice. Eat something good."], ["美的东西能让你充电，去看一眼。", "Beauty recharges you. Go and look at some."]], [["会有点想要被夸，先夸自己一句。", "You may want praise. Start with your own."], ["提不起劲的话，换个好听的歌。", "Flat? Change the song."]]],
      Saturn: [[["沉得住气，心里有数。", "Composed, and sure of where you stand."], ["一个人待着也很踏实。", "Being alone feels solid, not lonely."]], [["会想得重一点。把担心写下来，它就变小了。", "Thoughts run heavy. Write the worry down and it shrinks."], ["今天慢，不是你不好，是该歇歇。", "Slow today doesn't mean something's wrong with you."]]]
    }
  };
  D.MS = ["干脆、有点急", "慢下来，想吃好的", "话多，好奇", "想家，心软", "想玩，想被看见", "爱整理，会挑剔", "想和人好好相处", "感受很深，话少", "想出门，想大笑", "认真，想做成事", "想自在，想找朋友", "爱做梦，容易感动"].map(function (z, i) { return [z, ["brisk, a little impatient", "slow, in the mood for good food", "chatty and curious", "homesick and soft", "playful, wanting to be seen", "tidy and a bit picky", "in the mood to get along", "deep, with few words", "restless, ready to laugh", "serious about getting it done", "free, looking for friends", "dreamy, easily moved"][i]]; });
  D.PHASE = [["新月", "New moon"], ["蛾眉月", "Waxing crescent"], ["上弦月", "First quarter"], ["盈凸月", "Waxing gibbous"], ["满月", "Full moon"], ["亏凸月", "Waning gibbous"], ["下弦月", "Last quarter"], ["残月", "Waning crescent"]];
  /* 这颗星今天最帮你，颜色取占星里和它相配的 */
  D.COL = { Sun: ["赭金", "Ochre gold", "#dca850"], Moon: ["月白", "Moon white", "#efe5d1"], Mercury: ["灰蓝", "Slate blue", "#8d9bb5"], Venus: ["橄榄绿", "Olive green", "#7d9471"], Mars: ["砖红", "Brick red", "#bd5238"], Jupiter: ["深蓝", "Deep blue", "#24344a"], Saturn: ["墨色", "Ink", "#1b1c26"] };
  D.EV = {
    "new": ["适合开始一件小事", "Good for a small beginning"], full: ["事情会有个结果，心情也满一点", "Things come to a head, feelings too"],
    in_: { Sun: ["全年的重心换到这里", "The year's focus moves here"], Mercury: ["大家说话的方式会变", "The way people talk shifts"], Venus: ["喜欢和审美换个口味", "Tastes and affections shift"], Mars: ["力气往新的地方使", "Energy goes somewhere new"], Jupiter: ["机会换一块地方打开", "Openings move to a new area"], Saturn: ["要慢慢练的功课换了", "The long lesson changes"] },
    rx: { Mercury: ["重要的消息多核对一遍", "Double-check important messages"], Venus: ["适合想想到底喜欢什么", "Time to rethink what you love"], Mars: ["先别硬冲，适合修改", "Revise rather than push"], Jupiter: ["适合消化，不急着扩大", "Digest before expanding"], Saturn: ["回头把基础补一补", "Go back and shore up the basics"] },
    dx: ["卡住的事会慢慢顺", "Stuck things slowly loosen"]
  };
  /* 星座符号：自己画的线稿（24×24），不用系统字符，手机上才不会变成表情 */
  D.G = ["M12 21V10C12 5 10 3 7.5 3C5 3 4 5 4 6.5C4 8.5 5.5 10 7 10M12 10C12 5 14 3 16.5 3C19 3 20 5 20 6.5C20 8.5 18.5 10 17 10", "M6 15a6 6 0 1 0 12 0a6 6 0 1 0-12 0M5 3C6 7 8.5 9 12 9C15.5 9 18 7 19 3", "M5 3.5C9 6 15 6 19 3.5M5 20.5C9 18 15 18 19 20.5M9 5.2V18.8M15 5.2V18.8", "M4 9a3 3 0 1 0 6 0a3 3 0 1 0-6 0M14 15a3 3 0 1 0 6 0a3 3 0 1 0-6 0M4 9C5 3.8 14 2.8 20.5 7M20 15C19 20.2 10 21.2 3.5 17", "M4 14a3 3 0 1 0 6 0a3 3 0 1 0-6 0M9.4 12.2C8 9 7 8 7.5 6C8.3 3 14.5 2.5 15.5 6.5C16.3 10 13 14 13 17.5C13 21 17 21.5 19 19", "M3.5 5C5.5 5 5.8 7 5.8 8V19M5.8 8C5.8 5 10.3 5 10.3 8V19M10.3 8C10.3 5 14.8 5 14.8 8V17C14.8 19.5 17 21 19.5 21M14.8 10C17 7.5 20.5 8.5 20 12C19.5 15.5 16 18.5 12.5 21", "M4 20H20M4 16H9.5C7 14 6 12 6 10C6 6.5 8.5 4 12 4C15.5 4 18 6.5 18 10C18 12 17 14 14.5 16H20", "M3.5 5C5.5 5 5.8 7 5.8 8V18M5.8 8C5.8 5 10.2 5 10.2 8V18M10.2 8C10.2 5 14.6 5 14.6 8V17C14.6 19.5 16 20 20.5 20M18 17.5L20.5 20L18 22.5", "M4 20L20 4M12 4H20V12M7 11L13 17", "M3.5 4.5C6 5 7 7 7 9V16M7 9C7 5 12 4 12 9V17C12 20 10.5 21.5 8.5 21.5M12 17C12 12.5 19 12 19 16.5C19 20.5 13 20.5 12 17", "M3 10.5L7 7L10 10.5L14 7L17 10.5L21 7M3 17L7 13.5L10 17L14 13.5L17 17L21 13.5", "M6 3C10 8 10 16 6 21M18 3C14 8 14 16 18 21M4.5 12H19.5"];
  return D;
});
