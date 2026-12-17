#!/usr/bin/env python3
"""小测试 · 真实浏览器回归：每个测试 × 中英文，从打开玩到结果、存图、换语言、断存储。  python3 tests/play_e2e.py [截图目录]"""
import sys, re, math, json, subprocess, threading, http.server, functools, pathlib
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
        if i == "birth":
            ck("不保存" in pg.locator(".pl").inner_text() or "isn't saved" in pg.locator(".pl").inner_text(), "生命牌开头要说明生日不保存"); nofit(pg, "birth 开头")
            if OUT: pg.screenshot(path=OUT / f"start-birth-{pg.evaluate('I18N.lang')}.png")
            pg.locator(".bgo").click(); ck(pg.locator(".bmsg").inner_text() != "" and pg.locator(".nm").count() == 0, "生命牌：没选生日不该出结果")
            pg.locator(".bsel select").nth(0).select_option("1999"); pg.locator(".bsel select").nth(1).select_option("2"); pg.locator(".bsel select").nth(2).select_option("30"); pg.locator(".bgo").click()
            ck(pg.locator(".bmsg").inner_text() != "" and pg.locator(".nm").count() == 0, "生命牌：2 月 30 日不该出结果")
            pg.locator(".bsel select").nth(0).select_option("2026"); pg.locator(".bsel select").nth(1).select_option("12"); pg.locator(".bsel select").nth(2).select_option("31"); pg.locator(".bgo").click(); ck(pg.locator(".nm").count() == 0, "生命牌：还没到的日子不该出结果")
            pg.locator(".bsel select").nth(0).select_option("1969"); pg.locator(".bsel select").nth(1).select_option("4"); pg.locator(".bsel select").nth(2).select_option("7"); pg.locator(".bgo").click(); pg.wait_for_selector(".ap.on", timeout=6000); tx = pg.locator(".ap").inner_text()
            ck("7" in tx and "1980" in tx and "1 + 9 + 8 + 0 = 18" in tx and "1 + 8 = 9" in tx, f"生命牌：结果里要有算式：{tx[:200]}")
            ck(pg.locator(".nm").inner_text() in ("月亮 · 隐士", "The Moon · The Hermit"), "生命牌：1969-04-07 应是月亮 + 隐士")
            ck("1969" not in pg.evaluate("JSON.stringify(localStorage)") and "1969" not in pg.evaluate("JSON.stringify(window._hmt||[])"), "生命牌：生日不该写进本机存储，也不该进统计")
        elif i == "ten":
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
        elif i == "talent":   # 隐藏天赋：三屏多选 + 八张「做完以后」+ 羡慕谁 + 两次追问
            for n in range(14):
                nofit(pg, f"{i} 第 {n} 屏")
                if pg.locator(".oo.mult").count():
                    for k in (n % 8, (n + 3) % 8): pg.locator(".oo button").nth(k).click()
                    pg.locator(".go").click()
                else: pg.locator(".oo button").nth(n % pg.locator(".oo button").count()).click(); pg.wait_for_timeout(300)
        elif pg.evaluate("i => PlayData.T[i].kind === 'duo'", i):   # 双人：自己选三个 → 拿到链接 → 朋友从链接进来选三个
            pg.wait_for_selector(".chips"); ck(pg.locator(".chips button").count() == 24, "24 个词"); nofit(pg, f"{i} 选词"); ck(pg.locator(".go").is_disabled(), "没选满就能生成链接")
            for k in (0, 4, 13, 7): pg.locator(".chips button").nth(k).click()
            ck(pg.locator(".chips button.on").count() == 3, "最多选三个"); pg.locator(".nmi").fill("A<b>-m&ber"); pg.locator(".go").click(); pg.wait_for_selector(".lk"); nofit(pg, f"{i} 链接页")
            link = pg.locator(".lk").inner_text(); ck(re.fullmatch(r"amber319\.com/play/words/(\?lang=en)?#a=Abmber-khg", link) is not None, f"链接要短、看得懂：{link}")
            if OUT: pg.screenshot(path=OUT / f"link-{pg.evaluate('I18N.lang')}.png")
            pg.goto(B + "/play/"); pg.goto(B + "/play/words/" + link.split("/play/words/")[1]); pg.wait_for_selector(".chips"); ck("Abmber" in pg.locator(".qq").inner_text(), "朋友那一页要写出对方的名字"); ck(pg.locator(".chips button.on").count() == 0, "朋友不能看到对方选了什么")
            for k in (0, 13, 20): pg.locator(".chips button").nth(k).click()
            pg.locator(".go").click()
        elif i == "likely":   # 谁更可能：投 8 票 → 写名字 → 拿到链接 → 朋友从链接进来投 8 票，当场对口供
            ck(pg.locator(".oo button").count() == 2, "谁更可能：只有两个选项"); nofit(pg, "likely 第一题")
            for k in (0, 1, 1, 0, 1, 0, 0, 1): pg.locator(".oo button").nth(k).click(); pg.wait_for_timeout(280)
            pg.locator(".bk").click(); ck(pg.locator(".oo button").count() == 2, "投完还能退回上一题"); pg.locator(".oo button").nth(1).click(); pg.wait_for_selector(".nmi"); pg.locator(".nmi").fill("A<b>-m&ber"); pg.locator(".go").click(); pg.wait_for_selector(".lk"); nofit(pg, "likely 链接页")
            link = pg.locator(".lk").inner_text(); ck(re.fullmatch(r"amber319\.com/play/likely/(\?lang=en)?#a=Abmber-mt", link) is not None, f"链接要短、看得懂：{link}")
            pg.goto(B + "/play/"); pg.goto(B + "/play/likely/" + link.split("/play/likely/")[1]); pg.wait_for_selector(".oo button"); ck("Abmber" in pg.locator(".dp").inner_text() and pg.locator(".oo button").nth(1).inner_text() == "Abmber", "朋友那一页要写出对方的名字")
            for k in (1, 1, 0, 1, 0, 1, 0, 0): pg.locator(".oo button").nth(k).click(); pg.wait_for_timeout(280)
            pg.locator(".go").click()
        else:
            for n in range(pg.evaluate("i => PlayData.T[i].q.length", i)):
                ck(pg.locator(".oo button").count() == 4, f"{i} Q{n} 选项数"); nofit(pg, f"{i} Q{n}")
                if OUT and n == 1 and i == "city": pg.screenshot(path=OUT / f"q-{pg.evaluate('I18N.lang')}.png")
                pg.locator(".oo button").nth((n * 7 + len(i)) % 4).click(); pg.wait_for_timeout(330)
        pg.wait_for_selector(".ap.on", timeout=6000); pg.wait_for_timeout(1400)
    for lang in ("zh", "en"):
        c, pg = ctx(lang); pg.goto(B + "/quiz/"); pg.wait_for_function("window.PlayData"); N = pg.evaluate("PlayData.ORDER.length"); DUO = pg.evaluate("PlayData.ORDER.filter(k=>PlayData.T[k].kind==='duo'||PlayData.T[k].two).length"); pg.goto(B + "/play/"); pg.wait_for_url("**/quiz/**"); ck(N >= 14 and pg.locator('.pg a[href^="/play/"]').count() == N and pg.locator("nav a[href='/']").count() == 1, "只有一个列表页：/play/ 转到 /quiz/，有返回键"); nofit(pg, "列表")
        ck(pg.evaluate("[...document.querySelectorAll('.pg a')].every(a=>Math.abs(a.getBoundingClientRect().width-document.querySelector('.pg a').getBoundingClientRect().width)<2)"), "列表里不能有哪一格无缘无故比别的大")
        ck(pg.evaluate("(()=>{const c=getComputedStyle(document.body).backgroundColor.match(/[0-9]+/g).map(Number);return c[0]>220&&c[1]>215&&c[2]>205})()"), "列表页是暖白底")
        ids = pg.evaluate("PlayData.ORDER")
        for i in ids:
            pg.goto(B + f"/play/{i}/"); pg.wait_for_selector(".pl"); ck(pg.locator("nav a[href='/quiz/']").count() == 1, f"{i} 没有返回键")
            if OUT and i in ("ten", "dusk", "stroke"): pg.screenshot(path=OUT / f"start-{i}-{lang}.png")
            play(pg, i); tx = pg.locator("body").inner_text(); nofit(pg, f"{i} 结果"); ck("加出来的" not in tx and "added up" not in tx, f"{i} 结果页不解释分数怎么加的")
            if i == "stroke": ck("明亮" not in tx and "Bright" not in tx, "一笔的结果里混进了脉轮的词"); ck(pg.locator(".ms div").count() == 3, "一笔要有三个量到的读数")
            ck("undefined" not in tx and "NaN" not in tx, f"{i} {lang} 有 undefined/NaN"); 
            if lang == "en": ck(not ZH.search(tx.replace("中文", "")), f"{i} 英文页有中文: {ZH.findall(tx)}")
            if OUT: pg.screenshot(path=OUT / f"res-{i}-{lang}.png", full_page=True)
            pg.locator(".btn.pri").first.click(); pg.wait_for_selector(".ov img"); ck(pg.evaluate("(async()=>{const i=document.querySelector('.ov img');await i.decode();return i.naturalWidth===1080&&i.naturalHeight===1440})()"), f"{i} 存图尺寸")
            if OUT:
                import base64; (OUT / f"card-{i}-{lang}.jpg").write_bytes(base64.b64decode(pg.locator(".ov img").get_attribute("src").split(",")[1]))
            pg.keyboard.press("Escape"); ck(pg.locator(".ov").count() == 0, "Esc 关不掉")
            if i == "love":   # 结果页换语言：结果不变、不重新开始
                n0 = pg.locator(".nm").inner_text(); pg.locator("[data-i18n-switch]").click(); pg.wait_for_timeout(200); n1 = pg.locator(".nm").inner_text(); ck(n0 != n1, "换语言没生效"); pg.locator("[data-i18n-switch]").click(); ck(pg.locator(".nm").inner_text() == n0, "换回来结果变了")
        pg.goto(B + "/quiz/"); pg.wait_for_timeout(500); ck(pg.locator(".pg em").count() == N - DUO, "列表没记住结果")
        if OUT: pg.wait_for_timeout(300); pg.screenshot(path=OUT / f"list-{lang}.png", full_page=True)
        evs = pg.evaluate("JSON.stringify(window._hmt||[])"); pg.goto(B + "/"); pg.wait_for_timeout(700); ck(pg.locator('a[href="quiz/"]:has(img)').count() == 1 and pg.locator('a[href="game/"]:has(img)').count() == 1, "首页有带封面的「测试」「游戏」入口"); pg.goto(B + "/quiz/"); pg.wait_for_timeout(400); ck(pg.locator(".pg a").count() == N + 5 and pg.locator("a.row").count() == 0 and pg.evaluate("[...document.querySelectorAll('.pg img')].every(i=>/\\.webp(\\?v=\\w+)?$/.test(i.getAttribute('src')))"), "全部测试页：每个测试都是一张图（小测试 + 塔罗 + 16 型、依恋、心境、我猜你怎么选），按分区排"); ck(all(pg.locator(f'a[href="/play/{k}/"]').count() == 1 for k in ids), "全部测试页漏了测试"); nofit(pg, "全部测试页"); pg.goto(B + "/"); pg.wait_for_timeout(500); nofit(pg, "首页")
        if OUT: pg.screenshot(path=OUT / f"homefull-{lang}.png", full_page=True)
        c.close()
    # 恋爱脑指数：全选最高分 = 100%，全选最低分 = 0%；结果页写出算法
    for v, want in ((3, "100%"), (0, "0%")):
        c, pg = ctx("zh"); pg.goto(B + "/play/crush/"); pg.wait_for_selector(".oo button")
        for n in range(8): pg.locator(".oo button").nth(pg.evaluate("([n,v]) => PlayData.T.crush.q[n].o.findIndex(o => o[0] === v)", [n, v])).click(); pg.wait_for_timeout(330)
        pg.wait_for_selector(".ap.on"); tx = pg.locator(".ap").inner_text(); ck("÷" not in tx, f"恋爱脑 {want} 不该写算法"); ck(pg.locator(".nm").inner_text() == pg.evaluate("v => PlayData.T.crush.r[v ? 'b4' : 'b0'].zh[0]", v), f"恋爱脑 {want} 档位不对"); c.close()
    # 大五人格：报告里五个维度各一条、都能点开；写了分数怎么来的和依据；不标「仅供娱乐」
    c, pg = ctx("zh", reduced_motion="reduce"); pg.goto(B + "/play/big5/"); play(pg, "big5"); tx = pg.locator(".ap").inner_text()
    ck(pg.locator(".rp details").count() == 5 and pg.locator(".rp details[open]").count() == 1, "大五：报告要有五行，最鲜明的一行默认展开"); ck("分数怎么来的" not in tx and "IPIP" not in tx and "不是诊断" in tx and "仅供娱乐" not in tx, "大五：只留「不是诊断」，不写算法和出处")
    pg.locator(".rp details:not([open]) summary").first.click(); ck(pg.locator(".rp details[open]").count() == 2, "大五：每一项要能点开"); nofit(pg, "大五报告"); c.close()
    # 社交电量和恋爱脑共用一套算法，但画面不一样：电量画的是电池
    ck(json.loads(subprocess.check_output(["node", "-e", "const P=require('./assets/play-data.js');console.log(JSON.stringify([P.T.battery.shape,P.T.crush.shape||null]))"], cwd=R)) == ["bat", None], "社交电量要画成电池")
    # 转发：按一下就复制（微信里弹系统分享发不出去，Amber 2026-12-17）；页面上不写出处和计分方法
    for lg in ("zh", "en"):
        c, pg = ctx(lg); c.grant_permissions(["clipboard-read", "clipboard-write"], origin=B); pg.add_init_script("window.__sh=0;Object.defineProperty(navigator,'share',{value:()=>{window.__sh++;return Promise.resolve()},configurable:true})")
        pg.goto(B + "/play/words/"); [pg.locator(".chips button").nth(k).click() for k in (0, 3, 7)]; pg.locator(".go").click(); pg.wait_for_selector(".lk"); pg.locator(".ac .btn.pri").click(); pg.wait_for_selector(".toast")
        cb = pg.evaluate("navigator.clipboard.readText()"); ck("https://amber319.com/play/words/" in cb and "#a=" in cb and pg.evaluate("__sh") == 0, "转发要直接复制出带链接的话: " + cb); ck(not re.search("乔哈里|Johari|服务器|No server", pg.locator("body").inner_text()), "页面上还有技术说明")
        pg.goto(B + "/play/"); pg.goto(B + "/play/words/" + cb.split("/play/words/")[1]); pg.wait_for_selector(".chips"); ck(pg.locator(".lk").count() == 0, "朋友打开链接要直接能选"); c.close()
    # 朋友眼中的我：结果链接谁打开都是同一个结果；换语言不变；坏链接不报错；页面不放统计，事件里也没有词和名字
    c, pg = ctx("zh"); pg.goto(B + "/play/words/#a=%E5%B0%8F%E5%AE%89-khg&b=Bo-kgl"); pg.wait_for_selector(".nm"); tx = pg.locator(".pl").inner_text()
    ck(pg.locator(".nm").inner_text() == "重合 2 个" and "温柔、敢说" in tx and "爱热闹" in tx and "嘴硬心软" in tx and "小安 × Bo" in tx, "结果链接读得不对: " + tx[:200]); ck("{a}" not in tx and "{b}" not in tx, "名字没填进去"); nofit(pg, "words 结果链接")
    pg.locator("[data-i18n-switch]").click(); pg.wait_for_timeout(200); ck(pg.locator(".nm").inner_text() == "2 in common" and "Gentle, Outspoken" in pg.locator(".pl").inner_text(), "换语言后结果变了"); pg.locator("[data-i18n-switch]").click(); pg.wait_for_timeout(200)
    ck(pg.evaluate("!document.querySelector('script[src*=\"hm.baidu\"]') && !/hm\\.baidu/.test(document.documentElement.innerHTML)"), "双人页不能放统计")
    for bl in ("#a=xx", "#a=Amber-kkk&b=Bo-kgl", "#b=Bo-kgl"):
        pg.goto(B + "/play/"); pg.goto(B + "/play/words/" + bl); pg.wait_for_selector(".chips"); ck(pg.locator(".chips button").count() == 24, "坏链接要能重新开始 " + bl)
    pg.goto(B + "/play/"); pg.goto(B + "/play/words/"); play(pg, "words"); e = pg.evaluate("JSON.stringify(window._hmt||[])"); ck(not re.search(r"khg|kgl|Abmber|温柔", e), "统计里出现了答案: " + e); ck(pg.url.endswith("#a=Abmber-khg&b=-kgl"), "朋友选完，网址要带上两个人的结果: " + pg.url)
    ck("TA" not in pg.locator(".tt").first.inner_text() and "Abmber × 朋友" in pg.locator(".pl").inner_text(), "没填名字的一方显示成「朋友」: " + pg.locator(".pl").inner_text()[:80])
    pg.locator(".two button").click(); pg.wait_for_selector(".chips"); ck("#" not in pg.url and pg.locator(".chips button.on").count() == 0, "「我也来选三个词」要从头开始"); c.close()
    # 精神年龄：画里的岁数、标题、列表对得上；8 行从小到大；换语言不变
    c, pg = ctx("zh", reduced_motion="reduce"); pg.goto(B + "/play/age/"); pg.wait_for_selector(".oo button")
    for n in range(8): pg.locator(".oo button").nth(pg.evaluate("n => { const o = PlayData.T.age.q[n].o; return o.findIndex(x => x[0] === Math.min(...o.map(y => y[0]))) }", n)).click(); pg.wait_for_timeout(60)
    pg.wait_for_selector(".ap.on"); ck(pg.locator(".nm").inner_text() == "还没放学" and pg.locator(".ag > div").count() == 8, "精神年龄：全选最小要是「还没放学」，列 8 行"); v = [int(x.split(" ")[0]) for x in pg.locator(".ag em").all_inner_texts()]; ck(v == sorted(v) and v[0] == 5, f"精神年龄：从小到大 {v}")
    pg.locator("[data-i18n-switch]").click(); pg.wait_for_timeout(200); ck(pg.locator(".nm").inner_text() == "Still at Recess" and not ZH.search(pg.locator(".pl").inner_text()), "精神年龄：换语言"); c.close()
    # 职业兴趣：全选一样 = 六样都沾一点，不给代码；六行都能点开；写明不替人做决定，不标「仅供娱乐」
    for pick, want in ((2, "六样都沾一点"), (None, "社会型")):
        c, pg = ctx("zh", reduced_motion="reduce"); pg.goto(B + "/play/holland/"); pg.wait_for_selector(".oo button"); it = pg.evaluate("PlayData.T.holland.items.map(x=>x[0])")
        for k in it: pg.locator(".oo button").nth(pick if pick is not None else {"S": 0, "C": 1}.get(k, 4)).click(); pg.wait_for_timeout(40)
        pg.wait_for_selector(".ap.on"); tx = pg.locator(".ap").inner_text(); ck(pg.locator(".nm").inner_text() == want, f"职业兴趣 {want}：{tx[:80]}"); ck(pg.locator(".rp details").count() == 6 and "不替你做决定" in tx and "仅供娱乐" not in tx, "职业兴趣：六行报告 + 说明")
        if pick is None: ck(pg.locator(".code").inner_text().startswith("SC") and "社会型 × 常规型" in tx and "隔着一格" in tx, "职业兴趣：代码和组合要对得上分数: " + tx[:300]); pg.locator(".rp details:not([open]) summary").first.click(); ck("分数低，意思是" in pg.locator(".rp").inner_text(), "低分的一项要说明低分是什么意思")
        else: ck(pg.locator(".code").count() == 0, "没有突出的兴趣时不给代码")
        nofit(pg, "职业兴趣报告"); c.close()
    # 谁更可能：结果链接谁打开都一样；坏链接能重新开始；统计里没有名字和票
    c, pg = ctx("zh"); pg.goto(B + "/play/likely/#a=%E5%B0%8F%E5%AE%89-mt&b=Bo-hg"); pg.wait_for_selector(".nm"); tx = pg.locator(".pl").inner_text(); ck(pg.locator(".nm").inner_text() == "大体一致" and "8 条里对上了 6 条" in tx and tx.count("都投") == 6 and tx.count("都说是自己") == 1 and tx.count("都说是对方") == 1, "谁更可能结果链接: " + tx[:300]); ck("{" not in tx, "名字没填进去"); nofit(pg, "likely 结果链接")
    pg.locator("[data-i18n-switch]").click(); pg.wait_for_timeout(200); ck(pg.locator(".nm").inner_text() == "Mostly Consistent" and not re.search("[投对方]", pg.locator(".vt").inner_text()), "谁更可能：换语言"); pg.locator("[data-i18n-switch]").click(); ck(pg.evaluate("!/hm\\.baidu/.test(document.documentElement.innerHTML)"), "双人页不能放统计")
    for bl in ("#a=xx", "#a=Amber-k1&b=Bo-hg", "#b=Bo-hg"): pg.goto(B + "/play/"); pg.goto(B + "/play/likely/" + bl); pg.wait_for_selector(".oo button"); ck(pg.locator(".oo button").count() == 2, "坏链接要能重新开始 " + bl)
    pg.goto(B + "/play/"); pg.goto(B + "/play/likely/"); play(pg, "likely"); e = pg.evaluate("JSON.stringify(window._hmt||[])"); ck(not re.search(r"-mt|-hg|Abmber", e), "统计里出现了答案: " + e); ck(pg.url.endswith("#a=Abmber-mt&b=-hg"), "投完网址带上两个人的结果: " + pg.url); pg.locator(".two button").click(); pg.wait_for_selector(".oo button"); ck("#" not in pg.url, "「我也来投 8 票」要从头开始"); c.close()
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
