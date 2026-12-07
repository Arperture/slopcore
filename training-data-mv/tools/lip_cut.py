#!/usr/bin/env python3
"""Cut the audio windows for the lip-sync clips.   tools/lip_cut.py
   Reads audio/clips.json: [{"id": "l01", "s": 8.0, "d": 8, "img": "cu_a"}, ...]
     s    song time the window starts at, in seconds. Start about half a second before the first word, on a breath.
     d    length in whole seconds, 4 to 15 (the lip-sync model only takes whole seconds in that range)
     img  the still the clip is generated from (public/img/<img>.jpg)
   Writes audio/<id>.mp3 for each. Upload each mp3 with its still, generate, then run tools/lip_fetch.py."""
import json, os, subprocess, sys
song = 'public/song.wav'
if not os.path.exists(song): sys.exit('public/song.wav is missing: run tools/song.sh first')
dur = float(subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', song], capture_output=True, text=True).stdout)
clips = json.load(open('audio/clips.json'))
bad = False
for c in clips:
    if c['d'] != int(c['d']) or not 4 <= c['d'] <= 15: print(f"{c['id']}: d={c['d']} must be a whole number from 4 to 15"); bad = True
    if c['s'] < 0 or c['s'] + c['d'] > dur + 0.01: print(f"{c['id']}: window {c['s']}-{c['s'] + c['d']} runs outside the song ({dur:.1f} s)"); bad = True
    if not os.path.exists(f"public/img/{c['img']}.jpg"): print(f"{c['id']}: note: still public/img/{c['img']}.jpg is not there yet")
if len({c['id'] for c in clips}) != len(clips): print('duplicate ids'); bad = True
if bad: sys.exit(1)
for c in clips:
    subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(c['s']), '-t', str(c['d']), '-i', song, '-ar', '44100', '-b:a', '192k', f"audio/{c['id']}.mp3"], check=True)
    print(f"audio/{c['id']}.mp3  {c['s']:.2f}-{c['s'] + c['d']:.2f} s  on {c['img']}")
print(f"{len(clips)} windows, {sum(c['d'] for c in clips)} s of lip-sync in total")
