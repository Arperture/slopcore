import cv2,numpy as np
G=lambda a,s:cv2.GaussianBlur(a,(0,0),s)
def fill11(im,x0=1254,x1=1290,y0=876,y1=914,sl=-.14):
    """rebuild the bridge deck behind the removed figure from the columns either side of it"""
    o=im.copy()
    for x in range(x0,x1):
        k=(x-x0)/(x1-x0)
        for y in range(y0,y1):
            l=o[int(round(y-sl*(x-x0))),x0-1].astype(float);r=o[int(round(y+sl*(x1-x))),x1].astype(float)
            im[y,x]=l*(1-k)+r*k
# 11a: remove the second Claudia on the path (crop origin 1160,800, scale 640/960)
im=cv2.imread('11a.png')
x0,x1,y0,y1=1248,1296,888,1002
print(im.shape);cv2.imwrite('p0.jpg',im[840:1040,1160:1460])
a=np.zeros(im.shape[:2],np.float32);a[911:1006,1244:1300]=1;a=G(a,1.6)[...,None]
t=im.copy();t[900:1018,1232:1312]=im[900-6:1018-6,1232-56:1312-56]
t[900:935,1232:1312]=im[930:965,1232-50:1312-50]
im=(im*(1-a)+t*a).astype(np.uint8);m=np.zeros(im.shape[:2],np.uint8);fill11(im);cv2.imwrite('11af.png',im);cv2.imwrite('p1.jpg',im[840:1040,1160:1460])
# 07: rack focus on Claudia; the man and the background go soft
im=cv2.imread('07.png');sm=cv2.resize(im,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA);H,W=sm.shape[:2]
def gc(poly,rim=9):
    A=np.zeros((H,W),np.uint8);cv2.fillPoly(A,[np.array(poly,np.int32)//2],1);k=np.ones((rim,rim),np.uint8)
    m=np.full((H,W),2,np.uint8);m[cv2.dilate(A,k,iterations=2)==0]=0;m[A==1]=3;m[cv2.erode(A,k,iterations=2)==1]=1
    b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(sm,m,None,b,f,5,cv2.GC_INIT_WITH_MASK);return ((m==1)|(m==3)).astype(np.float32)
C=gc([[650,240],[700,185],[770,180],[840,230],[875,350],[865,395],[930,420],[948,450],[925,540],[945,660],[1025,740],[640,740],[632,650],[640,520],[690,435],[640,400]])
M=gc([[305,190],[350,150],[440,145],[540,190],[578,280],[560,360],[520,420],[630,490],[648,600],[640,765],[205,765],[270,600],[370,490],[310,450],[283,360],[300,280]])
C=np.clip(C-M,0,1)
up=lambda a:cv2.resize(a,(im.shape[1],im.shape[0]),interpolation=cv2.INTER_CUBIC).clip(0,1)[...,None]
Cu=up(G(C,.8));f=im.astype(np.float32)
# background blur without pulling in the people
w=1-up(G(np.maximum(C,M),1));den=G(w[...,0],14)[...,None]+1e-3;bg=G(f*w,14)/den
Mh=np.clip(G(cv2.dilate(up(M)[...,0],np.ones((25,25))),14),0,1)[...,None];mw=up(M);mb=G(f*mw,18)/(G(mw[...,0],18)[...,None]+1e-3)
out=bg*w+f*(1-w);out=out*(1-Cu)+f*Cu;out=out*(1-Mh)+mb*Mh
cv2.imwrite('07f.png',out.clip(0,255).astype(np.uint8))
# 09: the fingers go through the shoulder
im=cv2.imread('09.png');X,Y=1240,830;c=im[Y:Y+300,X:X+300].astype(np.float32)
hsv=cv2.cvtColor(c.astype(np.uint8),cv2.COLOR_BGR2HSV)
sk=((hsv[...,2]>148)&(hsv[...,0]<15)&(hsv[...,1]>45)).astype(np.uint8)
sk=cv2.medianBlur(sk,5);n,l,st,_=cv2.connectedComponentsWithStats(sk);sk=(l==1+st[1:,4].argmax()).astype(np.uint8);C_,_=cv2.findContours(sk,cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE);cv2.drawContours(sk,C_,-1,1,-1);sk=cv2.morphologyEx(sk,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5))).astype(np.float32)
sk[:,262:]=0
yy,xx=np.mgrid[0:300,0:300]
# fabric behind: inpaint the hand with jacket cloth, then add the cloth grain from below
big=cv2.inpaint(cv2.resize(c,(100,100),interpolation=cv2.INTER_AREA).astype(np.uint8),cv2.dilate(cv2.resize(sk,(100,100)),np.ones((5,5))).round().astype(np.uint8)*255,4,cv2.INPAINT_TELEA)
base=G(cv2.resize(big,(300,300),interpolation=cv2.INTER_CUBIC).astype(np.float32),4)
src=im[Y+240:Y+390,X+60:X+210].astype(np.float32);gr=src-G(src,8);gr=np.block([[[gr],[gr[:,::-1]]],[[gr[::-1]],[gr[::-1,::-1]]]]) if False else np.concatenate([np.concatenate([gr,gr[:,::-1]],1),np.concatenate([gr[::-1],gr[::-1,::-1]],1)],0)
cloth=base+gr
al=np.clip((yy-95)/95,0,1)*.78*G(sk,1.5)
o=c*(1-al[...,None])+cloth*al[...,None]
edge=np.clip(G(sk,7)-G(sk,1.2)*.75,0,1)*np.clip((yy-80)/70,0,1)
o+=edge[...,None]*np.array([70,120,170],np.float32)*.75
im[Y:Y+300,X:X+300]=o.clip(0,255);cv2.imwrite('09f.png',im);cv2.imwrite('h.jpg',im[Y:Y+300,X:X+300])
