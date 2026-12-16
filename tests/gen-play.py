#!/usr/bin/env python3
"""小测试：从 assets/play-data.js 生成每个测试的入口页（/play/<id>/，带各自的分享标题和封面）。
改了标题或加了测试以后跑：python3 tests/gen-play.py          （只生成页面）
                        python3 tests/gen-play.py --covers （连封面、分享图一起重画，需要 playwright + Chrome）
"""
import json, subprocess, sys, pathlib, html, hashlib
R = pathlib.Path(__file__).resolve().parent.parent
D = json.loads(subprocess.check_output(["node", "-e", "const P=require('./assets/play-data.js');console.log(JSON.stringify({o:P.ORDER,t:Object.fromEntries(P.ORDER.map(k=>[k,{zh:P.T[k].zh,en:P.T[k].en,e:P.T[k].cover,s:P.T[k].style,k:P.T[k].kind}]))}))"], cwd=R))
V = hashlib.sha1(b"".join((R / "assets" / f).read_bytes() for f in ("play.js", "play-data.js", "play-art.js", "play.css"))).hexdigest()[:8]
DOM = '<script>(function(){var a=["YW1iZXIzMTkuY29t","dXpxaTNsLmtpY3AuZnVu"],h=location.hostname.replace(/^www\\./,"");if(!h||h=="localhost"||h=="127.0.0.1")return;for(var i=0;i<a.length;i++)if(atob(a[i])==h)return;location.replace("https://"+atob(a[0])+location.pathname)})();</script>'
HMT = [l for l in (R / "today/index.html").read_text("utf8").splitlines() if "hm.baidu.com" in l][0]
DESC = {"": "几十秒一个的小测试：城市、恋爱、动物、天赋、打工人……免费，不用注册，仅供娱乐。"}
def page(i, title, desc):
    u = "https://amber319.com/play/" + (i + "/" if i else ""); e = html.escape
    img = f"https://amber319.com/share/play-{i or 'all'}.jpg"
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
{HMT}
</head>
<body>
<img src="{img}" alt="" aria-hidden="true" width="300" height="300" style="position:absolute;left:-9999px;top:0;width:300px;height:300px">
<div class="page">
  <nav class="mono"><a href="/" style="min-height:44px;display:inline-flex;align-items:center"><b>AMBER</b></a><span class="links"><a href="/play/" data-i18n="home">小测试</a><button class="lang" data-i18n-switch>English</button></span></nav>
  <main id="app"></main>
  <footer><span>© 2026 Amber</span></footer>
</div>
<script>window.PLAY_ID="{i}";</script>
<script src="/assets/play-data.js?v={V}"></script>
<script src="/assets/play-art.js?v={V}"></script>
<script src="/assets/play.js?v={V}"></script>
</body>
</html>
"""
for i in [""] + D["o"]:
    p = R / "play" / i / "index.html"; p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(page(i, D["t"][i]["zh"][0] if i else "小测试", DESC[""] if not i else ("两分钟测完，免费，不用注册。仅供娱乐，不是诊断。" if D["t"][i].get("k") == "scale" else "几十秒就能测完，免费，不用注册。测完发给朋友，看看 ta 是什么。")), "utf8")
print("pages", len(D["o"]) + 1, V)
if "--covers" in sys.argv:
    import base64
    from playwright.sync_api import sync_playwright
    (R / "assets/play").mkdir(exist_ok=True)
    JS = """([o,sz,ty])=>{const c=PlayArt.mk(sz,sz);PlayArt.art(c.getContext('2d'),sz,sz,o,1,0);return c.toDataURL(ty,.86).split(',')[1]}"""
    ART = {"ten": {"kind": "ten", "sec": 8.6}, "dusk": {"kind": "dusk", "t": .5}, "stroke": {"kind": "stroke", "pts": None}}
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--no-sandbox"]); pg = b.new_page(); pg.set_content("<canvas></canvas>"); pg.add_script_tag(path=str(R / "assets/play-art.js")); pg.wait_for_timeout(300)
        import math
        ART["stroke"]["pts"] = [[.1 + .75 * t + .12 * math.sin(t * 9), .75 - .5 * t + .16 * math.sin(t * 7 + .5), 0] for t in [k / 140 for k in range(141)]]
        for k in D["o"]:
            a = (ART.get(D["t"][k].get("k")) if D["t"][k].get("k") != "scale" else None) or {"e": D["t"][k]["e"], "style": D["t"][k]["s"], "gap": 15.5}
            (R / f"assets/play/{k}.webp").write_bytes(base64.b64decode(pg.evaluate(JS, [a, 480, "image/webp"])))
            (R / f"share/play-{k}.jpg").write_bytes(base64.b64decode(pg.evaluate(JS, [a, 600, "image/jpeg"])))
        (R / "share/play-all.jpg").write_bytes((R / "share/play-animal.jpg").read_bytes()); b.close()
    print("covers ok")
