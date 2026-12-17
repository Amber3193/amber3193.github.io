#!/usr/bin/env python3
"""16 型人格：先答 40 题，只给还贴着中间的维度补题；旧进度、旧报告照常能用。
跑：python3 tests/mbti_adaptive.py   （改了 mbti/ 必跑；需要 playwright + Chrome）"""
import subprocess, sys, time, pathlib, json
from playwright.sync_api import sync_playwright
R = pathlib.Path(__file__).resolve().parent.parent; PORT = 8791; B = f"http://localhost:{PORT}"
srv = subprocess.Popen([sys.executable, "-m", "http.server", str(PORT)], cwd=R, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
bad = []
def ck(ok, msg):
    print(("  ok  " if ok else "  FAIL ") + msg)
    if not ok: bad.append(msg)
SCR = "[...document.querySelectorAll('.screen.on')].map(e=>e.id).join()"
def run(pg, mid, started=False):
    """mid：这些维度全选中间，其余维度全选最偏的。返回 (这一次一共多少题, 阶段页文字)"""
    if not started: pg.evaluate("start()")
    stages = []
    for _ in range(400):
        scr = pg.evaluate(SCR)
        if scr == "result": break
        if scr != "quiz" and scr != "stage": pg.wait_for_timeout(200); continue   # 「正在生成报告」的过场
        if scr == "stage": stages.append(pg.inner_text("#stage")); pg.evaluate("goOn()"); pg.wait_for_timeout(60); continue
        i = pg.evaluate("(mid)=>{const q=Q[order[idx]],v=mid.includes(q[1])?0:3*q[3];document.querySelectorAll('#scale .dot')[[-3,-2,-1,0,1,2,3].indexOf(v)].click();return idx}", mid)
        pg.wait_for_function(f"idx!=={i}||{SCR}!=='quiz'", timeout=4000); pg.wait_for_timeout(30)
    return pg.evaluate("order.length"), stages
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        for lang in ("zh", "en"):
            print(lang)
            c = b.new_context(viewport={"width": 390, "height": 844}); pg = c.new_page(); warns = []
            pg.on("console", lambda m: warns.append(m.text) if "phrase:" in m.text else None); pg.on("pageerror", lambda e: bad.append("页面报错 " + str(e)))
            pg.goto(f"{B}/mbti/?lang={lang}"); pg.wait_for_timeout(900)
            ck(pg.evaluate("Q.length") == 80, "题库还是 80 题，一题没删")
            pv = pg.evaluate("""()=>{const bad=[],hsl=h=>{const[r,g,b]=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255),M=Math.max(r,g,b),m=Math.min(r,g,b),d=M-m;if(!d)return[0,0];let x=M===r?((g-b)/d+6)%6:M===g?(b-r)/d+2:(r-g)/d+4;return[x*60,d/(1-Math.abs(M+m-1))]},lum=h=>{const[r,g,b]=[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16)/255;return v>.04045?((v+.055)/1.055)**2.4:v/12.92});return .2126*r+.7152*g+.0722*b};
              const look=(n,L)=>L.forEach(h=>{const[a,b]=hsl(h);if(a>235&&a<330&&b>.2)bad.push(n+' '+h)});
              for(const t of Object.keys(TYPES)){const G=GROUP(t);look(t,G.slice(1));const[x,y]=[lum(G[2]),lum(G[3])];if((x+.05)/(y+.05)<4.5)bad.push(t+' 标签的字看不清')}
              restart();const st=getComputedStyle(document.documentElement);look('默认',['--accent','--accent-ink','--accent-soft'].map(k=>st.getPropertyValue(k).trim()));return bad}""")
            ck(not pv, f"报告里没有紫色，标签的字看得清 {pv}")
            n, st = run(pg, [])
            ck(n == 40 and len(st) == 1, f"四个维度都清楚：只答 40 题就出报告（答了 {n} 题，阶段页 {len(st)} 次）")
            ck(pg.evaluate("lastCode") == "ESTJ", "全选最偏的一边 → ESTJ")
            ck("40" in pg.inner_text("#rMeta"), "报告上写的是实际答的题数 40")
            ck(pg.locator("#result .facet").count() == 20, "二十个侧面都在")
            rep = pg.evaluate("JSON.parse(localStorage.getItem('t16r2'))"); ck(len(rep["order"]) == 40, "报告连同答题顺序一起存了")
            pg.evaluate("restart()"); n, st = run(pg, [0])
            ck(n == 50 and len(st) == 2, f"一个维度贴着中间：只给它补 10 题，一共 50 题（答了 {n} 题）")
            ck(pg.evaluate("order.slice(40).every(q=>Q[q][1]===0)"), "补的 10 题全是那个维度的")
            ck(("50" in pg.inner_text("#rMeta")), "报告上写 50 题")
            ck(any(("10" in s) for s in st[1:]), "补题前先告诉用户：还要答 10 题，只问哪一部分")
            pg.evaluate("restart()"); n, st = run(pg, [0, 1, 2, 3]); ck(n == 80, f"四个维度都贴着中间：最多答满 80 题（答了 {n} 题）")
            # 答到一半退出再回来（补题阶段）：顺序和题数不变
            pg.evaluate("restart()"); pg.evaluate("start()")
            for _ in range(60):
                if pg.evaluate(SCR) == "stage":
                    if pg.evaluate("idx") == 40: break
                    pg.evaluate("goOn()"); continue
                i = pg.evaluate("(()=>{const q=Q[order[idx]],v=q[1]===2?0:3*q[3];document.querySelectorAll('#scale .dot')[[-3,-2,-1,0,1,2,3].indexOf(v)].click();return idx})()"); pg.wait_for_function(f"idx!=={i}||{SCR}!=='quiz'", timeout=4000)
            ck(pg.evaluate("order.length") == 50 and pg.evaluate("idx") == 40, "答完 40 题，补题已排好")
            pg.reload(); pg.wait_for_timeout(900); pg.evaluate("resume()"); pg.wait_for_timeout(200)
            ck(pg.evaluate("order.length") == 50 and pg.evaluate("idx") == 40, "刷新后接着答：还是 50 题、从第 41 题开始")
            n, st = run(pg, [2], started=True); ck(n == 50 and pg.evaluate(SCR) == "result", "补完 10 题出报告")
            # 旧进度（没有 order）：照原来的 80 题三段
            pg.evaluate("localStorage.setItem('t16p',JSON.stringify({answers:{0:3,21:-2},idx:2}))"); pg.reload(); pg.wait_for_timeout(900); pg.evaluate("resume()"); pg.wait_for_timeout(200)
            ck(pg.evaluate("order.length") == 80 and pg.evaluate("STAGES.join()") == "13,43,80", "改版前答到一半的人：还是原来的 80 题三段")
            # 旧报告（没有 order）：照 80 题算，结果不变
            pg.evaluate("(()=>{const a={};for(let i=0;i<80;i++)a[i]=-3*Q[i][3];localStorage.setItem('t16r2',JSON.stringify({answers:a,ts:1796117199538}))})()"); pg.reload(); pg.wait_for_timeout(900); pg.evaluate("lastReport()"); pg.wait_for_timeout(500)
            ck(pg.evaluate("lastCode") == "INFP" and "80" in pg.inner_text("#rMeta"), "改版前存的报告照常打开，还是 80 题的结果")
            ck(not warns, "没有漏翻译的句子 " + "; ".join(warns[:3])); c.close()
        b.close()
finally:
    srv.terminate()
print("\nALL OK" if not bad else "\nFAILED:\n- " + "\n- ".join(bad)); sys.exit(1 if bad else 0)
