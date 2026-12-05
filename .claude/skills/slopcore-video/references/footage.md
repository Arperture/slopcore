# Stage 4: footage

All generation runs on **Higgsfield** (the OpenArt subscription used for For You has ended). Load tool schemas
with ToolSearch before use: `mcp__Higgsfield__balance`, `models_explore`, `estimate_image_cost`,
`estimate_video_cost`, `media_upload`, `media_confirm`, `generate_image_batch`, `generate_video_batch`,
`jobs_wait`. Follow the Higgsfield server's own instructions where they differ from this page: its models and
parameters change faster than this file.

## The shot plan (decision 3)

Write it from the cut list, not from imagination, and save it as `shot_plan.md` in the project.
`node tools/lint.mjs` lists everything the edit asks for that is not on disk. Add what it cannot see: the
full-body still each performance clip is generated from, the pink-backdrop source for any cut-out, and the
thumbnail close-up (`THUMB.img`). A three-minute video with a lip-synced performer has needed about:

| Kind | How many | Where it goes | Notes |
|---|---|---|---|
| Performer stills | 8-12 | `public/img/` | 4-5 full-body settings, 3-4 close-ups, 1-2 mid shots. 9:16. |
| Performance clips | 5-7 | `public/clips/` | 10 s each, from the full-body stills: dance, groove, small motion |
| Lip-sync clips | 8-10 | `public/clips/` | 4-15 s each, 60-80 s in total, from the close-ups |
| Slop inserts | 12-20 | `public/inserts/` | stills, 4:5; generated (3-4 takes per slot, pick), plus Drew's own |
| Slop-world clips | 0-4 (interface song), 8-15 (slop world, prompt song) | `public/clips/` | 5-10 s, the uncanny in motion: morphs, wrong physics, mashups |
| Drew's own clips | as offered | `public/clips/` + poster in `public/inserts/` | ask which are allowed |

With no performer, drop the first three rows and move that budget to slop inserts and slop-world clips. With a
new avatar, the sheet and test stills from `references/cast.md` already exist; count them in.

Before generating: `balance`, then `estimate_image_cost` / `estimate_video_cost` for one of each kind, multiply,
and send Drew the plan with the total ("about 420 credits of your 3,000") in the same message as the list of his
own clips you would like to use. For scale: nine lip-sync clips cost about 300 credits, a 10-second character
swap about 22.

## Uploading references

`media_upload` with a filename and content type per file returns one upload address per file, **in the order
requested**. Put each file to its address, then `media_confirm` each media id:

```bash
curl -sS -X PUT -H "Content-Type: image/jpeg" -H "If-None-Match: *" --data-binary @public/img/cu_a.jpg "<address>"
```

Keep a small JSON of `name -> media id` in `audio/higgsfield_media.json` so a later batch can reuse them. If an
upload or a result download is refused by the network, the environment is missing a host: the ones needed are
`upload.higgsfield.ai`, `d2ol7oe51mr4n9.cloudfront.net` and `d8j0ntlcm91z4.cloudfront.net` (read the
environment documentation and propose adding them; do not work around it).

## Performer stills

Work from the performer's folder, `assets/cast/<name>/`: read `profile.md` first. Upload its sheet and face
images once and pass them as `image_references` to every still. Some performers have finished stills there
that can be baked and used as they are, for nothing (Claudia: `cu_smirk.jpg`, a close-up on a pink backdrop,
good for lip-sync and thumbnails, and `fb_studio.jpg`, full body in a white studio, good for a dance clip).
A new avatar's sheet comes from `references/cast.md`.

- Model: `gpt_image_2_6`, `aspect_ratio` 9:16, 2K, high quality. Check `models_explore` if it is refused.
- One prompt per setting. Open every prompt with the profile's identity block, word for word, then the setting,
  then framing. With Claudia's block it reads:

  > Photorealistic full-body photograph of the exact woman from the reference images: black blunt bob with one
  > orange streak in the fringe, orange star-shaped hair clip, thin flesh-tone headset microphone, freckles, pale
  > blue-grey eyes, iridescent holographic silver zip-up high-collar jacket, slim black trousers, black ankle
  > boots. She stands head to toe in the centre of a bright white seamless studio, relaxed dance-ready stance,
  > looking straight into the camera with a deadpan expression. Whole body visible including boots, with a little
  > space above her head and below her feet. Eye-level camera, 35mm lens. Vertical 9:16. No text, no logos, no
  > watermark.

- The performer stays clean even when the world is slop. Put the wrongness in the setting ("a glossy
  AI-generated office where the plants are slightly melted and the windows show two different skies"), never
  in the identity: a performer who changes between shots reads as a broken generator, not as style. The one
  exception is an uncanny trait that is part of the avatar's design and written into its identity block.

- Settings come from the brief's PERFORMER LOOKS: one neutral studio, one flat-colour backdrop (hot pink keys
  cleanly with `tools/key.py` if a cut-out is wanted for the 16:9 wall), and two or three inside the concept's
  world (For You: an endless dark space of blank glowing phone screens). Screens and signs in the background
  must be blank: "blank glowing panels with no text or images". Generated text in the background reads as
  an error, and real interface text is drawn in code later.
- Close-ups for lip-sync: head and shoulders, mouth closed or barely open, eyes to camera, even light on the
  face, the profile's signatures visible. One per mood the song has (deadpan, smirk, sincere, 2 a.m. phone light).
- Full-body stills for dance: whole body with space above the head and below the boots, or the video model
  crops the feet.
- Look at every still before using it (Read the image): check the profile's SIGNATURES, both hands, both feet.
  Bake with `tools/still.sh <file> <name>`.

## Performance clips

From the full-body stills, 10 seconds each, 9:16, no sound. Pick a current image-to-video model from
`models_explore` (the For You clips were Kling 3.0 made elsewhere; choose the closest listed, estimate one,
test one clip before batching).

Prompt pattern that produced usable dance (written for Claudia; name your performer the way their identity block
does):

> The woman dances on the spot to an upbeat 128 BPM electro-pop track, performing a tight social-media dance
> routine: rhythmic hip sways, sharp arm waves, a shoulder shimmy, pointing at the camera on the beat, a small
> bounce step side to side, finishing each phrase with a crisp pose. Her face stays deadpan and cool, eyes on the
> camera. Static locked-off camera on a tripod, her whole body from head to boots stays in frame the entire time,
> no zoom, no cuts. Natural realistic human motion, steady background.

- Give each clip a different dance vocabulary (social-media routine, vogue poses and a spin, bouncy challenge
  steps, robotic popping) so cuts between them read as changes.
- Use the song's real tempo in the prompt. The moves still will not land on the beat; the edit hides that with
  short shots.
- "Static locked-off camera ... whole body in frame the entire time, no zoom, no cuts" matters: camera moves
  make the 16:9 side panels and the wall look seasick.
- Also make two or three quiet clips from close-ups (a slow blink, a breath, eyes moving as if reading) for
  verses: 5 seconds is enough.
- Download each result to `raw/<name>.mp4`, then `tools/bake.sh <name> --wall --poster 2` (wall copy and a
  poster still for the 16:9 cut).

## Lip-sync

This is what makes it a performance, and it has the most rules.

1. **Choose windows** from the timing table: the lines where seeing the performer sing matters (first verse line, the hook,
   the bridge, the last line). Write `audio/clips.json`:

   ```json
   [{"id": "l01", "s": 19.2, "d": 5, "img": "cu_2am"},
    {"id": "l02", "s": 38.2, "d": 7, "img": "cu_smirk"}]
   ```

   Set the window from the shot, not the other way round. Decide the shot's bars first (lip-sync shots start on
   a bar or quarter bar like every other shot). Then `s` = the earlier of the shot's start time and half a
   second before the first word, rounded down to a tenth; `d` = whole seconds, 4 to 15, reaching past the
   shot's end and the last word by half a second (`tools/table.py <line>` shows both). The window may be longer
   than the shot; the shot must not be longer than the window. Different stills for neighbouring windows, or
   cuts between them jump.
2. `python3 tools/lip_cut.py` validates and writes `audio/<id>.mp3`.
3. Upload each mp3 (content type `audio/mpeg`) and make sure each still is uploaded.
4. Generate with `generate_video_batch`, model `minimax_h3`: `aspect_ratio` 9:16, `duration` = the window's `d`,
   `use_unlim: false`, medias `[{role: "image_references", value: <still>}, {role: "audio_references", value: <mp3>}]`.
   The still must be an **image reference**: a start image cannot be combined with reference media, and that
   combination fails. Prompt:

   > The woman from the reference image sings the audio reference directly to camera with precise, natural lip
   > sync. [Delivery from the lyric: dry, deadpan, talk-sung; a small smirk at the end of the phrase.] She is
   > silent where the audio is silent, mouth closed and still. Keep her face, hair, headset microphone, jacket,
   > framing, lighting and background exactly as in the reference image. Static camera with a very slow push-in.
   > No text, no captions, no subtitles.

   For another performer, swap in who they are and their SIGNATURES in the "Keep ..." sentence. For a creature
   or object, generate one window first and measure it before batching (`references/cast.md`).

5. Poll with `jobs_wait` (15 seconds at a time). Results download from the Higgsfield CDN; write
   `audio/urls_1.json` as `{"l01": "<address>", ...}` and run:

   ```bash
   python3 tools/lip_fetch.py audio/urls_1.json --wall
   ```

   It downloads, bakes and prints, per clip, the measured offset against the song and a match score. Within
   ±40 ms and a match above about 0.8 is in sync. A steady offset: use the corrected `start` it prints in the
   cut list. A low match: the model did not sing that window; regenerate that clip only.
6. Look at one frame from the middle of each clip (it is in `public/clips/`; render a still at that song time):
   an open mouth on a held vowel is a good sign, but the offset number is the evidence. Report the numbers to
   Drew, not "the lip-sync looks good".

## Slop inserts

Stills, 4:5 (1080x1350), that the edit scrolls through as other accounts' posts. Generate them on purpose bad,
in the idioms the brief's SLOP slot names. What has worked:

- local-business flyers with confident misspellings ("GRAND OPENNING", "50% OF!!", "THIS SATERDAY ONLY")
- engagement bait: an inspirational sunset quote that is about the song's subject ("Believe in your dreams and
  the algorithm will provide"), "like and share if you agree"
- over-rendered animals doing jobs, cursed food, a fake movie poster with a sequel number, a LinkedIn
  thought-leadership card, a luxury real-estate ad
- one or two that plant the song's own words in the scenery

- the classic tells, worn proudly: a too-wide smile, a hand with seven fingers giving a thumbs up, plastic-sheen
  skin, a family photo where everyone has the same face, a "real estate agent" whose arm merges into the door
- mashups that state the song's subject sideways: a cathedral built of phones, a cat chairing a board meeting
  about "engagement", a wedding cake shaped like a loading spinner

Ask the image model for the bad spelling explicitly and quote the exact wrong text. Keep every piece of text
invented: no real businesses, people, brands or logos. Make three or four takes per slot (stills are cheap) and
keep the one whose wrongness reads fastest; the rest go to `raw/outtakes/`. Follow the brief's slop ladder:
inserts for verse 1 are almost plausible, last-chorus inserts are fully deranged. Bake with
`tools/still.sh <file> <name> insert`. Give each a made-up account handle and a caption in the cut list; those
are half the joke.

## Slop-world clips

The uncanny in motion: the main footage of a slop-world or prompt-song video, and a few accents in an interface
song. 5 to 10 seconds, 9:16, no sound; a current image-to-video or text-to-video model from `models_explore`
(Higgsfield's own presets for morphs and effects are worth a look: `get_presets`). What works:

- **Morphs**: start and end frame on two stills that should not connect (a boardroom becomes a ball pit, the
  performer's backdrop becomes the feed). Cut them in on a downbeat; they make strong chorus entrances.
- **Almost-right physics**: coffee pouring upward, a crowd applauding out of sync, a car parallel-parking itself
  into a wall forever. Describe the wrong motion precisely; vague prompts give mush, not slop.
- **The generation grid**: the same prompt made four times, played as a `grid` shot, each tile wrong
  differently. Ideal for a prompt song or for a line about "regenerate".
- **Escalating sets**: the same location generated once per section, each prompt a step further up the slop
  ladder, so the world visibly degrades across the song.

Keep the camera locked off or moving slowly (the 16:9 panels exaggerate camera moves), keep real-looking people
generic (no likenesses), and keep readable text out: it is drawn in code. Test one clip of each kind before
batching, curate as for inserts, then `tools/bake.sh <name> --wall --poster 2`.

## Drew's own slop

He has a pile of generated clips and images and likes using them. Before any goes in, look at each one and tell
him, in the decision-3 message, which you would use and which you would leave out and why. Leave out, unless he
says otherwise:

- another creator's handle or watermark burned into the picture
- a recognisable real person (an actor's or politician's likeness, even a generated one)
- someone else's characters, logos or artwork
- anything he has already excluded for an earlier video

A Sora watermark with his own handle is fine but shows whose account made it; mention it once and let him
choose. Bake his clips with `tools/bake.sh <name> --src <file> --wall --poster <second>` (add `--fit pad` for a
landscape clip that should not be cropped), then copy the poster to an insert:
`tools/still.sh public/img/<name>.jpg <name> insert`.

## Guests (optional)

For a "everyone is doing the dance" beat, swap the performer in a finished dance clip for another character:
model `hf_mult_replace_object_flash`, 720p, medias `[{role: "video_references", value: <clip>},
{role: "image_references", value: <character image>}]`, prompt "Replace the dancer with the person from
the reference image: <their look>. Keep the exact dance moves and timing, the camera, the backdrop and the
lighting unchanged." Use only characters Drew owns or supplies, or avatars built for this video
(`references/cast.md`); a crowd of swapped guests is the cheap way to an ensemble. Guests appear in the 16:9 side panels
(`guests` in `src/wide.config.ts`) or as grid tiles.

## Keeping track

After each batch write the job ids and names to `audio/higgsfield_jobs.json`, run `python3 tools/manifest.py`,
re-render a contact sheet, and commit. Raw downloads in `raw/` and baked clips are too big for the repository
and are ignored by git: say so in the status line, because in a cloud session they are gone when it ends and a
re-render would need them generated again.
