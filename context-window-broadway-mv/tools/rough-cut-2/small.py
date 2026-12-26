from lib import *
def om(f,s=70):
    h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);return ((h[...,1]>s)&((h[...,0]<22)|(h[...,0]>174))&(h[...,2]>38)).astype('uint8')
def toblack(f,m,k):
    g=cv2.cvtColor(f,6).astype('float32');b=np.dstack([g]*3)*k;return (f*(1-m[...,None])+b*m[...,None]).clip(0,255).astype('uint8')
def cutsof(F):
    d=[np.abs(cv2.resize(F[i],(160,90)).astype(int)-cv2.resize(F[i-1],(160,90))).mean() for i in range(1,len(F))];return [i+1 for i in np.argsort(d)[::-1][:3]],
I=load('I');ci=sorted(cutsof(I)[0]);print('I cuts',ci)
a=[c for c in ci if 45<c<70][0];b=[c for c in ci if 140<c<165][0];Y=[]
O=[f.copy() for f in I]
for t in range(a,b):
    m=om(I[t],110);n,l,s,c=cv2.connectedComponentsWithStats(m)
    J_=[j for j in range(1,n) if s[j,4]>150 and c[j,0]>.4*W and s[j,1]<.6*H]
    br=max(J_,key=lambda j:s[j,4]*(s[j,1]+s[j,3]<.37*H and c[j,0]<.47*W and 1 or 0));xr=s[br,0]+s[br,2]
    st=[j for j in J_ if j!=br and s[j,0]>s[br,0]+30];y0=min(s[j,1] for j in st);Y.append((xr,y0))
    sj=min(st,key=lambda j:s[j,1]);sx=s[sj,0]+s[sj,2]//2
    yy=np.arange(H)[:,None];g=om(I[t],45)*(yy>y0+47);g[:,:int(xr-10)]*=(np.arange(H)[:,None]>.40*H);g[:,:int(.40*W)]=0;g[:,int(.56*W):]=0
    g=cv2.GaussianBlur(cv2.dilate(g,np.ones((7,7))).astype('float32'),(0,0),1.6)
    g=g*np.clip((yy-(y0+45))/4,0,1)
    O[t]=toblack(I[t],g,.42)
print(Y[::12])
save('I',O)
L=[a,a+20,a+45,a+70,b-10,b-1];sheet('/tmp/r2/v/I2.jpg',[O[i][100:800,600:1300] for i in L],3,640,L)
del I,O
N=load('N');cn=[c for c in cutsof(N)[0] if 130<c<150][0];print('N cut',cn)
O=[]
xx=np.arange(W)[None]
for t in range(cn):
    f=N[t];m=om(f,95);cx=W/2;yy=np.arange(H)[:,None]
    hw=np.interp(np.arange(H)/H,[.5,.8,.9,1.],[.03,.075,.115,.14])*W;m=m*(np.abs(xx-cx-8)<hw[:,None])*(yy>.53*H)
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((9,9)));n,l,s,c=cv2.connectedComponentsWithStats(m.astype('uint8'))
    j=1+int(np.argmax(s[1:,4]));q=(l==j).astype('uint8');q=cv2.GaussianBlur(cv2.dilate(q,np.ones((7,7))).astype('float32'),(0,0),1.8)
    N[t]=toblack(f,q,.30)
L=[0,24,48,60,72,90,110,cn-1];sheet('/tmp/r2/v/N2.jpg',[N[i] for i in L],4,640,L);cv2.imwrite('/tmp/r2/v/n48.jpg',N[48])
save('N',N)
