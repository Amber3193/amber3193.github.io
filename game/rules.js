/* 斗地主和 21 点的规则、电脑对手。网页和联机中转站用的是同一份 */
(function(r,f){typeof module==='object'&&module.exports?module.exports=f():r.Rules=f()})(typeof self!=='undefined'?self:this,function(){
"use strict";
const rnd=n=>{const a=new Uint32Array(1),m=Math.floor(4294967296/n)*n;do crypto.getRandomValues(a);while(a[0]>=m);return a[0]%n};
const shuffle=a=>{for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}return a};
const no=e=>{throw Object.assign(new Error(e),{e})};
/* 牌：0–51 每四张一个点数，从 3 到 2；52 小王，53 大王。点数 3…13，14=A，15=2，16 小王，17 大王 */
const rk=c=>c>51?c-36:3+(c>>2);
const cnt=a=>{const c=new Array(18).fill(0);a.forEach(x=>c[rk(x)]++);return c};
const sort=a=>a.slice().sort((x,y)=>y-x);

/* ───── 斗地主：牌型 ───── */
/* 一手牌可能有几种看法（比如 333444555666），全部列出来 */
function kinds(a){const L=a.length,c=cnt(a),R=[];if(!L)return R;const rs=[];for(let i=3;i<18;i++)if(c[i])rs.push(i);const lo=rs[0],hi=rs[rs.length-1],U=rs.length;
 if(L===1)return[{t:'one',r:hi,n:1}];
 if(L===2)return U===1?[{t:'two',r:hi,n:1}]:lo===16?[{t:'rocket',r:99,n:1}]:R;
 if(L===4&&U===1)return[{t:'bomb',r:hi,n:1}];
 if(L===3&&U===1)R.push({t:'three',r:hi,n:1});
 const run=hi<15&&hi-lo===U-1;
 if(L>=5&&U===L&&run)R.push({t:'run',r:hi,n:L});
 if(L>=6&&U*2===L&&run&&rs.every(x=>c[x]===2))R.push({t:'runs',r:hi,n:U});
 const left=(s,k)=>{const d=c.slice();for(let x=s;x<s+k;x++)d[x]-=3;return d},even=d=>d.every(x=>x%2===0),jj=d=>d[16]&&d[17];
 for(let k=1;k<7;k++)for(let s=3;s+k-1<(k===1?16:15);s++){let ok=true;for(let x=s;x<s+k;x++)if(c[x]<3)ok=false;if(!ok)continue;const top=s+k-1;
  if(L===3*k&&k>1)R.push({t:'fly',r:top,n:k});const d=left(s,k);
  if(L===4*k&&!jj(d)&&!(k===1&&d[s]))R.push({t:'fly1',r:top,n:k});
  if(L===5*k&&even(d)&&!d[16]&&!d[17])R.push({t:'fly2',r:top,n:k})}
 for(let s=3;s<16;s++)if(c[s]===4){const d=c.slice();d[s]=0;if(L===6&&!jj(d))R.push({t:'four1',r:s,n:1});if(L===8&&even(d)&&!d[16])R.push({t:'four2',r:s,n:1})}
 return R.sort((x,y)=>y.n-x.n||y.r-x.r)}
const beats=(k,l)=>!l||k.t==='rocket'||l.t!=='rocket'&&(k.t==='bomb'&&l.t!=='bomb'||k.t===l.t&&k.n===l.n&&k.r>l.r);
/* 能不能这样出：能就返回按哪种牌型算 */
const fit=(a,last)=>kinds(a).find(k=>beats(k,last))||null;

/* ───── 斗地主：电脑怎么想（只看自己的牌和桌面上公开的） ───── */
const NONE=[];
/* 这手牌最少几次能出完 */
function turns(c,memo){const key=c.join('');const m=memo.get(key);if(m!==undefined)return m;
 let n1=0,n2=0,n3=0,n4=0;for(let i=3;i<16;i++){const x=c[i];if(x===1)n1++;else if(x===2)n2++;else if(x===3)n3++;else if(x===4)n4++}
 let b=n4+n3+(c[16]&&c[17]?1:(n1+=c[16]+c[17],0))+Math.max(0,n1+n2-n3);
 for(const[w,min]of[[1,5],[2,3],[3,2]])for(let s=3;s<=15-min;s++){let e=s;while(e<15&&c[e]>=w&&(c[e]<4||w>3))e++;if(e-s<min)continue;
  for(let f=e;f-s>=min;f--){if(f<e&&w===3)break;const d=c.slice();for(let x=s;x<f;x++)d[x]-=w;if(w===3){/* 飞机带翅膀 */let k=f-s;const o=[];for(let x=3;x<18;x++)if(d[x]===1||d[x]===2)o.push(x);const s1=o.filter(x=>d[x]===1),s2=o.filter(x=>d[x]===2);const g=s1.length>=k?s1:s2.length>=k?s2:NONE;g.slice(0,k).forEach(x=>d[x]=0)}
   const v=1+turns(d,memo);if(v<b)b=v}}
 memo.set(key,b);return b}
/* 列出可以考虑的出法；带的牌挑最不心疼的 */
function moves(h,last){const c=cnt(h),by={};h.forEach(x=>(by[rk(x)]=by[rk(x)]||[]).push(x));const out=[],take=(r,n)=>by[r].slice(0,n),add=a=>{const k=fit(a,last);if(k)out.push({c:a,k})};
 const kick=(use,k,w)=>{const o=[];for(const want of w===1?[1,2,3]:[2,3])for(let r=3;r<18;r++)if(!use.has(r)&&c[r]===want&&!(w===1&&r>15&&c[16]&&c[17]))o.push(r);const a=[];for(const r of o){if(a.length>=k*w)break;for(let z=0;z<(w===1?Math.min(c[r],k*w-a.length):1);z++)w===1?a.push(by[r][z]):a.push(...take(r,2))}return a.length===k*w?a:null};
 for(let r=3;r<18;r++){if(!c[r])continue;add(take(r,1));if(c[r]>1)add(take(r,2));if(c[r]>2){add(take(r,3));const u=new Set([r]);for(const w of[1,2]){const q=kick(u,1,w);q&&add([...take(r,3),...q])}}if(c[r]===4){add(take(r,4));const u=new Set([r]);for(const w of[1,2]){const q=kick(u,2,w);q&&add([...take(r,4),...q])}}}
 if(c[16]&&c[17])add([52,53]);
 for(const[w,min]of[[1,5],[2,3],[3,2]])for(let s=3;s<15;s++){const a=[],u=new Set();for(let e=s;e<15&&c[e]>=w;e++){a.push(...take(e,w));u.add(e);if(e-s+1>=min){add(a.slice());if(w===3)for(const q of[1,2]){const x=kick(u,e-s+1,q);x&&add([...a,...x])}}}}
 return out}
const PW=[0,0,0,0,0,0,0,0,0,0,0,0,0,0,1.2,3.4,5,6.5];
function worth(c,memo){let v=10*turns(c,memo);for(let r=3;r<18;r++){const x=c[r];if(!x)continue;if(x===4)v-=9;else{v-=PW[r]*x;if(r<10&&x<3)v+=(10-r)*.35}}if(c[16]&&c[17])v-=4;return v}
/* 叫分：大牌越多叫得越高 */
const power=h=>{const c=cnt(h);let p=c[17]*4+c[16]*3+c[15]*2+c[14];for(let r=3;r<16;r++)if(c[r]===4)p+=r===15?1:5;p-=Math.max(0,turns(c,new Map())-7)*.9;return p};
function aiBid(s,i){const p=power(s.h[i]),x=p>=9?3:p>=7?2:p>=5.5?1:0;return x>s.top?x:0}
function aiPlay(s,i){const h=s.h[i],last=s.last&&s.last.i!==i?s.last:null,memo=new Map(),c=cnt(h),lord=s.who,me=i===lord,mate=me?-1:3-lord-i,foe=me?[0,1,2].filter(x=>x!==i):[lord],fn=Math.min(...foe.map(x=>s.h[x].length)),nx=(i+1)%3;
 const M=moves(h,last?last.k:null),sub=a=>{const d=c.slice();a.forEach(x=>d[rk(x)]--);return d};if(!M.length)return null;
 const fin=M.find(m=>m.c.length===h.length);if(fin)return fin.c;
 const big=m=>m.k.t==='bomb'||m.k.t==='rocket',base=worth(c,memo);let best=null,bv=1e9;
 for(const m of M){const d=sub(m.c),t=turns(d,memo);let v=worth(d,memo);
  if(big(m)){v+=t<=1?-30:8;if(fn>8&&t>2)v+=10}
  if(t===1&&m.k.r>=15)v-=12;
  if(!last){v+=m.k.r*.25-m.c.length*.2;if(m.k.t==='one'&&fn===1)v+=40-m.k.r*2;if(m.k.t==='two'&&fn===2)v+=24-m.k.r;if(mate===nx&&s.h[mate].length===1&&m.k.t==='one')v-=30-m.k.r;if(mate===nx&&s.h[mate].length===2&&m.k.t==='two')v-=24-m.k.r}
  else{if(m.k.r>=14)v+=(m.k.r-Math.min(last.k.r,14))*.5;if(m.k.t==='one'&&fn===1&&last.i!==mate)v-=m.k.r*2}
  if(v<bv){bv=v;best=m}}
 if(!last)return best.c;
 let pass=base;if(last.i===mate){if(s.h[mate].length<=3||big(best)||best.k.r>12||last.k.r>=12)pass-=40;else pass-=3}
 else pass+=fn<=2?30:fn<=5?18:fn<=10?(me?14:11):(me?4:10);
 return bv<pass?best.c:null}

/* ───── 斗地主：一局 ───── */
const ddz={
 fresh(first){const d=shuffle(Array.from({length:54},(_,i)=>i));return{st:'bid',h:[0,1,2].map(i=>sort(d.slice(i*17,i*17+17))),low:sort(d.slice(51)),turn:first===undefined?rnd(3):first,bids:[null,null,null],top:0,who:-1,last:null,say:[null,null,null],mult:1,cnt:[0,0,0],res:null}},
 bid(s,i,x){s.st==='bid'&&s.turn===i||no('turn');Number.isInteger(x)&&x>=0&&x<4&&(x===0||x>s.top)||no('input');s.bids[i]=x;if(x){s.top=x;s.who=i}
  if(x===3||s.bids.every(b=>b!==null)){if(s.who<0){Object.assign(s,ddz.fresh((i+1)%3));s.re=1;return}s.st='play';s.turn=s.who;s.h[s.who]=sort(s.h[s.who].concat(s.low));return}s.turn=(i+1)%3},
 play(s,i,a){s.st==='play'&&s.turn===i||no('turn');Array.isArray(a)&&a.length>0&&a.length<21&&new Set(a).size===a.length&&a.every(x=>s.h[i].includes(x))||no('input');const l=s.last&&s.last.i!==i?s.last.k:null,k=fit(a,l)||no(kinds(a).length?'low':'kind');
  s.h[i]=s.h[i].filter(x=>!a.includes(x));s.last={i,k};s.say[i]=sort(a);s.cnt[i]++;if(k.t==='bomb'||k.t==='rocket')s.mult*=2;
  if(!s.h[i].length){const L=s.who,win=i===L,o=[0,1,2].filter(x=>x!==L),sp=win?o.every(x=>!s.cnt[x]):s.cnt[L]===1;if(sp)s.mult*=2;const p=s.top*s.mult;s.st='over';s.res={i,lord:win,spring:sp,pt:[0,1,2].map(x=>(x===L?2:1)*p*((x===L)===win?1:-1))};return}
  s.turn=(i+1)%3;ddz.clear(s)},
 pass(s,i){s.st==='play'&&s.turn===i||no('turn');s.last&&s.last.i!==i||no('lead');s.say[i]='pass';s.turn=(i+1)%3;ddz.clear(s)},
 /* 轮到谁，谁面前的牌就收走；一圈没人要，桌面清空 */
 clear(s){s.say[s.turn]=null;if(s.last&&s.last.i===s.turn){s.last=null;s.say=[null,null,null]}},
 auto(s,i){if(s.st==='bid')return ddz.bid(s,i,aiBid(s,i));const a=aiPlay(s,i);return a?ddz.play(s,i,a):ddz.pass(s,i)},
 view(s,i){return{st:s.st,me:s.h[i],n:s.h.map(x=>x.length),low:s.st==='bid'?null:s.low,turn:s.turn,bids:s.bids,top:s.top,who:s.who,last:s.last,say:s.say,mult:s.mult,res:s.res,re:s.re||0,all:s.st==='over'?s.h:null}},
 /* 提示：能出的由小到大排，炸弹放最后 */
 hints(h,last){const memo=new Map(),c=cnt(h);return moves(h,last).map(m=>{const d=c.slice();m.c.forEach(x=>d[rk(x)]--);return{c:m.c,v:worth(d,memo)+(m.k.t==='bomb'||m.k.t==='rocket'?100:0)+(last?0:m.k.r*.25)}}).sort((a,b)=>a.v-b.v).map(m=>m.c)}
};

/* ───── 21 点 ───── */
const val=c=>{const r=rk(c);return r===14?11:r===15?2:Math.min(r,10)};
const sum=a=>{let t=a.reduce((x,c)=>x+val(c),0),A=a.filter(c=>rk(c)===14).length;while(t>21&&A){t-=10;A--}return{t,soft:A>0}};
const bj21=a=>a.length===2&&sum(a).t===21;
/* 庄家永远是电脑：不到 17 就要牌。每个人各打各的，同时进行 */
const bj={
 BET:[10,50,100],
 fresh(ids){return{st:'bet',d:[],h:Object.fromEntries(ids.map(i=>[i,{b:0,c:[],st:'bet'}])),shoe:shuffle(Array.from({length:208},(_,i)=>i%52)).slice(0,120)}},
 bet(s,i,x){const p=s.h[i];s.st==='bet'&&p&&p.st==='bet'||no('stale');bj.BET.includes(x)||no('input');p.b=x;p.st='ready';bj.go(s)},
 sit(s,i){const p=s.h[i];if(p&&p.st==='bet'){p.st='out';bj.go(s)}},
 go(s){const a=Object.values(s.h);if(s.st!=='bet'||a.some(p=>p.st==='bet'))return;const on=a.filter(p=>p.st==='ready');if(!on.length){s.st='over';return}for(let k=0;k<2;k++){on.forEach(p=>p.c.push(s.shoe.pop()));s.d.push(s.shoe.pop())}s.st='play';on.forEach(p=>p.st=bj21(p.c)?'bj':'play');if(bj21(s.d))on.forEach(p=>{if(p.st==='play')p.st='stand'});bj.end(s)},
 hit(s,i){const p=bj.my(s,i);p.c.push(s.shoe.pop());const t=sum(p.c).t;if(t>21)p.st='bust';else if(t===21)p.st='stand';bj.end(s)},
 stand(s,i){bj.my(s,i).st='stand';bj.end(s)},
 dbl(s,i){const p=bj.my(s,i);p.c.length===2||no('stale');p.b*=2;p.x=1;p.c.push(s.shoe.pop());p.st=sum(p.c).t>21?'bust':'stand';bj.end(s)},
 my(s,i){const p=s.h[i];s.st==='play'&&p&&p.st==='play'||no('stale');return p},
 end(s){const a=Object.values(s.h).filter(p=>p.c.length);if(s.st!=='play'||a.some(p=>p.st==='play'))return;if(a.some(p=>p.st==='stand'))while(sum(s.d).t<17)s.d.push(s.shoe.pop());const D=sum(s.d).t,N=bj21(s.d);a.forEach(p=>{const t=sum(p.c).t;p.w=p.st==='bust'?-p.b:p.st==='bj'?N?0:p.b*1.5:N?-p.b:D>21||t>D?p.b:t===D?0:-p.b});s.st='over'},
 view(s){return{st:s.st,d:s.st==='play'?[s.d[0],-1]:s.d,h:s.h}}
};
return{rnd,shuffle,rk,cnt,sort,kinds,beats,fit,moves,ddz,bj,sum,aiBid,aiPlay,turns}
});
