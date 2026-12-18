#!/usr/bin/env python3
"""Fetch finished lip-sync clips, prepare them for the edit and measure their sync against the song.
   tools/lip_fetch.py <urls.json> [--wall]      urls.json: {"l01": "https://...", "l02": "/path/or/url", ...}
   A lip-sync clip comes back carrying its audio window, and her mouth follows that soundtrack. Comparing it with
   the window the model was given says where the clip sits against the song, which cannot be judged from stills.
   Per clip it prints:
     offset   how late (+) or early (-) the clip's sound is against its window
     match    1 = the model copied the window, under about 0.2 = it sang the line again in its own time
     phrases  the offset of each sung phrase on its own, when the window holds more than one
   and a verdict:
     in sync              use lip(..., start = clips.json s)
     shift                use the start it prints (s minus the offset)
     DRIFTS               the phrases sit at different offsets (models shorten or stretch the pauses), so no single
                          start holds: end the shot before the pause, or split it there and give each part the start
                          printed for its phrase, or make the take again
     RE-SUNG              placed by loudness only; numbers cannot prove this one, so Drew judges it by eye
     REGENERATE           the clip does not follow this window at all"""
import json, os, subprocess, sys
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, here)
from lipwin import pcm, window, source, voiced, level, lag
R = 8000
args = [a for a in sys.argv[1:] if not a.startswith('--')]
wall = ['--wall'] if '--wall' in sys.argv else []
urls = json.load(open(args[0]))
clips = {c['id']: c for c in json.load(open('audio/clips.json'))}
os.makedirs('raw', exist_ok=True)

def measure(a, b):
    """a = the clip's sound, b = the window it was given. Returns (offset s, match, how, [(from, to, offset s)])."""
    k, m = lag(a, b, -R, R)                                    # the waveforms, +-1 s
    how = 'copied'
    if m < 0.2:                                                # not a copy: line up the loudness instead (10 ms steps)
        ea, eb = np.log10(level(a, R) + 1e-4), np.log10(level(b, R) + 1e-4)
        ke, me = lag(ea - ea.mean(), eb - eb.mean(), -100, 100)
        if me < 0.6: return k / R, m, 'none', []
        k, how = ke * (R // 100), 're-sung'
    parts = []
    for p0, p1 in voiced(b, R, least=0.6):                     # each sung phrase on its own, +-0.6 s around the whole
        if how == 'copied':
            seg = np.zeros_like(b); i, j = int(p0 * R), int(p1 * R); seg[i:j] = b[i:j]
            kp, mp = lag(a, seg, k - int(0.6 * R), k + int(0.6 * R))
            if mp >= 0.2: parts.append((p0, p1, kp / R))
        else:
            ea, eb = np.log10(level(a, R) + 1e-4), np.log10(level(b, R) + 1e-4)
            seg = np.zeros_like(eb); i, j = int(p0 * 100), int(p1 * 100); seg[i:j] = eb[i:j] - eb[i:j].mean()
            kp, mp = lag(ea - ea.mean(), seg, k // (R // 100) - 60, k // (R // 100) + 60)
            if mp >= 0.5: parts.append((p0, p1, kp / 100))
    return k / R, m, how, parts

for cid, url in sorted(urls.items()):
    raw = f'raw/{cid}.mp4'
    if url.startswith('http'): subprocess.run(['curl', '-sS', '-L', '--fail', '-o', raw, url], check=True)
    elif os.path.abspath(url) != os.path.abspath(raw): subprocess.run(['cp', url, raw], check=True)
    subprocess.run([f'{here}/bake.sh', cid] + wall, check=True, stdout=subprocess.DEVNULL)
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw], capture_output=True, text=True).stdout.strip()
    c = clips.get(cid)
    if not c: print(f'{cid}: duration {dur} s (not in audio/clips.json, sync not measured)'); continue
    a = pcm(['-i', raw], R)
    if len(a) < R or np.abs(a).max() < 1e-4:
        print(f'{cid}: duration {dur} s, NO AUDIO in the clip, sync not measured: make it again with sound on, or it has to be placed by her lips (references/claudia.md)'); continue
    b = window(c, R)
    off, m, how, parts = measure(a, b)
    s = c['s']
    spread = max(p[2] for p in parts) - min(p[2] for p in parts) if len(parts) > 1 else 0
    if how == 'none': verdict = 'REGENERATE (does not follow this window)'
    elif spread > 0.06: verdict = 'DRIFTS between phrases: ' + ', '.join(f'{p0:.1f}-{p1:.1f} s start = {s - o:.3f}' for p0, p1, o in parts)
    elif how == 're-sung': verdict = f'RE-SUNG, placed by loudness: start = {s - off:.2f}; show Drew this one over the song'
    elif abs(off) <= 0.04: verdict = 'in sync' + ('' if m >= 0.5 else ' (a loose copy: look at its frames on the first and last words)')
    else: verdict = f'shift: use start = {s - off:.3f}'
    print(f'{cid}: duration {dur} s, from {source(c)[0]}, offset {off * 1000:+.0f} ms, match {m:.2f}  -> {verdict}')
    if len(parts) > 1 and spread <= 0.06: print('   phrases: ' + ', '.join(f'{p0:.1f}-{p1:.1f} s {o * 1000:+.0f} ms' for p0, p1, o in parts))
subprocess.run(['python3', f'{here}/manifest.py'], check=True)
