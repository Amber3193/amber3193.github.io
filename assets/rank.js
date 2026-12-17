/* 朋友榜 · 小游戏和「谁最懂我」共用。昵称和成绩存在中转站，拿到榜号（链接）的人才看得到。
   连不上的时候游戏照常玩，榜单位置说清楚并给一个「再试一次」。 */
(function(){
"use strict";
const API='https://amber319-rank.netlify.app/r',AL='23456789abcdefghjkmnpqrstuvwxyz',KEY='amber_rank';
const $=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const str=(n,a=AL)=>{const u=new Uint8Array(n*2);crypto.getRandomValues(u);let s='';for(const v of u){if(s.length<n&&v<a.length*Math.floor(256/a.length))s+=a[v%a.length]}return s.length<n?s+str(n-s.length,a):s};
let mem=null;
const load=()=>{if(mem)return mem;try{mem=JSON.parse(localStorage.getItem(KEY))||{}}catch(e){mem={}}if(!/^[\w-]{16,40}$/.test(mem.id||''))mem.id=str(24);if(!Array.isArray(mem.rooms))mem.rooms=[];save();return mem};
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(mem))}catch(e){}};
const R=window.Rank={lang:()=>'zh',ev(){},code:()=>str(8),
 get name(){return load().name||''},set name(n){load().name=n;save()},
 get room(){return (load().rooms[0]||{}).r||''}};
const T=(z,e)=>R.lang()==='en'?e:z;
const clean=x=>Array.from(String(x||'').replace(/\s+/g,' ').trim()).slice(0,10).join('').trim();
const ERR=e=>({full:T('这张榜满 100 人了，可以另开一张。','This board is full at 100 people. You can start another one.'),name:T('这个昵称显示不出来，换一个试试。','That name won’t show up. Try another one.')})[e]||T('榜单暂时连不上，成绩先留在这台手机上。','The board can’t be reached right now. Your score is kept on this phone.');
/* 用 text/plain 发，浏览器就不用先问一次，少一趟来回 */
R.net=async a=>{const c=new AbortController(),t=setTimeout(()=>c.abort(),9000);try{const r=await fetch(API,{method:'POST',body:JSON.stringify({id:load().id,...a}),signal:c.signal,credentials:'omit'}),j=await r.json();if(j.err)throw Object.assign(new Error(j.err),{e:j.err});return j}finally{clearTimeout(t)}};
R.join=r=>{const m=load(),i=m.rooms.findIndex(x=>x.r===r),x=i<0?{r}:m.rooms.splice(i,1)[0];m.rooms.unshift(x);m.rooms=m.rooms.slice(0,6);save();return i<0};
R.copy=(txt,btn,done)=>{const was=btn.textContent,ok=()=>{btn.textContent=done||T('已复制，去群里粘贴','Copied. Paste it in your chat');setTimeout(()=>{if(btn.isConnected)btn.textContent=was},2600)},
 old=()=>{const a=document.createElement('textarea');a.value=txt;a.readOnly=true;a.style.cssText='position:fixed;top:0;left:0;opacity:0;font-size:16px';document.body.append(a);a.focus();a.select();try{a.setSelectionRange(0,txt.length)}catch(e){}let d=false;try{d=document.execCommand('copy')}catch(e){}a.remove();
  if(d)ok();else{/* 按钮在一横排里时，链接框放到这一排下面 */const at=btn.closest('.row')||btn,n=at.nextElementSibling,p=n&&n.classList.contains('rkc')?n:at.parentNode.insertBefore($('textarea','rkc'),n);p.readOnly=true;p.value=txt;p.focus();p.select()}};
 navigator.clipboard&&navigator.clipboard.writeText?navigator.clipboard.writeText(txt).then(ok,old):old()};
/* 填昵称的一行 */
R.ask=(label,go)=>{const f=$('form','rkf'),i=$('input'),b=$('button','btn pri',label),s=$('small',0,T('昵称和成绩会放到榜上，拿到链接的人都看得到。','Your name and score go on the board. Anyone with the link can see them.'));
 i.type='text';i.maxLength=20;i.autocomplete='nickname';i.enterKeyHint='done';i.placeholder=T('你的昵称','Your name');i.setAttribute('aria-label',i.placeholder);i.value=R.name;b.type='submit';f.append(i,b,s);
 f.onsubmit=e=>{e.preventDefault();const n=clean(i.value);if(!n){i.focus();return}R.name=n;go(n,b)};return f};
/* 称号：每人最多一个。第一名用游戏自己的称号，其余看进步、稳定和次数 */
const tags=(rows,top)=>{const out=new Map(),left=()=>rows.filter(r=>!out.has(r)),give=(t,f,min)=>{const l=left().filter(r=>r.c>=3&&f(r)>min).sort((a,b)=>f(b)-f(a));if(l.length&&(l.length<2||f(l[0])>f(l[1])))out.set(l[0],t)};
 if(top&&rows.length>1)out.set(rows[0],top);give(T('进步最大','Most improved'),r=>(r.s-r.f)/Math.max(1,r.f),.02);give(T('手最稳','Steadiest'),r=>r.a/Math.max(1,r.s),.6);const l=left().filter(r=>r.c>=5).sort((a,b)=>b.c-a.c);if(l.length&&(l.length<2||l[0].c>l[1].c))out.set(l[0],T('最不服输','Never gives up'));return out};
const poss=(h,z,e)=>h?T(`${h}${z}`,`${h}’s ${e}`):'';
/* 画一张榜。o: {fmt, gap(差多少)->一句话, top 第一名称号, all 是否全部展开} */
R.table=(b,o)=>{const w=$('ol','rkl'),me=b.rows.findIndex(r=>r.me),tg=tags(b.rows,o.top),n=b.rows.length,show=new Set();for(let i=0;i<n;i++)if(o.all||n<=6||i<3||me>=0&&Math.abs(i-me)<2||me<0&&i<5)show.add(i);let gap=false,rank=0;
 b.rows.forEach((r,i)=>{if(!i||r.s<b.rows[i-1].s)rank=i+1;if(!show.has(i)){gap=true;return}if(gap){const d=$('li','rkd','···');d.setAttribute('aria-hidden','true');w.append(d);gap=false}
  const l=$('li',r.me?'me':''),x=$('span','rkw');x.append($('b',0,r.n));if(r.me)x.append($('i',0,T('你','you')));if(tg.has(r))x.append($('em',0,tg.get(r)));l.append($('span','rkn',rank),x,$('span','rks',o.fmt(r.s)));w.append(l)});
 return{el:w,me,hidden:n-show.size}};
/* 游戏里的榜。o: {g, s 这一局成绩（没有就只看）, fmt, gap, top, name 游戏名, link(榜号)->网址, say(成绩,名次)->发到群里的话} */
R.mount=(el,o)=>{const box=$('div','rk');el.append(box);let all=false,last=null,sent=false;
 const go=async()=>{if(!R.room)return none();if(o.s!=null&&!sent&&!R.name)return join();box.classList.add('wait');if(!last)box.replaceChildren($('p','rkp',T('正在看榜…','Loading the board…')));
   const r=R.room,add=o.s!=null&&!sent;try{const b=await R.net(add?{a:'add',r,g:o.g,n:R.name,s:o.s}:{a:'top',r,g:o.g});if(add)sent=true;if(!box.isConnected||r!==R.room)return;const x=load().rooms.find(x=>x.r===r);if(x&&b.host&&x.h!==b.host){x.h=b.host;save()}last=b;draw(b)}catch(e){if(box.isConnected)fail(e.e)}box.classList.remove('wait')};
 const url=()=>{try{history.replaceState(null,'',o.link(R.room))}catch(e){}};
 const open=(n,btn)=>{const r=R.code();R.join(r);load().rooms[0].h=n;load().rooms[0].mine=1;save();url();sent=false;last=null;R.ev(o.g+'_rank');R.net({a:'new',r,n}).catch(()=>{});if(btn)share(btn);setTimeout(go,btn?900:0)};
 const none=()=>{if(o.s==null){box.remove();return}const b=$('button','btn',T('发到群里，排个名','Rank it with friends'));b.onclick=()=>{const f=R.ask(T('开榜，复制链接','Start and copy link'),(n,k)=>open(n,k));box.replaceChildren($('p','rkp',T('朋友点开链接，玩完就排在同一张榜上。','Friends open the link, play, and land on the same board.')),f);f.querySelector('input').focus()};const w=$('div','row');w.append(b);box.replaceChildren(w)};
 const join=()=>{const h=load().rooms[0].h;box.replaceChildren($('p','rkp',h?T(`留个昵称，排进${h}的朋友榜。`,`Add your name to join ${h}’s board.`):T('留个昵称，排进朋友榜。','Add your name to join the board.')),R.ask(T('上榜','Join'),()=>go()))};
 const fail=e=>{const b=$('button','rkt',T('再试一次','Try again')),p=$('p','rkp',ERR(e));b.onclick=e==='full'?()=>open(R.name):e==='name'?()=>{R.name='';join()}:go;if(e==='full')b.textContent=T('另开一张榜','Start another board');if(e==='name')b.textContent=T('换一个昵称','Change name');box.replaceChildren(p,b)};
 const share=btn=>{const b=last,i=b?b.rows.findIndex(r=>r.me):-1,s=i>=0?b.rows[i].s:o.s;R.copy(o.say(s==null?null:s,i>=0?b.rows.filter(r=>r.s>b.rows[i].s).length+1:0)+' '+new URL(o.link(R.room),location.href).href,btn)};
 const draw=b=>{const h=$('div','rkh'),m=load(),t=R.table(b,{...o,all}),i=t.me,f=[];h.append($('b',0,poss(b.host,'的朋友榜','board')||T('朋友榜','Friends’ board')),$('span',0,T('每周一清零','Resets every Monday')));f.push(h);
  if(m.rooms.length>1){const c=$('div','rkr');m.rooms.forEach((x,k)=>{const q=$('button',k?'':'on',poss(x.h,'的榜','board')||T('朋友榜 '+(k+1),'Board '+(k+1)));q.onclick=()=>{if(!k)return;R.join(x.r);url();last=null;sent=o.s==null;all=false;go()};c.append(q)});f.push(c)}
  if(b.rows.length)f.push(t.el);else f.push($('p','rkp',T('这周还没有人上榜。','Nobody is on the board this week.')));
  if(i>0){const up=[...b.rows.slice(0,i)].reverse().find(r=>r.s>b.rows[i].s);if(up)f.push($('p','rkg',o.gap(up.s-b.rows[i].s,up.n)))}
  else if(i===0&&b.rows.length>1)f.push($('p','rkg',b.rows[1].s===b.rows[0].s?T(`和${b.rows[1].n}并列第一。`,`Tied for first with ${b.rows[1].n}.`):T(`你排第一，${b.rows[1].n}在后面追。`,`You’re first. ${b.rows[1].n} is right behind.`)));
  else if(i===0)f.push($('p','rkg',T('榜上现在只有你，叫一个朋友来。','It’s only you so far. Bring a friend.')));
  if(b.last)f.push($('p','rkp',T(`上周第一：${b.last.n}，${o.fmt(b.last.s)}`,`Last week’s winner: ${b.last.n}, ${o.fmt(b.last.s)}`)));
  /* 历史最高：不跟着每周清零 */
  if(b.all)f.push($('p','rkp',(b.all.me?T(`历史最高：你自己，${o.fmt(b.all.s)}`,`Best ever: you, ${o.fmt(b.all.s)}`):T(`历史最高：${b.all.n}，${o.fmt(b.all.s)}`,`Best ever: ${b.all.n}, ${o.fmt(b.all.s)}`))+(b.all.my?T(`。你的最高 ${o.fmt(b.all.my)}`,`. Your best ${o.fmt(b.all.my)}`):'')));
  const w=$('div','row'),s=$('button','btn',T('复制链接，发到群里','Copy link for your chat'));s.onclick=()=>share(s);w.append(s);f.push(w);
  const x=$('div','rkm'),lk=(t,fn)=>{const q=$('button','rkt',t);q.onclick=()=>fn(q);x.append(q)};
  if(t.hidden)lk(T(`看全部 ${b.rows.length} 人`,`See all ${b.rows.length}`),()=>{all=true;draw(b)});if(o.s!=null)lk(T('另开一张榜','New board'),()=>open(R.name));
  if(i>=0)lk(T('退出这张榜','Leave board'),q=>{if(!q.dataset.y){q.dataset.y=1;q.textContent=T('再点一次，成绩会删掉','Tap again to delete your score');return}const r=R.room;q.disabled=true;R.net({a:'out',r}).then(()=>{const m=load();m.rooms=m.rooms.filter(x=>x.r!==r);save();try{history.replaceState(null,'','#'+o.g)}catch(e){}last=null;sent=true;m.rooms.length?go():box.replaceChildren($('p','rkp',T('已经退出，成绩删掉了。','You left and your score is gone.')))},()=>{q.disabled=false;q.textContent=T('没退成，再试一次','That didn’t work. Try again')})});
  f.push(x);box.replaceChildren(...f);o.drawn&&o.drawn()};
 go();return{go}};
})();
