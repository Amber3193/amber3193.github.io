#!/usr/bin/env python3
"""听歌台 · 边听边逛：逛着逛着又回到听歌台（不管是点链接还是页面自己跳），都回到外面那一台，按钮还在，不会套出第二个播放器。  python3 tests/radio_browse.py"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
BTN = "#app header .hbtn button.dice >> nth=-1"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, word in (("zh", "边听边逛"), ("en", "Browse")):
        for closed in (False, True):
            pg = br.new_context(viewport={"width": 390, "height": 844}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}}")
            pg.goto(B + "/radio/", wait_until="domcontentloaded"); pg.wait_for_selector(BTN); ok(word in pg.locator(BTN).inner_text(), "听歌台有边听边逛的按钮"); pg.click(BTN)
            pg.wait_for_selector("iframe.amber-site-frame"); pg.wait_for_timeout(700)
            if closed: pg.click(".amber-mini-close")
            fr = next(f for f in pg.frames if f.parent_frame and f.parent_frame == pg.main_frame and "stat" not in f.url)
            fr.evaluate("setTimeout(()=>{location.href='/radio/'},0)"); pg.wait_for_timeout(1800)
            ok(pg.evaluate("[...document.querySelectorAll('iframe')].every(f=>f.hidden||!/radio/.test(f.contentWindow.location.pathname))"), "没有套出第二台" + ("（播放条关掉以后）" if closed else ""))
            ok(pg.locator(BTN).is_visible(), "回来以后按钮看得见"); pg.click(BTN); pg.wait_for_timeout(900); ok(pg.locator(".amber-mini").is_visible() and pg.evaluate("(()=>{const f=document.querySelector('iframe.amber-site-frame');return f.contentWindow.location.pathname.indexOf('/radio')<0&&f.getBoundingClientRect().height<innerHeight})()"), "再点还能接着逛，播放条在")
            ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); pg.close()
    br.close()
srv.shutdown(); print("\n边听边逛：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
