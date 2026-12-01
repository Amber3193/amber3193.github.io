"""重新生成 assets/portrait-names.js：从塔罗页读 78 张牌的中英文名，从恋爱安全感页跑出 4 种类型的中英文名。
运行：python3 tests/gen-names.py   （可选 CHROME=/path/to/chrome）"""
import asyncio, json, os, subprocess, time
from playwright.async_api import async_playwright
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
srv = subprocess.Popen(["python3", "-m", "http.server", "8419", "--bind", "127.0.0.1"], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
time.sleep(1)
B = "http://127.0.0.1:8419"
async def main():
    out = {"tarot": None, "attach": {}}
    async with async_playwright() as p:
        b = await p.chromium.launch(**({"executable_path": os.environ["CHROME"]} if os.environ.get("CHROME") else {}))
        ctx = await b.new_context()
        await ctx.route("**/hm.baidu.com/**", lambda r: r.abort())
        await ctx.route("**/fonts.g*/**", lambda r: r.abort())
        pg = await ctx.new_page()
        await pg.goto(B + "/tarot/?lang=zh"); await pg.wait_for_timeout(1200)
        out["tarot"] = await pg.evaluate("DECK.map(c=>[c.id,c.name,c.en])")
        for lang in ["zh", "en"]:
            for pat in range(12):
                await pg.goto(B + "/attachment/?lang=" + lang); await pg.wait_for_timeout(500)
                await pg.click("#startBtn"); await pg.wait_for_timeout(400)
                for i in range(60):
                    if await pg.evaluate("!document.getElementById('result').classList.contains('hidden')"): break
                    await pg.evaluate("([i,p])=>{const bs=[...document.querySelectorAll('.opt')].filter(b=>b.offsetParent);if(!bs.length)return;const n=bs.length;let k=[0,n-1,(i*p)%n,(i+p)%2?0:n-1,p%n][p%5];bs[Math.min(n-1,Math.max(0,k))].click()}", [i, pat])
                    await pg.wait_for_timeout(260)
                r = await pg.evaluate("(()=>{const c=document.getElementById('card');return c?[c.querySelector('.mono span').textContent.trim(),c.querySelector('.rname').textContent.trim()]:null})()")
                if r: out["attach"].setdefault(r[0], {})[lang] = r[1]
        await b.close()
    assert len(out["tarot"]) == 78 and len(out["attach"]) == 4 and all(len(v) == 2 for v in out["attach"].values()), out["attach"]
    cards = {c[0]: [c[1], c[2]] for c in out["tarot"]}
    att = {k: [v["zh"], v["en"]] for k, v in sorted(out["attach"].items())}
    js = """/*!
 * Portrait 名称表 · 档案里只存 id（语言无关），显示时在这里查中英文名。
 * 由 tests/gen-names.py 从塔罗与恋爱安全感的源页面生成；改了牌名或类型名后重新生成，不要手改。
 */
window.PORTRAIT_NAMES = {
  "card": %s,
  "attach": %s
};
""" % (json.dumps(cards, ensure_ascii=False, separators=(",", ":")), json.dumps(att, ensure_ascii=False, separators=(",", ":")))
    open(os.path.join(ROOT, "assets/portrait-names.js"), "w", encoding="utf-8").write(js)
    print("wrote assets/portrait-names.js", len(cards), "cards,", len(att), "types")
try:
    asyncio.run(main())
finally:
    srv.terminate()
