/* Amber Radio: optional persistent listening session. One existing audio element, no autoplay. */
(function(){
  "use strict";
  /* 逛着逛着又走回听歌台：交给外面那一台，不要套出第二个播放器（Amber 2026-12-17：边听边逛的按钮不见了） */
  if(window.top!==window.self){try{if(window.top.AmberRadio)window.top.AmberRadio.back()}catch(e){}return}
  var doc=document, frame=null, active=false, visited=false, childDoc=null, error=false, dragging=false, collapsed=false;
  var style=doc.createElement("style");
  style.textContent=
  ".amber-browse-entry{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 18px;font:13px/1.5 -apple-system,BlinkMacSystemFont,sans-serif;color:#bcb4a8}"+
  ".amber-browse-entry button,.amber-mini button{font:inherit;color:#ece6dc;border:1px solid #655849;background:#1c1915;border-radius:7px;min-height:44px;cursor:pointer;padding:8px 12px}"+
  ".amber-browse-entry button:focus-visible,.amber-mini button:focus-visible{outline:2px solid #c9a27a;outline-offset:-3px}"+
  ".amber-mini[hidden],.amber-site-frame[hidden]{display:none!important}"+
  "html.amber-browse-root,body.amber-browsing{overflow:hidden!important;overscroll-behavior:none}"+
  "html.amber-browse-root{--amber-bar-height:96px}html.amber-browse-root.amber-bar-collapsed{--amber-bar-height:48px}"+
  "body.amber-browsing #app,body.amber-browsing #toast{display:none!important}"+
  ".amber-site-frame{position:fixed;z-index:9000;inset:0 0 auto 0;width:100%;height:calc(100% - var(--amber-bar-height,96px) - env(safe-area-inset-bottom));border:0;background:#0c0b0a;display:block}"+
  ".amber-mini{position:fixed;z-index:9001;bottom:0;left:0;right:0;height:calc(var(--amber-bar-height,96px) + env(safe-area-inset-bottom));padding:44px max(6px,env(safe-area-inset-right)) calc(3px + env(safe-area-inset-bottom)) max(6px,env(safe-area-inset-left));box-sizing:border-box;background:#11100f;color:#ece6dc;border-top:1px solid #40372f;display:flex;align-items:center;gap:2px;font:12px/1.25 -apple-system,BlinkMacSystemFont,sans-serif}"+
  ".amber-mini button{flex:0 0 44px;width:44px;height:44px;padding:0;display:grid;place-items:center;background:transparent;border-color:transparent}"+
  ".amber-mini button svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"+
  ".amber-mini .amber-mini-toggle{border:1px solid #80664f;border-radius:50%;background:#211b16}"+
  ".amber-mini .amber-mini-radio{flex:1 1 0;min-width:0;width:auto;max-width:none;text-align:left;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;padding:0 5px;gap:3px}"+
  ".amber-mini-radio span,.amber-mini-radio small{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
  ".amber-mini-radio small{color:#bcb4a8;font-size:11px}"+
  ".amber-mini .amber-mini-home{color:#c9a27a}"+
  ".amber-mini .amber-mini-radio{cursor:default;pointer-events:none}"+
  ".amber-mini-menu[hidden]{display:none!important}.amber-mini-menu{position:absolute;right:8px;bottom:calc(100% + 6px);min-width:190px;max-width:calc(100vw - 16px);padding:5px;border:1px solid #655849;border-radius:8px;background:#1c1915;box-shadow:0 6px 24px #0006;z-index:1}"+
  ".amber-mini .amber-mini-menu button{display:block;width:100%;height:auto;min-height:44px;text-align:left;padding:8px 12px;border:0;color:#ece6dc}.amber-mini .amber-mini-menu button+button{border-top:1px solid #40372f}"+
  ".amber-mini .amber-mini-progress{position:absolute;left:max(12px,env(safe-area-inset-left));right:calc(94px + env(safe-area-inset-right));top:0;height:44px;display:flex;align-items:center;gap:9px;color:#bcb4a8;font:11px/1.2 ui-monospace,monospace;font-variant-numeric:tabular-nums}"+
  ".amber-mini-progress span{flex:0 0 34px;text-align:center}"+
  ".amber-mini-progress input[type=range]{flex:1 1 0;min-width:0;height:36px;margin:0;padding:0;touch-action:pan-y;cursor:pointer;accent-color:#c9a27a}"+
  ".amber-mini-progress input[type=range]::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:linear-gradient(90deg,#c9a27a var(--p),#40372f var(--p))}"+
  ".amber-mini-progress input[type=range]::-webkit-slider-thumb{width:16px;height:16px;margin-top:-6.5px;background:#ece6dc}"+
  ".amber-mini-progress input[type=range]::-moz-range-thumb{width:16px;height:16px;background:#ece6dc}"+
  ".amber-mini-progress input:focus-visible{outline:2px solid #c9a27a;outline-offset:-3px}"+
  ".amber-mini .amber-mini-fold{color:#c9a27a}.amber-mini .amber-mini-fold,.amber-mini .amber-mini-close{position:absolute;top:0;right:calc(max(6px,env(safe-area-inset-right)) + 44px)}.amber-mini .amber-mini-close{right:max(6px,env(safe-area-inset-right));color:#ece6dc}.amber-mini-radio span{font-size:14.5px}"+
  ".amber-bar-collapsed .amber-mini{padding-top:1px;padding-bottom:calc(2px + env(safe-area-inset-bottom))}.amber-bar-collapsed .amber-mini-fold,.amber-bar-collapsed .amber-mini-close{position:static}"+
  ".amber-bar-collapsed .amber-mini-progress,.amber-bar-collapsed .amber-mini-prev,.amber-bar-collapsed .amber-mini-next,.amber-bar-collapsed .amber-mini-home{display:none!important}"+
  ".amber-bar-collapsed .amber-mini-radio{flex-direction:row;align-items:center;justify-content:flex-start;gap:8px}"+
  ".amber-bar-collapsed .amber-mini-radio span{flex:0 1 auto}.amber-bar-collapsed .amber-mini-radio small{flex:1 1 0;min-width:0}"+
  "@media(max-width:350px){.amber-mini{gap:0}.amber-mini .amber-mini-radio{padding:0 2px}.amber-mini-radio span{font-size:13px}.amber-mini-radio small{font-size:10px}}"+
  "@media(min-width:760px){.amber-mini{padding-left:calc(max(12px,(100% - 740px)/2));padding-right:calc(max(12px,(100% - 740px)/2))}.amber-mini .amber-mini-progress{left:calc(max(12px,(100% - 740px)/2));right:calc(max(12px,(100% - 740px)/2) + 94px)}.amber-mini .amber-mini-fold{right:calc(max(12px,(100% - 740px)/2) + 44px)}.amber-mini .amber-mini-close{right:calc(max(12px,(100% - 740px)/2))}}";
  doc.head.appendChild(style);
  var row=doc.createElement("div");row.className="amber-browse-entry";
  var hint=doc.createElement("span"), entry=doc.createElement("button");entry.type="button";row.append(hint,entry);
  /* 「边听边逛」放在页头右上角，和 English 按钮并排；那句说明文字不再显示（Amber 2026-12-03：页面多余的东西太多） */
  var hb=doc.querySelector("#app header .hbtn");
  if(hb){entry.className="dice";hb.appendChild(entry)} else {var header=doc.querySelector("#app header");header.insertAdjacentElement("afterend",row)}
  var mini=doc.createElement("div");mini.className="amber-mini";mini.hidden=true;mini.setAttribute("role","region");doc.body.appendChild(mini);
  var prog=doc.createElement("div");prog.className="amber-mini-progress";
  var elapsed=doc.createElement("span"), duration=doc.createElement("span"), slider=doc.createElement("input");
  elapsed.textContent="0:00";duration.textContent="0:00";slider.type="range";slider.min="0";slider.max="1000";slider.step="1";slider.value="0";slider.disabled=true;
  prog.append(elapsed,slider,duration);mini.appendChild(prog);
  function validDuration(){return Number.isFinite(au.duration)&&au.duration>0}
  function preview(){var d=validDuration()?au.duration:0;elapsed.textContent=fmt(Number(slider.value)/1000*d);slider.style.setProperty("--p",(Number(slider.value)/10)+"%");slider.setAttribute("aria-valuetext",elapsed.textContent+" / "+duration.textContent)}
  function commitSeek(){if(!dragging)return;var d=validDuration()?au.duration:0;dragging=false;seeking=false;if(d>0){try{au.currentTime=Number(slider.value)/1000*d;remember()}catch(e){}}render()}
  slider.addEventListener("input",function(){dragging=true;seeking=true;preview()});
  slider.addEventListener("change",commitSeek);
  slider.addEventListener("blur",commitSeek);
  slider.addEventListener("pointercancel",function(){dragging=false;seeking=false;render()});
  au.addEventListener("emptied",function(){dragging=false;seeking=false;slider.disabled=true});
  var radio=doc.createElement("div");radio.className="amber-mini-radio";
  var title=doc.createElement("span"), detail=doc.createElement("small");detail.setAttribute("aria-live","polite");radio.append(title,detail);mini.appendChild(radio);
  function iconButton(cls,svg,fn){var b=doc.createElement("button");b.type="button";b.className=cls;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';b.addEventListener("click",fn);mini.appendChild(b);return b;}
  var prev=iconButton("amber-mini-prev",'<path d="M6 5v14M19 5l-10 7 10 7z"/>',function(){error=false;doc.getElementById("prev").click()});
  var toggle=iconButton("amber-mini-toggle",'<path d="M8 5v14l11-7z"/>',function(){error=false;if(au.paused){au.play().catch(function(){error=true;render()})}else au.pause();render()});
  var next=iconButton("amber-mini-next",'<path d="M18 5v14M5 5l10 7-10 7z"/>',function(){error=false;doc.getElementById("next").click()});
  var home=iconButton("amber-mini-home",'<circle cx="5" cy="12" r="1"/><circle cx="12" cy="12" r="1"/><circle cx="19" cy="12" r="1"/>',function(){setMenu(menu.hidden)});
  var menu=doc.createElement("div");menu.className="amber-mini-menu";menu.id="amber-mini-menu";menu.hidden=true;
  var full=doc.createElement("button"), goHome=doc.createElement("button"), cancel=doc.createElement("button");
  [full,goHome,cancel].forEach(function(b){b.type="button";menu.appendChild(b)});
  mini.appendChild(menu);home.setAttribute("aria-controls",menu.id);home.setAttribute("aria-expanded","false");
  function setMenu(open){menu.hidden=!open;home.setAttribute("aria-expanded",String(open));if(open)full.focus({preventScroll:true})}
  full.addEventListener("click",function(){setMenu(false);showRadio()});
  cancel.addEventListener("click",function(){setMenu(false);home.focus({preventScroll:true})});
  goHome.addEventListener("click",function(){
    setMenu(false);if(!frame)return;
    var path="";try{path=frame.contentWindow.location.pathname}catch(e){}
    if(path!=="/"&&path!=="/index.html"&&!window.confirm(english()?"Return home? Your current page may lose unsaved progress.":"返回首页？当前页面未保存的进度可能丢失。"))return;
    frame.src=homeURL();
  });
  var fold=iconButton("amber-mini-fold",'<path d="m6 9 6 6 6-6"/>',function(){setCollapsed(!collapsed);fold.focus({preventScroll:true})});
  var close=iconButton("amber-mini-close",'<path d="M6 6l12 12M18 6 6 18"/>',shutPlayer);
  /* 关掉：音乐停，播放条收走，人留在正在看的那一页；下一次点链接就回到普通页面 */
  var gone=false;
  function childURL(){try{var l=frame.contentWindow.location;return l.pathname+l.search+l.hash}catch(e){return "/"}}
  function shutPlayer(){
    if(dragging)commitSeek();setMenu(false);au.pause();remember();gone=true;
    doc.documentElement.style.setProperty("--amber-bar-height","0px");mini.hidden=true;
    frame.style.height="100%";
    try{history.replaceState(null,"",childURL());if(childDoc&&childDoc.title)doc.title=childDoc.title}catch(e){}
    try{frame.focus({preventScroll:true})}catch(e){}
  }
  prog.id="amber-mini-seek-row";fold.setAttribute("aria-controls",prog.id);
  function setCollapsed(value){
    if(dragging)commitSeek();
    setMenu(false);collapsed=!!value;
    doc.documentElement.classList.toggle("amber-bar-collapsed",collapsed);
    fold.setAttribute("aria-expanded",String(!collapsed));
    fold.querySelector("path").setAttribute("d",collapsed?"m6 15 6-6 6 6":"m6 9 6 6 6-6");
    render();
  }
  function english(){return active&&childDoc?childDoc.documentElement.lang==="en":I18N.en}
  function label(b,zh,en){b.setAttribute("aria-label",english()?en:zh);b.title=english()?en:zh}
  function render(){
    var en=english(), x=TRACKS[cur]; if(!x)return;
    entry.textContent=visited?(en?"Return to browsing":"返回探索"):(en?"Browse & listen →":"边听边逛 →");
    hint.textContent=en?"Keep the music on while you explore.":"音乐不停，边听边探索。";
    var name=en?(x.en||x.t):x.t;if(title.textContent!==name)title.textContent=name;
    var status=String(cur+1).padStart(2,"0")+" / "+String(TRACKS.length).padStart(2,"0")+" · ";status+=error?(en?"Playback failed · retry":"播放失败 · 重试"):(au.paused?(en?"Paused":"已暂停"):(en?"Playing":"正在播放"));
    if(detail.textContent!==status)detail.textContent=status;
    var d=validDuration()?au.duration:x.d;
    duration.textContent=fmt(d);slider.disabled=!validDuration();
    slider.setAttribute("aria-label",en?"Playback position":"播放进度");
    if(!dragging){slider.value=validDuration()?String(Math.round(Math.max(0,Math.min(1,au.currentTime/d))*1000)):"0";elapsed.textContent=fmt(au.currentTime);slider.style.setProperty("--p",(Number(slider.value)/10)+"%");slider.setAttribute("aria-valuetext",elapsed.textContent+" / "+duration.textContent)}
    var shape=au.paused?'<path d="M8 5v14l11-7z"/>':'<path d="M8 5v14M16 5v14" stroke-width="3"/>';
    if(toggle.querySelector("svg").innerHTML!==shape)toggle.querySelector("svg").innerHTML=shape;
    label(toggle,au.paused?"播放":"暂停",au.paused?"Play":"Pause");label(prev,"上一首","Previous track");label(next,"下一首","Next track");label(home,"打开导航菜单","Open navigation menu");label(close,"关掉音乐","Stop and close");full.textContent=en?"Open full radio":"打开完整音乐台";goHome.textContent=en?"Return to site home":"返回网站首页";cancel.textContent=en?"Cancel":"取消";label(fold,collapsed?"展开播放器":"收起播放器",collapsed?"Expand player":"Collapse player");
    mini.setAttribute("aria-label",en?"Music controls":"音乐控制");
    if(frame)frame.title=en?"Amber website":"Amber 网站内容";
  }
  function homeURL(){return "/?lang="+(english()?"en":"zh")}
  function remember(){try{localStorage.setItem("radio-vol01-pos",JSON.stringify({i:cur,f:TRACKS[cur]&&TRACKS[cur].f,t:Math.round(au.currentTime||0),ts:Date.now()}))}catch(e){}}
  function showRadio(){
    if(!active)return;
    var en=english();setMenu(false);active=false;
    doc.documentElement.classList.remove("amber-browse-root");doc.body.classList.remove("amber-browsing");mini.hidden=true;frame.hidden=true;
    if(en!==I18N.en)I18N.setLang(en?"en":"zh");
    render();entry.focus({preventScroll:true});
  }
  function bindChild(){
    try{
      childDoc=frame.contentDocument;
      if(!childDoc)return;
      childDoc.addEventListener("langchange",render);
      childDoc.addEventListener("click",function(e){
        setMenu(false);
        if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
        var u=new URL(a.href,location.origin);
        if(gone&&u.origin===location.origin&&!a.target&&!a.hasAttribute("download")){
          var l=frame.contentWindow.location;if(u.pathname===l.pathname&&u.search===l.search)return;
          e.preventDefault();location.href=u.href;return;
        }
        if(u.origin===location.origin&&/^\/(?:en\/)?radio(?:\/(?:index\.html)?)?$/.test(u.pathname)){
          e.preventDefault();showRadio();
        }
      },true);
      render();
    }catch(e){childDoc=null;render()}
  }
  function open(url){
    if(typeof url!=="string")url=null;
    if(!frame){
      frame=doc.createElement("iframe");frame.className="amber-site-frame";frame.title=I18N.en?"Amber website":"Amber 网站内容";frame.setAttribute("allow","web-share; autoplay");frame.addEventListener("load",bindChild);
      frame.src=url||homeURL();doc.body.appendChild(frame);
    }else if(url){
      frame.src=url;
    }else{
      try{var i=frame.contentWindow.I18N;if(i&&i.en!==I18N.en)i.setLang(I18N.en?"en":"zh")}catch(e){}
    }
    visited=true;active=true;doc.documentElement.classList.add("amber-browse-root");doc.body.classList.add("amber-browsing");frame.hidden=false;mini.hidden=false;render();fold.focus({preventScroll:true});
  }
  /* 里面那一页自己跳到了听歌台：回到外面这一台，里面换回首页，下次接着逛 */
  window.AmberRadio={back:function(){
    if(!frame)return;
    if(gone){gone=false;doc.documentElement.style.removeProperty("--amber-bar-height");frame.style.height="";try{history.replaceState(null,"","/radio/")}catch(e){}}
    showRadio();visited=false;frame.remove();frame=null;childDoc=null;render();
  }};
  entry.addEventListener("click",function(){open()});
  /* 页头「← Amber 的网站」和页尾「回到 Amber 的网站」也走边听边逛：去网站，音乐不停（Amber 2026-12-03） */
  doc.addEventListener("click",function(e){
    if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
    var a=e.target.closest&&e.target.closest("a[href]");if(!a||!a.closest("[data-site-back],[data-site-more]"))return;
    var u;try{u=new URL(a.href,location.origin)}catch(_e){return}
    if(u.origin!==location.origin||/^\/(?:en\/)?radio(?:\/|$)/.test(u.pathname))return;
    e.preventDefault();
    var en=I18N.en;u.searchParams.set("lang",en?"en":"zh");
    open(u.pathname==="/"||u.pathname==="/index.html"?homeURL():u.pathname+u.search+u.hash);
  },true);
  doc.addEventListener("pointerdown",function(e){if(!menu.hidden&&!menu.contains(e.target)&&!home.contains(e.target))setMenu(false)});
  doc.addEventListener("keydown",function(e){if(e.key==="Escape"&&!menu.hidden){setMenu(false);home.focus({preventScroll:true})}});
  ["play","pause","playing","timeupdate","loadedmetadata","durationchange","seeked","ended","error","emptied"].forEach(function(ev){au.addEventListener(ev,function(){if(ev==="play"||ev==="playing")error=false;if(ev==="error")error=true;if(ev==="pause")remember();render()})});
  doc.addEventListener("langchange",render);window.addEventListener("pagehide",remember);
  window.addEventListener("resize",render);
  setCollapsed(false);
})();