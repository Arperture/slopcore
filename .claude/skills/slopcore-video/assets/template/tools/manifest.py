#!/usr/bin/env python3
"""Write public/manifest.json: the list of media that is actually on disk.
   Run it after adding or removing anything under public/ (the other tools call it for you).
   The video code reads this list, and draws a labelled placeholder for anything a shot asks for that is missing."""
import json, os, subprocess
def names(d, ext):
    return sorted(f[:-len(ext)] for f in os.listdir(d) if f.endswith(ext)) if os.path.isdir(d) else []
def seconds(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', p], capture_output=True, text=True)
    try: return round(float(r.stdout.strip()), 2)
    except ValueError: return 0
def frames(p):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries', 'stream=nb_read_packets', '-of', 'csv=p=0', p], capture_output=True, text=True)
    return int(r.stdout.strip().split(',')[0] or 0)
m = {
    'song': os.path.exists('public/song.wav'),
    'img': names('public/img', '.jpg'),
    'clips': names('public/clips', '.mp4'),
    'inserts': names('public/inserts', '.jpg'),
    'key': names('public/key', '.webm'),
    'wall': {n: frames(f'public/wall/{n}.mp4') for n in names('public/wall', '.mp4')},
    'dur': {**{n: seconds(f'public/clips/{n}.mp4') for n in names('public/clips', '.mp4')}, **{'key/' + n: seconds(f'public/key/{n}.webm') for n in names('public/key', '.webm')}},
}
json.dump(m, open('public/manifest.json', 'w'), indent=1)
print(f"manifest: song={'yes' if m['song'] else 'NO'}, {len(m['img'])} stills, {len(m['clips'])} clips, {len(m['inserts'])} inserts, {len(m['key'])} cut-outs, {len(m['wall'])} wall tiles")
