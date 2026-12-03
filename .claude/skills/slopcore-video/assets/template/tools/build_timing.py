#!/usr/bin/env python3
"""Build data/timing.json, the clock the whole video runs on, from Suno's word alignment and beat analysis.

  tools/build_timing.py --title "For You" --suno-id <audio id> --sections intro,v1,pre1,ch1,v2,pre2,ch2,br,ch3
                        [--add break1@55.3,outro@b88] [--align file.json] [--analysis file.json]

  --sections  one name per stanza of the lyric, in order (a stanza ends at a blank line). Names starting with "ch"
              are choruses: they get the bigger lyric and the beat effects. Run once without it to see the stanzas.
  --add       sections with no lyric (instrumental break, outro): name@seconds or name@bN (bar number N)
  --align / --analysis   saved results of the Suno `audio-lyrics-alignment` and `audio-analysis` calls. Without
              them the script looks through this machine's Claude session logs for the results of those two calls
              for --suno-id, so after making the calls there is nothing to copy by hand.

It prints a table of every line (index, section, start, bar) and every section (bars): keep it open while writing
the cut list, because shots are placed in bars and lyric gags are addressed by line index."""
import argparse, glob, json, os, statistics, sys

ap = argparse.ArgumentParser()
ap.add_argument('--title', required=True); ap.add_argument('--suno-id', default='')
ap.add_argument('--sections', default=''); ap.add_argument('--add', default='')
ap.add_argument('--align'); ap.add_argument('--analysis'); ap.add_argument('--out', default='data/timing.json')
a = ap.parse_args()

def unwrap(x):
    """Accept the raw object, a JSON string of it, or the MCP wrapper [{"type": "text", "text": "..."}]."""
    for _ in range(4):
        if isinstance(x, str):
            try: x = json.loads(x)
            except ValueError: return None
        elif isinstance(x, list) and x and isinstance(x[0], dict) and 'text' in x[0]: x = x[0]['text']
        else: break
    return x if isinstance(x, dict) else None

def from_logs(marker):
    """Newest complete tool result in the Claude session logs that mentions the song id and `marker`."""
    if not a.suno_id: return None
    files = sorted(glob.glob(os.path.expanduser('~/.claude/projects/**/*.jsonl'), recursive=True), key=os.path.getmtime, reverse=True)
    for f in files[:40]:
        found = None
        with open(f, errors='ignore') as fh:
            for line in fh:
                if a.suno_id not in line or marker not in line: continue
                try: o = json.loads(line)
                except ValueError: continue
                c = (o.get('message') or {}).get('content')
                for b in c if isinstance(c, list) else []:
                    if isinstance(b, dict) and b.get('type') == 'tool_result':
                        d = unwrap(b.get('content'))
                        if d and d.get('audio_id') == a.suno_id and d.get('status', 'complete') == 'complete' and marker in json.dumps(d)[:4000]: found = d
        if found: return found
    return None

def load(path, marker, what):
    d = unwrap(open(path).read()) if path else from_logs(marker)
    if not d: sys.exit(f'No {what} found. Call the Suno tool for it (it answers "processing" the first time: call again), or save its result to a file and pass it in.')
    return d

al = load(a.align, 'p_align', 'word alignment (audio-lyrics-alignment)')
an = load(a.analysis, 'bar_position', 'beat analysis (audio-analysis)')

# ---- words, lines, stanzas -------------------------------------------------------------------------------------
# Alignment tokens are pieces of words. A piece that starts with a space or a line break starts a new word; the
# text before a line break in a piece (closing punctuation) belongs to the line that is ending.
stanzas, line = [[]], None
def close_line():
    global line
    if line and line['text'].strip():
        line['text'] = ' '.join(line['text'].split())
        line['words'] = [round(t if t is not None else fb, 3) for t, fb in line['w']]
        del line['w']; stanzas[-1].append(line)
    line = None
for tok in al['words']:
    parts = tok['word'].split('\n')
    sung = [i for i, p in enumerate(parts) if any(ch.isalnum() for ch in p)]
    for i, part in enumerate(parts):
        if i > 0:
            close_line()
            if i > 1 and stanzas[-1]: stanzas.append([])      # blank line: new stanza
        if not part.strip(): continue
        if line is None: line = {'s': tok['start_s'], 'e': tok['start_s'], 'text': '', 'w': [], 'open': False}
        for j, seg in enumerate(part.split(' ')):
            if j > 0: line['text'] += ' '; line['open'] = False
            if not seg: continue
            if not line['open']: line['w'].append([None, tok['start_s']]); line['open'] = True      # a new word
            if line['w'][-1][0] is None and any(ch.isalnum() for ch in seg): line['w'][-1][0] = tok['start_s']
            line['text'] += seg
        # the piece's end time belongs to the last sung text in it; closing punctuation carried by the next line's
        # first piece must not stretch this line
        if i in sung: line['e'] = tok['end_s'] if i == sung[-1] else max(line['e'], tok['start_s'])
close_line()
stanzas = [s for s in stanzas if s]
flat = [ln for st in stanzas for ln in st]
for k, ln in enumerate(flat):
    del ln['open']
    w = ln['words']
    if len(w) != len(ln['text'].split()): sys.exit(f'internal error: word count mismatch in line {ln["text"]!r}')
    for i in range(1, len(w)):      # the aligner sometimes gives neighbouring words the same instant
        if w[i] <= w[i - 1] + 0.02: w[i] = round(w[i - 1] + 0.14, 3)
    nxt = flat[k + 1]['s'] if k + 1 < len(flat) else 1e9
    # a line ends when its last word does; a last word "held" for many seconds is the aligner filling a gap
    ln['s'], ln['e'] = w[0], round(min(max(ln['e'], w[-1] + 0.15), w[-1] + 2.5, max(nxt, w[-1] + 0.15)), 3)

# ---- bars --------------------------------------------------------------------------------------------------------
dur = float(an.get('duration_s') or al['words'][-1]['end_s'] + 4)
D = [b['time_s'] for b in an['beats'] if b.get('bar_position') == 1]
if len(D) < 4: sys.exit('The beat analysis has fewer than four downbeats: it cannot carry a bar grid.')
med = statistics.median(y - x for x, y in zip(D, D[1:]))
odd = [(i, round(y - x, 3)) for i, (x, y) in enumerate(zip(D, D[1:])) if abs((y - x) - med) > 0.08 * med]
while D[0] - med > -0.05 * med: D.insert(0, D[0] - med)      # bar 0 starts at or just before 0
if D[0] < -0.5 * med: D.pop(0)
while D[-1] < dur + med: D.append(D[-1] + med)               # one bar past the end, so the last bar has a length
D = [round(x, 5) for x in D]
def bar_at(t):
    i = max(0, min(len(D) - 2, max(k for k in range(len(D)) if D[k] <= t) if t >= D[0] else 0))
    return i + (t - D[i]) / (D[i + 1] - D[i])
def bar_time(n):
    i = max(0, min(len(D) - 2, int(n))); return D[i] + (n - i) * (D[i + 1] - D[i])

# ---- sections ---------------------------------------------------------------------------------------------------
names = [n.strip() for n in a.sections.split(',') if n.strip()]
if names and len(names) != len(stanzas):
    print(f'--sections names {len(names)} stanzas but the lyric has {len(stanzas)}:\n')
    for i, st in enumerate(stanzas): print(f'  {i + 1:2d}. {st[0]["s"]:7.2f}s  {len(st)} lines  {st[0]["text"][:70]}')
    print('\nGive one name per stanza. Repeat a name to keep consecutive stanzas in one section (v1,v1,ch1,...).')
    sys.exit(1)
if not names:
    print(f'The lyric has {len(stanzas)} stanzas. Name them with --sections (repeat a name to merge neighbours; names starting "ch" are choruses):\n')
    for i, st in enumerate(stanzas): print(f'  {i + 1:2d}. {st[0]["s"]:7.2f}s  bar {bar_at(st[0]["s"]):6.2f}  {len(st)} lines  {st[0]["text"][:70]}')
    if an.get('sections'): print("\nSuno's own section guess: " + ', '.join(f'{x["label"]}@{x["start_s"]:.1f}' for x in an['sections']))
    sys.exit(0)
starts = []
for i, (n, st) in enumerate(zip(names, stanzas)):
    for ln in st: ln['sec'] = n
    if i > 0 and names[i - 1] == n: continue      # same name as the stanza before: still the same section
    # a section starts on the downbeat its first line belongs to: a pick-up in the last beat of a bar goes forward
    x = bar_at(st[0]['s']); b = int(x) + (1 if x - int(x) > 0.74 else 0)
    starts.append([n, round(min(bar_time(b), st[0]['s']), 2)])
for item in [x for x in a.add.split(',') if x.strip()]:
    n, at = item.split('@'); starts.append([n.strip(), round(bar_time(float(at[1:])) if at[0] == 'b' else float(at), 2)])
starts.sort(key=lambda s: s[1])
if starts[0][1] > 0.5 and starts[0][0] != 'intro': starts.insert(0, ['intro', 0])
starts[0][1] = 0
sections = [[n, s, starts[i + 1][1] if i + 1 < len(starts) else round(dur, 2)] for i, (n, s) in enumerate(starts)]

lines = [{'sec': ln['sec'], 's': ln['s'], 'e': ln['e'], 'text': ln['text'], 'words': ln['words']} for st in stanzas for ln in st]
out = {'title': a.title, 'suno_id': a.suno_id or al.get('audio_id', ''), 'duration': round(dur, 2), 'bpm': an.get('bpm'), 'key': an.get('key'),
       'lines': lines, 'downbeats': D, 'sections': sections}
os.makedirs(os.path.dirname(a.out) or '.', exist_ok=True)
with open(a.out, 'w') as fh:
    fh.write('{\n' + ',\n'.join(
        f' {json.dumps(k)}: ' + ('[\n  ' + ',\n  '.join(json.dumps(x, ensure_ascii=False) for x in v) + '\n ]' if k in ('lines', 'sections') else json.dumps(v, ensure_ascii=False))
        for k, v in out.items()) + '\n}\n')

# ---- report -----------------------------------------------------------------------------------------------------
print(f'{a.title}: {dur:.1f} s, {an.get("bpm")} BPM, {an.get("key")}, {an.get("time_signature", 4)}/4, {len(D) - 1} bars of {med:.3f} s, {len(lines)} lines')
if an.get('time_signature', 4) != 4: print('WARNING: not in 4/4: pulse() in data.ts assumes four beats to the bar.')
if odd: print(f'WARNING: {len(odd)} bars are not the usual length (bar, seconds): {odd[:8]}. Tempo change or a detection slip: check cuts there by ear or by waveform.')
low = [t for t in al['words'] if not t.get('success', True) or t.get('p_align', 1) < 0.5]
if low: print(f'WARNING: {len(low)} word pieces were aligned with low confidence, e.g. {[t["word"].strip() for t in low[:6]]}: check those lines.')
print('\nsections (bars are what the cut list is written in)')
for n, s, e in sections: print(f'  {n:8s} {s:7.2f} - {e:7.2f} s   bars {bar_at(s):6.2f} - {bar_at(e):6.2f}   ({bar_at(e) - bar_at(s):.1f} bars)')
print('\nlines')
for i, ln in enumerate(lines): print(f'  {i:3d} {ln["sec"]:7s} {ln["s"]:7.2f} s  bar {bar_at(ln["s"]):6.2f}  {ln["text"]}')
if an.get('sections'): print("\nSuno's own section guess, for comparison: " + ', '.join(f'{s["label"]}@{s["start_s"]:.1f}' for s in an['sections']))
print(f'\nwrote {a.out}')
