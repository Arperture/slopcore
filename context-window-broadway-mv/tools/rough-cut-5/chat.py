# The ending, step 2: put the animated chat window (chat/chat.html) on the laptop screen in both shots.
# First: node chat/shoot.mjs /tmp/r2/chat/wide .5 <t...>  and  /tmp/r2/chat/near 2 <t...>  (t = (frame - cut) / 24)
from lib import *
Z=np.load('/tmp/r2/new/Pbase.npz');z=int(Z['z']);F=load('/tmp/r2/new/Pbase.mp4');F=F[:345];n=len(F)   # the cut uses 345 frames
near=np.float32([(440,256),(1475.5,257),(1482.5,902.5),(432.5,903.5)])           # screen corners in the reference frame
wide=np.float32([(1011.2,609.5),(1209.7,598.7),(1217.3,726.2),(1019.2,741.2)]);r=150    # and in the wide shot, frame 150
quad=lambda w,h:np.float32([(0,0),(w,0),(w,h),(0,h)])
lut=(255*(np.arange(256)/255)**(1/2.2)).astype('uint8')
# wide shot: follow the laptop back from frame 150 (small patch, full perspective)
P={r:wide};x0,y0,x1,y1=970,570,1290,830;g=lambda i:cv2.GaussianBlur(cv2.LUT(cv2.cvtColor(F[i],6),lut),(0,0),1.2)
lid=(wide.mean(0)+(wide-wide.mean(0))*np.float32((1.13,1.2))-(x0,y0)).astype('float32');ref=g(r)[y0:y1,x0:x1];T=np.float32([[1,0,-x0],[0,1,-y0],[0,0,1]]);cc=[]
for rng in(range(r-1,-1,-1),range(r+1,z)):
    M=np.linalg.inv(T).astype('float32')
    for i in rng:
        # M maps a patch pixel to a pixel of frame i; only the lid is matched, because the room behind it slides
        k=np.zeros((H,W),'uint8');cv2.fillConvexPoly(k,np.int32(cv2.perspectiveTransform(lid[None],M)[0]),255)
        e,M=cv2.findTransformECC(ref,g(i),M,cv2.MOTION_HOMOGRAPHY,(3,80,1e-6),k,3);cc.append((i,e));P[i]=cv2.perspectiveTransform((wide-(x0,y0)).astype('float32')[None],M)[0]
print('worst match',min(cc,key=lambda c:c[1]),'corners at 0',P[0].round(1).tolist())
# smooth the corner paths a little so the picture does not shiver
A=np.stack([P[i] for i in range(z)]);k=cv2.getGaussianKernel(9,1.8)[:,0];Ap=np.concatenate([2*A[:1]-A[4:0:-1],A,2*A[-1:]-A[-2:-6:-1]])
S=np.stack([(Ap[i:i+9]*k[:,None,None]).sum(0) for i in range(z)]);print('jitter removed, px',np.abs(S-A).max().round(2))
yy,xx=np.mgrid[0:H:4,0:W:4];rg=np.random.default_rng(3)
for i in range(n):
    if i<z:
        im=cv2.imread(f'/tmp/r2/chat/wide/{i:04d}.png');q=np.float32(S[i]);s=max(np.hypot(*(q[1]-q[0]))*1.3/im.shape[1],.1)
        im=cv2.resize(im,None,fx=s,fy=s,interpolation=cv2.INTER_AREA)
    else:
        im=cv2.imread(f'/tmp/r2/chat/near/{i-z:04d}.png');q=cv2.transform(near[None],cv2.invertAffineTransform(Z[f'm{i}']*np.float32([[1,1,2],[1,1,2]])))[0].astype('float32')
    h,w=im.shape[:2];M=cv2.getPerspectiveTransform(quad(w,h),q);u=cv2.warpPerspective(im,M,(W,H),flags=cv2.INTER_LINEAR if i<z else cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE)
    m=np.zeros((H,W),'uint8');cv2.fillConvexPoly(m,np.int32((q*16).round()),255,cv2.LINE_AA,4);m=cv2.GaussianBlur(m,(0,0),.7)
    X0,Y0=np.maximum(q.min(0).astype(int)-90,0);X1,Y1=q.max(0).astype(int)+90;sl=np.s_[Y0:Y1,X0:X1]
    f=F[i][sl].astype('float32');a=m[sl][...,None]/255.;v=u[sl]*.86*np.float32((1.03,1,.97))
    soft=cv2.resize(cv2.GaussianBlur(cv2.resize(f,None,fx=.125,fy=.125,interpolation=cv2.INTER_AREA),(0,0),12),(f.shape[1],f.shape[0]))
    v+=soft*.12+rg.normal(0,1.3,v.shape[:2])[...,None]                                 # the room's faint reflection, and film grain
    lit=cv2.resize(cv2.GaussianBlur(cv2.resize(v*a,None,fx=.25,fy=.25,interpolation=cv2.INTER_AREA),(0,0),7),(f.shape[1],f.shape[0]))
    F[i][sl]=(f*(1-a)+v*a+lit*.07).clip(0,255).astype('uint8')
L=[2,40,90,140,z-1,z+18,z+50,z+78,z+104,z+125,z+150,n-1];sheet('/tmp/r2/v/chat.jpg',[F[i] for i in L],3,800,L)
for i in(z+18,n-10):cv2.imwrite(f'/tmp/r2/v/c{i}.png',F[i])
cv2.imwrite('/tmp/r2/v/cw.png',np.hstack([cv2.resize(F[i][Y:Y+260,X:X+340],(1020,780),interpolation=2) for i,X,Y in[(j,int(S[j][0][0])-60,int(S[j][0][1])-60) for j in(1,12,20,60,100,130)]]))
save('P6',F)
