#!/usr/bin/env python3
"""联机桌：三部手机真的玩一遍（中英文）。先在 table-relay 分支起 node dev.mjs 8140。"""
import os, re, subprocess, sys, time, pathlib
from playwright.sync_api import sync_playwright
ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = pathlib.Path(os.environ.get('SHOTS', '/tmp/table')); OUT.mkdir(parents=True, exist_ok=True)
API = os.environ.get('TABLE_API', 'http://localhost:8140/t')
srv = subprocess.Popen([sys.executable, '-m', 'http.server', '8141'], cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); time.sleep(1)
errs = []
def st(g): return g.evaluate('Game.games.t.test.state()')
def sync(gs):
    for _ in range(80):
        v = [st(g)['v'] for g in gs]
        if len(set(v)) == 1: return
        time.sleep(.1)
    raise AssertionError(v)
def shot(g, n):
    w = g.evaluate('[document.documentElement.scrollWidth, document.querySelector("#dom")?.scrollWidth||0]'); assert max(w) <= 390, (n, w); g.screenshot(path=str(OUT / f'{n}.png'))
def clear(gs):
    for g in gs:
        g.wait_for_timeout(750)
        while g.locator('.hitv button').count(): g.locator('.hitv button').first.click()
        while g.locator('.ov [data-x]').count(): g.locator('.ov [data-x]').last.click()
try:
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--no-proxy-server'])
        for L in sys.argv[1:] or ('zh', 'en'):
            gs = []
            for i, n in enumerate(['阿月', 'Tom', '小林'] if L == 'zh' else ['Amber', 'Tom', '']):
                x = b.new_context(viewport={'width': 390, 'height': 760 if i else 664}, has_touch=True, device_scale_factor=2, locale='zh-CN' if L == 'zh' else 'en-US', permissions=['clipboard-read', 'clipboard-write'])
                x.add_init_script(f"window.TABLE_API={API!r}"); x.route(re.compile('fonts.g|baidu'), lambda r: r.abort())
                g = x.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); gs.append(g)
            A, B, C = gs
            A.goto('http://localhost:8141/game/'); shot(A, f'{L}-home'); A.goto('http://localhost:8141/game/#cards'); A.locator('#sg').click(); A.fill('#nm', '阿月' if L == 'zh' else 'Amber'); shot(A, f'{L}-new'); A.click('#mk'); A.wait_for_selector('.qr'); url = A.url; code = url[-6:]
            for g, n in ((B, 'Tom'), (C, '小林' if L == 'zh' else '')):
                g.goto(url); g.wait_for_selector('#jn'); g.fill('#nm', n); n == 'Tom' and shot(g, f'{L}-join'); g.click('#jn'); g.wait_for_selector('.qr')
            sync(gs); shot(A, f'{L}-lobby'); A.locator('.qr').screenshot(path=str(OUT / f'qr-{L}-{code}.png')); A.click('#cp'); assert A.evaluate('navigator.clipboard.readText()').endswith('https://amber319.com/game/#t-' + code)
            A.locator('[data-do=start]').click(); A.wait_for_selector('#nx'); sync(gs)
            # 小姐牌
            secret = shown = 0
            for k in range(52):
                t = st(A)['turn']; g = gs[t]; g.locator('#nx').click(); g.wait_for_function('n=>Game.games.t.test.state().s.left<n', arg=52 - k); sync(gs); s = st(g)['s']
                if s['top'].get('hid'):
                    o = gs[(t + 1) % 3]; assert st(o)['s']['top'] == {'hid': 1}
                    if not secret: shot(o, f'{L}-cards-other'); g.locator('#look').dispatch_event('pointerdown'); shot(g, f'{L}-cards-mine'); g.locator('#look').dispatch_event('pointerup')
                    secret += 1
                    if shown < 2:
                        g.click('#mc'); shown or shot(g, f'{L}-secret'); g.locator('[data-u]').first.click(); sync(gs)
                        # 亮牌后马上有人抽，也都要看到
                        o.wait_for_selector('.ov.show'); shown or shot(o, f'{L}-show'); clear(gs); shown += 1
                elif k == 3: shot(A, f'{L}-cards')
            assert secret == 16 and st(A)['s']['kings'] == 4
            # 刷新页面，座位还在
            B.reload(); B.wait_for_selector('.seats'); assert st(B)['me'] == 1
            def sw(n): A.locator('[data-do=game]').click(); A.locator(f'.ov [data-g={n}]').click(); A.wait_for_function('n=>Game.games.t.test.state().g===n', arg=n); sync(gs)
            sw('dice')
            for r in range(3):
                for g in gs: g.locator('#roll').click(); g.wait_for_function('s=>!!Game.games.t.test.state().s.v[Game.games.t.test.state().me]', arg=0)
                sync(gs); assert all(list(st(g)['s']['v']) == [str(i)] for i, g in enumerate(gs)); t = st(A)['turn']
                if not r:
                    shot(gs[t], f'{L}-dice-bid'); c = gs[t].locator('#cup').bounding_box(); m = gs[t].mouse; m.move(c['x'] + 100, c['y'] + 120); m.down(); m.move(c['x'] + 100, c['y'] - 60, steps=4); shot(gs[t], f'{L}-dice-peek'); m.up()
                for k in range(2 + r):
                    g = gs[st(A)['turn']]; v = st(g)['v']; g.locator('#bd').click(); g.wait_for_function('v=>Game.games.t.test.state().v>v', arg=v); sync(gs)
                g = gs[st(A)['turn']]; r or shot(g, f'{L}-dice-answer'); g.click('#op'); g.wait_for_selector('.all'); sync(gs); r or shot(B, f'{L}-dice-open'); A.locator('[data-do=again]').click(); A.wait_for_selector('#roll'); sync(gs)
            sw('mine'); k = 0
            while not st(A)['s']['end']:
                g = gs[st(A)['turn']]; v = st(g)['v']; g.locator('[data-m]').first.click(); g.wait_for_function('v=>Game.games.t.test.state().v>v', arg=v); sync(gs); k += 1; k == 2 and shot(A, f'{L}-mine')
            A.wait_for_selector('.hitv'); shot(A, f'{L}-hit'); clear(gs); shot(B, f'{L}-mine-end')
            sw('bomb'); k = 0
            while not st(A)['s']['end']:
                g = gs[st(A)['turn']]; s = st(g)['s']; n = (s['lo'] + s['hi']) // 2
                for d in str(n): g.locator(f'[data-n="{d}"]').click()
                k or shot(g, f'{L}-bomb'); v = st(g)['v']; g.locator('[data-n=ok]').click(); g.wait_for_function('v=>Game.games.t.test.state().v>v', arg=v); sync(gs); k += 1; k == 1 and shot(gs[(st(A)['turn'] + 1) % 3], f'{L}-bomb-wait')
            clear(gs)
            # 断网会说，恢复后接上
            C.context.set_offline(True); C.wait_for_function('!document.querySelector("#tfoot").hidden', timeout=20000); shot(C, f'{L}-offline'); C.context.set_offline(False); C.wait_for_function('document.querySelector("#tfoot").hidden', timeout=20000)
            # 桌主走了，下一位接手；散掉的桌子说清楚
            A.locator('[data-do=leave]').click(); A.locator('.ov [data-y]').click(); A.wait_for_selector('#home:not([hidden])'); B.wait_for_function('Game.games.t.test.state().host===1', timeout=9000); B.wait_for_selector('[data-do=game]')
            C.goto('http://localhost:8141/game/#t-222222'); C.reload(); C.wait_for_selector('#tn'); print(L, code, 'ok')
            for g in gs: g.context.close()
        b.close()
finally: srv.kill()
assert not errs, errs
print('全部通过')
