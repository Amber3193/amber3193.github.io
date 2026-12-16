/* 小游戏 · 花窗：把彩色玻璃拼进窗里，拼满一行或一列就碎成光 */
(function(){
"use strict";
const G=Game,T=G.T,R=Math.random,N=8,COL=['#a63d40','#d79a3c','#2f5f8a','#4f7f63','#b0657f','#6f86a8','#c9683c'];
const SH=['1','11','1/1','111','1/1/1','11/11','11/11','111/111/111','1111','1/1/1/1','10/11','01/11','11/10','11/01','100/111','001/111','111/100','111/001','10/10/11','01/01/11','110/011','011/110','111/010','010/111','11111','111/100/100','111/111','11/11/11'].map(s=>{const c=[];s.split('/').forEach((r,y)=>[...r].forEach((v,x)=>v==='1'&&c.push([x,y])));return{c,w:Math.max(...c.map(p=>p[0]))+1,h:Math.max(...c.map(p=>p[1]))+1}});
let b,tray,drag,score,run,sh,ray,pend,S,X,Y,TY,TS,shake,pop,tm,ended;
const geo=()=>{S=Math.floor(Math.min((G.W-28)/N,(G.H-40)/(N+3.6),58));X=(G.W-S*N)/2;Y=Math.max(12,(G.H-S*(N+3.4))/2.4);TY=Y+S*N+S*.5;TS=S*.56};
const fits=(p,x,y)=>p.c.every(([a,c])=>x+a>=0&&y+c>=0&&x+a<N&&y+c<N&&!b[y+c][x+a]);
const any=p=>{for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(fits(p,x,y))return true;return false};
function deal(){for(let t=0;t<60;t++){tray=[0,1,2].map(()=>({...SH[Math.floor(R()*SH.length)],k:Math.floor(R()*COL.length),a:0}));if(tray.filter(any).length>=Math.min(2,1+(t<30)))return}tray[0]={...SH[0],k:1,a:0}}
/* 玻璃的声音：一个基音加两层不成整数倍的泛音 */
function chime(f,at,v=.09){G.tone(f,.9,v,'sine',at);G.tone(f*2.76,.45,v*.45,'sine',at);G.tone(f*5.4,.2,v*.22,'sine',at)}
const PEN=[0,2,4,7,9,12,14,16,19,21,24,26,28,31],hz=i=>392*2**(PEN[Math.min(i,13)]/12);
function pane(c,x,y,s,k,al=1){c.globalAlpha=al;c.fillStyle=COL[k];c.fillRect(x,y,s,s);c.fillStyle='rgba(255,244,214,.26)';c.beginPath();c.moveTo(x,y);c.lineTo(x+s,y);c.lineTo(x,y+s);c.fill();c.fillStyle='rgba(255,250,235,.34)';c.beginPath();c.moveTo(x+s*.14,y+s*.42);c.lineTo(x+s*.42,y+s*.14);c.lineTo(x+s*.56,y+s*.14);c.lineTo(x+s*.14,y+s*.56);c.fill();c.fillStyle='rgba(20,14,20,.16)';c.beginPath();c.moveTo(x+s,y+s*.45);c.lineTo(x+s,y+s);c.lineTo(x+s*.45,y+s);c.fill();c.strokeStyle='#2a2629';c.lineWidth=Math.max(1.5,s*.07);c.strokeRect(x,y,s,s);c.globalAlpha=1}
const hud=()=>G.hud(`<b>${score}</b>${run>1?`<span><b>×${run}</b><small>${T('连消','streak')}</small></span>`:''}`);
const target=()=>{if(!drag)return null;const p=tray[drag.i],x=Math.round((drag.x-p.w*S/2-X)/S),y=Math.round((drag.y-drag.up-p.h*S-Y)/S);return{p,x,y,ok:fits(p,x,y)}};
function place(p,x,y){p.c.forEach(([a,c])=>b[y+c][x+a]={k:p.k});score+=p.c.length;tray[drag.i]=null;G.noise(.05,.22,2400);G.tone(260,.1,.12,'triangle');
 const rows=[],cols=[];for(let i=0;i<N;i++){if(b[i].every(v=>v))rows.push(i);if(b.every(r=>r[i]))cols.push(i)}const n=rows.length+cols.length;
 if(n){run++;const set=new Map(),cx=x+p.w/2,cy=y+p.h/2;rows.forEach(r=>{for(let i=0;i<N;i++)set.set(r*N+i,1);ray.push({r,a:1.15})});cols.forEach(c=>{for(let i=0;i<N;i++)set.set(i*N+c,1);ray.push({c,a:1.15})});
  const gain=set.size*10*n*run;score+=gain;pop.push({t:'+'+gain,a:1.3,x:X+cx*S,y:Y+cy*S});let m=0;[...set.keys()].sort((u,v)=>Math.hypot(u%N-cx,(u/N|0)-cy)-Math.hypot(v%N-cx,(v/N|0)-cy)).forEach((q,i)=>{const qx=q%N,qy=q/N|0,k=b[qy][qx].k;b[qy][qx]=0;pend.push({x:qx,y:qy,k,t:.03+i*.034});if(i%2===0&&m<10)chime(hz(m+++Math.min(4,run-1)),.03+i*.034,.085)});
  for(let i=0;i<5+n*2;i++)G.noise(.07,.09,5200+R()*3500,.05+R()*.4);G.tone(98,.5,.2,'sine',.02);shake=Math.min(9,3+n*2);try{navigator.vibrate&&navigator.vibrate(n>1?[20,30,40]:20)}catch(e){}
  if(b.every(r=>r.every(v=>!v))){score+=500;pop.push({t:T('满窗的光 +500','Full light +500'),a:2,x:G.W/2,y:Y+S*4});[0,3,5,8].forEach((q,i)=>chime(hz(q),.5+i*.12,.1))}
 }else run=0;hud();if(tray.every(v=>!v))deal();if(!tray.some(p=>p&&any(p))&&!ended){ended=true;tm=setTimeout(()=>G.cur&&G.cur.id==='glass'&&G.over(score),700)}}
function burst(q){const x=X+(q.x+.5)*S,y=Y+(q.y+.5)*S;for(let i=0;i<7;i++){const a=R()*6.283,v=60+R()*170;sh.push({x:x+(R()-.5)*S*.6,y:y+(R()-.5)*S*.6,vx:Math.cos(a)*v,vy:Math.sin(a)*v-110,r:R()*6,vr:(R()-.5)*12,s:S*(.12+R()*.24),k:q.k,a:1,w:R()<.22})}}
const cover=(()=>{const cs=['a63d40','d79a3c','2f5f8a','4f7f63','b0657f','6f86a8','c9683c'];let o='';for(let y=0;y<7;y++)for(let x=0;x<5;x++){const k=(x*3+y*5+(x*y)%4)%9;o+=`<rect x="${30+x*20}" y="${46+y*20}" width="20" height="20" fill="${k<7?'#'+cs[k]:'#f3e6c6'}"/><path d="M${30+x*20} ${46+y*20}h20l-20 20z" fill="#fff3d0" opacity=".25"/>`}return`<svg viewBox="0 0 160 200" aria-hidden="true"><defs><clipPath id="gw"><path d="M30 186V84Q32 40 80 16Q128 40 130 84V186Z"/></clipPath></defs><rect width="160" height="200" fill="#4d586b"/><path d="M30 186L4 200H108L130 186Z" fill="#f0d79a" opacity=".35"/><g clip-path="url(#gw)"><rect x="30" y="10" width="100" height="180" fill="#f0dfb8"/>${o}<path d="${[0,1,2,3,4,5].map(i=>`M${30+i*20} 10V190`).join('')}${[0,1,2,3,4,5,6,7].map(i=>`M30 ${46+i*20}H130`).join('')}" stroke="#2a2629" stroke-width="2.4"/></g><path d="M30 186V84Q32 40 80 16Q128 40 130 84V186Z" fill="none" stroke="#2a2629" stroke-width="5"/></svg>`})();
G.add({id:'glass',sec:'solo',score:()=>score,u:[' 分',''],bg:'#4d586b',ink:'#f6eedc',name:['花窗','Stained glass'],line:['拼满一行，碎成光','Fill a line, shatter it into light'],cover,
 how:['把下面的玻璃拖进窗里。拼满一行或一列，它就碎成光。放不下了，这一局就结束。','Drag the glass up into the window. Fill a row or column and it shatters into light. When nothing fits, the round ends.'],
 init(){clearTimeout(tm);geo();b=Array.from({length:N},()=>Array(N).fill(0));sh=[];ray=[];pend=[];pop=[];drag=null;score=run=shake=0;ended=false;
  if(G.state==='ready'){[[0,7,0],[1,7,0],[2,7,1],[3,7,2],[4,7,2],[5,7,3],[0,6,4],[1,6,4],[2,6,1],[4,6,5],[5,6,3],[6,6,6],[1,5,4],[5,5,3],[6,5,6]].forEach(([x,y,k])=>b[y][x]={k})}deal();if(G.state==='play')hud()},resize:geo,stop(){clearTimeout(tm)},
 down(x,y){if(ended||y<TY-S*.4)return;const i=Math.floor(x/(G.W/3));if(tray[i]){drag={i,x,y,up:S*1.15};G.tone(520,.05,.05)}},move(x,y){if(drag){drag.x=x;drag.y=y}},
 up(){if(!drag)return;const t=target();if(t.ok)place(t.p,t.x,t.y);drag=null},
 update(dt){this.idle(dt)},
 idle(dt){shake*=Math.max(0,1-dt*9);pend=pend.filter(q=>{if((q.t-=dt)<=0){burst(q);return false}return true});sh.forEach(s=>{s.vy+=620*dt;s.x+=s.vx*dt;s.y+=s.vy*dt;s.r+=s.vr*dt;s.a-=dt*1.05});sh=sh.filter(s=>s.a>0);ray.forEach(r=>r.a-=dt*1.5);ray=ray.filter(r=>r.a>0);pop.forEach(p=>p.a-=dt);pop=pop.filter(p=>p.a>0);tray.forEach(p=>{if(p&&p.a<1)p.a=Math.min(1,p.a+dt*5)})},
 draw(c,W,H){const L=S*N;c.save();if(shake>.2)c.translate((R()-.5)*shake,(R()-.5)*shake);
  c.fillStyle='rgba(20,22,32,.3)';c.fillRect(X-10,Y-4,L+20,L+18);c.fillStyle='#2a2629';c.fillRect(X-7,Y-7,L+14,L+14);const g=c.createLinearGradient(X,Y,X+L,Y+L);g.addColorStop(0,'#f8ecd0');g.addColorStop(1,'#e3cfa4');c.fillStyle=g;c.fillRect(X,Y,L,L);
  c.strokeStyle='rgba(42,38,41,.3)';c.lineWidth=1;c.beginPath();for(let i=1;i<N;i++){c.moveTo(X+i*S,Y);c.lineTo(X+i*S,Y+L);c.moveTo(X,Y+i*S);c.lineTo(X+L,Y+i*S)}c.stroke();
  b.forEach((r,y)=>r.forEach((v,x)=>v&&pane(c,X+x*S,Y+y*S,S,v.k)));pend.forEach(q=>pane(c,X+q.x*S,Y+q.y*S,S,q.k));
  const t=target();if(t&&t.ok)t.p.c.forEach(([a,d])=>pane(c,X+(t.x+a)*S,Y+(t.y+d)*S,S,t.p.k,.45));
  ray.forEach(r=>{const a=Math.min(1,r.a),e=(1.15-r.a)*S*.5;c.fillStyle=`rgba(255,250,228,${a*.85})`;r.r!==undefined?c.fillRect(X-(1.15-r.a)*W,Y+r.r*S-e*.2,L+(1.15-r.a)*W*2,S*a+e*.2):c.fillRect(X+r.c*S,Y-(1.15-r.a)*H,S*a,L+(1.15-r.a)*H*2)});c.restore();
  tray.forEach((p,i)=>{if(!p||drag&&drag.i===i)return;const s=TS*(.6+.4*p.a),ok=any(p),x=W/6*(2*i+1)-p.w*s/2,y=TY+S*1.4-p.h*s/2;p.c.forEach(([a,d])=>pane(c,x+a*s,y+d*s,s,p.k,ok?p.a:.35))});
  if(drag){const p=tray[drag.i];p.c.forEach(([a,d])=>pane(c,drag.x-p.w*S/2+a*S,drag.y-drag.up-p.h*S+d*S,S,p.k,.94))}
  sh.forEach(s=>{c.save();c.translate(s.x,s.y);c.rotate(s.r);c.globalAlpha=Math.min(1,s.a*1.4);c.fillStyle=s.w?'#fff6dc':COL[s.k];c.beginPath();c.moveTo(0,-s.s);c.lineTo(s.s*.8,s.s*.5);c.lineTo(-s.s*.6,s.s*.7);c.fill();c.restore()});
  c.textAlign='center';pop.forEach(p=>{c.globalAlpha=Math.min(1,p.a);c.font='42px "Cormorant Garamond","Noto Serif SC",serif';c.lineWidth=5;c.lineJoin='round';c.strokeStyle='#2a2629';const x=Math.max(90,Math.min(W-90,p.x)),y=p.y-(1.3-p.a)*34;c.strokeText(p.t,x,y);c.fillStyle='#fff3cf';c.fillText(p.t,x,y);c.globalAlpha=1})},
 test:{state:()=>({b:b.map(r=>r.map(v=>v?1:0)),tray:tray.map(p=>p&&{c:p.c,w:p.w,h:p.h}),S,X,Y,TY,up:S*1.15,score,ended})}
});
})();
