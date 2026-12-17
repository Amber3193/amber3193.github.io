#!/usr/bin/env python3
"""跑得快 · 真实浏览器（手机宽度，中英文）：从列表进去，和电脑打完两局，能压就得压，牌不出屏，页面不报错。  python3 tests/game_pdk.py [截图目录]"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
FAST = "(()=>{const o=window.setTimeout;window.setTimeout=(f,t,...a)=>o(f,window.__fast?Math.min(t||0,30):t,...a)})()"
ST = "(()=>{const S=Game.cur.test.state();if(!S)return null;const s=S.s;return{st:s.st,turn:s.turn,n:s.h.map(h=>h.length),res:s.res,dl:S.dl,me:Game.pals.W.get('me'),total:s.h.flat().length}})()"
FIT = "()=>{const r=document.documentElement;if(r.scrollWidth>innerWidth+1)return'页面横向滚动了';for(const b of document.querySelectorAll('#hd .cd, .acts button, .fan .cd')){const q=b.getBoundingClientRect();if(q.width&&(q.left<-1||q.right>innerWidth+1))return'有牌或按钮出了屏幕'}return''}"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size in (("zh", (390, 844)), ("en", (360, 640))):
        print(lang, size); pg = br.new_context(viewport={"width": size[0], "height": size[1]}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}};" + FAST)
        pg.goto(B + "/game/", wait_until="load"); pg.wait_for_selector("[data-id=pdk]")
        ok(pg.locator("[data-id=pdk] img").evaluate("i=>i.complete&&i.naturalWidth>0"), "列表里有跑得快，封面能显示"); pg.locator("[data-id=pdk]").click()
        pg.wait_for_selector("#pcgo"); ok(("能压就得压" if lang == "zh" else "You must beat it") in pg.locator("details").inner_html(), "进门有怎么玩")
        if OUT: pg.screenshot(path=str(OUT / f"pdk-menu-{lang}.png"))
        pg.click("#pcgo"); pg.wait_for_selector("#hd .cd"); s = pg.evaluate(ST); ok(s["total"] == 48 and pg.locator("#hd .cd").count() == 16, "发了 48 张，手里 16 张")
        ok(pg.evaluate(FIT) == "", "牌都在屏幕里 " + pg.evaluate(FIT)); b = pg.locator("#hd").bounding_box(); ok(b["y"] + b["height"] <= size[1] + 1, "手牌不用滚动就看得到")
        pg.evaluate("window.__fast=true"); shots = 0; sums = []; dls = []; m0 = pg.evaluate(ST)["me"]
        for deal in range(2):
            for step in range(300):
                s = pg.evaluate(ST)
                if s["st"] == "over": break
                if s["turn"] == 0:
                    if pg.locator("#hn").count():
                        ok(pg.locator("#ps").count() == 0, "有牌能压时没有「不出」") if step < 2 else None
                        pg.click("#hn")
                        if OUT and shots < 2: pg.screenshot(path=str(OUT / f"pdk-play{shots}-{lang}.png")); shots += 1
                        fit = pg.evaluate(FIT); fit and ok(False, fit); pg.click("#pl")
                    elif pg.locator("#ps").count(): pg.click("#ps")
                pg.wait_for_timeout(40)
            s = pg.evaluate(ST); ok(s["st"] == "over", f"第 {deal + 1} 局打完了"); pg.wait_for_selector("#ag"); r = s["res"]; ok(sum(r["pt"]) == 0, "三家分数加起来是 0"); sums.append(r["pt"]); dls.append(s["dl"]); ok(sum(s["dl"]) == 0, "豆子有进有出，加起来是 0")
            ok(pg.evaluate(FIT) == "", "结算时摊开的牌也在屏幕里 " + pg.evaluate(FIT))
            if OUT: pg.screenshot(path=str(OUT / f"pdk-over{deal}-{lang}.png"))
            if deal == 0: pg.click("#ag"); pg.wait_for_timeout(80)
        m1 = pg.evaluate(ST); ok(m1["me"] == m0 + sum(d[0] for d in dls), "两局的豆子累计起来")
        ok(not errs, "页面没有报错 " + "; ".join(errs[:2]))
    br.close()
srv.shutdown(); print("\n跑得快：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
