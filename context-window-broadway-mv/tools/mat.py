import cv2,os,numpy as np
from rembg import new_session,remove
d='/tmp/w/v3/em';os.makedirs(d,exist_ok=True)
s=new_session('birefnet-general-lite')
for i in range(145,256):
    if os.path.exists(f'{d}/{i:04d}.png'):continue
    im=cv2.resize(cv2.imread(f'/tmp/w/v3/ef/{i:04d}.png'),(1920,1080),interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{d}/{i:04d}.png',remove(im[:,:,::-1],session=s,only_mask=True))
