#!/usr/bin/env python3
"""Cut the performer out of a pink-backdrop clip, writing a WebM with an alpha channel for the wall scene.
   tools/key.py <in.mp4> public/key/<name>.webm [--floor 0.83] [--sat 0.47] [--fill 5000] [--closeup 1] [--size 720x1280] [--preview out.jpg]
   Run tools/manifest.py afterwards. Full-body shots: defaults. Close-ups: --floor 2 --sat 0.25 --closeup 1.
   Always make a --preview and look at it: the settings depend on the backdrop the clip was generated with.
   The backdrop is keyed by hue (so her darker shadow on it goes too). Below the floor line the pale floor is
   keyed as well; her legs and boots there are black, so nothing of her is lost. Small holes in the matte
   (pink reflections in the jacket) are filled, and pink spill at the edge is pulled back toward neutral."""
import subprocess, sys, numpy as np
from scipy import ndimage as ndi
a = sys.argv[1:]
src, dst = a[0], a[1]
opt = dict(zip(a[2::2], a[3::2]))
floor = float(opt.get('--floor', 0.83))
satmin = float(opt.get('--sat', 0.47))
maxfill = float(opt.get('--fill', 5000))
fillall = opt.get('--closeup', '0') == '1'   # close-up: her lips key as pink but are darker than the backdrop, so enclosed dark-pink holes are filled
Wd, Hd = map(int, opt.get('--size', '720x1280').split('x'))
fps = 30
dec = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', src, '-vf', f'fps={fps},scale={Wd}:{Hd}:force_original_aspect_ratio=increase:flags=lanczos,crop={Wd}:{Hd}', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-'], stdout=subprocess.PIPE)
enc = subprocess.Popen(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', f'{Wd}x{Hd}', '-r', str(fps), '-i', '-',
                        '-c:v', 'libvpx-vp9', '-pix_fmt', 'yuva420p', '-b:v', '0', '-crf', '24', '-g', '15', '-row-mt', '1', '-auto-alt-ref', '0', dst], stdin=subprocess.PIPE)
yy = np.arange(Hd)[:, None] / Hd
n = 0
while True:
    buf = dec.stdout.read(Wd * Hd * 3)
    if len(buf) < Wd * Hd * 3: break
    im = np.frombuffer(buf, np.uint8).reshape(Hd, Wd, 3).astype(np.float32) / 255
    r, g, b = im[..., 0], im[..., 1], im[..., 2]
    mx, mn = im.max(-1), im.min(-1)
    sat = (mx - mn) / (mx + 1e-4)
    # "pinkness": red on top, blue in the middle, green well below both
    pink = np.clip((r - g) * 2.2 - np.abs((r + g) / 2 - b) * 1.2, 0, 1) * (r >= b) * (b > g)
    key = np.clip((pink - 0.16) / 0.22, 0, 1) * np.clip((sat - satmin) / 0.13, 0, 1)   # skin under pink light is far less saturated
    # the pale floor: bright, low green relative to red/blue, only below the floor line
    # at and below the floor line only her dark trousers and boots are kept
    notdark = np.clip((mx - 0.30) / 0.16, 0, 1) * (yy > floor - 0.035)
    key = np.maximum(key, notdark)
    alpha = 1 - key
    solid = alpha > 0.5
    # fill holes inside her: small ones always, bigger ones only when they are not pure backdrop
    # (a gap between arm and body is pure backdrop and must stay open; a reflection or her lips is not)
    holes = ~solid
    lab, k = ndi.label(holes)
    if k:
        idx = range(1, k + 1)
        sizes = ndi.sum(holes, lab, idx); purity = ndi.mean(key, lab, idx); green = ndi.mean(g, lab, idx)
        border = np.unique(np.concatenate([lab[0], lab[-1], lab[:, 0], lab[:, -1]]))
        fill = [i for i in idx if i not in border and ((fillall and green[i - 1] < 0.40) or sizes[i - 1] < 500 or (sizes[i - 1] < maxfill and purity[i - 1] < 0.9))]
        solid = solid | np.isin(lab, fill)
    lab, k = ndi.label(solid)
    if k > 1:
        sizes = ndi.sum(solid, lab, range(1, k + 1))
        solid = np.isin(lab, 1 + np.where(sizes > 0.02 * sizes.max())[0])
    # opaque inside, soft at the edge
    inside = ndi.binary_erosion(solid, iterations=3)
    alpha = np.where(inside, 1.0, alpha * solid)
    alpha = ndi.gaussian_filter(ndi.grey_erosion(alpha, size=3), 0.8)
    # despill: where the matte is soft, pull red/blue down toward green+a little
    edge = (alpha < 0.98)[..., None]
    lim = np.maximum(g, (g + b) / 2)[..., None]
    out = np.where(edge, np.minimum(im, lim + 0.12), im)
    rgba = np.dstack([np.clip(out, 0, 1), alpha])
    enc.stdin.write((rgba * 255).astype(np.uint8).tobytes())
    if n in (20, 90, 150, 215, 262) and '--preview' in opt:
        from PIL import Image
        bgp = np.zeros((Hd, Wd, 3), np.float32); bgp[..., 1] = 0.55; bgp[(np.indices((Hd, Wd)).sum(0) // 40) % 2 == 0] = (0.1, 0.2, 0.6)
        comp = out * alpha[..., None] + bgp * (1 - alpha[..., None])
        Image.fromarray((comp * 255).astype(np.uint8)).save(opt['--preview'].replace('.jpg', f'_{n}.jpg'), quality=88)
    n += 1
enc.stdin.close(); enc.wait(); print(dst, n, 'frames')
