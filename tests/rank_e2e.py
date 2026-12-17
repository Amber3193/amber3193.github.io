#!/usr/bin/env python3
"""朋友榜、一笔画圆、谁最懂我：几个人几部手机真的玩一遍（中转站在本机跑，不碰线上数据）。
跑：python3 tests/rank_e2e.py   截图在 /tmp/rank-shots"""
import json,re,sys,subprocess,urllib.request,math,time
from playwright.sync_api import sync_playwright
B='http://127.0.0.1:8112';API='https://amber319-rank.netlify.app/r';bad=[]
def ck(a,m):
    print('  ok ' if a else '  ✗ ',m); 
    if not a: bad.append(m)
import os,pathlib
R=pathlib.Path(__file__).resolve().parent.parent;OUT=pathlib.Path(os.environ.get('OUT','/tmp/rank-shots'));OUT.mkdir(parents=True,exist_ok=True)
D=pathlib.Path('/tmp/rank-relay-src');D.mkdir(exist_ok=True)   # 中转站的代码在 rank-relay 分支，取出来在本机跑
subprocess.run(f'git -C {R} fetch -q origin rank-relay && git -C {R} archive FETCH_HEAD | tar x -C {D}',shell=True,check=True)
web=subprocess.Popen([sys.executable,'-m','http.server','8112','-d',str(R)],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
srv=subprocess.Popen(['node',str(D/'dev.mjs'),'8141'])
time.sleep(.6)
down={'x':False}
def relay(r):
    if down['x']: return r.abort()
    q=urllib.request.Request('http://127.0.0.1:8141/',data=r.request.post_data_buffer,headers={'origin':'https://amber319.com','content-type':'text/plain'})
    b=urllib.request.urlopen(q).read(); r.fulfill(status=200,body=b,headers={'access-control-allow-origin':'*','content-type':'application/json'})
errs=[]
with sync_playwright() as p:
    br=p.chromium.launch(channel='chrome')
    def dev(lang='zh-CN',w=390,h=844,mobile=True):
        c=br.new_context(viewport={'width':w,'height':h},device_scale_factor=1.5,locale=lang,has_touch=mobile,is_mobile=mobile,permissions=['clipboard-read','clipboard-write'])
        c.route('**/*',lambda r:r.continue_() if '127.0.0.1' in r.request.url else r.abort()); c.route(API,relay)
        g=c.new_page(); g.on('pageerror',lambda e:errs.append(str(e))); g.on('console',lambda m:errs.append(m.text) if m.type=='error' and 'ERR_FAILED' not in m.text else None); return g
    def circ(g,wob=0,a1=1.0,cx=195,cy=330,r=120,n=90):
        pts=[(cx+(r*(1+wob*math.sin(3*t)))*math.cos(t),cy+(r*(1+wob*math.sin(3*t)))*math.sin(t)) for t in [i/n*2*math.pi*a1 for i in range(n+1)]]
        g.mouse.move(*pts[0]);g.mouse.down();[g.mouse.move(*q) for q in pts];g.mouse.up()
    shot=lambda g,n,full=False:g.screenshot(path=str(OUT/f'{n}.png'),full_page=full)
    # 1. 一个人先玩，再开榜
    a=dev();a.goto(B+'/game/');a.wait_for_timeout(500);shot(a,'1home');a.locator('[data-id=circle]').click();a.wait_for_timeout(1700);shot(a,'2ready');a.locator('#go').click();a.wait_for_timeout(200)
    circ(a,a1=.6);a.wait_for_timeout(200);ck('合上' in a.inner_text('#hud'),'没画完会提示再来，不结束');circ(a,.03);a.wait_for_timeout(700);shot(a,'3reveal');a.wait_for_selector('.sheet #again');a.wait_for_timeout(900);shot(a,'4over')
    ck(a.locator('#duel').count()==0,'有朋友榜时不再出现第二个分享按钮');s0=float(a.inner_text('.sheet .big').replace('分',''));ck(85<s0<95,f'分数 {s0}')
    a.locator('.rk .btn').click();a.locator('.rkf input').fill('小林');a.wait_for_timeout(300);shot(a,'5name');a.locator('.rkf .btn').click();a.wait_for_timeout(1500);link=a.evaluate('navigator.clipboard.readText()');print(link);ck(re.search(r'#circle\.[2-9a-z]{8}$',link) is not None,'复制出来的是短链接');shot(a,'6board');ck('小林的朋友榜' in a.inner_text('.rk'),'榜名');ck(a.url.split('#')[1]==link.split('#')[1],'地址栏也带榜号，用微信右上角转发也行')
    u=B+'/game/#'+link.split('#')[1]
    # 2. 朋友点开
    f=dev();f.goto(u);f.wait_for_timeout(900);shot(f,'7friend');ck('小林的朋友榜' in f.inner_text('.sheet') and '小林' in f.inner_text('.rkl'),'朋友一打开就看到榜');f.locator('#go').click();f.wait_for_timeout(150);circ(f,.005);f.wait_for_selector('.sheet .rkf');f.locator('.rkf input').fill('阿哲');f.locator('.rkf .btn').click();f.wait_for_selector('.rkl .me');t=f.inner_text('.rk');print(t.replace('\n',' | '));ck(f.locator('.rkl li').count()==2 and '阿哲' in f.locator('.rkl li').first.inner_text(),'朋友上榜排第一');f.wait_for_timeout(500);shot(f,'8friendover')
    # 再来一局自动上榜；被超过的人看到差多少
    a.locator('#again').click();a.wait_for_timeout(200);circ(a,.02);a.wait_for_selector('.sheet .rkl');a.wait_for_timeout(700);t=a.inner_text('.rk');ck('追上阿哲' in t,'差多少写清楚');print(t.replace('\n',' | '));shot(a,'9chase')
    for _ in range(2): a.locator('#again').click();a.wait_for_timeout(200);circ(a,.012);a.wait_for_selector('.sheet .rkl');a.wait_for_timeout(300)
    t=a.inner_text('.rk');ck('进步最大' in t,'称号出现')
    # 存图
    a.locator('#keep').click();a.wait_for_timeout(400);shot(a,'10card');a.locator('.ov .btn').click()
    # 很多人
    code=link.split('.')[-1]
    def post(x): return json.loads(urllib.request.urlopen(urllib.request.Request('http://127.0.0.1:8141/',data=json.dumps(x).encode(),headers={'origin':'x'})).read())
    for i in range(12): post({'a':'add','r':code,'g':'circle','id':'fake-player-000000%02d'%i,'n':['大鱼','Momo','很长很长的昵称呀','七七','老周','Kai','安安','小陈','豆豆','木木','Leo','阿May'][i],'s':990-i*37})
    a.locator('#again').click();a.wait_for_timeout(200);circ(a,.03);a.wait_for_selector('.sheet .rkl');a.wait_for_timeout(700);shot(a,'11many');ck(a.locator('.rkl li:not(.rkd)').count()<=6,'人多时只显示前三和自己附近');a.get_by_text('看全部').click();ck(a.locator('.rkl li').count()==14,'能展开全部');a.wait_for_timeout(200);shot(a,'12all');sh=a.evaluate("(()=>{const s=document.querySelector('.sheet');return[s.scrollHeight>s.clientHeight,s.getBoundingClientRect().top>=0]})()");print(sh)
    # 叠高：同一张榜
    a.goto(u.replace('circle.','stack.'));a.wait_for_timeout(700);ck('这周还没有人上榜' in a.inner_text('.sheet'),'叠高用同一群人，成绩分开');a.locator('#go').click();a.wait_for_timeout(300)
    for _ in range(4):
        a.evaluate("new Promise(r=>{const f=()=>{const s=Game.cur.test.state();if(s.off!==null&&Math.abs(s.off)<5){Game.cur.down(0,0);r()}else requestAnimationFrame(f)};f()})")
    a.wait_for_timeout(150);a.evaluate("new Promise(r=>{const f=()=>{const s=Game.cur.test.state();if(Math.abs(s.off)>110){Game.cur.down(0,0);r()}else requestAnimationFrame(f)};f()})");a.wait_for_selector('.sheet .rkl');a.wait_for_timeout(600);t=a.inner_text('.rk');print(t.replace('\n',' | '));ck('层' in t and '小林' in t,'叠高自动上榜');shot(a,'13stack')
    # 旧的一对一链接还能用
    a.goto(B+'/game/#stack-7-1_3');a.reload();a.wait_for_timeout(500);ck('朋友拿了 7' in a.inner_text('.sheet') and a.locator('.rk').count()==0,'以前发出去的一对一链接照常')
    # 断网
    down['x']=True;f.locator('#again').click();f.wait_for_timeout(200);circ(f,.01);f.wait_for_selector('.sheet .rkt');t=f.inner_text('.rk');ck('连不上' in t,'断网时说清楚，游戏照常');f.wait_for_timeout(500);shot(f,'14down');down['x']=False;f.get_by_text('再试一次').click();f.wait_for_selector('.rkl .me');ck(True,'恢复后再点就上榜')
    f.get_by_text('退出这张榜').click();f.get_by_text('再点一次').click();f.wait_for_timeout(500);ck('已经退出' in f.inner_text('.rk'),'能退出');ck(not any(r['n']=='阿哲' for r in post({'a':'top','r':code,'g':'circle','id':'fake-player-00000000'})['rows']),'退出后成绩真的删掉')
    # 画到一半手掌碰到屏幕：不打断
    h=dev();h.goto(B+'/game/#circle');h.wait_for_timeout(400);h.locator('#go').click();h.wait_for_timeout(200);cd=h.context.new_cdp_session(h);pt=lambda i:{'x':195+110*math.cos(i/60*6.2832),'y':330+110*math.sin(i/60*6.2832),'id':0};tt=lambda t,q:cd.send('Input.dispatchTouchEvent',{'type':t,'touchPoints':q})
    tt('touchStart',[pt(0)])
    for i in range(1,61):
        if i==20: tt('touchStart',[pt(i),{'x':40,'y':600,'id':1}]);tt('touchMove',[pt(i),{'x':48,'y':596,'id':1}])
        tt('touchMove',[pt(i)])
    tt('touchEnd',[]);ck(h.evaluate("(Game.cur.test.state().res||{}).s")>90,'手掌碰到屏幕不会打断')
    # 不让自动复制（有些微信环境）：链接摆在按钮下面，按钮不变形
    h.evaluate("Object.defineProperty(navigator,'clipboard',{value:undefined});document.execCommand=()=>false");h.locator('.rk .btn').click();h.locator('.rkf input').fill('小林');h.locator('.rkf .btn').click();h.wait_for_selector('.rkl .me');w0=h.locator('.rk .row .btn').bounding_box()['width'];h.locator('.rk .row .btn').click();h.wait_for_selector('.rkc');ck(h.locator('.rk .row .btn').bounding_box()['width']==w0 and '#circle.' in h.locator('.rkc').input_value(),'不能自动复制时，链接摆在按钮下面');shot(h,'18copy')
    # 英文、小屏、电脑
    e=dev('en-US',360,640);e.goto(u);e.wait_for_timeout(1200);shot(e,'15en');e.locator('#go').click();e.wait_for_timeout(150);circ(e,.06,cx=180,cy=280,r=100);e.wait_for_selector('.rkf');e.locator('.rkf input').fill('Tom');e.locator('.rkf .btn').click();e.wait_for_selector('.rkl .me');e.wait_for_timeout(600);shot(e,'16enover');ck(not re.search('[\u4e00-\u9fff]',re.sub('小林|大鱼|很长很长的昵称呀|七七|老周|安安|小陈|豆豆|木木|阿May','',e.inner_text('.sheet'))),'英文版没有漏中文')
    w=dev('zh-CN',1280,800,False);w.goto(u);w.wait_for_timeout(900);shot(w,'17wide')
    # 谁最懂我
    k=dev();k.goto(B+'/know/');k.wait_for_timeout(500);shot(k,'20know',True);k.locator('.rkf input').fill('小林');k.locator('.rkf .btn').click();q0=k.inner_text('.qq');k.get_by_text('换一题').click();ck(k.inner_text('.qq')!=q0,'换一题');shot(k,'21q');mine=[]
    for i in range(10):
        if i==4: k.get_by_text('← 上一题').click();k.wait_for_timeout(50);k.locator('.oo button').nth(mine[3]).click();k.wait_for_timeout(250)
        mine.append(i%4);k.locator('.oo button').nth(i%4).click();k.wait_for_timeout(260)
    k.wait_for_selector('.lk');k.wait_for_timeout(500);shot(k,'22made',True);k.get_by_text('复制链接').click();k.wait_for_timeout(200);kl=k.evaluate('navigator.clipboard.readText()');print(kl);ck(k.evaluate("KnowTest.read(location.hash).as.join()")==','.join(map(str,mine)),'链接里的答案和选的一致')
    ku=B+'/know/#'+kl.split('#')[1]
    ck(k.evaluate("(()=>{for(let i=0;i<3000;i++){const c=Rank.code(),q=[],a=[];while(q.length<10){const x=Math.floor(Math.random()*32);q.includes(x)||q.push(x)}for(let j=0;j<10;j++)a.push(Math.floor(Math.random()*4));const s=KnowTest.pack(c,q,a),r=KnowTest.read('#'+c+s);if(s.length!==17||!r||r.qs.join()!==q.join()||r.as.join()!==a.join())return false}return true})()"),'3000 份随机题目：写进链接再读出来都一样')
    def play(g,right,name):
        g.goto(ku);g.wait_for_timeout(600);g.locator('.rkf input').fill(name);g.locator('.rkf .btn').click()
        for i in range(10):
            g.locator('.oo button').nth(mine[i] if i<right else (mine[i]+1)%4).click();g.wait_for_timeout(40)
            if i in(0,9) and name=='阿哲': g.wait_for_timeout(300);shot(g,f'23play{i}')
            g.locator('.two2 .pri').click();g.wait_for_timeout(40)
        g.wait_for_selector('.rkl .me');g.wait_for_timeout(500)
    m=dev();m.goto(ku);m.wait_for_timeout(700);shot(m,'24meet',True);ck('你有多懂小林' in m.inner_text('h1'),'朋友看到是谁的题');play(m,7,'阿哲');shot(m,'25end',True);ck(m.inner_text('.sc').startswith('7'),'猜对 7 题');ck(m.locator('.miss li').count()==3,'列出没猜中的 3 题')
    n=dev('en-US');play(n,9,'Momo');shot(n,'26enend',True);tx=n.inner_text('#app').replace('小林','').replace('阿哲','');ck(not re.search('[\u4e00-\u9fff]',tx),'英文结果页没有漏中文')
    m.reload();m.wait_for_timeout(800);ck(m.inner_text('.sc').startswith('7') and '第一次' not in m.inner_text('#app'),'重新打开还是第一次的成绩，不能重猜');ck('Momo' in m.locator('.rkl li').first.inner_text(),'排名会更新')
    k.get_by_text('刷新排名').click();k.wait_for_timeout(500);ck(k.locator('.rkl li').count()==2,'出题人看到两个人');k.wait_for_timeout(200);shot(k,'27owner',True)
    x=dev();x.goto(ku[:-3]);x.wait_for_timeout(400);ck('不完整' in x.inner_text('#app'),'链接断了会说清楚')
    down['x']=True;y=dev();y.goto(ku);y.wait_for_timeout(500);ck('照常猜' in y.inner_text('#app'),'榜连不上也能猜');down['x']=False
    ck(k.evaluate("[...document.querySelectorAll('iframe')].length")==1 and not k.evaluate("[...document.scripts].some(s=>/hm\\.baidu/.test(s.src))"),'统计关在沙盒里，读不到答案')
    for g in (k,m): ck(g.evaluate('document.documentElement.scrollWidth<=innerWidth'),'没有横向滚动')
    ck(not errs,f'没有脚本错误 {errs[:4]}')
    br.close()
srv.kill();web.kill();print('\n没过：',bad if bad else '无');sys.exit(bool(bad))
