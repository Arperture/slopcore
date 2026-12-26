from lib import *
import glob,sys
D=load('D');Z=load('D',0,135) if 0 else [f.copy() for f in D[:135]]
cut=129
R=glob.glob('/tmp/r2/rife/**/rife-ncnn-vulkan',recursive=True)[0];d='/tmp/r2/t/di';o='/tmp/r2/t/do'
CW=1056
if not os.path.exists(o) or len(os.listdir(o))<129:
    os.system(f'rm -rf {d} {o};mkdir -p {d} {o}')
    for k,i in enumerate(range(62,127)):cv2.imwrite(f'{d}/{k:08d}.png',Z[i][:,:CW])
    os.system(f'{R} -i {d} -o {o} -m {os.path.dirname(R)}/rife-v4.6 -g -1 -n 130 -j 1:3:1 >/dev/null 2>&1')
S=[cv2.imread(p) for p in sorted(glob.glob(o+'/*'))];print(len(S))
sf=cv2.SIFT_create(4000);g6=lambda f:cv2.cvtColor(f,6)
bm=np.zeros((H,W),'uint8');bm[60:560,500:1000]=255   # painted background right of the couple
K={i:sf.detectAndCompute(g6(Z[i]),bm) for i in range(0,cut)}
def aff(a,b):
    ka,da=K[a];kb,db=K[b];m=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.75*y.distance]
    M,i=cv2.estimateAffinePartial2D(np.float32([ka[x.queryIdx].pt for x in m]),np.float32([kb[x.trainIdx].pt for x in m]),method=cv2.RANSAC,ransacReprojThreshold=2);return np.vstack([M,[0,0,1]]),int(i.sum())
ref=94;A=[]
for t in range(cut):
    M,n=aff(t,ref);A.append(M);(t%20==0)and print(t,n,np.round(M[:2],3).ravel())
A=np.array(A);k=np.ones(7)/7;Ap=np.pad(A,((3,3),(0,0),(0,0)),mode='reflect',reflect_type='odd');A=np.array([(Ap[i:i+7]*k[:,None,None]).sum(0) for i in range(cut)])
def white(f):
    h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);b=((h[...,1]<46)&(h[...,2]>150)).astype('uint8');b[:560]=0;b[:,:300]=0;b[:,960:]=0
    b=cv2.morphologyEx(b,cv2.MORPH_OPEN,np.ones((5,5)));n,l,st,ce=cv2.connectedComponentsWithStats(b);return np.isin(l,[j for j in range(1,n) if st[j,2]>240]).astype('uint8')
wr=white(Z[ref]);cv2.imwrite('/tmp/r2/v/wr.png',wr*255)
sm_=lambda m:cv2.GaussianBlur(cv2.resize(m.astype('float32'),(960,540),interpolation=cv2.INTER_AREA),(0,0),2)[280:,140:470]
B_={};off=np.float32([[1,0,280],[0,1,560],[0,0,1]]);S2=np.diag([2.,2,1]);tr=sm_(wr)
for rng_ in(range(ref,-1,-1),range(ref+1,cut)):
    M=np.eye(2,3,dtype='float32')
    for t in rng_:
        e,M=cv2.findTransformECC(tr,sm_(white(Z[t])),M,cv2.MOTION_EUCLIDEAN if 0 else cv2.MOTION_AFFINE,(3,60,1e-5),None,3)
        X=off@S2@np.vstack([M,[0,0,1]])@np.linalg.inv(S2)@np.linalg.inv(off);B_[t]=np.linalg.inv(X)   # t -> ref
        (t%20==0) and print('bench',t,round(e,3),np.round(X[:2],3).ravel())
B_=np.array([B_[t] for t in range(cut)]);Bp=np.pad(B_,((3,3),(0,0),(0,0)),mode='reflect',reflect_type='odd');B_=np.array([(Bp[i:i+7]*k[:,None,None]).sum(0) for i in range(cut)])
# focus: blur that makes the sharp frames match each original frame
sig=[]
for t in range(cut):
    y=g6(Z[t]).astype('float32')[150:520,560:900];b=(None,1e9)
    r=cv2.warpAffine(g6(Z[ref]),(np.linalg.inv(A[t]))[:2],(W,H)).astype('float32')
    for s in np.arange(0,7,.4):
        q=(cv2.GaussianBlur(r,(0,0),s) if s else r)[150:520,560:900];e=float(((q-q.mean()-(y-y.mean()))**2).mean())
        if e<b[1]:b=(s,e)
    sig.append(b[0])
sig=cv2.GaussianBlur(np.float32(sig)[None],(0,0),3)[0];print('blur',np.round(sig[::10],1))
yy,xx=np.mgrid[:H,:W].astype('float32');reg=np.clip((930-xx)/70,0,1)
out=list(D);wr_=cv2.morphologyEx(wr,cv2.MORPH_CLOSE,np.ones((9,9)));wb=ease((xx-215)/115)*ease((yy-490)/90)
for t in range(cut):
    s=62+t*.5;i0=int(s);w=s-i0;As=A[min(i0,cut-1)]*(1-w)+A[min(i0+1,cut-1)]*w
    c=np.zeros((H,W,3),'uint8');c[:,:CW]=S[t]
    Bs=B_[min(i0,cut-1)]*(1-w)+B_[min(i0+1,cut-1)]*w;P1=np.linalg.inv(As)@A[t];P2=np.linalg.inv(Bs)@B_[t]
    mp=[P1[j,0]*xx+P1[j,1]*yy+P1[j,2] for j in(0,1)];mq=[P2[j,0]*xx+P2[j,1]*yy+P2[j,2] for j in(0,1)]
    mx,my=[(p*(1-wb)+q*wb).astype('float32') for p,q in zip(mp,mq)];c=cv2.remap(c,mx,my,1,borderMode=cv2.BORDER_REPLICATE)
    if sig[t]>.3:c=cv2.GaussianBlur(c,(0,0),float(sig[t]))
    f=Z[t];b=cv2.warpAffine(cv2.GaussianBlur(cv2.dilate(wr_,np.ones((3,3))).astype('float32'),(0,0),1),np.linalg.inv(B_[t])[:2],(W,H))
    m=(reg*(1-b))[...,None];out[t]=(f*(1-m)+c*m).clip(0,255).astype('uint8')
L=[0,8,16,24,32,40,50,60,70,80,90,100,108,116,124,128];sheet('/tmp/r2/v/D.jpg',[out[i] for i in L],4,640,L)
cv2.imwrite('/tmp/r2/v/d10.jpg',np.vstack([out[10][:,:1300],out[60][:,:1300]]))
save('D',out)
