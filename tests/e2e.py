"""端到端回归：真实浏览器里走一遍「今天」「画像」和各测试写入画像的流程。
运行：python3 tests/e2e.py            （需要 playwright；本地起一个静态服务器）
可选：CHROME=/path/to/chrome  SHOTS=/tmp/shots
"""
import asyncio, json, os, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8431
B = f"http://127.0.0.1:{PORT}"
SHOTS = os.environ.get("SHOTS", "/tmp/amber-shots")
os.makedirs(SHOTS, exist_ok=True)
fails = []
def check(cond, msg):
    print(("  ok   " if cond else "  FAIL ") + msg)
    if not cond: fails.append(msg)

async def run():
    async with async_playwright() as p:
        kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
        b = await p.chromium.launch(**kw)
        ctx = await b.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale="zh-CN")
        await ctx.route("**/hm.baidu.com/**", lambda r: r.abort())
        await ctx.route("**/fonts.g*/**", lambda r: r.abort())
        errs = []
        def watch(pg):
            pg.on("pageerror", lambda e: errs.append(pg.url + " " + str(e)))
            pg.on("console", lambda m: errs.append(pg.url + " console: " + m.text) if m.type == "error" and "Failed to load resource" not in m.text and "net::" not in m.text else None)
        pg = await ctx.new_page(); watch(pg)

        print("现有页面不受影响")
        for path in ["/", "/mbti/", "/attachment/", "/mind/", "/tarot/", "/radio/", "/?lang=en", "/mbti/?lang=en", "/tarot/?lang=en"]:
            await pg.goto(B + path); await pg.wait_for_timeout(700)
        check(not errs, "首页与各测试页无脚本错误 " + (str(errs[:3]) if errs else ""))

        print("右上角的语言按钮不压住别的字")
        OVER = """(sel)=>{const f=document.querySelector('.i18n-fab').getBoundingClientRect();return [...document.querySelectorAll(sel)].filter(e=>e.getClientRects().length&&e.textContent.trim()).filter(e=>{const r=document.createRange();r.selectNodeContents(e);return [...r.getClientRects()].some(b=>b.right>f.left-2&&b.left<f.right&&b.bottom>f.top&&b.top<f.bottom)}).map(e=>e.textContent)}"""
        for lg in ("zh", "en"):
            pq = await ctx.new_page(); watch(pq); await pq.set_viewport_size({"width": 390, "height": 844}); await pq.goto(B + "/attachment/?lang=" + lg); await pq.wait_for_timeout(300)
            await pq.click("#startBtn"); await pq.wait_for_timeout(300); await pq.evaluate("document.getElementById('qcount').textContent='22 / 22'"); hit = await pq.evaluate(OVER, ".brand span"); check(not hit, f"恋爱安全感/{lg}：语言按钮没压住题号 {hit}")
            await pq.goto(B + "/mbti/?lang=" + lg); await pq.wait_for_timeout(300)
            br = await pq.evaluate("()=>{const r=document.getElementById('result');r.classList.add('on');const o=[...document.querySelectorAll('#tabs button')].filter(b=>{const t=b.textContent.trim();if(/\\s/.test(t)||!/^[a-z]+$/i.test(t))return false;const g=document.createRange();g.selectNodeContents(b);return new Set([...g.getClientRects()].map(x=>Math.round(x.top))).size>1||b.scrollWidth>b.clientWidth}).map(b=>b.textContent);r.classList.remove('on');return o}"); check(not br, f"16 型/{lg}：页签里的单词没有被拆成两行 {br}"); await pq.close()

        print("从 v1 迁移")
        await pg.evaluate("""()=>{localStorage.clear();localStorage.setItem('amber_portrait_v1',JSON.stringify({v:1,since:1796117194034,events:[
          {k:'mbti',t:1796117199538,d:{code:'INFP',pct:[50,50,50,50],ts:1796117199538}},
          {k:'attach',t:1796117200000,d:{type:'TYPE-01',name:'稳定港湾型',en:null,anx:45,avo:50}},
          {k:'tarot-daily',t:1796117200000,d:{id:'pents04',name:'星币四',en:'Four of Pentacles',rev:true}}],
          mood:{'2026-12-01':{v:4,tags:['friends'],t:1796117194142}},notes:{'2026-12-01':'旧的回答'}}))}""")
        await pg.goto(B + "/me/"); await pg.wait_for_timeout(600)
        s = await pg.evaluate("JSON.parse(localStorage.amber_portrait_v2)")
        check(s["profile"]["mbti"][0]["code"] == "INFP" and s["profile"]["attach"][0]["type"] == "TYPE-01" and s["profile"]["notes"]["2026-12-01"] == "旧的回答", "v1 数据完整迁移到 v2")
        check(await pg.evaluate("!!localStorage.amber_portrait_v1"), "v1 原样保留")
        await pg.goto(B + "/me/?lang=en"); await pg.wait_for_timeout(600)
        txt = await pg.inner_text("body")
        check("The Safe Harbor" in txt and "稳定港湾型" not in txt, "英文画像显示英文类型名（中英文一致）")
        check("Four of Pentacles" in txt, "英文画像显示英文牌名")
        await pg.screenshot(path=f"{SHOTS}/me-en.png", full_page=True)

        print("今天：记录与快速退出")
        await pg.evaluate("localStorage.clear()")
        await pg.goto(B + "/today/?lang=zh"); await pg.wait_for_timeout(500)
        await pg.click('#wx button[data-v="5"]'); await pg.click('#tags button[data-t="love"]')
        await pg.fill("#ans", "马上离开也要存住")
        await pg.goto(B + "/me/")           # 不等防抖，立刻离开
        await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.amber_portrait_v2)")
        today = await pg.evaluate("Portrait.day()")
        check(s["profile"]["notes"].get(today) == "马上离开也要存住", "快速退出不丢回答")
        check(s["profile"]["mood"][today]["v"] == 5 and s["profile"]["mood"][today]["tags"] == ["love"], "心情与标签已存")

        print("跨过午夜")
        await pg.goto(B + "/today/?lang=zh"); await pg.wait_for_timeout(300)
        check(await pg.get_attribute("#ans", "maxlength") == "600", "回答框最多 600 字（不会静默截断）")
        await pg.fill("#ans", "前一天的回答"); await pg.evaluate("document.getElementById('ans').blur()"); await pg.wait_for_timeout(500)
        yday = await pg.evaluate("Portrait.day()")
        await pg.evaluate("(()=>{const D=Date, off=86400000; window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)} static now(){return D.now()+off}}})()")
        await pg.click('#wx button[data-v="2"]'); await pg.wait_for_timeout(200)   # 第一次点击：页面切到新的一天
        await pg.click('#wx button[data-v="2"]'); await pg.wait_for_timeout(200)
        s3 = await pg.evaluate("JSON.parse(localStorage.amber_portrait_v2).profile")
        tday = await pg.evaluate("Portrait.day()")
        check(tday != yday and s3["notes"].get(yday) == "前一天的回答" and s3["mood"].get(tday, {}).get("v") == 2 and s3["mood"].get(yday, {}).get("v") == 5, "跨午夜：旧的一天不被改动，新的心情记在新的一天")
        await pg.goto(B + "/today/?lang=zh"); await pg.wait_for_timeout(300)
        await pg.evaluate("()=>{Storage.prototype._set=Storage.prototype.setItem; Storage.prototype.setItem=function(){var e=new Error('full');e.name='QuotaExceededError';throw e}; return 1}")
        await pg.fill("#ans", "存不上的字")
        await pg.evaluate("(()=>{const D=Date, off=86400000; window.Date=class extends D{constructor(...a){a.length?super(...a):super(D.now()+off)} static now(){return D.now()+off}}})()")
        await pg.evaluate("document.getElementById('ans').blur()"); await pg.wait_for_timeout(300)
        check(await pg.input_value("#ans") == "存不上的字" and await pg.is_visible("#warn"), "跨午夜且存不上时：不清空输入框，并提示")
        before = await pg.evaluate("JSON.parse(localStorage.getItem('amber_portrait_v2')).profile.mood")
        await pg.evaluate("()=>{Storage.prototype.removeItem=function(){}; return 1}")
        await pg.click('#wx button[data-v="5"]'); await pg.wait_for_timeout(200)
        after = await pg.evaluate("JSON.parse(localStorage.getItem('amber_portrait_v2')).profile.mood")
        check(before == after, "旧回答没存上时，点心情不会改动任何一天的记录")
        await pg.evaluate("()=>{Storage.prototype.setItem=Storage.prototype._set; return 1}")
        print("测试结果写入画像（只存 id）")
        await pg.goto(B + "/tarot/"); await pg.wait_for_timeout(1000)
        await pg.evaluate("openDaily()"); await pg.wait_for_timeout(200)
        await pg.evaluate("()=>{startRitual(); picked = pool.slice(0, SPREADS[spreadKey].count); revealReading();}"); await pg.wait_for_timeout(600)
        await pg.evaluate("()=>{setLang('en'); setLang('zh'); setLang('en'); setLang('zh');}"); await pg.wait_for_timeout(400)
        n = await pg.evaluate("Object.keys(JSON.parse(localStorage.amber_portrait_v2).profile.draws).filter(k=>k[0]==='r').length")
        check(n == 1, "一次占卜来回切换语言只记一次（%d）" % n)
        await pg.evaluate("()=>{startRitual(); picked = pool.slice(3, 3 + SPREADS[spreadKey].count); revealReading();}"); await pg.wait_for_timeout(600)
        n = await pg.evaluate("Object.keys(JSON.parse(localStorage.amber_portrait_v2).profile.draws).filter(k=>k[0]==='r').length")
        check(n == 2, "新的一次占卜另记一条（%d）" % n)
        await pg.evaluate("()=>{followCount=1; ruleFollow('然后呢'); ruleFollow('然后呢');}"); await pg.wait_for_timeout(200)
        n = await pg.evaluate("Object.keys(JSON.parse(localStorage.amber_portrait_v2).profile.draws).filter(k=>k[0]==='r').length")
        check(n == 2, "「然后呢」这类追问不补牌，也就不多记（%d）" % n)   # 标准见 docs/tarot-followup-prompt.md
        await pg.evaluate("()=>{followCount=1; ruleFollow('我该怎么做'); ruleFollow('我该怎么做');}"); await pg.wait_for_timeout(200)
        n = await pg.evaluate("Object.keys(JSON.parse(localStorage.amber_portrait_v2).profile.draws).filter(k=>k[0]==='r').length")
        check(n == 3, "追问补的牌也记一次，重复渲染不重复（%d）" % n)
        await pg.goto(B + "/mbti/"); await pg.wait_for_timeout(800)
        await pg.evaluate("()=>{phase='main';order=buildOrder();answers={};order.forEach((q,i)=>answers[q]=[3,-2,2,-1,1][i%5]);lastTs=Date.now();finish(true)}")
        await pg.evaluate("()=>{finish(true)}")   # 再看一次同一份报告
        await pg.goto(B + "/attachment/"); await pg.wait_for_timeout(500)
        await pg.click("#startBtn"); await pg.wait_for_timeout(300)
        for i in range(60):
            if await pg.evaluate("!document.getElementById('result').classList.contains('hidden')"): break
            await pg.evaluate("(i)=>{const bs=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent);if(bs.length)bs[(i*3)%bs.length].click()}", i)
            await pg.wait_for_timeout(260)
        await pg.wait_for_timeout(300)
        s = await pg.evaluate("JSON.parse(localStorage.amber_portrait_v2)")
        check(len(s["profile"]["mbti"]) == 1, "重复打开同一份 16 型报告只记一次")
        check(len(s["profile"]["attach"]) == 1 and set(s["profile"]["attach"][0]) == {"id", "at", "type", "anx", "avo"}, "依恋只存类型和两个百分比")
        check(("d" + today) in s["profile"]["draws"], "今日一张牌进入长期档案")
        raw = await pg.evaluate("localStorage.amber_portrait_v2")
        check(all(x not in raw for x in ["稳定港湾型", "星币", "The ", "name"]), "档案里没有任何显示名或自由字段")

        await pg.goto(B + "/today/"); await pg.wait_for_timeout(500)
        name = await pg.inner_text("#cardName")
        check(name and name != "夜曲塔罗", "「今天」显示今日的牌：" + name)
        await pg.screenshot(path=f"{SHOTS}/today-zh.png", full_page=True)
        await pg.goto(B + "/me/"); await pg.wait_for_timeout(600)
        await pg.screenshot(path=f"{SHOTS}/me-zh.png", full_page=True)

        print("备份 / 恢复 / 清空的反馈")
        backup = await pg.evaluate("Portrait.export()")
        async def import_text(text, fname="b.json"):
            await pg.set_input_files("#file", files=[{"name": fname, "mimeType": "application/json", "buffer": text.encode()}])
            await pg.wait_for_timeout(300)
            return await pg.inner_text("#msg")
        m = await import_text("{oops")
        check("不是画像备份" in m, "坏文件给出明确提示：" + m)
        m = await import_text(backup)
        check("没有新内容" in m, "导回自己的备份：提示无新内容")
        pg.once("dialog", lambda d: asyncio.ensure_future(d.accept()))
        await pg.click("#bClr"); await pg.wait_for_timeout(300)
        check("已清空" in await pg.inner_text("#msg"), "清空成功有反馈")
        check(await pg.evaluate("!localStorage.amber_portrait_v2 && !localStorage.amber_portrait_v1"), "清空后档案确实没了")
        m = await import_text(backup)
        check("已恢复" in m, "从备份恢复：" + m)
        s2 = await pg.evaluate("JSON.parse(localStorage.amber_portrait_v2).profile")
        check(s2["mbti"] == s["profile"]["mbti"] and s2["notes"] == s["profile"]["notes"], "恢复后与原档案一致")
        conflict = await pg.evaluate("(()=>{const b=JSON.parse(Portrait.export());b.profile.mbti[0].code=b.profile.mbti[0].code==='ENFP'?'INTJ':'ENFP';return JSON.stringify(b)})()")
        m = await import_text(conflict)
        check("条记录两边不一样" in m and "没有新内容" not in m, "只有冲突时，提示准确：" + m)
        skipped = await pg.evaluate("(()=>{const b=JSON.parse(Portrait.export());b.profile.mbti.push({id:'bad',at:1});return JSON.stringify(b)})()")
        m = await import_text(skipped)
        check("已经都有了" not in m and "跳过" in m, "有内容被跳过时，不说“都有了”：" + m)

        print("存储不可用时的反馈")
        ctx2 = await b.new_context(viewport={"width": 390, "height": 844})
        await ctx2.route("**/hm.baidu.com/**", lambda r: r.abort())
        await ctx2.add_init_script("Storage.prototype.setItem=function(){var e=new Error('denied');e.name='SecurityError';throw e}")
        pg2 = await ctx2.new_page(); watch(pg2)
        await pg2.goto(B + "/today/?lang=zh"); await pg2.wait_for_timeout(500)
        check(await pg2.is_visible("#warn"), "无痕/禁止存储时，「今天」页顶部明确提示")
        await pg2.goto(B + "/me/?lang=zh"); await pg2.wait_for_timeout(500)
        check("不允许保存" in await pg2.inner_text("#msg"), "画像页也提示")
        await pg2.goto(B + "/tarot/?lang=zh"); await pg2.wait_for_timeout(900)
        await pg2.evaluate("openDaily()"); await pg2.wait_for_timeout(200)
        check(await pg2.is_visible("#portrait-toast"), "测试页（塔罗）写入画像失败时也弹出提示，不静默")
        await ctx2.close()

        errs2 = [e for e in errs if "denied" not in e]
        check(not errs2, "全程无脚本错误 " + (str(errs2[:3]) if errs2 else ""))
        await b.close()

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    asyncio.run(run())
finally:
    srv.terminate()
print("\n通过" if not fails else f"\n{len(fails)} 项失败")
sys.exit(1 if fails else 0)
