/* 棋类的规则和电脑棋手：五子棋、围棋、象棋、国际象棋、黑白棋。网页里当普通脚本用；想棋的时候在后台线程里跑，页面不卡 */
(function(r,f){if(typeof module==='object'&&module.exports)module.exports=f();else{r.BD=f();if(typeof document==='undefined')r.onmessage=e=>{const d=e.data;let m=null;try{m=r.BD.think(d.g,d.s,d.lv)}catch(x){m={err:String(x)}}r.postMessage({id:d.id,m})}}})(typeof self!=='undefined'?self:this,function(){
"use strict";
const R=Math.random,now=()=>Date.now();

/* ═════ 五子棋：15 路，黑先，先连成五个（或更多）赢，没有禁手 ═════ */
const GN=15,gmk={
 fresh:()=>({b:new Array(225).fill(0),t:1,h:[],w:0,line:null}),
 line(b,p){const c=b[p],x=p%GN,y=p/GN|0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const L=[p];for(const s of[1,-1]){let u=x+dx*s,v=y+dy*s;while(u>=0&&v>=0&&u<GN&&v<GN&&b[v*GN+u]===c){s>0?L.push(v*GN+u):L.unshift(v*GN+u);u+=dx*s;v+=dy*s}}if(L.length>4)return L}return null},
 ok:(s,p)=>!s.w&&p>=0&&p<225&&s.b[p]===0,
 play(s,p){s.b[p]=s.t;s.h.push(p);s.line=gmk.line(s.b,p);if(s.line)s.w=s.t;else if(s.h.length===225)s.w=3;s.t=3-s.t},
 undo(s){const p=s.h.pop();s.b[p]=0;s.w=0;s.line=null;s.t=3-s.t}
};
/* 一个方向上的形：连着几个、两头空不空、隔一个能不能接上 */
function shape(b,x,y,dx,dy,c){let best=0;const at=k=>{const u=x+dx*k,v=y+dy*k;return u<0||v<0||u>=GN||v>=GN?-1:k===0?c:b[v*GN+u]};
 for(let s=-4;s<=0;s++){let n=0,bad=0;for(let k=s;k<s+5;k++){const q=at(k);if(q===c)n++;else if(q!==0){bad=1;break}}if(bad)continue;let o=0;if(at(s-1)===0)o++;if(at(s+5)===0)o++;if(n===5)return 1e6;let v;if(n===4){const a=at(s)===0||at(s+4)===0;v=a&&((at(s)===0&&at(s+5)===0)||(at(s+4)===0&&at(s-1)===0))?1e5:1.2e4}else if(n===3){const inner=at(s)===0&&at(s+4)===0;v=inner&&o>0?9e3:at(s)===0&&at(s-1)===0&&at(s+5)===0||at(s+4)===0&&at(s+5)===0&&at(s-1)===0?8e3:900}else if(n===2)v=at(s)===0&&at(s+4)===0&&o>0?520:110;else v=12+o;if(v>best)best=v}return best}
function pts(b,p,c){const x=p%GN,y=p/GN|0;let t=0,f=0,h=0;for(const[dx,dy]of[[1,0],[0,1],[1,1],[1,-1]]){const v=shape(b,x,y,dx,dy,c);t+=v;if(v>=8e3)h++;if(v>=1.2e4&&v<1e5)f++}if(f>1||f&&h>1)t+=7e4;else if(h>1)t+=3e4;return t}
function cand(b,me,k){const L=[],near=new Uint8Array(225);let any=0;for(let p=0;p<225;p++)if(b[p]){any=1;const x=p%GN,y=p/GN|0;for(let v=Math.max(0,y-2);v<=Math.min(14,y+2);v++)for(let u=Math.max(0,x-2);u<=Math.min(14,x+2);u++)near[v*GN+u]=1}if(!any)return[[112,1,0]];
 for(let p=0;p<225;p++)if(near[p]&&!b[p]){const a=pts(b,p,me),d=pts(b,p,3-me);L.push([p,a>=1e6?1e8:d>=1e6?5e7:a>=7e4?2e7+a:a*1.06+d*.92+(7-Math.max(Math.abs(p%GN-7),Math.abs((p/GN|0)-7))),a])}return L.sort((x,y)=>y[1]-x[1]).slice(0,k)}
function gmkSee(b,me,d,al,be,end){const L=cand(b,me,d>2?9:7);if(!L.length)return 0;if(L[0][1]>=1e8)return 1e6+d;if(d===0||now()>end){return L[0][1]>=2e7&&L[0][1]<5e7?2e5:L[0][2]*.6-Math.max(0,...L.slice(0,4).map(q=>pts(b,q[0],3-me)))*.5}
 let v=-1e9;for(const[p,w]of L){if(w<5e7&&L[0][1]>=5e7)break;b[p]=me;const s=-gmkSee(b,3-me,d-1,-be,-al,end)*.98;b[p]=0;if(s>v)v=s;if(v>al)al=v;if(al>=be)break}return v}
function gmkAI(s,lv){const b=s.b.slice(),me=s.t;if(s.h.length<2){const p=s.h[0];if(p===undefined)return 112;const x=p%GN,y=p/GN|0,o=[[1,1],[1,0],[-1,1],[0,1],[-1,-1]][R()*5|0];const u=x+o[0],v=y+o[1];return u<0||v<0||u>14||v>14?112:v*GN+u}
 const L=cand(b,me,lv===0?8:lv===1?8:12);if(L[0][1]>=(lv===0?1e8:5e7))return L[0][0];if(lv===0){if(L[0][1]>=5e7&&R()<.7)return L[0][0];const m=L[0][1],P=L.filter(q=>q[1]>=m*.3||q===L[0]);return P[R()*Math.min(5,P.length)|0][0]}
 const end=now()+(lv===1?450:1500);let best=L[0][0],v=-1e9;for(const d of lv===1?[1]:[1,3,5]){let bb=null,bv=-1e9;for(const[p]of L){b[p]=me;const q=-gmkSee(b,3-me,d,-1e9,-bv,end)+(lv===1?R()*400:R()*8);b[p]=0;if(q>bv){bv=q;bb=p}if(now()>end)break}if(bb!==null&&(now()<=end||d===1)){best=bb;v=bv;L.sort((x,y)=>(y[0]===best)-(x[0]===best))}if(v>9e5||now()>end)break}return best}

/* ═════ 黑白棋：8×8，黑先 ═════ */
const D8=[-9,-8,-7,-1,1,7,8,9],step=(p,d)=>{const q=p+d;if(q<0||q>63)return -1;const a=p%8,b=q%8;return Math.abs(a-b)>1?-1:q};
const rev={
 fresh(){const b=new Array(64).fill(0);b[27]=b[36]=2;b[28]=b[35]=1;return{b,t:1,h:[],w:0,skip:0}},
 flips(b,p,c){if(b[p])return[];const F=[];for(const d of D8){const L=[];let q=step(p,d);while(q>=0&&b[q]===3-c){L.push(q);q=step(q,d)}if(q>=0&&b[q]===c&&L.length)F.push(...L)}return F},
 moves(b,c){const M=[];for(let p=0;p<64;p++)if(!b[p]&&rev.flips(b,p,c).length)M.push(p);return M},
 ok:(s,p)=>!s.w&&p>=0&&p<64&&rev.flips(s.b,p,s.t).length>0,
 count:b=>{let x=0,y=0;for(const q of b)q===1?x++:q===2&&y++;return[x,y]},
 play(s,p){const F=rev.flips(s.b,p,s.t);s.h.push({p,F,t:s.t});s.b[p]=s.t;F.forEach(q=>s.b[q]=s.t);s.skip=0;s.t=3-s.t;if(!rev.moves(s.b,s.t).length){if(rev.moves(s.b,3-s.t).length){s.skip=s.t;s.t=3-s.t}else{const[x,y]=rev.count(s.b);s.w=x>y?1:y>x?2:3}}},
 undo(s){const o=s.h.pop();s.b[o.p]=0;o.F.forEach(q=>s.b[q]=3-o.t);s.t=o.t;s.w=0;s.skip=0}
};
const RW=[120,-22,18,6,6,18,-22,120,-22,-45,-4,-4,-4,-4,-45,-22,18,-4,12,3,3,12,-4,18,6,-4,3,2,2,3,-4,6,6,-4,3,2,2,3,-4,6,18,-4,12,3,3,12,-4,18,-22,-45,-4,-4,-4,-4,-45,-22,120,-22,18,6,6,18,-22,120];
const revE=(b,c)=>{let v=0;for(let p=0;p<64;p++)if(b[p]){let w=RW[p];if(w<-20&&b[[0,7,56,63][(p%8>3?1:0)+(p>31?2:0)]])w=8;v+=b[p]===c?w:-w}return v+9*(rev.moves(b,c).length-rev.moves(b,3-c).length)};
function revS(b,c,d,al,be,ps,end){const M=rev.moves(b,c);if(!M.length){if(ps){const[x,y]=rev.count(b),q=(x-y)*(c===1?1:-1);return q*1000}return -revS(b,3-c,d,-be,-al,1,end)}if(d<=0||now()>end)return revE(b,c);M.sort((x,y)=>RW[y]-RW[x]);let v=-1e9;for(const p of M){const F=rev.flips(b,p,c);b[p]=c;for(const q of F)b[q]=c;const s=-revS(b,3-c,d-1,-be,-al,0,end);b[p]=0;for(const q of F)b[q]=3-c;if(s>v)v=s;if(v>al)al=v;if(al>=be)break}return v}
function revAI(s,lv){const b=s.b.slice(),c=s.t,M=rev.moves(b,c),left=b.filter(x=>!x).length;if(M.length===1)return M[0];if(lv===0&&R()<.35)return M[R()*M.length|0];const end=now()+(lv===2?1400:500);let best=M[0];const to=lv===0?1:lv===1?3:left<=12?left:20;for(let d=lv===2?2:to;d<=to;d++){let bb=M[0],bv=-1e9;for(const p of M){const F=rev.flips(b,p,c);b[p]=c;F.forEach(q=>b[q]=c);const v=-revS(b,3-c,d-1,-1e9,-bv,0,end)+(lv<2?R()*6:0);b[p]=0;F.forEach(q=>b[q]=3-c);if(v>bv){bv=v;bb=p}if(now()>end)break}if(now()>end&&d>2)break;best=bb;M.sort((x,y)=>(y===best)-(x===best))}return best}

/* ═════ 象棋和国际象棋共用的搜索 ═════ */
const MATE=3e4;
function search(G,o){const end=now()+o.ms,tt=new Map(),hist={},kill=[];let best=0,nodes=0,stop=false;
 const key=m=>m&16383,order=(M,h,ply)=>{const s=new Map();for(const m of M){const v=G.val(m);s.set(m,m===h?1e9:v?1e6+v:(kill[ply]===m?5e5:0)+(hist[G.t+':'+key(m)]||0))}return M.sort((a,b)=>s.get(b)-s.get(a))};
 const quiet=(al,be,q)=>{if(++nodes%512===0&&now()>end)stop=true;const e=G.eval();if(stop||q>7)return e;if(e>=be)return e;if(e>al)al=e;let v=e;for(const m of order(G.moves(true),0,60)){if(!G.make(m))continue;const s=-quiet(-be,-al,q+1);G.unmake();if(s>v)v=s;if(v>al)al=v;if(al>=be)break}return v};
 const neg=(d,al,be,ply,nul)=>{if(++nodes%512===0&&now()>end)stop=true;if(stop)return 0;if(ply&&G.rep())return 0;const chk=G.check();if(chk)d++;if(d<=0)return quiet(al,be,0);const k=G.key(),e=tt.get(k),a0=al;if(e&&e[0]>=d&&ply){if(e[2]===0)return e[1];if(e[2]===1&&e[1]>=be)return e[1];if(e[2]===2&&e[1]<=al)return e[1]}
  if(nul&&!chk&&d>=3&&G.big()&&be<MATE-200){G.pass();const s=-neg(d-3,-be,-be+1,ply+1,false);G.unpass();if(stop)return 0;if(s>=be)return s}
  let v=-1e9,bm=0,n=0;for(const m of order(G.moves(false),e?e[3]:0,ply)){const cap=G.val(m);if(!G.make(m))continue;n++;let s;if(n>1&&d>1){const r=n>6&&d>2&&!cap&&!chk?1:0;s=-neg(d-1-r,-al-1,-al,ply+1,true);if(s>al)s=-neg(d-1,-be,-al,ply+1,true)}else s=-neg(d-1,-be,-al,ply+1,true);G.unmake();if(stop)return 0;if(s>v){v=s;bm=m;if(!ply)best=m}if(v>al)al=v;if(al>=be){if(!cap){kill[ply]=m;const h=G.t+':'+key(m);hist[h]=(hist[h]||0)+d*d}break}}
  if(!n)return chk||G.lose?-MATE+ply:0;if(tt.size>3e5)tt.clear();tt.set(k,[d,v,v>=be?1:v<=a0?2:0,bm]);return v};
 const L=G.legal();if(!L.length)return 0;if(L.length===1)return L[0];
 if(o.noise){/* 入门、普通：看得浅，偶尔看走眼 */const S=[];for(const m of L){G.make(m);const v=-neg(o.depth-1,-1e9,1e9,1,false);G.unmake();S.push([m,v+(R()-.5)*o.noise])}S.sort((a,b)=>b[1]-a[1]);return S[0][0]}
 best=L[0];let keep=best;for(let d=1;d<=o.depth;d++){const v=neg(d,-1e9,1e9,0,false);if(stop)break;keep=best;if(Math.abs(v)>MATE-100)break}return keep}
const zob=(n)=>{let s=88172645463325252n;const A=[];for(let i=0;i<n;i++){s^=s<<13n;s&=0xffffffffffffffffn;s^=s>>7n;s^=s<<17n;s&=0xffffffffffffffffn;A.push([Number(s&0x3ffffffn),Number((s>>26n)&0x3ffffffn)])}return A};

/* ═════ 国际象棋 ═════ 棋盘 10×12，1 兵 2 马 3 象 4 车 5 后 6 王；白正黑负；白在下面，先走 */
const CV=[0,100,320,332,500,950,0],CK=zob(13*120+40);
const N8=[-21,-19,-12,-8,8,12,19,21],B4=[-11,-9,9,11],R4=[-10,-1,1,10],K8=[...B4,...R4];
const cps=(p,r,c,eg)=>{/* r：离自己底线几排 */const m=Math.min(c,7-c),ce=3.5-Math.max(Math.abs(c-3.5),Math.abs(r-3.5));switch(p){case 1:return[0,0,4,10,20,38,66,0][r]+(m===3&&r<4?r*7-4:0)-(r===1&&m===3?12:0);case 2:return ce*13-24-(r===0?8:0);case 3:return ce*7-10+(r===0?-8:0);case 4:return(r===6?14:0)+(r===0&&m===3?6:0);case 5:return ce*3-(r===0?2:0);case 6:return eg?ce*12-20:(r===0?(m===1||m===0?26:m===2?6:-6):-18-r*12)}return 0};
class Chess{
 constructor(s){this.b=new Int8Array(120).fill(99);for(let i=0;i<64;i++)this.b[21+i%8+(i>>3)*10]=s.b[i];this.t=s.t;this.ca=s.ca;this.ep=s.ep?21+s.ep%8+(s.ep>>3)*10:0;this.half=s.half||0;this.st=[];this.kk={1:0,'-1':0};this.seen=(s.seen||[]).slice();this.lose=false;for(let i=21;i<99;i++){if(this.b[i]===6)this.kk[1]=i;if(this.b[i]===-6)this.kk[-1]=i}this.hash()}
 hash(){let a=0,b=0;for(let i=21;i<99;i++){const p=this.b[i];if(p&&p!==99){const z=CK[(p+6)*120+i];a^=z[0];b^=z[1]}}this.ha=a;this.hb=b}
 tog(p,i){const z=CK[(p+6)*120+i];this.ha^=z[0];this.hb^=z[1]}
 key(){const z=CK[1560+this.ca],y=CK[1576+(this.ep?this.ep%10:0)+(this.t>0?10:0)];return((this.ha^z[0]^y[0])>>>0)*67108864+((this.hb^z[1]^y[1])>>>0)}
 rep(){if(this.half>=100)return true;const k=this.key();let n=0;for(let i=this.st.length-1;i>=0;i--)if(this.st[i].k===k&&++n)return true;return this.seen.filter(x=>x===k).length>1}
 att(i,by){const b=this.b;for(const d of by>0?[9,11]:[-9,-11])if(b[i+d]===by)return true;for(const d of N8)if(b[i+d]===2*by)return true;for(const d of B4){let q=i+d;while(b[q]===0)q+=d;if(b[q]===3*by||b[q]===5*by)return true}for(const d of R4){let q=i+d;while(b[q]===0)q+=d;if(b[q]===4*by||b[q]===5*by)return true}for(const d of K8)if(b[i+d]===6*by)return true;return false}
 check(){return this.att(this.kk[this.t],-this.t)}
 val(m){const c=this.b[(m>>7)&127],p=m>>14;return(c?CV[Math.abs(c)]*10-Math.abs(this.b[m&127]):0)+(p?CV[p]:0)+(!c&&Math.abs(this.b[m&127])===1&&((m>>7)&127)===this.ep?900:0)}
 moves(cap){const b=this.b,t=this.t,M=[],add=(f,q,p=0)=>M.push(f|q<<7|p<<14);for(let i=21;i<99;i++){const p=b[i]*t;if(p<1||p>6)continue;if(p===1){const q=i-10*t,last=t>0?q<30:q>90;if(b[q]===0){if(last)for(const x of cap?[5]:[5,2,4,3])add(i,q,x);else if(!cap){add(i,q);if((t>0?i>80&&i<90:i>30&&i<40)&&b[q-10*t]===0)add(i,q-10*t)}}for(const d of[-1,1]){const u=q+d;if(b[u]!==99&&b[u]*t<0){if(last)for(const x of cap?[5]:[5,2,4,3])add(i,u,x);else add(i,u)}else if(u===this.ep&&this.ep)add(i,u)}}
  else if(p===2||p===6){for(const d of p===2?N8:K8){const c=b[i+d];if(c!==99&&(c===0?!cap:c*t<0))add(i,i+d)}if(p===6&&!cap){const r=t>0?1:4,h=i;if(this.ca&r&&b[h+1]===0&&b[h+2]===0&&!this.att(h,-t)&&!this.att(h+1,-t))add(h,h+2);if(this.ca&(r<<1)&&b[h-1]===0&&b[h-2]===0&&b[h-3]===0&&!this.att(h,-t)&&!this.att(h-1,-t))add(h,h-2)}}
  else for(const d of p===3?B4:p===4?R4:K8){let q=i+d;while(b[q]===0){if(!cap)add(i,q);q+=d}if(b[q]!==99&&b[q]*t<0)add(i,q)}}return M}
 make(m){const b=this.b,f=m&127,q=(m>>7)&127,pr=m>>14,t=this.t,p=b[f],c=b[q];this.st.push({m,c,ca:this.ca,ep:this.ep,half:this.half,ha:this.ha,hb:this.hb,k:this.key(),e:0});const u=this.st[this.st.length-1];this.tog(p,f);if(c)this.tog(c,q);b[f]=0;b[q]=pr?pr*t:p;this.tog(b[q],q);const a=Math.abs(p);if(a===1&&q===this.ep&&this.ep){u.e=q+10*t;this.tog(b[u.e],u.e);b[u.e]=0}if(a===6){this.kk[t]=q;if(Math.abs(q-f)===2){const r=q>f?f+3:f-4,n=q>f?f+1:f-1;b[n]=b[r];b[r]=0;this.tog(b[n],r);this.tog(b[n],n)}}
  for(const i of[f,q]){if(i===95)this.ca&=~3;if(i===98)this.ca&=~1;if(i===91)this.ca&=~2;if(i===25)this.ca&=~12;if(i===28)this.ca&=~4;if(i===21)this.ca&=~8}this.ep=a===1&&Math.abs(q-f)===20?(f+q)/2:0;this.half=a===1||c?0:this.half+1;this.t=-t;if(this.att(this.kk[t],-t)){this.unmake();return false}return true}
 unmake(){const u=this.st.pop(),b=this.b,f=u.m&127,q=(u.m>>7)&127,t=-this.t;this.t=t;const p=u.m>>14?t:b[q];b[f]=p;b[q]=u.c;if(u.e)b[u.e]=-t;if(Math.abs(p)===6){this.kk[t]=f;if(Math.abs(q-f)===2){const r=q>f?f+3:f-4,n=q>f?f+1:f-1;b[r]=b[n];b[n]=0}}this.ca=u.ca;this.ep=u.ep;this.half=u.half;this.ha=u.ha;this.hb=u.hb}
 pass(){this.st.push({ep:this.ep,k:this.key()});this.ep=0;this.t=-this.t}unpass(){this.ep=this.st.pop().ep;this.t=-this.t}
 big(){for(let i=21;i<99;i++){const p=this.b[i]*this.t;if(p>1&&p<6)return true}return false}
 eval(){let v=0,n=0;const b=this.b;for(let i=21;i<99;i++){const p=Math.abs(b[i]);if(p>1&&p<6)n+=CV[p]}const eg=n<2700,bp={1:0,'-1':0};for(let i=21;i<99;i++){const q=b[i];if(!q||q===99)continue;const p=Math.abs(q),r=(i/10|0)-2,c=i%10-1;v+=Math.sign(q)*(CV[p]+cps(p,q>0?7-r:r,c,eg));if(p===3)bp[Math.sign(q)]++}if(bp[1]>1)v+=30;if(bp[-1]>1)v-=30;return v*this.t}
 legal(){return this.moves(false).filter(m=>this.make(m)&&(this.unmake(),true))}
}
const sq=i=>(i%10-1)+((i/10|0)-2)*8,mv=m=>({f:sq(m&127),q:sq((m>>7)&127),p:m>>14}),un=o=>(21+o.f%8+(o.f>>3)*10)|(21+o.q%8+(o.q>>3)*10)<<7|(o.p||0)<<14;
const dumpC=(g,s)=>{for(let i=0;i<64;i++)s.b[i]=g.b[21+i%8+(i>>3)*10];s.t=g.t;s.ca=g.ca;s.ep=g.ep?sq(g.ep):0;s.half=g.half};
const chess={
 fresh(){const B=[4,2,3,5,6,3,2,4];return{b:[...B.map(x=>-x),...Array(8).fill(-1),...Array(32).fill(0),...Array(8).fill(1),...B],t:1,ca:15,ep:0,half:0,seen:[],h:[],w:0,why:'',chk:false}},
 legal:s=>s.w?[]:new Chess(s).legal().map(mv),
 play(s,o){const g=new Chess(s);s.h.push(JSON.stringify({...s,h:0}));s.seen.push(g.key());if(!g.make(un(o))){s.h.pop();s.seen.pop();throw new Error('illegal')}dumpC(g,s);s.last=o;s.chk=g.check();const k=g.key(),L=g.legal();if(!L.length){s.w=s.chk?-s.t:3;s.why=s.chk?'mate':'stale'}else if(s.seen.filter(x=>x===k).length>1){s.w=3;s.why='rep'}else if(s.half>=100){s.w=3;s.why='fifty'}else{const P=s.b.filter(x=>x&&Math.abs(x)<6).map(Math.abs);if(!P.length||P.length===1&&(P[0]===2||P[0]===3)){s.w=3;s.why='few'}}},
 undo(s){const o=JSON.parse(s.h.pop()),h=s.h;for(const k in s)delete s[k];Object.assign(s,o,{h})},
 ai:(s,lv)=>mv(search(new Chess(s),[{depth:1,noise:170,ms:800},{depth:2,noise:34,ms:1500},{depth:12,ms:1500},{depth:12,ms:700}][lv]))
};

/* ═════ 象棋 ═════ 13×14 的格子，1 兵 2 仕 3 相 4 马 5 炮 6 车 7 帅；红正黑负；红在下面，先走 */
const XV=[0,100,200,200,420,460,960,0],XK=zob(15*182+4),xi=(r,c)=>(r+2)*13+c+2,xr=i=>(i/13|0)-2,xc=i=>i%13-2,XD=[-13,-1,1,13];
const xps=(p,r,c)=>{const m=4-Math.abs(c-4);switch(p){case 1:return r<5?(m%2?0:4):r<9?40+(r-5)*16+m*9:10;case 4:return r===0?-12:Math.min(r,7)*5+m*4-(r>8?18:0);case 5:return m*4+(r===2&&c===4?10:0);case 6:return(r>4?10:0)+m*2+(r===0&&(c===0||c===8)?-8:0);case 2:return r===1?6:0;case 3:return r===2&&c===4?10:0;case 7:return r===0?8-Math.abs(c-4)*4:-14*r}return 0};
class Xq{
 constructor(s){this.b=new Int8Array(182).fill(99);for(let i=0;i<90;i++)this.b[xi(i/9|0,i%9)]=s.b[i];this.t=s.t;this.st=[];this.kk={};this.lose=true;this.seen=(s.seen||[]).slice();this.ha=this.hb=0;for(let i=0;i<182;i++){const p=this.b[i];if(p===7)this.kk[1]=i;if(p===-7)this.kk[-1]=i;if(p&&p!==99)this.tog(p,i)}}
 tog(p,i){const z=XK[(p+7)*182+i];this.ha^=z[0];this.hb^=z[1]}
 key(){const z=this.t>0?XK[2730]:XK[2731];return((this.ha^z[0])>>>0)*67108864+((this.hb^z[1])>>>0)}
 rep(){const k=this.key();for(let i=this.st.length-2;i>=0;i--)if(this.st[i].k===k)return true;return this.seen.filter(x=>x===k).length>1}
 att(k,by){const b=this.b;for(const d of XD){let q=k+d,n=0;while(b[q]!==99){const p=b[q]*by;if(b[q]){if(n===0&&(p===6||p===7))return true;if(n===1&&p===5)return true;if(++n>1)break}q+=d}}
  for(const[d,a]of[[-13,[-27,-25]],[13,[25,27]],[-1,[-15,11]],[1,[-11,15]]])for(const x of a){/* 马从 k+x 跳过来，马腿在靠马那一边 */const h=k+x;if(h<0||h>181||b[h]!==4*by)continue;const dr=xr(k)-xr(h),dc=xc(k)-xc(h),leg=h+(Math.abs(dr)===2?dr/2*13:dc/2);if(b[leg]===0)return true}
  if(b[k+13*by]===by)return true;if(b[k-1]===by||b[k+1]===by)return true;return false}
 check(){return this.att(this.kk[this.t],-this.t)}
 val(m){const c=this.b[(m>>8)&255];return c?XV[Math.abs(c)]*10-Math.abs(this.b[m&255])*10+(Math.abs(c)===7?1e5:0):0}
 moves(cap){const b=this.b,t=this.t,M=[],go=(f,q)=>{const c=b[q];if(c!==99&&(c===0?!cap:c*t<0))M.push(f|q<<8)};for(let i=28;i<155;i++){const p=b[i]*t;if(p<1||p>7)continue;const r=xr(i),c=xc(i);if(p===1){go(i,i-13*t);if(t>0?r<5:r>4){go(i,i-1);go(i,i+1)}}else if(p===2){for(const d of[-14,-12,12,14]){const x=xc(i+d),y=xr(i+d);if(x>2&&x<6&&(t>0?y>6&&y<10:y>=0&&y<3))go(i,i+d)}}else if(p===7){for(const d of XD){const x=xc(i+d),y=xr(i+d);if(x>2&&x<6&&(t>0?y>6&&y<10:y>=0&&y<3))go(i,i+d)}}else if(p===3){for(const d of[-14,-12,12,14]){if(b[i+d]!==0)continue;const y=xr(i+2*d);if(b[i+2*d]!==99&&(t>0?y>4:y<5))go(i,i+2*d)}}else if(p===4){for(const[d,a]of[[-13,[-27,-25]],[13,[25,27]],[-1,[-15,11]],[1,[-11,15]]])if(b[i+d]===0)for(const x of a)go(i,i+x)}else for(const d of XD){let q=i+d;while(b[q]===0){if(!cap)M.push(i|q<<8);q+=d}if(p===6){if(b[q]!==99&&b[q]*t<0)M.push(i|q<<8)}else if(b[q]!==99){q+=d;while(b[q]===0)q+=d;if(b[q]!==99&&b[q]*t<0)M.push(i|q<<8)}}}return M}
 make(m){const b=this.b,f=m&255,q=(m>>8)&255,c=b[q],p=b[f],t=this.t;this.st.push({m,c,ha:this.ha,hb:this.hb,k:this.key()});this.tog(p,f);if(c)this.tog(c,q);b[q]=p;b[f]=0;this.tog(p,q);if(p===7*t)this.kk[t]=q;this.t=-t;if(Math.abs(c)===7){return true}if(this.att(this.kk[t],-t)){this.unmake();return false}return true}
 unmake(){const u=this.st.pop(),b=this.b,f=u.m&255,q=(u.m>>8)&255;this.t=-this.t;b[f]=b[q];b[q]=u.c;if(b[f]===7*this.t)this.kk[this.t]=f;this.ha=u.ha;this.hb=u.hb}
 pass(){this.st.push({k:this.key()});this.t=-this.t}unpass(){this.st.pop();this.t=-this.t}
 big(){for(let i=28;i<155;i++){const p=this.b[i]*this.t;if(p>3&&p<7)return true}return false}
 eval(){let v=0;const b=this.b;for(let i=28;i<155;i++){const q=b[i];if(!q||q===99)continue;const p=Math.abs(q),r=xr(i);v+=Math.sign(q)*(XV[p]+xps(p,q>0?9-r:r,xc(i)))}return v*this.t}
 legal(){return this.moves(false).filter(m=>this.make(m)&&(this.unmake(),true))}
}
const xm=m=>{const s=i=>xr(i)*9+xc(i);return{f:s(m&255),q:s((m>>8)&255)}},xu=o=>xi(o.f/9|0,o.f%9)|xi(o.q/9|0,o.q%9)<<8;
const xq={
 fresh(){const b=Array(90).fill(0),L=[6,4,3,2,7,2,3,4,6];L.forEach((p,c)=>{b[c]=-p;b[81+c]=p});b[19]=b[25]=-5;b[64]=b[70]=5;for(let c=0;c<9;c+=2){b[27+c]=-1;b[54+c]=1}return{b,t:1,seen:[],h:[],w:0,why:'',chk:false,quiet:0}},
 legal:s=>s.w?[]:new Xq(s).legal().map(xm),
 play(s,o){const g=new Xq(s);s.h.push(JSON.stringify({...s,h:0}));s.seen.push(g.key());const cap=s.b[o.q]!==0;if(!g.make(xu(o))){s.h.pop();s.seen.pop();throw new Error('illegal')}for(let i=0;i<90;i++)s.b[i]=g.b[xi(i/9|0,i%9)];s.t=g.t;s.last=o;s.quiet=cap?0:s.quiet+1;s.chk=g.check();const L=g.legal(),k=g.key();(s.cks=s.cks||[]).push(s.chk?1:0);
  if(!L.length){s.w=-s.t;s.why=s.chk?'mate':'stuck'}else if(s.seen.filter(x=>x===k).length>1){/* 同一个局面第三次：一直在将军的那一方要变着，不变就输；否则和棋 */const n=s.cks.length,al=q=>{let c=0;for(let i=n-1-q;i>=0&&i>n-9;i-=2){if(!s.cks[i])return false;c++}return c>2};if(al(0)&&!al(1)){s.w=s.t;s.why='perp'}else if(al(1)&&!al(0)){s.w=-s.t;s.why='perp'}else{s.w=3;s.why='rep'}}else if(s.quiet>=120){s.w=3;s.why='fifty'}},
 undo(s){const o=JSON.parse(s.h.pop()),h=s.h;for(const k in s)delete s[k];Object.assign(s,o,{h})},
 ai:(s,lv)=>xm(search(new Xq(s),[{depth:1,noise:190,ms:800},{depth:2,noise:34,ms:1500},{depth:12,ms:1500},{depth:12,ms:700}][lv]))
};

/* ═════ 围棋 ═════ 中国规则数子，黑贴 7.5（13 路、19 路也一样）。1 黑 2 白 */
class Go{
 constructor(n){this.n=n;this.w=n+1;this.sz=(n+1)*(n+2)+1;const z=this.sz;this.b=new Int8Array(z).fill(3);this.hd=new Int16Array(z);this.nx=new Int16Array(z);this.pl=new Int16Array(z);this.ps=new Int32Array(z);this.pq=new Int32Array(z);this.em=new Int16Array(n*n);this.ep=new Int16Array(z);this.ne=0;this.ko=0;this.D=[-this.w,-1,1,this.w];for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=this.at(x,y);this.b[i]=0;this.ep[i]=this.ne;this.em[this.ne++]=i}}
 at(x,y){return(y+1)*this.w+x+1}
 copy(o){this.b.set(o.b);this.hd.set(o.hd);this.nx.set(o.nx);this.pl.set(o.pl);this.ps.set(o.ps);this.pq.set(o.pq);this.em.set(o.em);this.ep.set(o.ep);this.ne=o.ne;this.ko=o.ko;return this}
 atari(h){return this.pl[h]*this.pq[h]===this.ps[h]*this.ps[h]}
 /* 能不能下：不是劫、不是自杀 */
 ok(p,c){if(this.b[p]!==0||p===this.ko)return false;const b=this.b,D=this.D;for(let k=0;k<4;k++){const q=p+D[k],v=b[q];if(v===0)return true;if(v===3)continue;const a=this.atari(this.hd[q]);if(v===c?!a:a)return true}return false}
 eye(p,c){const b=this.b,D=this.D,w=this.w;for(let k=0;k<4;k++){const v=b[p+D[k]];if(v!==c&&v!==3)return false}let o=0,e=0;for(const d of[-w-1,-w+1,w-1,w+1]){const i=p+d,v=i<0||i>=this.sz?3:b[i];if(v===3)e=1;else if(v===3-c)o++}return o+e<2}
 put(p,c){const b=this.b,D=this.D;b[p]=c;const l=--this.ne,e=this.em[l];this.em[this.ep[p]]=e;this.ep[e]=this.ep[p];this.hd[p]=p;this.nx[p]=p;this.pl[p]=0;this.ps[p]=0;this.pq[p]=0;let cap=0,last=0,ot=0;
  for(let k=0;k<4;k++){const q=p+D[k],v=b[q];if(v===0){this.pl[p]++;this.ps[p]+=q;this.pq[p]+=q*q}else if(v!==3){const h=this.hd[q];this.pl[h]--;this.ps[h]-=p;this.pq[h]-=p*p}}
  let own=p;for(let k=0;k<4;k++){const q=p+D[k];if(b[q]===c&&this.hd[q]!==this.hd[p]){ot=1;let a=this.hd[p],h=this.hd[q];this.pl[h]+=this.pl[a];this.ps[h]+=this.ps[a];this.pq[h]+=this.pq[a];let i=a;do{this.hd[i]=h;i=this.nx[i]}while(i!==a);const t=this.nx[a];this.nx[a]=this.nx[h];this.nx[h]=t;own=h}}
  this.ko=0;for(let k=0;k<4;k++){const q=p+D[k];if(b[q]===3-c&&this.pl[this.hd[q]]===0){const h=this.hd[q];let i=h;do{const z=this.nx[i];b[i]=0;this.ep[i]=this.ne;this.em[this.ne++]=i;cap++;last=i;i=z}while(i!==h);i=h;do{for(let m=0;m<4;m++){const u=i+D[m];if(b[u]===1||b[u]===2){const g=this.hd[u];this.pl[g]++;this.ps[g]+=i;this.pq[g]+=i*i}}i=this.nx[i]}while(i!==h)}}
  if(cap===1&&!ot){const h=this.hd[p];if(this.pl[h]===1)this.ko=last}return cap}
 group(p){const L=[],h=this.hd[p];let i=h;do{L.push(i);i=this.nx[i]}while(i!==h);return L}
}
const XY=(g,p)=>(p%g.w-1)+((p/g.w|0)-1)*g.n,PX=(g,i)=>g.at(i%g.n,i/g.n|0);
const load=s=>{const g=new Go(s.n);s.b.forEach((c,i)=>{if(c)g.put(PX(g,i),c)});g.ko=s.ko>=0?PX(g,s.ko):0;return g};
/* 随手下到底，数一数归谁。先救被打吃的、先提子，其余随机，不填自己的眼 */
function playout(g,c,lastP,own,am){let ps=0,n=0;const mx=g.n*g.n*2+20,D=g.D;while(ps<2&&n++<mx){let p=0;if(lastP&&R()<.85){for(let k=0;k<4&&!p;k++){const q=lastP+D[k],v=g.b[q];if(v===c&&g.atari(g.hd[q])){/* 自己被打吃：跑 */const e=g.ps[g.hd[q]]/g.pl[g.hd[q]];if(g.ok(e,c)){let lib=0;for(let j=0;j<4;j++)if(g.b[e+D[j]]===0)lib++;if(lib>1)p=e}}}if(!p&&g.b[lastP]===3-c&&g.atari(g.hd[lastP])){const e=g.ps[g.hd[lastP]]/g.pl[g.hd[lastP]];if(g.ok(e,c))p=e}}
  if(!p&&g.ne){const s=R()*g.ne|0;for(let k=0;k<g.ne;k++){const q=g.em[(s+k)%g.ne];if(!g.eye(q,c)&&g.ok(q,c)){p=q;break}}}
  if(p){g.put(p,c);if(am&&!am[p])am[p]=c;ps=0;lastP=p}else{ps++;g.ko=0;lastP=0}c=3-c}
 let bl=0;for(let y=0;y<g.n;y++)for(let x=0;x<g.n;x++){const i=g.at(x,y);let v=g.b[i];if(v===0){for(let k=0;k<4;k++){const q=g.b[i+D[k]];if(q===1||q===2){v=q;break}}}if(v===1)bl++;if(own)own[i]+=v===1?1:v===2?-1:0}return bl}
const KOMI=7.5;
function goThink(s,sims,ms,wild){const root=load(s),g=new Go(s.n),c0=s.t,nn=s.n*s.n,own=new Float32Array(root.sz),end=now()+ms,ban=new Set(s.past||[]);
 const node=(gg,c,lastP)=>{const K=[];for(let i=0;i<gg.ne;i++){const p=gg.em[i];if(gg.eye(p,c)||!gg.ok(p,c))continue;const x=p%gg.w-1,y=(p/gg.w|0)-1,ed=Math.min(x,y,s.n-1-x,s.n-1-y);/* 先验：一线少下，贴着上一手和打吃的先看 */let pr=ed===0?-.14:ed===1&&gg.ne>nn*.75?-.04:ed===2||ed===3?.04:0,any=0;for(let k=0;k<4;k++){const q=p+gg.D[k],v=gg.b[q];if(v===1||v===2){any=1;const h=gg.hd[q];if(gg.atari(h))pr+=v===c?.22:.34;else if(v===3-c&&gg.pl[h]<4)pr+=.07}}if(lastP){const d=Math.abs(lastP%gg.w-p%gg.w)+Math.abs((lastP/gg.w|0)-(p/gg.w|0));if(d<3)pr+=s.n>13?.16:.09;else if(s.n>13&&d<6)pr+=.05}if(s.n>13){let nb=0;for(let v=-2;v<3&&!nb;v++)for(let u=-2;u<3;u++){const q=p+v*gg.w+u;if(q>0&&q<gg.sz&&(gg.b[q]===1||gg.b[q]===2)){nb=1;break}}if(!nb)pr-=ed===2||ed===3?.03:.12}let self=0;for(let k=0;k<4;k++)if(gg.b[p+gg.D[k]]===0)self++;if(!self&&any&&pr<.2)pr-=.1;K.push({p,n:0,w:0,rn:10,rw:10*Math.min(.95,Math.max(.05,.5+pr)),k:null})}return{n:0,K}};
 const T=node(root,c0,s.last>=0?PX(root,s.last):0);T.K=T.K.filter(k=>{/* 全局同形不能再下 */if(!ban.size)return true;const t=new Go(s.n).copy(root);t.put(k.p,c0);return!ban.has(sig(t))});const am=new Int8Array(root.sz);let n=0;
 for(;n<sims&&(n%16||now()<end);n++){g.copy(root);am.fill(0);let nd=T,c=c0,path=[],last=s.last>=0?PX(g,s.last):0;while(true){if(!nd.K.length)break;let bk=null,bv=-1;const lg=Math.sqrt(Math.log(nd.n+1));for(const k of nd.K){const be=Math.sqrt(600/(3*k.n+600)),q=k.n?k.w/k.n:.5,v=(1-be)*q+be*k.rw/k.rn+(k.n?.22*lg/Math.sqrt(k.n):.1);if(v>bv){bv=v;bk=k}}if(!g.ok(bk.p,c)){nd.K.splice(nd.K.indexOf(bk),1);continue}g.put(bk.p,c);if(!am[bk.p])am[bk.p]=c;path.push([nd,bk,c]);last=bk.p;c=3-c;if(!bk.k){if(bk.n>=6)bk.k=node(g,c,last);else break}nd=bk.k}
  const bl=playout(g,c,last,own,am),win=bl-(nn-bl)>KOMI?1:2;for(const[q,k,cc]of path){q.n++;k.n++;if(win===cc)k.w++;for(const j of q.K)if(am[j.p]===cc){j.rn++;if(win===cc)j.rw++}}}
 T.K.sort((a,b)=>b.n-a.n);return{K:T.K,n,own,root}}
const sig=g=>{let a='';for(let y=0;y<g.n;y++)for(let x=0;x<g.n;x++)a+=g.b[g.at(x,y)];return a};
const go={
 fresh:(n=9)=>({n,b:Array(n*n).fill(0),t:1,ko:-1,last:-1,cap:[0,0],ps:0,h:[],past:[],w:0,why:'',end:null}),
 ok(s,i){if(s.w||s.end||i<0||i>=s.n*s.n||s.b[i])return false;const g=load(s),p=PX(g,i);if(!g.ok(p,s.t))return false;g.put(p,s.t);return!s.past.includes(sig(g))},
 play(s,i){s.h.push(JSON.stringify({...s,h:0}));const g=load(s);if(!s.past.length)s.past.push(sig(g));const c=g.put(PX(g,i),s.t);for(let k=0;k<s.b.length;k++)s.b[k]=g.b[PX(g,k)];s.cap[s.t-1]+=c;s.got=c;s.ko=g.ko?XY(g,g.ko):-1;s.past.push(sig(g));s.last=i;s.ps=0;s.t=3-s.t},
 pass(s){s.h.push(JSON.stringify({...s,h:0}));s.ps++;s.ko=-1;s.last=-1;s.got=0;s.t=3-s.t;if(s.ps>1)s.end=true},
 undo(s){const o=JSON.parse(s.h.pop()),h=s.h;for(const k in s)delete s[k];Object.assign(s,o,{h})},
 /* 数子：用很多次随手下到底，看每块棋最后归谁，死子提掉再数 */
 count(s,dead){const g=load(s),b=s.b.slice();let D=dead;if(!D){D=[];const own=new Float32Array(g.sz),t=new Go(s.n),N=s.n>13?600:s.n>9?1200:2400;for(let i=0;i<N;i++)playout(t.copy(g),i%2+1,0,own,null);const seen=new Set();for(let i=0;i<b.length;i++)if(b[i]&&!seen.has(i)){const L=g.group(PX(g,i));let v=0;for(const p of L){v+=own[p];seen.add(XY(g,p))}v/=L.length*N;if(b[i]===1?v<0:v>0)/* 随手下到底，多半归了对方 = 死子 */D.push(...L.map(p=>XY(g,p)))}}
  D.forEach(i=>b[i]=0);const own=b.slice(),vis=new Set();for(let i=0;i<b.length;i++)if(!b[i]&&!vis.has(i)){const Q=[i],L=[];let m=0;vis.add(i);while(Q.length){const q=Q.pop();L.push(q);const x=q%s.n,y=q/s.n|0;for(const[u,v]of[[x-1,y],[x+1,y],[x,y-1],[x,y+1]]){if(u<0||v<0||u>=s.n||v>=s.n)continue;const z=v*s.n+u;if(b[z])m|=b[z];else if(!vis.has(z)){vis.add(z);Q.push(z)}}}if(m===1||m===2)L.forEach(q=>own[q]=m)}const bl=own.filter(x=>x===1).length,wh=own.filter(x=>x===2).length;return{dead:D,own,bl,wh,d:bl-wh-KOMI}},
 /* 大棋盘开局：先占空着的角，再守角、挂角、拆边，不用算 */
 open(s,lv){const n=s.n;if(n<13||s.h.length>(n>13?26:10))return -1;const at=(x,y)=>s.b[y*n+x],near=(x,y,r,c)=>{let k=0;for(let v=Math.max(0,y-r);v<=Math.min(n-1,y+r);v++)for(let u=Math.max(0,x-r);u<=Math.min(n-1,x+r);u++)if(c?at(u,v)===c:at(u,v))k++;return k},me=s.t,op=3-me,C=[],m=n-1;
  /* 刚在旁边动了手，交给计算 */if(s.last>=0){const x=s.last%n,y=s.last/n|0;if(near(x,y,2,me)&&s.h.length>6)return -1}
  for(const[fx,fy]of[[0,0],[1,0],[0,1],[1,1]]){const P=(x,y)=>[fx?m-x:x,fy?m-y:y],[cx,cy]=P(3,3),q=near(cx,cy,n>13?4:3);if(!q){for(const[x,y]of lv?[[3,3],[3,2],[2,3]]:[[3,3],[4,3],[3,4]])C.push([100+R()*6,...P(x,y)]);continue}if(q===1&&lv){const mine=near(cx,cy,4,me);for(const[x,y]of[[5,2],[2,5]])C.push([(mine?58:66)+R()*8,...P(x,y)])}}
  if(n>13&&lv)for(const[x,y]of[[9,3],[3,9],[m-3,9],[9,m-3],[9,2],[2,9],[m-2,9],[9,m-2]])if(!near(x,y,3))C.push([50+R()*8,x,y]);
  const L=C.filter(([,x,y])=>!near(x,y,1)&&go.ok(s,y*n+x)).sort((a,b)=>b[0]-a[0]);return L.length?L[0][2]*n+L[0][1]:-1},
 ai(s,lv){const op=go.open(s,lv);if(op>=0)return{p:op};const nn=s.n*s.n,big=s.n>13?1.5:1,r=goThink(s,[300,2600,45000][lv]*(s.n>13?2:1),[700,1300,2400][lv]*big);if(!r.K.length)return{pass:1};const c=s.t,top=r.K[0],wr=top.n?top.w/top.n:.5;
  if(s.ps===1){const e=go.count(s);if(c===1?e.d>0:e.d<0)return{pass:1}}
  const settled=k=>Math.abs(r.own[k.p])/r.n>.93;if(s.h.length>nn*.45&&r.K.filter(k=>k.n>top.n*.25).every(settled))return{pass:1};
  if(wr<.07&&s.h.length>nn*.45&&lv>0)return{resign:1};
  let k=top;if(lv===0&&s.h.length<nn*.6){const P=r.K.filter(x=>x.n>top.n*.45);k=P[R()*Math.min(3,P.length)|0]}return{p:XY(r.root,k.p)}}
};
const think=(g,s,lv)=>g==='gomoku'?gmkAI(s,lv):g==='reversi'?revAI(s,lv):g==='chess'?chess.ai(s,lv):g==='xiangqi'?xq.ai(s,lv):g==='go'?go.ai(s,lv):null;
return{gmk,rev,chess,xq,go,think,Chess,Xq,KOMI}});
