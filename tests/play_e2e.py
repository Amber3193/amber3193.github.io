#!/usr/bin/env python3
"""小测试 · 真实浏览器回归：9 个测试 × 中英文，从打开玩到结果、存图、换语言、断存储。  python3 tests/play_e2e.py [截图目录]"""
import sys, re, math, threading, http.server, functools, pathlib
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
H = type("H", (http.server.SimpleHTTPRequestHandler,), {"log_message": lambda *a: None})
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(R))); threading.Thread(target=srv.serve_forever, daemon=True).start(); B = f"http://127.0.0.1:{srv.server_port}"
ZH = re.compile(r"[㐀-鿿]"); bad = []
def ck(ok, m):
    if not ok: bad.append(m); print("FAIL", m)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    def ctx(lang, w=390, h=844, **k):
        c = b.new_context(viewport={"width": w, "height": h}, device_scale_factor=2, has_touch=w < 700, is_mobile=w < 700, locale="zh-CN" if lang == "zh" else "en-US", **k)
        c.route(re.compile(r"^https?://(?!127\.0\.0\.1)"), lambda r: r.abort()); pg = c.new_page()
        pg.on("pageerror", lambda e: ck(False, f"{lang} js error {e}")); pg.on("console", lambda m: ck("[i18n]" not in m.text, m.text)); return c, pg
    def nofit(pg, m): ck(pg.evaluate("document.documentElement.scrollWidth<=innerWidth"), m + " 横向溢出")
    def play(pg, i):
        if i == "ten":
            pg.locator(".hold").click(); pg.wait_for_timeout(2300); pg.locator(".hold").click()
        elif i == "dusk":
            for n in range(7): pg.locator(".duskw button").nth(n % 2).click(); pg.wait_for_timeout(60)
        elif i == "stroke":
            q = pg.locator(".pad").bounding_box(); x = lambda t: (q["x"] + q["width"] * (.12 + .76 * t), q["y"] + q["height"] * (.5 + .2 * math.sin(t * 8)))
            pg.mouse.move(*x(0)); pg.mouse.down(); [pg.mouse.move(*x(k / 60)) for k in range(61)]; pg.mouse.up()
        elif pg.evaluate("i => !!PlayData.T[i].items", i):
            n = pg.evaluate("i => PlayData.T[i].items.length", i); ck("fn" in pg.locator(".pl").inner_html(), f"{i} 开头要有说明")
            for k in range(n):
                ck(pg.locator(".oo button").count() == 5, f"{i} 第 {k} 句选项数"); nofit(pg, f"{i} 第 {k} 句")
                if OUT and k == 0: pg.screenshot(path=OUT / f"start-{i}-{pg.evaluate('I18N.lang')}.png")
                pg.locator(".oo button").nth((k * 3 + len(i)) % 5).click(); pg.wait_for_timeout(260)
        else:
            for n in range(6):
                ck(pg.locator(".oo button").count() == 4, f"{i} Q{n} 选项数"); nofit(pg, f"{i} Q{n}")
                if OUT and n == 1 and i == "city": pg.screenshot(path=OUT / f"q-{pg.evaluate('I18N.lang')}.png")
                pg.locator(".oo button").nth((n * 7 + len(i)) % 4).click(); pg.wait_for_timeout(330)
        pg.wait_for_selector(".ap.on", timeout=6000); pg.wait_for_timeout(1400)
    for lang in ("zh", "en"):
        c, pg = ctx(lang); pg.goto(B + "/play/"); ck(pg.locator(".tiles a").count() == 11, "列表 11 个"); nofit(pg, "列表")
        ids = pg.evaluate("PlayData.ORDER")
        for i in ids:
            pg.goto(B + f"/play/{i}/"); pg.wait_for_selector(".pl")
            if OUT and i in ("ten", "dusk", "stroke"): pg.screenshot(path=OUT / f"start-{i}-{lang}.png")
            play(pg, i); tx = pg.locator("body").inner_text(); nofit(pg, f"{i} 结果")
            ck("undefined" not in tx and "NaN" not in tx, f"{i} {lang} 有 undefined/NaN"); 
            if lang == "en": ck(not ZH.search(tx.replace("中文", "")), f"{i} 英文页有中文: {ZH.findall(tx)}")
            if OUT: pg.screenshot(path=OUT / f"res-{i}-{lang}.png", full_page=True)
            pg.locator(".btn.pri").first.click(); pg.wait_for_selector(".ov img"); ck(pg.evaluate("(async()=>{const i=document.querySelector('.ov img');await i.decode();return i.naturalWidth===1080&&i.naturalHeight===1440})()"), f"{i} 存图尺寸")
            if OUT:
                import base64; (OUT / f"card-{i}-{lang}.jpg").write_bytes(base64.b64decode(pg.locator(".ov img").get_attribute("src").split(",")[1]))
            pg.keyboard.press("Escape"); ck(pg.locator(".ov").count() == 0, "Esc 关不掉")
            if i == "love":   # 结果页换语言：结果不变、不重新开始
                n0 = pg.locator(".nm").inner_text(); pg.locator("[data-i18n-switch]").click(); pg.wait_for_timeout(200); n1 = pg.locator(".nm").inner_text(); ck(n0 != n1, "换语言没生效"); pg.locator("[data-i18n-switch]").click(); ck(pg.locator(".nm").inner_text() == n0, "换回来结果变了")
        pg.goto(B + "/play/"); ck(pg.locator(".tiles i").count() == 11, "列表没记住结果")
        if OUT: pg.wait_for_timeout(300); pg.screenshot(path=OUT / f"list-{lang}.png", full_page=True)
        evs = pg.evaluate("JSON.stringify(window._hmt||[])"); pg.goto(B + "/"); pg.wait_for_timeout(700); ck(pg.locator("#works a.more").count() == 1 and pg.locator("section .work.wide").count() == 5, "首页每区一个 + 更多测试"); pg.goto(B + "/quiz/"); pg.wait_for_timeout(400); ck(pg.locator(".pg a").count() == 12 and pg.locator("a.row").count() == 3, "全部测试页 3 + 3 + 9"); pg.goto(B + "/"); pg.wait_for_timeout(500); nofit(pg, "首页")
        if OUT: pg.screenshot(path=OUT / f"homefull-{lang}.png", full_page=True)
        c.close()
    # 返回上一题
    c, pg = ctx("zh"); pg.goto(B + "/play/city/"); q1 = pg.locator(".qq").inner_text(); pg.locator(".oo button").first.click(); pg.wait_for_timeout(400); pg.locator(".bk").click(); ck(pg.locator(".qq").inner_text() == q1, "返回上一题")
    # 连点同一题两个选项只算一次
    pg.evaluate("(()=>{const b=document.querySelectorAll('.oo button');b[0].click();b[1].click()})()"); pg.wait_for_timeout(400); ck(pg.locator(".bars .on").count() == 2, "连点算了两次"); c.close()
    # 统计里只有动作名，没有结果
    c, pg = ctx("zh"); pg.goto(B + "/play/animal/"); play(pg, "animal"); e = pg.evaluate("(window._hmt||[]).filter(x=>x[0]==='_trackEvent'&&x[1]==='play').map(x=>x[2])"); ck(e == ["animal_start", "animal_done"], f"统计 {e}"); c.close()
    # 存储被禁用也能玩完；减少动态效果也能出结果
    c, pg = ctx("zh", reduced_motion="reduce"); pg.add_init_script("Object.defineProperty(window,'localStorage',{get(){throw new Error('blocked')}})"); pg.goto(B + "/play/work/"); play(pg, "work"); ck(pg.locator(".nm").count() == 1, "禁用存储时出不了结果"); c.close()
    # 电脑宽度
    for i in ("animal", "dusk"):
        c, pg = ctx("zh", 1280, 860); pg.goto(B + f"/play/{i}/"); play(pg, i); nofit(pg, f"电脑 {i}"); 
        if OUT: pg.screenshot(path=OUT / f"desk-{i}.png")
        c.close()
    c, pg = ctx("zh", 1280, 860); pg.goto(B + "/"); pg.wait_for_timeout(600); 
    b.close()
print("FAILED %d" % len(bad) if bad else "ALL OK"); sys.exit(bool(bad))
