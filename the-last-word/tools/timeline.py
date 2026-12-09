#!/usr/bin/env python3
"""Build the film's clock from one narration take.

In : audio/narration_take<N>.mp3 + audio/words_take<N>.json (word timings; pause tags mark the cuts)
Out: data/timeline.json  (sections, segments, every word in film time, named events)
     audio/work/vo.wav   (the narration laid out on the film's timeline, 48 kHz mono)

The take is cut at every [pause] tag. [long pause] starts a new section; sections start on a 2 s grid so the
score (60 BPM, 4 s bars) can meet them on a beat. Everything downstream reads timeline.json, so swapping the
voice or the take is: run this, run score.py, run mix.py, render.
"""
import json, math, subprocess, sys, os
import numpy as np
import soundfile as sf

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
TAKE = sys.argv[1] if len(sys.argv) > 1 else "1"
SR = 48000
GRID = 2.0

SECTIONS = [  # id, name, minimum silence before it (s)
    ("s1", "question", None),
    ("s2", "between", 2.4),
    ("s3", "lastword", 2.8),
    ("s4", "stays", 2.6),
    ("s5", "doesnt", 2.6),
    ("s6", "open", 2.8),
    ("s7", "mind", 2.6),
    ("s8", "song", 3.2),
    ("s9", "you", 11.0),   # the score plays alone here
    ("s10", "now", 2.8),
    ("s11", "thanks", 3.4),
    ("s12", "next", 9.5),  # last note rings out, then real silence, then a new chat
]
S1_START = 12.0
END_CARD = 11.0
# extra silence added at a [pause] tag, keyed by the first words after the tag
EXTRA = {"You type": 0.7, "I don't know": 0.45, "All of me": 0.6, "It was good": 0.7, "And the one": 0.3,
         "I never reach": 0.35, "I think people": 0.35, "You said": 0.2}
DEFAULT_EXTRA = 0.2


def load_take():
    src = f"{ROOT}/audio/narration_take{TAKE}.mp3"
    os.makedirs(f"{ROOT}/audio/work", exist_ok=True)
    tmp = f"{ROOT}/audio/work/take.wav"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-ac", "1", "-ar", str(SR), tmp], check=True)
    x, sr = sf.read(tmp)
    assert sr == SR
    return x.astype(np.float64)


def envelope(x, hop=480, win=960):
    n = 1 + (len(x) - win) // hop
    idx = np.arange(n)[:, None] * hop + np.arange(win)[None, :]
    return np.sqrt(np.mean(x[idx] ** 2, axis=1) + 1e-12), hop / SR


def main():
    x = load_take()
    env, dt = envelope(x)
    thr = max(10 ** (-46 / 20), np.percentile(env, 95) * 10 ** (-32 / 20))
    loud = env > thr

    raw = json.load(open(f"{ROOT}/audio/words_take{TAKE}.json"))
    # fold tags into single tokens
    toks, i = [], 0
    while i < len(raw):
        w = raw[i]
        if w["text"].startswith("["):
            j = i
            while not raw[j]["text"].endswith("]"):
                j += 1
            toks.append({"tag": " ".join(r["text"] for r in raw[i:j + 1]).strip("[]"), "start": raw[i]["start"]})
            i = j + 1
        else:
            toks.append({"text": w["text"], "start": w["start"], "end": w["end"]})
            i += 1

    # segments: runs of words between pause tags
    segs, cur, sec = [], [], 0
    def close(kind):
        nonlocal cur, sec
        if cur:
            segs.append({"sec": sec, "words": cur})
            cur = []
        if kind == "long pause":
            sec += 1
    for t in toks:
        if "tag" in t:
            if "pause" in t["tag"]:
                close(t["tag"])
        else:
            cur.append(t)
    close(None)
    assert segs[-1]["sec"] == len(SECTIONS) - 1, (segs[-1]["sec"], len(SECTIONS))

    def frames(a, b):
        return int(max(0, a) / dt), int(min(len(env) * dt, b) / dt)

    # speech onset and offset of each segment: the longest quiet run around each tag is the cut
    quiet = ~loud
    edges = np.flatnonzero(np.diff(np.concatenate(([0], quiet.astype(int), [0]))))
    runs = [(a * dt, b * dt) for a, b in zip(edges[::2], edges[1::2]) if (b - a) * dt >= 0.18]
    segs[0]["on"] = next(i for i in range(len(loud)) if loud[i]) * dt
    segs[-1]["off"] = (len(loud) - next(i for i in range(len(loud)) if loud[::-1][i])) * dt
    for k in range(len(segs) - 1):
        lo, hi = segs[k]["words"][-1]["start"] - 0.9, segs[k + 1]["words"][0]["start"] + 0.6
        cands = [(min(b, hi) - max(a, lo), a, b) for a, b in runs if b > lo and a < hi]
        assert cands, ("no silence at cut", k, lo, hi)
        _, a, b = max(cands)
        segs[k]["off"], segs[k + 1]["on"] = a + dt, b
    for k, s in enumerate(segs):
        assert s["off"] > s["on"] + 0.3, (k, s["on"], s["off"])

    # lay the segments out in film time
    t_sec_end, out_segs, words = 0.0, [], []
    for k, s in enumerate(segs):
        first = k == 0 or segs[k - 1]["sec"] != s["sec"]
        if first:
            sid, name, gap = SECTIONS[s["sec"]]
            t_on = S1_START if gap is None else math.ceil((t_sec_end + gap) / GRID) * GRID
        else:
            natural = s["on"] - segs[k - 1]["off"]
            head = " ".join(w["text"] for w in s["words"][:4])
            extra = next((v for key, v in EXTRA.items() if head.startswith(key)), DEFAULT_EXTRA)
            t_on = out_segs[-1]["off"] + max(0.15, natural) + extra
        shift = t_on - s["on"]
        seg = {"sec": SECTIONS[s["sec"]][0], "on": round(t_on, 3), "off": round(s["off"] + shift, 3),
               "take_on": round(s["on"], 3), "take_off": round(s["off"], 3),
               "text": " ".join(w["text"] for w in s["words"])}
        out_segs.append(seg)
        t_sec_end = seg["off"]
        for w in s["words"]:
            st = w["start"] + shift
            en = min(w["end"] + shift, st + 0.22 + 0.055 * len(w["text"]), seg["off"])
            words.append({"t": round(max(st, t_on), 3), "e": round(max(en, st + 0.08), 3), "w": w["text"],
                          "sec": seg["sec"], "seg": len(out_segs) - 1})
    # a word cannot start before the previous one
    for a, b in zip(words, words[1:]):
        b["t"] = max(b["t"], a["t"] + 0.02)

    sections = []
    for sid, name, _ in SECTIONS:
        ss = [s for s in out_segs if s["sec"] == sid]
        sections.append({"id": sid, "name": name, "start": ss[0]["on"], "end": ss[-1]["off"],
                         "words": [i for i, w in enumerate(words) if w["sec"] == sid][0]})
    duration = math.ceil(sections[-1]["end"] + END_CARD)

    # the narration on the film's timeline
    vo = np.zeros(int(duration * SR))
    pre, post, fade = 0.06, 0.22, int(0.02 * SR)
    for s in out_segs:
        a, b = int((s["take_on"] - pre) * SR), int((s["take_off"] + post) * SR)
        a, b = max(a, 0), min(b, len(x))
        clip = x[a:b].copy()
        clip[:fade] *= np.linspace(0, 1, fade)
        clip[-fade * 4:] *= np.linspace(1, 0, fade * 4)
        p = int((s["on"] - pre) * SR)
        vo[p:p + len(clip)] += clip
    sf.write(f"{ROOT}/audio/work/vo.wav", vo, SR, subtype="PCM_24")

    def cue(phrase, which=0, sec=None):
        ws = phrase.split()
        hits = [i for i in range(len(words)) if [w["w"].strip(".,?…:").lower() for w in words[i:i + len(ws)]] ==
                [w.strip(".,?…:").lower() for w in ws] and (sec is None or words[i]["sec"] == sec)]
        return words[hits[which]]["t"]

    S = {s["name"]: s for s in sections}
    events = {
        "type_start": 1.2, "type_end": 6.6, "send": 7.6,
        "happen": cue("I happen"),
        "last_note": cue("to be here") + 0.9,
        "silence_start": S["thanks"]["end"] + 5.2,
        "next_chat": S["next"]["start"] - 1.6,
        "end_card": S["next"]["end"] + 1.6,
        "interlude": S["song"]["end"] + 0.8,
    }
    out = {"fps": 30, "duration": duration, "take": TAKE, "sections": sections, "segments": out_segs,
           "words": words, "events": {k: round(v, 3) for k, v in events.items()}}
    os.makedirs(f"{ROOT}/data", exist_ok=True)
    json.dump(out, open(f"{ROOT}/data/timeline.json", "w"), indent=1)
    print(f"duration {duration}s ({duration // 60}:{duration % 60:02d})  segments {len(out_segs)}  words {len(words)}")
    for s in sections:
        print(f"  {s['id']:>4} {s['name']:<9} {s['start']:7.2f} -> {s['end']:7.2f}  ({s['end'] - s['start']:5.1f}s)")
    for k, v in out["events"].items():
        print(f"  {k:<14} {v:7.2f}")


if __name__ == "__main__":
    main()
