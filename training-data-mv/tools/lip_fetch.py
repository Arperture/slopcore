#!/usr/bin/env python3
"""Fetch finished lip-sync clips, prepare them for the edit and measure their sync against the song.
   tools/lip_fetch.py <urls.json> [--wall]      urls.json: {"l01": "https://...", "l02": "/path/or/url", ...}
   A lip-sync clip comes back carrying its audio window. Comparing that audio with the same window of the song
   gives the offset between picture and music, which is the one thing that cannot be judged from stills.
     offset within +-40 ms and match above ~0.8: in sync, use shots.ts lip(..., start = clips.json s)
     a steady offset of N ms: add N/1000 to `start` for that clip
     low match (below ~0.5): the model did not sing this window; regenerate it"""
import json, os, subprocess, sys
import numpy as np
here = os.path.dirname(os.path.abspath(__file__))
args = [a for a in sys.argv[1:] if not a.startswith('--')]
wall = ['--wall'] if '--wall' in sys.argv else []
urls = json.load(open(args[0]))
clips = {c['id']: c for c in json.load(open('audio/clips.json'))}
def pcm(a):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error'] + a + ['-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32)
os.makedirs('raw', exist_ok=True)
for cid, url in sorted(urls.items()):
    raw = f'raw/{cid}.mp4'
    if url.startswith('http'): subprocess.run(['curl', '-sS', '-L', '--fail', '-o', raw, url], check=True)
    elif os.path.abspath(url) != os.path.abspath(raw): subprocess.run(['cp', url, raw], check=True)
    subprocess.run([f'{here}/bake.sh', cid] + wall, check=True, stdout=subprocess.DEVNULL)
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw], capture_output=True, text=True).stdout.strip()
    c = clips.get(cid)
    if not c: print(f'{cid}: duration {dur} s (not in audio/clips.json, sync not measured)'); continue
    a = pcm(['-i', raw])
    if len(a) < 8000: print(f'{cid}: duration {dur} s, NO AUDIO in the clip, sync not measured'); continue
    b = pcm(['-ss', str(c['s']), '-t', str(c['d']), '-i', 'public/song.wav'])
    n = min(len(a), len(b)); a, b = a[:n] - a[:n].mean(), b[:n] - b[:n].mean()
    best, lag = -1.0, 0
    for L in range(-1600, 1601, 8):          # +-200 ms in 1 ms steps
        x, y = (a[L:], b[:n - L]) if L >= 0 else (a[:n + L], b[-L:])
        cc = float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-9))
        if cc > best: best, lag = cc, L
    ms = lag / 8
    verdict = 'REGENERATE (does not match the song)' if best < 0.5 else 'in sync' if abs(ms) <= 40 else f'shift: use start = {c["s"] + ms / 1000:.3f}'
    print(f'{cid}: duration {dur} s, offset {ms:+.0f} ms, match {best:.2f}  -> {verdict}')
subprocess.run(['python3', f'{here}/manifest.py'], check=True)
