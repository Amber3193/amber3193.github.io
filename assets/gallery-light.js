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
/* 标题后面的细线画 */
"#glt-art{position:absolute;left:0;top:0;width:100%;height:min(78vh,720px);pointer-events:none;z-index:-1;opacity:0;transition:opacity .8s;-webkit-mask-image:linear-gradient(180deg,#000 55%,transparent);mask-image:linear-gradient(180deg,#000 55%,transparent)}"+
"#glt-art.on{opacity:1}"+
"";
var st=document.createElement("style");st.id="glt-css";st.textContent=CSS;(document.head||R).appendChild(st);

/* 细线画：纸上的墨线和一点金色，像蚀刻版画；只在首屏显示 */
var GOLD="154,116,68",INKR="31,28,25";
function circ(c,x,y,r){c.beginPath();c.arc(x,y,Math.max(0,r),0,6.2832)}
var ART={
 mbti:function(c,w,h,t){var S=Math.min(w,h*1.1),cx=w*.78,cy=h*.42,Rr=S*.3,on=Math.floor(t/2.6)%16,rot=t*.04;
   for(var i=0;i<16;i++){c.save();c.translate(cx,cy);c.rotate(rot+i*Math.PI/16);c.beginPath();c.ellipse(0,0,Rr,Rr*.3,0,0,6.2832);
     c.strokeStyle=i===on?"rgba("+GOLD+",.5)":"rgba("+INKR+",.09)";c.lineWidth=i===on?1.1:.6;c.stroke();c.restore()}},
 attach:function(c,w,h,t){var S=Math.min(w,h*1.1),cy=h*.36,cx0=w*.66,d=S*(.1+.04*Math.sin(t*.45)),Rr=S*.42;c.lineWidth=.6;
   for(var q=0;q<2;q++){var cx=cx0+(q?d:-d),col=q?INKR:GOLD;for(var r=4;r<Rr;r+=5){c.strokeStyle="rgba("+col+","+((q?.05:.09)+(q?.08:.16)*(1-r/Rr))+")";circ(c,cx,cy,r);c.stroke()}}},
 mind:function(c,w,h,t){var S=Math.min(w,h*1.1),cx=w*.7,cy=h*.38,n=18;
   for(var k=1;k<=n;k++){var r0=k*S*.024,u=k/n;c.strokeStyle=k<6?"rgba("+GOLD+","+(.55-.06*k)+")":"rgba("+INKR+","+(.05+.12*(1-u))+")";c.lineWidth=k<6?.9:.65;c.beginPath();
     for(var j=0;j<=110;j++){var a=j/110*6.2832,r=r0*(1+.18*Math.sin(a*2+t*.25+k*.15)+.08*Math.sin(a*3-t*.18+k*.3)+.05*Math.sin(a*5+t*.4));
       var x=cx+r*Math.cos(a),y=cy+r*Math.sin(a)*1.2;j?c.lineTo(x,y):c.moveTo(x,y)}c.closePath();c.stroke()}}
};
function landing(){
  if(K==="mbti"){var e=document.getElementById("home");return !!(e&&e.classList.contains("on"))}
  if(K==="attach"){var a=document.getElementById("intro");return !!(a&&!a.classList.contains("hidden"))}
  return !!document.querySelector("#main .hero h1")&&!!document.querySelector("#main .card .row2");
}
function start(){
  var cv=document.createElement("canvas");cv.id="glt-art";cv.setAttribute("aria-hidden","true");document.body.insertBefore(cv,document.body.firstChild);
  var c=cv.getContext("2d"),W=0,H=0,t0=performance.now();
  function size(){var d=Math.min(window.devicePixelRatio||1,2);W=cv.clientWidth;H=cv.clientHeight;cv.width=W*d;cv.height=H*d;c.setTransform(d,0,0,d,0,0)}
  size();window.addEventListener("resize",size);
  var reduce=window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches;
  (function loop(now){var on=landing()&&window.scrollY<H;cv.classList.toggle("on",on);
    if(on){c.clearRect(0,0,W,H);ART[K](c,W,H,reduce?8:(now-t0)/1000)}
    requestAnimationFrame(loop)})(t0);
}
if(document.body)start();else document.addEventListener("DOMContentLoaded",start);
})();
