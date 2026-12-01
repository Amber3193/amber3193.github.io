"""Our Portrait 端到端：A 发起（加锁）→ B 打开、解锁、生成说明书 → B 回传 → A 打开回传。
同时验证：分享内容从未出现在统计请求能看到的地址里。运行：python3 tests/us_e2e.py（可选 CHROME=...）"""
import asyncio, os, subprocess, sys, time
from playwright.async_api import async_playwright

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PORT = 8432
B = f"http://127.0.0.1:{PORT}"
SHOTS = os.environ.get("SHOTS", "/tmp/amber-shots")
os.makedirs(SHOTS, exist_ok=True)
fails = []
def check(c, m):
    print(("  ok   " if c else "  FAIL ") + m)
    if not c: fails.append(m)

SEED = """(p)=>{localStorage.clear();localStorage.setItem('amber_portrait_v2',JSON.stringify({v:2,since:1.8e12,profile:{
  mbti:[{id:'t'+p.ts,at:p.ts,code:p.code,pct:p.pct}],attach:[{id:'t'+(p.ts+1),at:p.ts,type:p.type,anx:p.anx,avo:p.avo}],
  draws:{},mood:{'2026-01-01':{v:1,tags:['love'],at:1.8e12}},notes:{'2026-01-01':'绝不能出现在链接里'}},log:[]}))}"""

async def run():
    async with async_playwright() as p:
        kw = {"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}
        br = await p.chromium.launch(**kw)
        async def ctx_for(seed):
            c = await br.new_context(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True, locale="zh-CN")
            await c.route("**/fonts.g*/**", lambda r: r.abort())
            seen = []
            async def hm(route):
                seen.append(route.request.frame.url if route.request.frame else "?")
                await route.abort()
            await c.route("**/hm.baidu.com/**", hm)
            pg = await c.new_page(); errs = []
            pg.on("pageerror", lambda e: errs.append(str(e)))
            await pg.goto(B + "/today/"); await pg.evaluate(SEED, seed)
            return c, pg, seen, errs

        print("A 发起邀请（加锁）")
        ca, A, seenA, errA = await ctx_for({"ts": 1790000000000, "code": "INFP", "pct": [30, 80, 25, 60], "type": "TYPE-02", "anx": 75, "avo": 20})
        await A.goto(B + "/us/"); await A.wait_for_timeout(500)
        await A.fill('input[type=text]', '<b>小鱼</b>')
        await A.click('text=生成邀请链接'); await A.wait_for_timeout(1500)
        link = await A.inner_text('.card.fade .preview'); code = await A.inner_text('.code')
        check(link.startswith("https://amber319.com/us/#k."), "生成加锁链接")
        check(len(code) == 11 and code[5] == "-", "生成 10 位口令 " + code)
        body = await A.inner_text("body")
        check("绝不能出现在链接里" not in body and "75" not in body, "预览里没有日记和精确分数")
        await A.screenshot(path=f"{SHOTS}/us-invite.png", full_page=True)
        token = link.split("#", 1)[1]

        print("B 打开邀请")
        cb, Bp, seenB, errB = await ctx_for({"ts": 1790000100000, "code": "ESTJ", "pct": [80, 20, 85, 75], "type": "TYPE-03", "anx": 20, "avo": 80})
        await Bp.goto(B + "/us/#" + token); await Bp.wait_for_timeout(600)
        check(await Bp.evaluate("location.hash") == "", "打开后地址栏立刻没有分享内容")
        check(not [u for u in seenB if "/us/" in u], "这个页面不加载统计脚本（第三方脚本碰不到分享内容）")
        check(await Bp.is_visible('text=TA 给这份邀请加了锁'), "要求输入口令")
        await Bp.fill('input[type=text]', 'ZZZZZZ'); await Bp.click('text=打开'); await Bp.wait_for_timeout(1500)
        check(await Bp.is_visible('text=口令不对'), "错误口令被拒绝")
        await Bp.fill('input[type=text]', code); await Bp.click('text=打开'); await Bp.click('text=删除这份邀请'); await Bp.wait_for_timeout(1500)
        check(await Bp.is_visible('text=生成邀请链接') and not await Bp.is_visible('text=邀请你一起'), "解锁途中删除邀请：迟到的解锁结果被作废")
        await Bp.goto(B + "/today/"); await Bp.goto(B + "/us/#" + token); await Bp.wait_for_timeout(500)
        await Bp.fill('input[type=text]', code.lower()); await Bp.click('text=打开'); await Bp.wait_for_timeout(1500)
        stored = await Bp.evaluate("JSON.stringify(Object.assign({}, sessionStorage)) + JSON.stringify(Object.keys(localStorage))")
        check(token[:20] not in stored and code not in stored and code.replace('-', '') not in stored, "邀请和口令都没有写进任何存储")
        txt = await Bp.inner_text("body")
        check("小鱼" in txt and "<b>" not in txt, "昵称被清洗后显示")
        check("INFP" in txt and "确认雷达型" in txt, "能看到 TA 分享的摘要")
        await Bp.click('text=生成我们的说明书'); await Bp.wait_for_timeout(500)
        txt = await Bp.inner_text("body")
        for s in ["你们的相处方式", "各自的安全感从哪里来", "追与逃", "的使用说明"]:
            check(s in txt, "说明书包含：" + s)
        await Bp.screenshot(path=f"{SHOTS}/us-report.png", full_page=True)

        print("B 回传")
        await Bp.click('text=把我的结果回传给 TA'); await Bp.wait_for_timeout(400)
        await Bp.click('text=生成回传链接'); await Bp.wait_for_timeout(1500)
        rlink = await Bp.inner_text('.card.fade .preview'); rcode = await Bp.inner_text('.code')
        await A.goto(B + "/us/#" + rlink.split("#", 1)[1]); await A.wait_for_timeout(500)
        await A.fill('input[type=text]', rcode); await A.click('text=打开'); await A.wait_for_timeout(1500)
        check(await A.is_visible('text=回传了 TA 的结果'), "A 打开回传链接")
        await A.click('text=生成我们的说明书'); await A.wait_for_timeout(400)
        check("ESTJ" in await A.inner_text("body"), "A 也看到说明书")

        print("停在页面上又点开新链接（只改 #）")
        await A.goto(B + "/us/"); await A.wait_for_timeout(300)
        await A.evaluate("(t)=>{location.hash=t}", token); await A.wait_for_timeout(600)
        check(await A.evaluate("location.hash") == "" and await A.is_visible('text=TA 给这份邀请加了锁'), "hashchange 也会收起并抹掉分享内容")
        print("还没做测试：在新标签页做完，回来自动更新")
        await A.goto(B + "/us/"); await A.wait_for_timeout(300)
        ptoken = await A.evaluate("UsCore.encode(UsCore.summarize(Portrait.get().profile,{mbti:true,attach:true},'friend','A'))")
        cd = await br.new_context(viewport={"width": 390, "height": 844})
        await cd.route("**/hm.baidu.com/**", lambda r: r.abort())
        pd = await cd.new_page()
        await pd.goto(B + "/us/#" + ptoken); await pd.wait_for_timeout(500)
        check(await pd.is_visible('a[target=_blank][href^="/mbti/"]'), "缺测试时，测试链接在新标签页打开")
        other = await cd.new_page()
        await other.goto(B + "/today/"); await other.evaluate(SEED, {"ts": 1790000200000, "code": "ISFP", "pct": [20, 30, 40, 30], "type": "TYPE-01", "anx": 10, "avo": 10})
        await pd.wait_for_timeout(500)
        check(await pd.is_visible('text=生成我们的说明书'), "回到原页面时已自动更新，可以生成说明书")
        await cd.close()
        print("编辑中途，另一个标签页改了画像")
        await A.goto(B + "/us/"); await A.wait_for_timeout(300)
        await A.fill('input[type=text]', '保持住'); await A.click('text=生成邀请链接'); await A.wait_for_timeout(1500)
        other = await ca.new_page(); await other.goto(B + "/today/"); await other.evaluate("Portrait.record('radio',{f:'01'})"); await other.close()
        await A.wait_for_timeout(400)
        check(await A.input_value('input[type=text]') == '保持住' and await A.is_visible('.code'), "正在编辑或已生成链接时，不会被别的标签页打断")
        await A.goto(B + "/us/"); await A.wait_for_timeout(300)
        other = await ca.new_page(); await other.goto(B + "/today/")
        await other.evaluate("Portrait.record('radio',{f:'02'})"); await A.wait_for_timeout(300)
        check(not await A.is_visible('#staleNote'), "听歌之类的变化不会误报“结果更新了”")
        await other.evaluate("Portrait.record('mbti',{code:'ESTJ',pct:[80,20,80,80],ts:1800000900000})"); await other.close()
        await A.wait_for_timeout(400)
        check(await A.is_visible('#staleNote'), "画像在别处更新时，编辑页提示而不是偷换")
        await A.click('text=生成邀请链接'); await A.wait_for_timeout(1500)
        prev = await A.inner_text('.card.fade')
        check("INFP" in prev and "ESTJ" not in prev, "生成的链接就是页面上看到的那一份")
        print("没有加密能力的浏览器")
        ce = await br.new_context(viewport={"width": 390, "height": 844})
        await ce.add_init_script("Object.defineProperty(window,'crypto',{value:{},configurable:true})")
        pe = await ce.new_page(); await pe.goto(B + "/today/"); await pe.evaluate(SEED, {"ts": 1790000300000, "code": "INFP", "pct": [30, 80, 25, 60], "type": "TYPE-02", "anx": 75, "avo": 20})
        await pe.goto(B + "/us/"); await pe.wait_for_timeout(300); await pe.click('text=生成邀请链接'); await pe.wait_for_timeout(500)
        check(await pe.is_visible('text=这个浏览器不支持加密') and await pe.is_enabled('text=生成邀请链接'), "没有加密能力时给出提示，按钮可再点")
        await ce.close()
        print("浏览器禁止存储时")
        cc = await br.new_context(viewport={"width": 390, "height": 844})
        await cc.add_init_script("Storage.prototype.setItem=function(){throw new Error('denied')}")
        pc = await cc.new_page()
        await pc.goto(B + "/us/#" + token); await pc.wait_for_timeout(600)
        check(await pc.evaluate("location.hash") == "" and await pc.is_visible('text=TA 给这份邀请加了锁'), "存储被禁用时也会抹掉地址栏，并能继续解锁")
        await cc.close()
        print("坏链接 / 英文")
        await A.goto(B + "/us/#p.AAAA"); await A.wait_for_timeout(500)
        check(await A.is_visible('text=这个链接打不开'), "坏链接给出提示")
        await A.click('text=由我来发起'); await A.wait_for_timeout(300)
        await A.goto(B + "/us/?lang=en"); await A.wait_for_timeout(500)
        t = await A.inner_text("body")
        check("Create invite link" in t and "生成" not in t, "英文界面完整")
        await A.screenshot(path=f"{SHOTS}/us-en.png", full_page=True)
        check(not errA and not errB, "无脚本错误 " + str((errA + errB)[:3]))
        await br.close()

srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT), "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
try:
    asyncio.run(run())
finally:
    srv.terminate()
print("\n通过" if not fails else f"\n{len(fails)} 项失败")
sys.exit(1 if fails else 0)
