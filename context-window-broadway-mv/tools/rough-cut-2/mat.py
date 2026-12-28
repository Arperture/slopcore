from lib import *
from rembg import new_session,remove
import time,sys
F=load('F',28,156);s=new_session('birefnet-general-lite')
t0=time.time()
for i in range(143,154):
    cv2.imwrite(f'/tmp/r2/fm/{i}.png',remove(F[i-28][:,:,::-1],session=s,only_mask=True))
    if i in(31,45,150):print(i,time.time()-t0,flush=True)
