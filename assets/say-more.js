/* 这句话怎么说 · 内容（第二部分）：更多场景，和按关系、按目的分的回法
   # id 分量 /认法/      o 旧句子补标签   n 名字  r 一句话看懂  x 先别这样回  g 默认目的  l 默认关系  b 参考的书  m 留意
   s d h = 温柔 直接 幽默，后面 .关系.目的   关系：l 恋人 c 暧昧 f 朋友 e 长辈 w 同事 b 领导客户
   目的：y 答应靠近 n 拒绝 q 问清楚 p 安抚和好 e 收住话题   {t} 时间 {a} 做什么 {m} 金额   t 对方再回 >> 你接着回 */
(function(w){w.SAYMORE=String.raw`
# crisis
x 别说「想开点」，也别说「别人比你更惨」。 || Skip "cheer up" and "others have it worse".

# threat 98 /^(?!.*(哈哈|😂|🤣|嘿嘿))(.*)((弄|打|整)死你|杀了你|(不|敢|再|要是).{0,14}(照片|视频|聊天记录).{0,6}(发出去|发到网上|发给你(爸|妈|家|公司|老板|同事))|(?<!不)知道你(家)?(住|在)(哪|什么地方)(儿|里)?.{0,12}(等着|小心|躲|跑)|^我知道你(家)?住(在)?哪|(不然|否则|信不信).{0,6}(找人|去你(家|公司))|让你.{0,6}(不得安宁|混不下去)|(门口|楼下)(堵|等着收拾)你)|kill you|post your (photos|pictures|nudes)|i know where you live|you'll regret/
n 对方在威胁你 || They're threatening you
r 这已经超出「怎么回更好」了，你的安全排第一。 || This is past finding the right words. Your safety comes first.
x 别单独去见，也别急着删聊天记录，那是证据。 || Don't meet alone, and don't delete the chat. It's evidence.
m 有人身危险就直接报警。也把这件事告诉一个你信任的人，别一个人扛。 || If you're in danger, call the police. Tell someone you trust, too. You don't have to carry this alone.
s 我现在不方便聊，先到这里。 || I can't talk right now. Let's stop here.
d 你说的话我都保存了。请不要再联系我，再有下一次我会报警。 || I've saved what you wrote. Don't contact me again. If it happens again, I'll go to the police.

# scam 30 /验证码|安全账户|刷单|中奖.{0,12}(手续费|税|领取)|(买|要).{0,4}(充值卡|点卡)|涉(案|嫌洗钱)|(押金|保证金).{0,12}(返|退|任务)|稳赚|内幕消息|带你(赚|投资)|保证收益|账户异常.{0,10}(点|链接)|点(这个|下面).{0,4}链接|换(了)?(新)?号.{0,14}(转|借|钱)|我是你(领导|老师).{0,20}(转|汇|钱)|verification code|guaranteed (returns|profit)|gift cards?.{0,20}(code|send)|wire.{0,12}(money|funds)/
n 很像骗局 || This looks like a scam
r 提到验证码、转账、稳赚，先停一下，换一个渠道核实。 || Codes, transfers, sure profits: pause, then check through another channel.
x 验证码不要发给任何人，链接也先别点。 || Never share a code with anyone, and don't tap the link yet.
b nego
m 已经转了钱的话，马上联系银行，再报警。 || If you've already sent money, call your bank right away, then the police.
s 我先打个电话跟你确认一下，再说这件事。 || Let me call you to confirm first, then we'll talk about it.
d 涉及钱和验证码的事，我只当面或者打电话说。 || Anything about money or codes, I only handle by phone or in person.

# press 20 /私照|腿照|裸照|(去|想)?开(个)?房(?!间)|陪我睡|(跟|和)我睡|nudes?|come to my (place|hotel|room)|spend the night|stay the night/
a 8 /发(张|点|个|几张)?(你的)?(照片|自拍)|来我(家|房间|酒店|这儿)(?!.{0,4}(吃|玩|坐|拿|看|做客))|今晚(就)?别(回|走)|send (me )?(a )?(pic|photo|selfie)/
n 对方的要求有点近 || They're asking for something intimate
r 愿不愿意，以你舒不舒服为准。不用解释，也不用觉得抱歉。 || What matters is whether you're comfortable. No explanation or apology needed.
x 不想的话，别用「下次」拖着，对方会当成可以。 || If it's a no, skip "next time". They may hear it as a yes.
b cruc
s..n 这个我不太舒服，我们换一种相处方式吧。 || I'm not comfortable with that. Let's spend time another way.
s.lc.n 我喜欢和你在一起，不过这一步我还没准备好。 || I like being with you, but I'm not ready for that.
s..q 你说这个，是在开玩笑，还是认真的？ || Are you joking, or do you mean it?
d..n 不行，这个我不接受。 || No. That's not something I'll do.
d..n 我不发这种照片，也请别再提了。 || I don't send photos like that. Please don't ask again.
h..n 这个服务本店没有，以后也不上架。 || Not on the menu, and not coming soon.
g n
t 如果 TA 说「你怎么这么保守」 || If they call you uptight >> 这跟保不保守没关系，我不想，就是不想。 || It isn't about that. I don't want to, and that's enough.
t 如果 TA 道歉、停下来 || If they apologise and stop >> 谢谢你听进去了。我们慢慢来。 || Thank you for hearing me. Let's take it slowly.

# belittle 19 /除了我.{0,4}(谁|没人)|没人(会)?(要|喜欢|看得上)你|离开我你|你(也)?配(吗)?|你什么都不是|你有什么用|废物|你(真|太)?(蠢|笨|没用)|(no one|nobody) (else )?(would|will) (want|love) you|you're (useless|worthless|nothing|stupid)/
n 对方在贬低你 || They're putting you down
r 这是在评价你这个人，不是在说一件事。你不用证明自己。 || This targets you, not something you did. You don't have to prove anything.
x 别去争「我没有那么差」，一争就进了对方的题目。 || Don't argue that you're not that bad. That's playing on their terms.
b nvc,diff
m 偶尔一句是气话，经常这样就不是了。你值得被好好说话。 || Once may be temper. Often is something else. You deserve to be spoken to with respect.
s 这句话让我很难受。我们可以谈事情，但请别这样说我。 || That hurt. We can talk about the issue, but please don't speak about me like that.
s..e 我现在不想继续了。等我们都能好好说话，再聊。 || I don't want to go on like this. Let's talk when we can both be kind.
d 哪件事做得不好，你可以直接说事。说我这个人，我不接受。 || Tell me what went wrong if you like. I won't accept insults.
d..e 这样的话我不会再听第二次，先到这里。 || I won't listen to this twice. We're done for now.
t 如果 TA 说「开个玩笑而已」 || If they say it was only a joke >> 我没觉得好笑，以后别这样说了。 || I didn't find it funny. Please don't say it again.
t 如果 TA 说「我是为你好」 || If they say it's for your own good >> 为我好的话，可以换一种说法。 || Then please find a kinder way to say it.

# guilt 12 /(你要是|如果你|要是你).{0,3}(爱|在乎|喜欢|孝顺)我|我(都)?(是)?为(了)?你.{0,8}(才|付出|牺牲|放弃)|白(养|疼|对)你|没良心|你变了|对得起我|我对你(这么|那么)好|你就这么对我|if you (really )?(loved|cared)|after (all|everything) i.{0,10}(did|done)|you've changed/
n 对方在用感情要求你 || They're using feelings as leverage
r 底下可能是委屈，也可能是想让你让步。委屈可以接住，要求另外谈。 || It may be hurt, or a push for you to give in. Comfort the hurt, then discuss the request separately.
x 别急着证明「我爱你」，也别翻旧账比谁付出多。 || Don't rush to prove your love or compare who gave more.
b nvc,nego
s 听起来你觉得自己的付出没被看见。我看见了，谢谢你。这件事我们单独商量，好吗？ || It sounds like you feel unseen. I do see it, and thank you. Can we talk about this one thing separately?
s.e 您对我的好我都记着。这件事我想自己做决定，不代表我不在乎您。 || I remember everything you've done. Wanting to decide this myself doesn't mean I don't care.
s.l.p 你对我很重要。我不答应这件事，跟爱不爱你是两回事。 || You matter to me. Saying no to this has nothing to do with loving you.
d 我在乎你，这件事我也有我的想法。两个都是真的。 || I care about you, and I see this differently. Both are true.
d..q 你具体希望我做什么？直接说，我好认真想。 || What exactly would you like me to do? Say it plainly so I can really think about it.
h.lf 这顶帽子有点大，我先试戴一下，再还给你。 || That's a big hat to put on me. I'll try it on and hand it back.
t 如果 TA 说「那你就是不爱我」 || If they say "so you don't love me" >> 我爱你，这件事我也还是不同意。 || I do love you, and I still don't agree.
t 如果 TA 说出真正在意的事 || If they say what really hurts >> 原来是这个。谢谢你告诉我，我想多听一点。 || So that's it. Thank you for telling me. I'd like to hear more.

# dismiss 11 /你想(太)?多了|你(太|真|也太)(敏感|矫情|作|玻璃心)|(多大|这点|这么点|屁大)(点)?(的)?事|至于(吗|嘛)|我又不是故意|别(这么)?(小题大做|无理取闹)|你能不能(别|不要)(闹|作)|(too|so) sensitive|overreacting|overthinking|not a big deal|didn't mean it/
n 对方说你想多了 || They say you're overthinking
r 也许是想让你宽心，也许是不想谈。你的感受是真的，这一点不用争。 || They may want to calm you, or avoid the topic. Your feeling is real either way.
x 别回「对，是我矫情」，那等于把感受收回去了。 || Don't reply "yes, I'm being silly". That takes your feeling back.
b diff,nvc
s 可能你没有那个意思，但我听了确实难受。我想让你知道。 || You may not have meant it that way, but it did hurt. I wanted you to know.
s.lc.q 我不是要怪你，我是想知道，你当时是怎么想的？ || I'm not blaming you. I'd like to know what was going through your mind.
d 对你是小事，对我不是。给我五分钟，听我说完。 || It's small to you, not to me. Give me five minutes to finish.
d..e 我们对这件事的感觉不一样。我先缓一缓，晚点再说。 || We feel differently about this. I need a little time, let's talk later.
h.lcf 我想得是多，毕竟脑子闲着也是闲着。不过这件事，我是认真的。 || I do think a lot, the brain was free anyway. But this one I mean.
t 如果 TA 说「那你说」 || If they say "go on then" >> 谢谢。刚才那句话让我觉得不被在意，我希望下次你先问问我。 || Thanks. That comment made me feel unimportant. Next time, I'd like you to ask me first.
t 如果 TA 还是说「又来了」 || If they say "here we go again" >> 那今天先不说了。这件事对我重要，我们换个时间。 || Let's leave it for today. It matters to me, so let's find another time.

# jealous 10 /(跟|和|同)谁(在)?(一起|出去|聊|吃)|(那|这)个(男|女)(的|生)?是谁|你在哪(儿|里)?[?？]?$|(为什么|怎么)(给|跟|和)(他|她).{0,6}(点赞|聊|说话)|是不是有(别人|人)了|(who (are|were) you with|who('s| is) (that|he|she)|where are you\??$|seeing someone else)/
n 对方有点不安 || They're feeling insecure
r 可能是吃醋，也可能只是关心你去哪了。先让对方安心，再看要不要谈界限。 || It could be jealousy or simple concern. Reassure first, then see if boundaries need a talk.
x 别回「你管我」，也别为了省事说谎。 || Skip "none of your business", and don't lie to keep the peace.
b gott,nvc
s 和朋友在一起，吃完就回。你是不是有点担心我？ || I'm with friends and heading home after. Were you a bit worried about me?
s.l.p 就是普通朋友。你不放心的话，下次一起来，我介绍你们认识。 || Just a friend. Come along next time and I'll introduce you.
s.e 和朋友在外面呢，您放心，到家了我跟您说。 || Out with friends. Don't worry, I'll message when I'm home.
d 我在外面，十点前到家。有什么想知道的，你直接问我就好。 || I'm out, home before ten. If you want to know something, just ask me.
d.lc.q 你问这个，是担心我的安全，还是心里不踏实？我想听实话。 || Are you asking because you're worried, or because something's bothering you? I'd like the honest answer.
d.c.e 我们还在互相了解，我的行程不太习惯一直报备。 || We're still getting to know each other. I'm not used to reporting where I am.
h.lcf 和一份火锅在一起，关系很稳定。 || With a hotpot. It's getting serious.
t 如果 TA 要你发定位、拍照证明 || If they want your location or proof >> 我愿意告诉你我在哪，但我不想用证明来换信任。 || I'm happy to tell you where I am. I don't want trust to depend on proof.
t 如果 TA 说「没事，就问问」 || If they say "just asking" >> 好，想我了可以直接说。 || Okay. You can just say you miss me.

# probe 12 /你(到底)?(喜不喜欢|喜欢不喜欢|喜欢|爱不爱|爱)我(吗|么|嘛)|我们(现在)?(算|是)什么|觉得我(怎么样|咋样|如何)|有没有喜欢(的人|过我)|你有(喜欢的人|对象|男朋友|女朋友)(吗|了吗|没)|你单身吗|(do you (like|love) me|what are we|are you (single|seeing anyone)|what do you think (of|about) me)/
n 对方在探你的心意 || They want to know how you feel
r 能问出口，心里多半已经想了很久。清楚的答案比漂亮的答案好。 || They've probably thought about this for a while. A clear answer beats a pretty one.
x 别回「你猜」，也别为了不尴尬就说喜欢。 || Avoid "guess", and don't say yes just to escape the awkwardness.
b cruc
l c
s 我喜欢跟你待在一起。我想再多了解你一点，这是真话。 || I like being around you, and I want to know you better. That's the truth.
s..y 喜欢的。我也在等你问。 || I do. I was waiting for you to ask.
s..n 你很好，我很珍惜你这个朋友。只是没有往那个方向想，不想让你误会。 || You're great and I value our friendship. I just don't feel that way, and I don't want to mislead you.
s..q 你这么问，是想到什么了吗？我想先听听你的。 || What made you ask? I'd like to hear your side first.
d 有好感，但还没到下结论的时候。我们多见几次，好吗？ || I do feel something, but it's early. Can we see each other a few more times?
d..y 喜欢。你呢？ || Yes, I do. And you?
d..n 我对你没有那种感觉。早点说清楚，对你比较公平。 || I don't have those feelings. It's fairer to you to say so now.
h..y 这题我会，答案是你。 || I know this one. The answer is you.
h 本人正在审核中，目前你的分数挺高。 || Under review. Your score is looking good so far.
t 如果 TA 说「那我等你」 || If they say "I'll wait" >> 谢谢你。我想清楚了一定告诉你，不让你一直悬着。 || Thank you. I'll tell you once I know, and I won't leave you hanging.
t 如果 TA 说「我就随便问问」 || If they say "just asking" >> 好，那我也随便说说：你问了，我挺开心的。 || Okay, then casually: I'm glad you asked.

# confess 11 /(我|真的|好像)(很|好|真的|有点|一直)?喜欢(上)?你(?![这那的做家们说写穿笑唱])|我爱(上)?你|做我(女|男)(朋友|票)|(我们|要不要)?在一起(吧|好吗|好不好|怎么样)|当我(女|男)朋友|(i (really )?(like|love) you|be my (girl|boy)friend|go out with me)/
n 对方在表白 || They're telling you they like you
r 不用马上给答案，但要让对方知道，这句话你认真收到了。 || You don't owe an instant answer. Do let them know it landed.
x 别只发一个表情，也别说「你是个好人」。 || Don't answer with just an emoji, or "you're a good person".
b cruc
s.c 谢谢你告诉我，我有点紧张，也很开心。给我两天，我想认真回答你。 || Thank you for telling me. I'm nervous and happy. Give me two days, I want to answer properly.
s 谢谢你这么认真地跟我说，我会好好想一想。 || Thank you for saying it so sincerely. I'll really think about it.
s.l.y 我也爱你。今天特别想听到这句。 || I love you too. I really wanted to hear that today.
s.c.y 我也喜欢你。那从今天开始，我们好好在一起。 || I like you too. So from today, let's do this properly.
s..n 谢谢你喜欢我。我对你是朋友的感觉，不想让你抱着希望等。 || Thank you for liking me. I see you as a friend, and I don't want you to wait in hope.
d 我听到了。我现在还没有答案，周末前一定告诉你。 || I hear you. I don't have an answer yet, but you'll have one by the weekend.
d..y 好，我们在一起。 || Yes. Let's be together.
d..n 对不起，我没有同样的感觉。你很好，答案还是不。 || I'm sorry, I don't feel the same. You're great, and the answer is still no.
h.lc.y 怎么才说，我都等困了。 || Finally. I was starting to fall asleep waiting.
h 等一下，我先去照照镜子，确认你说的是我。 || Hold on, let me check the mirror to make sure you mean me.
t 如果 TA 追问「那你现在什么意思」 || If they press for an answer >> 我是认真在想，不是在躲。周末我给你答案。 || I'm thinking it through, not avoiding you. You'll have my answer this weekend.
t 如果被拒后 TA 说「还能做朋友吗」 || If they ask to stay friends >> 可以。你需要缓一缓的话，也没关系，按你舒服的来。 || Yes. If you need some time first, that's fine too.

# rejectme 10 /你(是个|人)(很|挺|真的)?好(人)?.{0,8}(但|可|只是)|把你当(朋友|妹妹|哥哥|弟弟|姐姐)|配不上你|我不(是很)?喜欢你|(不|没)想谈恋爱|没(有)?准备好.{0,6}(恋爱|感情|关系)|耽误你|值得更好|(see you as|like) a (friend|brother|sister)|deserve better|not ready for a relationship|don't want to date/
n 对方在委婉拒绝 || They're gently turning you down
r 说法很软，意思多半是「现在不会往前走」。看对方做什么，不看说得多温柔。 || The words are soft. The meaning is usually "not moving forward". Watch actions, not tone.
x 别追问「我哪里不好」，也别说「我可以等你」。 || Don't ask what's wrong with you, and don't offer to wait.
b nvc
s 谢谢你说清楚。有点难过，但我明白了，也祝你一切都好。 || Thank you for being clear. I'm a little sad, but I understand. I wish you well.
s..q 我想确认一下，你的意思是我们就到这里，对吗？清楚一点我比较好放下。 || Just to be sure: you mean this is where it ends? It's easier to let go if it's clear.
d 明白了。我喜欢过你，这没什么不好意思的。我们就到这里。 || Understood. I liked you, and I'm not embarrassed about it. Let's leave it here.
d..e 好，那我先往后退一步。最近就不常联系了，祝你顺利。 || Okay, I'll take a step back. I won't be in touch much for now. Take care.
h 好的，本次申请已撤回，感谢您的审阅。 || Application withdrawn. Thank you for your time.
t 如果 TA 说「你以后不理我了？」 || If they say "so you'll ignore me now?" >> 不是不理你，是我需要一点距离，对我比较好。 || I'm not ignoring you. I need some distance, that's better for me.
t 如果 TA 过几天又来找你 || If they come back days later >> 你找我是有事，还是想法变了？直接告诉我就好。 || Do you need something, or has something changed? You can just tell me.

# ex 9 /好久不见|好久没(联系|聊)|最近(过得|还)?(怎么样|好吗|还好吗)|还记得我(吗)?|你还好吗|突然想(起|到)你|long time no|it's been a while|how have you been|remember me|been thinking about you/
n 很久没联系的人来了 || Someone from the past wrote
r 可能是想叙旧，也可能是有事。先礼貌接一句，等对方说明来意。 || Could be nostalgia, could be a favour. Reply politely and let them say why.
x 别一上来就把近况全讲完，也不用猜「是不是还想我」。 || No need to share your whole life, or guess whether they miss you.
b nego
s 好久不见，我挺好的。你呢，怎么想起找我啦？ || It's been a while. I'm doing well. What made you think of me?
s.f.y 好久不见呀！前几天还想起你。{t}有空吗，出来聊聊？ || It's been ages! I thought of you the other day. Free {t}? Let's catch up.
s..e 谢谢惦记，我挺好的，最近有点忙。祝你也顺利。 || Thanks for thinking of me. I'm well, just busy. Wishing you the best.
d 挺好的。找我有什么事吗？ || I'm good. Is there something you need?
d.lc.e 我过得挺好。我们还是各自往前走吧，就不多聊了。 || I'm doing fine. Let's both keep moving forward. I'll leave it here.
h 好久不见，先说好，不随份子，其他都好聊。 || Long time! If this is a wedding invitation, I'm broke. Otherwise, hello.
t 如果 TA 绕来绕去不说事 || If they keep circling >> 你直接说吧，能帮的我会告诉你。 || Just tell me. I'll say if I can help.
t 如果 TA 说「就是想你了」 || If they say "I just missed you" >> 谢谢你告诉我。我现在挺平静的，想先保持这样。 || Thanks for telling me. I feel settled now, and I'd like to stay that way.

# private 13 /(工资|收入|月薪|年薪|赚|挣)(多少|多少钱|怎么样|高(不高|吗))|(一个月|一年)(能)?(赚|挣|拿)(多少)?|多大(了|年纪)|你(几岁|多重|多高|体重)|(为什么|怎么)(分手|离婚)|家里(是)?(做什么|干什么|干嘛)|存(了)?多少|(有)?房(子)?(了)?吗|怎么还(没|不)(男|女)?朋友|how much (do you|you) (make|earn|weigh)|your salary|how old are you|why did you (break up|divorce)/
n 对方问得有点私人 || They're asking something personal
r 可能是好奇，也可能没什么分寸。你有权不答，一句带过就够。 || Maybe curious, maybe careless. You don't have to answer. One light line will do.
x 别解释为什么不想说，越解释越像可以商量。 || Don't explain why you won't say. Explaining makes it sound negotiable.
b nego
s 哈哈这个先保密。你呢，最近怎么样？ || Ha, that one's a secret. How have you been?
s.e 够用的，您别担心。您最近身体怎么样？ || Enough to live on, don't worry. How has your health been?
s.wb 这个不太方便说。刚才那件事，我们接着聊？ || I'd rather not say. Shall we get back to what we were discussing?
d..e 这个我不太想聊，换个话题吧。 || I'd rather not talk about that. Let's change the subject.
d..q 怎么突然问这个？ || What makes you ask?
h 够吃饭，不够吹牛。 || Enough to eat, not enough to brag.
h.f 说出来怕你请我吃饭，或者让我请你吃饭。 || If I told you, one of us would have to buy dinner.
t 如果 TA 继续追问 || If they keep asking >> 真不聊这个啦。对了，你刚才说的那件事后来怎么样了？ || Really, not this one. So what happened with that thing you mentioned?
t 如果 TA 说「又不是外人」 || If they say "we're close, aren't we" >> 跟是不是外人没关系，这件事我谁都不说。 || It's not about that. I don't tell anyone.

# compare 10 /别人家|人家(都|怎么)|你看(看)?(人家|别人|.{1,4}家)|(我|都)(是)?为(了)?你好|你(应该|就该|得)(听|学|考|找)|不听老人言|年轻人(要|就是|不要)|you should (be|get|find|learn)|for your own good|why can't you be like/
n 对方在拿你比较，或者在劝你 || They're comparing or advising
r 出发点可能是着急你，说法让人不舒服。接住关心，不用接受安排。 || They may be worried, though it stings. Accept the care without accepting the plan.
x 别反过来比「那别人爸妈还……」，会变成比赛。 || Don't compare back. It turns into a contest.
b nvc,diff
l e
s.e 知道您是替我着急。我有自己的安排，走稳一点再跟您细说。 || I know you worry about me. I have a plan, and I'll tell you more once it's steadier.
s 谢谢你替我想。这件事我想先按自己的办法试试。 || Thanks for thinking of me. I'd like to try it my way first.
d.e 您拿我跟别人比，我会难过。您想让我改什么，直接说就好。 || It hurts when you compare me. If there's something you'd like me to change, just tell me.
d 每个人情况不一样，我更想听你说说具体是哪一点。 || Everyone's situation differs. Which part do you mean, specifically?
h.e 别人家的孩子那么好，也没有我这么会逗您开心呀。 || Other people's kids are great, but do they make you laugh like I do?
h 人家是人家，我是限量款。 || They're them. I'm a limited edition.
t 如果 TA 说「说你两句都不行」 || If they say "can't I even comment?" >> 可以说的，您说事，我听着。 || Of course you can. Tell me the issue, I'm listening.

# critic 11 /(做|写|弄|设计)(得|的)?(不行|太差|很差|不对|一塌糊涂|什么东西)|不(满意|专业|合格)|重(新)?(做|写|改|来)|你(这)?(是)?(怎么|咋)(搞|弄)的|(做|写|弄)的(是)?(什么|啥)|太让(我|人)失望|没(达到|有达到)|(not good enough|redo (this|it)|disappoint|unprofessional|not (happy|satisfied) with|what is this)/
n 对方不满意你做的 || They're unhappy with your work
r 先把「不行」变成「哪里、改成什么样、什么时候要」，事情就能往前走。 || Turn "not good" into what, how and by when. Then it can move.
x 先别解释原因，也别一口气说三个对不起。 || Hold the explanations, and don't apologise three times.
b feed,nego
l b
s 收到，谢谢你直接告诉我。最需要先改的是哪一块？我今天就动手。 || Got it, thanks for being direct. Which part matters most? I'll start today.
s.b 明白，没达到您的预期，我来调整。您看主要是内容不对，还是方向不对？ || Understood, it missed the mark and I'll fix it. Is it mainly the content or the direction?
s.lf 听到了，我也想做好。你觉得哪里最别扭？ || I hear you, and I want it to be good. Which part feels most off?
d 好，我来改。明天中午前给新版，可以吗？ || Okay, I'll fix it and send a new version by noon tomorrow. Does that work?
d..q 能给我一个你觉得合格的例子吗？我照着那个标准来。 || Could you show me an example of what good looks like? I'll work to that.
h.wf 收到，它先回炉，我先回座位。 || Understood. Back to the oven it goes, and back to my desk I go.
t 如果 TA 说「你自己看」 || If they say "figure it out" >> 我先按我的理解列三处，您看对不对，省得来回改。 || I'll list the three things I'd change. Tell me if I've read it right, so we don't go back and forth.
t 如果确实不是你的问题 || If it really wasn't your part >> 这一块是按上次确认的版本做的。需要改方向的话，我们重新定一下。 || This follows the version we confirmed last time. If the direction has changed, let's reset it together.

# joke 10 /开(个|你)?玩笑(的|而已|嘛)?|(你)?(又|怎么|是不是)?(胖|老|丑|黑|矮)了|(怎么)?(这么|那么)(胖|丑|矮|黑|土)|开不起玩笑|just (kidding|joking)|you('ve| have) gained weight|can't take a joke|look(ing)? (fat|old|tired)/
n 玩笑让你不舒服 || A joke that didn't land
r 对方也许真没多想。你不用笑，也不用翻脸，说一句就够。 || They may not have thought. You don't have to laugh or blow up. One line is enough.
x 别为了气氛陪着笑，下次还会再来。 || Don't laugh along to keep the mood. It'll come back.
b nvc
s 我知道你没恶意，不过这个我听了不太舒服，换一个聊吧。 || I know you mean no harm, but that one doesn't sit well with me. Let's talk about something else.
s.e 您一说我就往心里去了，您夸我两句呗。 || I take it to heart when you say that. Say something nice instead?
d 这个玩笑我不喜欢，以后别拿它说我了。 || I don't like that joke. Please leave it out from now on.
d..q 你说这个，是想表达什么？ || What did you mean by that?
h 谢谢关心，我的秤都没你这么操心。 || Thanks. Even my scale worries less than you do.
h.f 你再说，我就当你今天请客赔罪了。 || One more and dinner's on you.
t 如果 TA 说「开不起玩笑」 || If they say you can't take a joke >> 好笑的我都笑，这个不好笑。 || I laugh when it's funny. This wasn't.

# favor 8 /(能不能|可不可以|可以|麻烦|方便|有空|顺便|帮忙).{0,10}(帮|替|看一下|看下|带)|(?<!谢谢你|感谢你|谢你|谢谢您)帮(我|个|下|一下)(忙|我|看|弄|做|写|带|改|问|拿)?|求你|拜托|(can|could|would) you (help|do me|please)|do me a favou?r|need your help/
n 对方想请你帮忙 || They're asking for a favour
r 先问清要做什么、什么时候要，再决定。没答应之前，都还可以说不。 || Ask what and by when before deciding. Until you say yes, no is still open.
x 别先说「没问题」再后悔，也不用编一个借口。 || Don't say yes and regret it, and don't invent an excuse.
b nego
g q
o s1
s..q 具体是什么事呀？大概要多久？我看看能不能帮上。 || What is it exactly, and how long would it take? Let me see if I can help.
s..y 可以呀，我{t}有空，你先把要点发我。 || Sure, I'm free {t}. Send me the main points.
s..y 可以呀。我晚点有空，你先把要点发我。 || Sure. I'm free later, send me the main points.
s..n 谢谢你信任我。我最近顾不过来，怕耽误你，你先找别人试试？ || Thanks for trusting me. I'm stretched right now and don't want to hold you up. Could someone else help?
s.b.n 我很想帮上忙，只是手上这件{t}要交，怕两边都做不好。 || I'd like to help, but what I have is due {t} and I don't want to let both slip.
d..q 先说说是什么事、什么时候要，我再答复你。 || Tell me what and by when, then I'll give you an answer.
d..y 行，发我吧，我做完告诉你。 || Okay, send it over. I'll tell you when it's done.
d..n 这次帮不了，我先跟你说，免得你等。 || I can't this time. I'm telling you now so you don't wait.
h..q 先报价：一杯奶茶起步，复杂的加鸡腿。什么事？ || My rates start at one bubble tea. What's the job?
h..y 安排。记得以后在江湖上夸我两句。 || Done. Speak well of me out there.
h..n 我也想帮，可惜我的分身还没到货。 || I'd love to, but my clone is still in shipping.
t 如果 TA 说「就一点点小事」 || If they say "it's tiny" >> 小事我也得排一下。你把内容发来，我看了再说。 || Even tiny things need a slot. Send it over and I'll tell you after I look.
t 如果 TA 说「你不帮我就没人帮了」 || If they say "there's no one else" >> 我能帮你想想找谁，但这件我确实接不了。 || I can help you think of someone, but I really can't take this on.

# discount 10 /便宜(点|一点|些)|(太|有点|好)贵|打(个)?折|优惠|(能|可以)?(再)?(少|降)(点|一点|\d)|(预算|价格).{0,6}(不够|有限|太高|高了)|免费(帮|做|给)|友情价|(别人|人家)(家)?(才|只要)|discount|too expensive|cheaper|lower (the )?price|over (our )?budget|for free/
n 对方在谈价格 || They're negotiating the price
r 嫌贵不等于不想要。先问预算，再说能调整什么，价格不单独往下掉。 || "Too expensive" isn't "no". Ask the budget and adjust the scope, so the price doesn't just drop.
x 别马上降价，一降，原来的价就不算数了。 || Don't drop the price right away. It makes the first number look made up.
b nego,infl
l b
s 理解，预算要花得值。您这边大概是多少？我看看在这个范围里能做成什么样。 || I understand, it should be worth it. What's your budget? I'll see what we can do within it.
s.f 朋友归朋友，这个是我吃饭的活。我可以多送你一次修改，价格就不动了。 || Friends are friends, but this is how I earn a living. I can add a free revision and keep the price.
d 这个价格是按这些内容算的。预算少一些的话，我们可以减掉一部分，您看哪块可以不要？ || The price covers all of this. For less, we can remove something. Which part could go?
d..n 这个价格我做不了，做出来也对不起您。以后有合适的再合作。 || I can't do it at that price without letting you down. Let's work together when it fits.
d..q 您是觉得总价高，还是觉得哪一块不值？ || Is it the total, or does one part not feel worth it?
h.f 已经是亲友价了，再低我就得去你家吃饭了。 || This is the friend price. Any lower and I'm eating at your place.
t 如果 TA 说「别家更便宜」 || If they say someone else is cheaper >> 价格低的确实有。我这边多的是这几样，您可以比一比再定，不急。 || Cheaper options exist. Here's what mine includes. Compare and take your time.
t 如果 TA 报了一个很低的数 || If they offer very little >> 这个数我很难做到。您最看重的是哪一项？我们先保住它。 || That's hard for me to reach. What matters most to you? Let's protect that first.

# goodnews 9 /(我|终于|居然)?.{0,4}(考上|上岸|录取|(考试|面试|答辩|终审|驾照|科目.|四级|六级|雅思|托福).{0,3}过了|通过了|拿到了?.{0,3}(offer|录用)|升职|加薪|涨工资|中奖|怀孕|订婚|结婚了|毕业了|赢了|成功了)|(告诉你|有)(一)?个?好消息|(got (the|a|an|into)|passed|promoted|engaged|pregnant|good news|won )/
n 对方有好消息 || They have good news
r 对方想有人一起高兴。多问一句细节，比说一百句恭喜更好。 || They want someone to share it. One curious question beats a hundred congratulations.
x 别马上提醒风险，也别转到自己身上。 || Don't jump to the risks, or to yourself.
b gable
s 太好了！！你等这个等了好久。快跟我说说，知道的那一刻你在干嘛？ || That's wonderful! You've waited so long for this. What were you doing when you found out?
s.e 真替您高兴！快跟我讲讲是怎么回事。 || I'm so happy for you! Tell me all about it.
s.wb 恭喜！这段时间的辛苦没有白费。 || Congratulations! All that work paid off.
d 恭喜！这是你自己拼出来的。{t}我请你吃饭，庆祝一下。 || Congratulations! You earned this. Dinner's on me {t}.
d 恭喜！这是你自己拼出来的。哪天有空？我们庆祝一下。 || Congratulations! You earned this. When are you free to celebrate?
h 我就知道！先帮我签个名，以后值钱。 || I knew it! Sign something for me now, before it gets expensive.
h.lf 苟富贵，勿相忘。具体从今晚这顿开始。 || Remember me when you're famous. Starting with dinner tonight.
t 如果 TA 说「运气好而已」 || If they say "just lucky" >> 运气也要有准备才接得住，你准备了多久我是看到的。 || Luck needs someone ready to catch it. I saw how long you prepared.

# sick 10 /生病|发烧|感冒|住院|手术|(?<!心里|心里很|听了)不舒服|头(疼|痛)|肚子(疼|痛)|胃(疼|痛)|(检查|体检).{0,6}(结果|不好)|去医院|i'm sick|fever|in (the )?hospital|surgery|not feeling well|headache/
n 对方身体不舒服 || They're unwell
r 给一件具体的帮忙，比「多喝热水」有用。 || One concrete offer helps more than "get well soon".
x 别追着问病情，也别急着推荐偏方。 || Don't press for details or push home remedies.
b nvc
s 听着就难受。你先躺着，我给你点份粥，二十分钟到，好吗？ || That sounds rough. Lie down. Can I order you some soup?
s.e 您先好好休息。我{t}过来陪您去医院看看，好不好？ || Please rest. Can I come {t} and take you to the doctor?
s.e 您先好好休息。要不要我陪您去医院看看？ || Please rest. Would you like me to take you to the doctor?
s.wb 身体要紧，您先安心休息，这边的事我来跟。 || Your health comes first. Please rest, I'll follow up on things here.
d 有没有人陪你？需要买药、接送，直接告诉我。 || Is anyone with you? If you need medicine or a lift, just tell me.
d..q 现在是什么情况，去看医生了吗？ || How are things now? Have you seen a doctor?
h.lf 先把病养好，欠我的那顿饭我给你记着利息。 || Get well first. The dinner you owe me is gathering interest.
m 如果对方说喘不上气、胸口疼、意识不清，先叫急救。 || If they mention trouble breathing, chest pain or confusion, call emergency services first.

# loss 18 /(爷爷|奶奶|外公|外婆|姥姥|姥爷|爸|妈|父亲|母亲|亲人|狗|猫)[^，,。]{0,4}(没了|过世|不在了)|(爷爷|奶奶|外公|外婆|姥姥|姥爷|狗|猫)[^，,。]{0,4}走了|去世|离世|病逝|没(能)?(救回来|挺过来)|(爷爷|奶奶|外公|外婆|妈|爸|朋友|狗|猫).{0,8}没了$|过世|passed away|lost my (mom|dad|mother|father|dog|cat|grand)|funeral|died/
n 对方失去了重要的人 || They've lost someone
r 没有一句话能让这件事变好。让对方知道你在，就够了。 || No sentence makes this better. Letting them know you're here is enough.
x 别说「节哀，想开点」「至少没受苦」。 || Avoid "at least they didn't suffer" or "be strong".
b nvc
s 我很难过听到这个。你不用回我，我在，什么时候想说话都可以。 || I'm so sorry. You don't have to reply. I'm here whenever you want to talk.
s.wb 听到这个消息很难过。工作您先放下，这边我们来安排，您保重。 || I'm so sorry to hear this. Please set work aside, we'll take care of it. Look after yourself.
d 我{t}过来陪你。吃的我带，你什么都不用准备。 || I'll come over {t}. I'll bring food, you don't need to prepare anything.
d 需要有人陪，或者有事要跑，告诉我，我来。 || If you need company or errands done, tell me and I'll come.
t 如果 TA 说起从前的事 || If they start sharing memories >> 我想听。你再多跟我讲讲。 || I'd like to hear. Tell me more.

# jobno 9 /(很)?遗憾|未(能)?(通过|录用|入选)|不(予)?录用|岗位(不|已)(匹配|招满|关闭)|人才库|感谢(您的)?(投递|关注|应聘)|(we )?regret to inform|unfortunately.{0,40}(position|candidate|application)|not (been )?selected|move forward with other/
n 收到拒信 || A rejection letter
r 这次没选上，不等于以后没机会。回一句，能让对方记得你。 || Not this time isn't never. A short reply helps them remember you.
x 别追问「为什么不要我」，换成请教一条建议。 || Don't ask why they said no. Ask for one piece of advice.
b feed
l b
s 谢谢您告知结果，也谢谢您的时间。以后有合适的机会，很希望再和您联系。 || Thank you for letting me know, and for your time. I'd be glad to be considered for future roles.
d 谢谢您的答复。方便的话，能不能给我一条建议，我下次可以在哪方面做得更好？ || Thank you for your reply. If possible, could you share one thing I could improve for next time?
d..y 谢谢您。我对贵公司仍然很感兴趣，如果其他岗位有空缺，我随时可以再聊。 || Thank you. I'm still very interested in the company and happy to talk if another role opens.

# bless 7 /(生日|新年|圣诞|节日|中秋|元旦|春节|情人节|周年)(快乐|节快乐)|恭喜|恭贺|过年好|happy (birthday|new year|holidays|anniversary)|merry christmas|congrat/
n 对方送来祝福 || They sent good wishes
r 加一句只属于你们俩的话，就不像群发了。 || Add one line that belongs only to the two of you.
x 只回「同乐」有点可惜。 || "You too" is a missed chance.
b gott
s 谢谢你记得！这一年有你在，挺幸运的。 || Thank you for remembering! I've been lucky to have you this year.
s.e 谢谢您！也祝您身体健康，天天开心，有空我去看您。 || Thank you! Wishing you health and happy days. I'll come and see you soon.
s.wb 谢谢您！也祝您和家人一切顺利，这一年多谢您的照顾。 || Thank you! Wishing you and your family all the best, and thank you for your support this year.
d 谢谢！祝福收到了，什么时候见一面？ || Thank you! Wishes received. When do we meet?
h 谢谢！祝福收到，礼物的单号也可以发我了。 || Thank you! Wishes received. You can send the tracking number for the gift too.

# opinion 6 /你(怎么看|觉得呢|觉得(怎么样|如何|好不好|行不行)|的意见|有什么(想法|意见))|帮我(参考|选)|选哪个|好看吗|what do you think|which one|your opinion|thoughts\?/
n 对方想听你的看法 || They want your opinion
r 先弄清对方要的是意见，还是支持。 || Find out whether they want advice or support.
x 别一上来就挑毛病，也别只说「都行」。 || Don't open with flaws, and don't just say "either".
b feed
s 我挺喜欢的。你自己更偏向哪个？我先听你的感觉。 || I like it. Which way are you leaning? I'd like to hear your feeling first.
s..q 你是想听实话，还是想让我给你加加油？两种我都可以。 || Do you want honesty or a cheer? I can do both.
d 我会选第一个。原因是更省事，后面也好改。你最在意的是哪一点？ || I'd pick the first. It's simpler and easier to change later. What matters most to you?
d.b 我的建议是先小范围试一次，看结果再决定。您觉得呢？ || I'd suggest a small trial first, then decide on the results. What do you think?
h 我觉得都好看，主要是人好看。 || They both look good. Mostly because of you.

# fine 9 /^(没事(儿)?|没关系|没什么|算了|不用了|不说了)(吧|啦|了|的)?([，,。.~～…!！ ]|$)|你(开心|高兴|喜欢)就好|当我没说|随你(便)?(吧)?$|无所谓了|^(i'?m|it'?s) (fine|ok|okay)\b|never ?mind|forget it/
n 对方说没事 || They say it's fine
r 可能真的没事，也可能心里有话。轻轻问一次，给个台阶。 || It may be fine, or there may be more. Ask once, gently, and leave the door open.
x 别真的回一个「哦好」，也别连着追问。 || Don't just reply "ok then", and don't interrogate.
b gott,nego
s 好。不过我感觉你好像有一点点不开心，想说的时候告诉我，我听。 || Okay. You do seem a little down though. Tell me when you feel like it, I'll listen.
s.l.p 你说没事，我还是有点惦记。是不是刚才我哪句话没说好？ || You say it's fine, but I keep thinking about it. Did I say something wrong?
s.wb 好的。如果您这边还有顾虑，随时跟我说，我来调整。 || Understood. If anything still concerns you, just let me know and I'll adjust.
d 你说没事我就信。要是其实有事，直接告诉我，我不会生气。 || If you say it's fine, I believe you. If it isn't, tell me. I won't be upset.
d..e 好，那这件事就翻篇了。 || Okay. Then we'll leave it there.
h.lcf 你这个「没事」，听起来有八百字没发出来。 || That "I'm fine" sounds like it has eight hundred unsent words.
t 如果 TA 还是说「真没事」 || If they say "really, it's fine" >> 好，我信你。晚上给你带好吃的。 || Okay, I believe you. I'll bring you something nice tonight.
t 如果 TA 开始说了 || If they open up >> 谢谢你愿意告诉我，你慢慢说。 || Thank you for telling me. Take your time.

# wait
n 你发了，对方还没回 || You wrote, they haven't replied
r 没回只说明还没回。是忙、没想好，还是不想聊，现在看不出来。 || No reply only means no reply yet. Busy, unsure or not keen: you can't tell from this.
x 别连着发，也别发「？」。 || Don't send several in a row, or a lone "?".
b nego
s 刚才那件事不急，你方便了再回我就好。 || No rush on that. Reply whenever it suits you.
s.lc 今天路过一家店，想到你会喜欢。等你忙完，跟你说。 || I passed a place today that you'd like. I'll tell you about it when you're free.
s.b 打扰您了，怕消息被刷下去，再跟您确认一下刚才那件事。 || Sorry to bother you. Just bringing this back up in case it got buried.
d 这件事我{t}要定下来，你看到给我一个准话，可以或不可以都行。 || I need to settle this {t}. A yes or a no both work for me.
d 这件事我想定下来，你看到给我一个准话，可以或不可以都行。 || I'd like to settle this. A yes or a no both work for me.
d.wb 我先按这个方案往下走，您有不同意见，随时告诉我。 || I'll go ahead with this version. If you see it differently, let me know any time.
h.lcf 温馨提示：您有一条消息，正在对话框里罚站。 || Reminder: one message is standing in the corner of your inbox.
t 如果两三天还是没回 || If days pass with no reply >> 我先不等啦，你以后想聊再找我。 || I'll stop waiting for now. Find me if you want to talk.

# breakup
x 别在气头上说「那就分」，也别发长文挽回。 || Don't say "fine, it's over" in anger, and skip the long essay.
b nvc,gott
l l
d..q 你说的「冷静」，是几天？我想知道什么时候可以再聊。 || When you say space, how long do you mean? I'd like to know when we can talk.
s..e 好。谢谢你陪过我这一段，我会好好的，你也是。 || Okay. Thank you for the time we had. I'll be all right, and I hope you will too.
t 如果 TA 说「我也不知道」 || If they say "I don't know" >> 那我们先各自待一周，下周日再说，好吗？ || Then let's take a week apart and talk next Sunday, okay?
t 如果 TA 确定要分 || If they're sure >> 我明白了。我需要一点时间，就先不联系了。 || I understand. I need some time, so let's not be in touch for now.

# noreply
x 别说「我不是跟你说了我忙吗」。 || Avoid "I told you I was busy".
b gott
s.b 抱歉回晚了，刚才在处理别的事。您说的我看到了，现在就跟进。 || Sorry for the late reply, I was on something else. I've seen it and I'm on it now.
s.e 刚看到，让您担心了。我没事，在忙呢，您吃饭了吗？ || Just saw this, sorry to worry you. I'm fine, just busy. Have you eaten?
s.l.p 让你等着急了，是我不好。现在手机就在我手里，只陪你。 || I kept you waiting and that's on me. Phone's in my hand now, all yours.
t 如果 TA 说「你每次都这样」 || If they say "you always do this" >> 你说得对，这不是第一次了。以后超过两小时，我会先跟你说一声。 || You're right, it isn't the first time. If it'll be over two hours, I'll tell you first.

# mad
x 别说「你冷静一点」，也别急着讲道理。 || Avoid "calm down", and hold the reasoning for later.
b gott,nego
s.b 您着急我能理解，这件事确实影响到您了。我先把能解决的告诉您。 || I understand why you're upset, this did affect you. Let me start with what I can fix.
s.e 您别气坏了身体。是我没说清楚，我慢慢跟您讲。 || Please don't upset yourself. I wasn't clear. Let me explain slowly.
d.b 这件事我来负责。今天下班前，给您一个处理办法。 || I'll take responsibility. You'll have a solution by the end of today.
d..e 我们现在都在气头上，说出来的话会伤人。一小时后我打给你。 || We're both angry and it'll hurt. I'll call you in an hour.
t 如果 TA 说「你根本不懂」 || If they say "you don't get it" >> 那你教我，最让你难受的是哪一句？我不辩解。 || Then help me. Which part hurt most? I won't defend myself.
t 如果 TA 不说话了 || If they go quiet >> 我在，不催你。你想说的时候，我都听。 || I'm here, no rush. Whenever you want to talk, I'll listen.

# money
g n
o s1 .n
o s2 .y
o d1 .n
o d2 .y
o h1 .n
o h2 .n
x 别说「我看看啊」然后消失，对方会一直等着。 || Don't say "let me see" and vanish. They'll be waiting.
b nego
s..n {m}对我来说不是小数，我现在拿不出来。先跟你说一声，你好早点想别的办法。 || {m} isn't small for me, and I can't right now. I'm telling you early so you can find another way.
s.e.n 您开口我本来该帮的，我手头也紧，这次真的拿不出。要不我帮您看看别的办法？ || I wish I could. Money's tight for me too. Can I help you look for another way?
d..q 是出什么事了吗？什么时候要、打算什么时候还？ || Is everything okay? When do you need it, and when could you pay it back?
m 突然找你借钱，先打电话或视频确认是本人。 || If it's out of the blue, call or video first to make sure it's really them.
t 如果 TA 说「就几天」 || If they say "just a few days" >> 几天也一样，我这次帮不上。 || Even for a few days, I can't this time.
t 如果 TA 说「算我看错你了」 || If they say "I misjudged you" >> 你着急我理解，我的答案还是一样。 || I understand you're stressed. My answer is the same.

# marry
l e
x 别在饭桌上顶回去，也别随口答应「明年一定」。 || Don't snap back at dinner, or promise "next year for sure".
b nvc
t 如果 TA 说「都是为你好」 || If they say it's for your own good >> 我知道。您要是想帮我，就多夸夸我，我更有底气。 || I know. If you want to help, praise me more. It gives me courage.
t 如果 TA 要给你介绍 || If they want to set you up >> 可以先看看资料，见不见我自己定，行吗？ || I'll look at the details, and decide about meeting myself. Deal?

# overtime
l b
x 别直接回「没空」，也别默默接下来。 || Don't just say "no time", and don't quietly absorb it.
b nego
s..q 收到。这件是{t}一定要，还是可以往后一点？我好排一下顺序。 || Got it. Does this have to be {t}, or can it move a little? I'll sort the order.
d..n {t}我已经有安排了，来不及。我可以先发您目前的版本，剩下的明天补齐。 || I have plans {t}, so I can't finish. I can send what I have and complete the rest tomorrow.
t 如果 TA 说「都很急」 || If they say "everything is urgent" >> 明白。我一天只能做好一件，您帮我定一下，先交哪个？ || Understood. I can do one of them well today. Which should come first?

# urge
l b
x 别只回「快了」，对方会更不放心。 || "Almost" on its own makes them worry more.
b cruc
d.b 现在在核对最后一部分，{t}给您。如果有变化，我提前说。 || I'm checking the last part and you'll have it {t}. I'll say early if that changes.
s.lf 在弄了在弄了，今晚给你，久等啦。 || On it, on it. You'll have it tonight. Thanks for waiting.
t 如果 TA 说「怎么这么久」 || If they say "why so long" >> 是我估少了时间。现在还差一步，{t}一定给到。 || I underestimated it. One step left, and you'll have it {t}.
t 如果确实会再晚 || If it will be late again >> 我重新算了一遍，需要多一天。先给您能用的部分，您看行吗？ || I recalculated and need one more day. I can send the usable part first. Would that work?

# sorry
x 还难受就别说「没事」，说了对方就当翻篇了。 || If it still hurts, don't say "it's fine". They'll think it's over.
b apol,nvc
s.b 没关系，及时说就好。我们看看现在怎么补上。 || That's all right, thanks for telling me. Let's see how to fix it.
d..q 你觉得是哪里做得不对？我想知道我们想的是不是同一件事。 || What do you feel went wrong? I want to know if we mean the same thing.
t 如果 TA 下次又犯 || If it happens again >> 上次你道歉的时候我信了。这次我想听的是，你准备怎么改。 || I believed your last apology. This time I want to hear what will change.

# decline
x 别说「你总是这样」，第一次就当真的有事。 || Skip "you always do this". The first time, take it at face value.
b gott
s.b 没问题，您先忙。我把时间空着，您定好了告诉我。 || No problem. I'll keep my time open, let me know when suits you.
d.lc.q 没关系。你是想改个时间，还是最近不太想出来？ || That's fine. Would you like another day, or are you not up for going out lately?
t 如果 TA 主动提了新时间 || If they suggest a new time >> 好，那就定这个时间，我来订位。 || Great, that time then. I'll book.
t 如果 TA 没提新时间 || If they don't >> 好，那你有空了约我。 || Okay. Ask me when you're free.

# pie
x 别一直催，也别当成已经约好了。 || Don't keep chasing, and don't treat it as a plan yet.
b nego,cruc
s.b 好的。方便的话，您看下周哪天合适？我先把时间留出来。 || Sure. Which day next week might work? I'll hold the time.
t 如果 TA 给了具体的日子 || If they name a day >> 好，我记下了，到时候见。 || Noted. See you then.
t 如果 TA 又说「再看吧」 || If they say "we'll see" again >> 好，那我先安排别的，你定了告诉我。 || Okay, I'll make other plans. Tell me if you decide.

# miss
x 没那个意思，就别顺口回「我也是」。 || If you don't feel it, don't say "me too" on autopilot.
b gott
o s1 .y
o s2 .y
o d1 .y
o d2 .q
s.e 我也想您了。{t}我回去看您，想吃您做的菜。 || I miss you too. I'll come home {t}. I'm craving your cooking.
s.e 我也想您了。等我忙完这阵就回去看您，想吃您做的菜。 || I miss you too. I'll come home once things calm down. I'm craving your cooking.
s..e 谢谢你惦记我。我最近挺好的，你也照顾好自己。 || Thank you for thinking of me. I'm well. Take care of yourself too.
d..e 谢谢你跟我说。我现在没有那个想法，不想让你误会。 || Thanks for telling me. I don't feel that way now, and I don't want to mislead you.
t 如果 TA 只说想、从不约 || If they say it but never make plans >> 想我的话，我们就定个时间见面呀。 || If you miss me, let's pick a day.

# low
x 别说「这有什么好难过的」，也别抢着说自己更惨。 || Don't say "that's nothing", or tell them how much worse you have it.
b nvc,nego
s.e 您别什么都一个人扛着。跟我说说，我听着呢。 || You don't have to carry it all alone. Tell me, I'm listening.
s.l.p 过来，抱一下。今天什么都不用解释。 || Come here. Let me hold you. You don't have to explain anything today.
s.wb 这段时间你扛了不少，辛苦了。手上有我能分担的，直接给我。 || You've carried a lot lately. If there's something I can take off your plate, hand it over.
t 如果 TA 说「说了你也不懂」 || If they say "you wouldn't get it" >> 我可能不全懂，但我想听。你从哪里开始说都行。 || Maybe not all of it, but I want to hear. Start anywhere.
t 如果 TA 说「想一个人待着」 || If they want to be alone >> 好。我明天早上再来看看你，晚安。 || Okay. I'll check on you tomorrow morning. Goodnight.
m 如果对方连着两周都这样，睡不好、吃不下，可以轻轻提一句：要不要一起去找专业的人聊聊。 || If it's been two weeks with poor sleep or appetite, gently offer to go with them to see a professional.

# invite
g y
o s1 .y
o s2 .n
o d1 .y
o d2 .n
o h1 .y
o h2 .y
x 不想去就别说「看情况」，对方会一直留着位置。 || If it's a no, skip "maybe". They'll keep holding your seat.
b cruc
s..y 好呀，{t}我可以，{a}正合我意。几点见？ || I'd love to. {t} works, and {a} sounds perfect. What time?
s..y 好呀，{t}我可以。我晚一点跟你确认时间。 || I'd love to. {t} should work. I'll confirm the time a bit later.
s..n 谢谢你想到我。{t}我来不了，你们玩得开心。 || Thanks for thinking of me. I can't make it {t}. Have a great time.
s.b.y 好的，谢谢您邀请。{t}我这边可以，您定地方，我准时到。 || Thank you for inviting me. {t} works. You choose the place and I'll be on time.
s.b.n 谢谢您的邀请，{t}我已经有安排，很可惜。下次我来约您。 || Thank you for the invitation. Sadly I have plans {t}. Let me invite you next time.
s.e.y 好呀，{t}我过去。您别忙活太多，我带点水果。 || Lovely, I'll come {t}. Don't go to any trouble, I'll bring fruit.
d..q 都有谁呀？大概几点到几点？ || Who's coming, and what time roughly?
d..n {t}不行，我想在家休息。改天我约你。 || Not {t}, I need a quiet night. I'll ask you another day.
h..n 我的沙发先约了我，我得讲信用。 || My sofa asked first, and I'm a person of my word.
t 如果 TA 说「来嘛，就一会儿」 || If they say "come on, just for a bit" >> 真的去不了，你们先玩，给我发照片。 || I really can't. Go have fun and send me photos.
t 如果 TA 定好了时间地点 || If they set the time and place >> 收到，到时候见，我准时。 || Got it. See you there, on time.

# busy
x 别回「你就知道忙」。 || Skip "you're always busy".
b gott
s.b 好的，您先忙。我把要点写成一段发给您，您有空看一眼就行。 || Of course. I'll send a short summary you can read when you have a minute.
t 如果 TA 忙完也没来找你 || If they never come back to it >> 忙完啦？昨天那件事，想听听你怎么想。 || All done? I'd still like to hear what you think about yesterday.

# praise
x 别说「没有没有，我很差的」，那是在反驳对方。 || Don't say "no, I'm terrible". That's arguing with them.
b gable
s.b 谢谢您的肯定，也是您给的方向清楚，我会继续把它做好。 || Thank you. Your direction was clear, and I'll keep it going.
s.e 都是您教得好。您这么说，我更有劲了。 || I learned it from you. Hearing that gives me energy.
h.c 你再夸，我就要当真了。 || Keep going and I'll start to believe it.
t 如果 TA 夸得很夸张 || If it's over the top >> 哈哈谢谢，最实在的那一句我留下了。 || Ha, thank you. I'll keep the most believable one.

# whatever
x 别赌气也回「随便」。 || Don't answer with "whatever" too.
b nego
s.b 好的，那我先按这个方案准备，明天上午发您确认。 || Okay, I'll prepare it this way and send it tomorrow morning for you to confirm.
t 如果定了 TA 又不满意 || If they then dislike your choice >> 好，那把你不想要的告诉我，我来排除。 || Okay. Tell me what you don't want, and I'll rule things out.

# what
x 别只回「没干嘛」，话就断了。 || "Nothing much" ends the chat.
b gott
s.b 在的，您说。 || I'm here, please go ahead.
s.e 刚忙完，正想给您打电话呢。您今天怎么样？ || Just finished, I was about to call you. How was your day?
s.c 刚洗完澡，在听歌。你呢，今天有没有什么好玩的事？ || Just out of the shower, listening to music. Did anything fun happen to you today?
s..e 准备睡啦，明天再聊，晚安。 || About to sleep. Talk tomorrow, goodnight.
t 如果 TA 只回「哦哦」 || If they just say "oh" >> 你找我是有事，还是想聊会儿？都可以。 || Did you need something, or feel like chatting? Either's fine.

# night
b gott
s.b 好的，您早点休息，明天再跟您说。 || Good night, rest well. We'll talk tomorrow.
s.e 您也早点睡，盖好被子。晚安。 || You too, sleep well and keep warm. Good night.
s.l.y 晚安，明天醒来第一个找你。 || Goodnight. You'll be the first person I text tomorrow.

# thanks
x 说「没什么」，有时候像在推开对方。 || "It was nothing" can sound like pushing it away.
b gable
s.b 您客气了，能帮上忙就好。后面有需要，随时找我。 || You're very kind. I'm glad it helped. Reach out any time.
s.e 跟我还客气呀，这都是应该的。 || No need to thank me, it's the least I can do.

# dry
x 别连着发三条，也别马上下结论说对方不在乎。 || Don't send three more, or decide they don't care.
b nego
s.b 好的，那我就按这个来，有进展跟您说。 || Understood. I'll go ahead and keep you posted.
d.lc.q 感觉你今天话不多，是累了，还是我哪里让你不舒服了？ || You're quiet today. Tired, or did I upset you?
t 如果 TA 还是一个字 || If it's still one word >> 那你先忙，想聊了找我。 || I'll let you go. Find me when you feel like talking.

# _any
s..n 谢谢你跟我说。这件事我做不了，先告诉你，免得你等。 || Thanks for telling me. I can't do this one, and I'd rather say so now than keep you waiting.
d..n 这个我就不参与了，谢谢理解。 || I'll pass on this one. Thanks for understanding.
s..q 我怕理解错。你说「{k}」，是什么意思呀？ || I don't want to misread you. What do you mean by "{k}"?
s..q 我想先弄明白你的意思，你能多说一点吗？ || I want to understand you properly. Could you tell me a bit more?
d..q 你希望我怎么做？直接告诉我就好。 || What would you like me to do? Just tell me.
s..e 我先去忙一会儿，晚点再聊。 || I have to go for a bit. Let's talk later.
d..e 今天先说到这里吧。 || Let's leave it here for today.
h.lcf.e 我的手机快没电了，我也是。明天聊。 || My phone is running low, and so am I. Talk tomorrow.
`;
/* 对方原话里的小线索：[认法, 说明]。只说看得到的，不替对方下结论 */
w.SAYSIG=[
[/改天|下次(一定|吧)|以后再|回头(再)?说|再说吧|next time|some ?day|we'll see/i,"没有给日子，还不算约好。","No date given, so it isn't a plan yet."],
[/从来|总是|每次|永远|根本|\b(always|never)\b/i,"这类词一出来，说的往往不只是今天这一件事。","Words like this usually point to more than today."],
[/你自己(看|想|决定|体会)|你看着办|figure it out/i,"对方有想法，但没有说出来。","They have a view, but haven't said it."],
[/但是|不过|只是|可是|\bbut\b/i,"重点多半在这个词后面。","The main point is probably after this word."],
[/(今晚|明天|明晚|后天|这?周[一二三四五六日天末]|下周[一二三四五六日天]?|\d{1,2}点|tonight|tomorrow|(mon|tues|wednes|thurs|fri|satur|sun)day)/i,"给了具体时间，是认真在说这件事。","A specific time. They mean it."],
[/🙂/,"这个表情有人当礼貌，有人当无语，单看它分不出来。","Some use this face to be polite, some when annoyed. You can't tell from it alone."],
[/(。。+|…+|\.{3,})/,"话没说完，可以给对方一点空间。","Something is left unsaid. Leave them room."],
[/(呵呵|😅|😓)/,"客气里带一点距离。","Polite, with a little distance."],
[/(吧|吗|呢|嘛)?[?？]\s*$/,"对方在等你回答，先答这个问题。","They're waiting for an answer, so start with that."],
[/[!！]{2,}/,"情绪比较满，先回应情绪。","Strong feeling here. Answer that first."]
];
})(typeof window!=="undefined"?window:globalThis);
