/* 小游戏 · 一笔画圆：量的是「每一段离圆心有多远」，差得越少分越高 */
(function(){
"use strict";
const G=Game,T=G.T,TAU=Math.PI*2,NIGHT='#24344a',INK='#1b1c26',BONE='#efe5d1',GOLD='#dca850',CORAL='#e08a66',SLATE='#8d9bb5';
const norm=a=>{while(a>Math.PI)a-=TAU;while(a<-Math.PI)a+=TAU;return a},cl=(v,a,b)=>Math.max(a,Math.min(b,v)),ease=t=>1-(1-cl(t,0,1))**3;
const mid=p=>{let x=0,y=0;p.forEach(q=>{x+=q[0];y+=q[1]});return[x/p.length,y/p.length]};
const sweep=(p,o)=>{let s=0;for(let i=1;i<p.length;i++)s+=norm(Math.atan2(p[i][1]-o[1],p[i][0]-o[0])-Math.atan2(p[i-1][1]-o[1],p[i-1][0]-o[0]));return s};
/* 按走过的路程等距取点：画得快慢不影响分数 */
function even(p,n){const L=[0];for(let i=1;i<p.length;i++)L.push(L[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]));const t=L[L.length-1],o=[];for(let k=0,i=0;k<n;k++){const d=t*k/(n-1);while(i<L.length-2&&L[i+1]<d)i++;const f=(d-L[i])/((L[i+1]-L[i])||1);o.push([p[i][0]+(p[i+1][0]-p[i][0])*f,p[i][1]+(p[i+1][1]-p[i][1])*f])}return o}
/* 最小二乘拟合一个圆 */
function fit(p){const[mx,my]=mid(p);let a=0,b=0,c=0,d=0,e=0;p.forEach(([x,y])=>{const u=x-mx,v=y-my,z=u*u+v*v;a+=u*u;b+=u*v;c+=v*v;d+=u*z;e+=v*z});const D=a*c-b*b;if(Math.abs(D)<1e-6)return null;const u=(d*c-e*b)/D/2,v=(e*a-d*b)/D/2;return{x:mx+u,y:my+v,r:Math.sqrt(u*u+v*v+(a+c)/p.length)}}
/* 返回 {err} 或 {s 分数, o 圆, q 等距的点, why 哪里不圆} */
function judge(raw){
 const p=raw.filter((q,i)=>!i||Math.hypot(q[0]-raw[i-1][0],q[1]-raw[i-1][1])>.5);if(p.length<12)return{err:'short'};
 let o=fit(even(p,240));if(!o||o.r<42)return{err:'small'};
 /* 画过头的一截不算 */
 let s=0,n=p.length;const c=[o.x,o.y],all=sweep(p,c),dir=Math.sign(all)||1;for(let i=1;i<p.length;i++){s+=norm(Math.atan2(p[i][1]-c[1],p[i][0]-c[0])-Math.atan2(p[i-1][1]-c[1],p[i-1][0]-c[0]))*dir;if(s>=TAU){n=i+1;break}}
 if(Math.abs(all)<TAU*.9)return{err:'open'};if(Math.abs(all)>TAU*1.35)return{err:'loops'};
 const q=even(p.slice(0,n),240);o=fit(q);const R=q.map(a=>Math.hypot(a[0]-o.x,a[1]-o.y)),mad=R.reduce((a,r)=>a+Math.abs(r-o.r),0)/R.length/o.r;
 const miss=Math.max(0,1-Math.min(Math.abs(sweep(q,[o.x,o.y])),TAU)/TAU-.015),jump=Math.max(0,Math.abs(R[0]-R[239])/o.r-.02);
 const sc=Math.round(cl(100*(1-4.5*mad)-miss*200-jump*60,0,100)*10)/10;
 /* 哪里不圆：先看接口，再看是不是整体扁了，最后看哪一块鼓得最多 */
 let A=0,B=0,v=0,hi=0,lo=0;q.forEach((a,i)=>{const t=Math.atan2(a[1]-o.y,a[0]-o.x),d=(R[i]-o.r)/o.r;A+=d*Math.cos(2*t);B+=d*Math.sin(2*t);v+=d*d;if(d>(R[hi]-o.r)/o.r)hi=i;if(d<(R[lo]-o.r)/o.r)lo=i});
 A/=120;B/=120;v/=240;let why;
 if(sc>=97)why=['fine'];else if(jump*60>(100-sc)*.4||miss*200>(100-sc)*.4)why=['seam'];else if((A*A+B*B)/2>v*.55){const x=Math.atan2(B,A)/2;why=['oval',Math.abs(x)<.45?0:Math.abs(x)>1.12?1:2]}
 else{const out=R[hi]-o.r>=o.r-R[lo],a=q[out?hi:lo];why=[out?'out':'in',((Math.round(Math.atan2(a[1]-o.y,a[0]-o.x)/(Math.PI/4))%8)+8)%8]}
 return{s:sc,o,q,R,why}}
const SIDE=[['右边','right'],['右下角','bottom right'],['下面','bottom'],['左下角','bottom left'],['左边','left'],['左上角','top left'],['上面','top'],['右上角','top right']];
const WHY=w=>w[0]==='fine'?T('几乎挑不出毛病。','Hardly a flaw in it.'):w[0]==='seam'?T('差在最后接上的那一下。','It slipped right where the ends meet.'):w[0]==='oval'?[T('横着宽了一点。','A little wide.'),T('竖着长了一点。','A little tall.'),T('斜着拉长了一点。','Stretched on the diagonal.')][w[1]]:w[0]==='out'?T(`${SIDE[w[1]][0]}鼓出去了一点。`,`It bulges at the ${SIDE[w[1]][1]}.`):T(`${SIDE[w[1]][0]}凹进去了一点。`,`It dips in at the ${SIDE[w[1]][1]}.`);
const NAME=s=>[[98,'圆规本人','A human compass'],[95,'满月','A full moon'],[90,'一颗好橙子','A very good orange'],[82,'一张煎饼','A pancake'],[70,'一颗土豆','A potato'],[50,'一朵云','A cloud'],[-1,'自由派','A free spirit']].find(a=>s>=a[0]);
const SAY={short:['再长一点，画满一圈','Keep going, all the way round'],small:['再画大一点','Draw it bigger'],open:['还没合上，再来一次','It didn’t close. Try again'],loops:['一圈就够了，再来一次','One loop is enough. Try again'],slow:['慢了，一口气画完','Too slow. Do it in one go']};
let pts,on,fin,t0,res,ft,t,z,msg;
const head=()=>G.hud(`<small>${T(...(msg?SAY[msg]:['一口气画一个圆','Draw a circle in one go']))}</small>`);
function brush(c,p,k,w=1){for(let j=-2;j<=2;j++){c.strokeStyle=k;c.lineWidth=(j?1.3:2.2)*w;c.globalAlpha=j?.75-.12*Math.abs(j):1;c.beginPath();p.forEach((a,i)=>{const b=p[Math.min(p.length-1,i+2)],d=p[Math.max(0,i-2)],l=Math.hypot(b[0]-d[0],b[1]-d[1])||1,o=j*2.1+Math.sin(i*.21+j*2)*.5;c.lineTo(a[0]-(b[1]-d[1])/l*o,a[1]+(b[0]-d[0])/l*o)});c.stroke()}c.globalAlpha=1}
/* 画好的圆：一整块暖金色，像夜里的一轮月。鼓出去的地方是一片柔和的珊瑚色，凹进去的地方淡淡地补上；不用线去填 */
function piece(c,r,f){const{q,o}=r,P=new Path2D(),C=new Path2D(),big=k=>{const X=new Path2D();X.rect(o.x-o.r*3,o.y-o.r*3,o.r*6,o.r*6);k(X);return X};q.forEach(a=>P.lineTo(...a));P.closePath();C.arc(o.x,o.y,o.r,0,TAU);
 if(r.s>=95){const g=c.createRadialGradient(o.x,o.y,o.r*.95,o.x,o.y,o.r*1.5);g.addColorStop(0,'rgba(220,168,80,.34)');g.addColorStop(1,'rgba(220,168,80,0)');c.globalAlpha=f;c.fillStyle=g;c.beginPath();c.arc(o.x,o.y,o.r*1.5,0,TAU);c.fill()}
 const g=c.createRadialGradient(o.x-o.r*.35,o.y-o.r*.4,o.r*.1,o.x,o.y,o.r*1.3);g.addColorStop(0,'#f1d596');g.addColorStop(.55,GOLD);g.addColorStop(1,'#c4944a');c.globalAlpha=f;c.fillStyle=g;c.fill(P);
 c.save();c.clip(P);c.globalAlpha=.85*f;c.fillStyle=CORAL;c.fill(big(X=>X.arc(o.x,o.y,o.r,0,TAU)),'evenodd');c.restore();
 c.save();c.clip(C);c.globalAlpha=.28*f;c.fillStyle=SLATE;c.fill(big(X=>X.addPath(P)),'evenodd');c.restore();
 c.globalAlpha=f;c.strokeStyle=BONE;c.lineWidth=2.2;c.lineJoin=c.lineCap='round';c.stroke(P);
 c.globalAlpha=.7;c.lineWidth=1;c.setLineDash([2,7]);c.beginPath();c.arc(o.x,o.y,o.r,-Math.PI/2,-Math.PI/2+TAU*ease(f*1.6));c.stroke();c.setLineDash([]);c.globalAlpha=1}
function end(){on=false;const r=judge(pts);if(r.err){msg=r.err;pts=[];head();G.tone(150,.2,.12,'sine');return}
 res=r;ft=0;const n=NAME(r.s);if(r.s>=90)[0,4,7,12].forEach((k,i)=>G.tone(330*2**(k/12),.7,.09,'triangle',.5+i*.12));else G.tone(220,.4,.1,'triangle',.5);
 G.over(r.s,{unit:T(' 分',''),title:T(n[1],n[2]),text:WHY(r.why).replace(/[。.]$/,''),wait:1500,extra:`<button class="btn" id="keep">${T('存下这个圆','Keep it')}</button>`,bind:s=>{G.hud('');s.querySelector('#keep').onclick=()=>G.show(card(r),T('长按图片保存','Press and hold the picture to save it'))}})}
function card(r){const c=document.createElement('canvas'),x=c.getContext('2d'),n=NAME(r.s),W=900,H=1125,en=G.lang==='en',serif=en?'"Cormorant Garamond",Georgia,serif':'"Noto Serif SC","Songti SC","Noto Serif CJK SC",serif';c.width=W;c.height=H;x.fillStyle=NIGHT;x.fillRect(0,0,W,H);
 x.save();const k=270/r.o.r;x.translate(W/2,430);x.scale(k,k);x.translate(-r.o.x,-r.o.y);piece(x,r,1);x.restore();x.fillStyle=BONE;x.textAlign='center';x.font=`300 ${en?64:54}px ${serif}`;x.fillText(T(n[1],n[2]),W/2,880);x.font='400 96px "Cormorant Garamond",Georgia,serif';x.fillText(r.s.toFixed(1),W/2,975);x.fillStyle=SLATE;x.font=`26px ${en?'Georgia,serif':'"PingFang SC","Noto Sans SC","Noto Sans CJK SC",sans-serif'}`;x.fillText(T('一笔画圆 · amber319.com/game','One perfect circle · amber319.com/game'),W/2,1060);return c.toDataURL('image/jpeg',.92)}
G.add({id:'circle',sec:'solo',bg:NIGHT,ink:BONE,u:[' 分',''],name:['一笔画圆','One circle'],line:['徒手画，看你有多圆','Freehand. How round can you go?'],
 how:['手指按住，一口气画一个圆，回到起点就算好。越圆分越高，满分 100。','Press and draw one circle in a single stroke, back to where you began. The rounder, the higher. 100 is perfect.'],
 rank:{k:10,u:[' 分',''],top:['本周最圆','Roundest this week'],gap:(d,w)=>T(`再圆 ${d} 分，就追上${w}。`,`${d} more to catch ${w}.`)},
 init(){pts=[];on=false;res=null;t=0;z=0;msg='';if(G.state==='play')head()},
 /* 只认第一根手指：手掌、另一根手指碰到不算 */
 down(x,y,id){if(res||on&&id!==fin)return;fin=id;pts=[[x,y]];on=true;t0=0;msg='';head()},
 move(x,y,id){if(!on||id!==fin)return;const l=pts[pts.length-1];if(Math.hypot(x-l[0],y-l[1])<1.5)return;pts.push([x,y]);if(pts.length%9===0)G.tone(300+pts.length*1.2,.05,.025,'sine');if(pts.length>30&&Math.abs(sweep(pts,mid(pts)))>=TAU*1.005)end()},
 up(x,y,id){if(on&&id===fin)end()},hide(){if(on){on=false;pts=[]}},
 update(dt){t+=dt;if(on&&(t0+=dt)>8){on=false;pts=[];msg='slow';head()}},
 idle(dt){t+=dt;if(res){ft=Math.min(1,ft+dt/1.1);if(G.state==='over'&&!G.$('.sheet'))G.hud(`<b>${(res.s*ease(ft)).toFixed(1)}</b>`)}},
 draw(c,W,H){c.fillStyle=NIGHT;c.fillRect(0,0,W,H);
  if(G.state==='ready'){const s=G.$('.sheet'),h=s?s.offsetTop:H,r=Math.min(W*.27,h*.34),f=(t%3.4)/2.2,n=Math.max(2,Math.floor(110*ease(f))),p=[];for(let i=0;i<n;i++){const a=-Math.PI/2+i/109*TAU;p.push([W/2+Math.cos(a)*r*(1+.012*Math.sin(a*3)),h/2+Math.sin(a)*r*(1+.012*Math.sin(a*3))])}if(h>120)brush(c,p,GOLD);return}
  if(res){const s=G.$('.sheet'),h=s?s.offsetTop:H;z+=((s?1:0)-z)*.12;const k=1+(Math.min(1,W*.36/res.o.r,Math.max(26,h*.36)/res.o.r)-1)*z;c.save();c.translate(res.o.x+(W/2-res.o.x)*z,res.o.y+(h/2-res.o.y)*z);c.scale(k,k);c.translate(-res.o.x,-res.o.y);piece(c,res,ease(ft));c.restore();return}
  if(pts.length>1)brush(c,pts,BONE);if(on){c.fillStyle=GOLD;c.beginPath();c.arc(pts[0][0],pts[0][1],6,0,TAU);c.fill()}},
 test:{judge,state:()=>({res,msg,n:pts.length})}});
})();
