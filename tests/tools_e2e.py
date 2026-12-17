"""小工具三页（/cue/ /say/ /prompts/）真实浏览器走一遍：python3 tests/tools_e2e.py"""
import functools, http.server, json, os, re, threading
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a): pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory=ROOT)); threading.Thread(target=srv.serve_forever,daemon=True).start()
B="http://127.0.0.1:%d"%srv.server_port; n=0; bad=[]
def ok(c,m):
    global n; n+=1
    if not c: bad.append(m); print("✗",m)
CJK=re.compile(r"[㐀-鿿]")
with sync_playwright() as p:
    try: b=p.chromium.launch()
    except Exception: b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for lang in ("zh","en"):
        for w,h in ((390,844),(320,640),(1280,800),(844,390)):
            cx=b.new_context(viewport={"width":w,"height":h},has_touch=w<500,permissions=["clipboard-read","clipboard-write"]); g=cx.new_page(); err=[]
            g.on("pageerror",lambda e:err.append(str(e))); g.on("console",lambda m:err.append(m.text) if (m.type=="error" and not ("net::ERR_" in m.text and "127.0.0.1" not in (m.location or {}).get("url",""))) or "[i18n]" in m.text else None)  # 沙箱连不上外网的字体和统计脚本，不算页面的错
            tag=f"{lang} {w}"
            clip=lambda: g.evaluate("navigator.clipboard.readText()")
            wide=lambda: g.evaluate("Math.max(document.documentElement.scrollWidth,document.body.scrollWidth)-innerWidth")
            # —— 上台小助手
            g.goto(f"{B}/cue/?lang={lang}"); ok(wide()<=0,tag+" cue 横向溢出")
            g.fill("#src","大家好，我的研究回答两个问题。\n他们走过了整整七年！\n（掌声）"); g.click("#go")
            ok(g.locator("#doc .m").count()>=3,tag+" 有停顿标记"); red=lambda: g.locator("#doc .c.s").count(); r0=red(); ok(r0>0,tag+" 有重音")
            c=g.locator("#doc .c",has_text="研").first; c.click(); ok(red()==r0+2,tag+f" 点词改重音（{r0}→{red()}）"); g.click("#undo"); ok(red()==r0,tag+" 撤销")
            g.click('#mode [data-v="p"]'); m0=g.locator("#doc .m").all_inner_texts(); g.locator("#doc .c",has_text="研").first.click(); ok(len(g.locator("#doc .m").all_inner_texts())==len(m0)+1,tag+" 点字加停顿")
            for _ in range(4): g.locator('#doc .c[data-p="0,6"]').first.click()
            ok(g.locator("#doc .m").count()>=len(m0)-1,tag+" 停顿循环")
            g.click('#mode [data-v="y"]'); g.locator("#doc .c",has_text="好").first.click(); ok(g.locator("#pop button").count()>=2,tag+" 读音选项"); ok(wide()<=0,tag+" 读音弹层溢出"); g.locator("#pop button",has_text="hào").click(); ok("hào" in g.locator("#doc").inner_text(),tag+" 换读音"); 
            g.locator("#doc .c",has_text="好").first.click(); g.fill("#pyin","hao3"); g.keyboard.press("Enter"); ok("hǎo" in g.locator("#doc").inner_text(),tag+" hao3 变 hǎo"); ok(g.locator("#pop").count()==0,tag+" 手写读音后关闭")
            d0=g.inner_text("#dur"); g.evaluate("var e=document.getElementById('pace');e.value=150;e.oninput()"); ok(g.inner_text("#dur")!=d0,tag+" 语速改时长")
            g.click('#den [data-v="2"]'); g.click("#cp"); g.wait_for_timeout(150); t=clip(); ok("【" in t and "/" in t,tag+" 复制标注稿")
            g.click("#pyt"); ok(g.evaluate("getComputedStyle(document.querySelector('#doc .c i')).display")=="none",tag+" 隐藏拼音"); g.click("#pyt")
            if lang=="en": ok(not CJK.search(g.evaluate("(()=>{var r=document.body.cloneNode(true);r.querySelectorAll('#doc,script,style,textarea,.scr').forEach(x=>x.remove());return r.textContent})()").replace("中文","").replace("【】","")),tag+" 英文版界面有中文")
            g.click("#ai"); g.wait_for_timeout(150); t=clip(); ok("停连" in t and "整整七年" in t and "⌒" in t,tag+" 复制给 AI 精标"); keep=g.input_value("#src")
            g.fill("#src","我最擅长的是⌒把【复杂】的现场变【简单】。//"); g.click("#go"); ok(g.locator("#doc .c.s").count()==4 and "【" not in g.locator("#doc").inner_text(),tag+" 标好的稿子照着显示"); g.fill("#src",keep); g.click("#go")
            g.fill("#src","大家好,2026年我们卖了5,912件。\n謝謝大家！"); g.click("#go"); g.evaluate("(()=>{var r=document.createRange();r.selectNodeContents(document.getElementById('doc'));var s=getSelection();s.removeAllRanges();s.addRange(r)})()"); g.keyboard.press("Control+c"); g.wait_for_timeout(150); t=clip(); ok(not re.search("[āáǎàēéěèīíǐìōóǒòūúǔù]",t) and "2026年" in t and "謝謝大家" in t and "/" in t,tag+" 选中复制不混拼音 "+t[:40])
            ok("èr" in g.locator("#doc").inner_text() and wide()<=0,tag+" 数字有读音、不溢出"); g.evaluate("getSelection().removeAllRanges()"); g.evaluate("(()=>{var d=new DataTransfer();d.items.add(new File(['x'],'a.png',{type:'image/png'}));document.getElementById('src').dispatchEvent(new ClipboardEvent('paste',{clipboardData:d,bubbles:true}))})()"); ok(g.locator("#toast.on").count()==1,tag+" 贴图片有提示"); g.fill("#src",keep); g.click("#go")
            # 提词器
            g.click("#tpo"); ok(g.evaluate("[...document.querySelectorAll('#tp .scr .c')].every(c=>c.offsetWidth<parseInt(getComputedStyle(document.getElementById('tp')).getPropertyValue('--tf'))*1.5)"),tag+" 提词器字距正常"); ok(g.is_visible("#tpp"),tag+" 提词器打开"); y=lambda: g.evaluate("new DOMMatrix(getComputedStyle(document.querySelector('#tp .scr')).transform).m42")
            ok(abs(g.evaluate("document.querySelector('#tp .scr .c').getBoundingClientRect().top")-g.evaluate("innerHeight*.36"))<h*.12,tag+" 第一行在标线上")
            g.click("#tpp"); ok(g.is_visible("#tp .cd"),tag+" 倒数"); g.wait_for_timeout(5200); y1=y(); ok(y1<0 or w>=844,tag+f" 会滚动 {y1}")
            g.mouse.click(w/2,h*.3); g.wait_for_timeout(350); ya=y(); g.wait_for_timeout(400); ok(y()==ya and g.is_visible("#tpp"),tag+" 点屏幕暂停")
            g.click("#tpm"); ok("mir" in (g.get_attribute("#tp","class") or ""),tag+" 镜像"); g.click("#tpf\\+"); g.click("#tps\\+"); g.click("#tpy"); g.click("#tpr"); ok(y()==0,tag+" 从头"); 
            ok(g.evaluate("document.querySelector('#tp .ui').getBoundingClientRect().bottom<=innerHeight+1"),tag+" 控制栏在屏内"); g.click("#tpx"); ok(not g.is_visible("#tp"),tag+" 退出")
            g.reload(); ok("整整七年" in g.input_value("#src"),tag+" 刷新后稿子还在"); ok(not err,tag+" cue 报错 "+str(err[:2]))
            # —— 这句话怎么说
            err.clear(); g.goto(f"{B}/say/?lang={lang}"); S=g.evaluate("SAY"); ok(wide()<=0,tag+" say 溢出"); seen=set()
            for gi in range(4):
                g.locator("#gs button").nth(gi).click()
                for si in range(max(1,g.locator("#ss button").count())):
                    if g.locator("#ss button").count()>1: g.locator("#ss button").nth(si).click()
                    ok(g.locator(".card").count()==3,tag+" 三张卡"); seen.add(g.inner_text("#res h2")); ok(wide()<=0,tag+" say 溢出 "+g.inner_text("#res h2"))
                    for ci in range(3):
                        c=g.locator(".card").nth(ci); a=c.locator("p").inner_text(); c.locator("button").nth(0).click(); z=c.locator("p").inner_text(); ok(a!=z,tag+" 换一句"); c.locator("button").nth(1).click(); g.wait_for_timeout(15); ok(clip().strip()==z.strip(),tag+" 复制的就是看到的")
                    if lang=="en": ok(not CJK.search(g.inner_text("#res")),tag+" say 英文有中文 "+g.inner_text("#res h2"))
            ok(len(seen)==len(S["scenes"]),tag+f" 场景都能点到 {len(seen)}"); g.goto(f"{B}/say/?lang={lang}#sorry"); g.reload(); ok("#" not in g.url,tag+" 链接里的场景已抹掉"); ok(not err,tag+" say 报错 "+str(err[:2]))
            # —— AI 新手包
            err.clear(); g.goto(f"{B}/prompts/?lang={lang}"); 
            for ti in range(3):
                g.locator("#tabs button").nth(ti).click()
                for ii in range(4):
                    if g.locator(".it").nth(ii).locator(".bd").count()==0: g.locator(".it").nth(ii).locator("> button").click()
                    it=g.locator(".it").nth(ii); f=it.locator("input,textarea"); ok(f.count()>0,tag+" 有空可填"); g.evaluate("document.getElementById('toast')&&document.getElementById('toast').remove()")
                    for k in range(f.count()): f.nth(k).fill(f"<b>X{k}</b>$&")
                    it.locator(".bd > .b").click(); g.wait_for_timeout(15); t=clip(); ok(all(f"<b>X{k}</b>$&" in t for k in range(f.count())) and "{{" not in t,tag+" 填空进了提示词"); ok(it.locator("pre b").count()==0,tag+" 填的内容不当代码"); ok(wide()<=0,tag+" prompts 溢出")
                    if lang=="en": ok(not CJK.search(g.inner_text("main").replace("中文","")),tag+" prompts 英文有中文")
            ok(not err,tag+" prompts 报错 "+str(err[:2])); 
            # 点击区域和切换语言
            for pg in ("cue","say","prompts"):
                g.goto(f"{B}/{pg}/?lang={lang}"); sm=g.evaluate("[...document.querySelectorAll('main button')].filter(b=>b.offsetParent&&b.offsetHeight<40).map(b=>b.textContent)"); ok(not sm,tag+f" {pg} 按钮太小 {sm}")
                h1=g.inner_text("h1"); g.click("[data-i18n-switch]"); ok(g.inner_text("h1")!=h1,tag+f" {pg} 切换语言"); g.click("[data-i18n-switch]"); ok(g.inner_text("h1")==h1,tag+f" {pg} 切回来")
            cx.close()
    # 坏数据、打印
    cx=b.new_context(viewport={"width":390,"height":844},locale="zh-CN"); g=cx.new_page(); e=[]; g.on("pageerror",lambda x:e.append(str(x)))
    for v in ('"x"','{"src":5,"pace":"a","den":9}','{bad','[]','{"tf":1e9,"k":-3}'):
        g.goto(B+"/cue/"); g.evaluate("v=>{localStorage.setItem('amber_cue',v);localStorage.setItem('amber_say',v)}",v); g.goto(B+"/cue/"); ok(g.locator("#doc .c").count()>0,"坏数据也能打开 "+v); g.goto(B+"/say/"); ok(g.locator(".card").count()==3,"say 坏数据 "+v)
    ok(not e,"坏数据报错 "+str(e[:2])); g.goto(B+"/cue/"); g.emulate_media(media="print"); ok(g.is_visible("#doc") and not g.is_visible("#src"),"打印只有标注稿"); b.close()
print(f"{n-len(bad)}/{n} 通过"); raise SystemExit(bool(bad))
