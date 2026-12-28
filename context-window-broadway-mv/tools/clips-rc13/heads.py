"""Give the background dancers hair. In the Seedance take the women and the man in blue came back with bare heads in the colour of their clothes.
Follow each head (rough place from the grey box, corrected by hand-picked points and template matching), then recolour hair and skin inside it."""
import json,sys,cv2,numpy as np
H=json.load(open(sys.argv[2] if len(sys.argv)>2 else 'heads.json'))
# hand-picked: frame -> offset from the grey box place, in 240/140 crop pixels
K={'blue':{0:(-28,-22),8:(-36,-38),20:(-27,-31),84:(-24,-32),100:(-22,-28),118:(-22,-24),132:(-17,-22)},
'coral':{0:(-26,-20),8:(-40,-32),20:(-38,-26),84:(-16,-23),100:(-18,-20)},
'violet':{0:(-26,-27),8:(-30,-30),20:(-34,-26),84:(-18,-26),100:(-21,-18),118:(-26,-18),132:(-28,-19),146:(-28,-17)},
'peach':{0:(-29,-22),8:(-12,-27),20:(-31,-24),84:(-31,-23),100:(-24,-11),118:(-32,-19),132:(-30,-18),146:(-28,-17),164:(-28,-17)}}
END={'blue':134,'coral':98,'violet':150,'peach':174}
HAIR={'blue':(62,44,34),'coral':(196,160,112),'violet':(92,54,36),'peach':(150,96,56)}   # RGB
SKIN=np.array((205,158,130.))
def place(n,m):
    k=sorted(K[m]);o=[np.interp(n,k,[K[m][i][j]*140/240/H[i][m][2] for i in k]) for j in(0,1)];x,y,r=H[n][m];return x+o[0]*r,y+o[1]*r,r
def track(F):
    P={}
    for m in K:
        ks=sorted(K[m]);q={}
        for n in range(END[m]+1):
            x,y,r=place(n,m);a=min(ks,key=lambda k:abs(k-n));ax,ay,ar=place(a,m)
            if n!=a and r>6:
                R=int(1.5*r);T=cv2.getRectSubPix(F[a],(int(3*ar),int(3*ar)),(ax,ay));T=cv2.resize(T,(2*R,2*R));s=max(3,int(.45*r))
                W=cv2.getRectSubPix(F[n],(2*R+2*s,2*R+2*s),(x,y));c=cv2.matchTemplate(W,T,cv2.TM_CCOEFF_NORMED);g=np.mgrid[-s:s+1,-s:s+1];c=c-.12*(g[0]**2+g[1]**2)/s**2
                _,v,_,l=cv2.minMaxLoc(c.astype(np.float32));q[n]=((l[0]-s)/r,(l[1]-s)/r) if v>.45 else None
            else:q[n]=(0,0) if n==a else None
        g=[n for n in q if q[n]];off=np.array([[np.interp(n,g,[q[i][j] for i in g]) for j in(0,1)] for n in range(END[m]+1)])
        k=np.array([1,2,3,2,1])/9;off=np.stack([np.convolve(np.pad(off[:,j],2,'edge'),k,'valid') for j in(0,1)],1)
        P[m]=[(place(n,m)[0]+off[n,0]*H[n][m][2],place(n,m)[1]+off[n,1]*H[n][m][2],H[n][m][2]) for n in range(END[m]+1)]
    return P
sm=lambda x,a,b:np.clip((x-a)/(b-a),0,1)**2*(3-2*np.clip((x-a)/(b-a),0,1))
REF={}
def paint(img,n,m,P,F):
    x,y,r=P[m][n];R=int(2.2*r)+4;x0,y0=int(x)-R,int(y)-R;c=img[y0:y0+2*R,x0:x0+2*R]
    if c.shape[0]<2*R or c.shape[1]<2*R:return
    v,u=np.mgrid[0:2*R,0:2*R].astype(np.float32);u=(u+x0-x)/r;v=(v+y0-y)/r
    lab=cv2.cvtColor(c,cv2.COLOR_RGB2LAB).astype(np.float32);core=(np.abs(u)<.4)&(np.abs(v)<.45)
    ref=np.median(lab[core],0) if n in(0,) or m not in REF else REF[m]
    ref0=REF.setdefault(m,ref);now=np.median(lab[core],0)
    if np.hypot(*(now-ref0)[1:])<9:ref=REF[m]=.85*ref0+.15*now
    else:ref=ref0
    dl=lab[...,0]-ref[0];br=np.where(dl>0,.45,1.);d=np.sqrt((dl/np.where(dl>0,9,3.2))**2+(br*(lab[...,1]-ref[1]))**2+(br*(lab[...,2]-ref[2]))**2)
    gate=1-sm(d,11,20)
    e=1-sm(np.hypot(u/1.02,(v+.05)/1.14),.93,1.08);a=cv2.GaussianBlur((e*gate).astype(np.float32),(0,0),max(.6,.05*r))*np.clip(e*1.2,0,1)
    edge=.62 if m!='blue' else (.62 if n>40 else -.38)
    hair=1-sm(v+(.10*np.cos(u*3) if edge>0 else -.25*np.abs(u)),edge-.1,edge+.12)
    if m=='violet' and n>=108:hair*=1-sm(u,.5,.72)*sm(v,-.45,-.15)*np.clip((n-108)/6,0,1)
    if m=='peach' and n>=150:hair*=1-sm(-u,.55,.75)*sm(v,-.3,0.)*np.clip((n-150)/8,0,1)
    L=lab[...,0]/max(ref[0],1);Lh=np.clip(np.where(L>1,1+.35*(L-1),L),.35,1.15)[...,None];L=np.clip(L,.3,1.25)[...,None]
    strand=1+.045*np.sin(u*13+2*u*v+1.5*np.sin(v*2.2))+.03*np.sin(u*23+4*u*v);strand=1+(strand-1)*np.clip((r-6)/8,0,1)
    top=1+.14*np.exp(-((v+.35)/.22)**2-((u+.1)/.6)**2)-.16*sm(-v,.65,1.0)
    H_=np.array(HAIR[m],np.float32)*(Lh**1.5)*(strand*top)[...,None];S_=SKIN*L**(2.6 if m=='blue' and n<40 else 1.5)
    out=H_*hair[...,None]+S_*(1-hair[...,None]);f=np.clip((END[m]-n)/6,0,1);a=(a*f)[...,None]
    c[:]=np.clip(c*(1-a)+out*a,0,255).astype(np.uint8)
def load(p,n):
    import subprocess;b=subprocess.run(['ffmpeg','-v','error','-i',p,'-frames:v',str(n),'-f','rawvideo','-pix_fmt','rgb24','-'],capture_output=True).stdout;return np.frombuffer(b,np.uint8).reshape(-1,1080,1920,3).copy()
if __name__=='__main__':
    F=load(sys.argv[1],265);src=F[:176].copy();P=track(src)
    for n in range(176):
        for m in('blue','coral','violet','peach'):
            if n<=END[m]:paint(F[n],n,m,P,src)
    np.save('/tmp/r13/F.npy',F);json.dump(P,open('/tmp/r13/P.json','w'))
