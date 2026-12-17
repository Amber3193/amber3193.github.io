/* 掼蛋的规则和电脑对手。两副牌 108 张，四个人，对面是队友 */
(function(r,f){typeof module==='object'&&module.exports?module.exports=f():r.GD=f()})(typeof self!=='undefined'?self:this,function(){
"use strict";
const rnd=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const no=e=>{throw Object.assign(new Error(e),{e})};
/* 牌：0–107，c%54 和斗地主是同一套画法（每四张一个点数，从 3 排到 2；52 小王，53 大王）
   nat 本来的点数：2…10，J=11，Q=12，K=13，A=14，小王 16，大王 17；花色 0 黑桃 1 红桃 2 梅花 3 方块 */
const nat=c=>{const b=c%54;if(b>51)return b-36;const r=3+(b>>2);return r===15?2:r};
const suit=c=>c%54>51?-1:c%54%4;
/* 这一局打几（lv），几就比 A 大；红桃的那两张是「逢人配」，能当任何一张（王除外） */
const pw=(n,lv)=>n>15?n:n===lv?15:n;
const power=(c,lv)=>pw(nat(c),lv);
const wild=(c,lv)=>nat(c)===lv&&suit(c)===1;
const sort=(a,lv)=>a.slice().sort((x,y)=>power(y,lv)-power(x,lv)||nat(y)-nat(x)||suit(x)-suit(y)||x-y);
const team=i=>i&1,mate=i=>(i+2)%4;

/* ───── 牌型 ───── */
/* 连着的几个点数里最大的是几；A 可以当 1。不连就是 0 */
function top(rs){const a=rs.slice().sort((x,y)=>x-y),n=a.length;if(a[n-1]>14)return 0;if(a[n-1]-a[0]===n-1)return a[n-1];if(a[n-1]===14){const b=[1,...a.slice(0,n-1)];if(b[n-1]-b[0]===n-1)return b[n-1]}return 0}
/* 点数已经定下来的一手牌，是什么牌型 */
function shape(c,L,flush,lv){const rs=[];for(let i=2;i<18;i++)if(c[i])rs.push(i);const U=rs.length,a=rs[0];
 if(L===1)return{t:'one',r:pw(a,lv)};
 if(U===1){if(L===2)return{t:'two',r:pw(a,lv)};if(a>14)return null;if(L===3)return{t:'three',r:pw(a,lv)};return{t:'bomb',r:pw(a,lv),z:L}}
 if(L===4&&c[16]===2&&c[17]===2)return{t:'jb',r:99,z:100};
 if(L===5){if(U===2){const t=rs.find(x=>c[x]===3);if(t&&t<15)return{t:'full',r:pw(t,lv)}}if(U===5){const h=top(rs);if(h)return flush?{t:'sf',r:h,z:5.5}:{t:'run',r:h}}}
 if(L===6){if(U===3&&rs.every(x=>c[x]===2)){const h=top(rs);if(h)return{t:'tube',r:h}}if(U===2&&rs.every(x=>c[x]===3)){const h=top(rs);if(h)return{t:'plate',r:h}}}
 return null}
/* 一手牌可能有几种看法（逢人配当成不同的牌），最大的排前面 */
function kinds(a,lv){const L=a.length;if(!L||L>10)return[];const W=a.filter(x=>wild(x,lv)),F=a.filter(x=>!wild(x,lv)),c=new Array(18).fill(0);F.forEach(x=>c[nat(x)]++);
 const out=[],seen=new Set(),push=k=>{if(!k)return;const key=k.t+k.r+(k.z||'');if(!seen.has(key)){seen.add(key);out.push(k)}};
 if(!F.length){c[lv]=W.length;push(shape(c,L,false,lv))}
 else{const fl=F.every(x=>suit(x)>=0&&suit(x)===suit(F[0]));
  if(!W.length)push(shape(c,L,fl,lv));
  else for(let x=2;x<15;x++){c[x]++;if(W.length===1)push(shape(c,L,fl,lv));else for(let y=x;y<15;y++){c[y]++;push(shape(c,L,fl,lv));c[y]--}c[x]--}}
 return out.sort((x,y)=>(y.z||0)-(x.z||0)||y.r-x.r)}
/* 炸弹之间：张数多的大，同花顺比五张的炸弹大、比六张的小，四张王最大 */
const beats=(k,l)=>!l||(k.z||l.z?(k.z||0)>(l.z||0)||k.z===l.z&&k.r>l.r:k.t===l.t&&k.r>l.r);
const fit=(a,lv,last)=>kinds(a,lv).find(k=>beats(k,last))||null;

/* ───── 手里能出哪些 ───── */
function moves(h,lv,last){const W=h.filter(x=>wild(x,lv)),by={};h.forEach(x=>{if(!wild(x,lv))(by[nat(x)]=by[nat(x)]||[]).push(x)});const w=W.length,n=r=>by[r]?by[r].length:0,out=[],seen=new Set();
 const add=a=>{const key=a.slice().sort((x,y)=>x-y).join(',');if(seen.has(key))return;seen.add(key);const k=fit(a,lv,last);if(k)out.push({c:a,k})};
 const one=r=>r===1?14:r;
 for(let r=2;r<18;r++){const m=n(r);if(!m)continue;add([by[r][0]]);if(m>1)add(by[r].slice(0,2));if(r>14)continue;if(m>2)add(by[r].slice(0,3));
  if(w&&m===1)add([by[r][0],W[0]]);if(w&&m===2)add([...by[r],W[0]]);
  for(let u=0;u<=w;u++)if(m+u>=4)add([...by[r],...W.slice(0,u)])}
 if(w){add([W[0]]);if(w>1)add(W.slice(0,2))}
 if(n(16)===2&&n(17)===2)add([...by[16],...by[17]]);
 /* 三带二：带最小的那一对 */
 let pr=0;for(let r=2;r<15&&!pr;r++)if(n(r)===2&&r!==lv)pr=r;if(!pr)for(let r=2;r<15&&!pr;r++)if(n(r)===2)pr=r;
 for(let r=2;r<15;r++){const m=n(r);let p=pr===r?0:pr;if(!p)for(let q=2;q<15&&!p;q++)if(q!==r&&n(q)===2)p=q;if(!p)continue;if(m>=3)add([...by[r].slice(0,3),...by[p]]);else if(m===2&&w)add([...by[r],W[0],...by[p]])}
 /* 顺子、同花顺、三连对、钢板：缺的用逢人配补 */
 const seq=(len,per,pick)=>{for(let t=len;t<15;t++){const a=[];let miss=0;for(let x=t-len+1;x<=t;x++){const g=pick(one(x));miss+=Math.max(0,per-g.length);a.push(...g.slice(0,per))}if(miss<=w&&a.length+miss===len*per&&a.length)add([...a,...W.slice(0,miss)])}};
 seq(5,1,r=>by[r]||[]);for(let s=0;s<4;s++)seq(5,1,r=>(by[r]||[]).filter(x=>suit(x)===s));
 seq(3,2,r=>by[r]||[]);seq(2,3,r=>by[r]||[]);
 return out}

/* ───── 电脑怎么想（只看自己的牌和桌面上公开的） ───── */
/* 这手牌大概值多少：要出几次才出完、有几个炸弹、小散牌多不多。数字越小越好 */
function worth(h,lv){const c=new Array(18).fill(0);let w=0;h.forEach(x=>wild(x,lv)?w++:c[nat(x)]++);let turns=0,v=0;
 if(c[16]===2&&c[17]===2){turns++;v-=16;c[16]=c[17]=0}
 for(let r=2;r<15;r++)if(c[r]===3&&w){c[r]++;w--}
 for(let r=2;r<15;r++)if(c[r]>=4){turns++;v-=8+(c[r]-4)*3;c[r]=0}
 for(let go=true;go;){go=false;for(let t=14;t>=5&&!go;t--){let ok=true,lone=0;for(let x=t-4;x<=t;x++){const y=x===1?14:x;if(!c[y]||y===lv)ok=false;else if(c[y]===1)lone++}if(ok&&lone>=4){for(let x=t-4;x<=t;x++)c[x===1?14:x]--;turns++;go=true}}}
 for(let r=14;r>=2&&w;r--)if(c[r]===2){c[r]++;w--}
 let T=0,P=0,S=0;for(let r=2;r<18;r++){const x=c[r];if(!x)continue;const p=pw(r,lv);if(x===3)T++;else if(x===2)P++;else S++;if(p>=14)v-=(p-13)*x*1.1;else if(x<3&&p<10)v+=(10-p)*(x===1?.45:.3)}
 turns+=T+Math.max(0,P-T)+S+w;v-=w*5;return{t:turns,v:v+turns*10}}
/* 还贡：给一张 10 以下、自己最用不上的 */
function aiBack(h,lv){const c={};h.forEach(x=>{if(!wild(x,lv))c[nat(x)]=(c[nat(x)]||0)+1});const ok=h.filter(x=>power(x,lv)<=10);const pool=ok.length?ok:h.filter(x=>!wild(x,lv));return pool.slice().sort((x,y)=>c[nat(x)]-c[nat(y)]||power(x,lv)-power(y,lv))[0]}
function aiPlay(s,i){const h=s.h[i],lv=s.lv,last=s.last&&s.last.i!==i?s.last:null,M=moves(h,lv,last?last.k:null);if(!M.length)return null;
 const fin=M.find(m=>m.c.length===h.length);if(fin)return fin.c;
 const foes=[0,1,2,3].filter(x=>team(x)!==team(i)&&s.h[x].length),fn=Math.min(...foes.map(x=>s.h[x].length)),pal=s.h[mate(i)].length,base=worth(h,lv);
 let nx=(i+1)%4;while(!s.h[nx].length)nx=(nx+1)%4;const nf=team(nx)!==team(i)?s.h[nx].length:99;
 let best=null,bv=1e9;
 for(const m of M){const set=new Set(m.c),o=worth(h.filter(x=>!set.has(x)),lv);let v=o.v;
  if(m.k.z){v+=o.t<=1?-20:fn<=5?4:13;if(!last)v+=6}
  if(m.c.some(x=>wild(x,lv))&&!m.k.z)v+=6;
  if(!last){v+=m.k.r*.3-m.c.length*.6;if(m.k.t==='one'&&nf===1)v+=40-m.k.r*2.4;if(m.k.t==='two'&&nf===2)v+=22-m.k.r;if(pal===1&&m.k.t==='one')v-=18-m.k.r}
  else v+=Math.max(0,m.k.r-12)*.7;
  if(v<bv){bv=v;best=m}}
 if(!last)return best.c;
 if(team(last.i)===team(i)){const easy=!best.k.z&&!last.k.z&&last.k.r<=9&&best.k.r<=12&&bv<=base.v-7&&pal>3;return easy?best.c:null}
 const lim=base.v+(fn<=2?32:fn<=5?19:fn<=10?10:5)+(base.t<=3?8:0);
 return bv<lim?best.c:null}

/* ───── 一局 ───── */
/* 上一局谁先走完决定这局谁进贡。prev = {order:[头游,二游,三游,末游]}，lvs = 两队各打到几 */
const big=(h,lv)=>sort(h.filter(x=>!wild(x,lv)),lv)[0];
const gd={
 fresh(lvs,prev,deck){lvs=lvs?lvs.slice():[2,2];const d=deck||shuffle(Array.from({length:108},(_,i)=>i)),o=prev&&prev.order,dt=o?team(o[0]):-1,lv=o?lvs[dt]:2;
  const s={st:'play',lv,lvs,dt,h:[0,1,2,3].map(i=>sort(d.slice(i*27,i*27+27),lv)),turn:o?o[0]:rnd(4),last:null,say:[null,null,null,null],pc:0,out:[],trib:null,res:null};
  if(!o)return s;
  const dbl=team(o[0])===team(o[1]),from=dbl?[o[3],o[2]]:[o[3]],bj=from.reduce((n,i)=>n+s.h[i].filter(x=>nat(x)===17).length,0);
  if(bj===2){s.trib={anti:true,from,g:[]};return s}
  let g=from.map(i=>({from:i,c:big(s.h[i],lv)}));
  if(dbl){if(power(g[1].c,lv)>power(g[0].c,lv))g.reverse();g[0].to=o[0];g[1].to=o[1]}else g[0].to=o[0];
  g.forEach(x=>{s.h[x.from]=s.h[x.from].filter(c=>c!==x.c);s.h[x.to]=sort(s.h[x.to].concat(x.c),lv);x.back=null});
  s.trib={g,lead:g[0].from};s.st='back';s.turn=-1;return s},
 /* 还贡：拿了贡的人还一张 10 以下的 */
 back(s,i,c){s.st==='back'||no('turn');const x=s.trib.g.find(q=>q.to===i&&q.back===null)||no('turn');s.h[i].includes(c)||no('input');const low=s.h[i].some(q=>power(q,s.lv)<=10);(!low||power(c,s.lv)<=10)||no('back');
  s.h[i]=s.h[i].filter(q=>q!==c);s.h[x.from]=sort(s.h[x.from].concat(c),s.lv);x.back=c;if(s.trib.g.every(q=>q.back!==null)){s.st='play';s.turn=s.trib.lead}},
 play(s,i,a){s.st==='play'&&s.turn===i||no('turn');Array.isArray(a)&&a.length>0&&a.length<11&&new Set(a).size===a.length&&a.every(x=>s.h[i].includes(x))||no('input');
  const l=s.last&&s.last.i!==i?s.last.k:null,k=fit(a,s.lv,l)||no(kinds(a,s.lv).length?'low':'kind');
  s.h[i]=s.h[i].filter(x=>!a.includes(x));s.last={i,k};s.say[i]=sort(a,s.lv);s.pc=0;
  if(!s.h[i].length){s.out.push(i);const o=s.out;if(o.length===2&&team(o[0])===team(o[1])||o.length===3)return gd.end(s)}
  gd.next(s,i)},
 pass(s,i){s.st==='play'&&s.turn===i||no('turn');s.last&&s.last.i!==i||no('lead');s.say[i]='pass';s.pc++;gd.next(s,i)},
 /* 下一个还有牌的人；一圈没人要，出牌的人接着出；他已经走完了，就由队友接风 */
 next(s,i){const live=x=>s.h[x].length>0,L=s.last.i,need=[0,1,2,3].filter(x=>x!==L&&live(x)).length;
  if(s.pc>=need){let t=live(L)?L:live(mate(L))?mate(L):L;while(!live(t))t=(t+1)%4;s.wind=!live(L)&&t===mate(L)?t:-1;s.last=null;s.turn=t;s.pc=0;s.say=s.say.map((x,j)=>j===L&&!live(L)?x:null);return}
  let t=(i+1)%4;while(!live(t)||t===L)t=(t+1)%4;s.turn=t;s.say[t]=null},
 end(s){const o=s.out;[0,1,2,3].filter(x=>!o.includes(x)).sort((x,y)=>s.h[x].length-s.h[y].length).forEach(x=>o.push(x));const t=team(o[0]),up=4-o.indexOf(mate(o[0])),at=s.lvs[t],win=at===14&&(s.dt===t||s.dt<0)&&up>1;
  s.lvs[t]=Math.min(14,at+up);s.st='over';s.turn=-1;s.res={order:o.slice(),team:t,up,from:at,win}},
 auto(s,i){if(s.st==='back')return gd.back(s,i,aiBack(s.h[i],s.lv));const a=aiPlay(s,i);a?gd.play(s,i,a):gd.pass(s,i)},
 /* 给某个人看的样子：别人的牌只告诉张数 */
 view(s,me){return{st:s.st,lv:s.lv,lvs:s.lvs,dt:s.dt,turn:s.turn,last:s.last,say:s.say,out:s.out,trib:s.trib,res:s.res,wind:s.wind,n:s.h.map(h=>h.length),me:s.h[me],all:s.st==='over'?s.h:null}},
 /* 提示：能压住的出法，从小到大，炸弹放最后 */
 hints(h,lv,last){const b=worth(h,lv).v;return moves(h,lv,last).map(m=>{const set=new Set(m.c);return{m,v:worth(h.filter(x=>!set.has(x)),lv).v-b+(m.k.z?40+m.k.z:0)+m.k.r*.2}}).sort((x,y)=>x.v-y.v).map(x=>x.m.c)}
};
return{gd,nat,suit,power,wild,sort,kinds,beats,fit,moves,worth,aiPlay,aiBack,team,mate}});
