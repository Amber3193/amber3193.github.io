/* 掼蛋的规则和电脑对手：node --test tests/guandan.test.mjs */
import test from 'node:test';import assert from 'node:assert/strict';import{createRequire}from'node:module';
const R=createRequire(import.meta.url)('../game/gd-rules.js'),{gd}=R;
/* 写牌：点数 + 花色（s 黑桃 h 红桃 c 梅花 d 方块），x 小王 X 大王；同一张写两次就是两副牌里各一张 */
const C=s=>{const u={};return s.split(' ').filter(Boolean).map(t=>{let b;if(t==='x')b=52;else if(t==='X')b=53;else{const r={J:11,Q:12,K:13,A:14}[t.slice(0,-1)]||+t.slice(0,-1),n=r===2?15:r;b=(n-3)*4+'shcd'.indexOf(t.slice(-1))}const k=u[b]=(u[b]||0)+1;return b+(k-1)*54})};
const K=(s,lv=2)=>R.kinds(C(s),lv).map(k=>k.t+k.r+(k.z?'z'+k.z:'')).join('|');
test('牌型认得对（打 2）',()=>{for(const[s,e]of[['5s','one5'],['2s','one15'],['x','one16'],['5s 5c','two5'],['x x','two16'],['x X',''],['5s 6s',''],['7s 7c 7d','three7'],['x x X',''],
 ['7s 7c 7d 7h','bomb7z4'],['7s 7c 7d 7h 7s','bomb7z5'],['x x X X','jb99z100'],['7s 7c 7d 9s 9c','full7'],['7s 7c 7d x x','full7'],['7s 7c 9d 9s 9c','full9'],
 ['3s 4c 5d 6s 7c','run7'],['As 2c 3d 4s 5c','run5'],['10s Jc Qd Ks Ac','run14'],['Js Qc Kd As 2c',''],['3s 4s 5s 6s 7s','sf7z5.5'],['3s 4c 5d 6s 8c',''],
 ['3s 3c 4d 4s 5c 5d','tube5'],['As Ac 2d 2s 3c 3d','tube3'],['Qs Qc Kd Ks Ac Ad','tube14'],['Ks Kc Ad As 2c 2d',''],['3s 3c 3d 4s 4c 4d','plate4'],['As Ac Ad 2s 2c 2d','plate2'],['Ks Kc Kd As Ac Ad','plate14'],
 ['3s 3c 4d 4s 5c 5d 6s 6c',''],['3s 4c 5d 6s 7c 8d','']])assert.equal(K(s),e,s)});
test('逢人配：红桃级牌能当别的牌，单出还是级牌',()=>{assert.equal(K('2h'),'one15');assert.equal(K('2h 2h'),'two15');assert.equal(K('2h 9s'),'two9');assert.equal(K('2h 9s 9c'),'three9');assert.equal(K('2h 9s 9c 9d'),'bomb9z4');assert.equal(K('2h 2h 9s 9c 9d 9h'),'bomb9z6');
 assert.equal(K('2h x'),'');assert.equal(K('3s 4c 5d 6s 2h'),'run7|run6');assert.equal(K('3s 4s 5s 6s 2h'),'sf7z5.5|sf6z5.5');assert.equal(K('7s 7c 9d 9s 2h'),'full9|full7');assert.equal(K('5h 5h 9s',5),'three9');assert.equal(K('2h 9s',5),'')});
test('谁压得住谁',()=>{const k=(s,lv=2)=>R.kinds(C(s),lv)[0],B=(a,b)=>R.beats(k(a),k(b));
 assert.ok(B('2s','As'));assert.ok(B('x','2s'));assert.ok(!B('As','2s'));assert.ok(B('3s 3c 3d 3h','X X'));assert.ok(B('3s 3c 3d 3h 3s','As Ac Ad Ah'));assert.ok(B('3s 4s 5s 6s 7s','As Ac Ad Ah As'));assert.ok(B('3s 3c 3d 3h 3s 3c','10s Js Qs Ks As'));assert.ok(B('x x X X','3s 3c 3d 3h 3s 3c 3d 3h'));
 assert.ok(!B('3s 4c 5d 6s 7c','3s 3c'));assert.ok(B('4s 5c 6d 7s 8c','3s 4c 5d 6s 7c'));assert.ok(!B('As 2c 3d 4s 5c','3s 4c 5d 6s 7c'));assert.ok(B('2s 2c 2d 3s 3c','As Ac Ad Ks Kc'));assert.ok(!B('5s 5c','5d 5h'))});
test('电脑列出的每一手都合规矩；提示给的每一手都压得住',()=>{for(let z=0;z<300;z++){const lv=2+z%13,s=gd.fresh([lv,lv],null);s.lv=lv;const h=s.h[0],M=R.moves(h,lv,null);assert.ok(M.length>20);for(const m of M){assert.ok(R.fit(m.c,lv,null),JSON.stringify(m));assert.ok(m.c.every(x=>h.includes(x))&&new Set(m.c).size===m.c.length)}
 const l=R.moves(s.h[1],lv,null)[z%15].k;for(const a of gd.hints(h,lv,l))assert.ok(R.fit(a,lv,l))}});
test('四个电脑打 300 局：都能打完，108 张一张不少，名次、升级算得对',()=>{let ups=[0,0,0,0];for(let z=0;z<300;z++){let lvs=[2,2],prev=null;for(let d=0;d<3;d++){const s=gd.fresh(lvs,prev);let k=0;
  while(s.st!=='over'){assert.ok(++k<900,'打不完');if(s.st==='back'){const x=s.trib.g.find(q=>q.back===null);gd.auto(s,x.to)}else{assert.ok(s.h[s.turn].length>0);gd.auto(s,s.turn)}}
  const r=s.res;assert.deepEqual(r.order.slice().sort(),[0,1,2,3]);assert.equal(r.up,4-r.order.indexOf(R.mate(r.order[0])));assert.equal(s.lvs[r.team],Math.min(14,r.from+r.up));assert.equal(s.lvs[1-r.team],lvs[1-r.team]);ups[r.up]++;
  if(s.trib&&!s.trib.anti)for(const g of s.trib.g){assert.ok(g.back!==null);assert.ok(!R.wild(g.c,s.lv))}lvs=s.lvs;prev=r}}
 assert.ok(ups[1]&&ups[2]&&ups[3],'三种升级都该出现 '+ups)});
test('进贡：末游把最大的一张给头游，头游还一张 10 以下的，进贡的人先出；两张大王在手就抗贡',()=>{for(let z=0;z<200;z++){const s=gd.fresh([5,2],{order:[0,1,2,3]});assert.equal(s.lv,5);
  if(s.trib.anti){assert.equal(s.st,'play');assert.equal(s.turn,0);assert.equal(s.h[3].filter(x=>R.nat(x)===17).length,2);continue}
  assert.equal(s.st,'back');const g=s.trib.g[0];assert.equal(g.from,3);assert.equal(g.to,0);assert.equal(s.h[0].length,28);assert.equal(s.h[3].length,26);assert.ok(s.h[3].every(x=>R.wild(x,5)||R.power(x,5)<=R.power(g.c,5)));
  const hi=s.h[0].find(x=>R.power(x,5)>10);assert.throws(()=>gd.back(s,0,hi),e=>e.e==='back');assert.throws(()=>gd.back(s,1,s.h[1][0]),e=>e.e==='turn');gd.auto(s,0);assert.equal(s.st,'play');assert.equal(s.turn,3);assert.ok(s.h.every(h=>h.length===27))}
 let n=0;for(let z=0;z<200;z++){const s=gd.fresh([2,2],{order:[0,2,1,3]});if(s.trib.anti)continue;n++;assert.equal(s.trib.g.length,2);assert.deepEqual(s.trib.g.map(g=>g.to),[0,2]);assert.ok(R.power(s.trib.g[0].c,2)>=R.power(s.trib.g[1].c,2));gd.auto(s,0);assert.equal(s.st,'back');gd.auto(s,2);assert.equal(s.turn,s.trib.g[0].from)}assert.ok(n>100)});
test('接风：出完最后一手没人要，轮到队友出',()=>{const s=gd.fresh([2,2],null);s.h=[C('As'),C('3s 4s'),C('5s 6c'),C('7s 8c')];s.turn=0;s.last=null;gd.play(s,0,s.h[0].slice());assert.deepEqual(s.out,[0]);assert.equal(s.turn,1);gd.pass(s,1);gd.pass(s,2);assert.equal(s.turn,3);gd.pass(s,3);assert.equal(s.turn,2);assert.equal(s.last,null);assert.equal(s.wind,2)});
test('打到 A：要头游而且队友不是最后一名才算赢',()=>{const end=(order,lvs,dt)=>{const s=gd.fresh(lvs,null);s.dt=dt;s.lv=lvs[dt];s.out=order.slice(0,3);s.h=[[],[],[],[]];s.h[order[3]]=[0];gd.end(s);return s};
 assert.ok(end([0,2,1,3],[14,5],0).res.win);assert.ok(end([0,1,2,3],[14,5],0).res.win);assert.ok(!end([0,1,3,2],[14,5],0).res.win);assert.ok(!end([0,2,1,3],[13,5],0).res.win);assert.equal(end([0,2,1,3],[13,5],0).lvs[0],14);assert.ok(!end([1,3,0,2],[14,5],0).res.win)});
