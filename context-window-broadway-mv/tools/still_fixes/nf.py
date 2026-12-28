# noir: everything grey except strongly saturated orange inside a head box
import sys,numpy as np
from PIL import Image,ImageFilter
src,dst=sys.argv[1:3];boxes=[tuple(map(int,b.split(","))) for b in sys.argv[3:]]
im=Image.open(src).convert('RGB');g=im.convert('L').convert('RGB');m=Image.new('L',im.size,0)
for b in boxes:
    c=im.crop(b[:4]);h,s,v=[np.asarray(x,dtype=np.int16) for x in c.convert('HSV').split()]
    k=(((h<24)|(h>248))&(s>(b[4] if len(b)>4 else 165))&(v>55)).astype(np.uint8)*255
    k=Image.fromarray(k).filter(ImageFilter.MedianFilter(5)).filter(ImageFilter.MaxFilter(3)).filter(ImageFilter.GaussianBlur(1.5));m.paste(k,b[:4])
g.paste(im,(0,0),m);g.save(dst,compress_level=3)
