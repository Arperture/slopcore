# Stages 3 and 5: the project and the edit

The edit is code (Remotion, React). There is no timeline to drag: a shot is a line in a list, written in bars.
That is why a re-timed song, a swapped clip or a second aspect ratio costs minutes instead of a re-edit.

Contents: starting a project · the cut list · the lyric · the concept layer · the look · the 16:9 cut ·
checking with stills · when the engine needs changing

## Starting a project

```bash
bash <skill>/scripts/new_project.sh <repo>/<slug>-mv
cd <repo>/<slug>-mv
npx tsc --noEmit && node stills.mjs demo "3,9,17,25,33,41,49,57" 4
```

The scaffold copies the template and Claudia's references, links or installs Remotion, and renders at once
against a 32-bar demo timing with placeholders. If that sheet (`renders/qa/demo.jpg`) appears, the toolchain
works. Then put the real song in (`references/song.md`) and replace the demo cut list.

Remotion version: the template pins 4.0.545 because that is what the three existing videos were built and
tested on. Leave it unless Drew asks to upgrade.

## The cut list: `src/shots.ts`

One line per shot, `a` and `b` in bars, shots back to back from bar 0 to the end of the song. Work from the
section table printed by `tools/build_timing.py`.

```ts
perf(16, 18, 'dance_studio', 1.0, 'the hook', {enter: 'glitch'}),   // performance clip, from 1.0 s in
lip(20.25, 24, 'l02', 38.2, 'cu_smirk'),                             // lip-sync clip; 38.2 = its window start
insert(12, 12.5, 'flyer_tires', '@tire.kingdom', 'grand opning'),    // slop post, scrolls in
s(24, 26, 'grid', {overlay: false, vids: [['dance_a', 1.5], ['dance_b', 3.5], ['dance_c', 5.5], ['dance_d', 2.5]]}),
s(2, 4, 'img', {src: 'wide_establish', user: HOST, cap: 'first caption', zoom: [1.0, 1.08]}),
s(60, 62, 'custom', {id: 'typed_post', overlay: false}),             // drawn by Concept.tsx
s(0, 2, 'black', {overlay: false}),
```

How the three existing videos are paced, as a starting grammar:

- **Intro**: black or one establishing still under the spoken lines. Let the first interface element arrive
  with the first word.
- **Verses**: a lip-sync shot on the lines that matter, stills and quiet clips between, shots of two to four
  bars. End a verse with a run of slop inserts at half a bar or one bar each (`enter: 'scroll'`), like thumbing
  through a feed.
- **Pre-chorus**: tighten: one-bar shots, a close-up.
- **Chorus**: `enter: 'glitch'` on its first shot (the downbeat also gets a white hit automatically). Dance
  clips, two bars each, a different clip or offset every time; one lip-sync shot on the hook line; a grid of
  four or nine tiles once per chorus at most. Never hold one dance clip longer than four bars: the moves are not
  on the beat and it starts to show.
- **Third verse or bridge**: put the section in `QUIET` (lyrics.ts) and hold one long lip-sync close-up. The
  contrast is what makes the last chorus land.
- **Last chorus**: the turn. Faster cuts, the guests, the wall in 16:9, the storm of comments flipping.
- **Outro**: the last spoken line on a close-up or on black; the video fades over the final 0.9 s by itself.

Rules the engine relies on:

- Shots must not leave gaps or overlap, and the last one must reach the end of the song.
- A lip-sync shot must lie inside its window (`start` to `start + d`). Quarter-bar starts (20.25) are normal for
  this; the still holds for the few frames before a window opens.
- `from + shot length` must not exceed the clip's length.
- A shot's `wide: {...}` gives a different shot for the same slot in the 16:9 cut (a `tall` insert that does not
  work in a narrow panel, say).

`node tools/lint.mjs` checks all of that and lists media not made yet. Run it after every change to the list; it
is how the errors that only show in a full render get caught in a second.

Insert framing (`fit`): `box` 4:5 (default), `sq` square, `wide` landscape, `card` 2:3, `tall` full frame. An
insert can play a clip inside its frame with `clip: '<name>'`; `src` is then its poster.

## The lyric: `src/lyrics.ts`

The engine sets every sung line word by word, big, at the bottom, one line at a time. Edit only the exceptions:

- `EMPH`: line index -> word indexes to hit harder (bigger, coloured). Two or three words per line at most: the
  hook word, the insult, the number. Indexes are in the timing table.
- `SKIP`: lines the concept layer shows itself (a line typed into a chat box should not also appear as lyric).
- `QUIET`: sections set small and centred with no beat effects.
- `LYRIC.right`: raise it if the concept has a rail down the right edge, so lines wrap clear of it.
- `LYRIC.place`: move single lines that would cover something (line index -> `{bottom: 700}` or `{top: 300}`).

## The concept layer: `src/Concept.tsx`

This file is the video's idea. Four hooks, all optional:

| Hook | Drawn | Use it for |
|---|---|---|
| `ShotOverlay` | on every shot, moves with it | the interface around a post: handle, caption, like rail, timestamp |
| `Overlay` | fixed over the whole frame | counters, meters, system messages, menus, the gags |
| `Storms` | across the frame, usually in choruses | comments, notifications, error toasts flying past |
| `Custom` | a whole shot (`kind: 'custom'`) | scenes with no footage: a post being typed, a loading screen |

Time everything from the song:

```tsx
const L = (i: number) => LINES[i];                 // a lyric line: .s start, .e end, .words[j] word times
const W = (i: number, j: number) => LINES[i].words[j];
const [c1a, c1b] = section('ch1');                 // a section, in seconds

// a menu that opens on the word "interested" in line 21 and closes when the line ends
<Chip y={300} k={inOut(t, W(21, 2), L(21).e + 0.4)}>Not interested</Chip>

// a counter that climbs through the first chorus
<div style={{...}}>{fmt(interpolate(t, [c1a, c1b], [1200, 4_800_000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}))} views</div>

// comments that turn from hate to love across the last chorus
<Storm t={t} a={c3a} b={c3b} n={60} seed="c" texts={HATE} turned={LOVE} turn={0.9} />
```

Building blocks in `src/lib.tsx`: `tw` (tween from a time), `inOut` (appear and leave), `Chip` (small label),
`Storm` (stream of pills), `fmt` (1.2K, 4.8M), `Grain`, `Placeholder`. `pulse(t)` in `data.ts` is 1 on each
beat and falls to 0: scale or brighten things with it in choruses.

What makes a gag work here:

- **It fires on the word.** One or two frames early reads as tight; late reads as broken. Use `W(i, j) - 0.05`.
- **It is the interface's normal behaviour**, applied to her. A view counter, a typing indicator, an
  autocomplete, an error dialog. No invented widgets that need explaining.
- **Three or four per video**, each on screen long enough to read (text needs at least half a second per three
  words). More than that and none land.
- **Keep it off her face.** In the vertical frame the lyric owns the bottom third and her face is usually in the
  upper middle; the band from 250 to 700 px from the top and the right edge are the safe places. Check every gag
  in a still at its own time.
- **Text is drawn in code, never generated.** Generated footage has blank screens; anything readable is type from
  here, so it is spelled as intended (including the deliberate typos).

A new device that more than one video would want (a meter, a typed line, a toast) belongs in `lib.tsx`, not in
`Concept.tsx`.

## The look: `src/theme.ts`

Background, two accent colours, three fonts. The accents carry meaning: `accent` is the hot colour (chorus
emphasis, hearts), `accent2` the cool system colour (verse emphasis, system text). Pick them from the brief; a
different pair is the fastest way to make a new video not look like the last one. A new font needs its file in
`public/fonts/` and a line in `src/fonts.ts`.

## The 16:9 cut: `src/wide.config.ts`

Same cut list, same concept layer, laid out as vertical panels because the footage is vertical. Each shot gets a
layout from the section it starts in:

- **carousel** (verses, default): the shot in the middle with the interface, its neighbours dimmed either side
- **thirds** (choruses): three panels; side panels play `POOL` clips (shots.ts), changing every two bars
- **wall** (sections named in `WIDE.wall`, usually the last chorus): rows of small screens sliding in opposite
  directions made from every `--wall` clip and every insert, the performer in front
- **quiet** (sections in `QUIET`): one panel over a blurred copy of itself

For the wall, the performer can be a true cut-out: generate or reuse a clip shot on the pink backdrop, run
`python3 tools/key.py raw/<name>.mp4 public/key/<name>.webm --preview renders/qa/key.jpg`, look at the preview,
run `tools/manifest.py`, and list it in `WIDE.cutouts` with its bars. Without cut-outs the current shot floats
in a centre panel, which is fine.

Check the 16:9 cut on its own sheets: lyric lines are longer on one row, panels crop differently, and a gag
placed for the vertical frame can land on a face in the carousel.

## Checking with stills

```bash
node stills.mjs v1 "9,11,13,15,17,19,21,23" 4            # vertical, 4 columns
node stills.mjs ch1-wide "31,33,35,37,39,41" 3 Wide 0.35  # the 16:9 cut
```

Sheets land in `renders/qa/`. Read them (they are images) at every step; this is the only way you see the video.

- One sheet per section, times chosen on purpose: the first frame of each shot (`bar(a)` plus a few frames), the
  moment of each gag, the last word of long lyric lines (the widest the type gets).
- Look for: type over a face or over other type, a caption running off the frame, a placeholder left in, a cut
  that lands mid-word, the wrong clip, a still where a clip should be, an empty frame.
- Around every cut that matters, sample two times a frame apart (for example 30.40 and 30.47) to see both sides.
- Run one render process at a time; several at once hang. A sheet of ten stills takes under a minute.

Send Drew sheets of the vertical cut section by section before the first full render (decision 4), each with one
line on what he is looking at. Then render (`references/delivery.md`).

## When the engine needs changing

`Stage.tsx` (shots, transitions, lyric), `Wide.tsx` (16:9 layouts), `Main.tsx` (composition, beat effects) and
`lib.tsx` are shared machinery. Change them when a video needs a new kind of shot, transition or layout, keep the
change general (a new `enter` type, a new `kind`), and copy the improvement back into the skill's
`assets/template/` afterwards so the next video has it. Do not fork the engine to hard-code one video's joke;
that is what `Concept.tsx` is for.
