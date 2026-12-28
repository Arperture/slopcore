# The 9:16 version: every shot reframed by hand from the finished widescreen cut (rough cut 13).
# Usage: vertical.py CUT.mp4 OUT.mp4 [--stills DIR t,t,..]
# Where the untouched MiniMax renders (2560x1440) are the same picture as the cut, the crop is taken from those, so it stays sharper
# (not for the shots with pictures on the TVs, 2880-3232 and 3316-3424, which exist only in the cut).
import cv2,numpy as np,subprocess as sp,sys,os,tempfile
from concurrent.futures import ProcessPoolExecutor
sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'../clips-rc11'));import piano_sparks as sparks;sparks.tall()   # 0:21 to 0:22.75, drawn for the tall frame over the clip without them
cv2.setNumThreads(1)
P=os.environ.get('RAW','/mnt/project-files/context-window-broadway/');a=P+'rough-cut-4/clips-as-rendered/';b=P+'rough-cut-5/raw-clips/';v=P+'video-clips/'
CUT=sys.argv[1];W,H=1080,1920;FULL=.31640625
# (first frame, frames, raw render, frame of the render that lands on the first frame)
RAW=[(343,203,os.path.dirname(os.path.abspath(__file__))+'/../../clips-rc6/B.mp4',0),(902,279,a+'07-08.mp4',0),(1181,247,a+'09-10.mp4',0),(1687,161,a+'13.mp4',0),(2402,136,P+'rough-cut-7/raw-clips/claudia-at-the-mic.mp4',48),(2538,70,a+'17-20.mp4',162),(2608,106,a+'20.mp4',0),(3233,83,b+'27-28.mp4',0),(3425,199,v+'M.mp4',0),(3938,348,v+'O.mp4',0)]
# Shots: start time, then (time, centre of the crop as a part of the width, width of the crop; FULL fills the screen, more shows more and adds a soft surround)
F=FULL
S=[(0,[(0,.33),(6.5,.41)]),(6.9,[(6.9,.62),(14,.635)]),(14.29,[(14.3,.5),(20.7,.5),(22.0,.5,.42)]),(22.75,[(23.4,.385),(25,.41),(26.5,.38),(28,.36),(29,.40),(30,.43),(31,.42),(32.5,.44),(34,.45),(35,.50),(35.9,.49),(37,.38),(37.5,.38)]),
(37.583,[(37.6,.60),(38.1,.60),(39.3,.53),(41,.52)]),(43.583,[(43.6,.53),(46,.505),(47.5,.505),(48.9,.56)]),(49.208,[(49.3,.54),(51,.555),(54.9,.56)]),(54.917,[(55,.48),(56,.52),(58,.54)]),
(59.5,[(59.5,.61),(59.8,.57,.40),(60.4,.47,.66),(62.0,.46,.58),(62.9,.55,.42),(63.6,.575,.36),(64.6,.55,.38),(65.4,.50,.46),(66.9,.47,.48),(67.8,.52,.42),(68.6,.535),(70.2,.54)]),(70.292,[(70.3,.5)]),
(77,[(77,.5),(78.6,.505),(79.2,.49),(80,.43,.37),(80.6,.385,.40),(81.6,.39,.40),(82.6,.435),(84,.46),(87,.475),(95,.488)]),(95,[(95,.49)]),(97.6,[(97.6,.48),(105,.47)]),(105.75,[(105.8,.55)]),
(108.667,[(108.7,.36),(109.3,.36),(110.4,.72),(112,.755),(113,.775)]),(113.083,[(113.1,.66),(115.3,.66)]),(115.458,[(115.5,.50),(117.5,.46),(120,.46)]),
(120,[(120,.5),(126.2,.5),(128.6,.5,.5)]),(129,[(129,.5),(130.3,.51)]),(132.958,[(133,.5)]),(134.708,[(134.8,.5)]),(138.167,[(138.2,.5)]),(142.708,[(143,.5)]),(151,[(151,.49)]),(157.1,[(157.1,.475)]),
(164.083,[(164.1,.5),(170,.505),(171.2,.51),(174.5,.52,.60),(178.5,.535,.60)]),(178.583,[(178.6,.69),(180,.68),(181.5,.655),(183,.615),(185,.565)]),(185.0,[(185,.5,.52),(191,.495,.63),(193,.495,.63)])]
def smooth(x):return x*x*(3-2*x)
def at(t):
    s=[q for q in S if q[0]<=t+1e-4][-1][1];s=[(k+(F,))[:3] for k in s]
    if t<=s[0][0]:return s[0][1:]
    for p,q in zip(s,s[1:]):
        if t<=q[0]:
            u=(t-p[0])/(q[0]-p[0]);u=.5*u+.5*smooth(u);return p[1]+(q[1]-p[1])*u,p[2]+(q[2]-p[2])*u
    return s[-1][1:]
def compose(im,t):
    i=round(t*24);im=crop(im,t);return sparks.frame(im,i) if sparks.START<=i<sparks.END else im
def crop(im,t):
    h,w=im.shape[:2];c,z=at(t);k=W/(z*w);x0=min(max(c-z/2,0),1-z)*w;ph=h*k
    if ph>=H-2:
        k=H/h;x0=min(max(c*w-W/k/2,0),w-W/k);return cv2.warpAffine(im,np.float64([[k,0,-x0*k],[0,k,(H-ph if ph>H else 0)/2]]),(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    low=14.29<=t<22.75;y0=(H-ph)*(1 if low else .46);   # at the piano the picture sits on the bottom edge: above her there is only black
    pic=cv2.warpAffine(im,np.float64([[k,0,-x0*k],[0,k,y0]]),(W,H),flags=cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    # surround: the picture mirrored past its own top and bottom, blurred and darkened, so there is no hard bar
    s=8;sm=cv2.warpAffine(cv2.resize(im,(w//4,h//4),interpolation=cv2.INTER_AREA),np.float64([[k*4/s,0,-x0*k/s],[0,k*4/s,y0/s]]),(W//s,H//s),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REFLECT)
    y=(np.arange(H//s)+.5)*s;d=np.maximum(np.maximum(y0-y,y-y0-ph),0);bg=cv2.GaussianBlur(sm,(0,0),9).astype(np.float32)*(0 if low else (.25+.65*np.exp(-d/260))[:,None,None])
    bg=cv2.resize(np.clip(bg,0,255).astype(np.uint8),(W,H),interpolation=cv2.INTER_CUBIC)
    y=np.arange(H)+.5;f=min(130.,(H-ph)/(1 if low else 2)+1);m=smooth(np.clip(np.minimum(y-y0,1e4 if low else y0+ph-y)/f,0,1));m=(m*255).astype(np.uint8)
    return cv2.blendLinear(pic,bg,np.repeat((m/255).astype(np.float32)[:,None],W,1),np.repeat((1-m/255).astype(np.float32)[:,None],W,1))
def reader(i,n):
    r=[q for q in RAW if q[0]<=i and i+n<=q[0]+q[1]]
    f,s,w,h,m=(r[0][2],i-r[0][0]+r[0][3],*((1920,1080,'') if 'clips-rc6' in r[0][2] else (2560,1440,',scale=in_color_matrix=bt709'))) if r else (CUT,i,1920,1080,'')
    p=sp.Popen(['ffmpeg','-v','error','-threads','2','-ss',f'{max(0,(s-.25)/24):.5f}','-i',f,'-frames:v',str(n),'-vf','fps=24'+m,'-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE)
    for j in range(n):yield np.frombuffer(p.stdout.read(w*h*3),np.uint8).reshape(h,w,3)
    p.stdout.close();p.wait()
def part(q):
    i,n,o=q
    e=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s',f'{W}x{H}','-r','24','-i','-','-an','-c:v','libx264','-threads','2','-crf','15','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',o],stdin=sp.PIPE)
    for j,im in enumerate(reader(i,n)):e.stdin.write(compose(im,(i+j)/24).tobytes())
    e.stdin.close();assert e.wait()==0;return n
if __name__=='__main__':
    if '--stills' in sys.argv:
        d,ts=sys.argv[-2:]
        def one(t):
            i=round(float(t)*24);cv2.imwrite(f'{d}/{float(t):07.2f}.jpg',cv2.cvtColor(cv2.resize(compose(next(reader(i,1)),i/24),(360,640),interpolation=cv2.INTER_AREA),4))
        from concurrent.futures import ThreadPoolExecutor
        with ThreadPoolExecutor(4) as e:list(e.map(one,ts.split(',')))
        sys.exit()
    N=4631;cuts=sorted({0,N}|{q[0] for q in RAW}|{q[0]+q[1] for q in RAW});d=tempfile.mkdtemp();J=[]
    for p,q in zip(cuts,cuts[1:]):
        k=max(1,round((q-p)/200));e=[p+(q-p)*x//k for x in range(k+1)];J+=[(x,y-x,f'{d}/{x:05d}.mp4') for x,y in zip(e,e[1:])]
    with ProcessPoolExecutor(4) as ex:assert sum(ex.map(part,sorted(J,key=lambda j:-j[1])))==N
    open(d+'/l','w').write(''.join(f"file '{j[2]}'\n" for j in J))
    sp.run(['ffmpeg','-v','error','-y','-f','concat','-safe','0','-i',d+'/l','-i',CUT,'-map','0:v','-map','1:a','-c','copy','-movflags','+faststart',sys.argv[2]],check=True)
