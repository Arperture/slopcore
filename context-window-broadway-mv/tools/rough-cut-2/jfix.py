from lib import *
import sys
J=load('J');f0=170
sf=cv2.SIFT_create(4000)
SC=[(24,74,560,440),(718,88,1122,438),(1340,78,1784,432),(38,596,560,966),(716,600,1216,972),(1378,592,1866,972)]
def rr(b,pad,r):
    m=np.zeros((H,W),'uint8');x0,y0,x1,y1=b[0]-pad,b[1]-pad,b[2]+pad,b[3]+pad
    cv2.rectangle(m,(x0+r,y0),(x1-r,y1),255,-1);cv2.rectangle(m,(x0,y0+r),(x1,y1-r),255,-1)
    for x,y in((x0+r,y0+r),(x1-r,y0+r),(x0+r,y1-r),(x1-r,y1-r)):cv2.circle(m,(x,y),r,255,-1)
    return m
scr=np.maximum.reduce([rr(b,6,46) for b in SC])
solid=np.zeros((H,W),'uint8');solid[:,760:]=255;solid[cv2.dilate(scr,np.ones((21,21)))>0]=0;solid[500:,760:1320]=0;solid[640:900,1180:1540]=0
ref=J[250]
kr,dr=sf.detectAndCompute(cv2.cvtColor(ref,6),solid)
def hom(f):
    m=np.zeros((H,W),'uint8');m[:,740:]=255
    k,d=sf.detectAndCompute(cv2.cvtColor(f,6),m);g=[x for x,y in cv2.BFMatcher().knnMatch(dr,d,k=2) if x.distance<.75*y.distance]
    M,i=cv2.estimateAffine2D(np.float32([kr[x.queryIdx].pt for x in g]),np.float32([k[x.trainIdx].pt for x in g]),method=cv2.RANSAC,ransacReprojThreshold=2);return M,int(i.sum())
rng=list(range(170,254));Ms={};
for t in rng:Ms[t],n=hom(J[t]);(t%8==0) and print(t,n,np.round(Ms[t],3).ravel())
A=np.array([Ms[t] for t in rng]);k=np.array([1,2,3,2,1])/9;Ap=np.pad(A,((2,2),(0,0),(0,0)),mode='reflect',reflect_type='odd');A=[(Ap[i:i+5]*k[:,None,None]).sum(0) for i in range(len(rng))]
mt=lambda t:cv2.imread(f'/tmp/r2/jm/{t}.png',0)
S=[];MM=[]
for t in(251,252,194,193,230,229,222,223,201,192,253):
    iv=cv2.invertAffineTransform(A[t-170]);S.append(cv2.warpAffine(J[t],iv,(W,H)));MM.append(cv2.warpAffine(255-cv2.dilate((mt(t)>8).astype('uint8')*255,np.ones((15,15))),iv,(W,H))>250)
S=np.stack(S);MM=np.stack(MM);P=np.zeros_like(ref)
import warnings;warnings.simplefilter('ignore')
for y in range(0,H,60):
    s=S[:,y:y+60].astype('float32');s[~MM[:,y:y+60]]=np.nan;q=s[0].copy()
    for z in s[1:]:q=np.where(np.isnan(q),z,q)
    h=np.isnan(q);q[h]=0;P[y:y+60]=q
hole=((MM.sum(0)==0)&(scr>0)).astype('uint8');P=cv2.inpaint(P,cv2.dilate(hole,np.ones((3,3))),5,cv2.INPAINT_TELEA) if hole.any() else P
cv2.imwrite('/tmp/r2/v/jplate.jpg',P)
sm=cv2.GaussianBlur(scr,(0,0),2.5)
def wt(t):
    w=0
    for a,b in((170,190),(205,219),(233,248)):
        w=max(w,min(1,max(0,(t-a)/4+1)) if t<a else min(1,max(0,(b-t)/4+1)) if t>b else 1)
    return w
from pymatting.foreground.estimate_foreground_ml import estimate_foreground_ml
for t in rng:
    w=wt(t)
    if w<=0 or not os.path.exists(f'/tmp/r2/jm/{t}.png'):continue
    M=A[t-170];p=cv2.warpAffine(P,M,(W,H)).astype('float32');s=cv2.warpAffine(sm,M,(W,H)).astype('float32')/255
    a=mt(t).astype('float64')/255
    fg=estimate_foreground_ml(J[t]/255.,a)*255
    c=fg*a[...,None]+p*(1-a[...,None]);s=(s*w)[...,None]
    J[t]=(J[t]*(1-s)+c*s).clip(0,255).astype('uint8')
L=[170,174,180,186,190,193,202,205,210,216,220,224,230,235,241,247]
sheet('/tmp/r2/v/J.jpg',[J[i] for i in L],4,640,L);cv2.imwrite('/tmp/r2/v/j210.jpg',J[210])
if len(sys.argv)<2:save('J',J)
