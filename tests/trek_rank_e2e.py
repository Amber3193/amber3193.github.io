"""提灯夜行接朋友榜 + 历史最高：两部手机真玩（中转站在本机跑，不碰线上数据）。
python3 tests/trek_rank_e2e.py   RELAY=目录 可以指定还没推送的中转站代码"""
import json, os, pathlib, re, subprocess, sys, time, urllib.request
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; D = pathlib.Path(os.environ.get("RELAY", "/tmp/rank-relay-src")); OUT = os.environ.get("SHOTS"); bad = []; errs = []
if "RELAY" not in os.environ:
    D.mkdir(exist_ok=True); subprocess.run(f"git -C {R} fetch -q origin rank-relay && git -C {R} archive FETCH_HEAD | tar x -C {D}", shell=True, check=True)
B, API = "http://127.0.0.1:8113", "https://amber319-rank.netlify.app/r"
web = subprocess.Popen([sys.executable, "-m", "http.server", "8113", "-d", str(R)], stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); srv = subprocess.Popen(["node", str(D / "dev.mjs"), "8142"]); time.sleep(.8)
def ok(m, c):
    print(("ok   " if c else "FAIL ") + m)
    if not c: bad.append(m)
def relay(r):
    q = urllib.request.Request("http://127.0.0.1:8142/", data=r.request.post_data_buffer, headers={"origin": "https://amber319.com", "content-type": "text/plain"})
    r.fulfill(status=200, body=urllib.request.urlopen(q).read(), headers={"access-control-allow-origin": "*", "content-type": "application/json"})
def post(x): return json.loads(urllib.request.urlopen(urllib.request.Request("http://127.0.0.1:8142/", data=json.dumps(x).encode(), headers={"origin": "x"})).read())
LOSE = "Game.games.trek.test.auto([]);for(let i=0;i<9000&&Game.state==='play';i++)Game.games.trek.update(1/60)"
try:
    with sync_playwright() as pw:
        br = pw.chromium.launch(channel="chrome")
        def dev(lang):
            c = br.new_context(viewport={"width": 390, "height": 760}, device_scale_factor=2, has_touch=True, is_mobile=True, permissions=["clipboard-read", "clipboard-write"]); c.route("**/*", lambda r: r.continue_() if "127.0.0.1" in r.request.url else r.abort()); c.route(API, relay)
            c.add_init_script(f"localStorage.getItem('amber_lang')||localStorage.setItem('amber_lang','{lang}')"); p = c.new_page(); p.on("pageerror", lambda e: errs.append(str(e))); return p
        shot = lambda p, n: OUT and p.screenshot(path=f"{OUT}/rk-{n}.png")
        def play(p, sc):   # 拿到 sc 分，然后把灯掉光
            p.evaluate("Game.games.trek.test.score(%d)" % sc); p.evaluate(LOSE); p.wait_for_selector(".sheet .big")
        a = dev("zh"); a.goto(B + "/game/#trek"); a.wait_for_selector("[data-n]"); ok("没开过榜时，开始页不多出东西", a.locator(".rk").count() == 0)
        a.click('[data-n="0"]'); play(a, 500); a.wait_for_timeout(500); ok("输了能排名，也能重来", a.locator("#retry").count() == 1 and "排个名" in a.inner_text(".rk")); shot(a, "1")
        a.click(".rk .btn"); a.fill(".rkf input", "小林"); a.click(".rkf .btn"); a.wait_for_selector(".rkl .me"); a.wait_for_timeout(400); link = a.evaluate("navigator.clipboard.readText()"); print("    " + link)
        t = a.inner_text(".rk"); ok("上榜，写着历史最高", "历史最高：你自己" in t and "分" in t); ok("链接能直接进提灯夜行", "#trek." in link and len(link.split(" ")[-1]) < 60)
        f = dev("zh"); u = B + "/game/#" + link.split("#")[1]; f.goto(u); f.wait_for_selector(".rkl"); f.wait_for_timeout(500); ok("朋友点开就看到榜和六个地方", "小林" in f.inner_text(".rk") and f.locator("[data-n]").count() == 6); shot(f, "2")
        ok("开始页没有盖住返回键", f.evaluate("document.querySelector('.sheet').getBoundingClientRect().top>=44"))
        f.click('[data-n="0"]'); play(f, 900); f.fill(".rkf input", "阿哲"); f.click(".rkf .btn"); f.wait_for_selector(".rkl .me"); f.wait_for_timeout(400); ok("朋友排第一，拿到「提灯人」", "提灯人" in f.locator(".rkl li").first.inner_text()); shot(f, "3")
        a.click("#retry"); a.evaluate(LOSE); a.wait_for_selector(".rkl .me"); a.wait_for_timeout(400); t = a.inner_text(".rk"); print("    " + t.replace("\n", " | ")); ok("再玩一次自动上榜，写清差多少", "就追上阿哲" in t); ok("历史最高是阿哲，也写着自己的最高", "历史最高：阿哲" in t and "你的最高" in t)
        code = link.split(".")[-1]; s = post({"a": "top", "r": code, "g": "trek", "id": "fake-player-00000000"}); ok("服务端两个人、历史最高对得上", len(s["rows"]) == 2 and s["all"]["n"] == "阿哲" and s["all"]["s"] == s["rows"][0]["s"])
        a.goto(u.replace("trek.", "stack.")); a.wait_for_selector(".rk .rkh"); ok("叠高同一群人，成绩分开", "这周还没有人上榜" in a.inner_text(".rk"))
        e = dev("en"); e.goto(u); e.wait_for_selector(".rkl"); t = e.inner_text(".rk").replace("小林", "").replace("阿哲", ""); ok("英文没有漏下的中文", "Best ever" in t and not re.search("[\u4e00-\u9fff]", t)); shot(e, "4")
        ok("没有脚本错误 " + "; ".join(errs), not errs); br.close()
finally: srv.kill(); web.kill()
print("\n" + ("没过：\n" + "\n".join(bad) if bad else "朋友榜 ALL OK")); sys.exit(bool(bad))
