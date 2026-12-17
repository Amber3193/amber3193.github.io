/* 小游戏 · 牌友：头像、表情、说话、豆子。四个牌桌游戏共用 */
(function(){
"use strict";
const G=Game,T=G.T,I='#2a211c',J=x=>{try{return JSON.parse(x)}catch(e){return null}};
const esc=x=>String(x).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');

/* ───── 画人：同一张脸，换头发、衣服、小东西；表情跟着牌局变 ───── */
const L={
 /* 小满：两个丸子头 */
 m:{bg:'#c9d3c4',sk:'#f6d9bd',cl:'#7d9471',hb:'<g fill="#4a3028"><circle cx="15.5" cy="15" r="7.6"/><circle cx="48.5" cy="15" r="7.6"/><path d="M14 36C12 14 52 14 50 36L49 43H15Z"/></g>',hf:'<path d="M15.5 34C15 17 25 14 32 14S49 17 48.5 34C46 28 42 24.500 37 23.500 33 27 23 27.500 18.500 28 17 30 16 32 15.500 34Z" fill="#4a3028"/><path d="M11.500 19q4 2.500 8-.5M44.500 18.500q4 3 8 .5" stroke="#dca850" stroke-width="1.800" fill="none" stroke-linecap="round"/>'},
 /* 阿拾：乱乱的短发，圆眼镜 */
 s:{bg:'#e3b9a2',sk:'#f1cfae',cl:'#24344a',hb:'<path d="M15 34C12 13 52 13 49 34Z" fill="#2b2a33"/>',hf:'<path d="M15 34C12 22 17 12.500 24 13.500 26 8.500 33 9 34 12 41 8.500 46 14 46 17.500 51 21 50 29 49 34 47.500 30 46 27 44 25.500L40 28 37 24 32 28.500 28.500 24 23 28.500 20 25.500C17.500 28 16 31 15 34Z" fill="#2b2a33"/>',ac:'<g fill="rgba(255,255,255,.22)" stroke="#6a2a30" stroke-width="1.400"><circle cx="25" cy="37" r="5.600"/><circle cx="39" cy="37" r="5.600"/><path d="M30.600 36.500q1.400-1 2.800 0" fill="none"/></g>'},
 /* 阿柚：齐刘海短发，别一片柚子叶 */
 y:{bg:'#b9c5d6',sk:'#f9dcc0',cl:'#dca850',hb:'<path d="M12.500 45C9 12 55 12 51.500 45 49 48 45 47.500 43 46H21C19 47.500 15 48 12.500 45Z" fill="#8a4a2c"/>',hf:'<path d="M15 33.500C13 16 24 12.500 32 12.500S51 16 49 33.500L47 29.500Q32 26.500 17 29.500Z" fill="#8a4a2c"/><g transform="translate(43 17.500) rotate(-24)"><circle r="4.600" fill="#f0c04f"/><path d="M1-4C4-10 10-10 12-8 9-3 5-2.500 1-4Z" fill="#5f7d52"/></g>'},
 /* 阿舟：戴毛线帽 */
 k:{bg:'#d8c3cf',sk:'#eec7a4',cl:'#6a2a30',hb:'<path d="M15.500 38C14 22 50 22 48.500 38Z" fill="#3b2c28"/>',hf:'<path d="M15.500 27C15 12 25 8.500 32 8.500S49 12 48.500 27Z" fill="#2d4f54"/><path d="M14 24.500Q32 19 50 24.500L49.500 30Q32 25 14.500 30Z" fill="#8d9bb5"/><circle cx="32" cy="7.500" r="3.800" fill="#e4d3b3"/>'},
 /* 给自己挑的六个 */
 0:{bg:'#e4cfa4',sk:'#f9dcc0',cl:'#bd5238',hb:'<path d="M13 33C9 12 55 12 51 33 54 42 52 50 54 58H42V44H22V58H10C12 50 10 42 13 33Z" fill="#33241f"/>',hf:'<path d="M15 35C13 18 23 13.500 32 13.500S51 18 49 35C47 28 41 25 35 18.500 31 25 20 27 15 35Z" fill="#33241f"/>',ac:'<circle cx="16.600" cy="42.500" r="1.500" fill="#dca850"/><circle cx="47.400" cy="42.500" r="1.500" fill="#dca850"/>'},
 1:{bg:'#b9c5d6',sk:'#f1cfae',cl:'#2d4f54',hb:'<path d="M15.500 33C13 13 51 13 48.500 33Z" fill="#2b2320"/>',hf:'<path d="M15.500 33.500C13 17 22 11.500 32 11.500 43 11.500 51 17 48.500 33.500 47 29 46 26.500 44.500 25 36 26 27 24.500 23 21 21 25 17.500 27 15.500 33.500Z" fill="#2b2320"/>'},
 2:{bg:'#dfb9a4',sk:'#f9dcc0',cl:'#efe5d1',hb:'<path d="M45 16C58 12 61 30 55 41 52 37 50 31 46 27Z" fill="#6b3d2a"/><path d="M15 35C12 13 52 13 49 35Z" fill="#6b3d2a"/><circle cx="47.500" cy="18" r="3.200" fill="#bd5238"/>',hf:'<path d="M15 35C13 18 23 13.500 32 13.500S51 18 49 35C47 27 43 23.500 38 22 32 25 21 25 15 35Z" fill="#6b3d2a"/>'},
 3:{bg:'#c9d3c4',sk:'#eec7a4',cl:'#8d9bb5',hb:'<path d="M15.500 36C13 18 51 18 48.500 36Z" fill="#3b2c28"/>',hf:'<path d="M15 26.500C15 12 25 9.500 32 9.500S49 12 49 26.500Z" fill="#bd5238"/><path d="M13 26.500C20 22.500 45 22 56 28 55 31 52 30.500 49 29.800 38 27 26 27.500 15 29.500 12.500 29.500 12 27.500 13 26.500Z" fill="#93392a"/><circle cx="32" cy="10" r="1.700" fill="#e4d3b3"/>'},
 4:{bg:'#d8c3cf',sk:'#f6d9bd',cl:'#7d9471',hb:'<path d="M12.500 44C9 12 55 12 51.500 44 48 46.500 45 45 44 44H20C19 45 16 46.500 12.500 44Z" fill="#24242c"/>',hf:'<path d="M15 35C13 17 23 13 32 13S51 17 49 35C47.500 29 45 26 42 24 36 27.500 25 28.500 17.500 27 16 30 15.500 32 15 35Z" fill="#24242c"/>',ac:'<g fill="rgba(255,255,255,.2)" stroke="#24242c" stroke-width="1.300"><rect x="19.500" y="32.500" width="10.600" height="8.800" rx="3.400"/><rect x="33.900" y="32.500" width="10.600" height="8.800" rx="3.400"/><path d="M30 36h4"/></g>'},
 5:{bg:'#e4cfa4',sk:'#efe5d1',cl:'#24344a',cat:1,hb:'<path d="M15 30L14 10.500 27 18.500ZM49 30L50 10.500 37 18.500Z" fill="#efe5d1" stroke="#efe5d1" stroke-width="2" stroke-linejoin="round"/><path d="M17.500 24L17 15.500 23.500 20ZM46.500 24L47 15.500 40.500 20Z" fill="#e08a66"/>',hf:'<path d="M27 20Q32 18.600 37 20L35.500 26H28.500ZM15.500 33C15.500 25 20 21.500 24 20.500 24 28 20 33 15.500 33Z" fill="#cf9f74"/>',ac:'<path d="M9.500 38l8 1.200M10 43.500l7.500-1M54.500 38l-8 1.200M54 43.500l-7.500-1" stroke="#8a6a52" stroke-width="1" stroke-linecap="round"/>'}
};
const S=`fill="none" stroke="${I}" stroke-width="1.700" stroke-linecap="round" stroke-linejoin="round"`,eye=(x,y,rx=2.200,ry=2.900)=>`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${I}"/><circle cx="${x+.8}" cy="${y-1}" r=".85" fill="#fff"/>`;
const E={
 idle:['<g class="bk">'+eye(25,37)+eye(39,37)+'</g>',`<path d="M28.800 43.200q3.200 2.800 6.400 0" ${S}/>`],
 think:['<g class="bk">'+eye(26.200,35.700)+eye(40.200,35.700)+`</g><path d="M22.500 31.500q2.500-1.400 5 0M37 29.800q2.600-1.800 5.200-.4" ${S}/>`,`<path d="M31 44.200q2.500-1.400 4.800-.2" ${S}/>`],
 happy:[`<path d="M21.800 38q3.200-4.200 6.400 0M35.800 38q3.200-4.200 6.400 0" ${S}/>`,'<path d="M27.600 42h8.800c0 6.200-8.800 6.200-8.800 0Z" fill="#8a2f2a"/><path d="M29.600 45.500q2.400-1.600 4.800 0-2.400 2-4.800 0Z" fill="#e08a66"/>'],
 wow:[eye(25,36.500,2.800,3.700)+eye(39,36.500,2.800,3.700)+`<path d="M22 30q3-2.200 5.600-.6M36.400 29.400q2.800-1.600 5.600.6" ${S}/>`,'<ellipse cx="32" cy="44.600" rx="2.400" ry="3" fill="#8a2f2a"/>'],
 sad:['<g class="bk">'+eye(25,38)+eye(39,38)+`</g><path d="M21.800 33.400l5-2M42.200 33.400l-5-2" ${S}/>`,`<path d="M28.800 45.400q3.200-2.800 6.400 0" ${S}/><path d="M46.500 27c2.600 3.600 2.900 6-.1 6s-2.500-2.600.1-6Z" fill="#9fc0d6"/>`],
 smug:[`<path d="M22 36h6.200M36 36h6.200" ${S}/><path d="M23 36.400a2.300 2.600 0 0 0 4.600 0ZM37 36.400a2.300 2.600 0 0 0 4.600 0Z" fill="${I}"/><path d="M22 32.400l5.600.8M42 31.200l-5.400 1.600" ${S}/>`,`<path d="M28.600 43q4 2.800 7.600-1.400" ${S}/>`]
};
/* 眨眼按时间对齐，重画也不会一起跳 */
const face=(id,mood='idle')=>{/* 国际象棋有自己的头像：棋子的特写 */const sk=G.pals&&G.pals.skin&&G.pals.skin(id);if(sk)return sk;const p=L[id]||L[0],e=E[mood]||E.idle,d=-((Date.now()+String(id).charCodeAt(0)*731)%4600);return`<svg class="pal ${mood}" viewBox="0 0 64 64" aria-hidden="true" style="--bd:${d}ms"><circle cx="32" cy="32" r="32" fill="${p.bg}"/><clipPath id="pc"><circle cx="32" cy="32" r="32"/></clipPath><g clip-path="url(#pc)"><path d="M10 66C11 53 22 51 32 51S53 53 54 66Z" fill="${p.cl}"/><g class="hd"><g>${p.hb}</g>${p.cat?'':`<path d="M28 46h8v6q-4 3.600-8 0Z" fill="${p.sk}"/><path d="M28 48.500q4 3 8 0v2q-4 2.600-8 0Z" fill="#c98a66" opacity=".35"/><circle cx="16.300" cy="37.500" r="3" fill="${p.sk}"/><circle cx="47.700" cy="37.500" r="3" fill="${p.sk}"/>`}<path d="M16 34C16 22 24 18 32 18S48 22 48 34 41 49.500 32 49.500 16 46 16 34Z" fill="${p.sk}"/><g fill="#e08a66" opacity=".42"><ellipse cx="20.800" cy="42" rx="3.300" ry="2.100"/><ellipse cx="43.200" cy="42" rx="3.300" ry="2.100"/></g>${p.hf}${e[0]}${e[1]}${p.ac||''}</g></g></svg>`};

/* ───── 每个人的脾气：小满爱夸人，阿拾会算牌、话少，阿柚嘴快、爱热闹 ───── */
const NAME={m:['小满','Mo'],s:['阿拾','Fern'],y:['阿柚','Yuzu'],k:['阿舟','Kit']},name=k=>T(...(NAME[k]||NAME.k));
const Q={
m:{hi:[['来啦，坐坐坐','You made it! Sit, sit'],['今天手气借你一点','Borrow some of my luck'],['开心打，输赢随缘','Let’s just have fun']],
 bomb:[['对不起，我炸啦','Sorry, that’s a bomb'],['捂好耳朵哦','Cover your ears'],['这个藏好久了','Been saving this one']],
 few:[['我好像快跑完了诶','Oh, I’m nearly out'],['就剩几张啦，好紧张','Just a few left. So nervous']],
 wow:[['哇，你也太会了','Wow, you’re good'],['吓我一跳','You made me jump'],['这手漂亮','That was lovely']],
 pass:[['让你，让你','You go ahead'],['我先不动','I’ll hold']],cant:[['这个我真没有','I’ve got nothing for that'],['太大啦','Too big']],
 win:[['嘿嘿，运气来了','Hehe, lucky me'],['这把牌太顺了','Those cards were kind']],lose:[['你打得真好','You played so well'],['输给你我服气','Happy to lose to you']],mate:[['我们好默契','We’re so in sync'],['队友太棒了','Best partner ever'],['抱大腿抱大腿','Carry me, please']],down:[['没事没事，下把回来','It’s okay, we’ll get it back'],['怪我怪我','That one’s on me']],
 hmm:[['等等，我数一下','Wait, let me count'],['出哪个好呢','Which one, which one']],slow:[['不急，慢慢想','No rush'],['我去倒杯水，你想着','I’ll get some water. Take your time']],
 r:[[['来啦来啦','Coming, coming'],['马上马上','Almost there']],[['真的吗，开心','Really? Yay'],['跟你学的','Learned it from you']],[['抱抱，我的也不好','Hugs. Mine’s bad too'],['稳住，还有机会','Hang on, there’s still a chance']],[['笑什么呀，我也想笑','What’s funny? Now I’m laughing'],['哈哈哈哈哈','Hahahaha']],[['那我轻一点','I’ll go easy, then'],['嗯…看牌说话','Hmm… the cards decide']],[['好呀好呀','Yes, yes'],['我不困，继续','Not sleepy. Keep going']]]},
s:{hi:[['嗯，发牌吧','Mm. Deal'],['我先看看牌','Let me see my cards'],['晚上好，开始？','Hi. Shall we?']],
 bomb:[['算好了，炸','Counted it. Bomb'],['就等这一手','Was waiting for that'],['这张该出了','It was time']],
 few:[['我剩得不多了','Not many left'],['再两手','Two more plays']],
 wow:[['……这我没算到','…didn’t see that coming'],['厉害','Impressive'],['你留到现在？','You held that all along?']],
 pass:[['过，留着','Pass. Saving it'],['不急','Not yet']],cant:[['管不上','Can’t top that'],['没有','No']],
 win:[['和我算的差不多','About what I figured'],['承让','Good game']],lose:[['打得好，我复盘一下','Well played. I’ll review that'],['这局你更细','You read it better']],mate:[['配合得好','Good teamwork'],['懂我','You read my mind'],['就该这么打','Exactly right']],down:[['下把换个打法','Different plan next time'],['中间那手可以再等等','Could have waited in the middle']],
 hmm:[['我算算…','Counting…'],['外面还有几张大的','Some big ones still out'],['嗯…','Hmm…']],slow:[['你想，我等','Think. I’ll wait'],['这手是得想想','This one does need thought']],
 r:[[['在算了','Calculating'],['好','Okay']],[['谢谢','Thanks'],['还行','It was all right']],[['看得出来','I can tell'],['再等一轮','Wait one round']],[['……好笑吗','…is it funny?'],['嗯，有点好笑','Okay, a little funny']],[['牌不答应','The cards say no'],['我尽量','I’ll try']],[['可以','Sure'],['再来','Again']]]},
y:{hi:[['等你半天啦！','Finally!'],['今天我要赢','I’m winning today'],['快发快发','Deal, deal!']],
 bomb:[['轰！！','KABOOM!'],['看我的！','Watch this!'],['没想到吧','Didn’t expect that, huh?']],
 few:[['我要跑啦','I’m off!'],['谁来拦我','Who’s going to stop me?']],
 wow:[['啊？！还能这样','What?! You can do that?'],['你藏牌！','You were hiding that!'],['心疼我自己','Poor me']],
 pass:[['先放你一马','You get this one'],['哼，过','Hmph. Pass']],cant:[['气死，没有','Argh, nothing'],['你等着','Just you wait']],
 win:[['哈哈！请叫我柚神','Ha! Bow to Yuzu'],['赢啦赢啦','I won, I won!']],lose:[['不算不算，再来','Doesn’t count. Again!'],['下把我认真了','Serious mode next time']],mate:[['队友，爱你','Partner, love you'],['我们无敌','We’re unstoppable'],['帅！','So cool!']],down:[['呜呜，豆子','Nooo, my beans'],['下把赢回来','We’ll win it back']],
 hmm:[['等等等等','Wait wait wait'],['好纠结啊','Ugh, choices'],['要不要炸呢','To bomb or not to bomb']],slow:[['在吗在吗','Hello? Still there?'],['我瓜子都嗑完一包了','I’ve finished a whole bag of seeds']],
 r:[[['催我？你自己也慢','Me? You’re slow too'],['哎呀在想嘛','I’m thinking!']],[['那当然','Obviously'],['再夸两句','Go on, say more']],[['嘿嘿，那我不客气了','Hehe, then I won’t hold back'],['我信你个鬼','I don’t believe you']],[['你是不是有炸弹','You’ve got a bomb, don’t you'],['别笑！有诈','Stop laughing! Suspicious']],[['不留！','No mercy!'],['叫声好听的','Ask nicely']],[['来！谁怕谁','Bring it on'],['今晚不睡了','No sleep tonight']]]}
};
Q.m.chk=[['将军啦，小心','Check! Careful'],['嘿，抓到你了','Hey, got you there']];Q.s.chk=[['将军','Check'],['看一下你的王','Mind your king']];Q.y.chk=[['将！军！','Check!!'],['往哪跑！','Where will you run?']];
Q.m.cap=[['谢谢款待','Thanks for the treat'],['那我就收下啦','I’ll take that']];Q.s.cap=[['这个归我','Mine'],['等它很久了','Been eyeing that']];Q.y.cap=[['吃！','Gotcha!'],['好吃好吃','Yum yum']];
Q.k=Q.s;
/* 自己能说的六句，对面会接话 */
const SAY=[['快点呀','Hurry up'],['打得漂亮','Nice play'],['我这牌好难','Tough hand'],['哈哈哈','Hahaha'],['手下留情','Go easy on me'],['再来一局','One more']];
const line=(ui,j)=>ui.board&&j===2?['这步好难','Tough move']:ui.board&&j===1?['这步漂亮','Nice move']:SAY[j];
const MOOD={bomb:'smug',few:'happy',wow:'wow',chk:'smug',cap:'happy',pass:'idle',cant:'sad',win:'happy',lose:'sad',mate:'happy',down:'sad',hmm:'think',slow:'idle',hi:'happy'},SM=['idle','happy','sad','happy','sad','happy'],RM=[['think','idle','smug'],['happy','idle','smug'],['sad','idle','smug'],['happy','idle','wow'],['smug','idle','smug'],['happy','happy','happy']];

const last={},put=(ui,i,t,md,ms=2800)=>{ui.talk={...(ui.talk||{})};ui.talk[i]={t,md,u:Date.now()+ms}};
const pick=(k,a)=>{let j=G.rand(a.length);if(a.length>1&&last[k]===j)j=(j+1)%a.length;last[k]=j;return a[j]};
/* 第 i 个座位说一句（w 是什么场合），p 是会开口的机会；不开口也会有表情 */
const fit=(ui,a)=>{if(!ui.board)return a;const b=a.filter(x=>!/牌|炸|豆/.test(x[0]));return b.length?b:[['嗯','Mm']]};
const talk=(ui,i,w,p=1)=>{const k=ui.who&&ui.who[i];if(!k)return;if(Math.random()<p)put(ui,i,T(...pick(k+w,fit(ui,Q[k][w]))),MOOD[w]);else if(MOOD[w]!=='idle')(ui.md=ui.md||{})[i]={md:MOOD[w],u:Date.now()+1800}};
const now=(ui,i)=>{const k=ui.talk&&ui.talk[i];return k&&k.u-Date.now()>300?k:null};
/* 头像：p={bot,f,n}；o.k 是电脑的名字代号；o.t 轮到他；o.w 1 赢 -1 输 */
const seat=(ui,i,id,o={})=>{const k=now(ui,i),m=ui.md&&ui.md[i],md=k?k.md:o.w?(o.w>0?'happy':'sad'):m&&m.u>Date.now()?m.md:o.t?'think':'idle';return`<span class="av fc" data-pl="${i}" data-o="${id}|${o.t?1:0}|${o.w||0}">${face(id,md)}</span>${k?`<q class="tk" data-q="${i}" style="animation-duration:${k.u-Date.now()}ms">${esc(k.t)}</q>`:''}`};
/* 只换这个人的脸和气泡，不动手里正在选的牌 */
const fresh=(ui,i)=>{const a=document.querySelector(`#dom [data-pl="${i}"]`);if(!a)return;const[id,t,w]=a.dataset.o.split('|'),q=document.querySelector(`#dom [data-q="${i}"]`);if(q)q.remove();a.outerHTML=seat(ui,i,id,{t:+t,w:+w})};

/* ───── 豆子：存在自己手机里，几个牌桌通用 ───── */
const bean=`<svg class="bn" viewBox="0 0 20 20" aria-hidden="true"><path d="M5.200 4C9 .6 16.600 2.600 17.600 8.600c1 6-4.600 9.800-8.800 8.200-2.600-1-1.800-3.400-3.200-5.200C4 9.600 1.800 7.200 5.200 4Z" fill="#dca850"/><path d="M8 4.800c2.600-1.200 5.800 0 7 2.600" stroke="#fbeecb" stroke-width="1.600" stroke-linecap="round" fill="none"/><path d="M6.800 11.200c1.200 1 1.200 2.600 2.400 3.600" stroke="#a36a26" stroke-width="1.100" stroke-linecap="round" fill="none"/></svg>`;
const num=n=>n<1e5?String(n):T((n/1e4).toFixed(1)+'万',Math.round(n/1e3)+'k'),tag=n=>`<span class="bns" aria-label="${T(n+' 颗豆子',n+' beans')}">${bean}${num(n)}</span>`;
const W={d:null,
 all(){if(!this.d){const o=J(G.store.get('beans','null')),old=Math.floor(+G.store.get('bj_chip',0))||0;this.d={me:Math.max(1000,Math.min(old,1e7)),m:1200,s:1500,y:900,k:1000};for(const k in this.d)if(o&&Number.isSafeInteger(o[k])&&o[k]>=0)this.d[k]=o[k]}return this.d},
 get(k){return this.all()[k]},set(k,n){this.all()[k]=n;G.store.set('beans',JSON.stringify(this.d))},
 /* ids：每个座位是谁；d：每个人该赢该输多少。返回真正进出的数 */
 pay(ids,d){const r=Beans.pay(d,ids.map(k=>this.get(k)));ids.forEach((k,i)=>this.set(k,this.get(k)+r[i]));return r},
 /* 牌友见底了自己会补；我的要自己去挣 */
 fill(ids){ids.forEach(k=>{if(k!=='me'&&this.get(k)<Beans.LOW)this.set(k,this.get(k)+Beans.GIFT)})}};

/* ───── 豆子袋：豆子从哪儿来。每天来一趟、打牌、下棋、玩别的小游戏，一天各领一次，只记在自己手机里 ─────
   不做「发给朋友领豆子」：微信把用积分、虚拟奖品换分享算诱导分享，会封整个域名。英文版不走微信，才有这一项 */
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()-n);return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()},DAILY=[200,250,300,350,400,450,600],SHARE=()=>G.lang==='en'&&!/MicroMessenger/i.test(navigator.userAgent);
const bagD=()=>{const o=J(G.store.get('bag','null'))||{},ok=o.d===day();return{d:day(),n:ok&&o.n||{},got:ok&&o.got||{},last:o.last||'',st:Math.max(0,Math.floor(+o.st)||0)}},bagS=b=>G.store.set('bag',JSON.stringify(b));
/* 今天领的话是连着第几天 */
const run=b=>b.got.day?b.st:b.last===day(1)?b.st+1:1;
const JOBS=b=>{const k=run(b),v=i=>DAILY[Math.min(i,7)-1];return[
 {id:'day',v:v(k),need:0,t:T('每天来一趟','Drop by each day'),s:T(`连着第 ${k} 天，明天来有 ${v(k+1)}`,`Day ${k} in a row. ${v(k+1)} tomorrow`)},
 {id:'win',v:300,need:1,t:T('下赢一盘棋','Win a board game'),s:T('跟小满、阿柚、阿拾下都算','Against Mo, Yuzu or Fern'),go:'board',g:T('去下棋','Play')},
 {id:'cards',v:200,need:3,t:T('打完三局牌','Finish three card games'),s:T('斗地主、掼蛋、跑得快','Landlord, Guandan, Run fast'),go:'table',g:T('去打牌','Play')},
 {id:'solo',v:100,need:1,t:T('玩一局小游戏','Play any solo game'),s:T('捞月亮、踩点、叠高都算','Moon fishing, on the beat, stacking'),go:'solo',g:T('去玩','Play')},
 ...(SHARE()?[{id:'share',v:200,need:1,t:'Tell a friend',s:'Copy the link and send it on',g:'Copy link'}]:[])]};
const ready=(b,j)=>!b.got[j.id]&&(b.n[j.id]||0)>=j.need,hot=()=>{const b=bagD();return JOBS(b).some(j=>ready(b,j))};
const did=k=>{const b=bagD();b.n[k]=(b.n[k]||0)+1;bagS(b)};
const pill=()=>`<button class="pill${hot()?' hot':''}" data-bag>${bean}<b>${num(W.get('me'))}</b><span>${hot()?T('有豆子可以领','Beans to collect'):T('豆子从哪儿来','Where beans come from')}</span></button>`;
let bagEl=null;const shut=()=>{if(bagEl){bagEl.remove();bagEl=null}};
/* low：豆子不够坐下时打开的 */
function bag(low){shut();const back=document.activeElement,e=bagEl=document.createElement('div');e.className='bag';document.body.append(e);
 const sync=()=>{const n=W.get('me');document.querySelectorAll('#dom [data-me]').forEach(x=>{x.innerHTML=tag(n);x.classList.toggle('hot',hot())});document.querySelectorAll('#dom [data-bag]').forEach(x=>{x.outerHTML=pill()});wire()},
 close=()=>{shut();back&&back.isConnected&&back.focus&&back.focus()},
 paint=()=>{const b=bagD(),n=W.get('me');e.innerHTML=`<div class="bgc" role="dialog" aria-modal="true" aria-label="${T('豆子','Beans')}"><button class="bx" aria-label="${T('关上','Close')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" aria-hidden="true"><path d="M5 5l14 14M19 5L5 19"/></svg></button><div class="bh">${bean}<b>${num(n)}</b></div>${low&&n<low?`<p>${T(`坐下来要 ${low} 颗，还差 ${low-n} 颗`,`You need ${low} to sit down, ${low-n} more`)}</p>`:`<p>${T('每天更新，一样领一次','New every day, one of each')}</p>`}<ul>${JOBS(b).map(j=>{const c=Math.min(j.need,b.n[j.id]||0);return`<li><div><b>${j.t}${j.need>1?` <i>${c}/${j.need}</i>`:''}</b><small>${j.s}</small></div><span class="bns">${bean}+${j.v}</span>${b.got[j.id]?`<em>${T('领过了','Done')}</em>`:ready(b,j)?`<button class="lit" data-got="${j.id}">${T('领','Collect')}</button>`:`<button data-go="${j.id}">${j.g}</button>`}</li>`}).join('')}</ul><p class="bf">${T('没有豆子也能下棋：赢了有豆子拿，输了不扣。','You can play board games with no beans: win and you earn some, lose and it costs nothing.')}</p></div>`;
  e.querySelector('.bx').onclick=close;
  e.querySelectorAll('[data-got]').forEach(x=>x.onclick=()=>{const b=bagD(),j=JOBS(b).find(q=>q.id===x.dataset.got);if(!j||!ready(b,j))return;if(j.id==='day'){b.st=run(b);b.last=b.d}b.got[j.id]=1;bagS(b);W.set('me',W.get('me')+j.v);G.ev('bean_'+j.id);for(let i=0;i<7;i++)G.tone(1250+G.rand(700),.05,.04,'triangle',i*.06);paint();sync();const h=e.querySelector('.bh');h.classList.add('up');e.querySelector('.bx').focus()});
  e.querySelectorAll('[data-go]').forEach(x=>x.onclick=()=>{G.audio();const j=JOBS(bagD()).find(q=>q.id===x.dataset.go);if(j.id==='share'){did('share');G.copy('Cards, chess and little games with Mo, Yuzu and Fern: https://amber319.com/game/',x);setTimeout(()=>{if(bagEl===e){paint();sync()}},1400);return}shut();location.hash='#'+j.go})};
 e.onclick=x=>{if(x.target===e)close()};e.onkeydown=x=>{if(x.key==='Escape')close()};G.audio();paint();e.querySelector('.bx').focus()}
const wire=()=>document.querySelectorAll('#dom [data-bag],#dom [data-me]').forEach(x=>x.onclick=()=>bag());
addEventListener('hashchange',shut);
/* 坐下之前：豆子不够就打开豆子袋 */
const need=(n=Beans.LOW)=>W.get('me')>=n||(bag(n),false);
/* 一局打完，豆子从输的人那里飞到赢的人那里 */
const fly=d=>{const box=document.querySelector('#dom');if(!box||!d.some(Boolean))return;const pos=i=>{const a=document.querySelector(`#dom [data-pl="${i}"]`);if(!a)return null;const r=a.getBoundingClientRect();return[r.left+r.width/2-9,r.top+r.height/2-9]};
 for(let j=0;j<9;j++)G.tone(1250+G.rand(700),.05,.035,'triangle',.45+j*.075);if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const A=d.map((x,i)=>x<0?i:-1).filter(i=>i>=0),B=d.map((x,i)=>x>0?i:-1).filter(i=>i>=0);A.forEach(a=>B.forEach(b=>{const p=pos(a),q=pos(b);if(!p||!q)return;for(let j=0;j<7;j++){const e=document.createElement('i');e.className='fb';e.innerHTML=bean;e.style.cssText=`left:${p[0]}px;top:${p[1]}px`;document.body.append(e);const x=q[0]-p[0],y=q[1]-p[1],s=(G.rand(60)-30);const an=e.animate([{transform:'translate(0,0) scale(.4)',opacity:0},{transform:`translate(${x*.45+s}px,${y*.45-46-G.rand(30)}px) scale(1.15)`,opacity:1,offset:.5},{transform:`translate(${x}px,${y}px) scale(.7)`,opacity:.9}],{duration:720,delay:300+j*70,easing:'ease-in-out',fill:'backwards'});an.onfinish=an.oncancel=()=>e.remove();setTimeout(()=>e.remove(),2600)}}))};

/* ───── 我坐在这里：头像、豆子、说一句 ───── */
const myFace=()=>{const n=+G.store.get('face','0');return n>=0&&n<6?n:0};
const meBar=(ui,o)=>`<div class="me1 ${o.t?'now':''}"><button class="mf" id="mf" aria-label="${T('换一个头像','Change your avatar')}">${seat(ui,o.i||0,myFace(),{w:o.w})}</button><div class="mn"><b>${o.tag||''}${T('我','Me')}</b>${o.net?tag(o.n):`<button class="bb${hot()?' hot':''}" data-me>${tag(o.n)}</button>`}</div><p class="msg" aria-live="polite">${o.msg||''}</p><button class="sy" id="sy" aria-label="${T('说句话','Say something')}"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.500" stroke-linejoin="round" aria-hidden="true"><path d="M4 5h16v11h-8.500L7 20v-4H4Z"/><path d="M8.500 10.500h.01M12 10.500h.01M15.500 10.500h.01" stroke-width="2.200" stroke-linecap="round"/></svg></button></div>`;
/* live()：现在还能接话的电脑座位；o.send：联机时把话发出去；o.face：联机时把新头像发出去 */
const bind=(el,ui,o)=>{const me=o.i||0,bar=el.querySelector('.me1'),close=()=>{ui.pop='';const p=el.querySelector('.pop');if(p)p.remove()},open=(cls,h)=>{const had=el.querySelector('.pop.'+cls);close();if(had)return null;ui.pop=cls;const d=document.createElement('div');d.className='pop '+cls;d.innerHTML=h;bar.append(d);return d};
 el.querySelector('#sy').onclick=()=>{G.audio();const d=open('ws',SAY.map((x,j)=>`<button data-y="${j}">${T(...line(ui,j))}</button>`).join(''));if(d)d.querySelectorAll('button').forEach(b=>b.onclick=()=>{const j=+b.dataset.y;close();if(Date.now()-(ui.sat||0)<1200)return;ui.sat=Date.now();put(ui,me,T(...line(ui,j)),SM[j]);fresh(ui,me);G.tone(620,.07,.07,'triangle');G.tone(820,.09,.06,'triangle',.07);if(o.send)return o.send(j);
  const L=o.live?o.live():[];if(!L.length)return;const i=L[G.rand(L.length)],k=ui.who[i];setTimeout(()=>{if(!el.isConnected)return;put(ui,i,T(...pick(k+'r'+j,fit(ui,Q[k].r[j]))),RM[j]['msy'.indexOf(k)]||'idle');fresh(ui,i);G.tone(520,.07,.05,'triangle')},900+G.rand(900))})};
 el.querySelector('#mf').onclick=()=>{G.audio();const d=open('fcs',[0,1,2,3,4,5].map(j=>`<button data-f="${j}" class="${j===myFace()?'on':''}" aria-label="${T('头像','Avatar')} ${j+1}">${face(j)}</button>`).join(''));if(d)d.querySelectorAll('button').forEach(b=>b.onclick=()=>{G.store.set('face',b.dataset.f);close();const a=el.querySelector(`[data-pl="${me}"]`);if(a){a.dataset.o=b.dataset.f+a.dataset.o.slice(1);ui.md={...(ui.md||{}),[me]:{md:'happy',u:Date.now()+1500}};fresh(ui,me)}G.tone(700,.06,.06,'triangle');o.face&&o.face(+b.dataset.f)})};
wire();
 /* 牌友出牌会重画桌面，打开着的小窗接着开 */const was=ui.pop;if(was){ui.pop='';el.querySelector(was==='ws'?'#sy':'#mf').click()}
 /* 想太久了，会有人搭一句 */
 clearTimeout(slowT);if(o.t&&o.live&&!ui.nag)slowT=setTimeout(()=>{const L=o.live();if(!el.isConnected||!L.length)return;ui.nag=1;const i=L[G.rand(L.length)];talk(ui,i,'slow');fresh(ui,i)},16000+G.rand(6000))};
let slowT=0;
const RULE=()=>`<p>${T('<b>豆子</b><br>几个牌桌和下棋用的是同一袋豆子，手里有多少最多输多少。每天来一趟、打牌、下棋、玩小游戏都能领一些，点豆子就看得到。豆子只是图个开心，不能买，也不能换东西。','<b>Beans</b><br>The card tables and board games share one bag of beans, and you can never lose more than you hold. Drop by each day, play cards, board games or solo games to collect more: tap your beans to see. They’re just for fun: you can’t buy them or cash them in.')}</p>`;
G.pals={skin:null,face,seat,fresh,talk,put,name,bean,tag,num,W,fly,meBar,bind,myFace,SAY,SM,RULE,pill,wire,need,did,quiet:()=>clearTimeout(slowT)};
})();
