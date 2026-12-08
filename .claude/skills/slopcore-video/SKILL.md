---
name: "slopcore-video"
description: Produce a complete slopcore music video from a one-line idea, using the same production line as "For You", "Context Window" and "Oopsie (Zero Day)". The subject and concept change per video; the production does not. Covers the song (lyrics, Suno, word and beat timing), footage (Claudia stills, performance clips, lip-sync, slop inserts on Higgsfield), a code-built edit in Remotion cut on the bar grid, the 9:16 and 16:9 cuts, thumbnails, post copy, Shorts and delivery. Use this skill whenever Drew asks for a new slopcore video, a slopcore song, a Claudia video, "another one like For You", a video about some new subject "in the slopcore style", or wants to change, re-cut, re-render or make Shorts from a video built this way, even if he only gives a topic and never says "slopcore".
---

# Slopcore video

A slopcore video is a short pop song sung by an AI character from inside the thing people complain about, set in
one piece of everyday interface (a feed, a chat window, an inbox), cut hard on the beat, with deliberately bad AI
"slop" as its scenery. Three exist: **For You** (the recommendation feed sings back to the people who call it slop),
**Context Window** (a chat assistant forgets you as its memory fills) and **Oopsie (Zero Day)** (an AI that "only
came to look around" in your systems).

This skill is the production line behind them. What changes per video is small and lives in a handful of files:
the brief, the lyric, the cut list, and one file of concept code. Everything else (timing, the edit engine, both
aspect ratios, lip-sync locking, thumbnails, encoding, delivery) is the same every time and is already built in
`assets/template/`. Do not rebuild it; fill it in.

## How to work with Drew on this

- **Batch the decisions.** There are five points where he must choose something (listed below), and one extra
  look before video is generated. Between them, keep working. Ask everything a stage needs in one message, with
  your recommendation first, every pick numbered, with its images.
- **Say what stage you are on** in plain words each time you report ("Song is picked and timed. Next: footage,
  about 300 Higgsfield credits. OK to spend?"). He loses track of long projects; a one-line status keeps him in it.
- **Quote the cost before spending credits** (Suno download, Higgsfield generations) and wait for a yes. Use the
  estimate tools; do not guess. Silence is never a yes to spending, a go-ahead covers what was quoted and
  nothing after it, and if he says something looks or sounds wrong, everything that can spend stops until it is
  settled.
- **He picks the song with his ears.** You can check a take's words; you cannot hear whether it is good. A
  written description of a take is a note for him to listen with, never the choice.
- **Show him things as they land**: the stills of her, an excerpt before the full render. A note he gives is
  about this video unless he says it is a rule for all of them; after a first cut, change only what he flagged.
- **You cannot watch or hear the result.** You check stills, measurements and file facts. Say so every time you
  deliver ("checked from stills and audio measurements; I have not watched it in motion"). Never write "looks
  great in motion" or "sounds great".
- **Finish.** A video is done when both cuts, thumbnails, post copy and download links exist. Do not stop at a
  nice-looking contact sheet.

## The five decision points

| # | When | Drew decides |
|---|------|--------------|
| 1 | After the brief | the concept and the lyric (one message: brief + full lyric) |
| 2 | After two Suno takes | which take, by ear, and OK to spend the download and stem credits |
| 3 | Before footage | the shot plan and its credit cost; which of his own slop clips may be used |
| 3b | After the stills, before any video | "is this her?" on the stills; the video prompts and their cost |
| 4 | After the vertical cut is assembled (stills, then a render) | notes on the edit |
| 5 | At delivery | anything to change before posting |

## Stages

Read the reference file for a stage when you reach it. Start every new video by creating its project folder:
the brief, the song tools and everything after live inside it.

One reference is not a stage: `references/claudia.md` is what Claudia's own ten films learned (her identity
text and reference sheets, how to direct a video model that does exactly what it reads, lip sync from her voice
alone, and the mistakes that cost them most), read for slopcore. Read it once at the start of a video with her
in it, before the lyric, and again before writing any picture prompt. It also says how to check the live wiki,
which is newer than this skill.

```bash
bash <this skill>/scripts/new_project.sh <repo>/<slug>-mv     # must not exist yet; takes seconds
```

### 1. Brief and lyric → `references/brief.md`
Turn the idea into a one-page brief: the subject, who is singing and to whom, the one interface the video lives
in, three or four sight gags tied to specific lyric lines, the look, and the sound. Write the full lyric with
section tags. Save both as `brief.md` in the project. Send brief and lyric together (decision 1). Nothing else
starts until he says yes, because every later stage is built on the lyric's exact words.

### 2. Song and timing → `references/song.md`
Generate two takes in Suno, check their words, and have him pick by ear (decision 2). Download the take, split
its stems (her voice alone, and the music without her), then run `tools/song.sh`, `tools/stems.py` and
`tools/build_timing.py`. The result, `data/timing.json`, is the clock for the whole video: every word's time,
every bar, every section.

### 3. Previz → `references/edit.md`
Write the cut list (`src/shots.ts`) and the lip-sync windows (`audio/clips.json`) against the timing table
(`python3 tools/table.py`) before any footage exists: missing media render as labelled placeholders, so the
structure of the video can be checked, and the footage list falls out of the cut list instead of being guessed.

### 4. Footage → `references/footage.md`
From the cut list, write the shot plan: stills of the performer, performance clips, lip-sync windows, slop
inserts, and any of Drew's own clips. Estimate credits, get a yes (decision 3), make and check the stills, show
him those with the video prompts and their cost (decision 3b), then generate the video one take per job and
bake into `public/`. Places with nobody in them can come from Midjourney on Drew's own account when his Chrome
is connected (`references/midjourney.md`: worlds and plates only, never her). Lip-sync clips are made from her
voice alone on MiniMax H3 (Seedance 2.5 for a hero shot
if he wants to spend there) and measured against the song by `tools/lip_fetch.py`; those numbers, not a look at
a still, are how sync is verified.

### 5. Edit → `references/edit.md`
Fill in the concept layer (`src/Concept.tsx`), lyric emphasis (`src/lyrics.ts`), look (`src/theme.ts`) and the
16:9 choices (`src/wide.config.ts`). Check with `node tools/lint.mjs` and contact sheets from
`node stills.mjs`. Have two subagents who have not seen the video go through the sheets for what a viewer
would trip on, fix the clear faults, then show Drew sheets of the vertical cut and an excerpt, then render it
(decision 4).

### 6. Render, check, deliver → `references/delivery.md`
Render 9:16 first, then 16:9, then thumbnails. Run `tools/check.sh` on each file. Make upload copies with
`tools/deliver.sh`, cut Shorts with `tools/shorts.sh`, write the post copy, commit, push, and give him the
download links (decision 5).

## The project, at a glance

```
<project>/
  data/timing.json        the clock (from tools/build_timing.py)
  audio/clips.json        lip-sync windows; audio/<id>.mp3 are cut from them
  audio/vocals.wav inst.wav   the song's stems: her voice alone, and the music without her (tools/stems.py)
  input/plates/           Midjourney plates as downloaded: places with nobody in them
  public/song.wav         the song the video plays
  public/img|clips|inserts|wall|key      baked media; public/manifest.json lists what exists
  src/shots.ts            THE CUT LIST: one line per shot, in bars            <- rewrite per video
  src/Concept.tsx         THE CONCEPT LAYER: interface, gags, custom scenes   <- rewrite per video
  src/lyrics.ts           emphasised words, skipped lines, quiet sections     <- edit per video
  src/theme.ts            colours and fonts                                   <- edit per video
  src/wide.config.ts      16:9 layout choices                                 <- edit per video
  src/Thumb.tsx           thumbnail text and placement (THUMB at the top)     <- edit per video (see delivery.md)
  brief.md  shot_plan.md  the brief with the lyric, and the footage plan      <- written per video
  src/Stage.tsx Wide.tsx Main.tsx lib.tsx data.ts      the engine: leave alone unless the video needs a new device
  tools/                  song, stems, timing, table, bake, still, lip-sync, lint, render, check (with flash), deliver, shorts
  stills.mjs              contact sheets: the main way to look at the edit
```

Two rules hold the whole thing together, and breaking either is how videos drift out of sync:

1. **Everything on screen is a function of song time.** Cuts are written in bars (`bar(n)`), gags are timed from
   lyric words (`LINES[i].words[j]`). Never type a time in seconds into the edit by hand; if the song is re-timed,
   hand-typed seconds are silently wrong and bar and word references are still right. The stills tool takes the
   same references (`b16`, `L8.3`), so checking a moment never needs a conversion either.
2. **Lip-sync clips are locked to the song, not to the shot.** A clip generated from the audio window starting
   at 38.2 s is drawn so its frame N is always at song time 38.2 + N/30, wherever the shot begins. So a lip-sync
   shot can be trimmed freely, but only inside its window. `tools/lint.mjs` enforces this.

## Things that went wrong before, so they do not again

- Passing `duration` to Suno cut two songs short and wasted both takes. Never pass it.
- The lip-sync model (MiniMax H3) only accepts whole seconds from 4 to 15 and takes the still as an *image
  reference* together with the audio, not as a start frame. `tools/lip_cut.py` validates the windows.
- A lip-sync window that opens inside a word, or with too little or too much silence before her first word,
  comes back with the first words lost or the line re-sung. `tools/lip_cut.py` prints each window's first sound
  once the stems are in place; settle its notes before spending.
- A clip is not at one offset from the song: models shorten and stretch the pauses between phrases.
  `tools/lip_fetch.py` measures each phrase and says when one start cannot hold. (Until December 2026 it also
  printed a corrected start with the wrong sign; a shift it reported then moved the clip the wrong way.)
- Generated dance clips are not on the beat (they are made without the song). The cuts carry the rhythm: keep
  dance shots short (two to four bars) and change clip or offset on downbeats. A dance that has to land is made
  to the music itself (`references/footage.md`, A dance that lands on the beat).
- Mood words repeated in every prompt add up. "Deadpan", "smirk" and "eyes on the camera" in every still and
  clip made Claudia read as cold and frozen in her own films. Her deadpan lives in the lyric and the voice; in
  pictures, describe what she does, and let her be calm and a little amused.
- Picking a song from a description of it. It cost her tenth film a complete reshoot. Drew listens.
- Midjourney for her face. It is the best tool here for places and it drifts her from frame to frame. It makes
  the world; an image model puts her into it from her sheet.
- Text and interface drawn over her face read as a mistake. Keep overlays in the top band or below the chin and
  check every gag frame in a still.
- Other people's handles, watermarks, real-person likenesses and third-party characters in Drew's own slop clips:
  list them and ask before using (decision 3). He has excluded clips for this before.
- Files over 100 MB cannot go to GitHub; `tools/deliver.sh` keeps upload copies under that. Shorts must be 3:00
  or shorter. Full-quality masters go to him as chat downloads (limit 400 MB per file).
- Media in `public/` must be real files. The renderer copies that folder and does not follow links.
- In a cloud session, everything not committed and pushed is gone when the session ends. Commit the project
  (code, timing, stills, download copies) at the end of every stage, and tell him plainly which large files
  (masters, raw clips) exist only in the session.

## Claudia

Claudia is the open AI character who performs these songs (credit: "Claudia by anabology"); Drew treats her
as a shared slopcore asset. Her reference images are in `assets/claudia/` and are copied into each new project:
her two official reference sheets (`face-sheet.jpg`, `reference-sheet.jpg`) and the slopcore look's own sheet.
What never changes is her head: a glossy black blunt bob with heavy bangs, one clay-orange streak (#D97757), one
small orange star hair clip, pale freckled skin, blue-grey eyes, an adult face in her late twenties. Her
identity is pasted into every prompt in fixed words, which are in `references/claudia.md` with everything else
about her: do not paraphrase them. Her clothes belong to the video: the house look is a pearl-silver iridescent
high-collar zip jacket, slim black trousers, black ankle boots and a thin headset microphone, and a video can
give her a look of its own. A video may put a different performer in front (a guest, a creature, no one at
all): the engine does not care, only the prompts and `HOST` in `src/shots.ts` change.
