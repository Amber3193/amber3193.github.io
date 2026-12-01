"""变异测试：故意把 portrait.js 改坏，确认测试能抓到。运行：python3 tests/mutants.py
每个变异都应该让测试失败（"killed"）；有"SURVIVED"说明测试有漏洞。"""
import os, subprocess, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
P = os.path.join(ROOT, "assets/portrait.js")
MUTANTS = [
    ("抽牌不去重", 'if (!str(id, RE.did) || s.profile.draws[id] ||', 'if (!str(id, RE.did) ||'),
    ("结果不去重", 'for (var i = 0; i < list.length; i++) if (list[i].id === id) return false;', ''),
    ("回答不截断", 's = typeof s === "string" ? s.slice(0, NOTE_MAX) : "";', 's = typeof s === "string" ? s : "";'),
    ("流水不淘汰", ['function pushLog(s, e) { s.log.push(e); s.log.sort(byAt); if (s.log.length > LOG_MAX) s.log = s.log.slice(-LOG_MAX); }', 's.log.sort(byAt); if (s.log.length > LOG_MAX) s.log = s.log.slice(-LOG_MAX);\n'], ['function pushLog(s, e) { s.log.push(e); s.log.sort(byAt); }', 's.log.sort(byAt);\n']),
    ("写入失败也说成功", 'return { ok: false, err: /quota/i', 'return { ok: true, err: /quota/i'),
    ("假日期放行", 'return y >= 2017 && y <= 2100 && t.getFullYear() === y && t.getMonth() === m - 1 && t.getDate() === d;', 'return true;'),
    ("损坏数据不另存", 'if (cur === raw) return true;', 'return true;'),
    ("读不出也照写", ['if (problem === "unreadable") return { ok: false, err: "unreadable" };', 'if (problem) { var r0 = { ok: false, err: problem }; emit(r0); return r0; }'], ['', '']),
    ("导入合并漏抽牌", 'if (!P.draws[id]) P.draws[id] = Q.draws[id];', 'if (!P.draws[id] && Math.random() < 2) {}'),
    ("清空不回读", 'var res = !left.length ?', 'var res = true ?'),
    ("读取时丢内容不备份", 'if (n && !n.stats.dropped) return n.s;', 'if (n) return n.s;'),
    ("v1 读不出也照写", 'var old; try { old = ls.getItem(V1_KEY); } catch (e) { problem = "unreadable"; return blank(); }', 'var old; try { old = ls.getItem(V1_KEY); } catch (e) { old = null; }'),
    ("容器类型不检查", 'if (!want || (want === "a" ? !Array.isArray(p[k]) : !plainObj(p[k]))) keep(false);', ''),
    ("导入上限过小", 'var IMPORT_MAX_CHARS = 12 * 1024 * 1024;', 'var IMPORT_MAX_CHARS = 2 * 1024 * 1024;'),
    ("字段级损失不计", 'return covers(c, val);   // 截断、过滤掉的标签都算“有损”', 'return true;'),
    ("读状态不重置", '    problem = null;\n    var ls = store(); if (!ls) { problem = "unavailable"; return blank(); }', '    var ls = store(); if (!ls) { problem = "unavailable"; return blank(); }'),
    ("读不出也导出", 'function exp() { var s = read(); if (problem) return null;', 'function exp() { var s = read();'),
    ("碰撞时覆盖", 'if (cur == null) { ls.setItem(k, raw); return ls.getItem(k) === raw; }', 'ls.setItem(k, raw); return true;'),
    ("顶层字段不检查", 'Object.keys(x).forEach(function (k) { if (TOP.indexOf(k) < 0) keep(false); });', ''),
    ("状态不明也改", 'if (problem) { var r0 = { ok: false, err: problem }; emit(r0); return r0; }', ''),
    ("清空留下副本", '.concat(all.filter(function (k) { return k && k.indexOf(BAD_PREFIX) === 0; }))', ''),
    ("继承属性当字段", 'var want = Object.prototype.hasOwnProperty.call(SHAPE, k) ? SHAPE[k] : null;', 'var want = SHAPE[k];'),
    ("列键失败照样清空", 'if (!all) { var rb = { ok: false, err: "blocked" }; emit(rb); return rb; }', 'all = all || [];'),
    ("结果冲突不报", 'else if (resultBody(mine) !== resultBody(r)) conflicts++;', ''),
    ("写入时间也算冲突", 'if (k !== "at") o[k] = r[k];', 'o[k] = r[k];'),
    ("清洗放过未知字段", 'var out = { id: r.id, at: time(r.at) }; Object.keys(d).forEach(function (k) { if (k !== "ts") out[k] = d[k]; });', 'var out = Object.assign({}, r);'),
]
orig = open(P, encoding="utf-8").read()
survived = 0
try:
    only = sys.argv[1:]   # 可以只跑指定名字的变异：python3 tests/mutants.py 名字1 名字2
    for name, a, b in MUTANTS:
        if only and name not in only: continue
        a, b = (a, b) if isinstance(a, list) else ([a], [b])
        m = orig
        for x, y in zip(a, b):
            assert m.count(x) == 1, (name, x[:50])
            m = m.replace(x, y)
        open(P, "w", encoding="utf-8").write(m)
        r = subprocess.run(["node", "--test", "tests/portrait.test.mjs"], cwd=ROOT, capture_output=True, text=True, timeout=300)
        ok = r.returncode != 0
        survived += not ok
        print(("killed    " if ok else "SURVIVED  ") + name)
finally:
    open(P, "w", encoding="utf-8").write(orig)
sys.exit(1 if survived else 0)
