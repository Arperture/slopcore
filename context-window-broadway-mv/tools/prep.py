import subprocess as sp,os
from plan import C,H3
from concurrent.futures import ThreadPoolExecutor as T
os.makedirs('g',exist_ok=True);os.makedirs('a',exist_ok=True)
# silence words that belong to the next clip
end={'B':12.2,'E':14,'F':13.4,'I':9.4,'J':10.5,'L2':8,'M':7.0,'N':12.0,'O':5.6}
def go(k):
    c=C[k];d=c['dur']
    sp.run(['ffmpeg','-v','error','-y','-i',f'/tmp/w/v2/{k}.mp4','-an','-vf',f'tpad=stop_mode=clone:stop_duration=3,fps=24','-frames:v',str(d*24),'-c:v','libx264','-crf','18','-pix_fmt','yuv420p','-movflags','+faststart',f'g/{k}.mp4'],check=True)
    if k in H3:
        e=end[k];af=f"afade=t=out:st={e-0.15}:d=0.15," if e<d else ''
        sp.run(['ffmpeg','-v','error','-y','-ss',str(c['a']),'-t',str(d),'-i','/tmp/w/v1/v1.wav','-af',af+f'apad=whole_dur={d}','-t',str(d),'-b:a','192k',f'a/{k}.mp3'],check=True)
list(T(4).map(go,C))
