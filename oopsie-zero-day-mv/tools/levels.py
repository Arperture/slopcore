#!/usr/bin/env python3
"""levels.py <song.wav> <out.json>: per-frame loudness (0..1, fast attack / 150 ms release) at 30 fps."""
import numpy as np, subprocess, json, sys
raw = subprocess.run(['ffmpeg','-loglevel','error','-i',sys.argv[1],'-ac','1','-ar','8000','-f','f32le','-'],capture_output=True).stdout
x = np.frombuffer(raw, dtype='<f4'); sr = 8000; fps = 30; n = int(len(x)/sr*fps)
rms = np.array([np.sqrt(np.mean(x[int(i*sr/fps):int((i+1)*sr/fps)]**2)+1e-9) for i in range(n)])
v = np.clip(rms/np.percentile(rms,98),0,1); out = v.copy(); rel = np.exp(-1/(fps*0.15))
for i in range(1,n): out[i] = max(v[i], out[i-1]*rel)
json.dump({'fps':fps,'duration':len(x)/sr,'mix':[round(float(a),3) for a in out]}, open(sys.argv[2],'w'), separators=(',',':'))
print('levels', n, 'frames', round(len(x)/sr,2),'s')
