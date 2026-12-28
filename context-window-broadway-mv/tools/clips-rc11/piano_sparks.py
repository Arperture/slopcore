# Sparks of light rise out of the piano while Claudia looks into the camera (Drew, 0:22), a few at first, then many, up to the cut to the light trees at 0:22.75.
# They keep to the two sides of the frame, clear of her face and hair. Same diamonds and colours as in the shot that follows.
# tools/final/vertical.py draws them again for the tall frame (tall()), so they are not cut off at the sides.
# Usage: piano_sparks.py B.mp4 OUT.mp4 [frame,frame,..]   With frames (of the finished video), OUT is a folder for stills.
import cv2,numpy as np,subprocess as sp,sys
W,H=1920,1080;FIRST,START,END=343,505,546                  # B.mp4 starts at frame 343 of the video; the first spark leaves the piano at START
COL=np.array([[255,128,200],[112,226,236],[152,244,112],[255,198,112]],np.float32)
rng=np.random.default_rng(22)
# how many have left the piano by frame t: about one every two frames, then a rush
t=np.arange(START,END,.05);u=(t-START)/(END-START);cum=11*u+520*u**3.1;N=int(cum[-1]);birth=np.interp(np.arange(N)+.5,cum,t)
side=np.where(rng.random(N)<.5,0,1);side[:8]=[0,1,1,0,1,0,0,1]
lane=np.where(rng.random(N)<.75,rng.beta(3.2,1.7,N),rng.random(N))   # 0 = edge of the frame, 1 = as near to her as they may come
low=(rng.random(N)<.34)&(np.arange(N)>14);D=np.where(low,rng.uniform(40,230,N),rng.uniform(420,1330,N));tau=np.where(low,7,rng.uniform(11,19,N))
near=(rng.random(N)<.035)&(np.arange(N)>24)&~low;size=np.where(near,rng.uniform(20,32,N),rng.uniform(4.5,15,N));lane=np.where(near,lane*.55,lane);tau=np.where(near,tau*.75,tau)
out=rng.uniform(.02,.30,N);sway=rng.uniform(.01,.035,N);ph=rng.uniform(0,6.28,N);col=rng.integers(0,4,N);tw=rng.uniform(.5,1.1,N)
LIM=([0,640,860,1080],[610,610,500,640])                # how far in from the side a spark may be at height y (her hair, then her sleeves)
def limit(y):return np.interp(y,*LIM)
def tall():
    global W,H,LIM,D,size
    W,H=1080,1920;LIM=([0,450,660,1340,1640,1920],[430,340,165,165,230,430]);D=D*1.72;size=size*1.25
def sparks(t):
    sharp=np.zeros((H,W,3),np.uint8);soft=np.zeros((H//2,W//2,3),np.uint8)
    for i in np.nonzero(birth<=t)[0]:
        a=t-birth[i];s=size[i]*min(1,.45+a/5);y=H+14+s-D[i]*(1-np.exp(-a/tau[i]))
        if y<-40:continue
        x=limit(y)*(lane[i]-out[i]*(1-np.exp(-a/20))+sway[i]*np.sin(a*.22+ph[i]))-s
        if side[i]:x=W-x
        c=COL[col[i]]*(.88+.12*np.sin(a*tw[i]+ph[i]))
        if near[i]:
            p=np.array([[x,y-s],[x+s,y],[x,y+s],[x-s,y]])/2;cv2.fillPoly(soft,[np.round(p*16).astype(np.int32)],tuple((c*.5).tolist()),cv2.LINE_AA,4);continue
        for k,q in((1.,c),(.62,c+(255-c)*.28)):
            p=np.array([[x,y-s*k],[x+s*k,y],[x,y+s*k],[x-s*k,y]]);cv2.fillPoly(sharp,[np.round(p*16).astype(np.int32)],tuple(np.clip(q,0,255).tolist()),cv2.LINE_AA,4)
    return sharp,cv2.resize(cv2.GaussianBlur(soft,(0,0),4),(W,H),interpolation=cv2.INTER_LINEAR)
def frame(f,t):
    if t<START:return f
    a,b=sparks(t);q=cv2.resize(cv2.add(a,b),(W//8,H//8),interpolation=cv2.INTER_AREA)
    glow=cv2.resize(cv2.GaussianBlur(q,(0,0),2.2),(W,H),interpolation=cv2.INTER_CUBIC).astype(np.float32)*.55
    lit=cv2.resize(cv2.GaussianBlur(q,(0,0),20),(W,H),interpolation=cv2.INTER_LINEAR).astype(np.float32)          # their light on her jacket and the piano
    g=f.astype(np.float32);g=g*(1+lit/255*1.9);g=np.minimum(g,255)
    for l in(glow,b.astype(np.float32)):g=g+l*(1-g/255)
    m=a.max(2,keepdims=True).astype(np.float32)/255;m=np.minimum(m*1.15,1);g=g*(1-m)+np.maximum(a,g*(m<.02))*m
    return np.clip(g,0,255).round().astype(np.uint8)
if __name__=='__main__':
  n=END-FIRST;r=sp.run(['ffmpeg','-v','error','-i',sys.argv[1],'-vf','scale=in_color_matrix=bt709','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE,check=True).stdout;F=np.frombuffer(r,np.uint8).reshape(-1,H,W,3);assert len(F)==n,len(F)
  if len(sys.argv)>3:
    for t in map(int,sys.argv[3].split(',')):cv2.imwrite(f'{sys.argv[2]}/{t}.jpg',cv2.cvtColor(frame(F[t-FIRST],t),cv2.COLOR_RGB2BGR))
    sys.exit()
  e=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','-','-an','-c:v','libx264','-crf','13','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',sys.argv[2]],stdin=sp.PIPE)
  for i,f in enumerate(F):e.stdin.write(frame(f,FIRST+i).tobytes())
  e.stdin.close();assert e.wait()==0
