from lib import *
import pickle,sys,os,glob
R=glob.glob('/tmp/r2/rife/**/rife-ncnn-vulkan',recursive=True)[0]
Hs=pickle.load(open('/tmp/r2/z/H.pkl','rb'));A0=28;F=load('F',A0,154);SRC=[f.copy() for f in F]
fm=lambda i:cv2.imread(f'/tmp/r2/fm/{i}.png',0)
p2=cv2.imread('/tmp/r2/z/p2.png');T=np.float32([[1,0,300],[0,1,0],[0,0,1]])
sf=cv2.SIFT_create(4000)
def hom(a,b,ma=None,mb=None):
    ka,da=sf.detectAndCompute(cv2.cvtColor(a,6),ma);kb,db=sf.detectAndCompute(cv2.cvtColor(b,6),mb)
    g=[x for x,y in cv2.BFMatcher().knnMatch(da,db,k=2) if x.distance<.75*y.distance]
    return cv2.findHomography(np.float32([ka[x.queryIdx].pt for x in g]),np.float32([kb[x.trainIdx].pt for x in g]),cv2.RANSAC,2.5)[0]
def rife(ims,n,tag):
    d=f'/tmp/r2/t/{tag}';o=d+'o';os.system(f'rm -rf {d} {o};mkdir -p {d} {o}')
    for k,i in enumerate(ims):cv2.imwrite(f'{d}/{k:08d}.png',i)
    os.system(f'{R} -i {d} -o {o} -m {os.path.dirname(R)}/rife-v4.6 -g -1 -n {n} -j 1:3:1 >/dev/null 2>&1')
    return [cv2.imread(p) for p in sorted(glob.glob(o+'/*'))]
rng=np.random.default_rng(3)
nz=cv2.GaussianBlur(rng.random((H//3,W//3)).astype('float32'),(0,0),1.3);nz=(nz-nz.mean())/nz.std()*.25+.5;nz=cv2.resize(nz,(W,H))
yy,xx=np.mgrid[:H,:W].astype('float32')
def box(b,fe):return np.clip(np.minimum.reduce([xx-b[0],b[2]-xx,yy-b[1],b[3]-yy])/fe,0,1)
def diss(a,u,y0,y1):  # noise dissolve, top first
    th=u*1.9-.45;v=nz*.6+(yy-y0)/(y1-y0)*.4;return a*np.clip((v-th)/.12+.5,0,1)
def couple(ref,srcs,t0,t1,u0,u1,roi,xsplit,H2,cols,seed,cb):
    n=t1-t0+1;ex=[];xs=[]
    fr=rife([SRC[i-A0] for i in srcs],int(n*1.3),f'c{ref}')[:n]
    ma=rife([cv2.cvtColor(fm(i),8) for i in srcs],int(n*1.3),f'm{ref}')[:n]
    S=Sparks(seed)
    for k,t in enumerate(range(t0,t1+1)):
        # time position in source
        sp_=srcs[0]+k*(len(srcs))/int(n*1.3);i0=min(int(sp_),srcs[-1]-1);w=min(sp_-i0,1)
        Hs_=Hs[i0]*(1-w)+Hs[i0+1]*w   # src->ref
        M=np.linalg.inv(Hs[t])@Hs_      # src->t
        c=cv2.warpPerspective(fr[k],M,(W,H));m=cv2.warpPerspective(ma[k],M,(W,H))[...,0].astype('float32')/255
        sx=(np.linalg.inv(Hs[t])@Hs_@np.float32([xsplit(sp_),500,1]));sx=sx[0]/sx[2]
        ex_=(np.linalg.inv(Hs[t])@np.float32([cb,500,1]));ex_=ex_[0]/ex_[2]
        m=m*(xx>sx)*(xx<ex_)
        P=cv2.warpPerspective(p2,np.linalg.inv(Hs[t])@H2@np.linalg.inv(T),(W,H)).astype('float32')
        r=cv2.warpPerspective(box(roi,45)*(np.ones((H,W),'float32')),np.linalg.inv(Hs[t]),(W,H))[...,None]
        f=SRC[t-A0].astype('float32');o=f*(1-r)+P*r
        u=np.clip((t-u0)/(u1-u0),0,1);a=diss(m,u,300,800) if t>=u0 else m
        o=o*(1-a[...,None])+c*a[...,None]
        # Claudia back on top
        q=fm(t);nl,lb,st,ce=cv2.connectedComponentsWithStats((q>100).astype('uint8'));
        yc=[j for j in range(1,nl) if st[j,4]>20000 and ce[j,0]<W*.42]
        j=min(yc,key=lambda j:ce[j,0]);cm=cv2.dilate((lb==j).astype('uint8'),np.ones((5,5)))*q.astype('float32')/255
        lim=CL(t);cm=cm*(xx<lim) if lim else cm
        cm=cm[...,None];o=o*(1-cm)+f*cm
        if t>=u0:
            ys,xs_=np.nonzero(m>.5);pick=S.r.integers(len(ys),size=int(90*np.sin(np.pi*min(1,u*1.05+.05))+4))
            for z in pick:S.add(t,xs_[z],ys[z],1,3,.8,-1.2,1.1,20,cols,2.4)
        F[t-A0]=S.draw(o,t,-.02).clip(0,255).astype('uint8')
def CL(t):return 716 if t<60 else None
def man():
    B=cv2.imread('/tmp/r2/z/bench.png');S=Sparks(8);r145=SRC[145-A0]
    for t in range(134,154):
        nm=cv2.bitwise_not(cv2.dilate(fm(t),np.ones((9,9))))
        M=hom(r145,SRC[t-A0],cv2.bitwise_not(cv2.dilate(fm(145),np.ones((9,9)))),nm) if t!=145 else np.eye(3)
        P=cv2.warpPerspective(B,M,(W,H)).astype('float32');f=SRC[t-A0].astype('float32')
        mm=fm(t).copy();nl,lb,st,ce=cv2.connectedComponentsWithStats((mm>40).astype('uint8'));j=max([j for j in range(1,nl) if ce[j,0]>W*.55],key=lambda j:st[j,4])
        big=cv2.GaussianBlur(cv2.dilate((lb==j).astype('float32'),np.ones((13,13))),(0,0),2);u=(t-134)/18
        o=f*(1-big[...,None])+P*big[...,None];a=diss(big,u,430,1020);a=np.where(u<=0,big,a)[...,None];o=o*(1-a)+f*a
        ys,xs_=np.nonzero(lb==j);ys_=430+590*np.clip(u*1.2-.1,0,1)
        for z in S.r.integers(len(ys),size=int(170*np.sin(np.pi*min(1,u*.93+.06))+4)):S.add(t,xs_[z],ys[z],1,3,.5,-1.6,1.3,20,((110,190,255),(170,220,255),(90,150,250)),2.5)
        F[t-A0]=S.draw(o,t,-.03).clip(0,255).astype('uint8')
if __name__=='__main__':
    H2=hom(SRC[86-A0],SRC[50-A0],cv2.bitwise_not(cv2.dilate(fm(86),np.ones((9,9)))),cv2.bitwise_not(cv2.dilate(fm(50),np.ones((9,9)))))
    couple(50,[33,34,35,36],34,58,38,56,(560,110,1095,880),lambda s:716,H2,((90,130,255),(170,200,255),(200,160,220)),4,1040) if 1 else 0
    couple(86,[72,73,74,75,76],73,99,79,97,(480,150,1300,900),lambda s:760,np.eye(3),((230,150,190),(255,200,225),(190,190,255)),5,1295)
    man()
    L=[33,36,40,44,48,52,56,60,73,78,82,86,90,94,98,134,138,142,146,149,152,153]
    sheet('/tmp/r2/v/f.jpg',[F[i-A0] for i in L],4,640,L)
    if len(sys.argv)<2:save('F',load('F',0,A0)+F+load('F',154,None))
