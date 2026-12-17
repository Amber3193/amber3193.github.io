#!/usr/bin/env python3
"""牌桌上的电脑对手（斗地主、掼蛋、跑得快）：出牌前会想一会儿，不是秒出；偶尔在头像旁说一句话，气泡不出屏。  python3 tests/game_bots.py [截图目录]"""
import sys, time, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start()
B = f"http://127.0.0.1:{srv.server_port}"; bad = []
def ok(c, m):
    print(("  ok  " if c else "  FAIL ") + m)
    if not c: bad.append(m)
FAST = "(()=>{const o=window.setTimeout;window.setTimeout=(f,t,...a)=>o(f,window.__fast?Math.min(t||0,30):t,...a)})()"
ST = {"ddz": "(()=>{const s=Game.cur.test.state().solo.s;return{turn:s.turn,sig:s.h.map(h=>h.length).join()+s.bids.join()+s.say.join('|'),over:s.st==='over'}})()",
      "gd": "(()=>{const s=Game.cur.test.state().s;return{turn:s.turn,sig:s.h.map(h=>h.length).join()+s.say.join('|'),over:s.st==='over'}})()",
      "pdk": "(()=>{const s=Game.cur.test.state().s;return{turn:s.turn,sig:s.h.map(h=>h.length).join()+s.say.join('|'),over:s.st==='over'}})()"}
def mine(pg):   # 轮到自己：照着提示出，出不了就过
    for sel in ('[data-b="0"]', "#bk"):
        if pg.locator(sel).count() and not pg.locator(sel).is_disabled(): pg.locator(sel).click(); return
    if pg.locator("#bk").count(): c = pg.locator("#hd .cd"); c.nth(c.count() - 1).click(); pg.click("#bk"); return
    if pg.locator("#hn").count(): pg.click("#hn"); pg.click("#pl")
    elif pg.locator("#ps").count(): pg.click("#ps")
with sync_playwright() as p:
    br = p.chromium.launch(executable_path="/usr/bin/google-chrome", args=["--no-sandbox"])
    for g in ("ddz", "gd", "pdk"):
        for lang in ("zh", "en"):
            print(g, lang); pg = br.new_context(viewport={"width": 390, "height": 844}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.add_init_script(f"try{{localStorage.setItem('amber_lang','{lang}')}}catch(e){{}};" + FAST)
            pg.goto(B + "/game/#" + g, wait_until="load"); pg.wait_for_selector("#pcgo"); pg.click("#pcgo"); pg.wait_for_selector("#hd .cd")
            # 等到轮到电脑，量它想了多久
            waits = []
            for _ in range(60):
                s = pg.evaluate(ST[g])
                if s["over"] or len(waits) >= 2: break
                if s["turn"] == 0: mine(pg); pg.wait_for_timeout(60); continue
                t0 = time.time(); sig = s["sig"]
                while time.time() - t0 < 6 and pg.evaluate(ST[g])["sig"] == sig: pg.wait_for_timeout(50)
                waits.append(time.time() - t0)
            ok(len(waits) == 2 and min(waits) >= .85, "电脑出牌前会想一会儿（%s 秒）" % ", ".join("%.1f" % w for w in waits))
            # 之后加速打，直到有人说话
            pg.evaluate("window.__fast=true;Math.random=()=>0"); seen = ""
            for _ in range(500):
                q = pg.evaluate("(()=>{const q=document.querySelector('.tk');if(!q)return null;const b=q.getBoundingClientRect();return{t:q.textContent,x:b.left,r:b.right}})()")   # 一次取完：气泡随时会被重画
                if q:
                    seen = q["t"]
                    if OUT: pg.screenshot(path=str(OUT / f"talk-{g}-{lang}.png"))
                    ok(q["x"] >= 0 and q["r"] <= 390, "气泡在屏幕里"); break
                s = pg.evaluate(ST[g])
                if s["over"]:
                    if pg.locator("#ag").count(): pg.click("#ag")
                elif s["turn"] == 0: mine(pg)
                pg.wait_for_timeout(35)
            ok(bool(seen), "电脑会说话：" + seen); ok(not errs, "页面没有报错 " + "; ".join(errs[:2]))
    # 豆子、头像、说句话
    pg = br.new_context(viewport={"width": 390, "height": 844}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.add_init_script("""try{localStorage.setItem('amber_lang','zh');localStorage.getItem('amber_game_beans')||localStorage.setItem('amber_game_beans','{"me":30,"m":50}')}catch(e){}""")
    pg.goto(B + "/game/#gd", wait_until="load"); pg.click("#pcgo"); pg.wait_for_selector("#mf")
    ok(pg.evaluate("Game.pals.W.get('me')") == 1030 and pg.evaluate("Game.pals.W.get('m')") == 1050, "豆子见底会补 1000")
    pg.click("#mf"); pg.click("[data-f='5']"); ok(pg.locator(".mf [data-pl]").get_attribute("data-o").startswith("5|"), "头像能换")
    pg.click("#sy"); pg.click("[data-y='3']"); pg.wait_for_timeout(200); ok("哈哈" in pg.locator(".mf .tk").inner_text(), "自己能说话"); pg.wait_for_timeout(1800); ok(pg.locator(".opp .tk").count() > 0, "牌友会接话"); ok(not errs, "页面没有报错 " + "; ".join(errs[:2]))
    br.close()
srv.shutdown(); print("\n电脑对手：" + ("全部通过" if not bad else f"{len(bad)} 项没过")); sys.exit(1 if bad else 0)
