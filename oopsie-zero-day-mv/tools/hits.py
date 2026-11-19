#!/usr/bin/env python3
"""hits.py: kick/snare/hat hits and per-frame levels, snapped to a known bar grid (build/downbeats.json).
Uses the transient detectors from beatmap.py; the grid comes from Suno's beat analysis, because this
song's swing fools the tempo fitter. Writes remotion/src/beatmap.json."""
import json, sys, os
import numpy as np, librosa
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from beatmap import spec, flux, transients, per_frame, SR, HOP

song, grid_fn, out, fps = sys.argv[1], sys.argv[2], sys.argv[3], 30
G = json.load(open(grid_fn)); downs = np.array(G['downbeats'])
y, _ = librosa.load(song, sr=SR, mono=True); dur = len(y) / SR; nfr = int(np.ceil(dur * fps))
# 16th grid inside every bar, extended one bar either side
bars = np.concatenate([[downs[0] - (downs[1] - downs[0])], downs, [downs[-1] + (downs[-1] - downs[-2])]])
g16 = np.concatenate([b0 + (b1 - b0) * np.arange(16) / 16 for b0, b1 in zip(bars[:-1], bars[1:])])
g8 = g16[::2]
Sp, fp = spec(y, 1024)
low, mid, high = flux(Sp, fp, 20, 150), flux(Sp, fp, 1000, 5000), flux(Sp, fp, 7000, 16000)
hits = {}
for k, e, d, grid, tol in (('kick', low, .3, g16, .04), ('snare', mid, .3, g8, .045), ('hat', high, .2, g16, .035)):
    c = transients(e, delta=d, wait=.08); fi = np.clip((c * SR / HOP).astype(int), 0, len(e) - 1); v = e[fi]; ok = v > .3
    if k == 'snare':
        band = Sp[(fp >= 1000) & (fp < 8000)][:, np.minimum(fi + 1, Sp.shape[1] - 1)] ** 2 + 1e-12
        ok &= np.exp(np.log(band).mean(0)) / band.mean(0) > .25
    hits[k] = [round(float(t), 4) for t, x in zip(c, ok) if x and np.abs(grid - t).min() < tol]
S2, f2 = spec(y, 2048); P2 = S2 ** 2
levels = {'mix': per_frame(librosa.feature.rms(y=y, hop_length=HOP)[0], fps, nfr)}
for name, (lo, hi) in {'low': (20, 150), 'mid': (150, 2500), 'high': (5000, 16000)}.items():
    levels[name] = per_frame(np.sqrt(P2[(f2 >= lo) & (f2 < hi)].mean(0)), fps, nfr)
json.dump({'fps': fps, 'duration': round(dur, 3), 'hits': hits, 'levels': levels}, open(out, 'w'), separators=(',', ':'))
print('duration', round(dur, 3), '| hits', {k: len(v) for k, v in hits.items()})
# where in the bar do kicks and snares fall? (sanity check of the grid)
for k in ('kick', 'snare'):
    pos = [int(np.abs(g16 - t).argmin()) % 16 for t in hits[k]]
    print(k, 'by 16th position:', np.bincount(pos, minlength=16).tolist())
# per-section loudness
mix = np.array(levels['mix'])
for a, b in zip(downs[::4], list(downs[4::4]) + [dur]): print(f'{a:6.1f}-{b:6.1f}s mix {mix[int(a*fps):int(b*fps)].mean():.2f}', end=' | ')
print()
