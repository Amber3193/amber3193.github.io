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
    },
    q: [
      { zh: "一群人，还没有方案。", en: "A group of people, no plan yet.", o: [["start story", "我先抛个想法，大家来骂", "Throw out an idea, let them roast it"], ["read link", "问那个一直没说话的人", "Ask the one who hasn't spoken"], ["dig taste", "先看看别人怎么做的", "Look at how others did it"], ["calm finish", "定好分工和时间", "Set roles and a deadline"]] },
      { zh: "朋友最常来找你做什么？", en: "What do friends come to you for?", o: [["taste finish", "“帮我看看这个行不行”", "“Does this look right?”"], ["read calm", "“我是不是想多了”", "“Am I overthinking?”"], ["link start", "“你有没有认识的人”", "“Do you know anyone who…”"], ["dig story", "“你给我讲讲怎么回事”", "“Explain this to me”"]] },
      { zh: "突然出状况了。", en: "Something suddenly goes wrong.", o: [["calm dig", "越乱，我越安静", "The messier it gets, the quieter I am"], ["read story", "先让大家别慌", "Settle everyone first"], ["start link", "马上换条路走", "Switch to another route"], ["finish taste", "把漏的一个个补上", "Patch the gaps one by one"]] },
      { zh: "做什么会让你忘记时间？", en: "What makes you lose track of time?", o: [["taste story", "改一句话，调一个颜色", "Fixing one line, one colour"], ["dig finish", "查资料，查到凌晨", "Looking things up until 3 a.m."], ["link read", "跟有意思的人聊天", "Talking to someone interesting"], ["start calm", "做一件没人做过的事", "Doing something nobody has done"]] },
      { zh: "哪句夸奖最让你开心？", en: "Which compliment lands best?", o: [["calm link", "“还好有你在”", "“Thank goodness you're here”"], ["read dig", "“这你都能发现？”", "“How did you even notice that?”"], ["story start", "“听你说完我就想去做了”", "“Now I want to go and do it”"], ["taste finish", "“这个细节太好了”", "“That detail is perfect”"]] },
      { zh: "给你一天超能力。", en: "One day of superpowers.", o: [["read story", "听见别人心里的话", "Hear what people are thinking"], ["calm finish", "让时间停住", "Stop time"], ["start link", "想去哪就到哪", "Be anywhere instantly"], ["dig taste", "看见每样东西的过去", "See the past of any object"]] }
    ]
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
      a: { zh: ["早早点灯的人", "天刚暗一点，你就说是夜了。", "你对“要结束了”特别敏感。一段关系、一场聚会，别人还在兴头上，你已经感觉到它在变凉。"], en: ["First to Light the Lamp", "A little dim, and you called it night.", "You sense endings early. At a party, in a relationship, while others are still enjoying it, you already feel it cooling."] },
      b: { zh: ["喜欢蓝调时刻的人", "最后一点金色没了，你才松口。", "你把夜的开始，放在了颜色换掉的那一刻。你不赶，也不拖，什么时候该翻篇，你心里有数。"], en: ["Blue Hour Person", "You waited for the last gold to go.", "You put the start of night exactly where the colour turns. You don't rush or linger. You know when to turn the page."] },
      c: { zh: ["舍不得天黑的人", "已经很暗了，你还说“再等等”。", "你总能在快看不见的地方再找出一点光。别人觉得没希望的事，到你这里还能多撑一会儿。"], en: ["Not Ready for Dark", "Nearly black, and you said “wait.”", "You can always find a bit more light where it's almost gone. What others call hopeless lasts a little longer with you."] },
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
      wave: { zh: ["一道波浪", "不往上，也不往下，就这么过去了。", "你的线有起有落，最后回到差不多的高度。你的情绪不小，但你很会带着它继续走，别人常常看不出来。"], en: ["A Wave", "Not up, not down. Just through.", "Your line rose and fell, then came back to about where it started. You feel plenty, and you're good at carrying it along. People often can't tell."] }
    }
  };

  var ORDER = ["city", "love", "animal", "ten", "ancient", "talent", "dusk", "work", "stroke"];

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
  function tenType(sec) { return sec < 7.5 ? "rush" : sec < 9.3 ? "early" : sec <= 10.7 ? "exact" : sec <= 13.5 ? "late" : "slow"; }
  function duskType(t) { return t < 0.36 ? "a" : t < 0.58 ? "b" : t < 0.8 ? "c" : "d"; }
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
    return { len: len || raw, gap: gap, size: size, turn: turn, abs: abs, bends: bends, rise: p[0][1] - p[n - 1][1], ms: p[n - 1][2] - p[0][2] };
  }
  function strokeType(f) {
    if (f.size < 0.07) return "dot";
    if (Math.abs(f.turn) > 9 || f.abs > 16) return f.bends >= 4 && Math.abs(f.turn) < 6 ? "zigzag" : "knot";
    if (f.gap < f.size * 0.28 && Math.abs(f.turn) > 4) return "circle";
    if (f.gap / f.len > 0.97) return "straight";
    if (f.bends >= 2) return "zigzag";
    if (f.rise > f.size * 0.33) return "up";
    if (f.rise < -f.size * 0.33) return "down";
    return "wave";
  }

  var api = { T: T, ORDER: ORDER, score: score, why: why, tenType: tenType, duskType: duskType, strokeFacts: strokeFacts, strokeType: strokeType };
  if (typeof module !== "undefined" && module.exports) module.exports = api; else root.PlayData = api;
})(typeof window !== "undefined" ? window : globalThis);
