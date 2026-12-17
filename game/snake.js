/* 小游戏 · 贪吃蛇：一条小蛇走五个地方。头朝手指的方向匀速拐，身子沿着走过的线跟上 */
(function(){
"use strict";
const G=Game,T=G.T,TAU=Math.PI*2,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),N=13,RT=.7,LW=.78;
const dA=(a,b)=>{let d=(b-a)%TAU;if(d>Math.PI)d-=TAU;if(d<-Math.PI)d+=TAU;return d},rng=s=>()=>{s=(s*16807+11)%2147483647;return s/2147483647};
const dot=(c,x,y,r,k)=>{if(k)c.fillStyle=k;c.beginPath();c.arc(x,y,Math.max(0,r),0,TAU);c.fill()},ell=(c,x,y,a,b,r,k)=>{if(k)c.fillStyle=k;c.beginPath();c.ellipse(x,y,a,b,r||0,0,TAU);c.fill()};

/* ───── 五个地方：地面先画好一张，路上的东西（石头、荷叶、草垛、灯笼、小松树）单独画 ───── */
const flower=(c,x,y,r,k,m,n=5)=>{for(let i=0;i<n;i++){const a=i/n*TAU+x;ell(c,x+Math.cos(a)*r*.75,y+Math.sin(a)*r*.75,r*.62,r*.42,a,k)}dot(c,x,y,r*.4,m)};
const PLACE=[
{n:['清晨的园子','Morning garden'],bg:'#b9cba0',ink:'#22301f',edge:'#6f8a55',fr:['cherry','berry'],glow:'#fff6d8',
 base(c,w,h,r){const g=c.createLinearGradient(0,0,w*.5,h);g.addColorStop(0,'#dbe5bd');g.addColorStop(1,'#b4ca92');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<46;i++){c.strokeStyle=i%2?'rgba(255,255,240,.2)':'rgba(88,120,60,.13)';c.lineWidth=7;c.beginPath();c.arc(w*.1,h*1.06,i*21,0,TAU);c.stroke()}
  for(let i=0;i<90;i++){const x=r()*w,y=r()*h;c.strokeStyle='rgba(84,116,58,.4)';c.lineWidth=1.3;c.beginPath();for(const d of[-3,0,3]){c.moveTo(x,y);c.quadraticCurveTo(x+d*.4,y-5,x+d,y-8)}c.stroke()}for(let i=0;i<26;i++)flower(c,r()*w,r()*h,3+r()*2.6,['#fbf4e2','#f2b9a6','#f3d27a'][i%3],i%3===2?'#b4693a':'#e0a53f')},
 ob(c,s){c.fillStyle='rgba(50,70,35,.22)';ell(c,s*.08,s*.2,s*1.04,s*.86);ell(c,0,0,s,s*.84,.2,'#a7a08c');ell(c,-s*.16,-s*.18,s*.72,s*.54,.2,'#c8c2ad');ell(c,s*.35,s*.32,s*.28,s*.16,-.4,'#7f9a5a')}},
{n:['荷塘','Lotus pond'],bg:'#2f6468',ink:'#f3ead8',edge:'#1f474d',fr:['lychee','berry'],glow:'#d8f1e4',
 base(c,w,h,r){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#4d8f8c');g.addColorStop(1,'#2b6069');c.fillStyle=g;c.fillRect(0,0,w,h);for(let k=0;k<9;k++){const x=r()*w,y=r()*h;for(let i=1;i<7;i++){c.strokeStyle=`rgba(214,240,228,${.2-i*.026})`;c.lineWidth=1.3;c.beginPath();c.ellipse(x,y,i*13,i*8.500,0,0,TAU);c.stroke()}}for(let i=0;i<34;i++){const x=r()*w,y=r()*h,l=14+r()*34;c.strokeStyle='rgba(235,248,236,.2)';c.lineWidth=1.6;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+l/2,y-3,x+l,y);c.stroke()}for(let i=0;i<5;i++){const x=r()*w,y=r()*h,a=r()*TAU;c.save();c.translate(x,y);c.rotate(a);c.globalAlpha=.34;ell(c,0,0,11,4.500,0,i%2?'#e98a63':'#f3e2c0');c.beginPath();c.moveTo(-9,0);c.lineTo(-17,-5);c.lineTo(-17,5);c.fill();c.restore()}},
 ob(c,s,i){c.fillStyle='rgba(10,40,44,.3)';ell(c,s*.08,s*.16,s*1.02,s*.9);c.save();c.rotate(i*1.7);c.fillStyle='#7fa869';c.beginPath();c.moveTo(0,0);c.arc(0,0,s,.22,TAU-.22);c.closePath();c.fill();c.strokeStyle='#a9c98a';c.lineWidth=1.3;for(let j=1;j<9;j++){const a=.22+j/9*(TAU-.44);c.beginPath();c.moveTo(0,0);c.lineTo(Math.cos(a)*s*.88,Math.sin(a)*s*.88);c.stroke()}c.restore();if(i%2===0){for(let k=0;k<2;k++)for(let j=0;j<7;j++){const a=j/7*TAU+k*.45,d=s*(k?.2:.34);ell(c,Math.cos(a)*d,Math.sin(a)*d-s*.1,s*.26,s*.13,a,k?'#fbe0d3':'#eda993')}dot(c,0,-s*.1,s*.11,'#f0c04f')}}},
{n:['傍晚的麦田','Wheat at dusk'],bg:'#d99a55',ink:'#3a1f14',edge:'#a3622f',fr:['persimmon','pear'],glow:'#fff0c2',
 base(c,w,h,r){const g=c.createLinearGradient(0,0,w,h);g.addColorStop(0,'#f2c878');g.addColorStop(1,'#d98f52');c.fillStyle=g;c.fillRect(0,0,w,h);for(let y=-20;y<h+30;y+=15){c.strokeStyle=(y/15|0)%3?'rgba(160,92,34,.17)':'rgba(255,240,196,.34)';c.lineWidth=2.4;c.beginPath();for(let x=0;x<=w;x+=12)c.lineTo(x,y+Math.sin(x*.016+y*.02)*11);c.stroke()}
  for(let i=0;i<60;i++){const x=r()*w,y=r()*h,t=(r()-.5)*.5;c.save();c.translate(x,y);c.rotate(t);c.strokeStyle='rgba(140,80,30,.55)';c.lineWidth=1.2;c.beginPath();c.moveTo(0,12);c.lineTo(0,-6);c.stroke();for(let j=0;j<4;j++)for(const s of[-1,1])ell(c,s*2.2,-5-j*3.600,1.6,2.8,s*.5,j%2?'#f7dd98':'#e9b457');c.restore()}},
 ob(c,s){c.fillStyle='rgba(90,44,16,.26)';ell(c,s*.1,s*.24,s*1.04,s*.84);dot(c,0,0,s,'#c98a3a');c.strokeStyle='#f0cb7c';c.lineWidth=1.7;for(let i=1;i<6;i++){c.beginPath();c.arc(0,0,s*i/6.2,i,i+5.2);c.stroke()}c.strokeStyle='#8f5722';c.lineWidth=1.5;c.beginPath();c.arc(0,0,s,0,TAU);c.stroke()}},
{n:['灯会的夜','Lantern night'],bg:'#1f2a48',ink:'#f3ead8',edge:'#121a30',fr:['grape','orange'],glow:'#ffd98a',night:1,
 base(c,w,h,r){const g=c.createRadialGradient(w*.75,h*.12,10,w*.6,h*.4,h*.9);g.addColorStop(0,'#4a5a86');g.addColorStop(.5,'#2b385f');g.addColorStop(1,'#1c2644');c.fillStyle=g;c.fillRect(0,0,w,h);for(let i=0;i<30;i++){c.strokeStyle=`rgba(170,186,226,${i%5?.06:.16})`;c.lineWidth=1.2;c.beginPath();c.arc(w*.78,h*.1,24+i*19,0,TAU);c.stroke()}dot(c,w*.78,h*.1,22,'#f6e7c0');dot(c,w*.78+8,h*.1-5,19,'#4a5a86');for(let i=0;i<70;i++){c.globalAlpha=.3+r()*.6;dot(c,r()*w,r()*h,.7+r()*1.1,'#f3e6c4')}c.globalAlpha=1;for(let i=0;i<34;i++){const x=r()*w,y=r()*h;c.strokeStyle='rgba(126,150,190,.3)';c.lineWidth=1.3;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+2,y-7,x+6,y-11);c.moveTo(x,y);c.quadraticCurveTo(x-2,y-6,x-5,y-9);c.stroke()}},
 ob(c,s,i,t){const g=c.createRadialGradient(0,0,s*.3,0,0,s*2.4);g.addColorStop(0,`rgba(255,180,90,${.5+Math.sin(t*2+i)*.08})`);g.addColorStop(1,'rgba(255,160,80,0)');c.fillStyle=g;c.fillRect(-s*2.4,-s*2.4,s*4.800,s*4.800);ell(c,0,0,s,s*.86,0,'#c9472f');c.strokeStyle='#f3b25c';c.lineWidth=1.4;for(const k of[0,.42,.78]){c.beginPath();c.ellipse(0,0,s*k,s*.86,0,0,TAU);c.stroke()}c.fillStyle='#e0a53f';c.fillRect(-s*.42,-s*.98,s*.84,s*.2);c.fillRect(-s*.42,s*.78,s*.84,s*.2);c.strokeStyle='#e0a53f';c.beginPath();for(const k of[-.18,0,.18]){c.moveTo(s*k,s*.98);c.lineTo(s*k,s*1.34)}c.stroke()}},
{n:['下雪的山','Snowy hills'],bg:'#b5c7d6',ink:'#22303f',edge:'#7f97ac',fr:['haw','orange'],glow:'#ffffff',snow:1,
 base(c,w,h,r){const g=c.createLinearGradient(0,0,0,h);g.addColorStop(0,'#edf2f3');g.addColorStop(1,'#c9d8e2');c.fillStyle=g;c.fillRect(0,0,w,h);for(let y=20;y<h+40;y+=34){c.strokeStyle='rgba(120,150,176,.24)';c.lineWidth=1.5;c.beginPath();for(let x=0;x<=w;x+=14)c.lineTo(x,y+Math.sin(x*.011+y*.4)*16);c.stroke()}let x=w*.1,y=h*.92;for(let i=0;i<40&&y>0;i++){x+=10+r()*5;y-=15+r()*6;ell(c,x+(i%2?5:-5),y,3.2,4.800,.5,'rgba(112,142,168,.4)');if(x>w*.95)break}for(let i=0;i<50;i++)dot(c,r()*w,r()*h,1+r()*1.8,'rgba(255,255,255,.95)')},
 ob(c,s){c.fillStyle='rgba(70,100,128,.26)';ell(c,s*.1,s*.5,s*.95,s*.5);c.fillStyle='#7a5238';c.fillRect(-s*.12,s*.4,s*.24,s*.4);for(const[y,w,k]of[[.5,.95,'#3f6a66'],[.05,.76,'#4c7b73'],[-.4,.56,'#5b8d80']]){c.fillStyle=k;c.beginPath();c.moveTo(0,(y-.72)*s);c.lineTo(w*s,y*s);c.quadraticCurveTo(0,(y+.2)*s,-w*s,y*s);c.fill();c.fillStyle='#f6fafa';c.beginPath();c.moveTo(0,(y-.72)*s);c.lineTo(w*.42*s,(y-.4)*s);c.quadraticCurveTo(w*.1*s,(y-.3)*s,0,(y-.42)*s);c.quadraticCurveTo(-w*.2*s,(y-.28)*s,-w*.42*s,(y-.4)*s);c.fill()}}}
];

/* ───── 吃的和捡的 ───── */
const leaf=(c,s,x=0,y=-.5,a=-.5)=>{ell(c,(x+.2)*s,y*s,s*.24,s*.11,a,'#5f8a4c')},shine=(c,s,x=-.16,y=-.12)=>ell(c,x*s,y*s,s*.11,s*.07,-.6,'rgba(255,255,255,.75)');
const FR={
 cherry(c,s){c.strokeStyle='#5b6b3a';c.lineWidth=s*.07;c.beginPath();c.moveTo(-s*.2,s*.05);c.quadraticCurveTo(-s*.05,-s*.4,s*.18,-s*.56);c.moveTo(s*.24,s*.1);c.quadraticCurveTo(s*.26,-s*.3,s*.18,-s*.56);c.stroke();leaf(c,s,.18,-.54,.3);dot(c,-s*.22,s*.2,s*.27,'#c43d35');dot(c,s*.25,s*.24,s*.27,'#d65242');shine(c,s,-.3,.1);shine(c,s,.17,.14)},
 berry(c,s){c.fillStyle='#d9483c';c.beginPath();c.moveTo(0,s*.56);c.bezierCurveTo(-s*.62,s*.16,-s*.5,-s*.34,0,-s*.26);c.bezierCurveTo(s*.5,-s*.34,s*.62,s*.16,0,s*.56);c.fill();for(const[x,y]of[[-.22,-.04],[.02,-.02],[.24,-.02],[-.12,.16],[.14,.17],[0,.34]])ell(c,x*s,y*s,s*.03,s*.05,0,'#fbe3a4');for(let i=-2;i<3;i++)ell(c,i*s*.11,-s*.3,s*.16,s*.07,i*.5+Math.PI/2*(i?0:1),'#5f8a4c')},
 pear(c,s){c.fillStyle='#e6c24e';c.beginPath();c.moveTo(0,-s*.46);c.bezierCurveTo(s*.3,-s*.4,s*.14,-s*.06,s*.36,s*.12);c.bezierCurveTo(s*.56,s*.6,-s*.56,s*.6,-s*.36,s*.12);c.bezierCurveTo(-s*.14,-s*.06,-s*.3,-s*.4,0,-s*.46);c.fill();c.strokeStyle='#6b4a28';c.lineWidth=s*.07;c.beginPath();c.moveTo(0,-s*.44);c.lineTo(s*.06,-s*.64);c.stroke();leaf(c,s,.08,-.56,-.3);shine(c,s,-.18,.14)},
 persimmon(c,s){ell(c,0,s*.08,s*.5,s*.42,0,'#e2703a');ell(c,-s*.12,0,s*.28,s*.2,-.4,'#ee8d52');for(let i=0;i<4;i++)ell(c,Math.cos(i*TAU/4+.78)*s*.17,-s*.28+Math.sin(i*TAU/4+.78)*s*.08,s*.17,s*.08,i*TAU/4+.78,'#6f7f3f');dot(c,0,-s*.3,s*.07,'#5b4a28')},
 grape(c,s){for(const[x,y]of[[-.28,-.12],[0,-.16],[.28,-.12],[-.15,.1],[.15,.1],[0,.33]]){dot(c,x*s,y*s,s*.19,'#7d4a8e');dot(c,(x-.05)*s,(y-.06)*s,s*.06,'#d9b6e2')}c.strokeStyle='#8fa56a';c.lineWidth=s*.07;c.beginPath();c.moveTo(0,-s*.3);c.lineTo(s*.04,-s*.56);c.stroke();leaf(c,s,.02,-.48,-.2)},
 orange(c,s){dot(c,0,s*.04,s*.46,'#ee9a3a');dot(c,-s*.06,-s*.02,s*.36,'#f5ae52');dot(c,0,-s*.36,s*.05,'#5f6f3c');leaf(c,s,.02,-.42,-.4);shine(c,s)},
 lychee(c,s){dot(c,0,s*.06,s*.44,'#cf5560');for(let i=0;i<12;i++)dot(c,Math.cos(i*2.4)*s*.1*Math.sqrt(i),s*.06+Math.sin(i*2.4)*s*.1*Math.sqrt(i),s*.05,'#e98890');leaf(c,s,-.04,-.42,-.3);shine(c,s)},
 haw(c,s){c.strokeStyle='#c9a36a';c.lineWidth=s*.07;c.beginPath();c.moveTo(0,-s*.6);c.lineTo(0,s*.66);c.stroke();for(const y of[-.32,0,.32]){dot(c,0,y*s,s*.21,'#c43a32');ell(c,-s*.07,(y-.06)*s,s*.06,s*.04,-.5,'rgba(255,255,255,.8)')}},
 /* 会消失的金果子 */
 gold(c,s,t){c.save();c.rotate(Math.sin(t*2)*.16);c.fillStyle='#f4c243';c.beginPath();for(let i=0;i<10;i++){const a=i*TAU/10-Math.PI/2,r=i%2?s*.28:s*.58;c.lineTo(Math.cos(a)*r,Math.sin(a)*r)}c.closePath();c.lineJoin='round';c.lineWidth=s*.14;c.strokeStyle='#f4c243';c.stroke();c.fill();ell(c,-s*.1,-s*.14,s*.13,s*.08,-.6,'#fff3c4');c.restore()},
 /* 道具：泡泡盾、磁石、慢一点的沙漏、蜕皮 */
 shield(c,s,t){c.fillStyle='rgba(206,236,246,.5)';dot(c,0,0,s*.56);c.strokeStyle='#fff';c.lineWidth=s*.08;c.beginPath();c.arc(0,0,s*.56,0,TAU);c.stroke();c.lineWidth=s*.09;c.beginPath();c.arc(0,0,s*.38,3.6,4.600);c.stroke()},
 magnet(c,s){c.lineWidth=s*.26;c.strokeStyle='#c9473a';c.beginPath();c.arc(0,-s*.06,s*.32,Math.PI,0);c.lineTo(s*.32,s*.24);c.moveTo(-s*.32,-s*.06);c.lineTo(-s*.32,s*.24);c.stroke();c.strokeStyle='#f3ead8';c.beginPath();c.moveTo(-s*.32,s*.22);c.lineTo(-s*.32,s*.44);c.moveTo(s*.32,s*.22);c.lineTo(s*.32,s*.44);c.stroke()},
 slow(c,s){c.fillStyle='#f6efdc';c.beginPath();c.moveTo(-s*.34,-s*.46);c.lineTo(s*.34,-s*.46);c.lineTo(s*.05,0);c.lineTo(s*.34,s*.46);c.lineTo(-s*.34,s*.46);c.lineTo(-s*.05,0);c.closePath();c.fill();c.fillStyle='#e0a53f';c.beginPath();c.moveTo(-s*.2,-s*.24);c.lineTo(s*.2,-s*.24);c.lineTo(0,s*.02);c.closePath();c.fill();c.beginPath();c.moveTo(-s*.24,s*.44);c.quadraticCurveTo(0,s*.1,s*.24,s*.44);c.fill();c.fillStyle='#8a5a36';c.fillRect(-s*.42,-s*.56,s*.84,s*.12);c.fillRect(-s*.42,s*.44,s*.84,s*.12)},
 shed(c,s){c.save();c.rotate(-.5);ell(c,0,0,s*.56,s*.27,0,'#8fb872');c.strokeStyle='#e8f1cf';c.lineWidth=s*.06;c.beginPath();c.moveTo(-s*.5,0);c.lineTo(s*.5,0);for(const x of[-.25,0,.25]){c.moveTo(x*s,0);c.lineTo((x+.14)*s,-s*.17);c.moveTo(x*s,0);c.lineTo((x+.14)*s,s*.17)}c.stroke();c.restore()}
};
const PW={shield:['泡泡：撞一次也没事','Bubble: one free bump'],magnet:['磁石：果子自己过来','Magnet: fruit comes to you'],slow:['沙漏：慢下来','Hourglass: slow down'],shed:['蜕皮：短了一截','Shed: a bit shorter']};

/* ───── 小蛇的花色：分数到了就能换 ───── */
const SKIN=[
{n:['青竹','Bamboo'],at:0,a:'#4f8a5b',b:'#86b86f',o:'#2c5238',m:'band'},
{n:['珊瑚','Coral'],at:0,a:'#d9644a',b:'#f3c9a0',o:'#8a3226',m:'band'},
{n:['蜜蜂','Honey'],at:30,a:'#eeb63f',b:'#3c2c22',o:'#7a5216',m:'thin'},
{n:['青花','Porcelain'],at:60,a:'#f4f1e6',b:'#3d66a3',o:'#2f4d80',m:'flower'},
{n:['葡萄','Grape'],at:100,a:'#7c4f93',b:'#e2b5d6',o:'#47285a',m:'dots'},
{n:['星夜','Starry'],at:160,a:'#26335e',b:'#f4c95a',o:'#131c3a',m:'star'}
];
const best=()=>+G.store.get('best_snake',0),skin=()=>{const i=+G.store.get('snake_skin',0);return SKIN[i]&&best()>=SKIN[i].at?i:0};

let M,S,X0,Y0,hx,hy,ang,tgt,tr,len,lenT,food,gold,item,score,st,mvd,ph=0,dead,P=[],pops=[],obs=[],pl,ate,bl=[],combo,lastT,sh,mag,slow,inv,bg,ban,shake,fx=[],wipe,sk,tong,nItem;
const V=()=>(5.1+Math.min(3.4,pl*.42+ate*.05+score*.004))*(slow>0?.62:1);
const geo=()=>{S=Math.min((G.W-16)/N,34);M=Math.max(13,Math.min(24,Math.floor((G.H-16)/S)));X0=(G.W-S*N)/2;Y0=(G.H-S*M)/2};
const place=()=>PLACE[pl%5];
/* 地面画一次存起来 */
function ground(){const d=Math.min(2,devicePixelRatio||1);bg=document.createElement('canvas');bg.width=G.W*d;bg.height=G.H*d;const c=bg.getContext('2d'),p=place();c.scale(d,d);c.fillStyle=p.bg;c.fillRect(0,0,G.W,G.H);const x=X0-3,y=Y0-3,w=S*N+6,h=S*M+6;c.save();c.shadowColor='rgba(0,0,0,.25)';c.shadowBlur=16;c.shadowOffsetY=4;c.fillStyle=p.edge;c.beginPath();c.roundRect(x-3,y-3,w+6,h+6,20);c.fill();c.restore();c.save();c.beginPath();c.roundRect(x,y,w,h,17);c.clip();c.translate(x,y);p.base(c,w,h,rng(77+pl*13));c.restore();
 const e=document.querySelector('#game');if(G.cur&&G.cur.id==='snake'&&e){e.style.setProperty('--g',p.bg);e.style.setProperty('--gi',p.ink);const m=document.querySelector('meta[name=theme-color]');if(m)m.content=p.bg}
 fx=p.night?Array.from({length:16},(_,i)=>({x:Math.random()*N,y:Math.random()*M,s:i})):p.snow?Array.from({length:38},()=>({x:Math.random()*N,y:Math.random()*M,v:.5+Math.random()*.9,r:1+Math.random()*1.8})):pl%5===0?Array.from({length:2},(_,i)=>({x:3+i*6,y:4+i*7,s:i*3})):[]}
const free=(x,y,d,own)=>!tr.some((p,i)=>i%2===0&&Math.hypot(p[0]-x,p[1]-y)<d)&&!obs.some(o=>o!==own&&Math.hypot(o.x-x,o.y-y)<o.r+.75)&&![food,gold,item].some(f=>f&&Math.hypot(f[0]-x,f[1]-y)<1.2);
const spot=(d=1.3)=>{let x,y,k=0;do{x=1+G.rand(1000)/999*(N-2);y=1+G.rand(1000)/999*(M-2)}while(k++<120&&(!free(x,y,d)||Math.hypot(hx-x,hy-y)<2));return[x,y]};
const put=()=>{food=null;const f=spot();f.k=place().fr[G.rand(2)];f.t=ph;food=f};
/* 越往后石头越多，但正前方和四角留空 */
function rocks(){obs=[];const n=pl===0?0:Math.min(7,1+pl);for(let i=0;i<n;i++){let k=0,x,y;const r=.62+G.rand(30)/100;do{x=2+G.rand(1000)/999*(N-4);y=2+G.rand(1000)/999*(M-4)}while(k++<200&&(Math.hypot(x-hx,y-hy)<4||!free(x,y,1.5)||obs.some(o=>Math.hypot(o.x-x,o.y-y)<3.1)));if(k<200)obs.push({x,y,r,i,g:0})}}
const aim=a=>{if(Math.abs(dA(tgt,a))>.7)G.tone(300,.05,.05,'triangle');tgt=a};
const hud=()=>G.hud(`<b>${score}</b><small>${T(...place().n)}${combo>1&&ph-lastT<3.2?T(` · 连吃 ×${combo}`,` · combo ×${combo}`):''}</small>`);
const burst=(x,y,k,n=10)=>{for(let i=0;i<n;i++){const a=Math.random()*TAU,v=1.5+Math.random()*4;P.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v,a:1,k:k[i%k.length],r:.07+Math.random()*.1})}},pop=(x,y,t)=>pops.push({x,y,t,a:1});
const die=()=>{dead=true;shake=.4;burst(hx,hy,[SKIN[sk].a,SKIN[sk].b,'#fff'],18);G.noise(.25,.3,300);G.tone(110,.3,.2,'triangle');const nx=SKIN.find(s=>s.at>Math.max(best(),score)),un=SKIN.filter(s=>s.at>best()&&s.at<=score);
 G.over(score,{text:un.length?T(`新花色：${un.map(s=>s.n[0]).join('、')}`,`New skin: ${un.map(s=>s.n[1]).join(', ')}`):nx?T(`再 ${nx.at-score} 分换「${nx.n[0]}」`,`${nx.at-score} more for ${nx.n[1]}`):T(`走到${place().n[0]}`,`Reached: ${place().n[1]}`),wait:900})};
/* 撞上了：有泡泡就弹开，没有就结束 */
const bump=(nx,ny)=>{if(inv>0)return false;if(!sh)return die(),true;sh=0;inv=1.6;burst(hx,hy,['#dff3fa','#fff'],16);G.noise(.12,.25,2600);G.tone(720,.16,.12);const d=ang;ang=tgt=Math.atan2(Math.sin(d)*(ny?-1:1),Math.cos(d)*(nx?-1:1));if(!nx&&!ny)inv=1.6;hud();return true};
/* 吃够八个，去下一个地方：蜕一层皮，身子短一截 */
function next(){wipe={a:1,c:bg};pl++;ate=0;lenT=Math.max(4,lenT*.55);len=Math.min(len,lenT);gold=item=null;ground();rocks();put();ban={a:3};inv=Math.max(inv,1.2);[0,4,7,12,16].forEach((x,i)=>G.tone(392*2**(x/12),.3,.1,'triangle',i*.08));G.ev('snake_place');hud()}

function eat(x,y,v,k){combo=ph-lastT<3.2?Math.min(5,combo+1):1;lastT=ph;const g=v*combo;score+=g;lenT+=v>1?1.6:1.15;bl.push(0);burst(x,y,k,v>1?18:10);pop(x,y,'+'+g);G.note(Math.min(10,combo*2-2+(v>1?3:0)));v>1&&[7,12].forEach((q,i)=>G.tone(523*2**(q/12),.25,.1,'triangle',.07+i*.07));try{navigator.vibrate&&navigator.vibrate(8)}catch(e){}}

G.add({id:'snake',sec:'solo',score:()=>score,u:[' 分',''],bg:'#b9cba0',ink:'#22301f',name:['贪吃蛇','Snake'],line:['一条小蛇，走五个地方','One small snake, five places'],
 how:['手指往哪滑，它就往哪游。连着吃，分数翻倍；吃够八个，去下一个地方。','Swipe to steer. Eat quickly for combos. Eight fruits takes you to the next place.'],
 cover:'',info(){const b=best(),s=skin();return`<div class="sk">${SKIN.map((k,i)=>`<button data-k="${i}" class="${i===s?'on':''}" ${b<k.at?'disabled':''}><canvas width="108" height="72"></canvas><small>${b<k.at?T(`${k.at} 分`,`${k.at} pts`):T(...k.n)}</small></button>`).join('')}</div>`},
 picked(s){const one=(q,i)=>{const c=q.querySelector('canvas').getContext('2d');c.save();c.scale(2,2);body(c,Array.from({length:30},(_,j)=>[41-j*1.18,18+Math.sin(j*.24+.3)*7]),13,SKIN[i],0,0);c.restore()};s.querySelectorAll('[data-k]').forEach(b=>{const i=+b.dataset.k;one(b,i);b.onclick=()=>{G.store.set('snake_skin',i);sk=i;s.querySelectorAll('[data-k]').forEach(x=>x.classList.toggle('on',x===b));G.note(i)}})},
 init(){pl=0;geo();hx=N*.5;hy=G.state==='ready'?M*.26:M/2;ang=tgt=0;len=lenT=G.state==='ready'?8:4;tr=Array.from({length:60},(_,i)=>[hx+(G.state==='ready'?2.5:0)-i*.15,hy+(G.state==='ready'?Math.sin(i*.16)*1.1:0)]);if(G.state==='ready')hx+=2.5;score=0;ate=0;dead=false;P=[];pops=[];obs=[];bl=[];combo=0;lastT=-9;sh=0;mag=slow=inv=0;gold=item=null;st=null;ban=null;wipe=null;shake=0;sk=skin();tong=0;nItem=4;ground();put();if(G.state==='ready')food=Object.assign([N*.5+4,M*.14],{k:'cherry',t:0});else hud()},
 resize(){if(G.state==='ready')return this.init();const m=M;geo();M=m;S=Math.min(S,(G.H-12)/M);X0=(G.W-S*N)/2;Y0=(G.H-S*M)/2;ground()},
 down(x,y){st=[x,y];mvd=false},
 move(x,y){if(!st)return;const dx=x-st[0],dy=y-st[1],l=Math.hypot(dx,dy);if(l>14){mvd=true;aim(Math.atan2(dy,dx));st=[x-dx/l*14,y-dy/l*14]}},
 up(x,y){if(st&&!mvd&&x===x)aim(Math.atan2((y-Y0)/S-hy,(x-X0)/S-hx));st=null},
 key(k){const d={ArrowUp:-Math.PI/2,ArrowDown:Math.PI/2,ArrowLeft:Math.PI,ArrowRight:0,w:-Math.PI/2,s:Math.PI/2,a:Math.PI,d:0}[k];if(d!==undefined)aim(d);return d!==undefined},
 idle(dt){ph+=dt;amb(dt)},
 update(dt){ph+=dt;amb(dt);if(dead)return;mag=Math.max(0,mag-dt);slow=Math.max(0,slow-dt);inv=Math.max(0,inv-dt);
  const v=V(),d=dA(ang,tgt),w=v/RT*dt;ang+=Math.abs(d)<=w?d:(d<0?-w:w);hx+=Math.cos(ang)*v*dt;hy+=Math.sin(ang)*v*dt;
  const m=LW/2-.1;let nx=hx<m||hx>N-m,ny=hy<m||hy>M-m;if(nx||ny){if(inv>0){hx=cl(hx,m,N-m);hy=cl(hy,m,M-m);ang=tgt=Math.atan2(Math.sin(ang)*(ny?-1:1),Math.cos(ang)*(nx?-1:1))}else{const a=bump(nx,ny);if(dead)return;if(a){hx=cl(hx,m,N-m);hy=cl(hy,m,M-m)}}}
  tr.unshift([hx,hy]);len+=cl(lenT-len,-v*dt*2,v*dt*.8);
  let a=0,hit=false;for(let i=1;i<tr.length;i++){const p=tr[i-1],q=tr[i],l=Math.hypot(q[0]-p[0],q[1]-p[1]);if(a+l>=len){const t=l?(len-a)/l:0;tr[i]=[p[0]+(q[0]-p[0])*t,p[1]+(q[1]-p[1])*t];tr.length=i+1;break}a+=l;if(a>3.4&&Math.hypot(q[0]-hx,q[1]-hy)<LW*.7)hit=true}
  if((hit||obs.some(o=>Math.hypot(o.x-hx,o.y-hy)<o.r+LW/2-.16))&&inv<=0){bump(0,0);if(dead)return}
  if(mag>0)for(const f of[food,gold])if(f){const x=hx-f[0],y=hy-f[1],l=Math.hypot(x,y);if(l<4.5){f[0]+=x/l*dt*6;f[1]+=y/l*dt*6}}
  bl=bl.map(b=>b+dt*9).filter(b=>b<len);
  if(gold&&(gold.l-=dt)<=0)gold=null;if(item&&(item.l-=dt)<=0)item=null;
  if(gold&&Math.hypot(hx-gold[0],hy-gold[1])<.98){eat(gold[0],gold[1],5,['#f4c243','#fff3c4','#e98a3a']);gold=null;hud()}
  if(item&&Math.hypot(hx-item[0],hy-item[1])<.98){const k=item.k;if(k==='shield')sh=1;else if(k==='magnet')mag=9;else if(k==='slow')slow=7;else lenT=Math.max(4,lenT-5);ban={a:1.8,t:T(...PW[k])};burst(item[0],item[1],['#fff','#f3ead8','#e0a53f'],14);[0,5,9].forEach((x,i)=>G.tone(523*2**(x/12),.2,.1,'triangle',i*.06));item=null;hud()}
  if(Math.hypot(hx-food[0],hy-food[1])<.98){const[x,y]=food;eat(x,y,1,['#e0574a','#f3c27a','#86b86f']);ate++;if(ate>=8){next();return}put();if(ate===3||ate===6){gold=spot();gold.k='gold';gold.l=7;gold.t=ph}if(--nItem<=0){nItem=5;const K=['shield','magnet','slow'].filter(k=>k!=='shield'||!sh).concat(len>14?['shed','shed']:[]);item=spot();item.k=K[G.rand(K.length)];item.l=10;item.t=ph}hud()}},
 draw(c,W,H){c.save();if(shake>0)c.translate((Math.random()-.5)*14*shake,(Math.random()-.5)*14*shake);c.drawImage(bg,0,0,W,H);const p=place(),X=x=>X0+x*S,Y=y=>Y0+y*S;
  for(const o of obs){c.save();c.translate(X(o.x),Y(o.y));const g=Math.min(1,o.g);c.scale(g,g);p.ob(c,o.r*S,o.i,ph);c.restore()}
  for(const f of[food,item,gold])if(f){const b=Math.min(1,(ph-f.t)*4),u=b<1?b*(2-b)*1.1:1+Math.sin(ph*4+f[0])*.05,x=X(f[0]),y=Y(f[1]),big=f.k==='gold'||PW[f.k]?1.02:.98;if(f.l<2.5&&Math.sin(ph*16)<-.2)continue;if(big>1){const g=c.createRadialGradient(x,y,S*.2,x,y,S*1.15);g.addColorStop(0,p.glow+'cc');g.addColorStop(1,p.glow+'00');c.fillStyle=g;c.fillRect(x-S*1.2,y-S*1.2,S*2.4,S*2.4)}c.fillStyle=p.night?'rgba(5,10,28,.35)':'rgba(40,40,30,.2)';ell(c,x+S*.04,y+S*.5,S*.34,S*.1);c.save();c.translate(x,y+Math.sin(ph*3+f[1])*S*.05);c.scale(u,u);FR[f.k](c,S*big,ph);c.restore()}
  if(mag>0){c.strokeStyle=`rgba(255,255,255,${.25+Math.sin(ph*8)*.1})`;c.lineWidth=1.5;c.beginPath();c.arc(X(hx),Y(hy),S*(1+(ph*2%1)*2.6),0,TAU);c.stroke()}
  const near=food&&!dead&&G.state==='play'?cl(1.5-(Math.hypot(food[0]-hx,food[1]-hy)-.8)*.9,0,1):0;if(!(inv>0&&Math.sin(ph*26)>.35)||dead)body(c,tr.map(q=>[X(q[0]),Y(q[1])]),S*LW,SKIN[sk],ph,near,{len:len*S,ang:G.state==='ready'?undefined:ang,bl:bl.map(b=>b*S),dead,look:food?[X(food[0]),Y(food[1])]:null});
  if(sh){const x=X(hx),y=Y(hy);c.fillStyle='rgba(214,240,250,.28)';dot(c,x,y,S*.92);c.strokeStyle='rgba(255,255,255,.85)';c.lineWidth=1.8;c.beginPath();c.arc(x,y,S*(.92+Math.sin(ph*5)*.04),0,TAU);c.stroke()}
  for(const q of P){c.globalAlpha=cl(q.a,0,1);dot(c,X(q.x),Y(q.y),q.r*S*(.5+q.a*.7),q.k)}c.globalAlpha=1;
  if(p.night)for(const f of fx){const a=.35+Math.sin(ph*2+f.s*2)*.35;if(a<=0)continue;const x=X(f.x+Math.sin(ph*.4+f.s)*.8),y=Y(f.y+Math.cos(ph*.33+f.s*2)*.8);c.fillStyle=`rgba(255,226,130,${a*.25})`;dot(c,x,y,7);c.fillStyle=`rgba(255,240,180,${a})`;dot(c,x,y,1.9)}else if(p.snow){c.fillStyle='rgba(255,255,255,.95)';for(const f of fx)dot(c,X(f.x),Y(f.y),f.r)}else for(const f of fx){const x=X(f.x),y=Y(f.y),w=Math.abs(Math.sin(ph*9+f.s))*.8+.2;for(const s of[-1,1]){ell(c,x+s*4.500*w,y-1,5.500*w,4.600,s*.5,f.s?'#f3b98f':'#fdf6e4');ell(c,x+s*3.400*w,y+4,3.600*w,3,s*.3,f.s?'#e08f6a':'#f1dfb4')}c.fillStyle='#4a3a2a';ell(c,x,y+1,1.1,4.200)}
  c.textAlign='center';for(const q of pops){c.globalAlpha=cl(q.a*1.6,0,1);c.font=`500 ${22}px "Cormorant Garamond",Georgia,serif`;c.lineWidth=3;c.strokeStyle='rgba(30,24,20,.5)';const y=Y(q.y)-S*.8-(1-q.a)*26,x=cl(X(q.x),X0+34,X0+S*N-34);c.strokeText(q.t,x,y);c.fillStyle='#fff6dc';c.fillText(q.t,x,y)}c.globalAlpha=1;
  if(wipe){c.globalAlpha=wipe.a;c.drawImage(wipe.c,0,0,W,H);c.globalAlpha=1}
  if(ban&&G.state==='play'){const a=cl(ban.a*1.6,0,1),t=ban.t;c.globalAlpha=a;const y=Y0+S*M*(t?.1:.26);if(t){c.font='500 16px -apple-system,"PingFang SC",sans-serif';const w=c.measureText(t).width+32;c.fillStyle='rgba(31,28,25,.82)';c.beginPath();c.roundRect(W/2-w/2,y-19,w,36,18);c.fill();c.fillStyle='#fff6dc';c.fillText(t,W/2,y+5)}else{c.fillStyle='rgba(31,28,25,.74)';c.beginPath();c.roundRect(W/2-118,y-38,236,82,16);c.fill();c.fillStyle='#f3d8a0';c.font='14px -apple-system,"PingFang SC",sans-serif';c.fillText(T(`第 ${pl+1} 站`,`Stop ${pl+1}`),W/2,y-13);c.fillStyle='#fff6dc';c.font=T('300 27px "Noto Serif SC","Songti SC",serif','400 31px "Cormorant Garamond",Georgia,serif');c.fillText(T(...p.n),W/2,y+22)}c.globalAlpha=1}c.restore()},
 test:{state:()=>({x:hx,y:hy,ang,tgt,len,score,food:[...food],N,M,S,X0,Y0,dead,pl,ate,obs,sh,item,gold,combo}),set:o=>{if(o.ate!==undefined)ate=o.ate;if(o.sh!==undefined)sh=o.sh;if(o.item){item=Object.assign([o.item[0],o.item[1]],{k:o.item[2],l:9,t:0})}if(o.pl!==undefined){pl=o.pl-1;next()}}}
});
/* 粒子、飘字、雪和蝴蝶 */
function amb(dt){shake=Math.max(0,shake-dt);if(ban&&(ban.a-=dt)<=0)ban=null;if(wipe&&(wipe.a-=dt*1.8)<=0)wipe=null;for(const o of obs)o.g+=dt*3;P=P.filter(q=>(q.a-=dt*1.9)>0);for(const q of P){q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=.95;q.vy=q.vy*.95+dt*3}pops=pops.filter(q=>(q.a-=dt*1.1)>0);
 const p=place();if(p.snow)for(const f of fx){f.y+=f.v*dt;f.x+=Math.sin(ph+f.r*9)*dt*.25;if(f.y>M){f.y=0;f.x=Math.random()*N}}else if(!p.night)for(const f of fx){f.x+=Math.cos(ph*.7+f.s)*dt*.9;f.y+=Math.sin(ph*.9+f.s*2)*dt*.8;f.x=cl(f.x,.5,N-.5);f.y=cl(f.y,.5,M-.5)}}

/* ───── 画小蛇：圆滚滚的身子带花纹，吃下去的果子会鼓着往后走，眼睛盯着果子 ───── */
function body(c,Q,w,k,t,near,o={}){const A=[],n=Q.length;let L=0;A.push(0);for(let i=1;i<n;i++)A.push(L+=Math.hypot(Q[i][0]-Q[i-1][0],Q[i][1]-Q[i-1][1]));const tot=Math.min(L,o.len||L),pts=[],step=Math.max(1.6,w*.13);let j=0;
 for(let d=0;d<=tot;d+=step){while(j<n-2&&A[j+1]<d)j++;const s=A[j+1]-A[j]||1,u=cl((d-A[j])/s,0,1),x=Q[j][0]+(Q[j+1][0]-Q[j][0])*u,y=Q[j][1]+(Q[j+1][1]-Q[j][1])*u;const tl=cl((tot-d)/(w*2.600),0,1);let r=w/2*(.2+.8*Math.sin(tl*Math.PI/2));for(const b of o.bl||[]){const e=Math.abs(d-b)/(w*.7);if(e<1)r+=w*.16*(1-e*e)}pts.push([x,y,r,d])}
 if(pts.length<2)return;c.save();c.lineCap='round';const run=(f,k,dx=0,dy=0)=>{c.fillStyle=k;for(let i=pts.length-1;i>=0;i--){c.beginPath();c.arc(pts[i][0]+dx,pts[i][1]+dy,f(pts[i][2]),0,TAU);c.fill()}};
 run(r=>r+1,'rgba(20,20,20,.16)',w*.08,w*.18);run(r=>r+w*.07,k.o);run(r=>r,k.a);
 /* 花纹 */
 const nr=i=>{const a=pts[Math.max(0,i-2)],b=pts[Math.min(pts.length-1,i+2)],x=b[0]-a[0],y=b[1]-a[1],l=Math.hypot(x,y)||1;return[x/l,y/l]};let z=0,lastD=-1;const gap={band:.62,thin:.5,flower:1.05,dots:.5,star:.82}[k.m]*w;for(let i=0;i<pts.length;i++){const[x,y,r,d]=pts[i];if(d<w*.9||d-lastD<gap||r<w*.2)continue;lastD=d;z++;const[tx,ty]=nr(i);
  if(k.m==='band'||k.m==='thin'){c.strokeStyle=k.b;c.lineWidth=w*(k.m==='band'?.2:.17);c.beginPath();const g=r*.74,cv=w*.17;c.moveTo(x-ty*g,y+tx*g);c.quadraticCurveTo(x-tx*cv*2,y-ty*cv*2,x+ty*g,y-tx*g);c.stroke()}
  else if(k.m==='dots'){const s=z%2?1:-1;dot(c,x-ty*r*.4*s,y+tx*r*.4*s,w*.11,k.b)}
  else if(k.m==='star'){if(z%2)flower(c,x,y,w*.13,k.b,'#fff6d8',4);else{dot(c,x-ty*r*.5,y+tx*r*.5,w*.05,'#fff6d8');dot(c,x+ty*r*.45,y-tx*r*.45,w*.045,k.b)}}
  else if(z%2)flower(c,x,y,w*.2,k.b,'#f4f1e6');else{dot(c,x-ty*r*.5,y+tx*r*.5,w*.06,k.b);dot(c,x+ty*r*.5,y-tx*r*.5,w*.06,k.b)}}
 /* 背上一道高光 */
 c.globalAlpha=.22;c.strokeStyle='#fff';c.lineWidth=w*.13;c.lineJoin='round';c.beginPath();for(let i=3;i<pts.length*.86;i++)c.lineTo(pts[i][0]-w*.15,pts[i][1]-w*.17);c.stroke();c.globalAlpha=1;
 /* 头 */
 const[hx,hy]=pts[0],nq=nr(0),a=o.ang===undefined?Math.atan2(-nq[1],-nq[0]):o.ang,r=w*.66;c.translate(hx,hy);c.rotate(a);
 const tg=!o.dead&&Math.sin(t*1.7)>.82&&near<.2;if(tg){c.strokeStyle='#d64a4a';c.lineWidth=w*.07;c.beginPath();c.moveTo(r*.9,0);c.lineTo(r*1.45,0);c.lineTo(r*1.7,-r*.18);c.moveTo(r*1.45,0);c.lineTo(r*1.7,r*.18);c.stroke()}
 ell(c,w*.1,0,r*1.12,r,0,k.o);ell(c,w*.1,0,r*1.12-w*.07,r-w*.07,0,k.a);ell(c,w*.02,-r*.36,r*.55,r*.2,0,'rgba(255,255,255,.2)');
 if(near>.05){c.fillStyle='#7a2620';c.beginPath();c.moveTo(r*.5,0);c.arc(r*.5,0,r*.72,-.75*near,.75*near);c.closePath();c.fill();ell(c,r*.86,0,r*.2*near,r*.16*near,0,'#ee8d7a')}
 for(const s of[-1,1]){ell(c,r*.62,s*r*.66,r*.17,r*.12,0,'rgba(238,130,110,.55)');const ex=r*.2,ey=s*r*.5,er=r*.36;dot(c,ex,ey,er+w*.02,k.o);dot(c,ex,ey,er,'#fffdf6');if(o.dead){c.strokeStyle='#22201e';c.lineWidth=w*.07;c.beginPath();c.moveTo(ex-er*.45,ey-er*.45);c.lineTo(ex+er*.45,ey+er*.45);c.moveTo(ex+er*.45,ey-er*.45);c.lineTo(ex-er*.45,ey+er*.45);c.stroke();continue}let px=er*.3,py=0;if(o.look){const q=Math.atan2(o.look[1]-hy,o.look[0]-hx)-a;px=Math.cos(q)*er*.36;py=Math.sin(q)*er*.36}if(Math.sin(t*1.3+.5)>.992){c.fillStyle=k.a;dot(c,ex,ey,er);c.strokeStyle='#22201e';c.lineWidth=w*.05;c.beginPath();c.moveTo(ex,ey-er*.7);c.lineTo(ex,ey+er*.7);c.stroke()}else{dot(c,ex+px,ey+py,er*.6,'#22201e');dot(c,ex+px+er*.16,ey+py-er*.2,er*.2,'#fff')}}
 c.restore()}
})();
