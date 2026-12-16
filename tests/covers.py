#!/usr/bin/env python3
"""封面检查：每个测试的封面都要是自己设计的、有画面、颜色克制、互不重复。
跑：python3 tests/covers.py        （改了封面或加了测试必跑；需要 Pillow）
标准见 docs/test-writing-standard.md 的「封面」一节。"""
import json, subprocess, sys, pathlib, colorsys
from PIL import Image
R = pathlib.Path(__file__).resolve().parent.parent
ORDER = json.loads(subprocess.check_output(["node", "-e", "console.log(JSON.stringify(require('./assets/play-data.js').ORDER))"], cwd=R))
ART = json.loads(subprocess.check_output(["node", "-e", "const C=require('./tests/cover-art.js').C;console.log(JSON.stringify(Object.fromEntries(Object.keys(C).map(k=>[k,C[k].what||'']))))"], cwd=R))
EXTRA = json.loads(subprocess.check_output(["node", "-e", "const C=require('./tests/cover-art.js').C;console.log(JSON.stringify(Object.keys(C).filter(k=>C[k].extra)))"], cwd=R))
SEQ = list(ORDER); ORDER = ORDER + EXTRA   # 挨着的底色只查小测试的顺序；其余检查所有封面都过
PAL = json.loads(subprocess.check_output(["node", "-e", "const A=require('./tests/cover-art.js');console.log(JSON.stringify({p:Object.values(A.PAL),b:Object.fromEntries(Object.keys(A.C).map(k=>[k,A.C[k].bg]))}))"], cwd=R))
import re
PAGE = re.findall(r'<img src="/assets/(?:play|covers)/([a-z0-9]+)\.webp(?:\?v=\d+)?"', (R / "quiz/index.html").read_text("utf8"))   # 页面上的真实顺序
bad = []; info = {}
for k, c in PAL["b"].items():
    if c not in PAL["p"]: bad.append(f"{k}: 底色 {c} 不在全站那六种底色里（tests/cover-art.js 的 PAL）")
def ground(px):   # 出现最多的颜色 = 底色
    c = {}
    for p in px: k = (p[0] >> 3, p[1] >> 3, p[2] >> 3); c[k] = c.get(k, 0) + 1
    k = max(c, key=c.get); return (k[0] * 8 + 4, k[1] * 8 + 4, k[2] * 8 + 4)
def dist(a, b): return sum((a[i] - b[i]) ** 2 for i in range(3)) ** .5
for k in ORDER:
    f = R / "assets/play" / (k + ".webp")
    if k not in ART: bad.append(f"{k}: tests/cover-art.js 里没有为它设计封面"); continue
    if len(ART[k]) < 6: bad.append(f"{k}: 没写清楚封面画的是什么（what）")
    if not f.exists(): bad.append(f"{k}: 没有封面文件"); continue
    im = Image.open(f).convert("RGB")
    if im.size != (480, 480): bad.append(f"{k}: 封面不是 480×480")
    px = list(im.resize((120, 120)).get_flattened_data()); g = ground(px); n = len(px)
    fig = sum(1 for p in px if dist(p, g) > 40) / n                       # 画面占多少：不能只是一条线加一个点
    hsv = [colorsys.rgb_to_hsv(p[0] / 255, p[1] / 255, p[2] / 255) for p in px]
    neon = sum(1 for h in hsv if h[1] > .8 and h[2] > .85) / n            # 高饱和又很亮的颜色（霓虹、糖果色）
    sat = sum(h[1] for h in hsv) / n; lum = sum(.299 * p[0] + .587 * p[1] + .114 * p[2] for p in px) / n
    hues = len({int(h[0] * 12) for h in hsv if h[1] > .25 and h[2] > .25})
    info[k] = dict(g=g, fig=fig, sat=sat, lum=lum, small=list(im.resize((24, 24)).get_flattened_data()))
    if fig < .05: bad.append(f"{k}: 画面太空（只占 {fig:.1%}），看不出是什么测试")
    if neon > .01: bad.append(f"{k}: 有刺眼的高饱和颜色（{neon:.1%}）")
    if sat > .6: bad.append(f"{k}: 整体饱和度太高（{sat:.2f}）")
    if lum < 22: bad.append(f"{k}: 太黑，压抑（亮度 {lum:.0f}）")
    if lum > 246: bad.append(f"{k}: 几乎全白，没有画面")
    if hues > 9: bad.append(f"{k}: 颜色太杂（{hues} 种色相）")
ks = [k for k in ORDER if k in info]
for i, a in enumerate(ks):
    for b in ks[i + 1:]:
        d = sum(dist(p, q) for p, q in zip(info[a]["small"], info[b]["small"])) / 576
        if d < 10: bad.append(   # 同一套底色以后，同色的两张本来就接近；这里只抓「几乎是同一张图」
            f"{a} 和 {b} 的封面太像（差 {d:.0f}）")
sq = [k for k in PAGE if k in info]
for a, b in zip(sq, sq[1:]):
    if "/assets/play/" in (R / "quiz/index.html").read_text("utf8") and PAL["b"].get(a) == PAL["b"].get(b): bad.append(f"{a} 和 {b} 在页面上挨着，底色一样，换一个")
lums = [info[k]["lum"] for k in ks]
if max(lums) - min(lums) > 75: bad.append(f"封面之间明暗差太大（{min(lums):.0f} 到 {max(lums):.0f}），放在一起会一块深一块浅")
for k in ks: print(f"{k:8s} 底色 #{'%02x%02x%02x' % info[k]['g']}  画面 {info[k]['fig']:.0%}  饱和 {info[k]['sat']:.2f}  亮度 {info[k]['lum']:.0f}  {ART[k]}")
if bad: print("\n封面没过：\n- " + "\n- ".join(bad)); sys.exit(1)
print(f"\n封面 ALL OK（{len(ks)} 张）")
