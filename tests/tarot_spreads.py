"""塔罗牌阵：每一个牌阵、中英文、手机和电脑，都要能选、能抽、能解读，内容完整、排版不出界。
用法：python3 tests/tarot_spreads.py [截图目录]"""
import functools, http.server, json, pathlib, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else None
CHROME = next((c for c in ("/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") if pathlib.Path(c).exists()), None)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
BASE = f"http://127.0.0.1:{srv.server_port}/tarot/"
bad = []
def check(ok, msg):
    if not ok: print("FAIL " + msg); bad.append(msg)
FAST = "() => { window.__st = window.__st || window.setTimeout; window.setTimeout = (f, t, ...a) => window.__st(f, t > 60 ? 60 : t, ...a); }"
GEO = """() => { const vw = document.documentElement.clientWidth, R = e => e.getBoundingClientRect();
  const w = [...document.querySelectorAll('#cardsRow .card-wrap')], bx = w.filter(e => !e.classList.contains('cross')).map(e => R(e));
  let hit = 0; bx.forEach((a, i) => bx.forEach((b, j) => { if (j > i && a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 1 && b.top < a.bottom - 1) hit++; }));
  const row = R(document.getElementById('cardsRow')), low = Math.max(...bx.map(b => b.bottom));
  return { hit, out: bx.filter(b => b.left < 0 || b.right > vw).length, spill: Math.round(low - row.bottom), scroll: document.documentElement.scrollWidth > vw }; }"""
n = 0
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for lang in ("zh", "en"):
        for name, w, h in (("phone", 390, 844), ("small", 320, 640), ("desktop", 1280, 800)):
            pg = b.new_context(viewport={"width": w, "height": h}).new_page(); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
            pg.goto(BASE + "?lang=" + lang, wait_until="domcontentloaded"); pg.wait_for_timeout(600); pg.evaluate(FAST)
            keys = pg.evaluate("Object.keys(SPREADS)"); eg = set(); check(len(keys) == 15, f"{lang}: 应有 15 个牌阵，实际 {len(keys)}")
            for cat in pg.evaluate("Object.keys(SPREAD_CATS)"):
                pg.evaluate("c => setCat(c)", cat); check(pg.locator("#spreadOpts .spread-opt").count() == 3 and pg.locator("#spreadOpts .spread-opt.active").count() == 1, f"{lang} {name} {cat}: 三个选项、选中一个")
                if OUT and name != "small": OUT.mkdir(parents=True, exist_ok=True); pg.locator(".question-box").screenshot(path=str(OUT / f"pick-{lang}-{name}-{cat}.png"))
            for k in keys:
                tag = f"{lang} {name} {k}"
                pg.evaluate("k => { spreadCat = SPREADS[k].cat; setSpread(k); }", k); ph = pg.get_attribute("#question", "placeholder"); eg.add(ph)
                check(len(ph) > 8 and ph[-1] in "?？" and (lang == "zh" or not re.search(r"[\u4e00-\u9fff]", ph)), f"{tag}: 输入框例子不对 {ph}")
                pg.evaluate("k => { spreadCat = SPREADS[k].cat; setSpread(k); document.getElementById('question').value = ''; startRitual(); }", k)
                pg.wait_for_selector(".pstar", state="visible"); pg.wait_for_timeout(30)
                cnt = pg.evaluate("SPREADS[playKey].count")
                top, seen = None, []
                for i in range(cnt):  # 每一颗点之前，都要先看到它的牌位和问题；换问题时星空不能跳
                    a = pg.evaluate("() => [...document.querySelectorAll('#pickAsk > *')].map(e => e.textContent)"); f = pg.evaluate("() => document.getElementById('deckGrid').getBoundingClientRect().top + scrollY")
                    fit = pg.evaluate("() => { const a = document.getElementById('pickAsk'); return a.scrollHeight <= a.clientHeight + 1; }")
                    check(a[0] == pg.evaluate("i => SPREADS[playKey].positions[i]", i) and len(a[1]) > 4 and a[1][-1] in "?？" and len(a[2]) > 4, f"{tag}: 第 {i + 1} 颗的提问不对 {a}")
                    check(fit, f"{tag}: 第 {i + 1} 颗的提问放不下 {a}"); check(top is None or abs(f - top) < 1, f"{tag}: 换问题时星空跳动")
                    if lang == "en": check(not re.search(r"[\u4e00-\u9fff]", "".join(a)), f"{tag}: 英文提问混进中文")
                    top = f; seen.append(a[1])
                    if OUT and name == "phone" and (k, i) in (("chance", 0), ("chance", 1), ("celtic", 7)): pg.wait_for_timeout(1000); pg.screenshot(path=str(OUT / f"ask-{lang}-{k}-{i}.png"))
                    pg.evaluate("() => document.querySelector('.pstar:not(.lit)').click()")
                check(k in ("week", "half") or len(set(seen)) == cnt, f"{tag}: 提问有重复")
                pg.evaluate("setSpread('one')")  # 中途改选别的牌阵，不能影响这一次
                pg.wait_for_selector("#readingContent.show", timeout=8000); pg.wait_for_timeout(60)
                t = pg.inner_text("#stageReading")
                check(not re.search(r"undefined|NaN|\[object|null", t), f"{tag}: 出现坏文字")
                if lang == "en": check(not re.search(r"[一-鿿]", t), f"{tag}: 英文版混进中文 {re.findall('[一-鿿]+', t)[:5]}")
                check(pg.locator("#cardsRow .card-wrap").count() == cnt and pg.locator(".card-read").count() == cnt, f"{tag}: 牌数不对")
                check(len(pg.inner_text(".ans")) > 8, f"{tag}: 没有一句话答案")
                pos = pg.evaluate("SPREADS[playKey].positions"); check(len(pos) == cnt and len(set(pos)) == cnt, f"{tag}: 牌位名数量或重复 {pos}")
                g = pg.evaluate(GEO); check(not g["hit"] and not g["out"] and not g["scroll"] and g["spill"] <= 1, f"{tag}: 排版 {g}")
                check(all(x in pg.evaluate("readingText()") for x in pos), f"{tag}: 复制内容缺牌位")
                rec = pg.evaluate("() => { const d = Portrait.export ? JSON.stringify(localStorage) : JSON.stringify(localStorage); return d.includes('r' + readingTs); }"); check(rec, f"{tag}: 没有记进画像")
                if name == "phone":  # 解读页切换语言：牌不变，文字换完
                    ids = pg.evaluate("picked.map(c => c.id + c.rev).join()"); other = "en" if lang == "zh" else "zh"
                    pg.evaluate("l => setLang(l)", other); pg.wait_for_timeout(30); t2 = pg.inner_text("#stageReading")
                    check(ids == pg.evaluate("picked.map(c => c.id + c.rev).join()") and "undefined" not in t2, f"{tag}: 切换语言后出错")
                    if other == "en": check(not re.search(r"[一-鿿]", t2), f"{tag}: 切到英文后仍有中文")
                    pg.evaluate("l => setLang(l)", lang)
                if OUT and name != "small" and pg.evaluate("!!SPREADS[playKey].table"):
                    pg.wait_for_timeout(1000); pg.evaluate("document.getElementById('stageReading').scrollIntoView({behavior:'instant'})"); pg.wait_for_timeout(250)
                    pg.screenshot(path=str(OUT / f"read-{lang}-{name}-{k}.png"))
                n += 1
            check(not errs, f"{lang} {name}: 脚本错误 {errs[:3]}")
            check(len(eg) == 15, f"{lang} {name}: 每个牌阵的例子应各不相同，实际 {len(eg)} 种")
            if name == "phone":  # 没写问题时，牌阵自带类型；答案三档都要出现得到
                pg.evaluate("playKey='again'"); check(pg.evaluate("currentTopic()") == "love", f"{lang}: 复合应默认为感情")
                d = pg.evaluate("""() => { const o = {}; for (const [k, s] of Object.entries(SPREADS)) { if (!s.ans && !s.pick && !s.tl) continue; playKey = k; const c = {};
                  for (let i = 0; i < 3000; i++) { const cs = shuffle(DECK).slice(0, s.count).map(x => ({ ...x, rev: rand() < .3 })), t = cs.map(effTone);
                    const z = s.ans ? level(t, s.w) : s.pick ? Math.sign(t[1] - t[2]) : t[peak(t, cs, 1)] <= 0 ? 'slow' : t[peak(t, cs, -1)] >= 0 ? 'smooth' : 'mixed'; c[z] = (c[z] || 0) + 1; }
                  o[k] = Object.fromEntries(Object.entries(c).map(([a, b]) => [a, Math.round(b / 30)])); } return o; }""")
                print(lang, "答案分布 %", json.dumps(d))
                for k, v in d.items():
                    if k not in ("week", "half"): check(len(v) == 3 and min(v.values()) >= 5, f"{lang} {k}: 答案太单一 {v}")
            pg.context.close()
    b.close()
print(f"跑了 {n} 次占卜；" + ("全部通过" if not bad else f"{len(bad)} 处失败")); sys.exit(bool(bad))
