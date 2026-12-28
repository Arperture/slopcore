from lib import *
import sys,glob
G=[cv2.imread(p) for p in sorted(glob.glob('/tmp/r2/t/bo/*'))]
def g(t):return G[min(max(0,t-253),len(G)-6)]
Q={292:[(168,30),(1731,53),(1721,798),(176,812)],293:[(204,57),(1696,78),(1686,788),(211,803)],294:[(240,79),(1664,97),(1655,778),(242,795)],295:[(266,98),(1639,120),(1629,771),(274,785)],296:[(295,118),(1609,136),(1602,764),(300,777)],297:[(320,136),(1586,153),(1578,759),(325,771)]}
S0=np.float32([(0,0),(W,0),(W,H),(0,H)]);S1=np.float32([(.21*W,0),(.885*W,0),(.885*W,.60*H),(.21*W,.60*H)])
Q0=np.float32([(-26,-26),(W+26,-26),(W+26,H+26),(-26,H+26)])
def box(E,off):
    sp_=Sparks(9)
    for t in range(253,298):
        u=np.clip((t-264)/28,0,1);k=u**2.4
        q=np.float32(Q[t]) if t>=292 else Q0*(1-k)+np.float32(Q[292])*k
        ks=ease(u);s=S0*(1-ks)+S1*ks;s0=Q0 if ks==0 else None
        src=g(t)
        if t<264:f=src.astype('float32')
        else:
            M=cv2.getPerspectiveTransform(np.float32(s),np.float32(q));f=cv2.warpPerspective(src,M,(W,H),flags=cv2.INTER_AREA).astype('float32')
            pm=np.zeros((H,W),'uint8');cv2.fillConvexPoly(pm,np.int32(q*16),255,cv2.LINE_AA,4);f*=pm[...,None]/255.
            ln=np.zeros((H,W),'uint8');cv2.polylines(ln,[np.int32(q*16)],True,255,11,cv2.LINE_AA,4)
            a=ln.astype('float32')/255;on=ease((t-264)/5)
            gl=cv2.resize(cv2.GaussianBlur(cv2.resize(ln,(W//4,H//4),interpolation=cv2.INTER_AREA),(0,0),9),(W,H)).astype('float32')/255*1.3
            f=f*(1-a[...,None]*on)+np.float32((110,180,250))*a[...,None]*on
            f=255-(255-f)*(1-np.clip(gl[...,None]*np.float32((.25,.5,.9))*on,0,1))
        if t>=292:
            d=ease((t-291.5)/4);f=f*(1-d)+E[t-off].astype('float32')*d
        if 288<=t:
            for _ in range(26):
                e=sp_.r.integers(4);w=sp_.r.uniform();p=q[e]*(1-w)+q[(e+1)%4]*w;sp_.add(t,p[0],p[1],1,5,0,.3,1.2,12,((110,180,255),(170,215,255)))
        fl=np.exp(-((t-293.5)/2.)**2)*.4
        if fl>.01:
            m=np.zeros((H,W),'float32');cv2.fillConvexPoly(m,np.int32(q),1);f=f+(255-f)*np.float32((.45,.75,1))*m[...,None]*fl
        E[t-off]=sp_.draw(f,t).clip(0,255).astype('uint8')
if __name__=='__main__':
    E=load('E',250,302);box(E,250);L=[253,262,266,272,278,282,286,289,291,292,293,294,295,296,297,299]
    sheet('/tmp/r2/v/bx.jpg',[E[i-250] for i in L],4,640,L)
