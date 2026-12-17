#!/usr/bin/env python3
"""黑白棋：电脑下在左上角（第 0 格）是正常一步，不能变成认输。  python3 tests/board_corner.py"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"]); pg = br.new_page(viewport={"width": 390, "height": 844})
    pg.goto(f"http://127.0.0.1:{srv.server_port}/game/", wait_until="load"); pg.click("[data-id=reversi]"); pg.click("[data-o='0']"); pg.wait_for_selector("#bd")
    # 白棋（电脑）只有左上角一个地方能下
    pg.evaluate("()=>{const t=Game.cur.test,s=t.BD.rev.fresh();s.b.fill(0);s.b[1]=1;s.b[2]=2;s.b[10]=1;s.b[18]=1;s.t=2;t.put(s)}")
    pg.wait_for_function("(()=>{const S=Game.cur.test.state();return S.res||S.s.h.length})()", timeout=12000)
    b, res = pg.evaluate("(()=>{const S=Game.cur.test.state();return[S.s.b[0],S.res]})()"); good = b == 2 and not (res and "认输" in res["t"])
    print(("  ok  " if good else "  FAIL ") + f"左上角落了白棋，没有认输（{b}，{res and res['t']}）"); br.close()
srv.shutdown(); sys.exit(0 if good else 1)
