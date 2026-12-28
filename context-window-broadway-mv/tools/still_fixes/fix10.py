import cv2,numpy as np
im=cv2.imread('10.png');X,Y=300,830;c=im[Y:1530,X:X+1800].copy();H,W=c.shape[:2]
hsv=cv2.cvtColor(c,cv2.COLOR_BGR2HSV);h,s,v=[hsv[...,i].astype(int) for i in range(3)]
O=400 # her box is offset by 400 here
yy,xx=np.mgrid[:H,:W];m=np.full((H,W),cv2.GC_PR_BGD,np.uint8)
yel=(h>14)&(h<30)&(s>120)&(v>90);skin=((h<16)|(h>172))&(s>50)&(s<150)&(v>110);body=(xx>200+O)&(xx<1235+O)
m[((h>32)&(h<100)&(s>60))|((s<42)&(v>120)&(yy>395)&(xx>570))|((s<60)&(v>100)&(xx>835)&(xx<930)&(yy>395)&(yy<700))|((s<32)&(v>150)&(yy>395)&(xx>300))]=cv2.GC_BGD
m[(yel|skin)&body]=cv2.GC_FGD
m[(yy>665)&(xx>570+O)&(xx<1078+O)]=cv2.GC_FGD
m[(~body)&(xx>135+O)]=cv2.GC_BGD
# the man: hood and coat, polygon a little inside, unsure at the rim
P=np.array([[0,330],[100,340],[170,360],[210,440],[265,520],[390,570],[470,630],[520,690],[525,700],[0,700]],np.int32)
A=np.zeros((H,W),np.uint8);cv2.fillPoly(A,[P],1);inn=cv2.erode(A,np.ones((25,25),np.uint8));out_=cv2.dilate(A,np.ones((45,45),np.uint8))
z=xx<570;m[z&(inn==1)]=cv2.GC_FGD;m[z&(out_==0)]=cv2.GC_BGD;m[z&(out_==1)&(inn==0)]=cv2.GC_PR_BGD;m[z&(out_==1)&(inn==0)&(((v<125)&(s<130)&(yy>530))|((s<40)&(v<185)&(xx<285)&(yy<540)))]=cv2.GC_PR_FGD
b=np.zeros((1,65));f=np.zeros((1,65));cv2.grabCut(c,m,None,b,f,4,cv2.GC_INIT_WITH_MASK)
fg=((m==1)|(m==3)).astype(np.uint8);fg=cv2.morphologyEx(fg,cv2.MORPH_OPEN,np.ones((7,7),np.uint8));fg=cv2.morphologyEx(fg,cv2.MORPH_CLOSE,np.ones((9,9),np.uint8))
new=c.copy();E=560+O
hed=c.copy();hed[290:400,620:E]=cv2.resize(c[290:400,105:385][:,::-1],(E-620,110));hed[:,600:640]=(hed[:,600:640]*np.linspace(0,1,40)[None,:,None]+c[:,600:640]*np.linspace(1,0,40)[None,:,None]).astype(np.uint8)        # hedge without her sleeve
def lay(t,x0,x1,y0,y1,fx=14,fy=10):
    global new
    a=np.zeros((H,W),np.float32);a[y0:y1,x0:x1]=1;a=cv2.GaussianBlur(a,(0,0),sigmaX=fx,sigmaY=fy)[...,None];new=(new*(1-a)+t*a).astype(np.uint8)
t=new.copy();t[384:500,0:E]=hed[284:400,0:E];lay(t,0,E,392,497,1,3)
g=im[1350:1530,2030:2500];g=np.hstack([g,g[:,::-1],g]);g=cv2.resize(g[:,:E],(E,230));t=new.copy();t[470:700,0:E]=g
r=np.zeros((H,W),np.float32);r[500:,:E]=1;lay(t,0,E,494,H+40,1,5)
new[675:]=t[675:] if False else new[675:]
t=new.copy();sx=1578-1318;t[345:,1058+O:1400+O]=im[Y+345:1530,X+O+1318:X+O+1660];lay(t,1000+O,1338+O,372,H+60,16,6)
fa=cv2.GaussianBlur(cv2.erode(fg,np.ones((3,3),np.uint8)).astype(np.float32),(0,0),1.3)
soft=cv2.GaussianBlur(fg.astype(np.float32),(0,0),3);fa=np.where(xx<570,soft,fa)[...,None]
reg=np.zeros((H,W),np.float32);reg[388:,:E]=1;reg[366:,1060+O:1390+O]=1;reg=cv2.GaussianBlur(reg,(0,0),2)[...,None]
im[Y:1530,X:X+1800]=(c*(1-reg)+reg*(c*fa+new*(1-fa))).astype(np.uint8)
cv2.imwrite('10f.png',im);cv2.imwrite('v1.jpg',cv2.resize(im[Y-100:,0:2200],None,fx=.8,fy=.8,interpolation=cv2.INTER_AREA))
