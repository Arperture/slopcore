Posting package made from rough cut 13 (`../rebuild.sh` builds that cut).

1. `python3 tools/final/lyrics.py final/context-window-broadway.srt final/lyrics-9x16.ass`
2. `python3 tools/final/vertical.py renders/tmp/rough-cut-13.mp4 v-master-clean.mp4` (RAW=folder with the untouched renders, see the top of the script)
3. `tools/final/encode.sh v-master-clean.mp4 OUTDIR` makes the two vertical upload copies and four Shorts
4. `node tools/final/thumbs.js SRC OUT` where SRC holds the three fonts from tools/final, `a.png` and `p1..p3.png` (cut at 131.9, 57, 103, 134.2 s) and `v0..v4.png` (vertical at 132, 40.5, 103, 139.6, 158 s)
