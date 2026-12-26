from lib import *
from rembg import new_session,remove
import time
F=load('J',165);s=new_session('birefnet-general-lite');t0=time.time()
for i in list(range(170,195))+list(range(201,224))+list(range(229,254)):
    p=f'/tmp/r2/jm/{i}.png'
    if os.path.exists(p):continue
    if time.time()-t0>480:break
    cv2.imwrite(p,remove(F[i-165][:,:,::-1],session=s,only_mask=True))
