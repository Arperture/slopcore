#!/usr/bin/env python3
"""join_sections.py: join section MP4s (from any engine) end to end and mux the song once.

  python3 join_sections.py renders/sections/*.mp4 --audio input/song.wav --out renders/master.mp4 [--fps 30]
  python3 join_sections.py renders/vertical/*.mp4 --audio input/song.wav --audio-start 51.43 --out renders/hook-9x16.mp4

Sections are joined in the order given (name them 01-intro.mp4, 02-verse.mp4 ...). The concat filter
re-times every frame, so files from render_frames.py and Remotion (different time bases and pixel
formats) join without drift. Prints the frame count of each part and of the master so a gap shows up.
"""
import argparse, json, subprocess

def frames(fn):
    r = subprocess.run(['ffprobe', '-v', 'error', '-select_streams', 'v:0', '-count_packets', '-show_entries',
                        'stream=nb_read_packets,width,height', '-of', 'json', fn], capture_output=True, text=True, check=True)
    s = json.loads(r.stdout)['streams'][0]; return int(s['nb_read_packets']), (s['width'], s['height'])

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('parts', nargs='+'); ap.add_argument('--audio', required=True); ap.add_argument('--out', required=True)
    ap.add_argument('--fps', type=int, default=30); ap.add_argument('--crf', type=int, default=18)
    ap.add_argument('--audio-start', type=float, default=0.0, help='song time of the first frame, for excerpts such as a 9:16 hook')
    a = ap.parse_args()
    info = [frames(p) for p in a.parts]; W, H = info[0][1]
    for p, (n, wh) in zip(a.parts, info): print(f'{p}: {n} frames {wh[0]}x{wh[1]}' + ('  <-- size differs, will be scaled' if wh != (W, H) else ''))
    cmd = ['ffmpeg', '-y', '-loglevel', 'error']
    for p in a.parts: cmd += ['-i', p]
    cmd += ['-ss', f'{round(a.audio_start * a.fps) / a.fps:.6f}', '-i', a.audio]   # snapped to the same frame grid as the video
    chain = ''.join(f'[{i}:v]settb=AVTB,setpts=N/{a.fps}/TB,scale={W}:{H},setsar=1,format=yuv420p[v{i}];' for i in range(len(a.parts)))
    chain += ''.join(f'[v{i}]' for i in range(len(a.parts))) + f'concat=n={len(a.parts)}:v=1:a=0[v]'
    cmd += ['-filter_complex', chain, '-map', '[v]', '-map', f'{len(a.parts)}:a', '-c:v', 'libx264', '-crf', str(a.crf),
            '-pix_fmt', 'yuv420p', '-r', str(a.fps), '-c:a', 'aac', '-b:a', '320k', '-shortest', '-movflags', '+faststart', a.out]
    subprocess.run(cmd, check=True)
    n, _ = frames(a.out); want = sum(i[0] for i in info)
    print(f'{a.out}: {n} frames (parts total {want})' + ('' if abs(n - want) <= 1 else '  <-- MISMATCH: check the parts and the song length'))

if __name__ == '__main__':
    main()
