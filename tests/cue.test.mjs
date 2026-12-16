// 上台小助手：停连重音 + 拼音引擎。node --test tests/cue.test.mjs
import test from "node:test"; import assert from "node:assert/strict"; import {createRequire} from "node:module";
const C=createRequire(import.meta.url)("../assets/cue-engine.js");
const text=(s,d=1)=>C.toText(C.annotate(s,{density:d})).replace(/ /g,"");
test("多音字和变调",()=>{const T={
"银行行长重新调整":"yín háng háng zhǎng chóng xīn tiáo zhěng","他得出去了":"tā děi chū qu le","一个人一天一件事":"yí gè rén yì tiān yí jiàn shì","不要不行不好不是":"bú yào bù xíng bù hǎo bú shì",
"第一名":"dì yī míng","看一看":"kàn yi kàn","能不能":"néng bu néng","着急地看着睡着的孩子":"zháo jí de kàn zhe shuì zháo de hái zi","当地的老师认真地讲":"dāng dì de lǎo shī rèn zhēn de jiǎng",
"两只猫只有一只":"liǎng zhī māo zhǐ yǒu yì zhī","他还没还钱":"tā hái méi huán qián","都市里都是人":"dū shì lǐ dōu shì rén","教授教我们教书":"jiào shòu jiāo wǒ men jiāo shū","参与活动与众不同":"cān yù huó dòng yǔ zhòng bù tóng",
"二〇二六年一月一日":"èr líng èr liù nián yī yuè yī rì","电子产品和桌子":"diàn zǐ chǎn pǐn hé zhuō zi","一会儿在这儿":"yí huì r zài zhè r","分为三个环节":"fēn wéi sān gè huán jié","好奇又爱好音乐":"hào qí yòu ài hào yīn yuè","慢慢地开":"màn màn de kāi"};
for(const k in T)assert.equal(C.pinyin(k).join(" "),T[k],k)});
test("标点停顿：逗号短停，句号中停，等掌声大停",()=>{const r=text("接下来，让我们用最热烈的掌声，有请王建国先生！\n（掌声）\n谢谢大家。");assert.match(r,/接下来，\//);assert.match(r,/！‖/);assert.match(r,/（掌声）/)});
test("舞台提示不标记",()=>{const d=C.annotate("【停顿，带头鼓掌】\n大家好。");assert.ok(d.lines[0].chars.every(x=>!x.m&&!x.st))});
test("重音落在该强调的地方",()=>{for(const [s,w] of [["今天的交流会分为三个环节：","【三个环节】"],["真正派上用场的只有85次。","【85次】"],["我最擅长的是临场应变。","【临场应变】"],["问题到底出在哪里？","【哪里】"],["我的题目是《从校园到产业》。","【《从校园到产业》】"],["大家下午好！","【下午好】"],["他们走过了整整七年。","【整整七年】"]])assert.ok(text(s).includes(w),text(s))});
test("去掉标记后，和原文一字不差",()=>{const S="各位来宾，大家好！AI让我忙了5,912次（笑）。\n“真的吗？”他问——没人回答……\n第一、第二；Hello, world. 3.14%";const d=C.annotate(S);assert.equal(d.lines.map(l=>l.chars.map(x=>x.c).join("")).join("\n"),S)});
test("每个汉字都有拼音",()=>{const S="尊敬的领导来宾女士先生欢迎光临隆重举行圆满成功踌躇满志熠熠生辉莅临指导";C.pinyin(S).forEach((p,i)=>assert.ok(p,S[i]))});
test("标得越多，记号越多",()=>{const S="各位老师好，我的研究主要回答两个问题。我们从五座城市走到一起，只为了把写给自己的歌唱给更多人听。很多同学在学校做过赛事实践，也学过数据分析。";const n=d=>C.annotate(S,{density:d}).lines[0].chars.filter(x=>x.st||x.m).length;assert.ok(n(0)<n(1)&&n(1)<=n(2),[n(0),n(1),n(2)].join())});
test("怪输入不报错，长稿子够快",()=>{for(const s of ["","\n\n","。。。","（","《没有收尾","😀😀","123","a"])C.annotate(s);const t=Date.now();C.annotate("大家好，我是今晚的主持人。".repeat(1500));assert.ok(Date.now()-t<3000)});
test("时长：越快越短，停顿算进去",()=>{const d=C.annotate("大家好，欢迎来到现场。");assert.ok(C.timing(d,300).sec<C.timing(d,150).sec);assert.ok(C.timing(d,220).sec>10*60/220)});
