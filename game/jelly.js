/* 小游戏 · 海月：水母落进瓶里，两只一样的碰到就合成更大的一只
   瓶子的宽永远是 100、高 112（自己的单位），屏幕多大都一样难 */
(function(){
"use strict";
const G=Game,T=G.T,R=Math.random,TAU=Math.PI*2,INK='#1b1c26',BONE='#efe5d1';
const WW=100,HH=112,TOP=25,LAST=10;
/* 从小到大十一种，都是真的水母。r 半径 */
const KIND=[
 {r:4.7,z:['灯塔水母','老了还能变回小时候'],e:['Immortal jelly','It can grow young again']},
 {r:6.2,z:['桃花水母','住在淡水里'],e:['Peach blossom jelly','It lives in fresh water']},
 {r:7.9,z:['水晶水母','会发出绿色的光'],e:['Crystal jelly','It glows green']},
 {r:9.7,z:['花笠水母','像戴了一顶花帽子'],e:['Flower hat jelly','Dressed for a garden party']},
 {r:11.7,z:['炮弹水母','圆滚滚的，游得很快'],e:['Cannonball jelly','Round, and quick for a jelly']},
 {r:13.9,z:['罗盘水母','伞上画着一只罗盘'],e:['Compass jelly','It wears a compass on its bell']},
 {r:16.3,z:['海月水母','头顶有四个小月亮'],e:['Moon jelly','Four little moons on top']},
 {r:18.8,z:['蛋黄水母','一颗会游泳的荷包蛋'],e:['Fried egg jelly','Sunny side up, and swimming']},
 {r:21.5,z:['皇冠水母','头上顶着小皇冠'],e:['Crown jelly','It was born with a crown']},
 {r:24.6,z:['黑海刺水母','伞能长到一米宽'],e:['Black sea nettle','Its bell can be a metre wide']},
 {r:28.2,z:['狮鬃水母','最大的水母，触手有三十多米'],e:['Lion’s mane jelly','The largest jelly, with tentacles over 30 metres long']}];
const nm=k=>T(KIND[k].z[0],KIND[k].e[0]),PTS=k=>(k+1)*(k+2)/2;

/* ───── 画水母：水母是先算好的图（半透明），泡泡和游动现画 ───── */
const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
const rad=(c,x,y,r0,X,Y,r,...q)=>{const g=c.createRadialGradient(x,y,r0,X,Y,r);q.forEach(([o,k])=>g.addColorStop(o,k));return g},disc=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
const soft=(c,x,y,rx,ry,h,a,ro=0)=>{c.save();c.translate(x,y);c.rotate(ro);c.scale(rx,ry);disc(c,0,0,1,rad(c,0,0,0,0,0,1,[0,rgba(h,a)],[.45,rgba(h,a*.6)],[1,rgba(h,0)]));c.restore()};
const SRC='jelly/',VER='?v=3',pic=[],swim=[];let sky=null;
const load=()=>{if(pic.length)return;KIND.forEach((q,k)=>{const i=new Image();i.src=SRC+k+'.webp'+VER;pic[k]=i})};
/* 让图游起来：一行一行错开，越靠下摆得越多；伞一张一合 */
function wave(k,t){const i=pic[k];if(!i||!i.complete||!i.naturalWidth)return null;const n=i.naturalWidth;let w=swim[k];if(!w){const v=document.createElement('canvas');v.width=v.height=n;w=swim[k]={v,c:v.getContext('2d'),t:-1}}if(w.t===t)return w.v;w.t=t;const c=w.c,st=n>200?2:1,p=t*1.5+k*1.7;c.clearRect(0,0,n,n);
 for(let y=0;y<n;y+=st){const u=y/n,d=Math.max(0,u-.34),a=Math.sin(p-u*3.4)*d*d*.16*n,m=1+.030*Math.sin(p*1.2-u*2.2)*(u<.62?1:.5),W=n*m;c.drawImage(i,0,y,n,st,(n-W)/2+a,y,W,st)}return w.v}
/* 泡泡：里面几乎是空的，只有一圈细细的亮边 */
function bubble1(c,r){disc(c,0,0,r,rad(c,0,0,r*.55,0,0,r,[0,'rgba(190,240,245,0)'],[.62,'rgba(190,240,245,.05)'],[.9,'rgba(200,244,248,.20)'],[1,'rgba(225,250,252,.42)']));
 const w=Math.max(.7,r*.018),g=c.createLinearGradient(-r*.7,-r*.7,r*.7,r*.7);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.42,'rgba(230,250,252,.22)');g.addColorStop(.7,'rgba(230,250,252,.18)');g.addColorStop(1,'rgba(240,253,255,.62)');c.strokeStyle=g;c.lineWidth=w;c.beginPath();c.arc(0,0,r-w/2,0,TAU);c.stroke();
 soft(c,-r*.52,-r*.62,r*.26,r*.10,'#ffffff',.6,-.72);soft(c,r*.56,r*.62,r*.22,r*.07,'#ffffff',.3,-.72)}
let orb=[],orbS=0;function sprites(s){load();if(Math.abs(s-orbS)<.01)return;orbS=s;const d=Math.min(2,devicePixelRatio||1);orb=KIND.map(q=>{const r=q.r*s*d,z=Math.ceil(r)+2,v=document.createElement('canvas');v.width=v.height=z*2;const c=v.getContext('2d');c.translate(z,z);bubble1(c,r);v.u=z/r;return v})}
/* o：t 时间，lean 歪多少，sq 压扁多少，hot 快满了 */
function jelly(c,k,x,y,r,o={}){const sq=o.sq||0,w=wave(k,o.t===undefined?0:clock);c.save();c.translate(x,y);c.scale(1+sq,1-sq);if(w){c.save();c.rotate(o.lean||0);c.drawImage(w,-r*.97,-r*.97,r*1.94,r*1.94);c.restore()}const v=orb[k];if(v)c.drawImage(v,-r*v.u,-r*v.u,r*2*v.u,r*2*v.u);else bubble1(c,r);if(o.hot)soft(c,0,0,r*1.05,r*1.05,'#ffb08a',.22*o.hot);c.restore()}

/* ───── 瓶子里的力学：圆和圆，圆和瓶壁 ───── */
let B,cur,next,aim,cool,queue,score,run,top,warn,ended,used,fx,bub,pops,note,tut,clock,acc,calm,tick,hold,uid,tm,S,X,Y,seen,dust,busy;
const pick=()=>{const w=[30,27,21,14,8];let n=R()*100;for(let i=0;i<5;i++)if((n-=w[i])<0)return i;return 0};
const body=(k,x,y)=>({id:++uid,k,x,y,vx:0,vy:0,r:KIND[k].r,g:1,age:0,sq:0,sv:0,a0:(R()-.5)*.9,ln:(R()-.5)*.9,hit:0});
function step(h){
 for(const b of B){b.age+=h;b.vy+=250*h;b.vx*=1-.5*h;b.vy*=1-.35*h;b.x+=b.vx*h;b.y+=b.vy*h;if(b.g<1){b.g=Math.min(1,b.g+h*7);b.r=KIND[b.k].r*(.72+.28*b.g)}}
 for(let n=0;n<4;n++){
  for(let i=0;i<B.length;i++){const a=B[i];for(let j=i+1;j<B.length;j++){const b=B[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r;if(dx>m||dx<-m||dy>m||dy<-m)continue;let d=Math.hypot(dx,dy);if(d>=m+(a.k===b.k?.35:0))continue;
    if(a.k===b.k&&!a.dead&&!b.dead&&a.age>.05&&b.age>.05){a.dead=b.dead=1;busy.push([a,b]);continue}
    if(d>=m)continue;if(d<.001)d=.001;const nx=dx/d,ny=dy/d,ma=1/(a.r*a.r),mb=1/(b.r*b.r),s=ma+mb,o=Math.max(0,m-d-.05)*.45/s;a.x-=nx*o*ma;a.y-=ny*o*ma;b.x+=nx*o*mb;b.y+=ny*o*mb;
    const rx=b.vx-a.vx,ry=b.vy-a.vy,vn=rx*nx+ry*ny;if(vn<0){const e=vn<-45?.12:0,J=-(1+e)*vn/s;a.vx-=J*nx*ma;a.vy-=J*ny*ma;b.vx+=J*nx*mb;b.vy+=J*ny*mb;const tx=-ny,ty=nx,vt=rx*tx+ry*ty,f=Math.max(-J*.1,Math.min(J*.1,-vt/s));a.vx-=f*tx*ma;a.vy-=f*ty*ma;b.vx+=f*tx*mb;b.vy+=f*ty*mb;if(n===0&&vn<-28){bump(a,-vn);bump(b,-vn)}}}}
  for(const b of B){if(b.x<b.r){b.x=b.r;if(b.vx<0)b.vx*=-.1}if(b.x>WW-b.r){b.x=WW-b.r;if(b.vx>0)b.vx*=-.1}if(b.y>HH-b.r){b.y=HH-b.r;if(b.vy>0){if(n===0&&b.vy>28)bump(b,b.vy);b.vy*=b.vy>45?-.12:0}b.vx*=.985}}}
 if(busy.length){const q=busy;busy=[];q.forEach(merge)}}
/* 水里的声音：主音落在 400 到 1100 赫兹，手机喇叭放得清楚；2800 以上滤掉，不刺耳 */
function blub(f0,f1,v,at=0,d=.16){if(!G.snd)return;const a=G.audio();if(!a)return;const t=a.currentTime+at,o=a.createOscillator(),g=a.createGain(),l=a.createBiquadFilter();l.type='lowpass';l.frequency.value=2800;o.type='sine';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0001,t+d);o.connect(l).connect(g).connect(a.destination);o.start(t);o.stop(t+d+.03)}
/* 水滴：一个清亮的主音，带一点点泛音，后面跟一声很轻的回响 */
function drip(f,v,at=0,d=.6){for(const[w,e]of[[0,1],[.13,.28]]){blub(f*.97,f,v*e,at+w,d);blub(f*2,f*2,v*.26*e,at+w,d*.45);blub(f*3,f*3,v*.07*e,at+w,d*.2)}}
/* 玻璃轻碰：脆 = 亮，而且收得快。不到二十毫秒落到一成多，只留一点点空气；几个音不成整数倍才像玻璃 */
function clink(f,v,at=0){if(!G.snd)return;const a=G.audio();if(!a)return;const t=a.currentTime+at;for(const[q,g,tail]of[[1,1,.24],[1.71,.42,.12],[.58,.3,.10],[2.63,.2,.06]]){const o=a.createOscillator(),n=a.createGain(),V=v*g;o.type='sine';o.frequency.value=f*q*(1+(R()-.5)*.012);n.gain.setValueAtTime(0,t);n.gain.linearRampToValueAtTime(V,t+.0012);n.gain.exponentialRampToValueAtTime(V*.13,t+.017);n.gain.exponentialRampToValueAtTime(.00005,t+.017+tail);o.connect(n).connect(a.destination);o.start(t);o.stop(t+.06+tail)}G.noise(.006,v*.5,3400,at)}
/* 小的亮、大的沉一点 */
const ring=b=>1250+9200/(b.r+1.2);
let thud=0;
function bump(b,v){b.sv+=Math.min(3.2,v*.02);const first=!b.hit;b.hit=1;if(calm||clock-thud<.06||!first&&(v<46||clock-(b.snd||0)<.18))return;thud=b.snd=clock;clink(ring(b)*(.96+R()*.08),Math.min(.24,.08+v*.0014)*(first?1:.6))}
/* 两只变一只 */
function merge([a,b]){B=B.filter(q=>q!==a&&q!==b);const k=a.k,x=(a.x+b.x)/2,y=(a.y+b.y)/2;run++;let gain=PTS(k+1);
 if(k===LAST){gain=200;if(!calm){pops.push({x,y,a:2.4,t:T('两只狮鬃回大海了 +200','Back to the open sea +200')});for(let i=0;i<40;i++)bubble(x,y,KIND[k].r)}}
 else{const n=body(k+1,x,y);n.vx=(a.vx+b.vx)/2;n.vy=(a.vy+b.vy)/2-10;n.g=0;n.r=KIND[k+1].r*.72;n.sv=-3.4;n.hit=1;n.age=.02;n.x=Math.max(n.r,Math.min(WW-n.r,n.x));B.push(n);
  if(k+1>top){top=k+1;if(!calm&&!(seen&1<<top)){seen|=1<<top;G.store.set('jelly_seen',seen);note={k:top,a:3.4}}}}
 if(run>1)gain+=PTS(k)*(run-1);score+=gain;if(calm)return;
 fx.push({x,y,r:KIND[Math.min(LAST,k+1)].r,k:Math.min(LAST,k+1),a:1});for(let i=0;i<5+k*2;i++)bubble(x,y,KIND[k].r);if(run>1||k>3)pops.push({x,y,a:1.25,t:'+'+gain+(run>1?'  ×'+run:'')});
 /* 越大的声音越低越厚，连着合就一路往上走 */
 const P=[0,2,4,7,9,12,14],f=440*2**(P[Math.min(6,run-1+(LAST-k)%4)]/12);clink(1500+R()*260,.2,0);blub(f*.9,f*1.9,.15,0,.045);drip(f,.12,.04,.55+k*.04);drip(f*1.5,.06,.12,.5+k*.04);if(k>4)blub(220,196,.10,.02,.5);
 try{navigator.vibrate&&navigator.vibrate(k>5?[18,30,28]:12)}catch(e){}
 if(tut===2){tut=0;G.store.set('jelly_tut','1')}hud()}
const bubble=(x,y,r)=>{if(bub.length<90){const a=R()*TAU,d=r*(.4+R()*.7);bub.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,r:.4+R()*1.3,v:9+R()*22,p:R()*6,a:.6+R()*.7})}};
/* 页面上的小图标：一颗小泡泡 */
const face=(k,z,on=1)=>`<i style="display:inline-block;width:${z};aspect-ratio:1;border-radius:50%;flex:none;${on?`background:url(${SRC}${k}.webp${VER}) center/94% no-repeat,radial-gradient(circle at 50% 35%,#3b9aac,#14506a);box-shadow:inset 0 0 5px rgba(225,250,252,.75)`:'background:#dcd6cb'}" role="img" aria-label="${on?nm(k):''}"></i>`;
function hud(){if(calm)return;G.hud(`<b>${score}</b><span style="display:inline-flex;align-items:center;align-self:center"><small style="margin:0 8px 0 0">${T('下一只','Next')}</small>${face(next,'34px')}</span>`)}
const inr=x=>{const r=KIND[cur].r;return Math.max(r,Math.min(WW-r,x))};
function drop(){if(ended||cur<0)return;if(cool>0){queue=true;return}queue=false;const b=body(cur,inr(aim)+(R()-.5)*.02,-TOP+13);b.vy=20;B.push(b);run=0;cur=next;next=pick();cool=.5;if(tut===1)tut=2;if(!calm){clink(2900,.06);hud()}}
/* 堆过瓶口：停在线上两秒多才算，路过不算 */
function watch(dt){let over=false;for(const b of B){b.up=b.age>.9&&b.y-b.r<0;if(b.up)over=true}
 if(over){warn+=dt;if(!calm&&warn>.35&&(tick-=dt)<=0){tick=.42;blub(392,370,.09,0,.16)}}else{warn=Math.max(0,warn-dt*2);tick=0}
 if(warn>2.4)lose()}
function lose(){if(ended)return;ended=true;if(calm)return;drip(392,.10,0,.6);drip(294,.10,.16,.8);const me=G.cur,go=used?null:{label:T('放走小水母，接着玩','Let the small ones go, play on'),go:more};G.mark();
 const t=top<LAST?T(`合到了${nm(top)}，再大一只是${nm(top+1)}`,`You reached the ${nm(top)}. Next up is the ${nm(top+1)}`):T('十一种水母都合齐了','You made all eleven');
 tm=setTimeout(()=>{if(G.cur===me)G.over(score,{unit:T(' 分',''),title:go?T('瓶子满了，还有一次机会','The jar is full. One more chance'):undefined,text:t,retry:go||undefined,wait:350})},500)}
/* 续命：小的和冒出来的游走，瓶子空出一截 */
function more(){used=true;ended=false;warn=0;queue=false;cool=.5;const out=B.filter(b=>b.k<3||b.y-b.r<HH*.22);out.forEach(b=>{for(let i=0;i<5;i++)bubble(b.x,b.y,b.r);fx.push({x:b.x,y:b.y,r:b.r,k:b.k,a:1,go:1})});B=B.filter(b=>!out.includes(b));drip(440,.09,0,.5);drip(587,.09,.12,.5);drip(660,.08,.24,.7);hud()}
function reset(){clearTimeout(tm);B=[];busy=[];fx=[];bub=[];pops=[];note=null;uid=0;score=run=warn=tick=acc=clock=cool=0;top=0;aim=50;queue=ended=used=hold=false;seen=(+G.store.get('jelly_seen',0)||0)|1;tut=G.store.get('jelly_tut','')?0:1;cur=tut?0:pick();next=tut?0:pick();dust=Array.from({length:34},()=>({x:R(),y:R(),r:.5+R()*1.3,v:.004+R()*.012,p:R()*6}))}
const SH=44;/* 下面那排图鉴占的高 */
const geo=()=>{S=Math.min((G.W-26)/WW,(G.H-SH-16)/(HH+TOP),5.2);X=(G.W-WW*S)/2;Y=6+TOP*S+Math.max(0,(G.H-SH-16-(HH+TOP)*S)*.5);sprites(S)};

/* ───── 画面 ───── */
function sea(c,W,H){dust.forEach(d=>{const y=((d.y-clock*d.v)%1+1)%1,a=.10+.22*Math.abs(Math.sin(clock*.5+d.p));soft(c,d.x*W+Math.sin(clock*.35+d.p)*9,y*H,d.r*2.4,d.r*2.4,'#dffaf8',a)})}
const box=(c,g=0)=>{const x=X-3-g,y=Y-S*3,w=WW*S+6+g*2,h=HH*S+S*3+3+g,r=S*8+g;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h-r);c.arcTo(x,y+h,x+r,y+h,r);c.lineTo(x+w-r,y+h);c.arcTo(x+w,y+h,x+w,y+h-r,r);c.lineTo(x+w,y)};
function jar(c){const x=X-3,w=WW*S+6,g=c.createLinearGradient(x,0,x+w,0);g.addColorStop(0,'rgba(200,244,246,.20)');g.addColorStop(.07,'rgba(200,244,246,.05)');g.addColorStop(.5,'rgba(200,244,246,.02)');g.addColorStop(.93,'rgba(200,244,246,.05)');g.addColorStop(1,'rgba(200,244,246,.17)');box(c);c.fillStyle=g;c.fill();soft(c,X+WW*S/2,Y+HH*S+2,WW*S*.56,S*5,'#c8f4f2',.22)}
/* 瓶子：淡淡的一圈，不抢水母 */
function glass(c){const g=c.createLinearGradient(0,Y-S*3,0,Y+HH*S);g.addColorStop(0,'rgba(214,247,248,.5)');g.addColorStop(.5,'rgba(214,247,248,.2)');g.addColorStop(1,'rgba(214,247,248,.46)');c.lineCap='round';box(c);c.strokeStyle=g;c.lineWidth=1.4;c.stroke();const x=X-3,w=WW*S+6,y=Y-S*3;c.strokeStyle='rgba(214,247,248,.34)';c.lineWidth=1.2;c.beginPath();c.ellipse(x+w/2,y,w/2,S*1.7,0,0,TAU);c.stroke()}
const say=(c,t,x,y,s=15.5,al=1)=>{c.font=`${s}px "Noto Serif SC","Songti SC",serif`;c.textAlign='center';c.textBaseline='middle';c.globalAlpha=al;c.shadowColor='rgba(10,28,40,.9)';c.shadowBlur=14;c.fillStyle='#fffaf0';c.fillText(t,x,y);c.fillText(t,x,y);c.shadowBlur=0;c.globalAlpha=1};
function chain(c,W,H){const w=Math.min(34,(W-20)/11),x0=W/2-w*5.5,y=H-SH/2-2;c.strokeStyle='rgba(214,247,248,.28)';c.lineWidth=1;c.beginPath();c.moveTo(x0+w*.5,y);c.lineTo(x0+w*10.5,y);c.stroke();for(let k=0;k<=LAST;k++){const x=x0+w*(k+.5),r=w*(.25+.019*k);if(k===top)soft(c,x,y,w*.8,w*.8,'#e6fffb',.5);c.globalAlpha=k<=top?1:.42;jelly(c,k,x,y,r);c.globalAlpha=1}}
/* 开始前：几只大水母在海里慢慢游 */
const SHOW=[[10,.5,.24,.2],[6,.19,.13,.115],[8,.82,.12,.105],[3,.15,.36,.066],[5,.85,.37,.08],[1,.35,.06,.04],[2,.67,.05,.045],[0,.3,.45,.032],[4,.69,.455,.05]];
function poster(c,W,H){const q=G.$('.sheet'),V=q?Math.max(120,q.offsetTop):H*.5,u=Math.min(W,V*1.5,460);sea(c,W,H);SHOW.forEach(([k,x,y,r],i)=>{const t=clock+i*2.3,p=Math.sin(t*1.1);jelly(c,k,W/2+(x-.5)*Math.min(W,520)+Math.sin(t*.35)*7,y*V*2+p*6+6,r*u,{t,lean:Math.sin(t*.4)*.16+(i%2?.2:-.15),sq:p*.012})})}

G.add({id:'jelly',sec:'solo',score:()=>score,u:[' 分',''],bg:'#1c6a80',ink:'#f3fbfa',name:['海月','Moon Jelly'],line:['一样的水母碰一碰，合成更大的','Two the same make a bigger one'],
 how:['左右拖，松手，水母就落进瓶里。两只一样的碰到，会合成更大的。堆过瓶口就结束。','Slide to aim, let go to drop. When two of the same jelly touch, they become a bigger one. If they pile up past the rim, the round ends.'],
 info(){let n=0;const h=KIND.map((q,k)=>{const on=seen&1<<k;if(on)n++;return face(k,'7.6%',on)}).join('');return`<div style="display:flex;justify-content:center;gap:1.3%;margin:14px auto 0;max-width:420px">${h}</div><p style="font-size:13.5px">${T(`见过 ${n} 种，一共 11 种`,`${n} of 11 kinds seen`)}</p>`},
 init(){if(G.$)G.$('#game').style.background=`#14506a url(${SRC}sea.webp${VER}) center/100% 100% no-repeat`;reset();geo();if(G.state==='play')hud()},resize:geo,stop(){clearTimeout(tm);G.$('#game').style.background=''},hide(){hold=false},
 down(x){if(ended)return;hold=true;aim=(x-X)/S},move(x){if(!ended&&hold)aim=(x-X)/S},up(x){if(ended||!hold)return;hold=false;aim=(x-X)/S;drop()},
 key(k){if(k==='ArrowLeft'||k==='ArrowRight'){aim=inr(inr(aim)+(k==='ArrowLeft'?-4:4));return true}if(k===' '||k==='ArrowDown'||k==='Enter'){drop();return true}},
 update(dt){this.idle(dt);if(ended)return;if(cool>0&&(cool-=dt)<=0&&queue)drop();acc+=dt;while(acc>=1/240){step(1/240);acc-=1/240}watch(dt)},
 idle(dt){clock+=dt;for(const b of B){b.sv+=(-b.sq*190-b.sv*11)*dt;b.sq=Math.max(-.2,Math.min(.2,b.sq+b.sv*dt));b.ln+=(b.vx/b.r*.55+(b.a0-b.ln)*.9)*dt}
  bub.forEach(b=>{b.y-=b.v*dt;b.x+=Math.sin(clock*5+b.p)*5*dt;b.a-=dt*.75});bub=bub.filter(b=>b.a>0);fx.forEach(f=>f.a-=dt*(f.go?1.1:2.3));fx=fx.filter(f=>f.a>0);pops.forEach(p=>p.a-=dt);pops=pops.filter(p=>p.a>0);if(note&&(note.a-=dt)<=0)note=null},
 draw(c,W,H){if(G.state==='ready'){poster(c,W,H);return}sea(c,W,H);const v=G.$('#vs');chain(c,W,H);jar(c);const px=x=>X+x*S,py=y=>Y+y*S;
  /* 瞄准 */
  if(!ended&&cur>=0){const r=KIND[cur].r,x=inr(aim),g=cool>0?1-cool/.5:1;let hit=HH;for(const b of B){const d=Math.abs(b.x-x),m=r+b.r;if(d<m){const y=b.y-Math.sqrt(m*m-d*d)+r;if(y<hit)hit=y}}c.strokeStyle='rgba(239,229,209,.4)';c.lineWidth=1.5;c.setLineDash([3,7]);c.beginPath();c.moveTo(px(x),py(-TOP+13+r));c.lineTo(px(x),py(Math.max(0,hit)));c.stroke();c.setLineDash([]);
   jelly(c,cur,px(x),py(-TOP+13)+Math.sin(clock*2.4)*2,r*S*(.4+.6*g),{t:clock,lean:Math.sin(clock*1.3)*.08})}
  /* 瓶口那条线：快满了才亮 */
  const hi=B.reduce((m,b)=>b.age>.9?Math.min(m,b.y-b.r):m,HH),near=Math.max(0,Math.min(1,1-hi/24));if(near>0){const al=warn>.2?.55+.35*Math.sin(clock*9):near*.4;soft(c,X+WW*S/2,py(0),WW*S*.62,9,'#ffb48c',al);soft(c,X+WW*S/2,py(0),WW*S*.56,2.2,'#fff0dc',al)}
  [...B].sort((a,b)=>a.r-b.r).forEach(b=>{jelly(c,b.k,px(b.x),py(b.y),b.r*S,{t:1,lean:b.ln,sq:b.sq,hot:b.up?Math.min(1,warn):0});
   if(tut===2&&b.k===cur){c.strokeStyle='#f3cd84';c.lineWidth=2.5;c.globalAlpha=.6+.4*Math.sin(clock*6);c.beginPath();c.arc(px(b.x),py(b.y),b.r*S+7,0,TAU);c.stroke();c.globalAlpha=1}});
  fx.forEach(f=>{const e=1-f.a;if(f.go){c.globalAlpha=f.a;jelly(c,f.k,px(f.x)+Math.sin(e*6+f.x)*12,py(f.y)-e*e*H*.6,f.r*S,{t:1});c.globalAlpha=1;return}const r=f.r*S;soft(c,px(f.x),py(f.y),r*(1.1+e*.9),r*(1.1+e*.9),'#d8fbff',f.a*.75);for(let i=0;i<12;i++){const t=i*TAU/12+f.x,l=r*(.8+e*(.7+(i%3)*.22)),z=(1.6+(i%3))*f.a*1.7;soft(c,px(f.x)+Math.cos(t)*l,py(f.y)+Math.sin(t)*l,z*1.6,z*1.6,'#ffffff',f.a)}});
  bub.forEach(b=>{const r=b.r*S*.8,x=px(b.x),y=py(b.y),a=Math.min(.85,b.a);disc(c,x,y,r,rad(c,x-r*.2,y-r*.2,0,x,y,r,[0,'rgba(255,255,255,.04)'],[.7,`rgba(220,248,246,${a*.18})`],[1,`rgba(255,255,255,${a*.8})`]));disc(c,x-r*.35,y-r*.38,r*.2,`rgba(255,255,255,${a})`)});glass(c);
  pops.forEach(p=>{const t=p.t,al=Math.min(1,p.a);c.font='34px "Cormorant Garamond","Noto Serif SC",serif';const w=c.measureText(t).width/2+12,x=Math.max(w,Math.min(W-w,px(p.x))),y=Math.max(18,py(p.y)-(1.25-p.a)*30);c.globalAlpha=al;c.textAlign='center';c.textBaseline='middle';c.shadowColor='rgba(10,28,40,.9)';c.shadowBlur=14;c.fillStyle='#fffaf0';c.fillText(t,x,y);c.fillText(t,x,y);c.shadowBlur=0;c.globalAlpha=1});
  /* 第一次见到的水母：报一下名字 */
  if(note&&!tut){const q=KIND[note.k],a=Math.min(1,note.a,(3.4-note.a)*5),y=py(HH*.2);const t1=nm(note.k),t2=T(q.z[1],q.e[1]);let s2=14;c.font=`${s2}px "Noto Serif SC","Songti SC",serif`;const mw=WW*S-24,w2=c.measureText(t2).width;if(w2>mw)s2=s2*mw/w2;say(c,t1,W/2,y,21,a);say(c,t2,W/2,y+26,s2,a)}
  if(tut&&!ended){const y=py(HH*.36),b=T('松手，它就落下去','Let go and it drops');if(tut===1){say(c,T('按住，左右拖','Press and slide to aim'),W/2,y,18);say(c,b,W/2,y+30,16,.9);const x=px(inr(aim))+Math.sin(clock*2)*26,yy=py(-TOP+13)+KIND[cur].r*S+22;c.strokeStyle='#f3cd84';c.lineWidth=2;c.beginPath();c.arc(x,yy,9+Math.sin(clock*4)*2,0,TAU);c.stroke()}else{say(c,T('再来一只一样的','Here comes another one'),W/2,y,18);say(c,T('对准亮圈放下去，它们会合成一只','Drop it on the glowing one and they merge'),W/2,y+30,W<380?13.5:15,.9)}}},
 test:{KIND,jelly,state:()=>({B:B.map(b=>({k:b.k,x:b.x,y:b.y,r:b.r,vx:b.vx,vy:b.vy,age:b.age})),cur,next,score,top,warn,ended,used,tut,cool,S,X,Y,WW,HH}),
  /* 不画画面，快进着玩一局：pick(state) 返回往哪儿放 */
  sim(fn,max=900){reset();calm=true;used=true;cur=pick();next=pick();let n=0;while(!ended&&n<max){aim=fn({B,cur,next});cool=0;drop();n++;for(let i=0;i<132&&!ended;i++){step(1/240);if(i%4===0)watch(1/60)}}const o={score,top,n,left:B.length,bad:B.some(b=>!(b.x>=0&&b.x<=WW&&b.y<=HH&&b.y>-60))};calm=false;reset();return o},
  put(list){B=list.map(([k,x,y])=>{const b=body(k,x,y);b.hit=1;b.age=1;top=Math.max(top,k);return b});tut=0},force(a,b){cur=a;next=b;hud()}}
});
})();
