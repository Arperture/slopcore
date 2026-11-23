#!/usr/bin/env python3
"""fetch_clips.py <clips.json>: download lip-sync clips and bake the fidelity-decay look.
clips.json: {"c02": {"url": "...", "stage": "none"}, ...}. Writes context-window/raw/<id>_raw.mp4,
context-window/public/lip/<id>.mp4 and refreshes public/lip/manifest.json."""
import json, subprocess, sys, os, urllib.request
root = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'context-window')
spec = json.load(open(sys.argv[1]))
os.makedirs(f'{root}/raw', exist_ok=True); os.makedirs(f'{root}/public/lip', exist_ok=True)
for cid, c in spec.items():
    raw = f'{root}/raw/{cid}_raw.mp4'
    if not os.path.exists(raw):
        urllib.request.urlretrieve(c['url'], raw)
    subprocess.run([os.path.join(os.path.dirname(os.path.abspath(__file__)), 'bake.sh'), raw, f'{root}/public/lip/{cid}.mp4', c.get('stage', 'none')], check=True)
    print(cid, 'baked', c.get('stage', 'none'))
have = sorted(f[:-4] for f in os.listdir(f'{root}/public/lip') if f.endswith('.mp4'))
json.dump(have, open(f'{root}/public/lip/manifest.json', 'w'))
print('manifest', have)
