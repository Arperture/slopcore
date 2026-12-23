#!/usr/bin/env python3
"""Put the song's stems in place and prove they belong to this song.
   tools/stems.py <vocals file-or-url> [<instrumental file-or-url>]
   Writes audio/vocals.wav (her voice alone: what every lip-sync window is cut from) and, if given, audio/inst.wav
   (the music without her: what a dance that must land on the beat is given).
   The stems must be split from the exact take in public/song.wav. A stem of another take has the same title and
   nearly the same length, and every clip made from it is wasted, so each stem is checked against the song itself:
   it must sit at zero lag and be audibly part of the mix."""
import os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lipwin import pcm, lag
R = 8000
if len(sys.argv) < 2: sys.exit(__doc__)
if not os.path.exists('public/song.wav'): sys.exit('public/song.wav is missing: run tools/song.sh first')
os.makedirs('audio', exist_ok=True)
song = pcm(['-i', 'public/song.wav'], R)
ok = True
for name, src in zip(['vocals', 'inst'], sys.argv[1:3]):
    out = f'audio/{name}.wav'
    if src.startswith('http'):
        subprocess.run(['curl', '-sS', '-L', '--fail', '-o', f'audio/{name}_download', src], check=True); src = f'audio/{name}_download'
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-i', src, '-ar', '44100', '-c:a', 'pcm_s16le', out], check=True)
    if os.path.exists(f'audio/{name}_download'): os.remove(f'audio/{name}_download')
    x = pcm(['-i', out], R)
    k, m = lag(x, song, -R, R)
    long = abs(len(x) - len(song)) / R
    verdict = 'belongs to this song' if abs(k) <= 16 and m >= 0.15 and long < 0.5 else 'NOT THIS TAKE'
    if verdict != 'belongs to this song': ok = False
    print(f'{out}: {len(x) / R:.1f} s (song {len(song) / R:.1f} s), lag {k / R * 1000:+.0f} ms, match {m:.2f}  -> {verdict}')
if not ok:
    sys.exit('A stem does not line up with public/song.wav (wrong take, a re-timed export, or a different length). Split the exact take that was downloaded and run this again; do not cut windows from these files.')
print('stems in place: tools/lip_cut.py now cuts from audio/vocals.wav')
