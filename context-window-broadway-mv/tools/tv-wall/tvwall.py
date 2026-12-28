# Puts pictures on the television wall of act three, on the finished footage. Nothing is generated again.
# Each screen is found by its pale blue light, the wall is fitted as one flat grid, and a picture is laid into every screen
# only where that blue light shows, so Claudia, the dancers and the glare stay in front, and a set that goes dark takes its picture with it.
# Usage: tvwall.py CUT.mp4 OUT.mp4 START_FRAME FRAMES [tune=FRAME] [below=1] [back=1]
#        back: follow the wall from the last frame to the first, for the shot where it is still being built
#        tune: when the sets start tuning in.  below: rows under the lowest whole screen to fill too (close-ups, where no floor shows)
#        tvwall.py CUT.mp4 OUT_PREFIX --stills f,f,...
import cv2,numpy as np,subprocess as sp,sys,os
from concurrent.futures import ThreadPoolExecutor as TP
W,H=1920,1080;TW,TH=400,286
HERE=os.path.dirname(os.path.abspath(__file__))
def frames(f,s,n,w=W,h=H,vf=''):
    p=sp.Popen(['ffmpeg','-v','error','-ss',f'{max(0,(s-.25)/24):.5f}','-i',f,'-frames:v',str(n),'-vf',f'{vf}scale={w}:{h}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
    for _ in range(n):
        b=p.stdout.read(w*h*3)
        if len(b)<w*h*3:break
        yield np.frombuffer(b,np.uint8).reshape(h,w,3)
    p.stdout.close();p.wait()
# ---- the grid
GLASS=(.797,.735)  # the lit glass as a part of the step from set to set
def screens(im):
    s=im[::2,::2].astype(np.int16);m=((s[...,2]-s[...,0]>22)&(s[...,2]>95)).astype(np.uint8)
    m=cv2.morphologyEx(m,cv2.MORPH_OPEN,np.ones((5,5),np.uint8));n,_,st,_=cv2.connectedComponentsWithStats(m,connectivity=4);o=[]
    for x,y,w,h,a in st[1:]:
        if w>24 and a>.88*w*h and 1.2<w/h<1.6 and x>2 and y>2 and x+w<W//2-2 and y+h<H//2-2:o.append((2*x,2*y,2*w,2*h))
    o=np.float64(o).reshape(-1,4)
    if len(o):o=o[np.abs(o[:,2]/np.median(o[:,2])-1)<.12]
    return o
def fit(o,prev,k0=None):
    c=o[:,:2]+o[:,2:]/2
    if prev is None:
        px,py=np.median(o[:,2])/GLASS[0],np.median(o[:,3])/GLASS[1];s=c[np.abs(c-np.median(c,0)).sum(1).argmin()];g=np.round((c-s)/(px,py));g-=g.min(0)
    else:g=np.round(cv2.perspectiveTransform(c[None],np.linalg.inv(prev))[0])
    M=None
    for _ in range(3):
        if len(c)<9 or min(len(set(g[:,0])),len(set(g[:,1])))<3:  # few whole screens in view: a straight, upright grid
            if prev is not None and k0 is not None and min(len(set(g[:,0])),len(set(g[:,1])))<2:
                ax,ay=np.median(o[:,2])/k0[0],np.median(o[:,3])/k0[1];bx,by=np.median(c-g*(ax,ay),0);return np.float64([[ax,0,bx],[0,ay,by],[0,0,1]]),None
            if min(len(set(g[:,0])),len(set(g[:,1])))<2:return prev,None
            (ax,bx),(ay,by)=np.polyfit(g[:,0],c[:,0],1),np.polyfit(g[:,1],c[:,1],1);M=np.float64([[ax,0,bx],[0,ay,by],[0,0,1]])
        else:M,ok=cv2.findHomography(g,c,cv2.RANSAC,.03*np.median(o[:,2])+1.5)
        if M is None:return prev,None
        g=np.round(cv2.perspectiveTransform(c[None],np.linalg.inv(M))[0])
    # size of the lit glass, as a part of the grid step
    r=cv2.perspectiveTransform(np.concatenate([o[:,:2],o[:,:2]+o[:,2:]])[None],np.linalg.inv(M))[0];n=len(o);k=np.median(r[n:]-r[:n],0)
    return M,k
# ---- what the screens show
# Her memories: the park and the bar, from earlier in the video (start second, centre of the crop)
PARK=[(29.5,.37),(64,.50),(40.5,.53),(46.5,.50),(33,.44),(57,.51),(35.3,.50),(60.2,.47),(52,.55),(31,.40),(25.4,.42),(62.3,.50)]
BAR=[(103,.48),(111,.74),(117.8,.50),(106.3,.54),(120.4,.50),(113.1,.66),(100,.49),(108.7,.40),(116,.52),(112,.75),(104,.47),(119,.46)]
def pick(c,r):  # park and bar take turns, and the same memory never sits near itself
    n=((r%6)*4+(c%8)//2)*5%12;return n+12*((c+r)%2)
class Memories:
    N=40
    def __init__(s,cut):
        def one(q):
            z=.788;x=min(max(q[1]-z/2,0),1-z)
            return np.stack(list(frames(cut,round(q[0]*24),s.N,TW,TH,f'crop=iw*{z}:ih:iw*{x}:0,')))
        with TP(4) as e:s.c=list(e.map(one,PARK+BAR))
    def tile(s,c,r,f):
        k=pick(c,r);a=(f+c*5+r*3)%(2*s.N-2);a=a if a<s.N else 2*s.N-2-a
        x=255*(s.c[k][a]/255.)**(.72 if k<12 else .6)*1.12+10
        return np.clip(x*np.float32([.93,.98,1.1]),0,255).astype(np.uint8)
# ---- laying them in
def paint(im,M,k,src,f,rmax=99,tune=None):
    out=im.astype(np.float32);inv=np.linalg.inv(M);q=cv2.perspectiveTransform(np.float64([[[0,0],[W,0],[0,H],[W,H]]]),inv)[0];lo=np.floor(q.min(0));hi=np.ceil(q.max(0))
    k=k*1.03
    for r in range(int(lo[1]),min(int(hi[1]),rmax)+1):
        for c in range(int(lo[0]),int(hi[0])+1):
            g=np.float64([[c-k[0]/2,r-k[1]/2],[c+k[0]/2,r-k[1]/2],[c+k[0]/2,r+k[1]/2],[c-k[0]/2,r+k[1]/2]]);p=cv2.perspectiveTransform(g[None],M)[0]
            x0,y0=np.maximum(np.floor(p.min(0)-2),0).astype(int);x1,y1=np.minimum(np.ceil(p.max(0)+2),(W,H)).astype(int)
            if x1-x0<4 or y1-y0<4:continue
            a=out[y0:y1,x0:x1];d=a[...,2]-a[...,0];lit=d>18
            if lit.sum()<60:continue
            S=np.median(a[lit&(d>=np.percentile(d[lit],35))],0);e=S[2]-S[0]
            if e<20:continue
            m=np.clip((d-9)/(e*.74-9),0,1)*np.clip((a[...,2]/S[2]-.3)/.25,0,1);on=np.clip((S[2]-60)/110,0,1.12)
            T=cv2.getPerspectiveTransform(np.float32([[0,0],[TW,0],[TW,TH],[0,TH]]),np.float32(p-(x0,y0)))
            t=src.tile(c,r,f);z=max(1,int(TW/(p[1,0]-p[0,0])));t=cv2.blur(t,(z,z)) if z>1 else t
            t=cv2.warpPerspective(t,T,(x1-x0,y1-y0),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
            yy,xx=np.mgrid[y0:y1,x0:x1].astype(np.float32);cx,cy=p.mean(0);rx,ry=(p[1,0]-p[0,0])/2,(p[2,1]-p[1,1])/2
            t*=(1.05-.28*np.clip(((xx-cx)/rx)**2*.5+((yy-cy)/ry)**2*.5,0,1))[...,None]
            w=np.clip((e-20)/25,0,1)
            if tune:  # the sets tune in one after another once the wall stands
                u=(f-tune-(c*37+r*53)%24)/5.;w*=np.clip(u,0,1)
                if 0<u<1.6:t=t*.55+cv2.resize(np.random.default_rng(f*99+c*9+r).integers(40,230,(40,56),np.uint8),(x1-x0,y1-y0),interpolation=cv2.INTER_NEAREST)[...,None]*.45
            m=(m*w)[...,None];res=a-m*S
            out[y0:y1,x0:x1]=np.clip(res*(1-.6*m)+m*t*on,0,255)
    return out.astype(np.uint8)
def solve(ims):
    P=[];pr=None;k0=GLASS;rm=0
    for im in ims:
        o=screens(im);M,k=fit(o,pr,k0) if len(o)>=(3 if pr is None else 1) else (pr if len(P)<2 else 2*P[-1][0]-P[-2][0],None)
        if k is not None:k0=k;rm=max(rm,round(cv2.perspectiveTransform((o[:,:2]+o[:,2:]/2)[None],np.linalg.inv(M))[0][:,1].max()))
        P.append((M,k));pr=M
    ks=[k for _,k in P if k is not None];k=np.median(ks,0)
    g=np.float64([[[0,0],[4,0],[4,3],[0,3]]]);c=np.stack([cv2.perspectiveTransform(g,M/M[2,2])[0] for M,_ in P]);n=len(c);s=c.copy()
    for i in range(n):  # steady the wall: a smooth curve through the neighbouring frames
        a,b=max(0,i-5),min(n,i+6)
        if b-a>4:
            t=np.arange(a,b)-i;s[i]=np.polyfit(t,c[a:b].reshape(b-a,-1),2)[2].reshape(4,2)
    print('screens found per frame',min(len(screens(ims[i])) for i in range(0,n,max(1,n//8))),'glass',k.round(3),'wall jitter px %.2f'%np.abs(s-c).max((1,2)).mean(),flush=True)
    return [cv2.getPerspectiveTransform(np.float32(g[0]),np.float32(q)) for q in s],k,rm
if __name__=='__main__':
    cut,out=sys.argv[1:3];src=Memories(cut)
    if sys.argv[3]=='--stills':
        for f in map(int,sys.argv[4].split(',')):
            im=next(frames(cut,f,1));M,k,rm=solve([im]);cv2.imwrite(f'{out}-{f}.png',cv2.cvtColor(paint(im,M[0],k,src,f,rm+1),4))
        sys.exit()
    s,n=map(int,sys.argv[3:5]);ims=list(frames(cut,s,n));opt=dict(a.split('=') for a in sys.argv[5:]);M,k,rm=solve(ims[::-1] if 'back' in opt else ims);M=M[::-1] if 'back' in opt else M;rm+=int(opt.get('below',0));tune=int(opt.get('tune',0)) or None
    e=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-vf','scale=out_color_matrix=bt709:out_range=tv','-an','-c:v','libx264','-crf','14','-preset','fast','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',out],stdin=sp.PIPE)
    with TP(4) as ex:
        for x in ex.map(lambda i:paint(ims[i],M[i],k,src,s+i,rm,tune),range(len(ims))):e.stdin.write(x.tobytes())
    e.stdin.close();sys.exit(e.wait())
