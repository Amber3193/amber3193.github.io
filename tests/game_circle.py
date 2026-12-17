#!/usr/bin/env python3
"""一笔画圆 · 结果画面：画出来的圆是干净的一整块颜色，不用密密的线和小短线去填；存下来的图也一样。  python3 tests/game_circle.py [截图目录]"""
import sys, math, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
COUNT = "new Promise(r=>{const P=CanvasRenderingContext2D.prototype,o=P.stroke;let n=0;P.stroke=function(){n++;return o.apply(this,arguments)};requestAnimationFrame(()=>requestAnimationFrame(()=>{P.stroke=o;r(n)}))})"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, wob in (("zh", .09), ("en", .01)):
        print(lang); pg = br.new_context(viewport={"width": 390, "height": 844}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}}")
        pg.goto(B + "/game/#circle", wait_until="load"); pg.wait_for_selector("#go"); pg.click("#go"); pg.wait_for_timeout(200)
        b = pg.locator("canvas").bounding_box(); cx, cy, r = b["x"] + b["width"] / 2, b["y"] + b["height"] / 2, 120
        pt = lambda i: (cx + math.cos(i / 80 * 2 * math.pi) * r * (1 + wob * math.sin(i / 80 * 6 * math.pi)), cy + math.sin(i / 80 * 2 * math.pi) * r * (1 + wob * math.cos(i / 80 * 4 * math.pi)))
        pg.mouse.move(*pt(0)); pg.mouse.down(); [pg.mouse.move(*pt(i)) for i in range(1, 82)]; pg.mouse.up()
        pg.wait_for_selector("#again", timeout=6000); pg.wait_for_timeout(1500)
        s = pg.evaluate("Game.cur.test.state().res.s"); ok(s > 0, f"画完有分数（{s}）")
        n = pg.evaluate(COUNT); ok(n <= 24, f"结果画面一帧只描 {n} 笔（不拿密密的线去填）")
        if OUT: pg.screenshot(path=str(OUT / f"circle-{lang}.png"))
        pg.click("#keep"); pg.wait_for_selector(".ov img"); ok(pg.evaluate("document.querySelector('.ov img').src.length") > 20000, "能存下这个圆")
        if OUT: pg.locator(".ov img").screenshot(path=str(OUT / f"circle-card-{lang}.png"))
        ok(not errs, "页面没有报错 " + "; ".join(errs[:2]))
    br.close()
srv.shutdown(); print("\n一笔画圆：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
