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
    b.close()
print(f"{n-len(bad)}/{n} 通过");raise SystemExit(bool(bad))
