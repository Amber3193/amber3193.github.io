/* 统计事件白名单：页面能发出的每一个事件都在白名单里；页面、统计页、测试三处白名单逐字一致；名字之类的东西进不去 */
"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("fs"), path = require("path");
const R = (p) => fs.readFileSync(path.join(__dirname, "../..", p), "utf8");
const js = R("assets/guess.js"), stat = R("guess/stat.html"), core = R("assets/guess-core.js");
const pageRe = /var EV = \/(.+?)\/;/.exec(js)[1], statRe = /var OK = \/(.+?)\/;/.exec(stat)[1];

test("白名单：游戏页与统计页逐字一致，并且没有开放式通配", () => {
  assert.equal(pageRe, statRe);
  assert.ok(!/\{\d|\[a-z/.test(pageRe.replace("[ab]", "")), "不应有 [a-z]{…} 这类开放式匹配：" + pageRe);
});

test("页面能发出的每一个事件都在白名单里（包括 error_ + 链接校验的每一种原因、copy_/share_ + a/b）", () => {
  const re = new RegExp(pageRe);
  const lits = [...js.matchAll(/\bev\("([a-z_]+)"\)/g)].map((m) => m[1]);
  assert.ok(lits.length >= 15);
  // 校验原因：每个 reason: 后面（到本对象结束）出现的字符串常量，去掉 typeof 比较用的类型名
  const reasons = [...new Set([...core.matchAll(/reason: *([^}]*)\}/g)].flatMap((m) => [...m[1].matchAll(/"([a-z_]+)"/g)].map((x) => x[1]))
    .filter((r) => !["number", "string", "object", "boolean"].includes(r)))];
  assert.ok(reasons.includes("malformed") && reasons.includes("newer_version"), "应解析出全部校验原因：" + reasons);
  assert.match(js, /ev\("error_" \+ r\.reason\)/);
  const all = lits.concat(reasons.map((r) => "error_" + r), ["copy_a", "copy_b", "share_a", "share_b"]);
  for (const e of all) assert.match(e, re, "事件不在白名单里：" + e);
});

test("白名单拒绝任何夹带内容的事件名", () => {
  const re = new RegExp(pageRe);
  for (const bad of ["error_alice", "error_", "flip 01101", "copy_c", "share_ab", "start\n", "名字", "save_小林", "error_malformed_x", ""]) assert.doesNotMatch(bad, re, bad);
});

/* 文案：说到「研究」的每一句都要留余地（提示/建议/可能/往往），不能写成定论；分享预览要和现在的流程一致 */
test("相处说明里提到研究的句子都留有余地；分享预览描述的是现在的流程", () => {
  const notes = js.slice(js.indexOf("var NOTES = ["), js.indexOf("function pairNotes"));
  const zh = [...notes.matchAll(/\["([^"]*研究[^"]*)"/g)].map((m) => m[1]);
  assert.ok(zh.length >= 5, "应找到每题的研究句：" + zh.length);
  for (const t of zh) assert.match(t, /研究(提示|建议)|可能|往往/, "研究句要留余地：" + t);
  const html = R("guess/index.html");
  const og = /property="og:description" content="([^"]+)"/.exec(html)[1];
  // 出题链接和成绩链接共用这一份预览：不能写成只对某一步成立的话
  for (const stageOnly of [/我猜了你/, /我出了/, /轮到你/, /猜完/, /发回/, /结果出来/]) assert.doesNotMatch(og, stageOnly, "预览只适合某一步：" + og);
  assert.match(og, /猜中几道/); assert.match(og, /光绘卡/); assert.doesNotMatch(og, /轮流/, "已改成一轮制");
});
