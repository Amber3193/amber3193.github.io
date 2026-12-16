from playwright.sync_api import sync_playwright
from PIL import Image
import io
import pathlib;R=pathlib.Path(__file__).resolve().parent;O=str(R.parent/'assets/covers')+'/';G='''()=>{const n=document.createElement('canvas');n.width=n.height=240;const x=n.getContext('2d'),d=x.createImageData(240,240);for(let i=0;i<d.data.length;i+=4){d.data[i]=d.data[i+1]=d.data[i+2]=Math.random()*255;d.data[i+3]=255}x.putImageData(d,0,0);window.N=n}'''
with sync_playwright() as p:
    b=p.chromium.launch(channel='chrome');g=b.new_page(viewport={'width':960,'height':540},device_scale_factor=1.5);g.on('pageerror',lambda e:print(e));I=[]
    g.set_content('<body style="margin:0"><canvas></canvas>');g.add_script_tag(path=str(R/'cover-lines.js'));g.evaluate(G)
    for k in g.evaluate('Object.keys(ART).concat("os-w")'):
        g.evaluate('''k=>{const w=k==='os-w'?960:480,v=document.querySelector('canvas');v.width=w*2;v.height=1080;v.style.width=w+'px';v.style.display='block';const c=v.getContext('2d');c.save();c.scale(2,2);(k==='os-w'?WIDE:ART[k])(c);c.restore();c.globalAlpha=.16;c.globalCompositeOperation='overlay';c.fillStyle=c.createPattern(N,'repeat');c.fillRect(0,0,w*2,1080)}''',k)
        im=Image.open(io.BytesIO(g.locator('canvas').screenshot())).convert('RGB');im.save(O+k+'.webp',quality=82,method=5);I.append(im.resize((im.width*360//810,360)))
