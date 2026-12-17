"""捞月亮：没过关可以重来这一关。真实浏览器，中英文各一遍。"""
import functools, http.server, os, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SHOTS = os.environ.get("SHOTS")

class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass

srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}"
bad = []
def ok(name, c):
    print(("ok   " if c else "FAIL ") + name)
    if not c: bad.append(name)

S = "Game.games.moon.test.s"
def fail(p):
    """让这一关时间到、分数不够"""
    p.evaluate("Game.games.moon.test.set({time:.01})")
    p.wait_for_selector("#again")
def clear(p, gift):
    """过关并挑一样道具"""
    p.evaluate("()=>{const t=Game.games.moon.test;t.set({score:t.s.goal,time:.01})}")
    p.wait_for_selector("[data-g]")
    if gift and p.query_selector(f'[data-g="{gift}"]'): p.click(f'[data-g="{gift}"]')
    else: p.click("[data-g]")

with sync_playwright() as pw:
    exe = os.environ.get("CHROME")
    b = pw.chromium.launch(**({"executable_path": exe} if exe else {}))
    for lang in ("zh", "en"):
        c = b.new_context(viewport={"width": 390, "height": 760}, device_scale_factor=2, has_touch=True, is_mobile=True)
        c.route("**/*", lambda r: r.continue_() if r.request.url.startswith(base) else r.abort())
        p = c.new_page(); errs = []
        p.on("pageerror", lambda e: errs.append(str(e)))
        c.add_init_script(f"localStorage.setItem('amber_lang','{lang}')")
        p.goto(base + "/game/#moon"); p.click("#go")
        fail(p)
        ok(lang + " 第 1 关没过：只有再来一局", not p.query_selector("#retry"))
        p.click("#again")
        for _ in range(5): clear(p, "boom")
        st = p.evaluate(S); ok(lang + " 到了第 6 关", st["level"] == 6)
        start, goal, boom, full = st["score"], st["goal"], st["boom"], st["time"]
        for i in range(2):
            p.evaluate(f"Game.games.moon.test.set({{score:{start + 50}}})")
            fail(p)
            lab = p.inner_text("#retry")
            ok(f"{lang} 第 {i+1} 次没过：按钮写着第 6 关（{lab}）", "6" in lab)
            if SHOTS and i == 0: p.wait_for_timeout(500); p.screenshot(path=f"{SHOTS}/over-{lang}.png")
            over = p.evaluate("[...document.querySelectorAll('.sheet .btn')].some(b=>b.scrollWidth>b.clientWidth+1||b.getBoundingClientRect().right>innerWidth)")
            ok(lang + " 按钮没有挤出去", not over)
            p.click("#retry"); n = p.evaluate(S)
            ok(lang + " 重来后关数、分数、目标、鞭炮都回到这一关开头", (n["level"], n["score"], n["goal"], n["boom"]) == (6, start, goal, boom))
            ok(lang + " 时间重新给满", n["time"] > full - 1.5)
            if SHOTS and i == 0: p.wait_for_timeout(300); p.screenshot(path=f"{SHOTS}/retry-{lang}.png")
        clear(p, None); ok(lang + " 重来后还能过关进第 7 关", p.evaluate(S)["level"] == 7)
        fail(p); ok(lang + " 到第 7 关没过，就重来第 7 关", "7" in p.inner_text("#retry"))
        p.click("#again"); n = p.evaluate(S)
        ok(lang + " 从头开始回到第 1 关 0 分", (n["level"], n["score"]) == (1, 0))
        # 别的游戏不受影响
        p.goto(base + "/game/#stack"); p.wait_for_selector("#go"); p.click("#go"); p.evaluate("Game.over(3)"); p.wait_for_selector("#again")
        ok(lang + " 别的游戏还是再来一局", not p.query_selector("#retry") and p.inner_text("#again") in ("再来一局", "Again"))
        ok(lang + " 没有脚本报错 " + "; ".join(errs), not errs)
        c.close()
    b.close()
sys.exit(1 if bad else 0)
