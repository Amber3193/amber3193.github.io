/* 小游戏 · 一个人玩：踩点、捞月亮、消消乐、贪吃蛇、叠高 */
(function(){
"use strict";
const G=Game,T=G.T,TAU=Math.PI*2,R=Math.random,cl=(v,a,b)=>Math.max(a,Math.min(b,v));
const svg=(bg,x)=>`<svg viewBox="0 0 160 200" aria-hidden="true"><rect width="160" height="200" fill="${bg}"/>${x}</svg>`;

/* ───── 踩点：一首歌画一幅画 ───── */
{
CHARTS.sort((a,b)=>'05,12,14,11,10,08,13'.indexOf(a.id)-'05,12,14,11,10,08,13'.indexOf(b.id));
let sc=SCENES['11'],parts=[],P=[];let ch=null,i0=0,hits,state,off,ox,src=null,clk=0,pt=0,live,flash,combo,maxc,loading=false,done=false,seed=0,trail;
const pos=t=>{const a=t*.42+seed,w=G.W,h=G.H,m=.40;return[w/2+w*m*Math.sin(a*1.31+.6)*(.82+.18*Math.sin(a*.37)),h*.48+h*.37*Math.sin(a*.97+seed*2)*(.85+.15*Math.cos(a*.53))]};
/* 歌用普通播放器放（和听歌台一样），手机静音时也能响。播放器报的时间一格一格跳，用自己的钟接上、慢慢对齐 */
const el=new Audio();el.preload='auto';el.setAttribute('playsinline','');
const now=()=>{if(!src)return -2;const p=performance.now()/1000,c=el.currentTime;if(el.paused||el.readyState<3){pt=p;return clk=c}clk+=p-pt;pt=p;const d=c-clk;clk+=Math.abs(d)>.25?d:d*.06;return clk};
const halt=()=>{src=null;el.onended=null;try{el.pause()}catch(e){}};
const picKey=id=>'amber_game_pic_'+id,pic=id=>{try{return localStorage.getItem(picKey(id))||''}catch(e){return''}},hitsOf=c=>{const q=pic(c.id);return c.n.map((_,i)=>+q[i]||0)},full=c=>{const h=hitsOf(c);return Math.round(h.filter(x=>x>0).length/h.length*100)};
const theme=k=>{sc=k;const e=document.querySelector('#game');e.style.setProperty('--g',k.bg);e.style.setProperty('--gi',k.ink);document.querySelector('meta[name=theme-color]').content=k.bg};
/* 点中的声音：每首歌一种音色，音高跟着这一拍的和弦走，所以怎么点都在调上。没点中是一声闷响，音乐也会退后一点 */
const KEY='0123456789ab';let oct=0;
function ding(i,q){const f=261.63*2**(KEY.indexOf((ch.k||'')[i]||'0')/12)*(combo>=20?4:2),v=q>1?.3:.19,x=sc.fx;G.noise(.035,q>1?.34:.22,x==='ink'||x==='petal'?1500:4200);
 if(x==='paper'){G.tone(f,.22,v,'sine');G.tone(f*4,.05,v*.5,'sine')}else if(x==='spark'){G.tone(f,.2,v*.8,'triangle');G.tone(f*2,.12,v*.35,'square');q>1&&G.noise(.18,.12,6500,.03)}else if(x==='glow'){G.tone(f,.7,v*.8,'sine');G.tone(f*2,.45,v*.4,'sine',.02)}else if(x==='petal'){G.tone(f/2,.16,v,'triangle');G.tone(f,.26,v*.8,'triangle')}else if(x==='ink'){G.tone(f,.4,v,'triangle');G.tone(f*3,.07,v*.35,'sine')}else{G.tone(f,.5,v*.8,'triangle');G.tone(f*2,.3,v*.35,'sine',.05)}
 if(combo&&combo%10===0)[1,1.5,2,3].forEach((m,j)=>G.tone(f*m,.4,.13,'triangle',.05+j*.055));el.volume=1;try{q>1&&navigator.vibrate&&navigator.vibrate(12)}catch(e){}}
const thud=()=>{G.tone(92,.14,.26,'sine');G.noise(.06,.2,240)};
/* 画一笔：q 2 正好 / 1 点中 / -1 没点中（也画，暗一些） */
function stroke(i,q){if(parts[i]&&!parts[i].on){parts[i].on=1;live.push({o:parts[i],q,p:0})}}
const grow=dt=>{live=live.filter(s=>{s.p=Math.min(1,s.p+dt*(s.q>0?1.9:1.1));if(s.p<1)return true;s.o.draw(ox,1,s.q);return false});P=P.filter(k=>(k.a-=dt*k.s)>0);for(const k of P){if(k.o){const u=1-k.a;k.x+=(k.o.x-k.x)*Math.min(1,dt*(2+u*9));k.y+=(k.o.y-k.y)*Math.min(1,dt*(2+u*9))}k.x+=k.vx*dt;k.y+=k.vy*dt;k.vx*=.97;k.vy=k.vy*.97+k.g*dt;k.r+=k.w*dt}};
/* 每首歌点中时飞出来的东西不一样：火星、纸屑、花瓣、墨点、线头 */
function burst(x,y,o,big,m){const f=sc.fx;for(let i=0;i<m;i++){const a=R()*TAU,v=(big?150:90)*(.35+R());P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:1,s:f==='paper'||f==='petal'?.95:1.5,g:f==='petal'?90:f==='paper'?50:f==='glow'?-70:f==='ink'?0:40,r:R()*6,w:(R()-.5)*9,z:(big?1.25:1)*(.7+R()*.7),c:sc.cols[i%sc.cols.length],o:i<m*.4?o:null})}}
function dust(c,k){c.globalAlpha=Math.min(1,k.a*1.5);c.fillStyle=c.strokeStyle=k.c;const f=sc.fx,z=k.z;c.save();c.translate(k.x,k.y);if(f==='spark'||f==='thread'){c.rotate(Math.atan2(k.vy,k.vx));c.lineWidth=f==='spark'?2:1.2;c.beginPath();c.moveTo(0,0);c.lineTo(-(f==='spark'?9:20)*z,f==='spark'?0:4);c.stroke()}else if(f==='petal'){c.rotate(k.r);c.beginPath();c.ellipse(0,0,7*z,4.4*z,0,0,TAU);c.fill()}else if(f==='paper'){c.rotate(k.r);c.beginPath();c.moveTo(-6*z,4*z);c.lineTo(6*z,2*z);c.lineTo(-1*z,-6*z);c.fill()}else if(f==='ink'){c.beginPath();c.arc(0,0,(1.4+k.a*4)*z,0,TAU);c.fill()}else{c.globalAlpha*=.35;c.beginPath();c.arc(0,0,8*z,0,TAU);c.fill();c.globalAlpha*=2.8;c.beginPath();c.arc(0,0,2.8*z,0,TAU);c.fill()}c.restore();c.globalAlpha=1}
function layer(){off=document.createElement('canvas');const d=2;off.width=G.W*d;off.height=G.H*d;ox=off.getContext('2d');ox.scale(d,d);const c=G.state==='play'&&ch?ch:demo;theme(SCENES[c.id]);sc.base(ox,G.W,G.H);parts=sc.parts(c.n.length,G.W,G.H,c.v)}
const demo=CHARTS.find(c=>c.id==='11');let di=0,dt0=0;
function finish(){if(done)return;done=true;halt();const n=ch.n.length,ok=hits.filter(x=>x>0).length,s=Math.round(ok/n*100),img=art(s),had=full(ch);if(s>=had)try{localStorage.setItem(picKey(ch.id),hits.map(x=>x>0?x:0).join(''))}catch(e){}
 G.over(s,{key:ch.id,unit:'%',wait:900,title:s>=90?T('每一拍都在画里','Every beat made it in'):s>=60?T('这幅画是你的','This one is yours'):T('留白也好看','Empty space is lovely too'),text:ok===n?T('整幅画都亮了','The whole picture is lit'):T(`还有 ${n-ok} 笔是暗的，最长连中 ${maxc}`,`${n-ok} strokes still dark, longest run ${maxc}`),
 extra:`<button class="btn" id="pic">${T('看我的画','See my painting')}</button>`,more:`<div class="row"><a class="btn" href="https://amber319.com/radio/" target="_blank" rel="noopener">${T('去听整首歌','Hear the full song')}</a></div>`,
 bind:s=>s.querySelector('#pic').onclick=()=>G.show(img,T('长按图片可以保存','Press and hold to save'))})}
function art(s){const c=document.createElement('canvas'),w=900,h=1200;c.width=w;c.height=h;const x=c.getContext('2d');x.fillStyle='#f6f2eb';x.fillRect(0,0,w,h);x.save();x.translate(60,60);x.scale(2,2);paintScene(x,ch.id,390,460,hits,ch.v);x.restore();
 x.fillStyle='#1f1c19';x.font='300 44px "Noto Serif SC","Noto Serif CJK SC",serif';x.fillText(T(ch.zh,ch.en),60,1064);x.font='24px sans-serif';x.fillStyle='rgba(31,28,25,.72)';x.fillText(T(`我用这首歌画的 · 点中 ${s}%`,`Painted to this song · ${s}% on the beat`),60,1112);x.textAlign='right';x.fillText('amber319.com',840,1112);return c.toDataURL('image/jpeg',.92)}
/* 播放必须在点下去的那一刻发起，手机才允许出声 */
function load(c){el.src='beat/'+c.id+'.mp3';el.volume=1;el.muted=!G.snd;return new Promise((y,n)=>{const t=setTimeout(()=>n(0),20000),ok=()=>{clearTimeout(t);el.onplaying=el.onerror=null;y()};el.onplaying=ok;el.onerror=()=>{clearTimeout(t);n(0)};el.play().catch(e=>{clearTimeout(t);n(e)})})}
G.add({id:'beat',sec:'solo',u:['%','%'],bg:'#181512',ink:'#ece4d4',name:['踩点','On the beat'],line:['用一首歌，画一幅画','Paint a picture with a song'],
 how:['圆圈刚好合拢时，点一下屏幕。每首歌一幅画，点中的那一笔会亮。','When the ring closes, tap anywhere. Every song is its own picture, and each hit lights a stroke.'],
 cover:svg('#181512',[['#7f86a8',26,36,104,120,1.5],['#c9a05a',118,26,-96,84,-1.2],['#ece4d4',20,150,120,-40,.9],['#c9a05a',70,178,70,-70,1.4]].map(([q,x,y,dx,dy,b],j)=>Array.from({length:26},(_,i)=>{const o=(i-13)*(1.1+j*.15),n=b*38;return`<path d="M${x+o*.5} ${y+o}q${dx*.35+n} ${dy*.2-n+o*.6} ${dx-o*.4} ${dy+o*.9}" fill="none" stroke="${q}" stroke-width=".7" opacity="${.3+(i%5)*.13}"/>`}).join('')).join('')+'<circle cx="86" cy="98" r="5.5" fill="#fffaf0"/><circle cx="86" cy="98" r="17" fill="none" stroke="#fffaf0" stroke-width="1.4"/>'),
 pick(){const k=CHARTS.filter(c=>full(c)===100).length;return`<p style="margin-top:8px">${k?T(`已经点亮 ${k} 幅，一共 7 幅`,`${k} of 7 fully lit`):T('一共 7 幅','Seven to light')}</p><div class="songs art">${CHARTS.map((c,i)=>{const f=full(c);return`<button data-s="${i}"><canvas width="324" height="405" data-c="${i}"></canvas><b class="serif">${T(c.zh,c.en)}</b><span>${f?f+'%':T({'05':'慢 · 先从这首','12':'慢','14':'中','11':'中'}[c.id]||'快',{'05':'Slow · start here','12':'Slow','14':'Medium','11':'Medium'}[c.id]||'Fast')}</span></button>`}).join('')}</div>`},
 picked(s){s.querySelectorAll('canvas').forEach(q=>{const c=CHARTS[+q.dataset.c],x=q.getContext('2d'),h=c.n.map((_,i)=>i%3?2:1);x.scale(.9,.9);paintScene(x,c.id,360,450,h,c.v)});s.querySelectorAll('[data-s]').forEach(b=>b.onclick=async()=>{if(loading)return;loading=true;const c=CHARTS[+b.dataset.s];b.querySelector('span').textContent=T('正在打开…','Loading…');G.audio();try{await load(c);ch=c;if(G.cur&&G.cur.id==='beat')G.start();else el.pause()}catch(e){b.querySelector('span').textContent=T('没打开，再点一次','Could not load, tap again')}loading=false})},
 init(){if(G.state!=='play')halt();live=[];P=[];di=0;if(G.W)layer();flash=null;trail=[];combo=maxc=0;i0=0;done=false;seed=R()*6;hits=ch?ch.n.map(()=>0):[];
  if(G.state==='play'&&ch){src=1;clk=el.currentTime;pt=performance.now()/1000;el.onended=finish;G.hud('<b>0</b>')}},
 mute(m){el.muted=m},stop(){halt()},hide(){if(src)el.pause()},
 resize(){const old=parts.map(p=>p.on),h=hits;layer();if(G.state==='play')parts.forEach((p,i)=>{if(old[i]){p.on=1;p.draw(ox,1,h[i]>0?h[i]:-1)}});else di=0;live=[]},
 down(){if(!src)return;if(el.paused){el.play().catch(()=>{});return}const t=now();let b=-1,bd=.17;for(let i=i0;i<ch.n.length&&ch.n[i]<t+.2;i++){const d=Math.abs(ch.n[i]-t);if(!hits[i]&&d<bd){bd=d;b=i}}
  const[x,y]=pos(t);if(b>=0){hits[b]=bd<.07?2:1;combo++;maxc=Math.max(maxc,combo);ding(b,hits[b]);stroke(b,hits[b]);const ten=combo%10===0;burst(x,y,parts[b],bd<.07||ten,ten?34:bd<.07?16:9);flash={x,y,a:1,big:bd<.07,ten:ten?combo:0}}else{combo=0;thud();flash={x,y,a:.35,big:false}}
  G.hud(`<span><b>${combo}</b><small>${T('连中','in a row')}</small></span>`)},
 update(dt){const t=now();while(i0<ch.n.length&&ch.n[i0]<t-.18){if(!hits[i0]){hits[i0]=-1;stroke(i0,-1);el.volume=.5;if(combo){combo=0;G.hud(`<span><b>0</b><small>${T('连中','in a row')}</small></span>`)}}i0++}
  grow(dt);if(flash&&(flash.a-=dt*2.4)<=0)flash=null;if(t>ch.n[ch.n.length-1]+1.6)finish()},
 idle(dt){if(G.state==='ready'){dt0+=dt;if(dt0>.09&&di<parts.length){dt0=0;stroke(di++,2)}}grow(dt)},
 draw(c,W,H){c.fillStyle=sc.bg;c.fillRect(0,0,W,H);if(!off)return;c.drawImage(off,0,0,W,H);for(const s of live)s.o.draw(c,s.p,s.q);const p=G.state==='play'&&src;if(p){const t=now();
  c.lineWidth=1.2;c.strokeStyle=sc.ring;for(let k=0;k<34;k++){const u=t+k*.07,[x,y]=pos(u),[x2,y2]=pos(u+.07);c.globalAlpha=.6*(1-k/34);c.beginPath();c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()}
  for(let i=ch.n.length-1;i>=i0;i--){const d=ch.n[i]-t;if(d>2.2||hits[i]>0)continue;const[x,y]=pos(ch.n[i]),a=cl(1-d/2.2,0,1);c.globalAlpha=a*.6;c.fillStyle=sc.bg;c.beginPath();c.arc(x,y,14,0,TAU);c.fill();c.globalAlpha=a;c.fillStyle=sc.dot;c.beginPath();c.arc(x,y,7.5,0,TAU);c.fill();if(d<1.1&&d>-.1){for(const[k,w]of[[sc.bg,5],[sc.ring,2.2]]){c.globalAlpha=a*(w>3?.5:1);c.strokeStyle=k;c.lineWidth=w;c.beginPath();c.arc(x,y,11+Math.max(0,d)*44,0,TAU);c.stroke()}}}
  for(let k=1;k<14;k++){const[x,y]=pos(t-k*.03);c.globalAlpha=.34*(1-k/14);c.fillStyle=sc.ring;c.beginPath();c.arc(x,y,6-k*.35,0,TAU);c.fill()}
  const[x,y]=pos(t);c.globalAlpha=1;c.fillStyle=sc.ring;c.beginPath();c.arc(x,y,7,0,TAU);c.fill();c.strokeStyle=sc.bg;c.lineWidth=1.5;c.stroke();
  if(flash){c.globalAlpha=Math.max(0,flash.a);c.strokeStyle=flash.big?sc.dot:sc.ring;c.lineWidth=flash.ten?4:2;c.beginPath();c.arc(flash.x,flash.y,14+(1-flash.a)*(flash.ten?150:flash.big?60:26),0,TAU);c.stroke();if(flash.ten){c.textAlign='center';c.font='300 44px "Cormorant Garamond","Noto Serif SC",serif';c.fillStyle=sc.ink;c.fillText('×'+flash.ten,flash.x<60?60:flash.x>W-60?W-60:flash.x,flash.y-26-(1-flash.a)*30)}}}
  P.forEach(k=>dust(c,k));c.globalAlpha=1;
  if(p&&el.paused&&!done){c.fillStyle=sc.bg;c.globalAlpha=.7;c.fillRect(0,H*.48-46,W,70);c.globalAlpha=1;c.fillStyle=sc.ink;c.textAlign='center';c.font='300 24px "Noto Serif SC","Songti SC",serif';c.fillText(T('点一下，接着来','Tap to carry on'),W/2,H*.48)}},
 test:{now:()=>now(),real:()=>el.currentTime,playing:()=>!el.paused&&!el.muted}
});
}

/* ───── 捞月亮：钩子捞水里的月亮和星星 ───── */
{
let items,ang,dir,len,mode,held,score,time,goal,level,ph=0,pop;const KIND={star:{r:11,v:60,w:.9},half:{r:22,v:150,w:1.9},moon:{r:36,v:320,w:3.6},stone:{r:26,v:0,w:4.2},pearl:{r:9,v:260,w:.6},fish:{r:15,v:40,w:.7,sp:42},gold:{r:17,v:420,w:1,sp:112},jar:{r:15,v:0,w:1},mine:{r:19},jelly:{r:20,sp:24}};
let pull=1,boom=2,more=0,dbl=false,big=0,chain=false,glove=false,lucky=false,bet=false,need=0,wait=false,stun=0,shake=0,bits=[],shark=null,sharkT=0,run=0,past=false,tick=0,flashR=0;
const SEA=[['#1d2c3c','#4b5f70','#34506a','#15212e'],['#2b2547','#a8687a','#4a4a72','#1b1c3a'],['#123038','#4f8a80','#1f5f63','#0b2730'],['#4a1f2c','#d98a5c','#70414c','#24141f'],['#1b1f26','#56606b','#37444f','#10161c']];
const ORDER=['gold','moon','pearl','half','star','fish','jar','stone'],INFO={gold:['鱼背珍珠','Pearl fish'],moon:['月亮，很重','Moon, heavy'],pearl:['珍珠','Pearl'],half:['弯月','Crescent'],star:['星星','Star'],fish:['小鱼','Fish'],jar:['瓶子，打开才知道','Bottle, a surprise'],stone:['石头，白拉一趟','Stone, worth nothing'],mine:['水雷','Mine'],jelly:['水母','Jellyfish'],shark:['鲨鱼','Shark']};
const pic=k=>{const q=document.createElement('canvas');q.width=q.height=96;const c=q.getContext('2d');c.scale(2,2);c.translate(24,24);const r=k==='shark'?30:KIND[k].r,z=Math.min(1.5,18/r);c.scale(z,z);k==='shark'?fin(c,0,0,1,.8):item(c,k,0,0,r,0,1);return q.toDataURL()};
function fin(c,x,y,d,z){c.save();c.translate(x,y);c.scale(d*z,z);c.fillStyle='#5d7482';c.beginPath();c.moveTo(62,0);c.quadraticCurveTo(34,-26,-16,-18);c.lineTo(-48,-6);c.lineTo(-72,-26);c.lineTo(-64,0);c.lineTo(-72,20);c.lineTo(-46,6);c.quadraticCurveTo(10,26,62,0);c.fill();c.beginPath();c.moveTo(4,-20);c.lineTo(-10,-42);c.lineTo(-20,-17);c.fill();c.fillStyle='#d9e0e0';c.beginPath();c.moveTo(58,2);c.quadraticCurveTo(20,24,-30,8);c.quadraticCurveTo(14,10,58,2);c.fill();c.fillStyle='#14202a';c.beginPath();c.arc(36,-7,2.6,0,TAU);c.fill();c.strokeStyle='#14202a';c.lineWidth=1.6;c.beginPath();c.moveTo(56,3);c.quadraticCurveTo(44,10,34,5);c.stroke();c.restore()}
const say=(t,a=1.1,bad)=>{pop=pop.filter(p=>p.a<.5);pop.push({t,a,bad})};
/* 水雷炸开：附近的东西全没了 */
function blast(x,y,far){for(let i=0;i<46;i++){const a=R()*TAU,v=60+R()*300;bits.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:1,r:2+R()*5,c:['#ffd98a','#ff9a57','#e2573f','#fff3d0'][i%4]})}shake=.55;flashR=1;bits.ring={x,y,a:1,far};items=items.filter(i=>Math.hypot(i.x-x,i.y-y)>far);G.noise(.6,.32,260);G.tone(58,.6,.3,'sine');try{navigator.vibrate&&navigator.vibrate([60,30,90])}catch(e){}}
const bomb=()=>{if(mode!=='up'||!held||boom<1)return false;boom--;const x=bx()+Math.sin(ang)*len,y=top()+Math.cos(ang)*len;held=null;blast(x,y,0);return true};
const btn=()=>[G.W-40,top()-44];
/* 过关后三选一。除了鞭炮，都只管下一关；鞭炮最多攒 3 个。所以越往后，靠的是手，不是攒下来的道具 */
const GIFT={pull:['大力水','拉东西更快','Strong arms','Pull everything faster'],boom:['一个鞭炮','拉到没用的，炸掉它','A firecracker','Blow up a bad catch'],more:['沙漏','多 6 秒','Hourglass','6 more seconds'],dbl:['星星翻倍','一颗星星 120 分','Double stars','Stars pay 120'],big:['大钩子','更容易钩到','Bigger hook','Easier to catch'],lucky:['幸运瓶','瓶子里都是好东西','Lucky bottles','Bottles are always good'],glove:['橡胶手套','水母电不到你','Rubber gloves','Jellyfish can’t sting'],chain:['铁链','鲨鱼咬不走','Iron chain','Sharks can’t steal'],bet:['赌一把','少 12 秒，捞到的都算 1.5 倍','Take the bet','12 seconds less, everything pays 1.5×']};
const NEW={2:['mine','水雷来了，碰到会炸掉一片','Mines. Touch one and everything near it goes'],3:['jelly','有水母，碰到会麻一下','Jellyfish. One touch and you freeze'],4:['shark','鲨鱼会来抢你钩上的东西','A shark will steal what’s on your hook'],5:['gold','起风了，船在晃，鱼游得更快','A storm. The boat rocks, the fish are faster'],6:['half','天黑了，只看得见灯照到的地方','Night. You only see what the lamp reaches'],7:['star','海里有暗流，东西会自己漂走','A current. Everything drifts']};
const dark=()=>level>5&&level%3===0,flow=()=>level>6&&level%3!==0,storm=()=>level>4&&level%5===0,secs=L=>Math.max(27,40-(L-1)*1.5);
const want=L=>Math.round((430+(L-1)*62+(L-1)*(L-1)*5)/10)*10;
function shop(){wait=true;const n=level+1,pool=Object.keys(GIFT).filter(k=>!(k==='glove'&&n<3||k==='chain'&&n<4||k==='boom'&&boom>2||k==='bet'&&n<3)),q=[];while(q.length<3)q.push(pool.splice(Math.floor(R()*pool.length),1)[0]);const w=NEW[n];
 const el=G.sheet(`<h2>${T(`第 ${n} 关`,`Level ${n}`)}</h2><p>${T(`${Math.round(secs(n))} 秒，捞够 ${want(n)} 分`,`${want(n)} points in ${Math.round(secs(n))} seconds`)}</p>${w?`<p class="newk"><img src="${pic(w[0])}" alt="">${T(w[1],w[2])}</p>`:''}<p style="margin-top:12px">${T('挑一样，只管下一关','Pick one. It lasts one level')}</p><div class="songs">${q.map(k=>`<button data-g="${k}"><b class="serif">${T(GIFT[k][0],GIFT[k][2])}</b><span>${T(GIFT[k][1],GIFT[k][3])}</span></button>`).join('')}</div>`);
 el.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>{const k=b.dataset.g;pull=1;more=big=0;dbl=lucky=glove=chain=bet=false;if(k==='pull')pull=1.45;else if(k==='boom')boom=Math.min(3,boom+1);else if(k==='more')more=6;else if(k==='big')big=8;else if(k==='dbl')dbl=true;else if(k==='lucky')lucky=true;else if(k==='glove')glove=true;else if(k==='chain')chain=true;else{bet=true;more=-12}G.sheet();level++;next();wait=false;say(T(`第 ${level} 关`,`Level ${level}`),1.5);G.note(7)})}
const top=()=>Math.max(136,G.H*.22),bx=()=>G.W/2;
/* 越往后：好捞的变少，重的、会跑的、会炸的变多，值钱的沉得更深 */
function lay(){items=[];const L=level||1,bag=[],add=(k,n)=>{for(let i=0;i<n;i++)bag.push(k)};add('moon',L>1?2:1);add('half',Math.max(2,4-(L>3)-(L>6)));add('gold',L>1?Math.min(3,1+(L>3)+(L>6)):0);add('pearl',L>4?2:1);add('mine',L>1?Math.min(6,L-1):0);add('jelly',L>2?Math.min(5,L-1):0);add('stone',Math.min(6,2+(L>>1)));add('star',Math.max(2,6-(L>>1)));add('fish',Math.min(4,2+(L>3)));add('jar',L%2?1:2);
 for(const k of bag){const o=KIND[k];for(let t=0;t<200;t++){const x=o.r+8+R()*(G.W-2*o.r-16),y0=top()+75+Math.min(.62,k==='moon'?.45+L*.02:k==='pearl'?.5+L*.02:k==='half'?.05+L*.04:.05)*(G.H*.7),y=y0+R()*(G.H-o.r-14-y0);if(y>G.H-o.r-8)continue;if(items.every(i=>Math.hypot(i.x-x,i.y-y)>i.r+o.r+7)){items.push({k,x,y,r:o.r,p:R()*6,d:R()<.5?-1:1});break}}}}
function item(c,k,x,y,r,p,d=1){c.save();c.translate(x,y);if(k==='fish'||k==='gold'){const g=k==='gold',w=Math.sin(p*(g?9:5))*.22;c.scale(d,1);c.fillStyle=g?'#e5763c':'#8fb9b4';c.save();c.translate(-r*.8,0);c.rotate(w);c.beginPath();c.moveTo(2,0);c.lineTo(-r*.85,-r*.62);c.quadraticCurveTo(-r*.5,0,-r*.85,r*.62);c.closePath();c.fill();c.restore();c.beginPath();c.moveTo(-r,0);c.quadraticCurveTo(0,-r*1.05,r*1.1,0);c.quadraticCurveTo(0,r*1.05,-r,0);c.fill();c.fillStyle=g?'#f7c17a':'#d3e4dc';c.beginPath();c.moveTo(-r*.6,r*.18);c.quadraticCurveTo(0,r*.9,r*.95,r*.1);c.quadraticCurveTo(0,r*.42,-r*.6,r*.18);c.fill();c.fillStyle='#1d2c3c';c.beginPath();c.arc(r*.58,-r*.14,2,0,TAU);c.fill();if(g){c.shadowColor='#fff3d6';c.shadowBlur=10;c.fillStyle='#fbe9e0';c.beginPath();c.arc(-r*.05,-r*.78,r*.4,0,TAU);c.fill();c.shadowBlur=0}}
 else if(k==='jar'){c.rotate(.35+Math.sin(p)*.12);c.fillStyle='rgba(190,224,214,.5)';c.strokeStyle='#d7ece4';c.lineWidth=1.6;c.beginPath();c.moveTo(-5,-17);c.lineTo(5,-17);c.lineTo(5,-9);c.quadraticCurveTo(12,-5,12,3);c.lineTo(12,14);c.quadraticCurveTo(12,18,8,18);c.lineTo(-8,18);c.quadraticCurveTo(-12,18,-12,14);c.lineTo(-12,3);c.quadraticCurveTo(-12,-5,-5,-9);c.closePath();c.fill();c.stroke();c.fillStyle='#b07a4c';c.fillRect(-5,-22,10,6);c.fillStyle='#f6ecd6';c.fillRect(-7,0,14,14);c.fillStyle='#8c4a34';c.font='600 13px Georgia,serif';c.textAlign='center';c.fillText('?',0,12)}
 else if(k==='mine'){c.strokeStyle='#27323a';c.lineWidth=4.5;c.lineCap='round';for(let i=0;i<8;i++){const a=i*Math.PI/4+.2;c.beginPath();c.moveTo(Math.cos(a)*r*.7,Math.sin(a)*r*.7);c.lineTo(Math.cos(a)*r*1.25,Math.sin(a)*r*1.25);c.stroke()}const g=c.createRadialGradient(-r*.3,-r*.35,1,0,0,r);g.addColorStop(0,'#6b7a83');g.addColorStop(1,'#27323a');c.fillStyle=g;c.beginPath();c.arc(0,0,r*.9,0,TAU);c.fill();const on=Math.sin(p*5)>0;c.fillStyle=on?'#ff6a4a':'#7c2f28';if(on){c.shadowColor='#ff6a4a';c.shadowBlur=12}c.beginPath();c.arc(0,0,4.6,0,TAU);c.fill();c.shadowBlur=0}
 else if(k==='jelly'){c.strokeStyle='rgba(240,196,226,.75)';c.lineWidth=1.8;c.lineCap='round';for(let i=-2;i<3;i++){c.beginPath();c.moveTo(i*6,2);c.quadraticCurveTo(i*6+Math.sin(p*3+i)*6,r*.8,i*7+Math.sin(p*3+i+1)*5,r*1.45);c.stroke()}const g=c.createRadialGradient(0,-r*.3,2,0,-r*.1,r);g.addColorStop(0,'rgba(255,236,246,.95)');g.addColorStop(1,'rgba(208,128,176,.75)');c.fillStyle=g;c.beginPath();c.arc(0,0,r*.95,Math.PI,0);c.quadraticCurveTo(r*.5,r*.4,0,r*.16);c.quadraticCurveTo(-r*.5,r*.4,-r*.95,0);c.fill();if(Math.sin(p*7)>.6){c.strokeStyle='#fff3a8';c.lineWidth=1.6;for(const q of[-1,1]){c.beginPath();c.moveTo(q*r,-6);c.lineTo(q*(r+6),-1);c.lineTo(q*(r+3),2);c.lineTo(q*(r+10),8);c.stroke()}}}
 else if(k==='star'){c.rotate(Math.sin(p)*.2);c.fillStyle='#f1d58d';c.beginPath();for(let i=0;i<10;i++){const a=i*Math.PI/5-Math.PI/2,q=i%2?r*.48:r*1.1;c.lineTo(Math.cos(a)*q,Math.sin(a)*q)}c.closePath();c.lineJoin='round';c.lineWidth=3;c.strokeStyle='#f1d58d';c.stroke();c.fill()}
 else if(k==='stone'){c.fillStyle='#51616b';c.beginPath();c.moveTo(-r,r*.4);c.quadraticCurveTo(-r*.9,-r*.6,-r*.2,-r*.8);c.quadraticCurveTo(r*.7,-r*.9,r,0);c.quadraticCurveTo(r*1.05,r*.7,r*.3,r*.8);c.quadraticCurveTo(-r*.6,r,-r,r*.4);c.fill();c.fillStyle='rgba(255,255,255,.13)';c.beginPath();c.ellipse(-r*.2,-r*.4,r*.45,r*.2,-.3,0,TAU);c.fill()}
 else if(k==='half'){c.rotate(-.5);c.fillStyle='#e8dcc0';c.beginPath();c.arc(0,0,r,Math.PI*.5,Math.PI*1.5);c.bezierCurveTo(-r*.62,-r*.6,-r*.62,r*.6,0,r);c.fill()}
 else if(k==='pearl'){const g=c.createRadialGradient(-3,-3,1,0,0,r);g.addColorStop(0,'#fff');g.addColorStop(1,'#d8b9ae');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill()}
 else{const g=c.createRadialGradient(-r*.3,-r*.3,r*.1,0,0,r);g.addColorStop(0,'#fbf4e0');g.addColorStop(1,'#e2cd9b');c.fillStyle=g;c.beginPath();c.arc(0,0,r,0,TAU);c.fill();c.fillStyle='rgba(150,122,74,.2)';for(const[a,b,q]of[[-.35,-.1,.2],[.3,.3,.26],[.2,-.45,.13]]){c.beginPath();c.arc(a*r,b*r,q*r,0,TAU);c.fill()}}c.restore()}
let joy=0,sad=0,blink=0,nt=null;
/* 船上的小朋友：黄雨衣，两只手拉着绳子。会看钩子、使劲拉、捞到了跳起来 */
function kid(c,x,y){const pulling=mode==='up'&&held,hv=pulling?KIND[held.k].w:0,hop=joy>0?Math.abs(Math.sin(joy*9))*9:0,sh=hv>2?Math.sin(ph*34)*1.1:0,lean=mode==='down'?-.16:pulling?.1+hv*.045:Math.sin(ph*1.4)*.03;
 c.save();c.translate(x+sh,y-hop);c.rotate(lean);c.lineCap=c.lineJoin='round';
 c.fillStyle='#d99a2e';c.beginPath();c.moveTo(-13,2);c.quadraticCurveTo(-15,-22,-6,-27);c.lineTo(8,-27);c.quadraticCurveTo(17,-20,15,2);c.closePath();c.fill();c.fillStyle='#efb83f';c.beginPath();c.moveTo(-13,2);c.quadraticCurveTo(-15,-22,-6,-27);c.lineTo(3,-27);c.quadraticCurveTo(7,-12,6,2);c.closePath();c.fill();
 c.fillStyle='#8a5c3c';for(const b of[-17,-8]){c.beginPath();c.arc(-1,b,1.5,0,TAU);c.fill()}
 c.fillStyle='#efb83f';c.beginPath();c.arc(0,-42,20,0,TAU);c.fill();c.fillStyle='#d99a2e';c.beginPath();c.arc(0,-42,20,-.9,1.5);c.arc(-5,-42,18,1.35,-.75,true);c.fill();c.fillStyle='#efb83f';c.beginPath();c.moveTo(-4,-60);c.quadraticCurveTo(2,-72,11,-67);c.quadraticCurveTo(8,-61,9,-57);c.fill();
 c.fillStyle='#fbe3cd';c.beginPath();c.ellipse(-4,-40,14.5,14,0,0,TAU);c.fill();c.fillStyle='#4a3026';c.beginPath();c.moveTo(-17.5,-44);c.quadraticCurveTo(-15,-56,-3,-54.5);c.quadraticCurveTo(8,-55,10,-44);c.quadraticCurveTo(3,-50,-2,-49);c.quadraticCurveTo(-5,-46,-9,-49);c.quadraticCurveTo(-14,-49,-17.5,-44);c.fill();
 const lx=mode==='swing'?Math.sin(ang)*2:0,ly=mode==='swing'?0:1.4;c.fillStyle=c.strokeStyle='#33231d';c.lineWidth=1.7;
 for(const e of[-10,2]){c.beginPath();if(joy>0){c.arc(e,-37,2.8,Math.PI,0);c.stroke()}else if(hv>2){c.moveTo(e-2.4,-40+(e<0?-1:1));c.lineTo(e+2.4,-38.6);c.stroke()}else if(blink<.12){c.moveTo(e-2.4,-38.5);c.lineTo(e+2.4,-38.5);c.stroke()}else{c.ellipse(e+lx,-39+ly,2.1,2.8,0,0,TAU);c.fill()}}
 c.fillStyle='rgba(226,120,96,.42)';for(const e of[-14.5,6.5]){c.beginPath();c.ellipse(e,-33.5,3,2,0,0,TAU);c.fill()}
 c.strokeStyle='#33231d';c.lineWidth=1.5;c.beginPath();if(joy>0){c.fillStyle='#b4553f';c.arc(-4,-33.6,3.6,0,Math.PI);c.fill()}else if(sad>0){c.arc(-4,-29.6,2.6,Math.PI*1.15,Math.PI*1.85);c.stroke()}else if(mode==='down'){c.arc(-4,-31.8,1.8,0,TAU);c.stroke()}else{c.arc(-4,-34,2.6,.25,Math.PI-.25);c.stroke()}
 if(hv>2&&joy<=0){c.fillStyle='#bfe0ea';c.beginPath();c.arc(15,-50+(ph*18%9),2.2,0,TAU);c.fill()}
 c.strokeStyle='#d99a2e';c.lineWidth=7;const up=joy>0;c.beginPath();c.moveTo(8,-21);up?c.lineTo(20,-36):c.quadraticCurveTo(2,-10,-11,-13);c.stroke();c.strokeStyle='#efb83f';c.beginPath();c.moveTo(-9,-21);up?c.lineTo(-22,-36):c.quadraticCurveTo(-16,-17,-17,-12);c.stroke();c.fillStyle='#fbe3cd';for(const h of up?[[21,-38],[-23,-38]]:[[-12,-13],[-17,-11]]){c.beginPath();c.arc(h[0],h[1],3.6,0,TAU);c.fill()}
 c.restore()}
const hud=()=>G.hud(`<span><b>${score}</b><small>${score>=goal?T('过关了','Cleared'):T('还差 ','to go ')+(goal-score)}</small></span><span${time<9?' style="color:#ff9a78"':''}><b>${Math.max(0,Math.ceil(time))}</b><small>${T('秒','s')}</small></span>`);
/* 每关开头记一笔：没过关可以从这里重来，分数、道具、鞭炮都回到这一关开头 */
let sv=null;
const redo=()=>{({score,level,pull,boom,more,big,dbl,chain,glove,lucky,bet}=sv);pop=[];wait=false;shake=flashR=0;joy=sad=0;next();hud();say(T(`第 ${level} 关`,`Level ${level}`),1.5)};
function next(){sv={score,level,pull,boom,more,big,dbl,chain,glove,lucky,bet};G.mark();ang=0;dir=1;len=44;mode='swing';held=null;time=secs(level)+more;need=want(level);goal=score+need;stun=0;shark=null;sharkT=6;run=0;past=false;tick=9;bits=[];lay()}
G.add({id:'moon',sec:'solo',score:()=>score,u:[' 分',''],bg:'#1d2c3c',ink:'#f1ead9',name:['捞月亮','Moon fishing'],line:['放下钩子，把月亮捞上来','Drop the hook, lift the moon'],
 how:['点一下放钩子，捞够分数进下一关。越重拉得越慢。','Tap to drop the hook. Reach the goal to move on. Heavy things come up slowly.'],
 info(){return`<div class="worth">${ORDER.map(k=>`<div><img src="${pic(k)}" alt=""><b>${k==='jar'?'?':KIND[k].v}</b><span>${T(...INFO[k])}</span></div>`).join('')}</div>`},
 cover:svg('#1d2c3c','<rect y="52" width="160" height="148" fill="#2b4257"/><path d="M0 52h160" stroke="#8fa6b3" stroke-width="1"/><path d="M54 45q26 18 52 0l-7 15H61z" fill="#c98a5b"/><path d="M80 47V16l20 26z" fill="#efe6d2"/><path d="M80 60l22 62" stroke="#efe6d2"/><circle cx="108" cy="146" r="26" fill="#efe0b6"/><circle cx="100" cy="138" r="5" fill="#d9c591"/><circle cx="118" cy="152" r="6" fill="#d9c591"/><path d="M95 122a8 8 0 0 0 15-3" fill="none" stroke="#efe6d2" stroke-width="2"/><path d="M36 104l3 7 7 1-5 5 1 7-6-4-6 4 1-7-5-5 7-1zM30 160l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" fill="#f1d58d"/>'),
 init(){score=0;level=1;pop=[];pull=1;boom=1;more=big=0;dbl=chain=glove=lucky=bet=wait=false;shake=flashR=0;joy=sad=0;next();if(G.state==='play')hud()},resize(){if(G.state!=='play'&&items)lay()},
 down(x,y){if(wait)return;const[a,b]=btn();if(Math.hypot(x-a,y-b)<36){bomb();return}if(mode==='swing'&&stun<=0){mode='down';G.noise(.15,.1,700)}},
 key(k){if((k==='b'||k==='ArrowUp')&&G.state==='play')return bomb()},
 update(dt){ph+=dt;joy-=dt;sad-=dt;stun-=dt;shake-=dt;flashR-=dt*3;blink=(ph%3.4);pop=pop.filter(p=>(p.a-=dt)>0);bits.forEach(b=>{b.x+=b.vx*dt;b.y+=b.vy*dt;b.vx*=.95;b.vy*=.95;b.a-=dt*1.5});{const g=bits.ring;bits=bits.filter(b=>b.a>0);if(g&&(g.a-=dt*2)>0)bits.ring=g}if(wait)return;time-=dt;
  if(time<8&&time>0&&Math.ceil(time)<tick){tick=Math.ceil(time);G.tone(tick<4?880:660,.08,.12,'square')}
  const fast=Math.min(2.3,1+level*.1)*(storm()?1.3:1);if(flow())for(const i of items){i.x+=Math.sin(ph*.35)*dt*38;i.x=cl(i.x,i.r+6,G.W-i.r-6)}for(const i of items){const o=KIND[i.k];if(!o.sp)continue;if(i.k==='jelly'){i.y+=Math.sin(ph*.9+i.p)*dt*o.sp;i.x+=i.d*dt*9}else i.x+=i.d*o.sp*fast*dt;if(i.x<i.r+6)i.d=1;else if(i.x>G.W-i.r-6)i.d=-1}
  const hx=()=>bx()+Math.sin(ang)*len,hy=()=>top()+Math.cos(ang)*len;
  if(level>3){if(shark){shark.x+=shark.d*dt*(150+level*8);if(held&&mode==='up'&&!chain&&Math.hypot(shark.x+shark.d*44-hx(),shark.y-hy())<46){held=null;sad=1.5;run=0;shake=.3;say(T('被鲨鱼叼走了','The shark took it'),1.3,1);G.noise(.3,.25,400);G.tone(110,.4,.2,'sawtooth')}if(shark.x<-110||shark.x>G.W+110){shark=null;sharkT=Math.max(2,7-level*.5)+R()*4}}else if((sharkT-=dt)<=0){const d=R()<.5?1:-1;shark={x:d>0?-100:G.W+100,y:top()+110+R()*(G.H-top())*.38,d};say(T('鲨鱼来了','Shark!'),.9,1);[98,104,98,104].forEach((f,i)=>G.tone(f,.16,.2,'sawtooth',i*.17))}}
  if(mode==='swing'){ang+=dir*dt*Math.min(2.5,1.2+level*.12)*(level>4?1+Math.sin(ph*.8)*.35:1);if(Math.abs(ang)>1.25){dir=-Math.sign(ang);ang=Math.sign(ang)*1.25}}
  else if(stun>0){}
  else if(mode==='down'){len+=dt*430;const x=hx(),y=hy(),h=items.find(i=>Math.hypot(i.x-x,i.y-y)<i.r+9+(i.k==='mine'||i.k==='jelly'?-3:big));if(h){if(h.k==='mine'){items.splice(items.indexOf(h),1);blast(h.x,h.y,105);time-=3;sad=1.5;run=0;mode='up';say(T('炸了，少 3 秒','Boom. 3 seconds gone'),1.3,1)}
   else if(h.k==='jelly'){if(glove){items.splice(items.indexOf(h),1);score+=80;joy=.7;say('+80');mode='up';G.note(4)}else{stun=1.5;sad=1.6;run=0;shake=.25;mode='up';say(T('麻了','Stung'),1.3,1);[1400,900,1500,700].forEach((f,i)=>G.tone(f,.06,.14,'square',i*.06))}}
   else{held=h;items.splice(items.indexOf(h),1);mode='up';G.tone(h.k==='stone'?150:520,.2,.14,'triangle')}}else if(x<4||x>G.W-4||y>G.H-6){mode='up';run=0}}
  else{len-=dt*(held?Math.max(70,380/KIND[held.k].w)*pull:560);if(len<=44){len=44;mode='swing';if(held){const k=held.k;held=null;let v=KIND[k].v;
   if(k==='jar'){const q=Math.floor(R()*(lucky?4:6));if(q===0){v=200;say('+200',1.3)}else if(q===1){v=400;say('+400',1.5)}else if(q===2){time+=6;say(T('多 6 秒','6 more seconds'),1.4)}else if(q===3){boom=Math.min(3,boom+1);say(T('一个鞭炮','A firecracker'),1.4)}else say(q===4?T('一封没写完的信','An unfinished letter'):T('空瓶子','Empty'),1.4);score+=v;joy=q<4?1.2:0;[4,6,8,11].forEach((n,i)=>G.tone(330*2**(n/6),.25,.1,'triangle',i*.07))}
   else if(k==='stone'){sad=1.1;run=0;say(T('白拉一趟','Nothing'),1)}
   else{if(k==='star'&&dbl)v*=2;if(bet)v=Math.round(v*.15)*10;run++;const plus=run>2?Math.min(80,(run-2)*10):0;score+=v+plus;joy=v>100?1.2:.55;say(plus?T(`+${v}  连捞 ${run} 次 +${plus}`,`+${v}  ${run} in a row +${plus}`):'+'+v,plus?1.2:1);const up=Math.min(8,run);(v>100?[4,6,8]:[2]).forEach((n,i)=>G.tone(330*2**((n+up)/6),.25,.1,'triangle',i*.07))}}}}
  if(!past&&score>=goal){past=true;joy=1.6;say(T('过关了，还能接着捞','Cleared. Keep fishing'),1.8);[0,4,7,12].forEach((n,i)=>G.tone(392*2**(n/12),.3,.12,'triangle',i*.09))}
  hud();const left=items.some(i=>KIND[i.k].v||i.k==='jar');if(time<=0||(!left&&!held&&mode==='swing')){if(score>=goal){if(time>1){const b=Math.ceil(time)*10;score+=b;hud();say(T(`全捞光了 +${b}`,`Sea cleared +${b}`),1.6)}G.note(7);held=null;mode='swing';len=44;shop()}else{const m=goal-score;G.over(score,{retry:level>1?{label:T(`重来第 ${level} 关`,`Retry level ${level}`),go:redo}:null,text:m<=need*.16?T(`第 ${level} 关，就差 ${m} 分`,`Level ${level}, only ${m} short`):T(`闯到第 ${level} 关，还差 ${m} 分`,`Reached level ${level}, ${m} short`)})}}},
 idle(dt){ph+=dt;blink=ph%3.4;if(G.state!=='over')ang=Math.sin(ph*1.2)*1.1},
 draw(c,W,H){const t=top(),L0=level||1,Z=G.state==='play'&&dark()?['#0b0f18','#1a2436','#16263a','#070b12']:SEA[(L0-1)%5];c.save();if(shake>0)c.translate(Math.sin(ph*90)*shake*14,Math.cos(ph*77)*shake*10);let g=c.createLinearGradient(0,0,0,t);g.addColorStop(0,Z[0]);g.addColorStop(1,Z[1]);c.fillStyle=g;c.fillRect(-9,-9,W+18,t+9);g=c.createLinearGradient(0,t,0,H);g.addColorStop(0,Z[2]);g.addColorStop(1,Z[3]);c.fillStyle=g;c.fillRect(-9,t,W+18,H-t+9);if((level||1)%5===0){c.strokeStyle='rgba(214,226,232,.3)';c.lineWidth=1.2;for(let k=0;k<46;k++){const x=(k*67.3+ph*260)%(W+40)-20,y=(k*41.7+ph*620)%(t+10);c.beginPath();c.moveTo(x,y);c.lineTo(x+4,y+13);c.stroke()}}
  c.strokeStyle='rgba(220,230,232,.10)';c.lineWidth=1.2;for(let k=0;k<9;k++){const y=t+16+k*k*9;c.beginPath();for(let x=0;x<=W+14;x+=14)c.lineTo(x,y+Math.sin(x*.02+ph*.8+k)*3);c.stroke()}
  items.forEach(i=>item(c,i.k,i.x,i.y+Math.sin(ph+i.p)*2.5,i.r,ph+i.p,i.d));if(shark)fin(c,shark.x,shark.y+Math.sin(ph*5)*3,shark.d,1);
  const bob=Math.sin(ph*1.5)*2,x0=bx(),y0=t,hx=x0+Math.sin(ang)*len,hy=y0+Math.cos(ang)*len;
  c.save();c.translate(x0,t-5+bob);c.rotate(Math.sin(ph*1.2)*((level||1)%5===0?.07:.02));c.fillStyle='#efe6d2';c.beginPath();c.moveTo(-38,-74);c.quadraticCurveTo(-84,-48,-76,-18);c.lineTo(-38,-18);c.fill();c.fillStyle='rgba(138,92,60,.14)';c.beginPath();c.moveTo(-38,-74);c.quadraticCurveTo(-52,-46,-50,-18);c.lineTo(-38,-18);c.fill();c.strokeStyle='#8a5c3c';c.lineWidth=3.6;c.lineCap='round';c.beginPath();c.moveTo(-36,0);c.lineTo(-36,-80);c.stroke();c.fillStyle='#b4553f';c.beginPath();c.moveTo(-35,-80);c.lineTo(-18,-75+Math.sin(ph*4)*1.5);c.lineTo(-35,-69);c.fill();
  kid(c,17,-2);
  c.fillStyle='#c98a5b';c.beginPath();c.moveTo(-72,-14);c.quadraticCurveTo(0,10,72,-14);c.quadraticCurveTo(58,18,32,19);c.lineTo(-32,19);c.quadraticCurveTo(-58,18,-72,-14);c.fill();c.fillStyle='rgba(60,30,16,.24)';c.beginPath();c.moveTo(-61,5);c.quadraticCurveTo(0,20,61,5);c.quadraticCurveTo(52,18,32,19);c.lineTo(-32,19);c.quadraticCurveTo(-52,18,-61,5);c.fill();c.strokeStyle='#e0a878';c.lineWidth=2;c.beginPath();c.moveTo(-70,-13);c.quadraticCurveTo(0,10,70,-13);c.stroke();c.restore();
  const rx=x0+2,ry=t-18+bob;c.strokeStyle=stun>0?'#fff3a8':chain?'#9aa7ad':'#efe6d2';c.lineWidth=chain?3:1.7;c.beginPath();c.moveTo(rx,ry);c.lineTo(hx,hy);c.stroke();
  c.save();c.translate(hx,hy);c.rotate(-ang);c.lineWidth=3;c.lineCap='round';c.beginPath();c.moveTo(0,0);c.lineTo(0,5);c.moveTo(-9-big*.7,5);c.arc(0,5,9+big*.7,Math.PI,0,true);c.stroke();c.restore();if(held)item(c,held.k,hx+Math.sin(ang)*held.r,hy+Math.cos(ang)*held.r,held.r,0,1);const rg=bits.ring;if(rg){c.globalAlpha=Math.max(0,rg.a);c.strokeStyle='#ffe2a6';c.lineWidth=5*rg.a+1;c.beginPath();c.arc(rg.x,rg.y,(1-rg.a)*(rg.far||46)+12,0,TAU);c.stroke()}for(const b of bits){c.globalAlpha=Math.max(0,b.a);c.fillStyle=b.c;c.beginPath();c.arc(b.x,b.y,b.r*b.a+.5,0,TAU);c.fill()}c.globalAlpha=1;c.restore();if(flashR>0){c.globalAlpha=flashR*.4;c.fillStyle='#fff1cc';c.fillRect(0,0,W,H);c.globalAlpha=1}
  if(G.state==='play'&&dark()&&!wait){if(!nt||nt.width!==Math.ceil(W/2)||nt.height!==Math.ceil(H/2)){nt=document.createElement('canvas');nt.width=Math.ceil(W/2);nt.height=Math.ceil(H/2)}const n=nt.getContext('2d');n.globalCompositeOperation='source-over';n.clearRect(0,0,nt.width,nt.height);n.fillStyle='rgba(5,8,14,.94)';n.fillRect(0,0,nt.width,nt.height);n.globalCompositeOperation='destination-out';for(const[x,y,q]of[[hx,hy,W*.27],[x0,t-30,W*.24],[x0+Math.sin(ang)*W*.45,t+Math.cos(ang)*W*.45,W*.2]]){const z=n.createRadialGradient(x/2,y/2,0,x/2,y/2,q/2);z.addColorStop(0,'rgba(0,0,0,1)');z.addColorStop(.55,'rgba(0,0,0,.8)');z.addColorStop(1,'rgba(0,0,0,0)');n.fillStyle=z;n.fillRect(0,0,nt.width,nt.height)}c.drawImage(nt,0,0,W,H)}
  if(G.state==='play'&&time<8&&!wait){c.globalAlpha=.1+.1*Math.abs(Math.sin(ph*4));c.strokeStyle='#ff7a55';c.lineWidth=16;c.strokeRect(0,0,W,H);c.globalAlpha=1}
  if(G.state==='play'&&boom>0){const[a,b]=btn(),hot=mode==='up'&&held,z=hot?1+Math.sin(ph*9)*.07:1;c.save();c.translate(a,b);c.scale(z,z);c.globalAlpha=hot?1:.62;c.fillStyle='#b4412f';c.beginPath();c.arc(0,0,24,0,TAU);c.fill();c.save();c.rotate(.5);c.fillStyle='#f3d7a0';c.fillRect(-5,-9,10,20);c.fillStyle='#8c2c22';c.fillRect(-5,-4,10,3);c.fillRect(-5,4,10,3);c.strokeStyle='#f3d7a0';c.lineWidth=1.6;c.beginPath();c.moveTo(0,-9);c.quadraticCurveTo(2,-16,8,-15);c.stroke();c.fillStyle='#ffe59a';c.beginPath();c.arc(9,-15,hot?3.4:2,0,TAU);c.fill();c.restore();c.fillStyle='#fff6e2';c.font='600 12px -apple-system,sans-serif';c.textAlign='center';c.fillText('×'+boom,13,20);c.restore()}
  c.textAlign='center';pop.forEach(p=>{c.fillStyle=p.bad?'#ffb195':'#f6e6b8';c.font=(p.t.length>9?24:34)+'px "Cormorant Garamond","Noto Serif SC",serif';c.globalAlpha=Math.min(1,p.a);c.fillText(p.t,W/2,t+84-(1-p.a)*22);c.globalAlpha=1})}
,
 test:{get raw(){return{items,ang,dir,len,mode,held,bx:bx(),top:top(),KIND,big,stun,shark,level,score,goal,time,wait,boom}},get s(){return{level,score,goal,time,boom,mode,wait,items:items.map(i=>i.k),held:held&&held.k,shark:!!shark}},set(o){if(o.level){level=o.level;next();if(o.bare){pull=1;more=big=0;dbl=lucky=glove=chain=bet=false}}if(o.time)time=o.time;if(o.score)score=o.score;if(o.only)items=items.filter(i=>i.k===o.only);if(o.aim){const i=items.find(i=>i.k===o.aim);if(i){ang=Math.atan2(i.x-bx(),i.y-top());mode='down';return true}}}}
});
}

/* ───── 消消乐 ───── */
{
const C=7,RW=8,COL=['#b4553f','#d3a24c','#5d7a6c','#50678a','#8d5a70','#e9dfcd'];let g,sel,score,moves,busy,combo,S,X0,Y0,drag,pops;
const cell=(r,c)=>r>=0&&r<RW&&c>=0&&c<C?g[r][c]:null,mk=k=>({k,x:0,y:0,s:1});
const geo=()=>{S=Math.min((G.W-24)/C,(G.H-24)/RW,74);X0=(G.W-S*C)/2;Y0=(G.H-S*RW)/2};
function match(){const m=new Set();for(let r=0;r<RW;r++)for(let c=0;c<C;c++){const k=g[r][c]&&g[r][c].k;if(k===null||k===undefined)continue;for(const[dr,dc]of[[0,1],[1,0]]){let n=1;while(cell(r+dr*n,c+dc*n)&&cell(r+dr*n,c+dc*n).k===k)n++;if(n>2)for(let i=0;i<n;i++)m.add((r+dr*i)*C+c+dc*i)}}return m}
const sw=(a,b)=>{const t=g[a[0]][a[1]];g[a[0]][a[1]]=g[b[0]][b[1]];g[b[0]][b[1]]=t};
function can(){for(let r=0;r<RW;r++)for(let c=0;c<C;c++)for(const[dr,dc]of[[0,1],[1,0]])if(cell(r+dr,c+dc)){sw([r,c],[r+dr,c+dc]);const ok=match().size;sw([r,c],[r+dr,c+dc]);if(ok)return true}return false}
function fill(){do{g=[];for(let r=0;r<RW;r++){g.push([]);for(let c=0;c<C;c++){let k;do k=Math.floor(R()*6);while((c>1&&g[r][c-1].k===k&&g[r][c-2].k===k)||(r>1&&g[r-1][c].k===k&&g[r-2][c].k===k));g[r].push(mk(k))}}}while(!can())}
const hud=()=>G.hud(`<span><b>${score}</b><small>${T('分','pts')}</small></span><span><b>${moves}</b><small>${T('步','moves')}</small></span>`);
const still=()=>g.every(r=>r.every(a=>Math.abs(a.x)+Math.abs(a.y)<.02));
function go(a,b){if(busy||!cell(...b)||!cell(...a))return;sel=null;drag=null;sw(a,b);const A=g[a[0]][a[1]],B=g[b[0]][b[1]],dr=b[0]-a[0],dc=b[1]-a[1];A.x=dc;A.y=dr;B.x=-dc;B.y=-dr;combo=0;busy={t:'swap',a,b};G.tone(420,.08,.07)}
function step(){if(busy.t==='swap'||busy.t==='fall'){const m=match();if(m.size){if(busy.t==='swap')moves--;combo++;score+=m.size*10*combo;G.note(combo+1);m.forEach(i=>{const a=g[i/C|0][i%C];a.die=1;pops.push({x:X0+(i%C+.5)*S,y:Y0+((i/C|0)+.5)*S,k:a.k,a:1})});busy={t:'die',w:.2};hud()}else if(busy.t==='swap'){const{a,b}=busy;sw(a,b);const A=g[a[0]][a[1]],B=g[b[0]][b[1]],dr=b[0]-a[0],dc=b[1]-a[1];A.x=dc;A.y=dr;B.x=-dc;B.y=-dr;busy={t:'back'}}else end()}
 else if(busy.t==='back')busy=null;
 else if(busy.t==='die'){for(let c=0;c<C;c++){const keep=[];for(let r=RW-1;r>=0;r--)if(!g[r][c].die)keep.push([g[r][c],r]);let n=0;for(let r=RW-1;r>=0;r--){const e=keep[RW-1-r];if(e){g[r][c]=e[0];e[0].y=e[1]-r}else{n++;g[r][c]=mk(Math.floor(R()*6))}}for(let r=0;r<n;r++)g[r][c].y=-n-.2}busy={t:'fall'}}}
function end(){busy=null;if(moves<=0)return G.over(score);if(!can()){fill();g.forEach((r,i)=>r.forEach(a=>a.y=-RW+i*.2));busy={t:'fall'}}}
function gem(c,k,x,y,s,al=1){const r=s*.37;c.save();c.globalAlpha=al;c.translate(x,y);c.fillStyle=COL[k];c.beginPath();
 if(k===0){c.moveTo(0,r*.95);c.bezierCurveTo(-r*1.7,-r*.1,-r*.8,-r*1.25,0,-r*.45);c.bezierCurveTo(r*.8,-r*1.25,r*1.7,-r*.1,0,r*.95)}
 else if(k===1)c.arc(0,0,r*.95,0,TAU);
 else if(k===2){c.moveTo(-r*.85,r*.85);c.quadraticCurveTo(-r*1,-r*.8,r*.9,-r*.9);c.quadraticCurveTo(r*.9,r*.9,-r*.85,r*.85)}
 else if(k===3){c.moveTo(0,-r*1.12);c.bezierCurveTo(r*.5,-r*.4,r*.85,0,r*.8,r*.35);c.arc(0,r*.28,r*.8,0,Math.PI);c.bezierCurveTo(-r*.85,0,-r*.5,-r*.4,0,-r*1.12)}
 else if(k===4){for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;c.moveTo(0,0);c.arc(Math.cos(a)*r*.56,Math.sin(a)*r*.56,r*.46,0,TAU)}}
 else{c.moveTo(0,-r*1.1);c.quadraticCurveTo(r*.18,-r*.18,r*1.1,0);c.quadraticCurveTo(r*.18,r*.18,0,r*1.1);c.quadraticCurveTo(-r*.18,r*.18,-r*1.1,0);c.quadraticCurveTo(-r*.18,-r*.18,0,-r*1.1)}
 c.fill();if(k===5){c.strokeStyle='#8c7c62';c.lineWidth=1.4;c.stroke()}c.fillStyle='rgba(255,255,255,.28)';if(k===1){c.beginPath();c.arc(-r*.3,-r*.32,r*.26,0,TAU);c.fill()}if(k===2){c.strokeStyle='rgba(255,255,255,.35)';c.lineWidth=1.6;c.beginPath();c.moveTo(-r*.7,r*.7);c.quadraticCurveTo(-r*.1,0,r*.6,-r*.6);c.stroke()}if(k===3){c.beginPath();c.ellipse(-r*.32,r*.3,r*.14,r*.3,.3,0,TAU);c.fill()}if(k===4){c.fillStyle='#e8c98b';c.beginPath();c.arc(0,0,r*.25,0,TAU);c.fill()}if(k===0){c.beginPath();c.ellipse(-r*.45,-r*.35,r*.2,r*.13,-.6,0,TAU);c.fill()}c.restore()}
const at=(x,y)=>{const c=Math.floor((x-X0)/S),r=Math.floor((y-Y0)/S);return cell(r,c)?[r,c]:null};
G.add({id:'match',sec:'solo',score:()=>score,u:[' 分',''],bg:'#cdbca4',ink:'#1f1c19',name:['消消乐','Match three'],line:['三个连一起就消掉，30 步','Line up three, 30 moves'],
 how:['往旁边滑一下，交换两个。三个一样的连成一线就消掉。一共 30 步，连着消分更高。','Swipe to swap two neighbours. Three alike in a line will clear. You have 30 moves, and chains score more.'],
 cover:(()=>{const s=(x,y,k)=>`<g transform="translate(${x} ${y})">${['<path d="M0 17C-30-2-14-22 0-8 14-22 30-2 0 17" fill="#b4553f"/>','<circle r="17" fill="#d3a24c"/>','<path d="M-15 15Q-18-14 16-16 16 16-15 15" fill="#5d7a6c"/>','<path d="M0-20C9-7 15 0 14 6A14 14 0 0 1-14 6C-15 0-9-7 0-20" fill="#50678a"/>'][k]}</g>`;let o='';[[1,0,3],[2,1,0],[1,1,1],[3,2,0]].forEach((r,i)=>r.forEach((k,j)=>o+=s(32+j*48,32+i*46,k)));return svg('#e6dac6',o)})(),
 init(){geo();fill();sel=drag=null;score=0;moves=30;busy=null;combo=0;pops=[];if(G.state==='play')hud()},resize:geo,
 down(x,y){if(busy)return;const a=at(x,y);if(!a){sel=null;return}if(sel&&Math.abs(sel[0]-a[0])+Math.abs(sel[1]-a[1])===1)return go(sel,a);sel=a;drag={a,x,y}},
 move(x,y){if(!drag||busy)return;const dx=x-drag.x,dy=y-drag.y;if(Math.max(Math.abs(dx),Math.abs(dy))>S*.35){const a=drag.a;go(a,Math.abs(dx)>Math.abs(dy)?[a[0],a[1]+Math.sign(dx)]:[a[0]+Math.sign(dy),a[1]]);drag=null}},up(){drag=null},
 update(dt){pops=pops.filter(p=>(p.a-=dt*3)>0);const v=dt*(busy&&busy.t==='fall'?13:8);g.forEach(r=>r.forEach(a=>{a.x=Math.abs(a.x)<v?0:a.x-Math.sign(a.x)*v;a.y=Math.abs(a.y)<v?0:a.y-Math.sign(a.y)*v;if(a.die)a.s=Math.max(0,a.s-dt*6)}));if(busy){if(busy.t==='die'){if((busy.w-=dt)<=0)step()}else if(still())step()}},
 draw(c,W,H){c.fillStyle='#e6dac6';c.fillRect(X0-8,Y0-8,S*C+16,S*RW+16);c.save();c.beginPath();c.rect(X0-8,Y0-8,S*C+16,S*RW+16);c.clip();for(let r=0;r<RW;r++)for(let q=0;q<C;q++)if((r+q)%2){c.fillStyle='rgba(140,110,70,.09)';c.fillRect(X0+q*S,Y0+r*S,S,S)}
  if(sel){c.strokeStyle='#1f1c19';c.lineWidth=2;c.strokeRect(X0+sel[1]*S+3,Y0+sel[0]*S+3,S-6,S-6)}
  g.forEach((row,r)=>row.forEach((a,q)=>a.s>0&&gem(c,a.k,X0+(q+.5+a.x)*S,Y0+(r+.5+a.y)*S,S*a.s)));pops.forEach(p=>{c.globalAlpha=p.a;c.strokeStyle=COL[p.k];c.lineWidth=2;c.beginPath();c.arc(p.x,p.y,S*(.3+(1-p.a)*.45),0,TAU);c.stroke();c.globalAlpha=1});c.restore()},
 test:{state:()=>({g:g.map(r=>r.map(a=>a.k)),S,X0,Y0,busy:!!busy,moves,score}),hint(){for(let r=0;r<RW;r++)for(let c=0;c<C;c++)for(const[dr,dc]of[[0,1],[1,0]])if(cell(r+dr,c+dc)){sw([r,c],[r+dr,c+dc]);const ok=match().size;sw([r,c],[r+dr,c+dc]);if(ok)return[r,c,r+dr,c+dc]}}}
});
}

/* ───── 贪吃蛇：一笔墨（不走格子：头朝手指的方向匀速拐过去，身子沿着走过的线跟上） ───── */
{
const N=15,R=.72,LW=.62;let M,S,X0,Y0,hx,hy,ang,tgt,tr,len,lenT,food,score,st,mvd,ph=0,dead,pop;
const geo=()=>{S=Math.floor(Math.min((G.W-20)/N,30));M=Math.max(12,Math.min(24,Math.floor((G.H-20)/S)));X0=(G.W-S*N)/2;Y0=(G.H-S*M)/2};
const dA=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d};
const put=()=>{let f,k=0;do f=[1+G.rand(1000)/999*(N-2),1+G.rand(1000)/999*(M-2)];while(k++<80&&tr.some(p=>Math.hypot(p[0]-f[0],p[1]-f[1])<1.3));food=f};
const aim=a=>{if(Math.abs(dA(tgt,a))>.7)G.tone(300,.05,.05,'triangle');tgt=a};
const die=()=>{dead=true;G.noise(.25,.3,300);G.over(score)};
G.add({id:'snake',sec:'solo',score:()=>score,u:[' 个',''],bg:'#c5cdbd',ink:'#1f1c19',name:['贪吃蛇','Snake'],line:['一笔墨，越画越长','One ink line, always growing'],
 how:['手指往哪滑，它就朝哪游；点一下，它会朝那里拐。吃到果子变长，别撞墙，也别撞到自己。','Swipe and it swims that way. Tap and it turns toward that spot. Eat the fruit to grow. Mind the walls and your own tail.'],
 cover:svg('#c5cdbd','<path d="M28 166V120q0-14 14-14h60q16 0 16-16V74q0-16-16-16H62q-14 0-14-14V34" fill="none" stroke="#1f1c19" stroke-width="17" stroke-linecap="round" stroke-linejoin="round"/><circle cx="45" cy="34" r="2" fill="#f3efe8"/><circle cx="52" cy="34" r="2" fill="#f3efe8"/><circle cx="118" cy="150" r="13" fill="#b4553f"/><path d="M118 138q2-8 9-10" stroke="#4d5f48" stroke-width="3" fill="none"/>'),
 init(){geo();hx=6.5;hy=M/2;ang=tgt=0;len=lenT=3.4;tr=[[hx,hy],[hx-len,hy]];score=0;dead=false;pop=null;st=null;put();if(G.state==='play')G.hud('<b>0</b>')},
 resize(){if(G.state==='ready'){geo();this.init()}else{const m=M;geo();M=m;S=Math.min(S,(G.H-12)/M);X0=(G.W-S*N)/2;Y0=(G.H-S*M)/2}},
 down(x,y){st=[x,y];mvd=false},
 move(x,y){if(!st)return;const dx=x-st[0],dy=y-st[1],l=Math.hypot(dx,dy);if(l>14){mvd=true;aim(Math.atan2(dy,dx));st=[x-dx/l*14,y-dy/l*14]}},
 up(x,y){if(st&&!mvd&&x===x)aim(Math.atan2((y-Y0)/S-hy,(x-X0)/S-hx));st=null},
 key(k){const d={ArrowUp:-Math.PI/2,ArrowDown:Math.PI/2,ArrowLeft:Math.PI,ArrowRight:0,w:-Math.PI/2,s:Math.PI/2,a:Math.PI,d:0}[k];if(d!==undefined)aim(d);return d!==undefined},
 update(dt){ph+=dt;if(pop&&(pop.a-=dt*2.6)<=0)pop=null;if(dead)return;
  const v=5.6+Math.min(5,score*.12),d=dA(ang,tgt),w=v/R*dt;ang+=Math.abs(d)<=w?d:(d<0?-w:w);
  hx+=Math.cos(ang)*v*dt;hy+=Math.sin(ang)*v*dt;tr.unshift([hx,hy]);if(len<lenT)len=Math.min(lenT,len+v*dt*.8);
  let a=0,hit=false;for(let i=1;i<tr.length;i++){const p=tr[i-1],q=tr[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(a+l>=len){const t=l?(len-a)/l:0;tr[i]=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];tr.length=i+1;break}a+=l;if(a>3.2&&Math.hypot(q[0]-hx,q[1]-hy)<LW*.78)hit=true}
  const m=LW/2-.06;if(hit||hx<m||hy<m||hx>N-m||hy>M-m)return die();
  if(Math.hypot(hx-food[0],hy-food[1])<.66){score++;lenT+=1.5;pop={x:food[0],y:food[1],a:1};G.note(score%8);G.hud(`<b>${score}</b>`);put()}},
 idle(dt){ph+=dt;if(pop&&(pop.a-=dt*2.6)<=0)pop=null},
 draw(c){c.fillStyle='#d8dfd1';c.fillRect(X0-4,Y0-4,S*N+8,S*M+8);c.fillStyle='rgba(60,80,55,.16)';for(let y=0;y<M;y++)for(let x=0;x<N;x++){c.beginPath();c.arc(X0+(x+.5)*S,Y0+(y+.5)*S,1.2,0,TAU);c.fill()}
  const f=1+Math.sin(ph*4)*.06,fx=X0+food[0]*S,fy=Y0+food[1]*S;c.fillStyle='#b4553f';c.beginPath();c.arc(fx,fy+1,S*.36*f,0,TAU);c.fill();c.strokeStyle='#4d5f48';c.lineWidth=2;c.beginPath();c.moveTo(fx,fy-S*.3);c.quadraticCurveTo(fx+1,fy-S*.55,fx+S*.25,fy-S*.6);c.stroke();
  if(pop){c.strokeStyle=`rgba(180,85,63,${pop.a*.7})`;c.lineWidth=2;c.beginPath();c.arc(X0+pop.x*S,Y0+pop.y*S,S*(.4+(1-pop.a)*.9),0,TAU);c.stroke()}
  /* 身子：前面一段等粗，尾巴那一段慢慢收细，像一笔收锋 */
  const P=tr.map(p=>[X0+p[0]*S,Y0+p[1]*S]),n=P.length,tp=Math.min(1.8,len*.45)*S,full=len*S-tp;c.strokeStyle='#1f1c19';c.lineCap=c.lineJoin='round';c.lineWidth=S*LW;c.beginPath();c.moveTo(...P[0]);let a=0,i=1;
  for(;i<n;i++){a+=Math.hypot(P[i][0]-P[i-1][0],P[i][1]-P[i-1][1]);if(a>full)break;c.lineTo(...P[i])}c.stroke();
  for(i=Math.max(1,i);i<n;i++){c.lineWidth=S*LW*(.26+.74*Math.sin(Math.max(0,Math.min(1,(len*S-a)/tp))*Math.PI/2));c.beginPath();c.moveTo(...P[i-1]);c.lineTo(...P[i]);c.stroke();if(i+1<n)a+=Math.hypot(P[i+1][0]-P[i][0],P[i+1][1]-P[i][1])}
  const ux=Math.cos(ang),uy=Math.sin(ang),h=P[0];c.fillStyle='#1f1c19';c.beginPath();c.arc(h[0],h[1],S*LW*.56,0,TAU);c.fill();
  c.fillStyle='#f3efe8';for(const s of[-1,1]){c.beginPath();c.arc(h[0]+ux*S*.1-uy*s*S*.17,h[1]+uy*S*.1+ux*s*S*.17,S*.085,0,TAU);c.fill()}},
 test:{state:()=>({x:hx,y:hy,ang,tgt,len,score,food,N,M,S,X0,Y0,dead})}
});
}

/* ───── 叠高 ───── */
{
let B,mv,ax,v,cam,camT,run,fall,k,ring,tint;const HH=24;
const col=i=>`${(18+i*5)%360} ${26+Math.sin(i*.5)*6}%`;
const pr=(x,y,z)=>[G.W/2+(x-y)*k,G.H*.62+(x+y)*k*.5-(z-cam)*k];
function box(c,b,i,al=1){const x0=b.x-b.w/2,x1=b.x+b.w/2,y0=b.y-b.d/2,y1=b.y+b.d/2,z=b.z,t=z+HH,poly=(l,pts)=>{c.fillStyle=`hsl(${col(i)} ${l}%)`;c.beginPath();pts.forEach(p=>c.lineTo(...pr(...p)));c.closePath();c.fill()};c.globalAlpha=al;const lo=z-(b.base?600:0);
 poly(48,[[x0,y1,t],[x1,y1,t],[x1,y1,lo],[x0,y1,lo]]);poly(37,[[x1,y0,t],[x1,y1,t],[x1,y1,lo],[x1,y0,lo]]);poly(69,[[x0,y0,t],[x1,y0,t],[x1,y1,t],[x0,y1,t]]);c.globalAlpha=1}
function spawn(){const p=B[B.length-1];ax=B.length%2?'x':'y';mv={x:p.x,y:p.y,w:p.w,d:p.d,z:p.z+HH};mv[ax]-=150;v=125+Math.min(150,B.length*4)}
G.add({id:'stack',sec:'solo',rank:{u:[' 层',' floors'],top:['总工程师','Chief engineer'],gap:(d,w)=>T(`再高 ${d} 层，就追上${w}。`,`${d} more ${d===1?'floor':'floors'} to catch ${w}.`)},score:()=>B.length-1,u:[' 层',' floors'],bg:'#dccbb9',ink:'#1f1c19',name:['叠高','Stack'],line:['对齐，再高一层','Line it up, one more floor'],
 how:['方块滑到正上方时点一下。对得越齐，留下的越多。','Tap when the block is right above the tower. The straighter you land it, the more you keep.'],
 cover:(()=>{let o='';const b=(x,y,w,h,q)=>`<path d="M${x} ${y}l${w} ${w/2}v${h}l${-w} ${-w/2}z" fill="hsl(${q} 28% 48%)"/><path d="M${x+w} ${y+w/2}l${w} ${-w/2}v${h}l${-w} ${w/2}z" fill="hsl(${q} 28% 37%)"/><path d="M${x} ${y}l${w} ${-w/2} ${w} ${w/2}-${w} ${w/2}z" fill="hsl(${q} 28% 69%)"/>`;[[34,150,46,60,18],[34,133,46,17,26],[38,116,42,17,36],[38,99,42,17,46],[44,82,38,17,56],[62,52,34,17,66]].forEach(a=>o+=b(...a));return svg('#e7d9c9',o)})(),
 stop(){G.$('#game').style.background=''},init(){tint=-1;k=Math.min(G.W,440)*.0027;B=[{x:0,y:0,w:100,d:100,z:0,base:1}];run=0;cam=camT=0;fall=[];ring=null;spawn();if(G.state==='play')G.hud('<b>0</b>')},resize(){k=Math.min(G.W,440)*.0027},
 down(){const p=B[B.length-1],s=ax==='x'?'w':'d',df=mv[ax]-p[ax],ad=Math.abs(df);if(ad>=p[s]){fall.push({...mv,vz:0,i:B.length});G.noise(.3,.25,260);const n=B.length-1;mv=null;return G.over(n,{unit:T(' 层',' floors')})}
  const i=B.length;if(ad<4.5){mv[ax]=p[ax];run++;ring={z:mv.z,a:1};G.note(run);if(run>=4&&mv[s]<100)mv[s]=Math.min(100,mv[s]+7)}else{run=0;const keep=p[s]-ad,cut={...mv,vz:0,i};cut[s]=ad;cut[ax]=p[ax]+Math.sign(df)*(p[s]/2+ad/2);fall.push(cut);mv[s]=keep;mv[ax]=p[ax]+df/2;G.tone(190+i*4,.14,.14,'triangle')}
  B.push(mv);camT=Math.max(0,(B.length-5)*HH);G.hud(`<b>${B.length-1}</b>`);spawn()},
 update(dt){mv[ax]+=v*dt;if(mv[ax]>150&&v>0||mv[ax]<-150&&v<0)v=-v;this.idle(dt)},
 idle(dt){cam+=(camT-cam)*Math.min(1,dt*6);fall.forEach(f=>{f.vz-=900*dt;f.z+=f.vz*dt});fall=fall.filter(f=>f.z>cam-500);if(ring&&(ring.a-=dt*2)<=0)ring=null},
 draw(c,W,H){const i=B.length,g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,`hsl(${(30+i*5)%360} 26% 88%)`);g.addColorStop(1,`hsl(${(10+i*5)%360} 26% 76%)`);c.fillStyle=g;c.fillRect(0,0,W,H);if(i!==tint){tint=i;G.$('#game').style.background=`hsl(${(30+i*5)%360} 26% 88%)`}fall.forEach(f=>f.z<B[B.length-1].z&&box(c,f,f.i,.9));B.forEach((b,j)=>j>B.length-26&&box(c,b,j));fall.forEach(f=>f.z>=B[B.length-1].z&&box(c,f,f.i));
  if(ring){const p=B[B.length-1],e=(1-ring.a)*16;c.strokeStyle=`rgba(255,252,244,${ring.a})`;c.lineWidth=3;c.beginPath();[[-1,-1],[1,-1],[1,1],[-1,1]].forEach(([a,b])=>c.lineTo(...pr(p.x+a*(p.w/2+e),p.y+b*(p.d/2+e),p.z+HH)));c.closePath();c.stroke()}if(mv&&G.state==='play')box(c,mv,B.length)},
 test:{state:()=>({off:mv?mv[ax]-B[B.length-1][ax]:null,n:B.length-1})}
});
}
})();
