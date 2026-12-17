/*! 小测试 · 内容（中英文写在一起，改一处记得改另一处）
 *
 * 答题类：每题 4 个选项，每个选项对应两个结果；8 个结果在每道题里各出现一次，
 *   所以每个结果的机会是对等的（tests/play.test.mjs 会把 4096 种答法全部跑一遍来确认）。
 * 选项写法：["结果1 结果2", 中文, 英文]
 * 结果写法：{ e: 画面用的图形, zh: [名字, 一句话, 解释], en: [...], good: 合拍的, bad: 互相气死的 }
 * 全部仅供娱乐，不是心理测评。
 */
(function (root) {
  "use strict";
  var T = {};

  T.city = {
    style: "h", cover: "🐼",
    zh: ["你的灵魂老家在哪座城市", "灵魂老家"], en: ["Which city is your soul's hometown?", "Soul City"],
    r: {
      cd: { e: "🐼", good: "dl", bad: "sh", zh: ["成都", "天大的事，吃完这顿再说。", "你不是没有野心，是早就想明白了：日子不是用来赶的。别人急的时候你在找位子坐下，最后事情也没耽误。"], en: ["Chengdu", "Whatever it is, it can wait until after dinner.", "You do have ambition. You just worked out early that life isn't a race. While others rush, you find a seat — and somehow everything still gets done."] },
      cq: { e: "🌶️", good: "hrb", bad: "hz", zh: ["重庆", "路不好走？那就爬上去。", "你身上有股热气，说干就干，说翻脸也是真翻脸。你的人生没有平路，但每拐一个弯都有夜景。"], en: ["Chongqing", "No flat road? Then climb.", "You run hot. When you say go, you go; when you're done, you're done. Your life has no flat roads, but there's a night view around every bend."] },
      hz: { e: "🍵", good: "xa", bad: "cq", zh: ["杭州", "不争，但样样都要好看。", "你说话留三分，生气也留三分。别人以为你随和，其实你只是懒得解释自己的标准有多高。"], en: ["Hangzhou", "Never competing. Always with taste.", "You hold a little back when you talk, and when you're angry too. People think you're easygoing. You just can't be bothered to explain how high your standards are."] },
      sh: { e: "🍸", good: "cq", bad: "cd", zh: ["上海", "再累，也要体面地累。", "你把慌张藏得很好，出门永远是准备好的样子。你不信运气，信提前十分钟到。"], en: ["Shanghai", "Tired, but never untidy.", "You hide panic well and always leave the house looking ready. You don't believe in luck. You believe in being ten minutes early."] },
      dl: { e: "🏔️", good: "cd", bad: "sh", zh: ["大理", "不是逃跑，是换个地方活。", "你随时能离开，所以留下来的每一天都是真心的。有人说你不现实，可你比他们都清楚自己不要什么。"], en: ["Dali", "Not running away. Living elsewhere.", "You could leave any time, so every day you stay is sincere. People call you unrealistic, yet you know better than any of them what you don't want."] },
      hrb: { e: "❄️", good: "cq", bad: "hz", zh: ["哈尔滨", "外面零下二十，心里烧着炕。", "第一眼觉得你冷，坐下来三分钟就发现是误会。你对人好从不铺垫，直接把最厚的那件给了别人。"], en: ["Harbin", "Minus twenty outside, a fire within.", "You look cold at first glance. Three minutes at your table clears that up. You're kind without any preamble: you just hand over your warmest coat."] },
      xa: { e: "🏺", good: "hz", bad: "dl", zh: ["西安", "有些分量，不用说出口。", "你念旧，认死理，答应的事会记很多年。时髦的东西换了一轮又一轮，你还在，而且越看越耐看。"], en: ["Xi'an", "Some weight never needs saying.", "You're loyal to old things and stubborn about what's right, and you remember promises for years. Trends come and go. You stay, and you only look better."] },
      dh: { e: "🐫", good: "dl", bad: "cd", zh: ["敦煌", "走得很慢，去得很远。", "你能一个人待很久，不觉得苦。你心里有一座没给别人看过的洞窟，里面的颜色到现在都没褪。"], en: ["Dunhuang", "Walks slowly. Goes very far.", "You can be alone for a long time without minding. There's a painted cave inside you that nobody has seen, and its colours still haven't faded."] }
    },
    q: [
      { zh: "周六早上，什么安排都没有。", en: "Saturday morning. Nothing planned.", o: [["cd hz", "睡到自然醒，下楼喝口热的", "Sleep in, then go down for something hot"], ["cq sh", "去那家排很久队的店", "Go to that place with the long queue"], ["dl hrb", "手机一关，看山或者看雪", "Phone off. Mountains, or snow"], ["xa dh", "找一条很老的街走走", "Walk down a very old street"]] },
      { zh: "朋友最常怎么说你？", en: "What do friends say about you most?", o: [["cd dl", "“跟你待着特别放松”", "“It's so relaxing being with you”"], ["cq xa", "“你这人太犟了”", "“You are so stubborn”"], ["hz sh", "“你怎么什么都讲究”", "“You're particular about everything”"], ["hrb dh", "“看着冷，其实心很热”", "“Cold outside, warm inside”"]] },
      { zh: "心情很差的晚上。", en: "A really bad evening.", o: [["cd cq", "吃顿狠的，辣到流汗", "Eat something so spicy I sweat"], ["hz dh", "一个人走很远的路", "Walk a long way alone"], ["hrb xa", "叫上几个人，坐到半夜", "Call a few people, sit until midnight"], ["sh dl", "歌开很大声，谁也别理我", "Music loud. Nobody talk to me"]] },
      { zh: "选一种天气。", en: "Pick a kind of weather.", o: [["cq hz", "起雾的早晨", "A foggy morning"], ["hrb sh", "下大雪，街灯亮着", "Heavy snow, street lamps on"], ["dh dl", "太阳很好，风很干", "Bright sun, dry wind"], ["cd xa", "阴天，刚好不用打伞", "Overcast, no umbrella needed"]] },
      { zh: "你愿意为什么多花点钱？", en: "What's worth paying a little extra for?", o: [["hz dl", "一个能看见风景的位置", "A seat with a view"], ["cd xa", "一顿会记一年的饭", "A meal I'll remember all year"], ["cq dh", "一张说走就走的票", "A ticket for tonight"], ["sh hrb", "一件能穿十年的大衣", "A coat that lasts ten years"]] },
      { zh: "留一句话，给十年后的自己。", en: "One line for yourself in ten years.", o: [["cd hrb", "“别太累，好好吃饭。”", "“Don't wear yourself out. Eat well.”"], ["cq sh", "“你还是那么敢吗？”", "“Are you still that brave?”"], ["hz dl", "“找到安静的地方了吗？”", "“Did you find somewhere quiet?”"], ["xa dh", "“走过的路，都算数。”", "“Every road you took counted.”"]] }
    ]
  };

  T.ancient = {
    style: "v", cover: "🗡️",
    zh: ["你在古代是什么身份", "古代身份"], en: ["Who were you in ancient times?", "Past Role"],
    r: {
      mou: { e: "♟️", good: "xia", bad: "le", zh: ["谋士", "话不多，但局是你布的。", "你很少站在最前面，因为你知道真正定输赢的是后面三步。别人夸你冷静，其实你已经在脑子里吵完三轮了。"], en: ["The Strategist", "Few words. Your board.", "You rarely stand in front, because you know the game is decided three moves later. People praise your calm. In your head the argument already happened three times."] },
      xia: { e: "🗡️", good: "mou", bad: "shang", zh: ["侠客", "看不惯，就管了。", "你的原则很少，但一条都碰不得。麻烦总能找到你，因为全场只有你会站起来。"], en: ["The Wanderer", "Didn't like it. Did something.", "You have few rules, and none of them bend. Trouble always finds you, because you're the only one in the room who stands up."] },
      yi: { e: "🌿", good: "jiang", bad: "xia", zh: ["神医", "嘴上嫌你，手上救你。", "你最会看出别人哪里不对劲，也最受不了人不爱惜自己。所有人都来找你，却少有人问你累不累。"], en: ["The Healer", "Scolds you while saving you.", "You spot what's wrong with people before they do, and you can't stand it when they don't look after themselves. Everyone comes to you. Few ask if you're tired."] },
      shang: { e: "⚖️", good: "le", bad: "yin", zh: ["大商人", "天下事，都能坐下来谈。", "你一眼看得出什么值、什么不值，也包括人。有人说你精明，可你给朋友花钱从来不算账。"], en: ["The Merchant", "Everything can be discussed over tea.", "You can tell at a glance what's worth it and what isn't, people included. They call you shrewd, yet you never keep count with friends."] },
      shi: { e: "📜", good: "yin", bad: "shang", zh: ["史官", "你们尽管演，我都记着。", "你记性好得吓人，谁说过什么、哪天说的，你都有数。你不当面拆穿，但心里早就落了笔。"], en: ["The Chronicler", "Do go on. I'm writing it down.", "Your memory is alarming: who said what, and on which day. You won't call anyone out, but the entry is already made."] },
      le: { e: "🪕", good: "shang", bad: "mou", zh: ["乐师", "有你在，场子才算开始。", "你能让一屋子陌生人在半小时里变成熟人。可散场以后，你往往是最后一个走、也最安静的那个。"], en: ["The Musician", "The room starts when you arrive.", "Give you half an hour and a roomful of strangers become friends. Yet when it's over you're often the last to leave, and the quietest."] },
      jiang: { e: "🏮", good: "yi", bad: "le", zh: ["匠人", "差不多？差很多。", "你可以为一个没人会注意的细节重做三遍。慢是慢了点，但你做出来的东西，别人一摸就知道。"], en: ["The Artisan", "“Close enough”? Not close.", "You'll redo a detail three times even if no one will ever notice. It takes a while. But people know your work the moment they touch it."] },
      yin: { e: "🎣", good: "shi", bad: "shang", zh: ["隐士", "来过，玩过，先走了。", "你不是没能力，是看明白了不想玩。能把你请出来的，从来不是好处，只是某个人。"], en: ["The Hermit", "Came. Saw. Left early.", "It isn't that you can't. You saw how the game works and passed. What brings you back is never a reward. It's a person."] }
    },
    q: [
      { zh: "一觉醒来，你在古代。", en: "You wake up in ancient times.", o: [["mou shi", "先不出声，看看谁说了算", "Say nothing. See who's in charge"], ["shang jiang", "摸摸身上有什么能换钱", "Check what I can trade"], ["xia le", "出门，哪里热闹去哪里", "Go out, follow the noise"], ["yin yi", "先找个没人的地方待着", "Find somewhere with no people"]] },
      { zh: "路上有人在欺负人。", en: "Someone is being bullied in the street.", o: [["xia jiang", "直接上去拦", "Step in"], ["yi le", "先去看被欺负的人", "Go to the one who's hurt"], ["shi shang", "记下来，这笔账要算", "Note it down. There'll be a bill"], ["mou yin", "几句话，让对方自己走", "A few words, and they leave"]] },
      { zh: "皇帝要赏你一样东西。", en: "The emperor offers you one gift.", o: [["yin jiang", "一块地，谁也别来打扰", "Land, and no visitors"], ["xia shang", "一块通行天下的令牌", "A pass to go anywhere"], ["shi yi", "藏书阁的钥匙", "The key to the library"], ["mou le", "他身边的一个位置", "A seat beside him"]] },
      { zh: "你最受不了哪种人？", en: "Who can you not stand?", o: [["xia shi", "说话不算话的", "People who break their word"], ["jiang yi", "什么都糊弄的", "People who cut corners"], ["mou shang", "能赢却不动脑的", "People who could win but won't think"], ["le yin", "不懂还硬要评价的", "People who judge what they don't get"]] },
      { zh: "夜里睡不着。", en: "You can't sleep.", o: [["jiang mou", "起来把没做完的做完", "Get up and finish the thing"], ["xia yin", "喝一杯，看月亮", "Have a drink, watch the moon"], ["shi le", "写点什么，不给人看", "Write something nobody will read"], ["shang yi", "想明天的事，想到天亮", "Plan tomorrow until sunrise"]] },
      { zh: "后人提到你，只留一句。", en: "History gives you one line.", o: [["xia jiang", "“一生没低过头。”", "“Never once bowed.”"], ["mou yi", "“听他一句，少走十年。”", "“One word from them saved ten years.”"], ["le shang", "“有他在，桌上从不冷清。”", "“No table was ever quiet.”"], ["yin shi", "“后来，没人知道去了哪里。”", "“Nobody knows where they went.”"]] }
    ]
  };

  T.love = {
    style: "s", cover: "🌹",
    zh: ["你的恋爱是哪种剧本", "恋爱剧本"], en: ["What kind of love story are you in?", "Love Script"],
    r: {
      slow: { e: "🕯️", good: "team", bad: "storm", zh: ["慢热文艺片", "前半小时没台词，后面全是眼泪。", "你的喜欢没有开场音乐，别人常常到散场才发现你早就认真了。你给的不是惊喜，是每天都在。"], en: ["The Slow Burn", "No lines for half an hour, then tears.", "Your love has no opening music. People often realise only at the end that you'd been serious all along. You don't give surprises. You give every day."] },
      storm: { e: "🔥", good: "late", bad: "slow", zh: ["烈火爱情片", "要么不演，要么演到底。", "你喜欢一个人藏不住，也不想藏。你不怕受伤，怕的是回头看，发现自己那时候没尽兴。"], en: ["The Blaze", "All in, or not at all.", "You can't hide it when you like someone, and don't want to. Getting hurt doesn't scare you. Looking back and finding you held back does."] },
      comedy: { e: "🎭", good: "friend", bad: "secret", zh: ["欢喜冤家片", "嘴上拉黑，手上秒回。", "你表达喜欢的方式是抬杠。谁能接住你三个回合，谁就已经进了你心里，只是你死也不会承认。"], en: ["The Bickering Comedy", "“Blocked.” Replies in two seconds.", "Arguing is how you flirt. Anyone who lasts three rounds is already in your heart. You'll deny it to the grave."] },
      friend: { e: "🧩", good: "comedy", bad: "storm", zh: ["友达以上片", "所有人都看出来了，除了你俩。", "你的爱情总是从“我们就是朋友”开始。你要的不是心跳加速，是在一个人面前可以很丑、很懒、很真。"], en: ["More Than Friends", "Everyone knows, except you two.", "Your love stories start with “we're just friends.” You're not after a racing heart. You want one person you can be ugly, lazy and real with."] },
      late: { e: "⏳", good: "storm", bad: "team", zh: ["错过重逢片", "不是不爱，是总差五分钟。", "你的故事里总有一个时间不对的人。你嘴上说早就过去了，可某首歌一响，还是会停一下。"], en: ["The Near Miss", "Not unloved. Just five minutes late.", "There's always someone in your story who came at the wrong time. You say it's long over, but when a certain song plays, you still pause."] },
      secret: { e: "✉️", good: "slow", bad: "comedy", zh: ["暗恋长镜头", "演了一整部，对方不知道自己是主角。", "你把喜欢藏得太好，好到对方以为你只是人好。你写过很多没发出去的话，每一句都比发出去的真。"], en: ["The Unsent Letter", "A whole film. They don't know they're the lead.", "You hide it so well that they think you're just nice. You've written many messages you never sent, each truer than the ones you did."] },
      queen: { e: "👑", good: "team", bad: "late", zh: ["独立主角片", "爱情是彩蛋，不是主线。", "没有谁你也过得很好，所以你选谁，就是真的想选。你最不能忍的，是为了被爱把自己改小一号。"], en: ["The Lead Role", "Love is the bonus scene, not the plot.", "You're fine without anyone, so when you pick someone, you mean it. The one thing you won't do is shrink a size to be loved."] },
      team: { e: "🧭", good: "queen", bad: "storm", zh: ["并肩冒险片", "别只看我，一起看前面。", "你心动的瞬间，往往是对方认真做事的样子。对你来说最浪漫的话不是“我养你”，是“走，我陪你去”。"], en: ["The Adventure", "Don't look at me. Look ahead, together.", "You fall for people while they're busy doing something well. To you the most romantic line isn't “I'll take care of you.” It's “Come on, I'm going with you.”"] }
    },
    q: [
      { zh: "让你心动的，通常是哪一刻？", en: "What usually gets you?", o: [["slow secret", "对方记得我随口说的话", "They remember something I said in passing"], ["storm late", "一见面，空气就不太对", "The air changes the moment we meet"], ["comedy friend", "互怼半小时还没停", "Half an hour of teasing, still going"], ["queen team", "看到 ta 很认真地做事", "Watching them do something seriously"]] },
      { zh: "喜欢上一个人以后，你会？", en: "Once you like someone, you…", o: [["storm queen", "直接说", "Say it"], ["secret late", "把聊天记录翻十遍", "Reread the chat ten times"], ["team slow", "找各种理由一起做点事", "Find reasons to do things together"], ["comedy friend", "越喜欢，嘴越硬", "Act like I don't"]] },
      { zh: "第一次约会，去哪？", en: "First date. Where?", o: [["slow late", "散步，走到不想回家", "A walk neither of us wants to end"], ["storm team", "临时买票，去隔壁城市", "Last-minute tickets to the next city"], ["comedy queen", "比一场，输的人请客", "A contest. Loser pays"], ["friend secret", "老地方，点老样子", "The usual place, the usual order"]] },
      { zh: "吵架了。", en: "You had a fight.", o: [["late queen", "先冷几天再说", "Give it a few days"], ["storm comedy", "当场吵完，当场和好", "Fight now, make up now"], ["secret slow", "写了很长一段，又删掉", "Write a long message, delete it"], ["team friend", "坐下来，一条一条说", "Sit down and go through it"]] },
      { zh: "在感情里，你最怕？", en: "In love, what scares you most?", o: [["storm friend", "慢慢没话说", "Running out of things to say"], ["secret comedy", "到最后都没说出口", "Never having said it"], ["queen slow", "变得不像自己", "Not being myself any more"], ["late team", "人对了，时间不对", "Right person, wrong time"]] },
      { zh: "选一个大结局。", en: "Choose an ending.", o: [["slow friend", "厨房一盏灯，两副碗筷", "One kitchen light, two bowls"], ["late storm", "车站里，还好赶上了", "At the station, just in time"], ["queen secret", "各自发光，偶尔回头", "Each shining, sometimes looking back"], ["comedy team", "七老八十，还在斗嘴", "Eighty years old, still bickering"]] }
    ]
  };

  T.talent = {
    kind: "dig", note: { zh: "这是一种看自己的方式，不是诊断", en: "One way of looking at yourself, not a diagnosis" },
    style: "d", cover: "💎",
    zh: ["你的隐藏天赋是什么", "隐藏天赋"], en: ["What's your hidden talent?", "Hidden Talent"],
    r: {
      read: { e: "👂", good: "story", bad: "start", zh: ["听懂没说的话", "别人说“没事”，你知道有事。", "你能听见一句话里停顿的那半秒。它让你很会照顾人，也让你很容易累，因为你接收的比别人多一倍。"], en: ["Hearing the Unsaid", "They say “I'm fine.” You know.", "You hear the half-second pause inside a sentence. It makes you good at caring for people, and easily tired, because you take in twice as much."] },
      start: { e: "🔑", good: "finish", bad: "dig", zh: ["把事情开起来", "别人还在想，你已经推开门了。", "你不需要准备好才出发。很多事情最后能成，是因为你在谁都没把握的时候先走了第一步。"], en: ["Opening the Door", "They're still thinking. You're already in.", "You don't need to be ready to begin. Plenty of things worked out only because you took the first step while nobody was sure."] },
      finish: { e: "🧵", good: "start", bad: "story", zh: ["把事情收好", "最后那 10%，都是你做的。", "开头热闹的时候没人注意你，临近截止大家都在找你。你不抢功，但少了你，很多事会停在“差一点”。"], en: ["Finishing Things", "That last 10%? You.", "Nobody notices you during the exciting start. Near the deadline, everyone's looking for you. You don't claim credit, but without you a lot would stay “almost done.”"] },
      story: { e: "🎤", good: "read", bad: "finish", zh: ["一开口就有人听", "同一件事，你讲就是好听。", "你知道哪里该停、哪里该抖出来。别人讲的是经过，你讲的是画面，听完的人会忘了时间。"], en: ["Making People Listen", "Same story. Better when you tell it.", "You know where to pause and when to let it drop. Others report what happened. You show it, and people lose track of time."] },
      calm: { e: "🧊", good: "link", bad: "story", zh: ["越乱越稳", "全场都慌，你在找开关。", "出事的那一刻，你反而安静下来。你的害怕总是晚到，等事情全处理完了，你才一个人坐下来抖一会儿。"], en: ["Calm in Chaos", "Everyone panics. You look for the switch.", "The moment things go wrong, you go quiet. Your fear arrives late: only after it's all handled do you sit down alone and shake a little."] },
      taste: { e: "💎", good: "dig", bad: "start", zh: ["一眼看出好不好", "说不上哪里怪，但就是不对。", "你的眼睛比你的语言快。你挑剔不是为了为难谁，是你真的看得见别人看不见的那一点点。"], en: ["An Eye for It", "Can't say why. It's just off.", "Your eyes are faster than your words. You're not picky to be difficult. You really do see the small thing others miss."] },
      link: { e: "🧲", good: "calm", bad: "dig", zh: ["把对的人凑到一起", "“等等，你俩应该认识一下。”", "你脑子里有一张人的地图。你随手介绍的两个人，后来成了朋友、搭档，甚至一家人，而你自己早忘了。"], en: ["Connecting People", "“Wait, you two should meet.”", "There's a map of people in your head. Two you casually introduced became friends, partners, even family. You've long forgotten."] },
      dig: { e: "🔭", good: "taste", bad: "link", zh: ["一直问到底", "别人看完就走，你留下来翻背面。", "一个问题能让你睡不着。你看起来慢，其实是别人停在第二层，你已经挖到第五层，还嫌不够。"], en: ["Digging Deeper", "Others move on. You check the back.", "One question can keep you up all night. You look slow only because others stopped at level two, and you're at five, still not satisfied."] }
    }
  };

  T.animal = {
    style: "c", cover: "🦉",
    zh: ["深夜里，你是什么小动物", "深夜动物"], en: ["What animal are you at midnight?", "Night Animal"],
    r: {
      cat: { e: "🐈", good: "owl", bad: "rabbit", zh: ["猫", "别叫我，我自己会过来。", "你喜欢一个人的方式，是坐在离 ta 两米远的地方。谁能忍住不来抱你，谁就能得到你。"], en: ["Cat", "Don't call me. I'll come over.", "You show love by sitting two metres away. Whoever can resist picking you up gets to keep you."] },
      fox: { e: "🦊", good: "rabbit", bad: "owl", zh: ["狐狸", "看破了，顺便逗你一下。", "你反应太快，所以常常装慢。你跟谁都能聊，但真心话只在凌晨说，说完还要补一句“开玩笑的”。"], en: ["Fox", "Saw through it. Teased you anyway.", "You're so quick that you often pretend to be slow. You can chat with anyone, but the truth only comes out after midnight, followed by “just kidding.”"] },
      owl: { e: "🦉", good: "cat", bad: "fox", zh: ["猫头鹰", "白天在场，晚上才在线。", "你最好的想法都长在别人睡着以后。你话少，但全程都在看，谁变了、变了多少，你心里有一本账。"], en: ["Owl", "Present by day. Online by night.", "Your best ideas grow after everyone's asleep. You say little but watch everything: who changed, and by how much."] },
      whale: { e: "🐋", good: "deer", bad: "rabbit", zh: ["鲸", "不是消失，是潜下去了。", "你会突然不见几天，再若无其事地浮上来。你的难过很安静，安静到别人以为海面一直是平的。"], en: ["Whale", "Not gone. Just diving.", "You vanish for days, then surface as if nothing happened. Your sadness is so quiet that people think the sea is always calm."] },
      deer: { e: "🦌", good: "whale", bad: "fox", zh: ["鹿", "听见一点动静，就醒了。", "你对语气特别敏感，一个句号都能想半天。别人说你胆小，可你每次受惊之后，还是会回到同一片林子。"], en: ["Deer", "One small sound and you're awake.", "You're sensitive to tone. A single full stop can occupy you for hours. They call you timid, yet after every scare you return to the same woods."] },
      wolf: { e: "🐺", good: "moth", bad: "cat", zh: ["狼", "朋友不多，够用。", "你认人很慢，认下了就是一辈子。你不解释，也不求和，但谁动了你的人，你会连夜出门。"], en: ["Wolf", "Few friends. Enough.", "You take a long time to accept someone, then it's for life. You don't explain and you don't beg, but if someone hurts your people, you're out the door that night."] },
      rabbit: { e: "🐇", good: "fox", bad: "cat", zh: ["兔子", "睡不着，谁陪我说说话！", "你的快乐来得很快，委屈也来得很快。你看着软，其实很会跑，真让你伤心的地方，你不会去第二次。"], en: ["Rabbit", "Can't sleep! Somebody talk to me!", "Joy comes to you quickly, and so does hurt. You look soft, but you run fast. A place that truly hurt you never gets a second visit."] },
      moth: { e: "🦋", good: "wolf", bad: "owl", zh: ["夜蝶", "明知道是火，也想看看。", "你会被很亮的人和事吸引，然后一头扎进去。你受过的伤不少，但让你再选一次，你还是会飞过去。"], en: ["Night Moth", "Knows it's fire. Still curious.", "Bright people and bright things pull you in, and you go headfirst. You've been burned more than once. Given the choice again, you'd still fly."] }
    },
    q: [
      { zh: "晚上十二点，你通常在？", en: "Midnight. You're usually…", o: [["owl wolf", "终于清醒了", "Finally awake"], ["whale deer", "躺着，脑子里在开会", "Lying down, meeting in my head"], ["fox moth", "说好要睡，又刷了一小时", "“Sleeping now.” One more hour"], ["cat rabbit", "睡了，或者假装睡了", "Asleep. Or pretending"]] },
      { zh: "群消息 99+。", en: "99+ messages in the group chat.", o: [["whale cat", "不看", "Not reading that"], ["owl deer", "全看了，没说话", "Read it all. Said nothing"], ["fox rabbit", "插一句，把话题带跑", "One line, and the topic derails"], ["wolf moth", "只回那一个人", "Reply to one person only"]] },
      { zh: "有人突然对你很好。", en: "Someone is suddenly very nice to you.", o: [["fox owl", "先想想 ta 要什么", "What do they want?"], ["deer cat", "有点想躲", "I want to hide a little"], ["wolf whale", "记住，以后加倍还", "Remember it. Pay it back double"], ["rabbit moth", "开心一整天", "Happy all day"]] },
      { zh: "突然下雨了，你躲在哪？", en: "Sudden rain. Where do you go?", o: [["rabbit fox", "便利店，顺便买点吃的", "A corner shop, and get a snack"], ["owl whale", "书店最里面那一排", "The last row of a bookshop"], ["wolf moth", "不躲，淋一会儿", "Nowhere. Let it rain"], ["cat deer", "屋檐下，看雨", "Under the eaves, watching"]] },
      { zh: "你的脾气更像？", en: "Your temper is more like…", o: [["whale wolf", "攒很久，然后直接走", "Saved up for ages, then I leave"], ["rabbit cat", "当场炸，十分钟就忘", "Explodes, forgotten in ten minutes"], ["fox owl", "笑着把话说重", "Harsh words with a smile"], ["deer moth", "不吵，只是话越来越少", "No fight, just fewer and fewer words"]] },
      { zh: "你想要哪种陪伴？", en: "What kind of company do you want?", o: [["cat owl", "同一个房间，各做各的", "Same room, separate things"], ["wolf deer", "一个人就够，但要一直在", "Just one person, but always there"], ["fox rabbit", "随时有人陪我疯", "Someone to be silly with any time"], ["whale moth", "懂我就行，不用天天联系", "Understand me. No need to text daily"]] }
    ]
  };

  T.work = {
    style: "x", cover: "🧯",
    zh: ["你是哪种打工人", "打工人"], en: ["What kind of office creature are you?", "Office Type"],
    r: {
      tea: { e: "☕", good: "turtle", bad: "bell", zh: ["带薪喝水王", "不是在接水，就是在去接水的路上。", "你的工位是中转站，茶水间才是主场。公司真正的消息都从你这儿过，包括谁要走、谁在谈恋爱。"], en: ["Hydration Champion", "At the kettle, or on the way to it.", "Your desk is a layover. The kitchen is home. All the real news passes through you, including who's leaving and who's dating."] },
      ninja: { e: "🥷", good: "clip", bad: "actor", zh: ["隐身高手", "活干完了，人没被看见。", "分锅的时候找不到你，分活的时候也差点忘了你。等你哪天请假，大家才发现系统停了。"], en: ["The Ninja", "Work done. Nobody saw you.", "Nobody finds you when blame is handed out, and they nearly forget you when work is. Then you take one day off and everything stops."] },
      fire: { e: "🧯", good: "clip", bad: "turtle", zh: ["救火队长", "别人的意外，是你的日常。", "你嘴上说“最后一次”，这句话今年说了四十次。你最大的问题不是忙，是大家发现你真的能搞定。"], en: ["Fire Chief", "Their emergency. Your Tuesday.", "“This is the last time,” you say, for the fortieth time this year. Your real problem isn't being busy. It's that people found out you can fix things."] },
      turtle: { e: "🐢", good: "tea", bad: "bell", zh: ["不急星人", "再等等，需求会自己消失。", "你发现了职场最大的秘密：一半的急事，放到明天就不急了。你不是拖延，是在帮公司筛选需求。"], en: ["No-Rush Resident", "Wait. The request will cancel itself.", "You discovered the great secret of office life: half of what's urgent isn't by tomorrow. It isn't procrastination. It's filtering."] },
      actor: { e: "🎭", good: "bell", bad: "ninja", zh: ["会议影帝", "眉头一皱，全场以为你在思考。", "你的点头有节奏，“对，没错”有层次。其实你在想晚上吃什么，但你的总结永远最像那么回事。"], en: ["Best Actor, Meetings", "One frown, and they think you're thinking.", "Your nods have rhythm and your “absolutely” has layers. You're deciding on dinner. Somehow your summary still sounds the best."] },
      bell: { e: "🔔", good: "actor", bad: "turtle", zh: ["秒回体质", "手机一震，心也一震。", "你回消息的速度，让人怀疑你没有生活。洗澡都带着手机的你，其实只是怕别人等。"], en: ["Instant Replier", "Phone buzzes. Heart buzzes.", "You reply so fast that people doubt you have a life. You take your phone to the shower, only because you hate to keep anyone waiting."] },
      boss: { e: "🧳", good: "tea", bad: "fire", zh: ["心里已离职", "辞职信写好三版，今天照常打卡。", "你的身体在开会，灵魂在海边。奇怪的是，自从心里离职以后，你的工作反而做得更好了。"], en: ["Resigned at Heart", "Three drafts of the letter. Still clocked in.", "Your body is in the meeting. Your soul is at the beach. Strangely, you've been better at the job ever since you quit in your head."] },
      clip: { e: "📎", good: "fire", bad: "boss", zh: ["全组说明书", "“这个在哪？”“我发过你三次了。”", "文件在哪、谁答应过什么、上次怎么定的，全在你那儿。你不是爱管，是怕你不管就真没人管了。"], en: ["The Team Manual", "“Where's that file?” “Sent it. Thrice.”", "Where things are, who promised what, what was decided last time: it's all with you. You don't love being in charge. You're afraid nobody else will be."] }
    },
    q: [
      { zh: "早上九点。", en: "9 a.m.", o: [["tea turtle", "先去接杯水", "Water first"], ["bell fire", "已经回了十二条消息", "Already answered twelve messages"], ["boss ninja", "人到了，魂没到", "Body's here. Soul isn't"], ["actor clip", "“早！”然后打开三个文档", "“Morning!” Opens three documents"]] },
      { zh: "老板说：“简单改一下。”", en: "Boss: “Just a small change.”", o: [["clip boss", "好的。（已截图）", "Sure. (Screenshot taken)"], ["actor bell", "好的！（没听懂）", "Sure! (No idea)"], ["turtle ninja", "先放着，明天会变卦", "Leave it. He'll change his mind"], ["tea fire", "喝口水，回来救场", "Sip of water, then save the day"]] },
      { zh: "开会的时候，你在？", en: "In meetings, you're…", o: [["actor ninja", "稳定地点头", "Nodding at a steady rate"], ["tea boss", "想晚上吃什么", "Thinking about dinner"], ["fire clip", "边开会边把活干了", "Getting the work done meanwhile"], ["bell turtle", "“这个我会后同步”", "“I'll follow up after this”"]] },
      { zh: "群里 @所有人。", en: "The group chat says @everyone.", o: [["bell actor", "秒回“收到”", "“Got it!” in one second"], ["ninja turtle", "等第七个人回了再回", "Wait for the seventh reply"], ["tea boss", "看一眼，去买咖啡", "Glance. Go and get coffee"], ["fire clip", "出事了吧，我来", "Something broke. I'll take it"]] },
      { zh: "下班前五分钟，来活了。", en: "Five minutes before you leave: new task.", o: [["ninja tea", "电脑已经关了（没有）", "My laptop's off (it isn't)"], ["fire bell", "行，来吧", "Fine. Go on"], ["turtle boss", "明天的事明天说", "That's tomorrow's problem"], ["actor clip", "“我帮你问问谁能做”", "“Let me see who can help”"]] },
      { zh: "年终总结的第一句。", en: "First line of your annual review.", o: [["clip bell", "“附件共 47 个，请查收。”", "“Please find 47 attachments.”"], ["actor boss", "“感谢平台，感谢团队。”", "“Grateful for this journey.”"], ["ninja fire", "“有些事没说，但做了。”", "“I did things. I didn't mention them.”"], ["turtle tea", "“稳定，就是进步。”", "“Stability is progress.”"]] }
    ]
  };

  /* ---------- 不用答题，直接玩 ---------- */
  T.ten = {
    kind: "ten", zh: ["你的十秒有多长", "十秒"], en: ["How long is your ten seconds?", "Ten Seconds"],
    r: {
      rush: { zh: ["住在未来的人", "十秒还没到，你已经出发了。", "你心里的钟走得比墙上的快。等电梯、等回复、等人想清楚，对你来说都格外漫长。"], en: ["Living Ahead", "Not ten yet. You'd already left.", "The clock inside you runs faster than the one on the wall. Waiting for lifts, replies, or people to decide takes forever."] },
      early: { zh: ["提前半步的人", "总比时间早到一点点。", "你的节奏略快，但没有慌。你大概是那种说好七点见，六点五十已经在楼下的人。"], en: ["Half a Step Early", "Always arriving just before time.", "Slightly fast, never panicked. You're probably the one who says seven and is downstairs at ten to."] },
      exact: { zh: ["身体里有钟的人", "你和时间，几乎是同步的。", "误差不到零点七秒。没有钟、没有数字，你靠感觉停在了这里，这一下挺难的。"], en: ["A Clock Inside", "You and time, nearly in sync.", "Within 0.7 seconds. No clock, no numbers, only feeling. That's harder than it looks."] },
      late: { zh: ["慢半拍的人", "多给了世界一两秒。", "你等得起。热闹散了你还在原地想刚才那句话，别人嫌你慢，其实你只是没漏掉。"], en: ["Half a Beat Behind", "You gave the world an extra second or two.", "You can wait. When the noise is gone you're still thinking about that one sentence. You're not slow. You just didn't miss it."] },
      slow: { zh: ["时间在你这里很便宜", "十秒过去很久了，你还没舍得停。", "你在里面待得太舒服，忘了出来。能这样走神的人，心里多半有一个很大的房间。"], en: ["Rich in Time", "Ten passed long ago. You stayed.", "You were so comfortable in there that you forgot to come out. People who can drift like that usually have a very large room inside."] }
    }
  };
  T.dusk = {
    kind: "dusk", zh: ["你的天，几点黑", "天黑"], en: ["When does your night begin?", "Nightfall"],
    r: {
      a: { zh: ["早早点灯的人", "太阳还没落下去，你就说是夜了。", "你对“要结束了”特别敏感。一段关系、一场聚会，别人还在兴头上，你已经感觉到它在变凉。"], en: ["First to Light the Lamp", "The sun was still up, and you called it night.", "You sense endings early. At a party, in a relationship, while others are still enjoying it, you already feel it cooling."] },
      b: { zh: ["喜欢蓝调时刻的人", "最后一点金色没了，你才松口。", "你把夜的开始，放在了颜色换掉的那一刻。你不赶，也不拖，什么时候该翻篇，你心里有数。"], en: ["Blue Hour Person", "You waited for the last gold to go.", "You put the start of night exactly where the colour turns. You don't rush or linger. You know when to turn the page."] },
      m: { zh: ["和路灯同时的人", "路灯亮起来的那一下，你也说：天黑了。", "你说天黑的时候，正好是户外需要开灯的时候。你不抢跑，也不硬撑，该收工就收工，该回家就回家。"], en: ["In Step with the Streetlights", "The streetlights came on, and you said: night.", "You called it night right when outdoor light starts to be needed. You don't jump ahead or hold out. When it's time to wrap up, you do."] },
      c: { zh: ["舍不得天黑的人", "路灯早亮了，星星也出来了，你才肯说天黑。", "你总能在快看不见的地方再找出一点光。别人觉得没希望的事，到你这里还能多撑一会儿。"], en: ["Not Ready for Dark", "Streetlights on, stars out, and only then did you call it night.", "You can always find a bit more light where it's almost gone. What others call hopeless lasts a little longer with you."] },
      d: { zh: ["眼里一直有傍晚的人", "别人的深夜，是你的黄昏。", "几乎没有光了，你还是没说它是夜。你不是看不见黑，是不肯先认输。"], en: ["Always Dusk in There", "Their midnight is your evening.", "There was almost no light left, and you still wouldn't call it night. You do see the dark. You just won't concede first."] }
    }
  };
  T.stroke = {
    kind: "stroke", zh: ["随手画一笔", "一笔"], en: ["Draw one line", "One Line"],
    r: {
      dot: { zh: ["一个点", "话还没开始，你已经说完了。", "给你一整张纸，你只用了一点点。你不喜欢解释，懂的人一眼就懂，不懂的你也不追。"], en: ["A Dot", "Finished before it began.", "You had a whole page and used a speck of it. You don't like explaining. Those who get it, get it. You don't chase the rest."] },
      circle: { zh: ["一个圆", "绕了一圈，还是回到这里。", "你的终点紧挨着起点。你做事要有头有尾，没收住的关系、没讲完的话，会在你心里一直亮着灯。"], en: ["A Circle", "All the way round, back to here.", "You ended right beside where you began. You like things closed. An unfinished talk or an open goodbye keeps a light on in your mind."] },
      straight: { zh: ["一条直线", "想清楚了，就不拐弯。", "两点之间你没有犹豫。有人会觉得你太直接，但跟你相处最省力，因为你说的就是你想的。"], en: ["A Straight Line", "Mind made up. No detours.", "No hesitation between the two points. Some find you blunt, but you're the easiest person to be around: what you say is what you mean."] },
      zigzag: { zh: ["一道闪电", "每次以为你要停，你又转了。", "你的线一直在变方向，而且每一下都很干脆。你脑子里同时开着好几扇门，无聊对你来说比累更可怕。"], en: ["Lightning", "Just when it seemed to stop, you turned.", "Your line kept changing direction, sharply every time. You've got several doors open in your head at once. Boredom scares you more than being tired."] },
      knot: { zh: ["一团线", "越画越多，越想越深。", "你在原地绕了很多圈。别人看是乱，你自己知道每一圈都在想同一件事，只是还没找到线头。"], en: ["A Tangle", "The more you drew, the deeper you went.", "You circled the same place many times. It looks messy to others. You know each loop was about one thing, and you haven't found the loose end yet."] },
      up: { zh: ["一条上坡", "收笔的地方，比开头高。", "你没有画直线，但整条线在往上走。你会抱怨、会绕路，可回头看，你一直在往高处去。"], en: ["An Uphill Line", "You ended higher than you began.", "It isn't straight, but the whole line climbs. You complain and take detours, yet looking back, you were going up the entire time."] },
      down: { zh: ["一条下坡", "慢慢往下，是在找地方落脚。", "你的线一路沉下来，没有突然断掉。最近的你更想落地，而不是再往上够什么。这不是没劲，是想踏实。"], en: ["A Line Coming Down", "Going down slowly, looking for ground.", "Your line sank all the way without breaking. Lately you'd rather land than reach for more. That isn't giving up. It's wanting solid ground."] },
      spiral: { zh: ["一个旋涡", "一圈套一圈，一直朝同一个方向。", "你的线始终往同一边转，没有回头。你认准一件事会一层一层钻进去，别人喊你，你要过一会儿才听见。"], en: ["A Spiral", "Ring inside ring, always turning the same way.", "Your line kept turning one way and never doubled back. Once something has you, you go in layer by layer. When someone calls, it takes you a moment to hear."] },
      arc: { zh: ["一道弧", "只弯了一次，弯得很完整。", "你的线只朝一边弯，没有来回。你不爱硬碰硬，绕一下就过去了，而且绕得挺好看。"], en: ["An Arc", "One bend, and a complete one.", "Your line curved one way only, with no back and forth. You'd rather go around than collide, and you make the detour look good."] },
      wave: { zh: ["一道波浪", "不往上，也不往下，就这么过去了。", "你的线有起有落，最后回到差不多的高度。你的情绪不小，但你很会带着它继续走，别人常常看不出来。"], en: ["A Wave", "Not up, not down. Just through.", "Your line rose and fell, then came back to about where it started. You feel plenty, and you're good at carrying it along. People often can't tell."] }
    }
  };

  T.ennea = {
    style: "e", cover: "·", kind: "scale", report: "type",
    zh: ["九型人格：你是几号", "九型人格"], en: ["Enneagram: which type are you?", "Enneagram"],
    note: {"zh": "九型人格是一种认识自己的方式，不是心理诊断。36 题，约 3 分钟。", "en": "The Enneagram is one way of looking at yourself, not a diagnosis. 36 statements, about 3 minutes."},
    items: [
      ["t1", "事情没做对，我心里会一直惦记。", "When something isn't done right, it stays on my mind."],
      ["t5", "我需要很多独处的时间来恢复。", "I need a lot of time alone to recharge."],
      ["t8", "我不喜欢被人控制。", "I don't like being controlled by anyone."],
      ["t2", "别人需要我的时候，我觉得自己很重要。", "I feel I matter most when someone needs me."],
      ["t7", "我总在期待下一件好玩的事。", "I'm always looking forward to the next fun thing."],
      ["t4", "我常觉得自己和别人不太一样。", "I often feel I'm different from other people."],
      ["t9", "我不喜欢冲突，能让就让一点。", "I dislike conflict and will give way if I can."],
      ["t3", "我喜欢有目标，并且把它拿下。", "I like having a goal and reaching it."],
      ["t6", "做决定前，我会先想可能出什么问题。", "Before deciding, I think about what could go wrong."],
      ["t6", "我需要确定身边的人靠得住。", "I need to know the people around me can be relied on."],
      ["t3", "我在意自己在别人眼里是不是优秀。", "I care about whether others see me as capable."],
      ["t9", "我很容易理解每个人的立场。", "I find it easy to see everyone's point of view."],
      ["t4", "我的情绪很深，也愿意待在里面。", "My feelings run deep, and I'm willing to stay with them."],
      ["t1", "看到不合理的地方，我很难装作没看见。", "I find it hard to ignore things that aren't fair or correct."],
      ["t7", "被限制住的感觉，让我很难受。", "Feeling restricted is very hard for me."],
      ["t2", "我常常先照顾别人，再想到自己。", "I often take care of others before I think of myself."],
      ["t8", "有话我会直接说，不怕起冲突。", "I say things directly and I'm not afraid of conflict."],
      ["t5", "行动之前，我想先把事情弄明白。", "I want to understand something fully before I act."],
      ["t4", "比起合群，我更想做真实的自己。", "I'd rather be true to myself than fit in."],
      ["t8", "看到有人被欺负，我会站出来。", "When I see someone being pushed around, I step in."],
      ["t2", "我很容易察觉身边的人需要什么。", "I quickly sense what the people around me need."],
      ["t6", "一旦认定一个人或一件事，我会很忠诚。", "Once I commit to a person or a cause, I'm very loyal."],
      ["t9", "为了气氛和谐，我有时会把自己的想法放一放。", "To keep the peace, I sometimes set my own wishes aside."],
      ["t1", "我对自己的要求，比别人对我的高。", "I hold myself to a higher standard than others do."],
      ["t5", "别人靠得太近，我会想退后一步。", "When people get too close, I want to step back."],
      ["t7", "心情不好时，我会找点开心的事转移。", "When I feel down, I look for something cheerful to do."],
      ["t3", "闲下来没有产出，我会不踏实。", "I feel uneasy when I'm not getting anything done."],
      ["t9", "做决定对我来说不容易，我常常随大家。", "Deciding is hard for me, so I often go along with others."],
      ["t2", "开口请别人帮忙，对我来说比帮别人难。", "Asking for help is harder for me than giving it."],
      ["t5", "我的时间和精力有限，我会小心地分配。", "My time and energy feel limited, so I guard them carefully."],
      ["t7", "同时有好几个计划，会让我很兴奋。", "Having several plans going at once excites me."],
      ["t3", "我能很快调整自己，表现出场合需要的样子。", "I can quickly become what the occasion calls for."],
      ["t8", "比起被人喜欢，我更在意被人尊重。", "I'd rather be respected than liked."],
      ["t1", "我心里有个声音，常提醒我哪里还能更好。", "A voice inside me keeps pointing out what could be better."],
      ["t6", "我会反复确认，才敢相信一件事或一个人。", "I double-check before I trust a plan or a person."],
      ["t4", "我常常想念那些已经失去、或还没得到的东西。", "I often long for what is missing or lost."],
    ],
    r: {
      t1: {"zh": ["1 号 · 完美者", "想把事情做对。", "你心里有一把尺，对自己尤其严格。你可靠、认真、有原则，身边的人因为你而更安心。一个温柔的提醒：做到八分，也已经很好。"], "en": ["Type 1 · The Reformer", "Wants to get things right.", "You carry a clear sense of right and wrong, and you are hardest on yourself. You're reliable, careful and principled, and people feel safer with you around. A gentle note: eighty percent is already very good."], "more": {"zh": ["做对的事，活得正直。", "自己不够好，或者做错事。", "理智、公正、有原则，能把事情做得又好又稳。", "会变得挑剔、紧绷，容易自责；再累一点，会情绪化，觉得没人懂自己（这时有点像 4 号）。", "学一点 7 号的轻松：允许自己玩，不完美也可以快乐。"], "en": ["To do what is right and live with integrity.", "Being bad, or getting things wrong.", "Reasonable, fair and principled; you do things well and steadily.", "You turn critical and tense and blame yourself; when worn out you get moody and feel misunderstood (a little like a Four).", "Borrow some of the Seven's lightness: let yourself play. You can be happy without being perfect."]}},
      t2: {"zh": ["2 号 · 助人者", "想被需要，也想被爱。", "你最先看见别人的需要，给起温暖来毫不费力。被你照顾过的人，都会记得。一个温柔的提醒：你自己的需要，也值得被说出来。"], "en": ["Type 2 · The Helper", "Wants to be needed, and loved.", "You're the first to notice what others need, and warmth comes easily to you. People remember being cared for by you. A gentle note: your own needs deserve to be spoken too."], "more": {"zh": ["被爱，并且觉得自己值得被爱。", "不被需要，不被爱。", "温暖、体贴，真心为别人着想。", "付出没被看见时会委屈；压得久了，会变得强硬、想掌控（这时有点像 8 号）。", "学一点 4 号：先看见自己的感受，把自己的需要也说出来。"], "en": ["To be loved, and to feel worthy of love.", "Being unneeded and unloved.", "Warm, thoughtful and sincerely caring.", "You feel hurt when your giving goes unseen; under long pressure you turn forceful and controlling (a little like an Eight).", "Borrow from the Four: notice your own feelings first, and say what you need."]}},
      t3: {"zh": ["3 号 · 成就者", "想做成事，也想被看见。", "你有目标感，行动快，很会把事情拿下。你身上有一种让人相信“能成”的能量。一个温柔的提醒：什么都不做的时候，你也一样有价值。"], "en": ["Type 3 · The Achiever", "Wants to succeed, and be seen.", "You're driven, quick to act, and good at getting things done. You make people believe it can work. A gentle note: you're just as worthy when you're doing nothing at all."], "more": {"zh": ["有价值，被认可。", "没有价值，一事无成。", "自信、高效，能带着大家往前走。", "太累时会突然提不起劲，只想躲开（这时有点像 9 号）。", "学一点 6 号：不只为了赢，也为了身边的人；不确定的时候，可以说出来。"], "en": ["To feel valuable and recognised.", "Being worthless, achieving nothing.", "Confident and efficient; you carry people forward.", "When exhausted you suddenly lose drive and want to hide (a little like a Nine).", "Borrow from the Six: work for the people around you, not only to win, and say so when you're unsure."]}},
      t4: {"zh": ["4 号 · 自我者", "想做独一无二的自己。", "你的感受很深，对美和真实特别敏感，能看见别人忽略的细腻。一个温柔的提醒：平凡的日子里，也藏着属于你的那一份。"], "en": ["Type 4 · The Individualist", "Wants to be truly themselves.", "Your feelings run deep, and you're sensitive to beauty and to what is real. You notice the subtle things others miss. A gentle note: ordinary days hold something for you too."], "more": {"zh": ["找到自己，活得真实。", "没有自我，平凡得没有意义。", "有创造力、敏感、真诚，能把感受变成作品。", "会过度在意别人的认可，甚至去讨好（这时有点像 2 号）。", "学一点 1 号：把感受落成行动和规律，一点点做出来。"], "en": ["To find yourself and live authentically.", "Having no identity or significance.", "Creative, sensitive and sincere; you turn feeling into something made.", "You lean too hard on others' approval and may try to please (a little like a Two).", "Borrow from the One: turn feelings into action and routine, a little at a time."]}},
      t5: {"zh": ["5 号 · 观察者", "想先弄明白，再靠近。", "你喜欢安静地观察和思考，脑子里装着一整个世界，见解常常比别人深一层。一个温柔的提醒：不用等到完全准备好，也可以先走出来。"], "en": ["Type 5 · The Observer", "Wants to understand first.", "You like to watch and think quietly, with a whole world in your head, and your insights often go a layer deeper. A gentle note: you can step out before you feel fully ready."], "more": {"zh": ["有能力，把世界弄明白。", "无能为力，或者被掏空。", "洞察深、冷静，有自己独到的见解。", "会变得分散、停不下来，到处找新鲜的东西（这时有点像 7 号）。", "学一点 8 号：相信自己的力量，走出来，动手去做。"], "en": ["To be capable and to understand the world.", "Being helpless or drained.", "Insightful and calm, with a view that is truly your own.", "You become scattered and restless, chasing new things (a little like a Seven).", "Borrow from the Eight: trust your strength, step out and act."]}},
      t6: {"zh": ["6 号 · 忠诚者", "想要安心，和靠得住的人。", "你想得周全，能提前看到风险，对认定的人特别忠诚。有你在，大家心里有底。一个温柔的提醒：你比自己以为的更有力量。"], "en": ["Type 6 · The Loyalist", "Wants safety, and people to trust.", "You think things through, spot risks early, and stay loyal to the people you choose. With you around, everyone feels steadier. A gentle note: you're stronger than you think."], "more": {"zh": ["安全，有人可以依靠。", "没有支持，没有方向。", "可靠、负责、有担当，是大家的定心丸。", "会拼命表现、忙着证明自己（这时有点像 3 号）。", "学一点 9 号：让自己松下来，相信事情会慢慢变好。"], "en": ["To be safe and have people to rely on.", "Being without support or guidance.", "Reliable, responsible and steady; people lean on you.", "You overwork to prove yourself (a little like a Three).", "Borrow from the Nine: let yourself relax and trust that things will work out."]}},
      t7: {"zh": ["7 号 · 活跃者", "想要自由，和下一件好玩的事。", "你点子多、热情高，总能把气氛带起来，让人相信生活可以很有趣。一个温柔的提醒：在一件事里多留一会儿，会尝到更深的甜。"], "en": ["Type 7 · The Enthusiast", "Wants freedom, and the next fun thing.", "You're full of ideas and energy, you lift the mood, and you make life look like fun. A gentle note: staying a little longer with one thing brings a deeper kind of joy."], "more": {"zh": ["自由、快乐、满足。", "被困住，被剥夺，陷在难受里出不来。", "乐观、有创意，能把气氛带起来。", "会变得挑剔、较真，看什么都不顺眼（这时有点像 1 号）。", "学一点 5 号：安静下来，在一件事里待得深一点。"], "en": ["To be free, happy and satisfied.", "Being trapped, deprived, or stuck in pain.", "Optimistic and inventive; you lift every room.", "You turn critical and nit-picking (a little like a One).", "Borrow from the Five: get quiet and stay deeper with one thing."]}},
      t8: {"zh": ["8 号 · 领导者", "想自己做主，也想保护人。", "你直接、有力量，敢说也敢扛。你在意的人，会被你护在身后。一个温柔的提醒：偶尔露出柔软，别人会更靠近你。"], "en": ["Type 8 · The Challenger", "Wants to be in charge, and to protect.", "You're direct and strong, willing to speak up and to carry the weight. The people you care about stand safely behind you. A gentle note: showing your soft side now and then brings people closer."], "more": {"zh": ["自己做主，保护自己和在意的人。", "被人控制，被人伤害。", "果断、有担当，会站出来保护弱小。", "会退回自己的世界，不想见人（这时有点像 5 号）。", "学一点 2 号：把力量用来照顾人，也让别人看见你的柔软。"], "en": ["To be in charge of your own life and protect those you love.", "Being controlled or harmed.", "Decisive and responsible; you stand up for the weak.", "You withdraw into your own world and avoid people (a little like a Five).", "Borrow from the Two: use your strength to care, and let your softness show."]}},
      t9: {"zh": ["9 号 · 和平者", "想要内外都平静。", "你温和、包容，能让不同的人都觉得舒服。你在的地方，气氛会松下来。一个温柔的提醒：你的想法也很重要，值得被听见。"], "en": ["Type 9 · The Peacemaker", "Wants peace, inside and out.", "You're gentle and accepting, and you make very different people feel at ease. Rooms relax when you're in them. A gentle note: what you think matters, and deserves to be heard."], "more": {"zh": ["内心平静，大家和睦。", "失去连接，起冲突。", "包容、稳定，让身边的人安心。", "会变得焦虑、想得太多（这时有点像 6 号）。", "学一点 3 号：把自己的目标摆出来，然后动手去做。"], "en": ["Peace of mind and harmony with others.", "Loss of connection, and conflict.", "Accepting and steady; people feel at ease near you.", "You become anxious and overthink (a little like a Six).", "Borrow from the Three: name your own goal, then act on it."]}},
    }
  };

  T.chakra = {
    style: "k", cover: "·", kind: "scale", report: "level",
    zh: ["你现在最亮的是哪个脉轮", "脉轮"], en: ["Which chakra shines brightest right now?", "Chakra"],
    note: {"zh": "脉轮来自印度的古老传统，是一种看自己的方式，不是医学。21 题，约 2 分钟。", "en": "Chakras come from an old Indian tradition. They are a way of looking at yourself, not medicine. 21 statements, about 2 minutes."},
    items: [
      ["root", "最近我觉得踏实、有安全感。", "Lately I feel grounded and safe."],
      ["sacral", "我最近能享受好吃的、好玩的。", "Lately I can enjoy good food and good fun."],
      ["solar", "我相信自己能把事情做成。", "I trust myself to get things done."],
      ["heart", "我能自然地表达关心和喜欢。", "I can show care and affection easily."],
      ["throat", "我能说出自己真实的想法。", "I can say what I really think."],
      ["eye", "我相信自己的直觉。", "I trust my intuition."],
      ["crown", "我觉得生活是有意义的。", "I feel my life has meaning."],
      ["heart", "别人对我的好，我接得住。", "I can receive kindness from others."],
      ["throat", "别人能明白我想表达的意思。", "People understand what I mean."],
      ["eye", "我能看清一件事的全貌。", "I can see the whole picture of a situation."],
      ["crown", "我常对一些事心怀感激。", "I often feel grateful."],
      ["root", "吃、睡、住这些基本的生活，让我安心。", "The basics of my life, like food, sleep and home, feel secure."],
      ["sacral", "我有想创作或尝试新东西的冲动。", "I feel an urge to create or try something new."],
      ["solar", "我能为自己做决定。", "I can make decisions for myself."],
      ["root", "在自己待的地方，我有归属感。", "I feel I belong where I am."],
      ["sacral", "我能让情绪自然流动，不压着。", "I let my feelings flow instead of holding them down."],
      ["solar", "需要的时候，我敢说“不”。", "I can say no when I need to."],
      ["heart", "对让我难过的人和事，我在慢慢放下。", "I'm slowly letting go of what has hurt me."],
      ["throat", "该开口的时候，我不会把话咽回去。", "When it's time to speak, I don't swallow my words."],
      ["eye", "对接下来的方向，我心里有画面。", "I can picture where I'm heading next."],
      ["crown", "安静下来时，我能感到平和。", "When I'm still, I feel at peace."],
    ],
    r: {
      root: {"zh": ["海底轮", "你现在最稳的，是脚下。", "海底轮在脊柱底部，代表安全感和归属。你最近站得很稳，这是其他一切的地基。"], "en": ["Root Chakra", "Right now, your ground is steady.", "The root chakra sits at the base of the spine and stands for safety and belonging. You've been standing firmly lately, and everything else is built on that."], "tip": {"zh": "光脚踩踩地，好好吃一顿饭，让自己慢慢落地。", "en": "Stand barefoot for a minute, or sit down to a proper meal, and let yourself land."}, "more": {"zh": ["位置在脊柱底部，主题是安全感、归属和踏实。", "你觉得脚下有地，日子过得稳。", "容易不安、觉得飘着，会为基本的事担心。"], "en": ["At the base of the spine. Its themes are safety, belonging and feeling grounded.", "You feel solid ground under you, and life feels steady.", "You may feel uneasy or unanchored, and worry about the basics."]}},
      sacral: {"zh": ["脐轮", "你现在最亮的，是感受和创造。", "脐轮在小腹，代表愉悦、情绪和创造力。你最近能感受、会享受，也有想做点什么的冲动。"], "en": ["Sacral Chakra", "Right now, feeling and creating shine brightest.", "The sacral chakra sits below the navel and stands for pleasure, emotion and creativity. Lately you can feel, enjoy, and want to make things."], "tip": {"zh": "做一件纯粹因为喜欢的小事：跳舞、画画，或者泡个澡。", "en": "Do one small thing purely because you like it: dance, draw, or take a long bath."}, "more": {"zh": ["位置在小腹，主题是愉悦、情绪和创造。", "你能感受、会享受，也想动手做点什么。", "提不起兴致，情绪闷着，不太想玩。"], "en": ["Below the navel. Its themes are pleasure, emotion and creativity.", "You can feel and enjoy, and you want to make things.", "Little excites you, feelings stay bottled up, and play feels far away."]}},
      solar: {"zh": ["太阳轮", "你现在最亮的，是力量。", "太阳轮在胃部，代表自信和行动力。你最近相信自己，也敢为自己做主。"], "en": ["Solar Plexus Chakra", "Right now, your power shines brightest.", "The solar plexus chakra sits in the upper belly and stands for confidence and action. Lately you trust yourself and make your own calls."], "tip": {"zh": "从一个很小的决定开始，自己拿主意。", "en": "Start with one very small decision, and make it yours."}, "more": {"zh": ["位置在胃部，主题是自信、意志和行动。", "你相信自己，敢做主，也敢拒绝。", "容易怀疑自己，拿不定主意，不太敢说“不”。"], "en": ["In the upper belly. Its themes are confidence, will and action.", "You trust yourself, make your own calls, and can say no.", "You doubt yourself, struggle to decide, and find it hard to say no."]}},
      heart: {"zh": ["心轮", "你现在最亮的，是爱。", "心轮在胸口，代表爱与连接。你最近给得出温柔，也接得住别人的好。"], "en": ["Heart Chakra", "Right now, love shines brightest.", "The heart chakra sits in the chest and stands for love and connection. Lately you can give tenderness and take it in too."], "tip": {"zh": "给在意的人发句话，也对自己说一句“辛苦了”。", "en": "Send a few words to someone you care about, and tell yourself you've done well."}, "more": {"zh": ["位置在胸口，主题是爱、连接和原谅。", "你给得出温柔，也接得住别人的好。", "容易把心关起来，或者一直放不下某件事。"], "en": ["In the chest. Its themes are love, connection and forgiveness.", "You can give tenderness and receive it too.", "You may close your heart, or keep holding on to an old hurt."]}},
      throat: {"zh": ["喉轮", "你现在最亮的，是表达。", "喉轮在喉咙，代表表达和真实。你最近说得出心里话，别人也听得懂你。"], "en": ["Throat Chakra", "Right now, your voice shines brightest.", "The throat chakra stands for expression and truth. Lately you can speak from the heart, and people hear you."], "tip": {"zh": "把一句憋了很久的话写下来，哪怕先只给自己看。", "en": "Write down one thing you've been holding in, even if only for yourself."}, "more": {"zh": ["位置在喉咙，主题是表达、真实和被听见。", "你说得出心里话，别人也听得懂。", "话到嘴边又咽回去，觉得没人懂自己。"], "en": ["In the throat. Its themes are expression, truth and being heard.", "You can say what's in your heart, and people understand.", "Words stop at your lips, and you feel unheard."]}},
      eye: {"zh": ["眉心轮", "你现在最亮的，是直觉。", "眉心轮在两眉之间，代表直觉和洞察。你最近看事情很清楚，也信得过自己的感觉。"], "en": ["Third Eye Chakra", "Right now, your intuition shines brightest.", "The third eye chakra sits between the brows and stands for intuition and insight. Lately you see clearly and trust what you sense."], "tip": {"zh": "睡前安静三分钟，听听心里的第一反应。", "en": "Sit quietly for three minutes before bed and listen for your first instinct."}, "more": {"zh": ["位置在两眉之间，主题是直觉、洞察和方向感。", "你看得清，也信得过自己的感觉。", "容易想太多、拿不准，看不清下一步。"], "en": ["Between the brows. Its themes are intuition, insight and direction.", "You see clearly and trust what you sense.", "You overthink, feel unsure, and can't see the next step."]}},
      crown: {"zh": ["顶轮", "你现在最亮的，是平和。", "顶轮在头顶，代表意义感和更大的连接。你最近心里安静，对生活有感激。"], "en": ["Crown Chakra", "Right now, peace shines brightest.", "The crown chakra sits at the top of the head and stands for meaning and a wider connection. Lately you feel quiet inside and grateful for life."], "tip": {"zh": "抬头看一会儿天，想一件今天值得感谢的事。", "en": "Look at the sky for a while and think of one thing from today to be thankful for."}, "more": {"zh": ["位置在头顶，主题是意义、感恩和平和。", "你心里安静，觉得日子有意义。", "容易觉得空、没意思，静不下来。"], "en": ["At the top of the head. Its themes are meaning, gratitude and peace.", "You feel quiet inside, and life feels meaningful.", "Things may feel empty or pointless, and it is hard to be still."]}},
    }
  };

  /* ---------- 2026-12-17 新增：奶茶 / 恋爱脑指数 / 朋友眼中的我 ---------- */
  T.tea = {
    style: "b", cover: "🧋",
    zh: ["你是哪种奶茶", "奶茶"], en: ["Which bubble tea are you?", "Bubble Tea"],
    r: {
      pearl: { e: "🧋", good: "herb", bad: "season", zh: ["珍珠奶茶", "菜单翻到最后，还是点了你。", "你不抢风头，但每次靠得住的都是你。新品一茬一茬地出，朋友试完一圈，回来找的还是你。经典不是不会变，是没必要变。"], en: ["Classic Pearl Milk Tea", "They read the whole menu, then ordered you.", "You don't chase attention, yet you're the one who always delivers. New things come and go. Friends try them all and come back to you. A classic could change. It just doesn't need to."] },
      lemon: { e: "🍋", good: "mango", bad: "cheese", zh: ["手打柠檬茶", "酸是真的酸，爽也是真的爽。", "你说话不绕弯，第一口有点冲，但没人怀疑你的真心。有你在的群聊从不冷场，也从不憋着事。被你怼过的人，后来都成了朋友。"], en: ["Hand-Smashed Lemon Tea", "Properly sour. Properly refreshing.", "You say it straight. The first sip stings a little, but nobody doubts you mean well. No chat goes quiet with you in it, and nothing gets bottled up. People you've roasted tend to end up your friends."] },
      mango: { e: "🥭", good: "season", bad: "oolong", zh: ["杨枝甘露", "小孩子才做选择，我全都要。", "芒果、西柚、西米、椰奶，你一样都不想放下。你的日程很满，相册也很满。别人说你贪心，其实你只是觉得这个世界太好吃了。"], en: ["Mango Pomelo Sago", "Why choose? I'll have all of it.", "Mango, pomelo, sago, coconut milk: you won't give up a single one. Your calendar is full and so is your camera roll. People call it greedy. You just think the world tastes too good."] },
      oolong: { e: "🍃", good: "cheese", bad: "mango", zh: ["无糖乌龙", "不加糖，不解释。", "你知道自己要什么，也知道自己不要什么。别人还在排队加料，你已经拿着杯子走了。看起来很淡，回甘很长。"], en: ["Oolong, No Sugar", "No sugar. No explanation.", "You know what you want and what you don't. While others queue for toppings, you've already left with your cup. Light at first. The aftertaste lasts."] },
      cheese: { e: "🧀", good: "oolong", bad: "season", zh: ["芝士奶盖", "最上面那层咸，是我的保护色。", "第一口不太好懂，有人就停在了那一层。愿意往下喝的人才知道，底下是清清爽爽的茶。你不是高冷，是开场白比较长。"], en: ["Cheese Foam Tea", "That salty top layer? Camouflage.", "The first sip is hard to read, and some people stop there. Those who keep going find clean, bright tea underneath. You aren't cold. Your intro just runs long."] },
      taro: { e: "🍠", good: "cheese", bad: "lemon", zh: ["芋泥啵啵", "软是软了点，但很顶饱。", "你说话慢慢的，从不让人下不来台。朋友心情不好，第一个想到的是你。你不给建议，你给的是“在你旁边就好多了”的感觉。"], en: ["Taro Boba", "Soft, yes. Also very filling.", "You speak gently and never leave anyone embarrassed. When friends feel low, you're the first they think of. You don't hand out advice. You hand out the feeling that things are better next to you."] },
      herb: { e: "🫘", good: "taro", bad: "oolong", zh: ["烧仙草", "半杯都是料，像我对人。", "你对人好是不计成本的：红豆、芋圆、花生，能加的都给加上。出门你带伞、带纸巾、带充电宝，而且带的是三个人的份。"], en: ["Grass Jelly Tea", "Half the cup is toppings. That's how I love.", "You're generous without counting: red beans, taro balls, peanuts, everything goes in. You leave home with an umbrella, tissues and a power bank, enough for three people."] },
      season: { e: "🍓", good: "lemon", bad: "pearl", zh: ["季节限定", "只在这一季，错过不候。", "你对新东西的热情来得很快：上周学陶艺，这周学滑板。别人说你三分钟热度，可你那三分钟比谁都认真，而且总有下一季。"], en: ["Seasonal Special", "This season only. No rain checks.", "You fall for new things fast: pottery last week, skateboarding this week. They say your passions are short. Maybe, but nobody commits harder for those three minutes, and there's always next season."] }
    },
    q: [
      { zh: "店员问：“甜度？”", en: "The barista asks: “How sweet?”", o: [["oolong cheese", "不另外加糖", "No added sugar"], ["pearl taro", "正常就好", "Regular is fine"], ["mango herb", "正常，然后加料、加料、加料", "Regular. Then toppings, toppings, toppings"], ["lemon season", "看心情，每次都不一样", "Depends on my mood. Never the same twice"]] },
      { zh: "店门口排了很长的队。", en: "There's a long queue outside the shop.", o: [["mango season", "排！顺便拍给所有人看", "Queue! And post it for everyone"], ["lemon oolong", "不排了，换一家", "Not queuing. Next shop"], ["cheese taro", "默默点外卖，回家喝", "Quietly order delivery and drink it at home"], ["pearl herb", "排，顺便帮朋友带两杯", "Queue, and pick up two more for friends"]] },
      { zh: "朋友发来一条很长的语音。", en: "A friend sends a very long voice message.", o: [["lemon pearl", "直接打过去：“怎么了？”", "Just call: “What happened?”"], ["taro herb", "从头听完，再回一条更长的", "Listen to all of it, then send a longer one back"], ["oolong season", "转成文字，扫一眼", "Turn it into text and skim"], ["mango cheese", "先回个表情包，晚点认真听", "Sticker now. Proper listen later"]] },
      { zh: "周末空出了一整天。", en: "A whole free day this weekend.", o: [["cheese herb", "在家给重要的人做顿饭", "Cook at home for someone who matters"], ["taro season", "跟着感觉走，走到哪算哪", "Follow my nose and see where I end up"], ["pearl oolong", "和平时一样过，就很好", "Same as any other day. That's the good part"], ["lemon mango", "叫上一群人，越热闹越好", "Round up a crowd. The louder the better"]] },
      { zh: "朋友说：“我分手了。”", en: "A friend texts: “We broke up.”", o: [["oolong taro", "不多问，安静地陪着", "Ask nothing. Just sit with them"], ["pearl mango", "“在哪？我带吃的过去。”", "“Where are you? I'm bringing food.”"], ["herb season", "“走，带你去个新地方。”", "“Come on. I know a new place.”"], ["lemon cheese", "“早该分了。”（然后陪到半夜）", "“About time.” (Then stays till midnight)"]] },
      { zh: "给你的杯套选一句话。", en: "Pick the line printed on your cup sleeve.", o: [["mango season", "“来都来了。”", "“Well, we're here now.”"], ["oolong herb", "“少说，多做。”", "“Less talk. More doing.”"], ["pearl cheese", "“日久见人心。”", "“Give it time.”"], ["lemon taro", "“有话直说，说完抱抱。”", "“Say it straight. Then hug it out.”"]] }
    ]
  };

  /* 恋爱脑指数：8 题，每个选项 0–3 分，加起来除以 24 就是百分比。
     选项写法：[分数, 中文, 英文]；每题四个选项的分数各不相同，顺序是打乱后固定下来的。 */
  T.crush = {
    kind: "pct", zh: ["你的恋爱脑指数是多少", "恋爱脑指数"], en: ["How hard do you fall?", "Crush Meter"],
    r: {
      b0: { zh: ["清醒本醒", "心动可以，先让我把这局打完。", "你喜欢一个人，生活照旧：饭照吃，觉照睡，消息想起来再回。不是不上心，是你的世界本来就挺满的。偶尔主动说一句“想你了”，对方能开心一整天。"], en: ["Clear-Headed", "Butterflies are fine. Let me finish this game first.", "You like someone and life goes on as usual: meals, sleep, replies when you remember. It isn't that you don't care. Your world was simply full already. Say “I miss you” first now and then, and you'll make their whole day."] },
      b1: { zh: ["七分清醒", "喜欢你，和我十一点要睡觉，不冲突。", "你会心动，也会算一算：时间、精力、明天还要早起。你谈恋爱像认真经营一件喜欢的事，不亏待对方，也不亏待自己。"], en: ["Mostly Sensible", "I like you. I also go to bed at eleven. Both are true.", "You do fall, and you also do the maths: time, energy, an early start tomorrow. You treat love like something you enjoy looking after, fair to them and fair to yourself."] },
      b2: { zh: ["半糖恋爱脑", "嘴上说“随缘”，手上把聊天记录又翻了一遍。", "你一半清醒，一半上头，两边轮流值班。白天劝朋友别恋爱脑，晚上自己对着“对方正在输入”发呆。这个比例挺好：会心动，也还记得自己是谁。"], en: ["Half-Sweet", "Says “whatever happens, happens.” Rereads the chat again.", "Half of you is sensible, half is smitten, and they take turns. By day you tell friends not to lose their heads. By night you stare at “typing…”. It's a good ratio: you can fall and still remember who you are."] },
      b3: { zh: ["上头选手", "TA 回了个“嗯”，我读出了三层意思。", "你喜欢一个人的时候，全世界都知道，只有你以为没人看出来。对方一句话能让你开心一天，也能让你研究一晚。你的喜欢很真，记得给自己也留一份。"], en: ["Head Over Heels", "They replied “ok.” I found three layers of meaning.", "When you like someone, everybody knows, and you alone think it doesn't show. One line from them can make your day or keep you analysing all night. Your affection is real. Save a share of it for yourself."] },
      b4: { zh: ["恋爱脑本脑", "我脑子里住了个人，而且 TA 不交房租。", "你的喜欢是满格的：行程可以改，口味可以换，凌晨的电话秒接。被你这样喜欢的人很幸运。一个小提醒：你的朋友、爱好和睡眠，也在等你回消息。"], en: ["Completely Gone", "Someone lives in my head. They don't pay rent.", "Your affection runs at full signal: plans can move, tastes can change, a 3 a.m. call gets answered at once. Whoever you like this much is lucky. A small reminder: your friends, hobbies and sleep are waiting for a reply too."] }
    },
    q: [
      { zh: "TA 两个小时没回消息。", en: "They haven't replied in two hours.", o: [[1, "在忙吧，晚点再说", "Probably busy. Later is fine"], [3, "已经在脑子里演完了一整场分手", "Already acted out a whole breakup in my head"], [0, "两个小时了吗？没注意", "Has it been two hours? Didn't notice"], [2, "把自己上一条消息又读了一遍", "Reread my last message, just in case"]] },
      { zh: "TA 随口说了句“这个看起来不错”。", en: "They say in passing: “That looks nice.”", o: [[2, "悄悄加进购物车", "Quietly add it to my cart"], [0, "“嗯，是不错。”", "“Yeah, it does.”"], [3, "已经下单，明天到", "Ordered. Arrives tomorrow"], [1, "记下了，等 TA 生日再说", "Noted. Maybe for their birthday"]] },
      { zh: "朋友约你周六出去，TA 刚好也有空。", en: "A friend invites you out on Saturday. They happen to be free too.", o: [[0, "谁先约的就跟谁", "Whoever asked first"], [2, "问朋友：“能多带一个人吗？”", "Ask my friend: “Can I bring someone?”"], [1, "跟朋友去，晚上再找 TA", "Go with my friend, see them in the evening"], [3, "“周六啊……我突然有点事。”", "“Saturday… something just came up.”"]] },
      { zh: "TA 的朋友圈，你会？", en: "Their social feed. You…", o: [[3, "三年前的那条也看过了", "Have also read the post from three years ago"], [1, "看到了会点个赞", "Like it when I see it"], [2, "点开头像，看看有没有更新", "Open their profile to check for updates"], [0, "刷到了才看", "See it if it shows up"]] },
      { zh: "吵架了，谁先开口？", en: "After a fight, who speaks first?", o: [[2, "我，撑不过三个小时", "Me. I last about three hours"], [0, "谁错谁开口", "Whoever was wrong"], [3, "还没吵完，我已经在道歉了", "I'm apologising before the fight is over"], [1, "各自冷静一晚上再聊", "We both sleep on it, then talk"]] },
      { zh: "TA 爱吃辣，你不太能吃。", en: "They love spicy food. You can't really handle it.", o: [[1, "点个鸳鸯锅", "Get the half-and-half pot"], [3, "“其实我一直都挺爱吃辣的。”", "“Actually, I've always loved spicy.”"], [0, "各点各的", "We each order our own"], [2, "陪着吃，边吃边猛喝水", "Eat it anyway, with a lot of water"]] },
      { zh: "耳机里放到一首情歌。", en: "A love song comes on.", o: [[0, "好听，加进歌单", "Nice. Add it to the playlist"], [2, "想到 TA，转发过去", "Think of them. Send it over"], [3, "这写的就是我们", "This song is literally about us"], [1, "想起一些以前的事", "It reminds me of a few things"]] },
      { zh: "你们是哪天认识的？", en: "What day did you two meet?", o: [[3, "日期、天气、TA 穿了什么，都记得", "Date, weather, what they wore. All of it"], [0, "大概是……春天？", "Roughly… spring?"], [2, "记得日期", "I know the date"], [1, "记得是哪个月", "I know the month"]] }
    ]
  };
  /* 指数 → 档位；每档的边界写在这里，测试会把 0–100 全部走一遍 */
  function pctOf(id, answers) { var t = T[id], s = 0; t.q.forEach(function (q, i) { s += q.o[answers[i]][0]; }); return Math.round(s / (t.q.length * 3) * 100); }
  function pctBand(p) { return p <= 20 ? "b0" : p <= 40 ? "b1" : p <= 59 ? "b2" : p <= 79 ? "b3" : "b4"; }
  /* 结果页列出的依据：分数最高的两个选择（同分取靠前的题） */
  function pctWhy(id, answers) {
    return T[id].q.map(function (q, i) { return { q: i, a: answers[i], s: q.o[answers[i]][0] }; }).sort(function (a, b) { return b.s - a.s || a.q - b.q; }).slice(0, 2).sort(function (a, b) { return a.q - b.q; });
  }

  /* 朋友眼中的我：自己选三个词，朋友再选三个，看重合几个。分法来自「乔哈里窗」（Luft & Ingham，1955）：
     两个人都看见的 / 只有朋友看见的 / 只有自己选了的。全是好词，没有负面标签。
     规则：已经发出去的词表永远不能改顺序、不能删词——旧链接里只存了三个字母。要换词表，另开一个版本号。
     链接：/play/words/?a=名字-三个字母（朋友选完以后再加 &b=名字-三个字母）。字母是代号，不是加密。 */
  T.words = {
    kind: "duo", zh: ["朋友眼中的我", "朋友眼中的我"], en: ["How do friends see me?", "As Friends See Me"],
    desc: { zh: "选三个最像你的词，发给朋友也选三个，看看重合几个。不用注册，答案只在链接里。", en: "Pick three words for yourself, send the link, and see how many your friend picks too." },
    w: [["温柔", "Gentle"], ["靠谱", "Reliable"], ["好笑", "Funny"], ["聪明", "Sharp"], ["嘴硬心软", "Soft underneath"], ["细心", "Attentive"], ["大方", "Generous"], ["有主见", "Decisive"],
      ["慢热", "Slow to warm"], ["好奇", "Curious"], ["佛系", "Easygoing"], ["认真", "Earnest"], ["浪漫", "Romantic"], ["敢说", "Outspoken"], ["能扛事", "Unshakable"], ["脑洞大", "Imaginative"],
      ["真诚", "Sincere"], ["独立", "Independent"], ["有耐心", "Patient"], ["乐观", "Optimistic"], ["爱热闹", "Sociable"], ["安静", "Quiet"], ["倔", "Stubborn"], ["讲义气", "Loyal"]],
    r: {
      n0: { zh: ["重合 0 个", "{b} 眼里的 {a}，是另一个版本。", "一个都没对上，不代表不熟。{b} 选的三个词，是 {a} 自己没说出口的那一面，值得问一句：“为什么是这个？”"], en: ["0 in common", "{b} knows a different version of {a}.", "None matched, and that doesn't mean you two aren't close. The three words {b} chose are a side {a} didn't name. Worth asking: “Why that one?”"] },
      n1: { zh: ["重合 1 个", "对上了一个，剩下的够聊一晚上。", "有一个词，{a} 和 {b} 想到一块去了。其他几个各说各的，正好是这个游戏最有意思的部分。"], en: ["1 in common", "One match. The rest is a whole evening of conversation.", "On one word, {a} and {b} thought the same. The others went their separate ways, which is the most interesting part of this game."] },
      n2: { zh: ["重合 2 个", "只差一个词，就全中了。", "三个里对上两个，{b} 看 {a} 看得很准。没对上的那一个，可能是 {a} 藏得好，也可能是自己还没发现。"], en: ["2 in common", "One word short of a perfect match.", "Two out of three: {b} reads {a} well. The one that didn't match may be something {a} hides well, or hasn't noticed yet."] },
      n3: { zh: ["重合 3 个", "三个全中。这位朋友，请收好。", "{a} 怎么看自己，{b} 就怎么看 {a}，一个词都不差。在 {b} 面前，{a} 就是自己。"], en: ["3 in common", "Three out of three. Keep this friend.", "{b} sees {a} exactly the way {a} does, word for word. Around {b}, {a} is simply {a}."] }
    }
  };
  /* 链接里的代号：第 i 个词 ↔ 一个小写字母（打乱过，免得一眼看出是第几个）。名字最多 12 个字，去掉分隔符。 */
  var DUO_ABC = "kqcwhzmxetayfgnbsvjdlrpu";
  function duoName(s) { return String(s == null ? "" : s).replace(/[\s\-&=?#%+\/\\<>"'`]/g, "").slice(0, 12); }
  function duoPack(name, picks) { return duoName(name) + "-" + picks.slice().sort(function (a, b) { return a - b; }).map(function (i) { return DUO_ABC.charAt(i); }).join(""); }
  function duoRead(s) {
    var m = /^([^\-]{0,12})-([a-z]{3})$/.exec(String(s == null ? "" : s)); if (!m) return null;
    var p = m[2].split("").map(function (c) { return DUO_ABC.indexOf(c); }).sort(function (a, b) { return a - b; });
    if (p[0] < 0 || p[0] === p[1] || p[1] === p[2]) return null;
    return { name: duoName(m[1]), picks: p };
  }
  function duoCompare(a, b) {
    return { both: a.filter(function (i) { return b.indexOf(i) >= 0; }), friend: b.filter(function (i) { return a.indexOf(i) < 0; }), self: a.filter(function (i) { return b.indexOf(i) < 0; }) };
  }

  /* 生命牌（Tarot birth cards）：按 Mary K. Greer 整理的通行算法，由生日算出。
     日 + 月 + 年（四位），把得数的每一位相加；超过 22 就再加一次。这个数对应的大阿卡纳是「人格牌」（22 记作 0 号愚人）；
     再把它的每一位相加，得到「灵魂牌」。人格牌本身是一位数时，两张是同一张；19 → 10 → 1 是唯一会有三张的。
     每张牌只写这个体系里公认的主题，不写预测。生日只在页面里算一下，不保存。 */
  var MAJ = [
    ["愚人", "The Fool", "先出发，再说。", "Set off first. Work it out on the way.", "开始和信任：没看清全部，也敢迈出第一步。", "beginnings and trust: you take the first step before you can see the whole road."],
    ["魔术师", "The Magician", "想到的，你就做得出来。", "What you can imagine, you can make.", "动手和专注：手边有什么，就用什么把事做成。", "skill and focus: you take whatever is at hand and make it work."],
    ["女祭司", "The High Priestess", "不说话的时候，你知道得最多。", "You know the most when you say the least.", "直觉和安静：答案常常已经在你心里，比别人早一步知道。", "intuition and stillness: the answer is often already in you, a step before anyone else."],
    ["皇后", "The Empress", "被你照顾过的东西，都会长大。", "Whatever you tend, grows.", "滋养和丰盛：你让人、让事、让日子慢慢长好。", "nurture and abundance: people, projects and ordinary days do well in your care."],
    ["皇帝", "The Emperor", "有你在，事情就有了形状。", "With you around, things take shape.", "秩序和担当：定规矩，扛责任，把事情立住。", "structure and responsibility: you set the rules, carry the weight and make things stand."],
    ["教皇", "The Hierophant", "你信的东西，你会传下去。", "What you believe in, you pass on.", "信念和传承：向人学，也教人，守住自己认定的道理。", "belief and tradition: you learn from others, teach others, and keep faith with what you hold true."],
    ["恋人", "The Lovers", "每一次选择，都是在选你是谁。", "Every choice is a choice of who you are.", "关系和选择：在靠近别人的时候，看清自己要什么。", "relationship and choice: getting close to someone shows you what you really want."],
    ["战车", "The Chariot", "方向定了，你就不回头。", "Once you pick a direction, you don't look back.", "意志和前进：把互相拉扯的力气收成一股，往前走。", "will and momentum: you gather forces that pull apart and drive them one way."],
    ["力量", "Strength", "你的力气，是温柔的那一种。", "Your strength is the gentle kind.", "勇气和耐心：不靠硬来，用柔软稳住最难的部分。", "courage and patience: you don't force things; you steady the hardest part with a soft hand."],
    ["隐士", "The Hermit", "一个人走一段，回来时带着灯。", "You walk alone for a while and come back with a lamp.", "独处和寻找：先自己想明白，再把光带给别人。", "solitude and searching: you work it out on your own first, then bring the light back."],
    ["命运之轮", "Wheel of Fortune", "变化来的时候，你接得住。", "When things turn, you turn with them.", "变化和时机：起落都会过去，你学的是顺势而动。", "change and timing: ups and downs both pass, and you learn to move with them."],
    ["正义", "Justice", "你心里有一杆秤。", "You carry a scale inside you.", "公平和诚实：看清前因后果，为自己的选择负责。", "fairness and honesty: you see cause and effect, and you own your choices."],
    ["倒吊人", "The Hanged Man", "换个角度，路就出来了。", "Turn it upside down, and a way appears.", "停一停和换角度：不急着动，先看见别人没看见的那一面。", "pause and perspective: you wait, and you see the side no one else has looked at."],
    ["死神", "Death", "你很会结束，所以很会开始。", "You know how to end things, so you know how to begin.", "结束和更新（说的不是字面上的死亡）：放下旧的，给新的腾出地方。", "endings and renewal (not literal death): you let the old go and make room for the new."],
    ["节制", "Temperance", "不一样的东西，你能调成刚刚好。", "You blend unlike things until they are just right.", "平衡和调和：不走极端，慢慢找到合适的比例。", "balance and blending: you avoid extremes and patiently find the right mix."],
    ["恶魔", "The Devil", "你认得欲望的样子，所以也知道怎么松手。", "You know what wanting looks like, so you know how to let go.", "欲望和松绑：看清是什么拴住了自己，再发现那根绳子其实很松。", "desire and release: you see what has a hold on you, and notice the rope was loose all along."],
    ["高塔", "The Tower", "不结实的东西，在你这里留不住。", "Nothing flimsy lasts long around you.", "打破和重建：不结实的留不住，留下来的才是真的。", "breaking and rebuilding: what isn't solid can't stay, and what remains is real."],
    ["星星", "The Star", "再黑的时候，你也指得出光在哪。", "Even in the dark, you can point to the light.", "希望和修复：安静、坦白，让人相信事情会好起来。", "hope and repair: calm and open, you help people believe things will get better."],
    ["月亮", "The Moon", "看不清的地方，你靠感觉走。", "Where no one can see, you walk by feel.", "直觉和想象：敏感，梦多，察觉得到别人说不出口的东西。", "intuition and imagination: sensitive and full of dreams, you pick up what others can't put into words."],
    ["太阳", "The Sun", "你一来，屋里就亮了。", "You walk in, and the room gets brighter.", "明朗和生命力：坦率、热情，把快乐带给身边的人。", "warmth and vitality: frank and glad, you bring joy to the people near you."],
    ["审判", "Judgement", "你听得见那一声“该醒了”。", "You hear the call that says: wake up.", "醒来和重新开始：回头看清走过的路，再回应心里那个声音。", "awakening and starting over: you look back clearly, then answer the voice inside."],
    ["世界", "The World", "你做事，喜欢做到圆满。", "You like to bring things full circle.", "完成和圆满：把一段路走到头，再开始更大的一圈。", "completion and wholeness: you see a journey through, then begin a wider circle."]
  ];
  function dsum(n) { var s = 0; String(n).split("").forEach(function (c) { s += +c; }); return s; }
  /* 返回：n = 日 + 月 + 年；steps = 每一次「各位相加」[原数, 得数]；chain = [人格牌, (中间那张), 灵魂牌] 的号码（22 = 愚人） */
  function birthCalc(y, m, d) {
    var n = y + m + d, s = dsum(n), steps = [[n, s]], x, chain;
    while (s > 22) { x = dsum(s); steps.push([s, x]); s = x; }
    chain = [s]; x = s; while (x >= 10) { var z = dsum(x); steps.push([x, z]); x = z; chain.push(x); }
    return { n: n, steps: steps, p: s, chain: chain };
  }
  function birthValid(y, m, d, now) {
    if (![y, m, d].every(function (v) { return typeof v === "number" && v === Math.floor(v); }) || y < 1900) return false;
    var t = new Date(y, m - 1, d); if (t.getFullYear() !== y || t.getMonth() !== m - 1 || t.getDate() !== d) return false;
    return t.getTime() <= (now || new Date()).getTime();
  }
  var majOf = function (k) { return MAJ[k === 22 ? 0 : k]; };
  T.birth = {
    kind: "birth", style: "t", cover: "·", zh: ["你的生命牌是哪一张", "生命牌"], en: ["Which tarot card were you born under?", "Birth Card"],
    note: { zh: "生命牌是塔罗里一种看自己的方式，按 Mary K. Greer 整理的算法由生日算出，不是预测，也不是诊断。1 个生日，约 10 秒。", en: "Birth cards are one of tarot's ways of looking at yourself, worked out from your birthday with the method set down by Mary K. Greer. Not a prediction, not a diagnosis. 1 birthday, about 10 seconds." },
    r: {}
  };
  (function () {
    for (var p = 1; p <= 22; p++) {
      var c = [p], x = p; while (x >= 10) { x = dsum(x); c.push(x); }
      var A = majOf(c[0]), B = majOf(c[c.length - 1]), M = c.length === 3 ? majOf(c[1]) : null, zh, en;
      if (c.length === 1) { zh = "你的人格牌和灵魂牌是同一张。「" + A[0] + "」的主题是" + A[4]; en = "Your personality card and your soul card are the same one. " + A[1] + " is about " + A[5]; }
      else { zh = "人格牌「" + A[0] + "」的主题是" + A[4] + (M ? "中间多出一张「" + M[0] + "」，主题是" + M[4] : "") + "灵魂牌「" + B[0] + "」的主题是" + B[4];
        en = "Your personality card, " + A[1] + ", is about " + A[5] + (M ? " In between sits " + M[1] + ", about " + M[5] : "") + " Your soul card, " + B[1] + ", is about " + B[5]; }
      T.birth.r["p" + p] = { nums: c, zh: [c.map(function (k) { return majOf(k)[0]; }).join(" · "), A[2], zh], en: [c.map(function (k) { return majOf(k)[1]; }).join(" · "), A[3], en] };
    }
  })();

  /* ---------- 2026-12-17 第二批：社交电量 / 吵架流派 / 大五人格 ---------- */
  T.battery = {
    kind: "pct", shape: "bat", zh: ["你的社交电量有多少", "社交电量"], en: ["How big is your social battery?", "Social Battery"],
    r: {
      b0: { zh: ["省电模式", "不是不合群，是电池比较小，要省着用。", "你的社交电量很珍贵，只留给少数几个人。一个人待着不是在躲，是在充电。真正被你约出来的人，可以确定自己很重要。"], en: ["Power Saver", "Not antisocial. Small battery, carefully spent.", "Your social energy is precious and goes to very few people. Being alone isn't hiding. It's charging. Anyone you actually invite out can be sure they matter."] },
      b1: { zh: ["慢充型", "能社交，只是回家要充很久。", "你可以聊、可以笑、可以撑完全场，只是回家以后要安静很久。你更喜欢两三个人的局，话不用多，舒服就行。"], en: ["Slow Charger", "I can do people. Then I charge for a long time.", "You can chat, laugh and last the whole evening. You just need a long quiet stretch afterwards. You prefer a table of two or three, where little needs saying and everyone is at ease."] },
      b2: { zh: ["双卡双待", "看人、看场合、看今天的天气。", "你一半时间想出门，一半时间想取消。和对的人在一起能聊到半夜，换个场合十分钟就想走。你不是善变，是两种电池都有。"], en: ["Dual Mode", "Depends on the people, the place, and today's weather.", "Half the time you want to go out. The other half you want to cancel. With the right people you'll talk past midnight. In the wrong room you want to leave in ten minutes. You aren't fickle. You run on both kinds of battery."] },
      b3: { zh: ["快充型", "跟人待着，就是在充电。", "热闹对你来说是补给。几天没见人，你会明显蔫下去；一顿饭、一通电话，又满格了。朋友们的局，多半是你攒起来的。"], en: ["Fast Charger", "Being around people is how I charge.", "Company is fuel for you. A few days without people and you visibly wilt. One dinner or one phone call and you're back to full. Most of your friends' plans exist because you made them."] },
      b4: { zh: ["永动机", "别人是来社交的，我是来发电的。", "你走到哪，哪就热闹起来。陌生人、电梯、排队，都是你的聊天场合。给别人充电是你天生的本事。一个小提醒：偶尔安静一晚，电也不会跑掉。"], en: ["Perpetual Motion", "Others come to socialise. I come to generate power.", "Wherever you go, things liven up. Strangers, lifts and queues are all conversations to you. Charging other people up comes naturally. A small reminder: one quiet night now and then won't drain you."] }
    },
    q: [
      { zh: "周五晚上，临时有人喊你出去。", en: "Friday night. A last-minute invite.", o: [[1, "“下次一定。”", "“Next time for sure.”"], [3, "在哪？马上到", "Where? On my way"], [0, "已经换好睡衣了", "Already in pyjamas"], [2, "先问问都有谁", "Depends who's going"]] },
      { zh: "聚会进行到第三个小时。", en: "Hour three of the party.", o: [[2, "还行，再待一会儿", "Fine. I'll stay a bit"], [0, "在洗手间里多待了五分钟", "Spent five extra minutes in the bathroom"], [3, "才刚开始热身", "Just warming up"], [1, "开始看时间", "Starting to check the time"]] },
      { zh: "电梯里遇到半熟不熟的同事。", en: "A colleague you sort of know gets into the lift.", o: [[0, "等下一趟", "Wait for the next lift"], [2, "打个招呼，聊两句天气", "Say hi, mention the weather"], [1, "点点头，然后看手机", "Nod, then look at my phone"], [3, "一路聊到出电梯", "Chat until the doors open"]] },
      { zh: "电话响了，是认识的人。", en: "The phone rings. It's someone you know.", o: [[3, "秒接：“喂！”", "Pick up at once: “Hey!”"], [1, "等它响完，发消息：“怎么了？”", "Let it ring out, then text: “What's up?”"], [2, "接，但先深吸一口气", "Answer, after one deep breath"], [0, "手机常年静音", "My phone lives on silent"]] },
      { zh: "一个人在家待了一整个周末。", en: "A whole weekend at home alone.", o: [[1, "很舒服，电充满了", "Lovely. Fully recharged"], [3, "周六中午就开始约人了", "Was making plans by Saturday noon"], [0, "太好了，再来一个", "Wonderful. One more, please"], [2, "还行，周日晚上有点闷", "Fine, a bit restless by Sunday night"]] },
      { zh: "要认识一屋子新的人。", en: "A room full of new people.", o: [[2, "先找一个人聊起来", "Find one person and start there"], [0, "在角落里跟猫玩", "In the corner with the cat"], [1, "跟着认识的人走", "Stick with whoever I know"], [3, "太好了，都是新朋友", "Great. New friends"]] },
      { zh: "社交结束，回到家。", en: "Home after socialising.", o: [[0, "躺平，谁也别找我", "Flat on the bed. Nobody contact me"], [3, "还没聊够，打开群接着说", "Not done yet. Carry on in the group chat"], [1, "需要安静一个小时", "Need a quiet hour"], [2, "心情不错，刷会儿手机", "In a good mood. Scroll for a while"]] },
      { zh: "理想的生日。", en: "Your ideal birthday.", o: [[3, "人越多越好", "The more people the better"], [1, "两三个最亲的人", "Two or three closest people"], [2, "七八个朋友吃顿饭", "Dinner with seven or eight friends"], [0, "别提醒大家，谢谢", "Please don't remind anyone"]] }
    ]
  };

  T.argue = {
    style: "z", cover: "📣",
    zh: ["吵架时，你是哪一派", "吵架流派"], en: ["What's your arguing style?", "Arguing Style"],
    r: {
      law: { e: "📋", good: "peace", bad: "cold", zh: ["讲理派", "你先别急，我们一条一条来。", "别人吵架靠嗓门，你靠目录。第一点、第二点、综上所述，说到最后对方都忘了自己在气什么。你不是冷血，是真的相信话能说清楚。"], en: ["The Lawyer", "Hold on. Let's take this one point at a time.", "Others argue with volume. You argue with a table of contents. First, second, in conclusion: by the end they've forgotten why they were angry. You aren't cold. You truly believe things can be talked through."] },
      fire: { e: "📣", good: "joke", bad: "cold", zh: ["当场开麦派", "有话现在说，过期不候。", "你吵架不过夜，情绪不打包带走。声音是大了点，但从不翻旧账。跟你吵过的人都知道：吵完那一刻，你是真的没事了。"], en: ["Says It Now", "Say it now. This offer expires.", "No fight of yours lasts overnight, and you never take feelings home in a bag. Loud, yes, but you don't bring up old scores. Everyone who's argued with you knows: when it's over, you really are fine."] },
      joke: { e: "🎈", good: "fire", bad: "law", zh: ["打岔派", "吵到一半，我讲了个笑话。", "气氛一紧，你就想松一松。对方正要发火，被你一句话逗得破了功。有人说你不严肃，可好多架就是这样没吵起来的。"], en: ["The Tension Breaker", "Halfway through the fight, I told a joke.", "When the air gets tight, you loosen it. They're about to explode and one line from you ruins their straight face. Some say you don't take things seriously. A lot of fights never happened because of that."] },
      cold: { e: "🧊", good: "note", bad: "fire", zh: ["冷处理派", "不回，就是我的回答。", "你一生气就安静，越气越礼貌。你不是不在乎，是怕开口说出收不回的话。等你想清楚再回来，往往一句就够了。"], en: ["Goes Quiet", "No reply is my reply.", "When you're angry you go quiet, and the angrier, the more polite. It isn't that you don't care. You're afraid of saying what can't be unsaid. When you come back with it thought through, one sentence usually does it."] },
      after: { e: "🚿", good: "cry", bad: "fire", zh: ["事后诸葛派", "这句话，我三个小时后才想到。", "吵的时候脑子空白，洗澡的时候金句频出。你在心里已经赢过无数次，每一次都逻辑严密、气势如虹，可惜对方不在场。"], en: ["Shower Champion", "I thought of the perfect line three hours later.", "Blank in the moment, brilliant in the shower. You've won this argument many times in your head, flawlessly and with flair. Shame they weren't there."] },
      cry: { e: "💧", good: "peace", bad: "law", zh: ["泪先到派", "道理我都有，只是眼泪先到了。", "你一着急，眼眶比嘴快。明明占着理，一开口声音先抖了。这不是输，是你太当真。等平静下来再说一遍，没人说得过你。"], en: ["Tears Arrive First", "I had all the arguments. The tears just got there first.", "When you're upset, your eyes are quicker than your mouth. You're in the right, and your voice shakes anyway. That isn't losing. You simply mean it. Say it again once you're calm, and nobody can out-argue you."] },
      peace: { e: "🕊️", good: "law", bad: "cold", zh: ["先道歉派", "对不起，虽然我还不知道错哪了。", "你受不了僵着，宁可自己先低头。你道歉不是因为理亏，是觉得这个人比输赢重要。一个小提醒：你的委屈，也可以说出来。"], en: ["Sorry First", "I'm sorry. I'm not sure what for yet.", "You can't stand a standoff and would rather bow first. You don't apologise because you're wrong. You apologise because the person matters more than winning. A small reminder: your side deserves saying too."] },
      note: { e: "📝", good: "cold", bad: "joke", zh: ["小作文派", "当面说不清，我发你一篇。", "你当面说不出口，回家打字八百字，分段清楚，标点讲究，结尾还有一句“以上”。你写的不是作文，是来不及说的真心话。"], en: ["Essay Writer", "I couldn't say it out loud, so here's an essay.", "Face to face, the words won't come. At home, you type eight hundred of them, neatly paragraphed and carefully punctuated. It isn't an essay. It's everything you didn't get to say."] }
    },
    q: [
      { zh: "对方说：“你什么意思？”", en: "They say: “What's that supposed to mean?”", o: [["cold after", "……（脑子一片空白）", "… (mind goes blank)"], ["law cry", "认真解释，越解释越激动", "Explain properly, getting more worked up as I go"], ["joke peace", "“没什么意思。你吃了吗？”", "“Nothing at all. Have you eaten?”"], ["fire note", "“我说得很清楚，可以再说一遍。”", "“I was clear. I can say it again.”"]] },
      { zh: "吵到一半，对方不说话了。", en: "Mid-argument, they go silent.", o: [["joke note", "发个表情包试探一下", "Send a sticker to test the water"], ["fire cold", "行，那就都别说", "Fine. Nobody talks, then"], ["after cry", "开始想自己是不是说重了", "Start wondering if I went too far"], ["law peace", "“我们好好说，行吗？”", "“Can we just talk this through?”"]] },
      { zh: "你吵架时最常说的一句是？", en: "Your most-used line in an argument?", o: [["fire law", "“你听我说完。”", "“Let me finish.”"], ["cry peace", "“我不是那个意思……”", "“That's not what I meant…”"], ["cold note", "“算了。”", "“Never mind.”"], ["joke after", "“等等，我们在吵什么来着？”", "“Wait, what are we fighting about again?”"]] },
      { zh: "吵完以后的那个晚上。", en: "The night after the fight.", o: [["after peace", "翻来覆去，想去道个歉", "Tossing and turning, wanting to apologise"], ["cry note", "把想说的话全写下来", "Write down everything I wanted to say"], ["law cold", "我没错，睡了", "I wasn't wrong. Goodnight"], ["fire joke", "吵完就翻篇：“吃夜宵吗？”", "It's over. “Late-night snack?”"]] },
      { zh: "群里有人阴阳怪气你。", en: "Someone takes a sly dig at you in the group chat.", o: [["cold cry", "不回，但截图发给了朋友", "No reply. The screenshot goes to a friend"], ["law joke", "回一句玩笑，把话顶回去", "Bat it back with a joke that makes the point"], ["peace note", "私聊：“是不是有什么误会？”", "Message them privately: “Did I miss something?”"], ["fire after", "当场回了，回完又想到更好的", "Reply at once, then think of a better line"]] },
      { zh: "给你的吵架风格配一个道具。", en: "Pick a prop for your arguing style.", o: [["joke note", "手机：表情包和小作文都在里面", "A phone: the stickers and the essays are both in there"], ["cold peace", "一杯温水", "A glass of warm water"], ["law after", "一块白板，用来复盘", "A whiteboard, for the replay"], ["fire cry", "一个喇叭，和一包纸巾", "A megaphone and a pack of tissues"]] }
    ]
  };

  /* 大五人格：五个维度各 6 句（3 句正向、3 句反向，反向的倒过来计分），共 30 句。
     五个维度来自心理学的五因素模型；句子参考公共领域 IPIP 题库的写法（Goldberg, 1992），全部自己写。
     句子写法：[维度, 中文, 英文, 1 或 -1]。结果不分「型」，只说五个维度各在什么位置，再点出最鲜明的那一面。 */
  T.big5 = {
    style: "5", cover: "·", kind: "trait",
    zh: ["大五人格：五个维度看自己", "大五人格"], en: ["The Big Five: you in five dimensions", "Big Five"],
    note: { zh: "大五人格是心理学里研究得最多的人格模型；这里是自己写的简版，不是诊断。30 题，约 3 分钟。", en: "The Big Five is the most researched personality model in psychology. This is our own short form, not a diagnosis. 30 statements, about 3 minutes." },
    dims: {
      E: { zh: ["外向性", "外向"], en: ["Extraversion", "E"], more: { zh: ["你的能量更多来自外面的人和事，还是来自自己的内心。", "你这一项偏高：和人在一起让你有劲，想到就说，气氛常常是你带起来的。", "你这一项偏低：你更安静，喜欢深一点的交流和自己的时间。这不是害羞，是你充电的方式不一样。", "你在中间：能热闹也能独处，看场合，也看对面是谁。"], en: ["Whether your energy comes more from the people and activity around you, or from your own inner world.", "You score high here: being with people energises you, you speak as you think, and you often set the mood.", "You score low here: you're quieter and prefer deeper talks and time alone. It isn't shyness. You simply recharge differently.", "You're in the middle: lively or solitary, as the occasion and the company call for."] } },
      A: { zh: ["宜人性", "宜人"], en: ["Agreeableness", "A"], more: { zh: ["和人相处时，你更看重和气与体谅，还是更看重直接与立场。", "你这一项偏高：你体贴、好商量，容易站在别人的角度想。别人在你身边觉得安全。", "你这一项偏低：你直接、有立场，不轻易被说服。需要有人说真话的时候，大家会想到你。", "你在中间：该让的时候让，该坚持的时候坚持。"], en: ["Whether, with others, you lean toward warmth and consideration, or toward directness and holding your ground.", "You score high here: considerate, easy to work things out with, and quick to see the other side. People feel safe around you.", "You score low here: direct, firm in your position and not easily talked round. When someone needs to hear the truth, people think of you.", "You're in the middle: you give way when it makes sense and hold firm when it matters."] } },
      C: { zh: ["尽责性", "尽责"], en: ["Conscientiousness", "C"], more: { zh: ["你做事更靠计划和自律，还是更靠灵活和当下的感觉。", "你这一项偏高：你有条理、靠得住，说到做到。事情交给你，别人就不用再想了。", "你这一项偏低：你随性、灵活，不喜欢被计划框住。临时有变化，你反而是最从容的那个。", "你在中间：重要的事你会认真安排，其他的顺其自然。"], en: ["Whether you get things done by planning and self-discipline, or by flexibility and the feel of the moment.", "You score high here: organised, dependable, true to your word. Once something is in your hands, others stop worrying about it.", "You score low here: spontaneous and flexible, not fond of being boxed in by plans. When things change at the last minute, you're the calmest one there.", "You're in the middle: you plan carefully for what matters and let the rest unfold."] } },
      S: { zh: ["情绪稳定性", "稳定"], en: ["Emotional Stability", "S"], more: { zh: ["遇到压力和坏消息时，你的情绪比较平稳，还是感受得比较强烈。", "你这一项偏高：你稳得住，坏情绪来得慢、走得快。乱的时候，别人看着你就安心。", "你这一项偏低：你感受得深，也更早察觉到不对劲。这份敏感让你细腻、有同理心；累的时候，可以多给自己一点缓冲。", "你在中间：大多数时候平稳，遇到在意的事也会起波澜。"], en: ["Whether, under pressure or bad news, your feelings stay fairly even or run strong.", "You score high here: you stay steady. Bad moods arrive slowly and leave fast. In a mess, people look at you and relax.", "You score low here: you feel things deeply and sense trouble early. That sensitivity makes you perceptive and empathetic. When you're tired, you could give yourself a little more room.", "You're in the middle: steady most of the time, stirred when something matters to you."] } },
      O: { zh: ["开放性", "开放"], en: ["Openness", "O"], more: { zh: ["你对新的想法、新的体验有多大的胃口。", "你这一项偏高：你好奇、爱想象，喜欢没见过的东西和没想过的问题。", "你这一项偏低：你务实、脚踏实地，更相信试过的、管用的办法。", "你在中间：对新东西有兴趣，但也要看它实不实用。"], en: ["How big your appetite is for new ideas and new experiences.", "You score high here: curious and imaginative, drawn to things you haven't seen and questions you haven't asked.", "You score low here: practical and grounded, with more trust in what's been tried and works.", "You're in the middle: interested in the new, as long as it's also useful."] } }
    },
    r: {
      Eh: { zh: ["外向", "人越多，你越亮。", "五项里，你最鲜明的是外向性偏高。和人在一起让你有劲，很多事是你一句“走啊”才发生的。"], en: ["Outgoing", "The more people, the brighter you get.", "Of the five, your clearest trait is high extraversion. People energise you, and many things only happen because you said “let's go.”"] },
      El: { zh: ["内敛", "话不多，但每一句都算数。", "五项里，你最鲜明的是外向性偏低。你把能量留给少数的人和重要的事，安静是你的主场。"], en: ["Reserved", "Few words, and each one counts.", "Of the five, your clearest trait is low extraversion. You save your energy for a few people and the things that matter. Quiet is your home ground."] },
      Ah: { zh: ["体贴", "你先想到的，常常是别人。", "五项里，你最鲜明的是宜人性偏高。你容易体谅人，身边的人因为你而松一口气。"], en: ["Considerate", "Your first thought is often for someone else.", "Of the five, your clearest trait is high agreeableness. You understand people easily, and those around you breathe easier for it."] },
      Al: { zh: ["直率", "真话，从你这里听得到。", "五项里，你最鲜明的是宜人性偏低。你有立场、不绕弯，重要的时刻敢说别人不敢说的。"], en: ["Straightforward", "The truth can be heard from you.", "Of the five, your clearest trait is low agreeableness. You hold your ground, skip the detours, and say what others won't when it matters."] },
      Ch: { zh: ["自律", "说到，就做到。", "五项里，你最鲜明的是尽责性偏高。你有计划、靠得住，事情到你手里就有了着落。"], en: ["Disciplined", "Said is done.", "Of the five, your clearest trait is high conscientiousness. You plan, you deliver, and things land safely once they reach you."] },
      Cl: { zh: ["随性", "计划赶不上变化，你刚好不怕变化。", "五项里，你最鲜明的是尽责性偏低。你灵活、不较劲，临场反应常常比计划更好用。"], en: ["Spontaneous", "Plans change. You don't mind.", "Of the five, your clearest trait is low conscientiousness. You're flexible and unfussy, and your improvising often works better than a plan."] },
      Sh: { zh: ["沉稳", "外面再乱，你这里是静的。", "五项里，你最鲜明的是情绪稳定性偏高。坏情绪在你这里待不久，别人会因为你而安心。"], en: ["Steady", "However loud it gets outside, it's quiet where you are.", "Of the five, your clearest trait is high emotional stability. Bad moods don't stay long with you, and people feel calmer for having you near."] },
      Sl: { zh: ["敏锐", "别人还没察觉，你已经感觉到了。", "五项里，你最鲜明的是情绪稳定性偏低，也就是感受更强烈。你细腻、有同理心，很早就能察觉变化。"], en: ["Sensitive", "You feel it before anyone else notices.", "Of the five, your clearest trait is lower emotional stability, which means stronger feelings. You're perceptive and empathetic, and you pick up on change early."] },
      Oh: { zh: ["好奇", "没见过的，你都想看看。", "五项里，你最鲜明的是开放性偏高。新想法、新地方、新问题，都让你来劲。"], en: ["Curious", "If you haven't seen it, you want to.", "Of the five, your clearest trait is high openness. New ideas, new places and new questions all wake you up."] },
      Ol: { zh: ["务实", "管用的，才是好的。", "五项里，你最鲜明的是开放性偏低。你脚踏实地，相信试过的办法，不为新而新。"], en: ["Practical", "If it works, it's good.", "Of the five, your clearest trait is low openness. You're grounded, trust what's been tested, and don't chase novelty for its own sake."] },
      mid: { zh: ["居中", "哪一面都有一点，看场合。", "五项里，你没有哪一项特别偏，五个维度都在中间一带。能热闹也能安静，能计划也能随性，你会跟着场合和对面的人调整。"], en: ["Balanced", "A little of every side, depending on the day.", "None of the five leans far either way: all your dimensions sit around the middle. Lively or quiet, planned or spontaneous, you adjust to the occasion and the company."] }
    },
    items: [
      ["E", "聚会上，我常常是先开口的那个。", "At a gathering, I'm often the first to speak.", 1],
      ["A", "别人的麻烦，我不太想管。", "Other people's problems don't interest me much.", -1],
      ["C", "答应的事，我会按时做完。", "I finish what I promised, on time.", 1],
      ["S", "一点小事就能让我烦半天。", "Small things can bother me for hours.", -1],
      ["O", "我喜欢琢磨抽象的问题。", "I enjoy thinking about abstract questions.", 1],
      ["E", "我更喜欢待在不显眼的位置。", "I'd rather stay out of the spotlight.", -1],
      ["A", "别人难过的时候，我很容易感觉到。", "I notice quickly when someone is upset.", 1],
      ["C", "我的东西经常找不到。", "I often can't find my things.", -1],
      ["S", "遇到突发状况，我能保持冷静。", "I stay calm when something unexpected happens.", 1],
      ["O", "我更喜欢熟悉的做法，不太想换。", "I prefer the familiar way and rarely want to change.", -1],
      ["E", "认识新的人让我兴奋。", "Meeting new people excites me.", 1],
      ["A", "争起来的时候，我很难让步。", "In a disagreement, I find it hard to give way.", -1],
      ["C", "做事之前，我喜欢先列个计划。", "I like to make a plan before I start.", 1],
      ["S", "我经常担心还没发生的事。", "I often worry about things that haven't happened.", -1],
      ["O", "没试过的东西，我总想试试。", "If I haven't tried it, I want to.", 1],
      ["E", "和不熟的人聊天，我很快就没话说了。", "With people I don't know well, I soon run out of things to say.", -1],
      ["A", "我愿意花时间帮别人的忙。", "I'm happy to spend time helping others.", 1],
      ["C", "事情我常常拖到最后一刻。", "I often leave things to the last minute.", -1],
      ["S", "坏心情在我这里过得很快。", "Bad moods pass quickly for me.", 1],
      ["O", "艺术展、诗歌这类东西，我提不起兴趣。", "Art shows and poetry don't do much for me.", -1],
      ["E", "人多的时候，我的话会变多。", "I talk more when there are more people.", 1],
      ["A", "我说话比较直，不太顾及对方的感受。", "I speak bluntly, without much thought for feelings.", -1],
      ["C", "细节我会检查两遍。", "I check the details twice.", 1],
      ["S", "我的情绪起伏比较大。", "My moods go up and down a lot.", -1],
      ["O", "我的脑子里经常冒出奇怪的点子。", "Odd ideas pop into my head all the time.", 1],
      ["E", "热闹过后，我需要一个人待很久。", "After a lively event, I need a long time alone.", -1],
      ["A", "我倾向于先相信别人是善意的。", "I tend to assume people mean well.", 1],
      ["C", "开了头的事，我常常没做完。", "I often don't finish what I start.", -1],
      ["S", "大多数时候，我心里是踏实的。", "Most of the time, I feel settled.", 1],
      ["O", "太理论的讨论，我听着就走神。", "Very theoretical talk makes my mind wander.", -1]
    ]
  };
  /* 每个维度的百分比：正向句子按回答计分（0–4），反向句子倒过来（4 − 回答）；没答的按中间算 */
  function traitScores(id, answers) {
    var t = T[id], s = {}, n = {}; Object.keys(t.dims).forEach(function (k) { s[k] = 0; n[k] = 0; });
    t.items.forEach(function (it, i) { var v = answers[i] == null ? 2 : answers[i]; s[it[0]] += it[3] < 0 ? 4 - v : v; n[it[0]]++; });
    return Object.keys(t.dims).map(function (k) { return [k, Math.round(s[k] / (n[k] * 4) * 100)]; });
  }
  /* 最鲜明的一面：离 50% 最远的那个维度（一样远取靠前的），高于等于 50 是 h，低于是 l；
     最远的那个也还在「中间」那一档，就是 mid：报告里写的是「中间」，标题不能说它偏高偏低 */
  function traitTop(id, answers) { var best = null; traitScores(id, answers).forEach(function (x) { if (!best || Math.abs(x[1] - 50) > Math.abs(best[1] - 50)) best = x; }); return traitBand(best[1]) === 3 ? "mid" : best[0] + (best[1] >= 50 ? "h" : "l"); }
  function traitBand(p) { return p >= 60 ? 1 : p < 40 ? 2 : 3; }   /* 对应 more 里的第 1（偏高）/ 2（偏低）/ 3（中间）句 */

  /* ---------- 2026-12-18 新增：精神年龄 / 职业兴趣 / 谁更可能 ---------- */
  /* 精神年龄：8 题，每题问一个地方（胃、作息……），每个选项就是一个岁数；8 个岁数的平均数是结果。
     选项写法：[岁数, 中文, 英文]；part 是这一题问的地方。 */
  T.age = {
    kind: "age", style: "a", zh: ["你的精神年龄是几岁", "精神年龄"], en: ["How old are you on the inside?", "Inner Age"],
    desc: { zh: "胃几岁，脾气几岁，作息又是几岁？8 道题，看看你心里住着几个年纪的人。不用注册，仅供娱乐。", en: "Eight quick questions to find out how old your stomach, temper and bedtime really are." },
    r: {
      a0: { zh: ["还没放学", "书包一扔，先玩再说。", "你身上大部分地方还在课间十分钟：想要就说想要，高兴就跑起来。大人那一套你不是不会，是觉得不急。"], en: ["Still at Recess", "Bag down. Play first.", "Most of you is still on a ten-minute break: you say what you want and run when you're happy. You know how to be a grown-up. You just don't see the hurry."] },
      a1: { zh: ["正是爱玩的时候", "累是累，但叫我我还是会去。", "你心里的那个人刚搬出来住，什么都想试一下。会熬夜，会上头，也会第二天后悔，然后下次还去。"], en: ["Out Past Midnight", "Tired, yes. Still coming if you call.", "The person inside you has just moved out and wants to try everything. They stay up, get carried away, regret it in the morning, and go again."] },
      a2: { zh: ["白天大人，晚上小孩", "该负责的负责，该耍赖的耍赖。", "你心里住着好几个年纪的人，轮流值班。大多数人也是这样：开会的时候来一个稳的，关上门换一个爱玩的。"], en: ["Adult by Day", "Responsible till six. Then all bets are off.", "Several ages live in you and take shifts. Most people are like this: a steady one goes to the meeting, and a playful one takes over once the door is shut."] },
      a3: { zh: ["能玩，但要先坐下", "热闹可以看，位子要先占好。", "你还是爱玩的，只是学会了挑：挑人，挑时间，挑椅子。几个年纪的你商量过了，决定舒服最重要。"], en: ["Fun, but Seated", "Happy to join. Where do I sit?", "You still like fun. You've simply learned to choose: the people, the hour, the chair. All your inner ages had a meeting and voted for comfort."] },
      a4: { zh: ["提前想开的人", "别人还在急，你已经把茶泡上了。", "很多事到你这里，火就小了一半。你不是没脾气，是算过了，不划算。朋友遇到事，会先想到问你一句。"], en: ["Calm Ahead of Schedule", "They're still rushing. Your tea is ready.", "By the time trouble reaches you, half the heat is gone. You do have a temper. You did the sums and it wasn't worth it. Friends think of asking you first."] },
      a5: { zh: ["活明白了", "急什么，先把饭吃了。", "你心里坐着一位见过世面的长辈，手边有热水，抽屉里什么都有。年轻人的热闹你爱看，看完准时回家。"], en: ["Seen It All", "What's the rush? Eat first.", "A well-travelled elder sits inside you, with hot water at hand and a drawer that has everything. You enjoy watching the young ones make noise, and then you go home on time."] }
    },
    q: [
      { part: ["胃", "stomach"], zh: "今天的晚饭，你说了算。", en: "Dinner tonight is entirely up to you.", o: [[21, "火锅，能叫几个人叫几个人", "Hotpot, and invite everyone I can"], [6, "薯条和冰淇淋，先吃甜的", "Chips and ice cream. Ice cream first"], [66, "喝点粥，晚上不吃太多", "A little soup. Nothing heavy at night"], [38, "都行，但得有个青菜", "Anything, as long as there's a green vegetable"]] },
      { part: ["作息", "bedtime"], zh: "周五晚上十一点，你在？", en: "Friday, 11 p.m. Where are you?", o: [[41, "看剧，看到一半睡着了", "Asleep halfway through an episode"], [69, "已经睡醒一觉了", "Already woken up from my first sleep"], [20, "刚出门", "Just leaving the house"], [8, "假装睡了，其实在被窝里看东西", "Pretending to sleep, reading under the covers"]] },
      { part: ["钱包", "wallet"], zh: "看到一个没什么用、但很可爱的小东西。", en: "You spot something useless but very cute.", o: [[7, "要！要两个！", "Want it! Want two!"], [37, "放进购物车，等它降价", "Put it in the cart and wait for a sale"], [24, "买了，理由是“今天辛苦了”", "Bought. Reason: “I've had a long day”"], [72, "家里有个差不多的，还能用", "There's one like it at home. Still works"]] },
      { part: ["耳朵", "ears"], zh: "朋友把音乐开得很大声。", en: "Your friend turns the music up loud.", o: [[65, "“这唱的是什么呀？”", "“What are they even singing?”"], [19, "“再大一点！”", "“Louder!”"], [43, "悄悄调低两格", "Quietly turn it down two notches"], [9, "跟着唱，歌词全是错的", "Sing along. Every word is wrong"]] },
      { part: ["脾气", "temper"], zh: "有人插队，站到了你前面。", en: "Someone cuts in line right in front of you.", o: [[26, "在心里吵了一架，吵赢了", "Have the argument in my head. I win"], [70, "算了，也不差这一个人", "Let it go. One person won't matter"], [10, "大声告诉旁边的人：“TA 插队！”", "Tell everyone nearby: “They cut in!”"], [45, "“不好意思，队尾在那边。”", "“Excuse me, the line ends over there.”"]] },
      { part: ["好奇心", "curiosity"], zh: "抽屉里翻出一个来历不明的遥控器。", en: "You find a mystery remote control in a drawer.", o: [[40, "翻到背面，找找型号", "Turn it over and look for a model number"], [5, "先按最红的那个键", "Press the reddest button first"], [64, "放回去，总有一天用得上", "Put it back. It'll come in handy one day"], [23, "拍照发群里：“谁知道这是什么？”", "Post a photo: “Anyone know what this is?”"]] },
      { part: ["社交", "small talk"], zh: "路上迎面走来一个半熟不熟的人。", en: "Someone you half know is walking towards you.", o: [[67, "站着聊了二十分钟", "We stood there chatting for twenty minutes"], [22, "低头看手机，等 TA 先走过去", "Look at my phone until they've passed"], [8, "老远就喊 TA 的名字", "Shout their name from far away"], [39, "“最近怎么样？”脚步没停", "“How've you been?” without slowing down"]] },
      { part: ["仪式感", "sense of occasion"], zh: "明天是你的生日。", en: "Tomorrow is your birthday.", o: [[12, "已经倒数两个星期了", "I've been counting down for two weeks"], [44, "差点忘了，吃顿好的就行", "Nearly forgot. A nice meal will do"], [25, "等着零点，看谁第一个发消息", "Waiting for midnight to see who texts first"], [71, "煮碗面，给家里打个电话", "Cook something simple and phone home"]] }
    ]
  };
  function ageOf(answers) { var q = T.age.q, s = 0; q.forEach(function (x, i) { s += x.o[answers[i]][0]; }); return Math.round(s / q.length); }
  function ageBand(n) { return n <= 17 ? "a0" : n <= 26 ? "a1" : n <= 34 ? "a2" : n <= 42 ? "a3" : n <= 53 ? "a4" : "a5"; }
  /* 8 个地方各几岁，从小到大：[题号, 选项, 岁数] */
  function ageParts(answers) { return T.age.q.map(function (q, i) { return [i, answers[i], q.o[answers[i]][0]]; }).sort(function (a, b) { return a[2] - b[2] || a[0] - b[0]; }); }

  /* 职业兴趣：六种兴趣（R I A S E C），每种 5 件事，只问想不想做。0–4 分，每种满分 20。
     六种的高低差不到 20 个百分点，就是「六样都沾一点」，不硬说哪一种最突出。 */
  T.holland = {
    kind: "hol", style: "6", zh: ["霍兰德职业兴趣：什么事会让你起劲", "职业兴趣"], en: ["Holland Code: what kind of work pulls you in?", "Career Interests"],
    desc: { zh: "30 件事，只问你想不想做。两分钟看清六种职业兴趣各占多少，拿到你的霍兰德代码。不用注册。", en: "Thirty activities, one question: would you like to do it? See your six career interests and your Holland code." },
    note: { zh: "问的是想不想做，不是会不会做。它帮你多看见一个方向，不替你做决定。30 题，约 2 分钟。", en: "This asks what you'd like to do, not what you're good at. It offers directions, not decisions. 30 activities, about 2 minutes." },
    ask: { zh: "不管会不会、赚不赚钱，你想做吗？", en: "Never mind skill or money. Would you like to do this?" },
    sc: { zh: ["很想做", "有点想", "无所谓", "不太想", "不想做"], en: ["Love to", "Quite like to", "Don't mind", "Rather not", "No thanks"] },
    items: [
      ["A", "给一首喜欢的歌设计封面。", "Design the cover for a song you love."],
      ["C", "把一团乱的文件，整理到一找就有。", "Sort a messy pile of files until everything is easy to find."],
      ["S", "教一个零基础的人学会一样东西。", "Teach a complete beginner how to do something."],
      ["R", "把坏掉的台灯拆开，自己修好。", "Take a broken lamp apart and fix it yourself."],
      ["I", "为了弄懂一个问题，连查三天资料。", "Spend three days reading up on one question."],
      ["E", "说服一屋子人支持你的主意。", "Win a whole room over to your idea."],
      ["S", "听朋友讲心事，陪 TA 慢慢理清楚。", "Listen to a friend's troubles and help them untangle it."],
      ["R", "在户外干一整天的活。", "Spend a whole day working outdoors."],
      ["A", "写一篇只有自己会看的小说。", "Write a story that only you will read."],
      ["C", "做一张表，把每月花销记得清清楚楚。", "Make a spreadsheet that tracks every month's spending."],
      ["E", "从零开一家小店。", "Open a small shop from nothing."],
      ["I", "用显微镜看一滴池塘里的水。", "Look at a drop of pond water under a microscope."],
      ["R", "照着图纸，做一个小木柜。", "Build a small wooden cabinet from a plan."],
      ["S", "带一群小朋友玩一下午。", "Run an afternoon of activities for a group of kids."],
      ["I", "从一堆数字里，找出问题出在哪。", "Dig through a pile of numbers to find what went wrong."],
      ["A", "布置一个房间，从墙的颜色想起。", "Design a room, starting with the colour of the walls."],
      ["E", "和对方谈价格，谈到两边都点头。", "Negotiate a price until both sides are happy."],
      ["C", "核对一份名单，一个错字都不放过。", "Check a long list of names and catch every typo."],
      ["I", "设计一个小实验，看看自己猜得对不对。", "Set up a small experiment to test a hunch."],
      ["E", "带一个小组，一起把目标拿下来。", "Lead a small team to reach a goal."],
      ["R", "学会开一台大机器，比如挖掘机。", "Learn to drive a big machine, like a digger."],
      ["C", "给一次旅行排好时间、车票和预算。", "Plan a trip's timings, tickets and budget."],
      ["A", "在舞台上，演一个和自己完全不同的人。", "Play someone completely unlike you on stage."],
      ["S", "教老人用手机和家人视频。", "Show an older person how to video-call their family."],
      ["E", "上台介绍一个新产品。", "Present a new product on stage."],
      ["A", "拍一组照片，讲一个没有台词的故事。", "Take a set of photos that tells a story without words."],
      ["R", "种一小块地，从翻土到收菜。", "Grow a small plot, from digging to harvest."],
      ["I", "读一篇讲大脑怎么工作的长文章。", "Read a long article on how the brain works."],
      ["C", "定一套大家都能照着做的流程。", "Write a step-by-step process anyone can follow."],
      ["S", "让两个闹别扭的人坐下来好好说话。", "Get two people who've fallen out to sit down and talk."]
    ],
    r: {
      R: { zh: ["现实型", "东西拿在手里，心里才踏实。", "六种兴趣里，你最想做的是动手的事。比起讨论一个方案，你更想看它立在那里、转起来、长出来。"], en: ["Realistic", "Better when it's in your hands.", "Of the six, hands-on work pulls you most. You'd rather see a thing standing, running or growing than sit through a talk about it."], s: ["现实", "Realistic"],
        more: { zh: ["和东西打交道：工具、机器、植物、动物。", "能动手，能走动，做完看得见成果。少一点会议，多一点现场。", "木工与修复、工程施工、园艺与农业、机械维修、户外与运动。", "你对修修补补的兴趣不大。找个会修的朋友，也很好。"], en: ["Working with things: tools, machines, plants, animals.", "Using your hands, moving around, and seeing a finished result. Fewer meetings, more time on site.", "Carpentry and restoration, construction, gardening and farming, mechanics, outdoor and sports work.", "Fixing things doesn't excite you much. A friend who can is just as good."] } },
      I: { zh: ["研究型", "别人问怎么办，你先问为什么。", "六种兴趣里，你最想做的是弄明白。一个问题没想通，会在你脑子里转好几天，而你还挺享受。"], en: ["Investigative", "They ask how. You ask why.", "Of the six, figuring things out pulls you most. An unsolved question can circle your head for days, and you rather enjoy it."], s: ["研究", "Investigative"],
        more: { zh: ["和问题打交道：观察、分析、找原因。", "有整块的安静时间，允许你往深处想，不催你马上给答案。", "科学研究、数据分析、编程、医学、用户研究。", "你更想直接用起来，不太关心里面是怎么转的。"], en: ["Working with questions: observing, analysing, finding causes.", "Long quiet stretches, room to go deep, and nobody demanding an answer by noon.", "Science, data analysis, programming, medicine, user research.", "You'd rather just use it than know how it works inside."] } },
      A: { zh: ["艺术型", "有标准答案的事，你总想改两笔。", "六种兴趣里，你最想做的是创造。照着做会让你犯困，留一块空白给你，你就醒了。"], en: ["Artistic", "Given a right answer, you'd still change it a little.", "Of the six, making things up pulls you most. Following instructions makes you sleepy. A blank space wakes you up."], s: ["艺术", "Artistic"],
        more: { zh: ["和表达打交道：文字、图像、声音、表演。", "有发挥的余地，时间灵活，结果不止一种。", "设计、写作、摄影与影像、音乐、表演、空间布置。", "你更喜欢有章法的事。留白太多，反而不知道从哪开始。"], en: ["Working with expression: words, images, sound, performance.", "Room to play, flexible hours, and more than one right result.", "Design, writing, photography and film, music, acting, interiors.", "You prefer things with a clear method. Too much blank space makes it hard to start."] } },
      S: { zh: ["社会型", "看到别人变好，你比 TA 还高兴。", "六种兴趣里，你最想做的是帮到人。事情办完了你会松口气，人笑了你才会开心。"], en: ["Social", "Their good news makes your day.", "Of the six, helping people pulls you most. Finishing the task is a relief. Seeing someone smile is the reward."], s: ["社会", "Social"],
        more: { zh: ["和人打交道：教、陪伴、照顾、调解。", "身边有人，能合作，看得到自己帮上了谁。", "教育、护理与康复、心理咨询、社区服务、人员培训。", "整天和人打交道会让你累。能安静做自己的事，你更自在。"], en: ["Working with people: teaching, supporting, caring, mediating.", "Having people around, working together, and seeing who you've helped.", "Education, nursing and rehabilitation, counselling, community work, training.", "Dealing with people all day tires you. You're more at ease getting on with your own thing."] } },
      E: { zh: ["企业型", "“这事能成，跟我来。”", "六种兴趣里，你最想做的是把一件事推起来。有目标、有人、有点难度，你的眼睛就亮了。"], en: ["Enterprising", "“We can do this. Come on.”", "Of the six, getting something off the ground pulls you most. Give you a goal, a few people and a bit of a challenge, and your eyes light up."], s: ["企业", "Enterprising"],
        more: { zh: ["和目标打交道：说服、谈判、带队、做生意。", "能拿主意，有清楚的目标，做成了看得到结果。", "创业、销售与商务、市场、项目管理、法律。", "你不太想站到最前面。事情做好就行，谁来讲都可以。"], en: ["Working with goals: persuading, negotiating, leading, trading.", "Having a say, a clear target, and results you can point to.", "Starting a business, sales, marketing, project management, law.", "You don't need to stand at the front. If it's done well, anyone can present it."] } },
      C: { zh: ["常规型", "你一来，乱的东西就有了位置。", "六种兴趣里，你最想做的是把事情理顺。别人看着头疼的一堆，你看到的是可以分成四类。"], en: ["Conventional", "You arrive, and everything finds its place.", "Of the six, putting things in order pulls you most. Others see a headache. You see four neat categories."], s: ["常规", "Conventional"],
        more: { zh: ["和信息打交道：整理、记录、核对、排计划。", "规则清楚，节奏稳定，做一件完成一件。", "财务与会计、行政、档案与图书、数据管理、质量检查。", "表格和流程留不住你。要用的时候，借一个模板就好。"], en: ["Working with information: sorting, recording, checking, scheduling.", "Clear rules, a steady rhythm, one thing finished after another.", "Accounting, administration, archives and libraries, data management, quality checks.", "Forms and procedures don't hold you. When you need one, borrow a template."] } },
      mid: { zh: ["六样都沾一点", "问你想做什么，你说：“都行。”", "六种兴趣的分数挨得很近，没有哪一样特别跳出来。这很常见，尤其是还没都试过的时候。挑一样你没做过的，先试一个下午，再回来看有没有变化。"], en: ["A Bit of All Six", "What would you like to do? “Any of it, really.”", "Your six interests sit close together, and none stands out. That's common, especially before you've tried them all. Pick one you've never done, give it an afternoon, then come back and see if anything moved."], s: ["", ""] }
    },
    /* 前两名的组合：六种里任取两种，15 对，每对一段 */
    pair: {
      RI: ["你想弄懂一样东西，最好还能亲手拆开看。既要动手又要动脑的事最留得住你，比如修复老物件、做测试、做第一个样品。", "You want to understand a thing, ideally by taking it apart. Work that needs both hands and head keeps you longest: restoration, testing, building the first prototype."],
      RA: ["想法要落到手里，对你才算数。木工、陶艺、布景、改装，这些做得出来的美，比说得出来的更吸引你。", "An idea only counts once it's in your hands. Woodwork, ceramics, set building, customising: beauty you can make draws you more than beauty you can describe."],
      RS: ["你喜欢的帮忙很实在：少讲道理，直接把东西修好、把人教会。教练、手艺老师、户外领队，都是这一路。", "The help you like to give is practical: less advice, more fixing things and showing how. Coaching, teaching a craft and leading trips outdoors all fit."],
      RE: ["你想把事情推起来，也愿意自己先上手。待在现场、能拍板、看得见东西一天天成形，会让你很有劲。", "You want to get things moving and don't mind going first. Being on site, making the call and watching something take shape each day gives you energy."],
      RC: ["你喜欢看得见、数得清的活。东西放在对的地方，步骤走在对的顺序，收工的那一刻最舒服。", "You like work you can see and count. Things in the right place, steps in the right order, and that good feeling when the day's work is done."],
      IA: ["你想弄明白，也想玩出新花样。没有现成答案的题目最吸引你，比如做研究、写东西、设计一种没人试过的体验。", "You want to understand, and you want to invent. Questions without ready answers attract you most: research, writing, designing something nobody has tried."],
      IS: ["你关心人，也好奇人为什么会这样。听完一个故事，你会接着想它背后的道理。心理、教育、健康这些方向，会和你聊得来。", "You care about people and wonder why they are the way they are. After a story, you keep thinking about what's behind it. Psychology, education and health may suit your curiosity."],
      IE: ["你想往深处挖，也想往前推。把复杂的东西弄懂，再讲给别人听、让它用起来，这件事能同时喂饱你的两边。", "You want to dig deep and to push forward. Understanding something complicated, then explaining it and putting it to use, feeds both sides."],
      IC: ["你爱刨根问底，也愿意一行一行地核对。数据、档案、检测这类需要耐心的事，会越做越有意思。", "You like getting to the bottom of things and don't mind checking line by line. Data, archives and testing get more interesting to you the longer you stay."],
      AS: ["你想表达，也想让人被打动。带人画画、做一档节目、写一封给某个人的信，都会让你忘了时间。", "You want to express something and to move someone. Teaching art, making a show or writing a letter to one person can make you lose track of time."],
      AE: ["你有点子，也想让很多人看见它。做品牌、策划活动、办一场展，从第一个念头到开门那天，你都想在场。", "You have ideas and want plenty of people to see them. Building a brand, planning an event, putting on a show: you want to be there from first thought to opening day."],
      AC: ["你爱天马行空，也爱整整齐齐。编辑、排版、策展、做一本手账，正好让想象力住进格子里。", "You love wild ideas and tidy rows. Editing, layout, curating or keeping a beautiful journal gives your imagination a grid to live in."],
      SE: ["你喜欢和人在一起，也喜欢带着大家往前走。组织活动、带团队、做培训，人一多你就来劲。", "You like being with people and moving them forward. Organising events, leading a team, running a workshop: the more people, the more energy you have."],
      SC: ["你照顾人的方式，是把事情安排妥当。记得每个人要什么，再一样一样落实，这会让你很满足。", "You look after people by arranging things well. Remembering what each person needs and seeing to it, one by one, leaves you satisfied."],
      EC: ["你想把事做成，也愿意把每一步写清楚。定目标、排进度、算清账，从头盯到尾，都对你的胃口。", "You want it done, and you're happy to write down every step. Setting the target, planning the schedule, balancing the books: all of it appeals to you."]
    }
  };
  var HEX = ["R", "I", "A", "S", "E", "C"];   // 六边形上的顺序，挨着的更像，正对面的最不像
  function holScores(answers) { var s = {}; HEX.forEach(function (k) { s[k] = 0; }); T.holland.items.forEach(function (it, i) { s[it[0]] += answers[i] == null ? 2 : answers[i]; }); return HEX.map(function (k) { return [k, s[k] * 5]; }); }
  /* 从高到低；一样高时，看谁的「很想做」多，再一样按六边形的顺序 */
  function holRank(answers) { var top = {}; T.holland.items.forEach(function (it, i) { if (answers[i] === 4) top[it[0]] = (top[it[0]] || 0) + 1; }); return holScores(answers).sort(function (a, b) { return b[1] - a[1] || (top[b[0]] || 0) - (top[a[0]] || 0) || HEX.indexOf(a[0]) - HEX.indexOf(b[0]); }); }
  function holTop(answers) { var r = holRank(answers); return r[0][1] - r[5][1] < 20 ? "mid" : r[0][0]; }
  function holPair(a, b) { var i = HEX.indexOf(a), j = HEX.indexOf(b), d = Math.abs(i - j); return { tx: T.holland.pair[i < j ? a + b : b + a], gap: Math.min(d, 6 - d) }; }

  /* 谁更可能：两个人各投 8 票，看两份口供对得上几条。每一票只有两种：投第一个人（0）或投第二个人（1）。
     规则：题目的顺序和意思发出去以后不能改，只能另开一版——旧链接里只有两个字母。
     链接：/play/likely/#a=名字-两个字母（第二个人投完再加 &b=名字-两个字母）。 */
  T.likely = {
    kind: "vote", two: true, style: "y", zh: ["谁更可能……", "谁更可能"], en: ["Who's more likely to…?", "Who's More Likely"],
    desc: { zh: "谁更可能迟到？谁更可能先开口？两个人各投 8 票，看看两份口供对得上几条。不用注册。", en: "Who runs late? Who makes up first? Cast eight votes each and see how many of your stories match." },
    v: [
      { zh: "约好七点见面，谁更可能七点才出门？", en: "You're meeting at seven. Who leaves home at seven?", s: ["七点才出门", "Leaves home at seven"] },
      { zh: "闹了别扭，谁更可能先开口？", en: "After a falling-out, who speaks first?", s: ["闹别扭先开口", "Speaks first after a row"] },
      { zh: "半夜十二点，谁更可能说“要不点个外卖”？", en: "It's midnight. Who says “Shall we order something?”", s: ["半夜点外卖", "Orders food at midnight"] },
      { zh: "一起看电影，谁更可能先睡着？", en: "Watching a film together, who falls asleep first?", s: ["看电影先睡着", "Falls asleep in films"] },
      { zh: "手机只剩 3% 的电，谁更可能一点不慌？", en: "Phone at 3%. Who stays perfectly calm?", s: ["3% 的电也不慌", "Calm at 3% battery"] },
      { zh: "谁更可能说“我不饿”，然后吃掉对方一半薯条？", en: "Who says “I'm not hungry,” then eats half the other's chips?", s: ["“我不饿”", "“I'm not hungry”"] },
      { zh: "出去旅行，谁更可能把行程排到每半小时？", en: "On a trip, who plans every half hour?", s: ["行程排到半小时", "Plans every half hour"] },
      { zh: "路边有只猫，谁更可能蹲下来聊五分钟？", en: "There's a cat by the road. Who stops to chat with it for five minutes?", s: ["蹲下来和猫聊天", "Stops to chat with cats"] }
    ],
    r: {
      s0: { zh: ["各说各的", "两份口供，像两个故事。", "{a} 和 {b} 投的大多对不上。这不代表不熟，只是各自记住的片段不一样。挑一条问问对方：“你是想起了哪一次？”"], en: ["Two Different Stories", "Two statements. Two plots.", "Most of the votes from {a} and {b} don't match. It doesn't mean you aren't close. You simply remember different scenes. Pick one and ask: “Which time were you thinking of?”"] },
      s1: { zh: ["对上一半", "一半是共识，一半是悬案。", "{a} 和 {b} 有一半左右说到一块去了。剩下的那几条，大概要翻聊天记录才说得清。"], en: ["About Half", "Half agreed. Half unsolved.", "{a} and {b} told the same story about half the time. The rest may need a look through the chat history."] },
      s2: { zh: ["大体一致", "平时没少观察对方。", "{a} 和 {b} 的口供大部分对得上，只有两三条各执一词。那两三条，才是今晚的话题。"], en: ["Mostly Consistent", "Somebody's been paying attention.", "{a} and {b} agree on most of it, with two or three points in dispute. Those two or three are tonight's conversation."] },
      s3: { zh: ["只差一条", "八件事，七件没有争议。", "{a} 和 {b} 只有一条没对上。找出来看看，说不定是有人不好意思承认。"], en: ["One Loose End", "Eight questions. Seven closed.", "{a} and {b} differ on just one. Go and find it. Somebody may be too shy to admit it."] },
      s4: { zh: ["口供完全一致", "八条全对上，是不是提前商量过？", "{a} 和 {b} 投得一模一样。谁会迟到，谁会先开口，你们心里都有数，而且都认。"], en: ["Stories Match Exactly", "Eight for eight. Did you rehearse this?", "{a} and {b} voted exactly alike. Who's late, who speaks first: you both know, and you both admit it."] }
    }
  };
  var VOTE_ABC = "kqcwhzmxetayfgnb";   // 4 票一个字母
  function votePack(name, v) { var n = [0, 0]; v.forEach(function (x, i) { if (x) n[i >> 2] |= 1 << (i & 3); }); return duoName(name) + "-" + VOTE_ABC.charAt(n[0]) + VOTE_ABC.charAt(n[1]); }
  function voteRead(s) { var m = /^([^\-]{0,12})-([a-z]{2})$/.exec(String(s == null ? "" : s)), n, v = [], i; if (!m) return null; n = [VOTE_ABC.indexOf(m[2].charAt(0)), VOTE_ABC.indexOf(m[2].charAt(1))]; if (n[0] < 0 || n[1] < 0) return null;
    for (i = 0; i < 8; i++) v.push(n[i >> 2] >> (i & 3) & 1); return { name: duoName(m[1]), picks: v }; }
  /* same：两个人投了同一个人；self：都说是自己；other：都说是对方 */
  function voteCompare(a, b) { var o = { n: 0, w: [0, 0], self: 0, other: 0, rows: [] }; a.forEach(function (x, i) { var k = x === b[i] ? "same" : x === 0 ? "self" : "other"; if (k === "same") { o.n++; o.w[x]++; } else o[k]++; o.rows.push([k, x]); }); return o; }
  function voteBand(n) { return n <= 2 ? "s0" : n <= 4 ? "s1" : n <= 6 ? "s2" : n === 7 ? "s3" : "s4"; }

  var ORDER = ["battery", "argue", "big5", "tea", "crush", "words", "ennea", "chakra", "birth", "city", "love", "animal", "ten", "ancient", "talent", "dusk", "work", "stroke", "likely", "age", "holland"];

  /* 计分：选中的选项给它的两个结果各加一分。越靠后的题权重略高一点点，只用来打破平局 */
  var W = [1, 1.01, 1.02, 1.04, 1.08, 1.16];
  function score(id, answers) {
    var t = T[id], s = {}, k;
    for (k in t.r) s[k] = 0;
    t.q.forEach(function (q, i) { q.o[answers[i]][0].split(" ").forEach(function (r) { s[r] += W[i]; }); });
    var best = null;
    for (k in s) if (best === null || s[k] > s[best] + 1e-9) best = k;
    return best;
  }
  /* 这个结果是被哪几道题选出来的（结果页如实列出来，不说放在谁身上都成立的话） */
  function why(id, answers, res) {
    var out = [];
    T[id].q.forEach(function (q, i) { if (q.o[answers[i]][0].split(" ").indexOf(res) >= 0) out.push({ q: i, a: answers[i] }); });
    return out;
  }
  /* 量表类（九型、脉轮）：每句话 0–4 分（4 = 很像我），同一类的分数相加，从高到低排。
     并列时看谁「很像我」选得多，再并列按出现顺序——同样的回答永远得到同样的结果 */
  function rank(id, answers) {
    var t = T[id], keys = Object.keys(t.r), s = {}, top = {};
    keys.forEach(function (k) { s[k] = 0; top[k] = 0; });
    t.items.forEach(function (it, i) { var v = answers[i] == null ? 2 : answers[i]; s[it[0]] += v; if (v === 4) top[it[0]]++; });
    var per = t.items.length / keys.length * 4;   // 每一类的满分
    return keys.map(function (k, i) { return [k, s[k], top[k], i]; }).sort(function (a, b) { return b[1] - a[1] || b[2] - a[2] || a[3] - b[3]; }).map(function (x) { return [x[0], x[1], Math.round(x[1] / per * 100)]; });
  }
  function tenType(sec) { return sec < 7.5 ? "rush" : sec < 9.3 ? "early" : sec <= 10.7 ? "exact" : sec <= 13.5 ? "late" : "slow"; }
  /* 天黑：t 对应太阳高度 6° − 24°·t。分段用的是天文学上真实的分界：
     日落（0°）、民用昏影结束（−6°）、航海昏影结束（−12°）；再往后是天文昏影，到 −18° 才算全黑 */
  /* 天黑：按太阳高度分五段。中间那段以 −6°（民用昏影结束、户外开始需要开灯）为中心，前后各 2°，
     这是“和大家差不多”的答案；比它早、比它晚才各有说法 */
  function duskType(t) { var al = 6 - 24 * t; return al >= 0 ? "a" : al > -4 ? "b" : al >= -8 ? "m" : al >= -12 ? "c" : "d"; }
  function duskAlt(t) { return 6 - 24 * t; }
  /* 一笔：只看量得出来的东西——长度、首尾距离、转弯、起落 */
  function strokeFacts(p) {
    var n = p.length, len = 0, raw = 0, i, turn = 0, abs = 0, minx = 1e9, maxx = -1e9, miny = 1e9, maxy = -1e9, prev = null, bends = 0, run = 0;
    for (i = 0; i < n; i++) { minx = Math.min(minx, p[i][0]); maxx = Math.max(maxx, p[i][0]); miny = Math.min(miny, p[i][1]); maxy = Math.max(maxy, p[i][1]); }
    var last = p[0], step = 0.03;   // 坐标已归一到画布宽度；按固定步长取样，画得快慢、触点疏密都不影响判断
    for (i = 1; i < n; i++) {
      var dx = p[i][0] - p[i - 1][0], dy = p[i][1] - p[i - 1][1]; raw += Math.hypot(dx, dy);
      var ex = p[i][0] - last[0], ey = p[i][1] - last[1];
      if (Math.hypot(ex, ey) >= step) {
        var a = Math.atan2(ey, ex); len += Math.hypot(ex, ey);   // 用取样后的长度，手抖不算弯
        if (prev !== null) { var d = a - prev; while (d > Math.PI) d -= 2 * Math.PI; while (d < -Math.PI) d += 2 * Math.PI; turn += d; abs += Math.abs(d);
          if (Math.abs(d) > 1.1) bends++; }
        prev = a; last = p[i];
      }
    }
    var gap = Math.hypot(p[n - 1][0] - p[0][0], p[n - 1][1] - p[0][1]), size = Math.hypot(maxx - minx, maxy - miny);
    len += Math.hypot(p[n - 1][0] - last[0], p[n - 1][1] - last[1]);
    return { len: len || raw, gap: gap, size: size, turn: turn, abs: abs, bends: bends, rise: p[0][1] - p[n - 1][1], ms: p[n - 1][2] - p[0][2], w: maxx - minx, h: maxy - miny };
  }
  /* 一笔的三个读数：快慢（每秒走过几个纸宽）、大小（外框占纸的比例）、圆还是带角（急弯的密度）。
     只是把量到的数分档，不做任何推断 */
  function strokeTraits(f) {
    var sec = Math.max(0.05, f.ms / 1000), v = f.len / sec, area = Math.max(1, Math.min(100, Math.round((f.w || 0) * (f.h || 0) / 1.08 * 100)));
    return { v: v, area: area, pace: v < 0.45 ? 0 : v > 1.3 ? 2 : 1, span: f.size < 0.45 ? 0 : f.size > 0.95 ? 2 : 1, edge: f.bends >= 3 || (f.bends >= 1 && f.bends / Math.max(0.3, f.len) > 0.9) ? 2 : f.bends === 0 && f.abs > 1.2 ? 0 : 1 };
  }
  function strokeType(f) {
    if (f.size < 0.07) return "dot";
    if (Math.abs(f.turn) > 9 && f.abs - Math.abs(f.turn) < 3.2 && f.bends < 3) return "spiral";   // 一直朝同一边转了一圈半以上
    if (Math.abs(f.turn) > 9 || f.abs > 11) return f.bends >= 4 && Math.abs(f.turn) < 6 && f.abs < 16 ? "zigzag" : "knot";   // 来回转了很多：一团
    if (f.gap < f.size * 0.28 && Math.abs(f.turn) > 4 && f.abs - Math.abs(f.turn) < 3) return "circle";
    if (f.gap / f.len > 0.97) return "straight";
    if (f.bends >= 2) return "zigzag";
    if (f.rise > f.size * 0.33) return "up";
    if (f.rise < -f.size * 0.33) return "down";
    if (Math.abs(f.turn) > 1.2 && f.abs - Math.abs(f.turn) < 0.9) return "arc";   // 只朝一边弯，没有来回
    return "wave";
  }

  var api = { T: T, ORDER: ORDER, rank: rank, score: score, why: why, tenType: tenType, duskType: duskType, duskAlt: duskAlt, strokeFacts: strokeFacts, strokeType: strokeType, strokeTraits: strokeTraits,
    pctOf: pctOf, pctBand: pctBand, pctWhy: pctWhy, duoName: duoName, duoPack: duoPack, duoRead: duoRead, duoCompare: duoCompare, traitScores: traitScores, traitTop: traitTop, traitBand: traitBand };
  api.birthCalc = birthCalc; api.birthValid = birthValid; api.MAJ = MAJ;
  api.ageOf = ageOf; api.ageBand = ageBand; api.ageParts = ageParts; api.holScores = holScores; api.holRank = holRank; api.holTop = holTop; api.holPair = holPair; api.HEX = HEX;
  api.votePack = votePack; api.voteRead = voteRead; api.voteCompare = voteCompare; api.voteBand = voteBand;
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PlayData = api;
})(typeof window !== "undefined" ? window : globalThis);
