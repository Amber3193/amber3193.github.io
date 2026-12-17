#!/usr/bin/env python3
"""下棋 · 真实浏览器（手机宽度，中英文）：五种棋从列表进去，和牌友下、悔棋、认输、离开再接着下、两个人轮流下，棋盘不出屏，页面不报错。  python3 tests/game_board.py [截图目录]"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
ST = "(()=>{const S=Game.cur.test.state();return S&&{n:S.s.h.length,w:S.s.w,busy:S.busy,mine:S.mine,res:S.res,me:S.me}})()"
# 挑一步能走的，返回要点的屏幕位置（走子的棋返回两处）
PICK = """()=>{const t=Game.cur.test,S=t.state(),s=S.s,BD=t.BD,r=document.querySelector('#bd').getBoundingClientRect(),P=i=>{const q=S.xy(i);return[r.left+q[0],r.top+q[1]]};
 if(S.all){const m=S.all[Math.floor(Math.random()*S.all.length)];return[P(m.f),P(m.q)]}const L=[];for(let i=0;i<s.b.length;i++)if(S.g==='go'?BD.go.ok(s,i):S.g==='reversi'?BD.rev.ok(s,i):BD.gmk.ok(s,i))L.push(i);return[P(L[Math.floor(Math.random()*L.length)])]}"""
def wait(pg, f="s.mine&&!s.busy||s.res", ms=12000):
    pg.wait_for_function(f"(()=>{{const s={ST};return s&&({f})}})()", timeout=ms); return pg.evaluate(ST)
def go(pg):
    for x, y in pg.evaluate(PICK): pg.mouse.click(x, y); pg.wait_for_timeout(40)
    if pg.locator(".pmo button").count(): pg.locator(".pmo button").first.click()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size in (("zh", (390, 844)), ("en", (360, 640))):
        for g in ("gomoku", "xiangqi", "go", "chess", "reversi"):
            print(lang, g); pg = br.new_context(viewport={"width": size[0], "height": size[1]}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e))); pg.on("console", lambda m: errs.append(m.text) if m.type == "error" and "ERR_" not in m.text else None)
            pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}');localStorage.setItem('amber_game_ch_co','1')}}catch(e){{}}"); pg.goto(B + "/game/", wait_until="load"); ok(pg.locator(f"[data-id={g}] img").evaluate("async i=>{i.loading='eager';await i.decode().catch(()=>0);return i.naturalWidth>0}"), "列表里有，封面能显示"); pg.locator(f"[data-id={g}]").click(); pg.wait_for_selector("[data-o]")
            if OUT: pg.wait_for_timeout(250); pg.screenshot(path=str(OUT / f"bd-{g}-menu-{lang}.png"))
            ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth+1"), "进门那页不横向滚动")
            for o in (0, 2):
                pg.click(f"[data-o='{o}']"); pg.wait_for_selector("#bd"); wait(pg)
                q = pg.locator("#bd").bounding_box(); a = pg.locator(".acts").bounding_box(); ok(q["x"] >= -1 and q["x"] + q["width"] <= size[0] + 1 and q["width"] > size[0] * .75 and a["y"] + a["height"] <= size[1] + 1, f"棋盘够大（{q['width']:.0f}），和按钮都在屏幕里")
                for k in range(4 if o == 0 else 2):
                    s0 = pg.evaluate(ST)["n"]; go(pg); s = wait(pg)
                    if s["res"]: break
                    ok(s["n"] >= s0 + 2 or g == "reversi" and s["n"] > s0, f"我走一步，对面也走了（{s['n']} 手）") if k < 1 else None
                if OUT: pg.screenshot(path=str(OUT / f"bd-{g}-{o}-{lang}.png"))
                if not s["res"]:
                    n = s["n"]; pg.click("#un"); s = wait(pg); ok(s["n"] < n and s["mine"], "悔一步，又轮到我")
                    if o == 0:
                        go(pg); s = wait(pg); pg.click("#qt"); pg.wait_for_selector("#pcgo"); pg.click("#pcgo"); s2 = wait(pg); ok(s2["n"] == s["n"], "离开再回来，接着下")
                    b0 = pg.evaluate("Game.pals.W.get('me')"); pg.click("#gi"); pg.click("#gi"); s = wait(pg, "s.res"); ok(s["res"]["w"] == -1 and pg.evaluate("Game.pals.W.get('me')") == b0 - (100 if o == 0 else 300), "认输，豆子给了对面：" + s["res"]["t"])
                pg.wait_for_selector("#ag"); pg.click("#ag"); s = wait(pg); ok(s["me"] == 2, "下一盘换先后手"); pg.click("#qt"); pg.wait_for_selector("[data-o]")
            pg.click("#two"); pg.wait_for_selector("#bd")
            for k in range(3): wait(pg); go(pg)
            s = wait(pg); ok(s["n"] == 3, "两个人轮流下，都能走"); ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); pg.close()
    br.close()
srv.shutdown(); print("\n下棋：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
