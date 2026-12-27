Posting package made from rough cut 8 (`../rebuild.sh` builds that cut).

1. `python3 tools/final/lyrics.py final/context-window-broadway.srt final/lyrics-9x16.ass`
2. `python3 tools/final/vertical.py renders/tmp/rough-cut-8.mp4 v-master-clean.mp4` (RAW=folder with the untouched renders, see the top of the script)
3. `tools/final/encode.sh v-master-clean.mp4 OUTDIR` makes the two vertical upload copies and four Shorts
4. `node tools/final/thumbs.js SRC OUT` where SRC holds the two fonts, `a.png` (final-stills-v17/shot-25), `p1..p3.png` (cut at 57, 103, 134.2 s) and `v0..v4.png` (vertical at 132, 40.5, 103, 139.6, 158 s)
