from lib import *
import pickle
Hs=pickle.load(open('/tmp/r2/z/H.pkl','rb'));F=load('F',28,102)
X0,X1,Y0,Y1=-300,W+300,0,H   # ref-frame plate canvas
def mk(ref,src,name):
    T=np.float32([[1,0,300],[0,1,0],[0,0,1]]);S=[];M=[]
    for i in src:
        A=T@Hs[i];S.append(cv2.warpPerspective(F[i-28],A,(W+600,Y1)))
        m=cv2.dilate((cv2.imread(f'/tmp/r2/fm/{i}.png',0)>10).astype('uint8'),np.ones((17,17)))
        h=cv2.cvtColor(F[i-28],cv2.COLOR_BGR2HSV);
        m=255-m*255;M.append(cv2.warpPerspective(m,A,(W+600,Y1))>250)
    S=np.stack(S);M=np.stack(M);out=np.zeros(S.shape[1:],'uint8');n=M.sum(0)
    for y in range(0,Y1,60):
        s=S[:,y:y+60].astype('float32');s[~M[:,y:y+60]]=np.nan
        with np.errstate(all='ignore'):
            import warnings;warnings.simplefilter('ignore');q=np.nanmedian(s,0)
        out[y:y+60]=np.nan_to_num(q)
    cv2.imwrite(f'/tmp/r2/z/{name}.png',out);cv2.imwrite(f'/tmp/r2/z/{name}_n.png',(n>0).astype('uint8')*255)
mk(50,range(30,63,2),'p1');mk(86,range(72,101,2),'p2')
