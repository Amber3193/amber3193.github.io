"""一天建成圣家堂：真实浏览器里点着玩，中英文、三种屏幕。改了 game/sagrada.js 必跑。
python3 tests/sagrada_e2e.py   （SHOTS=目录 存截图；PAGE=文件 测单文件试玩版）"""
import functools, http.server, os, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__))); SHOTS = os.environ.get("SHOTS"); PAGE = os.environ.get("PAGE")
class Q(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(Q, directory=os.path.dirname(PAGE) if PAGE else ROOT))
threading.Thread(target=srv.serve_forever, daemon=True).start()
base = f"http://127.0.0.1:{srv.server_port}"; url = base + ("/" + os.path.basename(PAGE) if PAGE else "/game/") + "#sagrada"; bad = []
def ok(n, c):
    print(("ok   " if c else "FAIL ") + n)
    if not c: bad.append(n)
X = "Game.games.sagrada.test"; S = lambda p, k: p.evaluate(f"{X}.s.{k}")
with sync_playwright() as pw:
    b = pw.chromium.launch(channel="chrome", args=["--use-gl=angle", "--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    for lang, vp in (("zh", (390, 760)), ("en", (360, 600)), ("en", (1280, 760))):
        tag = f"{lang} {vp[0]}×{vp[1]}"; m = vp[0] < 800
        c = b.new_context(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=1, has_touch=m, is_mobile=m)
        c.route("**/*", lambda r: r.continue_() if r.request.url.startswith((base, "data:", "blob:")) else r.abort())
        c.add_init_script(f"localStorage.setItem('amber_lang','{lang}')"); p = c.new_page(); errs = []; p.on("pageerror", lambda e: errs.append(str(e)))
        shot = lambda n: SHOTS and (p.evaluate(X + ".draw()"), p.wait_for_timeout(350), p.screenshot(path=f"{SHOTS}/{lang}{vp[0]}-{n}.png"))
        hit = lambda: p.touchscreen.tap(vp[0] // 2, vp[1] // 2) if m else p.mouse.click(vp[0] // 2, vp[1] // 2)
        step = lambda n: p.evaluate(f"{X}.step({n})")
        p.goto(url); p.wait_for_selector("#sgGo"); p.wait_for_timeout(900); p.evaluate(X + ".pause(true)"); shot("0")
        p.click("#sgGo"); ok(tag + " 从 1882 年开始，先教一句", S(p, "year") == 1882 and p.locator(".sg-say.on").count() == 1)
        step(240); ok(tag + " 第一块放稳之前不走时间", S(p, "year") == 1882)
        near = lambda lo, hi: p.evaluate(f"()=>{{const X={X};for(let i=0;i<900;i++){{if(X.s.hook==='swing'&&Math.abs(X.err)>={lo}&&Math.abs(X.err)<={hi})return true;X.step(1)}}return false}}")
        near(0, .15); hit(); step(40); ok(tag + " 对准了点一下，放上去一块", S(p, "done") == 1 and S(p, "perf") == 1)
        near(.3, .55); hit(); step(40); ok(tag + " 偏一点也放得稳，不算正中", S(p, "done") == 2 and S(p, "perf") == 1)
        near(.9, 3); hit(); step(40); ok(tag + " 偏太多会掉下去", S(p, "done") == 2 and S(p, "miss") == 1); shot("1")
        for _ in range(5): near(0, .15); hit(); step(40)
        ok(tag + " 连准五次多起一层", S(p, "done") == 8)
        def year(y, pi, seg): p.evaluate("([y,n,g])=>{const X=" + X + ";X.set(s=>{s.year=y;s.pi=n;s.seg=g;s.done=g;s.hook='swing';s.built=X.PARTS.map((q,i)=>i<n?1:i===n?g/q.k:0);for(let i=0;i<n;i++)s.done+=X.PARTS[i].k})}", [y, pi, seg])
        year(1925.9, 3, 2); step(30); d = S(p, "done"); y = S(p, "year"); hit(); step(30); ok(tag + " 1926 年静一会儿：时间停住，点了也不掉", S(p, "done") == d and abs(S(p, "year") - y) < .1); shot("2")
        year(1935.9, 5, 2); step(200); ok(tag + " 1936 年金圈不见了", S(p, "fx.blind") > 0); shot("3")
        year(2019.9, 13, 2); step(60); y = S(p, "year"); hit(); step(40); ok(tag + " 2020 年停工，时间照走", S(p, "year") > y and S(p, "hook") == "swing"); shot("4")
        year(2025.5, 15, 3); step(60); ok(tag + " 到 2026 年收工", S(p, "ph") == "end"); step(200); shot("5"); step(220); p.wait_for_selector("#sgA"); p.wait_for_timeout(450); shot("6")
        t = p.inner_text(".sheet"); ok(tag + " 没建完会写差几段", re.search(r"差 \d+ 段|\d+ stones", t) is not None)
        ok(tag + " 结果页按钮都在屏幕里", p.evaluate("[...document.querySelectorAll('.sheet .btn')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight&&r.right<=innerWidth&&b.scrollWidth<=b.clientWidth+1})"))
        p.click("#sgP"); p.wait_for_selector(".ov img"); p.wait_for_timeout(200); n = p.evaluate("document.querySelector('.ov img').src.length"); ok(tag + " 能存成图", n > 40000)
        if SHOTS:
            import base64; open(f"{SHOTS}/{lang}{vp[0]}-card.jpg", "wb").write(base64.b64decode(p.evaluate("document.querySelector('.ov img').src").split(",")[1]))
        p.click(".ov .btn"); p.click("#sgA"); ok(tag + " 再建一次从头来", S(p, "year") == 1882 and S(p, "done") == 0)
        year(1999, 15, 7); near(0, .15); hit(); step(700); p.wait_for_selector("#sgA"); p.wait_for_timeout(450); shot("7"); t = p.inner_text(".sheet"); ok(tag + " 放上十字架就建成了", "117" in t and "100%" in t)
        if lang == "en": ok(tag + " 没有漏下的中文", not re.search(r"[\u4e00-\u9fff]", p.inner_text("#game")))
        if not PAGE:
            p.goto(base + "/game/#stack"); p.wait_for_selector("#go"); p.goto(url); p.wait_for_selector("#sgGo"); ok(tag + " 去别的游戏再回来还能玩", p.evaluate(X + ".s.ph") == "title")
        ok(tag + " 没有报错 " + " ".join(errs)[:200], not errs); c.close()
    b.close()
print("圣家堂：" + ("全部通过" if not bad else f"{len(bad)} 处不对")); sys.exit(1 if bad else 0)
