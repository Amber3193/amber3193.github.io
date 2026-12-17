#!/usr/bin/env python3
"""牌桌联机 · 几部手机真的打一局：开桌、发链接、坐下、说话、打完、豆子对得上。
先在 cards-relay 分支里跑 node dev.mjs 9911，再  python3 tests/cards_net.py [截图目录]"""
import sys, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://localhost:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
V = "(()=>{const t=Game.cur.test,n=Game.pk.Net.V;return n&&n.s&&{me:n.me,turn:n.s.turn,st:n.s.st,v:n.v,n:n.s.n,dl:n.dl,chip:n.P.map(p=>p.chip),id:n.id}})()"
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for g, seats, people, lang in (("gd", 4, 4, "zh"), ("gd", 4, 2, "en"), ("pdk", 3, 3, "en"), ("pdk", 3, 2, "zh"), ("ddz", 3, 3, "zh")):
        print(g, people, "个人", lang); errs = []; pgs = []
        for i in range(people):
            pg = br.new_context(viewport={"width": 390, "height": 844}).new_page(); pg.on("pageerror", lambda e: errs.append(str(e))); pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}');localStorage.setItem('amber_game_face','{i}');localStorage.setItem('amber_game_me','P{i}')}}catch(e){{}}"); pgs.append(pg)
        a = pgs[0]; a.goto(B + f"/game/#{g}", wait_until="load"); ok(a.locator("#net").is_visible(), "进门有「邀请好友」"); a.click("#net"); a.click("#dg"); a.wait_for_selector("#cp"); code = a.evaluate("Game.pk.Net.c")
        for b in pgs[1:]: b.goto(B + f"/game/?{g}={code}", wait_until="load"); b.wait_for_selector("#dg"); b.wait_for_timeout(300); b.click("#dg"); b.wait_for_selector(".st6, .tb")
        a.wait_for_function(f"Game.pk.Net.V.P.filter(p=>!p.bot).length==={people}", timeout=15000); a.wait_for_timeout(200)
        if OUT: a.screenshot(path=str(OUT / f"net-{g}{people}-lobby.png"))
        a.click("#st")
        for b in pgs: b.wait_for_selector("#hd .cd", timeout=15000)
        b = pgs[1]; b.click("#sy"); b.click("[data-y='3']"); a.wait_for_selector(".opp .tk", timeout=8000); ok("哈" in a.locator(".opp .tk").first.inner_text() or "aha" in a.locator(".opp .tk").first.inner_text(), "朋友说的话这边看得到"); shot = 0
        for step in range(1500):
            over = False
            for pg in pgs:
                s = pg.evaluate(V)
                if not s: continue
                if s["st"] == "over": over = True; continue
                if s["turn"] != s["me"]: continue
                if pg.locator("[data-b]:not([disabled])").count(): pg.locator("[data-b]:not([disabled])").last.click()
                elif pg.locator("#hn:not([disabled])").count():
                    pg.click("#hn")
                    if OUT and shot < 1 and step > 12: pg.screenshot(path=str(OUT / f"net-{g}{people}-play.png")); shot += 1
                    if pg.locator("#pl:not([disabled])").count(): pg.click("#pl")
                elif pg.locator("#ps:not([disabled])").count(): pg.click("#ps")
            if over: break
            pgs[0].wait_for_timeout(60)
        for pg in pgs: pg.wait_for_selector("#ag", timeout=12000)
        S = [pg.evaluate(V) for pg in pgs]; ok(all(s["dl"] == S[0]["dl"] for s in S) and sum(S[0]["dl"]) == 0, f"每部手机结算一样，豆子进出相等 {S[0]['dl']}"); ok(all(pg.evaluate("Game.pals.W.get('me')") == s["chip"][s["me"]] for pg, s in zip(pgs, S)), "打完豆子带回自己口袋")
        if OUT: pgs[-1].screenshot(path=str(OUT / f"net-{g}{people}-over.png"))
        pgs[1].click("#ag"); a.wait_for_function(f"(()=>{{const s={V};return s&&s.st!=='over'&&s.id>{S[0]['id']}}})()", timeout=12000); ok(True, "再来一局，大家一起开")
        ok(not errs, "页面没有报错 " + "; ".join(errs[:3])); [pg.context.close() for pg in pgs]
    br.close()
srv.shutdown(); print("\n牌桌联机：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
