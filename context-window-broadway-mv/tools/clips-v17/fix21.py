# keeps the slab on the floor to the end of the first shot: right part re-uses frames 38..43 slowed down, moved with the camera; Claudia's part is untouched
import cv2,numpy as np,subprocess as sp
P='/tmp/r5/out/21-22.mp4';W,H=1920,1080;N=57
r=sp.run(['ffmpeg','-v','error','-i',P,'-vf','scale=1920:1080:flags=lanczos','-frames:v','166','-pix_fmt','bgr24','-f','rawvideo','-'],stdout=sp.PIPE).stdout
F=np.frombuffer(r,np.uint8).reshape(-1,H,W,3);assert len(F)==166
g=lambda f:cv2.resize(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),(960,540),interpolation=cv2.INTER_AREA)
m=np.zeros((540,960),np.uint8);m[40:290,60:430]=255;m[150:290,120:260]=0   # still wall and curtain left of the slab, without Claudia
S=np.diag([2.,2.,1.])
def cam(a,b):  # maps frame a to frame b
    M=np.eye(2,3,dtype=np.float32);_,M=cv2.findTransformECC(g(b),g(a),M,cv2.MOTION_AFFINE,(3,200,1e-6),m,5)
    return (S@np.vstack([M,[0,0,1]])@np.linalg.inv(S))[:2]
cut=next(i for i in range(50,62) if np.abs(g(F[i]).astype(int)-g(F[i-1])).mean()>15);print('cut',cut)
x=np.clip((np.arange(W)-.405*W)/(.05*W),0,1);x=(x*x*(3-2*x))[None,:,None].astype(np.float32)
out=[f for f in F]
for i in range(39,cut):
    c=38+(i-38)*(4/(cut-1-38));a=int(c);t=c-a
    p=[cv2.warpAffine(F[k],cam(F[k],F[i]),(W,H),flags=cv2.INTER_CUBIC|cv2.WARP_INVERSE_MAP,borderMode=cv2.BORDER_REPLICATE) for k in (a,a+1)]
    q=cv2.addWeighted(p[0],1-t,p[1],t,0)
    out[i]=(F[i]*(1-x)+q*x).round().astype(np.uint8)
    if i in(44,50,cut-1):cv2.imwrite(f'/tmp/r5/s/w{i}.jpg',out[i])
e=sp.Popen(f'ffmpeg -v error -y -f rawvideo -pix_fmt bgr24 -s 1920x1080 -r 24 -i - -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p /tmp/r5/n/21.mp4'.split(),stdin=sp.PIPE)
for f in out:e.stdin.write(f.tobytes())
e.stdin.close();e.wait()
