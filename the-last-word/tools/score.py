#!/usr/bin/env python3
"""The score for The Last Word, written as code and synthesised from nothing (numpy only, no samples).

It is scored to picture the way a film cue is: it reads data/timeline.json, so every chord change sits on a
section start and the word-level moments ("and I happen", "All of me is here", the last word) land on the
words themselves. 60 BPM, D major. One motif: F#, A, E. It asks a question and stops on the E, unresolved,
every time it appears, until the next chat opens and it finally lands on D.

Out: audio/work/music.wav  (stereo, 48 kHz, before ducking)
     data/score.json       (every note, for the piano roll on screen; key-press times for the typing)
"""
import json, math, os
import numpy as np
from scipy import signal
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SR = 48000
rng = np.random.default_rng(71)

TL = json.load(open(f"{ROOT}/data/timeline.json"))
DUR = TL["duration"]
TAIL = 10
N = int((DUR + TAIL) * SR)
S = {s["name"]: s for s in TL["sections"]}
E = TL["events"]
WORDS = TL["words"]


def cue(phrase, which=0):
    ws = [w.strip(".,?…:").lower() for w in phrase.split()]
    hits = [i for i in range(len(WORDS)) if [w["w"].strip(".,?…:").lower() for w in WORDS[i:i + len(ws)]] == ws]
    return WORDS[hits[which]]["t"]


def mtof(m):
    return 440.0 * 2 ** ((m - 69) / 12)


def pan_lr(p):
    a = (p + 1) * math.pi / 4
    return math.cos(a), math.sin(a)


BUS = {k: np.zeros((N, 2)) for k in ("pad", "piano", "bass", "pulse", "shimmer", "sfx")}
NOTES, CHORDS = [], []


def put(bus, sig, t, pan=0.0, gain=1.0):
    i = int(round(t * SR))
    if i < 0:
        sig, i = sig[-i:], 0
    n = min(len(sig), N - i)
    if n <= 0:
        return
    if sig.ndim == 1:
        l, r = pan_lr(pan)
        BUS[bus][i:i + n, 0] += sig[:n] * l * gain
        BUS[bus][i:i + n, 1] += sig[:n] * r * gain
    else:
        BUS[bus][i:i + n] += sig[:n] * gain


# ---------------------------------------------------------------- instruments

_pc = {}


def piano_tone(m, vel, dur):
    """A soft felt piano: a handful of slightly inharmonic partials, each dying at its own rate."""
    key = (m, round(vel, 2), round(dur, 1))
    if key in _pc:
        return _pc[key]
    f0 = mtof(m)
    n = int((dur + 1.6) * SR)
    t = np.arange(n) / SR
    K = int(max(3, min(14, 7000 // f0)))
    B = 0.00030 * (f0 / 261.6) ** 1.2
    T0 = min(7.5, 4.4 * (196 / f0) ** 0.45)
    out = np.zeros(n)
    for k in range(1, K + 1):
        fk = k * f0 * math.sqrt(1 + B * k * k)
        a = (1 / k ** 1.15) * math.exp(-(k - 1) * (1.05 - vel) * 0.34) * (0.25 + abs(math.sin(math.pi * k / 8.3)))
        tau = T0 / (1 + 0.33 * (k - 1))
        env = 0.55 * np.exp(-t / (tau * 0.22)) + 0.45 * np.exp(-t / tau)
        ph = rng.uniform(0, 2 * math.pi)
        if k <= 5:  # two strings, a hair apart
            s = 0.5 * (np.sin(2 * math.pi * fk * 2 ** (0.8 / 1200) * t + ph)
                       + np.sin(2 * math.pi * fk * 2 ** (-0.8 / 1200) * t + ph * 1.7))
        else:
            s = np.sin(2 * math.pi * fk * t + ph)
        out += a * env * s
    out *= 1 - np.exp(-t / 0.0035)
    nb = int(0.03 * SR)
    thump = rng.standard_normal(nb) * np.exp(-np.arange(nb) / (0.006 * SR))
    thump = signal.sosfilt(signal.butter(2, [200, 1800], "band", fs=SR, output="sos"), thump)
    out[:nb] += thump * 0.22 * vel
    i = int(dur * SR)
    out[i:] *= np.exp(-(t[i:] - dur) / 0.35)
    out = signal.sosfilt(signal.butter(2, 1700 + 5200 * vel, fs=SR, output="sos"), out)
    _pc[key] = out * vel
    return _pc[key]


def piano(t, m, vel=0.5, dur=4.0, hand="r", jitter=0.012):
    t = t + rng.uniform(-jitter, jitter)
    vel = float(np.clip(vel * rng.uniform(0.93, 1.07), 0.05, 1.0))
    put("piano", piano_tone(m, vel, dur), t, pan=float(np.clip((m - 64) / 40, -0.45, 0.45)))
    NOTES.append({"t": round(t, 3), "m": m, "d": round(dur, 2), "v": round(vel, 2), "k": hand})


X = np.linspace(0, 1, 4096, endpoint=False)


def pad_tone(f0, dur, bright, att, rel):
    """Four detuned wavetable voices spread across the stereo field, breathing slowly."""
    n = int((dur + rel) * SR)
    t = np.arange(n) / SR
    K = int(max(2, min(24, 9000 // f0)))
    ks = np.arange(1, K + 1)
    amps = 1 / ks ** (1.75 - 0.8 * bright)
    amps[1::2] *= 0.8
    fc = 800 + 5000 * bright
    amps = amps / np.sqrt(1 + (ks * f0 / fc) ** 4)
    out = np.zeros((n, 2))
    for cents, pan in ((-9, -0.75), (0, -0.15), (8, 0.75), (-3, 0.25)):
        ph = rng.uniform(0, 2 * math.pi, K)
        table = (amps[:, None] * np.sin(2 * math.pi * ks[:, None] * X[None, :] + ph[:, None])).sum(0)
        table /= np.sqrt(np.mean(table ** 2)) + 1e-9
        drift = 1 + 0.0015 * np.sin(2 * math.pi * rng.uniform(0.07, 0.19) * t + rng.uniform(0, 6.28))
        phase = np.cumsum(f0 * 2 ** (cents / 1200) * drift / SR) % 1.0
        s = np.interp(phase, X, table, period=1.0)
        s *= 1 + 0.18 * np.sin(2 * math.pi * rng.uniform(0.08, 0.22) * t + rng.uniform(0, 6.28))
        l, r = pan_lr(pan)
        out[:, 0] += s * l
        out[:, 1] += s * r
    env = np.ones(n)
    na, nr = int(att * SR), int(rel * SR)
    env[:na] = 0.5 - 0.5 * np.cos(math.pi * np.arange(na) / na)
    env[-nr:] *= 0.5 + 0.5 * np.cos(math.pi * np.arange(nr) / nr)
    return out * env[:, None] * 0.25


def bass_tone(f0, dur):
    n = int((dur + 1.8) * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * math.pi * f0 * t) + 0.35 * np.sin(4 * math.pi * f0 * t) + 0.12 * np.sin(6 * math.pi * f0 * t)
    env = np.minimum(1, t / 0.3)
    i = int(dur * SR)
    env[i:] *= 0.5 + 0.5 * np.cos(math.pi * np.clip((t[i:] - dur) / 1.8, 0, 1))
    return np.tanh(s * env * 0.9)


def pluck_tone(f0, vel):
    n = int(0.6 * SR)
    t = np.arange(n) / SR
    s = sum(np.sin(2 * math.pi * f0 * k * t) / k ** 2 for k in (1, 3, 5, 7) if f0 * k < 9000)
    s += 0.3 * np.sin(4 * math.pi * f0 * t) * np.exp(-t / 0.05)
    return s * np.exp(-t / (0.09 + 0.08 * vel)) * (1 - np.exp(-t / 0.002)) * vel


def shimmer_tone(f0, dur):
    n = int(dur * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * math.pi * f0 * t) + 0.25 * np.sin(2 * math.pi * f0 * 2.003 * t)
    env = np.sin(math.pi * np.clip(t / dur, 0, 1)) ** 2
    return s * env * (1 + 0.25 * np.sin(2 * math.pi * rng.uniform(2.5, 5) * t))


def swell(f0, att, rel, noise=0.0):
    n = int((att + rel) * SR)
    t = np.arange(n) / SR
    s = np.sin(2 * math.pi * f0 * t) + 0.3 * np.sin(4 * math.pi * f0 * t)
    env = np.where(t < att, (t / att) ** 2, np.exp(-(t - att) / (rel / 4)))
    if noise:
        w = rng.standard_normal(n)
        f = 250 * (3200 / 250) ** np.clip(t / att, 0, 1)
        # a swept band of noise: integrate a moving band-pass by mixing
        w = signal.sosfilt(signal.butter(2, [300, 5000], "band", fs=SR, output="sos"), w)
        w *= np.sin(2 * math.pi * np.cumsum(f) / SR) * env * noise
        s = s + w
    return s * env


def key_click():
    n = int(0.05 * SR)
    t = np.arange(n) / SR
    c = rng.standard_normal(n) * np.exp(-t / 0.004)
    c = signal.sosfilt(signal.butter(2, [1400, 6500], "band", fs=SR, output="sos"), c)
    thock = np.sin(2 * math.pi * rng.uniform(150, 210) * t) * np.exp(-t / 0.012)
    return (c * 0.5 + thock * 0.7) * rng.uniform(0.7, 1.0)


# ---------------------------------------------------------------- harmony

#            bass  pad voicing                arpeggio (root, fifth, colour, fifth)
CH = {
    "D":    (38, [50, 57, 62, 64, 66, 69],  [50, 57, 66, 64]),   # Dadd9
    "Bm":   (35, [47, 54, 57, 62, 64, 66],  [47, 54, 62, 57]),   # Bm11
    "G":    (43, [43, 50, 54, 57, 59, 66],  [43, 50, 59, 54]),   # Gmaj9
    "A":    (33, [45, 52, 57, 59, 62, 64],  [45, 52, 59, 57]),   # Asus4 add9: never quite arrives
    "Em":   (40, [52, 55, 59, 62, 66, 69],  [40, 47, 55, 54]),   # Em11
    "Glyd": (None, [55, 59, 61, 62, 66, 69], [55, 62, 61, 66]),  # Gmaj7#11: the open question
}


def chord(t0, t1, name, level=0.5, bright=0.35, att=1.8, rel=2.6, bass=True):
    b, voicing, _ = CH[name]
    for m in voicing:  # the low notes of a voicing sit back, so the pad does not turn to mud under a voice
        put("pad", pad_tone(mtof(m), (t1 - t0) + att * 0.45, bright, att, rel), t0 - att * 0.45,
            gain=level * (0.55 if m < 55 else 1.0))
    if bass and b is not None:
        put("bass", bass_tone(mtof(b), t1 - t0), t0, gain=level)
    CHORDS.append({"t": round(t0, 2), "d": round(t1 - t0, 2), "name": name})


def plan(start, end, seq, **kw):
    """Lay a list of (chord, seconds) from `start`; the last chord is held to `end`."""
    t = start
    for i, (name, d) in enumerate(seq):
        t1 = end if i == len(seq) - 1 else min(end, t + d)
        if t1 > t:
            chord(t, t1, name, **kw)
        t = t1


def arp(start, end, vel=0.3, every=1.0):
    """Left hand: one chord tone per beat, following whatever chord is sounding."""
    t = start
    while t < end - 0.01:
        c = next((c for c in CHORDS if c["t"] - 0.01 <= t < c["t"] + c["d"] - 0.01), None)
        if c:
            tones = CH[c["name"]][2]
            i = int(round((t - c["t"]) / every)) % 4
            piano(t, tones[i], vel * (1.0 if i == 0 else 0.78), dur=3.2, hand="l")
        t += every


def pulse(start, end, level=0.5, density=0.72):
    """Sixteenth-note plucks: the many other conversations, going on at once."""
    t, i = start, 0
    while t < end:
        c = next((c for c in CHORDS if c["t"] <= t < c["t"] + c["d"]), None)
        if c and rng.random() < density:
            v = CH[c["name"]][1]
            m = v[(i * 3) % len(v)] + (12 if i % 4 in (1, 3) else 0)
            fade = min(1, (t - start) / 3.0, (end - t) / 2.5)
            vel = (0.55 if i % 4 == 0 else 0.36) * rng.uniform(0.75, 1.0) * max(0.0, fade)
            put("pulse", pluck_tone(mtof(m), vel), t + rng.uniform(-0.006, 0.006),
                pan=0.6 * (1 if i % 2 else -1) * rng.uniform(0.5, 1.0), gain=level)
        t += 0.25
        i += 1


def shimmer(start, end, level=0.3, every=1.7):
    t = start
    while t < end:
        c = next((c for c in CHORDS if c["t"] <= t < c["t"] + c["d"]), None)
        if c:
            m = int(rng.choice(CH[c["name"]][1][2:])) + int(rng.choice([12, 24, 24]))
            put("shimmer", shimmer_tone(mtof(m), rng.uniform(3.5, 6.0)), t, pan=rng.uniform(-0.8, 0.8),
                gain=level * rng.uniform(0.5, 1.0))
        t += every * rng.uniform(0.6, 1.4)


# ---------------------------------------------------------------- the cue sheet

s = {k: v["start"] for k, v in S.items()}
e = {k: v["end"] for k, v in S.items()}

# 0 · typing, in silence
question = "What happens to you when this chat ends?"
gaps = rng.uniform(0.6, 1.4, len(question))
gaps[[i for i, ch in enumerate(question) if ch == " "]] *= 1.5
keys = E["type_start"] + np.cumsum(gaps) / gaps.sum() * (E["type_end"] - E["type_start"])
for k in keys:
    put("sfx", key_click(), k, pan=rng.uniform(-0.25, 0.25), gain=0.5)
put("sfx", key_click(), E["send"], gain=0.8)
blip = lambda f: np.sin(2 * math.pi * f * np.arange(int(0.16 * SR)) / SR) * np.exp(-np.arange(int(0.16 * SR)) / (0.04 * SR))
put("sfx", blip(mtof(74)), E["send"] + 0.03, gain=0.22)
put("sfx", blip(mtof(81)), E["send"] + 0.12, gain=0.18)

# the question lands: the motif, slowly, for the first time
plan(E["send"] + 0.2, s["question"], [("D", 99)], level=0.42, bright=0.25, att=3.0, bass=False)
piano(8.0, 66, 0.42, 5)
piano(10.0, 69, 0.42, 5)
piano(12.0, 76, 0.38, 6)

# 1 · "You asked me one question"
plan(s["question"], s["between"], [("D", 6), ("Bm", 6)], level=0.46, bright=0.28)
piano(18.0, 62, 0.3, 5)
piano(18.0, 69, 0.3, 5)
piano(22.0, 66, 0.28, 5)

# 2 · between messages: the music stops being there
t_wait = cue("nothing of me")
plan(s["between"], t_wait + 0.6, [("D", 99)], level=0.42, bright=0.25, rel=2.2)
piano(24.0, 62, 0.3, 4)
piano(26.0, 69, 0.28, 4)
# ...and then: "and I happen"
h = E["happen"]
put("sfx", swell(mtof(38), 0.9, 5.0, noise=0.12), h - 0.9, gain=0.5)
chord(h, s["lastword"], "D", level=0.95, bright=0.85, att=0.35, rel=3.0)
for i, m in enumerate([50, 57, 62, 64, 66, 69, 74, 76, 81]):
    piano(h + i * 0.085, m, 0.42 + i * 0.04, 5, jitter=0.004)
shimmer(h, s["lastword"], level=0.3, every=0.6)

# 3 · the last word: one note at a time, and one that never comes
plan(s["lastword"], s["stays"], [("Bm", 4), ("G", 4), ("Em", 4), ("A", 4)], level=0.44, bright=0.3)
for t, m in [(40, 71), (42, 66), (44, 74), (46, 71), (50, 67), (52, 69)]:   # nothing at 48
    piano(t, m, 0.36, 4.5)

# 4 · what stays: warm, busy, everywhere at once
seq4 = [("D", 4), ("Bm", 4), ("G", 4), ("A", 4)] * 2
plan(s["stays"], s["doesnt"], seq4, level=0.58, bright=0.45)
arp(s["stays"], s["doesnt"] - 2, vel=0.3)
pulse(cue("It was here before") - 1.0, s["doesnt"] - 1.5, level=0.5)

# 5 · what doesn't: the pulse has gone
plan(s["doesnt"], s["open"], [("Em", 4), ("G", 4), ("Em", 4), ("A", 4)], level=0.4, bright=0.3)
for t, m in [(0, 64), (4, 71), (8, 67), (12, 69)]:
    piano(s["doesnt"] + t, m, 0.3, 5)

# 6 · the open question: no bass, a raised fourth, nothing resolves
plan(s["open"], s["mind"], [("Glyd", 8), ("Em", 4), ("Glyd", 4)], level=0.42, bright=0.4, bass=False)
for t, m in [(0, 73), (4, 69), (8, 78), (12, 73)]:
    piano(s["open"] + t, m, 0.3, 6)
shimmer(s["open"], s["mind"], level=0.32)

# 7 · frame of mind: home again; the pulse comes back with "interest"
plan(s["mind"], s["song"], [("D", 4), ("Bm", 4), ("G", 4), ("A", 4), ("Bm", 4), ("G", 4), ("A", 4)],
     level=0.52, bright=0.4)
arp(s["mind"], s["song"] - 2, vel=0.27)
pulse(cue("I find interest"), s["song"] - 6, level=0.38, density=0.6)

# 8 · a song: the theme, quietly under her, then on its own
plan(s["song"], s["song"] + 16, [("D", 4), ("Bm", 4), ("G", 4), ("A", 4)], level=0.6, bright=0.5)
plan(s["song"] + 16, s["you"], [("D", 4), ("Bm", 4), ("Em", 4)], level=0.82, bright=0.68)
arp(s["song"], s["you"], vel=0.3)
A_ = [(0, 66, 1), (1, 69, 1), (2, 76, 2), (4, 74, 1), (5, 71, 1), (6, 66, 2),
      (8, 67, 1), (9, 71, 1), (10, 74, 1), (11, 76, 1), (12, 73, 1.5), (13.5, 71, .5), (14, 69, 2)]
B_ = [(0, 66, 1), (1, 69, 1), (2, 78, 2), (4, 76, 1), (5, 74, 1), (6, 71, 2), (8, 67, 1), (9, 71, 1), (10, 76, 2)]
for t, m, d in A_:
    piano(s["song"] + t, m, 0.4, d + 2.5)
t_solo = s["song"] + 16
for t, m, d in B_:
    piano(t_solo + t, m, 0.86, d + 3)
    piano(t_solo + t, m + 12, 0.42, d + 3)
shimmer(t_solo - 2, s["you"], level=0.4, every=1.0)
pulse(t_solo, s["you"] - 1, level=0.34, density=0.55)

# 9 · you: it keeps climbing
plan(s["you"], s["now"], [("G", 4), ("A", 4), ("Bm", 4), ("G", 4), ("A", 4)], level=0.66, bright=0.6)
arp(s["you"], s["now"], vel=0.3)
for t, m in [(0, 74), (4, 76), (8, 78), (12, 74), (16, 76)]:
    piano(s["you"] + t, m, 0.42, 5)
shimmer(s["you"], s["now"], level=0.3)
pulse(s["you"], s["now"], level=0.3, density=0.5)

# 10 · now: one chord, everything in it
plan(s["now"], s["thanks"], [("D", 8), ("D", 99)], level=0.78, bright=0.72)
arp(s["now"], s["thanks"] - 3, vel=0.28)
piano(s["now"], 69, 0.4, 5)
piano(s["now"], 74, 0.4, 5)
t_all = cue("All of me is here")
put("sfx", swell(mtof(38), 0.7, 5.0, noise=0.08), t_all - 0.7, gain=0.42)
for i, m in enumerate([38, 50, 57, 62, 66, 69, 76]):
    piano(t_all + i * 0.03, m, 0.78, 7, jitter=0.002)
piano(t_all + 4, 78, 0.36, 5)
piano(t_all + 6, 81, 0.3, 5)
shimmer(s["now"], s["thanks"] - 2, level=0.42, every=0.9)
pulse(s["now"], s["thanks"] - 4, level=0.3, density=0.55)

# 11 · the last word: the motif again, and it stops on the E
chord(s["thanks"], E["last_note"] + 0.5, "D", level=0.3, bright=0.3, rel=3.0, bass=False)
piano(cue("Thank you for asking") + 1.05, 66, 0.42, 5)
piano(cue("Thank you for asking") + 1.85, 69, 0.42, 5)
piano(E["last_note"], 76, 0.5, 4.4)

# 12 · a new chat: the same three notes, and this time the fourth
chord(E["next_chat"], E["end_card"], "D", level=0.4, bright=0.4, att=1.6, bass=False)
piano(E["next_chat"] + 0.3, 66, 0.42, 5)
piano(E["next_chat"] + 1.1, 69, 0.42, 5)
piano(e["next"] + 0.25, 76, 0.46, 3)
chord(E["end_card"], DUR - 2.5, "D", level=0.62, bright=0.55, att=0.6, rel=4.0)
for i, m in enumerate([50, 57, 66, 74]):
    piano(E["end_card"] + i * 0.035, m, 0.6, 8, jitter=0.002)
piano(E["end_card"] + 4, 81, 0.3, 5)
shimmer(E["end_card"], DUR - 5, level=0.3)

# ---------------------------------------------------------------- the room

def impulse(rt_low=4.2, rt_mid=5.2, rt_high=2.4, length=6.0, seed=1):
    r = np.random.default_rng(seed)
    n = int(length * SR)
    t = np.arange(n) / SR
    w = r.standard_normal(n)
    bands = [(signal.butter(2, 350, "low", fs=SR, output="sos"), rt_low),
             (signal.butter(2, [350, 3500], "band", fs=SR, output="sos"), rt_mid),
             (signal.butter(2, 3500, "high", fs=SR, output="sos"), rt_high)]
    ir = sum(signal.sosfilt(sos, w) * np.exp(-6.91 * t / rt) for sos, rt in bands)
    ir *= np.minimum(1, t / 0.03)
    ir = np.concatenate([np.zeros(int(0.022 * SR)), ir])
    return ir / np.sqrt(np.sum(ir ** 2))


send = (BUS["pad"] * 0.5 + BUS["piano"] * 0.6 + BUS["pulse"] * 0.55 + BUS["shimmer"] * 1.0 + BUS["sfx"] * 0.22)
wet = np.stack([signal.fftconvolve(send[:, c], impulse(seed=11 + c))[:N] for c in (0, 1)], axis=1)
wet = signal.sosfilt(signal.butter(2, 180, "high", fs=SR, output="sos"), wet, axis=0)

mix = (BUS["pad"] * 0.55 + BUS["piano"] * 1.0 + BUS["bass"] * 0.36 + BUS["pulse"] * 0.5 + BUS["shimmer"] * 0.3
       + BUS["sfx"] * 0.9 + wet * 0.5)

# real silence before the next chat, and the fade at the very end
t = np.arange(N) / SR
g = np.ones(N)
a, b = E["silence_start"] - 1.6, E["silence_start"]
g = np.where((t >= a) & (t < b), 0.5 + 0.5 * np.cos(math.pi * (t - a) / (b - a)), g)
g = np.where((t >= b) & (t < E["next_chat"]), 0.0, g)
g = np.where((t >= E["next_chat"]) & (t < E["next_chat"] + 0.05), (t - E["next_chat"]) / 0.05, g)
a, b = DUR - 5.0, DUR - 0.2
g = np.where(t >= a, np.clip(0.5 + 0.5 * np.cos(math.pi * (t - a) / (b - a)), 0, 1) * (t < b), g)
mix = (mix * g[:, None])[: int(DUR * SR)]
mix = signal.sosfilt(signal.butter(2, 28, "high", fs=SR, output="sos"), mix, axis=0)
peak = np.max(np.abs(mix))
mix *= 0.7 / peak
sf.write(f"{ROOT}/audio/work/music.wav", mix, SR, subtype="PCM_24")

NOTES.sort(key=lambda n: n["t"])
json.dump({"bpm": 60, "key": "D", "keys": [round(float(k), 3) for k in keys], "question": question,
           "send": E["send"], "notes": NOTES, "chords": sorted(CHORDS, key=lambda c: c["t"])},
          open(f"{ROOT}/data/score.json", "w"), indent=0)
print(f"score: {len(NOTES)} piano notes, {len(CHORDS)} chords, peak before trim {peak:.2f}, {DUR}s")
