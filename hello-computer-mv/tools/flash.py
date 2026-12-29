#!/usr/bin/env python3
"""Look for flashes and single-frame pops in a rendered file.   tools/flash.py <file.mp4>
   A flash is the picture jumping brighter or darker and back again: two opposite jumps of at least a tenth of the
   brightness range over at least a quarter of the frame. More than three in any one second can trigger seizures in
   photosensitive viewers and reads as a fault to everyone else, so that fails. A pop is one frame brighter or
   darker than both its neighbours: usually a render fault, or a hit drawn for a single frame (ramp it over three).
   A hard cut is one jump, not a flash; a white hit on a cut counts as one flash. This does not see small strobing
   areas (under a quarter of the frame); look at the stills for those."""
import subprocess, sys
import numpy as np
if len(sys.argv) < 2: sys.exit(__doc__)
f = sys.argv[1]
num, den = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=r_frame_rate', '-of', 'csv=p=0', f], capture_output=True, text=True).stdout.strip().split(',')[0].split('/')
fps = float(num) / float(den)
W, H = 96, 54
raw = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-i', f, '-an', '-vf', f'scale={W}:{H}:flags=area,format=gray', '-f', 'rawvideo', '-'], capture_output=True, check=True).stdout
n = len(raw) // (W * H)
if n < 3: sys.exit(f'{f}: no frames read')
y = (np.frombuffer(raw[:n * W * H], dtype=np.uint8).reshape(n, W * H).astype(np.float32) / 255) ** 2.2     # linear light
d = y[1:] - y[:-1]
darker = np.minimum(y[1:], y[:-1])
up = ((d >= 0.1) & (darker < 0.8)).mean(axis=1) >= 0.25          # jump i happens between frame i and i + 1
down = ((d <= -0.1) & (darker < 0.8)).mean(axis=1) >= 0.25
jumps = [(i + 1, 1 if up[i] else -1) for i in range(n - 1) if up[i] or down[i]]
flashes, last = [], None
for fr, sign in jumps:                                           # an opposite pair within a third of a second
    if last and sign != last[1] and fr - last[0] <= fps / 3: flashes.append(last[0]); last = None
    else: last = (fr, sign)
t = lambda fr: f'{fr / fps:.2f}'
worst, at = 0, 0
for i, fr in enumerate(flashes):
    c = sum(1 for g in flashes[i:] if g - fr < fps)
    if c > worst: worst, at = c, fr
m = y.mean(axis=1)
pops = [i for i in range(1, n - 1) if (m[i] - m[i - 1]) * (m[i] - m[i + 1]) > 0 and min(abs(m[i] - m[i - 1]), abs(m[i] - m[i + 1])) > 0.03]
print(f'flashes: {len(flashes)} in {n / fps:.0f} s, at most {worst} in one second' + (f' (from {t(at)} s)' if worst > 1 else '') + ('  -> FAILS: more than 3 a second' if worst > 3 else ''))
if flashes: print('  at ' + ', '.join(t(fr) for fr in flashes[:40]) + (' ...' if len(flashes) > 40 else ''))
print(f'single-frame pops: {len(pops)}' + (': ' + ', '.join(t(i) for i in pops[:40]) + (' ...' if len(pops) > 40 else '') if pops else ''))
sys.exit(1 if worst > 3 else 0)
