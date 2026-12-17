"""你画我猜：一部手机真的用手指画好几笔、发链接，另一部手机点开来猜。python3 tests/draw_e2e.py"""
import functools,http.server,math,pathlib,re,sys,threading
from playwright.sync_api import sync_playwright
R=str(pathlib.Path(__file__).resolve().parent.parent);OUT=sys.argv[1] if len(sys.argv)>1 else None
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
S=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(H,directory=R));threading.Thread(target=S.serve_forever,daemon=True).start();U=f'http://127.0.0.1:{S.server_port}/game/'
bad=[]
def ok(c,m):
    print('  ' if c else '✗ ',m)
    if not c:bad.append(m)
with sync_playwright() as p:
    try:b=p.chromium.launch(channel='chrome')
    except Exception:b=p.chromium.launch()
    for lang in('zh','en'):
        def phone(size=(390,720)):
            x=b.new_context(viewport={'width':size[0],'height':size[1]},has_touch=True,is_mobile=True,device_scale_factor=2,locale='zh-CN' if lang=='zh' else 'en-US')
            x.route(re.compile(r'^https://'),lambda r:r.abort());x.add_init_script("window.CP='';Object.defineProperty(navigator,'clipboard',{value:{writeText:t=>{window.CP=t;return Promise.resolve()}}})")
            g=x.new_page();g.on('pageerror',lambda e:bad.append(f'{lang} 报错 {e}'));return g
        for size in((390,720),(360,600)):
            g=phone(size);g.goto(U);g.locator('[data-id=draw]').tap();g.wait_for_selector('.dw canvas');d=g.context.new_cdp_session(g);r=g.locator('.dw canvas').bounding_box()
            def arc(x,y,q,a,z,n=40):
                f=lambda i:{'x':r['x']+r['width']*(x+q*math.cos(a+(z-a)*i/n)),'y':r['y']+r['height']*(y+q*math.sin(a+(z-a)*i/n))}
                d.send('Input.dispatchTouchEvent',{'type':'touchStart','touchPoints':[f(0)]})
                for i in range(1,n+1):d.send('Input.dispatchTouchEvent',{'type':'touchMove','touchPoints':[f(i)]})
                d.send('Input.dispatchTouchEvent',{'type':'touchEnd','touchPoints':[]})
            for a in((.5,.5,.34,0,6.28),(.38,.42,.05,0,6.28),(.62,.42,.05,0,6.28),(.5,.52,.18,.3,2.8)):arc(*a)
            g.wait_for_timeout(350)
            D=g.evaluate("JSON.parse(localStorage.getItem('amber_game_draw'))");ok(len(D['S'])==4 and all(len(s['p'])>15 for s in D['S']),f'{lang} {size} 抬手四次，四笔都在，而且是连着的线')
            ok(g.evaluate("(()=>{const e=document.querySelector('#dom');return e.scrollWidth<=e.clientWidth&&e.scrollHeight<=e.clientHeight+1})()"),f'{lang} {size} 一屏放得下')
        if OUT:g0=g;g.screenshot(path=f'{OUT}/draw-{lang}.png')
        g.locator('#go').tap();g.wait_for_timeout(400);t=g.evaluate('CP');m=re.search(r'https://amber319\.com/game/(#draw\.\S+)$',t);ok(bool(m),f'{lang} 复制出来的是链接，长 {len(t)}')
        w=g.evaluate(f"Game.games.draw.test.WORDS[{D['w']}]");ok(w['z'] not in t and w['e'] not in t.split('http')[0].split(),f'{lang} 消息里没有答案')
        h=phone();h.goto(U+m[1]);h.wait_for_selector('#in');ok(w['z'] not in h.inner_text('#game') ,f'{lang} 猜的人看不到答案');h.wait_for_timeout(600);a=h.evaluate("document.querySelector('.dw canvas').toDataURL().length");h.wait_for_timeout(6500);z=h.evaluate("document.querySelector('.dw canvas').toDataURL().length");ok(z>a,f'{lang} 一笔一笔画出来')
        if OUT:h.screenshot(path=f'{OUT}/guess-{lang}.png')
        h.locator('#f button').tap();h.fill('#in','zzzz');h.locator('#f button').tap();h.fill('#in','yyyy');h.locator('#f button').tap();ok(('是' if lang=='zh' else 'it’s') in h.inner_text('#ms'),f'{lang} 猜错两次给类别：'+h.inner_text('#ms'))
        h.fill('#in',w['z'] if lang=='zh' else w['e'].upper());h.locator('#f button').tap();ok('3' in h.inner_text('#ms'),f'{lang} 第三次猜中：'+h.inner_text('#ms'))
        if OUT:h.screenshot(path=f'{OUT}/hit-{lang}.png')
        h.locator('#tl').tap();h.wait_for_timeout(200);ok(w['z' if lang=='zh' else 'e'] in h.evaluate('CP'),f'{lang} 告诉朋友');h.locator('#bk').tap();h.wait_for_selector('#go');ok(True,f'{lang} 画一幅回去')
        h.goto('about:blank');h.goto(U+'#draw.abrokenlinkxx');h.wait_for_selector('#me');ok(True,f'{lang} 坏链接有说明')
    # 每个词都能来回；复杂的画也装得进链接
    r=g.evaluate("""()=>{const{pack,unpack,check,WORDS}=Game.games.draw.test,M=(n,m)=>[...Array(n)].map((_,k)=>({c:k%4,p:[...Array(m)].map((_,i)=>[120+(30+k%9*8)*Math.cos(i*.06+k),120+(30+k%7*10)*Math.sin(i*.06+k*2)])})),S=M(45,50);let e=[];
     WORDS.forEach((w,i)=>{const u=unpack(pack(i,[{c:1,p:[[3,4],[230,239],[0,0]]}]));if(!u||u.w!==w||u.S[0].p[u.S[0].p.length-1].join()!=='0,0')e.push(w.z);for(const x of[w.z,w.e,...w.o])if(check(w,x)!=='hit')e.push(x)});const s=pack(5,S),u=unpack(s);return{e,big:pack(5,M(300,120)),n:s.length,ok:!!u&&u.S.length===45,cat:check(WORDS[23],'a cat'),no:check(WORDS[23],'catfish')}}""")
    ok(not r['e'],f"词库全部来回一致 {r['e'][:5]}");ok(r['ok'] and r['n']<3900,f"45 笔的画装得下，链接 {r['n']} 字");ok(r['big']=='','满到装不下时不给坏链接');ok(r['cat']=='hit' and r['no']=='no','a cat 算对，catfish 不算')
    b.close()
print('全部通过' if not bad else f'{len(bad)} 个没过：{bad}');sys.exit(bool(bad))
