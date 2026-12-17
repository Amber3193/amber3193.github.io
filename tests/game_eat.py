#!/usr/bin/env python3
"""国际象棋新手版 · 真实浏览器（手机宽度，中英文）：六个小棋盘练吃子、跳过、不冲掉没下完的棋、「谁能吃谁」画得对、提示。  python3 tests/game_eat.py [截图目录]"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
ST = "(()=>{const S=Game.cur&&Game.cur.test.state();return S&&{n:S.s.h.length,b:S.s.b,busy:S.busy,mine:S.mine,res:S.res,pr:S.pr===undefined?-1:S.pr,pok:S.pok,tip:S.tip,hn:S.hn,cap:S.cap,all:S.all}})()"
def wait(pg, f, ms=15000):
    pg.wait_for_function(f"(()=>{{const s={ST};return s&&({f})}})()", timeout=ms); return pg.evaluate(ST)
def tap(pg, i):
    x, y = pg.evaluate("i=>{const S=Game.cur.test.state(),r=document.querySelector('#bd').getBoundingClientRect(),q=S.xy(i);return[r.left+q[0],r.top+q[1]]}", i); pg.mouse.click(x, y); pg.wait_for_timeout(60)
def shot(pg, n):
    if OUT: pg.wait_for_timeout(350); pg.screenshot(path=str(OUT / f"eat-{n}.png"))
RIGHT = [{19}, {29}, {22, 11}, {28}, {28}, {52}]   # 每一课真正吃得到的（自己数的，不靠程序算）
# 实战局面：轮到黑棋，一颗也吃不到；白马能吃 b5 的兵
def board(fen): return [0 if c == "." else " PNBRQK".index(c.upper()) * (1 if c.isupper() else -1) for c in fen]
REAL = board("....kb.r" + "..Bpppp." + "p......." + ".p.....p" + ".P..B..." + "P.NP...." + "..P.PP.P" + "R..QK.NR")
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for lang, size in (("zh", (390, 664)), ("en", (360, 640))):
        tag = f"{lang}{size[1]}"; print(tag); pg = br.new_context(viewport={"width": size[0], "height": size[1]}, device_scale_factor=2).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}}"); pg.goto(B + "/game/", wait_until="load"); pg.click("[data-id=chess]"); pg.click("[data-o='0']"); s = wait(pg, "s.pr===0&&s.mine")
        for k in range(6):
            s = wait(pg, f"s.pr==={k}&&!s.busy&&s.mine&&!s.pok"); f = next(i for i, v in enumerate(s["b"]) if v == [4, 3, 5, 2, 1, 6][k]); got = {m["q"] for m in s["all"] if m["f"] == f and s["b"][m["q"]]}
            ok(got == RIGHT[k], f"第 {k+1} 课：吃得到的正好是那几颗 {got}"); t0 = pg.inner_text("#ct"); tap(pg, f); ok(pg.inner_text("#ct") != t0, "点了棋子，说怎么吃")
            foes = [i for i, v in enumerate(s["b"]) if v < 0 and i not in RIGHT[k]]
            if foes: tap(pg, foes[0]); ok(not pg.evaluate(ST)["pok"], "吃不到的点了没用：" + pg.inner_text(".msg"))
            if k in (0, 4): shot(pg, f"l{k+1}-{tag}")
            tap(pg, min(RIGHT[k])); pg.wait_for_timeout(300); s = pg.evaluate(ST); ok(s["pok"] and s["b"][min(RIGHT[k])] > 0, "吃掉了：" + pg.inner_text("#ct"))
            q = pg.locator("#bd").bounding_box(); a = pg.locator(".acts").bounding_box(); ok(a["y"] + a["height"] <= size[1] + 1 and q["width"] > size[0] * .7, f"棋盘 {q['width']:.0f}，都在屏幕里") if k in (0, 5) else None
        shot(pg, f"end-{tag}"); pg.click("#sk"); s = wait(pg, "s.pr===-1&&s.mine"); ok(s["n"] == 0 and len([v for v in s["b"] if v]) == 32, "练完直接开始下")
        pg.click("#ea"); ok(pg.get_attribute("#ea", "aria-pressed") == "true", "开局谁也吃不到谁：" + pg.inner_text(".msg"))
        pg.evaluate("b=>{const t=Game.cur.test,s=t.BD.chess.fresh();s.b=b.map(x=>-x);s.b=Array.from({length:64},(_,i)=>s.b[(7-(i>>3))*8+i%8]);s.ca=0;t.put(s)}", REAL); s = wait(pg, "s.mine&&s.cap")   # 上下颠倒换色，等于执白
        ok(len(s["cap"]["me"]) == 0 and [(m["f"], m["q"]) for m in s["cap"]["foe"]] == [(18, 33)], f"实战：一颗吃不到，只有一颗会被吃 {s['cap']}：" + pg.inner_text(".msg"))
        pg.evaluate("b=>{const t=Game.cur.test,s=t.BD.chess.fresh();s.b=b;s.ca=0;t.put(s)}", board("r..qk..rppp..ppp..np.n....b.p.....B.P.b...NP.N..PPP..PPPR..QK..R")); s = wait(pg, "s.mine&&s.cap"); ok(s["cap"]["me"] and s["cap"]["foe"], "互相能吃：" + pg.inner_text(".msg")); shot(pg, f"eat-{tag}")
        pg.click("#hi"); s = wait(pg, "s.tip"); ok(s["hn"] == 2, "提示：" + pg.inner_text(".msg")); shot(pg, f"hint-{tag}"); bx = [pg.locator(x).bounding_box() for x in ("#un", "#ea", "#hi", "#gi")]; ok(all(a["x"] + a["width"] <= b["x"] + 1 for a, b in zip(bx, bx[1:])) and pg.evaluate("[...document.querySelectorAll('.acts .btn')].every(b=>b.scrollWidth<=b.clientWidth+1)&&document.documentElement.scrollWidth<=innerWidth+1"), "四个按钮放得下，字不溢出")
        n = s["n"]; tap(pg, s["tip"]["f"]); tap(pg, s["tip"]["q"]); s = wait(pg, f"s.n>{n}+1&&s.mine&&!s.busy&&s.cap||s.res"); ok(True, "跟着提示走，对面也走了"); n = s["n"]
        pg.click("#qt"); pg.wait_for_selector("#pcgo"); pg.click("#coa"); wait(pg, "s.pr===0"); pg.click("#qt"); ok(pg.locator("#pcgo").count() == 1, "重新练习不会冲掉没下完的棋"); pg.click("#pcgo"); s = wait(pg, "s.mine&&!s.busy"); ok(s["n"] == n and s["hn"] == 2, "接着下，步数和提示都在")
        pg.click("#qt"); pg.click("#two"); s = wait(pg, "s.mine"); ok(s["pr"] == -1 and not pg.locator("#hi").count() and pg.locator("#ea").count() == 1, "和身边的人下：没有提示，「谁能吃谁」还能用"); ok(not errs, "页面没有报错 " + "; ".join(errs[:2])); pg.close()
    br.close()
srv.shutdown(); print("\n国际象棋新手版：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
