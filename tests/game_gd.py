#!/usr/bin/env python3
"""掼蛋 · 真实浏览器（手机宽度，中英文）：从列表进去，和电脑打完两局（含进贡、还贡），牌不出屏、按钮点得到、页面不报错。  python3 tests/game_gd.py [截图目录]"""
import sys, json, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
FAST = "(()=>{const o=window.setTimeout;window.setTimeout=(f,t,...a)=>o(f,window.__fast?Math.min(t||0,30):t,...a)})()"
ST = "(()=>{const S=Game.cur.test.state();if(!S)return null;const s=S.s;return{st:s.st,turn:s.turn,n:s.h.map(h=>h.length),lv:s.lv,lvs:s.lvs,res:s.res,trib:s.trib,total:s.h.flat().length}})()"
FIT = "()=>{const r=document.documentElement;if(r.scrollWidth>innerWidth+1)return'页面横向滚动了';for(const b of document.querySelectorAll('#hd .cd, .acts button, .fan .cd')){const q=b.getBoundingClientRect();if(q.width&&(q.left<-1||q.right>innerWidth+1))return'有牌或按钮出了屏幕'}return''}"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size in (("zh", (390, 844)), ("en", (360, 640))):
        print(lang, size); pg = br.new_context(viewport={"width": size[0], "height": size[1]}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}};" + FAST)
        pg.goto(B + "/game/", wait_until="load"); pg.wait_for_selector("[data-id=gd]")
        ok(pg.locator("[data-id=gd] img").evaluate("i=>i.complete&&i.naturalWidth>0"), "列表里有掼蛋，封面能显示"); pg.locator("[data-id=gd]").click()
        pg.wait_for_selector("#pcgo"); ok(("逢人配" if lang == "zh" else "Wild cards") in pg.locator("details").inner_html(), "进门有怎么玩")
        if OUT: pg.screenshot(path=str(OUT / f"gd-menu-{lang}.png"))
        pg.click("#pcgo"); pg.wait_for_selector("#hd .cd"); s = pg.evaluate(ST); ok(s["total"] == 108 and s["lv"] == 2, "发了 108 张，从 2 打起"); ok(pg.locator("#hd .cd").count() == 27, "手里 27 张")
        ok(pg.evaluate(FIT) == "", "27 张牌都在屏幕里 " + pg.evaluate(FIT))
        box = pg.locator(".acts").bounding_box(); ok(box["y"] + box["height"] < size[1] and pg.locator("#hd").bounding_box()["y"] + pg.locator("#hd").bounding_box()["height"] <= size[1] + 1, "按钮和手牌不用滚动就看得到")
        pg.evaluate("window.__fast=true"); shots = 0; backs = 0
        for deal in range(2):
            for step in range(400):
                s = pg.evaluate(ST)
                if s["st"] == "over": break
                if pg.locator("#bk").count():
                    if OUT: pg.screenshot(path=str(OUT / f"gd-back-{lang}.png"))
                    ok(pg.locator("#bk").is_disabled(), "还贡：没选牌时按钮点不了"); cards = pg.locator("#hd .cd"); cards.nth(0).click(); pg.click("#bk")
                    ok("10" in pg.locator(".msg").inner_text(), "还贡：选了大牌会提醒要还 10 或更小的"); cards = pg.locator("#hd .cd"); cards.nth(cards.count() - 1).click(); pg.click("#bk"); backs += 1; pg.wait_for_timeout(60); ok(pg.evaluate(ST)["st"] == "play", "还完贡开始出牌"); continue
                if s["st"] == "play" and s["turn"] == 0:
                    if pg.locator("#hn").count():
                        pg.click("#hn"); ok(pg.locator("#hd .cd.up").count() > 0, "提示会把牌抬起来") if step < 3 else None
                        if OUT and shots < 2: pg.screenshot(path=str(OUT / f"gd-play{shots}-{lang}.png")); shots += 1
                        fit = pg.evaluate(FIT); fit and ok(False, fit); pg.click("#pl")
                    elif pg.locator("#ps").count(): pg.click("#ps")
                pg.wait_for_timeout(40)
            s = pg.evaluate(ST); ok(s["st"] == "over", f"第 {deal + 1} 局打完了"); pg.wait_for_selector("#ag")
            r = s["res"]; ok(sorted(r["order"]) == [0, 1, 2, 3] and s["lvs"][r["team"]] == min(14, r["from"] + r["up"]), "名次齐全，升级算对")
            ok(pg.evaluate(FIT) == "", "结算时摊开的牌也在屏幕里 " + pg.evaluate(FIT))
            if OUT: pg.screenshot(path=str(OUT / f"gd-over{deal}-{lang}.png"))
            if deal == 0:
                pg.click("#ag"); pg.wait_for_timeout(80); s2 = pg.evaluate(ST); ok(s2["lv"] == s["lvs"][r["team"]], "下一局打赢的那队的级数"); ok(s2["trib"] is not None, "第二局有进贡（或抗贡）")
        pg.click("#qt"); pg.wait_for_selector("#pcgo"); ok(("接着打" if lang == "zh" else "Carry on") in pg.locator("#pcgo").inner_text(), "离开再回来可以接着打")
        ok(not errs, "页面没有报错 " + "; ".join(errs[:2]))
    br.close()
srv.shutdown(); print("\n掼蛋：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
