#!/usr/bin/env python3
"""小游戏列表 · 真实浏览器（手机、小屏、电脑，中英文）：放不下的分区有「展开」，展开后每个都看得见、点得进，回来还是展开的；圣家堂和海月在最前。改了 game/index.html、core.js、game.css 必跑。  python3 tests/game_home.py [截图目录]"""
import sys, os, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
CH = next((c for c in ("/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") if os.path.exists(c)), None)
with sync_playwright() as p:
    br = p.chromium.launch(executable_path=CH, args=["--no-sandbox"])
    for lang, w, h in (("zh", 390, 844), ("en", 390, 844), ("en", 320, 568), ("zh", 1280, 800)):
        tag = f"{lang}-{w}"; print(tag); cx = br.new_context(viewport={"width": w, "height": h}, device_scale_factor=2 if w < 800 else 1, has_touch=w < 800); pg = cx.new_page(); errs = []
        pg.on("pageerror", lambda e: errs.append(str(e))); pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}}")
        pg.goto(B + "/game/", wait_until="load"); pg.wait_for_timeout(300)
        ids = pg.eval_on_selector_all("[data-sec=solo] button", "a=>a.map(b=>b.dataset.id)"); ok(ids[:2] == ["sagrada", "jelly"], "圣家堂、海月排在最前：" + " ".join(ids)); ok("match" not in ids, "消消乐不在了")
        if OUT: pg.screenshot(path=str(OUT / f"home-{tag}-0.png"))
        for sec in ("solo", "table", "board", "party"):
            m = pg.locator(f"[data-more={sec}]"); g = f"[data-sec={sec}]"; over = pg.evaluate(f"(()=>{{const g=document.querySelector('{g}');return g.scrollWidth>g.clientWidth+4}})()")
            ok(m.is_visible() == over, f"{sec}：{'放不下，有' if over else '放得下，没有'}展开键")
            if not over: continue
            b = m.bounding_box(); ok(b["height"] >= 44 and b["x"] + b["width"] <= w, f"{sec}：「{m.inner_text()}」好点、不出屏幕"); m.click(); pg.wait_for_timeout(250)
            out = pg.evaluate(f"[...document.querySelectorAll('{g} button')].filter(b=>{{const r=b.getBoundingClientRect();return r.left<0||r.right>innerWidth||r.width<60||[b,...b.children].some(e=>e.scrollWidth>e.clientWidth+1&&getComputedStyle(e).display!=='inline')}}).length"); ok(out == 0 and m.get_attribute("aria-expanded") == "true", f"{sec}：展开后每个都完整在屏幕里，键变成「{m.inner_text()}」")
            ok(pg.evaluate(f"Math.abs(document.querySelector('{g} button').getBoundingClientRect().left-document.querySelector('#{sec}').getBoundingClientRect().left)<2"), f"{sec}：封面和标题左边对齐")
        ok(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), "整页不会左右晃")
        pg.evaluate("document.querySelectorAll('.grid img').forEach(i=>i.loading='eager')"); pg.wait_for_timeout(700)
        ok(pg.evaluate("[...document.querySelectorAll('.grid img')].every(i=>i.complete&&i.naturalWidth)"), "封面都在")
        if OUT: pg.evaluate("scrollTo(0,0)"); pg.screenshot(path=str(OUT / f"home-{tag}-1.png"), full_page=True)
        pg.click(f"[data-id={ids[-1]}]"); pg.wait_for_selector("#go"); pg.click("#back"); pg.wait_for_selector("#home:not([hidden])"); ok("wide-all" in pg.get_attribute("[data-sec=solo]", "class"), "玩完回来还是展开的")
        pg.click("[data-more=solo]"); pg.wait_for_timeout(150); ok("wide-all" not in pg.get_attribute("[data-sec=solo]", "class"), "点收起，变回一横排")
        pg.click(".lang"); pg.wait_for_timeout(150); ok(("Show all" if lang == "zh" else "展开全部") in pg.inner_text("[data-more=solo]"), "换语言，键上的字也换")
        pg.goto(B + "/game/#match-900"); pg.reload(); pg.wait_for_timeout(200); ok(pg.locator("#home").is_visible(), "消消乐的旧链接回到列表，不是白屏"); ok(not errs, "没有报错 " + " ".join(errs)); cx.close()
    br.close()
print("\n全部通过" if not bad else f"\n{len(bad)} 处没过"); sys.exit(bool(bad))
