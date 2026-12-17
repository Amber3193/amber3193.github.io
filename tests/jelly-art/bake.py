
import subprocess,numpy as np,sys,cv2
from multiprocessing import Pool
from PIL import Image
from post import post
R=[4.7,6.2,7.9,9.7,11.7,13.9,16.3,18.8,21.5,24.6,28.2];O=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../game/jelly/'
def go(k):
    n=max(112,int(round(R[k]*15.6/2))*2)
    subprocess.run(['./j',str(k),'2','8',str(n),f't{k}.raw'],check=True);im=Image.fromarray(post(f't{k}.raw',n,k));im.save(f'{O}{k}.webp',quality=86,alpha_quality=90,method=6);return k,n
if __name__=='__main__':
    import os;os.makedirs(O,exist_ok=True)
    with Pool(2) as p:print(p.map(go,range(11),1))
    # 海：上面透下来一片光，往四周慢慢沉下去
    w,h=780,1400;y,x=np.mgrid[0:h,0:w].astype(np.float32);x=x/w-.5;y=y/h
    c=lambda s:np.array([int(s[i:i+2],16) for i in(0,2,4)],np.float32)
    edge=c('11405f')*(1-y[...,None])+c('0c2c47')*y[...,None]
    glow=np.exp(-((x/(.34+.20*y))**2))*np.exp(-((y-.16)/.50)**2)
    col=edge+(c('3aa0b2')-edge)*(glow*.86)[...,None]
    rng=np.random.default_rng(4);g=cv2.GaussianBlur(np.interp(np.linspace(0,1,1200),np.linspace(0,1,60),rng.random(60)).astype(np.float32)[None],(0,0),9)[0];g=(g-g.min())/(g.max()-g.min())
    a=np.clip(((x/(.45+.75*y))+.8)/1.6*1199,0,1199);ray=g[a.astype(int)]*np.exp(-y*2.1)*np.exp(-(x/.42)**2);ray=cv2.GaussianBlur(ray,(0,0),9);col+=ray[...,None]*c('bff0ee')*.13
    fl=np.exp(-((y-.955)/.05)**2)*np.exp(-(x/.40)**2);col+=(fl*.26)[...,None]*(c('6cc7c6')-col)
    sil=np.zeros((h,w),np.float32)
    for s in(-1,1):
        for i in range(9):
            x0=w*(.5+s*(.44+.012*i)+rng.uniform(-.02,.02));L=h*rng.uniform(.10,.30);p=[(x0+np.sin(t*4+i)*16*t-s*26*t*t,h-L*t) for t in np.linspace(0,1,30)]
            for q in range(29):cv2.line(sil,tuple(int(v) for v in p[q]),tuple(int(v) for v in p[q+1]),1.,int(15*(1-q/30)+2),cv2.LINE_AA)
    sil=cv2.GaussianBlur(sil,(0,0),9);col=col*(1-.42*sil[...,None])
    col+=rng.normal(0,1.1,(h,w,1));Image.fromarray(np.clip(col,0,255).astype(np.uint8)).save(O+'sea.webp',quality=84,method=6)
