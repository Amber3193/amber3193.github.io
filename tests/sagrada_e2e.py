"""一天 · 圣家堂：真实浏览器里从 1882 年点到 2026 年，中英文、三种屏幕。改了 game/sagrada.js 必跑。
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
    for lang, vp in [(("zh", (390, 760)), ("en", (360, 600)), ("en", (1280, 760)))[int(i)] for i in os.environ.get("ONLY", "012")]:
        tag = f"{lang} {vp[0]}×{vp[1]}"; m = vp[0] < 800
        c = b.new_context(viewport={"width": vp[0], "height": vp[1]}, device_scale_factor=1, has_touch=m, is_mobile=m)
        c.route("**/*", lambda r: r.continue_() if r.request.url.startswith((base, "data:", "blob:")) else r.abort())
        c.add_init_script(f"localStorage.setItem('amber_lang','{lang}')"); p = c.new_page(); errs = []; p.on("pageerror", lambda e: errs.append(str(e)))
        shot = lambda n: SHOTS and (p.evaluate(X + ".draw()"), p.wait_for_timeout(1400), p.screenshot(path=f"{SHOTS}/{lang}{vp[0]}-{n}.png"))
        tap = lambda x, y: p.touchscreen.tap(x, y) if m else p.mouse.click(x, y)
        step = lambda n: p.evaluate(f"{X}.step({n})")
        p.goto(url); p.wait_for_selector("#sgG", timeout=60000); p.wait_for_timeout(600); p.evaluate(X + ".pause(true)"); step(60); shot("t")
        ok(tag + " 开头的按钮在屏幕里", p.evaluate("[...document.querySelectorAll('.sg-t button')].filter(b=>b.textContent).every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight&&r.width<=innerWidth})"))
        p.click("#sgG"); n = p.evaluate(X + ".STEP.length"); step(200); ok(tag + " 从 1882 年的空地开始", S(p, "at") == 0 and p.evaluate(f"{X}.s.tops.slice(0,29).every(t=>t===0)")); out, words, prev = [], [], None
        for i in range(n):
            if S(p, "at") != i: out.append(f"第{i}步没接上，停在{S(p, 'at')}"); break
            step(200); p.evaluate(X + ".draw()"); guard = 0
            while S(p, "left") > 0 and guard < 24:
                guard += 1
                q = p.evaluate(f"()=>{{const X={X};X.draw();return X.s.seeds.filter(s=>!s.gone).map(s=>X.proj(s.p))}}")
                if not q: step(60); continue
                x, y, _ = q[0]
                if not (6 < x < vp[0] - 6 and 64 < y < vp[1] - 20): out.append(f"{S(p, 'step.y')} 的光在屏幕外 {x:.0f},{y:.0f}")
                k = S(p, "left"); tap(x, y); step(130)
                if S(p, "left") != k - 1: out.append(f"{S(p, 'step.y')} 点了光没反应")
                if i in (0, 1, 3, 10) and guard == 1: shot(f"{i}a")
            t = p.inner_text(".sg-c").strip(); words.append(t)
            if not t: out.append(f"第{i}步没有字")
            over = p.evaluate("()=>{const r=document.querySelector('.sg-c').getBoundingClientRect(),y=document.querySelector('.sg-y').getBoundingClientRect();return r.bottom>innerHeight||y.top<innerHeight*.4&&innerHeight>700}")
            if over: out.append(f"第{i}步的字出界")
            step(200); shot(f"{i:02d}")
            for _ in range(20):
                if S(p, "at") != i: break
                step(60)
        ok(tag + " 一束一束点到 2026 年 " + "；".join(out)[:300], not out and S(p, "at") == n)
        full = p.evaluate(f"{X}.s.tops.map((t,i)=>t>={X}.full(i)-.01).every(Boolean)"); ok(tag + " 每一部分都长到了头", full); ok(tag + " 每一步的字都不一样", len(set(words)) == n)
        step(480); ok(tag + " 建完以后可以随便看", p.locator(".sg-tools button:visible").count() == 5); shot("end")
        ok(tag + " 四个按钮都在屏幕里", p.evaluate("[...document.querySelectorAll('.sg-tools button')].every(b=>{const r=b.getBoundingClientRect();return r.bottom<=innerHeight&&r.right<=innerWidth&&r.height>=44})"))
        names = []
        for j in (13, 8):
            x, y, _ = p.evaluate(f"()=>{{const X={X};X.draw();return X.proj({[[0, 13.5, 0] if j == 13 else [0, 10, -2.35]][0]})}}"); tap(x, y); step(5); names.append(p.inner_text(".sg-c"))
        ok(tag + " 点塔会说出名字 " + "/".join(names), re.search("耶稣塔|Jesus", names[0]) and re.search("圣母塔|Mary", names[1]))
        a0 = S(p, "off[0]"); p.mouse.move(vp[0] / 2, 260); p.mouse.down(); p.mouse.move(vp[0] / 2 + 90, 270, steps=6); p.mouse.up(); ok(tag + " 拖动能环顾", abs(S(p, "off[0]") - a0) > .2)
        p.click("#sgI"); step(240); ok(tag + " 能走进去", S(p, "in") == 1); shot("in"); p.mouse.move(vp[0] / 2, 300); p.mouse.down(); p.mouse.move(vp[0] / 2 + 60, 380, steps=5); p.mouse.up(); step(900); shot("in2"); p.click("#sgI"); step(240); ok(tag + " 也能出来", S(p, "in") == 0)
        p.click("#sgH"); step(200); shot("hour"); p.click("#sgP"); p.wait_for_selector(".ov img"); p.wait_for_timeout(300); z = p.evaluate("document.querySelector('.ov img').src.length"); ok(tag + " 能存成图", z > 40000)
        if SHOTS:
            import base64; open(f"{SHOTS}/{lang}{vp[0]}-card.jpg", "wb").write(base64.b64decode(p.evaluate("document.querySelector('.ov img').src").split(",")[1]))
        p.click(".ov .btn")
        if lang == "en": ok(tag + " 没有漏下的中文", not re.search(r"[\u4e00-\u9fff]", "".join(words) + p.inner_text("#game").replace("中文", "")))
        p.click("#sgA"); step(200); ok(tag + " 从头看回到空地", S(p, "at") == 0)
        p.evaluate(X + ".go(7)"); step(10)
        if not PAGE:
            p.goto(base + "/game/#stack"); p.wait_for_selector("#go"); ok(tag + " 别的游戏不受影响", p.evaluate("!document.getElementById('game').classList.contains('sky')")); p.goto(url); p.wait_for_selector("#sgG", timeout=60000); p.click("#sgG"); ok(tag + " 下次接着看", S(p, "at") == 7)
        ok(tag + " 没有报错 " + " ".join(errs)[:200], not errs); c.close()
    b.close()
print("圣家堂：" + ("全部通过" if not bad else f"{len(bad)} 处不对")); sys.exit(1 if bad else 0)
