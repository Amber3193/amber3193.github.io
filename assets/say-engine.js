/* 这句话怎么说 · 读懂一段话，再挑回法。全部在浏览器里算，不保存、不上传 */
(function(w){
"use strict";
var R=w.SAYR,by={},ANY=[],T=["s","d","h"];
R.forEach(function(r){by[r.id.slice(2)]=r;r.L=[];r.nx=[];r.bk=[];T.forEach(function(t){(r[t]||[]).forEach(function(x,i){r.L.push({t:t,i:i+1,rel:"",goal:"",zh:x.zh,en:x.en})})})});
function two(s){var p=s.split(" || ");return{zh:p[0].trim(),en:(p[1]||"").trim()}}
var cur=null;
w.SAYMORE.split("\n").forEach(function(l){
  l=l.trim();if(!l)return;var k=l[0],v=l.slice(2),m;
  if(k==="#"){m=/^(\S+)(?:\s+(\d+)\s+\/(.+)\/)?$/.exec(v);if(m[1]==="_any"){cur={L:ANY};return}
    cur=by[m[1]];if(!cur){cur=by[m[1]]={id:"r-"+m[1],re:[],L:[],nx:[],bk:[],mind:null};R.push(cur)}if(m[3])cur.re.push([new RegExp(m[3],"i"),+m[2]]);return}
  if(/^[sdh][ .]/.test(l)){m=/^([sdh])(?:\.([lcfewb]*))?(?:\.([ynqpe]?))?\s+(.+)$/.exec(l);var z=two(m[4]);cur.L.push({t:m[1],rel:m[2]||"",goal:m[3]||"",zh:z.zh,en:z.en,more:1});return}
  if(k==="a"){m=/^(\d+)\s+\/(.+)\/$/.exec(v);cur.re.push([new RegExp(m[2],"i"),+m[1]]);return}
  if(k==="o"){m=/^([sdh])(\d)\s*(?:\.(\w))?$/.exec(v);if(m)cur.L.forEach(function(x){if(!x.more&&x.t===m[1]&&x.i===+m[2])x.goal=m[3]||""});return}
  if(k==="n")cur.n=two(v);else if(k==="r")cur.why=two(v);else if(k==="x")cur.no=two(v);else if(k==="m")cur.mind=two(v);
  else if(k==="g")cur.g=v.trim();else if(k==="l")cur.rel=v.trim();else if(k==="b")cur.bk=v.trim().split(",");
  else if(k==="t"){var q=v.split(" >> ");cur.nx.push({c:two(q[0]),a:two(q[1])})}
});
/* 对方是谁：先看称呼和内容，再看这类话通常是谁说的 */
var REL=[["l",/宝贝|宝宝|老公|老婆|亲爱的|媳妇|\b(babe|baby|honey|darling)\b/i],["e",/(^|[，,。 ])(妈|爸|爷爷|奶奶|外婆|姥姥)|妈妈|爸爸|闺女|儿子|女儿|孩子(你|啊)|乖/],["b",/您|贵公司|甲方|方案|报价|合同|客户|报表|领导|请(尽快|于|确认)|\b(deadline|client|proposal|invoice|regards)\b/i],["w",/需求|开会|PPT|周报|排期|对接|工位|\b(meeting|slides)\b/i],["f",/兄弟|姐妹|哥们|闺蜜|老铁|\b(bro|dude|bestie)\b/i]];
function guess(t,r){for(var i=0;i<REL.length;i++)if(REL[i][1].test(t))return REL[i][0];return r&&r.rel||""}
/* 原话里的时间、事情、金额 */
var TIME=[["今晚","tonight"],["明晚","tomorrow night"],["明天","tomorrow"],["后天","the day after tomorrow"],["这周末","this weekend"],["周末","this weekend"]];
"一Monday二Tuesday三Wednesday四Thursday五Friday六Saturday日Sunday天Sunday".replace(/([一二三四五六日天])([A-Za-z]+)/g,function(_,a,b){TIME.unshift(["周"+a,"on "+b]);TIME.unshift(["下周"+a,"next "+b])});
TIME.unshift(["下周末","next weekend"]);TIME.push(["下周","next week"],["今天","today"]);
var ACT=[["吃火锅","hotpot"],["吃饭","dinner"],["看电影","a movie"],["喝咖啡","coffee"],["喝酒","drinks"],["喝一杯","drinks"],["逛街","shopping"],["爬山","a hike"],["唱歌","karaoke"],["看展","an exhibition"],["打球","a game"],["散步","a walk"],["旅游","a trip"],["聚会","a party"]];
function find(A,t,strip){for(var i=0;i<A.length;i++){if(t.indexOf(A[i][0])>=0)return{zh:A[i][0],en:A[i][1]};if(/[a-z]/i.test(t)&&new RegExp("\\b"+A[i][1].replace(strip,"")+"\\b","i").test(t))return{zh:A[i][0],en:A[i][1]}}return null}
function slots(t){var n=t.replace(/(星期|礼拜)/g,"周").replace(/吃(个|顿|一顿)?(饭|晚饭|午饭|夜宵)/g,"吃饭").replace(/看(个|场)?电影/g,"看电影").replace(/喝(杯|个)?(咖啡|酒)/g,"喝$2").replace(/(饭|聚)(一下|个)/g,"$1"),o={t:find(TIME,n,/^(on|the|this) /),a:find(ACT,n,/^(a|an) /)};
  var m=/(\d[\d,.]*\s?(万|千|百|块|元|k|w)(块|元)?(钱)?|[一二两三四五六七八九十几]+(万|千|百)(块|元)?(钱)?)/i.exec(n),e=/[$£€₩¥]\s?\d[\d,.]*k?/.exec(t)||/\d[\d,.]*\s?(bucks|dollars|pounds|euros)/i.exec(t);
  o.m=m||e?{zh:(m||e)[0].replace(/钱$/,""),en:e?e[0]:""}:null;return o}
/* 整段聊天记录也能贴：认出哪句是对方说的，最后一句是谁说的 */
var ME=/^(我|本人|me|i|myself)$/i,HEAD=/^\s*([^\s:：，。,.!！?？]{1,12}|[A-Za-z][\w .'-]{0,18})\s*[:：]\s*(.*)$/,STAMP=/^\s*[\[(（]?(\d{2,4}[-/年.])?\d{1,2}([-/月.]\d{1,2}日?)?\s*(上午|下午|晚上|凌晨)?\s*(\d{1,2}:\d{2}(:\d{2})?)?\s*(am|pm)?[\])）]?\s*$/i;
function parse(x){var ls=String(x||"").slice(0,3000).split(/\n+/).filter(function(l){return l.trim()&&!STAMP.test(l)}),who=null,seen={},out=[];
  ls.forEach(function(l){var m=HEAD.exec(l);if(m&&!/^(https?|\d+)$/i.test(m[1])){who=m[1].trim();seen[who]=1;if(m[2].trim())out.push([who,m[2].trim()])}else out.push([who,l.trim()])});
  var names=Object.keys(seen),chat=names.length>1||names.some(function(n){return ME.test(n)});
  if(!chat)return{they:out.map(function(o){return o[1]}),mine:false,chat:false};
  var last=out[out.length-1],they=out.filter(function(o){return o[0]===null||!ME.test(o[0])}),end=[];
  for(var i=out.length-1;i>=0;i--){if(ME.test(out[i][0]||"")){if(end.length)break}else end.unshift(out[i][1])}
  return{they:end.length?end:they.map(function(o){return o[1]}),mine:ME.test(last[0]||""),chat:true}}
/* 相似度：把话拆成单字、两字、三字小片段，看和哪一堆例句最像。越少见的片段分量越重 */
var DF={},EX=[];
function grams(t){t=t.toLowerCase().replace(/[’]/g,"'").replace(/[^\u3400-\u9fffa-z0-9' ]+/g," ").trim();var g={},zh=t.replace(/[a-z0-9' ]+/g," ").split(" "),en=t.replace(/[\u3400-\u9fff]+/g," ").split(/\s+/).filter(Boolean);
  zh.forEach(function(c){for(var i=0;i<c.length;i++){g[c[i]]=.35;if(i+1<c.length)g[c.substr(i,2)]=1;if(i+2<c.length)g[c.substr(i,3)]=1.25}});en.forEach(function(x,i){g["w:"+x]=.6;if(en[i+1])g["w:"+x+" "+en[i+1]]=1.1});return g}
(w.SAYLIKE||"").split("\n").forEach(function(l){var i=l.indexOf(" ");if(i<1)return;l.slice(i+1).split("|").forEach(function(x){var g=grams(x);EX.push({id:l.slice(0,i),g:g});Object.keys(g).forEach(function(k){DF[k]=(DF[k]||0)+1})})});
function vec(g){var n=0,v={};Object.keys(g).forEach(function(k){var z=g[k]*Math.log(1+EX.length/(1+(DF[k]||0)));v[k]=z;n+=z*z});return{v:v,n:Math.sqrt(n)||1}}
EX.forEach(function(e){e.x=vec(e.g)});
function like(t){var q=vec(grams(t)),S={};EX.forEach(function(e){var d=0;for(var k in e.x.v)if(q.v[k])d+=q.v[k]*e.x.v[k];d/=q.n*e.x.n;if(d>.05)(S[e.id]=S[e.id]||[]).push(d)});
  return Object.keys(S).map(function(k){var a=S[k].sort(function(x,y){return y-x});return{id:k,s:a[0]+.35*(a[1]||0)+.2*(a[2]||0)}}).sort(function(a,b){return b.s-a.s})}
var KEY=[];(w.SAYKEY||"").split("\n").forEach(function(l){var i=l.indexOf(" ");if(i>0)KEY.push([l.slice(0,i),l.slice(i+1).split("、").map(function(k){return new RegExp(/^[a-z' ]+$/.test(k)?"\\b"+k+"\\b":k,"i")})])});
function concept(t){var o={};KEY.forEach(function(k){var n=0,u=t;k[1].forEach(function(r){var m=r.exec(u);if(m){n+=n?.6:1;u=u.replace(m[0],"，")}});if(n)o[k[0]]=n});return o}
function score(t){return R.map(function(r){var s=0,hit="";r.re.forEach(function(x){var m=x[0].exec(t);if(m){var v=x[1]+Math.min(6,m[0].length)/10;if(v>s){s=v;hit=m[0]}}});return{r:r,s:s,hit:hit}}).filter(function(x){return x.s>0})}
function read(x){var p=parse(x),all=p.they.join("\n"),last=p.they[p.they.length-1]||"",H={};
  /* 最后一句最重要，前面的话当背景 */
  p.they.slice(-4).forEach(function(l,i,a){var k=i===a.length-1?1:.72;l.split(/(?<=[。！？!?；;])\s*/).concat(l).forEach(function(s){score(s.trim()).forEach(function(h){var v=h.s>=18?h.s:h.s*k;if(!H[h.r.id]||H[h.r.id].s<v)H[h.r.id]={r:h.r,s:v,hit:h.hit}})})});
  /* 再看像不像：单独够像就能认，和关键词一致就更有把握 */
  var LK={},CC=concept(last),CA=concept(all);[all.replace(/\n/g," ").slice(-160),last].forEach(function(t,i){like(t).slice(0,12).forEach(function(z){var v=z.s*(i?1:.9);if(!(LK[z.id]>v))LK[z.id]=v})});
  R.forEach(function(r){var k=r.id.slice(2),v=LK[k]||0,c=Math.max(CC[k]||0,(CA[k]||0)*.7),o=H[r.id],a=v*14+c*3.2;if(!a)return;if(/^(crisis|threat|loss)$/.test(k)&&!o&&!(c>=1))return;
    if(/^(crisis|threat)$/.test(k)&&!o){H[r.id]={r:r,s:20,hit:""};return}if(o)o.s+=a;else if(a>1.6)H[r.id]={r:r,s:a,hit:""}});
  var hits=Object.keys(H).map(function(k){return H[k]}).sort(function(a,b){return b.s-a.s});
  if(p.mine&&!(hits[0]&&hits[0].s>=18))hits.unshift({r:by.wait,s:17,hit:""});
  var zh=(all.match(/[\u3400-\u9fff]/g)||[]).length,en=(all.match(/[a-z]+/gi)||[]).length,other=/[\u3040-\u30ff\uac00-\ud7af\u0400-\u04ff]/.test(all);
  var top=hits[0],key="";if(top&&top.hit){(last+"，"+all).split(/[，。！？、；,.!?;\n…~～]+/).some(function(c){c=c.trim();if(c.indexOf(top.hit)>=0&&c.length>=2&&c.length<=(zh?14:40)){key=c;return true}})}else if(!top){var c=last.replace(/[。！？!?.…~～]+$/,"");if(c.length<=(zh?14:40))key=c}
  var sig=[],when=slots(all).t;w.SAYSIG.forEach(function(s,i){var m=s[0].exec(all);if(i===0&&when)return;if(m&&sig.length<2)sig.push({k:m[0].trim(),zh:s[1],en:s[2]})});
  var sure=!!hits[0]&&(hits[0].s>=(hits[0].hit?4.2:7.5))&&(!hits[1]||hits[0].s-hits[1].s>=(hits[0].hit?.9:2)||hits[0].s>=14);
  return{sure:sure,hits:hits,chat:p.chat,lang:other?"":zh>=en/2&&zh?"zh":en?"en":"",slots:slots(all),key:key,sig:sig,text:all,rel:guess(all,top&&top.r)}}
function fill(x,sl,lang){var bad=false,f=x[lang].replace(/\{(\w)\}/g,function(_,k){var v=sl&&sl[k]&&sl[k][lang];if(!v){bad=true;return""}return v});return bad?null:f}
function polite(s){return s.replace(/你(?!们)/g,"您")}
/* 挑回法：关系不对的不要，目的不对的不要，能用上对方原话的排前面 */
function pick(r,o){var sl=Object.assign({k:o.key?{zh:o.key,en:o.key}:null},o.slots),res={};
  T.forEach(function(t){
    function from(L,goal){return L.map(function(x,i){if(x.t!==t)return null;if(x.rel&&x.rel.indexOf(o.rel||"?")<0)return null;
      if(t==="h"&&/[eb]/.test(o.rel||"")&&!(x.rel&&x.rel.indexOf(o.rel)>=0)&&r!==by.marry)return null;
      if(goal?x.goal!==goal:/[ne]/.test(x.goal))return null;
      var z=fill(x,sl,"zh"),e=fill(x,sl,"en"),need=o.lang||"zh";if((need==="zh"?z:e)===null)return null;
      var f={zh:z||"",en:e||""};if(/[eb]/.test(o.rel||""))f.zh=polite(f.zh);f.en=f.en.replace(/^([a-z])/,function(c){return c.toUpperCase()}).replace(/([.!?] )(on )?([a-z])/g,function(_,a,b,c){return a+(b||"")+c}).replace(/([.!?] )([a-z])/g,function(_,a,c){return a+c.toUpperCase()});
      return{v:f,s:(x.rel?3:0)+(/\{/.test(x.zh)?4:0),i:i}}).filter(Boolean)}
    var a=from(r.L,o.goal);if(o.goal&&!a.length&&r.id!=="r-threat")a=from(ANY,o.goal);
    a.sort(function(x,y){return y.s-x.s||x.i-y.i});res[t]=a.map(function(x){return x.v})});
  return res}
function goals(r,rel){if(/^r-(crisis|threat|scam|loss)$/.test(r.id))return[];var g={n:1,q:1,e:1};r.L.forEach(function(x){if(x.goal&&(!x.rel||rel&&x.rel.indexOf(rel)>=0)&&!/\{/.test(x.zh))g[x.goal]=1});if(/^r-(goodnews|bless|thanks|night|jobno|sick)$/.test(r.id))delete g.n;return"ypqne".split("").filter(function(k){return g[k]})}
w.SAYX={like:like,read:read,pick:pick,goals:goals,by:by,any:ANY,parse:parse,slots:slots,
  books:{nvc:["《非暴力沟通》","Nonviolent Communication"],nego:["《掌控谈话》","Never Split the Difference"],diff:["《高难度谈话》","Difficult Conversations"],cruc:["《关键对话》","Crucial Conversations"],gott:["戈特曼的伴侣研究","Gottman's research on couples"],gable:["盖布尔关于分享好消息的研究","Gable's research on sharing good news"],apol:["有效道歉六要素研究","Research on the six parts of an apology"],feed:["《谢谢你的反馈》","Thanks for the Feedback"],infl:["《影响力》","Influence"]}};
})(typeof window!=="undefined"?window:globalThis);
