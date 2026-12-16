/* 隐藏天赋：五条线索一路问下来（小时候 / 老被说的毛病 / 不用学就会 / 回血还是抽干 / 羡慕谁），再对最像的几个追问。
   全部在浏览器里算，选了什么不上传 */
(function(){
"use strict";
var K=["read","start","finish","story","calm","taste","link","dig"];
var o=function(a){var r={};K.forEach(function(k,i){r[k]={zh:a[i][0],en:a[i][1]}});return r};
var STEPS=[
{id:"kid",max:3,zh:"16 岁以前，没人逼你，你也会一直做的是？",en:"Before 16, what did you do for hours without anyone asking?",lab:["小时候","As a kid"],o:o([
 ["坐在大人旁边，猜谁在生谁的气","Sat near the grown-ups and worked out who was cross with whom"],["想一个新玩法，喊大家一起来","Invented a game and got everyone to play"],["把书桌、文具、卡片一样样排好","Put my desk, pens and cards in order, one by one"],["讲故事，讲到别人不想走","Told stories until nobody wanted to leave"],
 ["别人吵成一团，我在旁边想办法","Worked out what to do while everyone else argued"],["一张画、一身衣服，改到看着对","Kept changing a drawing or an outfit until it looked right"],["把两拨不认识的朋友约到一起","Brought two sets of friends together"],["把东西拆开，看里面是什么","Took things apart to see what was inside"]])},
{id:"flaw",max:3,zh:"从小到大，你老被说的毛病是？",en:"Which “flaw” have people always pointed out?",lab:["老被说","People say"],o:o([
 ["太敏感，想太多","Too sensitive, overthinks"],["坐不住，三分钟热度","Restless, never sticks with anything"],["太较真，不会变通","Too strict, won't bend"],["话太多，爱插嘴","Talks too much, interrupts"],
 ["冷冷的，没反应","Cold, no reaction"],["太挑，难伺候","Picky, hard to please"],["爱凑热闹，管闲事","In everyone's business"],["钻牛角尖，问个没完","Gets stuck on things, endless questions"]])},
{id:"easy",max:3,zh:"哪件事，你觉得根本不用学，别人却说难？",en:"What feels obvious to you, yet others say it's hard?",lab:["不用学就会","Comes naturally"],o:o([
 ["一进门，就知道气氛不对","Walking in and sensing something's off"],["没什么把握，也敢先动手","Starting before I'm sure"],["记得每一件还没做完的小事","Remembering every small thing left undone"],["把复杂的事，讲到谁都听得懂","Explaining something complicated so anyone gets it"],
 ["出了事，脑子反而更清楚","Thinking more clearly when things go wrong"],["一眼看出哪里该改","Seeing at a glance what needs changing"],["知道谁和谁应该认识","Knowing who ought to meet whom"],["从一堆信息里，找出真正的原因","Finding the real cause in a pile of information"]])},
{id:"gain",zh:"做完以后，你是哪一种？",en:"How do you feel afterwards?",lab:["做完以后","Afterwards"],a:[["还想再来一次","I want to do it again"],["没什么感觉","Nothing much"],["终于搞定了","Finally, it's over"]],o:o([
 ["陪朋友聊一件难过的事","Talking a friend through something sad"],["给一件没人做过的事开头","Starting something nobody has done"],["把拖了很久的一件事收尾","Finishing something long overdue"],["给一群人讲一件你懂的事","Explaining something you know to a group"],
 ["处理一个突发状况","Handling a sudden problem"],["把一样东西改到满意","Refining something until it's right"],["组一个局，介绍大家认识","Getting people together and introducing them"],["一个人查清楚一个问题","Getting to the bottom of a question alone"]])},
{id:"envy",max:2,zh:"你偷偷羡慕过哪种人？",en:"Who have you quietly envied?",lab:["羡慕过","Envied"],o:o([
 ["谁都愿意跟 ta 说心里话的人","Someone everybody confides in"],["想做就做，说走就走的人","Someone who just goes and does it"],["说到做到，从不掉链子的人","Someone who always delivers"],["一开口，全场都看着 ta 的人","Someone who speaks and the whole room looks up"],
 ["天塌下来都不慌的人","Someone nothing can shake"],["做什么都好看的人","Someone who makes everything look good"],["到哪儿都有朋友的人","Someone with friends everywhere"],["在一件事上钻得很深的人","Someone who goes incredibly deep on one thing"]])}
];
/* 每个天赋：能力 / 那个毛病的另一面 / 用过头的时候 / 放在哪里会发光 / 这周可以试的一件小事 */
var MORE={
read:{zh:["你能接住别人没说出口的部分：语气、停顿、眼神。","被说“太敏感”，是因为你的接收器一直开着。它让你难过得多，也让你懂得快。","会把别人的情绪当成自己的责任，聊完整个人被掏空。","访谈、咨询、客户沟通、带团队、写人物。凡是要先听懂人的地方。","下次有人说“没事”，问一句“那你现在想要陪着，还是想要办法？”"],en:["You pick up what isn't said: the tone, the pause, the look.","“Too sensitive” means your receiver is always on. It hurts more, and it understands faster.","You take other people's feelings on as your job, and end up empty.","Interviews, counselling, client work, leading a team, writing about people. Anywhere that starts with understanding someone.","Next time someone says “I'm fine,” ask: “Do you want company, or ideas?”"]},
start:{zh:["你能在信息不够的时候先迈出去，再边走边改。","被说“三分钟热度”，是因为你的力气都长在开头。很多事没有这一下，永远不会开始。","开的头太多，最后每一件都停在一半。","新项目、新市场、内容选题、活动策划。凡是从 0 到 1 的地方。","挑一件想了很久的事，今天只做十五分钟。"],en:["You can move before you have all the information, and adjust as you go.","“Never sticks with anything” means your strength sits at the beginning. Without that first push, many things would never start.","Too many beginnings, and each one stops halfway.","New projects, new markets, ideas for content, planning events. Anywhere that goes from nothing to something.","Pick one thing you've been meaning to do and give it just fifteen minutes today."]},
finish:{zh:["你能把事情一件件落到地上，别人漏掉的你都记得。","被说“太较真”，是因为你心里有一张完整的清单。别人觉得差不多了，你看得见差在哪。","什么都自己扛，停不下来，也不放心交给别人。","运营、项目管理、财务、活动执行、质量把关。凡是不能出错的地方。","写下手上还没做完的事，划掉一件其实可以不做的。"],en:["You land things one by one and remember what others drop.","“Too strict” means you carry the whole list in your head. Others say it's close enough. You can see what's missing.","You carry it all yourself, can't stop, and don't trust anyone else with it.","Operations, project management, finance, running events, quality control. Anywhere mistakes are expensive.","List what's unfinished, then cross out one thing that never needed doing."]},
story:{zh:["你能把一件事变成画面，让人愿意听下去，还记得住。","被说“话太多”，是因为你想把看见的东西递给别人。换个台子，这就是表达力。","为了好听，把事情说得比原来满；或者一直在讲，忘了听。","演讲、主持、教学、短视频、销售、写作。凡是要让人听进去的地方。","把今天遇到的一件小事，用三句话讲给一个人听。"],en:["You turn events into pictures people want to hear and can remember.","“Talks too much” means you want to hand people what you've seen. On the right stage, it's called expression.","You stretch things because it sounds better, or keep talking and forget to listen.","Speaking, hosting, teaching, short video, sales, writing. Anywhere people need to take something in.","Take one small thing from today and tell it to someone in three sentences."]},
calm:{zh:["压力一上来，你的注意力反而收得更紧，先看见能做的那一步。","被说“没反应”，是因为你先处理事情，再处理感觉。你不是不在乎，是晚一点才在乎。","把自己的害怕和累一直往后推，推到没人知道你也需要帮忙。","急救、现场控场、危机公关、谈判、直播、运维。凡是会突然出事的地方。","告诉一个你信任的人：今天有一件事，其实我也有点慌。"],en:["Under pressure your focus narrows, and you see the next workable step.","“No reaction” means you deal with the problem first and the feeling later. You do care. It just arrives late.","You keep pushing your own fear and tiredness back until nobody knows you need help too.","Emergency work, running live events, crisis communication, negotiation, live streaming, systems on call. Anywhere things suddenly go wrong.","Tell someone you trust: “There was one thing today that scared me a bit, too.”"]},
taste:{zh:["你能分清“还行”和“对了”中间那一点点，而且说得出哪里不对。","被说“太挑”，是因为你的标准在别人看不见的地方。没有这份挑，东西只会停在还行。","永远差一点，迟迟拿不出来；也容易让身边的人觉得怎么做都不够好。","设计、剪辑、选品、品牌、编辑、穿搭。凡是要判断好坏的地方。","挑一样已经做到八分的东西，今天就发出去。"],en:["You can tell “fine” from “right”, and say exactly what's off.","“Picky” means your standard lives where others don't look. Without it, things would stay merely fine.","It's never quite ready, so it never goes out. And people near you may feel nothing is good enough.","Design, editing, curating, branding, publishing, styling. Anywhere someone has to judge quality.","Take one thing that's already at eighty percent and send it out today."]},
link:{zh:["你脑子里存着很多人，知道谁缺什么、谁刚好有。","被说“爱管闲事”，是因为你看得见人和人之间那条还没连上的线。","谁的忙都帮，自己的事排到最后；认识很多人，却没几个能说累。","社群、商务合作、招聘、活动、公关。凡是靠人和人接起来的地方。","介绍两个应该认识的人，只说一句为什么。"],en:["You keep people in your head: who needs what, and who happens to have it.","“In everyone's business” means you can see the line between two people that nobody has joined yet.","You help everyone and leave yourself till last. You know many people, and few you can tell you're tired.","Communities, partnerships, recruiting, events, public relations. Anywhere that runs on people meeting people.","Introduce two people who should know each other, with one line on why."]},
dig:{zh:["你不满足于“就是这样”，会一直往下问，问到真正的原因。","被说“钻牛角尖”，是因为别人停下的地方，你才刚开始有兴趣。","查得太久，迟迟不动手；或者在一个小点上耗光力气。","研究、数据分析、写代码、调查、写深度内容。凡是要弄明白为什么的地方。","给一个想了很久的问题定一小时，到点就写下现在的答案。"],en:["“That's just how it is” isn't enough for you. You keep asking until you reach the real reason.","“Gets stuck on things” means you're only getting interested where others stop.","You research too long and don't act, or spend everything on one tiny point.","Research, data, code, investigation, long-form writing. Anywhere someone needs to know why.","Give one long-standing question exactly an hour, then write down the answer you have."]}};
/* 两个天赋放在一起，会变成什么 */
var PAIR={
"read start":["先看懂一个人，再敢走近 ta 的那一步。","You understand someone first, and then dare to step closer."],
"finish read":["你记得每个人说过的小事，而且真的去做了。","You remember the small things people said, and you actually do them."],
"read story":["你能把别人说不出口的话，替 ta 讲出来。","You can say out loud what others can't find words for."],
"calm read":["别人崩溃的时候，你接得住，也站得稳。","When someone falls apart, you can hold them and stay standing."],
"read taste":["你做的东西让人觉得“这就是在说我”。","What you make leaves people thinking, “That's me.”"],
"link read":["你知道谁需要谁，也知道该在什么时候开口。","You know who needs whom, and when to say so."],
"dig read":["你对人好奇，不听答案，听答案后面的原因。","You're curious about people. You listen past the answer to the reason behind it."],
"finish start":["少见的组合：敢开头，也肯收尾。一个人就能把事做成。","A rare pair: you'll start it and you'll finish it. You can carry a thing alone."],
"start story":["你一讲，别人就想跟着你出发。","You talk, and people want to set off with you."],
"calm start":["没把握的时候，你照样敢走，而且不慌。","You move without certainty, and without panic."],
"start taste":["你敢先做出来，又不肯让它随便出门。","You'll make it first, but you won't let it out half-right."],
"link start":["一个念头，加几个对的人，你就能攒出一件事。","One idea plus the right few people, and you've got something going."],
"dig start":["你边做边查，别人还在想，你已经试出答案了。","You learn by doing. While others think, you've already tested it."],
"finish story":["你讲得动听，也交得出东西，所以别人信你。","You speak well and you deliver, so people believe you."],
"calm finish":["越到最后关头，你越靠得住。","The closer to the deadline, the more people can count on you."],
"finish taste":["细节到你手里就不会糊弄，每一处都经得起看。","Nothing gets fudged in your hands. Every corner holds up."],
"finish link":["你组的局不会散，因为后面的事你都记着。","What you bring together stays together, because you remember the rest."],
"dig finish":["问得深，也收得住，你能把复杂的事做成一套方法。","You go deep and still close it out. You turn complicated things into a method."],
"calm story":["场面再乱，你一开口，大家就安静下来。","However messy it gets, you speak and the room settles."],
"story taste":["你知道哪个词重一分就过了，所以你的话有分寸，也有画面。","You know which word would be one too many, so what you say has measure and colour."],
"link story":["你是那个让一屋子陌生人聊起来的人。","You're the one who gets a room of strangers talking."],
"dig story":["你先弄懂，再讲到谁都懂，这是当老师的底子。","You understand it first, then make anyone understand it. That's what teachers are made of."],
"calm taste":["别人急着交，你还看得见哪里不对。","While others rush to hand it in, you can still see what's off."],
"calm link":["两边吵起来的时候，大家会想到你。","When two sides clash, you're the one people think of."],
"calm dig":["出了问题，你不找人怪，你找原因。","When something breaks, you don't look for who. You look for why."],
"link taste":["你挑人和挑东西一样准，凑到一起就是对的。","You choose people as well as you choose things. Together, they just work."],
"dig taste":["你不只知道好看，还知道为什么好看。","You know it's beautiful, and you know why."],
"dig link":["你认识各种各样的人，是因为你对每个人的世界都想问一句。","You know all sorts of people, because you want to ask about every one of their worlds."]};
var W={kid:2,flaw:1.5,easy:3,envy:1};
/* a: {kid:[k],flaw:[k],easy:[k],envy:[k],gain:{k:1|0|-1},duel:[k]} */
function total(a,k){var s=0;for(var w in W)if((a[w]||[]).indexOf(k)>=0)s+=W[w];s+=((a.gain||{})[k]||0)*2;(a.duel||[]).forEach(function(x){if(x===k)s+=1.5});return s}
function seed(a){var h=3;["kid","flaw","easy","envy","duel"].forEach(function(w,j){(a[w]||[]).forEach(function(k){h=(h*31+K.indexOf(k)*7+j)%9973})});K.forEach(function(k){h=(h*17+((a.gain||{})[k]||0)+1)%9973});return h%8}
function rank(a){var h=seed(a);return K.map(function(k,i){return[k,total(a,k),(i+h)%8]}).sort(function(x,y){return y[1]-x[1]||x[2]-y[2]}).map(function(x){return[x[0],x[1],Math.max(4,Math.min(98,Math.round((x[1]+2)/13.5*100)))]})}
/* 主天赋不选「做完只觉得终于搞定了」的那种：会做，不等于那是你的天赋 */
function pickTop(a){var r=rank(a),g=a.gain||{},ok=r.filter(function(x){return g[x[0]]!==-1});var l=ok.length>1?ok:r;return[l[0][0],l[1][0]]}
function zone(a,k){var g=(a.gain||{})[k]||0,sk=["kid","flaw","easy"].some(function(w){return(a[w]||[]).indexOf(k)>=0});return g>0?(sk?0:1):sk?(g<0?2:1.5):(g<0?3:null)}
function duels(a){var r=rank(a).filter(function(x){return(a.gain||{})[x[0]]!==-1});if(r.length<3)r=rank(a);return[[r[0][0],r[1][0]],[r[0][0],r[2][0]]]}
function pair(x,y){return PAIR[[x,y].sort().join(" ")]}
var api={K:K,STEPS:STEPS,MORE:MORE,PAIR:PAIR,total:total,rank:rank,top:pickTop,zone:zone,duels:duels,pair:pair};
if(typeof module!=="undefined"&&module.exports)module.exports=api;else window.PlayDig=api;
})();
