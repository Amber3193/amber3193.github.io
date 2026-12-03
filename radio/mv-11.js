/* 听歌台 MV ·《不按剧本》(f=11)
   纯 canvas 动画，不是视频文件：每一帧只由歌曲时间 t 决定（可随意拖动进度），跟着 au.currentTime 画。
   设计坐标 1920×1080，画的时候整体缩放。颜色只用三种：赭金 / 灰蓝紫 / 骨白，黑底。
   歌词时间用页面里已有的 RADIO_LYR["11"]，这里不另存一份。 */
(function(){
"use strict";
var W=1920,H=1080,GOLD="201,161,90",VIO="138,143,196",BONE="233,226,214";
var SERIF='"Noto Serif SC","Songti SC","STSong",Georgia,serif', MONO='"DM Mono",ui-monospace,Menlo,monospace';
var PI=Math.PI, TAU=PI*2;
function cl(x){return x<0?0:x>1?1:x}
function ss(a,b,x){x=cl((x-a)/(b-a));return x*x*(3-2*x)}
function eo(x){x=cl(x);return 1-(1-x)*(1-x)*(1-x)}
function win(t,a,b,fi,fo){return ss(a,a+(fi||.8),t)*(1-ss(b-(fo||.8),b,t))}
function rng(seed){var s=seed>>>0;return function(){s=(Math.imul(s,1664525)+1013904223)>>>0;return s/4294967296}}
function col(c,a){return "rgba("+c+","+(a<0?0:a>1?1:a).toFixed(3)+")"}
function pad(n,w){n=String(n);while(n.length<w)n="0"+n;return n}

/* 柔光：预先画好三张小图，之后只 drawImage（手机上比 shadowBlur 快得多） */
var SPR={};
function sprite(c){var cv=document.createElement("canvas");cv.width=cv.height=128;var x=cv.getContext("2d"),gr=x.createRadialGradient(64,64,0,64,64,64);
  gr.addColorStop(0,col(c,1));gr.addColorStop(.25,col(c,.55));gr.addColorStop(.6,col(c,.14));gr.addColorStop(1,col(c,0));x.fillStyle=gr;x.fillRect(0,0,128,128);return cv}
function glow(g,x,y,r,c,a){if(a<=.004||r<=0)return;if(!SPR[c])SPR[c]=sprite(c);g.globalAlpha=a>1?1:a;g.drawImage(SPR[c],x-r,y-r,r*2,r*2);g.globalAlpha=1}
var GRAIN=null;
function grain(){var cv=document.createElement("canvas");cv.width=cv.height=160;var x=cv.getContext("2d"),d=x.createImageData(160,160),r=rng(77);
  for(var i=0;i<d.data.length;i+=4){var v=r()*255|0;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=r()*46|0}x.putImageData(d,0,0);return cv}

/* 一条线画到百分之几：先把曲线采样成点，记下累计长度 */
function mkPath(fn,n){var X=[],Y=[],L=[0];for(var i=0;i<=n;i++){var p=fn(i/n);X.push(p[0]);Y.push(p[1]);if(i)L.push(L[i-1]+Math.hypot(X[i]-X[i-1],Y[i]-Y[i-1]))}return{X:X,Y:Y,L:L,T:L[n],n:n}}
function bez(a,b,c,d){return function(u){var v=1-u;return[v*v*v*a[0]+3*v*v*u*b[0]+3*v*u*u*c[0]+u*u*u*d[0],v*v*v*a[1]+3*v*v*u*b[1]+3*v*u*u*c[1]+u*u*u*d[1]]}}
function strokePath(g,P,p,dx,dy){if(p<=0)return null;var lim=P.T*cl(p),i=1;dx=dx||0;dy=dy||0;g.beginPath();g.moveTo(P.X[0]+dx,P.Y[0]+dy);
  for(;i<=P.n&&P.L[i]<=lim;i++)g.lineTo(P.X[i]+dx,P.Y[i]+dy);
  var hx=P.X[i-1],hy=P.Y[i-1];if(i<=P.n){var k=(lim-P.L[i-1])/((P.L[i]-P.L[i-1])||1);hx+=(P.X[i]-hx)*k;hy+=(P.Y[i]-hy)*k;g.lineTo(hx+dx,hy+dy)}
  g.stroke();return[hx,hy]}

/* —— 预先算好的东西（只依赖固定种子，每次打开都一样） —— */
var CLIMB=mkPath(bez([470,600],[520,830],[640,540],[760,858]),60);
var dance=function(d){return function(u){u*=TAU;return[1180+330*Math.sin(2*u+.3+d*.06)+110*Math.sin(5*u+d*.11),560+215*Math.sin(3*u+d*.05)+60*Math.cos(7*u+1+d*.09)]}};
var DANCE=[mkPath(dance(0),720),mkPath(dance(1),720),mkPath(dance(-1.3),720)];
var D0=dance(0)(0), LINK=mkPath(bez([760,858],[960,858],[1130,780],D0),40);
var NIGHTS=(function(){var r=rng(1000),a=[],ord=[],i;for(i=0;i<1000;i++)ord.push(i);
  for(i=999;i>0;i--){var j=r()*(i+1)|0,q=ord[i];ord[i]=ord[j];ord[j]=q}
  for(i=0;i<1000;i++){var cx=i%40,cy=i/40|0;a.push({x:260+cx/39*1400+(r()-.5)*24,y:170+cy/24*640+(r()-.5)*20,o:ord[i]/1000,p:r()*TAU,s:2.2+r()*2.2})}return a})();
var SPARKS=(function(){var r=rng(15),a=[];for(var i=0;i<70;i++)a.push({b:15.5+r()*4.2,x:300+r()*1320,h:200+r()*330,s:2+r()*2.5,c:r()<.7?GOLD:BONE,w:r()*TAU});return a})();
var EMBERS=(function(){var r=rng(55),a=[];for(var i=0;i<230;i++)a.push({x:(r()-.5)*560,per:2.2+r()*1.7,ph:r(),h:520+r()*330,w:r()*9,s:12+r()*18,f:r()});return a})();
var RAYS=(function(){var r=rng(50),a=[];for(var i=0;i<54;i++)a.push({a:i/54*TAU+(r()-.5)*.08,l:260+r()*760,c:[BONE,GOLD,VIO][i%3],d:r()*.5});return a})();
var BRUSH=(function(){var r=rng(109),a=[],S=[[250,330,900,210],[1680,300,1020,560],[330,780,1000,640],[1560,820,880,380],[420,520,1500,430],[1250,180,1640,720],[700,880,1300,250]];
  for(var i=0;i<S.length;i++){var s=S[i],mx=(s[0]+s[2])/2+(r()-.5)*260,my=(s[1]+s[3])/2+(r()-.5)*260;
    a.push({P:mkPath(bez([s[0],s[1]],[mx,my],[mx,my],[s[2],s[3]]),40),c:[GOLD,VIO,BONE][i%3]})}return a})();
var WRITE=mkPath(function(u){var th=u*TAU*9,e=Math.sin(Math.min(1,u*8)*PI/2)*Math.sin(Math.min(1,(1-u)*8)*PI/2);return[330+1260*u-62*Math.sin(th)*e,560-(64+34*Math.sin(u*7+1))*Math.cos(th)*e+26*Math.sin(u*5)]},620);
var SPIRAL=mkPath(function(u){var th=u*6*PI,rr=th*18;return[960+Math.cos(th)*rr,520+Math.sin(th)*rr]},300);
var PLANE=mkPath(bez([420,860],[900,880],[1300,300],[1640,180]),80);
var SNOW=(function(){var r=rng(82),a=[];for(var i=0;i<170;i++)a.push({x:r()*2200,y:r()*1200,v:60+r()*90,d:30+r()*40,s:1.5+r()*2.6,a:.25+r()*.55,c:r()<.3?VIO:BONE});return a})();
var CITY=(function(){var r=rng(893),a=[],x=330,i=0;while(x<1570){var w=30+r()*44,m=1-Math.abs((x+w/2-960)/640),h=90+m*250+r()*130,win=[];
    for(var wy=18;wy<h-14;wy+=22)for(var wx=8;wx<w-10;wx+=14)if(r()<.24)win.push([wx,wy,r()*TAU]);
    a.push({x:x,w:w,h:h,st:r(),win:win});x+=w+4+r()*8;i++}
  var o=a.map(function(_,k){return k}).sort(function(p,q){return a[p].st-a[q].st});o.forEach(function(k,n){a[k].st=89.45+n*.13});return a})();
var THREADS=(function(){var r=rng(7),a=[];for(var i=0;i<5;i++)a.push({y:180+i*170+r()*60,a:40+r()*70,k:.0016+r()*.0022,v:.12+r()*.2,p:r()*TAU,c:[BONE,GOLD,VIO][i%3]});return a})();
var ACTS=[[380,330,-.05],[830,250,.04],[1310,340,-.03],[610,710,.05],[1260,730,-.04]];

/* 人 = 一根线顶着一点光（和开头那根跳舞的线是同一个）。y 是脚底；ph=0 站着，走路时 ph 跟着时间走 */
function person(g,x,y,s,a,ph){var sw=Math.sin(ph),bob=Math.abs(sw)*4*s,top=y-92*s-bob,gr=g.createLinearGradient(0,top,0,y);
  gr.addColorStop(0,col(BONE,a));gr.addColorStop(1,col(BONE,a*.22));g.strokeStyle=gr;g.lineWidth=2.6*s;g.lineCap="round";
  g.beginPath();g.moveTo(x,top+10*s);g.quadraticCurveTo(x+sw*7*s,(top+y)/2,x,y);g.stroke();
  g.globalCompositeOperation="lighter";glow(g,x,top,30*s,GOLD,.9*a);g.globalCompositeOperation="source-over";g.fillStyle=col(BONE,a);g.beginPath();g.arc(x,top,4.2*s,0,TAU);g.fill();
  return[x+2*s,top+46*s]}
/* 一束边缘发虚的光 */
function cone(g,ax,ay,ht,bx,by,hb,c,a){for(var k=0;k<5;k++){var f=1+k*.16,gr=g.createLinearGradient(0,ay,0,by);gr.addColorStop(0,col(c,0));gr.addColorStop(1,col(c,a/5*(1.6-k*.3)));g.fillStyle=gr;
    g.beginPath();g.moveTo(ax-ht*f,ay);g.lineTo(ax+ht*f,ay);g.lineTo(bx+hb*f,by);g.lineTo(bx-hb*f,by);g.closePath();g.fill()}}

/* 贯穿全片的几根慢线：让画面一直在呼吸 */
function sThreads(g,t,lv){g.lineWidth=1;for(var i=0;i<THREADS.length;i++){var q=THREADS[i];g.strokeStyle=col(q.c,.05+.07*lv);g.beginPath();
    for(var x=-20;x<=W+20;x+=40){var y=q.y+Math.sin(x*q.k+t*q.v+q.p)*q.a+Math.sin(x*q.k*2.7-t*q.v*1.3)*q.a*.3;x<0?g.moveTo(x,y):g.lineTo(x,y)}g.stroke()}}

/* 0–21 窗：十五岁，从窗口翻出去，跳一支没人教过的舞 */
function sWindow(g,t,lv,o){var a=win(t,.2,21.2,1.6,1.4);if(a<=0)return;var x=300,y=230,w=250,h=520;
  g.globalCompositeOperation="lighter";glow(g,x+w/2,y+h/2,560,GOLD,(.11+.05*lv)*a);g.globalCompositeOperation="source-over";
  var gr=g.createLinearGradient(x,y,x,y+h);gr.addColorStop(0,col(GOLD,.3*a));gr.addColorStop(1,col(GOLD,.09*a));g.fillStyle=gr;g.fillRect(x,y,w,h);
  g.strokeStyle=col(BONE,.6*a);g.lineWidth=2;g.strokeRect(x,y,w,h);g.lineWidth=1.4;g.beginPath();g.moveTo(x+w/2,y);g.lineTo(x+w/2,y+h);g.moveTo(x,y+h*.42);g.lineTo(x+w,y+h*.42);g.stroke();
  /* 窗里的光落在地上 */
  g.fillStyle=col(GOLD,.07*a);g.beginPath();g.moveTo(x,860);g.lineTo(x+w,860);g.lineTo(x+w+330,1000);g.lineTo(x+140,1000);g.closePath();g.fill();
  g.strokeStyle=col(BONE,.16*a);g.lineWidth=1;g.beginPath();g.moveTo(120,860);g.lineTo(1800,860);g.stroke();
  /* 借来的灯 */
  var sp=ss(11,12.6,t)*(1-ss(19.8,21.2,t));
  if(sp>0){cone(g,1560,-40,30,1180,860,400,GOLD,.14*sp);
    g.save();g.translate(1180,862);g.scale(1,.16);g.globalCompositeOperation="lighter";glow(g,0,0,470,GOLD,.5*sp);g.restore()}
  /* 翻出去 → 落地 → 起舞：一根线一直画下去 */
  var fa=a*(1-ss(19.6,21.2,t)),head=null;g.lineCap="round";g.lineJoin="round";
  g.strokeStyle=col(BONE,.9*fa);g.lineWidth=2.4;
  head=strokePath(g,CLIMB,(t-2)/3.4)||head;var h2=strokePath(g,LINK,(t-5.4)/1.1);if(h2)head=h2;
  var dp=(t-6.5)/13.3;
  if(dp>0){g.strokeStyle=col(VIO,.5*fa);g.lineWidth=1.3;strokePath(g,DANCE[1],dp);g.strokeStyle=col(GOLD,.6*fa);strokePath(g,DANCE[2],dp);
    g.strokeStyle=col(BONE,.9*fa);g.lineWidth=2.2+lv*1.2;var h3=strokePath(g,DANCE[0],dp);if(h3)head=h3}
  if(head&&t<20.4){g.globalCompositeOperation="lighter";glow(g,head[0],head[1],46+lv*26,GOLD,.85*fa);g.globalCompositeOperation="source-over";g.fillStyle=col(BONE,fa);g.beginPath();g.arc(head[0],head[1],4,0,TAU);g.fill()}
  /* 台下第一次有人欢呼 */
  if(t>15.4){g.globalCompositeOperation="lighter";for(var i=0;i<SPARKS.length;i++){var q=SPARKS[i],age=(t-q.b)/2.3;if(age<=0||age>=1)continue;
      var py=1090-q.h*eo(age),px=q.x+Math.sin(age*5+q.w)*18,al=Math.sin(PI*age)*.85*a;glow(g,px,py,q.s*6,q.c,al*.6);g.fillStyle=col(q.c,al);g.fillRect(px-q.s/2,py-q.s/2,q.s,q.s)}
    g.globalCompositeOperation="source-over"}
  /* 片名：只在最开头出现两秒 */
  var ta=win(t,.3,2.5,.7,.7);if(ta>0){g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle=col(BONE,.92*ta);
    if(o.en){g.font='500 76px '+SERIF;g.fillText("Not by the Script",1180,560)}else{g.font='500 120px '+SERIF;g.fillText("不按剧本",1180,566)}
    g.font='22px '+MONO;g.fillStyle=col(GOLD,.8*ta);g.fillText(o.en?"A M B E R":"N O T   B Y   T H E   S C R I P T",1180,628)}}

/* 20–30 一千个夜晚：一千盏灯一盏一盏亮起来，再被点燃成金色。散场后剩下一些，变成回家路上的星 */
function sNights(g,t,lv,k3){var A=k3?k3:(1-ss(38.6,40,t));if(t<20.2&&!k3)return;if(A<=0)return;
  var keep=1-ss(29.2,30.5,t),R=(t-24.5)*250;
  for(var i=0;i<1000;i++){var q=NIGHTS[i],on=k3?1:ss(20.3+q.o*4,20.3+q.o*4+.3,t);if(on<=0)continue;
    var al=on*(.55+.45*Math.sin(t*2.6+q.p))*A*(k3?1:(keep+(1-keep)*(q.y<560?.3:0)));if(al<=.01)continue;
    var gd=k3?1:cl((R-Math.hypot(q.x-960,q.y-490))/120);
    g.fillStyle=gd>.5?col(GOLD,al):col(i%3?BONE:VIO,al*.95);g.fillRect(q.x-q.s/2,q.y-q.s/2,q.s,q.s);
    if(gd>.5&&((q.o*1000|0)%4===0)){g.globalCompositeOperation="lighter";glow(g,q.x,q.y,13+lv*9,GOLD,al*.45);g.globalCompositeOperation="source-over"}}
  if(!k3){var ca=win(t,20.3,29.6,.4,.6);if(ca>0){g.font='24px '+MONO;g.textAlign="right";g.textBaseline="alphabetic";g.fillStyle=col(BONE,.5*ca);
      g.fillText("NIGHT "+pad(Math.min(1000,Math.max(1,Math.floor((t-20.3)/4*1000))),4)+" / 1000",1660,130)}}}

/* 30–39.6 散场以后：路灯一盏盏往后退，一个人拎着高跟鞋走回家 */
function sRoad(g,t,lv){var a=win(t,29.8,39.9,1,1);if(a<=0)return;var hy=760;
  g.strokeStyle=col(BONE,.2*a);g.lineWidth=1;g.beginPath();g.moveTo(0,hy);g.lineTo(W,hy);g.stroke();
  var near=0;
  for(var i=0;i<6;i++){var x=(((i*460-(t-30)*120)%2760)+2760)%2760-400;
    g.strokeStyle=col(BONE,.4*a);g.lineWidth=1.6;g.beginPath();g.moveTo(x,hy);g.lineTo(x,430);g.lineTo(x+46,418);g.stroke();
    g.globalCompositeOperation="lighter";glow(g,x+46,424,170,GOLD,.5*a);g.save();g.translate(x+46,hy+4);g.scale(1,.14);glow(g,0,0,330,GOLD,.42*a);g.restore();g.globalCompositeOperation="source-over";
    g.fillStyle=col(BONE,.9*a);g.fillRect(x+42,420,8,5);near=Math.max(near,1-Math.min(1,Math.abs(x+46-960)/340))}
  for(var j=0;j<9;j++){var fx=(((j*250-(t-30)*30)%2250)+2250)%2250-160;g.fillStyle=col(GOLD,.35*a);g.fillRect(fx,hy-34,3,3)}
  var ph=t*TAU*80/60/2,la=a*(.45+.55*near),hand=person(g,960,hy,1.5,la,ph);
  var th=Math.sin(ph)*.5,ex=hand[0]+Math.sin(th)*34,ey=hand[1]+Math.cos(th)*34;
  g.strokeStyle=col(GOLD,la);g.lineWidth=2;g.beginPath();g.moveTo(hand[0],hand[1]);g.lineTo(ex,ey);g.lineTo(ex+15,ey+3);g.moveTo(ex+2,ey);g.lineTo(ex+1,ey+13);g.stroke()}

/* 39–50.4 流程都写好了：一页流程表一行行写满；然后把那一页折起来 */
function sPage(g,t,lv,o){var a=win(t,38.9,50.5,.8,.7);if(a<=0)return;
  var half=1-.5*eo((t-46.6)/1.6),f=eo((t-43.8)/1.7)*330,r=rng(39);
  g.save();g.translate(960,468+ss(47.5,50.4,t)*30);g.rotate(-.035);g.scale(half*.86,.86);
  g.beginPath();g.moveTo(-400,-390);g.lineTo(400-f,-390);g.lineTo(400,-390+f);g.lineTo(400,390);g.lineTo(-400,390);g.closePath();
  g.fillStyle=col(BONE,.045*a);g.fill();g.strokeStyle=col(BONE,.6*a);g.lineWidth=2;g.stroke();
  g.save();g.clip();g.textBaseline="middle";g.textAlign="left";
  g.font='20px '+MONO;g.fillStyle=col(GOLD,.75*a);g.fillText(o.en?"RUNDOWN":"RUNDOWN · 流程",-350,-338);
  for(var i=0;i<12;i++){var y=-282+i*54,p=eo((t-(39.25+i*.3))/.5),len=150+r()*370,l2=60+r()*200;if(p<=0)continue;
    g.fillStyle=col(BONE,.5*a*p);g.fillText("19:"+pad(i*5,2),-350,y);
    g.strokeStyle=col(BONE,.5*a);g.lineWidth=1.5;g.beginPath();g.moveTo(-240,y-5);g.lineTo(-240+len*p,y-5);g.stroke();
    g.strokeStyle=col(BONE,.25*a);g.beginPath();g.moveTo(-240,y+9);g.lineTo(-240+l2*p,y+9);g.stroke();
    g.strokeStyle=col(BONE,.4*a*p);g.strokeRect(318,y-9,16,16)}
  g.restore();
  if(f>1){g.beginPath();g.moveTo(400-f,-390);g.lineTo(400,-390+f);g.lineTo(400-f,-390+f);g.closePath();g.fillStyle="rgba(20,18,17,"+a.toFixed(3)+")";g.fill();g.strokeStyle=col(GOLD,.85*a);g.lineWidth=2;g.stroke()}
  g.restore();
  var s=ss(48.6,50.2,t);if(s>0){g.globalCompositeOperation="lighter";glow(g,960,468,60+s*300,GOLD,.75*s*a);g.globalCompositeOperation="source-over"}}

/* 副歌（三次都用这一段，tc 是从副歌第一句开始算的秒数，k=1/2/3 一次比一次满）
   不按剧本 → 先点一把火 → 再学怎么飞 → 想到就去做 → 我的人生自己来写 → 对自己保持好奇 */
function sChorus(g,t,tc,k,lv,beat,o){if(tc<-.2||tc>26.5)return;var i,q,a;
  if(k===3)sNights(g,t,lv,.4*win(tc,0,23.5,1.5,2));
  /* 开场一下亮起来 + 向外的线 */
  if(tc<1.6){var fl=1-cl(tc/1.6);g.globalCompositeOperation="lighter";glow(g,960,520,1000,GOLD,.42*fl*fl);g.globalCompositeOperation="source-over"}
  a=win(tc,0,6.2,.2,1.6);if(a>0){var gp=eo(tc/1.3);g.lineWidth=1;for(i=0;i<RAYS.length;i++){q=RAYS[i];var r0=250+q.d*120,r1=r0+q.l*gp*(.75+.25*beat);
      g.strokeStyle=col(q.c,a*(.2+.22*beat));g.beginPath();g.moveTo(960+Math.cos(q.a)*r0,500+Math.sin(q.a)*r0*.62);g.lineTo(960+Math.cos(q.a)*r1,500+Math.sin(q.a)*r1*.62);g.stroke()}}
  /* 大字 */
  a=win(tc,.05,5.6,.3,.8);if(a>0){g.textAlign="center";g.textBaseline="alphabetic";var S=o.en?["NOT","BY","THE","SCRIPT"]:["不","按","剧","本"],sz=o.en?150:300,gap=o.en?0:330;
    g.font='500 '+sz+'px '+SERIF;var xs=[],tw=0;
    if(o.en){var sp=g.measureText(" ").width;for(i=0;i<4;i++){xs.push(tw);tw+=g.measureText(S[i]).width+sp}tw-=sp}
    for(i=0;i<4;i++){var ca=ss(.08+i*.34,.08+i*.34+.3,tc),sc=1+.22*(1-eo((tc-.08-i*.34)/.5))+.012*beat;if(ca<=0)continue;
      var cx=o.en?(960-tw/2+xs[i]+g.measureText(S[i]).width/2):(960+(i-1.5)*gap);
      g.save();g.translate(cx,o.en?560:600);g.scale(sc,sc);g.fillStyle=col(BONE,.95*a*ca);g.fillText(S[i],0,0);g.restore()}
    var lw=(o.en?tw:1260)*eo((tc-1.4)/1.2);g.strokeStyle=col(GOLD,.9*a);g.lineWidth=2;g.beginPath();g.moveTo(960-lw/2,o.en?610:660);g.lineTo(960+lw/2,o.en?610:660);g.stroke();
    if(!o.en){g.font='24px '+MONO;g.fillStyle=col(GOLD,.85*a*ss(1.6,2.4,tc));g.fillText("N O T   B Y   T H E   S C R I P T",960,712)}}
  /* 火 */
  a=win(tc,5.5,11.8,.5,1.3);if(a>0){g.globalCompositeOperation="lighter";glow(g,960,870,580,GOLD,.3*a*(.7+.3*beat));
    var fly=ss(8.2,9.6,tc),n=Math.min(EMBERS.length,150+k*40);
    for(i=0;i<n;i++){q=EMBERS[i];var age=(((tc-5.6)/q.per+q.ph)%1+1)%1,ex=960+q.x*1.5*(1-age*.3)+Math.sin(age*6+q.w)*40*age+fly*age*age*(380+q.f*300),ey=870-age*q.h*1.15*(1-fly*.25*age);
      var al=a*(1-age)*Math.min(1,age*8);glow(g,ex,ey,q.s*(1.5-age*.6),GOLD,al*.8);g.fillStyle=col(BONE,al*.9);g.fillRect(ex-1.5,ey-1.5,3,3)}
    var up=ss(5.6,6.8,tc);g.lineWidth=2;for(i=0;i<9;i++){var bx=960+(i-4)*62,hh=(330+260*lv+((i*37)%5)*28)*up*(1-Math.abs(i-4)*.09);g.strokeStyle=col(GOLD,.5*a);g.beginPath();g.moveTo(bx,870);
      for(var y=0;y<=hh;y+=18){var pr=y/hh;g.lineTo(bx+Math.sin(y*.021+t*5.2+i*1.7)*22*pr+(i-4)*-10*pr*pr,870-y)}g.stroke()}
    g.globalCompositeOperation="source-over"}
  /* 纸飞机：刚才折起来的那一页 */
  a=win(tc,8.2,12,.3,.7);if(a>0){var pp=ss(8.2,11.4,tc);g.strokeStyle=col(BONE,.55*a);g.lineWidth=1.4;g.lineCap="round";var hd=strokePath(g,PLANE,pp);
    if(hd){var j=Math.min(PLANE.n,Math.max(1,Math.round(pp*PLANE.n))),ang=Math.atan2(PLANE.Y[j]-PLANE.Y[j-1],PLANE.X[j]-PLANE.X[j-1]);
      g.save();g.translate(hd[0],hd[1]);g.rotate(ang);g.scale(1.7,1.7);g.beginPath();g.moveTo(34,0);g.lineTo(-26,-17);g.lineTo(-13,0);g.lineTo(-26,17);g.closePath();
      g.fillStyle=col(BONE,.14*a);g.fill();g.strokeStyle=col(BONE,a);g.lineWidth=1.3;g.stroke();g.beginPath();g.moveTo(34,0);g.lineTo(-13,0);g.stroke();g.restore()}}
  /* 想到就去做：几笔很快的线 */
  for(i=0;i<BRUSH.length;i++){var st=10.9+i*.55,ba=ss(st,st+.1,tc)*(1-ss(st+1.6,st+3.4,tc));if(ba<=0)continue;q=BRUSH[i];var bp=eo((tc-st)/.5);g.lineCap="round";
    for(var w=-3;w<=3;w++){g.strokeStyle=col(q.c,ba*(.95-Math.abs(w)*.2));g.lineWidth=1.8;strokePath(g,q.P,bp,w*4,w*2.6)}}
  /* 我的人生 轮到我自己来写 */
  a=win(tc,14.9,20.4,.2,1.3);if(a>0){var wp=cl((tc-14.95)/3.5);g.lineCap="round";g.lineJoin="round";g.strokeStyle=col(GOLD,.45*a);g.lineWidth=1.3;strokePath(g,WRITE,wp,0,8);
    g.strokeStyle=col(BONE,.95*a);g.lineWidth=3;var pen=strokePath(g,WRITE,wp);
    if(pen&&wp<1){g.globalCompositeOperation="lighter";glow(g,pen[0],pen[1],60,GOLD,.9*a);g.globalCompositeOperation="source-over"}}
  /* 对自己保持好奇：一圈一圈往外 */
  a=win(tc,18.7,26,.4,2.4);if(a>0){g.strokeStyle=col(VIO,.75*a);g.lineWidth=2;g.lineCap="round";strokePath(g,SPIRAL,ss(18.7,21.4,tc));
    for(i=0;i<5;i++){var rr=(tc-19.6-i*.75)*135;if(rr<=0)continue;var ra=a*cl(1-rr/820)*.5;g.strokeStyle=col(i%2?GOLD:VIO,ra);g.lineWidth=1.3;g.beginPath();g.arc(960,520,rr,0,TAU);g.stroke()}
    g.fillStyle=col(BONE,a);g.beginPath();g.arc(960,520,5+beat*3,0,TAU);g.fill()}}

/* 79.5–96 异乡的冬天：雪，看不懂的站牌，合上的书，从零搭起来的一座城 */
function sWinter(g,t,lv,o){var a=win(t,79.5,96.3,2.2,1.4),i,q;if(a<=0)return;
  for(i=0;i<SNOW.length;i++){q=SNOW[i];var x=(((q.x-t*q.d)%2200)+2200)%2200-140,y=((q.y+t*q.v)%1200)-60;g.fillStyle=col(q.c,q.a*a);g.fillRect(x,y,q.s,q.s)}
  /* 站台 + 站牌：字一直在变，就是读不懂 */
  var s=win(t,82,89.9,.7,.9);if(s>0){g.strokeStyle=col(BONE,.22*s);g.lineWidth=1;g.beginPath();g.moveTo(0,830);g.lineTo(W,830);g.stroke();
    g.strokeStyle=col(GOLD,.4*s);g.lineWidth=3;g.setLineDash([46,30]);g.beginPath();g.moveTo(0,856);g.lineTo(W,856);g.stroke();g.setLineDash([]);
    var s1=1-ss(85,85.9,t),signs=[[330,210,600,140,s1],[1290,270,320,92,.55*s1]];
    for(var n=0;n<2;n++){var S=signs[n],sa=s*S[4];g.save();g.translate(S[0]+S[2]/2,0);g.rotate(Math.sin(t*.8+n)*.006);g.translate(-S[2]/2,0);
      g.strokeStyle=col(BONE,.4*sa);g.lineWidth=1.4;g.beginPath();g.moveTo(60,0);g.lineTo(60,S[1]);g.moveTo(S[2]-60,0);g.lineTo(S[2]-60,S[1]);g.stroke();
      g.fillStyle="rgba(7,7,8,.85)";g.fillRect(0,S[1],S[2],S[3]);g.strokeStyle=col(BONE,.65*sa);g.lineWidth=2;g.strokeRect(0,S[1],S[2],S[3]);
      var cs=S[3]*.34,cnt=n?4:6,u=cs/3;
      for(i=0;i<cnt;i++){var rr=rng(1000+n*97+i*31+Math.floor(t/.7+i*.37)*7);for(var c=0;c<9;c++)if(rr()<.55){g.fillStyle=col(BONE,.85*sa);g.fillRect(34+i*(cs+16)+(c%3)*u,S[1]+S[3]*.2+(c/3|0)*u,u-3,u-3)}}
      g.fillStyle=col(VIO,.8*sa);for(i=0;i<(n?3:5);i++)g.fillRect(34+i*70,S[1]+S[3]*.74,46,4);
      g.strokeStyle=col(GOLD,.9*sa);g.lineWidth=2.4;var ax=S[2]-40,ay=S[1]+S[3]*.5;g.beginPath();g.moveTo(ax-70,ay);g.lineTo(ax,ay);g.moveTo(ax-18,ay-14);g.lineTo(ax,ay);g.lineTo(ax-18,ay+14);g.stroke();g.restore()}
    person(g,1120,830,1.5,.85*s,0)}
  /* 第二课就合上书 */
  var b=win(t,84.9,89.8,.5,.7);if(b>0){var cq=eo((t-85.7)/1.3),cx=Math.cos(cq*PI);g.save();g.translate(960,470+ss(87.6,89.8,t)*60);g.scale(1.25,1.25);
    g.font='20px '+MONO;g.textAlign="center";g.textBaseline="alphabetic";g.fillStyle=col(GOLD,.8*b);g.fillText(o.en?"LESSON 02":"LESSON 02 · 第二课",0,-190);
    g.lineWidth=2;g.lineJoin="round";g.beginPath();g.moveTo(-6,-150);g.lineTo(-300,-124);g.lineTo(-300,166);g.lineTo(-6,140);g.closePath();g.fillStyle="rgba(12,11,11,.92)";g.fill();g.strokeStyle=col(BONE,.7*b);g.stroke();
    g.strokeStyle=col(BONE,.3*b*(1-cq));g.lineWidth=1.4;for(i=0;i<6;i++){g.beginPath();g.moveTo(-262,-84+i*38);g.lineTo(-262+150+((i*53)%90),-88+i*38);g.stroke()}
    g.beginPath();g.moveTo(6,-150);g.lineTo(6+294*cx,-124);g.lineTo(6+294*cx,166);g.lineTo(6,140);g.closePath();g.fillStyle=cx<0?"rgba(24,21,19,.97)":"rgba(12,11,11,.92)";g.fill();
    g.strokeStyle=cx<0?col(GOLD,.9*b):col(BONE,.7*b);g.lineWidth=2;g.stroke();
    if(cx>0){g.strokeStyle=col(BONE,.3*b*cx);g.lineWidth=1.4;for(i=0;i<6;i++){g.beginPath();g.moveTo(6+38*cx,-88+i*38);g.lineTo(6+(38+140+((i*71)%100))*cx,-84+i*38);g.stroke()}}
    g.restore()}
  /* 做出来就是我的：一栋一栋从地面长出来 */
  var c2=win(t,89.2,96.2,.3,1.1);if(c2>0){g.strokeStyle=col(BONE,.3*c2);g.lineWidth=1;g.beginPath();g.moveTo(200,830);g.lineTo(1720,830);g.stroke();
    for(i=0;i<CITY.length;i++){q=CITY[i];var p=eo((t-q.st)/.75);if(p<=0)continue;var hh=q.h*p;g.fillStyle="rgba(9,9,11,.94)";g.fillRect(q.x,830-hh,q.w,hh);
      g.strokeStyle=col(BONE,.6*c2);g.lineWidth=1.5;g.strokeRect(q.x,830-hh,q.w,hh);
      if(p>.98)for(var m=0;m<q.win.length;m++){var wv=q.win[m],wa=ss(q.st+.8+m*.05,q.st+1.2+m*.05,t)*(.6+.4*Math.sin(t*1.7+wv[2]));g.fillStyle=col(GOLD,.9*c2*wa);g.fillRect(q.x+wv[0],830-q.h+wv[1],6,8)}}
    g.globalCompositeOperation="lighter";g.save();g.translate(960,830);g.scale(1,.3);glow(g,0,0,760,GOLD,.16*c2*ss(90.5,93.5,t));g.restore();g.globalCompositeOperation="source-over"}}

/* 95.3–105.6 想一出是一出：一格一格冒出来；可每一出都是真的我：叠成同一格 */
function motif(g,i,a){g.strokeStyle=col(BONE,.8*a);g.lineWidth=2;g.lineJoin="round";g.beginPath();
  if(i===0){g.rect(-34,-62,68,124);g.moveTo(0,-62);g.lineTo(0,62);g.moveTo(-34,-10);g.lineTo(34,-10)}
  else if(i===1){for(var k=0;k<15;k++)g.rect(-92+(k%5)*44,-40+(k/5|0)*36,7,7)}
  else if(i===2){g.moveTo(74,-30);g.lineTo(-70,-6);g.lineTo(-30,20);g.lineTo(-44,52);g.lineTo(74,-30);g.lineTo(-30,20)}
  else if(i===3){g.moveTo(0,-46);g.lineTo(-84,-36);g.lineTo(-84,48);g.lineTo(0,38);g.lineTo(84,48);g.lineTo(84,-36);g.lineTo(0,-46);g.lineTo(0,38)}
  else{var hs=[40,84,58,104,70,36],x=-96;g.moveTo(-104,56);g.lineTo(104,56);for(var m=0;m<6;m++){g.rect(x,56-hs[m],26,hs[m]);x+=33}}
  g.stroke()}
function sActs(g,t,lv,o){var a=win(t,95.2,105.5,.3,.5);if(a<=0)return;var m=eo((t-99.8)/2.3),big=1+ss(104,105.4,t)*.55;
  if(m>0){g.globalCompositeOperation="lighter";glow(g,960,500,300+m*320,GOLD,.3*m*a*(.7+.3*lv));g.globalCompositeOperation="source-over"}
  g.textAlign="left";g.textBaseline="alphabetic";g.font='20px '+MONO;
  for(var i=0;i<5;i++){var st=95.4+i*.72,p=eo((t-st)/.4);if(p<=0)continue;var q=ACTS[i],x=q[0]+(960-q[0])*m,y=q[1]+(500-q[1])*m,sc=(.8+.2*p)*big*(1+.7*m);
    g.save();g.translate(x,y);g.rotate(q[2]*(1-m));g.scale(sc,sc);
    g.fillStyle=col("9,9,11",.55*(1-m));g.fillRect(-180,-115,360,230);
    g.strokeStyle=m>.5?col(GOLD,.9*a*p):col(BONE,.65*a*p);g.lineWidth=2;g.strokeRect(-180,-115,360,230);
    g.fillStyle=col(GOLD,.85*a*p*(1-m));g.fillText((o.en?"ACT ":"出 ")+pad(i+1,2),-180,-128);
    motif(g,i,a*p*(1-m*.45));g.restore()}}

/* 130.5–151 灯全都暗下来 → 走到台中央 → 听一听自己的声音（这条线是这首歌真实的响度） */
function sBridge(g,t,lv,o){var i,a=win(t,130.3,137.5,.4,1.6);
  if(a>0)for(i=0;i<9;i++){var x=320+i*160,off=1-ss(130.9+i*.42,131.25+i*.42,t);g.globalCompositeOperation="lighter";glow(g,x,150,110,GOLD,.6*a*off);g.globalCompositeOperation="source-over";
      g.fillStyle=col(BONE,a*(.14+.8*off));g.fillRect(x-4,146,8,8);g.strokeStyle=col(BONE,.2*a);g.lineWidth=1;g.beginPath();g.moveTo(x,0);g.lineTo(x,146);g.stroke()}
  var s=ss(135.6,137.4,t)*(1-ss(149.4,150.9,t));if(s<=0)return;
  cone(g,960,-60,30,960,800,250,BONE,.11*s);
  g.save();g.translate(960,802);g.scale(1,.2);g.globalCompositeOperation="lighter";glow(g,0,0,330,BONE,.38*s);glow(g,0,0,200,GOLD,.3*s);g.restore();g.globalCompositeOperation="source-over";
  var wk=ss(135.8,139.8,t),px=540+420*wk;person(g,px,800,1.7,.95*s,wk<1?t*TAU*76/60/2:0);
  var v=win(t,140.2,150.8,.8,.9);if(v<=0)return;g.lineCap="round";g.lineJoin="round";
  for(var pass=0;pass<2;pass++){g.strokeStyle=pass?col(BONE,.95*v):col(GOLD,.45*v);g.lineWidth=pass?2.4:1.4;g.beginPath();
    for(var xx=500;xx<=1420;xx+=8){var u=(xx-500)/920,tt=t-(1-u)*2.6-(pass?0:.12),e=o.env?o.env(pass?"a":"b",tt):null;if(e==null)e=.5+.5*Math.sin(tt*3);
      var yy=440+Math.sin(u*52+t*2.4+(pass?0:1.1))*e*(pass?105:130)*Math.sin(u*PI);xx===500?g.moveTo(xx,yy):g.lineTo(xx,yy)}g.stroke()}}

/* 172.6–193 幕布拉开，这次没有台本。我上场了。 */
function sCurtain(g,t,lv,o){var c=ss(172.6,175.3,t);if(c<=0)return;var op=eo((t-175.6)/5.4),out=1-ss(188.6,192.2,t),i;
  g.fillStyle="rgba(7,7,8,"+c.toFixed(3)+")";g.fillRect(0,0,W,H);
  if(op>0){g.globalCompositeOperation="lighter";glow(g,960,470,820,GOLD,.34*op*out*(.8+.2*lv));g.save();g.translate(960,862);g.scale(1,.18);glow(g,0,0,420,BONE,.45*op*out);g.restore();g.globalCompositeOperation="source-over";
    g.strokeStyle=col(BONE,.25*op*out);g.lineWidth=1;g.beginPath();g.moveTo(0,860);g.lineTo(W,860);g.stroke();
    person(g,960,860,1.8,.95*op*out,0)}
  var wl=960*(1-op*.9),folds=12,ca=c*(1-ss(187.2,190.4,t));
  for(var side=0;side<2;side++)for(i=0;i<folds;i++){var x0=wl*i/folds,x1=wl*(i+1)/folds,sw=Math.sin(t*.9+i*.8)*4*op;if(side){x0=W-x0;x1=W-x1}
      var gr=g.createLinearGradient(x0,0,x1,0);gr.addColorStop(0,"rgba(10,10,13,"+ca.toFixed(3)+")");gr.addColorStop(.55,"rgba("+(i%2?"34,35,52":"28,29,44")+","+ca.toFixed(3)+")");gr.addColorStop(1,"rgba(8,8,10,"+ca.toFixed(3)+")");
      g.fillStyle=gr;g.fillRect(Math.min(x0,x1)+sw,0,Math.abs(x1-x0)+1,H);g.strokeStyle=col(VIO,.22*ca);g.lineWidth=1;g.beginPath();g.moveTo(x1+sw,0);g.lineTo(x1+sw,H);g.stroke()}
  g.strokeStyle=col(GOLD,.8*ca*op);g.lineWidth=2;g.beginPath();g.moveTo(wl,0);g.lineTo(wl,H);g.moveTo(W-wl,0);g.lineTo(W-wl,H);g.stroke();
  var ba=win(t,182.5,190.4,.3,1.8);if(ba>0){var S=o.en?["I'm"," on"]:["我","上","场","了"];g.textBaseline="alphabetic";g.font='500 '+(o.en?210:230)+'px '+SERIF;
    if(o.en){g.textAlign="center";g.fillStyle=col(BONE,.96*ba);g.fillText("I'm on",960,520)}
    else{g.textAlign="center";for(i=0;i<4;i++){var k=ss(182.5+i*.3,182.8+i*.3,t);g.fillStyle=col(BONE,.96*ba*k);g.fillText(S[i],960+(i-1.5)*262,520)}}}
  var sg=win(t,186.6,192.6,1.2,1.2);if(sg>0){g.font='22px '+MONO;g.textAlign="center";g.fillStyle=col(GOLD,.85*sg);g.fillText("N O T   B Y   T H E   S C R I P T   ·   A M B E R",960,1000)}}

/* 歌词：跟页面规则一致——中文页面中文在上、英文在下；英文页面反过来。没唱出来的开场白用斜体（页面上也是这样区分的） */
function fit(g,txt,font,size,max){g.font=font.replace("%",size);var w=g.measureText(txt).width;if(w>max){size=Math.floor(size*max/w);g.font=font.replace("%",size)}return size}
function sLyrics(g,t,L,o){if(!L||!L.length)return;var i=-1,k;for(k=0;k<L.length;k++){if(L[k][0]<=t+.05)i=k;else break}if(i<0)return;
  var r=L[i],end=Math.min(L[i+1]?L[i+1][0]:1e9,r[0]+7.5),a=ss(r[0]-.05,r[0]+.35,t)*(1-ss(end-.35,end,t));if(a<=0||i===L.length-1)return;
  var main=o.en?r[2]:r[1],sub=o.en?r[1]:r[2],pro=!!r[3];
  g.textAlign="center";g.textBaseline="alphabetic";g.shadowColor="rgba(0,0,0,.9)";g.shadowBlur=18;
  fit(g,main,(pro?"italic ":"")+"500 %px "+SERIF,pro?46:(o.en?50:58),1560);g.fillStyle=col(BONE,(pro?.82:.97)*a);g.fillText(main,960,952);
  if(sub){fit(g,sub,(pro?"italic ":"")+"400 %px "+SERIF,o.en?28:27,1500);g.fillStyle=col(BONE,.56*a);g.fillText(sub,960,1002)}
  g.shadowBlur=0;g.shadowColor="transparent"}

var CH=[[50,1],[105.3,2],[150.7,3]];
function draw(g,cw,ch,t,o){o=o||{};t=Math.max(0,t||0);
  var e=o.env,lv=e?e("a",t):null,beat=e?e("b",t):null;if(lv==null)lv=.4+.15*Math.sin(t*2.1);if(beat==null)beat=lv;
  var s=Math.min(cw/W,ch/H);g.setTransform(1,0,0,1,0,0);g.globalAlpha=1;g.globalCompositeOperation="source-over";g.shadowBlur=0;
  g.fillStyle="#070708";g.fillRect(0,0,cw,ch);g.setTransform(s,0,0,s,(cw-W*s)/2,(ch-H*s)/2);
  g.save();g.beginPath();g.rect(0,0,W,H);g.clip();
  sThreads(g,t,lv);
  sNights(g,t,lv,0);sWindow(g,t,lv,o);sRoad(g,t,lv);sPage(g,t,lv,o);
  sWinter(g,t,lv,o);sActs(g,t,lv,o);
  for(var i=0;i<3;i++)sChorus(g,t,t-CH[i][0],CH[i][1],lv,beat,o);
  sBridge(g,t,lv,o);sCurtain(g,t,lv,o);
  /* 暗角 + 颗粒 */
  var vg=g.createRadialGradient(960,520,420,960,540,1180);vg.addColorStop(0,"rgba(0,0,0,0)");vg.addColorStop(1,"rgba(0,0,0,.62)");g.fillStyle=vg;g.fillRect(0,0,W,H);
  if(!GRAIN)GRAIN=grain();var fr=o.still?0:Math.floor(t*24),ox=(fr*53)%160,oy=(fr*97)%160;g.globalAlpha=.5;g.globalCompositeOperation="lighter";
  for(var gx=-ox;gx<W;gx+=320)for(var gy=-oy;gy<H;gy+=320)g.drawImage(GRAIN,gx,gy,320,320);g.globalAlpha=1;g.globalCompositeOperation="source-over";
  if(!o.noLyr)sLyrics(g,t,o.lyr,o);
  /* 结尾收黑 + 最底下一根进度线 */
  var out=ss(189.6,192.6,t);if(out>0){g.fillStyle="rgba(7,7,8,"+out.toFixed(3)+")";g.fillRect(0,0,W,H);
    var sg=win(t,186.6,192.9,1.2,.6);g.font='22px '+MONO;g.textAlign="center";g.fillStyle=col(GOLD,.85*sg*out);g.fillText("N O T   B Y   T H E   S C R I P T   ·   A M B E R",960,1000)}
  var pr=cl(t/(o.dur||193));g.fillStyle=col(BONE,.14);g.fillRect(0,H-3,W,3);g.fillStyle=col(GOLD,.85);g.fillRect(0,H-3,W*pr,3);
  g.restore()}

(window.RADIO_MV=window.RADIO_MV||{})["11"]={dur:193,w:W,h:H,draw:draw};
})();
