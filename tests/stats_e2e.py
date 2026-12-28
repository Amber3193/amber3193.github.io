#!/usr/bin/env python3
"""统计检查：该数的都数到了，不该发的一个字都没发。
python3 tests/stats_e2e.py
百度的脚本用空文件顶替，只看页面往 _hmt 里放了什么。"""
import http.server, json, pathlib, re, socketserver, subprocess, sys, threading
from functools import partial
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
class Srv(socketserver.ThreadingTCPServer): allow_reuse_address = True; daemon_threads = True
s = Srv(("127.0.0.1", 0), partial(H, directory=str(R))); threading.Thread(target=s.serve_forever, daemon=True).start()
B = f"http://localhost:{s.server_address[1]}"; bad = []; OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
def ck(ok, m):
    print("  ok  " if ok else "  FAIL", m)
    if not ok: bad.append(m)
P = json.loads(subprocess.check_output(["node", "-e", "const P=require('./assets/play-data.js');console.log(JSON.stringify(P.ORDER.map(k=>({k,n:P.T[k].zh[0],kind:P.T[k].kind||'',q:(P.T[k].q||P.T[k].items||[]).length}))))"], cwd=R))
with sync_playwright() as p:
    b = p.chromium.launch(channel="chrome", args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    errs = []
    def ctx(lang="zh", **k):
        c = b.new_context(viewport={"width": 390, "height": 844}, locale="zh-CN" if lang == "zh" else "en-US", reduced_motion="reduce", **k); hits = []
        def rt(r):
            u = r.request.url
            if "hm.baidu.com" in u: hits.append(u); r.fulfill(content_type="text/javascript", body="")
            elif u.startswith(B): r.continue_()
            else: r.abort()
        c.route("**/*", rt); g = c.new_page(); g.on("pageerror", lambda e: errs.append(g.url + " " + str(e))); return c, g, hits
    EV = "(window._hmt||[]).filter(x=>x[0]==='_trackEvent').map(x=>x.slice(1))"
    def evs(g): return g.evaluate(EV)
    # ---- 小测试：每一个有题目的 ----
    for t in [x for x in P if x["q"]]:
        for lang in ("zh", "en") if t["k"] in ("animal", "ennea") else ("zh",):
            c, g, _ = ctx(lang); g.goto(f"{B}/play/{t['k']}/"); g.wait_for_selector(".oo button")
            for n in range(t["q"]):
                g.locator(".oo button").nth(n % 2).click(); g.wait_for_timeout(30)
                if n == 1: g.locator(".bk").click(); g.wait_for_timeout(20); g.locator(".oo button").first.click(); g.wait_for_timeout(30)
            g.wait_for_selector(".nm"); e = evs(g); rs = [x for x in e if x[0] == "测试结果"]; st = [x[2] for x in e if x[0] == "做到第几题"]
            zh = g.evaluate("k=>Object.values(PlayData.T[k].r).map(r=>r.zh[0])", t["k"])
            ck(len(rs) == 1 and rs[0][1] == t["n"] and rs[0][2] in zh, f"{t['k']}/{lang} 结果只数一次，用中文名：{rs}")
            want = [f"第{n:02d}题" for n in range(1, t["q"] + 1) if t["q"] <= 12 or n % 5 == 0 or n == t["q"]]
            ck(st == want, f"{t['k']}/{lang} 每一题只数一次（返回重答不重复）：{len(st)}/{len(want)}")
            c.close()
    # ---- 没有题目的三个 ----
    for k, n in (("ten", 0), ("dusk", 0), ("stroke", 0)):
        T = next(x for x in P if x["k"] == k); c, g, _ = ctx(); g.goto(f"{B}/play/{k}/")
        if k == "ten": g.locator(".hold").click(); g.wait_for_timeout(900); g.locator(".hold").click()
        elif k == "dusk":
            for _i in range(7): g.locator(".oo button").first.click(); g.wait_for_timeout(60)
        else:
            bx = g.locator(".pad").bounding_box(); g.mouse.move(bx["x"] + 40, bx["y"] + 60); g.mouse.down(); g.mouse.move(bx["x"] + 200, bx["y"] + 180, steps=8); g.mouse.up()
        g.wait_for_selector(".nm"); rs = [x for x in evs(g) if x[0] == "测试结果"]; ck(len(rs) == 1 and rs[0][1] == T["n"], f"{k} 结果：{rs}"); c.close()
    # ---- 生命牌：只数做完，不数是哪张牌（从生日算出来的） ----
    c, g, _ = ctx(); g.goto(B + "/play/birth/"); g.wait_for_selector(".bsel select")
    for i, v in enumerate(("1995", "8", "17")): g.locator(".bsel select").nth(i).select_option(v)
    g.locator(".bgo").click(); g.wait_for_selector(".nm"); e = evs(g); ck(["play", "birth_done"] in e and not any(x[0] == "测试结果" for x in e) and "1995" not in json.dumps(e), f"生命牌：{e}"); c.close()
    # ---- 朋友眼中的我：数到了，但词、名字、网址都没出去 ----
    c, g, hits = ctx(); g.goto(B + "/play/words/"); g.wait_for_selector(".chips"); g.wait_for_timeout(500)
    fr = next((f for f in g.frames if f.url.endswith("/play/words/stat.html")), None); ck(fr is not None and len(hits) == 1, "双人页装了隔离的统计")
    ck(g.evaluate("![...document.scripts].some(s=>/hm\\.baidu/.test(s.src))"), "双人页自己不装百度脚本")
    ck(g.evaluate("(()=>{const f=document.querySelector('iframe');return f.getAttribute('sandbox')==='allow-scripts'})()"), "沙盒不含 allow-same-origin")
    for i in (10, 7, 6): g.locator(".chips button").nth(i).click()
    g.locator(".nmi").fill("小安"); g.locator(".btn.go").click(); g.wait_for_selector(".lk"); url = g.evaluate("decodeURIComponent(document.querySelector('.lk').textContent)")
    g.wait_for_timeout(200); e = fr.evaluate(EV); ck(["小测试动作", "朋友眼中的我", "开始"] in e and ["小测试动作", "朋友眼中的我", "生成链接"] in e, f"开始、生成链接：{e}")
    g.evaluate("h=>{location.hash=h}", "#" + url.split("#")[1]); g.wait_for_timeout(300)
    for i in (10, 6, 2): g.locator(".chips button").nth(i).click()
    g.locator(".btn.go").click(); g.wait_for_selector(".nm"); g.wait_for_timeout(300); e = fr.evaluate(EV); ck(["测试结果", "朋友眼中的我", "重合 2 个"] in e, f"重合几个：{e[-3:]}")
    al = json.dumps(e, ensure_ascii=False) + fr.evaluate("document.referrer+location.href"); ck(not re.search("小安|khg|#a=", al), "词、名字、网址里的内容没有出去")
    fr.evaluate("window.n0=_hmt.length"); g.evaluate("document.querySelector('iframe').contentWindow.postMessage({t:'amber-count',a:'测试结果',b:'朋友眼中的我',c:'小安 温柔'},'*')"); g.wait_for_timeout(100); ck(fr.evaluate("_hmt.length===window.n0"), "不在白名单里的内容会被丢掉"); c.close()
    c, g, hits = ctx(); g.goto(B + "/play/words/?me=1"); g.wait_for_selector(".chips"); g.wait_for_timeout(300); ck(not hits and g.locator("iframe").count() == 0, "自己的设备不统计"); g.locator(".chips button").first.click(); c.close()
    # ---- 谁更可能：做到第几题、对上的档位数到了；名字、票、网址都没出去 ----
    c, g, hits = ctx(); g.goto(B + "/play/likely/"); g.wait_for_selector(".oo button"); g.wait_for_timeout(500); fr = next((f for f in g.frames if f.url.endswith("/play/likely/stat.html")), None); ck(fr is not None and len(hits) == 1 and g.evaluate("![...document.scripts].some(s=>/hm\\.baidu/.test(s.src))"), "谁更可能装了隔离的统计，自己不装百度脚本")
    for k in (0, 1, 1, 0, 1, 0, 0, 1): g.locator(".oo button").nth(k).click(); g.wait_for_timeout(40)
    g.locator(".nmi").fill("小安"); g.locator(".btn.go").click(); g.wait_for_selector(".lk"); url = g.evaluate("decodeURIComponent(document.querySelector('.lk').textContent)"); g.wait_for_timeout(200); e = fr.evaluate(EV); ck([x[2] for x in e if x[0] == "做到第几题"] == [f"第{i:02d}题" for i in range(1, 9)] and ["小测试动作", "谁更可能……", "生成链接"] in e, f"谁更可能：{e}")
    g.evaluate("h=>{location.hash=h}", "#" + url.split("#")[1]); g.wait_for_timeout(300)
    for k in (1, 1, 0, 1, 0, 1, 0, 0): g.locator(".oo button").nth(k).click(); g.wait_for_timeout(40)
    g.locator(".btn.go").click(); g.wait_for_selector(".nm"); g.wait_for_timeout(300); e = fr.evaluate(EV); ck(["测试结果", "谁更可能……", "大体一致"] in e, f"谁更可能结果：{e[-3:]}"); ck(not re.search("小安|-mt|-hg|#a=", json.dumps(e, ensure_ascii=False) + fr.evaluate("document.referrer+location.href")), "谁更可能：名字、票、网址没有出去"); c.close()
    # ---- 我猜你怎么选：步骤数到了，名字没出去 ----
    c, g, hits = ctx(); g.goto(B + "/guess/"); g.wait_for_timeout(700); fr = next(f for f in g.frames if f.url.endswith("/guess/stat.html")); g.locator("input").first.fill("小安"); g.locator("button.big").first.click(); g.wait_for_timeout(300); e = fr.evaluate(EV); ck(e == [["guess", "start", "zh"]] and len(hits) == 1, f"我猜你怎么选：{e}"); c.close()
    # ---- 公开页面都装了统计（/os 是交上去的作业，不动）----
    import glob
    miss = [f for f in sorted(glob.glob(str(R / "*/index.html")) + glob.glob(str(R / "play/*/index.html")) + [str(R / "index.html")]) if not re.search(r"hm\.baidu\.com|stat\.html|location\.replace\(.*/|noindex", pathlib.Path(f).read_text("utf8")) and "/os/" not in f]
    ck(not miss, f"没装统计的公开页面：{miss}")
    # ---- 16 型人格 ----
    for lang in ("zh", "en"):
        c, g, _ = ctx(lang); g.goto(B + "/mbti/"); g.evaluate("start()")
        g.evaluate("""async()=>{const z=t=>new Promise(r=>setTimeout(r,t));let back=false;
          while(phase==='main'&&!document.getElementById('result').classList.contains('on')&&!document.getElementById('gen').classList.contains('on')){ if(document.getElementById('stage').classList.contains('on'))goOn(); if(idx===6&&!back){back=true;prev()} const d=document.querySelectorAll('.dot');pick(idx%3?2:-2,d[idx%3?5:1]);await z(250)} }"""); g.wait_for_timeout(300); n = g.evaluate("order.length")   # 还贴着中间的维度会补题，总数做完才知道
        e = evs(g); rs = [x for x in e if x[0] == "测试结果"]; st = [x[2] for x in e if x[0] == "做到第几题"]
        ck(len(rs) == 1 and rs[0][1] == "16型人格" and rs[0][2] == g.evaluate("lastCode"), f"16 型/{lang} 结果：{rs}"); ck(st == [f"第{i:02d}题" for i in range(1, n + 1) if i % 5 == 0 or i == n], f"16 型/{lang} 题数 {len(st)}")
        g.evaluate("I18N.set?I18N.set(I18N.lang==='en'?'zh':'en'):0"); g.evaluate("lastReport()"); g.wait_for_timeout(200); ck(len([x for x in evs(g) if x[0] == "测试结果"]) == 1, "再打开报告、换语言都不重复数")
        if lang == "zh":
            g.evaluate("startFn()"); g.evaluate("async()=>{const z=t=>new Promise(r=>setTimeout(r,t));while(!document.getElementById('fnres').classList.contains('on')){const d=document.querySelectorAll('.dot');pick(idx%2?1:-1,d[idx%2?3:1]);await z(245)}}"); e = evs(g); rs = [x for x in e if x[1] == "荣格八维" and x[0] == "测试结果"]; ck(len(rs) == 1 and re.fullmatch("[SNTF][ei]", rs[0][2]) is not None, f"八维最高的一项：{rs}")
        c.close()
    # ---- 恋爱安全感 ----
    for lang in ("zh", "en"):
        c, g, _ = ctx(lang); g.goto(B + "/attachment/"); g.locator("#startBtn").click(); i = 0
        while g.locator("#quiz").is_visible() and i < 60: g.locator("#opts > *").first.click(); g.wait_for_timeout(330); i += 1
        g.wait_for_timeout(500); e = evs(g); rs = [x for x in e if x[0] == "测试结果"]; st = [x[2] for x in e if x[0] == "做到第几题"]
        ck(len(rs) == 1 and rs[0][1] == "恋爱安全感" and rs[0][2] in ("稳定港湾型", "确认雷达型", "独立星球型", "靠近又后退型"), f"恋爱安全感/{lang}：{rs}"); ck(st == ["第05题", "第10题", "第15题", "第20题", "第22题"], f"恋爱安全感/{lang} 题数：{st}")
        ck(g.locator(".who button").count() == 3, "恋爱安全感结果页有自愿的一行"); c.close()
    # ---- 心境自评：不发结果 ----
    src = (R / "mind/js/app.js").read_text("utf8") + (R / "mind/index.html").read_text("utf8"); ck("Count." not in src and "count.js" not in src, "心境自评不接结果统计")
    # ---- 塔罗 ----
    for lang, q, want in (("zh", "他还喜欢我吗，小王会不会回来", "感情"), ("en", "Should I change my job this year?", "工作 / 学业"), ("zh", "", "没写问题")):
        c, g, _ = ctx(lang); g.goto(B + "/tarot/"); g.wait_for_timeout(300); g.evaluate("q=>{setSpread('three');document.getElementById('question').value=q;startRitual();picked=pool.slice(0,SPREADS[playKey].count);revealReading()}", q); g.wait_for_timeout(300); e = [x for x in evs(g) if x[0] == "塔罗"]
        ty = [x[2] for x in e if x[1] == "问题类型"]; ck(ty == ([want] if want else []), f"塔罗问题类型/{lang}：{ty}"); ck([x[2] for x in e if x[1] == "牌阵"] == ["时间线"], "塔罗牌阵用中文名")
        ck(not q or (q not in json.dumps(evs(g), ensure_ascii=False) and "小王" not in json.dumps(evs(g), ensure_ascii=False)), "塔罗问题原文没有出去"); c.close()
    c, g, _ = ctx(); g.goto(B + "/tarot/"); g.wait_for_timeout(300); g.evaluate("document.getElementById('question').value='我不想活了';startRitual()"); g.wait_for_timeout(300); ck(not [x for x in evs(g) if x[0] == "塔罗"], "像在求助的问题：不抽牌，什么都不数"); c.close()
    c, g, _ = ctx(); g.goto(B + "/tarot/"); ck(g.evaluate("Object.keys(SPREADS).every(k=>SP_ZH[k]===SPREADS[k].name)&&Object.keys(TOPICS).filter(k=>k!=='auto').every(k=>TP_ZH[k]===TOPICS[k].label)"), "牌阵、类型的中文名和页面一致"); c.close()
    # ---- 听歌台 ----
    c, g, _ = ctx("en"); g.goto(B + "/radio/?t=14"); g.wait_for_function("au.readyState>=1", timeout=20000); g.evaluate("au.muted=true;play()"); g.wait_for_timeout(3000); ck(not [x for x in evs(g) if x[0] == "听歌台"], "刚点开几秒不算播放")
    g.evaluate("au.currentTime=100"); g.wait_for_timeout(1500); ck(not [x for x in evs(g) if x[0] == "听歌台"], "拖进度条不算听")
    g.evaluate("au.currentTime=0;au.playbackRate=16"); g.wait_for_function("(window._hmt||[]).some(x=>x[2]==='播放')", timeout=15000); ck(["听歌台", "播放", "留白"] in evs(g), "听满 10 秒算一次播放，歌名用中文")
    g.wait_for_function("(window._hmt||[]).some(x=>x[2]==='听完')", timeout=40000); e = [x for x in evs(g) if x[0] == "听歌台"]; ck(e.count(["听歌台", "听完", "留白"]) == 1 and e.count(["听歌台", "播放", "留白"]) == 1, f"听完一次只数一次：{e}")
    g.wait_for_timeout(600); g.evaluate("au.pause();select(1);shareOpen()"); g.locator("#shG button").nth(0).click(); g.locator("#shG button").nth(1).click(); e = evs(g); ck(["听歌台", "分享", "附带条款"] in e and ["听歌台", "分享", "整个听歌台"] in e, "分享数到歌"); c.close()
    # ---- 自愿的一行 ----
    for lang in ("zh", "en"):
        c, g, _ = ctx(lang); g.goto(B + "/play/animal/"); n = next(x["q"] for x in P if x["k"] == "animal")
        for _i in range(n): g.locator(".oo button").first.click(); g.wait_for_timeout(40)
        g.wait_for_selector(".who"); tx = g.locator(".who").inner_text(); ck(("Female" in tx) == (lang == "en") and g.locator(".who button").count() == 3, f"性别这一行/{lang}：{tx!r}")
        if OUT: OUT.mkdir(exist_ok=True); g.wait_for_timeout(400); g.screenshot(path=OUT / f"who-play-{lang}.png", full_page=True)
        g.locator(".who button").nth(0).click(); ck([x for x in evs(g) if x[0] == "访客性别"] == [["访客性别", "女生", next(x["n"] for x in P if x["k"] == "animal")]], "点了才发，只发一次")
        g.reload()
        for _i in range(n): g.locator(".oo button").first.click(); g.wait_for_timeout(40)
        g.wait_for_selector(".nm"); ck(g.locator(".who").count() == 0, "点过以后不再问"); c.close()
    ck("只数" in (R / "quiz/index.html").read_text("utf8"), "全部测试页说清楚只数总数"); ck(not errs, f"没有脚本错误 {errs[:3]}")
    b.close()
print("\n没通过：" + "\n".join(bad) if bad else "\n通过"); sys.exit(bool(bad))
