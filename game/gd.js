/* 小游戏 · 掼蛋：和三个电脑打，对面是队友。规则在 gd-rules.js，牌面和声音用牌桌那一套 */
(function(){
"use strict";
const G=Game,T=G.T,{gd,nat,power,wild,fit,kinds,team,mate}=GD,{face,label,esc,hm,buzz,deal,slap,fin,talk,pace,DR,Net,menu,table,sid,hook,tick,dlt,muse,greet,share}=G.pk,Pl=G.pals;
const LV=n=>({11:'J',12:'Q',13:'K',14:'A'}[n]||n);
const PID=['k','m','s','y'],IDS=['me','m','s','y'],who=i=>i?Pl.name(PID[i]):T('我','Me');
const lab=(c,lv)=>label(c%54)+(wild(c,lv)?T('，逢人配',', wild'):'');
const fan=(a,w,lv,o={})=>{const st=o.st||w*.5;return`<span class="fan ${o.cls||''}" style="width:${w+st*(a.length-1)}px;height:${w*1.4}px">${a.map((c,i)=>`<span class="cd ${wild(c,lv)?'wd':''}" style="width:${w}px;left:${i*st}px" role="img" aria-label="${lab(c,lv)}">${face(c%54)}</span>`).join('')}</span>`};
const KN=k=>({run:T('顺子','Straight'),sf:T('同花顺','Straight flush'),tube:T('三连对','Three pairs in a row'),plate:T('钢板','Two triples in a row'),full:T('三带二','Full house'),bomb:T(`${k.z} 张炸弹`,`Bomb of ${k.z}`),jb:T('四大天王','Four jokers')}[k.t]||'');
const PLACE=()=>T('头游 二游 三游 末游','1st 2nd 3rd Last').split(' ');
const ERR=e=>({low:T('压不住上一手','That doesn’t beat the last play'),kind:T('这几张凑不成一手牌','Those cards don’t make a play'),back:T('要还一张 10 或更小的','Give back a 10 or lower'),turn:T('还没轮到你','Not your turn yet')}[e]||T('没成功，再试一次','That didn’t work. Try again'));
const load=()=>{try{const o=JSON.parse(G.store.get('gd_m','null'));if(o&&o.lvs.length===2&&o.lvs.every(x=>x>=2&&x<=14)&&(!o.prev||o.prev.order.length===4))return o}catch(e){}return{lvs:[2,2],prev:null}};
let S=null,tm=0;

/* 自己在手机里打：把这一局交给 paint，联机时由牌桌直接调用 paint */
const draw=el=>paint(el,{V:gd.view(S.s,0),P:IDS.map((k,i)=>({n:'',bot:i?1:0,f:Pl.myFace(),chip:Pl.W.get(k)})),me:0,id:S.id,dl:S.dl,ui:S.ui,act:(a,x)=>act(el,a,x),again:()=>{if(!Pl.need())return;next();deal();draw(el);think(el)},quit:()=>{clearTimeout(tm);G.games.gd.dom(el,1)}});
function paint(el,o){const{V:s,P,me,ui}=o,v=s,lv=s.lv,R=d=>(me+d)%4,who=i=>i===me?T('我','Me'):P[i].bot?Pl.name(PID[i]):esc(P[i].n||T(`${i+1} 号`,`No. ${i+1}`)),W=Math.min(el.clientWidth||390,460)-24,hand=v.me,n=hand.length,over=s.st==='over';
 const mineBack=s.st==='back'&&s.trib.g.find(q=>q.to===me&&q.back===null),my=s.st==='play'&&s.turn===me,last=s.last&&s.last.i!==me?s.last.k:null;
 const sig=o.id+':'+n+':'+(last?last.t+last.r+(last.z||''):'-');if(my&&ui.sig!==sig){ui.sig=sig;ui.hs=gd.hints(hand,lv,last);ui.hi=-1}const none=my&&!ui.hs.length;
 for(const c of[...ui.sel])if(!hand.includes(c))ui.sel.delete(c);
 const place=i=>{const k=s.out.indexOf(i);return k<0?'':`<u>${PLACE()[k]}</u>`};
 const say=(i,w,room)=>{const x=s.say[i];if(over&&i!==me&&s.all&&s.all[i].length)return fan(s.all[i],w*.8,lv,{st:Math.min(w*.3,(room-w*.8)/Math.max(1,s.all[i].length-1)),cls:'rest'});if(x==='pass')return`<em>${T('不出','Pass')}</em>`;if(x){const nw=s.last&&s.last.i===i,kn=nw&&KN(s.last.k);return fan(x,w,lv,{st:Math.min(w*.5,(room-w)/Math.max(1,x.length-1)),cls:nw?'in':''})+(kn?`<small class="kn">${kn}</small>`:'')}return s.turn===i&&i!==me?'<em class="dots">…</em>':''};
 const w0=i=>over&&o.dl?Math.sign(o.dl[i]):0,opp=(d,c,room,i=R(d))=>`<div class="opp ${c} ${s.turn===i?'now':''}"><div class="who">${Pl.seat(ui,i,sid(P,i,PID),{t:s.turn===i,w:w0(i)})}<div><b>${who(i)}${d===2?`<i class="rl">${T('队友','Partner')}</i>`:''}</b><small>${P[i].away?T('走开一下','Away'):Pl.tag(P[i].chip)}</small></div>${place(i)||`<span class="num ${v.n[i]<6?'few':''}">${v.n[i]}<small>${T('张','left')}</small></span>`}</div><div class="say">${say(i,38,room)}</div></div>`;
 const rows=n>18?3:n>9?2:1,per=Math.ceil(n/rows),cw=Math.min(58,W/6.3),st=Math.min(cw*.74,(W-cw)/Math.max(1,per-1)),ch=cw*1.4,rowY=ch*.56;
 const r=s.res,won=r&&r.team===me%2;
 const note=ui.msg||(mineBack?T(`${who(mineBack.from)}进贡了${label(mineBack.c%54)}给你。选一张 10 或更小的还回去`,`${who(mineBack.from)} gave you the ${label(mineBack.c%54)}. Pick a 10 or lower to give back`):my?(none?'':last?T('轮到你','Your turn'):s.wind===me?T('队友走完了，你来接风','Your partner is out. You lead'):T('你先出，随便出','You lead. Play anything')):ui.note||(o.online&&s.st==='back'?T('等人还贡','Waiting for the return card'):''));
 const acts=over?`<button class="btn lit" id="ag">${r.win?T('再来一场','New match'):T('下一局','Next deal')}</button>`:mineBack?`<button class="btn lit" id="bk" ${ui.sel.size===1?'':'disabled'}>${T('还这张','Give this one')}</button>`:my?(none?`<button class="btn lit" id="ps">${T('要不起','Can’t beat it')}</button>`:`${last?`<button class="btn" id="ps">${T('不出','Pass')}</button>`:''}<button class="btn" id="hn">${T('提示','Hint')}</button><button class="btn lit" id="pl" ${ui.sel.size?'':'disabled'}>${T('出牌','Play')}</button>`):'';
 el.innerHTML=`<div class="tb dz gd"><div class="top"><span>${T(`这局打 <b class="lv">${LV(lv)}</b>`,`Level <b class="lv">${LV(lv)}</b>`)}</span><span class="sc">${T(`我们 ${LV(s.lvs[me%2])} · 对面 ${LV(s.lvs[1-me%2])}`,`Us ${LV(s.lvs[me%2])} · Them ${LV(s.lvs[1-me%2])}`)}</span><span class="rt">${o.online&&P.some(p=>p.bot)?`<button class="ul" id="cp">${T('叫人','Invite')}</button>`:''}<button class="ul" id="qt">${T('离开','Leave')}</button></span></div>${o.online?'<p class="net" id="nt"></p>':''}
 ${opp(2,'t',W*.7)}<div class="opps">${opp(3,'l',W*.46)}${opp(1,'r',W*.46)}</div>
 <div class="mid ${my?'now':''}">${r?`<div class="end"><h2>${r.win?(won?T('打过 A，整场赢了','Past the ace. You win the match'):T('对面打过了 A','They got past the ace')):won?T(`赢了，升 ${r.up} 级`,`You win, up ${r.up}`):T('这局输了','You lost this deal')}</h2><p>${r.win?'':T(`下一局打 ${LV(s.lvs[r.team])}`,`Next deal plays ${LV(s.lvs[r.team])}`)}</p><div class="pts">${r.order.map((i,k)=>`<span><small>${PLACE()[k]}</small><small>${who(i)}</small>${dlt(o.dl,i)}</span>`).join('')}</div></div>`:`<div class="say me">${say(me,44,W*.8)}</div>`}</div>
 ${Pl.meBar(ui,{i:me,n:P[me].chip,t:my||!!mineBack,w:w0(me),msg:esc(note)+(my&&o.online?' <b id="ck"></b>':'')})}
 <div class="acts">${acts}</div>
 <div class="hand ${my||mineBack||over?'':'wait'}" id="hd" style="height:${n?ch+(rows-1)*rowY+16:40}px;width:${W}px">${hand.map((c,i)=>{const r0=Math.floor(i/per),k=i-r0*per,m=Math.min(per,n-r0*per);return`<button class="cd ${wild(c,lv)?'wd':''} ${ui.sel.has(c)?'up':''}" data-c="${c}" aria-label="${lab(c,lv)}" aria-pressed="${ui.sel.has(c)}" style="width:${cw}px;left:${(W-cw-(m-1)*st)/2+k*st}px;top:${16+r0*rowY}px">${face(c%54)}</button>`}).join('')}${n?'':`<p class="done">${place(me)} ${T('你的牌出完了','You’re out of cards')}</p>`}</div>
</div>`;
 const mark=()=>{el.querySelectorAll('#hd .cd').forEach(b=>{const u=ui.sel.has(+b.dataset.c);b.classList.toggle('up',u);b.setAttribute('aria-pressed',u)});const p=G.$('#pl');if(p)p.disabled=!ui.sel.size;const k=G.$('#bk');if(k)k.disabled=ui.sel.size!==1};
 /* 点一张选一张；按住滑过去，一次选一串。还贡的时候只留一张 */
 const hd=G.$('#hd');let mode=null,from=-1,seen=null;const at=e=>{const q=document.elementFromPoint(e.clientX,e.clientY),b=q&&q.closest&&q.closest('#hd .cd');return b?hand.indexOf(+b.dataset.c):-1};const set=i=>{const c=hand[i];if(seen.has(c))return;seen.add(c);if(mineBack&&mode)ui.sel.clear();mode?ui.sel.add(c):ui.sel.delete(c)};
 hd.onpointerdown=e=>{const i=at(e);if(i<0)return;e.preventDefault();G.audio();try{hd.setPointerCapture(e.pointerId)}catch(_){}seen=new Set();mode=!ui.sel.has(hand[i]);from=i;set(i);G.tone(700,.03,.04,'triangle');mark()};
 hd.onpointermove=e=>{if(from<0||mineBack)return;const i=at(e);if(i<0||i===from)return;for(let k=Math.min(i,from);k<=Math.max(i,from);k++)set(k);from=i;mark()};
 hd.onpointerup=hd.onpointercancel=()=>{from=-1};hd.onclick=e=>{if(e.detail===0){const b=e.target.closest('.cd');if(b){const c=+b.dataset.c;if(ui.sel.has(c))ui.sel.delete(c);else{if(mineBack)ui.sel.clear();ui.sel.add(c)}mark()}}};
 const on=(id,f)=>{const b=G.$(id);if(b)b.onclick=f},say2=t=>{ui.msg=t;const m=el.querySelector('.msg');if(m)m.textContent=t},bad=e=>{buzz(30);G.tone(170,.12,.1,'triangle');say2(ERR(e))};
 on('#ps',()=>go('pass'));on('#hn',()=>{if(!ui.hs.length)return;ui.hi=(ui.hi+1)%ui.hs.length;ui.sel.clear();ui.hs[ui.hi].forEach(c=>ui.sel.add(c));mark()});
 on('#pl',()=>{const a=[...ui.sel];if(!fit(a,lv,last))return bad(kinds(a,lv).length?'low':'kind');go('play',a)});
 const go=(a,x)=>{if(o.online)el.querySelectorAll('.acts button').forEach(b=>b.disabled=true);ui.sel.clear();ui.msg='';o.act(a,x)};
 on('#bk',()=>{const c=[...ui.sel][0],low=hand.some(q=>power(q,lv)<=10);if(low&&power(c,lv)>10)return bad('back');go('give',c)});
 on('#ag',()=>{if(o.online)G.$('#ag').disabled=true;ui.sel.clear();o.again()});on('#qt',()=>o.quit());on('#cp',e=>share(e.target));
 Pl.bind(el,ui,{i:me,t:my,live:o.online?null:()=>[1,2,3],...hook(o)});tick(o,my)}
DR.gd=paint;
/* 在自己手机里打：我出一手 */
function act(el,a,x){const s=S.s,ui=S.ui;try{a==='pass'?gd.pass(s,0):a==='give'?gd.back(s,0,x):gd.play(s,0,x)}catch(e){ui.msg=ERR(e.e);return draw(el)}ui.note='';ui.nag=0;
 if(a==='give'){ui.note=tribNote(s);G.noise(.07,.2,2100);draw(el);return think(el)}
 if(a==='pass')G.tone(240,.08,.08,'triangle');else{const z=s.last&&s.last.i===0&&s.last.k.z;slap(z?{t:'bomb'}:null);if(s.st!=='over'){if(z)Math.random()<.5&&s.h[2].length?talk(ui,2,'mate',.9):talk(ui,s.h[1].length?1:3,'wow',.85);else if(!s.h[0].length&&s.h[2].length)talk(ui,2,'mate',.9)}}after(el)}

/* 进贡、还贡说一句，让人知道牌是怎么换的 */
function tribNote(s){const t=s.trib;if(!t)return'';if(t.anti)return T('对面拿到两张大王，抗贡，不用进贡','Both big jokers on the losing side. No tribute');
 return t.g.map(g=>g.back===null?'':T(`${who(g.from)}进贡 ${label(g.c%54)} 给${who(g.to)}，${who(g.to)}还 ${label(g.back%54)}`,`${who(g.from)} gave ${label(g.c%54)} to ${who(g.to)} and got ${label(g.back%54)} back`)).filter(Boolean).join(T('；','; '))}
function start(){const m=load();S={id:(S?S.id:0)+1,s:gd.fresh(m.lvs,m.prev),dl:null,ui:{sel:new Set(),msg:'',note:'',hs:[],hi:-1,who:['','m','s','y']}};const s=S.s;greet(S.ui,IDS,S.id===1);
 if(s.st==='back')for(const g of s.trib.g)if(g.to!==0&&g.back===null)gd.auto(s,g.to);S.ui.note=tribNote(s)}
function next(){const s=S.s;if(s.res.win)G.store.set('gd_m','null');start()}
function after(el){const s=S.s,ov=s.st==='over'&&!S.dl;if(ov){const r=s.res,ui=S.ui;S.dl=Pl.W.pay(IDS,Beans.owe('gd',r));Pl.did('cards');G.store.set('gd_m',JSON.stringify(r.win?null:{lvs:s.lvs,prev:{order:r.order}}));setTimeout(()=>fin(r.team===0),260);hm(r.win?'gd_match':'gd_end');if(r.team===0){talk(ui,2,'mate',.9);talk(ui,1+2*G.rand(2),'lose',.8)}else{talk(ui,r.order[0],'win',.9);talk(ui,2,'down',.8)}}draw(el);if(ov)Pl.fly(S.dl);think(el)}
function think(el){clearTimeout(tm);const s=S.s,me=S;if(s.st!=='play'||s.turn===0)return;
 const ms=pace({quick:!s.h[0].length,hard:!s.last&&s.h[s.turn].length>15,who:IDS[s.turn]});muse(el,S.ui,s.turn,ms);tm=setTimeout(()=>{if(S!==me||!el.isConnected)return;const i=s.turn,b=s.h[i].length;gd.auto(s,i);if(s.h[i].length<b){const z=s.last&&s.last.i===i&&s.last.k.z;slap(z?{t:'bomb'}:null);if(s.st!=='over'){if(z)talk(S.ui,i,'bomb',.9);else if(s.h[i].length&&s.h[i].length<4)talk(S.ui,i,'few',.5)}}else{G.tone(240,.06,.05,'triangle');talk(S.ui,i,'pass',.1)}S.ui.note='';after(el)},ms)}

const P2=(a,b)=>`<p>${T(a,b)}</p>`;
G.add({id:'gd',sec:'table',bg:'#3a2f45',ink:'#f3ead8',name:['掼蛋','Guandan'],line:['两副牌，和队友一起升级','Two decks. Level up with your partner'],how:['四个人两副牌，对面是队友。两个人都早点出完，就能升级，先打过 A 的一队赢。','Four players, two decks, and your partner sits opposite. Get both of you out early to level up. First team past the ace wins.'],cover:'',
 show:()=>fan([53,107,49,37,33,29],58,2,{st:36}),
 dom(el,top){clearTimeout(tm);if(Net.on&&Net.g==='gd'&&Net.V){table(el,'gd');Net.paint(Net.V,null);return}if(S&&!top){draw(el);return think(el)}const m=load(),mid=m.prev||m.lvs[0]>2||m.lvs[1]>2;
  const go=()=>{G.audio();if(!S||S.s.st==='over'&&S.s.res.win)start();deal();draw(el);think(el)};
  menu(el,'gd',go,
  P2('<b>目标</b><br>每人 27 张牌，先出完的是头游。你和队友的名次越靠前，升得越多：头游加二游升 3 级，头游加三游升 2 级，头游加末游升 1 级。从 2 打起，先打过 A 的一队赢；打 A 那一局要拿头游，而且队友不能是最后一名。','<b>The aim</b><br>Everyone gets 27 cards. First out takes 1st place. The better you and your partner place, the more you climb: 1st and 2nd is up 3, 1st and 3rd is up 2, 1st and last is up 1. You start at 2. The first team past the ace wins, and on the ace deal you need 1st place with your partner not last.')+
  P2('<b>大小</b><br>大王 > 小王 > 这局打的那个点数 > A > K … > 2。比如这局打 5，5 就只比王小。','<b>Ranking</b><br>Big joker > small joker > this deal’s level > A > K … > 2. If the level is 5, a 5 loses only to jokers.')+
  P2('<b>逢人配</b><br>红桃的级牌（牌边是金色的）可以当成任何一张牌来配，王除外。','<b>Wild cards</b><br>The level card in hearts (gold edge) can stand in for any card except a joker.')+
  P2('<b>能怎么出</b><br>单张、对子、三张、三带二、顺子（正好五张）、三连对（比如 334455）、钢板（比如 333444）。A 可以当 1 用，比如 A2345。','<b>Plays</b><br>Singles, pairs, triples, full houses, straights of exactly five, three pairs in a row (334455) and two triples in a row (333444). An ace can count as 1, as in A2345.')+
  P2('<b>炸弹</b><br>四张或更多一样的是炸弹，张数多的大。同花顺比五张的炸弹大，比六张的小。四张王最大。','<b>Bombs</b><br>Four or more of a kind. More cards wins. A straight flush beats a bomb of five and loses to a bomb of six. Four jokers beat everything.')+
  P2('<b>进贡</b><br>上一局的末游要把最大的一张牌给头游，头游还一张 10 或更小的。末游手里有两张大王就不用进贡。','<b>Tribute</b><br>Last place gives their best card to 1st place, who gives back a 10 or lower. Holding both big jokers cancels it.')+
  P2('<b>接风</b><br>你出完最后一手、没人压得住，就轮到队友出牌。','<b>Passing the lead</b><br>If you go out and nobody beats your last play, your partner leads next.')+
  P2('<b>选牌</b><br>点一下选一张，按住滑过去能一次选一串。','<b>Picking cards</b><br>Tap to pick one, or press and slide across several.')+
  P2('<b>输赢</b><br>升一级，输的两家各付 100 颗豆子，升几级付几份；打过 A 整场赢，再翻一倍。','<b>Stakes</b><br>Each level climbed costs each loser 100 beans. Winning the match doubles it.'),
  {go:mid?T(`接着打（我们 ${LV(m.lvs[0])} · 对面 ${LV(m.lvs[1])}）`,`Carry on (Us ${LV(m.lvs[0])} · Them ${LV(m.lvs[1])})`):'',more:mid?`<div class="row" style="margin-top:10px"><button class="btn" id="nw">${T('从 2 重新打','Start again from 2')}</button></div>`:''});
  const nw=G.$('#nw');if(nw)nw.onclick=()=>{if(!Pl.need())return;G.store.set('gd_m','null');S=null;go()}},
 stop(){clearTimeout(tm);Pl.quiet();Net.stop();Net.tidy()},test:{state:()=>S,GD}});
})();
