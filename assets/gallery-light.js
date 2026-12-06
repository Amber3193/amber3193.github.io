/* 测试内页「浅色画廊风」：暖白纸底、衬线标题、细线、直角；标题后面铺一幅细线画（不用画框）。
   三个测试（16型人格 / 恋爱安全感 / 心境自评）共用。用法：<script src="/assets/gallery-light.js" data-k="mbti|attach|mind"></script>
   © 2026 Amber */
(function(){
"use strict";
var me=document.currentScript,K=me&&me.dataset.k||"mbti",R=document.documentElement;
R.classList.add("glt","glt-"+K);
var P="#f3efe8",INK="#1f1c19",MUT="#6d665d",LN="rgba(31,28,25,.13)",AC="#9a7444";
var CSS=
"html.glt{--bg:"+P+"!important;--bg-grad:"+P+"!important;--card:rgba(255,255,255,.5)!important;--ink:"+INK+"!important;--sub:"+MUT+"!important;--muted:"+MUT+"!important;--dim:"+MUT+"!important;--line:"+LN+"!important;--accent:"+AC+"!important;--accent-soft:rgba(154,116,68,.08)!important;background:"+P+"!important}"+
"html.glt body{background:transparent!important;color:"+INK+"}"+
"html.glt body:before{background:"+P+"!important}"+
"html.glt body:after{opacity:.05!important}"+
"html.glt #stars{display:none!important}"+
/* 标题：衬线、细、字距 */
"html.glt h1{font-family:'Noto Serif SC','Songti SC',STSong,Georgia,serif!important;font-weight:400!important;letter-spacing:.06em!important;color:"+INK+"!important;text-shadow:none!important}"+
"html.glt h1 .hl{color:"+AC+"!important}"+
"html.glt h2,html.glt h3{font-family:'Noto Serif SC','Songti SC',STSong,Georgia,serif;font-weight:500}"+
/* 小标签：等宽、字距、灰 */
"html.glt .eyebrow,html.glt .brand,html.glt .go-n,html.glt .amber-site-top{font-family:ui-monospace,Menlo,monospace!important;font-size:10.5px!important;letter-spacing:.2em!important;color:"+MUT+"!important;text-transform:uppercase}"+
/* 按钮、卡片、标签：直角细线，不要阴影和渐变 */
"html.glt .btn,html.glt button.primary,html.glt .ghostbtn,html.glt .pill,html.glt .chip,html.glt .opt,html.glt .card,html.glt .go-i,html.glt .i18n-fab,html.glt details.deep,html.glt .combo-btn{border-radius:2px!important;box-shadow:none!important;background-image:none!important}"+
"html.glt .btn,html.glt button.primary{background:"+INK+"!important;color:"+P+"!important;border:1px solid "+INK+"!important;letter-spacing:.2em}"+
"html.glt .btn.btn-ghost,html.glt .ghostbtn{background:transparent!important;color:"+INK+"!important;border:1px solid "+LN+"!important}"+
"html.glt .card,html.glt .opt,html.glt details.deep{background:rgba(255,255,255,.45)!important;border:1px solid "+LN+"!important}"+
"html.glt .pill,html.glt .chip{background:transparent!important;border:1px solid "+LN+"!important;color:"+MUT+"!important}"+
"html.glt .go-i .go-c{border-radius:0!important}"+
/* 2026-12-07 首屏换成「白墙上挂一幅画」：和首页同一幅会动的封面画，深色画框挂在纸上，下面一行展签编号 */
"html.glt .glt-fig{margin:4px 0 26px;position:relative}"+
"html.glt .glt-fig .glt-fr{position:relative;aspect-ratio:16/10;max-height:44vh;width:100%;background:#141312;border:1px solid rgba(31,28,25,.22);overflow:hidden}"+
"html.glt .glt-fig canvas{position:absolute;inset:0;width:100%;height:100%;display:block}"+
"html.glt .glt-fig figcaption{display:flex;justify-content:space-between;margin-top:9px;font-family:ui-monospace,Menlo,monospace;font-size:10px;letter-spacing:.22em;color:"+MUT+"}"+
"@media (min-width:760px){html.glt .glt-fig .glt-fr{aspect-ratio:16/9}}"+
"html.glt-mind .glt-fig{margin-top:18px}html.glt-mind .glt-fig+.hero{padding-top:6px!important;margin-top:0!important}"+
/* 恋爱安全感：英文时上面两行小字会左右挤成两栏，改成上下两行；标签框改成一行细字，用细点隔开 */
"html.glt-attach #intro .brand{flex-direction:column;gap:2px;justify-content:flex-start}"+
"html.glt-attach #intro .pills{display:flex;flex-wrap:wrap;gap:6px 0;border-top:1px solid "+LN+";border-bottom:1px solid "+LN+";padding:12px 0;margin:4px 0 26px}"+
"html.glt-attach #intro .pill{border:0!important;padding:0!important;margin:0!important;font-size:12.5px;letter-spacing:.06em;color:"+MUT+"!important}"+
"html.glt-attach #intro .pill:not(:last-child):after{content:'·';margin:0 10px;color:rgba(31,28,25,.35)}"+
"";
var st=document.createElement("style");st.id="glt-css";st.textContent=CSS;(document.head||R).appendChild(st);

/* 2026-12-07 首屏的画 = 首页同一张封面（同一套细线、骨白/赭金/灰蓝），挂在纸上像美术馆展墙。改首页封面时这里一起改。 */
var IV="236,230,220",AM="201,162,122",BL="143,163,184",MV="168,143,154";
var NO={mbti:"No. 01",attach:"No. 02",mind:"No. 03"};
function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,6.2832)}
function glow(c,x,y,r,col,a){var g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,"rgba("+col+","+a+")");g.addColorStop(1,"rgba("+col+",0)");c.fillStyle=g;c.fillRect(0,0,c.canvas.width,c.canvas.height)}
var ART={
 mbti:function(c,w,h,t){glow(c,w*.86,h*.12,w*.85,BL,.13);glow(c,w*.15,h*.95,w*.8,AM,.07);
  var L=w*.1,R=w*.9,top=h*.22,gap=h*.56/3,per=3.2,k=Math.floor(t/per),f=(t%per)/per,e=f<.4?(1-Math.cos(Math.PI*f/.4))/2:1;
  function at(k,i){var code=(k*5)%16,side=(code>>i)&1?1:-1,r=Math.sin((k+1)*12.9898+i*78.233)*43758.5453;r-=Math.floor(r);return .5+side*(.14+.24*r)}
  var ks=[];for(var i=0;i<4;i++){var a0=at(k-1,i),a1=at(k,i);ks.push({x:L+(R-L)*(a0+(a1-a0)*e),y:top+i*gap})}
  c.lineWidth=1;for(i=0;i<4;i++){var kx=ks[i].x,y0=ks[i].y;for(var j=0;j<15;j++){var off=(j-7)*2.3*(w/360),al=.04+.08*(1-Math.abs(j-7)/8);
   var g=c.createLinearGradient(L,0,R,0);g.addColorStop(0,"rgba("+IV+",0)");g.addColorStop(.18,"rgba("+IV+","+al+")");g.addColorStop(.82,"rgba("+IV+","+al+")");g.addColorStop(1,"rgba("+IV+",0)");c.strokeStyle=g;c.beginPath();
   for(var x=L;x<=R+.1;x+=(R-L)/90){var pinch=Math.min(1,Math.abs(x-kx)/(w*.24)),pf=.1+.9*pinch*pinch*(3-2*pinch);var y=y0+off*pf+Math.sin(x*(.012+j*.0007)+t*.3+j*.9+i*1.7)*2.6*(w/360)*pf;if(x===L)c.moveTo(x,y);else c.lineTo(x,y)}c.stroke()}}
  function path(dx,dy){c.beginPath();c.moveTo(ks[0].x+dx,ks[0].y+dy);for(var i=1;i<4;i++){var p=ks[i-1],q=ks[i],my=(p.y+q.y)/2;c.bezierCurveTo(p.x+dx,my+dy,q.x+dx,my+dy,q.x+dx,q.y+dy)}c.stroke()}
  c.strokeStyle="rgba("+IV+",.07)";path(w*.012,h*.016);c.strokeStyle="rgba("+AM+",.85)";c.lineWidth=1.2;path(0,0);c.lineWidth=1;
  for(i=0;i<4;i++){glow(c,ks[i].x,ks[i].y,w*.07,AM,.28);c.fillStyle="rgba("+AM+",1)";circ(c,ks[i].x,ks[i].y,Math.max(2,w*.007));c.fill()}},
 attach:function(c,w,h,t){var cx=w/2,cy=h*.5,u=.5+.5*Math.sin(t*.32),d=Math.min(w,h*1.25)*(.2+.12*u),ax=cx-d,bx=cx+d,ay=cy+h*.02*Math.sin(t*.27),by=cy-h*.02*Math.sin(t*.27),slack=(1-u)*.75+.4;
  glow(c,ax,ay,w*.34,AM,.22);glow(c,bx,by,w*.32,BL,.26);c.lineWidth=1;
  for(var j=0;j<34;j++){var k=(j-16.5)/16.5,sag=k*h*.2*slack+Math.sin(t*.5+j*1.7)*h*.012,al=.05+.11*(1-Math.abs(k));c.strokeStyle="rgba("+IV+","+al+")";c.beginPath();c.moveTo(ax,ay);c.bezierCurveTo(ax+d*.6,ay+sag*1.25,bx-d*.6,by+sag*1.25,bx,by);c.stroke()}
  var gs=h*.09*slack+Math.sin(t*.45)*h*.01;c.strokeStyle="rgba("+AM+",.9)";c.lineWidth=1.2;c.beginPath();c.moveTo(ax,ay);c.bezierCurveTo(ax+d*.6,ay+gs*1.25,bx-d*.6,by+gs*1.25,bx,by);c.stroke();c.lineWidth=1;
  glow(c,ax,ay,w*.05,AM,.45);glow(c,bx,by,w*.05,BL,.45);c.fillStyle="rgba("+IV+",.95)";circ(c,ax,ay,Math.max(2,w*.008));c.fill();circ(c,bx,by,Math.max(2,w*.008));c.fill()},
 mind:function(c,w,h,t){var hy=h*.5,ph=(t*.025)%1,sx=w*(.12+.76*ph),lift=Math.sin(ph*Math.PI),warm=.5+.5*Math.sin(t*.09);
  var sky=c.createLinearGradient(0,0,0,hy);sky.addColorStop(0,"rgba(20,19,18,0)");sky.addColorStop(1,"rgba("+(warm>.5?AM:BL)+","+(.06+.08*Math.abs(warm-.5)*2)+")");c.fillStyle=sky;c.fillRect(0,0,w,hy);
  glow(c,w*.5,hy,w*.9,BL,.10+.06*(1-warm));var sy=hy-h*(.06+.16*lift);glow(c,sx,sy,w*.5,AM,.10+.14*lift);glow(c,sx,sy,w*.12,IV,.10+.12*lift);
  var sea=c.createLinearGradient(0,hy,0,h);sea.addColorStop(0,"rgba(10,10,10,.25)");sea.addColorStop(1,"rgba(6,6,6,.6)");c.fillStyle=sea;c.fillRect(0,hy,w,h-hy);
  c.lineWidth=1;for(var j=0;j<26;j++){var y=hy+3+Math.pow(j/25,1.6)*(h-hy-6),al=.03+.06*(1-j/25);c.strokeStyle="rgba("+IV+","+al+")";c.beginPath();for(var x=0;x<=w;x+=w/60){var yy=y+Math.sin(x*.02+t*.25+j*1.3)*(.6+j*.12);x?c.lineTo(x,yy):c.moveTo(x,yy)}c.stroke()}
  for(var r=0;r<18;r++){var ry=hy+4+r*(h-hy)*.045,rw=w*(.03+.05*(.5+.5*Math.sin(t*1.3+r*2.1)))*(1-r/22)*(.4+.6*lift);c.strokeStyle="rgba("+AM+","+(.18*(1-r/18)*(.3+.7*lift))+")";c.beginPath();c.moveTo(sx-rw,ry);c.lineTo(sx+rw,ry);c.stroke()}
  c.strokeStyle="rgba("+IV+",.28)";c.beginPath();c.moveTo(0,hy);c.lineTo(w,hy);c.stroke()}
};
function landing(){
  if(K==="mbti"){var e=document.getElementById("home");return !!(e&&e.classList.contains("on"))}
  if(K==="attach"){var a=document.getElementById("intro");return !!(a&&!a.classList.contains("hidden"))}
  return !!document.querySelector("#main .hero h1")&&!!document.querySelector("#main .card .row2");
}
function anchor(){
  if(K==="mbti")return document.querySelector("#home .eyebrow");
  if(K==="attach")return document.querySelector("#intro .brand");
  return document.querySelector("#main .hero");
}
var grain=document.createElement("canvas");grain.width=grain.height=160;
(function(){var g=grain.getContext("2d"),d=g.createImageData(160,160);for(var i=0;i<d.data.length;i+=4){var v=Math.random()*255;d.data[i]=d.data[i+1]=d.data[i+2]=v;d.data[i+3]=255}g.putImageData(d,0,0)})();
function start(){
  var fig=document.createElement("figure");fig.className="glt-fig";fig.setAttribute("aria-hidden","true");
  fig.innerHTML='<div class="glt-fr"><canvas></canvas></div><figcaption><span>'+NO[K]+'</span><span>Amber</span></figcaption>';
  var cv=fig.querySelector("canvas"),c=cv.getContext("2d"),W=0,H=0,pat=null,t0=performance.now();
  function size(){var d=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;if(!W||!H)return;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0);pat=c.createPattern(grain,"repeat")}
  window.addEventListener("resize",size);
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  (function loop(now){
    if(landing()){var an=anchor();if(an&&an.previousElementSibling!==fig){an.parentNode.insertBefore(fig,an);size()}}
    if(fig.isConnected&&W){var r=fig.getBoundingClientRect();if(r.bottom>0&&r.top<innerHeight){
      if(cv.clientWidth!==W||cv.clientHeight!==H)size();
      c.globalAlpha=1;c.fillStyle="#141312";c.fillRect(0,0,W,H);ART[K](c,W,H,reduce?8:(now-t0)/1000);c.globalAlpha=.05;c.fillStyle=pat;c.fillRect(0,0,W,H);c.globalAlpha=1}}
    else if(fig.isConnected&&!W)size();
    requestAnimationFrame(loop)})(t0);
}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
