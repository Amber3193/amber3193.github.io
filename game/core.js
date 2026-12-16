/* 小游戏 · 外壳：语言、声音、画布循环、开始和结算 */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem('amber_game_'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('amber_game_'+k,v)}catch(e){}}};
let site=null;try{site=localStorage.getItem('amber_lang')}catch(e){}
let lang=(site==='en'||site==='zh'?site:/^zh/i.test(navigator.language)?'zh':'en');
let snd=store.get('snd','1')==='1';
const T=(z,e)=>lang==='en'?e:z;
const rand=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* 声音：全部现场合成，不加载文件 */
let ac=null;
const audio=()=>{if(!ac){const C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C()}if(ac&&ac.state!=='running')ac.resume().catch(()=>{});return ac};
function tone(f,d=.18,v=.12,type='sine',at=0){if(!snd||!audio())return;const t=ac.currentTime+at,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(g).connect(ac.destination);o.start(t);o.stop(t+d+.02)}
function noise(d=.1,v=.2,fr=1800,at=0){if(!snd||!audio())return;const t=ac.currentTime+at,n=Math.floor(ac.sampleRate*d),b=ac.createBuffer(1,n,ac.sampleRate),x=b.getChannelData(0);for(let i=0;i<n;i++)x[i]=(Math.random()*2-1)*(1-i/n)**2;const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain();f.type='bandpass';f.frequency.value=fr;f.Q.value=.8;g.gain.value=v;s.buffer=b;s.connect(f).connect(g).connect(ac.destination);s.start(t)}
const scale=[0,2,4,7,9,12,14,16,19,21,24];
const note=i=>tone(330*2**(scale[Math.min(i,10)]/12),.3,.12,'triangle');

/* 统计只发「开始了哪个游戏」，不发分数 */
const ev=n=>{try{(window._hmt=window._hmt||[]).push(['_trackEvent','game',n])}catch(e){}};
const games={},order=[];
const G={T,rand,shuffle,store,tone,noise,note,audio,games,get lang(){return lang},get snd(){return snd},
 add(g){games[g.id]=g;order.push(g.id)},$};
window.Game=G;

/* 画布 */
let cur=null,state='',cv,cx,W=0,H=0,raf=0,last=0,ro=null;
Object.defineProperties(G,{W:{get:()=>W},H:{get:()=>H},cur:{get:()=>cur},state:{get:()=>state}});
function size(){if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);if(state){cur&&cur.resize&&cur.resize();paint()}}
function paint(){if(cur&&cur.draw&&W){cx.clearRect(0,0,W,H);cur.draw(cx,W,H)}}
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.04,(t-last)/1000||0);last=t;if(!cur||!cv)return;if(state==='play'&&cur.update)cur.update(dt);else if(cur.idle)cur.idle(dt);paint()}
G.hud=h=>{$('#hud').innerHTML=h};
G.sheet=html=>{let s=$('.sheet');if(s)s.remove();if(!html)return null;s=document.createElement('div');s.className='sheet';s.innerHTML=html;$('#stage').append(s);return s};
G.start=()=>{ev(cur.id+'_start');G.sheet();state='play';cur.init();audio()};
G.ready=()=>{state='ready';cur.init();G.hud('');
 const s=G.sheet(`<h2>${T(...cur.name)}</h2><p>${T(...cur.how)}</p>${cur.pick?cur.pick():`<div class="row"><button class="btn pri" id="go">${T('开始','Play')}</button></div>`}`);
 const b=s.querySelector('#go');if(b)b.onclick=G.start;cur.picked&&cur.picked(s)};
G.over=(score,o={})=>{if(state!=='play')return;state='over';const k='best_'+cur.id+(o.key||''),old=+store.get(k,0),best=Math.max(old,score);if(score>old)store.set(k,score);
 const me=cur;setTimeout(()=>{if(cur!==me||state!=='over')return;
 const s=G.sheet(`<h2>${o.title||(score>old&&old?T('新纪录','New best'):T('这一局','This round'))}</h2><div class="big">${score}${o.unit||''}</div><p>${o.text?o.text+' · ':''}${T('最好','Best')} ${best}${o.unit||''}</p><div class="row">${o.extra||''}<button class="btn pri" id="again">${T('再来一局','Again')}</button></div>${o.more||''}`);
 s.querySelector('#again').onclick=()=>cur.pick?G.ready():G.start();o.bind&&o.bind(s)},o.wait===undefined?650:o.wait)};
G.show=(src,txt)=>{const d=document.createElement('div');d.className='ov';d.innerHTML=`<img alt=""><p>${txt}</p><button class="btn">${T('关闭','Close')}</button>`;d.querySelector('img').src=src;d.querySelector('button').onclick=()=>d.remove();document.body.append(d)};

/* 页面 */
function leave(){if(cur&&cur.stop)cur.stop();cancelAnimationFrame(raf);if(ro)ro.disconnect();ro=null;cv=null;cur=null;state=''}
function route(){leave();const id=location.hash.slice(1),g=games[id];$('#home').hidden=!!g;$('#game').hidden=!g;document.querySelectorAll('.ov').forEach(x=>x.remove());
 document.querySelector('meta[name=theme-color]').content=g?g.bg:'#f3efe8';
 if(!g){home();return}
 cur=g;$('#game').style.setProperty('--g',g.bg);$('#game').style.setProperty('--gi',g.ink);$('#hud').innerHTML='';$('#hud').hidden=!!g.dom;$('#gt').textContent=T(...g.name);
 if(g.dom){$('#stage').innerHTML='<div id="dom"></div>';state='play';ev(g.id+'_start');g.dom($('#dom'))}
 else{$('#stage').innerHTML='<canvas></canvas>';cv=$('#stage canvas');cx=cv.getContext('2d');
  const p=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{e.preventDefault();if(state==='play'){try{cv.setPointerCapture(e.pointerId)}catch(_){}g.down&&g.down(...p(e))}};
  cv.onpointermove=e=>{state==='play'&&g.move&&e.buttons&&g.move(...p(e))};
  cv.onpointerup=cv.onpointercancel=e=>{state==='play'&&g.up&&g.up(...p(e))};
  ro=new ResizeObserver(size);size();G.ready();ro.observe(cv);last=performance.now();raf=requestAnimationFrame(loop)}}
function home(){document.querySelectorAll('[data-sec]').forEach(el=>{el.innerHTML=order.filter(i=>games[i].sec===el.dataset.sec).map(i=>{const g=games[i];return`<button data-id="${i}">${g.cover}<b>${T(...g.name)}</b><span>${T(...g.line)}</span></button>`}).join('')});
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{audio();location.hash=b.dataset.id})}
function words(){document.documentElement.lang=lang==='en'?'en':'zh-CN';document.title=T('Amber 小游戏','Amber mini games');document.querySelectorAll('[data-zh]').forEach(e=>e.textContent=T(e.dataset.zh,e.dataset.en));document.querySelectorAll('.lang').forEach(e=>e.textContent=lang==='en'?'中文':'English');$('#snd').textContent=snd?T('声音 开','Sound on'):T('声音 关','Sound off')}
G.boot=()=>{document.querySelectorAll('.lang').forEach(b=>b.onclick=()=>{lang=lang==='en'?'zh':'en';try{localStorage.setItem('amber_lang',lang)}catch(e){}words();route()});
 $('#snd').onclick=()=>{snd=!snd;store.set('snd',snd?'1':'0');words();cur&&cur.mute&&cur.mute(!snd)};
 $('#back').onclick=()=>{location.hash=''};
 addEventListener('hashchange',()=>{scrollTo(0,0);route()});
 addEventListener('keydown',e=>{if(state==='play'&&cur){if(cur.key&&cur.key(e.key))e.preventDefault();else if(e.key===' '&&cur.down&&!cur.dom&&e.target.tagName!=='BUTTON'){e.preventDefault();cur.down(W/2,H/2)}}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden&&cur&&cur.hide)cur.hide()});
 words();route()};
})();
