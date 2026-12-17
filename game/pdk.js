/* 小游戏 · 跑得快：和两个电脑打。规则在 pdk-rules.js，牌面和声音用牌桌那一套 */
(function(){
"use strict";
const G=Game,T=G.T,{pdk,fit,kinds}=PDK,{face,label,av,esc,hm,buzz,deal,slap,fin,talk,bubble,pace}=G.pk;
const BOT=()=>T('我 小满 阿柚','Me Mo Yuzu').split(' '),PL=[{n:''},{bot:1},{bot:1}],who=i=>BOT()[i];
const fan=(a,w,o={})=>{const st=o.st||w*.5;return`<span class="fan ${o.cls||''}" style="width:${w+st*(a.length-1)}px;height:${w*1.4}px">${a.map((c,i)=>`<span class="cd" style="width:${w}px;left:${i*st}px" role="img" aria-label="${label(c)}">${face(c)}</span>`).join('')}</span>`};
const KN=k=>({run:T('顺子','Straight'),runs:T('连对','Pair run'),bomb:T('炸弹','Bomb'),fly:k.n>1?T('飞机','Plane'):T('三带二','Three and two')}[k.t]||'');
const ERR=e=>({low:T('压不住上一手','That doesn’t beat the last play'),kind:T('这几张凑不成一手牌','Those cards don’t make a play'),top:T('下家只剩一张了，单张只能出你最大的','The next player has one card left. A single must be your highest'),must:T('有牌能压，就得出','You can beat it, so you must play'),turn:T('还没轮到你','Not your turn yet')}[e]||T('没成功，再试一次','That didn’t work. Try again'));
const pts=()=>{try{const a=JSON.parse(G.store.get('pdk_pt','[0,0,0]'));if(a.length===3&&a.every(Number.isFinite))return a}catch(e){}return[0,0,0]};
let S=null,tm=0;

function draw(el){const s=S.s,ui=S.ui,v=pdk.view(s,0),W=Math.min(el.clientWidth||390,460)-24,hand=v.me,n=hand.length,over=s.st==='over',my=s.turn===0&&!over,last=s.last&&s.last.i!==0?s.last.k:null;
 const sig=S.id+':'+n+':'+(last?last.t+last.r+last.n:'-')+':'+v.n[1];if(my&&ui.sig!==sig){ui.sig=sig;ui.hs=pdk.hints(s,0);ui.hi=-1}const none=my&&!ui.hs.length;
 for(const c of[...ui.sel])if(!hand.includes(c))ui.sel.delete(c);
 const say=(i,w,room)=>{const x=s.say[i];if(over&&i&&s.h[i].length)return fan(s.h[i],w*.8,{st:Math.min(w*.3,(room-w*.8)/Math.max(1,s.h[i].length-1)),cls:'rest'});if(x==='pass')return`<em>${T('要不起','Can’t beat it')}</em>`;if(x){const nw=s.last&&s.last.i===i,kn=nw&&KN(s.last.k);return fan(x,w,{st:Math.min(w*.5,(room-w)/Math.max(1,x.length-1)),cls:nw?'in':''})+(kn?`<small class="kn">${kn}</small>`:'')}return s.turn===i&&i?'<em class="dots">…</em>':''};
 const opp=(i,c)=>`<div class="opp ${c} ${s.turn===i?'now':''}"><div class="who">${av(PL[i],i)}${bubble(ui,i)}<div><b>${who(i)}</b><small>${i===1?T('下家','After you'):T('上家','Before you')} · ${T(`${S.pt[i]} 分`,`${S.pt[i]} pts`)}</small></div><span class="num ${v.n[i]<3?'few':''}">${v.n[i]}<small>${T('张','left')}</small></span></div><div class="say">${say(i,44,W*.46)}</div></div>`;
 const rows=n>10?2:1,per=Math.ceil(n/rows),cw=Math.min(62,W/6),st=Math.min(cw*.74,(W-cw)/Math.max(1,per-1)),ch=cw*1.4,rowY=ch*.6;
 const r=s.res,note=ui.msg||(my?(none?'':v.n[1]===1?T('下家只剩一张了，单张只能出最大的','The next player has one card left. A single must be your highest'):last?T('轮到你，能压就得压','Your turn. If you can beat it, you must'):n===16&&hand.includes(0)?T('黑桃 3 在你手里，你先出','You hold the 3 of spades, so you lead'):T('你先出，随便出','You lead. Play anything')):'');
 const acts=over?`<button class="btn lit" id="ag">${T('再来一局','Again')}</button>`:my?(none?`<button class="btn lit" id="ps">${T('要不起','Can’t beat it')}</button>`:`<button class="btn" id="hn">${T('提示','Hint')}</button><button class="btn lit" id="pl" ${ui.sel.size?'':'disabled'}>${T('出牌','Play')}</button>`):'';
 el.innerHTML=`<div class="tb dz pk"><div class="top"><span>${T('先出完的赢','First out wins')}</span><span></span><span class="rt"><button class="ul" id="qt">${T('离开','Leave')}</button></span></div>
 <div class="opps">${opp(2,'l')}${opp(1,'r')}</div>
 <div class="mid ${my?'now':''}">${r?`<div class="end"><h2>${r.i===0?T('你先跑完了','You’re out first'):T(`${who(r.i)}先跑完了`,`${who(r.i)} got out first`)}</h2><p>${r.shut[0]?T('你一张没出，翻倍','You never played a card. Doubled'):r.shut.some(Boolean)?T('有人一张没出，翻倍','Someone never played a card. Doubled'):T('剩几张，输几分','Each card left costs a point')}</p><div class="pts">${[0,1,2].map(i=>`<span><small>${who(i)}</small><b class="${r.pt[i]>0?'up':''}">${r.pt[i]>0?'+':r.pt[i]<0?'−':''}${Math.abs(r.pt[i])}</b></span>`).join('')}</div></div>`:`<div class="say me">${say(0,50,W*.8)}</div>`}<p class="msg" aria-live="polite">${esc(note)}</p></div>
 <div class="acts">${acts}</div>
 <div class="hand ${my||over?'':'wait'}" id="hd" style="height:${ch+(rows-1)*rowY+16}px;width:${W}px">${hand.map((c,i)=>{const r0=Math.floor(i/per),k=i-r0*per,m=Math.min(per,n-r0*per);return`<button class="cd ${ui.sel.has(c)?'up':''}" data-c="${c}" aria-label="${label(c)}" aria-pressed="${ui.sel.has(c)}" style="width:${cw}px;left:${(W-cw-(m-1)*st)/2+k*st}px;top:${16+r0*rowY}px">${face(c)}</button>`}).join('')}</div>
 <div class="mine"><span>${T(`我 ${S.pt[0]} 分`,`Me ${S.pt[0]} pts`)}</span></div></div>`;
 const paint=()=>{el.querySelectorAll('#hd .cd').forEach(b=>{const u=ui.sel.has(+b.dataset.c);b.classList.toggle('up',u);b.setAttribute('aria-pressed',u)});const p=G.$('#pl');if(p)p.disabled=!ui.sel.size};
 const hd=G.$('#hd');let mode=null,from=-1,seen=null;const at=e=>{const q=document.elementFromPoint(e.clientX,e.clientY),b=q&&q.closest&&q.closest('#hd .cd');return b?hand.indexOf(+b.dataset.c):-1};const set=i=>{const c=hand[i];if(seen.has(c))return;seen.add(c);mode?ui.sel.add(c):ui.sel.delete(c)};
 hd.onpointerdown=e=>{const i=at(e);if(i<0)return;e.preventDefault();G.audio();try{hd.setPointerCapture(e.pointerId)}catch(_){}seen=new Set();mode=!ui.sel.has(hand[i]);from=i;set(i);G.tone(700,.03,.04,'triangle');paint()};
 hd.onpointermove=e=>{if(from<0)return;const i=at(e);if(i<0||i===from)return;for(let k=Math.min(i,from);k<=Math.max(i,from);k++)set(k);from=i;paint()};
 hd.onpointerup=hd.onpointercancel=()=>{from=-1};hd.onclick=e=>{if(e.detail===0){const b=e.target.closest('.cd');if(b){const c=+b.dataset.c;ui.sel.has(c)?ui.sel.delete(c):ui.sel.add(c);paint()}}};
 const on=(id,f)=>{const b=G.$(id);if(b)b.onclick=f},bad=e=>{buzz(30);G.tone(170,.12,.1,'triangle');ui.msg=ERR(e);const m=el.querySelector('.msg');if(m)m.textContent=ui.msg};
 const act=(a,x)=>{try{a==='pass'?pdk.pass(s,0):pdk.play(s,0,x)}catch(e){return bad(e.e)}ui.sel.clear();ui.msg='';if(a==='pass')G.tone(240,.08,.08,'triangle');else{slap(s.last&&s.last.k);if(s.st!=='over'&&s.last.k.t==='bomb')talk(ui,1+G.rand(2),'wow',.8)}after(el)};
 on('#ps',()=>act('pass'));on('#hn',()=>{if(!ui.hs.length)return;ui.hi=(ui.hi+1)%ui.hs.length;ui.sel.clear();ui.hs[ui.hi].forEach(c=>ui.sel.add(c));paint()});on('#pl',()=>act('play',[...ui.sel]));
 on('#ag',()=>{start();deal();draw(el);think(el)});on('#qt',()=>{clearTimeout(tm);S=null;G.games.pdk.dom(el)})}
function start(){S={id:(S?S.id:0)+1,s:pdk.fresh(),pt:pts(),ui:{sel:new Set(),msg:'',hs:[],hi:-1}}}
function after(el){const s=S.s;if(s.st==='over'){s.res.pt.forEach((x,i)=>S.pt[i]+=x);G.store.set('pdk_pt',JSON.stringify(S.pt));setTimeout(()=>fin(s.res.i===0),260);hm('pdk_end');s.res.i===0?talk(S.ui,1+G.rand(2),'gg',.9):talk(S.ui,s.res.i,'win',.9)}draw(el);think(el)}
function think(el){clearTimeout(tm);const s=S.s,me=S;if(s.st!=='play'||s.turn===0)return;tm=setTimeout(()=>{if(S!==me||!el.isConnected)return;const i=s.turn,b=s.h[i].length;pdk.auto(s,i);if(s.h[i].length<b){slap(s.last&&s.last.k);if(s.st!=='over'){if(s.last.k.t==='bomb')talk(S.ui,i,'bomb',.85);else if(s.h[i].length<3)talk(S.ui,i,'few',.6)}}else{G.tone(240,.06,.05,'triangle');talk(S.ui,i,'cant',.14)}after(el)},pace({hard:!s.last&&s.h[s.turn].length>10}))}

const P2=(a,b)=>`<p>${T(a,b)}</p>`;
G.add({id:'pdk',sec:'table',bg:'#3d4a36',ink:'#f3ead8',name:['跑得快','Run fast'],line:['能压就得压，先出完的赢','Beat it if you can. First out wins'],how:['三个人各打各的，每人 16 张，谁先出完谁赢。手里有牌能压住，就必须出。','Three players, every one for themselves, 16 cards each. First to empty their hand wins. If you can beat the last play, you have to.'],cover:'',
 dom(el){clearTimeout(tm);if(S){draw(el);return think(el)}
  el.innerHTML=`<div class="party"><div class="rule"><h2>${T('跑得快','Run fast')}</h2><p style="min-height:0">${T(...this.how)}</p></div><div class="show">${fan([48,45,41,37,0],62,{st:40})}</div><div class="row"><button class="btn lit" id="pcgo">${T('和电脑打','Play the computer')}</button></div>
  <details><summary>${T('怎么玩','How to play')}</summary>${
  P2('<b>牌</b><br>一副牌去掉两张王、三张 2 和一张 A，剩 48 张，每人 16 张。拿到黑桃 3 的人先出。','<b>The cards</b><br>One deck without the jokers, three of the 2s and one ace: 48 cards, 16 each. Whoever holds the 3 of spades leads.')+
  P2('<b>大小</b><br>2 > A > K > Q > J > 10 … > 3，不分花色。','<b>Ranking</b><br>2 > A > K > Q > J > 10 … > 3. Suits don’t matter.')+
  P2('<b>能怎么出</b><br>单张、对子、连对（两对起）、顺子（五张起，到 A 为止）、三带二（三张一样的带任意两张）、飞机（连着的三张，每组带两张）。四张一样的是炸弹，能压住其他牌。','<b>Plays</b><br>Singles, pairs, runs of two or more pairs, straights of five or more up to the ace, three of a kind with any two cards, and runs of triples with two cards each. Four of a kind is a bomb and beats everything else.')+
  P2('<b>能压就得压</b><br>轮到你时，手里有牌压得住上一手，就必须出，不能留着。下家只剩一张牌时，你出单张只能出手里最大的。','<b>You must beat it</b><br>If you can beat the last play, you have to. When the next player has one card left, any single you play must be your highest.')+
  P2('<b>算分</b><br>有人出完就结束，其他人手里剩几张就输几分；一张都没出过的翻倍，只剩一张的不输。每出一个炸弹，另外两家各给 10 分。','<b>Scoring</b><br>When someone goes out, the others lose a point per card left. Never played a card? Doubled. Only one card left? Nothing. Each bomb earns 10 from each of the other two.')+
  P2('<b>选牌</b><br>点一下选一张，按住滑过去能一次选一串。','<b>Picking cards</b><br>Tap to pick one, or press and slide across several.')}</details></div>`;
  G.$('#pcgo').onclick=()=>{G.audio();start();deal();draw(el);think(el)}},
 stop(){clearTimeout(tm)},test:{state:()=>S,PDK}});
})();
