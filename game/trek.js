/* 小游戏 · 提灯夜行：六个地方，一盏灯。地形和规则在 trek-world.js，这里只管画面、声音和进度 */
(function(){
"use strict";
const G=Game,T=G.T,Q=TrekWorld,TAU=Math.PI*2,R=Math.random,DT=1/60,LAMPS=5,cl=(v,a,b)=>Math.max(a,Math.min(b,v)),mix=(a,b,t)=>a+(b-a)*t;
const INK='#1b1c26',NIGHT='#24344a',TEAL='#2d4f54',SLATE='#8d9bb5',BONE='#efe5d1',PAPER='#e4d3b3',GOLD='#dca850',CLAY='#bd5238',CORAL='#e08a66',WINE='#6a2a30',SAGE='#7d9471',SAND='#cf9f74';
const rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const line=(c,k,w,a,...p)=>{c.strokeStyle=k;c.lineWidth=w;c.globalAlpha=a;c.beginPath();c.moveTo(p[0],p[1]);for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.stroke()};
const arc=(c,k,w,a,x,y,r,s=0,e=TAU)=>{c.strokeStyle=k;c.lineWidth=w;c.globalAlpha=a;c.beginPath();c.arc(x,y,r,s,e);c.stroke()};
/* 六个地方：底色、圆、地面、人的轮廓色；far、mid 画两层远景，左右能接上 */
const LOOK={
bamboo:{n:['竹林','Bamboo'],bg:TEAL,ink:BONE,moon:BONE,gr:INK,ed:SAGE,out:INK,
 far(c,w,h,b,r){for(let i=0;i<24;i++){const x=(i+.2+r()*.6)*w/24,t=3+r()*4;for(let j=-2;j<=2;j++)line(c,SAGE,1,.5,x+j*t/4,-10,x+j*t/4,h);for(let y=r()*60;y<h;y+=64+r()*20)line(c,TEAL,2.4,1,x-t,y,x+t,y)}},
 mid(c,w,h,b,r){for(let i=0;i<7;i++){const x=(i+.3+r()*.4)*w/7,t=9;c.globalAlpha=1;c.fillStyle=INK;c.fillRect(x-t,-10,t*2,h+20);for(let j=-3;j<=3;j++)line(c,SAGE,1.1,.6,x+j*2.5,-10,x+j*2.5,h);for(let y=r()*90;y<h;y+=104+r()*30){line(c,INK,4,1,x-t-1,y,x+t+1,y);line(c,SAGE,1.2,.9,x-t-2,y-3,x+t+2,y-3);if(r()<.6){const d=r()<.5?-1:1;for(let k=0;k<5;k++){c.strokeStyle=k%2?SAGE:BONE;c.lineWidth=1.3;c.globalAlpha=k%2?.8:.4;c.beginPath();c.moveTo(x+d*t,y);c.quadraticCurveTo(x+d*(34+k*5),y-16+k*9,x+d*(58+k*4),y+6+k*13);c.stroke()}}}}}},
ferry:{n:['渡口','The ferry'],bg:SAND,ink:INK,moon:BONE,gr:WINE,ed:BONE,out:INK,water:NIGHT,
 far(c,w,h,b,r){const f=x=>b-70-46*Math.sin(x/w*TAU)-26*Math.sin(x/w*TAU*3+1);for(let k=0;k<46;k++){c.strokeStyle=k%6?WINE:CLAY;c.globalAlpha=Math.max(.2,.75-k*.012);c.lineWidth=1.2;c.beginPath();for(let x=0;x<=w;x+=10)c.lineTo(x,f(x)+k*5);c.stroke()}},
 mid(c,w,h,b,r){for(let i=0;i<4;i++){const x=(i+.2+r()*.5)*w/4;for(let j=0;j<12;j++){const l=60+r()*90,d=(r()-.35)*54,x0=x+j*5;c.strokeStyle=INK;c.globalAlpha=.9;c.lineWidth=1.5;c.beginPath();c.moveTo(x0,b+60);c.quadraticCurveTo(x0,b-l*.4,x0+d,b-l);c.stroke();if(j%3===0){c.lineWidth=5;c.lineCap='round';c.beginPath();c.moveTo(x0+d,b-l);c.lineTo(x0+d-d*.1,b-l+17);c.stroke();c.lineCap='butt'}}}}},
snow:{n:['雪岭','Snow ridge'],bg:NIGHT,ink:BONE,moon:PAPER,gr:BONE,ed:SLATE,out:INK,snow:1,
 far(c,w,h,b,r){for(const[x,H,W]of[[.14,230,190],[.42,310,240],[.74,250,210],[.95,180,150]])for(const o of[-w,0,w]){const X=x*w+o,y0=h,G0=H+h-b-30,W1=W*G0/H;c.fillStyle=NIGHT;c.globalAlpha=1;c.beginPath();const P0=y0-G0;c.moveTo(X-W1,y0);c.lineTo(X,P0);c.lineTo(X+W1,y0);c.fill();for(let k=0;k<64;k++){const t=k/63;line(c,k%5?SLATE:BONE,1.1,t<.56?.78:.26,X,P0,X+mix(-W1,W1,t),y0)}for(let k=0;k<17;k++){const u=k/8-1,q=H*(.2+.07*Math.abs(Math.sin(k*2.4)));line(c,BONE,2,u<.15?1:.55,X,P0,X+u*W*q/H,P0+q)}}},
 mid(c,w,h,b,r){for(let i=0;i<8;i++){const x=(i+.15+r()*.7)*w/8,H=90+r()*90;for(let y=0;y<H;y+=4.5){const q=(y/H),s=((y%26)/26*.5+.5)*q*H*.27;line(c,y%27<5?BONE:TEAL,2.4,1,x-s,b+20-H+y,x+s,b+20-H+y)}line(c,INK,4,1,x,b+14,x,h)}}},
city:{n:['旧城','The old city'],bg:PAPER,ink:INK,moon:CORAL,gr:TEAL,ed:BONE,out:INK,
 far(c,w,h,b,r){for(let i=0;i<9;i++){const x=(i+.1)*w/9,W=w/9*.74,H=110+r()*170,y=b+40-H;for(let k=0;k<=W;k+=4)line(c,SAND,1.3,.85,x+k,y+(i%3===1?Math.abs(k-W/2)*.7:0),x+k,h);if(i%3!==1)line(c,SAND,3,1,x-5,y,x+W+5,y);for(let a=0;a<3;a++){const X=x+W*(.2+a*.3),Y=y+50;c.globalAlpha=1;c.fillStyle=PAPER;c.beginPath();c.arc(X,Y,7,Math.PI,0);c.lineTo(X+7,Y+24);c.lineTo(X-7,Y+24);c.fill()}}},
 mid(c,w,h,b,r){for(let i=0;i<4;i++){const x=(i+.12)*w/4,W=w/4*.62,H=170+r()*70,y=b+40-H,q=W/2;for(let k=0;k<16;k++){const s=k*1.9;c.strokeStyle=k%5?TEAL:NIGHT;c.globalAlpha=.9;c.lineWidth=1.3;c.beginPath();c.moveTo(x+s,h);c.lineTo(x+s,y+q);c.arc(x+q,y+q,q-s,Math.PI,i%2?TAU*.86:0);if(!(i%2))c.lineTo(x+W-s,h);c.stroke()}}}},
cloud:{n:['云海','Sea of clouds'],bg:SLATE,ink:INK,moon:BONE,gr:NIGHT,ed:BONE,out:INK,isle:1,
 far(c,w,h,b,r){for(let i=0;i<9;i++){const x=(i+r()*.8)*w/9,y=b*(.3+r()*.75),q=26+r()*40;for(const o of[-w,0,w])for(let k=0;k<q;k+=4.4)arc(c,k%3<1?BONE:PAPER,1.3,.7,x+o,y,q-k,Math.PI,TAU)}},
 mid(c,w,h,b,r){for(let i=0;i<7;i++){const x=(i+r()*.6)*w/7,q=48+r()*52;for(const o of[-w,0,w]){c.globalAlpha=1;c.fillStyle=SLATE;c.beginPath();c.arc(x+o,b+70,q,0,TAU);c.fill();for(let k=0;k<q;k+=5)arc(c,k%20===0?NIGHT:BONE,1.6,.95,x+o,b+70,q-k,Math.PI*.96,TAU*1.02)}}for(let j=0;j<4;j++)for(let i=0;i<8;i++)for(const o of[-w,0,w]){const x=(i+(j%2)*.5+.2)*w/8+o,y=b+104+j*40,q=62;c.globalAlpha=1;c.fillStyle=SLATE;c.beginPath();c.arc(x,y,q,Math.PI,TAU);c.fill();for(let k=0;k<q;k+=6)arc(c,k%24===0?NIGHT:BONE,1.5,.9-j*.14,x,y,q-k,Math.PI,TAU)}}},
night:{n:['长夜','The long night'],bg:INK,ink:BONE,moon:SLATE,gr:NIGHT,ed:GOLD,out:INK,
 far(c,w,h,b,r){for(let i=0;i<70;i++){const x=r()*w,y=r()*b*.8;line(c,BONE,1,.35+r()*.4,x-2,y,x+2,y);line(c,BONE,1,.35+r()*.4,x,y-2,x,y+2)}for(let k=0;k<52;k++){c.strokeStyle=k%6?SLATE:BONE;c.globalAlpha=Math.max(.1,.5-k*.012);c.lineWidth=1;c.beginPath();for(let x=0;x<=w;x+=8){const u=x/w*TAU;c.lineTo(x,b-80+k*6-50*Math.abs(Math.sin(u*2))-28*Math.abs(Math.sin(u*3+.5)))}c.stroke()}},
 mid(c,w,h,b,r){for(let i=0;i<6;i++){const x=(i+.2+r()*.5)*w/6,H=80+r()*120;for(let k=-5;k<=5;k++){c.strokeStyle=k%3?SLATE:BONE;c.globalAlpha=.55;c.lineWidth=1.2;c.beginPath();c.moveTo(x+k*4,h);c.bezierCurveTo(x+k*3,b-H*.3,x+k*9-12,b-H*.5,x+k*13+(k>0?16:-16),b-H+Math.abs(k)*11);c.stroke()}}}}};
const IDS=Q.SCENES.map(s=>s.id),HINT=[['点一下，跳起来','Tap to jump'],['半空中再点一下，跳得更高','Tap again in the air to go higher'],['按住不放，伞会撑开','Hold, and the umbrella opens']];
let w,s,ps,look,bgc,fl,ml,S,vw,vh,by,cx,cy,acc,held,edge,si=0,round=0,score,arrive,lamps,got,stars,cpi,lit,pop,bits,trail,shake,iris,wait,phase,title,run,beat,step,startAt=0,lay='',t0=0,win=0,auto=null,ai=0,low=false;
try{low=matchMedia('(prefers-reduced-motion: reduce)').matches}catch(e){}
/* 进度：走到过哪里、到那里时的分数、每处找到的星 */
const save=()=>{let o={};try{o=JSON.parse(G.store.get('trek_sv','{}'))||{}}catch(e){}return{a:Array.isArray(o.a)?o.a:[0],s:Array.isArray(o.s)?o.s:[],w:+o.w||0}};
const put=o=>G.store.set('trek_sv',JSON.stringify(o)),two=n=>(n&1)+(n>>1&1);
const geo=()=>{S=Math.min(G.W/430,G.H/600,1.35);vw=G.W/S;vh=G.H/S;by=vh*.72};
const lead=()=>w&&w.dark?.33:.24;
const theme=()=>{const e=document.querySelector('#game');e.style.setProperty('--g',look.bg);e.style.setProperty('--gi',look.ink);document.querySelector('meta[name=theme-color]').content=look.bg};
const TW=860;
function moon(c,L,x,y,r){for(let k=-r;k<r;k+=3.4){const q=Math.sqrt(r*r-k*k);line(c,L.moon,mix(1.2,2.9,(k+r)/(2*r)),1,x-q,y+k,x+q,y+k)}}
/* 远景画一次存起来，走的时候只平移 */
function layers(){const key=[look.n[1],G.W,G.H].join();if(key===lay)return;lay=key;const d=Math.min(2,devicePixelRatio||1),mk=(W,H,f)=>{const a=document.createElement('canvas');a.width=Math.ceil(W*S*d);a.height=Math.ceil(H*S*d);const c=a.getContext('2d');c.scale(a.width/W,a.height/H);f(c);return a};
 bgc=mk(vw,vh,c=>{c.fillStyle=look.bg;c.fillRect(0,0,vw,vh);moon(c,look,vw*.68,vh*.24,Math.min(vw*.2,vh*.125,110))});const I=IDS.findIndex(i=>LOOK[i]===look);
 fl=mk(TW,vh,c=>look.far(c,TW,vh,by,rng(11+I)));ml=mk(TW,vh,c=>look.mid(c,TW,vh,by,rng(29+I)))}
const K=()=>round?1.1:1;
function enter(n,keep){si=n;look=LOOK[IDS[n]];w=Q.build(n,K());const c=(window.TREK_COINS||{})[IDS[n]]||[];w.coin=[];for(let i=0;i<c.length;i+=2)w.coin.push({x:c[i],y:c[i+1]});lit=0;cpi=0;got=0;arrive=score;if(!keep)lamps=LAMPS;s=Q.spawn(w,0);ps=s;theme();geo();layers();cx=s.x-vw*lead();cy=0;trail=[];title=2.6;beat=0;acc=0;held=edge=false;ai=0}
const svgLamp=on=>`<svg viewBox="0 0 12 16" width="12" height="16" fill="${on?GOLD:'none'}" stroke="currentColor" stroke-width="1.2" style="margin-right:3px;vertical-align:-1px"><path d="M6 .5v2M3 2.5h6M2.2 4.5h7.6v7H2.2zM4 14h4"/></svg>`;
const hud=()=>G.hud(`<span aria-label="${T(`还有 ${lamps} 盏灯`,`${lamps} lights left`)}">${Array.from({length:LAMPS},(_,i)=>svgLamp(i<lamps)).join('')}</span><b>${score}</b><span><small style="margin:0">${T(...look.n)} ${si+1}/6</small></span>`);
function burst(x,y,k,n,v){for(let i=0;i<n;i++){const a=R()*TAU,q=v*(.3+R());bits.push({x,y,vx:Math.cos(a)*q,vy:Math.sin(a)*q-v*.4,a:1,k:k[i%k.length],l:5+R()*9})}}
const say=(t,x,y)=>pop.push({t,x,y,a:1});
function die(){const why=s.dead;lamps--;phase='dead';wait=.75;shake=low?0:7;burst(s.x,Math.min(s.y-20,120),[GOLD,BONE,GOLD],22,190);G.noise(.22,.22,420);G.tone(196,.3,.16,'triangle');G.tone(131,.5,.16,'triangle',.1);try{navigator.vibrate&&navigator.vibrate(40)}catch(e){}hud();s.dead=why}
function back(){if(lamps<=0){phase='over';const at=si,sc0=arrive,r0=round;G.over(score,{wait:60,title:T(`灯灭在「${look.n[0]}」`,`The light went out in ${look.n[1]}`),text:T(`走到第 ${si+1} 处，共 6 处`,`Place ${si+1} of 6`),retry:{label:T(`从「${look.n[0]}」再走`,`Retry ${look.n[1]}`),go:()=>{round=r0;score=sc0;reset();enter(at);hud()}}});return}
 const on=w.star.map(q=>q.on),cn=w.coin.map(q=>q.on);s=Q.spawn(w,cpi);w.star.forEach((q,i)=>q.on=on[i]);w.coin.forEach((q,i)=>q.on=cn[i]);ps=s;trail=[];phase='in';wait=.5;cx=s.x-vw*lead();held=false;acc=0;ai=0}
const reset=()=>{pop=[];bits=[];trail=[];shake=0;phase='in';wait=.55;win=0;run=0};
/* 走完一处 */
function arriveNext(){const b=300+lamps*50;score+=b;phase='out';wait=.7;[0,4,7,12].forEach((q,i)=>G.tone(330*2**(q/12),.4,.11,'triangle',i*.09));hud()}
function next(){const o=save();if(si<5){const n=si+1;o.a[n]=Math.max(+o.a[n]||0,score);put(o);ev(n);enter(n);phase='in';wait=.6;pop=[];bits=[];G.mark();hud()}else{o.w=1;put(o);phase='end';win=0;hud()}}
const ev=n=>G.ev&&G.ev('trek_'+IDS[n]);
function finale(){phase='over';const tot=save().s.reduce((a,b)=>a+two(b||0),0);G.over(score,{wait:80,title:T('灯送到了','The light made it'),text:T(`六个地方都走完了，藏着的星找到 ${tot}/12`,`All six places crossed, hidden stars ${tot}/12`),retry:{label:T('再走一遍，更快','Again, but faster'),go:()=>{round=1;reset();enter(0);hud()}}})}
/* 声音：每处一个调，走路时隔一拍响一下，很轻 */
const ROOT=[147,165,175,131,196,123],PEN=[0,3,7,10,12,15,10,7],MAJ=[0,4,7,9,12,16,9,7];
function music(dt){beat-=dt;if(beat>0)return;beat+=.42/K();const i=run++,m=[1,4].includes(si)?MAJ:PEN,f=ROOT[si];if(i%8===0)G.tone(f/2,1.3,.07,'sine');if((i*5+si)%8<5)G.tone(f*2**(m[(i*3+(i>>3))%8]/12)*(i%4===2?2:1),.5,.028,'triangle')}
function tick(){ps={x:s.x,y:s.y};if(auto){const h=auto[ai++]===1;if(h&&!held)edge=true;held=h}const E=Q.step(w,s,held,edge,DT);edge=false;
 for(const e of E){if(e==='jump'){G.tone(330,.12,.07,'triangle');G.tone(494,.14,.06,'triangle',.05)}else if(e==='jump2'){G.tone(440,.12,.07,'triangle');G.tone(659,.18,.07,'triangle',.05);burst(s.x,s.y,[look.ink],6,70)}else{G.noise(.04,.06,700);burst(s.x,s.y,[look.ed],3,50)}}
 if(s.glide&&!w.gl)G.noise(.16,.07,900);w.gl=s.glide;trail.push([s.x-5,s.y-27]);if(trail.length>15)trail.shift();
 for(let i=cpi+1;i<w.cp.length;i++)if(s.x>=w.cp[i].x&&s.on>=0){cpi=i;lit=1;G.tone(523,.3,.08,'sine');G.tone(784,.45,.07,'sine',.08)}
 for(const q of w.coin)if(!q.on&&Math.abs(q.x-s.x)<24&&Math.abs(q.y-s.y+18)<32){q.on=1;score+=10;got++;G.note(got%11);burst(q.x,q.y,[GOLD],3,60);hud()}
 w.star.forEach((q,i)=>{if(!q.on&&Math.abs(q.x-s.x)<26&&Math.abs(q.y-s.y+18)<36){q.on=1;score+=100;const o=save();o.s[si]=(o.s[si]||0)|1<<i;put(o);say('+100',q.x,q.y-14);burst(q.x,q.y,[BONE,GOLD],18,150);[0,4,7,11,14].forEach((z,j)=>G.tone(523*2**(z/12),.5,.09,'sine',j*.07));hud()}});
 if(s.dead)die();else if(s.x>w.len-40&&phase==='run')arriveNext()}
const press=()=>{if(phase==='run'&&!auto){held=edge=true}else if(phase==='in')held=true};

/* ── 画 ── */
function ground(c,o){const x=o.x,W=o.w,y=o.y,t=look.isle?cl(W*.3,40,120):vh;c.globalAlpha=1;c.fillStyle=look.gr;
 if(look.isle){c.beginPath();c.moveTo(x,y);c.lineTo(x+W,y);c.quadraticCurveTo(x+W*.86,y+t*.6,x+W*.55,y+t);c.quadraticCurveTo(x+W*.12,y+t*.7,x,y);c.fill();c.save();c.clip()}else c.fillRect(x,y,W,vh);
 const a=Math.max(x,cx-5),b=Math.min(x+W,cx+vw+5);for(let i=0,d=5;d<(look.isle?t:230);i++,d+=5+i*2.2){c.strokeStyle=look.snow?SLATE:look.ed;c.globalAlpha=cl(.62-i*.045,.1,1);c.lineWidth=1.1;c.beginPath();for(let q=Math.floor(a/14)*14;q<=b+14;q+=14)c.lineTo(cl(q,x,x+W),y+d+Math.sin(q*.021+i*1.3)*Math.min(5,i*.9));c.stroke()}
 if(look.isle)c.restore();line(c,look.snow?SLATE:look.ed,3,1,x,y+1.5,x+W,y+1.5)}
function umbrella(c,x,y,W,h,k,k2){c.globalAlpha=1;c.fillStyle=k;c.beginPath();c.moveTo(x-W,y+h);c.bezierCurveTo(x-W*.8,y-h*.35,x+W*.8,y-h*.35,x+W,y+h);const n=5;for(let i=n;i>0;i--){const a=x-W+2*W*i/n,b=x-W+2*W*(i-1)/n;c.quadraticCurveTo((a+b)/2,y+h-h*.28,b,y+h)}c.fill();for(let i=0;i<=20;i++){const u=i/10-1;c.strokeStyle=k2;c.globalAlpha=i%4?.45:1;c.lineWidth=i%4?.9:1.4;c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(x+u*W*.8,y+h*.1,x+u*W,y+h-(i%4?h*.1:0));c.stroke()}}
function plat(c,o){const y=Q.top(o,s);if(y===null&&o.t==='c'){const a=s.t-s.tr[o.id]-.46;if(a>1)return;c.save();c.globalAlpha=1-a;c.translate(0,a*a*700);slab(c,o,o.y,1);c.restore();return}if(y===null)return;const on=s.tr[o.id]!==undefined,j=o.t==='c'&&on?Math.sin(s.t*90)*1.6:0;
 if(o.t==='b'){const X=o.x+o.w/2;umbrella(c,X,y-1,o.w/2+6,24,CORAL,INK);line(c,look.out,2.4,1,X,y+6,X,y+62);arc(c,look.out,2.4,1,X+5,y+62,5,0,Math.PI);return}
 if(o.t==='m'){c.setLineDash([2,7]);line(c,look.ink,1.4,.6,o.x+o.w/2,o.y-o.A,o.x+o.w/2,o.y+o.A+40);c.setLineDash([])}c.save();c.translate(j,0);slab(c,o,y,o.t==='c');c.restore()}
function slab(c,o,y,crack){const a=c.globalAlpha;c.fillStyle=crack?(look.bg===PAPER?SAND:PAPER):look.snow?BONE:look.gr;c.beginPath();c.roundRect(o.x,y,o.w,15,4);c.fill();c.strokeStyle=look.gr===INK||look.bg===INK?look.ed:INK;c.lineWidth=1.8;c.stroke();for(let d=4;d<14;d+=3.5)line(c,crack?INK:look.ed,1,a*.5,o.x+4,y+d,o.x+o.w-4,y+d);if(crack)for(let x=o.x+14;x<o.x+o.w-8;x+=19)line(c,INK,1.6,a,x,y,x+4,y+6,x-1,y+9,x+3,y+15)}
/* 会伤到灯的东西，六个地方都是同一种红 */
const edgeK=()=>look.bg===PAPER||look.bg===SLATE||look.bg===SAND?INK:BONE;
function danger(c,h){const E=edgeK(),p=Q.where(h,s);c.globalAlpha=1;switch(h.t){
 case'k':for(let x=h.x,n=Math.max(1,Math.round(h.w/13)),q=h.w/n,i=0;i<n;i++){const a=x+i*q;c.globalAlpha=1;c.fillStyle=CLAY;c.beginPath();c.moveTo(a,h.y+1);c.quadraticCurveTo(a+q*.45,h.y-8,a+q/2,h.y-24);c.quadraticCurveTo(a+q*.55,h.y-8,a+q,h.y+1);c.fill();c.strokeStyle=E;c.lineWidth=1.3;c.stroke()}break;
 case'c':{const y0=h.y-130;for(const x of[h.x+10,h.x+h.w-10])line(c,look.ink,1.4,.55,x,cy-by-10,x,y0);for(let x=h.x+6,n=Math.round((h.w-12)/13),q=(h.w-12)/n,i=0;i<n;i++){const a=h.x+6+i*q,l=h.y-(i%2?0:13);c.globalAlpha=1;c.fillStyle=CLAY;c.beginPath();c.moveTo(a,y0+8);c.lineTo(a+q,y0+8);c.lineTo(a+q/2,l);c.fill();c.strokeStyle=E;c.lineWidth=1.2;c.stroke()}c.globalAlpha=1;c.fillStyle=INK;c.beginPath();c.roundRect(h.x-3,y0-4,h.w+6,15,4);c.fill();c.strokeStyle=look.out===E?look.ed:E;c.lineWidth=1.4;c.stroke();break}
 case'i':{const j=p.st===1?Math.sin(s.t*80)*2:0;if(p.st===3){for(let i=-2;i<=2;i++){c.fillStyle=CLAY;c.globalAlpha=1;c.beginPath();c.moveTo(p.x+i*6-5,p.y+1);c.lineTo(p.x+i*8,p.y-24+Math.abs(i)*6);c.lineTo(p.x+i*6+5,p.y+1);c.fill();c.strokeStyle=E;c.lineWidth=1.1;c.stroke()}break}if(p.st<2)line(c,E,1.2,.8,p.x-18,p.y,p.x+18,p.y);c.fillStyle=CLAY;c.beginPath();c.moveTo(p.x-9+j,p.y);c.lineTo(p.x+9+j,p.y);c.lineTo(p.x+j,p.y+44);c.fill();c.strokeStyle=E;c.lineWidth=1.3;c.stroke();line(c,E,1,.7,p.x+j-3,p.y+2,p.x+j,p.y+34);break}
 case'o':if(p){const r=h.r;c.fillStyle=E;c.beginPath();c.arc(p.x,p.y,r,0,TAU);c.fill();for(let q=r;q>1;q-=4)arc(c,CLAY,q===r?3:1.5,1,p.x,p.y,q);const a=-(s.t*h.u/r);line(c,CLAY,2.4,1,p.x,p.y,p.x+Math.cos(a)*r,p.y+Math.sin(a)*r);for(let i=1;i<4;i++)line(c,look.ed,1.2,.5,p.x+r+i*9,p.y+r-i*5,p.x+r+i*9+10,p.y+r-i*5)}break;
 case'f':{if(p.y>78)break;const u=p.q<.5?-1:1;c.save();c.translate(p.x,p.y);c.rotate(u*.9*Math.abs(Math.cos(p.q*Math.PI)));c.scale(1,u);c.fillStyle=CLAY;c.beginPath();c.moveTo(0,19);c.bezierCurveTo(15,8,13,-8,0,-13);c.lineTo(9,-25);c.lineTo(0,-20);c.lineTo(-9,-25);c.lineTo(0,-13);c.bezierCurveTo(-13,-8,-15,8,0,19);c.fill();c.strokeStyle=INK;c.lineWidth=1.4;c.stroke();for(let i=-1;i<3;i++)arc(c,E,1,.8,0,i*6-8,7,.4,Math.PI-.4);c.restore();break}
 case'n':line(c,look.ink,2,1,h.x,h.y,p.x,p.y);line(c,look.ink,4,1,h.x-14,h.y,h.x+14,h.y);line(c,look.ink,1.2,.5,h.x,h.y,h.x,cy-by-10);c.globalAlpha=1;c.fillStyle=CLAY;c.beginPath();c.arc(p.x,p.y,18,0,TAU);c.fill();for(let q=18;q>2;q-=4)arc(c,q===18?INK:BONE,q===18?2:1,.85,p.x,p.y,q);break;
 case'z':if(p.st===1){const a=cl(p.a,0,1);for(let x=h.x+4;x<h.x+h.w;x+=9)line(c,CLAY,1.2+a*1.4,.25+a*.7,x,h.y-4-a*34,x,h.y);line(c,CLAY,4,1,h.x,h.y+1,h.x+h.w,h.y+1)}else if(p.st===2){c.globalAlpha=.92;c.fillStyle=CLAY;c.fillRect(h.x,h.y-30,h.w,31);for(let i=0;i<5;i++){let x=h.x+h.w*(i+.5)/5;const P=[x,h.y];for(let y=h.y-34;y>cy-by-40;y-=38){x+=(R()-.5)*30;P.push(x,y)}line(c,i%2?BONE:GOLD,i%2?2:3.4,1,...P)}}break;
 case'd':if(p){const f=Math.sin(s.t*13)*.8;for(const d of[-1,1])for(let i=0;i<6;i++){c.strokeStyle=i?CLAY:E;c.globalAlpha=1;c.lineWidth=i?2.4:1.4;c.beginPath();c.moveTo(p.x+i*2,p.y);c.quadraticCurveTo(p.x+d*13+4,p.y-15*f-6+i*2,p.x+d*(28-i*2.5)+6,p.y-21*f*d*d+i*3);c.stroke()}c.fillStyle=CLAY;c.beginPath();c.ellipse(p.x-2,p.y,13,6.5,0,0,TAU);c.fill();c.fillStyle=E;c.beginPath();c.arc(p.x-9,p.y-1.5,1.8,0,TAU);c.fill()}}}
function person(c,x,y){const air=s.on<0,g=s.glide,k=BONE,o=INK;
 c.lineCap='round';for(let i=0;i<4;i++){c.strokeStyle=i%2?look.bg===SAND||look.bg===PAPER?WINE:GOLD:look.out;c.globalAlpha=.95;c.lineWidth=2;c.beginPath();trail.forEach(([a,b],j)=>{const f=1-j/trail.length;c.lineTo(a-f*4,b+i*2.2+Math.sin(s.t*11+j*.6)*f*4)});c.stroke()}
 /* 灯：一圈一圈的光，剩几盏就有几圈 */
 const lx=x+17,ly=y-16+Math.sin(s.t*12)*1.2;for(let i=0;i<lamps;i++)arc(c,GOLD,1.3,.62-i*.09,lx,ly,13+i*8+Math.sin(s.t*4+i)*1.2);
 const q=s.x/13,leg=air?[.55,-.5]:[Math.sin(q),Math.sin(q+Math.PI)];for(const a of leg)line(c,o,5,1,x,y-13,x+a*7,y-6,x+a*9-(air?3:0),y-Math.max(0,air?2:Math.cos(q+(a===leg[0]?0:Math.PI))*5));for(const a of leg)line(c,k,2.4,1,x,y-13,x+a*7,y-6,x+a*9-(air?3:0),y-1-Math.max(0,air?2:Math.cos(q+(a===leg[0]?0:Math.PI))*5));
 c.globalAlpha=1;c.fillStyle=k;c.strokeStyle=o;c.lineWidth=2;c.beginPath();c.moveTo(x+1,y-34);c.quadraticCurveTo(x+10,y-22,x+9,y-8);c.quadraticCurveTo(x,y-5,x-12-(air?3:0),y-8);c.quadraticCurveTo(x-8,y-24,x+1,y-34);c.fill();c.stroke();for(let i=0;i<5;i++)line(c,NIGHT,.9,.6,x+1,y-31,x-9+i*4.2,y-8);
 c.globalAlpha=1;c.fillStyle=GOLD;c.beginPath();c.moveTo(x-13,y-32);c.quadraticCurveTo(x+1,y-37,x+2,y-46);c.quadraticCurveTo(x+4,y-36,x+16,y-32);c.quadraticCurveTo(x+1,y-28,x-13,y-32);c.fill();c.strokeStyle=o;c.lineWidth=1.8;c.stroke();
 if(g){line(c,o,3.6,1,x+4,y-20,x+4,y-74);line(c,k,1.5,1,x+4,y-20,x+4,y-74);umbrella(c,x+4,y-84,36,24,s.up?GOLD:CORAL,INK)}
 line(c,o,2,1,x+6,y-21,lx,ly-9);c.fillStyle=GOLD;c.globalAlpha=1;c.beginPath();c.roundRect(lx-6,ly-8,12,15,4);c.fill();c.strokeStyle=o;c.lineWidth=1.7;c.stroke();line(c,BONE,2.6,1,lx,ly-3,lx,ly+3);c.lineCap='butt'}
function post(c,p,on){c.globalAlpha=1;const x=p.x+16,y=p.y,k=on?GOLD:look.bg;line(c,look.out,6,1,x,y,x,y-44);line(c,look.ed===BONE||look.snow?SLATE:look.ed,2.6,1,x,y,x,y-44);c.globalAlpha=1;c.fillStyle=k;c.beginPath();c.roundRect(x-9,y-66,18,22,4);c.fill();c.strokeStyle=look.out;c.lineWidth=2;c.stroke();line(c,look.out,3,1,x-13,y-67,x+13,y-67);if(on)for(let i=1;i<4;i++)arc(c,GOLD,1.2,.6-i*.13,x,y-55,12+i*7+Math.sin(t0*3+i)*1.5)}
/* 终点：灯塔 */
function tower(c,x,on){const y=0;for(const[a,b,k]of[[1,0,BONE]]){c.globalAlpha=1;c.fillStyle=k;c.beginPath();c.moveTo(x-34,y);c.lineTo(x-19,y-250);c.lineTo(x+19,y-250);c.lineTo(x+34,y);c.fill();for(let i=0;i<13;i++){const u=i/6-1;line(c,i%3?SLATE:INK,1,.8,x+u*33,y,x+u*18,y-250)}for(let i=0;i<3;i++){c.fillStyle=CORAL;c.globalAlpha=1;const t=40+i*72,q=mix(34,19,t/250),q2=mix(34,19,(t+30)/250);c.beginPath();c.moveTo(x-q,y-t);c.lineTo(x+q,y-t);c.lineTo(x+q2,y-t-30);c.lineTo(x-q2,y-t-30);c.fill()}}if(on){for(let q=0;q<50;q+=4)arc(c,BONE,2.6,1,x,-269,q)}c.fillStyle=on?BONE:NIGHT;c.strokeStyle=on?INK:BONE;c.lineWidth=2.4;c.globalAlpha=1;c.beginPath();c.roundRect(x-17,y-288,34,38,4);c.fill();c.stroke();c.fillStyle=WINE;c.beginPath();c.moveTo(x-26,y-288);c.lineTo(x,y-318);c.lineTo(x+26,y-288);c.fill();c.stroke()}
function draw(c,W,H){if(!w)return;const a=phase==='run'?cl(acc/DT,0,1):1,X=mix(ps.x,s.x,a),Y=mix(ps.y,s.y,a);c.save();c.drawImage(bgc,0,0,W,H);c.scale(S,S);
 if(win>0){const q=cl(win*1.4,0,1),X=w.len-70-cx,Y=by-cy-269;c.globalAlpha=q;c.fillStyle=GOLD;c.fillRect(0,0,vw,vh);const m=Math.max(vw,vh)*1.5*cl(win,0,1);for(let i=0;i<96;i++){const z=i/96*TAU+t0*.03;line(c,i%4?BONE:CLAY,i%4?1.6:1.2,(i%4?.8:.55)*q,X+Math.cos(z)*58,Y+Math.sin(z)*58,X+Math.cos(z)*(58+m),Y+Math.sin(z)*(58+m))}c.globalAlpha=1}
 for(const[l,k]of[[fl,.12],[ml,.38]]){c.globalAlpha=win>0?cl(1-win*1.4,0,1):1;let x=-((cx*k)%TW+TW)%TW;for(;x<vw;x+=TW)c.drawImage(l,x,-cy*k*.5,TW,vh)}c.globalAlpha=1;
 if(shake>.3)c.translate((R()-.5)*shake,(R()-.5)*shake);c.translate(-cx,by-cy);const vis=(x,q=0)=>x<cx+vw+60&&x+q>cx-120;
 for(const u of w.up)if(vis(u.x,u.w)){for(let i=0,n=Math.round(u.w/13);i<n;i++){const x=u.x+(i+.5)*u.w/n;c.strokeStyle=i%3?look.ink:BONE;c.lineWidth=1.6;c.setLineDash([26,20]);c.lineDashOffset=t0*170+i*23;c.globalAlpha=.75;c.beginPath();for(let y=vh-by+cy+20;y>u.y;y-=14)c.lineTo(x+Math.sin(y*.03+i+t0*2)*4,y);c.stroke();c.setLineDash([])}}
 for(const h of w.hz)if(h.t==='c'||h.t==='n')vis(h.x-(h.l||0),(h.w||0)+2*(h.l||0))&&danger(c,h);
 if(w.si===5&&vis(w.len-110,80))tower(c,w.len-70,win>0);
 for(const o of w.sol)if(vis(o.x,o.w))o.t==='g'?ground(c,o):plat(c,o);
 w.cp.forEach((p,i)=>i&&vis(p.x,30)&&post(c,p,i<=cpi));
 for(const h of w.hz)if(h.t!=='c'&&h.t!=='n'&&h.x>cx-700&&h.x<cx+vw+700)danger(c,h);
 if(look.water){const y0=66;c.globalAlpha=1;c.fillStyle=look.water;const top=x=>y0+Math.sin(x*.03+t0*2)*4;c.save();c.beginPath();let px=-400;const gs=w.sol.filter(o=>o.t==='g');for(const o of gs){if(o.x>px)c.rect(px,-400,o.x-px,1400);px=Math.max(px,o.x+o.w)}c.clip();c.beginPath();c.moveTo(cx-10,vh);for(let x=Math.floor(cx/12)*12-12;x<cx+vw+14;x+=12)c.lineTo(x,top(x));c.lineTo(cx+vw+14,vh);c.fill();for(let k=0;k<9;k++){c.strokeStyle=k%3?SLATE:BONE;c.globalAlpha=.7-k*.05;c.lineWidth=1.2;c.beginPath();for(let x=Math.floor(cx/12)*12-12;x<cx+vw+14;x+=12)c.lineTo(x,top(x+k*31)+k*(6+k));c.stroke()}c.restore()}
 c.textAlign='center';w.hint.forEach(h=>{if(round||!vis(h.x-160,420))return;c.globalAlpha=1;c.fillStyle=look.ink;c.font=`300 ${G.lang==='en'?25:20}px "Cormorant Garamond","Noto Serif SC","Songti SC",serif`;c.fillText(T(...HINT[h.i]),h.x+60,-140)});
 for(const q of w.coin)if(!q.on&&vis(q.x,10)){const y=q.y+Math.sin(t0*4+q.x)*2;c.globalAlpha=1;c.fillStyle=GOLD;c.beginPath();c.moveTo(q.x,y-9);c.quadraticCurveTo(q.x+7,y+1,q.x,y+7);c.quadraticCurveTo(q.x-7,y+1,q.x,y-9);c.fill();c.strokeStyle=look.out;c.lineWidth=1.4;c.stroke()}
 for(const q of w.star)if(!q.on&&vis(q.x,40)){c.save();c.translate(q.x,q.y+Math.sin(t0*2)*4);c.rotate(Math.sin(t0)*.3);c.globalAlpha=1;c.fillStyle=BONE;c.beginPath();for(let i=0;i<8;i++){const z=i*Math.PI/4-Math.PI/2,r=i%2?6.5:20;c.lineTo(Math.cos(z)*r,Math.sin(z)*r)}c.closePath();c.lineJoin='round';c.strokeStyle=look.out;c.lineWidth=3;c.stroke();c.fill();c.restore();arc(c,look.ink,1,.6,q.x,q.y,25+Math.sin(t0*3)*2)}
 if(phase!=='dead'&&phase!=='over'||phase==='over'&&win>0)person(c,X,Y);
 if(w.dark&&!(win>0)){const d=s.dk;for(let k=0;k<30;k++){c.globalAlpha=1;c.strokeStyle=k%7===3?CLAY:k%3?INK:SLATE;c.lineWidth=k%3?9:1.3;c.beginPath();for(let y=-600;y<400;y+=16)c.lineTo(d-k*7+Math.sin(y*.025+t0*5+k*.5)*9+(k<3?-k*2:0),y);c.stroke()}c.globalAlpha=1;c.fillStyle=INK;c.fillRect(d-900,-700,700,1300)}
 c.lineCap='round';for(const b of bits){const l=Math.hypot(b.vx,b.vy)||1;line(c,b.k,2,cl(b.a,0,1),b.x,b.y,b.x-b.vx/l*b.l,b.y-b.vy/l*b.l)}c.lineCap='butt';
 pop.forEach(p=>{c.globalAlpha=cl(p.a*1.6,0,1);c.fillStyle=look.ink;c.font='30px "Cormorant Garamond",serif';c.fillText(p.t,p.x,p.y-(1-p.a)*30)});c.restore();c.save();c.scale(S,S);
 if(look.snow&&!low){c.fillStyle=BONE;for(let i=0;i<46;i++){const z=1+i%3,x=((i*97-t0*60*z-cx*.3*z)%vw+vw)%vw,y=(i*53+t0*34*z)%vh;c.globalAlpha=.35+.2*z;c.fillRect(x,y,z*.9,z*.9)}}
 if(title>0&&phase!=='out'&&G.state==='play'){c.globalAlpha=cl(title*1.5,0,1);c.fillStyle=look.ink;c.textAlign='left';c.font=`300 ${G.lang==='en'?46:42}px "Cormorant Garamond","Noto Serif SC","Songti SC",serif`;c.fillText(T(...look.n),Math.max(26,vw*.06),Math.min(vh*.44,by-200))}
 /* 进出场：一圈光合上、再打开 */
 let r=1;if(phase==='dead')r=cl((wait-.05)/.35,0,1);else if(phase==='out')r=cl(wait/.5,0,1);else if(phase==='in')r=1-cl((wait-.12)/.4,0,1);if(r<1&&G.state==='play'){const x=X-cx,y=Math.min(Y,80)+by-cy-20,m=Math.hypot(vw,vh)*r;c.globalAlpha=1;c.fillStyle=INK;c.beginPath();c.rect(0,0,vw,vh);c.arc(x,y,m,0,TAU,true);c.fill();arc(c,GOLD,2,r>0?1:0,x,y,m)}
 c.restore()}
function thumb(cv,i,on){const L=LOOK[IDS[i]],c=cv.getContext('2d'),W=430,H=537;c.scale(cv.width/W,cv.height/H);c.fillStyle=L.bg;c.fillRect(0,0,W,H);moon(c,L,290,150,86);c.save();L.far(c,TW,H,400,rng(11+i));L.mid(c,TW,H,400,rng(29+i));c.restore();c.globalAlpha=1;c.fillStyle=L.water||L.gr;c.fillRect(0,425,W,120);for(let k=0;k<8;k++)line(c,L.ed,1.6,.7-k*.07,0,427+k*(8+k),W,427+k*(8+k));if(!on){c.globalAlpha=.62;c.fillStyle='#f3efe8';c.fillRect(0,0,W,H)}}
G.add({id:'trek',sec:'solo',rank:{u:[' 分',''],top:['提灯人','Lantern bearer'],gap:(d,w)=>T(`再拿 ${d} 分，就追上${w}。`,`${d} more to catch ${w}.`)},score:()=>score,u:[' 分',''],bg:TEAL,ink:BONE,name:['提灯夜行','Lantern road'],line:['六个地方，越走越难','Six places, harder each time'],
 how:['把灯送过六个地方。点一下跳，半空再点一下跳更高，按住撑伞。','Carry the light through six places. Tap to jump, tap again in the air, hold to glide.'],
 pick(){const o=save();return`<div class="songs art">${IDS.map((id,i)=>{const on=i===0||o.a[i]!==undefined&&o.a[i]!==null;return`<button data-n="${i}"${on?'':' disabled'}><canvas width="324" height="405"></canvas><b class="serif">${T(...LOOK[id].n)}</b><span>${on?(i&&!two(o.s[i]||0)?T('从这里走','Start here'):i||two(o.s[0]||0)?T(`星 ${two(o.s[i]||0)}/2`,`Stars ${two(o.s[i]||0)}/2`):T('从这里出发','Start here')):T('还没走到','Not yet')}</span></button>`}).join('')}</div>`},
 picked(q){q.querySelectorAll('[data-n]').forEach(b=>{thumb(b.querySelector('canvas'),+b.dataset.n,!b.disabled);b.onclick=()=>{startAt=+b.dataset.n;G.start()}})},
 init(){reset();round=0;lay='';if(G.state==='play'){const o=save();score=startAt?+o.a[startAt]||0:0;enter(startAt);ev(startAt);G.mark();hud()}else{score=0;startAt=0;enter(0);title=0;phase='show'}},
 resize(){geo();lay='';layers()},stop(){held=false},hide(){held=edge=false;if(phase==='run'){phase='in';wait=.9}},
 down(){press()},up(){held=false},key(k){if(k===' '||k==='ArrowUp'){if(!held)press();return true}},
 update(dt){t0+=dt;title-=dt;shake*=Math.max(0,1-dt*8);pop=pop.filter(p=>(p.a-=dt)>0);bits=bits.filter(b=>{b.vy+=420*dt;b.x+=b.vx*dt;b.y+=b.vy*dt;return(b.a-=dt*1.5)>0});
  if(phase==='run'){acc+=dt;while(acc>=DT&&phase==='run'){acc-=DT;tick()}music(dt)}
  else if(phase==='in'){wait-=dt;if(wait<=0){phase='run';acc=0;if(held)edge=true}}
  else if(phase==='dead'){wait-=dt;if(wait<=0)back()}
  else if(phase==='out'){wait-=dt;if(si===5)wait=0;if(wait<=0)next()}
  else if(phase==='end'){if(!win){const e=document.querySelector('#game');e.style.setProperty('--g',GOLD);e.style.setProperty('--gi',INK);document.querySelector('meta[name=theme-color]').content=GOLD}if(!win)[0,4,7,12,16,19,24].forEach((q,i)=>G.tone(262*2**(q/12),1.2,.09,'sine',i*.14));win+=dt*.6;if(win>1.5)finale()}
  else if(phase==='over'&&win>0)win=1.5;
  const k=Math.min(1,dt*9);cx=phase==='end'||win>0?mix(cx,w.len-70-vw*.56,Math.min(1,dt*2)):s.x-vw*lead()+(phase==='run'?(acc/DT-1)*w.v*DT:0);const ty=Math.min(0,Math.max(s.y,-400)+by*.46);cy=mix(cy,win>0?by-Math.max(vh*.47,345):ty,win>0?Math.min(1,dt*2.2):k*.5)},
 idle(dt){t0+=dt;if(phase==='show')cx+=dt*26;bits=bits.filter(b=>(b.a-=dt)>0)},
 draw,
 test:{get s(){return{phase,si,round,score,lamps,cpi,x:s.x,y:s.y,dead:s.dead,len:w.len,vw}},auto(a){auto=a;ai=0},go(n,r){round=r||0;reset();enter(n);hud()},lamps(n){lamps=n;hud()},score(n){score=n;arrive=n;hud()},kill(){s.dead='test';die()}}
});
addEventListener('keyup',e=>{if((e.key===' '||e.key==='ArrowUp')&&G.cur&&G.cur.id==='trek')held=false});
})();
