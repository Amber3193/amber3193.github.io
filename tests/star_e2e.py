#!/usr/bin/env python3
"""星盘与每日运势：像真人一样走一遍（中英文 × 手机、小屏、电脑）。python3 tests/star_e2e.py"""
import http.server, json, pathlib, re, socketserver, sys, threading
from functools import partial
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class Srv(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
s = Srv(("127.0.0.1", 0), partial(H, directory=str(R))); threading.Thread(target=s.serve_forever, daemon=True).start(); B = f"http://localhost:{s.server_address[1]}"; bad = []
def ck(ok, m):
    print("  ok  " if ok else "  FAIL", m)
    if not ok: bad.append(m)
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
    for lang in ("zh", "en"):
        for w, h in ((390, 844), (320, 568), (1280, 800)):
            T = f"{lang}/{w}"; errs = []; reqs = []
            c = b.new_context(viewport={"width": w, "height": h}, locale="zh-CN" if lang == "zh" else "en-US", timezone_id="Asia/Seoul", reduced_motion="reduce"); g = c.new_page(); g.on("pageerror", lambda e: errs.append(str(e))); g.on("console", lambda m: errs.append(m.text) if "[i18n]" in m.text else None)
            def rt(r):
                reqs.append(r.request.url + (r.request.post_data or "")); r.continue_() if r.request.url.startswith(B) else r.abort()
            g.route("**/*", rt); wide = lambda: g.evaluate("document.documentElement.scrollWidth<=innerWidth")
            cjk = lambda: lang == "zh" or not re.search("[\u3400-\u9fff]", g.evaluate("(()=>{const b=document.body.cloneNode(true);b.querySelectorAll('script,[data-i18n-switch]').forEach(x=>x.remove());return b.textContent})()"))
            g.goto(B + "/star/"); g.wait_for_selector(".s12 button"); ck(g.locator(".s12 button").count() == 12 and wide(), f"{T} 先选星座")
            g.locator(".s12 button").nth(4).click(); g.wait_for_selector(".ar"); ck(g.locator(".ar>div").count() == 4 and g.locator(".wk button").count() == 7 and g.locator(".ev").count() == 5 and wide() and cjk(), f"{T} 星座运势完整")
            ck(g.evaluate("(()=>{const i=Math.floor(StarCore.lon('Moon',new Date())/30),x=I18N.lang==='en'?1:0,s=document.querySelector('.cap2').textContent;return s.includes(StarData.S[i][0][x])&&s.includes(StarData.MS[i][x])})()"), f"{T} 月亮在哪个座，心情就说哪个座")
            g.reload(); g.wait_for_selector(".ar"); ck(g.locator('.ch [aria-pressed="true"]').get_attribute("data-s") == "4", f"{T} 记得上次选的星座")
            a = g.locator(".hd h1").inner_text(); g.locator(".wk button").nth(1).click(); ck(g.locator(".hd h1").inner_text() != a and g.locator('.wk [aria-pressed="true"]').get_attribute("data-d") == "1", f"{T} 能看明天，话不一样")
            g.locator('.tabs [data-go="chart"]').click(); g.locator("#go").click(); e1 = g.locator("#er").inner_text()
            for k, v in (("y", "1990"), ("m", "2"), ("d", "30")): g.select_option("#" + k, v)
            g.locator("#go").click(); e2 = g.locator("#er").inner_text(); g.select_option("#m", "7"); g.locator("#go").click(); e3 = g.locator("#er").inner_text(); g.select_option("#h", "12"); g.select_option("#i", "0")
            g.locator("#c").fill("zzzz"); g.locator("#go").click(); g.wait_for_timeout(250); e4 = g.locator("#er").inner_text(); ck(len({e1, e2, e3, e4}) == 4 and all((e1, e2, e3, e4)), f"{T} 漏填、填错都有话说")
            g.locator("#c").fill("水原" if lang == "zh" else "suwon"); g.wait_for_selector("#sg button"); g.locator("#c").fill("成都" if lang == "zh" else "Chengdu"); g.locator("#go").click(); g.wait_for_selector(".whl")   # 打全城市名，不点名单也行
            ck(("夏令时" if lang == "zh" else "Daylight") in g.locator("#app").inner_text(), f"{T} 1990 年夏天：说明已换算夏令时")
            for q in g.locator(".whl [data-p]").all(): q.focus(); g.keyboard.press("Enter"); 
            ck(g.locator(".whl [data-p]").count() == 10 and "undefined" not in g.locator("#app").inner_text() and "{" not in g.locator("#app").inner_text(), f"{T} 十颗星都能点")
            g.evaluate("document.querySelectorAll('.li').forEach(d=>d.open=true)"); n = g.locator(".li").count(); ck(n == 30 and g.evaluate("[...document.querySelectorAll('.li')].every(d=>[...d.querySelectorAll('p')].pop().textContent.length>7)") and wide() and cjk(), f"{T} 报告 {n} 项都有解释")
            pc = [int(x) for x in re.findall(r"(\d+)%", g.locator(".sec").nth(1).inner_text())]; ck(sum(pc[:4]) == 100 and sum(pc[4:]) == 100, f"{T} 比例加起来是 100：{pc}")
            g.locator("[data-act=save]").click(); g.wait_for_selector(".ov img"); ck(g.evaluate("new Promise(r=>{const i=document.querySelector('.ov img');i.decode().then(()=>r(i.naturalWidth===1080))})"), f"{T} 星盘能存图"); g.locator(".ov button").click()
            g.locator(".ac1 [data-go=today]").click(); g.wait_for_selector(".ar"); ck(g.locator('.ch [data-s="me"]').get_attribute("aria-pressed") == "true" and cjk() and "undefined" not in g.locator("#app").inner_text(), f"{T} 我的今日"); g.locator("[data-act=save]").click(); g.wait_for_selector(".ov img"); g.keyboard.press("Escape"); ck(g.locator(".ov").count() == 0, f"{T} 运势能存图、能关")
            ev = json.dumps(g.evaluate("window._hmt||[]"), ensure_ascii=False); ck("看自己的" in ev and not re.search("1990|成都|Chengdu", ev + " ".join(reqs)), f"{T} 数到了，生日和城市没发出去")
            g.locator("[data-i18n-switch]").click(); g.wait_for_timeout(100); ck(g.locator(".ar").count() == 1, f"{T} 能切换语言"); g.locator("[data-i18n-switch]").click()
            g.locator('.tabs [data-go="chart"]').click(); g.locator("[data-act=edit]").click(); ck(g.locator("#y").input_value() == "1990" and g.locator("#c").input_value() != "", f"{T} 改生日时原来的还在"); g.locator("#nt").check(); g.locator("#go").click(); g.wait_for_selector(".whl"); ck(g.locator(".big3>div").count() == 2 and g.locator(".li").count() == 18 and cjk(), f"{T} 不知道几点也能看")
            g.locator("[data-act=del]").click(); g.locator("[data-act=del]").click(); g.wait_for_timeout(100); ck("1990" not in g.evaluate("localStorage.getItem('amber_star_v1')||''") and g.locator("#y").count() == 1, f"{T} 清除生日")
            g.evaluate("localStorage.setItem('amber_star_v1','{\"b\":{\"y\":1990,\"m\":7,\"d\":1,\"h\":3,\"i\":0,\"tz\":\"No/Where\",\"lat\":1,\"lng\":1},\"s\":99}')"); g.reload(); g.wait_for_selector("#y"); ck(True, f"{T} 存的东西坏了也打得开"); ck(not errs, f"{T} 没有报错：{errs[:3]}"); c.close()
    b.close()
print("\n没过：\n- " + "\n- ".join(bad) if bad else "\n星盘 ALL OK"); sys.exit(bool(bad))
