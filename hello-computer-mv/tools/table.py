#!/usr/bin/env python3
"""Print the timing table from data/timing.json: sections with their bars, lines with index, start, end and bar.
   tools/table.py            sections and lines
   tools/table.py --words    also every word with its index and time (for EMPH in lyrics.ts and W(i, j) gags)
   tools/table.py 12 13      only lines 12 and 13, with words
   The cut list is written in bars and gags address lines and words by index, so keep this output to hand."""
import json, sys
import signal
signal.signal(signal.SIGPIPE, signal.SIG_DFL)   # quiet when piped into head
t = json.load(open('data/timing.json'))
D = t['downbeats']
def bar_at(x):
    i = 0
    while i < len(D) - 2 and D[i + 1] <= x: i += 1
    return i + (x - D[i]) / (D[i + 1] - D[i])
args = sys.argv[1:]
only = [int(a) for a in args if a.isdigit()]
words = '--words' in args or bool(only)
med = sorted(b - a for a, b in zip(D, D[1:]))[len(D) // 2]
print(f"{t['title']}: {t['duration']} s, {t.get('bpm')} BPM, {t.get('key')}, one bar = {med:.3f} s, the song ends at bar {bar_at(t['duration']):.2f}")
import math
print(f"(end the last shot of the cut list on bar {math.ceil(bar_at(t['duration']) - 0.01)}, the first whole bar at or after the end)")
if not only:
    print('\nsections')
    for n, s, e in t['sections']: print(f'  {n:8s} {s:7.2f} - {e:7.2f} s   bars {bar_at(s):6.2f} - {bar_at(e):6.2f}   ({bar_at(e) - bar_at(s):.1f} bars)')
print('\nlines   (index, section, start - end in seconds, bar of the first word)')
for i, ln in enumerate(t['lines']):
    if only and i not in only: continue
    print(f"  {i:3d} {ln['sec']:7s} {ln['s']:7.2f} - {ln['e']:7.2f}  bar {bar_at(ln['s']):6.2f}  {ln['text']}")
    if words: print('        ' + '  '.join(f'{j}:{w}@{x:.2f}' for j, (w, x) in enumerate(zip(ln['text'].split(), ln['words']))))
