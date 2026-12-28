"""Line three was sung 5, then 11 frames late: play the picture slightly faster before each part so the mouth meets the voice, and give the frames back once she is silent."""
import sys,subprocess as sp,numpy as np,cv2
from concurrent.futures import ThreadPoolExecutor
KEY=[(0,0),(5.45,0),(6.25,5),(6.85,5),(7.5,11),(9.2,11),(10.72,5),(10.8,5)]
F_=np.load('F.npy',mmap_mode='r')
class Src:  # the take repeats frame 251 as 252: skip it
    def __getitem__(s,i):return F_[i+(i>251)]
F=Src();cv2.setNumThreads(1)
def off(n):
    t=n/24;i=max(k for k in range(len(KEY)-1) if KEY[k][0]<=t);(a,x),(b,y)=KEY[i],KEY[i+1];u=min(1,(t-a)/(b-a));return x+(y-x)*(u*u*(3-2*u)*.5+u*.5)
Y,X=np.mgrid[0:540:12,0:960:12].astype(np.float32)/540
def calm(f,a,b):
    # in the black areas there is nothing to follow: use the smooth overall camera motion there
    B_=np.stack([np.ones_like(X),X,Y,X*Y,X*X,Y*Y],-1).reshape(-1,6);g=cv2.blur(a,(41,41)).astype(np.float32);g2=cv2.blur(b,(41,41)).astype(np.float32);lit=(g[::12,::12]>45).ravel()&(g2[::12,::12]>45).ravel()
    v=f[::12,::12].reshape(-1,2);w=lit.astype(np.float32)+1e-4
    for _ in range(12):
        c=np.linalg.lstsq(B_*w[:,None]**.5,v*w[:,None]**.5,rcond=None)[0];e=np.hypot(*(v-B_@c).T);w=(lit+1e-4)/(1+(e/.7)**2)
    q=cv2.resize((B_@c).reshape(45,80,2).astype(np.float32),(960,540));d=f-q;m=np.hypot(d[...,0],d[...,1])+1e-3
    k=np.clip((np.minimum(g,g2)-30)/30,0,1)*np.minimum(1,14/m);return q+d*k[...,None]
def fr(n):
    s=min(263,n+off(n));i=int(np.floor(s+1e-6));w=s-i
    if w<.04 or i>=263:return F[i].copy()
    if w>.96:return F[i+1].copy()
    A,B=F[i],F[i+1];g=lambda x:cv2.resize(cv2.cvtColor(x,cv2.COLOR_RGB2GRAY),(960,540),interpolation=3)
    d=cv2.DISOpticalFlow_create(1);a,b=g(A),g(B);up=lambda f:cv2.resize(f,(1920,1080))*2
    ab,ba=up(calm(d.calc(a,b,None),a,b)),up(calm(d.calc(b,a,None),b,a));y,x=np.mgrid[0:1080,0:1920].astype(np.float32)
    p=cv2.remap(A,x-w*ab[...,0],y-w*ab[...,1],1,borderMode=1);q=cv2.remap(B,x-(1-w)*ba[...,0],y-(1-w)*ba[...,1],1,borderMode=1)
    # where the two guesses disagree (sparks, things popping in) take the nearer real frame
    m=np.clip((cv2.blur(cv2.absdiff(p,q).max(2),(9,9)).astype(np.float32)-14)/18,0,1)[...,None];mix=cv2.addWeighted(p,1-w,q,w,0);return (mix*(1-m)+(p if w<.5 else q)*m).astype(np.uint8)
# match the neighbouring shots: deeper black, brighter white, a little more colour
LUT=np.clip(255*(np.clip((np.arange(256)-2)/228,0,None))**1.12,0,255).astype(np.uint8)
def grade(x):
    x=LUT[x];g=cv2.cvtColor(cv2.cvtColor(x,cv2.COLOR_RGB2GRAY),cv2.COLOR_GRAY2RGB);return cv2.addWeighted(x,1.12,g,-.12,0)
if __name__=='__main__':
    with ThreadPoolExecutor(4) as e:o=np.stack(list(e.map(lambda n:grade(fr(n)),range(259))))
    np.save('G.npy',o)
    p=sp.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -vf scale=out_color_matrix=bt709:out_range=tv,format=yuv420p -c:v libx264 -preset fast -crf 14 -colorspace bt709 -color_primaries bt709 -color_trc bt709 -video_track_timescale 12288 -an'.split()+[sys.argv[1]],stdin=sp.PIPE);p.stdin.write(o.tobytes());p.stdin.close();assert p.wait()==0
