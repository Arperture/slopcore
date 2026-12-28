import cv2,numpy as np
S='/tmp/r2/s17/'
rng=np.random.default_rng(1)
# 27: two dancers carry Claudia's streak/clip -> make their hair black
im=cv2.imread(S+'27.png').astype(np.float32)
for x0,y0,x1,y1 in [(1718,48,1784,114),(1912,1308,1968,1376)]:
    r=im[y0:y1,x0:x1]; mx=r.max(2); mn=r.min(2); sat=(mx-mn)/(mx+1)
    hot=((sat>.55)&(r[...,2]>70)).astype(np.float32)
    m=cv2.GaussianBlur(cv2.dilate(hot,np.ones((3,3))),(0,0),1.2)[...,None]
    h,w=m.shape[:2]; f=np.minimum(1,np.minimum.outer(np.minimum(np.arange(h),np.arange(h)[::-1]),np.minimum(np.arange(w),np.arange(w)[::-1]))/9.); m=m*f[...,None]
    g=r.mean(2,keepdims=True)*.2+np.array([4,5,8]); im[y0:y1,x0:x1]=r*(1-m)+np.minimum(g,34)*m
cv2.imwrite(S+'27f.png',im.clip(0,255).astype(np.uint8))
# 28: cracked set -> simply switched off
im=cv2.imread(S+'28.png').astype(np.float32); x0,y0,x1,y1=2412,550,2720,806
r=im[y0:y1,x0:x1]; h,w=r.shape[:2]
b=cv2.GaussianBlur(r,(0,0),1); blue=((b[...,0]-b[...,2])>9).astype(np.uint8)
blue=cv2.morphologyEx(blue,cv2.MORPH_CLOSE,np.ones((5,5),np.uint8))
m=cv2.GaussianBlur(cv2.dilate(blue,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.2)[...,None]
yy=np.linspace(0,1,h)[:,None,None]; off=np.array([44,42,40])*(1.05-.3*yy)+cv2.GaussianBlur(rng.normal(0,4,(h,w,1)).astype(np.float32),(0,0),.8)[...,None]
im[y0:y1,x0:x1]=r*(1-m)+off*m
cv2.imwrite(S+'28f.png',im.clip(0,255).astype(np.uint8))
