import cv2,sys,numpy as np,subprocess as sp
from PIL import Image,ImageDraw,ImageFont
W,H=1920,1080
def frames(c):
    b=sp.run(['ffmpeg','-v','error','-i',f'out/{c}.mp4','-vf','scale=1920:1080:in_color_matrix=bt709:flags=area','-pix_fmt','bgr24','-f','rawvideo','-'],stdout=sp.PIPE).stdout
    return list(np.frombuffer(b,'uint8').reshape(-1,H,W,3))
def cuts(F):
    s=[cv2.resize(f,(96,54)).astype(int) for f in F];d=[0]+[np.abs(a-b).mean() for a,b in zip(s,s[1:])]
    return sorted(sorted(range(len(d)),key=lambda i:-d[i])[:3]),d
def enc(c,F,test):
    if test:
        for i in test:cv2.imwrite(f'z/fx{c}{i}.png',F[i])
        return
    p=sp.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-','-c:v','libx264','-crf','13','-preset','fast','-pix_fmt','yuv420p','-vf','scale=out_color_matrix=bt709','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709',f'fx/{c}.mp4'],stdin=sp.PIPE)
    for f in F:p.stdin.write(f.tobytes())
    p.stdin.close();p.wait()
def grey(f):return cv2.cvtColor(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),cv2.COLOR_GRAY2BGR)
def unstar(f):
    h=cv2.cvtColor(f,cv2.COLOR_BGR2HSV);m=((h[...,1]>110)&(h[...,2]>90)&((h[...,0]<22)|(h[...,0]>170))).astype('uint8')
    m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((5,5)))
    n,_,s,_=cv2.connectedComponentsWithStats(m)
    b=[t for t in s[1:] if t[4]>300]
    if len(b)<2:return f,len(b)
    x,y,w,hh,_=min(b,key=lambda t:t[0]);p=14
    x0,y0,x1,y1=x-p,y-p,x+w+p,y+hh+p
    # hair copied from just below, feathered
    dy=hh+2*p; a=f[y0:y1,x0:x1].astype('float32');q=f[y0+dy:y1+dy,x0-6:x1-6].astype('float32')
    g=np.zeros(a.shape[:2],'float32');cv2.ellipse(g,((x1-x0)//2,(y1-y0)//2),((x1-x0)//2-5,(y1-y0)//2-5),0,0,360,1,-1);g=cv2.GaussianBlur(g,(0,0),3)[...,None]
    f=f.copy();f[y0:y1,x0:x1]=(a*(1-g)+q*g).astype('uint8');return f,2
def ui(bar):
    S=2;im=Image.new('RGBA',(W*S,H*S),(0,0,0,0));d=ImageDraw.Draw(im)
    F=lambda z:ImageFont.truetype(FONT,z*S)
    def box(x0,y0,x1,y1,r,fill,ol=None):d.rounded_rectangle([x0*S,y0*S,x1*S,y1*S],r*S,fill=fill,outline=ol,width=3 if ol else 0)
    box(531,394,1040,484,20,(70,73,84,255));d.text((562*S,439*S),"Hi. It's me. Tell me everything.",font=F(30),fill=(222,220,216,255),anchor='lm')
    if bar:box(531,722,1388,806,14,(74,44,36,255),(217,119,87,255));d.text((562*S,764*S),"Your context is full. Please start a new chat.",font=F(33),fill=(250,238,230,255),anchor='lm')
    else:box(531,722,1388,806,14,(1,16,20,255))
    box(531,818,1388,890,14,(46,49,59,255),(84,88,99,255))
    return cv2.resize(np.array(im)[:,:,[2,1,0,3]],(W,H),interpolation=cv2.INTER_AREA).astype('float32')
if __name__=='__main__':
    c=sys.argv[1];test=[int(x) for x in sys.argv[2:]];F=frames(c);k,d=cuts(F);print(c,len(F),k)
    if c in'JK':
        z={'J':106,'K':53}[c];print('grey until',z);F[:z]=[grey(f) for f in F[:z]]
        if c=='J':
            r=[unstar(f) for f in F[170:]];print('no star found',sum(x[1]<2 for x in r),'of',len(r));F[170:]=[x[0] for x in r]
    if c=='P':
        FONT=sp.check_output(['fc-match','-f','%{file}','Inter:medium'],text=True);print(FONT)
        lut=lambda g:(255*(np.arange(256)/255)**(1/g)).round().clip(0,255).astype('uint8')
        z=[i for i in k if 140<i<165][0]
        G=[cv2.resize(cv2.LUT(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY),lut(2)),(960,540)) for f in F]
        ref=len(F)-10
        M=np.eye(2,3,dtype='float32');Ms={ref:M.copy()};sc=np.array([[1,1,2],[1,1,2]],'float32')
        for rng in (range(ref-1,z-1,-1),range(ref+1,len(F))):
            M=np.eye(2,3,dtype='float32')
            for i in rng:
                e,M=cv2.findTransformECC(G[i],G[ref],M,cv2.MOTION_AFFINE,(3,40,1e-5),None,5);Ms[i]=M.copy()
        print('zoom',Ms[z][0,0],Ms[len(F)-1][0,0])
        A,B=ui(0),ui(1);on=z+34
        for i in range(len(F)):
            F[i]=cv2.LUT(F[i],lut(1.15 if i<z else 1.3))
            if i>=z:
                t=min(1,max(0,(i-on)/4));u=cv2.warpAffine(A*(1-t)+B*t,Ms[i]*sc,(W,H),flags=cv2.INTER_LINEAR|cv2.WARP_INVERSE_MAP)
                a=u[...,3:]/255;g=cv2.resize(cv2.GaussianBlur(cv2.resize(u[...,:3]*a,(480,270)),(0,0),12),(W,H))
                F[i]=(F[i]*(1-a)+u[...,:3]*a*.92+g*.10).clip(0,255).astype('uint8')
    enc(c,F,test)
