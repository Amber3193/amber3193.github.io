"""塔罗抽牌：屏幕上看得见的每一颗星（含边上的背景星）都必须点得亮、抽得到牌。
用法：python3 tests/tarot_tap.py [截图目录]"""
import functools, http.server, pathlib, sys, threading
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
CHROME = next((c for c in ("/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") if pathlib.Path(c).exists()), None)

class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_port}/tarot/"
bad = []
def check(ok, msg):
    print(("ok   " if ok else "FAIL ") + msg)
    if not ok: bad.append(msg)

LIT = "document.querySelectorAll('.pstar.lit').length"
def start(pg, lang, count=3):
    pg.goto(BASE + "?lang=" + lang, wait_until="domcontentloaded")
    pg.evaluate("""n => { window.__k = Object.keys(SPREADS).find(k => SPREADS[k].count === n) || 'three'; spreadKey = window.__k; startRitual(); }""", count)
    pg.wait_for_selector(".pstar", state="visible", timeout=8000); pg.wait_for_timeout(500)

with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for lang in ("zh", "en"):
        for name, w, h, touch in (("phone", 390, 844, True), ("small", 360, 640, True), ("desktop", 1280, 800, False)):
            tag = f"{lang} {name}"
            cx = b.new_context(viewport={"width": w, "height": h}, has_touch=touch, is_mobile=touch)
            pg = cx.new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            tap = (lambda x, y: pg.touchscreen.tap(x, y)) if touch else (lambda x, y: pg.mouse.click(x, y))
            start(pg, lang)
            check(pg.evaluate("typeof skyStars === 'function'"), f"{tag}: 背景星可被查询")
            if not pg.evaluate("typeof skyStars === 'function'"): cx.close(); continue
            # 四条边各点一颗最靠边的背景星（避开左上角链接和右上角语言按钮）
            for side, key in (("左边", "s.x"), ("右边", "innerWidth-s.x"), ("底边", "innerHeight-s.y"), ("顶边", "s.y")):
                start(pg, lang)
                s = pg.evaluate("""k => { const f = new Function('s', 'return ' + k);
                  return skyStars().filter(s => s.x > 2 && s.y > 2 && s.x < innerWidth - 2 && s.y < innerHeight - 2 && !document.elementFromPoint(s.x, s.y).closest('a,button'))
                    .sort((a, b) => f(a) - f(b))[0]; }""", key)
                tap(s["x"], s["y"]); pg.wait_for_timeout(250)
                n = pg.evaluate(LIT); check(n == 1, f"{tag}: {side}的星能点亮 ({s['x']:.0f},{s['y']:.0f}) 亮了 {n}")
                tap(s["x"], s["y"]); pg.wait_for_timeout(150)
                check(pg.evaluate(LIT) == 1, f"{tag}: {side}同一颗连点两下只算一张")
                pg.wait_for_timeout(700)
                r = pg.evaluate("(() => { const r = document.querySelector('.pstar.lit .lbl').getBoundingClientRect(); return [r.left, r.right, r.top, r.bottom, innerWidth, innerHeight] })()")
                check(r[0] >= 0 and r[1] <= r[4] and r[2] >= 0 and r[3] <= r[5], f"{tag}: {side}的牌位名没有被屏幕切掉 {[round(v) for v in r]}")
            # 随机抽 30 颗背景星，每一颗都要能点亮
            pg.evaluate("() => { window.__reveal = revealReading; revealReading = () => {}; }")
            miss = 0
            for i in range(30):
                pg.evaluate("() => { picked = []; document.querySelectorAll('.pstar.lit').forEach(e => e.remove()); document.querySelectorAll('.pstar.dim').forEach(e => e.classList.remove('dim')); }")
                s = pg.evaluate("() => { const a = skyStars().filter(s => s.x > 1 && s.y > 1 && s.x < innerWidth - 1 && s.y < innerHeight - 1 && !document.elementFromPoint(s.x, s.y).closest('a,#langLink')); return a[Math.floor(Math.random() * a.length)]; }")
                tap(s["x"], s["y"]); pg.wait_for_timeout(40)
                miss += pg.evaluate(LIT) != 1
            check(miss == 0, f"{tag}: 随机 30 颗全部点得亮（漏 {miss}）")
            # 走完整流程：点三颗不同的背景星 → 出解读
            start(pg, lang)
            for x, y in ((w * .06, h * .55), (w * .94, h * .5), (w * .5, h * .93)):
                s = pg.evaluate("([x, y]) => skyStars().filter(s => s.x > 2 && s.x < innerWidth - 2 && s.y < innerHeight - 2).sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0]", [x, y])
                tap(s["x"], s["y"]); pg.wait_for_timeout(950)
            if OUT: OUT.mkdir(parents=True, exist_ok=True); pg.screenshot(path=str(OUT / f"tarot-{lang}-{name}.png"))
            check(pg.evaluate("picked.length") == 3 and pg.evaluate("new Set(picked.map(c => c.img)).size") == 3, f"{tag}: 抽到 3 张不同的牌")
            pg.wait_for_selector("#stageReading", state="visible", timeout=6000)
            pg.wait_for_timeout(300)
            check(True, f"{tag}: 进入解读"); tap(w * .03, h * .6); pg.wait_for_timeout(200)
            check(pg.evaluate("picked.length") == 3, f"{tag}: 解读页点背景不会再抽牌")
            check(not pg.evaluate("document.documentElement.scrollWidth > innerWidth"), f"{tag}: 没有横向滚动")
            check(not errs, f"{tag}: 没有脚本错误 {errs}")
            # 滑动屏幕不能误抽
            if touch:
                start(pg, lang); c = cx.new_cdp_session(pg)
                c.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 12, "y": h * .7}]})
                for d in range(1, 8): c.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 12, "y": h * .7 - d * 14}]})
                c.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []}); pg.wait_for_timeout(200)
                check(pg.evaluate(LIT) == 0, f"{tag}: 滑动不会误抽")
            cx.close()
    b.close()
print("全部通过" if not bad else f"{len(bad)} 处失败"); sys.exit(bool(bad))
