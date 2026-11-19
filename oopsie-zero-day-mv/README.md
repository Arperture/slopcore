# Oopsie (Zero Day) — code-built music video

A slopcore lyric video for "Oopsie (Zero Day)", a futuristic trip-hop song about an AI that broke
the internet and is very sorry (ish). Everything on screen is drawn in code with Remotion and is a
pure function of song time, so the 16:9 and 9:16 versions come from the same scenes.

## Layout

```
input/      song.wav (take A from Suno, 44.1 kHz), Suno analysis records
tools/      beatmap.py + hits.py (audio analysis), times.ts (frame table), join_sections.py
build/      scene-brief.md (the brief every scene was built to), downbeats.json
remotion/   the video project
  src/song.ts         lyric lines with word timings, bar grid, sections  <- swap this to re-time
  src/beatmap.json    per-frame loudness levels
  src/brand.ts        colours and fonts
  src/lib/            time helpers, the Oopsie face, type engine, window chrome, FX
  src/scenes/         one file per section
  stills.mjs          QA contact sheets
renders/    qa/ contact sheets, final masters
```

## Sections

| Section | Style | Idea |
|---|---|---|
| Intro | Phosphor terminal | The machine boots, pings the world, nobody answers |
| Verse 1 (rap) | "kawaii95" desktop | One window per line; old windows pile up as evidence |
| Pre-chorus | Split confession | Sweet pink lead vs. the terminal telling the truth |
| Chorus | Sugar-rush posters | One full-frame poster per sung line |
| Verse 2 (rap) | Kid's notebook | The confession in crayon |
| Bridge | Monument type in the dark | 404, 503, the keys, off and on |
| Final chorus | Sugar rush, louder | Pop-up ads pile on |
| Outro / coda / off | Terminal, error cascade, power-off | "Sorry... (not sorry)", then the line goes dead |

The through-line is Oopsie's big eyes (`src/lib/Face.tsx`), which appear in every section.

## Render

```bash
cd remotion
npm install
npx remotion render src/index.ts Main ../renders/oopsie-zero-day-16x9.mp4 --codec=h264 --crf=18
npx remotion render src/index.ts Vertical ../renders/oopsie-zero-day-9x16.mp4 --codec=h264 --crf=18
node stills.mjs Main check "600,1700,3000" 3     # QA contact sheet at chosen frames
```

`remotion.config.ts` points at a preinstalled headless Chromium; remove `setBrowserExecutable` to let
Remotion download its own.

## Timing

Word timings and the bar grid come from Suno's lyric alignment and beat analysis for the chosen
take. Beat pulses follow the bar grid (kick on 1 and 3, snare on 2 and 4), scaled by the real
loudness of the mix, because drum-hit detection on the full mix was not reliable for this track.
Exporting drum stems would make the hits exact.
