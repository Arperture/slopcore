#!/usr/bin/env python3
"""Cut the audio windows for the lip-sync clips.   tools/lip_cut.py
   Reads audio/clips.json: [{"id": "l01", "s": 8.0, "d": 8, "img": "cu_a"}, ...]   (tools/lipwin.py lists every field)
     s    song time the window starts at, in seconds. Open it in silence, about 0.7 s before her first word.
     d    length in whole seconds, 4 to 15 (the video models only take whole seconds in that range)
     img  the still the clip is generated from (public/img/<img>.jpg)
     sing optional [from, to] in song time: the lines this take sings; the rest of the window is silenced
   Cuts from audio/vocals.wav (her voice alone) once tools/stems.py has put it there, else from the full mix.
   A model given the voice alone copies it far better than one given the mix, and with the voice alone the window
   can be checked: where her first sound falls, and whether the window opens or closes inside a word.
   Writes audio/<id>.mp3 for each. Upload each mp3 with its still, generate, then run tools/lip_fetch.py."""
import json, os, subprocess, sys
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lipwin import source, spans, window, voiced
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
warned = 0
for c in clips:
    name, path = source(c)
    out = f"audio/{c['id']}.mp3"
    if spans(c):
        x = window(c, 44100)
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-f', 'f32le', '-ar', '44100', '-ac', '1', '-i', '-', '-b:a', '192k', out], input=x.tobytes(), check=True)
    else:
        subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error', '-y', '-ss', str(c['s']), '-t', str(c['d']), '-i', path, '-ar', '44100', '-b:a', '192k', out], check=True)
    line = f"{out}  {c['s']:.2f}-{c['s'] + c['d']:.2f} s  from {name}  on {c['img']}"
    notes = []
    if name == 'vocals':
        v = voiced(window(c))
        if not v: notes.append('NO VOICE in this window: wrong times, or she does not sing here')
        else:
            first, last = v[0][0], c['d'] - v[-1][1]
            line += f"  first sound at {first:.2f} s"
            if first < 0.05: notes.append('opens INSIDE a sound (a word or held note): start it in the gap before, or silence the earlier line with "sing"')
            elif first < 0.4: notes.append(f'only {first:.2f} s of silence before her first sound: first words get lost under about 0.4 s; aim for 0.7')
            elif first > 1.2: notes.append(f'{first:.2f} s of silence before her first sound: over about 1.2 s the model stops copying the voice; aim for 0.7')
            if last < 0.05: notes.append('closes INSIDE a sound: end it in a gap, or add a second')
    elif name == 'mix':
        notes.append('cut from the full mix: no stems yet, so the window cannot be checked (references/song.md, Stems)')
    print(line)
    for n in notes: print(f"   ! {n}"); warned += 1
print(f"{len(clips)} windows, {sum(c['d'] for c in clips)} s in total" + (f", {warned} notes above to settle before spending" if warned else ''))
