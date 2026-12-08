---
name: slopcore-video
description: Make slopcore videos, the genre that treats generative AI as a creative collaborator and leans into AI-slop tropes (uncanny visuals, odd textures, surreal mashups) as the style, usually a music video that jokes about AI culture, prompts or tech hype. Takes a one-line idea to a finished video - concept and lyric, the cast (Claudia, a new avatar, a creature, or no performer), a Suno song timed to the word, curated Higgsfield footage, a Remotion edit cut on the beat, 9:16 and 16:9 cuts, thumbnails, Shorts, post copy. Use it whenever Drew asks for a slopcore video or song, an AI music video, a Claudia video, "another one like For You", a song about AI or tech hype, a new AI avatar to perform in one, or to re-cut, re-render or make Shorts from one, even if he only gives a topic.
---

# Slopcore video

## What slopcore is

Slopcore is an internet-native aesthetic built around generative AI. Its makers treat text, image, video and
music generators as collaborators rather than shortcuts, and instead of hiding the tells of "AI slop" they make
them the style: uncanny faces and smiles, plastic sheen and odd textures, surreal mashups (a cat in a boardroom,
a cathedral made of phones), wrong text said with total confidence, physics that almost works. The scene lives
mostly in music and music videos that joke about or wrestle with AI culture: prompts, regenerations, feeds,
chatbots, hype. What separates slopcore from slop is **human intent and curation**: many takes, heavy iteration,
and someone choosing exactly which wrongness stays.

So a slopcore video from this skill is:

- **A song with something to say about AI culture**, said from an unexpected side (the feed, the model, the
  prompt, the hype machine), funny first and a little sad underneath.
- **Slop as the material, on purpose.** The uncanny is the set dressing, the joke and the texture, chosen and
  placed, never an accident left in.
- **Built with AI and openly so.** The making can show: take numbers, prompts on screen, a rejected generation
  as a gag.
- **Tight.** Cut hard on the beat, under three minutes, with a hook in the first two seconds and a turn at the end.

Three videos have been made this way: **For You** (the recommendation feed sings back to the people who call it
slop), **Context Window** (a chat assistant forgets you as its memory fills) and **Oopsie (Zero Day)** (an AI that
"only came to look around" in your systems; no performer, all drawn in code). Claudia sang the first two. She is
one possible performer, not the definition of the genre: a video can star her, an avatar built for it, a
creature, an object, a crowd of generated people, or nobody.

## The production line

What changes per video is small and lives in a handful of files: the brief, the cast, the lyric, the cut list
and one file of concept code. Everything else (timing, the edit engine, both aspect ratios, lip-sync locking,
thumbnails, encoding, delivery) is the same every time and is already built in `assets/template/`. Do not
rebuild it; fill it in. Spend the creative effort on the brief and the curation, where the video is actually won.

## How to work with Drew on this

- **Batch the decisions.** There are five points where he must choose something (listed below), and one extra
  look before video is generated. Between them, keep working. Ask everything a stage needs in one message, with
  your recommendation first, every pick numbered, with its images.
- **Say what stage you are on** in plain words each time you report ("Song is picked and timed. Next: footage,
  about 300 Higgsfield credits. OK to spend?"). He loses track of long projects; a one-line status keeps him in it.
- **Quote the cost before spending credits** (Suno download, Higgsfield generations, avatar sheets) and wait for
  a yes. Use the estimate tools; do not guess. Silence is never a yes to spending, a go-ahead covers what was
  quoted and nothing after it, and if he says something looks or sounds wrong, everything that can spend stops
  until it is settled.
- **He picks the song with his ears.** You can check a take's words; you cannot hear whether it is good. A
  written description of a take is a note for him to listen with, never the choice.
- **Show him things as they land**: the stills of the performer, an excerpt before the full render. A note he
  gives is about this video unless he says it is a rule for all of them; after a first cut, change only what he
  flagged.
- **You cannot watch or hear the result.** You check stills, measurements and file facts. Say so every time you
  deliver ("checked from stills and audio measurements; I have not watched it in motion"). Never write "looks
  great in motion" or "sounds great".
- **Finish.** A video is done when both cuts, thumbnails, post copy and download links exist. Do not stop at a
  nice-looking contact sheet.

## The five decision points

| # | When | Drew decides |
|---|------|--------------|
| 1 | After the brief | the concept, the format, the cast and the full lyric (one message); if a new avatar is needed, OK to spend on its sheet |
| 2 | After two Suno takes (and the avatar sheet, if any) | which take, by ear; OK to spend the download and stem credits; the avatar's look |
| 3 | Before footage | the shot plan and its credit cost; which of his own slop clips may be used |
| 3b | After the stills, before any video | "is this them?" on the performer stills; the video prompts and their cost |
| 4 | After the vertical cut is assembled (stills, then a render) | notes on the edit |
| 5 | At delivery | anything to change before posting; whether a new AI avatar joins the permanent cast (humans never do: see `references/cast.md`) |

## Stages

Read the reference file for a stage when you reach it. Start every new video by creating its project folder,
naming any recurring cast member it uses (or none):

```bash
bash <this skill>/scripts/new_project.sh <repo>/<slug>-mv [claudia]   # folder must not exist yet; takes seconds
```

One reference is not a stage: `references/claudia.md` is what Claudia's own ten films learned (her identity
text and reference sheets, how to direct a video model that does exactly what it reads, lip sync from her voice
alone, and the mistakes that cost them most), read for slopcore. Read it once at the start of a video with her
in it, before the lyric, and again before writing any picture prompt. It also says how to check the live wiki,
which is newer than this skill. Most of its method (directing a video model, lip sync from the voice alone)
applies to any photographic performer.

### 1. Brief, format, cast and lyric → `references/brief.md`, `references/cast.md`
Turn the idea into a one-page brief: the subject, the format (interface song, slop world, prompt song, hype
parody, or a mix), who or what performs and to whom, the one world the video lives in, three or four sight gags
tied to lyric lines, the slop ladder (how the wrongness escalates), the look and the sound. Choose the cast from
`references/cast.md`. Write the full lyric with section tags. Save it all as `brief.md` and send it together
(decision 1). Nothing else starts until he says yes, because every later stage is built on the lyric's words.

### 2. Song and timing → `references/song.md` (and the avatar → `references/cast.md`)
Generate two takes in Suno, check their words, and have him pick by ear (decision 2). Download the take, split
its stems (the voice alone, and the music without it), then run `tools/song.sh`, `tools/stems.py` and
`tools/build_timing.py`. The result, `data/timing.json`, is the clock for the whole video: every word's time,
every bar, every section. If the video needs a new avatar, build its sheet while the song generates and show
both together.

### 3. Previz → `references/edit.md`
Write the cut list (`src/shots.ts`) and the lip-sync windows (`audio/clips.json`) against the timing table
(`python3 tools/table.py`) before any footage exists: missing media render as labelled placeholders, so the
structure can be checked, and the footage list falls out of the cut list instead of being guessed.

### 4. Footage → `references/footage.md`
From the cut list, write the shot plan: performer stills, performance clips, lip-sync windows, slop inserts,
slop-world clips, and any of Drew's own clips. Estimate credits, get a yes (decision 3), make and check the
stills, show him those with the video prompts and their cost (decision 3b), then generate the video one take
per job, **curate** (more takes than slots, keep the right kind of wrong), and bake into `public/`. Places with
nobody in them can come from Midjourney on Drew's own account when his Chrome is connected
(`references/midjourney.md`: worlds and plates only, never a performer's face). Lip-sync clips are made from the
voice stem alone on MiniMax H3 (Seedance 2.5 for a hero shot if he wants to spend there) and measured against
the song by `tools/lip_fetch.py`; those numbers, not a look at a still, are how sync is verified.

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

## The right kind of wrong

This is the craft of the genre, and it applies at every stage.

- **Wrong on purpose reads as style; wrong by accident reads as broken.** A cat with too many fingers holding a
  "GRAND OPENNING" flyer is a joke. The performer's face melting halfway through a lip-sync line is a mistake.
- **Keep the performer stable and let the world melt.** The performer (or, with no performer, the interface or
  the lyric type) is the anchor the viewer holds on to. The more the scenery degrades, the steadier the anchor
  must be. That is why identity blocks, reference images and lip-sync checks are strict while slop inserts are
  loose.
- **Escalate.** Plan a slop ladder in the brief: slightly off in verse 1, obviously off by the first chorus,
  surreal by the second, a full mashup in the last. Wrongness that stays at one level stops being noticed.
- **Every slop element should be legible in under a second.** Uncanny but readable: the viewer must see *what*
  is wrong to laugh at it. Noise and mush are not slop, they are just bad.
- **Generate more than you need and choose.** For stills, three or four takes per slot is cheap; picking is
  where the human intent shows. Keep good rejects in `raw/outtakes/`: they make a "takes" gag or a
  behind-the-scenes Short.
- **Readable text is drawn in code, never generated**, except inside slop inserts, where the wrong spelling is
  the joke and you quote the exact wrong text in the prompt.

## The project, at a glance

```
<project>/
  data/timing.json        the clock (from tools/build_timing.py)
  audio/clips.json        lip-sync windows; audio/<id>.mp3 are cut from them
  audio/vocals.wav inst.wav   the song's stems: the voice alone, and the music without it (tools/stems.py)
  input/plates/           Midjourney plates as downloaded: places with nobody in them
  public/song.wav         the song the video plays
  public/img|clips|inserts|wall|key      baked media; public/manifest.json lists what exists
  assets/cast/<name>/     each performer's reference images and profile.md (identity block, voice, credit)
  src/shots.ts            THE CUT LIST: one line per shot, in bars; HOST is the performer's handle <- per video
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
  clip made Claudia read as cold and frozen in her own films. A performer's deadpan lives in the lyric and the
  voice; in pictures, describe what they do, and let them be calm and a little amused.
- Picking a song from a description of it. It cost Claudia's tenth film a complete reshoot. Drew listens.
- Midjourney for a performer's face. It is the best tool here for places and it drifts faces from frame to
  frame. It makes the world; an image model puts the performer into it from their sheet.
- Text and interface drawn over the performer's face read as a mistake. Keep overlays in the top band or below
  the chin and check every gag frame in a still.
- Other people's handles, watermarks, real-person likenesses and third-party characters in Drew's own slop clips:
  list them and ask before using (decision 3). He has excluded clips for this before. The same holds for a new
  avatar: it must not resemble a real person or someone else's character.
- Files over 100 MB cannot go to GitHub; `tools/deliver.sh` keeps upload copies under that. Shorts must be 3:00
  or shorter. Full-quality masters go to him as chat downloads (limit 400 MB per file).
- Media in `public/` must be real files. The renderer copies that folder and does not follow links.
- In a cloud session, everything not committed and pushed is gone when the session ends. Commit the project
  (code, timing, stills, download copies, cast folders) at the end of every stage, and tell him plainly which
  large files (masters, raw clips) exist only in the session.
