# Stage 6: render, check, deliver

`<slug>` below is the short file name of the video (`for-you`, `context-window`).

## Render

```bash
node tools/lint.mjs                 # must report 0 errors
tools/render.sh <slug> tall         # renders/<slug>-9x16.mp4
tools/render.sh <slug> wide         # renders/<slug>-16x9.mp4
tools/render.sh <slug> thumbs       # renders/<slug>-thumb-16x9.jpg, -thumb-9x16.jpg
```

- A three-minute cut takes 15 to 30 minutes on four cores. Run each render in the background, one at a time, and
  do not poll it: use the wait for the thumbnail text and the post copy.
- Vertical first. Drew sees it (decision 4) before the 16:9 render is spent, since most notes apply to both.
- An excerpt before the whole thing. A look he dislikes is found in 30 seconds or in 30 minutes; one of her
  films lost 13 hours to that. Render the first chorus or the best 20 to 40 seconds first and send it with the
  sheets (frames = seconds × 30):

  ```bash
  npx remotion render src/index.ts Main renders/<slug>-excerpt.mp4 --frames=900-1800 --codec=h264 --crf=20 --log=error
  ```
- These are the masters (H.264, CRF 18, 320 kbps audio): 150 to 450 MB each.

## Check every file

```bash
tools/check.sh renders/<slug>-9x16.mp4
```

It prints size, duration, streams and loudness, lists black or frozen stretches, counts flashes and
single-frame pops, and writes a sheet of frames taken from the rendered file to
`renders/qa/<slug>-9x16-final.jpg`. Read the sheet. Confirm:

- duration matches the song (within a frame or two) and there is an audio stream with a sane level
- loudness: the song plays as Suno delivered it, and her films sit between about -14 and -16 LUFS. If this file
  is well outside that, tell Drew and offer one plain gain change over the whole song. Never a loudness
  normaliser that rides the level: it flattens the song's dynamics without saying so.
- flashes: more than three in any one second fails (it can trigger seizures in photosensitive viewers). Find what draws them at the times listed, usually a white hit stacked on a glitch
  transition or a storm, and thin them out. A single-frame pop that is not a cut is a fault or a one-frame hit:
  check a still either side of it.
- black only where the cut list has black; no frozen stretch that is not a held still
- no placeholders, and the frames match what the stills showed

What this does not tell you: whether cuts feel right, whether the lip-sync reads, whether the mix sounds good.
Say that when you hand it over. The lip-sync numbers from `tools/lip_fetch.py` are the evidence for sync; quote
them.

## Thumbnails: `src/Thumb.tsx`

Set `THUMB` at the top: a close-up with a readable expression, a two-line hook (small white line, huge accent
word or two), a small title tab, up to three pills of context. The hook is the line that makes someone stop, not
the song title.

- Tune `wide` and `tall` image and pill positions, then render the stills and look at both. Nothing may cover
  the performer's eyes or mouth (with no performer, the signature image); the big word may overlap hair or jacket, not the face.
- The vertical one keeps its text in the middle of the frame, clear of the apps' own buttons at the top and
  bottom.
- Check it at phone size: scale the sheet down to about 320 px wide and make sure the big word still reads.

## Upload copies and Shorts

```bash
tools/deliver.sh <slug>
```

Writes `renders/download/<slug>-9x16.mp4` and `-16x9.mp4` (fast-start, re-encoded until under 95 MB so GitHub
accepts them) and copies the thumbnails there.

Shorts, Reels and TikTok clips come from the vertical master:

```bash
tools/shorts.sh renders/<slug>-9x16.mp4 <slug>-short-1-the-hook 30.42 60.42
```

- Pick two or three self-contained stretches, each one idea: the first chorus; the verse with the best gag; the
  turn. Start and end on section or bar boundaries from the timing table, and name each for what it is. A cut
  on a bar line clips no word and leaves no seam in the sound; check the first and last lyric line of each.
- If the full vertical cut runs over 3:00 it cannot be a YouTube Short: cut a version that ends on the last
  chorus's final bar before 2:59, or post the full one as a normal video. `deliver.sh` warns when this applies.
- Run `tools/check.sh` on each Short as well.
- Optional, and very on-genre: a behind-the-scenes Short from `raw/outtakes/` (rejected takes, the generation
  grid, the prompt that made the signature image) over the hook. Slopcore audiences like seeing the curation.
  Offer it; build it only on a yes, as it is a small extra edit (`kind: 'grid'` and inserts over a stretch of
  the song).

## Post copy

Write `renders/<slug>-social-copy.md`, by platform, ready to paste:

- **YouTube**: title (the hook, a bar, then what it is: "For You | The Algorithm Sings Back to Everyone Who Calls
  It AI Slop"), description (two-line pitch, a short paragraph on the idea, full lyrics, credits), tags.
- **YouTube Shorts / TikTok / Instagram Reels**: these have no title field, so the first caption line is the
  title. One version each, shorter for TikTok, with a handful of hashtags.
- **Credits**, the same everywhere: song made with Suno; the performer's CREDIT line from their `profile.md`
  (Claudia: "Claudia is an open character by anabology (claudia.gallery)"; a new avatar: an original character
  made for this video); video built in code with Remotion; footage generated with Higgsfield. Claudia's norms for
  songs: release under Drew's own artist name, never as anabology, and leave "feat. Claudia" out of the artist
  field; she is credited in the description.
- Files meant for the public carry no leftovers: Suno writes the song's id into an audio file's tags, and image
  generators write job ids into theirs. The rendered video is clean; a song file or still posted by itself is
  not until its metadata is stripped (`ffmpeg -i in -map_metadata -1 -c copy out`).
- Remind him once that the platforms ask uploaders to label realistic AI-generated content, and that this video
  should carry that label. The video being openly about AI does not replace the platform's own switch.

Write it in the song's voice, not marketing voice. No claims about views or virality.

## Hand over (decision 5)

1. Commit and push the project: code, `data/timing.json`, `audio/clips.json` and job notes, stills in
   `public/img` and `public/inserts`, `renders/download/`, `renders/qa/`, the post copy. (Masters, raw clips and
   baked clips are ignored by git on purpose: too large.)
2. Give him, in one message:
   - what is finished, in a short list
   - a download link for each file in `renders/download/`:
     `https://github.com/<owner>/<repo>/raw/<branch>/<project>/renders/download/<file>` (works on a phone)
   - the full-quality masters as chat downloads (send as files; the limit is 400 MB each, so a larger master
     goes as a lightly recompressed copy: `ffmpeg -i master -c:v libx264 -preset slow -crf 20 -c:a copy`, and
     say that it is one)
   - what was checked and how (stills, file checks, lip-sync offsets) and that you have not watched or heard it
   - anything that exists only in the session and will be lost when it ends (raw and baked clips needed for a
     re-render), with an offer to send them or note how to regenerate them
   - if the video built a new avatar: whether it should join the permanent cast. If yes, package the skill with
     its folder added under `assets/cast/<name>/` and send it, and say that it only becomes part of the skill
     if he saves it from the file card
3. Saving straight to his Mac only works when his computer is attached to the session (Claude desktop app,
   Settings, Claude Code, Remote Control). If it is not, the chat downloads are the way; do not promise a save
   that cannot happen.

## Changes after delivery

Keep his notes word for word, each against its time or shot, and change only what he flagged: the newest note
wins, and a cut he accepted is not improved behind his back. A note is about this video unless he says it is a
rule for all of them. Fix a flagged picture at its source (a new still, a new take, a changed prompt) and then
remake what was built on it; never patch frames in code.

Most notes are one-line edits: a shot swapped in `shots.ts`, a gag moved in `Concept.tsx`, a word added to
`EMPH`. Make the change, run lint, render stills around it, show him those, then re-render only the cuts
affected and re-run `check.sh`, `deliver.sh` and any Shorts that include the changed stretch. Keep file names the
same so his links stay valid.
