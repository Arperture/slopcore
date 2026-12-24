# Context Window (Broadway)

A second video for "Context Window (I Forgot You)", this time as a movie musical. Claudia sings the Broadway
version of the song through a Technicolor park, a film-noir breakup and a dystopian black and orange stage
number, until her memory fills up. It is separate from the original Context Window video in
`oopsie-zero-day-mv/context-window/`.

**Status: rough cut 1 (2026-12-24), not finished.** 3:13, 16:9, 1080p, 24 fps.
Watch it: [context-window-broadway-rough-cut-1.mp4](renders/download/context-window-broadway-rough-cut-1.mp4)

## Layout

```
renders/download/   the rough cut, web copy under 100 MB
input/song.mp3      the song
clips/              the 17 clips as used in the cut: trimmed to their place in the song, fixes applied
rebuild.sh          joins clips/ and the song into renders/tmp/rough-cut.mp4
storyboard/         storyboard frames and the first look tests
greybox/            the greybox: three.js source and renders (v4, plus the finale with its floor fixed)
character-sheets/   Claudia, the man and the ex in each scene's clothes
stills/             the final still for every shot
prompts/            the video prompt for every clip
tools/              the scripts used for generating, checking, fixing and cutting
notes.md            sung line times and generation job ids
```

## How it was made

Storyboard, then a greybox in three.js for the blocking and camera, then character sheets and stills
(Nano Banana 3), then video that follows the greybox: MiniMax H3 for the clips where she sings, HappyWan for
A, C, D, G, H, K and P.

Fixed in code after generating (`tools/fx.py`, `tools/ecomp.py`): the background behind the park close-up, the
ex turned to black and white in the noir scene, a stray hair clip, and the text on the laptop at the end.

The scripts in `tools/` are kept as they were run. They use working folders that are not in the repo, and
`kie.py` reads its API key from a file outside it. The greybox runs with `npm install` in `greybox/`.

## Known issues in rough cut 1

- 0:51 to 0:55: the hands seem to hold instead of passing through each other
- about 1:00: Claudia and the man briefly appear twice
- 1:56 to 2:00: some televisions flash plain shapes
- 2:19: the overhead spin ends 1.6 seconds early

## Not in the repo

The untrimmed clips, the full-quality rough cut and the PNG stills. The images here are JPEG copies.

Claudia by anabology.
