# The ending: TV picture, brightness and the laptop screen, with small messages (Drew, 2026-12-27)
from lib import *
import sys
from PIL import Image,ImageDraw,ImageFont
FONT=sp.check_output(['fc-match','-f','%{file}','Inter:medium'],text=True)
def ui(bar):
    S=2;im=Image.new('RGBA',(W*S,H*S),(1,16,22,0));d=ImageDraw.Draw(im)
    F=lambda z:ImageFont.truetype(FONT,z*S)
    c=Image.new('L',(W*S,H*S),0);ImageDraw.Draw(c).rectangle([496*S,330*S,1420*S,893*S],fill=255)
    al=cv2.GaussianBlur(np.array(c),(0,0),14);im=Image.fromarray(np.dstack([np.full_like(al,1),np.full_like(al,17),np.full_like(al,23),al]));d=ImageDraw.Draw(im)
    def box(x0,y0,x1,y1,r,fill,ol=None):d.rounded_rectangle([x0*S,y0*S,x1*S,y1*S],r*S,fill=fill,outline=ol,width=4 if ol else 0)
    # small, like a real chat window: one greeting at the top, one thin notice above the message box
    box(500,330,1010,392,18,(70,73,84,255));d.text((526*S,361*S),"Hi. It's me. Tell me everything.",font=F(28),fill=(230,228,224,255),anchor='lm')
    if bar:box(500,744,1198,802,14,(84,44,32,255),(217,119,87,255));d.text((526*S,773*S),"Your context is full. Please start a new chat.",font=F(28),fill=(255,244,236,255),anchor='lm')
    box(500,818,1418,876,14,(46,49,59,255),(84,88,99,255))
    return cv2.resize(np.array(im)[:,:,[2,1,0,3]],(W,H),interpolation=cv2.INTER_AREA).astype('float32')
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
A,B=ui(0),ui(1);on=z+34
for i in range(n):
    F[i]=cv2.LUT(F[i],lut(1.15 if i<z else 1.3))
    if i>=z:
        t=min(1,max(0,(i-on)/4));u=cv2.warpAffine(A*(1-t)+B*t,Ms[i]*sc,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP);a_=u[...,3:]/255
        g=cv2.resize(cv2.GaussianBlur(cv2.resize(u[...,:3]*a_,(480,270)),(0,0),12),(W,H));F[i]=(F[i]*(1-a_)+u[...,:3]*a_*.94+g*.10).clip(0,255).astype('uint8')
L=[0,5,flash-1,flash,z,z+20,z+36,284,290,296,304,n-1];sheet('/tmp/r2/v/P5.jpg',[F[i] for i in L],4,640,L);cv2.imwrite('/tmp/r2/v/p5.jpg',F[-10]);cv2.imwrite('/tmp/r2/v/tv.png',cv2.resize(F[3][340:600,1120:1500],(1140,780),interpolation=2))
save('P5',F)
