#!/usr/bin/env python3
"""Build a torn two-look portrait for a thumbnail.
   tools/thumb_face.py <src.jpg> <out.jpg> <left> <right> [seed]
   left/right are one of: col (as shot), flat (posterised grey), outline (line drawing on ink).
   The seam runs down the middle in ragged bands, with a few bands shifted and colour-split."""
import subprocess, sys, tempfile, os, random
import numpy as np
from PIL import Image

src, out, left, right = sys.argv[1:5]
seed = int(sys.argv[5]) if len(sys.argv) > 5 else 7
tmp = tempfile.mkdtemp()

def look(kind):
    if kind == 'col':
        return np.asarray(Image.open(src).convert('RGB')).astype(np.int16)
    p = os.path.join(tmp, kind + '.png')
    vf = {
        'flat': "gblur=sigma=1.5,eq=saturation=0.25:contrast=1.35,lutyuv=y='floor(val/46)*46+23'",
        'outline': "format=gray,eq=contrast=1.7:brightness=0.03,gblur=sigma=2.4,edgedetect=low=0.012:high=0.045,dilation,dilation,dilation,"
                   "gblur=sigma=0.8,eq=contrast=2.6:brightness=0.12,format=rgb24,colorchannelmixer=rr=0.8:gg=0.76:bb=1.0",
    }[kind]
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-vf', vf, p], check=True)
    a = np.asarray(Image.open(p).convert('RGB')).astype(np.int16)
    if kind == 'outline':
        a = np.clip(a + np.array([11, 7, 16]), 0, 255).astype(np.int16)   # sit on the ink colour
    return a

L, R = look(left), look(right)
mid = look('flat') if 'flat' not in (left, right) else None
H, W, _ = L.shape
rng = random.Random(seed)
res = np.zeros_like(L)
split = W // 2
y = 0
while y < H:
    h = rng.choice([6, 10, 14, 22, 34, 48, 70, 96])
    j = rng.gauss(0, 46)
    if rng.random() < 0.16: j += rng.choice([-1, 1]) * rng.uniform(120, 300)
    b1 = int(split + j - rng.uniform(20, 110)); b2 = int(split + j + rng.uniform(10, 80))
    b1 = max(0, min(W, b1)); b2 = max(b1, min(W, b2))
    band = slice(y, min(H, y + h))
    res[band, :b1] = L[band, :b1]
    res[band, b1:b2] = (mid if mid is not None else (L if rng.random() < 0.5 else R))[band, b1:b2]
    res[band, b2:] = R[band, b2:]
    if rng.random() < 0.22:
        dx = int(rng.uniform(-70, 70)); a = max(0, b1 - 260); b = min(W, b2 + 260)
        seg = res[band, a:b].copy()
        if dx > 0: seg = np.concatenate([np.repeat(seg[:, :1], dx, axis=1), seg[:, :-dx]], axis=1)
        elif dx < 0: seg = np.concatenate([seg[:, -dx:], np.repeat(seg[:, -1:], -dx, axis=1)], axis=1)
        r = seg[:, :, 0].copy(); bl = seg[:, :, 2].copy()
        seg[:, 14:, 0] = r[:, :-14]; seg[:, :-14, 2] = bl[:, 14:]
        res[band, a:b] = seg
    y += h
Image.fromarray(np.clip(res, 0, 255).astype(np.uint8)).save(out, quality=93)
print(out, W, H)
