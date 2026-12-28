# Claudia sings "keep you in the chat" on the phone (1:17.0-1:21.9). The crane shot's own phone picture is a still, so a clip of her singing the line
# between the glass walls is laid over it, frame by frame, with the homographies of track_phone.py.
# Usage: phone.py RISE_LOSSLESS.mp4 (rise.py with CRF=0) SINGING.mp4 LAST_FRAME_OF_13.png Hs.npy OUT_14.mp4 [frame,frame,... STILLS_DIR]
# The singing clip starts at 1:16.75 of the song, so its frame 6 belongs to the first frame here. Its very first frames, mouth still closed as in
# the shot before, are used at the start and run a little fast until they have caught up (before she sings).
import cv2,numpy as np,subprocess as sp,sys
W,H=1920,1080;N=118;OUT=12                                  # N frames of singing, the last OUT of them melting back into the shot's own picture
def rd(f,n):
    p=sp.Popen(['ffmpeg','-v','error','-i',f,'-an','-vf',f'scale={W}:{H}:in_color_matrix=bt709:flags=area','-frames:v',str(n),'-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
    while len(b:=p.stdout.read(W*H*3))==W*H*3:yield np.frombuffer(b,np.uint8).reshape(H,W,3)
L=cv2.cvtColor(cv2.resize(cv2.imread(sys.argv[3]),(W,H),interpolation=cv2.INTER_AREA),cv2.COLOR_BGR2RGB)
C=list(rd(sys.argv[2],124))
# singing clip -> last frame of 13: position (from the set, which does not move) and colour
b=lambda a,s:cv2.GaussianBlur(cv2.cvtColor(a,cv2.COLOR_RGB2GRAY),(0,0),s).astype(np.float32);Q=np.eye(3,dtype=np.float32)
for s in(4,2,1):Q=cv2.findTransformECC(b(L,s),b(C[0],s),Q,cv2.MOTION_HOMOGRAPHY,(3,150,1e-6),None,1)[1]
al=lambda f:cv2.warpPerspective(f,Q,(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE)
v=lambda a:cv2.GaussianBlur(a,(0,0),4).reshape(-1,3)[::97].astype(float);a,c=v(al(C[0])),v(L)
lut=np.stack([np.polyval(np.polyfit(a[:,j],c[:,j],1),np.arange(256.)) for j in range(3)],1).clip(0,255).round().astype(np.uint8)[None]
print('clip to shot',Q.round(3).tolist())
C=[cv2.LUT(al(f),lut) for f in C]
def figure(f):
    # her dress above the belt, arms and hands by colour, her dark hair by an ellipse
    h=cv2.cvtColor(cv2.GaussianBlur(f,(0,0),2),cv2.COLOR_RGB2HSV);m=((h[...,0]<34)&(h[...,1]>60)&(h[...,2]>70)).astype(np.uint8)
    m[760:]=0;m[:,:380]=0;m[:,1530:]=0;m[:300]=0;cv2.ellipse(m,(958,262),(150,165),0,0,360,1,-1);return cv2.dilate(m,np.ones((3,3),np.uint8),iterations=7)
still=figure(L)
# the render slowly lifts her arms, so they are only taken from the singing clip at the start; then it is her head, neck and chest alone
yy,xx=np.mgrid[:H,:W].astype(np.float32);fade=lambda a,lo,hi:np.clip((hi-a)/(hi-lo),0,1)
bust=np.maximum(fade(np.hypot((xx-958)/150,(yy-262)/165),.88,1.),fade(np.abs(xx-958),75,120)*fade(yy,440,540)*(yy>262)).astype(np.float32)
def mask(f,i):
    m=cv2.GaussianBlur(np.maximum(still,figure(f)).astype(np.float32),(0,0),5);m[620:]*=np.clip((740-np.arange(620,H))/110,0,1)[:,None];a=float(np.clip((30-i)/16,0,1));return np.maximum(bust,m*a*a*(3-2*a))
# tracked phone picture, then her own upper body found again in every frame (the render lets her slide a little against the set as she shrinks),
# eased over time (corners, not matrices)
Hs=np.load(sys.argv[4])[:N];box=np.float32([[[400,60],[1510,60],[1510,760],[400,760]]]);F=list(rd(sys.argv[1],N));P=[];A=np.eye(2,3,dtype=np.float32)
half=np.diag([.5,.5,1.]);lg=cv2.cvtColor(cv2.warpPerspective(L,half,(W//2,H//2),flags=cv2.INTER_AREA),cv2.COLOR_RGB2GRAY).astype(np.float32);fm=((np.hypot((xx-958)/170,(yy-250)/185)<1)|((np.abs(xx-958)<190)&(yy>400)&(yy<700))).astype(np.uint8)[::2,::2].copy()
for i in range(N):
    k=np.linalg.norm(np.diff(cv2.perspectiveTransform(box,Hs[i].astype(np.float32))[0][:2],axis=0))/1110
    fg=cv2.cvtColor(cv2.warpPerspective(F[i],half@np.linalg.inv(Hs[i]),(W//2,H//2),flags=cv2.INTER_LINEAR),cv2.COLOR_RGB2GRAY).astype(np.float32)
    for x in(3,1):
        r=max(1.,.35/k)*x;B=lambda q:cv2.GaussianBlur(q,(0,0),r)
        A=cv2.findTransformECC(B(lg),B(fg),A,cv2.MOTION_AFFINE,(3,60,1e-5),fm,1)[1]
    P.append(cv2.perspectiveTransform(cv2.transform(box/2,A)*2,Hs[i].astype(np.float32))[0])
P=np.array(P);S=P.copy()
for i in range(1,N):
    p,q=max(0,i-4),min(N,i+5);x=np.arange(p,q)-i;S[i]=np.polyfit(x,P[p:q].reshape(q-p,8),2)[2].reshape(4,2)
print('tracking eased by px',np.abs(S-P).mean().round(3),np.abs(S-P).max().round(2),'last correction',A.round(3).tolist())
def at(i):return i+6 if i>=10 else 0.4+i*1.56                 # which frame of the singing clip
state=None
def lay(i,f):
    global state
    M=cv2.getPerspectiveTransform(box[0],S[i]);k=np.linalg.norm(S[i][1]-S[i][0])/1110;t=at(i);j=int(t);u=t-j;j2=min(j+1,123)
    n=C[min(int(round(t)),123)]
    x0,y0=np.maximum(np.floor(S[i].min(0)).astype(int)-12,0);x1,y1=np.minimum(np.ceil(S[i].max(0)).astype(int)+12,[W,H]);w,h=x1-x0,y1-y0;z=1 if k>.8 else 2 if k>.35 else 4
    T=np.array([[z,0,-x0*z+(z-1)/2],[0,z,-y0*z+(z-1)/2],[0,0,1.]])@M;pre=max(.45/(k*z)-.3,0)
    def put(a):
        if pre>.2:a=cv2.GaussianBlur(a,(0,0),pre)
        a=cv2.warpPerspective(a,T,(w*z,h*z),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE);return (cv2.resize(a,(w,h),interpolation=cv2.INTER_AREA) if z>1 else a).astype(np.float32)
    m=put(mask(n,i));d=f[y0:y1,x0:x1].astype(np.float32);l=put(L);p=put(n)
    # the shot's own picture is the same still: read its softness and colour from there and give them to the singing frame
    r=(m>.5);r=r if r.sum()>40 else m>.3;best=min((np.abs((cv2.GaussianBlur(l,(0,0),s) if s else l)[r]-d[r]).mean(),s) for s in(0,.3,.45,.6,.75))[1]
    lb=cv2.GaussianBlur(l,(0,0),2+best);db=cv2.GaussianBlur(d,(0,0),2);g=np.array([np.polyfit(lb[...,c][r],db[...,c][r],1) for c in range(3)])
    new=np.r_[best,g.ravel()];state=new if state is None else .75*state+.25*new
    if state[0]>.15:p=cv2.GaussianBlur(p,(0,0),state[0])
    g=state[1:].reshape(3,2);p=p*g[:,0]+g[:,1]*np.clip(p.mean(2,keepdims=True)/70,0,1);k0=np.clip(1-p.max(2,keepdims=True)/34,0,1);b0=d.max(2)<22;k0=k0*cv2.GaussianBlur(b0.astype(np.float32),(0,0),2)[...,None];p=p+(d-p)*k0*k0*(3-2*k0);o=np.clip((N-i)/OUT,0,1);q=f.copy();q[y0:y1,x0:x1]=np.clip(d+(p-d)*(m*o)[...,None],0,255).round();return q
if len(sys.argv)>6:
    want=set(map(int,sys.argv[6].split(',')))
    for i,f in enumerate(rd(sys.argv[1],max(want)+1)):
        q=lay(i,f)
        if i in want:
            c=S[i].mean(0);r=max(60,np.linalg.norm(S[i][1]-S[i][0])*.62);x0,x1=int(max(c[0]-r,0)),int(min(c[0]+r,W));y0,y1=int(max(c[1]-r*.75,0)),int(min(c[1]+r*.75,H))
            s=[cv2.resize(a[y0:y1,x0:x1],(640,480),interpolation=cv2.INTER_CUBIC) for a in(f,q)];cv2.imwrite(f'{sys.argv[7]}/p{i:03d}.jpg',cv2.cvtColor(np.hstack(s),cv2.COLOR_RGB2BGR))
    print('softness, colour',state.round(2));sys.exit()
e=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','-','-an','-c:v','libx264','-crf','14','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',sys.argv[5]],stdin=sp.PIPE)
for n,f in enumerate(rd(sys.argv[1],432)):e.stdin.write((lay(n,f) if n<N else f).tobytes())
e.stdin.close();assert e.wait()==0 and n==431,n
