"""提灯夜行：真实浏览器里走完六处，再试掉灯、复活、重来、存进度、中英文、按键。改了 game/trek*.js 必跑。
python3 tests/trek_e2e.py      （SHOTS=目录 会存截图）"""
import functools, http.server, json, os, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SHOTS = os.environ.get("SHOTS")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}"; bad = []
AUTO = json.load(open(ROOT + "/tests/trek-auto.json"))
def ok(n, c):
    print(("ok   " if c else "FAIL ") + n)
    if not c: bad.append(n)
dec = lambda t: [1 if k == "a" else 0 for n, k in re.findall(r"(\d+)([ab])", t) for _ in range(int(n))]
S = "Game.games.trek.test.s"
PUSH = "n=>{const g=Game.games.trek;for(let i=0;i<n&&Game.state==='play';i++)g.update(1/60)}"
def until(p, f, n=6000): return p.evaluate("([f,n])=>{const g=Game.games.trek,F=new Function('s','return '+f);let i=0;for(;i<n&&Game.state==='play'&&!F(g.test.s);i++)g.update(1/60);return F(g.test.s)}", [f, n])
with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome")
    for lang, vp in (("zh", (390, 760)), ("en", (390, 760)), ("zh", (360, 560)), ("en", (1280, 760))):
        tag = f"{lang} {vp[0]}×{vp[1]}"; m = vp[0] < 800
        c = b.new_context(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=2 if m else 1, has_touch=m, is_mobile=m)
        c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        p = c.new_page(); errs = []; p.on("pageerror", lambda e: errs.append(str(e)))
        c.add_init_script(f"localStorage.setItem('amber_lang','{lang}')")
        shot = lambda n: SHOTS and p.screenshot(path=f"{SHOTS}/{lang}{vp[0]}-{n}.png")
        p.goto(base + "/game/#trek"); p.wait_for_selector("[data-n]"); p.wait_for_timeout(450)
        ok(tag + " 第一次来只能从第一处出发", p.locator("[data-n]:not([disabled])").count() == 1); shot("ready")
        ok(tag + " 开始页没有超出屏幕", p.evaluate("(()=>{const r=document.querySelector('.sheet').getBoundingClientRect();return r.top>=44&&document.documentElement.scrollWidth<=innerWidth})()"))
        p.click('[data-n="0"]')
        # 真的用手点一下：会跳
        until(p, "s.phase==='run'"); x, y = vp[0] // 2, vp[1] // 2
        (p.touchscreen.tap(x, y) if m else p.mouse.click(x, y)); p.evaluate(PUSH, 6); ok(tag + " 点一下会跳起来", p.evaluate(S)["y"] < -5)
        until(p, "s.y>=0"); p.keyboard.down(" "); p.evaluate(PUSH, 10); up = p.evaluate(S)["y"]; p.keyboard.up(" "); ok(tag + " 空格键也能跳", up < -5)
        # 什么都不按：会掉灯，从最近的灯柱复活；灯灭光了能重来这一处
        ok(tag + " 撞到了会掉一盏灯", until(p, "s.lamps===4")); until(p, "s.phase==='run'"); ok(tag + " 从灯柱那里继续", p.evaluate(S)["x"] < 900)
        ok(tag + " 五盏灯灭光就停下", until(p, "s.phase==='over'") and p.evaluate(S)["lamps"] == 0)
        p.wait_for_selector("#retry"); p.wait_for_timeout(450); shot("over")
        ok(tag + " 按钮没有挤出去", not p.evaluate("[...document.querySelectorAll('.sheet .btn')].some(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth)"))
        p.click("#retry"); n = p.evaluate(S); ok(tag + " 重来后五盏灯、0 分", (n["lamps"], n["score"], n["si"]) == (5, 0, 0))
        # 照着走得通的按法，从头到尾走完六处
        last = 0
        for i, k in enumerate(AUTO):
            p.evaluate("a=>Game.games.trek.test.auto(a)", dec(AUTO[k]))
            until(p, "s.x>3000"); p.wait_for_timeout(40); shot(k)
            done = until(p, "s.si>%d||s.phase==='end'" % i, 8000); st = p.evaluate(S)
            ok(f"{tag} 走完 {k}，一盏灯没掉，{st['score']} 分", done and st["lamps"] == 5 and st["score"] > last); last = st["score"]
        until(p, "s.phase==='over'"); p.wait_for_selector("#retry"); p.wait_for_timeout(500); shot("end")
        ok(tag + " 结尾能再走一遍", p.inner_text("#retry") in ("再走一遍，更快", "Again, but faster"))
        p.click("#retry"); st = p.evaluate(S); ok(tag + " 第二遍从第一处开始，分数接着算", (st["round"], st["si"], st["score"]) == (1, 0, last))
        # 进度留下来了
        p.goto(base + "/game/"); p.goto(base + "/game/#trek"); p.reload(); p.wait_for_selector("[data-n]"); p.wait_for_timeout(450)
        ok(tag + " 走到过的六处都能直接选", p.locator("[data-n]:not([disabled])").count() == 6); shot("ready2")
        p.click('[data-n="3"]'); st = p.evaluate(S); ok(tag + " 选旧城就从旧城走", st["si"] == 3 and st["score"] > 0)
        # 朋友发来的链接
        p.goto(base + "/game/"); p.goto(base + "/game/#trek-1234-a_b"); p.wait_for_selector("[data-n]"); ok(tag + " 朋友的链接会写出对方分数", "1234" in p.inner_text(".sheet h2"))
        if lang == "en":
            p.goto(base + "/game/#trek"); ok(tag + " 没有漏下的中文", not re.search(r"[\u4e00-\u9fff]", p.inner_text("#game")))
        # 别的游戏照常
        p.goto(base + "/game/"); p.wait_for_selector('[data-id="trek"]'); p.wait_for_timeout(300); shot("home"); ok(tag + " 列表里每个游戏都在，封面都能打开", p.locator("[data-id]").count() == p.evaluate("Object.keys(Game.games).filter(i=>Game.games[i].sec).length") and p.evaluate("[...document.querySelectorAll('[data-id=trek] img')].every(i=>i.complete&&i.naturalWidth>0)"))
        p.goto(base + "/game/#snake"); p.wait_for_selector("#go"); p.click("#go"); ok(tag + " 贪吃蛇照常开始", p.evaluate("Game.state") == "play")
        ok(tag + " 没有脚本报错 " + "; ".join(errs), not errs); c.close()
    b.close()
print("\n" + ("没过：\n" + "\n".join(bad) if bad else "提灯夜行 ALL OK")); sys.exit(1 if bad else 0)
