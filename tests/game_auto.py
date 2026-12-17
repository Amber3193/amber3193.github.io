#!/usr/bin/env python3
"""新手局（和小满下）：每一步都自动有提示，不限次数，能关能开；提示和「谁能吃谁」能一起看；和别人下还是一盘三次。  python3 tests/game_auto.py [截图目录]"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
ST = "(()=>{const S=Game.cur&&Game.cur.test.state();return S&&{n:S.s.h.length,busy:S.busy,mine:S.mine,res:S.res,tip:S.tip,hn:S.hn,cap:S.cap}})()"
def wait(pg, f, ms=15000):
    pg.wait_for_function(f"(()=>{{const s={ST};return s&&({f})}})()", timeout=ms); return pg.evaluate(ST)
def tap(pg, i):
    x, y = pg.evaluate("i=>{const S=Game.cur.test.state(),r=document.querySelector('#bd').getBoundingClientRect(),q=S.xy(i);return[r.left+q[0],r.top+q[1]]}", i); pg.mouse.click(x, y); pg.wait_for_timeout(60)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size in (("zh", (390, 664)), ("en", (360, 640))):
        for g in ("chess", "xiangqi"):
            print(lang, g); pg = br.new_context(viewport={"width": size[0], "height": size[1]}, device_scale_factor=2).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}');localStorage.setItem('amber_game_ch_co','1');localStorage.setItem('amber_game_xq_co','1')}}catch(e){{}}"); pg.goto(B + "/game/", wait_until="load"); pg.click(f"[data-id={g}]"); pg.click("[data-o='0']")
            k = 0
            while k < 7:
                s = wait(pg, "s.mine&&!s.busy&&s.tip||s.res")
                if s["res"]: break
                if k == 4:
                    pg.click("#ea"); pg.wait_for_timeout(300); q = pg.locator("#bd").bounding_box(); a = pg.locator(".acts").bounding_box(); c = pg.locator(".cch").bounding_box()
                    ok(pg.evaluate(ST)["tip"] and a["y"] + a["height"] <= size[1] + 1 and c["y"] + c["height"] <= q["y"] + 1 and pg.evaluate("[...document.querySelectorAll('.acts .btn')].every(b=>b.scrollWidth<=b.clientWidth+1)"), f"提示和谁能吃谁一起看，不挡棋盘（{q['width']:.0f}）：" + pg.inner_text("#ct") + " / " + pg.inner_text(".msg"))
                    if OUT: pg.screenshot(path=str(OUT / f"auto-{g}-{lang}.png"))
                tap(pg, s["tip"]["f"]); tap(pg, s["tip"]["q"])
                if pg.locator(".pmo button").count(): pg.locator(".pmo button").first.click()
                k += 1; wait(pg, f"s.n>{s['n']}||s.res")
            ok(k == 7 and not s["res"] or s["res"]["w"] == 1, f"连着 {k} 步，每一步都自动有提示")
            if not s["res"]: s = wait(pg, "s.mine&&!s.busy&&s.tip||s.res")
            if not s["res"]:
                pg.click("#hi"); pg.wait_for_timeout(1500); ok(not pg.evaluate(ST)["tip"] and not pg.locator(".cch").count(), "关掉就不提示：" + pg.inner_text("#hi")); pg.click("#hi"); ok(bool(wait(pg, "s.tip")["tip"]), "再点又有了：" + pg.inner_text("#hi"))
                pg.click("#un"); s = wait(pg, "s.mine&&!s.busy&&s.tip"); ok(True, "悔一步，马上重新提示"); pg.click("#qt"); pg.click("#pcgo"); wait(pg, "s.mine&&s.tip"); ok(True, "离开再回来，还有提示")
            pg.click("#qt"); pg.click("[data-o='1']"); wait(pg, "s.mine"); pg.wait_for_timeout(1500); ok(not pg.evaluate(ST)["tip"] and pg.inner_text("#hi").endswith("3"), "和阿柚下，不自动提示，一盘三次"); ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); pg.close()
    br.close()
srv.shutdown(); print("\n新手局：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
