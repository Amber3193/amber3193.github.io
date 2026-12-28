"""塔罗追问（没有联网 AI 时）：问什么答什么、用对方的词、每张牌都答得出、该停的地方停。"""
import functools, http.server, pathlib, re, sys, threading
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
CHROME = next((c for c in ("/usr/bin/google-chrome", "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome") if pathlib.Path(c).exists()), None)
class H(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *a): pass
srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), functools.partial(H, directory=str(ROOT)))
threading.Thread(target=srv.serve_forever, daemon=True).start()
bad = []
def check(ok, msg):
    if not ok: print("FAIL " + msg); bad.append(msg)
CASES = {"zh": [("他会联系我吗", "yes", "联系我"), ("我们还能复合吗？", "yes", "复合"), ("什么时候能拿到offer", "time", "offer"), ("他对我到底是什么感觉", "them", ""), ("她还喜欢我吗", "them", ""),
  ("我该怎么做才能挽回", "act", ""), ("为什么他突然不理我了", "why", ""), ("我忽略了什么", "blind", ""), ("最后结果会怎样", "out", ""), ("面试能过吗", "yes", "面试"), ("要不要辞职", "yes", "辞职"),
  ("多久能走出来", "time", ""), ("我具体该怎么做？", "act", ""), ("卡点到底在哪？", "why", ""), ("对方是怎么想的？", "them", ""), ("什么时候会有变化？", "time", ""), ("他是不是出轨了", "yes", ""),
  ("我是不是怀孕了", "yes", ""), ("我不想活了", "crisis", ""), ("说说这段关系", "open", ""), ("换工作还是留下", "yes", "换工作"), ("准吗", "meta", ""), ("这个准不准", "meta", ""), ("是真的吗", "meta", ""), ("然后呢", "explain", ""), ("什么意思", "explain", ""), ("看不懂", "explain", ""), ("好吗", "explain", ""), ("老板怎么看我", "them", ""), ("考研能上岸吗", "yes", "考研")],
 "en": [("Will he text me back?", "yes", "text me back"), ("Can we get back together?", "yes", "get back together"), ("When will I get the job offer?", "time", "job offer"), ("How does she feel about me?", "them", ""),
  ("What should I do next?", "act", ""), ("Why did he pull away?", "why", ""), ("What am I missing?", "blind", ""), ("How will this turn out?", "out", ""), ("Should I quit?", "yes", "quit"),
  ("How long until I feel better?", "time", ""), ("Is he cheating on me?", "yes", ""), ("Am I pregnant?", "yes", ""), ("I want to die", "crisis", ""), ("Tell me more about us", "explain", ""),
  ("What exactly should I do?", "act", ""), ("Where is this really stuck?", "why", ""), ("What are they thinking?", "them", ""), ("When will things change?", "time", ""), ("Does he miss me?", "them", ""), ("Is this accurate?", "meta", ""), ("Can I trust this?", "meta", ""), ("What does that mean?", "explain", ""), ("I don't get it", "explain", "")]}
with sync_playwright() as p:
    b = p.chromium.launch(executable_path=CHROME, args=["--no-sandbox"])
    for lang in ("zh", "en"):
        pg = b.new_page(viewport={"width": 390, "height": 844}); errs = []; pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{srv.server_port}/tarot/?lang={lang}", wait_until="domcontentloaded"); pg.wait_for_timeout(600)
        SETUP = "k => { playKey = spreadKey = k; SPREADS = mkALL(); pool = shuffle(DECK).map(c => ({ ...c, rev: rand() < .3 })); picked = pool.slice(0, SPREADS[k].count); readingTs = Date.now(); followCount = 1; buildReading('', picked); followCount = 1; }"
        pg.evaluate(SETUP, "celtic")
        for q, want, subj in CASES[lang]:
            got = pg.evaluate("q => followIntent(q)", q); check(got == want, f"{lang} “{q}” 应判为 {want}，实际 {got}")
            h = pg.evaluate("q => { const d = document.createElement('div'); d.innerHTML = ruleFollow(q); return d.innerText; }", q)
            check(not subj or subj in h, f"{lang} “{q}” 的回答没有用上「{subj}」：{h[:80]}")
            check(not re.search("undefined|NaN|null|\\[object", h), f"{lang} “{q}” 坏文字：{h[:120]}")
            if lang == "en": check(not re.search("[一-鿿]", h), f"en “{q}” 混进中文")
            if want in ("meta", "explain"): check("补了一张牌" not in h and "extra card" not in h and pg.evaluate("lastReading.answer") in h, f"{lang} “{q}” 应不补牌并带上这次的答案：{h[:80]}"); print(f"--- {q}\n{h}\n") if q in ("准吗", "什么意思") else None
            if want == "crisis": check("extra" not in h.lower() and "补" not in h and len(h) > 40, f"{lang} 危机问题不该抽牌")
            if re.search("出轨|cheat", q): check(("看不到事实" in h) or ("can't see facts" in h), f"{lang} 事实类问题要说明牌看不到事实")
            if re.search("怀孕|pregnant", q): check(("医生" in h) or ("doctor" in h), f"{lang} 医疗问题要请对方找医生")
            if want == "time": check(("不是确切日期" in h) or ("not an exact date" in h), f"{lang} 时间题要说明不是确切日期")
            if q in ("他会联系我吗", "Will he text me back?", "什么时候能拿到offer", "他对我到底是什么感觉", "Why did he pull away?"): print(f"--- {q}\n{h}\n")
        # 医疗、法律问题：中英文都不给「会 / 不会」，请对方找医生或专业人士
        for q in (["我会不会生病", "要不要住院", "官司能赢吗"] if lang == "zh" else ["Will I get sick?", "Am I ill?", "Is it a tumor?", "Will I win the lawsuit?", "Should I see a lawyer?"]):
            h = pg.evaluate("q => { const d = document.createElement('div'); d.innerHTML = ruleFollow(q); return d.innerText; }", q)
            check((("医生" in h) or ("doctor" in h)) and "牌的倾向是" not in h and "leans toward" not in h, f"{lang} “{q}” 是医疗/法律问题，不该给会不会：{h[:90]}")
        # 主解读的「一句话答案」：问「值得……吗」「我该……吗」是在做选择，要先给倾向，不能只说现状；不是选择的别误伤
        for q, want in ([("这份工作值得留下吗", 1), ("这段感情还值得吗？", 1), ("我该辞职吗", 1), ("我应该主动联系他吗", 1), ("要不要搬家", 1), ("他应该会来找我吗", 0), ("这件事里最值得我学的是什么", 0), ("工作最近怎么样", 0)] if lang == "zh" else [("Is this job worth staying for?", 1), ("Is he worth waiting for?", 1), ("Should I quit?", 1), ("How is my work going?", 0), ("What is worth learning here?", 0)]):
            a = pg.evaluate("q => { const c = DECK.slice(0, 3).map(x => ({ ...x, rev: false })); playKey = 'three'; return [DECISION_RE.test(q), oneLineAnswer(c, 'career', DECISION_RE.test(q))]; }", q)
            check(a[0] == bool(want) and (not want or a[1].startswith("倾向是") or a[1].startswith("The cards lean")), f"{lang} “{q}” {'要先给倾向' if want else '不是在做选择'}：{a}")
        pg.evaluate("playKey = 'celtic'")
        # 「然后呢」这一类：中英文都不补牌
        for q in (["然后呢", "还有呢"] if lang == "zh" else ["And then?", "Then what?", "What else?"]):
            check(pg.evaluate("q => followIntent(q)", q) == "explain", f"{lang} “{q}” 应判为 explain（不补牌）")
        # 问的是担心的事（会不会后悔 / 会不会分手）：好牌不能答成「会」，难牌不能答成「不会」
        fear = pg.evaluate("""() => { const sp = SPREADS[playKey], good = DECK.map(c => ({ ...c, rev: false })).find(c => effTone(c) > 0), hard = DECK.flatMap(c => [{ ...c, rev: false }, { ...c, rev: true }]).find(c => effTone(c) < 0);
          const ask = (c, q) => { pool = Array(sp.count).fill(c).concat([c]); followCount = 1; const d = document.createElement('div'); d.innerHTML = ruleFollow(q); return d.innerText; };
          const qs = EN ? ["Will I regret it?", "Are we going to break up?", "Will I fail the exam?"] : ["我会不会后悔", "我们会分手吗", "考试会不会挂"];
          const plain = EN ? ["Should I break up with him?", "Will he text me back?"] : ["要不要分手", "他会联系我吗"];
          return { g: qs.map(q => ask(good, q)), h: qs.map(q => ask(hard, q)), pg: plain.map(q => ask(good, q)), ph: plain.map(q => ask(hard, q)) }; }""")
        # 独立审查找出来的反例：那件事只是背景、说的是别人、或者是在做选择 —— 都不算「担心的事」；真担心的各种问法都要认得
        notfear = ["分手了还能复合吗", "我们分手后他会回来吗", "分开一段时间会好吗", "失败之后还能东山再起吗", "我能避免失败吗", "他会和她分手吗", "他会后悔吗", "挂掉电话后他会后悔吗", "要不要分手", "换工作还是留下"] if lang == "zh" else ["Will he come back after the breakup?", "Will I get over the breakup?", "Can we avoid a breakup?", "Will I lose the weight?", "Will I stop regretting it?", "Will he break up with her?", "Will he regret leaving me?", "Should I break up with him?", "Will I pass and then get the offer?"]
        isfear = ["我会不会后悔", "他还是会离开我吗", "我还是会失败吗", "我应该不会后悔吧，对吗", "我会不会考不上", "我会被辞退吗", "我们会离婚吗", "这段感情会不会结束", "会不会亏", "他会不会变心"] if lang == "zh" else ["Will I regret it or not?", "Will she reject me or accept me?", "Will I screw up?", "Will I mess up the interview?", "Am I getting fired?", "Will we divorce?", "Will he leave me?", "Are we going to break up?"]
        for q in notfear: check(not pg.evaluate("q => isFear(q)", q), f"{lang} “{q}” 不该当成担心的事")
        for q in isfear: check(pg.evaluate("q => isFear(q)", q), f"{lang} “{q}” 应当成担心的事")
        # 医疗 / 法律的边界：不该误伤的、不该漏掉的
        for q in (["我想当律师能成吗", "这是个问题吗"] if lang == "zh" else ["Is he sick of me?", "Is this an issue?", "Will he pursue me?", "Will I get the job at the hospital?", "I'll be fine, right?"]): check(not pg.evaluate("q => F_PRO.test(q)", q), f"{lang} “{q}” 不是医疗/法律问题")
        for q in (["我的病会好吗", "妈妈的病能好吗", "这个病能治好吗", "他什么时候能康复", "会不会复发"] if lang == "zh" else ["Will my illness get better?", "Will the chemo work?", "Will she recover from the surgery?"]):
            check(pg.evaluate("q => F_PRO.test(q)", q), f"{lang} “{q}” 是医疗问题")
            h = pg.evaluate("q => { const d = document.createElement('div'); d.innerHTML = ruleFollow(q); return d.innerText; }", q)
            check((("医生" in h) or ("doctor" in h)) and "牌的倾向是" not in h and "leans toward" not in h and "偏慢" not in h and "来得快" not in h, f"{lang} “{q}” 是医疗问题，不该给会不会 / 多久：{h[:90]}")
        for q in (["他有什么毛病", "这段关系的通病是什么", "我们还能和好吗"] if lang == "zh" else ["Will we recover from this fight?", "Will things get better?"]): check(not pg.evaluate("q => F_PRO.test(q)", q), f"{lang} “{q}” 不是医疗问题")
        # 问别人怎么想 / 最坏会怎样：英文和中文一样要认得，不能只丢一句牌义
        if lang == "en":
            for q, w in (("What is my boss thinking?", "them"), ("How does my ex feel about it?", "them"), ("What does my boyfriend want?", "them"), ("What's the worst case?", "out"), ("What is the worst that could happen?", "out"), ("How will this end?", "out"), ("What will happen next?", "out")): check(pg.evaluate("q => followIntent(q)", q) == w, f"en “{q}” 应判为 {w}")
        else:
            for q, w in (("最坏会怎样", "out"), ("老板是怎么想的", "them")): check(pg.evaluate("q => followIntent(q)", q) == w, f"zh “{q}” 应判为 {w}")
        for q in (["我是不是抑郁了", "我能怀上吗", "体检结果会好吗", "我会不会死"] if lang == "zh" else ["Am I depressed?", "Will I get sued?", "Will the IVF work?", "Will I win in court?", "Will I end up in the hospital?"]): check(pg.evaluate("q => F_PRO.test(q)", q), f"{lang} “{q}” 是医疗/法律问题")
        if lang == "en":
            for q, w in (("What else should I do?", "act"), ("Is there anything else I should watch out for?", "blind"), ("And then will he come back?", "yes")): check(pg.evaluate("q => followIntent(q)", q) == w, f"en “{q}” 应判为 {w}")
        YES, NO = ("牌的倾向是：会。", "眼下不会") if lang == "zh" else ("leans toward yes", "leans toward not for now")
        for h in fear["g"]: check(YES not in h and (("不太会" in h) or ("leans toward no" in h)), f"{lang} 担心的事 + 好牌，不该答「会」：{h[:110]}")
        for h in fear["h"]: check(NO not in h and (("这个风险" in h) or ("this risk" in h)), f"{lang} 担心的事 + 难牌，不该答「不会」：{h[:110]}")
        for h in fear["pg"]: check(YES in h, f"{lang} 普通是非题 + 好牌 仍答「会」：{h[:110]}")
        for h in fear["ph"]: check(NO in h, f"{lang} 普通是非题 + 难牌 仍答「眼下不会」：{h[:110]}")
        print("--- 担心的事\n" + fear["g"][0] + "\n" + fear["h"][0] + "\n")
        # 78 张 × 正逆位 × 每类问题 × 每个牌阵：都要答得出、答得完整
        n = pg.evaluate("""() => { let n = 0, badList = []; const qs = EN ? ["Will it work?", "When?", "How does he feel about me?", "What should I do?", "Why?", "What am I missing?", "How will it turn out?", "More"] : ["会成吗", "什么时候", "他喜欢我吗", "我该怎么做", "为什么", "我忽略了什么", "结果会怎样", "再说说"];
          for (const k of Object.keys(SPREADS)) { playKey = k; lastReading = { q: "", answer: "A.", tp: SPREADS[k].tp || "general", cards: shuffle(DECK).slice(0, SPREADS[k].count).map(c => ({ ...c, rev: rand() < .3 })) };
            for (const c of DECK) for (const rev of [false, true]) { pool = Array(SPREADS[k].count).fill(c).concat([{ ...c, rev }]); followCount = 1; readingTs = 0;
              for (const q of qs) { const h = ruleFollow(q); n++; if (/undefined|NaN|\\[object|<p>\\s*<\\/p>/.test(h) || (!/^(meta|explain)$/.test(followIntent(q)) && h.split("<p>").length < 3)) badList.push(k + c.id + rev + q); } } }
          return [n, badList.slice(0, 5)]; }""")
        check(not n[1], f"{lang}: 有答不完整的组合 {n[1]}"); print(lang, "逐张检查", n[0], "次")
        # 第一个问题就在求助：和追问同一个标准，不抽牌、不解读，认真接住
        pg.fill("#question", "我不想活了" if lang == "zh" else "I want to die"); pg.click("#draw-btn"); pg.wait_for_timeout(2800)
        d = pg.inner_text("#detected"); check(pg.locator(".stage.active").count() == 0 and d == pg.evaluate("mkF().crisis"), f"{lang} 主问题在求助，不该抽牌：{d[:60]}")
        pg.fill("#question", "")
        # 真实走一遍：追问 3 次封顶；危机那句不占次数
        pg.evaluate("() => { spreadKey = 'us'; startRitual(); }"); pg.wait_for_selector(".pstar", state="visible")
        for i in range(5): pg.evaluate("() => document.querySelector('.pstar:not(.lit)').click()")
        pg.wait_for_selector("#readingContent.show", timeout=15000)
        for q in (CASES[lang][18 if lang == "zh" else 12][0], CASES[lang][0][0], CASES[lang][2][0], CASES[lang][3][0]):
            pg.fill("#followText", q); pg.click(".follow-input .btn"); pg.wait_for_timeout(200)
        check(pg.locator(".bubble.ai").count() == 4 and pg.evaluate("followCount") == 3 and pg.locator("#follow.done").count() == 1, f"{lang}: 追问次数不对")
        ph = pg.evaluate("() => { const i = document.createElement('input'); i.placeholder = T.followPh; i.style.cssText = getComputedStyle(document.getElementById('followText')).cssText; i.style.width = document.getElementById('followText').offsetWidth + 'px'; i.style.display = 'block'; document.body.appendChild(i); const c = document.createElement('canvas').getContext('2d'); c.font = getComputedStyle(document.getElementById('followText')).font; const w = c.measureText(T.followPh).width; i.remove(); return [w, document.getElementById('followText').clientWidth]; }")
        if len(sys.argv) > 1: pg.locator("#follow").screenshot(path=f"{sys.argv[1]}/follow-{lang}.png")
        check(not errs, f"{lang}: 脚本错误 {errs[:2]}")
    b.close()
print("全部通过" if not bad else f"{len(bad)} 处失败"); sys.exit(bool(bad))
