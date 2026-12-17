/* 小游戏 · 海月：水母落进瓶里，两只一样的碰到就合成更大的一只
   瓶子的宽永远是 100、高 112（自己的单位），屏幕多大都一样难 */
(function(){
"use strict";
const G=Game,T=G.T,R=Math.random,TAU=Math.PI*2,INK='#1b1c26',BONE='#efe5d1';
const WW=100,HH=112,TOP=25,LAST=10;
/* 从小到大十一种，都是真的水母。r 半径；a 亮处 b 暗处 l 纹路；n 裙边的瓣数；s 触手根数；m 口腕条数 */
const KIND=[
 {r:4.7,a:'#f8e6da',b:'#e2a48e',l:'#bd5238',n:6,s:9,m:0,z:['灯塔水母','老了还能变回小时候'],e:['Immortal jelly','It can grow young again']},
 {r:6.2,a:'#fbe3dc',b:'#df9a9a',l:'#b9606a',n:7,s:11,m:0,z:['桃花水母','住在淡水里'],e:['Peach blossom jelly','It lives in fresh water']},
 {r:7.9,a:'#e6f5ea',b:'#7fb5a0',l:'#3f7d6c',n:8,s:13,m:0,z:['水晶水母','会发出绿色的光'],e:['Crystal jelly','It glows green']},
 {r:9.7,a:'#f9dc98',b:'#d99a3e',l:'#8a4a2c',n:9,s:9,m:2,z:['花笠水母','像戴了一顶花帽子'],e:['Flower hat jelly','Dressed for a garden party']},
 {r:11.7,a:'#d9a67e',b:'#8f4f38',l:'#4f2522',n:10,s:0,m:5,z:['炮弹水母','圆滚滚的，游得很快'],e:['Cannonball jelly','Round, and quick for a jelly']},
 {r:13.9,a:'#f7ecd2',b:'#d8b98a',l:'#9c4a30',n:10,s:9,m:3,z:['罗盘水母','伞上画着一只罗盘'],e:['Compass jelly','It wears a compass on its bell']},
 {r:16.3,a:'#e8eef6',b:'#8fa3c2',l:'#4d6288',n:12,s:22,m:3,z:['海月水母','头顶有四个小月亮'],e:['Moon jelly','Four little moons on top']},
 {r:18.8,a:'#fff6e0',b:'#e6cf9e',l:'#c07a2c',n:13,s:0,m:7,z:['蛋黄水母','一颗会游泳的荷包蛋'],e:['Fried egg jelly','Sunny side up, and swimming']},
 {r:21.5,a:'#9cc4c4',b:'#2f6670',l:'#173c47',n:13,s:9,m:5,z:['皇冠水母','头上顶着小皇冠'],e:['Crown jelly','It was born with a crown']},
 {r:24.6,a:'#b4504c',b:'#571d2a',l:'#2c0f1a',n:14,s:13,m:4,z:['黑海刺水母','伞能长到一米宽'],e:['Black sea nettle','Its bell can be a metre wide']},
 {r:28.2,a:'#f7bd86',b:'#c25a37',l:'#742a26',n:16,s:34,m:6,z:['狮鬃水母','最大的水母，触手有三十多米'],e:['Lion’s mane jelly','The largest jelly, with tentacles over 30 metres long']}];
const nm=k=>T(KIND[k].z[0],KIND[k].e[0]),PTS=k=>(k+1)*(k+2)/2;

/* ───── 画水母：伞画一次存起来，触手和眼睛每一帧现画 ───── */
const rng=s=>()=>(s=s*16807%2147483647)/2147483647,EDGE=.34;
/* 伞：贴着圆的上半边，底下一圈波浪裙边 */
function bell(n){const p=new Path2D(),a=Math.asin(EDGE),x=Math.cos(a)*.97;p.arc(0,0,.97,Math.PI-a,TAU+a);const w=2*x/n;for(let i=0;i<n;i++){const q=x-i*w,u=1-Math.abs((q-w/2)/x);p.quadraticCurveTo(q-w/2,EDGE+.1+.13*u,q-w,EDGE+.035*Math.sin((i+1)/n*Math.PI))}p.closePath();return p}
const SHAPE=KIND.map(q=>bell(q.n));
function cap(c,k){const q=KIND[k],p=SHAPE[k],r=rng(k*97+11);
 if(k===8)for(let i=0;i<7;i++){const a=-Math.PI/2+(i-3)*.2,l=i%2?.84:.97;c.fillStyle=q.a;c.beginPath();c.moveTo(Math.cos(a-.09)*.7,Math.sin(a-.09)*.7);c.lineTo(Math.cos(a)*l,Math.sin(a)*l);c.lineTo(Math.cos(a+.09)*.7,Math.sin(a+.09)*.7);c.fill()}
 c.save();if(k===8){c.translate(0,.04);c.scale(1,.9)}
 const g=c.createRadialGradient(-.25,-.5,.05,0,-.05,1.12);g.addColorStop(0,q.a);g.addColorStop(.5,q.a);g.addColorStop(1,q.b);c.fillStyle=g;c.fill(p);c.save();c.clip(p);
 /* 一根根细线从头顶散到裙边 */
 const rib=(n,k2,w,al)=>{c.strokeStyle=k2;c.lineWidth=w;c.globalAlpha=al;for(let i=0;i<=n;i++){const u=i/n*2-1;c.beginPath();c.moveTo(u*.1,-.97);c.quadraticCurveTo(u*1.18,-.72,u*.98,.5);c.stroke()}c.globalAlpha=1};
 const dot=(x,y,s,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,s,0,TAU);c.fill()};
 if(k!==5&&k!==9)rib(Math.min(26,8+k*2),q.l,.012,.3);
 if(k===0){dot(0,-.45,.25,'rgba(189,82,56,.85)');dot(-.07,-.52,.08,'rgba(255,232,214,.6)')}
 if(k===1)for(let i=0;i<5;i++){const a=i*TAU/5-Math.PI/2;c.save();c.translate(Math.cos(a)*.17,-.5+Math.sin(a)*.14);c.rotate(a);c.fillStyle='rgba(193,96,110,.62)';c.beginPath();c.ellipse(0,0,.14,.085,0,0,TAU);c.fill();c.restore()}
 if(k===2){c.strokeStyle='rgba(255,255,255,.75)';c.lineWidth=.03;for(const s of[.2,.36]){c.beginPath();for(let i=0;i<=6;i++)c.lineTo(Math.cos(i*TAU/6)*s,-.5+Math.sin(i*TAU/6)*s*.72);c.stroke()}}
 if(k===3){rib(9,'#b4553f',.045,.75);for(let i=0;i<13;i++)dot((r()*2-1)*.72,-.82+r()*.55,.045,i%2?'#fff1cf':'#7d9471')}
 if(k===4){c.strokeStyle=q.l;c.globalAlpha=.75;c.lineWidth=.17;c.beginPath();c.ellipse(0,.02,1.02,.42,0,0,Math.PI);c.stroke();c.globalAlpha=1;for(let i=0;i<26;i++)dot((r()*2-1)*.8,-.85+r()*.62,.022+r()*.02,'rgba(255,236,206,.55)')}
 if(k===5){for(let i=0;i<9;i++){const u=(i-4)/4;c.fillStyle='rgba(156,74,48,.82)';c.beginPath();c.moveTo(u*.2,-.74);c.quadraticCurveTo(u*1.05,-.6,u*.98-.075,.5);c.lineTo(u*.98+.075,.5);c.quadraticCurveTo(u*1.12+.02,-.6,u*.2,-.74);c.fill()}dot(0,-.82,.13,'#9c4a30')}
 if(k===6)for(const[x,y,a]of[[0,-.75,0],[.24,-.52,Math.PI/2],[0,-.3,Math.PI],[-.24,-.52,-Math.PI/2]]){c.save();c.translate(x,y);c.rotate(a);c.fillStyle='rgba(255,255,255,.55)';c.strokeStyle='rgba(77,98,136,.8)';c.lineWidth=.04;c.beginPath();c.arc(0,.02,.1,Math.PI*.92,Math.PI*2.08);c.stroke();c.fill();c.restore()}
 if(k===7){c.fillStyle='rgba(192,122,44,.25)';c.beginPath();c.ellipse(0,-.47,.53,.4,0,0,TAU);c.fill();const y=c.createRadialGradient(-.14,-.62,.02,0,-.48,.5);y.addColorStop(0,'#fbd98a');y.addColorStop(.6,'#e5a83e');y.addColorStop(1,'#cf8430');c.fillStyle=y;c.beginPath();c.ellipse(0,-.5,.47,.35,0,0,TAU);c.fill()}
 if(k===8){for(let i=0;i<24;i++)dot((r()*2-1)*.85,-.75+r()*.9,.016+r()*.022,'rgba(239,229,209,.6)');c.strokeStyle='#dca850';c.lineWidth=.04;c.beginPath();c.ellipse(0,-.62,.56,.2,0,0,TAU);c.stroke()}
 if(k===9){rib(18,'#f0b79a',.014,.42);c.strokeStyle='rgba(224,138,102,.5)';c.lineWidth=.02;for(let i=0;i<5;i++){c.beginPath();c.ellipse(0,-1.05+i*.02,.2+i*.2,.16+i*.17,0,0,Math.PI);c.stroke()}}
 if(k===10){for(let i=0;i<8;i++){const u=(i-3.5)/3.5;c.fillStyle='rgba(116,42,38,.4)';c.beginPath();c.moveTo(u*.14,-.8);c.quadraticCurveTo(u*1.2,-.5,u*.9-.04,.5);c.lineTo(u*.9+.04,.5);c.quadraticCurveTo(u*1.02,-.5,u*.14,-.8);c.fill()}c.strokeStyle='#fbe3bd';c.lineWidth=.02;for(let i=0;i<4;i++){c.globalAlpha=.6-i*.1;c.beginPath();c.ellipse(0,-.66,.15+i*.11,.1+i*.075,0,0,TAU);c.stroke()}c.globalAlpha=1}
 /* 头顶一弯光 */
 c.restore();c.strokeStyle='rgba(255,252,240,.8)';c.lineCap='round';c.lineWidth=.055;c.beginPath();c.arc(0,0,.82,-Math.PI*.86,-Math.PI*.66);c.stroke();c.beginPath();c.arc(0,0,.82,-Math.PI*.61,-Math.PI*.585);c.stroke();
 c.strokeStyle=k>8?'rgba(247,189,134,.55)':'rgba(255,250,236,.62)';c.lineWidth=.026;c.stroke(p);c.restore()}
let pix=[],pixS=0;
function sprites(s){if(Math.abs(s-pixS)<.01)return;pixS=s;const d=Math.min(2,devicePixelRatio||1);pix=KIND.map((q,k)=>{const z=Math.ceil(q.r*s*d)+2,v=document.createElement('canvas');v.width=v.height=z*2;const c=v.getContext('2d');c.translate(z,z);c.scale(q.r*s*d,q.r*s*d);cap(c,k);v.u=z/(q.r*s*d);return v})}
/* o：t 时间相位，lean 歪头，sq 压扁多少，mood 1 开心 2 害怕，look 眼睛看哪边 */
function jelly(c,k,x,y,r,o={}){const q=KIND[k],t=o.t||0,sq=o.sq||0,br=Math.sin(t*2.1)*.018;c.save();c.translate(x,y);c.rotate(o.lean||0);c.scale(r*(1+sq+br),r*(1-sq-br));c.lineCap='round';
 const sway=(u,d)=>Math.sin(t*2.3+u*3.1+d*2.4)*.055*d-(o.lean||0)*.35*d;
 c.fillStyle=q.b;c.globalAlpha=.16;c.beginPath();c.arc(0,0,.97,0,TAU);c.fill();c.globalAlpha=1;
 /* 细触手 */
 c.strokeStyle=k===3?'#e08a66':q.a;c.lineWidth=k===10?.03:Math.max(.022,.8/r);c.globalAlpha=k===10?.75:.62;c.beginPath();for(let i=0;i<q.s;i++){const u=q.s>1?i/(q.s-1)*2-1:0,e=Math.sqrt(Math.max(.05,.93-u*u*.62))*(i%2?.97:.82),x0=u*.8;c.moveTo(x0,EDGE+.02);c.quadraticCurveTo(x0+sway(u,.6)*1.5,(EDGE+e)/2,u*.66+sway(u,1)*1.6,e)}c.stroke();
 /* 口腕：一层层荷叶边 */
 for(let i=0;i<q.m;i++){const u=q.m>1?i/(q.m-1)*2-1:0,x0=u*(k===7||k===4?.62:.34),e=.93-u*u*.22;for(const[w,s,al]of[[k===4?.12:.1,q.b,.9],[k===4?.055:.045,q.a,.9]]){c.fillStyle=s;c.globalAlpha=al;c.beginPath();const pt=(j,d2)=>{const d=j/8,z=w*(1-.72*d)*(k>7?.85:1)*(1+.22*Math.sin(d*17+i));c.lineTo(x0+sway(u,d)*1.5+Math.sin(d*5+i*2+t*1.3)*.045*d+d2*z,EDGE-.05+(e-EDGE+.02)*d)};for(let j=0;j<=8;j++)pt(j,-1);for(let j=8;j>=0;j--)pt(j,1);c.fill()}if(k===7){c.fillStyle=i%2?'#8d9bb5':'#e5a83e';c.globalAlpha=1;c.beginPath();c.arc(x0+sway(u,1)*1.5+Math.sin(5+i*2+t*1.3)*.045,e,.055,0,TAU);c.fill()}}
 if(k===3){for(let i=0;i<9;i++){const u=i/8*2-1,e=Math.sqrt(.93-u*u*.62)*(i%2?.97:.82);c.fillStyle=i%2?'#bd5238':'#9ab58c';c.globalAlpha=1;c.beginPath();c.arc(u*.66+sway(u,1)*1.6,e,.055,0,TAU);c.fill()}}
 c.globalAlpha=1;const v=pix[k];if(v)c.drawImage(v,-v.u,-v.u,v.u*2,v.u*2);else cap(c,k);
 /* 脸 */
 const dk=k===9,ey=k===7?.1:.04,gap=k<3?.27:.23,s=k<2?.095:k<4?.082:.066,bl=Math.sin(t*.9+k*1.7)>.985,lk=o.look||0;c.fillStyle=c.strokeStyle=dk?'#fbe6cf':INK;c.lineWidth=.045;
 for(const d of[-1,1]){const x1=d*gap+lk*.05;if(o.mood===1||bl){c.beginPath();c.arc(x1,ey+(o.mood===1?.04:-.02),s*.95,o.mood===1?Math.PI*1.1:.1*Math.PI,o.mood===1?Math.PI*1.9:.9*Math.PI);c.stroke()}else{const z=o.mood===2?1.35:1;c.beginPath();c.ellipse(x1,ey,s*z,s*1.18*z,0,0,TAU);c.fill();c.fillStyle=dk?'#571d2a':'#fffaf0';c.beginPath();c.arc(x1-s*.25,ey-s*.4,s*.36,0,TAU);c.fill();c.fillStyle=dk?'#fbe6cf':INK}
  c.globalAlpha=.42;c.fillStyle=dk?'#e08a66':'#d9604a';c.beginPath();c.ellipse(d*(gap+.15),ey+.115,.075,.045,0,0,TAU);c.fill();c.globalAlpha=1;c.fillStyle=dk?'#fbe6cf':INK}
 c.lineWidth=.036;c.beginPath();if(o.mood===2)c.ellipse(lk*.05,ey+.15,.035,.05,0,0,TAU);else c.arc(lk*.05,ey+.075,.055,.15*Math.PI,.85*Math.PI);c.stroke();c.restore()}

/* ───── 瓶子里的力学：圆和圆，圆和瓶壁 ───── */
let B,cur,next,aim,cool,queue,score,run,top,warn,ended,used,fx,bub,pops,note,tut,clock,acc,calm,tick,hold,uid,tm,S,X,Y,seen,dust,busy;
const pick=()=>{const w=[30,27,21,14,8];let n=R()*100;for(let i=0;i<5;i++)if((n-=w[i])<0)return i;return 0};
const body=(k,x,y)=>({id:++uid,k,x,y,vx:0,vy:0,r:KIND[k].r,g:1,age:0,sq:0,sv:0,ln:0,t:R()*20,hap:0,hit:0});
function step(h){
 for(const b of B){b.age+=h;b.vy+=250*h;b.vx*=1-.5*h;b.vy*=1-.35*h;b.x+=b.vx*h;b.y+=b.vy*h;if(b.g<1){b.g=Math.min(1,b.g+h*7);b.r=KIND[b.k].r*(.72+.28*b.g)}}
 for(let n=0;n<4;n++){
  for(let i=0;i<B.length;i++){const a=B[i];for(let j=i+1;j<B.length;j++){const b=B[j],dx=b.x-a.x,dy=b.y-a.y,m=a.r+b.r;if(dx>m||dx<-m||dy>m||dy<-m)continue;let d=Math.hypot(dx,dy);if(d>=m+(a.k===b.k?.35:0))continue;
    if(a.k===b.k&&!a.dead&&!b.dead&&a.age>.05&&b.age>.05){a.dead=b.dead=1;busy.push([a,b]);continue}
    if(d>=m)continue;if(d<.001)d=.001;const nx=dx/d,ny=dy/d,ma=1/(a.r*a.r),mb=1/(b.r*b.r),s=ma+mb,o=Math.max(0,m-d-.05)*.45/s;a.x-=nx*o*ma;a.y-=ny*o*ma;b.x+=nx*o*mb;b.y+=ny*o*mb;
    const rx=b.vx-a.vx,ry=b.vy-a.vy,vn=rx*nx+ry*ny;if(vn<0){const e=vn<-45?.12:0,J=-(1+e)*vn/s;a.vx-=J*nx*ma;a.vy-=J*ny*ma;b.vx+=J*nx*mb;b.vy+=J*ny*mb;const tx=-ny,ty=nx,vt=rx*tx+ry*ty,f=Math.max(-J*.1,Math.min(J*.1,-vt/s));a.vx-=f*tx*ma;a.vy-=f*ty*ma;b.vx+=f*tx*mb;b.vy+=f*ty*mb;if(n===0&&vn<-28){bump(a,-vn);bump(b,-vn)}}}}
  for(const b of B){if(b.x<b.r){b.x=b.r;if(b.vx<0)b.vx*=-.1}if(b.x>WW-b.r){b.x=WW-b.r;if(b.vx>0)b.vx*=-.1}if(b.y>HH-b.r){b.y=HH-b.r;if(b.vy>0){if(n===0&&b.vy>28)bump(b,b.vy);b.vy*=b.vy>45?-.12:0}b.vx*=.985}}}
 if(busy.length){const q=busy;busy=[];q.forEach(merge)}}
function bump(b,v){b.sv+=Math.min(3.2,v*.02);if(!b.hit){b.hit=1;if(!calm){G.tone(150+420/b.r,.12,.07,'sine');G.noise(.05,.05,700)}}}
/* 两只变一只 */
function merge([a,b]){B=B.filter(q=>q!==a&&q!==b);const k=a.k,x=(a.x+b.x)/2,y=(a.y+b.y)/2;run++;let gain=PTS(k+1);
 if(k===LAST){gain=200;if(!calm){pops.push({x,y,a:2.4,t:T('两只狮鬃回大海了 +200','Back to the open sea +200')});for(let i=0;i<40;i++)bubble(x,y,KIND[k].r)}}
 else{const n=body(k+1,x,y);n.vx=(a.vx+b.vx)/2;n.vy=(a.vy+b.vy)/2-10;n.g=0;n.r=KIND[k+1].r*.72;n.sv=-3.4;n.hap=1.1;n.hit=1;n.age=.02;n.x=Math.max(n.r,Math.min(WW-n.r,n.x));B.push(n);
  if(k+1>top){top=k+1;if(!calm&&!(seen&1<<top)){seen|=1<<top;G.store.set('jelly_seen',seen);note={k:top,a:3.4}}}}
 if(run>1)gain+=PTS(k)*(run-1);score+=gain;if(calm)return;
 fx.push({x,y,r:KIND[Math.min(LAST,k+1)].r,k:Math.min(LAST,k+1),a:1});for(let i=0;i<5+k*2;i++)bubble(x,y,KIND[k].r);if(run>1||k>3)pops.push({x,y,a:1.25,t:'+'+gain+(run>1?'  ×'+run:'')});
 /* 越大的声音越低越厚，连着合就一路往上走 */
 const P=[0,2,4,7,9,12,14,16,19,21,24],f=262*2**(P[Math.min(10,run-1+(k%5))]/12);G.tone(f*.5,.16,.12,'sine');G.tone(f,.5,.12,'sine',.03);G.tone(f*1.5,.5,.06,'sine',.08);G.tone(f*2.01,.65,.05,'sine',.13);if(k>4)G.tone(90-k*3,.5,.2,'sine');G.noise(.09,.07,900+k*120,.02);
 try{navigator.vibrate&&navigator.vibrate(k>5?[18,30,28]:12)}catch(e){}
 if(tut===2){tut=0;G.store.set('jelly_tut','1')}hud()}
const bubble=(x,y,r)=>{if(bub.length<90){const a=R()*TAU,d=r*(.4+R()*.7);bub.push({x:x+Math.cos(a)*d,y:y+Math.sin(a)*d,r:.4+R()*1.3,v:9+R()*22,p:R()*6,a:.6+R()*.7})}};
let icon=[];const face=k=>{if(!icon[k]){const v=document.createElement('canvas');v.width=v.height=96;const c=v.getContext('2d'),p=pix;pix=[];jelly(c,k,48,48,44);pix=p;icon[k]=v.toDataURL()}return icon[k]};
function hud(){if(calm)return;G.hud(`<b>${score}</b><span style="display:inline-flex;align-items:center;align-self:center"><small style="margin:0 8px 0 0">${T('下一只','Next')}</small><img src="${face(next)}" alt="${nm(next)}" width="34" height="34" style="display:block"></span>`)}
const inr=x=>{const r=KIND[cur].r;return Math.max(r,Math.min(WW-r,x))};
function drop(){if(ended||cur<0)return;if(cool>0){queue=true;return}queue=false;const b=body(cur,inr(aim)+(R()-.5)*.02,-TOP+13);b.vy=20;B.push(b);run=0;cur=next;next=pick();cool=.5;if(tut===1)tut=2;if(!calm){G.tone(330,.09,.07,'sine');G.tone(247,.14,.06,'sine',.06);hud()}}
/* 堆过瓶口：停在线上两秒多才算，路过不算 */
function watch(dt){let over=false;for(const b of B){b.up=b.age>.9&&b.y-b.r<0;if(b.up)over=true}
 if(over){warn+=dt;if(!calm&&warn>.35&&(tick-=dt)<=0){tick=.42;G.tone(196,.1,.12,'triangle')}}else{warn=Math.max(0,warn-dt*2);tick=0}
 if(warn>2.4)lose()}
function lose(){if(ended)return;ended=true;if(calm)return;G.noise(.5,.16,320);G.tone(147,.6,.14,'sine');const me=G.cur,go=used?null:{label:T('放走小水母，接着玩','Let the small ones go, play on'),go:more};G.mark();
 const t=top<LAST?T(`合到了${nm(top)}，再大一只是${nm(top+1)}`,`You reached the ${nm(top)}. Next up is the ${nm(top+1)}`):T('十一种水母都合齐了','You made all eleven');
 tm=setTimeout(()=>{if(G.cur===me)G.over(score,{unit:T(' 分',''),title:go?T('瓶子满了，还有一次机会','The jar is full. One more chance'):undefined,text:t,retry:go||undefined,wait:350})},500)}
/* 续命：小的和冒出来的游走，瓶子空出一截 */
function more(){used=true;ended=false;warn=0;queue=false;cool=.5;const out=B.filter(b=>b.k<3||b.y-b.r<HH*.22);out.forEach(b=>{for(let i=0;i<5;i++)bubble(b.x,b.y,b.r);fx.push({x:b.x,y:b.y,r:b.r,k:b.k,a:1,go:1})});B=B.filter(b=>!out.includes(b));G.tone(392,.3,.1,'sine');G.tone(587,.4,.1,'sine',.1);hud()}
function reset(){clearTimeout(tm);B=[];busy=[];fx=[];bub=[];pops=[];note=null;uid=0;score=run=warn=tick=acc=clock=cool=0;top=0;aim=50;queue=ended=used=hold=false;seen=(+G.store.get('jelly_seen',0)||0)|1;tut=G.store.get('jelly_tut','')?0:1;cur=tut?0:pick();next=tut?0:pick();dust=Array.from({length:34},()=>({x:R(),y:R(),r:.5+R()*1.3,v:.004+R()*.012,p:R()*6}))}
const SH=44;/* 上面那排从小到大的水母占的高 */
const geo=()=>{S=Math.min((G.W-26)/WW,(G.H-SH-16)/(HH+TOP),5.2);X=(G.W-WW*S)/2;Y=SH+TOP*S+Math.max(0,(G.H-SH-16-(HH+TOP)*S)*.4);sprites(S)};

/* ───── 画面 ───── */
function sea(c,W,H){const g=c.createLinearGradient(0,0,0,H);g.addColorStop(0,'#24485a');g.addColorStop(.55,'#1b3343');g.addColorStop(1,'#141f2e');c.fillStyle=g;c.fillRect(0,0,W,H);
 for(let i=0;i<6;i++){const x=W*(.08+i*.17)+Math.sin(clock*.22+i*1.9)*16,w=14+i%3*13;const q=c.createLinearGradient(0,0,0,H*.8);q.addColorStop(0,'rgba(239,229,209,0)');q.addColorStop(.22,`rgba(239,229,209,${.075+.03*Math.sin(clock*.5+i)})`);q.addColorStop(1,'rgba(239,229,209,0)');c.fillStyle=q;c.beginPath();c.moveTo(x,0);c.lineTo(x+w,0);c.lineTo(x+w*2.6-W*.16,H*.8);c.lineTo(x-w-W*.16,H*.8);c.fill()}
 c.fillStyle=BONE;dust.forEach(d=>{const y=((d.y-clock*d.v)%1+1)%1;c.globalAlpha=.1+.16*Math.abs(Math.sin(clock*.7+d.p));c.beginPath();c.arc(d.x*W+Math.sin(clock*.4+d.p)*7,y*H,d.r,0,TAU);c.fill()});c.globalAlpha=1;
 /* 海底：一条条细线起伏 */
 for(let i=0;i<7;i++){c.strokeStyle=i%3?'#8d9bb5':'#dca850';c.globalAlpha=.2-.015*i;c.lineWidth=1;c.beginPath();for(let x=0;x<=W;x+=12)c.lineTo(x,H-34+i*6-Math.sin(x*.012+i*.35+.6)*11);c.stroke()}c.globalAlpha=1}
function jar(c){const x=X,y=Y,w=WW*S,h=HH*S,r=S*5;const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'rgba(141,182,196,.10)');g.addColorStop(1,'rgba(141,182,196,.22)');c.fillStyle=g;c.beginPath();c.roundRect(x-3,y-S*2,w+6,h+S*2+3,[2,2,r,r]);c.fill()}
function glass(c){const x=X-3,y=Y-S*3,w=WW*S+6,h=HH*S+S*3+3,r=S*5;c.strokeStyle='rgba(239,229,209,.85)';c.lineWidth=2.4;c.lineCap='round';c.beginPath();c.moveTo(x-7,y-3);c.quadraticCurveTo(x,y-2,x,y+9);c.lineTo(x,y+h-r);c.arcTo(x,y+h,x+r,y+h,r);c.lineTo(x+w-r,y+h);c.arcTo(x+w,y+h,x+w,y+h-r,r);c.lineTo(x+w,y+9);c.quadraticCurveTo(x+w,y-2,x+w+7,y-3);c.stroke();
 c.strokeStyle='rgba(255,252,240,.22)';c.lineWidth=S*1.1;c.beginPath();c.moveTo(x+S*3,y+S*12);c.lineTo(x+S*3,y+h*.5);c.moveTo(x+S*3,y+h*.55);c.lineTo(x+S*3,y+h*.6);c.stroke()}
const say=(c,t,x,y,s=15.5,al=1)=>{c.font=`${s}px "Noto Serif SC","Songti SC",serif`;c.textAlign='center';c.textBaseline='middle';c.globalAlpha=al;c.lineJoin='round';c.lineWidth=5;c.strokeStyle='rgba(20,31,46,.85)';c.strokeText(t,x,y);c.fillStyle='#fbf3df';c.fillText(t,x,y);c.globalAlpha=1};
function chain(c,W){const w=Math.min(34,(W-20)/11),x0=W/2-w*5.5,y=21;for(let k=0;k<=LAST;k++){const x=x0+w*(k+.5),on=k<=top,s=k===top;if(s){c.fillStyle='rgba(239,229,209,.2)';c.beginPath();c.arc(x,y,w*.52,0,TAU);c.fill()}c.globalAlpha=on?1:.36;const p=mini(k);c.drawImage(p,x-w*.42,y-w*.42,w*.84,w*.84)}c.globalAlpha=1}
let mn=[];const mini=k=>{if(!mn[k]){const v=document.createElement('canvas');v.width=v.height=80;const c=v.getContext('2d'),p=pix;pix=[];jelly(c,k,40,40,38);pix=p;mn[k]=v}return mn[k]};
/* 开始前：几只大水母在海里慢慢游 */
const SHOW=[[10,.5,.24,.2],[6,.19,.13,.115],[8,.82,.12,.105],[3,.15,.36,.066],[5,.85,.37,.08],[1,.35,.06,.04],[2,.67,.05,.045],[0,.3,.45,.032],[4,.69,.455,.05]];
function poster(c,W,H){const q=G.$('.sheet'),V=q?Math.max(120,q.offsetTop):H*.5,u=Math.min(W,V*1.5,460);sea(c,W,H);SHOW.forEach(([k,x,y,r],i)=>{const t=clock+i*2.3,p=Math.sin(t*1.1);jelly(c,k,W/2+(x-.5)*Math.min(W,520)+Math.sin(t*.35)*7,y*V*2+p*6+6,r*u,{t,lean:Math.sin(t*.5)*.1,sq:p*.02,look:Math.sin(t*.3)})})}

G.add({id:'jelly',sec:'solo',score:()=>score,u:[' 分',''],bg:'#24485a',ink:'#f6eedc',name:['海月','Moon Jelly'],line:['一样的水母碰一碰，合成更大的','Two the same make a bigger one'],
 how:['左右拖，松手，水母就落进瓶里。两只一样的碰到，会合成更大的。堆过瓶口就结束。','Slide to aim, let go to drop. When two of the same jelly touch, they become a bigger one. If they pile up past the rim, the round ends.'],
 info(){let n=0;const h=KIND.map((q,k)=>{const on=seen&1<<k;if(on)n++;return`<img src="${face(k)}" alt="${on?nm(k):''}" width="30" height="30" style="width:8.4%;max-width:34px;height:auto;${on?'':'filter:brightness(0);opacity:.16'}">`}).join('');return`<div style="display:flex;justify-content:center;gap:1px;margin:14px auto 0;max-width:420px">${h}</div><p style="font-size:13.5px">${T(`见过 ${n} 种，一共 11 种`,`${n} of 11 kinds seen`)}</p>`},
 init(){reset();geo();if(G.state==='play')hud()},resize:geo,stop(){clearTimeout(tm)},hide(){hold=false},
 down(x){if(ended)return;hold=true;aim=(x-X)/S},move(x){if(!ended&&hold)aim=(x-X)/S},up(x){if(ended||!hold)return;hold=false;aim=(x-X)/S;drop()},
 key(k){if(k==='ArrowLeft'||k==='ArrowRight'){aim=inr(inr(aim)+(k==='ArrowLeft'?-4:4));return true}if(k===' '||k==='ArrowDown'||k==='Enter'){drop();return true}},
 update(dt){this.idle(dt);if(ended)return;if(cool>0&&(cool-=dt)<=0&&queue)drop();acc+=dt;while(acc>=1/240){step(1/240);acc-=1/240}watch(dt)},
 idle(dt){clock+=dt;for(const b of B){b.t+=dt;b.hap-=dt;b.sv+=(-b.sq*190-b.sv*11)*dt;b.sq=Math.max(-.2,Math.min(.2,b.sq+b.sv*dt));b.ln+=(Math.max(-.3,Math.min(.3,b.vx*.011))-b.ln)*Math.min(1,dt*7)}
  bub.forEach(b=>{b.y-=b.v*dt;b.x+=Math.sin(clock*5+b.p)*5*dt;b.a-=dt*.75});bub=bub.filter(b=>b.a>0);fx.forEach(f=>f.a-=dt*(f.go?1.1:2.3));fx=fx.filter(f=>f.a>0);pops.forEach(p=>p.a-=dt);pops=pops.filter(p=>p.a>0);if(note&&(note.a-=dt)<=0)note=null},
 draw(c,W,H){if(G.state==='ready'){poster(c,W,H);return}sea(c,W,H);const v=G.$('#vs');if(!v||v.hidden)chain(c,W);jar(c);const px=x=>X+x*S,py=y=>Y+y*S;
  /* 瞄准 */
  if(!ended&&cur>=0){const r=KIND[cur].r,x=inr(aim),g=cool>0?1-cool/.5:1;let hit=HH;for(const b of B){const d=Math.abs(b.x-x),m=r+b.r;if(d<m){const y=b.y-Math.sqrt(m*m-d*d)+r;if(y<hit)hit=y}}c.strokeStyle='rgba(239,229,209,.4)';c.lineWidth=1.5;c.setLineDash([3,7]);c.beginPath();c.moveTo(px(x),py(-TOP+13+r));c.lineTo(px(x),py(Math.max(0,hit)));c.stroke();c.setLineDash([]);
   jelly(c,cur,px(x),py(-TOP+13)+Math.sin(clock*2.4)*2,r*S*(.4+.6*g),{t:clock,look:Math.sin(clock*.6)})}
  /* 瓶口那条线：快满了才亮 */
  const hi=B.reduce((m,b)=>b.age>.9?Math.min(m,b.y-b.r):m,HH),near=Math.max(0,Math.min(1,1-hi/24));if(near>0){c.strokeStyle=warn>.2?`rgba(240,130,96,${.6+.4*Math.sin(clock*14)})`:`rgba(240,170,120,${near*.6})`;c.lineWidth=2;c.setLineDash([8,8]);c.beginPath();c.moveTo(px(0),py(0));c.lineTo(px(WW),py(0));c.stroke();c.setLineDash([])}
  [...B].sort((a,b)=>a.r-b.r).forEach(b=>{jelly(c,b.k,px(b.x),py(b.y),b.r*S,{t:b.t,lean:b.ln,sq:b.sq,mood:b.hap>0?1:b.up||warn>.6?2:0,look:Math.max(-1,Math.min(1,(inr(aim)-b.x)/40))});
   if(tut===2&&b.k===cur){c.strokeStyle='#f3cd84';c.lineWidth=2.5;c.globalAlpha=.6+.4*Math.sin(clock*6);c.beginPath();c.arc(px(b.x),py(b.y),b.r*S+7,0,TAU);c.stroke();c.globalAlpha=1}});
  fx.forEach(f=>{const e=1-f.a;if(f.go){c.globalAlpha=f.a;jelly(c,f.k,px(f.x)+Math.sin(e*6+f.x)*12,py(f.y)-e*e*H*.6,f.r*S,{t:clock*2,mood:1});c.globalAlpha=1;return}c.globalAlpha=f.a*.75;c.strokeStyle=KIND[f.k].a;for(let i=0;i<3;i++){c.lineWidth=2.4-i*.6;c.beginPath();c.arc(px(f.x),py(f.y),f.r*S*(1+e*(.35+i*.28)),0,TAU);c.stroke()}c.globalAlpha=1});
  c.strokeStyle='#e8f1ee';c.lineWidth=1.1;bub.forEach(b=>{c.globalAlpha=Math.min(.8,b.a);c.beginPath();c.arc(px(b.x),py(b.y),b.r*S*.75,0,TAU);c.stroke()});c.globalAlpha=1;glass(c);
  pops.forEach(p=>{const t=p.t,al=Math.min(1,p.a);c.font='34px "Cormorant Garamond","Noto Serif SC",serif';const w=c.measureText(t).width/2+12,x=Math.max(w,Math.min(W-w,px(p.x))),y=Math.max(SH+18,py(p.y)-(1.25-p.a)*30);c.globalAlpha=al;c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';c.lineWidth=5;c.strokeStyle='rgba(20,31,46,.9)';c.strokeText(t,x,y);c.fillStyle='#fff3cf';c.fillText(t,x,y);c.globalAlpha=1});
  /* 第一次见到的水母：报一下名字 */
  if(note&&!tut){const q=KIND[note.k],a=Math.min(1,note.a,(3.4-note.a)*5),y=py(HH*.2);const t1=nm(note.k),t2=T(q.z[1],q.e[1]);let s2=14;c.font=`${s2}px "Noto Serif SC","Songti SC",serif`;const mw=WW*S-24,w2=c.measureText(t2).width;if(w2>mw)s2=s2*mw/w2;say(c,t1,W/2,y,21,a);say(c,t2,W/2,y+26,s2,a)}
  if(tut&&!ended){const y=py(HH*.36),b=T('松手，它就落下去','Let go and it drops');if(tut===1){say(c,T('按住，左右拖','Press and slide to aim'),W/2,y,18);say(c,b,W/2,y+30,16,.9);const x=px(inr(aim))+Math.sin(clock*2)*26,yy=py(-TOP+13)+KIND[cur].r*S+22;c.strokeStyle='#f3cd84';c.lineWidth=2;c.beginPath();c.arc(x,yy,9+Math.sin(clock*4)*2,0,TAU);c.stroke()}else{say(c,T('再来一只一样的','Here comes another one'),W/2,y,18);say(c,T('对准亮圈放下去，它们会合成一只','Drop it on the glowing one and they merge'),W/2,y+30,W<380?13.5:15,.9)}}},
 test:{KIND,jelly,state:()=>({B:B.map(b=>({k:b.k,x:b.x,y:b.y,r:b.r,vx:b.vx,vy:b.vy,age:b.age})),cur,next,score,top,warn,ended,used,tut,cool,S,X,Y,WW,HH}),
  /* 不画画面，快进着玩一局：pick(state) 返回往哪儿放 */
  sim(fn,max=900){reset();calm=true;used=true;cur=pick();next=pick();let n=0;while(!ended&&n<max){aim=fn({B,cur,next});cool=0;drop();n++;for(let i=0;i<132&&!ended;i++){step(1/240);if(i%4===0)watch(1/60)}}const o={score,top,n,left:B.length,bad:B.some(b=>!(b.x>=0&&b.x<=WW&&b.y<=HH&&b.y>-60))};calm=false;reset();return o},
  put(list){B=list.map(([k,x,y])=>{const b=body(k,x,y);b.hit=1;b.age=1;top=Math.max(top,k);return b});tut=0},force(a,b){cur=a;next=b;hud()}}
});
})();
