# The park rise (1:17) from the 1080p upscale, slowed from 20.5 s to 22 s without the repeated frames the old slowdown left.
# Usage: rise.py UPSCALED OUT_14 OUT_PARK   OUT_14 = the first 432 frames (to 1:35.0), OUT_PARK = the 96 after it, for tools/transition/digital.py
# In-between frames follow the motion (optical flow both ways). Frames 13, 155 and 156 are stuck in the render itself, so they are skipped and bridged too.
import cv2,numpy as np,subprocess as sp,sys
from concurrent.futures import ThreadPoolExecutor
W,H,N=1920,1080,528;STUCK={13,155,156};cv2.setNumThreads(1)
r=sp.run(['ffmpeg','-v','error','-i',sys.argv[1],'-frames:v','494','-vf','fps=24,scale=1920:1080:flags=lanczos:in_color_matrix=bt709','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE,check=True).stdout
S=np.frombuffer(r,np.uint8).reshape(-1,H,W,3);good=[i for i in range(len(S)) if i not in STUCK]
yy,xx=np.mgrid[:H,:W].astype(np.float32)
def flow(a,b):
    g=[cv2.cvtColor(cv2.resize(S[k],(W//2,H//2),interpolation=cv2.INTER_AREA),cv2.COLOR_RGB2GRAY) for k in(a,b)];d=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
    return [cv2.resize(d.calc(p,q,None),(W,H))*2 for p,q in(g,g[::-1])]
def frame(j):
    p=min(j*20.5/22,491.);a=max(g for g in good if g<=p+1e-6);b=min(g for g in good if g>a);t=(p-a)/(b-a)
    if t<.03:return S[a]
    if t>.97:return S[b]
    ab,ba=flow(a,b)
    A=cv2.remap(S[a],xx-t*ab[...,0],yy-t*ab[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE);B=cv2.remap(S[b],xx-(1-t)*ba[...,0],yy-(1-t)*ba[...,1],cv2.INTER_LANCZOS4,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(A,1-t,B,t,0)
def enc(f):return sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','-','-an','-c:v','libx264','-crf','14','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',f],stdin=sp.PIPE)
e=[enc(sys.argv[2]),enc(sys.argv[3])]
with ThreadPoolExecutor(4) as ex:
    for j in range(0,N,8):
        for k,im in enumerate(ex.map(frame,range(j,min(N,j+8)))):e[j+k>=432].stdin.write(im.tobytes())
for p in e:p.stdin.close();assert p.wait()==0
