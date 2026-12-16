/* 小游戏 · 一桌人玩：摇骰子、小姐牌、踩雷、数字炸弹 */
(function(){
"use strict";
const G=Game,T=G.T,$=s=>document.querySelector(s);
const svg=(bg,x)=>`<svg viewBox="0 0 160 200" aria-hidden="true"><rect width="160" height="200" fill="${bg}"/>${x}</svg>`;
const PIP={1:[[0,0]],2:[[-1,-1],[1,1]],3:[[-1,-1],[0,0],[1,1]],4:[[-1,-1],[1,-1],[-1,1],[1,1]],5:[[-1,-1],[1,-1],[0,0],[-1,1],[1,1]],6:[[-1,-1],[1,-1],[-1,0],[1,0],[-1,1],[1,1]]};
const die=(n,x,y,r,s=25)=>`<g transform="translate(${x} ${y})"><rect x="${-s}" y="${-s+6}" width="${2*s}" height="${2*s}" rx="${s*.3}" fill="rgba(0,0,0,.28)" transform="rotate(${r})"/><g transform="rotate(${r})"><rect x="${-s}" y="${-s}" width="${2*s}" height="${2*s}" rx="${s*.3}" fill="#f6f0e4"/><rect x="${-s+2}" y="${-s+2}" width="${2*s-4}" height="${2*s-4}" rx="${s*.26}" fill="#fffaf0"/>${PIP[n].map(p=>`<circle cx="${p[0]*s*.5}" cy="${p[1]*s*.5}" r="${n===1?s*.27:s*.16}" fill="${n===1||n===4?'#a8402f':'#1f1c19'}"/>`).join('')}</g></g>`;
const cupArt='<path d="M92 92 Q180 66 268 92 L312 318 Q180 376 48 318 Z" fill="#5f2a27"/><path d="M92 92 Q180 66 268 92 L276 132 Q180 160 84 132 Z" fill="#6f3430"/><path d="M205 80 Q250 84 268 92 L312 318 Q280 338 240 347 Z" fill="#48201e"/><path d="M110 100 L80 322" stroke="rgba(255,235,215,.22)" stroke-width="12" stroke-linecap="round"/><path d="M48 318 Q180 376 312 318 L314 336 Q180 396 46 336 Z" fill="#c29a5b"/><path d="M84 132 Q180 160 276 132" fill="none" stroke="#c29a5b" stroke-width="4"/><ellipse cx="180" cy="88" rx="88" ry="17" fill="#7c3f39"/>';

/* 摇骰子 */
{
let n=+G.store.get('dice',5)||5,v=[],at=[],st='cover',tm=0;
function spots(){const P=n===6?[[0,0]].concat(ring(5)):n===1?[[0,0]]:ring(n);at=G.shuffle(P).map(p=>[180+p[0]+(Math.random()-.5)*5,262+p[1]*.84+(Math.random()-.5)*5,Math.random()*80-40])}
const ring=m=>{const r={2:38,3:46,4:54}[m]||66,o=Math.random()*6;return Array.from({length:m},(_,i)=>[Math.cos(o+i*6.283/m)*r,Math.sin(o+i*6.283/m)*r])};
const roll=()=>{v=Array.from({length:n},()=>G.rand(6)+1);spots()};
const inside=()=>v.map((x,i)=>die(x,...at[i])).join('');
G.add({id:'dice',sec:'party',bg:'#2d4238',ink:'#f3ead8',name:['摇骰子','Dice cup'],line:['一人一部手机，各摇各的','A phone each, shake your own'],
 cover:svg('#2d4238',`<ellipse cx="80" cy="152" rx="66" ry="30" fill="#24362d"/>${die(5,52,150,-14,15)}${die(1,90,160,20,15)}${die(4,118,142,-30,15)}<g transform="translate(22 -2) scale(.34) rotate(-9)">${cupArt}</g>`),
 stop(){clearTimeout(tm);removeEventListener('devicemotion',G._dm)},
 dom(el){st='cover';roll();
  el.innerHTML=`<div class="party"><svg class="scene" viewBox="0 0 360 400" role="img" aria-label="${T('骰盅','Dice cup')}"><ellipse cx="180" cy="290" rx="176" ry="102" fill="#24362d"/><ellipse cx="180" cy="284" rx="166" ry="94" fill="#395346"/><g id="ds"></g><g class="cup" id="cup"><g id="cs">${cupArt}</g></g></svg>
  <div class="tip" id="tip"></div><div class="row" style="margin-top:6px"><button class="btn" id="open">${T('开','Reveal')}</button></div><div class="row" style="margin-top:10px"><button class="btn lit" id="roll">${T('摇','Shake')}</button></div>
  <div class="step" style="margin-top:8px"><button id="less" aria-label="${T('少一颗','Fewer')}">−</button><span id="num"></span><button id="more" aria-label="${T('多一颗','More')}">+</button></div>
  <details><summary>${T('大话骰怎么玩','How to play liar’s dice')}</summary><p>${T('每人摇自己的五颗，偷看后盖好。轮流喊全桌一共有几个几，比如「五个三」。下一个人要喊得更大，或者说「开」。','Everyone shakes five dice and peeks in secret. Take turns bidding on the whole table, such as “five threes”. The next player bids higher or calls.')}</p><p>${T('开了以后数全桌：够数，喊开的人喝；不够，被开的人喝。1 可以当任何点数；有人喊过 1，这局 1 就只算 1。','On a call, count every die. If the bid holds, the caller drinks. If not, the bidder does. Ones are wild until someone bids ones.')}</p></details></div>`;
  const cup=$('#cup'),tip=x=>$('#tip').innerHTML=x,num=()=>$('#num').textContent=T(`${n} 颗骰子`,n>1?`${n} dice`:'1 die');
  const base=T('点「摇」，或者点一下骰盅','Tap Shake, or tap the cup');$('#ds').innerHTML='';num();tip(base);
  const shake=()=>{if(st==='shake')return;G.audio();st='shake';cup.classList.remove('off');tip(T('正在摇…','Shaking…'));setTimeout(()=>$('#cs')&&$('#cs').classList.add('shake'),120);for(let i=0;i<11;i++)G.noise(.06,.28,1500+Math.random()*1800,.12+i*.075+Math.random()*.03);try{navigator.vibrate&&navigator.vibrate([30,40,30,40,30,40,30])}catch(e){}
   tm=setTimeout(()=>{roll();$('#ds').innerHTML=inside();$('#cs').classList.remove('shake');st='cover';G.tone(150,.12,.2,'triangle');tip(T('按住盖子往上滑，就能偷看','Slide the cup up to peek'))},1050)};
  const need=()=>{if(!$('#ds').innerHTML){tip(T('先摇一下','Give it a shake first'));return true}return st==='shake'};
  $('#roll').onclick=shake;
  /* 盖子跟着手指走：往上滑多少开多少，松手盖回去；轻点一下是摇 */
  const sv=cup.ownerSVGElement;let y0=null,up=0;cup.style.touchAction='none';cup.style.cursor='grab';
  const lift=u=>{up=Math.max(0,Math.min(400,u));cup.style.transform=up?`translate(${up*.06}px,${-up}px) rotate(${up*.02}deg)`:''};
  cup.onpointerdown=e=>{e.preventDefault();if(st!=='cover')return;y0=e.clientY;up=0;try{cup.setPointerCapture(e.pointerId)}catch(_){}cup.style.transition='none'};
  cup.onpointermove=e=>{if(y0===null||!$('#ds').innerHTML)return;lift((y0-e.clientY)*360/sv.getBoundingClientRect().width*1.5)};
  const end=e=>{if(y0===null)return;const tap=e.type==='pointerup'&&Math.abs(y0-e.clientY)<8;y0=null;cup.style.transition='';if(up>20)G.tone(140,.1,.16,'triangle',.22);lift(0);if(tap)shake()};cup.onpointerup=cup.onpointercancel=end;
  $('#open').onclick=()=>{if(need())return;st='open';cup.classList.add('off');G.noise(.1,.2,900);tip(`<div class="cnt">${[1,2,3,4,5,6].map(f=>{const k=v.filter(x=>x===f).length;return`<div class="${k?'':'z'}"><svg viewBox="-27 -27 54 60">${die(f,0,0,0)}</svg><b>${k}</b></div>`}).join('')}</div>`)};
  const ch=d=>{if(st==='shake')return;n=Math.max(1,Math.min(6,n+d));G.store.set('dice',n);num();$('#ds').innerHTML='';cup.classList.remove('off');st='cover';tip(base)};$('#less').onclick=()=>ch(-1);$('#more').onclick=()=>ch(1);
  let lx=null,cool=0;G._dm=e=>{const a=e.accelerationIncludingGravity;if(!a||a.x===null)return;if(lx&&Math.abs(a.x-lx[0])+Math.abs(a.y-lx[1])+Math.abs(a.z-lx[2])>32&&Date.now()>cool&&st!=='shake'){cool=Date.now()+1800;shake()}lx=[a.x,a.y,a.z]};addEventListener('devicemotion',G._dm)},
 test:{state:()=>({v,st,n})}
});
}

/* 小姐牌 */
{
const RULE={A:['点一个人','你指定一个人，喝一口。','Pick someone','Choose one person to take a sip.'],2:['小姐牌','这张你留着。谁喝，你都陪一口，直到有人抽到下一张 2。','The companion','Keep this card. Whenever anyone drinks, you drink with them, until the next 2 turns up.'],3:['逛三园','你选一个：动物园、水果园、蔬菜园……轮流各说一样。重复或卡住的人喝。','Categories','Pick a category: animals, fruit, films… Go round naming one each. Repeat or stall and you drink.'],4:['我有你没有','说一件你做过的事。没做过的人喝。','I have, have you?','Name something you have done. Anyone who hasn’t, drinks.'],5:['照相机','这张你留着。随时喊「咔嚓」，大家立刻不许动，先动的人喝。用一次。','Camera','Keep this card. Say “click” at any time and everyone freezes. First to move drinks. One use.'],6:['摸鼻子','这张你留着。随时悄悄摸鼻子，最后一个跟着摸的人喝。用一次。','Touch your nose','Keep this card. Touch your nose quietly at any time. The last to copy you drinks. One use.'],7:['逢七过','从 1 开始轮流数。碰到带 7 的数和 7 的倍数，拍手不出声。错的人喝。','Sevens','Count up from 1 in turn. Clap instead of saying any number with a 7 or a multiple of 7. Slip and you drink.'],8:['厕所牌','这张你留着，可以去一次洗手间。没有这张牌想离桌，先喝一口。','Bathroom pass','Keep this card for one bathroom trip. Leaving without one costs a sip.'],9:['自己喝','这一口是你的。','Yours','This sip is yours.'],10:['神经病','从现在起，谁接你的话谁喝，直到有人抽到下一张 10。','Don’t answer me','From now on, anyone who answers you drinks, until the next 10 turns up.'],J:['左边喝','你左手边的人喝一口。','To the left','The person on your left drinks.'],Q:['右边喝','你右手边的人喝一口。','To the right','The person on your right drinks.']};
const KING=[['第一张 K','你来决定，中间那杯放什么。','First king','You choose what goes in the middle cup.'],['第二张 K','你来决定，往中间那杯倒多少。','Second king','You choose how much goes in the middle cup.'],['第三张 K','你来定一个小动作，喝那杯的人要先做完。','Third king','Invent a small stunt. Whoever drinks the cup does it first.'],['第四张 K','中间那杯，归你了。','Last king','The middle cup is yours.']];
const SU=[['♠','#1f1c19'],['♥','#a8402f'],['♣','#1f1c19'],['♦','#a8402f']],RK=['A',2,3,4,5,6,7,8,9,10,'J','Q','K'];let deck=[],kings=0,two=0,ten=0,top=null;
const back=`<svg class="c back" viewBox="0 0 250 350"><rect width="250" height="350" fill="#f3ead8"/><rect x="12" y="12" width="226" height="326" rx="6" fill="#7c3038"/>${Array.from({length:7},(_,i)=>`<circle cx="125" cy="175" r="${18+i*17}" fill="none" stroke="#d9b98a" stroke-width="1.6" opacity="${1-i*.1}"/>`).join('')}<path d="M139 130a48 48 0 1 0 0 90 38 38 0 1 1 0-90" fill="#f0dcb4"/></svg>`;
const face=c=>{const[s,q]=SU[c.s],r=c.r;return`<svg class="c face" viewBox="0 0 250 350"><rect width="250" height="350" fill="#f8f3e9"/><g fill="${q}" font-family="Cormorant Garamond,Georgia,serif"><text x="20" y="52" font-size="46">${r}</text><text x="20" y="84" font-size="30">${s}</text><g transform="rotate(180 125 175)"><text x="20" y="52" font-size="46">${r}</text><text x="20" y="84" font-size="30">${s}</text></g><text x="125" y="228" font-size="${r===10?150:170}" text-anchor="middle">${r}</text></g></svg>`};
G.add({id:'cards',sec:'party',bg:'#4b2129',ink:'#f5ead9',name:['小姐牌','Kings'],line:['轮流翻一张，照着牌做','Turn a card, do what it says'],
 cover:svg('#4b2129','<g transform="rotate(-14 80 110)"><rect x="34" y="48" width="82" height="116" rx="7" fill="#f3ead8"/><rect x="39" y="53" width="72" height="106" rx="3" fill="#7c3038"/><path d="M81 90a18 18 0 1 0 0 33 14 14 0 1 1 0-33" fill="#f0dcb4"/></g><g transform="rotate(10 80 110)"><rect x="56" y="44" width="82" height="116" rx="7" fill="#f8f3e9"/><text x="63" y="68" font-family="Georgia,serif" font-size="22" fill="#a8402f">2</text><path d="M97 124c-26-20-14-38 0-24 14-14 26 4 0 24" fill="#a8402f"/></g>'),
 dom(el){const fresh=()=>{deck=[];for(let s=0;s<4;s++)for(const r of RK)deck.push({s,r});G.shuffle(deck);kings=two=ten=0;top=null};if(!deck.length)fresh();
  const draw=go=>{const r=top&&(top.r==='K'?KING[top.k]:RULE[top.r]);el.innerHTML=`<div class="party"><button class="deck" id="dk" aria-label="${T('翻一张牌','Turn a card')}"><div class="c under" style="background:#7c3038"></div>${top?`<div class="flip ${go?'go':''}">${face(top)}${back}</div>`:back.replace('c back','c')}</button>
   <div class="rule" aria-live="polite">${r?`<h2>${T(r[0],r[2])}</h2><p>${T(r[1],r[3])}</p>`:`<h2>${T('点一下牌堆','Tap the deck')}</h2><p>${T('围着桌子轮流翻，翻到什么就照着做。','Go round the table. Do whatever your card says.')}</p>`}</div>
   <div class="row" style="margin-top:8px"><button class="btn lit" id="nx">${deck.length?T('翻一张','Turn a card'):T('重新洗牌','Shuffle again')}</button></div><p class="keep" style="margin-top:10px">${T(`还剩 ${deck.length} 张 · 已出 ${kings} 张 K`,`${deck.length} left · ${kings} of 4 kings out`)}</p>
   <details><summary>${T('看全部规则','See every rule')}</summary>${RK.slice(0,12).map(k=>`<p><b>${k} ${T(RULE[k][0],RULE[k][2])}</b><br>${T(RULE[k][1],RULE[k][3])}</p>`).join('')}${KING.map(k=>`<p><b>${T(k[0],k[2])}</b><br>${T(k[1],k[3])}</p>`).join('')}<p>${T('各地玩法不一样，以你们桌上说好的为准。','House rules vary. Go with what your table agrees on.')}</p></details></div>`;
   $('#dk').onclick=$('#nx').onclick=()=>{if(!deck.length){fresh();return draw()}top=deck.pop();if(top.r==='K')top.k=kings++;G.noise(.12,.2,2600);G.tone(top.r==='K'?220:480,.2,.08,'triangle',.2);draw(true)}};draw()},
 test:{state:()=>({left:deck.length,top,kings})}
});
}

/* 踩雷 */
{
let sz=5,bad=1;const FL=['#c9824f','#d3a24c','#a85f5a','#5d7a6c','#50678a'];
const flower=i=>{const c=FL[i%5],n=5+i%3;return`<svg viewBox="-30 -30 60 60">${Array.from({length:n},(_,k)=>`<ellipse cx="0" cy="-11" rx="6.5" ry="10" fill="${c}" transform="rotate(${k*360/n+i*13})"/>`).join('')}<circle r="5" fill="#f6ecd4"/></svg>`};
const bomb='<svg viewBox="-30 -30 60 60"><path d="M0-25l5 14 13-8-5 14 15 5-15 5 5 14-13-8-5 14-5-14-13 8 5-14-15-5 15-5-5-14 13 8z" fill="#d9913f"/><circle r="8" fill="#f8e6b8"/></svg>';
G.add({id:'mine',sec:'party',bg:'#a9bac0',ink:'#1f1c19',name:['踩雷','Minefield'],line:['轮流点一颗，别踩中','Take turns, dodge the mine'],
 cover:svg('#a9bac0',Array.from({length:20},(_,i)=>{const x=26+i%4*36,y=28+(i/4|0)*36;return i===6||i===13?`<g transform="translate(${x} ${y}) scale(.5)">${flower(i).replace(/<\/?svg[^>]*>/g,'')}</g>`:i===11?`<circle cx="${x}" cy="${y}" r="15" fill="#1f1c19"/><g transform="translate(${x} ${y}) scale(.5)">${bomb.replace(/<\/?svg[^>]*>/g,'')}</g>`:`<circle cx="${x}" cy="${y+2}" r="15" fill="rgba(31,28,25,.2)"/><circle cx="${x}" cy="${y}" r="15" fill="#f3efe8"/>`}).join('')),
 dom(el){const me=this;let mines,left,end=false;const all=G.shuffle(Array.from({length:sz*sz},(_,i)=>i));mines=new Set(all.slice(0,bad));left=sz*sz-bad;me.m=mines;
  el.innerHTML=`<div class="party"><div class="tip" id="tip">${T('一人点一颗。点到花，传给下一个人','Tap one each. Find a flower and pass it on')}</div><div class="mines" id="mn" style="grid-template-columns:repeat(${sz},minmax(0,1fr))">${all.map((_,i)=>`<button aria-label="${i+1}"></button>`).join('')}</div>
  <div class="row"><button class="btn" id="sz">${T(`${sz*sz} 颗`,`${sz*sz} stones`)}</button><button class="btn" id="bd">${T(`${bad} 个雷`,bad>1?`${bad} mines`:'1 mine')}</button><button class="btn pri" id="re">${T('重来','Reset')}</button></div></div>`;
  const b=[...$('#mn').children],tip=x=>$('#tip').textContent=x;b.forEach((x,i)=>x.onclick=()=>{if(end||x.className)return;if(mines.has(i)){x.className='hit';x.innerHTML=bomb;mines.delete(i);$('#mn').classList.add('boom');G.noise(.5,.6,180);G.tone(70,.5,.3,'sawtooth');try{navigator.vibrate&&navigator.vibrate(220)}catch(e){}setTimeout(()=>$('#mn')&&$('#mn').classList.remove('boom'),500);if(!mines.size){end=true;tip(T('踩到了，这一口是你的','Boom. This sip is yours'))}else tip(T(`踩到了，喝一口。还有 ${mines.size} 个`,`Boom, take a sip. ${mines.size} to go`))}else{x.className='ok';x.innerHTML=flower(i+G.rand(9));left--;G.note(G.rand(6));tip(left?T('没事，传给下一个人','Safe. Pass it on'):T('只剩雷了，下一个人逃不掉','Only mines left. Sorry, next player'))}});
  $('#re').onclick=()=>me.dom(el);$('#sz').onclick=()=>{sz=sz===6?4:sz+1;me.dom(el)};$('#bd').onclick=()=>{bad=bad%3+1;me.dom(el)}}
});
}

/* 数字炸弹 */
{
G.add({id:'bomb',sec:'party',bg:'#d0aa69',ink:'#1f1c19',name:['数字炸弹','Number bomb'],line:['1 到 100，谁猜中谁喝','1 to 100, hit it and you drink'],
 cover:svg('#d0aa69','<circle cx="74" cy="122" r="50" fill="#1f1c19"/><path d="M42 104a38 38 0 0 1 24-18" stroke="#6b6259" stroke-width="6" fill="none" stroke-linecap="round"/><rect x="90" y="62" width="26" height="20" rx="3" fill="#1f1c19" transform="rotate(38 103 72)"/><path d="M110 64q14-22 26-10" stroke="#7a4a2a" stroke-width="4" fill="none"/><path d="M136 34l3 12 12-3-8 9 9 9-12-2-4 11-4-11-12 2 8-9-8-9 12 3z" fill="#f6e3ae"/><text x="74" y="138" font-family="Georgia,serif" font-size="42" fill="#f3efe8" text-anchor="middle">?</text>'),
 dom(el){const me=this;let x=2+G.rand(98),lo=1,hi=100,s='',end=false;me.x=x;
  el.innerHTML=`<div class="party"><div class="rng"><span id="lo">1</span><span>–</span><span id="hi">100</span></div><div class="line" id="ln"><i id="L" style="left:0"></i><i id="Rr" style="right:0"></i></div><div class="tip" id="tip">${T('炸弹藏在中间。轮流猜，猜中的人喝','The bomb is hiding in between. Take turns guessing, and try to miss')}</div><div class="in" id="in" aria-live="polite"></div><div class="pad">${[1,2,3,4,5,6,7,8,9].map(i=>`<button data-k="${i}">${i}</button>`).join('')}<button data-k="del" aria-label="${T('删除','Delete')}">←</button><button data-k="0">0</button><button data-k="ok">${T('就猜它','Guess')}</button></div><div class="row" style="margin-top:12px"><button class="btn" id="re">${T('换一颗炸弹','New bomb')}</button></div></div>`;
  const tip=t=>$('#tip').textContent=t,show=()=>{$('#in').textContent=s;$('#lo').textContent=lo;$('#hi').textContent=hi;$('#L').style.width=(lo-1)/99*100+'%';$('#Rr').style.width=(100-hi)/99*100+'%'};show();
  const key=k=>{if(end)return;if(k==='del')s=s.slice(0,-1);else if(k==='ok'){if(!s)return;const g=+s;s='';if(g<=lo||g>=hi){tip(T(`在 ${lo} 和 ${hi} 之间`,`Between ${lo} and ${hi}`));return show()}if(g===x){end=true;show();$('#in').textContent=x;tip(T('炸了，这一口是你的','Boom. This sip is yours'));$('.party').classList.add('boom');G.noise(.6,.7,170);G.tone(62,.6,.3,'sawtooth');try{navigator.vibrate&&navigator.vibrate(260)}catch(e){}return}if(g<x)lo=g;else hi=g;G.tone(700-(hi-lo)*3.5,.12,.12,'triangle');tip(hi-lo===2?T('只剩一个数了，下一个人逃不掉','One number left. Sorry, next player'):T('没中，传给下一个人','Safe. Pass it on'))}else if(s.length<2)s=(s+k).replace(/^0/,'');show()};
  el.querySelectorAll('[data-k]').forEach(b=>b.onclick=()=>key(b.dataset.k));me.key=k=>{if(/^\d$/.test(k))key(k);else if(k==='Backspace')key('del');else if(k==='Enter'&&document.activeElement.tagName!=='BUTTON')key('ok');else return false;return true};$('#re').onclick=()=>me.dom(el)}
});
}
})();
