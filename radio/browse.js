/* Amber Radio: optional persistent listening session. One existing audio element, no autoplay. */
(function(){
  "use strict";
  if(window.top!==window.self)return;
  var doc=document, frame=null, active=false, visited=false, childDoc=null, error=false, dragging=false;
  var style=doc.createElement("style");
  style.textContent=
  ".amber-browse-entry{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:14px 0 18px;font:13px/1.5 -apple-system,BlinkMacSystemFont,sans-serif;color:#bcb4a8}"+
  ".amber-browse-entry button,.amber-mini button{font:inherit;color:#ece6dc;border:1px solid #655849;background:#1c1915;border-radius:7px;min-height:44px;cursor:pointer;padding:8px 12px}"+
  ".amber-browse-entry button:focus-visible,.amber-mini button:focus-visible{outline:2px solid #c9a27a;outline-offset:-3px}"+
  ".amber-mini[hidden],.amber-site-frame[hidden]{display:none!important}"+
  "html.amber-browse-root,body.amber-browsing{overflow:hidden!important;overscroll-behavior:none}"+
  "body.amber-browsing #app,body.amber-browsing #toast{display:none!important}"+
  ".amber-site-frame{position:fixed;z-index:9000;inset:0 0 auto 0;width:100%;height:calc(100% - 116px - env(safe-area-inset-bottom));border:0;background:#0c0b0a;display:block}"+
  ".amber-mini{position:fixed;z-index:9001;bottom:0;left:0;right:0;height:calc(116px + env(safe-area-inset-bottom));padding:53px max(8px,env(safe-area-inset-right)) calc(9px + env(safe-area-inset-bottom)) max(8px,env(safe-area-inset-left));box-sizing:border-box;background:#11100f;color:#ece6dc;border-top:1px solid #40372f;display:flex;align-items:center;gap:5px;font:13px/1.25 -apple-system,BlinkMacSystemFont,sans-serif}"+
  ".amber-mini button{flex:0 0 44px;width:44px;height:44px;padding:0;display:grid;place-items:center;background:transparent;border-color:transparent}"+
  ".amber-mini button svg{width:21px;height:21px;fill:none;stroke:currentColor;stroke-width:1.7;stroke-linecap:round;stroke-linejoin:round}"+
  ".amber-mini .amber-mini-toggle{border:1px solid #80664f;border-radius:50%;background:#211b16}"+
  ".amber-mini .amber-mini-radio{flex:1 1 0;min-width:0;width:auto;max-width:none;text-align:left;display:flex;align-items:flex-start;justify-content:center;flex-direction:column;padding:0 5px;gap:3px}"+
  ".amber-mini-radio span,.amber-mini-radio small{max-width:100%;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}"+
  ".amber-mini-radio small{color:#bcb4a8;font-size:11px}"+
  ".amber-mini .amber-mini-home{color:#c9a27a}"+
  ".amber-mini .amber-mini-progress{position:absolute;left:max(12px,env(safe-area-inset-left));right:max(12px,env(safe-area-inset-right));top:4px;height:44px;display:flex;align-items:center;gap:9px;color:#bcb4a8;font:11px/1.2 ui-monospace,monospace;font-variant-numeric:tabular-nums}"+
  ".amber-mini-progress span{flex:0 0 34px;text-align:center}"+
  ".amber-mini-progress input[type=range]{flex:1 1 0;min-width:0;height:44px;margin:0;padding:0;touch-action:pan-y;cursor:pointer;accent-color:#c9a27a}"+
  ".amber-mini-progress input[type=range]::-webkit-slider-runnable-track{height:3px;border-radius:2px;background:linear-gradient(90deg,#c9a27a var(--p),#40372f var(--p))}"+
  ".amber-mini-progress input[type=range]::-webkit-slider-thumb{width:16px;height:16px;margin-top:-6.5px;background:#ece6dc}"+
  ".amber-mini-progress input[type=range]::-moz-range-thumb{width:16px;height:16px;background:#ece6dc}"+
  ".amber-mini-progress input:focus-visible{outline:2px solid #c9a27a;outline-offset:-3px}"+
  "@media(min-width:760px){.amber-mini{padding-left:calc(max(12px,(100% - 740px)/2));padding-right:calc(max(12px,(100% - 740px)/2))}}";
  doc.head.appendChild(style);
  var row=doc.createElement("div");row.className="amber-browse-entry";
  var hint=doc.createElement("span"), entry=doc.createElement("button");entry.type="button";row.append(hint,entry);
  var header=doc.querySelector("#app header");header.insertAdjacentElement("afterend",row);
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
  var radio=doc.createElement("button");radio.type="button";radio.className="amber-mini-radio";
  var title=doc.createElement("span"), detail=doc.createElement("small");detail.setAttribute("aria-live","polite");radio.append(title,detail);mini.appendChild(radio);
  function iconButton(cls,svg,fn){var b=doc.createElement("button");b.type="button";b.className=cls;b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true">'+svg+'</svg>';b.addEventListener("click",fn);mini.appendChild(b);return b;}
  var prev=iconButton("amber-mini-prev",'<path d="M6 5v14M19 5l-10 7 10 7z"/>',function(){error=false;doc.getElementById("prev").click()});
  var toggle=iconButton("amber-mini-toggle",'<path d="M8 5v14l11-7z"/>',function(){error=false;if(au.paused){au.play().catch(function(){error=true;render()})}else au.pause();render()});
  var next=iconButton("amber-mini-next",'<path d="M18 5v14M5 5l10 7-10 7z"/>',function(){error=false;doc.getElementById("next").click()});
  var home=iconButton("amber-mini-home",'<path d="M3 11l9-8 9 8M5 10v10h5v-6h4v6h5V10"/>',function(){
    if(!frame)return;
    var path="";try{path=frame.contentWindow.location.pathname}catch(e){}
    if(path!=="/"&&path!=="/index.html"&&!window.confirm(english()?"Return home? Your current page may lose unsaved progress.":"返回首页？当前页面未保存的进度可能丢失。"))return;
    frame.src=homeURL();
  });
  function english(){return active&&childDoc?childDoc.documentElement.lang==="en":I18N.en}
  function label(b,zh,en){b.setAttribute("aria-label",english()?en:zh);b.title=english()?en:zh}
  function render(){
    var en=english(), x=TRACKS[cur]; if(!x)return;
    entry.textContent=visited?(en?"Return to browsing":"返回探索"):(en?"Browse & listen →":"边听边逛 →");
    hint.textContent=en?"Keep the music on while you explore.":"音乐不停，边听边探索。";
    title.textContent="Radio · "+x.f;
    var status=error?(en?"Playback failed · retry":"播放失败 · 重试"):(au.paused?(en?"Paused":"已暂停"):(en?"Playing":"正在播放"));
    if(detail.textContent!==status)detail.textContent=status;
    var d=validDuration()?au.duration:x.d;
    duration.textContent=fmt(d);slider.disabled=!validDuration();
    slider.setAttribute("aria-label",en?"Playback position":"播放进度");
    if(!dragging){slider.value=validDuration()?String(Math.round(Math.max(0,Math.min(1,au.currentTime/d))*1000)):"0";elapsed.textContent=fmt(au.currentTime);slider.style.setProperty("--p",(Number(slider.value)/10)+"%");slider.setAttribute("aria-valuetext",elapsed.textContent+" / "+duration.textContent)}
    var shape=au.paused?'<path d="M8 5v14l11-7z"/>':'<path d="M8 5v14M16 5v14" stroke-width="3"/>';
    if(toggle.querySelector("svg").innerHTML!==shape)toggle.querySelector("svg").innerHTML=shape;
    label(toggle,au.paused?"播放":"暂停",au.paused?"Play":"Pause");label(prev,"上一首","Previous track");label(next,"下一首","Next track");label(radio,"返回完整音乐台","Open full radio");label(home,"返回网站首页","Site home");
    mini.setAttribute("aria-label",en?"Music controls":"音乐控制");
    if(frame)frame.title=en?"Amber website":"Amber 网站内容";
  }
  function homeURL(){return "/?lang="+(english()?"en":"zh")}
  function remember(){try{localStorage.setItem("radio-pos",JSON.stringify({i:cur,t:Math.round(au.currentTime||0),ts:Date.now()}))}catch(e){}}
  function showRadio(){
    if(!active)return;
    var en=english();active=false;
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
        if(e.defaultPrevented||e.button!==0||e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return;
        var a=e.target.closest&&e.target.closest("a[href]");if(!a)return;
        var u=new URL(a.href,location.origin);
        if(u.origin===location.origin&&/^\/(?:en\/)?radio(?:\/(?:index\.html)?)?$/.test(u.pathname)){
          e.preventDefault();showRadio();
        }
      },true);
      render();
    }catch(e){childDoc=null;render()}
  }
  function open(){
    if(!frame){
      frame=doc.createElement("iframe");frame.className="amber-site-frame";frame.title=I18N.en?"Amber website":"Amber 网站内容";frame.setAttribute("allow","web-share; autoplay");frame.addEventListener("load",bindChild);
      frame.src=homeURL();doc.body.appendChild(frame);
    }else{
      try{var i=frame.contentWindow.I18N;if(i&&i.en!==I18N.en)i.setLang(I18N.en?"en":"zh")}catch(e){}
    }
    visited=true;active=true;doc.documentElement.classList.add("amber-browse-root");doc.body.classList.add("amber-browsing");frame.hidden=false;mini.hidden=false;render();radio.focus({preventScroll:true});
  }
  entry.addEventListener("click",open);radio.addEventListener("click",showRadio);
  ["play","pause","playing","timeupdate","loadedmetadata","durationchange","seeked","ended","error","emptied"].forEach(function(ev){au.addEventListener(ev,function(){if(ev==="play"||ev==="playing")error=false;if(ev==="error")error=true;if(ev==="pause")remember();render()})});
  doc.addEventListener("langchange",render);window.addEventListener("pagehide",remember);
  render();
})();