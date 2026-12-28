# The park breaks up digitally to black as the camera rises, then the bar stage builds itself out of the black (Drew, rough cut 6 note, 1:35-1:45).
# Usage: digital.py PARK STAGE OUT [--only f,f,..]   PARK = frames 2280.. of the cut (1:35.0), STAGE = Claudia's shot starting at frame 2354 (1:38.08)
# All times are frame numbers of the finished video.
import cv2,numpy as np,subprocess as sp,sys
from concurrent.futures import ThreadPoolExecutor
W,H=1920,1080;A,BLACK,STAGE=2280,2350,2354
def rd(f,n):
    r=sp.run(['ffmpeg','-v','error','-i',f,'-frames:v',str(n),'-vf','fps=24,scale=1920:1080:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE,check=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
P=rd(sys.argv[1],BLACK-A);S=rd(sys.argv[2],400);END=STAGE+len(S)
only=[int(x) for x in sys.argv[5].split(',')] if len(sys.argv)>5 else None
gr=lambda f:cv2.cvtColor(f,cv2.COLOR_RGB2GRAY)
sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1))
WHITE=np.array([226,240,246],np.float32);SPARK=np.array([[255,190,225],[170,255,205],[165,225,255],[255,236,170],[226,240,246]],np.uint8)   # the colours of the light in the piano scene
rng=np.random.default_rng(7)

# --- the ground is flat, so one homography per frame pins the tiles to it while the camera climbs
def track():
    orb=cv2.ORB_create(3000,fastThreshold=5);C=cv2.createCLAHE(4,(8,8));k=[orb.detectAndCompute(C.apply(gr(p)),None) for p in P];M=[np.eye(3)];bf=cv2.BFMatcher(cv2.NORM_HAMMING,crossCheck=True)
    for i in range(1,len(P)):
        m=bf.match(k[i][1],k[i-1][1]);a=np.float32([k[i][0][q.queryIdx].pt for q in m]);b=np.float32([k[i-1][0][q.trainIdx].pt for q in m])
        h,_=cv2.findHomography(a,b,cv2.RANSAC,1.5);M.append(M[-1]@h)
    return M
Hm=track()
CELL=.034;YH=-1150.;MAN=np.array([930,555.])   # the man in the first frame (960,600 in the rise used up to rough cut 9)
def ground(x,y):                                        # first-frame pixel -> position on the ground, in tiles
    d=(y-YH)/2000;return (x-960)/2000/d/CELL,-1/d/CELL
gu0,gv0=ground(*MAN)
N=512;noise=rng.random((N,N)).astype(np.float32);pick=rng.integers(0,5,(N,N))
yy,xx=np.mgrid[:H,:W].astype(np.float32)
def park(i):
    f=P[i];t=A+i;M=Hm[i];w=M[2,0]*xx+M[2,1]*yy+M[2,2];X=(M[0,0]*xx+M[0,1]*yy+M[0,2])/w;Y=(M[1,0]*xx+M[1,1]*yy+M[1,2])/w
    u,v=ground(X,np.maximum(Y,YH+200));cu=np.floor(u).astype(int);cv=np.floor(v).astype(int);r=np.hypot(cu-gu0,cv-gv0);n=noise[cu%N,cv%N]
    # each tile starts to fail at its own time: the far edges first, the man on his bench last
    t0=A+4+52*np.clip(1-r/21,0,1)**.8+(n-.5)*15;age=(t-t0).astype(np.float32)
    e=cv2.dilate(cv2.Canny(cv2.GaussianBlur(gr(f),(0,0),1.2),14,34),np.ones((2,2),np.uint8)).astype(np.float32)/255
    fu,fv=u-cu,v-cv;g=((np.minimum(np.minimum(fu,1-fu),np.minimum(fv,1-fv)))<.035).astype(np.float32)
    # 0-5 frames: the tile slips sideways and flattens to one colour; 5-13: white wireframe; after that it lifts off as sparks
    slip=np.where((age>0)&(age<6),((n*37%1)-.5)*70,0).astype(np.float32);pic=cv2.remap(f,xx+slip,yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    q=cv2.resize(cv2.resize(f,(W//40,H//40),interpolation=cv2.INTER_AREA),(W,H),interpolation=cv2.INTER_NEAREST).astype(np.float32)
    k=sm(1,5,age)[...,None];pic=pic*(1-k)+q*1.25*k;pic*=(1-sm(4,8,age))[...,None]
    line=np.maximum(e*.95,g*.42)*sm(1,6,age)*(1-sm(11,17,age));flash=np.exp(-((age-5)/1.4)**2)*.13
    out=pic+WHITE*(line+flash)[...,None]
    return np.clip(out,0,255).astype(np.uint8)
# sparks: every tile throws a few, they rise and drift with the camera and go out
su,sv=np.meshgrid(np.arange(-46,47),np.arange(-46,47));su=(su+int(gu0)).ravel();sv=(sv+int(gv0)).ravel()
def tile_time(cu,cv):return A+4+52*np.clip(1-np.hypot(cu-gu0,cv-gv0)/21,0,1)**.8+(noise[cu%N,cv%N]-.5)*15
def park_sparks(img,t):
    i=min(t-A,len(Hm)-1);inv=np.linalg.inv(Hm[i])
    for c in range(3):
        a=t-tile_time(su,sv)-8-c*2.5;ok=(a>0)&(a<20);cu,cv,a=su[ok],sv[ok],a[ok]
        n1=noise[(cu+91*c)%N,(cv+17)%N];n2=noise[(cu+5)%N,(cv+53*c+9)%N];gu,gv=cu+n1,cv+n2;d=-1/(gv*CELL);X=gu*CELL*d*2000+960;Y=d*2000+YH
        p=inv@np.stack([X,Y,np.ones_like(X)]);x=p[0]/p[2]+(n2-.5)*2.2*a;y=p[1]/p[2]-(.5+2.6*n1)*a-.09*a*a;s=1.5+4.2*n2*(1-a/22);k=np.minimum(1,(20-a)/9)
        for X,Y,Z,K,q in zip(x,y,s,k,pick[cu%N,cv%N]):
            if -9<X<W+9 and -9<Y<H+9:cv2.rectangle(img,(int(X-Z),int(Y-Z)),(int(X+Z),int(Y+Z)),tuple(int(v*K) for v in SPARK[q]),-1)
    return img

# --- the stage: first light gathers into Claudia, then her outline, then her picture; the curtain and the room follow outward
B=40;gy,gx=np.mgrid[:H//B,:W//B]
def stage_setup(cx,cy):
    r=np.hypot((gx+.5)*B-cx,((gy+.5)*B-cy)*.62)/1000;n=noise[:H//B,:W//B]
    return STAGE+5+34*np.clip(r,0,1.25)**1.05+(n-.5)*9
def stage(i,T):
    f=S[i];t=STAGE+i
    if t>T.max()+14:return f
    a=cv2.resize((t-T).astype(np.float32),(W,H),interpolation=cv2.INTER_NEAREST);g0=gr(f);e=cv2.dilate(cv2.Canny(cv2.GaussianBlur(g0,(0,0),1.3),16,40),np.ones((2,2),np.uint8)).astype(np.float32)/255
    q=cv2.resize(cv2.resize(f,(W//B,H//B),interpolation=cv2.INTER_AREA),(W,H),interpolation=cv2.INTER_NEAREST).astype(np.float32)
    slip=np.where((a>4)&(a<8),((cv2.resize(noise[:H//B,:W//B],(W,H),interpolation=cv2.INTER_NEAREST)*37%1)-.5)*60,0).astype(np.float32);pic=cv2.remap(f,xx+slip,yy,cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT).astype(np.float32)
    k=sm(6,10,a)[...,None];body=(q*1.15*(1-k)+pic*k)*sm(3,7,a)[...,None]
    bx=((xx%B<1.5)|(yy%B<1.5)).astype(np.float32);line=np.maximum(e*.95,bx*.30)*sm(-6,0,a)*(1-sm(7,14,a))
    img=np.clip(body+WHITE*line[...,None],0,255).astype(np.uint8)
    for c in range(3):                                  # the sparks come back down and lock into place
        d=(T-1-c*2-t).ravel();ok=(d>0)&(d<18);d=d[ok];x0=((gx.ravel()[ok]+noise[c+60,gx.ravel()[ok]])*B);y0=((gy.ravel()[ok]+noise[c+80,gy.ravel()[ok]])*B);n=noise[c+100+gy.ravel()[ok],gx.ravel()[ok]]
        x=x0+(n-.5)*5*d;y=y0-(.6+2.4*n)*d-.1*d*d;s=1.5+4*n
        for X,Y,Z,D,m in zip(x,y,s,d,(n*997).astype(int)%5):
            K=min(1,(18-D)/8);cv2.rectangle(img,(int(X-Z),int(Y-Z)),(int(X+Z),int(Y+Z)),tuple(int(v*K) for v in SPARK[m]),-1)
    return img
T=stage_setup(*[float(v) for v in sys.argv[4].split(',')])
def frame(t):
    if t<BLACK:im=park(t-A)
    elif t<STAGE:im=np.zeros((H,W,3),np.uint8)
    else:im=stage(t-STAGE,T).copy()
    return park_sparks(im,t) if t<BLACK+16 else im
if only:
    for t in only:cv2.imwrite(f'{sys.argv[3]}/{t}.jpg',cv2.cvtColor(frame(t),cv2.COLOR_RGB2BGR))
    sys.exit()
e=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','-','-an','-c:v','libx264','-crf','14','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',sys.argv[3]],stdin=sp.PIPE)
with ThreadPoolExecutor(4) as ex:
    ts=list(range(A,END))
    for j in range(0,len(ts),8):
        for im in ex.map(frame,ts[j:j+8]):e.stdin.write(im.tobytes())
e.stdin.close();assert e.wait()==0
