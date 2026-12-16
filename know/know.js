/* 谁最懂我：出题人的答案只写在链接 # 后面，不发给服务器；朋友猜完，只把昵称和猜对几题放到榜上。 */
(function(){
"use strict";
const K=window.KNOW,N=10,AL='23456789abcdefghjkmnpqrstuvwxyz',PL=17,SITE='https://amber319.com/know/#',app=document.getElementById('app');
const T=(z,e)=>I18N.lang==='en'?e:z,ev=n=>Count.ev('小测试动作','谁最懂我',n);Rank.lang=()=>I18N.lang;
const $=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
const btn=(c,x,f)=>{const b=$('button',c,x);b.type='button';b.onclick=()=>f(b);return b};
const rnd=n=>{const a=new Uint32Array(1);crypto.getRandomValues(a);return a[0]%n};
let db;try{db=JSON.parse(localStorage.getItem('amber_know'))}catch(e){}db=db&&typeof db==='object'?db:{};db.mine=db.mine||{};db.done=db.done||{};
const save=()=>{try{localStorage.setItem('amber_know',JSON.stringify(db))}catch(e){}};
/* 10 题 ×（6 位题号 + 2 位选项）= 80 位，按榜号打乱后写成 17 个小写字母和数字 */
const mask=c=>{let h=2166136261n,o=0n;for(let k=0;k<3;k++){for(const x of c+k)h=BigInt.asUintN(64,(h^BigInt(x.charCodeAt(0)))*1099511628211n);h^=h>>29n;o=(o<<32n)|(h&0xffffffffn)}return o&((1n<<80n)-1n)};
const pack=(c,qs,as)=>{let v=0n;qs.forEach((q,i)=>v=(v<<8n)|BigInt(q<<2|as[i]));v^=mask(c);let s='';for(let i=0;i<PL;i++){s=AL[Number(v%31n)]+s;v/=31n}return s};
const unpack=(c,s)=>{let v=0n;for(const x of s)v=v*31n+BigInt(AL.indexOf(x));if(v>>80n)return null;v^=mask(c);const qs=[],as=[];for(let i=0;i<N;i++){const b=Number(v&255n);v>>=8n;qs.unshift(b>>2);as.unshift(b&3)}return qs.every(q=>q<K.length)&&new Set(qs).size===N?{qs,as}:null};
const read=h=>{const m=/^#([2-9a-hjkmnp-z]{8})([2-9a-hjkmnp-z]{17})$/.exec(h);if(!m)return null;const d=unpack(m[1],m[2]);return d&&{c:m[1],p:m[2],...d}};
window.KnowTest={pack,unpack,read};
const ask=(q,n)=>(T(K[q][0],n?K[q][2]:K[q][1])).replace(/\{n\}/g,n||'你'),opt=(q,a)=>K[q][I18N.lang==='en'?4:3][a];
/* 名字不拆成两行 */
const head=(c,x,n)=>{const p=$('p',c);if(!n)p.textContent=x;else x.split(n).forEach((t,i)=>{if(i)p.append($('span','who1',n));p.append(t)});return p};
const NAMES=[[10,'住在 ta 心里的人','Lives rent-free in their head'],[8,'失散多年的亲人','Long-lost family'],[6,'老朋友了','An old friend, clearly'],[4,'固定饭搭子','A regular dinner buddy'],[2,'朋友圈点赞之交','Friends by “like” button'],[0,'要不先加个微信','Maybe swap numbers first']],nameOf=s=>NAMES.find(a=>s>=a[0]);
const fmt=s=>T(`${s} 题`,`${s}/10`);
let S={v:'home'},run=0;
const show=(...x)=>{app.className='pl kn';app.replaceChildren(...x.filter(Boolean))};
const go=s=>{S=s;draw();scrollTo(0,0)};
const draw=()=>({home,make,made,meet,guess,end}[S.v])();
/* 排名：me=true 时看的是自己出的题 */
const board=(c,o={})=>{const w=$('div','rk'),t=++run,row=b=>{const l=Rank.table(b,{fmt,top:T('最懂的人','Knows best'),all:o.all});o.all=o.all||false;const h=$('div','rkh');h.append($('b',0,o.mine?T('谁最懂你','Who knows you best'):T('排名','Ranking')),$('span',0,b.rows.length?T(`${b.rows.length} 个人猜过`,`${b.rows.length} played`):''));const f=[h,b.rows.length?l.el:$('p','rkp',o.mine?T('还没有人猜。把链接发出去，猜完的人会排在这里。','Nobody has guessed yet. Send the link and they’ll show up here.'):T('还没有人猜过，你会是第一个。','Nobody has guessed yet. You’d be the first.'))];
  if(l.hidden){const x=$('div','rkm');x.append(btn('rkt',T(`看全部 ${b.rows.length} 人`,`See all ${b.rows.length}`),()=>{o.all=true;row(b)}));f.push(x)}const mn=b.rows.find(r=>r.me);if(b.again&&mn&&mn.s!==o.s)f.push($('p','rkp',T('榜上记的是你第一次的成绩。','The board keeps your first score.')));w.replaceChildren(...f);o.got&&o.got(b)};
 const load=()=>{w.classList.add('wait');if(!w.firstChild)w.append($('p','rkp',T('正在看榜…','Loading the board…')));Rank.net(o.s==null?{a:'top',r:c,g:'know'}:{a:'add',r:c,g:'know',n:Rank.name,s:o.s}).then(b=>{if(t!==run)return;w.classList.remove('wait');row(b)},e=>{if(t!==run)return;w.classList.remove('wait');const x=e.e==='full';w.replaceChildren($('p','rkp',x?T('这张榜满 100 人了。','This board is full at 100 people.'):T('榜单暂时连不上，题还是可以照常猜。','The board can’t be reached right now. You can still play.')),...(x?[]:[btn('rkt',T('再试一次','Try again'),load)]))})};load();w.load=load;return w};
function home(){const f=Rank.ask(T('开始出题','Start'),()=>{ev('开始出题');const a=[...Array(K.length).keys()];for(let i=a.length-1;i>0;i--){const j=rnd(i+1);[a[i],a[j]]=[a[j],a[i]]}go({v:'make',pool:a,qs:a.slice(0,N),as:[],i:0,used:N})});f.querySelector('small').textContent=T('朋友会看到这个昵称。','Your friends will see this name.');
 const im=$('img','cv');im.src='/assets/covers/g-know.webp?v=5';im.alt='';im.width=480;im.height=540;
 const ks=Object.keys(db.mine).sort((a,b)=>db.mine[b].t-db.mine[a].t)[0];
 show(S.bad&&$('p','rkp',T('这个链接不完整，可以让朋友重新发一次。','This link is incomplete. Ask your friend to send it again.')),$('h1',0,T('谁最懂我','Who knows me best')),$('p','lead',T('答 10 道关于你的题，发给朋友来猜，看看谁排第一。','Answer 10 questions about yourself, send them to friends, and see who comes first.')),f,ks&&btn('rkt',T('看上次那份的排名','See the board for my last one'),()=>{history.replaceState(null,'','#'+ks+db.mine[ks].p);route()}),im)}
function bars(i){const b=$('div','bars');for(let k=0;k<N;k++)b.append($('i',k<=i?'on':''));return b}
function make(){const q=S.qs[S.i],t=$('div','qt'),o=$('div','oo');t.append($('span','tt',T(`第 ${S.i+1} 题，共 10 题`,`${S.i+1} of 10`)),btn('',T('换一题','Swap this one'),()=>{const left=S.pool.filter(x=>!S.qs.includes(x)&&!(S.skip||[]).includes(x));S.skip=[...(S.skip||[]),q];if(!left.length){S.skip=[q];}const l=left.length?left:S.pool.filter(x=>!S.qs.includes(x));S.qs[S.i]=l[rnd(l.length)];S.as.length=Math.min(S.as.length,S.i);draw()}));
 K[q][3].forEach((_,a)=>o.append(btn(S.as[S.i]===a?'on':'',opt(q,a),b=>{if(S.lock)return;S.lock=1;S.as[S.i]=a;o.querySelectorAll('.on').forEach(x=>x.classList.remove('on'));b.classList.add('on');setTimeout(()=>{S.lock=0;if(S.i<N-1){S.i++;draw();scrollTo(0,0)}else{const c=Rank.code(),p=pack(c,S.qs,S.as);db.mine[c]={p,t:Date.now()};save();Rank.net({a:'new',r:c,n:Rank.name}).catch(()=>{});ev('生成链接');history.replaceState(null,'','#'+c+p);go({v:'made',c,p,qs:S.qs,as:S.as})}},170)})));
 show(t,bars(S.i),$('p','qq',ask(q)),o,S.i>0&&btn('bk',T('← 上一题','← Back'),()=>{S.i--;draw()}))}
const shareOwn=b=>{ev('复制链接');Rank.copy(T(`10 道关于我的题，看看你有多懂我：`,`10 questions about me. How well do you know me? `)+SITE+S.c+S.p,b,T('已复制，发给朋友','Copied. Send it to a friend'))};
function made(){const d=$('details'),l=$('ul','miss');d.append($('summary',0,T('看看我选了什么','See my answers')),l);S.qs.forEach((q,i)=>{const x=$('li',0,ask(q));x.append($('span',0,opt(q,S.as[i])));l.append(x)});
 const bd=board(S.c,{mine:1}),w=$('div','two2');w.append(btn('btn pri',T('复制链接，发给朋友','Copy the link'),shareOwn),btn('btn',T('刷新排名','Refresh the board'),()=>bd.load()));
 show($('h1',0,T('题出好了','Your quiz is ready')),$('p','lead',T('发给朋友。每个人猜完，都会排进下面的榜。','Send it to friends. Everyone who plays lands on the board below.')),$('div','lk',SITE.replace('https://','')+S.c+S.p),w,bd,$('p','nt',T('你的答案只写在链接里，没有存到服务器。这一页可以收藏，随时回来看排名。','Your answers live only in the link, not on a server. Bookmark this page to check the board.')),d,btn('rkt',T('再出一份','Make another'),()=>{history.replaceState(null,'',location.pathname);go({v:'home'})}))}
const who=()=>S.h||T('你的朋友','your friend');
function meet(){const f=Rank.ask(T('开始猜','Start'),()=>{ev('开始猜');run++;go({...S,v:'guess',i:0,g:[]})}),h=$('h1',0,''),set=()=>{h.textContent=S.h?T(`你有多懂${S.h}`,`How well do you know ${S.h}?`):T('你有多懂 ta','How well do you know them?')};set();
 show(h,$('p','lead',T('10 道题，猜 ta 当时选了什么。猜完就知道排第几。','10 questions. Guess what they picked, then see where you rank.')),f,board(S.c,{got:b=>{if(b.host&&b.host!==S.h){S.h=b.host;set()}}}))}
function guess(){const q=S.qs[S.i],ok=S.as[S.i],o=$('div','oo'),r=$('p','re'),nx=$('div','two2'),g=S.g[S.i];r.setAttribute('aria-live','polite');
 const paint=a=>{[...o.children].forEach((b,k)=>{b.disabled=true;if(k===ok){b.classList.add('yes');b.append($('em',0,T('ta 选的','their pick')))}else if(k===a){b.classList.add('no');b.append($('em',0,T('你猜的','your guess')))}else b.classList.add('off')});r.textContent=a===ok?[T('猜对了。','Right.'),T('这都知道。','You knew that.'),T('果然懂。','Of course you knew.')][S.i%3]:[T('没想到吧。','Didn’t see that coming.'),T('又多了解了一点。','Now you know a little more.'),T('ta 藏得挺深。','They hid that well.')][S.i%3];nx.replaceChildren(btn('btn pri',S.i<N-1?T('下一题','Next'):T('看看我排第几','See my rank'),()=>{if(S.i<N-1){S.i++;draw();scrollTo(0,0)}else finish()}))};
 K[q][3].forEach((_,a)=>o.append(btn('',opt(q,a),()=>{if(S.g[S.i]!=null)return;S.g[S.i]=a;paint(a)})));if(g!=null)paint(g);
 show($('div','tt',T(`第 ${S.i+1} 题，共 10 题`,`${S.i+1} of 10`)),bars(S.i),head('qq',ask(q,who()),who()),o,r,nx)}
function finish(){const s=S.g.filter((a,i)=>a===S.as[i]).length;if(!db.done[S.c]){db.done[S.c]={g:S.g,h:S.h||'',t:Date.now()};save()}ev('看到结果');Count.result('谁最懂我','猜对 '+s+' 题');go({...S,v:'end',s,fresh:1})}
function end(){const n=nameOf(S.s),l=$('ul','miss'),w=$('div','two2');let rk=0;S.qs.forEach((q,i)=>{if(S.g[i]===S.as[i])return;const x=$('li',0,ask(q,who()));x.append($('span',0,T(`你猜：${opt(q,S.g[i])}`,`You guessed: ${opt(q,S.g[i])}`)),$('span',0,T(`其实：${opt(q,S.as[i])}`,`Actually: ${opt(q,S.as[i])}`)));l.append(x)});
 const sc=$('div','sc',S.s);sc.append($('small',0,' / 10'));
 w.append(btn('btn pri',T('我也出一份，让朋友猜我','Make mine, let friends guess'),()=>{history.replaceState(null,'',location.pathname);go({v:'home'})}),btn('btn',T(`告诉${S.h||' ta'}`,`Tell ${S.h||'them'}`),b=>{ev('复制链接');Rank.copy(T(`关于你的 10 道题，我猜对了 ${S.s} 道${rk?`，现在排第 ${rk}`:''}。`,`I got ${S.s} of 10 about you${rk?`. I’m number ${rk} right now`:''}. `)+SITE+S.c+S.p,b,T('已复制，发过去吧','Copied. Send it over'))}));
 show($('p','tt',T(`你有多懂${S.h||' ta'}`,`How well you know ${S.h||'them'}`)),sc,$('div','nm',T(n[1],n[2])),board(S.c,{s:S.s,got:b=>{const i=b.rows.findIndex(r=>r.me);if(i>=0)rk=b.rows.filter(r=>r.s>b.rows[i].s).length+1;if(b.host&&!S.h){S.h=b.host;db.done[S.c].h=b.host;save();draw()}}}),w,l.children.length>0&&$('h2',0,T('没猜中的','The ones you missed')),l.children.length>0&&l,$('p','nt',T('仅供娱乐。','Just for fun.')))}
function route(){run++;if(!location.hash||location.hash==='#')return go({v:'home'});const d=read(location.hash);if(!d)return go({v:'home',bad:1});if(db.mine[d.c])return go({v:'made',...d});const o=db.done[d.c];if(o&&o.g&&o.g.length===N)return go({v:'end',...d,g:o.g,h:o.h,s:o.g.filter((a,i)=>a===d.as[i]).length});go({v:'meet',...d})}
addEventListener('hashchange',route);document.addEventListener('langchange',draw);route();
})();
