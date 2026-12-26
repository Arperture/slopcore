# strip.py out clip cols width frames...  (local frame numbers; clip from fx if there)
import sys,cv2,numpy as np,os,subprocess as sp
def grab(p,want):
    c=cv2.VideoCapture(p);r={};i=0;m=max(want)
    while i<=m:
        ok,f=c.read()
        if not ok:break
        if i in want:r[i]=f
        i+=1
    return r
o,p,cols,w=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]);fr=[]
for a in sys.argv[5:]:
    q=[int(x) for x in a.split('-')];fr+=list(range(q[0],q[1]+1,q[2] if len(q)>2 else 1)) if len(q)>1 else q
if '/' not in p:p=next(x for x in(f'/tmp/r2/new/{p}.mp4',f'/tmp/w/v3/fx/{p}.mp4',f'/tmp/w/v3/out/{p}.mp4') if os.path.exists(x) and not(p.startswith('=')))
g=grab(p,set(fr));T=[]
for i in fr:
    if i not in g:continue
    f=cv2.resize(g[i],(w,w*9//16),interpolation=cv2.INTER_AREA);cv2.putText(f,str(i),(6,22),0,.7,(0,0,0),4);cv2.putText(f,str(i),(6,22),0,.7,(255,255,255),1);T.append(f)
while len(T)%cols:T.append(np.zeros_like(T[0]))
cv2.imwrite(o,np.vstack([np.hstack(T[i:i+cols]) for i in range(0,len(T),cols)]),[1,85])
