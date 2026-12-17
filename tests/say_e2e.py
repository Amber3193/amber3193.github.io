"""这句话怎么说：真实浏览器走一遍。python3 tests/say_e2e.py"""
import functools,http.server,os,re,threading
from playwright.sync_api import sync_playwright
ROOT=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(("127.0.0.1",0),functools.partial(H,directory=ROOT));threading.Thread(target=srv.serve_forever,daemon=True).start()
B="http://127.0.0.1:%d"%srv.server_port;n=0;bad=[];CJK=re.compile(r"[㐀-鿿]")
def ok(c,m):
    global n;n+=1
    if not c:bad.append(m);print("✗",m)
with sync_playwright() as p:
    try:b=p.chromium.launch()
    except Exception:b=p.chromium.launch(executable_path="/usr/bin/google-chrome")
    for lang in("zh","en"):
        for w,h in((390,844),(320,640),(1280,800)):
            cx=b.new_context(viewport={"width":w,"height":h},permissions=["clipboard-read","clipboard-write"]);cx.route(re.compile("hm.baidu"),lambda r:r.abort());g=cx.new_page();err=[];g.on("pageerror",lambda e:err.append(str(e)));tag=f"{lang} {w}"
            g.goto(f"{B}/say/?lang={lang}");wide=lambda:g.evaluate("document.documentElement.scrollWidth-innerWidth");clip=lambda:g.evaluate("navigator.clipboard.readText()")
            def ask(t):g.fill("#they",t);g.click("#how");g.wait_for_timeout(60)
            for i,(t,m) in enumerate([("周六一起吃火锅吗","周六"),("want to grab dinner on Friday?","Friday")]):
                ask(t);c=g.locator("#acards .card");ok(c.count()>=2,tag+" 有回法 "+t);one=c.nth(0).locator("p").first.inner_text();ok(m in one,tag+" 用上原话 "+one);c.nth(0).locator("button.k").click();g.wait_for_timeout(30);ok(clip()==one,tag+" 复制一致");ok(wide()<=0,tag+" 溢出")
                ok(bool(CJK.search(one))==(i==0),tag+" 用对方的语言回")
            ask("能不能借我五千块");ok("五千" in g.inner_text("#acards"),tag+" 用上金额")
            rl=g.locator("#rel button");rl.nth(5).click();z=g.inner_text("#acards");ok("您" in z and not re.search("你(?!们)",z),tag+" 对领导用您 "+z[:60]);gl=g.locator("#goal button")
            for k in range(gl.count()):g.locator("#goal button").nth(k).click();ok(g.locator("#acards .card").count()>0,tag+" 每个目的都有回法");ok(wide()<=0,tag+" 溢出2")
            ask("阿巴阿巴");ok(g.locator("#acards .card").count()==0 and g.locator("#alt button").count()>=1,tag+" 拿不准就让选");g.locator("#alt button").last.click();ok(g.locator("#alt button").count()>40,tag+" 能看全部");g.locator("#alt button").nth(3).click();ok(g.locator("#acards .card").count()>0,tag+" 选了就有回法")
            ask("我不想活了");ok(not g.is_visible("#set") and not g.is_visible("#ai") and g.is_visible("#amind"),tag+" 危机只给支持")
            ask("<img src=x onerror=alert(1)>你在吗");ok(g.locator("#ans img").count()==0,tag+" 贴进来的内容不当代码");g.click("#aib");g.wait_for_timeout(30);ok("onerror" in clip(),tag+" AI 复制带原话")
            if lang=="en":ask("I miss you");ok(not CJK.search(g.inner_text("#ans")),tag+" 英文里没有中文")
            sm=g.evaluate("[...document.querySelectorAll('main button')].filter(b=>b.offsetParent&&b.offsetHeight<40).length");ok(sm==0,tag+" 按钮够大")
            hm=g.evaluate("JSON.stringify(window._hmt||[])");ok("火锅" not in hm and "miss you" not in hm and "五千" not in hm,tag+" 统计里没有原话");ok("怎么回" in hm,tag+" 统计装好了")
            ok(not any("火锅" in str(v) or "五千" in str(v) for v in g.evaluate("Object.values(localStorage)")),tag+" 不存原话")
            t0=g.inner_text("#ans h2");g.click("[data-i18n-switch]");ok(g.inner_text("#ans h2")!=t0,tag+" 切语言跟着变");ok(not err,tag+" 报错 "+str(err[:2]));cx.close()
    # —— AI 在的时候：读得到就用 AI，读不到就用本机，危险的话不发出去
    import json
    AI="https://say.test/api/say";G={"type":"invite","danger":"","name":"对方约你出来","read":"可能想见你","maybe":["也许只是顺口"],"s":[{"t":"AI温柔一","tr":""},{"t":"AI温柔二","tr":""}],"d":[{"t":"AI直接","tr":""}],"h":[],"tip":"可以先问时间","next":[{"c":"如果 TA 定了时间","a":{"t":"好呀","tr":""}}]}
    for w in(390,1280):
        cx=b.new_context(viewport={"width":w,"height":844},locale="zh-CN",permissions=["clipboard-read","clipboard-write"]);st={"m":"ok","n":[]};err=[]
        cx.route(re.compile("hm.baidu"),lambda r:r.fulfill(body=""));src=open(ROOT+"/say/index.html",encoding="utf8").read();ok('name="say-ai"' in src,"有 AI 开关")
        cx.route(re.compile(r"/say/(\?.*)?$"),lambda r:r.fulfill(body=re.sub(r'(name="say-ai" content=")[^"]*',r"\g<1>"+AI,src),content_type="text/html; charset=utf-8"))
        def api(r):
            if r.request.method=="OPTIONS":return r.fulfill(status=204,headers={"access-control-allow-origin":"*","access-control-allow-headers":"content-type"})
            st["n"].append(json.loads(r.request.post_data))
            if st["m"]=="dead":return r.abort()
            r.fulfill(status=200 if st["m"]!="full" else 429,headers={"access-control-allow-origin":"*"},content_type="application/json",body=json.dumps({**G,"danger":"crisis"} if st["m"]=="danger" else G))
        cx.route(AI,api);g=cx.new_page();g.on("pageerror",lambda e:err.append(str(e)));g.goto(B+"/say/?lang=zh");ok(g.is_visible("#aion"),"说明会交给 AI")
        def ask(t):g.fill("#they",t);g.click("#how");g.wait_for_function("!document.querySelector('#ans').classList.contains('wait')")
        ask("周六出来走走呗");ok("AI温柔一" in g.inner_text("#acards") and "对方约你出来"==g.inner_text("#ans h2"),"用 AI 的回法");g.locator("#acards .card button").first.click();ok("AI温柔二" in g.inner_text("#acards"),"AI 换一句")
        g.locator("#goal button").nth(2).click();g.wait_for_timeout(150);ok(st["n"][-1]["goal"]=="n","选了目的会重新问 "+str(st["n"][-1]));ok(g.evaluate("document.documentElement.scrollWidth-innerWidth")<=0,"AI 页不溢出")
        for m in("dead","full"):st["m"]=m;ask("周六一起吃火锅吗");ok("周六" in g.inner_text("#acards") and "AI" not in g.inner_text("#acards"),"AI 断了用本机 "+m)
        st["m"]="ok";k=len(st["n"]);ask("我不想活了");ok(len(st["n"])==k and g.is_visible("#amind"),"危险的话不发出去，直接给支持");st["m"]="danger";ask("今天天气真好");ok(g.is_visible("#amind"),"AI 认出危险，也转到支持");ok(not err,"AI 报错 "+str(err[:2]));cx.close()
    b.close()
print(f"{n-len(bad)}/{n} 通过");raise SystemExit(bool(bad))
