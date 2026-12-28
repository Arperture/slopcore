# 0:14.3 to 0:22.75, the shot through the open piano, held through "Tell me". Then a straight cut to the light trees.
# FRONT = frames 0-140 of clips-rc4/B.mp4; EXT = the 4 s Seedance extension of it (job in prompts/video-rc6/jobs.json).
# The extension sings 0.57 s late, so its first 39 frames, where she is silent, are run through in 25. From there on it plays as made.
# Usage: tell_me.py FRONT EXT OUT
import cv2,numpy as np,subprocess as sp,sys
W,H=1920,1080;S0,D0,TOTAL=39,25,203                     # source frame 39 lands on frame 25 of the extension
def rd(f,n):
    r=sp.run(['ffmpeg','-v','error','-i',f,'-frames:v',str(n),'-vf','fps=24,scale=1920:1080:flags=lanczos','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=sp.PIPE,check=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
P=rd(sys.argv[1],141);E=rd(sys.argv[2],96);n=TOTAL-141
u=np.arange(D0+1)/D0;T=D0*u+(S0-D0)*(3*u**2-2*u**3)     # speed 1 at both ends, so nothing jolts
off=(P[-1].reshape(-1,3).mean(0)-E[0].reshape(-1,3).mean(0));print('colour offset at the join',off.round(2))
D=cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM);g=lambda f:cv2.cvtColor(f,cv2.COLOR_RGB2GRAY)
y,x=np.mgrid[:H,:W].astype(np.float32)
def at(t):
    a=int(t+1e-6);s=float(t-a)
    if s<1e-3:return E[a]
    f=D.calc(g(E[a]),g(E[a+1]),None);b=D.calc(g(E[a+1]),g(E[a]),None);R=lambda i,m,k:cv2.remap(i,x-k*m[...,0],y-k*m[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(R(E[a],f,s),1-s,R(E[a+1],b,1-s),s,0)
def between(a,c):
    f=D.calc(g(a),g(c),None);b=D.calc(g(c),g(a),None);R=lambda i,m:cv2.remap(i,x-.5*m[...,0],y-.5*m[...,1],cv2.INTER_CUBIC,borderMode=cv2.BORDER_REPLICATE)
    return cv2.addWeighted(R(a,f),.5,R(c,b),.5,0)
E=E.copy()                                              # the model repeats a frame now and then: redraw it halfway between its neighbours
for i in range(1,95):
    if np.abs(g(E[i])[::4,::4].astype(int)-g(E[i-1])[::4,::4]).mean()<.3:E[i]=between(E[i-1],E[i+1]);print('stuck frame',i)
e=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r','24','-i','-','-an','-c:v','libx264','-crf','14','-preset','fast','-vf','scale=out_color_matrix=bt709:out_range=tv','-pix_fmt','yuv420p','-color_primaries','bt709','-color_trc','bt709','-colorspace','bt709','-video_track_timescale','12288',sys.argv[3]],stdin=sp.PIPE)
for f in P:e.stdin.write(f.tobytes())
for i in range(n):e.stdin.write((at(T[i]) if i<=D0 else E[S0+i-D0]).tobytes())
e.stdin.close();assert e.wait()==0
