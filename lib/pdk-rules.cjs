/* 跑得快的规则和电脑对手。48 张牌，三个人每人 16 张；能压就得压 */
(function(r,f){typeof module==='object'&&module.exports?module.exports=f():r.PDK=f()})(typeof self!=='undefined'?self:this,function(){
"use strict";
const rnd=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const no=e=>{throw Object.assign(new Error(e),{e})};
/* 牌和斗地主是同一套编号：每四张一个点数，从 3 排到 2；花色 0 黑桃 1 红桃 2 梅花 3 方块。
   去掉两张王、红桃梅花方块三张 2、黑桃 A，剩 48 张。点数 3…13，14=A，15=2 */
const rk=c=>3+(c>>2),DECK=Array.from({length:52},(_,i)=>i).filter(c=>!(rk(c)===15&&c%4)&&!(rk(c)===14&&c%4===0)),S3=0;
const cnt=a=>{const c=new Array(16).fill(0);a.forEach(x=>c[rk(x)]++);return c};
const sort=a=>a.slice().sort((x,y)=>y-x);

/* ───── 牌型 ───── */
/* all = 这是手里最后几张：三张和飞机可以少带 */
function kinds(a,all){const L=a.length,c=cnt(a),R=[];if(!L)return R;const rs=[];for(let i=3;i<16;i++)if(c[i])rs.push(i);const lo=rs[0],hi=rs[rs.length-1],U=rs.length;
 if(L===1)return[{t:'one',r:hi,n:1}];
 if(L===2)return U===1?[{t:'two',r:hi,n:1}]:R;
 if(L===4&&U===1)return[{t:'bomb',r:hi,n:1}];
 const run=hi<15&&hi-lo===U-1;
 if(L>=5&&U===L&&run)R.push({t:'run',r:hi,n:L});
 if(L>=4&&U*2===L&&run&&rs.every(x=>c[x]===2))R.push({t:'runs',r:hi,n:U});
 /* 三带二、飞机：找连着的三张，剩下的都算带的 */
 for(let k=Math.floor(L/3);k>=1;k--)for(let s=14-k+1;s>=3;s--){let ok=true;for(let x=s;x<s+k;x++)if(c[x]<3)ok=false;if(!ok)continue;if(L===5*k||all&&L>=3*k&&L<5*k)R.push({t:'fly',r:s+k-1,n:k})}
 const seen=new Set();return R.filter(k=>{const key=k.t+k.r+'-'+k.n;return!seen.has(key)&&seen.add(key)}).sort((x,y)=>y.n-x.n||y.r-x.r)}
const beats=(k,l)=>!l||(k.t==='bomb'?l.t!=='bomb'||k.r>l.r:k.t===l.t&&k.n===l.n&&k.r>l.r);
const fit=(a,last,all)=>kinds(a,all).find(k=>beats(k,last))||null;

/* ───── 手里能出哪些 ───── */
function moves(h,last){const c=cnt(h),by={};h.forEach(x=>(by[rk(x)]=by[rk(x)]||[]).push(x));const out=[],seen=new Set(),take=(r,n)=>by[r].slice(0,n);
 const add=a=>{const key=a.slice().sort((x,y)=>x-y).join(',');if(seen.has(key))return;seen.add(key);const k=fit(a,last,a.length===h.length);if(k)out.push({c:a,k})};
 /* 带的牌：先挑落单的小牌，尽量不拆对子、三张和炸弹 */
 const W=x=>(c[rk(x)]===4?9:c[rk(x)])+(rk(x)>13?2.5:0),kick=(use,n)=>{const o=h.filter(x=>!use.has(rk(x))).sort((x,y)=>W(x)-W(y)||rk(x)-rk(y));return o.slice(0,n)};
 for(let r=3;r<16;r++){if(!c[r])continue;add(take(r,1));if(c[r]>1)add(take(r,2));if(c[r]===4)add(take(r,4))}
 for(const[w,min]of[[1,5],[2,2]])for(let s=3;s<15;s++){const a=[];for(let e=s;e<15&&c[e]>=w;e++){a.push(...take(e,w));if(e-s+1>=min)add(a.slice())}}
 for(let s=3;s<15;s++){const a=[],u=new Set();for(let e=s;e<15&&c[e]>=3;e++){a.push(...take(e,3));u.add(e);const k=e-s+1,q=kick(u,2*k);if(q.length===2*k||a.length+q.length===h.length)add([...a,...q]);const pr=[];for(let x=3;x<15&&pr.length<2*k;x++)if(c[x]===2&&!u.has(x))pr.push(...by[x]);if(pr.length===2*k)add([...a,...pr])}}
 return out}

/* ───── 电脑怎么想 ───── */
/* 这手牌最少几次能出完 */
function turns(c,memo){const key=c.join('');const m=memo.get(key);if(m!==undefined)return m;let n1=0,n2=0,n3=0,n4=0;for(let i=3;i<16;i++){const x=c[i];if(x===1)n1++;else if(x===2)n2++;else if(x===3)n3++;else if(x===4)n4++}
 const as=Math.min(n1,2*n3),ap=Math.min(n2,(2*n3-as)>>1);let b=n4+n3+n1-as+n2-ap;
 for(const[w,min]of[[1,5],[2,2]])for(let s=3;s<=15-min;s++){let e=s;while(e<15&&c[e]>=w&&c[e]<4)e++;if(e-s<min)continue;for(let f=e;f-s>=min;f--){const d=c.slice();for(let x=s;x<f;x++)d[x]-=w;const v=1+turns(d,memo);if(v<b)b=v}}
 memo.set(key,b);return b}
function worth(c,memo){let v=10*turns(c,memo);for(let r=3;r<16;r++){const x=c[r];if(!x)continue;if(x===4)v-=8;else{if(r>=13)v-=(r-12)*x*1.1;if(r<10&&x<3)v+=(10-r)*.35}}return v}
/* 下家只剩一张：出单张只能出手里最大的那张 */
const single=(h,next1,a)=>!next1||a.length!==1||rk(a[0])===rk(h[0]);
function legal(s,i){const h=s.h[i],last=s.last&&s.last.i!==i?s.last.k:null,n1=s.h[(i+1)%3].length===1,M=moves(h,last).filter(m=>single(h,n1,m.c));return M}
function aiPlay(s,i){const h=s.h[i],last=s.last&&s.last.i!==i?s.last:null,M=legal(s,i);if(!M.length)return null;const fin=M.find(m=>m.c.length===h.length);if(fin)return fin.c;
 const c=cnt(h),memo=new Map(),fn=Math.min(...[0,1,2].filter(x=>x!==i).map(x=>s.h[x].length));let best=null,bv=1e9;
 for(const m of M){const d=c.slice();m.c.forEach(x=>d[rk(x)]--);const t=turns(d,memo);let v=worth(d,memo);
  if(m.k.t==='bomb')v+=t<=1?-25:last?(fn<=3?-4:9):14;
  if(!last){v+=m.k.r*.25-m.c.length*.3;if(m.k.t==='one'&&fn<=2)v+=18-m.k.r}else v+=Math.max(0,m.k.r-12)*.4;
  if(v<bv){bv=v;best=m}}
 return best.c}

/* ───── 一局 ───── */
const pdk={
 fresh(deck){const d=deck||shuffle(DECK.slice()),h=[0,1,2].map(i=>sort(d.slice(i*16,i*16+16)));return{st:'play',h,turn:h.findIndex(x=>x.includes(S3)),last:null,say:[null,null,null],cnt:[0,0,0],bomb:[0,0,0],res:null}},
 /* 轮到的人有没有牌可出：没有才能过 */
 can(s,i){return legal(s,i).length>0},
 play(s,i,a){s.st==='play'&&s.turn===i||no('turn');const h=s.h[i];Array.isArray(a)&&a.length>0&&a.length<17&&new Set(a).size===a.length&&a.every(x=>h.includes(x))||no('input');
  const l=s.last&&s.last.i!==i?s.last.k:null,all=a.length===h.length,k=fit(a,l,all)||no(kinds(a,all).length?'low':'kind');single(h,s.h[(i+1)%3].length===1,a)||no('top');
  s.h[i]=h.filter(x=>!a.includes(x));s.last={i,k};s.say[i]=sort(a);s.cnt[i]++;if(k.t==='bomb')s.bomb[i]++;
  if(!s.h[i].length){const left=[0,1,2].map(x=>{const n=s.h[x].length;return x===i||n<2?0:n*(s.cnt[x]?1:2)}),pt=left.map((n,x)=>x===i?left[0]+left[1]+left[2]:-n);s.bomb.forEach((b,x)=>{for(let y=0;y<3;y++)pt[y]+=(y===x?20:-10)*b});s.st='over';s.turn=-1;s.res={i,left:s.h.map(x=>x.length),shut:[0,1,2].map(x=>x!==i&&!s.cnt[x]),pt};return}
  s.turn=(i+1)%3;pdk.clear(s)},
 pass(s,i){s.st==='play'&&s.turn===i||no('turn');s.last&&s.last.i!==i||no('lead');!pdk.can(s,i)||no('must');s.say[i]='pass';s.turn=(i+1)%3;pdk.clear(s)},
 /* 轮到谁，谁面前的牌就收走；一圈没人要，桌面清空 */
 clear(s){const t=s.turn;if(s.last&&s.last.i===t){s.last=null;s.say=[null,null,null]}else s.say[t]=null},
 auto(s,i){const a=aiPlay(s,i);a?pdk.play(s,i,a):pdk.pass(s,i)},
 view(s,me){return{st:s.st,turn:s.turn,last:s.last,say:s.say,res:s.res,bomb:s.bomb,n:s.h.map(h=>h.length),me:s.h[me],all:s.st==='over'?s.h:null}},
 /* 提示：能出的出法，最省牌的排前面 */
 hints(s,i){const c=cnt(s.h[i]),memo=new Map();return legal(s,i).map(m=>{const d=c.slice();m.c.forEach(x=>d[rk(x)]--);return{m,v:worth(d,memo)+(m.k.t==='bomb'?12:0)+m.k.r*.2}}).sort((x,y)=>x.v-y.v).map(x=>x.m.c)}
};
return{pdk,rk,cnt,sort,kinds,beats,fit,moves,legal,turns,DECK}});
