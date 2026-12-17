"""倒水分类、箭头解谜：第一次来的人只照着提示点，也能玩下去；点了哪里都有反应。
先在仓库根目录跑 python3 -m http.server 8765，再 python3 tests/puzzle_e2e.py [截图目录]"""
from playwright.sync_api import sync_playwright
import sys
B='http://localhost:8765/game/';OUT=sys.argv[1] if len(sys.argv)>1 else '';errs=[];N=[0]
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome',args=['--no-sandbox'])
    def ctx(loc,w,h):
        cx=b.new_context(viewport={'width':w,'height':h},locale=loc,has_touch=True,is_mobile=True,device_scale_factor=1.5);cx.route('**/*googleapis*/**',lambda r:r.abort());g=cx.new_page();g.on('pageerror',lambda e:errs.append(str(e)));return g
    def shot(g):
        if OUT:g.screenshot(path=f'{OUT}/z{N[0]}.png');N[0]+=1
    W=lambda g:g.evaluate("(()=>{const s=Game.games.pour.test.state();return{...s,g:Game.games.pour.test.guide(),say:Game.games.pour.test.say()}})()")
    def tap(g,i):
        q=g.evaluate("i=>{const s=Game.games.pour.test.state(),r=document.querySelector('#stage canvas').getBoundingClientRect();return[r.left+s.pos[i][0],r.top+s.pos[i][1]]}",i);g.mouse.click(*q)
    def idle(g):g.wait_for_function("!Game.games.pour.test.state().anim")
    def go(g,k,lv=None):
        g.goto(B+'#'+k)
        if lv:g.evaluate("([k,n])=>localStorage.setItem('amber_game_'+k+'_lv',n)",[k,lv])
        g.reload();g.wait_for_selector('#go');g.click('#go');g.wait_for_timeout(350)
    def card(g):
        if g.locator('#ok').count():shot(g);g.click('#ok');g.wait_for_timeout(150);return 1
        return 0
    def atap(g,js):
        q=g.evaluate("f=>{const t=Game.games.arrow.test,s=t.state(),a=s.A.find(eval(f)),r=document.querySelector('#stage canvas').getBoundingClientRect();if(!a)return null;const[x,y]=a.p[0];return[r.left+s.ox+(x+.5)*s.cs,r.top+s.oy+(y+.5)*s.cs]}",js);q and g.mouse.click(*q);return q
    for loc,w,h in(('zh-CN',390,700),('en-US',320,568)):
        g=ctx(loc,w,h)
        # 旧进度：从第 5 关拉回第 1 关教学
        g.goto(B+'#pour');g.evaluate("localStorage.setItem('amber_game_pour_ver','');localStorage.setItem('amber_game_pour_lv','5')");go(g,'pour');assert W(g)['lv']==1
        s=W(g);assert s['g'] and s['limit']==0;shot(g);n=0
        while not W(g)['done']:
            s=W(g);assert s['g'],'第 1 关没有提示了';tap(g,s['g'][0]);n==0 and(g.wait_for_timeout(250),shot(g));tap(g,s['g'][1]);g.wait_for_timeout(30);idle(g);n+=1;assert n<20
        g.wait_for_selector('#nx');g.click('#nx');g.wait_for_timeout(350);assert card(g)==1
        # 第 2 关：每一种点法都有话说
        s=W(g);e=[i for i,x in enumerate(s['B']) if not x][0];tap(g,e);g.wait_for_timeout(60);a=W(g)['say'];assert a;f=[i for i,x in enumerate(s['B']) if x];tap(g,f[0]);tap(g,f[1]);g.wait_for_timeout(80);c=W(g)['say'];assert c or W(g)['anim'];shot(g);print(loc,'点空瓶：',a,'｜倒不进：',c)
        # 第 3 关：点第一下之前不走表；时间走完也不会输
        go(g,'pour',3);l0=W(g)['left'];g.wait_for_timeout(700);assert W(g)['left']==l0;g.evaluate("Game.games.pour.test.time(.1)");g.wait_for_timeout(900);assert not W(g)['done'] and not g.locator('.sheet').count()
        g.click('[data-t=tip]');s=W(g);assert s['g'];shot(g)
        # 第 6、11 关：新规则先讲清楚，讲过一次不再讲
        for lv in(6,11):go(g,'pour',lv);assert card(g)==1,lv;shot(g);go(g,'pour',lv);assert card(g)==0
        # 第 10 关起会输；把每一关照提示走到底
        go(g,'pour',10);g.evaluate("Game.games.pour.test.time(.1)");g.wait_for_selector('#mo2')
        for lv in(5,8,12,15):
            go(g,'pour',lv);n=0
            while not W(g)['done']:
                m=g.evaluate("(()=>{const t=Game.games.pour.test,s=t.state(),w=t.solve(s.B,s.L,60000);return w&&w[0]})()");tap(g,m[0]);tap(g,m[1]);g.wait_for_timeout(20);idle(g);n+=1;assert n<120
            g.wait_for_selector('#nx')
        # 箭头
        g.goto(B+'#arrow');g.evaluate("localStorage.setItem('amber_game_arrow_ver','');localStorage.setItem('amber_game_arrow_lv','4')");go(g,'arrow');S=lambda:g.evaluate("Game.games.arrow.test.state()");assert S()['lv']==1;shot(g);n=0
        while not S()['done']:assert atap(g,'t.free');g.wait_for_timeout(60);n+=1;assert n<60
        g.wait_for_selector('#nx');g.click('#nx');g.wait_for_timeout(350);assert card(g)==1;atap(g,'a=>!t.free(a)');g.wait_for_timeout(200);assert S()['life']==2;shot(g)
        go(g,'arrow',8);assert card(g)==1;shot(g)
        for lv in(5,10,15):
            go(g,'arrow',lv);n=0
            while not S()['done']:assert atap(g,'t.free');g.wait_for_timeout(40);n+=1;assert n<90
            g.wait_for_selector('#nx')
        if loc[:2]=='en':assert not g.evaluate("/[\\u4e00-\\u9fff]/.test(document.body.innerText)")
        print(loc,w,'ok')
    b.close()
assert not errs,errs;print('ALL OK')
