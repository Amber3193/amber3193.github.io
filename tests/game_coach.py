#!/usr/bin/env python3
"""象棋新手教学和提示 · 真实浏览器（手机宽度，中英文）：第一次下带着走三步、跳过、离开再回来、不重复出现、提示一盘三次。  python3 tests/game_coach.py [截图目录]"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
ST = "(()=>{const S=Game.cur&&Game.cur.test.state();return S&&{n:S.s.h.length,busy:S.busy,mine:S.mine,res:S.res,co:S.co===undefined?-1:S.co,tip:S.tip,hn:S.hn,me:S.me,L:S.L.w}})()"
def wait(pg, f, ms=15000):
    pg.wait_for_function(f"(()=>{{const s={ST};return s&&({f})}})()", timeout=ms); return pg.evaluate(ST)
def tap(pg, i):
    x, y = pg.evaluate("i=>{const S=Game.cur.test.state(),r=document.querySelector('#bd').getBoundingClientRect(),q=S.xy(i);return[r.left+q[0],r.top+q[1]]}", i); pg.mouse.click(x, y); pg.wait_for_timeout(60)
def shot(pg, n):
    if OUT: pg.wait_for_timeout(350); pg.screenshot(path=str(OUT / f"co-{n}.png"))
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size in (("zh", (390, 664)), ("zh", (390, 844)), ("en", (360, 640))):
        tag = f"{lang}{size[1]}"; print(tag); pg = br.new_context(viewport={"width": size[0], "height": size[1]}, device_scale_factor=2).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}}"); pg.goto(B + "/game/", wait_until="load"); pg.click("[data-id=xiangqi]"); pg.wait_for_selector("#coa"); shot(pg, "menu-" + tag)
        pg.click("[data-o='0']"); s = wait(pg, "s.mine&&s.tip"); ok(s["co"] == 0 and s["tip"]["f"] == 70 and s["tip"]["q"] == 67, "第一次下：自动带着走，先指炮"); shot(pg, "1-" + tag)
        q = pg.locator("#bd").bounding_box(); a = pg.locator(".acts").bounding_box(); c = pg.locator(".cch").bounding_box()
        ok(q["width"] > size[0] * .72 and a["y"] + a["height"] <= size[1] + 1 and c["y"] + c["height"] <= q["y"] + 1 and pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), f"棋盘 {q['width']:.0f} 宽，教学文字不挡棋盘，按钮都在屏幕里")
        t0 = pg.inner_text("#ct"); tap(pg, 70); ok(pg.inner_text("#ct") != t0, "点了炮，换成怎么走"); shot(pg, "2-" + tag); tap(pg, 67); s = wait(pg, "s.mine&&!s.busy&&s.tip"); ok(s["n"] == 2, "走完，对面也走了"); shot(pg, "3-" + tag)
        pg.click("#qt"); pg.click("#pcgo"); s = wait(pg, "s.mine&&!s.busy&&s.tip"); ok(s["co"] == 1, "离开再回来，接着教")
        pg.click("#un"); s = wait(pg, "s.mine&&!s.busy&&s.tip"); ok(s["n"] == 0 and s["co"] == 0, "悔一步，教学也退一步")
        for k in range(8):
            if s["co"] == 3 or not s["tip"]: break
            tap(pg, s["tip"]["f"]); tap(pg, s["tip"]["q"]); s = wait(pg, f"s.n>{s['n']}&&s.mine&&!s.busy&&(s.tip||s.co===3)||s.res")
        ok(s["co"] == 3 and len(pg.inner_text("#ct")) > 20, "三步教完，说一句收尾：" + pg.inner_text("#ct")); shot(pg, "4-" + tag)
        ok(s["hn"] == 3, "教学不占提示次数")
        for k in range(3):
            pg.click("#hi"); s = wait(pg, "s.tip"); ok(s["hn"] == 2 - k and bool(pg.evaluate("Game.cur.test.state().all.some(m=>m.f===Game.cur.test.state().tip.f&&m.q===Game.cur.test.state().tip.q)")), f"提示第 {k+1} 次：" + pg.inner_text(".msg" if k else "#ct")); 
            if k == 1: shot(pg, "5-" + tag)
            n = s["n"]; tap(pg, s["tip"]["f"]); tap(pg, s["tip"]["q"]); s = wait(pg, f"s.n>{n}&&s.mine&&!s.busy||s.res")
            if s["res"]: break
            if k == 0: ok(s["co"] == -1 and not pg.locator(".cch").count(), "走下一步以后，教学收起来")
        if not s["res"]: pg.click("#hi"); pg.wait_for_timeout(200); ok(not pg.evaluate(ST)["tip"], "用完了：" + pg.inner_text(".msg")); pg.click("#gi"); pg.click("#gi"); wait(pg, "s.res")
        pg.click("#ag"); s = wait(pg, "s.mine&&!s.busy"); ok(s["co"] == -1 and s["hn"] == 3, "下一盘不再教，提示回到三次")
        pg.click("#qt"); pg.click("#coa"); s = wait(pg, "s.mine&&s.tip"); ok(s["co"] == 0, "想再学，进门那页点得到"); pg.click("#cx"); s = pg.evaluate(ST); ok(s["co"] == -1 and s["tip"] is None, "不想学，一点就收"); pg.click("#qt"); pg.click("#two"); pg.wait_for_selector("#bd"); ok(not pg.locator("#hi,.cch").count(), "和身边的人下，不出提示"); ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); pg.close()
    br.close()
srv.shutdown(); print("\n象棋教学：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
