# Stages 3 and 5: the project and the edit

The edit is code (Remotion, React). There is no timeline to drag: a shot is a line in a list, written in bars.
That is why a re-timed song, a swapped clip or a second aspect ratio costs minutes instead of a re-edit.

Contents: starting a project · the cut list · the lyric · the concept layer · the look · the 16:9 cut ·
checking with stills · when the engine needs changing

## Starting a project

```bash
bash <skill>/scripts/new_project.sh <repo>/<slug>-mv [claudia]   # cast names are optional
cd <repo>/<slug>-mv
npx tsc --noEmit && node stills.mjs demo "3,9,17,25,33,41,49,57" 4
```

The scaffold copies the template and the named cast folders (`assets/cast/<name>/`), links or installs Remotion, and renders at once
against a 32-bar demo timing with placeholders. If that sheet (`renders/qa/demo.jpg`) appears, the toolchain
works. Then put the real song in (`references/song.md`) and replace the demo cut list.

Remotion version: the template pins 4.0.545 because that is what the three existing videos were built and
tested on. Leave it unless Drew asks to upgrade.

## The cut list: `src/shots.ts`

One line per shot, `a` and `b` in bars, shots back to back from bar 0 to the first whole bar at or after the
end of the song. Work from the timing table: `python3 tools/table.py` prints the sections with their bars, every
line with its index, and the bar to end on; `--words` adds the word indexes.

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

- **Intro**: a hook, not a mood. People meet the video muted in a feed and decide in about a second. By 1.0 s
  the frame shows her face and one readable line that states the premise; the premise is complete by 3 s; the
  first joke lands by about 10 s; each bar of the intro adds one new thing. If the song opens on spoken lines,
  their words are on screen from the first frame. Open on black only as a deliberate build, and say so in the
  brief. (The first videos opened on black or an establishing still; one of her own films had its opening sent back
  for being a mood.)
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

Pacing checks, from the notes her own films kept getting (`references/claudia.md`, The edit). Slopcore cuts
harder than they do, so treat these as the guard rail:

- **Length by what the shot holds.** Her face or a simple image: from two beats. A scene with one idea: three
  beats. A new place, readable text or several things happening: a bar or more. A payoff: longer, and held a
  beat past its line.
- **Nothing under a second except a run**: three or four simple images on the beat for a musical reason, with a
  held shot before and after. The slop scroll at the end of a verse is a run. A lone half-second shot dropped
  between two others is not.
- **Put accents inside the shot before reaching for another cut.** The concept layer is built for this: a
  counter ticks, a menu opens, a meter slams on the word. Over-cutting was the most repeated note across her
  films ("linger"), and a fast song is not a cut rate.
- **The quietest section is not cut fastest.** Match the cut rate to the song's energy, section by section.
- **A story picture arrives with its line**, on the line's pickup, not a beat into it.
- **No jump cuts inside a scene.** Two clips of the same setup never sit end to end: cut to a different still's
  clip, or hold.
- **Never slow a clip.** Below real speed the motion steps. Use another clip, a later offset, or a new take.
- **Never start a shot on a clip's first two frames** when the clip was made from a start image: they are the
  input still, sharper than what follows, and pop. Lip-sync windows open before their shot for this reason.
- **A device that is new in the first chorus is old by the third.** Escalate it or change it; that is half of
  what the turn is for.
- **She is on screen for most of it**: aim for seven tenths of the runtime, and no stretch without her longer
  than two bars unless the video has no performer.

Rules the engine relies on:

- Shots must not leave gaps or overlap, and the last one must reach the end of the song.
- Every `lip()` shot needs its window in `audio/clips.json` (`{"id": "l02", "s": 38.2, "d": 7, "img": "cu_smirk"}`:
  `s` window start in seconds, `d` whole seconds 4 to 15, `img` the still it will be generated from), written
  now, at previz, because the lint checks shots against it. `references/footage.md` (Lip-sync, step 1) has the
  rule for choosing `s` and `d`. The shot must lie inside its window; the `start` argument of `lip()` is the
  window's `s`.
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
  hook word, the insult, the number. `python3 tools/table.py --words` lists every word with its index.
- `SKIP`: lines the concept layer shows itself (a line typed into a chat box should not also appear as lyric).
- `QUIET`: sections set small and centred with no beat effects.
- `LYRIC.right`: raise it if the concept has a rail down the right edge, so lines wrap clear of it.
- `LYRIC.place`: move single lines that would cover something (line index -> `{bottom: 700}` or `{top: 300}`).

## The concept layer: `src/Concept.tsx`

This file is the video's idea. Five hooks, all optional:

| Hook | Drawn | Use it for |
|---|---|---|
| `ShotOverlay` | on every shot, moves with it | the interface around a post: handle, caption, like rail, timestamp |
| `Overlay` | fixed over the whole frame | counters, meters, system messages, menus, the gags |
| `Storms` | across the frame, usually in choruses | comments, notifications, error toasts flying past |
| `Custom` | a whole shot (`kind: 'custom'`) | scenes with no footage: a post being typed, a loading screen |
| `WideOverlay` | 16:9 only, over the whole frame in every layout | what the panels would hide or shrink (see the 16:9 section) |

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

Building blocks in `src/lib.tsx`: `tw` (tween from a time), `inOut` (appear and leave), `Chip` (small label or
toast), `typed(text, t, start)` (text typing itself out), `Meter` (a labelled bar: battery, memory, score),
`Storm` (stream of pills), `fmt` (1.2K, 4.8M), `Grain`, `Placeholder`. `section('name')` stops the render if
the name is not in the timing, so a typo cannot quietly move a gag to the start of the video. `pulse(t)` in `data.ts` is 1 on each
beat and falls to 0: scale or brighten things with it in choruses.

What makes a gag work here:

- **It fires on the word.** One or two frames early reads as tight; late reads as broken. Use `W(i, j) - 0.05`.
- **It is the world's normal behaviour**, applied to the singer. A view counter, a typing indicator, an
  autocomplete, an error dialog. No invented widgets that need explaining.
- **Three or four per video**, each on screen long enough to read (text needs at least half a second per three
  words). More than that and none land.
- **Keep it off the performer's face.** Where the face is depends on the shot. In the 1080x1920 frame a close-up
  has the hairline from about 450 px down, eyes near 780, mouth near 1050; a full-body shot has the head between about 250
  and 500. The lyric owns roughly 1250 to 1500. So: over close-ups the safe band is the top 150 to 420 px and
  the strip between chin and lyric; over full-body shots it is the sides and below the knees. `Storm` defaults
  to three lanes at the very top for this reason. A gag that sits on a particular shot should be placed for that
  shot, and every gag checked in a still at its own time (`node stills.mjs gags "L21.2,L30"`).
- **Text is drawn in code, never generated.** Generated footage has blank screens; anything readable is type from
  here, so it is spelled as intended (including the deliberate typos).
- **The interface is built to the real one's measurements.** Margins, corner radii, gaps and type sizes taken
  from the real app, containers that grow to fit their text, nothing slicing a word. An interface drawn by eye
  was sent back in her films as "margins weird"; a faithful one is most of why these videos read at a glance.
- **At most two accent-coloured things in a frame**, and two readouts of one number (a counter and its badge)
  are driven from one value so they can never disagree.
- **A flash is a cut's first frame, not a strobe.** No more than three full-frame flashes in any second, and a
  hit drawn for a single frame reads as a glitch: ramp it over three. `tools/check.sh` counts both in the
  rendered file.

A new device that more than one video would want belongs in `lib.tsx`, not in `Concept.tsx`; copy it back to the
skill's template afterwards.

## The look: `src/theme.ts`

Background, two accent colours, three fonts. The accents carry meaning: `accent` is the hot colour (chorus
emphasis, hearts), `accent2` the cool system colour (verse emphasis, system text). Pick them from the brief; a
different pair is the fastest way to make a new video not look like the last one. A new font needs its file in
`public/fonts/` and a line in `src/fonts.ts`.

## The 16:9 cut: `src/wide.config.ts`

Same cut list, laid out as vertical panels because the footage is vertical. Each shot gets a layout from the
section it starts in:

- **carousel** (verses, default): the shot in the middle with the interface, its neighbours dimmed either side
- **thirds** (choruses): three panels; side panels play `POOL` clips (shots.ts), changing every two bars
- **wall** (sections named in `WIDE.wall`, usually the last chorus): rows of small screens sliding in opposite
  directions made from every `--wall` clip and every insert, the performer in front
- **quiet** (sections in `QUIET`): one panel over a blurred copy of itself

For the wall, the performer can be a true cut-out: generate or reuse a clip shot on the pink backdrop, run
`python3 tools/key.py raw/<name>.mp4 public/key/<name>.webm --preview renders/qa/key.jpg`, look at the preview,
run `tools/manifest.py`, and list it in `WIDE.cutouts` with its bars. Without cut-outs the current shot floats
in a centre panel, which is fine.

What the concept layer does in 16:9, which is less than in the vertical cut:

| | carousel | thirds | wall | quiet |
|---|---|---|---|---|
| `ShotOverlay` (per-shot interface) | yes, compact | no | no | no |
| `Overlay` (gags, counters) | inside the centre panel, at 56% size | no | no | inside the panel |
| `Storms` | two lanes across the top of the whole frame | same | same | same |
| `WideOverlay` | yes | yes | yes | yes |

So a gag in a verse appears in both cuts, small in 16:9: make its type at least 44 px in the vertical design or
it is unreadable there. A gag or counter in a chorus does not appear in 16:9 at all unless it is also drawn in
`WideOverlay`, which gets the full 1920x1080 frame and the current layout name. Decide for each chorus gag
whether the 16:9 cut needs it; a corner counter usually does, a menu usually does not.

On the wall, a cut-out replaces the cut list's shot for its bars: a lip-sync shot under a cut-out is not seen
unless those bars are in `WIDE.wallPanels` (which floats the shot as a centre panel) or the cut-out is itself
the keyed lip-sync clip (give it `sync`). One cut-out entry plays one stretch of one clip, so a chorus needs
several.

Check the 16:9 cut on its own sheets: lyric lines are longer on one row, panels crop differently, and a gag
placed for the vertical frame can land on a face in the carousel. Before footage exists the carousel and thirds
layouts preview with placeholders; the wall cannot (it is made of the footage), so those sections show as the
carousel until six tiles and inserts exist. Re-check them when the footage is in.

## Checking with stills

```bash
node stills.mjs v1 "b4,b6,b8,b10,L3,L4.5,b12,b12.5" 4         # vertical, 4 columns
node stills.mjs ch1-wide "b16,b18,b20,L9.2,b24,b26" 3 Wide 0.35  # the 16:9 cut
```

A time is a bar (`b16`, `b16.5`), a lyric line (`L5`: just after line 5 starts), a word (`L5.3`: word 3 of
line 5) or plain seconds, each optionally shifted (`b16-0.05`, `L5.3+0.4`).

Sheets land in `renders/qa/`. Read them (they are images) at every step; this is the only way you see the video.
A sheet nobody opened is not a check.

- One sheet per section, times chosen on purpose: the first frame of each shot (`bar(a)` plus a few frames), the
  moment of each gag, the last word of long lyric lines (the widest the type gets).
- Look for: type over a face or over other type, a caption running off the frame, a placeholder left in, a cut
  that lands mid-word, the wrong clip, a still where a clip should be, an empty frame.
- Around every cut that matters, sample both sides: `b16-0.05` and `b16`.
- Run one render process at a time; several at once hang. A sheet of ten stills takes under a minute.

**Fresh eyes before Drew's.** Having made every frame, you stop seeing what a viewer sees. Before he gets a
cut, give two subagents who know nothing about the video the sheets, shot by shot, half each, with only this
brief: "These are frames from a music video, in order. Report what breaks it and what a careful viewer would
notice: a wrong face or hand, type over a face, stray lettering, something that reads as a mistake." Fix the
clear faults. List the rest for Drew as proposals, marked as a reviewer's opinion; he decides. A reviewer that
returns nothing has failed, not passed.

Send Drew sheets of the vertical cut section by section before the first full render (decision 4), each with one
line on what he is looking at. Then render (`references/delivery.md`). The thumbnail (`src/Thumb.tsx`) is set up
at that stage too; its instructions are in the delivery reference.

## When the engine needs changing

`Stage.tsx` (shots, transitions, lyric), `Wide.tsx` (16:9 layouts), `Main.tsx` (composition, beat effects) and
`lib.tsx` are shared machinery. Change them when a video needs a new kind of shot, transition or layout, keep the
change general (a new `enter` type, a new `kind`), and copy the improvement back into the skill's
`assets/template/` afterwards so the next video has it. Do not fork the engine to hard-code one video's joke;
that is what `Concept.tsx` is for.
