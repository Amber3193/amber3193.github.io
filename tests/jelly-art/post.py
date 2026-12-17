import numpy as np,cv2
GA=[1.9,1.45,1.35,1.15,.85,.95,.95,.72,.78,.74,.62]
def post(raw,n,k=0):
    a=np.fromfile(raw,np.float32).reshape(n,n,4)*GA[k]*2.3
    a=a+.16*cv2.GaussianBlur(a,(0,0),n*.02)
    L=a[...,:3].max(-1,keepdims=True);m=1-np.exp(-L*1.2);rgb=a[...,:3]/(L+1e-9)
    rgb=rgb**(1/1.7);lu=np.clip((m-.80)/.20,0,1)**1.6;rgb=rgb+(1-rgb)*lu*.6
    al=1-np.exp(-a[...,3]*1.25);al=al[...,None]**.8
    return (np.dstack([np.clip(rgb,0,1)*(.88+.12*m**.5),al])*255+.5).astype(np.uint8)
