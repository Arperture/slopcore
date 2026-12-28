from lib import *
F=load('F',130,154)
I=F[15].astype('float32');m=cv2.dilate((cv2.imread('/tmp/r2/fm/145.png',0)>10).astype('uint8'),np.ones((15,15)));m[:,:1150]=0
O=I.copy();ox,oy=900,380
def smp(xs,ys):return cv2.remap(I,np.float32(xs)[None],np.float32(ys)[None],1,borderMode=cv2.BORDER_REFLECT)[0]
ys_,_=np.nonzero(m)
for y in range(ys_.min(),ys_.max()+1):
    r=np.nonzero(m[y])[0]
    if not len(r):continue
    for run in np.split(r,np.nonzero(np.diff(r)>3)[0]+1):
        xl,xr=run[0]-1,run[-1]+1;x=run.astype('float32');w=xr-xl;Y=y-oy
        t=.024 if 225<Y<430 else 0
        if Y<225:
            R=smp(2*xr-x+3,np.full(len(x),y));L=smp(np.minimum(x,ox+402),np.full(len(x),y-(150 if Y>150 else 75)))
            a=np.clip((x-(ox+398))/7+.5,0,1)
        elif Y<430:
            L=np.mean([smp(np.full(len(x),xl-6-j),y-t*(x-xl)) for j in(0,5,10)],0);R=np.mean([smp(np.full(len(x),xr+6+j),y+t*(xr-x)) for j in(0,5,10)],0);a=(x-xl)/w
        else:
            L=smp(2*xl-x-2,y-2*t*(x-xl));R=smp(2*xr-x+2,y+2*t*(xr-x));c=xl+.5*w;b=min(30,w*.4)
            a=np.clip((x-c)/b+.5,0,1)
        O[y,run]=L*(1-a[:,None])+R*a[:,None]
cv2.imwrite('z/bench.png',O);cv2.imwrite('v/man.png',O[380:1080,900:1650])
