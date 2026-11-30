/* 16 型结果分享卡：1080×1920 竖图（Instagram Stories / 朋友圈），纯本地 canvas 生成，不上传任何数据。
 * 用法：MBTICard.open({code,name,tag,group,color,dims:[{a,b,an,bn,p}],facets:[...]})
 * 每个人的卡片都不一样：背景的四道弧线长度就是四个维度的百分比。 */
(function (w, d) {
  "use strict";
  var W = 1080, H = 1920, IV = "236,230,220";
  var L = {
    zh: { eye: "我 的 人 格 类 型", most: "最像我的地方", cta: "免费测一下，完整报告不用解锁", url: "amber319.com/mbti", tipApp: "长按图片保存，再发到动态", tipWeb: "长按图片保存，或点下方按钮", save: "保存图片", share: "分享", close: "关闭", making: "正在生成…", fail: "生成失败了，可以直接截图保存", file: "我的16型人格.png", brand: "AMBER · 不按剧本" },
    en: { eye: "MY PERSONALITY TYPE", most: "MOST ME", cta: "Take it free — full report, nothing to unlock", url: "amber319.com/en/mbti", tipApp: "Press and hold the image to save it, then add it to your story", tipWeb: "Press and hold to save, or use the buttons below", save: "Save image", share: "Share", close: "Close", making: "Creating…", fail: "Couldn't create the card. You can take a screenshot instead.", file: "my-16-personalities.png", brand: "AMBER · NOT BY THE SCRIPT" }
  };
  function lang() { return (w.I18N && I18N.lang === "en") ? "en" : "zh"; }
  function rgb(hex) { var n = parseInt(hex.slice(1), 16); return (n >> 16) + "," + ((n >> 8) & 255) + "," + (n & 255); }
  function glow(c, x, y, r, col, a) { var g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, "rgba(" + col + "," + a + ")"); g.addColorStop(1, "rgba(" + col + ",0)"); c.fillStyle = g; c.fillRect(0, 0, W, H); }
  function wrap(c, text, x, y, maxW, lh, maxLines) {
    var cjk = /[㐀-鿿]/.test(text), units = cjk ? text.split("") : text.split(" "), line = "", lines = [];
    for (var i = 0; i < units.length; i++) {
      var t = line + (line && !cjk ? " " : "") + units[i];
      if (c.measureText(t).width > maxW && line) { lines.push(line); line = units[i]; } else line = t;
    }
    if (line) lines.push(line);
    if (maxLines && lines.length > maxLines) { lines = lines.slice(0, maxLines); lines[maxLines - 1] = lines[maxLines - 1].replace(/.{2}$/, "") + "…"; }
    for (var j = 0; j < lines.length; j++) c.fillText(lines[j], x, y + j * lh);
    return y + lines.length * lh;
  }
  function fit(c, text, maxW, size, font) { do { c.font = font.replace("%", size); size -= 2; } while (c.measureText(text).width > maxW && size > 20); }
  function pill(c, text, x, y, h, col) {
    var wd = c.measureText(text).width + 56; c.beginPath();
    if (c.roundRect) c.roundRect(x, y, wd, h, h / 2); else c.rect(x, y, wd, h);
    c.fillStyle = "rgba(" + col + ",.16)"; c.fill(); c.strokeStyle = "rgba(" + col + ",.55)"; c.lineWidth = 2; c.stroke();
    c.fillStyle = "rgba(" + IV + ",.95)"; c.fillText(text, x + 28, y + h / 2 + 2); return wd;
  }

  function draw(data) {
    var t = L[lang()], cv = d.createElement("canvas"); cv.width = W; cv.height = H;
    var c = cv.getContext("2d"), col = rgb(data.color), AM = "201,162,122";
    var SERIF = '"Cormorant Garamond","Noto Serif SC","Songti SC",Georgia,serif', SANS = '-apple-system,BlinkMacSystemFont,"PingFang SC","Helvetica Neue",Arial,sans-serif', MONO = '"DM Mono",ui-monospace,Menlo,monospace';
    c.fillStyle = "#0c0b0a"; c.fillRect(0, 0, W, H);
    glow(c, W * .22, H * .16, W * 1.05, col, .34); glow(c, W * .95, H * .62, W * .9, AM, .16); glow(c, W * .1, H * 1.0, W * .8, col, .14);
    /* 个人印记：四道弧线，长度 = 四个维度偏向第一字母的百分比 */
    var cx = W / 2, cy = 560;
    for (var i = 0; i < 4; i++) {
      var r = 300 + i * 46, p = data.dims[i].p / 100, a0 = -Math.PI / 2 + i * .55;
      c.lineWidth = 2; c.strokeStyle = "rgba(" + IV + ",.10)"; c.beginPath(); c.arc(cx, cy, r, 0, 6.2832); c.stroke();
      c.lineWidth = 5; c.lineCap = "round"; c.strokeStyle = "rgba(" + (i % 2 ? AM : col) + ",.85)"; c.beginPath(); c.arc(cx, cy, r, a0, a0 + 6.2832 * p); c.stroke();
    }
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = "rgba(" + IV + ",.55)"; c.font = "500 26px " + MONO; c.fillText(t.brand.split("").join(" "), cx, 150);
    c.fillStyle = "rgba(" + IV + ",.7)"; c.font = "500 30px " + SANS; c.fillText(t.eye, cx, 390);
    var g = c.createLinearGradient(0, 440, 0, 680); g.addColorStop(0, "#fff"); g.addColorStop(1, "rgba(" + col + ",1)");
    c.fillStyle = g; c.font = "800 250px " + SANS; c.fillText(data.code.split("").join(" "), cx, 650);
    c.fillStyle = "rgba(" + IV + ",1)"; fit(c, data.name, W - 160, 76, "500 %px " + SERIF); c.fillText(data.name, cx, 1000);
    c.fillStyle = "rgba(" + IV + ",.72)"; c.font = "400 38px " + SANS; var y = wrap(c, data.tag, cx, 1066, W - 220, 52, 2);
    /* 四个维度 */
    y = Math.max(y + 30, 1190); c.textBaseline = "middle";
    data.dims.forEach(function (D, k) {
      var yy = y + k * 80, x0 = 150, x1 = W - 150, left = D.p >= 50;
      c.font = "600 30px " + SANS; c.textAlign = "left"; c.fillStyle = "rgba(" + IV + "," + (left ? 1 : .45) + ")"; c.fillText(D.a + " " + D.an + (left ? "  " + D.p + "%" : ""), x0, yy);
      c.textAlign = "right"; c.fillStyle = "rgba(" + IV + "," + (left ? .45 : 1) + ")"; c.fillText((left ? "" : (100 - D.p) + "%  ") + D.bn + " " + D.b, x1, yy);
      c.fillStyle = "rgba(" + IV + ",.14)"; c.fillRect(x0, yy + 30, x1 - x0, 4);
      var px = x0 + (x1 - x0) * (1 - D.p / 100); c.fillStyle = "rgba(" + col + ",1)"; c.beginPath(); c.arc(px, yy + 32, 11, 0, 6.2832); c.fill();
      c.fillStyle = "#fff"; c.beginPath(); c.arc(px, yy + 32, 4, 0, 6.2832); c.fill();
    });
    /* 最像我的地方 */
    y += 4 * 80 + 36;
    if (data.facets && data.facets.length) {
      c.textAlign = "center"; c.fillStyle = "rgba(" + IV + ",.5)"; c.font = "500 24px " + MONO; c.fillText(t.most, cx, y);
      c.font = "500 30px " + SANS; c.textAlign = "left";
      var ws = data.facets.map(function (f) { return c.measureText(f).width + 56; }), rows = [[]], rw = 0;
      ws.forEach(function (wd, i2) { if (rw + wd + (rw ? 16 : 0) > W - 160 && rows[rows.length - 1].length) { rows.push([]); rw = 0; } rows[rows.length - 1].push(i2); rw += wd + (rw ? 16 : 0); });
      rows.slice(0, 2).forEach(function (row, ri) {
        var tw = row.reduce(function (s, i3) { return s + ws[i3]; }, 0) + 16 * (row.length - 1), x = cx - tw / 2;
        row.forEach(function (i3) { x += pill(c, data.facets[i3], x, y + 34 + ri * 76, 60, col) + 16; });
      });
    }
    /* 底部 */
    c.textAlign = "center"; c.textBaseline = "alphabetic";
    c.fillStyle = "rgba(" + IV + ",.14)"; c.fillRect(150, H - 190, W - 300, 2);
    c.fillStyle = "rgba(" + IV + ",.7)"; fit(c, t.cta, W - 200, 30, "400 %px " + SANS); c.fillText(t.cta, cx, H - 130);
    c.fillStyle = "rgba(" + AM + ",1)"; c.font = "600 36px " + SANS; c.fillText(t.url, cx, H - 76);
    /* 细颗粒，避免色带 */
    var n = d.createElement("canvas"); n.width = n.height = 128; var nc = n.getContext("2d"), id = nc.createImageData(128, 128);
    for (var q = 0; q < id.data.length; q += 4) { var v = Math.random() * 255; id.data[q] = id.data[q + 1] = id.data[q + 2] = v; id.data[q + 3] = 255; }
    nc.putImageData(id, 0, 0); c.globalAlpha = .045; c.fillStyle = c.createPattern(n, "repeat"); c.fillRect(0, 0, W, H); c.globalAlpha = 1;
    return cv;
  }

  var box, last;
  function ui() {
    if (box) return box;
    var st = d.createElement("style");
    st.textContent = ".mcard{position:fixed;inset:0;z-index:9998;background:rgba(8,7,6,.92);display:flex;flex-direction:column;align-items:center;justify-content:center;gap:14px;padding:calc(16px + env(safe-area-inset-top)) 16px calc(16px + env(safe-area-inset-bottom));opacity:0;transition:opacity .28s cubic-bezier(.2,.7,.2,1)}" +
      ".mcard.on{opacity:1}.mcard[hidden]{display:none}.mcard img{max-height:calc(100vh - 190px);max-height:calc(100dvh - 190px);max-width:100%;border-radius:18px;box-shadow:0 20px 60px rgba(0,0,0,.6);transform:scale(.96);transition:transform .36s cubic-bezier(.2,.7,.2,1);-webkit-touch-callout:default;user-select:auto}" +
      ".mcard.on img{transform:none}.mcard p{color:rgba(236,230,220,.8);font-size:13.5px;text-align:center;margin:0;max-width:320px;line-height:1.5}.mcard .r{display:flex;gap:10px;width:100%;max-width:340px}" +
      ".mcard button{flex:1;border:0;border-radius:14px;padding:13px 10px;font:600 15px/1 inherit;font-family:inherit;cursor:pointer;background:#ece6dc;color:#14110f}.mcard button.g{background:transparent;color:#ece6dc;border:1.5px solid rgba(236,230,220,.35)}" +
      "@media (prefers-reduced-motion:reduce){.mcard,.mcard img{transition:none}}";
    d.head.appendChild(st);
    box = d.createElement("div"); box.className = "mcard"; box.hidden = true; box.setAttribute("role", "dialog"); box.setAttribute("aria-modal", "true"); box.setAttribute("data-i18n-skip", "");
    box.innerHTML = '<img alt=""><p></p><div class="r"><button class="g" data-a="close"></button><button data-a="save"></button><button data-a="share"></button></div>';
    d.body.appendChild(box);
    box.addEventListener("click", function (e) { var a = e.target.getAttribute && e.target.getAttribute("data-a"); if (e.target === box || a === "close") close(); else if (a === "save") save(); else if (a === "share") share(); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && box && !box.hidden) close(); });
    return box;
  }
  function close() { box.classList.remove("on"); setTimeout(function () { box.hidden = true; if (last && last.focus) last.focus.focus(); }, 280); }
  function file() { var t = L[lang()]; return new File([last.blob], t.file, { type: "image/png" }); }
  function save() { try { var a = d.createElement("a"); a.href = URL.createObjectURL(last.blob); a.download = L[lang()].file; d.body.appendChild(a); a.click(); a.remove(); setTimeout(function () { URL.revokeObjectURL(a.href); }, 3000); } catch (e) {} }
  function share() { var f = file(); navigator.share({ files: [f] }).catch(function () {}); }
  function open(data, btn) {
    if (!data) return;
    var t = L[lang()], b = ui(), img = b.querySelector("img"), tip = b.querySelector("p");
    var inApp = /MicroMessenger|QQ\/|Weibo|DingTalk|Lark|Feishu|Instagram|FBAN|FBAV|FB_IAB|Threads|Line\/|KAKAOTALK|TikTok|musical_ly|Snapchat|Twitter/i.test(navigator.userAgent);
    var old = btn && btn.textContent; if (btn) { btn.disabled = true; btn.textContent = t.making; }
    function done() { if (btn) { btn.disabled = false; btn.textContent = old; } }
    try {
      draw(data).toBlob(function (blob) {
        done(); if (!blob) return alert(t.fail);
        if (last && last.url) URL.revokeObjectURL(last.url);
        last = { blob: blob, url: URL.createObjectURL(blob), focus: btn };
        img.src = last.url; img.alt = data.code + " · " + data.name;
        var canShare = false; try { canShare = !inApp && navigator.canShare && navigator.canShare({ files: [file()] }); } catch (e) {}
        tip.textContent = inApp ? t.tipApp : t.tipWeb;
        b.querySelector('[data-a="close"]').textContent = t.close;
        var s = b.querySelector('[data-a="save"]'), sh = b.querySelector('[data-a="share"]');
        s.textContent = t.save; sh.textContent = t.share; s.style.display = inApp ? "none" : ""; sh.style.display = canShare ? "" : "none";
        b.hidden = false; requestAnimationFrame(function () { b.classList.add("on"); }); b.querySelector('[data-a="close"]').focus();
      }, "image/png");
    } catch (e) { done(); alert(t.fail); }
  }
  w.MBTICard = { open: open, draw: draw };
})(window, document);
