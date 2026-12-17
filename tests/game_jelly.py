#!/usr/bin/env python3
"""海月 · 真实浏览器（手机宽度，中英文）：新手引导、真的用手指合成、瓶子满了续一次命、再满才算完、发给朋友、难度和物理。改了 game/jelly.js 必跑。  python3 tests/game_jelly.py [截图目录]"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
ST = "Game.games.jelly.test.state()"
BOT = """({B,cur})=>{const K=Game.games.jelly.test.KIND;let best=50,bs=-1e9;const r=K[cur].r;for(let x=r;x<=100-r;x+=2){let y=112-r,hit=null;for(const b of B){const d=Math.abs(b.x-x),m=r+b.r;if(d<m){const q=b.y-Math.sqrt(m*m-d*d);if(q<y){y=q;hit=b}}}let s=y*.6;if(hit)s+=hit.k===cur?90:hit.k===cur+1?14:-Math.abs(hit.k-cur)*4;if(s>bs){bs=s;best=x}}return best}"""
def shot(pg, n):
    if OUT: pg.screenshot(path=str(OUT / f"jelly-{n}.png"))
def drag(pg, u, frm=None):   # 按住、拖到瓶子里 u（0-100）的位置、松手
    s = pg.evaluate(ST); c = pg.locator("#stage canvas").bounding_box(); y = c["y"] + c["height"] * .6; x = c["x"] + s["X"] + u * s["S"]
    pg.mouse.move(c["x"] + c["width"] / 2 if frm is None else frm, y); pg.mouse.down(); pg.mouse.move(x, y, steps=4); pg.mouse.up()
FULL = "()=>{const L=[];for(let y=100;y>-8;y-=13)for(let x=8;x<100;x+=14)L.push([(Math.round(x/14)+Math.round(y/13)*2)%5,x,y]);Game.cur.test.put(L)}"
PILE = "()=>Game.cur.test.put([[10,28,84],[9,75,87],[8,24,36],[7,62,44],[6,86,12],[5,52,12],[4,30,3],[3,66,-9],[4,12,0]])"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size in (("zh", (390, 664)), ("en", (360, 560)), ("zh", (1280, 800))):
        tag = f"{lang}-{size[0]}"; print(tag); cx = br.new_context(viewport={"width": size[0], "height": size[1]}, device_scale_factor=2 if size[0] < 800 else 1); pg = cx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}}")
        pg.goto(B + "/game/", wait_until="load"); ok(pg.locator("[data-id=jelly] img").evaluate("async i=>{i.loading='eager';await i.decode().catch(()=>0);return i.naturalWidth>0}"), "列表里有封面")
        pg.click("[data-id=jelly]"); pg.wait_for_selector("#go"); pg.wait_for_timeout(500); shot(pg, tag + "-ready")
        q = pg.locator("#go").bounding_box(); t = pg.locator(".sheet").bounding_box(); ok(q["y"] + q["height"] <= size[1] and t["y"] > 100, "开始按钮在屏幕里，画面没被盖光")
        pg.click("#go"); pg.wait_for_timeout(250); s = pg.evaluate(ST); ok(s["tut"] == 1 and s["cur"] == 0 and s["next"] == 0, "第一次来：先教，头两只一样"); ok(s["Y"] + 112 * s["S"] < pg.locator("#stage").bounding_box()["height"], "整个瓶子都在屏幕里"); shot(pg, tag + "-tut1")
        drag(pg, 30); pg.wait_for_timeout(1300); s = pg.evaluate(ST); ok(len(s["B"]) == 1 and abs(s["B"][0]["x"] - 30) < 2 and s["tut"] == 2, "拖到哪儿就落在哪儿"); shot(pg, tag + "-tut2")
        drag(pg, 30); pg.wait_for_timeout(1300); s = pg.evaluate(ST); ok(len(s["B"]) == 1 and s["B"][0]["k"] == 1 and s["tut"] == 0 and s["score"] > 0, "两只一样的合成了更大的一只，引导结束"); shot(pg, tag + "-merge")
        n = len(s["B"]); drag(pg, 10); drag(pg, 90); pg.wait_for_timeout(900); ok(pg.evaluate(ST)["cool"] <= .5 and pg.evaluate("Game.cur.test.state().B.reduce((a,b)=>a+1,0)") >= n + 1, "手快连放两只，第二只不会被吞")
        pg.keyboard.press("ArrowRight"); n = len(pg.evaluate(ST)["B"]); pg.wait_for_timeout(500); pg.keyboard.press("Space"); pg.wait_for_timeout(100); ok(len(pg.evaluate(ST)["B"]) == n + 1, "键盘也能玩")
        pg.evaluate(PILE); pg.evaluate("Game.cur.test.force(4,3)"); pg.wait_for_timeout(900); shot(pg, tag + "-pile")
        pg.evaluate(FULL); pg.evaluate("()=>{window.__f=setInterval(()=>{const s=Game.cur.test.state();if(!s.ended&&Game.state==='play'&&!s.B.some(b=>b.y-b.r<-1)){const L=s.B.map(b=>[b.k,b.x,b.y]);L.push([3,50,-6],[4,20,-8],[2,80,-7]);Game.cur.test.put(L)}},1100)}")
        pg.wait_for_selector("#retry", timeout=30000); pg.evaluate("clearInterval(__f)"); pg.wait_for_timeout(450); shot(pg, tag + "-full"); a = pg.evaluate(ST); ok(not a["used"], "瓶子满了，先给一次机会：" + pg.inner_text(".sheet h2"))
        pg.click("#retry"); pg.wait_for_timeout(300); b = pg.evaluate(ST); ok(b["used"] and not b["ended"] and len(b["B"]) < len(a["B"]) and b["score"] >= a["score"], f"小水母游走了（{len(a['B'])} → {len(b['B'])}），分数还在"); shot(pg, tag + "-more")
        pg.evaluate("()=>{window.__f=setInterval(()=>{const s=Game.cur.test.state();if(!s.ended&&Game.state==='play')Game.cur.test.put([...s.B.map(b=>[b.k,b.x,b.y]).slice(0,60),[0,10+Math.random()*80,-2],[3,50,-3]])},1000)}")
        pg.evaluate(FULL); pg.wait_for_selector("#again", timeout=40000); pg.evaluate("clearInterval(__f)"); pg.wait_for_timeout(400); ok(not pg.locator("#retry").count() and pg.locator("#duel").count() == 1, "再满就结束，可以发给朋友比"); shot(pg, tag + "-over")
        pg.click("#again"); pg.wait_for_timeout(200); s = pg.evaluate(ST); ok(s["score"] == 0 and not s["B"] and s["tut"] == 0 and not s["used"], "再来一局：清空，不再重复教")
        pg.goto(B + "/game/#jelly-500-2s_5k"); pg.wait_for_selector("#go"); ok("500" in pg.inner_text(".sheet h2"), "朋友的链接打得开：" + pg.inner_text(".sheet h2")); pg.click("#go"); pg.wait_for_timeout(300); ok(pg.locator("#vs").is_visible(), "和朋友的进度条")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), "不横向滚动"); ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); cx.close()
    pg = br.new_page(); pg.goto(B + "/game/#jelly"); pg.wait_for_selector("#go")
    r = pg.evaluate("([a,n])=>{const f=eval(a),t=Game.cur.test,m=[],q=[];for(let i=0;i<n;i++){m.push(t.sim(f));q.push(t.sim(()=>Math.random()*100))}return{m,q}}", [BOT, 60]); md = lambda L: sorted(L)[len(L) // 2]
    gm, gq = md([x["score"] for x in r["m"]]), md([x["score"] for x in r["q"]]); ok(gm > gq * 1.7, f"用心放比乱放高得多（中位数 {gm} 比 {gq}）"); tops = [x["top"] for x in r["m"]]; ok(max(tops) >= 9 and min(tops) >= 5, f"难度：60 局最大合到第 {sorted(x+1 for x in tops)[0]}-{max(tops)+1} 种"); ok(not any(x["bad"] for x in r["m"] + r["q"]), "120 局里没有水母穿出瓶子")
    pg.click("#go"); pg.evaluate("()=>{const L=[];for(let i=0;i<46;i++)L.push([[0,2,4,1,3][i%5],8+(i%7)*14,104-Math.floor(i/7)*15]);Game.cur.test.put(L)}")
    ms = pg.evaluate("()=>{const v=document.createElement('canvas');v.width=780;v.height=1140;const c=v.getContext('2d');c.scale(2,2);const t=performance.now();for(let i=0;i<60;i++){Game.cur.update(1/60);Game.cur.draw(c,390,570)}c.getImageData(0,0,1,1);return(performance.now()-t)/60}"); ok(ms < 16, f"满瓶时一帧 {ms:.1f} 毫秒（没有显卡的电脑上量的）")
    br.close()
srv.shutdown(); print("\n海月：" + ("全部通过" if not bad else f"{len(bad)} 项没过：" + "；".join(bad))); sys.exit(1 if bad else 0)
