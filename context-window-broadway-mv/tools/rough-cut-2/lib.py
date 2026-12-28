import cv2,os,numpy as np,subprocess as sp
W,H=1920,1080;V='/tmp/w/v3/'
def src(c):
    for p in (f'/tmp/r2/new/{c}.mp4',V+f'fx/{c}.mp4',V+f'out/{c}.mp4'):
        if os.path.exists(p):return p
def load(p,a=0,b=None,w=W,h=H):
    if '/' not in p:p=next(x for x in(V+f'fx/{p}.mp4',V+f'out/{p}.mp4') if os.path.exists(x))
    vf=(f"select='between(n,{a},{(b or 99999)-1})',"if a or b else'')+f'scale={w}:{h}:in_color_matrix=bt709:flags=area'
    r=sp.run(['ffmpeg','-v','error','-i',p,'-vf',vf,'-fps_mode','passthrough','-pix_fmt','bgr24','-f','rawvideo','-'],stdout=sp.PIPE).stdout
    return list(np.frombuffer(r,'uint8').reshape(-1,h,w,3).copy())
def save(c,F):
    p=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-crf','12','-preset','fast','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'/tmp/r2/new/{c}.mp4'],stdin=sp.PIPE)
    for f in F:p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
def sheet(o,fr,cols,w,lab=None):
    T=[]
    for i,f in enumerate(fr):
        f=cv2.resize(f,(w,f.shape[0]*w//f.shape[1]),interpolation=cv2.INTER_AREA);s=str(lab[i] if lab else i)
        cv2.putText(f,s,(6,22),0,.7,(0,0,0),4);cv2.putText(f,s,(6,22),0,.7,(255,)*3,1);T.append(f)
    while len(T)%cols:T.append(T[0]*0)
    cv2.imwrite(o,np.vstack([np.hstack(T[i:i+cols]) for i in range(0,len(T),cols)]),[1,87])
def ease(x):x=np.clip(x,0,1);return x*x*(3-2*x)
class Sparks:
    # drifting coloured sparks; add(t,x,y,n) then draw(img,t)
    def __init__(s,seed=1):s.r=np.random.default_rng(seed);s.p=[]
    def add(s,t,x,y,n,spread=20,vx=0,vy=0,sv=2,life=20,cols=((180,215,255),(200,170,255),(230,240,160)),size=2.2):
        r=s.r
        for _ in range(n):s.p.append((t,x+r.normal()*spread,y+r.normal()*spread,vx+r.normal()*sv,vy+r.normal()*sv,life*r.uniform(.5,1.4),cols[r.integers(len(cols))],size*r.uniform(.5,1.5),r.uniform(0,6)))
    def draw(s,f,t,g=.05,k=1.):
        a=np.zeros((H,W,3),'float32')
        for t0,x,y,vx,vy,l,c,z,ph in s.p:
            u=t-t0
            if u<0 or u>l:continue
            q=(1-u/l)*(.7+.3*np.sin(u*1.3+ph))*min(1,(u+1)/3)
            px,py=x+vx*u,y+vy*u+g*u*u
            if 0<=px<W and 0<=py<H:cv2.circle(a,(int(px*16),int(py*16)),int(z*16),[v*q for v in c],-1,cv2.LINE_AA,4)
        s_=cv2.resize(a,(W//4,H//4),interpolation=cv2.INTER_AREA);gl=cv2.resize(cv2.GaussianBlur(s_,(0,0),3),(W,H))*2.2
        return 255-(255-f.astype('float32'))*(1-np.clip((a+gl)*k/255,0,1))
