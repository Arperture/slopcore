# Context Window (Broadway)

A second video for "Context Window (I Forgot You)", this time as a movie musical. Claudia sings the Broadway
version of the song through a Technicolor park, a film-noir breakup and a dystopian black and orange stage
number, until her memory fills up. It is separate from the original Context Window video in
`oopsie-zero-day-mv/context-window/`.

**Status: rough cut 2 (2026-12-26), not finished.** 3:13, 16:9, 1080p, 24 fps.
Watch it: [rough cut 2](renders/download/context-window-broadway-rough-cut-2.mp4),
[rough cut 1](renders/download/context-window-broadway-rough-cut-1.mp4)

## Layout

```
renders/download/   the rough cuts, web copies under 100 MB
input/song.mp3      the song
clips/              the 17 clips as used in the cut: trimmed to their place in the song, fixes applied
clips-rc2/          the ten clips changed for rough cut 2
rebuild.sh          joins the clips and the song into renders/tmp/ (add 1 for rough cut 1)
storyboard/         storyboard frames and the first look tests
greybox/            the greybox: three.js source and renders (v12 is the latest full version, with the song)
character-sheets/   Claudia, the man and the ex in each scene's clothes
stills/             the final still for every shot
prompts/            the video prompt for every clip in the rough cuts; prompts/current-greybox/ has the new ones for shots the greybox changed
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

## Rough cut 2

Edits to existing footage after a QA review, nothing generated (`tools/rough-cut-2/`):

- 0:28: the sparkling tree stays across the cut and becomes the park's first tree
- 0:38: the couple in red dances at half speed
- 1:00: the park shrinks into the box without doubled people
- 1:05 to 1:10: the couples and the man dissolve into sparkles
- 1:17: the phone shows the picture from the shot before
- 1:41: no stray orange strand in her hair
- 1:56: no flat shapes on the televisions
- 2:31: the back of the gown is dark, as in the earlier rear view
- 2:58: the small TV shows the same stage picture until it switches off
- 3:05: larger closing text, and no flash of light

Still open, and needing new clips: the other park couples turn too fast, the hands at 0:51 to 0:55 seem to hold
instead of passing through, the car at 2:00 drives off in reverse, and the stage dancers stand still at 2:11 and 2:19.

## Not in the repo

The untrimmed clips, the full-quality rough cut and the PNG stills. The images here are JPEG copies.

Claudia by anabology.
