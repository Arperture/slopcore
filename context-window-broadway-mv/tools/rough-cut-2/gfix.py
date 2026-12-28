from lib import *
import sys
G=load('G');P=cv2.imread('/tmp/r2/z/Fl.png');sf=cv2.SIFT_create(5000)
kp,dp=sf.detectAndCompute(cv2.cvtColor(P,6),None);Ms=[]
for t in range(0,40):
    g=G[t];k,d=sf.detectAndCompute(cv2.cvtColor(g,6),None)
    m=[x for x,y in cv2.BFMatcher().knnMatch(dp,d,k=2) if x.distance<.75*y.distance]
    A=np.float32([kp[x.queryIdx].pt for x in m]);B=np.float32([k[x.trainIdx].pt for x in m])
    M,i=cv2.estimateAffine2D(A,B,method=cv2.RANSAC,ransacReprojThreshold=5);Ms.append(M);print(t,int(i.sum()),len(m),np.round(M,3).ravel()[[0,1,2,3,4,5]],end='\n' if t%6==0 else '')if t%6==0 else 0
Ms=np.array(Ms);k=np.array([1,2,3,2,1])/9;Mp=np.pad(Ms,((2,2),(0,0),(0,0)),mode='reflect',reflect_type='odd');Ms=np.stack([(Mp[t:t+5]*k[:,None,None]).sum(0) for t in range(40)])
yy,xx=np.mgrid[:H,:W].astype('float32')
a=np.clip(np.minimum.reduce([(xx-290)/40,(1655-xx)/40,(1040-yy)/150]),0,1)
for t in range(40):
    p=cv2.warpAffine(P,Ms[t],(W,H),flags=cv2.INTER_AREA,borderMode=cv2.BORDER_REPLICATE).astype('float32');m=cv2.warpAffine(a,Ms[t],(W,H))
    top=Ms[t]@np.float32([960,0,1]);m=m*np.clip((yy-top[1]+2)/110,0,1) if top[1]>-20 else m
    g=G[t].astype('float32');v=m>.5
    lp=cv2.resize(cv2.GaussianBlur(cv2.resize(p,(480,270)),(0,0),20),(W,H));lg=cv2.resize(cv2.GaussianBlur(cv2.resize(g,(480,270)),(0,0),20),(W,H))
    gain=(g[v].mean(0)/p[v].mean(0));w=min(1,t/10);p=p*(1+(gain-1)*w)
    m=m*(1-ease((t-27)/11));G[t]=(g*(1-m[...,None])+p*m[...,None]).clip(0,255).astype('uint8')
L=[0,1,2,4,6,8,11,14,18,22,26,30,33,36,39]
sheet('/tmp/r2/v/G.jpg',[P]+[G[i] for i in L],4,640,['F']+L)
if len(sys.argv)<2:save('G',G)
