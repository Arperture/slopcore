#!/usr/bin/env python3
"""Fetch finished lip-sync clips, bake them for the edit and measure their sync against the song.
   tools_lip.py <urls.json>     where urls.json is {"l01": "https://...", ...}
   Each MiniMax H3 clip carries its audio window back, so the offset between that audio and the same window
   of the song says how far the picture is from the music."""
import json, subprocess, sys, os
import numpy as np
urls = json.load(open(sys.argv[1]))
clips = {c['id']: c for c in json.load(open('audio/clips.json'))}
def pcm(args):
    r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error'] + args + ['-ac', '1', '-ar', '8000', '-f', 's16le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.int16).astype(np.float32)
for cid, url in sorted(urls.items()):
    raw = f'raw/{cid}.mp4'
    subprocess.run(['curl', '-sS', '-L', '-o', raw, url], check=True)
    subprocess.run(['./tools_bake.sh', cid], check=True, stdout=subprocess.DEVNULL)
    c = clips[cid]
    a = pcm(['-i', raw]); b = pcm(['-ss', str(c['s']), '-t', str(c['d']), '-i', 'input/song_src.wav'])
    n = min(len(a), len(b)); a, b = a[:n] - a[:n].mean(), b[:n] - b[:n].mean()
    best, lag = -1, 0
    for L in range(-1600, 1601, 8):          # +-200 ms
        x, y = (a[L:], b[:n - L]) if L >= 0 else (a[:n + L], b[-L:])
        cc = float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-9))
        if cc > best: best, lag = cc, L
    dur = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', raw], capture_output=True, text=True).stdout.strip()
    print(f'{cid}: duration {dur}s, offset {lag / 8:.0f} ms, match {best:.2f}')
json.dump(sorted(f[:-4] for f in os.listdir('public/clips') if f.endswith('.mp4')), open('public/clips/manifest.json', 'w'))
