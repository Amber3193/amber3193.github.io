from playwright.sync_api import sync_playwright
from PIL import Image
import io,sys
import pathlib;R=pathlib.Path(__file__).resolve().parent;O=str(R.parent/'assets/covers')+'/';G='''()=>{const n=document.createElement('canvas');n.width=n.height=240;const x=n.getContext('2d'),d=x.createImageData(240,240);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}x.putImageData(d,0,0);window.N=n}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_page(viewport={'width':960,'height':540},device_scale_factor=1.5);g.on('pageerror',lambda e:print(e));I=[]
    g.set_content('<body style="margin:0"><canvas></canvas>');[g.add_script_tag(path=str(x)) for x in(R/'cover-palette.js',R/'cover-lines.js',R.parent/'game/beat/charts.js',R.parent/'game/paint.js')];g.evaluate(G)
    for k in g.evaluate('Object.keys(ART).filter(k=>!["radio","kit","g-all","os"].includes(k)).concat("g-beat","os-w")'):
        if sys.argv[1:] and k not in sys.argv[1:]:continue  # 只画指定的几张，其余不动
        g.evaluate('''k=>{const w=k==='os-w'?960:480,v=document.querySelector('canvas');v.width=w*2;v.height=1080;v.style.width=w+'px';v.style.display='block';const c=v.getContext('2d');c.save();c.scale(2,2);(k==='os-w'?WIDE:k==='g-beat'?c=>{const h=CHARTS.find(h=>h.id==='11');paintScene(c,'11',480,540,h.n.map((_,i)=>i%3?2:1),h.v)}:ART[k])(c);c.restore();c.globalAlpha=.1;c.globalCompositeOperation='overlay';c.fillStyle=c.createPattern(N,'repeat');c.fillRect(0,0,w*2,1080)}''',k)
        im=Image.open(io.BytesIO(g.locator('canvas').screenshot())).convert('RGB');im.save(O+k+'.webp',quality=84,method=5);I.append(im.resize((im.width*360//810,360)))
