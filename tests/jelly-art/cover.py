import subprocess,numpy as np
from PIL import Image,ImageDraw,ImageFilter
from post import post
O=__import__('os').path.dirname(__import__('os').path.abspath(__file__))+'/../../';W,H=720,810
c=Image.open(O+'game/jelly/sea.webp').convert('RGB').resize((W,1292),3).crop((0,60,W,60+H)).convert('RGBA')
def orb(k,x,y,r,rot=0):
    n=int(r*1.94/2)*2;subprocess.run(['./j',str(k),'2','8',str(n),'c.raw'],check=True);im=Image.fromarray(post('c.raw',n,k)).rotate(rot,3)
    c.alpha_composite(im,(int(x-n/2),int(y-n/2)))
    S=3;m=int(r+4)*2*S;yy,xx=np.mgrid[0:m,0:m];d=np.hypot(xx-m/2,yy-m/2)/(r*S);a=np.where(d<1,.05+.30*np.clip((d-.72)/.28,0,1)**2.2,0)
    ang=np.arctan2(yy-m/2,xx-m/2);rim=np.exp(-((d-.990)/.0075)**2)*(.30+.6*np.clip(np.cos(ang+2.35),0,1)**1.5+.4*np.clip(np.cos(ang-.8),0,1)**2)
    g=lambda px,py,sx,sy,t:np.exp(-((((xx/S-r-4-px*r)*np.cos(t)+(yy/S-r-4-py*r)*np.sin(t))/(sx*r))**2+((-(xx/S-r-4-px*r)*np.sin(t)+(yy/S-r-4-py*r)*np.cos(t))/(sy*r))**2))
    a=np.clip(a+rim+.6*g(-.55,-.63,.17,.055,-.72)+.25*g(.58,.62,.14,.04,-.72),0,1);b=np.zeros((m,m,4),np.uint8);b[...,:3]=(228,250,252);b[...,3]=a*255
    b=Image.fromarray(b).resize((m//S,m//S),3);c.alpha_composite(b,(int(x-m/S/2),int(y-m/S/2)))
orb(10,375,430,262,-4);orb(6,150,150,104,8);orb(8,590,690,78);orb(1,600,140,56);orb(2,92,640,46,-10);orb(0,232,735,30)
c.convert('RGB').save(O+'assets/covers/g-jelly.webp',quality=86,method=6)
