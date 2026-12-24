import cv2,sys,os,numpy as np
from fx import frames,enc,W,H
from pymatting.foreground.estimate_foreground_ml import estimate_foreground_ml
A,B=147,252
def plate():
    p='z/plate.png'
    if os.path.exists(p):return cv2.imread(p)
    s=cv2.resize(cv2.imread('/mnt/project-files/context-window-broadway/final-stills/shot-10-park-close-up.png'),(W,H),interpolation=cv2.INTER_AREA)
    from rembg import new_session,remove
    m=remove(s[:,:,::-1],session=new_session('birefnet-general-lite'),only_mask=True)
    m=cv2.dilate((m>12).astype('uint8'),np.ones((29,29)))
    q=cv2.inpaint(cv2.resize(s,(480,270),interpolation=cv2.INTER_AREA),cv2.resize(m,(480,270)),8,cv2.INPAINT_TELEA)
    q=cv2.resize(cv2.GaussianBlur(q,(0,0),2),(W,H),interpolation=cv2.INTER_CUBIC)
    a=cv2.GaussianBlur(m.astype('float32'),(0,0),6)[...,None]
    o=cv2.GaussianBlur((s*(1-a)+q*a).clip(0,255).astype('uint8'),(0,0),2.2);cv2.imwrite(p,o);return o
def comp(f,m,i):
    t=(i-A)/(B-A);z=1.01+.045*t
    b=cv2.warpAffine(plate(),np.float32([[z,0,W/2*(1-z)],[0,z,H*.45*(1-z)]]),(W,H),flags=cv2.INTER_LINEAR)
    a=m.astype('float64')/255
    fg=estimate_foreground_ml(f[:,:,::-1]/255.,a)[:,:,::-1]*255
    a=a[...,None];return (fg*a+b*(1-a)).clip(0,255).astype('uint8')
if __name__=='__main__':
    test=[int(x) for x in sys.argv[1:]]
    if test:
        for i in test:
            f=cv2.resize(cv2.imread(f'ef/{i:04d}.png'),(W,H),interpolation=cv2.INTER_AREA);cv2.imwrite(f'z/ec{i}.png',comp(f,cv2.imread(f'em/{i:04d}.png',0),i))
    else:
        F=frames('E')
        for i in range(A,B):F[i]=comp(F[i],cv2.imread(f'em/{i:04d}.png',0),i)
        enc('E',F,[])
