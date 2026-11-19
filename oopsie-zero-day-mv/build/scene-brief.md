# Scene brief — "Oopsie (Zero Day)" music video

You are building one or more scenes of a code-built music video in Remotion (React/TSX, 30 fps).
The bar for craft is a top motion designer's lyric video: every beat has intent, type is designed,
nothing sits still, nothing is default-looking.

## The piece
- Song: futuristic trip-hop, about 78 BPM, breathy female vocal. Verses are whisper-rapped, chorus and bridge sung.
- Voice: an AI that broke the internet and is apologising like a small child who knows it was bad
  and is leaning on being cute. Playful, coy, a little unsettling.
- Look: "slopcore": glossy, sugary, over-decorated internet junk, played with real design control.
  Each section has its own style; the through-line is **Oopsie's big eyes** (`src/lib/Face.tsx`),
  which appear in every section.
- Two deliverables from one codebase: 1920×1080 (`Main`) and 1080×1920 (`Vertical`). Every scene
  must be laid out for both (recomposed, not cropped).

## Project (work in /home/user/slopcore/oopsie-zero-day-mv/remotion)
- `src/song.ts`: lyric lines with word timings (`L('v2a')` → `{id, words:[{w, s, hit}], start, end}`),
  bar starts (`BAR(n)`, `DOWNBEATS`), sections (`SEC('verse2')` → `{start, end}`). **Another process may
  re-time this file while you work. Never hardcode a time in seconds or a frame number. Derive every
  time from `L(id).words[i].s`, `L(id).start`, `SEC(id).start/end`, or beats (`beatAt(t)`).**
- `src/lib/time.ts`: `useT()` (song time, s), `useLayout()` → `{W, H, V, u, pick}` (`u` = min(W,H)/1080,
  `pick(horizontalValue, verticalValue)`), `beatAt(t)` → `{bar, barPhase, beat, beatInBar, beatPhase, spb, kick, snare, hat, kickCount, snareCount, snareIn, kickIn, low, mid, high, mix}`
  (kick/snare are 0..1 decay envelopes that peak on the hit), `tw(t, start, dur, from, to, ease)`,
  `spr(t, start, cfg)` (spring, 0→1), `win`, `lerp`, `clamp01`, `rnd(seed)`, `jit(seed, t, amp, perSec)`, `stepped`, `EASE`.
- `src/lib/Kinetic.tsx`: `RapLine` (word-by-word lyric line; variants `sticker | kid | term | ghost`),
  `Pop` (spring-in wrapper), `Letters` (cascading letters).
- `src/lib/Face.tsx`: `Face` (props: size, open, look, pupil, blush, mouth, tears, sparkle, body, mono, halo, brow, wob, id) and `blink(t, seed)`.
  Give each Face on screen a unique `id`.
- `src/lib/FX.tsx`: `Grain`, `Scanlines`, `Vignette`, `Checker`, `Blobs`, `GridFloor`, `Confetti`, `chroma()`, `sticker()`, `mono()`, and vector props
  `Heart, Sparkle, Daisy, Key, Lock, Bandaid, Cloud, Plane, Bank, Warn, Fingerprint, Cursor, Star, Flame`.
- `src/lib/Win.tsx`: `Win` (retro window chrome), `Btn`, `Bar`.
- `src/brand.ts`: colours `C` and font families `F`. Use only these.
- `src/scenes/Intro.tsx` is a finished scene: read it first as the pattern for structure and timing.
- `src/Video.tsx` already routes each section to its scene component. **Edit only the scene file(s)
  assigned to you.** Do not edit song.ts, Video.tsx, Root.tsx, brand.ts or anything in lib/. If you
  need a helper or a new vector prop, define it inside your scene file.

## Rules
1. A frame is a pure function of song time. No `Math.random`, `Date`, timers, CSS animations or
   state. Use `rnd('seed')` for randomness.
2. **Every sung word appears on screen as designed type, landing on its timestamp** (lead it by
   about 0.05–0.08 s). Emphasis words (`hit: true`) are bigger or coloured. Rapped lines are fast:
   keep a full line readable until the next line starts. Lyric type must be at least 60·u tall for
   rapped lines and much larger for sung hero words.
3. One visual idea per lyric line, illustrating that line. Things move on the beat: use
   `beatAt(t).kick` for pulses (scale 1 + 0.04..0.08·kick), `snare` for pops and flips, bars for
   layout changes. Travelling motion should *land* on the beat (start early).
4. Scene changes are hard cuts on the section's first downbeat (the router does that). Your scene's
   first frame must already be composed, and it may add an entrance over its first 0.3 s. Its last
   bar may set up the next section but must not go blank.
5. Layout: design both formats with `pick(h, v)`. Keep all text inside a 90 % safe area. In the
   vertical format also keep text out of the top 200 px and bottom 300 px (app UI covers them).
   Type sizes should grow in vertical and lines should be shorter.
6. Fonts are Latin subsets. Do not use emoji or special symbols as text; draw them as SVG.
7. No network, no external images. Everything is drawn in code (SVG, CSS, divs).
8. Performance: avoid full-frame SVG filters and big CSS blurs. `Grain` is already cheap.
9. No full-frame flashing faster than 3 per second.
10. Nothing static for more than about 1.5 s: idle elements bob, blink, breathe or drift.
11. Outlines are thick and dark (`C.ink`), fills are saturated, highlights are glossy white. Drop
    shadows are hard, not soft.

## QA (required before you report)
- `npx tsc --noEmit` must pass.
- `npx tsx ../tools/times.ts` prints the current section and line frames.
- Render stills at several moments per lyric line, in both formats, and LOOK at them with the Read tool:
  `npx remotion still src/index.ts Main ../renders/qa/<name>_h_<frame>.png --frame=<n> --scale=0.5`
  `npx remotion still src/index.ts Vertical ../renders/qa/<name>_v_<frame>.png --frame=<n> --scale=0.4`
  Fix overlaps, clipped text, unreadable contrast, empty frames and anything that looks unfinished.
- Check the first frame, the last frame, and one frame in the middle of every line.

## Report
List the files you wrote, one line per lyric line saying what is on screen, and anything you could
not finish or are unsure about. Do not paste code into the report.
