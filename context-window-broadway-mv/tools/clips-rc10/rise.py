# The remade park rise (1:17, Seedance 2.6 Flash, 1080p). The render lets Claudia's eyes slip as she shrinks on the phone (from about its frame 7),
# so her head from the last frame of the shot before is laid over it, following the picture, until she is too small to tell.
# It also opens a little squeezed and paler than that frame, so its first second is eased from an exact match into its own framing and colour.
# Usage: rise.py RENDER LAST_FRAME.png OUT_14 OUT_PARK   OUT_14 = 432 frames (to 1:35.0), OUT_PARK = the 96 after it, for tools/transition/digital.py
# The render's first frame repeats the end of the shot before, so it is left out.
# CRF=0 in the environment writes lossless copies, to work on further (see tools/clips-rc12/phone.py)
import cv2,numpy as np,os,subprocess as sp,sys
W,H=1920,1080;SPAN=66;X,Y,CW,CH=700,60,540,430
L=cv2.cvtColor(cv2.resize(cv2.imread(sys.argv[2]),(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB);S=L[Y:Y+CH,X:X+CW]
yy,xx=np.mgrid[:CH,:CW].astype(np.float32);r=np.hypot((xx+X-962)/142,(yy+Y-258)/150);M=np.clip((1.06-r)/.16,0,1);M=M*M*(3-2*M)
g=lambda a:cv2.GaussianBlur(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY),(0,0),1).astype(np.float32)
def track(F):
    # start picture -> frame, one affine each, found from the one before
    A=np.float32([[1,0,X],[0,1,Y]]);out=[]
    for f in F:
        s=np.hypot(A[0,0],A[1,0]);sh=(max(24,round(CW*s*1.0)),max(20,round(CH*s*1.0)));k=(sh[0]/CW,sh[1]/CH)       # template at the size it has in the frame
        t=g(cv2.resize(S,sh,interpolation=cv2.INTER_AREA));B=A.copy();B[:,0]/=k[0];B[:,1]/=k[1]
        for lv in (3.,1.):
            _,B=cv2.findTransformECC(cv2.GaussianBlur(t,(0,0),lv),cv2.GaussianBlur(g(f),(0,0),lv),B.astype(np.float32),cv2.MOTION_AFFINE,(3,120,1e-6),None,1)
        A=B.copy();A[:,0]*=k[0];A[:,1]*=k[1];out.append(A)
    P=np.array([a.ravel() for a in out]);n=len(P);Q=P.copy()
    for i in range(1,n):                                       # ease out the tracking jitter
        a,b=max(0,i-3),min(n,i+4);x=np.arange(a,b)-i;Q[i]=np.polyfit(x,P[a:b],2)[2]
    print('scale',P[::8,0].round(3),'jitter px',np.abs(Q-P)[:,[2,5]].mean().round(3));return Q.reshape(-1,2,3)
def match(F,n=26):
    b=lambda a,s:cv2.GaussianBlur(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY),(0,0),s).astype(np.float32);Q=np.eye(3,dtype=np.float32);A=Q[:2].copy()
    for s in(6,3,1):A=cv2.findTransformECC(b(L,s),b(F[0],s),A,cv2.MOTION_AFFINE,(3,150,1e-6),None,1)[1]
    Q[:2]=A;Q=cv2.findTransformECC(b(L,2),b(F[0],2),Q,cv2.MOTION_HOMOGRAPHY,(3,150,1e-6),None,1)[1];w=lambda f,k:cv2.warpPerspective(f,np.eye(3)+(Q-np.eye(3))*k,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
    v=lambda a:cv2.GaussianBlur(a,(0,0),4).reshape(-1,3)[::97].astype(float);a,c=v(w(F[0],1)),v(L);C=[np.polyfit(a[:,j],c[:,j],1) for j in range(3)];x=np.arange(256.)
    for i in range(n):
        k=1-i/n;k=k*k*(3-2*k);lut=np.stack([x+(np.polyval(C[j],x)-x)*k for j in range(3)],1).clip(0,255).round().astype(np.uint8);F[i]=cv2.LUT(w(F[i],k),lut[None])
def lay(f,A,prev,o):
    s=A[0,0];z=3 if s>.5 else 6;c=A@np.array([[0,CW],[0,CH],[1,1.]]);x0,y0=np.floor(c.min(1)).astype(int)-4;x1,y1=np.ceil(c.max(1)).astype(int)+4;w,h=x1-x0,y1-y0
    B=A.copy();B[:,2]-=[x0,y0];B=B*z;B[:,2]+=(z-1)/2
    up=cv2.warpAffine(S,B,(w*z,h*z),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);m=cv2.warpAffine(M.astype(np.float32),B,(w*z,h*z))
    p=cv2.resize(up,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32);m=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA)[...,None]
    d=f[y0:y1,x0:x1].astype(np.float32);gain=(d*m).sum((0,1))/(p*m).sum((0,1));gain=gain if prev is None else .8*prev+.2*gain
    k=(m[...,0]>.03)&(m[...,0]<.6)&(d.max(2)<40);bg=np.median(d[k],0) if k.sum()>20 else 0;pg=p*gain;pg=pg+np.maximum(bg-np.median(pg[k],0),0)*np.clip(1-pg/90,0,1) if k.sum()>20 else pg   # the black behind her is a little lighter in the shot
    q=f.copy();q[y0:y1,x0:x1]=np.clip(d+(pg-d)*m*o,0,255).round().astype(np.uint8);return q,gain
def rd():
    p=sp.Popen(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=in_color_matrix=bt709','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
    while len(b:=p.stdout.read(W*H*3))==W*H*3:yield np.frombuffer(b,np.uint8).reshape(H,W,3)
def enc(f):return sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','-','-an','-c:v','libx264','-crf',os.environ.get('CRF','14'),'-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',f],stdin=sp.PIPE)
R=rd();next(R);head=[next(R) for _ in range(SPAN)];match(head);T=track(head);gain=None;e=[enc(sys.argv[3]),enc(sys.argv[4])];n=0
for i,f in enumerate(head):
    head[i],gain=lay(f,T[i],gain,float(np.clip((SPAN-i)/14,0,1)))
import itertools
for f in itertools.chain(head,R):
    if n<528:e[n>=432].stdin.write(f.tobytes())
    n+=1
for p in e:p.stdin.close();assert p.wait()==0
assert n==528,n
