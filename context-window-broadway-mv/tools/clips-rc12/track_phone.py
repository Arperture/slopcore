# phone picture -> frame homography for the crane shot (frames of clips-rc10/14, already eased to match the frame before)
# Usage: track_phone.py LAST_FRAME_OF_13.png OUTDIR   (good to frame 155 of the shot, 1:23.5)
import sys,cv2,numpy as np
c=cv2.VideoCapture('clips-rc10/14.mp4');F=[c.read()[1] for _ in range(190)]
L=cv2.resize(cv2.imread(sys.argv[1]),(1920,1080),interpolation=3)
g=lambda a:cv2.cvtColor(a,6);sift=cv2.SIFT_create(4000,contrastThreshold=.015);bf=cv2.BFMatcher()
def hom(a,b,ma=None):
    k1,d1=sift.detectAndCompute(a,ma);k2,d2=sift.detectAndCompute(b,None);m=[p for p,q in bf.knnMatch(d1,d2,k=2) if p.distance<.8*q.distance]
    A=np.float32([k1[p.queryIdx].pt for p in m]);B=np.float32([k2[p.trainIdx].pt for p in m]);H,i=cv2.findHomography(A,B,cv2.USAC_MAGSAC,2);return H,int(i.sum())
# reference = frame where the whole phone screen is seen; its glass is the only thing tracked
R=38;q=F[R].copy();cv2.imwrite(sys.argv[2]+'/ref.jpg',q)
H0,n0=hom(g(F[0]),g(L));print('frame0 vs last13',n0,H0.round(3).tolist())
H=np.eye(3);prev=g(F[0]);Hs=[H]
for i in range(1,170):
    # mask: the start picture's area as it is seen in the previous frame
    quad=cv2.perspectiveTransform(np.float32([[[620,20],[1310,20],[1310,1060],[620,1060]]]),H.astype(np.float32))[0]
    m=np.zeros((1080,1920),np.uint8);cv2.fillPoly(m,[quad.astype(np.int32)],255)
    u=max(1,min(6,620/max(60,quad[1,0]-quad[0,0])));u=float(np.clip(u,1,5));x0,y0=np.maximum(quad.min(0)-30,0).astype(int);x1,y1=np.minimum(quad.max(0)+30,[1920,1080]).astype(int)
    a=cv2.resize(prev[y0:y1,x0:x1],None,fx=u,fy=u,interpolation=2);mm=cv2.resize(m[y0:y1,x0:x1],(a.shape[1],a.shape[0]),interpolation=0);G=g(F[i]);b=cv2.resize(G[y0:y1,x0:x1],None,fx=u,fy=u,interpolation=2)
    try:h,n=hom(a,b,mm)
    except Exception as e:print(i,'stop',e);break
    S=np.array([[u,0,-x0*u],[0,u,-y0*u],[0,0,1.]]);H=np.linalg.inv(S)@h@S@H;H/=H[2,2];Hs.append(H);prev=G
    if i%12==0:print(i,n,round(u,1),quad.astype(int).tolist())
np.save(sys.argv[2]+'/Hs.npy',np.array(Hs))
o=[]
for i in (0,12,24,36,48,64,80,100,120,140,155,169):
    if i>=len(Hs):continue
    w=cv2.warpPerspective(F[i],np.linalg.inv(Hs[i]),(1920,1080));o.append(cv2.putText(cv2.resize(w[:,500:1420],(460,540),interpolation=3),str(i),(5,30),0,1,(0,255,255),2))
cv2.imwrite(sys.argv[2]+'/check.jpg',np.vstack([np.hstack(o[:6]),np.hstack(o[6:]+[o[0]*0]*(12-len(o)))]))
