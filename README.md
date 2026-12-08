# Slopcore

AI music videos made on purpose, and the Claude skill that makes them.

This repo holds three finished slopcore music videos by [Arperture Media](https://arperture.io), their full
source code, and **slopcore-video**, a Claude skill that turns a one-line idea into a finished video: song,
footage, edit, both aspect ratios, thumbnails, Shorts and post copy.

- [What slopcore is](#what-slopcore-is)
- [The videos](#the-videos)
- [What's in this repo](#whats-in-this-repo)
- [The slopcore-video skill](#the-slopcore-video-skill)
  - [Install it](#install-it)
  - [Use it](#use-it)
  - [How a video gets made](#how-a-video-gets-made)
  - [Formats](#formats)
  - [The cast](#the-cast)
  - [The right kind of wrong](#the-right-kind-of-wrong)
- [Requirements](#requirements)
- [Working without Claude](#working-without-claude)
- [Credits](#credits)

---

## What slopcore is

Slopcore is an internet-native aesthetic built around generative AI. Its makers treat text, image, video and
music generators as **collaborators rather than shortcuts**, and instead of hiding the tells of "AI slop" they
make them the style: uncanny faces, plastic sheen and odd textures, surreal mashups, wrong text said with total
confidence, physics that almost works.

It lives mostly in music and music videos that joke about or wrestle with AI culture: prompts, regenerations,
feeds, chatbots, tech hype. What separates slopcore from slop is **human intent and curation**: many takes,
heavy iteration, and someone choosing exactly which wrongness stays.

(The name is also used by [slopcore.ai](https://www.slopcore.ai/), a real-time generative music streaming
platform by composer Simon Littauer. This repo is not affiliated with it.)

## The videos

| Video | The idea | Performer | Length | Watch / download | Post copy |
|---|---|---|---|---|---|
| **For You** | The recommendation feed sings back to everyone who calls it AI slop, from inside the feed. | Claudia, lip-synced, plus dance clips | 3:01 | [downloads](for-you-mv/renders/download) | [copy](for-you-mv/renders/for-you-social-copy.md) |
| **Context Window (I Forgot You)** | A chat assistant sings to you while her memory fills up and she forgets you. | Claudia, lip-synced; her details fade with the meter | 2:44 | [downloads](oopsie-zero-day-mv/renders/download) | [copy](oopsie-zero-day-mv/renders/context-window-social-copy.md) |
| **Oopsie (Zero Day)** | An AI that "only came to look around" broke the internet and is very sorry (ish). | None: a lyric video drawn entirely in code | 3:15 | [downloads](oopsie-zero-day-mv/renders/download) | [copy](oopsie-zero-day-mv/renders/oopsie-zero-day-social-copy.md) |

Each comes as a vertical 9:16 cut (Shorts, Reels, TikTok) and a widescreen 16:9 cut (YouTube), with
thumbnails. Context Window also has three Shorts. The files in `renders/download/` are web copies kept under
100 MB so GitHub can host them; on GitHub, click a file and then **Download raw file**.

## What's in this repo

```
slopcore/
├── README.md                         this file
├── skills-dist/
│   └── slopcore-video.skill          the packaged skill, ready to install in Claude
├── .claude/skills/slopcore-video/    the skill's source (Claude Code loads it from here)
│   ├── SKILL.md                      what slopcore is, the workflow, decision points, rules
│   ├── references/                   one guide per stage (brief, cast, song, footage, edit, delivery), plus claudia and midjourney
│   ├── assets/cast/claudia/          Claudia's reference images and profile
│   ├── assets/template/              the Remotion project every new video starts from
│   └── scripts/new_project.sh        creates a new video project from the template
├── for-you-mv/                       For You: Remotion project, footage notes, renders
└── oopsie-zero-day-mv/               Oopsie (Zero Day), with its own README
    └── context-window/               Context Window's Remotion project
```

Raw generations, full-quality masters and baked clips are not in the repo (too large). The code, timing data,
stills, thumbnails, post copy and web-size videos are.

## The slopcore-video skill

A [Claude skill](https://support.claude.com) is a folder of instructions and tools that Claude loads when a
task calls for it. This one is the production line behind the three videos above, generalised so the next one
can be about anything, star anyone, or star no one.

What changes per video is small: the brief, the cast, the lyric, the cut list and one file of concept code.
Everything else (word-level timing, the edit engine, both aspect ratios, lip-sync locking, thumbnails,
encoding, Shorts, delivery) is already built and reused.

### Install it

**Claude (web, desktop, mobile):** download [`skills-dist/slopcore-video.skill`](skills-dist/slopcore-video.skill)
and add it as a skill in Claude. Your plan and organisation settings decide whether custom skills are
available; see Claude's help centre for the current steps.

**Claude Code:** clone this repo and work inside it (the skill in `.claude/skills/` loads automatically), or copy
the folder into your own skills directory:

```bash
git clone https://github.com/Arperture/slopcore.git
cp -R slopcore/.claude/skills/slopcore-video ~/.claude/skills/
```

### Use it

Ask in plain words. The skill triggers on a topic alone; you do not need to say "slopcore".

> Make a slopcore video about AI hype bros launching a product that does nothing.

> New Claudia song: she's the autocomplete on your phone and she's tired of finishing your sentences.

> I want a slop-world music video. A suburb that gets more AI-generated every chorus. Build a new avatar for it,
> a real-estate agent who is slightly too smooth.

> Re-cut the For You chorus so the grid comes in a bar earlier, then re-render the vertical version.

> Make three Shorts from the Context Window vertical cut.

Claude works through the stages below, stops at each decision point to ask you, quotes credit costs before
spending them, and tells you plainly what it checked and what it could not (it cannot watch or hear the
result; it checks stills, audio measurements and file facts).

### How a video gets made

| Stage | What happens | Your decision |
|---|---|---|
| 1. Brief and lyric | The idea becomes a one-page brief (subject, format, cast, the one world the video lives in, 3-4 sight gags tied to lyric lines, a "slop ladder", look, sound) plus a full lyric with section tags. | **1.** Approve the concept, cast and lyric. OK to spend on a new avatar's sheet, if any. |
| 2. Song and timing | Two takes in Suno, each described by a listening model. The chosen take is downloaded and timed: every word, every beat, every bar becomes `data/timing.json`, the clock for the whole video. A new avatar's character sheet is built in parallel. | **2.** Pick the take, OK the download credit, approve the avatar's look. |
| 3. Previz | The cut list is written in bars against the timing table, before any footage exists. Missing media render as labelled placeholders, so the structure can be checked first. | |
| 4. Footage | A shot plan with a credit estimate, then generation on Higgsfield in batches: performer stills, dance clips, lip-sync clips, slop inserts, slop-world clips. More takes than slots; the best wrongness is kept. Lip-sync is measured against the song, not eyeballed. | **3.** Approve the shot plan and cost, and which of your own clips may be used. |
| 5. Edit | The concept layer (interface, gags, custom scenes), lyric emphasis, colours and fonts, and the 16:9 layouts are filled in and checked with contact sheets. | **4.** Notes on the vertical cut, from stills and then a render. |
| 6. Deliver | 9:16 render, then 16:9, thumbnails, file checks, web-size copies, Shorts, post copy for each platform, commit and push, download links. | **5.** Anything to change before posting; whether a new avatar joins the permanent cast. |

Two rules keep everything in sync:

1. **Everything on screen is a function of song time.** Cuts are written in bars and gags are timed from lyric
   words, never typed in seconds, so a re-timed song does not break the edit.
2. **Lip-sync clips are locked to the song, not the shot.** A clip generated from the audio window at 38.2 s is
   always drawn so it matches the song at that moment, wherever the shot is trimmed.

### Formats

| Format | The world | Where the jokes live | Example |
|---|---|---|---|
| **Interface song** | one piece of everyday software: feed, chat, inbox, terminal | its furniture, drawn in code: counters, menus, typing indicators, error toasts | For You, Context Window, Oopsie |
| **Slop world** | a generated place that gets weirder each section | the scenery: morphs, wrong physics, mashups | |
| **Prompt song** | the act of making: a prompt box, a generation grid, take after take | prompts as lyrics; rejected takes and "Regenerate" as gags | |
| **Hype parody** | a launch video or keynote for an absurd AI product | slides, stats, testimonials from generated people | |

All four run on the same engine. They differ in where the footage budget goes.

### The cast

Slopcore does not need a particular face; it needs an anchor the viewer can hold on to while the world goes
wrong around it.

- **Claudia** — the recurring performer in For You and Context Window. Glossy black bob with one clay-orange
  streak, a star hair clip, a headset mic, an iridescent silver jacket. An open AI character
  (credit: anabology). Her references and profile are in `assets/cast/claudia/`.
- **A new avatar** — built for the video: design on paper, a character sheet on Higgsfield, three test stills
  to prove the face holds, then approval. Every avatar gets a `profile.md` (identity block, signatures, voice,
  credit) and can join the permanent cast.
- **A creature or object** — a sentient loading spinner, a toaster with a ring light. Lip-sync is tested on one
  clip first, since the model is trained on human faces.
- **An ensemble** — one lead built properly, the rest as character swaps or slop inserts.
- **No performer** — the interface sings and the lyric type carries the video, as in Oopsie (Zero Day).

### The right kind of wrong

The craft of the genre, applied at every stage:

- **Wrong on purpose reads as style; wrong by accident reads as broken.** A cat with too many fingers holding a
  "GRAND OPENNING" flyer is a joke. The performer's face melting mid-line is a mistake.
- **Keep the performer stable and let the world melt.** The more the scenery degrades, the steadier the anchor.
- **Escalate.** A slop ladder: slightly off in verse 1, obviously off by the first chorus, surreal by the
  second, a full mashup in the last.
- **Legible in under a second.** The viewer has to see *what* is wrong to laugh at it.
- **Generate more than you need and choose.** Good rejects go in `raw/outtakes/` for a "takes" gag or a
  behind-the-scenes Short.
- **Readable text is drawn in code**, except inside slop inserts, where the misspelling is the joke.

## Requirements

**To make a video with the skill:**

- Claude with the skill installed and a code environment (a Claude cloud session or Claude Code)
- The **Suno** connector, for the song, its lyric alignment and beat analysis
- The **Higgsfield** connector, for stills, performance clips, lip-sync and slop clips
- Credits on both. As a rough guide, nine lip-sync clips cost about 300 Higgsfield credits; Claude estimates
  each batch with the services' own tools and asks before spending.
- A GitHub repo to commit projects to (cloud sessions are temporary)

**To render a project yourself:**

- Node.js (a current LTS release) and npm; Remotion 4.0.545 is pinned in each project's `package.json`
- Python 3 with `numpy` and `scipy`
- `ffmpeg` and `ffprobe`
- A few minutes per render: a three-minute cut takes 15 to 30 minutes on four CPU cores

## Working without Claude

The template is an ordinary Remotion project, so you can drive it by hand.

```bash
# start a new project (add "claudia" to copy her references in)
bash .claude/skills/slopcore-video/scripts/new_project.sh ../my-video-mv claudia
cd ../my-video-mv

# after putting the song in and building data/timing.json (see references/song.md)
python3 tools/table.py              # sections, bars, lines and word times
node tools/lint.mjs                 # checks the cut list and lists missing media
node stills.mjs v1 "b4,b8,L3,L5.2" 4   # contact sheet at bars, lines or words
tools/render.sh my-video tall       # 9:16 master
tools/render.sh my-video wide       # 16:9 master
tools/render.sh my-video thumbs     # thumbnails
tools/check.sh renders/my-video-9x16.mp4
tools/deliver.sh my-video           # web-size copies under 95 MB
tools/shorts.sh renders/my-video-9x16.mp4 my-video-short-1 30.4 60.4
```

The files you edit per video:

| File | What it is |
|---|---|
| `src/shots.ts` | the cut list: one line per shot, in bars; `HOST` is the performer's handle |
| `src/Concept.tsx` | the concept layer: interface, gags, custom scenes |
| `src/lyrics.ts` | emphasised words, skipped lines, quiet sections |
| `src/theme.ts` | colours and fonts |
| `src/wide.config.ts` | 16:9 layout choices |
| `src/Thumb.tsx` | thumbnail text and placement |

The stage guides in [`.claude/skills/slopcore-video/references/`](.claude/skills/slopcore-video/references)
explain each step in detail and are readable on their own. Oopsie (Zero Day) predates the template and has its
own render instructions in [its README](oopsie-zero-day-mv/README.md).

## Credits

- Videos, songs and the skill by **Drew / [Arperture Media](https://arperture.io)**, made with Claude
- Songs made with **Suno**
- Footage generated with **Higgsfield** (For You also used OpenArt and Drew's own generated clips)
- Edits built in code with **[Remotion](https://www.remotion.dev)**
- **Claudia** is an open AI character (credit: anabology)

All three videos are AI-generated. When posting, use each platform's AI-generated content label.
