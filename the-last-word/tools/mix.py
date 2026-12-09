#!/usr/bin/env python3
"""Mix the narration over the score and master it.

In : audio/work/vo.wav (narration on the film timeline), audio/work/music.wav (the score)
Out: public/audio.wav  (48 kHz stereo, about -15 LUFS, true peak under -1.5 dB) and audio/final.m4a
The score ducks about 6 dB under the voice and comes back up in the gaps.
"""
import json, os, subprocess, sys
import numpy as np
from scipy import signal
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
W = f"{ROOT}/audio/work"
SR = 48000

# voice: clean up, even out, set its level
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{W}/vo.wav", "-af",
                "highpass=f=75,equalizer=f=220:t=q:w=1.2:g=-1.5,equalizer=f=3200:t=q:w=1.0:g=1.5,"
                "acompressor=threshold=-26dB:ratio=2.5:attack=8:release=160:makeup=1,alimiter=limit=0.89",
                "-ar", str(SR), f"{W}/vo_p.wav"], check=True)
vo, _ = sf.read(f"{W}/vo_p.wav")
music, _ = sf.read(f"{W}/music.wav")
n = min(len(vo), len(music))
vo, music = vo[:n], music[:n]

def lufs(path):
    out = subprocess.run(["ffmpeg", "-hide_banner", "-i", path, "-af", "ebur128", "-f", "null", "-"],
                         capture_output=True, text=True).stderr
    return float([l for l in out.splitlines() if l.strip().startswith("I:")][-1].split()[1])

vo *= 10 ** ((-19.0 - lufs(f"{W}/vo_p.wav")) / 20)
music *= 10 ** ((-19.0 - lufs(f"{W}/music.wav")) / 20)

# a little of the same air around the voice, so it sits in the room with the piano
r = np.random.default_rng(5)
t = np.arange(int(1.1 * SR)) / SR
room = np.stack([r.standard_normal(len(t)) * np.exp(-6.91 * t / 0.9) for _ in (0, 1)], axis=1)
room = signal.sosfilt(signal.butter(2, [300, 5000], "band", fs=SR, output="sos"), room, axis=0)
room /= np.sqrt((room ** 2).sum(0))
vo_st = np.stack([vo, vo], axis=1) + 0.07 * np.stack([signal.fftconvolve(vo, room[:, c])[:n] for c in (0, 1)], axis=1)

# duck the score under the voice
env = np.sqrt(signal.sosfilt(signal.butter(1, 6, fs=SR, output="sos"), vo ** 2).clip(0))
on = (env > 10 ** (-45 / 20)).astype(float)
hold = int(0.5 * SR)
on = signal.fftconvolve(on, np.ones(hold), mode="full")[:n] > 0          # hold through short pauses
g = signal.sosfiltfilt(signal.butter(1, 1.1, fs=SR, output="sos"), on.astype(float)).clip(0, 1)
duck = 1 - 0.5 * g                                                         # -6 dB under speech
mix = vo_st + music * duck[:, None]

sf.write(f"{W}/premaster.wav", mix, SR, subtype="PCM_24")
os.makedirs(f"{ROOT}/public", exist_ok=True)
gain = -15.0 - lufs(f"{W}/premaster.wav")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{W}/premaster.wav", "-af",
                f"volume={gain:.2f}dB,alimiter=limit=0.82:level=false:attack=4:release=90", "-ar", str(SR),
                "-c:a", "pcm_s16le", f"{ROOT}/public/audio.wav"], check=True)
subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", f"{ROOT}/public/audio.wav", "-c:a", "aac", "-b:a", "256k",
                f"{ROOT}/audio/final.m4a"], check=True)
print("master:", lufs(f"{ROOT}/public/audio.wav"), "LUFS")
