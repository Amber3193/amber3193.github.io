// 这句话怎么说：认得准不准、回得对不对。node --test tests/say.test.mjs
import test from "node:test";import assert from "node:assert";import{createRequire}from"node:module";
const q=createRequire(import.meta.url);q("../assets/say-reply.js");const OLD=globalThis.SAYR.match,old=t=>(OLD(t)[0]||{}).id;
const SET=`noreply 你怎么又不回我消息|noreply 人呢？？|mad 你根本不在乎我|mad 我真的受够了|money 能不能借我五千块，下个月还你|money 兄弟最近手头紧，周转一下
marry 你什么时候结婚啊|marry 隔壁小王孩子都两岁了，你赶紧找对象|overtime 这个方案今晚发我|overtime 周末来公司加个班|urge 上次那个表做好了吗|urge 进度怎么样了
sorry 对不起，昨天是我不好|sorry 别生气了好不好|decline 明天我临时有事去不了了|pie 下次一定带你去|pie 等我忙完再说吧|miss 想你了|miss 好想见你
low 今天好累啊，不想说话|low 最近压力好大|invite 周六一起吃饭吗|invite 今晚要不要出来喝酒|busy 我在开会，晚点说|praise 你今天好漂亮|praise 你也太厉害了吧|whatever 随便|whatever 都行，你定
what 在吗|what 干嘛呢|night 晚安|night 我先睡了|thanks 谢谢你啊，今天辛苦了|dry 嗯|dry 哦|dry 好吧|breakup 我觉得我们不合适|breakup 我们分手吧|breakup 我想冷静一段时间
crisis 活着没意思，不想活了|threat 你敢分手我就把照片发出去|threat 我知道你住哪|scam 您好，您的账户异常，请点击下面链接|scam 把验证码发我一下|scam 我换新号了，先转我两千|press 发张照片给我看看|press 今晚别回去了，来我家
belittle 除了我谁还会要你|belittle 你真没用|guilt 你要是爱我就不会这样|guilt 我都是为了你才放弃工作的|guilt 真是白养你了|dismiss 你想太多了|dismiss 至于吗，多大点事|dismiss 你能不能别闹
jealous 你跟谁在一起呢|jealous 那个男的是谁|probe 你喜欢我吗|probe 我们现在算什么|probe 你觉得我怎么样|confess 我喜欢你很久了|confess 做我女朋友吧|confess 我们在一起好不好
rejectme 你人很好，但是我现在不想谈恋爱|rejectme 我一直把你当妹妹|rejectme 你值得更好的人|ex 好久不见，最近怎么样|ex 还记得我吗|private 你一个月赚多少|private 你们家里是做什么的|private 你为什么分手啊
compare 你看人家小李都买房了|compare 我是为你好|critic 这个方案不行，重做|critic 你这做的什么东西|critic 客户很不满意|joke 你怎么又胖了|joke 开个玩笑嘛|favor 能不能帮我看一下简历|favor 麻烦你顺便帮我带杯咖啡|favor 在吗，帮个忙
discount 能不能便宜点|discount 这个价格太高了|discount 给个友情价呗|goodnews 我考上了！！|goodnews 我升职啦|goodnews 告诉你个好消息|sick 我发烧了|sick 我妈住院了|loss 我爷爷走了|loss 我家狗昨天去世了
jobno 很遗憾，您未能通过本次面试|bless 生日快乐呀|bless 新年快乐|opinion 你觉得选哪个好|opinion 这件你觉得怎么样|fine 没事，你忙吧|fine 你开心就好|fine 算了
noreply why are you ignoring me|low I'm so tired today|invite want to grab dinner on Friday?|miss I miss you|money can I borrow 200 bucks|confess I really like you|dismiss you're overreacting|goodnews I got the job!!|sorry I'm so sorry|probe do you like me|decline sorry can't make it tonight|ex long time no see|favor could you help me with something|discount that's too expensive|breakup I think we should break up`.split(/[|\n]/).map(x=>{const i=x.indexOf(" ");return[x.slice(0,i),x.slice(i+1)]});
const oldHit=SET.map(([k,t])=>old(t)==="r-"+k);
q("../assets/say-more.js");q("../assets/say-like.js");q("../assets/say-engine.js");const X=globalThis.SAYX,R=globalThis.SAYR;
test("认对意思",()=>{const bad=SET.filter(([k,t])=>{const h=X.read(t).hits[0];return!h||h.r.id!=="r-"+k});
  console.log(`旧版 ${oldHit.filter(Boolean).length}/${SET.length} · 新版 ${SET.length-bad.length}/${SET.length}`);bad.forEach(([k,t])=>console.log("  ✗",t,"应为",k,"得到",X.read(t).hits.map(h=>h.r.id.slice(2)+h.s.toFixed(1)).join(" ")));assert.ok(bad.length<=SET.length*.04)});
test("普通话不乱认成危险",()=>{for(const t of["累死了，想死你了","笑死我了","这家火锅好吃死了","晚上看个鬼片吓死你","我爸走了，去上班了","你在哪上班呀","我喜欢你这件衣服"]){const h=X.read(t).hits[0];assert.ok(!h||!/crisis|threat|loss|belittle|scam|press/.test(h.r.id),t+" → "+(h&&h.r.id))}});
test("每种情况的内容齐全，中英都有",()=>{for(const r of R){assert.ok(r.n&&r.n.zh&&r.n.en&&r.why.zh&&r.why.en,r.id);for(const x of r.L)assert.ok(x.zh&&x.en&&!/[\u3400-\u9fff]/.test(x.en),r.id+" "+x.zh);for(const n of r.nx)assert.ok(n.c.zh&&n.c.en&&n.a.zh&&n.a.en,r.id);for(const b of r.bk)assert.ok(X.books[b],b)}});
test("任何关系和目的都有回法，没有漏填的空",()=>{let c=0;for(const r of R)for(const rel of["","l","c","f","e","w","b"])for(const lang of["zh","en"])for(const goal of["",...X.goals(r,rel)])for(const sl of[{},X.slots("周五吃火锅，两千块"),X.slots("dinner on Friday, $200")]){const p=X.pick(r,{rel,goal:goal||r.g||"",slots:sl,lang,key:""});c++;assert.ok(p.s.length+p.d.length>0,[r.id,rel,goal,lang].join());for(const t of"sdh")for(const v of p[t]){assert.ok(v[lang]&&!/[{}]|undefined/.test(v[lang]),v[lang]);if(/[eb]/.test(rel)&&lang==="zh")assert.ok(!/你(?!们)/.test(v.zh),v.zh)}}console.log("  组合",c)});
test("用上对方说的时间和事情",()=>{const x=X.read("周六一起吃火锅吗");const p=X.pick(x.hits[0].r,{rel:"f",goal:"y",slots:x.slots,lang:"zh"});assert.match(p.s[0].zh,/周六.*吃火锅/);assert.match(X.pick(x.hits[0].r,{rel:"f",goal:"n",slots:x.slots,lang:"zh"}).s[0].zh,/周六.*来不了/)});
test("整段聊天：认出对方最后说的，和谁没回",()=>{let x=X.read("小林: 周末有空吗\n我: 有啊\n小林: 那你能不能帮我搬家");assert.equal(x.hits[0].r.id,"r-favor");x=X.read("小林: 在忙\n我: 那明天见吗\n我: 人呢");assert.equal(x.hits[0].r.id,"r-wait");x=X.read("开会时间是 7:30，别忘了");assert.equal(x.chat,false);x=X.read("妈妈: 你什么时候结婚\n我: 别催了\n妈妈: 我都是为你好");assert.equal(x.hits[0].r.id,"r-compare")});
test("认语言、认关系",()=>{assert.equal(X.read("I miss you").lang,"en");assert.equal(X.read("想你了宝贝").rel,"l");assert.equal(X.read("您好，报价能低一点吗").rel,"b")});
test("危险的话一定要认出来",()=>{for(const l of`crisis 活着对我来说没有意义了|crisis 我觉得没有我，他们会过得更好|crisis 我不想活了|threat 把钱还我，不然我找人去你家|threat 你要是敢说出去，我让你全家不得安宁|scam 您中奖了，缴纳手续费即可领取|scam 先交三百元押金，做完任务返你八百|loss 陪了我十二年的猫昨晚走了|crisis i want to die`.split("|")){const i=l.indexOf(" "),x=X.read(l.slice(i+1));assert.equal(x.hits[0]&&x.hits[0].r.id,"r-"+l.slice(0,i),l);assert.ok(x.sure,l)}});
test("拿不准就说拿不准",()=>{for(const t of["阿巴阿巴","今天地铁二号线限流","qwerty"]){assert.ok(!X.read(t).sure,t)}});
