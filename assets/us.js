/* Our Portrait · 页面。所有文字都用 textContent 写入（对方的昵称不会被当成 HTML）。 */
(function () {
  "use strict";
  var P = window.Portrait, C = window.UsCore, Rp = window.UsReport, app = document.getElementById("app");
  var L = function (zh, en) { return I18N.pick({ zh: zh, en: en }); };
  var tx = function (o) { return o ? I18N.pick(o) : ""; };
  var epoch = 0;   // 每次“删除邀请”都换代，之前还没完成的解锁结果作废

  function h(tag, attrs, kids) {
    var e = document.createElement(tag);
    Object.keys(attrs || {}).forEach(function (k) {
      if (k === "text") e.textContent = attrs[k];
      else if (k === "on") Object.keys(attrs.on).forEach(function (ev) { e.addEventListener(ev, attrs.on[ev]); });
      else if (attrs[k] !== false && attrs[k] != null) e.setAttribute(k, attrs[k] === true ? "" : attrs[k]);
    });
    (kids || []).forEach(function (c) { if (c) e.appendChild(typeof c === "string" ? document.createTextNode(c) : c); });
    return e;
  }
  var view = "";
  function mount(nodes, v) { view = v || ""; app.textContent = ""; nodes.forEach(function (n) { if (n) app.appendChild(n); }); window.scrollTo(0, 0); }
  function profile() { return P.get().profile; }
  function mine() { var p = profile(); return { mb: p.mbti[p.mbti.length - 1] || null, at: p.attach[p.attach.length - 1] || null }; }
  function attName(t) { return P.name("attach", t, I18N.lang); }
  var LEVEL = [T("接近中间", "near the middle"), T("中等", "moderate"), T("明显", "clear")], BAND = [T("低", "low"), T("中", "medium"), T("高", "high")];
  function T(zh, en) { return { zh: zh, en: en }; }
  function relName(r) { return tx(Rp.REL[r] || Rp.REL.love); }
  var lq = function () { return I18N.en ? "?lang=en" : ""; };

  /* 人话版：链接里到底有什么 */
  function describe(p) {
    var lines = [];
    lines.push(L("关系：", "Relationship: ") + relName(p.rel));
    if (p.nick) lines.push(L("昵称：", "Name: ") + p.nick);
    if (p.m) lines.push(L("人格：", "Personality: ") + p.m.c + L("，四项偏好各自是", " — strength of each preference: ") + p.m.s.map(function (x) { return tx(LEVEL[x]); }).join(" / "));
    if (p.a) lines.push(L("依恋：", "Attachment: ") + attName(p.a.t) + L("，怕失去", " — fear of loss ") + tx(BAND[p.a.x]) + L("，怕靠近", ", fear of closeness ") + tx(BAND[p.a.y]));
    lines.push(L("有效期到 ", "Valid until ") + p.exp);
    return lines;
  }

  /* 测试在新标签页里做：邀请只在这个页面的内存里，不用存到任何地方；做完回来自动刷新 */
  function testLink(path, zh, en) { return h("a", { class: "btn", href: path + lq(), target: "_blank", rel: "noopener" }, [L(zh, en)]); }
  function needTests(m) {
    var items = [];
    if (!m.mb) items.push(testLink("/mbti/", "做 16 型人格", "Take 16 Personalities"));
    if (!m.at) items.push(testLink("/attachment/", "做恋爱安全感说明书", "Take the Love Security Guide"));
    return items;
  }

  /* ---------- 发起 / 回传 ---------- */
  var snapKey = "";
  function resultKey(p) { var a = p.mbti[p.mbti.length - 1], b = p.attach[p.attach.length - 1]; return (a ? a.id : "") + "|" + (b ? b.id : ""); }
  function renderCreate(reply) {
    var snap = profile(); snapKey = resultKey(snap);
    var m = { mb: snap.mbti[snap.mbti.length - 1] || null, at: snap.attach[snap.attach.length - 1] || null }, inv = reply || null;
    if (!m.mb && !m.at) {
      return mount([h("div", { class: "card" }, [
        h("h3", { text: L("先做至少一个测试", "Take at least one test first") }),
        h("p", { class: "muted", text: L("说明书用的是你们各自的测试结果。测试会在新标签页打开，做完回到这里就会自动更新" + (inv ? "（别关掉这个页面，邀请只在这里）。" : "。"), "The guide is built from each of your results. Tests open in a new tab; come back here when you're done and this page updates" + (inv ? " (keep this page open — the invite lives only here)." : ".")) }),
        h("div", { class: "row2" }, needTests(m))])], "waiting");
    }
    var opt = { mbti: !!m.mb, attach: !!m.at, rel: inv ? inv.rel : "love", lock: true };
    var nick = h("input", { type: "text", maxlength: "12", placeholder: L("可以不填", "Optional"), "aria-label": L("你的昵称", "Your name") });
    function check(key, title, desc, has) {
      var box = h("input", { type: "checkbox", checked: has ? true : false, disabled: has ? false : true, on: { change: function () { opt[key] = box.checked; } } });
      return h("label", { class: "opt" }, [box, h("div", {}, [h("b", { text: title }), h("span", { text: has ? desc : L("你还没做这个测试", "You haven't taken this test yet") })])]);
    }
    var rels = h("div", { class: "chips", role: "group" }, C.RELS.map(function (r) {
      var b = h("button", { type: "button", "aria-pressed": String(r === opt.rel), text: relName(r), on: { click: function () { opt.rel = r; [].forEach.call(rels.children, function (x) { x.setAttribute("aria-pressed", String(x === b)); }); } } });
      return b;
    }));
    var lockBox = h("input", { type: "checkbox", checked: true, on: { change: function () { opt.lock = lockBox.checked; } } });
    var out = h("div", {});
    var go = h("button", { class: "btn pri", type: "button", text: inv ? L("生成回传链接", "Create reply link") : L("生成邀请链接", "Create invite link"), on: { click: function () {
      if (!opt.mbti && !opt.attach) { out.textContent = ""; out.appendChild(h("p", { class: "err", text: L("至少选一项要分享的内容。", "Choose at least one thing to share.") })); return; }
      var payload = C.summarize(snap, { mbti: opt.mbti, attach: opt.attach }, opt.rel, nick.value);   // 用页面上显示的那一份
      if (inv) payload.re = 1;
      var code = null;
      go.disabled = true;
      /* 生成口令也放进 Promise 链：任何一步出错都会走到下面的提示，按钮不会卡住 */
      Promise.resolve().then(function () { code = opt.lock ? C.newCode() : null; return C.encode(payload, code); }).then(function (token) {
        go.disabled = false;
        showLink(out, token, code, payload, !!inv);
      }, function () { go.disabled = false; out.textContent = ""; out.appendChild(h("p", { class: "err", text: L("这个浏览器不支持加密，请关掉「加锁」再试，或换一个浏览器。", "This browser can't encrypt. Turn off the lock or try another browser.") })); });
    } } });
    var stale = h("div", { class: "card", hidden: true, id: "staleNote" }, [
      h("p", { class: "muted", text: L("你的测试结果刚刚在别的页面更新了。这里还是更新前的那一份——要分享新的结果，请刷新这一页。", "Your results were just updated in another tab. This page still shows the earlier ones — refresh to share the new results.") }),
      h("div", { class: "row2" }, [h("button", { class: "btn", type: "button", text: L("用新结果刷新", "Refresh with new results"), on: { click: function () { renderCreate(inv); } } })])]);
    mount([
      stale,
      inv ? h("p", { class: "muted", text: L("把你的结果回传给 TA，TA 那边也能看到这份说明书。", "Send your results back so they can see the guide too.") }) : null,
      h("div", { class: "card" }, [
        h("h3", { text: L("你愿意分享什么", "What you're willing to share") }),
        check("mbti", L("16 型人格", "16 Personalities"), m.mb ? m.mb.code + L(" · 四项偏好的强弱（只分三档，不含具体百分比）", " · strength of each preference (three levels only, no percentages)") : "", !!m.mb),
        check("attach", L("恋爱安全感", "Love Security Guide"), m.at ? attName(m.at.type) + L(" · 两个维度的高中低（不含具体百分比）", " · both dimensions as low / medium / high (no percentages)") : "", !!m.at),
        inv ? null : h("p", { class: "lab", text: L("你们是", "You two are") }), inv ? null : rels,
        h("p", { class: "lab", text: L("你的昵称（会出现在对方看到的说明书里）", "Your name (shown in the guide they see)") }), nick,
        h("label", { class: "opt", style: "margin-top:10px" }, [lockBox, h("div", {}, [h("b", { text: L("加锁（推荐）", "Lock it (recommended)") }),
          h("span", { text: L("链接和口令分开给，最好换一种方式（比如当面说、打电话）。只拿到链接的人很难打开，但这不是绝对保密。", "Give the link and the code separately — ideally a different way (in person, a call). Without the code the link is very hard to open, though no lock is absolute.") })])]),
        h("div", { class: "row2" }, [go])]),
      out,
      h("p", { class: "fine", text: L("不需要服务器：内容只在链接里，经你的手发给对方。30 天后这个页面不再显示它；但链接一旦发出就无法撤回，收到的人也可以自己保存内容，所以别发到公开的地方。链接里没有答题内容、具体分数和设备信息。", "No server: the content lives only inside the link you send. After 30 days this page stops showing it — but a sent link can't be recalled and the recipient could keep a copy, so don't post it publicly. No answers, exact scores or device data are included.") })
    ], "create");
  }

  function showLink(out, token, code, payload, isReply) {
    var url = "https://amber319.com/us/" + (I18N.en ? "?lang=en" : "") + "#" + token;
    out.textContent = "";
    var copied = h("span", { class: "mono", style: "color:var(--amber);margin-left:6px" });
    function copy(t) { (navigator.clipboard ? navigator.clipboard.writeText(t) : Promise.reject()).then(function () { copied.textContent = L("已复制", "Copied"); }, function () { copied.textContent = L("请长按选中复制", "Select and copy manually"); }); }
    var kids = [
      h("h3", { text: isReply ? L("回传链接已生成", "Reply link ready") : L("邀请链接已生成", "Invite link ready") }),
      h("p", { class: "preview", text: url }),
      h("div", { class: "row2" }, [
        h("button", { class: "btn pri", type: "button", text: L("复制链接", "Copy link"), on: { click: function () { copy(url); } } }),
        navigator.share ? h("button", { class: "btn", type: "button", text: L("分享…", "Share…"), on: { click: function () { navigator.share({ url: url }).catch(function () {}); } } }) : null, copied])
    ];
    if (code) kids.push(h("p", { class: "lab", text: L("口令（请换一种方式单独给 TA，比如当面说或打电话）", "Code (give it separately — ideally in person or by phone)") }), h("div", { class: "code", text: code }),
      h("button", { class: "btn", type: "button", style: "margin-top:10px", text: L("复制口令", "Copy code"), on: { click: function () { copy(code); } } }));
    kids.push(h("p", { class: "lab", text: L("这个链接里只有：", "This link contains only:") }));
    describe(payload).forEach(function (line) { kids.push(h("p", { class: "preview", text: "· " + line })); });
    out.appendChild(h("div", { class: "card fade" }, kids));
  }

  /* ---------- 收到邀请 ---------- */
  function renderUnlock(token, msg) {
    var inp = h("input", { type: "text", maxlength: "16", autocomplete: "off", autocapitalize: "characters", placeholder: "ABCDE-23456", "aria-label": L("口令", "Code") });
    var btn = h("button", { class: "btn pri", type: "button", text: L("打开", "Open"), on: { click: function () { tryOpen(token, inp.value); } } });
    inp.addEventListener("keydown", function (e) { if (e.key === "Enter") btn.click(); });
    mount([h("div", { class: "card" }, [
      h("h3", { text: L("TA 给这份邀请加了锁", "This invite is locked") }),
      h("p", { class: "muted", text: L("输入 TA 另外给你的 10 位口令（中间的横线可以不打）。", "Enter the 10-character code they gave you separately (the dash is optional).") }),
      h("div", { style: "margin-top:12px" }, [inp]), h("div", { class: "row2" }, [btn, forgetBtn()]),
      msg ? h("p", { class: "err", text: msg }) : null])]);
    inp.focus();
  }
  var current = null;   // 已解开的邀请（只在内存里）
  function tryOpen(token, code) {
    var my = epoch;
    C.decode(token, code).then(function (r) {
      if (my !== epoch) return;   // 等待期间点了“删除邀请”：作废
      if (r.ok) { current = r.p; return received(r.p); }
      if (r.err === "locked") return renderUnlock(token);
      if (r.err === "wrong-code") return renderUnlock(token, L("口令不对，再核对一下（不区分大小写）。", "That code doesn't match. Check it again (not case-sensitive)."));
      if (r.err === "no-crypto") return mount([h("div", { class: "card" }, [
        h("h3", { text: L("这个浏览器打不开加锁的链接", "This browser can't open locked links") }),
        h("p", { class: "muted", text: L("请用手机自带的浏览器或最新版的 Safari、Chrome 打开同一个链接（微信里可以点右上角，选「在浏览器打开」）。如果换了浏览器还是打不开，再请 TA 重新发一份。", "Try opening the same link in your phone's own browser or an up-to-date Safari or Chrome. If it still won't open there, ask them to send it again.") }),
        h("div", { class: "row2" }, [forgetBtn()])])]);
      mount([h("div", { class: "card" }, [
        h("h3", { text: r.err === "expired" ? L("这个链接已经过期", "This link has expired") : L("这个链接打不开", "This link can't be opened") }),
        h("p", { class: "muted", text: r.err === "expired" ? L("邀请只在 30 天内有效。请 TA 重新发一份，或者由你来发起。", "Invites last 30 days. Ask them for a new one, or start one yourself.") : L("链接可能复制得不完整。请 TA 重新发一份。", "The link may have been cut off. Ask them to send it again.") }),
        h("div", { class: "row2" }, [h("button", { class: "btn", type: "button", text: L("由我来发起", "Start one myself"), on: { click: function () { forget(); renderCreate(); } } })])])]);
    });
  }
  function forget() { epoch++; current = null; window.__usInvite = null; }
  function forgetBtn() { return h("button", { class: "btn", type: "button", text: L("删除这份邀请", "Remove this invite"), on: { click: function () { forget(); renderCreate(); } } }); }

  function received(them) {
    var m = mine(), who = them.nick || L("TA", "They");
    var canBuild = (them.m && m.mb) || (them.a && m.at);
    var kids = [h("h3", { text: them.re ? L(who + " 回传了 TA 的结果", who + " sent their results back") : L(who + " 邀请你一起生成「我们的说明书」", who + " invited you to make “Our Guide”") })];
    kids.push(h("p", { class: "lab", text: L("TA 分享的只有：", "They shared only:") }));
    describe(them).forEach(function (line) { kids.push(h("p", { class: "preview", text: "· " + line })); });
    if (!canBuild) {
      kids.push(h("p", { class: "muted", style: "margin-top:14px", text: L("要生成说明书，你也需要做至少一个和 TA 相同的测试。测试会在新标签页打开；做完回到这里，页面会自动更新。别关掉这个页面——邀请只在这里，没有存到任何地方。", "To build the guide you need at least one of the same tests. It opens in a new tab; come back here when you're done and this page updates. Keep this page open — the invite lives only here and isn't saved anywhere.") }));
      var nt = []; if (them.m && !m.mb) nt.push(testLink("/mbti/", "做 16 型人格", "Take 16 Personalities"));
      if (them.a && !m.at) nt.push(testLink("/attachment/", "做恋爱安全感说明书", "Take the Love Security Guide"));
      nt.push(forgetBtn());
      kids.push(h("div", { class: "row2" }, nt));
      return mount([h("div", { class: "card" }, kids)], "waiting");
    }
    kids.push(h("p", { class: "muted", style: "margin-top:14px", text: L("说明书会用到你自己的测试结果，只在这台手机上计算，不会发给 TA，也不会上传。之后要不要回传，由你决定。", "Your own results are used only on this phone — nothing is sent to them or uploaded. You decide afterwards whether to send yours back.") }));
    kids.push(h("div", { class: "row2" }, [h("button", { class: "btn pri", type: "button", text: L("生成我们的说明书", "Make our guide"), on: { click: function () { report(them); } } }), forgetBtn()]));
    mount([h("div", { class: "card" }, kids)]);
  }

  /* ---------- 说明书 ---------- */
  function report(them) {
    var me = C.summarize(profile(), { mbti: !!them.m, attach: !!them.a }, them.rel, "");
    var R = Rp.build(me, them), who = them.nick || L("TA", "Them");
    function person(label, p) {
      return h("div", { class: "who" }, [h("div", { class: "n mono", text: label }), h("div", { class: "c", text: p.m ? p.m.c : "—" }), h("div", { class: "a", text: p.a ? attName(p.a.t) : "" })]);
    }
    var nodes = [h("p", { class: "eyebrow mono", text: L("我们的说明书 · ", "Our guide · ") + relName(them.rel) }), h("div", { class: "pair fade" }, [person(L("你", "You"), me), person(who, them)])];
    R.sections.forEach(function (S) {
      var sec = h("section", { class: "sec" }, [h("h2", { text: S.k === "manual" ? L(who + " 的使用说明", who + "'s user guide") : tx(S.h) })]);
      if (S.k === "dims") S.items.forEach(function (it) {
        sec.appendChild(h("div", { class: "it" }, [h("div", { class: "h mono" }, [h("span", { text: tx(it.h) }), h("span", { text: tx(it.tag) })]), h("p", { text: tx(it.t) }), it.note ? h("p", { class: "note", text: tx(it.note) }) : null]));
      });
      if (S.k === "att") {
        if (S.intro) sec.appendChild(h("p", { class: "muted", text: tx(S.intro) }));
        sec.appendChild(h("div", { class: "it" }, [h("div", { class: "h mono" }, [h("span", { text: L("你", "You") }), h("span", { text: tx(S.me.name) })]), h("p", { text: L("让你安心的可能是：", "What may help you feel secure: ") + tx(S.me.need) }), h("p", { class: "note", text: tx(S.me.self) })]));
        sec.appendChild(h("div", { class: "it" }, [h("div", { class: "h mono" }, [h("span", { text: who }), h("span", { text: tx(S.you.name) })]), h("p", { text: L("让 TA 安心的可能是：", "What may help them feel secure: ") + tx(S.you.need) }), h("p", { class: "note", text: tx(S.you.tip) })]));
        sec.appendChild(h("div", { class: "it" }, [h("div", { class: "h mono" }, [h("span", { text: L("你们之间", "Between you") })]), h("p", { text: tx(S.pattern) })]));
      }
      if (S.k === "manual" || S.k === "mine") sec.appendChild(h("ul", { class: "man" }, S.items.map(function (t) { return h("li", { text: tx(t) }); })));
      nodes.push(sec);
    });
    nodes.push(h("p", { class: "fine", text: L("这不是匹配度，也不预测你们的未来。测试反映的是最近的状态，人会变，关系也会。最好的用法是一起读，然后问问对方：「这条准吗？」", "This isn't a compatibility score and doesn't predict your future. Tests reflect recent states — people change, and so do relationships. Best used by reading it together and asking: “Is this one true for you?”") }));
    if (!them.re) nodes.push(h("div", { class: "row2" }, [h("button", { class: "btn pri", type: "button", text: L("把我的结果回传给 TA", "Send my results back"), on: { click: function () { renderCreate(them); } } })]));
    nodes.push(h("div", { class: "row2" }, [h("button", { class: "btn", type: "button", text: L("结束，并从这个标签页删除邀请", "Done — remove the invite from this tab"), on: { click: function () { forget(); renderCreate(); } } })]));
    mount(nodes);
  }

  /* ---------- 入口 ---------- */
  function start() {
    if (current) return received(current);
    var token = window.__usInvite || null;
    if (token) tryOpen(token, null); else renderCreate();
  }
  /* 在另一个标签页做完测试：画像变了，这里自动刷新（只在还没生成说明书时） */
  window.addEventListener("storage", function (e) {
    if (e.key !== P.KEY) return;
    if (view === "waiting") return start();
    if (view === "create" && snapKey !== resultKey(profile())) { var n = document.getElementById("staleNote"); if (n) n.hidden = false; }   // 只在测试结果真的变了时提示（听歌、心情不算）
  });
  document.addEventListener("langchange", function (e) { if (!e.detail || !e.detail.initial) start(); });
  /* 已经停在这个页面时又点开一个新链接：浏览器不会重新加载，只改 #。同样收起、抹掉、重新开始。 */
  window.addEventListener("hashchange", function () {
    var h = location.hash;
    if (!/^#[pk]\./.test(h)) return;
    epoch++; current = null; window.__usInvite = h.slice(1);
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    start();
  });
  start();
})();
