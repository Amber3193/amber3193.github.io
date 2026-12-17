#!/usr/bin/env python3
"""豆子从哪儿来：见底了不会自动补；每天领一次、连着来会变多、隔天断了从头算；三件小事做完才能领；微信里和中文版没有「分享领豆子」。  python3 tests/game_beans.py [截图目录]"""
import sys, threading, http.server, functools, pathlib, json
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}/game/"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
ME = "Game.pals.W.get('me')"
def day(n): return f"(()=>{{const d=new Date();d.setDate(d.getDate()-{n});return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate()}})()"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size, ua in (("zh", (390, 844), None), ("en", (360, 640), None), ("en", (390, 844), "Mozilla/5.0 (iPhone) MicroMessenger/8.0")):
        print(lang, size, "微信" if ua else ""); ctx = br.new_context(viewport={"width": size[0], "height": size[1]}, **({"user_agent": ua} if ua else {})); pg = ctx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}');localStorage.getItem('amber_game_beans')||localStorage.setItem('amber_game_beans','{{\"me\":30,\"m\":50}}')}}catch(e){{}}")
        share = lang == "en" and not ua
        for g, need in (("ddz", 100), ("gd", 100), ("pdk", 100)):
            pg.goto(B + "#" + g); pg.reload(); pg.click("#pcgo"); pg.wait_for_selector(".bag"); ok(pg.locator(".tb").count() == 0 and str(need - 30) in pg.locator(".bgc > p").first.inner_text() and pg.evaluate(ME) == 30, f"{g}：豆子不够，不自动送，打开豆子袋"); pg.click(".bx"); ok(pg.locator(".bag").count() == 0, "能关上") if g == "ddz" else None
        pg.click("#pcgo"); pg.wait_for_selector(".bag"); pg.wait_for_timeout(300)
        if OUT: pg.screenshot(path=str(OUT / f"bag-{lang}{size[0]}{'w' if ua else ''}.png"))
        q = pg.locator(".bgc").bounding_box(); ok(q["y"] >= 0 and q["y"] + q["height"] <= size[1] + 1 and pg.evaluate("document.querySelector('.bgc').scrollWidth<=document.querySelector('.bgc').clientWidth"), "豆子袋在屏幕里"); ok(pg.locator("[data-go=share]").count() == (1 if share else 0), "分享领豆子" + ("只在英文版有" if share else "没有出现")); ok(pg.locator("[data-got]").count() == 1, "现在能领的只有今天这一份")
        pg.click("[data-got=day]"); ok(pg.evaluate(ME) == 230 and pg.locator("[data-got]").count() == 0 and "230" in pg.locator("[data-bag]").inner_text(), "领了 200，不能再领一次"); pg.click(".bx"); pg.reload(); pg.click("[data-bag]"); ok(pg.locator("[data-got]").count() == 0, "刷新也不能再领")
        pg.click("[data-go=win]"); pg.wait_for_timeout(500); ok(pg.url.endswith("#board") and pg.locator("[data-id=gomoku]").is_visible(), "点去下棋，到下棋那一排")
        # 连着来、断了
        for last, st, want in ((1, 3, 350), (1, 9, 600), (2, 5, 200)):
            pg.evaluate(f"localStorage.setItem('amber_game_bag',JSON.stringify({{d:{day(last)},last:{day(last)},st:{st},got:{{day:1}},n:{{win:5}}}}))"); pg.goto(B + "#ddz"); pg.reload(); pg.wait_for_selector("[data-bag].hot"); pg.click("[data-bag]"); b0 = pg.evaluate(ME); ok(pg.locator("[data-got]").count() == 1, "昨天做的事今天不算"); pg.click("[data-got=day]"); ok(pg.evaluate(ME) - b0 == want, f"{last} 天前来过、连了 {st} 天，今天领 {want}"); pg.click(".bx")
        # 三件小事
        pg.evaluate("Game.pals.did('cards');Game.pals.did('cards')"); pg.click("[data-bag]"); ok(pg.locator("[data-got=cards]").count() == 0 and "2/3" in pg.locator(".bgc").inner_text(), "两局还不能领"); pg.click(".bx"); pg.evaluate("Game.pals.did('cards')"); pg.click("[data-bag]"); b0 = pg.evaluate(ME); pg.click("[data-got=cards]"); ok(pg.evaluate(ME) == b0 + 200, "三局能领 200"); pg.click(".bx")
        # 真的下赢一盘、玩一局小游戏
        pg.goto(B + "#gomoku"); pg.reload(); pg.evaluate("Game.pals.W.set('me',0)"); pg.click("[data-o='0']"); pg.wait_for_selector("#bd"); pg.click("#gi"); pg.click("#gi"); pg.wait_for_selector("#ag"); ok(pg.evaluate(ME) == 0, "没豆子也能下棋，输了不扣"); pg.click("#qt"); pg.click("[data-o='0']")
        pg.evaluate("(()=>{const t=Game.cur.test,s=t.BD.gmk.fresh();for(const p of[112,97,113,98,114,99,115,82])t.BD.gmk.play(s,p);t.put(s)})()"); x, y = pg.evaluate("(()=>{const S=Game.cur.test.state(),r=document.querySelector('#bd').getBoundingClientRect(),q=S.xy(116);return[r.left+q[0],r.top+q[1]]})()"); pg.mouse.click(x, y); pg.wait_for_selector("#ag"); ok(pg.evaluate(ME) == 100, "赢了小满，拿到 100"); pg.wait_for_timeout(200); pg.click("[data-me]"); pg.click("[data-got=win]"); ok(pg.evaluate(ME) == 400 and "400" in pg.locator("[data-me]").inner_text(), "下赢一盘，再领 300，桌上的数跟着变"); pg.click(".bx")
        pg.goto(B + "#stack"); pg.reload(); pg.click("#go"); pg.evaluate("Game.over(1)"); pg.goto(B + "#pdk"); pg.reload(); pg.click("[data-bag]"); pg.click("[data-got=solo]"); ok(pg.evaluate(ME) == 500, "玩了一局小游戏，领 100")
        if share: pg.click("[data-go=share]"); pg.wait_for_selector("[data-got=share]", timeout=5000); pg.click("[data-got=share]"); ok(pg.evaluate(ME) == 700, "英文版：复制链接后领 200")
        if OUT: pg.screenshot(path=str(OUT / f"bag2-{lang}{size[0]}{'w' if ua else ''}.png"))
        pg.click(".bx"); pg.click("#pcgo"); pg.wait_for_selector(".tb"); ok(True, "豆子够了，坐下来打"); ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); ctx.close()
    br.close()
srv.shutdown(); print("\n豆子：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
