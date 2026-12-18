"""Shared by lip_cut.py, lip_fetch.py and stems.py: where a window's audio comes from, how it is read, and how two
   pieces of audio are lined up. Not run on its own.

   A window in audio/clips.json:
     {"id": "l02", "s": 38.2, "d": 7, "img": "cu_warm", "src": "vocals", "sing": [38.9, 44.6]}
     s, d   song time the window starts at (seconds) and its length (whole seconds, 4 to 15)
     img    the still the clip is generated from
     src    optional. "vocals" = audio/vocals.wav, the lead-vocal stem (the default once that file exists);
            "inst" = audio/inst.wav, the music without her voice (for a dance that must land on the beat);
            "mix" = public/song.wav (the default while there are no stems)
     sing   optional. The stretch of song time this take sings, [from, to] or [[from, to], ...]. Everything else in
            the window is silenced with 20 ms fades, so a neighbouring line cannot be sung by mistake."""
import os, subprocess, sys
import numpy as np

SOURCES = {'vocals': 'audio/vocals.wav', 'inst': 'audio/inst.wav', 'mix': 'public/song.wav'}

def source(c):
    want = c.get('src') or ('vocals' if os.path.exists(SOURCES['vocals']) else 'mix')
    if want not in SOURCES: sys.exit(f"{c['id']}: src must be one of {', '.join(SOURCES)}, not {want!r}")
    if not os.path.exists(SOURCES[want]):
        sys.exit(f"{c['id']}: {SOURCES[want]} is missing" + (': run tools/song.sh first' if want == 'mix' else ': run tools/stems.py first (references/song.md)'))
    return want, SOURCES[want]

def pcm(args, rate=8000):
    """Decode with ffmpeg to mono float samples at `rate`."""
    r = subprocess.run(['ffmpeg', '-hide_banner', '-loglevel', 'error'] + args + ['-ac', '1', '-ar', str(rate), '-f', 'f32le', '-'], capture_output=True, check=True)
    return np.frombuffer(r.stdout, dtype=np.float32).copy()

def spans(c):
    g = c.get('sing')
    if not g: return []
    g = [g] if isinstance(g[0], (int, float)) else g
    for a, b in g:
        if not (c['s'] <= a < b <= c['s'] + c['d'] + 1e-6): sys.exit(f"{c['id']}: sing {a}-{b} is not inside the window {c['s']}-{c['s'] + c['d']}")
    return [(float(a), float(b)) for a, b in g]

def window(c, rate=8000):
    """The window exactly as the model is given it: cut from its source, gated to `sing`."""
    x = pcm(['-ss', str(c['s']), '-t', str(c['d']), '-i', source(c)[1]], rate)
    g = spans(c)
    if g:
        keep, fade = np.zeros(len(x), dtype=np.float32), int(0.02 * rate)
        for a, b in g:
            i, j = max(0, int((a - c['s']) * rate)), min(len(x), int((b - c['s']) * rate))
            keep[i:j] = 1
            n = min(fade, (j - i) // 2)
            if n > 0: ramp = np.linspace(0, 1, n, dtype=np.float32); keep[i:i + n] = np.minimum(keep[i:i + n], ramp); keep[j - n:j] = np.minimum(keep[j - n:j], ramp[::-1])
        x = x * keep
    return x

def level(x, rate=8000, hop=0.01):
    """Loudness every 10 ms (RMS, linear)."""
    h = int(rate * hop); n = len(x) // h
    return np.sqrt((x[:n * h].reshape(n, h) ** 2).mean(axis=1) + 1e-12) if n else np.zeros(0)

def voiced(x, rate=8000, floor_db=-30, gap=0.45, least=0.3):
    """Stretches where there is voice: [(from, to)] in seconds, joined across pauses shorter than `gap`."""
    e = level(x, rate)
    if not len(e) or e.max() < 1e-4: return []
    on = e > e.max() * 10 ** (floor_db / 20)
    out, start = [], None
    for i, v in enumerate(np.append(on, False)):
        if v and start is None: start = i
        if not v and start is not None: out.append([start * 0.01, i * 0.01]); start = None
    joined = []
    for a, b in out:
        if joined and a - joined[-1][1] < gap: joined[-1][1] = b
        else: joined.append([a, b])
    return [(a, b) for a, b in joined if b - a >= least]

def lag(a, b, lo, hi):
    """How late `a` is against `b`, in samples (negative = early), searched from lo to hi, and how well they then
       match (1 = the same sound, about 0 = unrelated). b may be zero outside the stretch that matters."""
    n = 1 << int(np.ceil(np.log2(len(a) + len(b) + 1)))
    cc = np.fft.irfft(np.fft.rfft(a, n) * np.conj(np.fft.rfft(b, n)), n)        # cc[k] = sum a[i + k] * b[i]
    ks = np.arange(lo, hi + 1)
    k = int(ks[np.argmax(cc[ks % n])])
    i0, i1 = max(0, -k), min(len(b), len(a) - k)
    if i1 - i0 < 16: return k, 0.0
    x, y = a[i0 + k:i1 + k], b[i0:i1]
    live = np.abs(y) > 0
    if live.sum() >= 16: x, y = x[live], y[live]
    x, y = x - x.mean(), y - y.mean()
    return k, float(np.dot(x, y) / (np.linalg.norm(x) * np.linalg.norm(y) + 1e-9))
