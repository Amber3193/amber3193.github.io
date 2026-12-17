#!/usr/bin/env python3
"""小测试：从 assets/play-data.js 生成每个测试的入口页（/play/<id>/，带各自的分享标题和封面）。
改了标题或加了测试以后跑：python3 tests/gen-play.py          （只生成页面）
                        python3 tests/gen-play.py --covers （连封面、分享图一起重画，需要 playwright + Chrome）
"""
import json, subprocess, sys, pathlib, html, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
D = json.loads(subprocess.check_output(["node", "-e", "const P=require('./assets/play-data.js');console.log(JSON.stringify({o:P.ORDER,t:Object.fromEntries(P.ORDER.map(k=>[k,{zh:P.T[k].zh,en:P.T[k].en,e:P.T[k].cover,s:P.T[k].style,k:P.T[k].kind,d:P.T[k].desc&&P.T[k].desc.zh}]))}))"], cwd=R))
V = hashlib.sha1(b"".join((R / "assets" / f).read_bytes() for f in ("play.js", "play-data.js", "play-art.js", "play.css", "talent.js"))).hexdigest()[:8]
DOM = '<script>(function(){var a=["YW1iZXIzMTkuY29t","dXpxaTNsLmtpY3AuZnVu"],h=location.hostname.replace(/^www\\./,"");if(!h||h=="localhost"||h=="127.0.0.1")return;for(var i=0;i<a.length;i++)if(atob(a[i])==h)return;location.replace("https://"+atob(a[0])+location.pathname)})();</script>'
HMT = [l for l in (R / "today/index.html").read_text("utf8").splitlines() if "hm.baidu.com" in l][0]
DESC = {"": "几十秒一个的小测试：城市、恋爱、动物、天赋、打工人……不用注册，仅供娱乐。"}
CV = hashlib.sha1((R / "assets/count.js").read_bytes()).hexdigest()[:8]
def page(i, title, desc, hmt=HMT):   # 双人测试的页面自己不装百度脚本：两个人选的词在网址里。次数由隔离的 stat.html 来数
    u = "https://amber319.com/play/" + (i + "/" if i else ""); e = html.escape
    box = "" if hmt else f'\n<script>Count.box("/play/{i}/stat.html")</script>'
    img = f"https://amber319.com/share/play-{i or 'all'}.jpg"
    EX = f'<script src="/assets/talent.js?v={V}"></script>\n' if i == "talent" else ""
    return f"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
{DOM}
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)} · Amber</title>
<meta name="description" content="{e(desc)}">
<link rel="canonical" href="{u}">
<link rel="alternate" hreflang="zh" href="{u}?lang=zh">
<link rel="alternate" hreflang="en" href="{u}?lang=en">
<meta property="og:type" content="website">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:image" content="{img}">
<meta property="og:url" content="{u}">
<link rel="image_src" href="{img}">
<meta name="twitter:card" content="summary">
<meta name="theme-color" content="#f3efe8">
<script src="/assets/i18n.js"></script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,300;0,400;1,300&family=Noto+Serif+SC:wght@300;500&family=DM+Mono&display=swap" media="print" onload="this.media='all'">
<link rel="stylesheet" href="/assets/daily.css">
<link rel="stylesheet" href="/assets/paper.css">
<link rel="stylesheet" href="/assets/play.css?v={V}">
{hmt}
</head>
<body>
<img src="{img}" alt="" aria-hidden="true" width="300" height="300" style="position:absolute;left:-9999px;top:0;width:300px;height:300px">
<div class="page">
  <nav class="mono"><a href="/quiz/" data-i18n="home" style="min-height:44px;display:inline-flex;align-items:center">← 全部测试</a><span class="links"><button class="lang" data-i18n-switch>English</button></span></nav>
  <main id="app"></main>
  <footer><span>© 2026 Amber</span></footer>
</div>
<script>window.PLAY_ID="{i}";</script>
<script src="/assets/count.js?v={CV}"></script>{box}
<script src="/assets/play-data.js?v={V}"></script>
{EX}<script src="/assets/play-art.js?v={V}"></script>
<script src="/assets/play.js?v={V}"></script>
</body>
</html>
"""
# 测试只有一个列表页：/quiz/。/play/ 这个旧地址直接转过去，分享出去的老链接不会断
(R / "play" / "index.html").write_text("""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>全部测试 · Amber</title>
<link rel="canonical" href="https://amber319.com/quiz/">
<meta name="robots" content="noindex">
<meta http-equiv="refresh" content="0;url=/quiz/">
<script>location.replace("/quiz/"+location.search)</script>
<style>body{background:#f3efe8;color:#1f1c19;font-family:-apple-system,"PingFang SC",sans-serif;padding:24px}</style>
</head>
<body><a href="/quiz/">全部测试 →</a></body>
</html>
""", "utf8")
for i in D["o"]:
    p = R / "play" / i / "index.html"; p.parent.mkdir(parents=True, exist_ok=True)
    k = D["t"][i].get("k") if i else None
    p.write_text(page(i, D["t"][i]["zh"][0] if i else "小测试", DESC[""] if not i else ("跟着五条线索，找出你的隐藏天赋，最后给你一份天赋说明书。大约两分钟，不用注册。" if i == "talent" else None) or D["t"][i].get("d") or ("两分钟测完，不用注册。仅供娱乐，不是诊断。" if k in ("scale", "trait", "hol") else "几十秒就能测完，不用注册。测完发给朋友，看看 ta 是什么。"), "" if k in ("duo", "vote") else HMT), "utf8")
print("pages", len(D["o"]), V)
if "--covers" in sys.argv:
    import base64
    from playwright.sync_api import sync_playwright
    (R / "assets/play").mkdir(exist_ok=True)
    JS = """([id,sz,ty])=>{const c=PlayArt.mk(sz,sz);CoverArt.draw(c.getContext('2d'),sz,id,PlayArt);return c.toDataURL(ty,.9).split(',')[1]}"""
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--no-sandbox"]); pg = b.new_page(); pg.set_content("<canvas></canvas>"); pg.add_script_tag(path=str(R / "assets/play-art.js")); pg.add_script_tag(path=str(R / "tests/cover-art.js")); pg.wait_for_timeout(300)
        for k in D["o"]:   # 每个测试必须在 tests/cover-art.js 里有自己设计的封面，没有就报错，不用通用图顶替
            (R / f"assets/play/{k}.webp").write_bytes(base64.b64decode(pg.evaluate(JS, [k, 480, "image/webp"])))
            (R / f"share/play-{k}.jpg").write_bytes(base64.b64decode(pg.evaluate(JS, [k, 600, "image/jpeg"])))
        for k in pg.evaluate("Object.keys(CoverArt.C).filter(k=>CoverArt.C[k].extra)"):   # 不在小测试引擎里的测试（16 型、依恋、心境、我猜你怎么选）
            (R / f"assets/play/{k}.webp").write_bytes(base64.b64decode(pg.evaluate(JS, [k, 480, "image/webp"])))
        for k in ("mbti", "tarot", "guess", "radio", "os"):   # 首页五个分区用同一套封面的大图
            (R / f"assets/play/home-{k}.webp").write_bytes(base64.b64decode(pg.evaluate("""([id,sz])=>{const c=PlayArt.mk(sz,sz);CoverArt.draw(c.getContext('2d'),sz,id,PlayArt,true);return c.toDataURL('image/webp',.92).split(',')[1]}""", [k, 960])))
        (R / "share/play-all.jpg").write_bytes((R / "share/play-animal.jpg").read_bytes()); b.close()
    print("covers ok")
