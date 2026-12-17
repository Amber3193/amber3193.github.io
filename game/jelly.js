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

/* ───── 画水母：伞画一次存起来，触手和眼睛每一帧现画 ───── */
const EDGE=.34;
/* 每只都是一颗吹出来的玻璃珠，水母在珠子里。a 最亮 b 本色 d 边上最深的地方 */
const GL=[['#ffe3d6','#f29a84','#c24a3c'],['#ffe9ea','#f4b0b8','#cb6a80'],['#e6fff2','#8bd8ba','#2f9179'],['#fff3c9','#f5c25f','#cb7f22'],['#ffe0c8','#d98a62','#8f3d2a'],['#fffaf0','#f5dfb6','#cf9650'],['#f0f8ff','#9dc0e4','#4577a6'],['#fffdf4','#fbecc4','#dda94c'],['#dcfaf6','#5cb5b6','#17606a'],['#ffdcd2','#dc6258','#8c1f2c'],['#ffeccc','#f59c58','#bd4a20']];
const rgba=(h,a)=>`rgba(${parseInt(h.slice(1,3),16)},${parseInt(h.slice(3,5),16)},${parseInt(h.slice(5,7),16)},${a})`;
const rad=(c,x,y,r0,X,Y,r,...q)=>{const g=c.createRadialGradient(x,y,r0,X,Y,r);q.forEach(([o,k])=>g.addColorStop(o,k));return g},disc=(c,x,y,r,f)=>{c.fillStyle=f;c.beginPath();c.arc(x,y,r,0,TAU);c.fill()};
/* 软光斑：没有硬边，没有线 */
const soft=(c,x,y,rx,ry,h,a,ro=0)=>{c.save();c.translate(x,y);c.rotate(ro);c.scale(rx,ry);disc(c,0,0,1,rad(c,0,0,0,0,0,1,[0,rgba(h,a)],[.45,rgba(h,a*.72)],[1,rgba(h,0)]));c.restore()};
/* 伞：圆润的半球，底下一圈很缓的波浪 */
function bell(n){const p=new Path2D(),N=n*10;p.moveTo(-.8,.2);p.bezierCurveTo(-.88,-.5,-.46,-.8,0,-.8);p.bezierCurveTo(.46,-.8,.88,-.5,.8,.2);p.quadraticCurveTo(.8,.28,.74,.3);for(let i=0;i<=N;i++){const u=i/N;p.lineTo(.74-1.48*u,.3+.035*Math.sin(u*n*TAU)+.05*Math.sin(u*Math.PI))}p.quadraticCurveTo(-.8,.28,-.8,.2);p.closePath();return p}
const SHAPE=KIND.map((q,k)=>bell(k<3?4:k<7?5:6));
/* 珠子的底：中间透，越靠边颜色越浓，底下聚着一团光 */
function back(c,k){const[a,b,d]=GL[k];disc(c,0,0,.985,rad(c,-.12,-.2,.1,0,0,.985,[0,rgba(b,.3)],[.55,rgba(b,.4)],[.82,rgba(b,.66)],[.95,rgba(d,.82)],[1,rgba(d,.95)]));
 c.save();c.beginPath();c.arc(0,0,.985,0,TAU);c.clip();soft(c,.1,.74,.82,.46,a,.85);soft(c,.22,.86,.4,.16,'#ffffff',.6);c.restore()}
/* 珠子里的水母 */
function cap(c,k){const[a,b,d]=GL[k],p=SHAPE[k];c.save();
 c.fillStyle=rad(c,-.2,-.46,.02,0,-.2,1.02,[0,rgba(a,1)],[.38,rgba(a,.94)],[.78,rgba(b,.94)],[1,rgba(d,.85)]);c.fill(p);c.clip(p);
 const petals=(n,y,d,l,w,h,al)=>{for(let i=0;i<n;i++){const t=i*TAU/n-Math.PI/2;soft(c,Math.cos(t)*d,y+Math.sin(t)*d*.8,l,w,h,al,t)}};
 if(k===0)soft(c,0,-.42,.3,.25,'#e0452f',.95);
 if(k===1){petals(5,-.42,.15,.17,.115,'#e66f8a',.85);soft(c,0,-.42,.07,.06,'#fff3d6',1)}
 if(k===2){soft(c,0,-.42,.4,.28,'#ffffff',.9);soft(c,0,-.42,.15,.12,'#4fc09e',.8)}
 if(k===3){petals(6,-.42,.19,.2,.12,'#f0795a',.8);soft(c,0,-.42,.12,.1,'#fff6cf',1)}
 if(k===4){soft(c,0,.3,.95,.3,'#7a2a1e',.6);soft(c,0,-.46,.46,.27,'#fff0dd',.8)}
 /* 罗盘：一颗四角星 */
 if(k===5){const st=(r,w,h)=>{c.fillStyle=h;c.beginPath();for(let i=0;i<4;i++){const t=i*TAU/4-Math.PI/2,m=t+TAU/8;i?0:c.moveTo(Math.cos(t)*r,-.42+Math.sin(t)*r*.86);c.quadraticCurveTo(Math.cos(m)*w,-.42+Math.sin(m)*w*.86,Math.cos(t+TAU/4)*r,-.42+Math.sin(t+TAU/4)*r*.86)}c.fill()};soft(c,0,-.42,.5,.38,'#e08a4c',.5);st(.33,.05,rad(c,-.06,-.5,.02,0,-.42,.34,[0,'#f0a66a'],[1,'#c4562f']));soft(c,0,-.42,.07,.06,'#fff6e0',1)}
 /* 海月：四弯小月亮 */
 if(k===6)soft(c,0,-.42,.48,.38,'#5f93cc',.8);
 if(k===6)for(const[x,y,t]of[[0,-.6,0],[.21,-.42,1],[0,-.24,2],[-.21,-.42,3]]){c.save();c.translate(x,y);c.rotate(t*Math.PI/2);soft(c,0,0,.17,.13,'#ffffff',.55);c.fillStyle='rgba(255,255,255,.96)';c.beginPath();c.arc(0,.03,.1,Math.PI,TAU);c.quadraticCurveTo(0,-.045,-.1,.03);c.fill();c.restore()}
 if(k===7){soft(c,0,-.4,.62,.44,'#fff7dc',.9);c.fillStyle=rad(c,-.14,-.54,.02,0,-.42,.46,[0,'#ffe79a'],[.5,'#fbbd45'],[1,'#e9932b']);c.beginPath();c.ellipse(0,-.42,.41,.29,0,0,TAU);c.fill();soft(c,-.14,-.54,.15,.08,'#ffffff',.9,-.4)}
 /* 皇冠 */
 if(k===8){soft(c,0,-.42,.5,.34,'#fff3c8',.6);c.fillStyle=rad(c,-.1,-.6,.02,0,-.42,.4,[0,'#fff0b8'],[.5,'#f7c95c'],[1,'#dd9a34']);c.lineJoin='round';c.beginPath();c.moveTo(-.24,-.27);c.quadraticCurveTo(0,-.2,.24,-.27);c.lineTo(.29,-.52);c.quadraticCurveTo(.2,-.42,.13,-.45);c.quadraticCurveTo(.06,-.5,0,-.64);c.quadraticCurveTo(-.06,-.5,-.13,-.45);c.quadraticCurveTo(-.2,-.42,-.29,-.52);c.closePath();c.fill();c.strokeStyle='#f0b64e';c.lineWidth=.03;c.stroke();for(const[x,y]of[[-.29,-.54],[0,-.66],[.29,-.54]])disc(c,x,y,.045,'#fff0b8')}
 if(k===9){soft(c,0,-.42,.5,.34,'#ffb59c',.85);petals(8,-.42,.17,.2,.07,'#fff0e4',.7);soft(c,0,-.42,.1,.08,'#ffffff',.9)}
 if(k===10){soft(c,0,-.4,.6,.4,'#fff4d0',.95);petals(10,-.42,.2,.24,.075,'#f0702e',.75);soft(c,0,-.42,.16,.13,'#fff0a8',1)}
 /* 伞底透上来的光，和伞顶一层薄雾 */
 soft(c,0,.36,.8,.24,a,.55);soft(c,-.28,-.6,.42,.2,'#ffffff',.6,-.45);c.restore();
 c.strokeStyle=rgba('#ffffff',.3);c.lineWidth=.016;c.stroke(p)}
/* 最上面的玻璃：一圈亮边、一大片窗户似的反光、右下角的回光 */
function gloss(c,k){const[a,,d]=GL[k];c.lineCap='round';
 const g=c.createLinearGradient(-.7,-.75,.7,.8);g.addColorStop(0,'rgba(255,255,255,.95)');g.addColorStop(.35,'rgba(255,255,255,.28)');g.addColorStop(.62,rgba(a,.12));g.addColorStop(1,rgba(a,.9));c.strokeStyle=g;c.lineWidth=.032;c.beginPath();c.arc(0,0,.962,0,TAU);c.stroke();
 c.save();c.beginPath();c.arc(0,0,.93,0,TAU);c.clip();
 const h=c.createLinearGradient(-.45,-.92,-.1,-.1);h.addColorStop(0,'rgba(255,255,255,.55)');h.addColorStop(.55,rgba(a,.16));h.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=h;c.beginPath();c.ellipse(-.12,-.55,.7,.36,-.2,0,TAU);c.fill();c.restore();
 soft(c,-.5,-.56,.2,.115,'#ffffff',1,-.78);soft(c,-.5,-.56,.13,.07,'#ffffff',1,-.78);soft(c,-.74,-.22,.05,.085,'#ffffff',.95,.25);
 const q=c.createLinearGradient(.2,.9,.9,.2);q.addColorStop(0,'rgba(255,255,255,0)');q.addColorStop(.5,'rgba(255,255,255,.75)');q.addColorStop(1,'rgba(255,255,255,0)');c.strokeStyle=q;c.lineWidth=.055;c.beginPath();c.arc(0,0,.845,.14*Math.PI,.4*Math.PI);c.stroke()}
let pix=[],pixS=0;
function sprites(s){if(Math.abs(s-pixS)<.01)return;pixS=s;const d=Math.min(2,devicePixelRatio||1);pix=KIND.map((q,k)=>[back,cap,gloss].map(f=>{const z=Math.ceil(q.r*s*d)+2,v=document.createElement('canvas');v.width=v.height=z*2;const c=v.getContext('2d');c.translate(z,z);c.scale(q.r*s*d,q.r*s*d);f(c,k);v.u=z/(q.r*s*d);return v}))}
/* o：t 时间相位，lean 歪头，sq 压扁多少，mood 1 开心 2 害怕，look 眼睛看哪边 */
function jelly(c,k,x,y,r,o={}){const q=KIND[k],[a,b,d0]=GL[k],t=o.t||0,sq=o.sq||0,br=Math.sin(t*2.1)*.022,ln=o.lean||0;c.save();c.translate(x,y);c.scale(r*(1+sq),r*(1-sq));c.lineCap='round';c.lineJoin='round';
 const v=pix[k],put=i=>{if(v)c.drawImage(v[i],-v[i].u,-v[i].u,v[i].u*2,v[i].u*2);else[back,cap,gloss][i](c,k)};put(0);
 /* 里面的水母比珠子慢半拍，一鼓一鼓地游 */
 c.save();c.translate(ln*.16,Math.sin(t*1.05)*.025);c.rotate(ln*1.15);c.scale(1+br,1-br);
 const n=k<3?3:k<7?4:5,sway=(i,d)=>Math.sin(t*1.9+i*1.3+d*2.6)*.075*d-ln*.3*d;
 for(let i=0;i<n;i++){const u=i/(n-1)*2-1,x0=u*.5,e=(k<3?.62:.74)-u*u*.14-(i%2)*.06,w=k<3?.13:n===4?.125:.11,X=f=>x0*(1-.1*f)+sway(i,f)+Math.sin(f*5.2+i*2.1+t*.8)*.028;for(const[m,h,al]of[[1,b,.8],[.42,a,.85]]){const g=c.createLinearGradient(0,.2,0,e);g.addColorStop(0,rgba(h,al));g.addColorStop(.6,rgba(h,al*.8));g.addColorStop(1,rgba(h,al*.35));c.strokeStyle=g;c.lineWidth=w*m;c.beginPath();for(let j=0;j<=10;j++)c.lineTo(X(j/10),.2+(e-.2)*j/10);c.stroke()}}
 c.globalAlpha=1;put(1);
 /* 脸 */
 const ey=-.01,gap=k<3?.27:.24,s=k<2?.1:k<4?.085:.07,bl=Math.sin(t*.9+k*1.7)>.985,lk=o.look||0,ik='#2a2030';c.fillStyle=c.strokeStyle=ik;c.lineWidth=.045;
 for(const d of[-1,1]){soft(c,d*(gap+.17),ey+.12,.12,.075,'#f2685c',.6);const x1=d*gap+lk*.05;c.fillStyle=ik;if(o.mood===1||bl){c.beginPath();c.arc(x1,ey+(o.mood===1?.04:-.02),s*.95,o.mood===1?Math.PI*1.1:.1*Math.PI,o.mood===1?Math.PI*1.9:.9*Math.PI);c.stroke()}else{const z=o.mood===2?1.3:1;c.beginPath();c.ellipse(x1,ey,s*z,s*1.16*z,0,0,TAU);c.fill();disc(c,x1-s*.26,ey-s*.4,s*.38,'#ffffff');disc(c,x1+s*.3,ey+s*.4,s*.17,'rgba(255,255,255,.75)')}}
 c.lineWidth=.036;c.beginPath();if(o.mood===2)c.ellipse(lk*.05,ey+.15,.034,.046,0,0,TAU);else c.arc(lk*.05,ey+.07,.052,.15*Math.PI,.85*Math.PI);c.stroke();c.restore();put(2);c.restore()}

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
/* 玻璃的声音：一个基音，加两层不成整数倍的泛音 */
function clink(f,v,at=0,d=.35){G.tone(f,d,v,'sine',at);G.tone(f*2.76,d*.5,v*.4,'sine',at);G.tone(f*5.4,d*.22,v*.16,'sine',at)}
function bump(b,v){b.sv+=Math.min(3.2,v*.02);if(!b.hit){b.hit=1;if(!calm){clink(900+5200/b.r,Math.min(.05,v*.0006))}}}
/* 两只变一只 */
function merge([a,b]){B=B.filter(q=>q!==a&&q!==b);const k=a.k,x=(a.x+b.x)/2,y=(a.y+b.y)/2;run++;let gain=PTS(k+1);
 if(k===LAST){gain=200;if(!calm){pops.push({x,y,a:2.4,t:T('两只狮鬃回大海了 +200','Back to the open sea +200')});for(let i=0;i<40;i++)bubble(x,y,KIND[k].r)}}
 else{const n=body(k+1,x,y);n.vx=(a.vx+b.vx)/2;n.vy=(a.vy+b.vy)/2-10;n.g=0;n.r=KIND[k+1].r*.72;n.sv=-3.4;n.hap=1.1;n.hit=1;n.age=.02;n.x=Math.max(n.r,Math.min(WW-n.r,n.x));B.push(n);
  if(k+1>top){top=k+1;if(!calm&&!(seen&1<<top)){seen|=1<<top;G.store.set('jelly_seen',seen);note={k:top,a:3.4}}}}
 if(run>1)gain+=PTS(k)*(run-1);score+=gain;if(calm)return;
 fx.push({x,y,r:KIND[Math.min(LAST,k+1)].r,k:Math.min(LAST,k+1),a:1});for(let i=0;i<5+k*2;i++)bubble(x,y,KIND[k].r);if(run>1||k>3)pops.push({x,y,a:1.25,t:'+'+gain+(run>1?'  ×'+run:'')});
 /* 越大的声音越低越厚，连着合就一路往上走 */
 const P=[0,2,4,7,9,12,14,16,19,21,24],f=523*2**(P[Math.min(10,run-1+(LAST-k)%6)]/12);[0,4,7].forEach((q,i)=>clink(f*2**(q/12),.075-i*.015,i*.055,.9+k*.09));G.tone(f/4,.35,.1,'sine');if(k>4)G.tone(96-k*3,.6,.17,'sine');for(let i=0;i<2+k/2;i++)G.tone(2600+R()*2600,.22,.012,'sine',.08+R()*.3);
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
let wash=null,washK='';
function sea(c,W,H){const key=W+'x'+H;if(key!==washK){washK=key;const v=document.createElement('canvas');v.width=Math.ceil(W/2);v.height=Math.ceil(H/2);const q=v.getContext('2d');q.scale(.5,.5);const g=q.createLinearGradient(0,0,0,H);g.addColorStop(0,'#24485a');g.addColorStop(.5,'#1f4254');g.addColorStop(1,'#15293a');q.fillStyle=g;q.fillRect(0,0,W,H);soft(q,W*.5,H*.34,W*.8,H*.42,'#5f9fae',.3);soft(q,W*.12,H*.8,W*.6,H*.34,'#2f7a80',.28);soft(q,W*.95,H*.72,W*.5,H*.32,'#6d7fae',.18);const t=q.createLinearGradient(0,0,0,H*.22);t.addColorStop(0,'#24485a');t.addColorStop(1,'rgba(36,72,90,0)');q.fillStyle=t;q.fillRect(0,0,W,H*.22);wash=v}
 c.drawImage(wash,0,0,W,H);
 dust.forEach(d=>{const y=((d.y-clock*d.v)%1+1)%1,a=.12+.2*Math.abs(Math.sin(clock*.6+d.p));soft(c,d.x*W+Math.sin(clock*.4+d.p)*9,y*H,d.r*3.2,d.r*3.2,'#e6fbf6',a)})}
const box=(c,g=0)=>{const x=X-4-g,y=Y-S*3,w=WW*S+8+g*2,h=HH*S+S*3+4+g,r=S*7+g;c.beginPath();c.moveTo(x,y);c.lineTo(x,y+h-r);c.arcTo(x,y+h,x+r,y+h,r);c.lineTo(x+w-r,y+h);c.arcTo(x+w,y+h,x+w,y+h-r,r);c.lineTo(x+w,y)};
function jar(c){const g=c.createLinearGradient(0,Y,0,Y+HH*S);g.addColorStop(0,'rgba(190,232,236,.05)');g.addColorStop(1,'rgba(190,232,236,.2)');box(c);c.fillStyle=g;c.fill();c.save();box(c);c.clip();soft(c,X+WW*S/2,Y+HH*S,WW*S*.6,HH*S*.2,'#c8f2ee',.26);c.restore()}
/* 瓶子：厚玻璃，里外两层亮边，边上有柔光 */
function glass(c){const g=c.createLinearGradient(X,0,X+WW*S,0);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(.5,'rgba(220,244,244,.5)');g.addColorStop(1,'rgba(255,255,255,.75)');c.lineCap='round';c.lineJoin='round';box(c,2.5);c.strokeStyle='rgba(200,238,240,.2)';c.lineWidth=7;c.stroke();box(c,5);c.strokeStyle=g;c.lineWidth=1.6;c.stroke();box(c);c.strokeStyle='rgba(255,255,255,.28)';c.lineWidth=1;c.stroke();
 for(const x of[X-6.5,X+WW*S+6.5])soft(c,x,Y-S*3+1,5,3.5,'#ffffff',.7);soft(c,X+S*3.2,Y+HH*S*.3,S*1.5,HH*S*.26,'#ffffff',.26);soft(c,X+WW*S-S*2.4,Y+HH*S*.62,S*.9,HH*S*.2,'#ffffff',.18)}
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
  const hi=B.reduce((m,b)=>b.age>.9?Math.min(m,b.y-b.r):m,HH),near=Math.max(0,Math.min(1,1-hi/24));if(near>0){const al=warn>.2?.55+.35*Math.sin(clock*9):near*.4;soft(c,X+WW*S/2,py(0),WW*S*.62,9,'#ffb48c',al);soft(c,X+WW*S/2,py(0),WW*S*.56,2.2,'#fff0dc',al)}
  [...B].sort((a,b)=>a.r-b.r).forEach(b=>{jelly(c,b.k,px(b.x),py(b.y),b.r*S,{t:b.t,lean:b.ln,sq:b.sq,mood:b.hap>0?1:b.up||warn>.6?2:0,look:Math.max(-1,Math.min(1,(inr(aim)-b.x)/40))});
   if(tut===2&&b.k===cur){c.strokeStyle='#f3cd84';c.lineWidth=2.5;c.globalAlpha=.6+.4*Math.sin(clock*6);c.beginPath();c.arc(px(b.x),py(b.y),b.r*S+7,0,TAU);c.stroke();c.globalAlpha=1}});
  fx.forEach(f=>{const e=1-f.a;if(f.go){c.globalAlpha=f.a;jelly(c,f.k,px(f.x)+Math.sin(e*6+f.x)*12,py(f.y)-e*e*H*.6,f.r*S,{t:clock*2,mood:1});c.globalAlpha=1;return}const r=f.r*S;soft(c,px(f.x),py(f.y),r*(1.1+e*.9),r*(1.1+e*.9),GL[f.k][0],f.a*.75);for(let i=0;i<12;i++){const t=i*TAU/12+f.x,l=r*(.8+e*(.7+(i%3)*.22)),z=(1.6+(i%3))*f.a*1.7;soft(c,px(f.x)+Math.cos(t)*l,py(f.y)+Math.sin(t)*l,z*1.6,z*1.6,'#ffffff',f.a)}});
  bub.forEach(b=>{const r=b.r*S*.8,x=px(b.x),y=py(b.y),a=Math.min(.85,b.a);disc(c,x,y,r,rad(c,x-r*.2,y-r*.2,0,x,y,r,[0,'rgba(255,255,255,.04)'],[.7,`rgba(220,248,246,${a*.18})`],[1,`rgba(255,255,255,${a*.8})`]));disc(c,x-r*.35,y-r*.38,r*.2,`rgba(255,255,255,${a})`)});glass(c);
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
