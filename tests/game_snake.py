#!/usr/bin/env python3
"""贪吃蛇 · 真实浏览器：一滑就开始拐、拐弯是连续的弧线、点哪儿朝哪儿去、能吃到果子、撞墙结束。  python3 tests/game_snake.py [截图目录]"""
import sys, math, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
ST = "(()=>{const g=Game.cur;return g&&g.test?g.test.state():null})()"
def dA(a, b):
    d = (b - a) % (2 * math.pi); return d - 2 * math.pi if d > math.pi else d
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang in ("zh", "en"):
        print(lang)
        cx = br.new_context(viewport={"width": 390, "height": 844}, has_touch=False, locale="zh-CN" if lang == "zh" else "en-US"); pg = cx.new_page()
        errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}}")
        pg.goto(B + "/game/#snake", wait_until="load"); pg.wait_for_selector("#go"); 
        how = pg.locator(".sheet p").first.inner_text(); ok(len(how) > 10 and (("滑" in how) if lang == "zh" else ("wipe" in how)), "开始前有一句怎么玩：" + how)
        if OUT: pg.screenshot(path=str(OUT / f"snake-ready-{lang}.png"))
        pg.click("#go"); pg.wait_for_timeout(150)
        s = pg.evaluate(ST); ok(s is not None, "能读到蛇的状态")
        if not s: cx.close(); continue
        box = pg.locator("canvas").bounding_box(); cxm, cym = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
        # 一滑就开始拐：往下滑，120 毫秒内方向已经在变
        a0 = s["ang"]; pg.mouse.move(cxm, cym); pg.mouse.down(); pg.mouse.move(cxm, cym + 40, steps=3); pg.mouse.up()
        pg.wait_for_timeout(110); a1 = pg.evaluate(ST)["ang"]; ok(abs(dA(a0, a1)) > 0.15, f"往下一滑，0.11 秒内已经开始拐（转了 {abs(dA(a0, a1)):.2f} 弧度）")
        # 拐弯是一段弧：逐帧采样，没有哪一帧突然折过去，最后朝下
        angs = pg.evaluate("new Promise(r=>{const a=[];let n=0;(function f(){a.push(Game.cur.test.state().ang);if(++n<40)requestAnimationFrame(f);else r(a)})()})")
        step = max(abs(dA(angs[i], angs[i + 1])) for i in range(len(angs) - 1)); ok(step < 0.6, f"拐弯是连续的，一帧最多转 {step:.2f} 弧度")
        ok(abs(dA(angs[-1], math.pi / 2)) < 0.1, "拐完朝下走")
        if OUT: pg.screenshot(path=str(OUT / f"snake-turn-{lang}.png"))
        # 点哪儿朝哪儿去：一直点果子，能吃到，身子变长
        L0 = pg.evaluate(ST)["len"]
        for _ in range(120):
            s = pg.evaluate(ST)
            if s["dead"] or s["score"] >= 2: break
            pg.mouse.click(box["x"] + s["X0"] + s["food"][0] * s["S"], box["y"] + s["Y0"] + s["food"][1] * s["S"]); pg.wait_for_timeout(70)
        s = pg.evaluate(ST); ok(s["score"] >= 2 and not s["dead"], f"点着果子走，吃到了 {s['score']} 个"); pg.wait_for_timeout(600)
        ok(pg.evaluate(ST)["len"] > L0 + 1, "吃了果子身子变长"); ok(pg.locator("#hud b").inner_text().strip() == str(pg.evaluate(ST)["score"]), "上方的数字和吃到的个数一致")
        if OUT: pg.screenshot(path=str(OUT / f"snake-play-{lang}.png"))
        # 键盘方向键也能用；一直往左，撞墙结束，出结算
        pg.keyboard.press("ArrowLeft"); pg.wait_for_selector("#again", timeout=8000); ok(pg.evaluate(ST)["dead"], "撞墙以后这一局结束")
        ok(pg.locator(".sheet .big").inner_text().strip().startswith(str(s["score"])), "结算上的成绩对得上")
        if OUT: pg.screenshot(path=str(OUT / f"snake-over-{lang}.png"))
        pg.click("#again"); pg.wait_for_timeout(200); s = pg.evaluate(ST); ok(s["score"] == 0 and not s["dead"], "再来一局从头开始")
        ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); cx.close()
    br.close()
srv.shutdown(); print("\n贪吃蛇：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
