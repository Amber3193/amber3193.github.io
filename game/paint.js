/* 踩点的七幅画：每首歌一幅，一拍画一笔，全部用细线织成。
   和全站封面是一套：同一套颜料，每幅都围着同一个圆。点中是亮的，没点中也画上，只是淡 */
(function(){
"use strict";
const TAU=Math.PI*2,mix=(a,b,t)=>a+(b-a)*t,rng=s=>()=>(s=(s*16807)%2147483647)/2147483647;
const INK='#1b1c26',NIGHT='#24344a',TEAL='#2d4f54',SLATE='#8d9bb5',BONE='#efe5d1',PAPER='#e4d3b3',GOLD='#dca850',CLAY='#bd5238',CORAL='#e08a66',WINE='#6a2a30';
/* 圆的位置：每幅都一样 */
const O=(W,H)=>({x:W/2,y:H*.4,r:Math.min(W*.31,H*.25)});
const flat=(c,W,H,k)=>{c.globalAlpha=1;c.fillStyle=k;c.fillRect(0,0,W,H)};
const line=(c,k,w,a,f)=>{c.strokeStyle=k;c.lineWidth=w;c.globalAlpha=a;c.beginPath();f();c.stroke();c.globalAlpha=1};
const ring=(c,k,w,a,x,y,r)=>line(c,k,w,a,()=>c.arc(x,y,r,0,TAU));
window.SCENES={
/* 纸上的光：一轮太阳由横线织成，光一束一束落到纸上 */
'05':{bg:CLAY,ink:BONE,dot:INK,ring:INK,cols:[BONE,GOLD,PAPER],fx:'thread',
 base(c,W,H){flat(c,W,H,CLAY);const o=O(W,H);ring(c,BONE,1,.28,o.x,o.y,o.r)},
 parts(n,W,H){const o=O(W,H),a=Math.round(n*.42),b=n-a,u=2*o.r/a;return Array.from({length:n},(_,i)=>{if(i<a){const y=o.y-o.r+u*(i+.5);return{x:o.x,y,draw(c,p,q){const m=4;for(let j=0;j<m;j++){const yy=y+(j-(m-1)/2)*u/m,w=Math.sqrt(Math.max(0,o.r*o.r-(yy-o.y)**2))*p;line(c,q>0?(i>a*.72?GOLD:BONE):PAPER,u/m*(q>1?.8:.66),q>0?1:.24,()=>{c.moveTo(o.x-w,yy);c.lineTo(o.x+w,yy)})}}}}
  const k=i-a,j=(k*13)%b,t=(j+.5)/b,x0=mix(o.x-o.r*.94,o.x+o.r*.94,t),y0=o.y+Math.sqrt(Math.max(0,o.r**2-(x0-o.x)**2))+5,x1=mix(-W*.42,W*1.42,t),y1=H+6;return{x:mix(x0,x1,.45),y:mix(y0,y1,.45),draw(c,p,q){for(let z=0;z<5;z++){const d=(z-2)/5/b;line(c,q>0?(j%3?BONE:GOLD):PAPER,q>1?1.7:1.2,q>0?.92:.2,()=>{c.moveTo(x0+d*1.88*o.r,y0);c.lineTo(mix(x0+d*1.88*o.r,x1+d*W*1.84,p),mix(y0,y1,p))})}}}})}},
/* 散场之后：圆是舞台的灯，底下的座位一张一张空出来，亮着 */
'10':{bg:WINE,ink:BONE,dot:GOLD,ring:'#fffaf0',cols:[GOLD,CORAL,BONE],fx:'glow',
 base(c,W,H){flat(c,W,H,WINE);const o=O(W,H),y=H*.25,r=o.r*.82;for(let k=0;k<r;k+=3.4)ring(c,GOLD,2,1,o.x,y,k);for(let k=0;k<26;k++)ring(c,CORAL,1,.34*(1-k/26),o.x,y,r+10+k*9)},
 parts(n,W,H){const o=O(W,H),cy=H*.25,R0=o.r*.82+H*.17,R1=H*.82,rows=7,S=[];let left=n;const w=Array.from({length:rows},(_,k)=>6.5+k*1.45),sum=w.reduce((a,b)=>a+b);for(let k=0;k<rows;k++){const m=k===rows-1?left:Math.round(n*w[k]/sum);left-=m;const R=mix(R0,R1,k/(rows-1)),sp=Math.min(1.15,W*1.04/R/1.05),z=sp*R/m*.43;for(let j=0;j<m;j++){const a=((j+.5)/m-.5)*sp;S.push({x:o.x+Math.sin(a)*R,y:cy+Math.cos(a)*R,a:-a,z:Math.min(z,(R1-R0)/rows*.5)})}}
  const r=rng(31);for(let i=S.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[S[i],S[j]]=[S[j],S[i]]}return S.map((s,i)=>({x:s.x,y:s.y,draw(c,p,q){const z=s.z,h=z*2,K=i%6===0?BONE:i%4===0?CORAL:GOLD;c.save();c.translate(s.x,s.y);c.rotate(s.a);const b=()=>{c.beginPath();c.moveTo(-z,z*.9);c.lineTo(-z,-z*.25);c.arc(0,-z*.25,z,Math.PI,0);c.lineTo(z,z*.9);c.closePath()};b();c.globalAlpha=p;c.fillStyle=INK;c.fill();b();c.clip();const m=7;for(let j=0;j<m;j++){const x=-z+(j+.5)*2*z/m;line(c,q>0?K:CLAY,2*z/m*(q>1?.8:.64),(q>0?1:.42)*p,()=>{c.moveTo(x,z);c.lineTo(x,z-h*1.15*p)})}c.restore()}}))}},
/* 书外：字从书里长出来，长成一棵圆的树 */
'08':{bg:TEAL,ink:BONE,dot:GOLD,ring:'#fffaf0',cols:[BONE,GOLD,CORAL],fx:'paper',
 base(c,W,H){flat(c,W,H,TEAL);const x=W/2,y=H*.885,s=Math.min(W*.4,H*.3);for(const d of[-1,1])for(let k=0;k<15;k++){const o=k*2.9;line(c,k>12?CLAY:BONE,k>12?2.6:1.5,k>12?1:.95,()=>{c.moveTo(x,y+o);c.bezierCurveTo(x+d*s*.3,y-s*.26+o,x+d*s*.7,y-s*.2+o,x+d*s,y-s*.03+o)})}line(c,INK,2,.9,()=>{c.moveTo(x,y-1);c.lineTo(x,y+44)})},
 parts(n,W,H){const o=O(W,H),Y=H*.88,K=[BONE,GOLD,BONE,CORAL,GOLD];return Array.from({length:n},(_,i)=>{const t=Math.sqrt((i+.6)/n),a=i*2.39996+.7,x=o.x+Math.cos(a)*o.r*1.12*t,y=o.y+Math.sin(a)*o.r*1.12*t,u=(x-o.x)/(o.r*1.12),z=o.r*(.105+.03*((i*7)%3)),k=K[i%5],b=Math.atan2(y-(o.y+o.r*1.5),x-o.x);return{x,y,draw(c,p,q){const on=q>0,g=Math.min(1,p*1.5),f=Math.max(0,p*2-1);
   c.save();c.setLineDash([2000]);const L=H*.8;c.setLineDash([L*g,L*2]);line(c,on?(i%3?SLATE:BONE):SLATE,on?1.1:.8,on?.62:.24,()=>{c.moveTo(o.x+u*7,Y);c.bezierCurveTo(o.x+u*10,o.y+o.r*1.35,mix(o.x,x,.35),mix(o.y+o.r,y,.6),x,y)});c.restore();
   if(f>0){c.save();c.translate(x,y);c.rotate(b+Math.PI/2);c.scale(f,f);const leaf=()=>{c.beginPath();c.moveTo(0,z*1.1);c.quadraticCurveTo(-z*.95,0,0,-z*1.5);c.quadraticCurveTo(z*.95,0,0,z*1.1);c.closePath()};leaf();c.fillStyle=TEAL;c.fill();c.save();leaf();c.clip();for(let j=-4;j<=4;j++)line(c,on?k:SLATE,z*(q>1?.17:.13),on?1:.34,()=>{c.moveTo(j*z*.2,z*1.2);c.lineTo(j*z*.2,-z*1.6)});c.restore();c.restore()}}}})}},
/* 不按剧本：一行一行都排好了，中间那个圆偏不听话 */
'11':{bg:INK,ink:BONE,dot:GOLD,ring:'#fffaf0',cols:[GOLD,CORAL,BONE],fx:'spark',
 base(c,W,H){flat(c,W,H,INK)},
 parts(n,W,H){const o=O(W,H),R=o.r*1.12,U=(H+6)/n;return Array.from({length:n},(_,i)=>{const y=U*(i+.5)-2,v=(y-o.y)/R,tin=Math.abs(v)<1?Math.sqrt(1-v*v)*R:0;const at=(x,d)=>{const u=(x-o.x)/R,m=u*u+v*v;if(m>=1)return y+d;const h=1-m;return y+d+Math.sin(u*5.2+v*1.6)*R*.2*h+v*R*.32*h};return{x:o.x,y,draw(c,p,q){const on=q>0,X=W*p,K=v<-.34?GOLD:v<.3?CORAL:CLAY;for(let j=0;j<2;j++){const d=(j-.5)*U*.46,go=(a,b,k,w,al)=>{b=Math.min(b,X);if(b<=a)return;line(c,k,w,al,()=>{for(let x=a;x<b;x+=4)c.lineTo(x,at(x,d));c.lineTo(b,at(b,d))})};go(0,o.x-tin,on?BONE:SLATE,1,on?(q>1?.75:.5):.2);if(tin)go(o.x-tin,o.x+tin,on?K:SLATE,on?U*.36:1,on?1:.3);go(o.x+tin,W,on?BONE:SLATE,1,on?(q>1?.75:.5):.2)}}}})}},
/* 附带条款：条款底下按了一个手印，手印是一朵玫瑰 */
'13':{bg:PAPER,ink:INK,dot:CLAY,ring:INK,light:1,cols:[CLAY,WINE,CORAL],fx:'petal',
 base(c,W,H){flat(c,W,H,PAPER);const o=O(W,H),y=o.y+o.r*1.2;for(let k=0;k<9;k++){const yy=H*.06+k*9;line(c,INK,1,.16,()=>{c.moveTo(W*.1,yy);c.lineTo(W*(k%4===3?.55:.9),yy)})}
  for(let j=-3;j<=3;j++)line(c,INK,1.5,.95,()=>{c.moveTo(o.x+j*1.5,y-8);c.bezierCurveTo(o.x+j*1.5+12,H*.76,o.x-16+j*2,H*.82,o.x+j*2.2,H*.9)});
  for(const[d,yy]of[[-1,.77],[1,.83]])for(let j=0;j<13;j++){const t=j/12;line(c,j===0||j===12?INK:TEAL,1.5,1,()=>{c.moveTo(o.x,H*yy);c.bezierCurveTo(o.x+d*W*.08,H*yy-mix(46,-4,t),o.x+d*W*.2,H*yy-mix(54,4,t),o.x+d*W*.27,H*yy-30)})}
  line(c,INK,1.2,.8,()=>{c.moveTo(W*.14,H*.905);c.lineTo(W*.86,H*.905)})},
 parts(n,W,H){const o=O(W,H),R=o.r*1.16,J=11,q0=Array.from({length:J},(_,j)=>1+j*.92),sum=q0.reduce((a,b)=>a+b),P=[];let left=n;for(let j=J-1;j>=0;j--){const m=j===0?left:Math.max(1,Math.round(n*q0[j]/sum));left-=m;for(let k=0;k<m;k++)P.push({j,k,m})}
  return P.slice(0,n).map(({j,k,m})=>{const r0=R*(j+.55)/J,st=R/J,a0=j*1.9+k/m*TAU,sp=TAU/m*(m<3?.9:1.16),am=a0+sp/2,sx=.9,wob=a=>1+.035*Math.sin(a*3+j*.7)+.05*Math.cos(a-1.2)*(j/J);return{x:o.x+Math.cos(am)*r0*sx,y:o.y+Math.sin(am)*r0,draw(c,p,q){const on=q>0,kk=q>1?(j%4===1?WINE:CLAY):CLAY;for(let z=0;z<3;z++)line(c,on?kk:SLATE,st*(q>1?.25:.21),on?1:.42,()=>{const N=16;for(let i=0;i<=N*p;i++){const t=i/N,a=a0+sp*t,r=(r0+st*(mix(-.55,.42,t)+(z-1)*.3))*wob(a);c.lineTo(o.x+Math.cos(a)*r*sx,o.y+Math.sin(a)*r)}})}}})}},
/* 留白：整张纸都画满了竖线，没画的地方才是月亮和人 */
'14':{bg:BONE,ink:INK,dot:CLAY,ring:CLAY,light:1,cols:[INK,CLAY,NIGHT],fx:'ink',
 base(c,W,H){flat(c,W,H,BONE)},
 parts(n,W,H){const o=O(W,H),U=W/n,r=rng(58),px=W*.5,hy=H*.79,hr=W*.026;/* 留出来的人形：头和一件长衣 */
  const body=x=>{const d=Math.abs(x-px);const g=[];if(d<hr){const h=Math.sqrt(hr*hr-d*d);g.push([hy-h,hy+h])}const bw=W*.062;if(d<bw){g.push([hy+hr*1.5+Math.pow(d/bw,1.7)*(H*.95-hy-hr*1.5),H*.95])}return g};
  return Array.from({length:n},(_,i)=>{const x=U*(i+.5),top=H*(.02+.05*r()),bot=H*(.955+.03*r()),w=.75+r()*.6,d=Math.abs(x-o.x);return{x,y:H*(.2+.6*r()),draw(c,p,q){const on=q>0;for(let j=0;j<3;j++){const X=x+(j-1)*U/3,gaps=[...body(X)],dd=Math.abs(X-o.x);if(dd<o.r){const h=Math.sqrt(o.r**2-dd*dd);gaps.push([o.y-h,o.y+h])}gaps.sort((a,b)=>a[0]-b[0]);let y=top;const E=mix(top,bot,p),seg=(a,b)=>{b=Math.min(b,E);if(b>a)line(c,on?(i%16===11&&j===1?CLAY:q>1?INK:NIGHT):SLATE,U/3*(on?.62*w+.12:.4),on?1:.45,()=>{c.moveTo(X,a);c.lineTo(X,b)})};for(const[a,b]of gaps){seg(y,a);y=b}seg(y,bot)}}}})}},
/* 没发出去：一封信没寄，封口的火漆是落下去的太阳 */
'12':{bg:NIGHT,ink:BONE,dot:GOLD,ring:GOLD,cols:[CORAL,BONE,GOLD],fx:'glow',
 geo(W,H){const o=O(W,H),w=Math.min(W*.43,H*.36),h=w*.7,y0=o.y-h*.8;return{o,w,h,y0,y1:y0+h*2,R:o.r*.58}},
 base(c,W,H){flat(c,W,H,NIGHT);const{o,y1,R}=this.geo(W,H),m=26,r=rng(8);for(let k=0;k<m;k++){const y=y1+16+k*(H-y1)/m*1.02,f=x=>y+Math.sin(x*.019+k*1.3)*(1.4+k*.12),z=R*(1.05-k*.02)*(.55+r()*.6),u=(r()-.5)*R*.3,go=(a,b,K,w,al)=>line(c,K,w,al,()=>{for(let x=a;x<b;x+=6)c.lineTo(x,f(x));c.lineTo(b,f(b))});go(0,W,SLATE,1.1,.42);go(o.x+u-z,o.x+u+z,k%4===2?GOLD:CORAL,2.2,.95-k*.022)}},
 parts(n,W,H){const{o,w,h,y0,y1,R}=this.geo(W,H),x0=o.x-w,x1=o.x+w,mx=o.x,my=o.y+h*.08,m=Math.floor((n-12)/4),P=[],L=(ax,ay,bx,by)=>({a:[ax,ay],b:[bx,by]});
  for(let f=0;f<4;f++)for(let i=0;i<(f===3?n-12-3*m:m);i++){const M=f===3?n-12-3*m:m,z=[];for(let j=0;j<4;j++){const t=(i+(j+.5)/4)/M;if(f===0)z.push(L(x0+w*t*.985,y0+(my-y0)*t,x0+w*t*.985,y1-(y1-my)*t));if(f===1)z.push(L(x1-w*t*.985,y0+(my-y0)*t,x1-w*t*.985,y1-(y1-my)*t));if(f===2)z.push(L(x0+w*(1-t),my+(y1-my)*t,x1-w*(1-t),my+(y1-my)*t));if(f===3)z.push(L(x0+w*t,y0+(my-y0)*t-1,x1-w*t,y0+(my-y0)*t-1))}P.push({f,z})}
  const out=P.map(({f,z},i)=>({x:(z[1].a[0]+z[1].b[0])/2,y:(z[1].a[1]+z[1].b[1])/2,draw(c,p,q){const K=[PAPER,PAPER,BONE,CORAL][f],on=q>0;for(const{a,b}of z)line(c,on?K:SLATE,on?(q>1?1.9:1.5):1,on?1:.36,()=>{c.moveTo(a[0],a[1]);c.lineTo(mix(a[0],b[0],p),mix(a[1],b[1],p))})}}));
  for(let i=0;i<12;i++){const r=R*(1-i/12);out.push({x:mx,y:my,draw(c,p,q){if(i===0){c.globalAlpha=p;c.fillStyle=NIGHT;c.beginPath();c.arc(mx,my,R+3,0,TAU);c.fill();c.globalAlpha=1}line(c,q>0?(i%4===3?GOLD:CLAY):SLATE,R/12*(q>1?.86:.7),q>0?1:.5,()=>c.arc(mx,my,r,-1.57,-1.57+TAU*p))}})}return out}}
};
/* 把一幅画画到任意大小的画布上；hits：每拍 2 正好 / 1 点中 / 其它 没点中 */
window.paintScene=(c,id,W,H,hits,v)=>{const s=SCENES[id];c.save();c.beginPath();c.rect(0,0,W,H);c.clip();s.base(c,W,H);s.parts(hits.length,W,H,v||[]).forEach((p,i)=>p.draw(c,1,hits[i]>0?hits[i]:-1));c.restore()};
})();
