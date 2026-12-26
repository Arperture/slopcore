import cv2,numpy as np,subprocess
def rd(p):
    c=cv2.VideoCapture(p);o=[]
    while 1:
        k,f=c.read()
        if not k:return o
        o.append(f)
A=rd('/tmp/muse/cur1080.mp4')[:129];E=rd('/tmp/muse/ext.mp4')
st=[np.abs(cv2.resize(E[i],(480,270)).astype(np.int16)-cv2.resize(E[i-1],(480,270))).mean() for i in range(1,96)]
dup=[i for i in range(20,95) if st[i-1]<.5*np.median(st[max(0,i-6):i+5])];print('dups',dup)
E=[e for i,e in enumerate(E) if i not in dup][:82]
q=np.linspace(1,99,40);lut=np.zeros((256,1,3),np.uint8)
for c in range(3):
    s,t=np.percentile(E[0][...,c],q),np.percentile(A[128][...,c],q)
    k,b=np.polyfit(s,t,1);print(c,round(k,3),round(b,2));lut[:,0,c]=np.clip(np.arange(256)*k+b,0,255).round()
F=A+[cv2.LUT(e,lut) for e in E]
print(len(F),'seam means',F[128].mean((0,1)).round(1),F[129].mean((0,1)).round(1))
p=subprocess.Popen('ffmpeg -v error -y -f rawvideo -pix_fmt rgb24 -s 1920x1080 -r 24 -i - -vf scale=out_color_matrix=bt709:out_range=tv,setsar=1 -c:v libx264 -crf 15 -preset fast -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 seg/C.mp4'.split(),stdin=subprocess.PIPE)
for f in F:p.stdin.write(cv2.cvtColor(f,4).tobytes())
p.stdin.close();p.wait()
t=[cv2.resize(F[i],(960,540)) for i in(110,122,128,129,136,150,165,180,190,197,204,210)]
cv2.imwrite('c.jpg',np.vstack([np.hstack(t[k:k+3]) for k in range(0,12,3)]))
