/* 小游戏 · 外壳：语言、声音、画布循环、开始和结算 */
(function(){
"use strict";
const $=s=>document.querySelector(s);
const store={get(k,d){try{const v=localStorage.getItem('amber_game_'+k);return v===null?d:v}catch(e){return d}},set(k,v){try{localStorage.setItem('amber_game_'+k,v)}catch(e){}}};
let site=null;try{site=localStorage.getItem('amber_lang')}catch(e){}
let lang=(site==='en'||site==='zh'?site:/^zh/i.test(navigator.language)?'zh':'en');
let snd=store.get('snd2','1')==='1';
const T=(z,e)=>lang==='en'?e:z;
const rand=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rand(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
/* 声音：全部现场合成，不加载文件 */
let ac=null;
/* iPhone 的静音键会连网页合成音一起关掉：声明成「播放」类，和听歌一样照常出声；旧系统用一段循环的无声音频顶上 */
let sil=null;
function unmute(){try{if(navigator.audioSession){navigator.audioSession.type=snd?'playback':'auto'}}catch(e){}
 if(!/iPhone|iPad|iPod/.test(navigator.userAgent))return;
 if(!sil){const n=4000,b=new Uint8Array(44+n),v=new DataView(b.buffer),w=(o,t)=>[...t].forEach((c,i)=>b[o+i]=c.charCodeAt(0));w(0,'RIFF');v.setUint32(4,36+n,true);w(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);w(36,'data');v.setUint32(40,n,true);b.fill(128,44);let t='';b.forEach(x=>t+=String.fromCharCode(x));sil=new Audio('data:audio/wav;base64,'+btoa(t));sil.loop=true;sil.setAttribute('playsinline','')}
 if(snd)sil.play().catch(()=>{});else sil.pause()}
const audio=()=>{if(!ac||ac.state==='closed'){unmute();const C=window.AudioContext||window.webkitAudioContext;if(C)ac=new C()}if(ac&&ac.state!=='running')ac.resume().catch(()=>{});return ac};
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

/* 和朋友比：成绩和每 10 秒的进度都写在链接里，不用注册 */
let duel=null,runT=0,runS=[],mark=[0,[]];
const SITE='https://amber319.com/game/';
function parse(){/* 朋友榜的链接：#游戏.榜号 */const q=/^#([a-z]+)\.([2-9a-hjkmnp-z]{8})$/.exec(location.hash);if(q){Rank.join(q[2]);return{id:q[1]}}/* 你画我猜：画就在链接里 */const w=/^#draw\.([\w.-]{8,4000})$/.exec(location.hash);if(w)return{id:'draw',c:w[1]};const t=/^#t(?:-([2-9a-z]{6}))?$/i.exec(location.hash);if(t)return{id:'t',c:(t[1]||'').toLowerCase()};const m=/^#?([a-z]+)-(\d{1,6})(?:-([0-9a-z_]{0,160}))?(?:-([0-9]{2}))?$/.exec(location.hash);if(!m)return{id:location.hash.slice(1)};return{id:m[1],v:+m[2],p:(m[3]||'').split('_').filter(Boolean).map(x=>parseInt(x,36)),k:m[4]||''}}
const ghost=t=>{if(!duel)return 0;const a=[0,...duel.p],i=Math.floor(t/10);if(i>=a.length-1){const l=a[a.length-1];return Math.round(l+(duel.v-l)*Math.min(1,t/10-(a.length-1)))}return Math.round(a[i]+(a[i+1]-a[i])*(t/10-i))};
function vs(){const b=$('#vs');if(!b)return;const on=!!duel&&state==='play'&&cur&&cur.score;b.hidden=!on;if(!on)return;const me=cur.score(),he=ghost(runT),mx=Math.max(duel.v,me,1);b.innerHTML=`<div><span>${T('我','Me')}</span><i><u style="width:${me/mx*100}%"></u></i><b>${me}</b></div><div class="he"><span>${T('朋友','Friend')}</span><i><u style="width:${he/mx*100}%"></u></i><b>${he}</b></div>`}
function copy(txt,btn){const ok=()=>{btn.textContent=T('已复制，去微信粘贴','Copied. Paste it to them')},old=()=>{const a=document.createElement('textarea');a.value=txt;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.append(a);a.focus();a.select();try{a.setSelectionRange(0,txt.length)}catch(e){}let d=false;try{d=document.execCommand('copy')}catch(e){}a.remove();d?ok():G.show('',txt)};
 navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(txt).then(ok,old):old()}

G.copy=copy;G.ev=ev;

/* 画布 */
let cur=null,state='',cv,cx,W=0,H=0,raf=0,last=0,ro=null;
Object.defineProperties(G,{W:{get:()=>W},H:{get:()=>H},cur:{get:()=>cur},state:{get:()=>state}});
function size(){if(!cv)return;const r=cv.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);if(!r.width)return;W=r.width;H=r.height;cv.width=W*d;cv.height=H*d;cx.setTransform(d,0,0,d,0,0);if(state){cur&&cur.resize&&cur.resize();paint()}}
function paint(){if(cur&&cur.draw&&W){cx.clearRect(0,0,W,H);cur.draw(cx,W,H)}}
function loop(t){raf=requestAnimationFrame(loop);const dt=Math.min(.04,(t-last)/1000||0);last=t;if(!cur||!cv)return;if(state==='play'&&cur.update){cur.update(dt);if(state==='play'&&cur.score){const o=Math.floor(runT/10);runT+=dt;if(Math.floor(runT/10)>o&&runS.length<30)runS.push(cur.score());vs()}}else if(cur.idle)cur.idle(dt);paint()}
G.hud=h=>{$('#hud').innerHTML=h};
G.sheet=html=>{let s=$('.sheet');if(s)s.remove();if(!html)return null;s=document.createElement('div');s.className='sheet';s.innerHTML=html;$('#stage').append(s);return s};
G.start=()=>{audio();ev(cur.id+'_start');G.sheet();state='play';runT=0;runS=[];cur.init();vs();if(cur.id!=='beat'){tone(392,.12,.1,'triangle');tone(587,.2,.1,'triangle',.08)}};
/* 重来这一关：和朋友比的进度也退回到这一关开头 */
G.mark=()=>{mark=[runT,runS.slice()]};
G.retry=fn=>{audio();ev(cur.id+'_retry');G.sheet();state='play';runT=mark[0];runS=mark[1].slice();fn();vs();tone(392,.12,.1,'triangle');tone(587,.2,.1,'triangle',.08)};
G.ready=()=>{state='ready';cur.init();G.hud('');
 const s=G.sheet(`<h2>${duel?T(`朋友拿了 ${duel.v}${cur.u?T(...cur.u):''}`,`Your friend got ${duel.v}${cur.u?T(...cur.u):''}`):T(...cur.name)}</h2><p>${T(...cur.how)}</p>${cur.info?cur.info():''}${cur.pick?cur.pick():`<div class="row"><button class="btn pri" id="go">${T('开始','Play')}</button></div>`}`);
 const b=s.querySelector('#go');if(b)b.onclick=G.start;if(cur.rank&&!duel)rank(s,null);cur.picked&&cur.picked(s)};
/* 朋友榜：有 rank 的游戏，开始前看榜，玩完上榜 */
function rank(s,score){const g=cur,k=g.rank.k||1,n=T(...g.name),f=v=>(k>1?(v/k).toFixed(1):v)+T(...g.rank.u);Rank.mount(s,{g:g.id,s:score===null?null:Math.round(score*k),fmt:f,gap:(d,w)=>g.rank.gap(k>1?(d/k).toFixed(1):d,w),top:T(...g.rank.top),link:r=>'#'+g.id+'.'+r,say:(v,i)=>v===null?T(`「${n}」有一张我们的榜，来玩一局：`,`We have a board for ${n}. Come play:`):T(`我在「${n}」拿了 ${f(v)}${i?`，现在第 ${i}`:''}，来比比看：`,`I got ${f(v)} in ${n}${i?` and I’m number ${i}`:''}. Your turn:`)})}
G.over=(score,o={})=>{if(state!=='play')return;state='over';if(G.pals&&cur.sec==='solo')G.pals.did('solo');const k='best_'+cur.id+(o.key||''),old=+store.get(k,0),best=Math.max(old,score);if(score>old)store.set(k,score);
 const me=cur;setTimeout(()=>{if(cur!==me||state!=='over')return;
 const s=G.sheet(`<h2>${duel&&(!duel.k||duel.k===o.key)?(score>duel.v?T(`赢了朋友 ${score-duel.v}${o.unit||''}`,`You won by ${score-duel.v}${o.unit||''}`):score===duel.v?T('和朋友打平','A tie with your friend'):T(`差朋友 ${duel.v-score}${o.unit||''}`,`${duel.v-score}${o.unit||''} behind your friend`)):o.title||(score>old&&old?T('新纪录','New best'):T('这一局','This round'))}</h2><div class="big">${score}${o.unit||''}</div><p>${o.text?o.text+' · ':''}${T('最好','Best')} ${best}${o.unit||''}</p><div class="row">${o.extra||''}${o.retry?`<button class="btn pri" id="retry">${o.retry.label}</button>`:`<button class="btn pri" id="again">${T('再来一局','Again')}</button>`}</div>${cur.rank&&!duel&&!o.retry?'':`<div class="row" style="margin-top:10px">${o.retry?`<button class="btn" id="again">${T('从头开始','Start over')}</button>`:''}${cur.rank&&!duel?'':`<button class="btn" id="duel">${duel?T('把成绩发回给朋友','Send mine back'):T('发给朋友比一比','Challenge a friend')}</button>`}</div>`}${o.more||''}`);vs();if(cur.rank&&!duel)rank(s,score);else s.querySelector('#duel').onclick=e=>{ev(cur.id+'_duel');const n=T(...cur.name);copy(T(`我在「${n}」拿了 ${score}${o.unit||T(...(cur.u||['','']))}，来比比看？ `,`I got ${score}${o.unit||''} in ${n}. Can you beat it? `)+SITE+'#'+cur.id+'-'+score+'-'+runS.filter((x,i)=>i<runS.length).map(x=>x.toString(36)).join('_').replace(/(?:_(\w+))(?:_\1)+$/,'_$1')+(o.key?'-'+o.key:''),e.target)};
 if(o.retry)s.querySelector('#retry').onclick=()=>G.retry(o.retry.go);s.querySelector('#again').onclick=()=>cur.pick?G.ready():G.start();o.bind&&o.bind(s)},o.wait===undefined?650:o.wait)};
G.show=(src,txt)=>{const d=document.createElement('div');d.className='ov';d.innerHTML=`<img alt=""><p>${txt}</p><button class="btn">${T('关闭','Close')}</button>`;d.querySelector('img').src=src;d.querySelector('button').onclick=()=>d.remove();document.body.append(d)};

/* 页面 */
function leave(){if(cur&&cur.stop)cur.stop();cancelAnimationFrame(raf);if(ro)ro.disconnect();ro=null;cv=null;cur=null;state=''}
function route(){leave();const h=parse(),g=games[h.id];duel=g&&h.v!==undefined&&!g.dom?h:null;$('#home').hidden=!!g;$('#game').hidden=!g;document.querySelectorAll('.ov').forEach(x=>x.remove());
 document.querySelector('meta[name=theme-color]').content=g?g.bg:'#f3efe8';
 if(!g){home();return}
 cur=g;$('#game').style.setProperty('--g',g.bg);$('#game').style.setProperty('--gi',g.ink);$('#hud').innerHTML='';$('#hud').hidden=!!g.dom;$('#hud').classList.remove('two');g.online&&G.seg&&G.seg(g);$('#gt').textContent=T(...g.name);
 if(g.dom){$('#stage').innerHTML='<div id="dom"></div>';state='play';g.id==='t'||ev(g.id+'_start');g.dom($('#dom'),h.c)}
 else{$('#stage').innerHTML='<canvas></canvas><div id="vs" hidden></div>';cv=$('#stage canvas');cx=cv.getContext('2d');
  const p=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  cv.onpointerdown=e=>{e.preventDefault();if(state==='play'){try{cv.setPointerCapture(e.pointerId)}catch(_){}g.down&&g.down(...p(e),e.pointerId)}};
  cv.onpointermove=e=>{state==='play'&&g.move&&e.buttons&&g.move(...p(e),e.pointerId)};
  cv.onpointerup=cv.onpointercancel=e=>{state==='play'&&g.up&&g.up(...p(e),e.pointerId)};
  ro=new ResizeObserver(size);size();G.ready();ro.observe(cv);last=performance.now();raf=requestAnimationFrame(loop)}}
/* 每个分区里排在最前面的 */
const TOP=['sagrada','jelly'],rk=i=>{const n=TOP.indexOf(i);return n<0?TOP.length:n};
/* 一行放不下的分区，标题右边有「展开」：横排变成一整面 */
function more(){document.querySelectorAll('.more').forEach(b=>{const g=$(`[data-sec=${b.dataset.more}]`),on=g.classList.contains('wide-all'),n=g.children.length;b.hidden=!on&&g.scrollWidth<=g.clientWidth+4;b.setAttribute('aria-expanded',on);b.querySelector('span').textContent=on?T('收起','Show less'):T(`展开全部 ${n} 个`,`Show all ${n}`)})}
function home(){document.querySelectorAll('[data-sec]').forEach(el=>{el.innerHTML=order.filter(i=>games[i].sec===el.dataset.sec).sort((a,b)=>rk(a)-rk(b)).map(i=>{const g=games[i];return`<button data-id="${i}"><img src="/assets/covers/g-${i}.webp?v=6" width="480" height="540" alt="" loading="lazy"><b>${T(...g.name)}</b><span>${T(...g.line)}</span></button>`}).join('')});
 document.querySelectorAll('[data-id]').forEach(b=>b.onclick=()=>{const u=games[b.dataset.id].href;if(u){location.href=u;return}audio();location.hash=b.dataset.id});more()}
function words(){document.documentElement.lang=lang==='en'?'en':'zh-CN';document.title=T('Amber 小游戏','Amber mini games');document.querySelectorAll('[data-zh]').forEach(e=>e.textContent=T(e.dataset.zh,e.dataset.en));document.querySelectorAll('.lang').forEach(e=>e.textContent=lang==='en'?'中文':'English');const b=$('#snd');b.setAttribute('aria-label',snd?T('关掉声音','Mute'):T('打开声音','Unmute'));b.innerHTML=`<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z" fill="currentColor"/>${snd?'<path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>':'<path d="M16 9.5l5 5M21 9.5l-5 5"/>'}</svg>`}
G.boot=()=>{Rank.lang=()=>lang;Rank.ev=ev;document.querySelectorAll('.lang').forEach(b=>b.onclick=()=>{lang=lang==='en'?'zh':'en';try{localStorage.setItem('amber_lang',lang)}catch(e){}words();route()});
 $('#snd').onclick=()=>{snd=!snd;store.set('snd2',snd?'1':'0');words();audio();unmute();if(snd){tone(523,.2,.12,'triangle');tone(784,.3,.12,'triangle',.09)}cur&&cur.mute&&cur.mute(!snd)};
 document.querySelectorAll('.more').forEach(b=>b.onclick=()=>{const g=$(`[data-sec=${b.dataset.more}]`);g.classList.toggle('wide-all');g.scrollLeft=0;more()});addEventListener('resize',more);
 $('#back').onclick=()=>{location.hash=''};
 /* 手指抬起算一次正式操作：声音被系统打断后，从这里接上 */
 ['touchend','click'].forEach(t=>addEventListener(t,()=>{if(snd&&(!ac||ac.state!=='running'))audio();if(snd&&sil&&sil.paused)unmute()},{passive:true}));
 const sec=()=>{const e=/^#(solo|table|board|party)$/.test(location.hash)&&$(location.hash);e&&e.scrollIntoView()};addEventListener('hashchange',()=>{scrollTo(0,0);route();sec()});setTimeout(sec,60);
 addEventListener('keydown',e=>{if(state==='play'&&cur){if(cur.key&&cur.key(e.key))e.preventDefault();else if(e.key===' '&&cur.down&&!cur.dom&&e.target.tagName!=='BUTTON'){e.preventDefault();cur.down(W/2,H/2)}}});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(cur&&cur.hide)cur.hide();if(sil)sil.pause();/* 切走再回来，iPhone 上旧的声音通道常常变哑：关掉，下次点屏幕时重新开 */if(ac){try{ac.close()}catch(e){}ac=null}}});
 words();route()};
})();
