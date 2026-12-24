# contact sheet (greybox above result, every 0.75 s), cuts, vocal sync per clip
import sys,cv2,numpy as np,subprocess as sp
from plan import C,H3
from concurrent.futures import ThreadPoolExecutor as T
def frames(p,W,H,fps):
    r=sp.run(['ffmpeg','-v','error','-i',p,'-vf',f'fps={fps},scale={W}:{H}','-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout
    return np.frombuffer(r,np.uint8).reshape(-1,H,W,3)
def cuts(p):
    f=frames(p,96,54,24);d=np.abs(np.diff(f.astype(np.int16),axis=0)).mean((1,2,3))
    return [(round((i+1)/24,2),round(float(d[i]),1)) for i in range(1,len(d)-1) if d[i]>9 and d[i]>2.5*max(np.median(d[max(0,i-6):i+7]),1)]
def wav(p):
    return np.frombuffer(sp.run(['ffmpeg','-v','error','-i',p,'-ac','1','-ar','8000','-f','s16le','-'],capture_output=True).stdout,np.int16).astype(float)
def go(k):
    o=f'out/{k}.mp4';info=sp.run(['ffprobe','-v','error','-show_entries','stream=codec_type,width,height,r_frame_rate,duration','-of','csv=p=0',o],capture_output=True,text=True).stdout.split()
    W,H=400,225
    a=frames(o,W,H,'4/3');b=frames(f'g/{k}.mp4',W,H,'4/3');n=min(len(a),len(b));rows=[]
    for i in range(0,n,5):
        for s in(b,a):
            r=[x.copy() for x in s[i:min(i+5,n)]]
            for j,x in enumerate(r): cv2.putText(x,f'{(i+j)*.75:.1f}',(6,20),0,.6,(255,255,0),2)
            r+=[np.zeros((H,W,3),np.uint8)]*(5-len(r));rows.append(np.hstack(r))
    cv2.imwrite(f'chk/{k}.jpg',np.vstack(rows)[...,::-1],[1,82])
    t=f'{k} {info}\n  cuts {cuts(o)}\n  plan {cuts(f"g/{k}.mp4")}'
    if k in H3:
        x,y=wav(o),wav(f'a/{k}.mp3');res=[]
        def m(x,y):
            n=len(x)+len(y);c=np.fft.irfft(np.fft.rfft(x,n)*np.conj(np.fft.rfft(y,n)));L=np.r_[c[-4000:],c[:4000]];i=int(L.argmax());return round((i-4000)/8),round(float(L[i]/np.sqrt((x**2).sum()*(y**2).sum()+1)),2)
        res=m(x,y);seg=[(s,)+m(x[s*8000:(s+3)*8000],y[s*8000:(s+3)*8000]) for s in range(0,C[k]['dur']-2,3)]
        t+=f'\n  sync ms,match {res} per 3s {seg}'
    return t
if __name__=='__main__': print('\n'.join(T(4).map(go,sys.argv[1:])))
