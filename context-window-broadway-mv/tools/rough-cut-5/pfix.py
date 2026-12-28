# The ending, step 1: TV picture, brightness, and the camera move on the laptop. Step 2 is chat.py.

from lib import *


F=load('/tmp/w/v3/out/P.mp4');n=len(F)
# TV picture carries over from the shot before
O=cv2.imread('/tmp/r2/z/Ol.png');qs=np.float32([(692,259),(1395,263),(1390.5,771),(698,784)]);qd=np.float32([(1199.5,386),(1401,384.5),(1394.5,543.5),(1195.5,546.5)])
M=cv2.getPerspectiveTransform(qs,qd);o=cv2.warpPerspective(cv2.GaussianBlur(O,(0,0),1.6),M,(W,H)).astype('float32')
m=np.zeros((H,W),'uint8');cv2.fillConvexPoly(m,np.int32(qd*16),255,cv2.LINE_AA,4);m=cv2.GaussianBlur(m,(0,0),.8)[...,None]/255.
o=np.clip(o*np.float32((1.25,1.12,1.08))+np.float32((9,6,4)),0,255)
flash=next(i for i in range(5,20) if F[i][390:540,1210:1390].mean()>F[0][390:540,1210:1390].mean()*1.5);print('flash',flash)
for i in range(flash):F[i]=(F[i]*(1-m)+o*m).clip(0,255).astype('uint8')
# brightness pulse: match to the frames around it
small=lambda f:cv2.GaussianBlur(cv2.resize(f,(96,54),interpolation=cv2.INTER_AREA).astype('float32'),(0,0),4)
a,b=282,304;la,lb=small(F[a]),small(F[b]);print('before',[round(float(F[i].mean()),1) for i in range(278,310,3)])
for i in range(a+1,b):
    k=(i-a)/(b-a);g=np.clip((la*(1-k)+lb*k+2)/(small(F[i])+2),.4,1.6);F[i]=(F[i]*cv2.resize(g,(W,H),interpolation=cv2.INTER_CUBIC)).clip(0,255).astype('uint8')
print('after',[round(float(F[i].mean()),1) for i in range(278,310,3)])
lut=lambda g:(255*(np.arange(256)/255)**(1/g)).round().clip(0,255).astype('uint8')
d=[np.abs(cv2.resize(F[i],(160,90)).astype(int)-cv2.resize(F[i-1],(160,90))).mean() for i in range(1,n)];z=140+int(np.argmax(d[139:165]));print('cut',z)
G=[cv2.resize(cv2.LUT(cv2.cvtColor(f,6),lut(2)),(960,540)) for f in F];ref=n-10;Ms={ref:np.eye(2,3,dtype='float32')};sc=np.float32([[1,1,2],[1,1,2]])
for rng in(range(ref-1,z-1,-1),range(ref+1,n)):
    M=np.eye(2,3,dtype='float32')
    for i in rng:e,M=cv2.findTransformECC(G[i],G[ref],M,cv2.MOTION_AFFINE,(3,40,1e-5),None,5);Ms[i]=M.copy()
for i in range(n):F[i]=cv2.LUT(F[i],lut(1.15 if i<z else 1.3))
save('Pbase',F);np.savez('/tmp/r2/new/Pbase.npz',z=z,ref=ref,**{f'm{i}':m for i,m in Ms.items()})
