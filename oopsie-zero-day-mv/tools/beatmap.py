#!/usr/bin/env python3
"""beatmap.py: song -> beatmap.json + beatmap.js for code-built music videos.

Finds transients, fits a beat grid to them, places downbeats and bars, drafts sections, and
writes per-frame levels and drum hits. Session stems, MIDI and word timings make it exact.

  pip install librosa soundfile numpy pretty_midi
  python3 beatmap.py song.wav -o build/ [--fps 30] [--bpm 112] [--first-downbeat 0.37]
      [--beats-per-bar 4] [--stems stems/] [--midi midi/] [--words words.json] [--sections sections.csv]
"""
import argparse, csv, glob, json, os
import numpy as np, librosa

SR, HOP = 44100, 256
DRUMS = {'kick': ('kick', 'bd', '808', 'bassdrum'), 'snare': ('snare', 'sd', 'clap'), 'hat': ('hat', 'hh', 'cymbal', 'ride', 'shaker')}
GM = {35: 'kick', 36: 'kick', 37: 'snare', 38: 'snare', 39: 'snare', 40: 'snare', 42: 'hat', 44: 'hat', 46: 'hat', 51: 'hat', 59: 'hat'}

def spec(y, n_fft):
    S = np.abs(librosa.stft(y, n_fft=n_fft, hop_length=HOP)); return S, librosa.fft_frequencies(sr=SR, n_fft=n_fft)

def flux(S, f, lo=0, hi=1e9):
    d = np.maximum(0, np.diff(np.log1p(1000 * S[(f >= lo) & (f < hi)]), axis=1)).sum(0)
    d = np.concatenate([[0], d]); return d / (np.percentile(d, 99.5) + 1e-9)

def transients(env, delta=.1, wait=.05):
    fr = librosa.util.peak_pick(env, pre_max=3, post_max=3, pre_avg=20, post_avg=6, delta=delta, wait=int(wait * SR / HOP))
    return fr * HOP / SR

def stem_hits(ys):  # isolated stem: a hit is a fast loudness rise (robust to pitch sweeps and tails)
    db = 20 * np.log10(librosa.feature.rms(y=ys, frame_length=1024, hop_length=HOP)[0] + 1e-5)
    rise = np.concatenate([[0, 0], np.maximum(0, db[2:] - db[:-2])])
    return librosa.util.peak_pick(rise, pre_max=3, post_max=3, pre_avg=10, post_avg=3, delta=6, wait=int(.07 * SR / HOP)) * HOP / SR

def per_frame(x, fps, n):  # average an analysis-rate curve into video frames, normalize, fast-attack/slow-release
    idx = np.minimum((np.arange(len(x)) * HOP / SR * fps).astype(int), n - 1)
    v = np.bincount(idx, x, n) / np.maximum(1, np.bincount(idx, None, n))
    v = np.clip(v / (np.percentile(v, 98) + 1e-9), 0, 1); rel = np.exp(-1 / (fps * .12))
    for i in range(1, n): v[i] = max(v[i], v[i - 1] * rel)
    return np.round(v, 3).tolist()

def fit_grid(env, dur, bpm0, span=.03):
    envm = np.maximum.reduce([env, np.roll(env, 1), np.roll(env, -1)])
    best = (-1, bpm0, 0)
    for bpm in np.linspace(bpm0 * (1 - span), bpm0 * (1 + span), 241 if span else 1):
        P = 60 / bpm; ph = np.arange(0, P, .002); n = int((dur - P) / P)
        idx = np.clip(np.round((ph[:, None] + P * np.arange(n)) * SR / HOP).astype(int), 0, len(env) - 1)
        sc = envm[idx].mean(1); k = sc.argmax()
        if sc[k] > best[0]: best = (sc[k], bpm, ph[k])
    return best

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('song'); ap.add_argument('-o', '--out', default='.'); ap.add_argument('--fps', type=int, default=30)
    ap.add_argument('--bpm', type=float); ap.add_argument('--first-downbeat', type=float); ap.add_argument('--beats-per-bar', type=int, default=4)
    ap.add_argument('--stems'); ap.add_argument('--midi'); ap.add_argument('--midi-offset', type=float, default=0.0)
    ap.add_argument('--words'); ap.add_argument('--sections')
    a = ap.parse_args(); bpb, fps = a.beats_per_bar, a.fps
    y, _ = librosa.load(a.song, sr=SR, mono=True); dur = len(y) / SR; nfr = int(np.ceil(dur * fps))
    yh = librosa.effects.harmonic(y)                       # chords only (downbeats, sections)
    Sp, fp = spec(y, 1024); env = flux(Sp, fp); tr = transients(env)   # transients from the raw mix
    low, mid, high = flux(Sp, fp, 20, 150), flux(Sp, fp, 1000, 5000), flux(Sp, fp, 7000, 16000)
    genv = low + mid + .25 * high; genv = genv / (np.percentile(genv, 99.5) + 1e-9); gtr = transients(genv, delta=.15)  # beats sit on kick/snare, not hats
    notes, hits, src = {}, {}, {}
    # --- MIDI (exact notes; constant tempo becomes the BPM) ---
    midi_bpm = None
    if a.midi:
        import pretty_midi
        for fn in sorted(glob.glob(os.path.join(a.midi, '*.mid*'))):
            pm = pretty_midi.PrettyMIDI(fn); tc = pm.get_tempo_changes()[1]
            if len(tc) == 1 and midi_bpm is None: midi_bpm = float(tc[0])
            for ins in pm.instruments:
                name = (ins.name or os.path.splitext(os.path.basename(fn))[0]).strip().lower().replace(' ', '_')
                if ins.is_drum:
                    for nt in ins.notes:
                        k = GM.get(nt.pitch)
                        if k: hits.setdefault(k, []).append(nt.start + a.midi_offset); src[k] = 'midi'
                else:
                    notes.setdefault(name, []).extend({'t': round(nt.start + a.midi_offset, 4), 'dur': round(nt.end - nt.start, 4), 'midi': nt.pitch, 'vel': nt.velocity} for nt in ins.notes)
    # --- tempo: explicit > MIDI > estimate (with octave check), then fit period + phase to the transients ---
    if a.bpm or midi_bpm:
        score, bpm, phase = fit_grid(genv, dur, a.bpm or midi_bpm, span=0); mode = 'given'
    else:
        b0 = float(librosa.feature.tempo(onset_envelope=genv, sr=SR, hop_length=HOP, start_bpm=115)[0])
        cands = [fit_grid(genv, dur, b0 * r) for r in (1, 2, .5, 1.5, 2 / 3)]
        inrange = [c for c in cands if 75 <= c[1] <= 165] or cands
        score, bpm, phase = max(inrange, key=lambda c: c[0]); mode = 'fitted'
    P = 60 / bpm; rms0 = librosa.feature.rms(y=y, hop_length=HOP)[0]
    loud = gtr[rms0[np.clip((gtr * SR / HOP).astype(int), 0, len(rms0) - 1)] > .05 * rms0.max()]   # ignore blips in silence
    first = loud[0] if len(loud) else 0
    beats = np.arange(phase, dur - P / 2, P); beats = beats[beats >= first - P / 2]
    off = np.array([gtr[np.abs(gtr - b).argmin()] - b for b in beats]) if len(gtr) else np.zeros(len(beats))
    near = np.abs(off) < P / 4; med = float(np.median(np.abs(off[near]))) if near.any() else 99
    drift = float(np.polyfit(beats[near], off[near], 1)[0] * dur) if near.sum() > 8 else 0
    if mode == 'fitted' and (near.mean() < .5 or med > .025 or abs(drift) > .04):   # live or rubato: follow the music
        _, bf = librosa.beat.beat_track(onset_envelope=genv, sr=SR, hop_length=HOP, bpm=bpm, tightness=300)
        beats = librosa.frames_to_time(bf, sr=SR, hop_length=HOP); mode = 'tracked'
        beats = np.array([gtr[np.abs(gtr - b).argmin()] if len(gtr) and np.abs(gtr - b).min() < .04 else b for b in beats])
    # --- bar 1: kick weight, chord change, bar-long loudness jumps and the first note vote ---
    if a.first_downbeat is not None:
        k0 = int(np.abs(beats - a.first_downbeat).argmin()) % bpb; conf = 1.0
    else:
        bi = np.clip((beats * SR / HOP).astype(int), 0, len(low) - 1)
        lowm = np.maximum.reduce([low, np.roll(low, 1), np.roll(low, -1), np.roll(low, 2)])[bi]
        chroma = librosa.feature.chroma_stft(y=yh, sr=SR, hop_length=HOP)
        cb = librosa.util.sync(chroma, np.append(bi, chroma.shape[1] - 1), aggregate=np.median, pad=False)  # column j = beat j to j+1
        cb = cb / (np.linalg.norm(cb, axis=0) + 1e-9); chg = np.concatenate([[0], 1 - (cb[:, 1:] * cb[:, :-1]).sum(0)])
        pb = max(1, int(P * SR / HOP)); lvb = np.array([rms0[i:i + pb].mean() for i in bi])
        J = np.zeros(len(lvb))                                # loudness change between bar-long windows
        for i in range(bpb, len(lvb) - bpb + 1): J[i] = lvb[i:i + bpb].mean() - lvb[i - bpb:i].mean()
        big = np.array([J[i] > max(0, .25 * J.max()) and J[i] == J[max(0, i - bpb + 1):i + bpb].max() for i in range(len(J))], float)
        cue = lambda x: np.array([x[k::bpb].mean() for k in range(bpb)], float)
        rel = lambda c: (c - c.min()) / (c.max() + 1e-9)       # a flat cue gets no say
        s = .3 * rel(cue(lowm)) + .2 * rel(cue(chg)) + .3 * rel(cue(big)) + .2 * np.eye(bpb)[0]   # entrances/sections and the first note vote for bar 1
        k0 = int(np.argmax(s)); srt = sorted(s); conf = float(srt[-1] / (srt[-2] + 1e-9))
    downs = beats[k0::bpb]
    # --- per-frame levels ---
    S2, f2 = spec(y, 2048); P2 = S2 ** 2
    levels = {'mix': per_frame(librosa.feature.rms(y=y, hop_length=HOP)[0], fps, nfr)}
    for name, (lo, hi) in {'low': (20, 150), 'mid': (150, 2500), 'high': (5000, 16000)}.items():
        levels[name] = per_frame(np.sqrt(P2[(f2 >= lo) & (f2 < hi)].mean(0)), fps, nfr)
    # --- stems: a level per stem; drum stems give hits ---
    if a.stems:
        for fn in sorted(glob.glob(os.path.join(a.stems, '*'))):
            if not fn.lower().endswith(('.wav', '.aif', '.aiff', '.flac', '.mp3')): continue
            name = os.path.splitext(os.path.basename(fn))[0].lower().replace(' ', '_')
            ys, _ = librosa.load(fn, sr=SR, mono=True)
            if 'vox' in name or 'vocal' in name: name = 'vocal'
            levels[name] = per_frame(librosa.feature.rms(y=ys, hop_length=HOP)[0], fps, nfr)
            for k, keys in DRUMS.items():
                if any(w in name for w in keys) and src.get(k) != 'midi':
                    hits[k] = stem_hits(ys).tolist(); src[k] = 'stem'
    g16 = np.concatenate([beats[:-1, None] + np.diff(beats)[:, None] * np.arange(4) / 4]).ravel() if len(beats) > 1 else beats
    for k, e, d, grid in (('kick', low, .3, g16), ('snare', mid, .3, beats), ('hat', high, .2, g16)):   # fall back to the mix
        if k in hits: continue
        c = transients(e, delta=d, wait=.08); fi = np.clip((c * SR / HOP).astype(int), 0, len(e) - 1); v = e[fi]
        ok = v > .3
        if k == 'snare':                                   # snares are noise: spectrally flat between 1 and 8 kHz
            band = Sp[(fp >= 1000) & (fp < 8000)][:, np.minimum(fi + 1, Sp.shape[1] - 1)] ** 2 + 1e-12
            ok &= np.exp(np.log(band).mean(0)) / band.mean(0) > .25
        hits[k] = [t for t, x in zip(c, ok) if x and len(grid) and np.abs(grid - t).min() < .035]; src[k] = 'mix (estimated)'
    hits = {k: sorted(round(float(t), 4) for t in v) for k, v in hits.items()}; hits['onsets'] = [round(float(t), 4) for t in tr]
    # --- sections: given, or drafted from 4-bar novelty and energy ---
    nb = len(downs); bars = np.append(downs, dur)
    lv = np.array(levels['mix']); hv = np.array(levels['high'])
    fb = lambda arr, i: arr[int(bars[i] * fps):max(int(bars[i] * fps) + 1, int(bars[i + 1] * fps))].mean()
    secs = []
    if a.sections:
        rows = [r for r in csv.reader(open(a.sections)) if r and not r[0].startswith('#')]
        for name, start in rows:
            t = downs[int(start.split(':')[1]) - 1] if start.startswith('bar:') else downs[np.abs(downs - float(start)).argmin()]
            secs.append({'name': name.strip(), 'start': float(t), 'draft': False})
    elif nb >= 8:
        ch = librosa.util.sync(librosa.feature.chroma_stft(y=yh, sr=SR, hop_length=HOP), np.clip((bars * SR / HOP).astype(int), 0, None), aggregate=np.mean, pad=False)[:, :nb]
        F = np.vstack([[fb(lv, i) for i in range(nb)], [fb(hv, i) for i in range(nb)], [((tr >= bars[i]) & (tr < bars[i + 1])).sum() for i in range(nb)], .5 * ch])
        F = (F - F.mean(1, keepdims=True)) / (F.std(1, keepdims=True) + 1e-9)
        nov = {b: float(np.linalg.norm(F[:, b - 4:b].mean(1) - F[:, b:b + 4].mean(1))) for b in range(4, nb - 3, 4)}
        cut = [0]
        floor = max(.9, 4 * np.percentile(list(nov.values()), 25))    # well above the song's own noise floor
        for b in sorted(nov, key=nov.get, reverse=True):
            if nov[b] > floor and all(abs(b - c) >= 4 for c in cut): cut.append(b)
        cut = sorted(cut); ends = cut[1:] + [nb]
        for b, e2 in zip(cut, ends): secs.append({'name': '', 'start': float(downs[b]), 'draft': True, '_f': F[:, b:e2].mean(1)})
    else:
        secs = [{'name': 'song', 'start': float(downs[0]) if nb else 0.0, 'draft': True}]
    for i, s in enumerate(secs):
        s['end'] = secs[i + 1]['start'] if i + 1 < len(secs) else dur
        s['energy'] = float(lv[int(s['start'] * fps):int(s['end'] * fps)].mean())
    if secs:
        e = np.array([s['energy'] for s in secs]); e = e / (e.max() + 1e-9); seen = {}; top = int(e.argmax())
        dist = np.array([np.linalg.norm(s['_f'] - secs[top]['_f']) if '_f' in s else 0 for s in secs]); dist = dist / (dist.max() + 1e-9)
        for i, s in enumerate(secs):
            s['energy'] = round(float(e[i]), 2)
            if not s['name']:
                s['name'] = 'chorus' if e[i] >= .85 and dist[i] < .35 else 'intro' if i == 0 else 'outro' if i == len(secs) - 1 and e[i] < .6 else 'breakdown' if e[i] < .6 else 'verse'
            seen[s['name']] = seen.get(s['name'], 0) + 1
            if seen[s['name']] > 1: s['name'] += f" {seen[s['name']]}"
            s['start'], s['end'] = round(s['start'], 4), round(s['end'], 4); s.pop('_f', None)
    # --- words (ElevenLabs, Whisper/WhisperX, or a plain list) ---
    words = []
    if a.words:
        W = json.load(open(a.words))
        if isinstance(W, dict): W = W.get('words') or [w for sg in W.get('segments', []) for w in sg.get('words', [])]
        for w in W:
            txt = (w.get('text') or w.get('word') or w.get('w') or '').strip()
            if txt and w.get('type', 'word') == 'word' and (w.get('start', w.get('t')) is not None):
                words.append({'w': txt, 't': round(float(w.get('start', w.get('t'))), 3), 'end': round(float(w.get('end', w.get('start', w.get('t')))), 3)})
    m = {'version': 1, 'song': os.path.basename(a.song), 'fps': fps, 'duration': round(dur, 4), 'bpm': round(float(bpm), 3), 'beatsPerBar': bpb,
         'grid': {'mode': mode, 'medianErrorMs': round(med * 1000, 1), 'driftMs': round(drift * 1000, 1), 'downbeatConfidence': round(conf, 2)},
         'beats': [round(float(b), 4) for b in beats], 'downbeats': [round(float(d), 4) for d in downs], 'sections': secs,
         'hits': hits, 'hitSource': src, 'levels': levels, 'notes': notes, 'words': words}
    os.makedirs(a.out, exist_ok=True)
    json.dump(m, open(os.path.join(a.out, 'beatmap.json'), 'w'), separators=(',', ':'))
    open(os.path.join(a.out, 'beatmap.js'), 'w').write('window.BEATMAP=' + json.dumps(m, separators=(',', ':')) + ';')
    print(f"{m['bpm']} BPM ({mode}; grid error {m['grid']['medianErrorMs']} ms, drift {m['grid']['driftMs']} ms) | first downbeat {downs[0]:.3f}s"
          f" (confidence {conf:.2f}) | {len(beats)} beats, {nb} bars | x2 = {bpm * 2:.1f}, /2 = {bpm / 2:.1f}")
    print('sections:', ', '.join(f"{s['name']} {s['start']:.2f}s e={s['energy']}" + (' (draft)' if s['draft'] else '') for s in secs))
    print('hits:', ', '.join(f"{k} {len(v)} [{src.get(k, 'mix')}]" for k, v in hits.items() if k != 'onsets'), '| levels:', ', '.join(levels), '| words', len(words))

if __name__ == '__main__':
    main()
