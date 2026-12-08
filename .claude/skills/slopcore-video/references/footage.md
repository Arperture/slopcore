# Stage 4: footage

Contents: the shot plan (decisions 3 and 3b) · uploading references · performer stills · performance clips ·
a dance on the beat · lip-sync · slop inserts · Drew's own slop · guests · keeping track

All generation runs on **Higgsfield** (the OpenArt subscription used for For You has ended). Load tool schemas
with ToolSearch before use: `mcp__Higgsfield__balance`, `models_explore`, `estimate_image_cost`,
`estimate_video_cost`, `media_upload`, `media_confirm`, `generate_image_batch`, `generate_video_batch`,
`jobs_wait`. Follow the Higgsfield server's own instructions where they differ from this page: its models and
parameters change faster than this file. Check `models_explore` on the day you start and use the newest version
of each model family named here.

Read `references/claudia.md` before writing any prompt of her: her identity text, what her reference images are
for, and how to direct a model that does exactly what it reads all come from there.

Places with nobody in them (the worlds she performs in, establishing stills, pictures inside the feed) can be
made in Midjourney on Drew's account when his Chrome is connected: `references/midjourney.md`. It is optional,
and never used for her.

## The shot plan (decision 3)

Write it from the cut list, not from imagination, and save it as `shot_plan.md` in the project.
`node tools/lint.mjs` lists everything the edit asks for that is not on disk. Add what it cannot see: the
full-body still each performance clip is generated from, the pink-backdrop source for any cut-out, and the
thumbnail close-up (`THUMB.img`). A three-minute video with a lip-synced performer has needed about:

| Kind | How many | Where it goes | Notes |
|---|---|---|---|
| Performer stills | 8-12 | `public/img/` | 4-5 full-body settings, 3-4 close-ups, 1-2 mid shots. 9:16. |
| Performance clips | 5-7 | `public/clips/` | 10 s each, from the full-body stills: dance, groove, small motion |
| Lip-sync clips | 8-10 | `public/clips/` | 4-15 s each, 60-80 s in total, from the close-ups and the voice stem alone |
| Dances on the beat | 0-3 | `public/clips/` | optional: 4-15 s each, made to the music without the voice |
| World plates | 0-8 | `input/plates/`, then `public/img/` | optional, Midjourney: empty places a performer is put into, or shown as they are |
| Slop inserts | 12-20 | `public/inserts/` | stills, 4:5; generated (3-4 takes per slot, pick), plus Drew's own |
| Slop-world clips | 0-4 (interface song), 8-15 (slop world, prompt song) | `public/clips/` | 5-10 s, the uncanny in motion: morphs, wrong physics, mashups |
| Drew's own clips | as offered | `public/clips/` + poster in `public/inserts/` | ask which are allowed |

With no performer, drop the first three rows and move that budget to slop inserts and slop-world clips. With a
new avatar, the sheet and test stills from `references/cast.md` already exist; count them in.

Before generating: `balance`, then `estimate_image_cost` / `estimate_video_cost` for one of each kind, multiply,
and send Drew the plan with the total ("about 420 credits of your 3,000") in the same message as the list of his
own clips you would like to use. If the plan uses Midjourney plates, the same message lists each plate prompt,
the number of jobs (four images each) and whether they run Fast or Relax: that is his Midjourney time, not
Higgsfield credits. For scale: nine lip-sync clips cost about 300 credits, a 10-second character
swap about 22. Plan about twice the seconds the cut needs: across Claudia's own films, generated seconds ran
1.9 to 2 times the seconds used. Say that the total includes that margin.

**Stills first, then one more look (decision 3b).** Stills are cheap and every video take inherits their
faults, so make the stills, check them, and send Drew one message before any video is generated: a numbered
sheet of the stills of her ("Is this her? Flag any wrong face or look."), the prompts the video takes will run,
and their cost ("These N takes, about X credits. Go?"). Prompts nobody had read before they were paid
for is one of the costliest mistakes in her films' records. His yes at decision 3 covers the stills; this one covers
the video. After it: one take per job, a re-roll only when a take fails and only from a better still or better
words, and a stop on everything that can spend the moment he says something looks wrong.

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

Work from the performer's folder, `assets/cast/<name>/`: read `profile.md` first. Its reference sheet fixes who
they are; each still then sets one shot's look, set, light, framing and mood. Upload the sheet images once and
pass them as `image_references` to every still. A new avatar's sheet comes from `references/cast.md`.

For Claudia, `assets/cast/claudia/` (copied into the project by `new_project.sh ... claudia`) holds
`face-sheet.jpg`, her official face-on sheet, for any shot from the waist up; `reference-sheet.jpg`, the same
with her full figure, for full-length shots; and `sheet.jpg`, the older slopcore sheet, now the reference for
the house look's silver jacket only. Pass the identity sheet first and, when she wears the house look,
`sheet.jpg` second, saying in the prompt what each is for ("the first reference is her face and hair only: do
not use its white tank top or its plain background; the second is her jacket only: do not use its face or
pose"). The other files there are from For You: `face.jpg` (an earlier face reference, no longer needed), and
two finished stills that can be baked and used as they are, for nothing: `cu_smirk.jpg` (close-up, pink
backdrop) and `fb_studio.jpg` (full body, white studio, good for a dance clip).

- Model: `gpt_image_2_6`, `aspect_ratio` 9:16, 2K, high quality. Check `models_explore` if it is refused.
- One prompt per setting, in this order: framing first; the performer's identity text, pasted word for word
  (Claudia's from `references/claudia.md`: the full text for close and medium shots, the short one for full
  length, because the long one pulls the framing in to her face; anyone else's from the IDENTITY BLOCK in their
  `profile.md`); their look, every garment that can come into frame; what they are doing and where they are in
  the frame; the setting; the mood, on purpose; what must not be there, last:

  > Full-length photograph, eye-level camera, 35mm lens, vertical 9:16, of the woman in the first reference: a
  > Caucasian American woman in her late twenties with pale skin and a glossy black blunt bob with heavy straight
  > bangs and one clay-orange streak, a thin headset microphone. She wears a pearl-silver iridescent high-collar
  > zip jacket, slim black trousers and black ankle boots. She stands head to toe in the centre of a bright white
  > seamless studio, weight on one hip, relaxed and ready to dance, looking into the camera, calm, a little
  > amused. Whole body visible including the boots, with space above her head and below her feet. The picture
  > fills the whole frame edge to edge, with no border, no frame line and no rounded corners. No text, no
  > lettering on her clothes, no logos, no watermark.

- Her mood in the still is her mood in every clip made from it. The first videos asked for "deadpan" in every
  still and clip; her own films found that mood words repeated in every prompt add up to a cold stare. Keep her
  deadpan in the lyric and the voice. In pictures, choose the mood per shot and default to calm and a little
  amused: a smile in her eyes, not on her mouth.

- The performer stays clean even when the world is slop. Put the wrongness in the setting ("a glossy
  AI-generated office where the plants are slightly melted and the windows show two different skies"), never
  in the identity: a performer who changes between shots reads as a broken generator, not as style. The one
  exception is an uncanny trait that is part of the avatar's design and written into its identity block.

- Settings come from the brief's PERFORMER LOOKS: one neutral studio, one flat-colour backdrop (hot pink keys
  cleanly with `tools/key.py` if a cut-out is wanted for the 16:9 wall), and two or three inside the concept's
  world (For You: an endless dark space of blank glowing phone screens). Screens and signs in the background
  must be blank: "blank glowing panels with no text or images". Generated text in the background reads as
  an error, and real interface text is drawn in code later.
- A setting inside the concept's world can start from a Midjourney plate of the place with nobody in it: the
  performer is then added to the plate from their sheet, and the close-ups are edits of that still
  (`references/midjourney.md`, Putting her into a plate). Without Midjourney, describe the place in the still's
  own prompt as above.
- Close-ups for lip-sync: head and shoulders, lips closed or just parted, even light on the face, and nothing
  in front of the mouth: a headset mic sits at the cheek and its tip stays clear of the lips (a mic at Claudia's
  mouth held one of her films' windows out of sync whatever the prompt said). One per mood the song has (amused,
  sincere, wry, 2 a.m. phone light). Make a close-up of a setting as an edit of that setting's wider still, so
  the room is the same room.
- Full-body stills for dance: whole body with space above the head and raised hands and below the boots, and
  wider than the shot needs. A hand or foot that leaves the frame in a take cannot be put back.
- Look at every still before using it (Read the image, at 800 px or more, and its edges at full size): the
  profile's SIGNATURES, each exactly once and placed as on the sheet (Claudia: one streak, one star clip, the
  mic); an adult face; both hands, both feet; nothing floating; no border or frame line; no lettering nobody
  asked for. Fix a fault with a new prompt or an image edit, never by painting pixels, and remake anything
  already made from that still. Bake with `tools/still.sh <file> <name>`.
- Send video models a copy no larger than the output (1280 px on the long side for a 720p take). Full-size
  stills came back with fingerprint-like texture in fabric and grass.

## Performance clips

From the full-body stills, 10 seconds each, 9:16, no sound. Pick a current image-to-video model from
`models_explore` (the For You clips were Kling 3.0 made elsewhere; choose the closest listed, estimate one,
test one clip before batching).

Prompt pattern that produced usable dance (written for Claudia; name your performer the way their identity block
does):

> The woman dances on the spot to an upbeat 128 BPM electro-pop track, performing a tight social-media dance
> routine: rhythmic hip sways, sharp arm waves, a shoulder shimmy, pointing at the camera on the beat, a small
> bounce step side to side, finishing each phrase with a crisp pose. She is enjoying it, a smile in her eyes;
> she does not sing or mouth words, her lips stay closed. Static locked-off camera on a tripod, her whole body
> from head to boots stays in frame the entire time, no zoom, no cuts. Her arms, hands and legs are whole and
> attached the whole time. Natural realistic human motion, steady background.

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
- Look at a sheet of frames from every clip before it goes in the cut: models add their own cuts, jump back to
  the first pose and hold it, or lose a hand. Use only the stretch before the first wrong frame. Never slow a
  clip down to fill a shot (below real speed the motion steps): use another clip or a later offset.

### A dance that lands on the beat (optional, needs the stems)

A dance made without the song cannot land on it, which is why the clips above are kept short. With the stems
in place (`references/song.md`) a dance can be made to the music itself, and then held for as long as it is
good. Add a window to `audio/clips.json` with `"src": "inst"` (the music without her voice), run
`tools/lip_cut.py`, and generate it like a lip-sync clip (next section) with that mp3 as the audio reference
and a full-body still. In the prompt: the audio is "for rhythm and timing only"; the tempo, with the seconds
per beat and per bar from the timing table; the dance in words, span by span ("0-2s: she bobs her head on every
beat and bounces on her knees. 2-4s: she turns once on the spot, arms out."); she does not sing or mouth words;
she is having fun; whole limbs. Put it in the cut with `lip()`, which locks it to song time, and measure it with
`tools/lip_fetch.py` like any other window. This is also the fallback for a sung line that will not sync after
three tries: the same shot, dancing instead of singing, with the lyric on screen as usual.

## Lip-sync

This is what makes it a performance, and it has the most rules. The method is the one her own films arrived
at (`references/claudia.md`, A sung take): the model is given **her voice alone**, cut to the shot, with the
exact words typed out, and each clip is then measured against the song.

1. **Choose windows** from the timing table: the lines where seeing the performer sing matters (first verse
   line, the hook, the bridge, the last line). One or two lines per window. Write `audio/clips.json`:

   ```json
   [{"id": "l01", "s": 19.2, "d": 5, "img": "cu_2am"},
    {"id": "l02", "s": 38.2, "d": 7, "img": "cu_warm", "sing": [38.9, 44.6]}]
   ```

   Set the window from the shot, not the other way round. Decide the shot's bars first (lip-sync shots start on
   a bar or quarter bar like every other shot). Then `s` = about 0.7 s before her first word and at least 0.2 s
   before the shot starts, rounded down to a tenth, in the silence before the line; `d` = whole seconds, 4 to
   15, reaching past the shot's end and the last word by half a second (`tools/table.py <line>` shows both).
   The window may be longer than the shot; the shot must not be longer than the window. If the line before or
   after is so close that it falls inside the window, give `"sing": [from, to]` in song time: everything outside
   it is silenced, so she cannot sing a neighbour's words. Different stills for neighbouring windows, or cuts
   between them jump.
2. `python3 tools/lip_cut.py` validates and writes `audio/<id>.mp3`. With the stems in place it cuts from
   `audio/vocals.wav` and prints where her first sound falls in each window, with a note when a window opens or
   closes inside a word, or has less than about 0.4 s or more than about 1.2 s of silence before her first
   sound (under that, first words were lost; over it, the model stopped copying the voice). Settle every note
   by moving `s`, changing `d` or adding `sing` before anything is generated. The times in the timing table
   come from a recogniser and can run early after a pause; the first-sound figure is read from her voice and is
   the one to trust. Without stems it cuts from the full mix and says so: that worked for the first videos on
   MiniMax H3, but nothing about the window can then be checked.
3. Upload each mp3 (content type `audio/mpeg`) and make sure each still and her face sheet
   (`assets/cast/claudia/face-sheet.jpg`) are uploaded.
4. **Write each prompt** (about 200 to 400 words; the `claudia` connector's `write_shot` writes this form and
   `check_prompt` lints it). In this order, each thing said once:

   > The soundtrack of this video is the audio reference itself, copied unchanged: her voice alone. No music,
   > no other voices, no sound effects. [Goal, one sentence: she sings these lines to us from inside the feed.]
   > The first image reference is the shot: her look, the set, the light and the framing. The second is her
   > character sheet: use it only for her face and hair; it is never shown as a shot. [Her identity text, once.]
   > [Her look, every garment that can come into frame.] [The world, one line.]
   > 0-1s: the audio is silent; her lips are closed. [One loose action.]
   > 1-4s: she sings "<the exact words in this span>"; [one loose action: she tilts her head toward us, a smile
   > in her eyes].
   > 4-7s: she sings "<the exact words>"; [one loose action].
   > [Camera, one line: locked medium close-up with a very slow push-in, no cuts.]
   > Lip sync word by word to the audio reference, her mouth closed while it is silent. Her identity as in the
   > references. Natural anatomy and hands. No text, captions or subtitles.

   Quote exactly the words the window holds, in whole-second spans read off the window (her first sound from
   step 2, then the line times). Two lines she sings straight through are joined by a comma: a full stop came
   back as a pause. No "smiling" while she sings (it draws a grin), no posture rules, no sound-making actions,
   no look above the lens or behind her, and mood words only on purpose.
   For another performer the form is the same: their identity text from `profile.md`, their look and their
   sheet in place of hers. For a creature or object, generate one window first and measure it before batching
   (`references/cast.md`).
5. **Generate**, one take per job, with `generate_video_batch`, `aspect_ratio` 9:16, `duration` = the window's
   `d`, `use_unlim: false`:

   - **MiniMax H3** (`minimax_h3`), the default and the budget route: Drew's choice, it lip syncs well and made
     the first videos. Medias `[{role: "image_references", value: <still>}, {role: "image_references", value:
     <her sheet>}, {role: "audio_references", value: <mp3>}]`. The still must be an **image reference**: on
     this model a start image cannot be combined with reference media, and that combination fails. Do not use a
     model that takes no audio (Grok Imagine, Kling) for a shot in which she sings: its lips only land near the
     words.
   - **Seedance 2.5** (`seedance_2_5`, `mode: "omni_reference"`), the route her own films use, for the two or
     three shots that carry the video if Drew wants to spend more on them: medias `[{role: "start_image",
     value: <still>}, {role: "image_references", value: <her sheet>}, {role: "audio_references", value:
     <mp3>}]`, `generate_audio: true` (the clip has to come back with its soundtrack to be measured),
     `resolution` 720p, or 1080p where her face fills the frame. Estimate one take on each before offering the
     choice. It has not been used in a slopcore video yet: the first time, make one short take, measure it and
     show Drew before making the rest.

6. Poll with `jobs_wait` (15 seconds at a time). Results download from the Higgsfield CDN; write
   `audio/urls_1.json` as `{"l01": "<address>", ...}` and run:

   ```bash
   python3 tools/lip_fetch.py audio/urls_1.json --wall
   ```

   It downloads, bakes and prints, per clip, its offset against the window it was given, a match score, the
   offset of each sung phrase, and a verdict (`references/claudia.md`, What the sync numbers mean):

   - **in sync** (within ±40 ms): use `start` = the window's `s` in the cut list.
   - **shift**: a steady offset. Use the `start` it prints.
   - **DRIFTS**: the phrases sit at different offsets, because the model shortened or stretched a pause. No
     single start holds. End the shot before the pause, or split it at the pause into two `lip()` shots with
     the start printed for each phrase, or make the take again with the two lines as two windows.
   - **RE-SUNG**: the clip follows the line's loudness but is not a copy of the window. The number cannot prove
     it. Send Drew that clip over the song and let his eye decide.
   - **REGENERATE**: the clip does not follow the window. Make that clip only, again, after checking its still
     (mouth clear?) and its window (step 2's notes).

7. Look at frames from each clip (it is in `public/clips/`; render stills at song times inside it): the first
   and last words, and any word starting with b, m or p, where her lips should be shut and then part. An open
   mouth on a held vowel is a good sign, but the measurements are the evidence. Report the numbers to Drew, not
   "the lip-sync looks good". A line that fails three times becomes a cutaway or a dance (above); never hold a
   mouth that is out of sync, and never fix one by running a lip-sync model over a finished clip.

If a still or a take is refused by a content filter, that is final for that input on that service: never alter
an image to get it past a filter. Reword plain wording that was misread once; if it is refused again, tell Drew
and restage the shot or drop it.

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
