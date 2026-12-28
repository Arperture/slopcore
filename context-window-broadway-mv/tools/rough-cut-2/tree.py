from lib import *
import sys
B=load('B',300,362);C=load('C')
nB=360-300  # used part of B (343..702 = 360 frames)
T0=B[40].astype('float32')  # B340
box=(int(.33*W),0,int(.97*W),int(.385*H))
lay=np.zeros_like(T0);x0,y0,x1,y1=box;c=T0[y0:y1,x0:x1]
bg=cv2.GaussianBlur(cv2.erode(c,np.ones((41,41))),(0,0),25)
L=np.clip(c-bg*1.15-6,0,255)*1.12
hh,ww=L.shape[:2];yy,xx=np.mgrid[:hh,:ww];e=np.clip(np.minimum.reduce([xx/60,(ww-xx)/60,(hh-yy)/7]),0,1);L=L*e[...,None]
cx=int(.64*W)-x0;dd=np.abs(xx-cx);L*=np.where(yy>hh-34,np.clip((52-dd)/22,0,1),1)[...,None]
lay[y0:y1,x0:x1]=L
base=np.array([.64*W,.378*H])
def tree(dx,dy,s,g=1.):
    M=np.float32([[s,0,base[0]+dx-s*base[0]],[0,s,base[1]+dy-s*base[1]]]);return cv2.warpAffine(lay,M,(W,H))*g
scr=lambda f,a:255-(255-f)*(1-np.clip(a/255,0,1))
# B: hold the tree bright to the cut (camera drifts slowly down)
g0=cv2.cvtColor(B[40],7)[:int(.6*H)];
for i in range(46,60):
    g1=cv2.cvtColor(B[i],7)[int(.4*H):int(.8*H)];r=cv2.cvtColor(B[40],7)[int(.4*H):int(.8*H)]
    (dx,dy),_=cv2.phaseCorrelate(r.astype('float32'),g1.astype('float32'));off=(dx,dy)
    k=ease((i-46)/8);t=tree(dx,dy,1);B[i]=np.maximum(B[i].astype('float32'),scr(B[i].astype('float32')*(1-.0*k),t*0)*1).astype('uint8') if 0 else np.maximum(B[i],(cv2.warpAffine(T0,np.float32([[1,0,dx],[0,1,dy]]),(W,H))*k*(t.max(2,keepdims=True)>3)).astype('uint8'))
print('drift',off)
# C
S=Sparks(3);tgt=np.array([.905*W,.47*H]);N=78
ref=C[74].astype('float32');dark=C[40].astype('float32')
rng=np.random.default_rng(5);nz=cv2.resize(rng.normal(size=(17,30)).astype('float32'),(W,H),interpolation=cv2.INTER_CUBIC)*.05
yy,xx=np.mgrid[:H,:W].astype('float32');D=np.hypot((xx-tgt[0])/H,(yy-.25*H)/H)+nz
up=np.clip((.45*H-yy)/(.1*H),0,1)   # only the sky area is re-revealed
pos=[]
for t in range(N):
    k=ease(t/44);p=np.array([base[0]+off[0],base[1]+off[1]])*(1-k)+tgt*k;p[1]-=np.sin(np.pi*k)*.03*H;s=1+.18*k
    pos.append((p,s));w=.42*W*s
    n=10 if t<58 else 0
    for _ in range(n):S.add(t,p[0]+S.r.uniform(-.5,.5)*w,p[1]-S.r.uniform(.05,1)*.36*H*s,1,4,0,.6,.7,26)
    if 38<t<66:
        R=1.75*ease((t-42)/26)
        for _ in range(26):
            a=S.r.uniform(1.6,4.4);S.add(t,tgt[0]+np.cos(a)*R*H,.25*H-np.sin(a)*R*H*.6,1,14,0,.8,1.2,18)
for t in range(N+12):
    f=C[t].astype('float32')
    if 43<=t<78:
        R=1.95*ease((t-43)/28);m=np.clip((R-D)/.16,0,1)*up;b=dark*(1-m[...,None])+ref*m[...,None]
        u=up*(1-ease((t-68)/8));f=f*(1-u[...,None])+b*u[...,None]
    if t<N:
        p,s=pos[t];g=1 if t<46 else 1-ease((t-46)/26)
        f=scr(f,tree(p[0]-base[0],p[1]-base[1],s,g*(1+.06*np.sin(t*.9))))
    C[t]=S.draw(f,t,.03).clip(0,255).astype('uint8')
if len(sys.argv)>1:
    sheet('v/tree.jpg',B[44:60:5]+C[0:86:4],4,640,[f'B{300+i}' for i in range(44,60,5)]+list(range(0,86,4)))
else:
    save('B',load('B')[:300]+B);save('C',C)
