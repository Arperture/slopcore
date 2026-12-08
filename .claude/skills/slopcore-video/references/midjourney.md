# Worlds and plates in Midjourney

Optional, and part of stage 4. A plate is a still with nobody in it: the place a shot happens in. Midjourney
is the best tool here for places, light and composition, and it was the art department of nine of Claudia's
ten films. It is not used for her: with only words to go on it drifted her face from frame to frame, and under
style references it drew faces its own way. So the split her films settled on is the one to use: **Midjourney
makes the world; an image model puts her into it from her sheet** (`references/claudia.md`).

Contents: what a plate is for · where it runs and what it costs · settings · writing a prompt · one look per
video · picking · getting a pick into the project · putting her into a plate · moving pictures in volume ·
what not to ask it for

## What a plate is for in a slopcore video

- **The settings she performs in** that are part of the video's world (the brief's PERFORMER LOOKS and WORLDS):
  the endless hall of blank screens, the server room, the bedroom at 2 a.m. Made empty, then she is added.
- **Establishing and cutaway stills** with nobody in them (`s(a, b, 'img', {src: ...})` in the cut list).
- **Pictures inside the interface**: what a feed serves between her posts, when the picture should be beautiful
  rather than slop. No text in them: every caption, count and handle is drawn in code.
- **Backgrounds** for the 16:9 wall and the thumbnails.

Keep on GPT Image instead: every picture of her; slop inserts whose joke is exact misspelled text (Midjourney
cannot spell on purpose or otherwise); anything that must hold a specific written word.

Use plates sparingly as shots of their own. A still with a slow zoom is not a shot: in her films' notes it
reads as filler. A plate earns screen time when the interface is doing something over it, or when she is in it.

## Where it runs, and what it costs

- Midjourney has no connector here. It runs in **Drew's own Chrome, through the Claude in Chrome extension**,
  on his account, where he is signed in (checked 7 December 2026). Load the extension's tools with ToolSearch
  and open `https://www.midjourney.com/imagine` in a new tab. The Playwright browser has its own empty profile
  and lands on the sign-in page: do not use it for this.
- If the page asks for a sign-in, tell Drew and wait. Never type a password, never work around a CAPTCHA or
  any block, and do not look for another way in.
- **In a cloud session, or with the extension not connected, there is no Midjourney.** Say so in the shot plan
  and make the plates with GPT Image on Higgsfield (same prompts, without the `--` parameters). Do not hold up
  a video for it.
- **It is his account and his call.** Midjourney's terms may restrict automated use (not checked when this was
  written); Drew has been told and decides whether and how much to use it this way. Keep the volume to what a person would do in a sitting: a video
  needs 6 to 15 jobs, not hundreds. Submit jobs one at a time and wait for each.
- **Cost**: each job makes four images and spends Fast time on his plan, unless it is run in Relax mode (his
  Settings panel offers both), which is slower and on most plans does not. The plate list, with the number of jobs and Fast or Relax, goes into the
  decision 3 message with everything else. No job is submitted before his yes, and a re-roll he has not
  approved is a new ask.
- **Leave his settings alone.** The Settings panel (version, speed, raw, his personalization) is his and
  persists for his account. Put what a job needs into its prompt as parameters; they apply to that job only.
  Do not delete, move, rate or rename anything in his library, and stay out of his other folders.

## Settings (as parameters at the end of each prompt)

- `--v 8.2` was current on 7 December 2026. Use the newest version his Settings panel lists.
- `--ar`: `9:16` for a setting she will be put into and for full-frame vertical stills (slopcore is vertical
  first); `4:5` for a picture inside a feed post; `16:9` for wide backgrounds and the wide thumbnail; `1:1` for
  square tiles.
- `--raw` when words carry the look. When style references carry it, `--stylize 200` instead (her films used
  150 for objects and square pictures).
- `--no people, person, woman, figure, text, letters, words, logo, watermark` on every plate.
- His personalization profile carries his taste, as the films' director's did theirs. Use it as he has it set;
  if a look comes back wrong, ask whether to run without it rather than switching it off.
- Keep the whole prompt under about 900 characters. Past about 1,000 Midjourney rewrites a prompt into its own
  words, and one film got no usable images from the eleven prompts it rewrote.

## Writing a prompt

One concrete place per prompt, in this order:

1. **Framing first**: wide, extreme wide, medium, close on an object, aerial; eye level or low.
2. **The place**, in named things: what stands where, what it is made of. Make the thing that matters the
   subject of its sentence; a feature mentioned as an adjective goes missing.
3. **Where the empty space is.** For a setting she will stand in, say where: "the centre of the floor empty".
   For a still that carries type: "the upper third empty and dark". The lyric owns the lower third of the
   vertical frame, and her face will sit about a third of the way down.
4. **The video's style line**: light, palette, finish (next section). The same words on every prompt.
5. **What must not be there, last**: "no people, no text, no letters, no logos".

A setting for a video that lives inside a recommendation feed:

```
wide eye-level view down an endless dark hall lined on both sides with tall blank phone screens glowing soft white, their light pooling on a polished black floor, the centre of the floor empty, a faint haze, the far end lost in darkness, cool white and deep blue with one magenta glow far off, cinematic photograph, fine grain, the picture fills the whole frame edge to edge, no people, no text, no letters, no logos --ar 9:16 --v 8.2 --raw --no people, person, woman, figure, text, letters, words, logo, watermark
```

- **Screens and signs are blank.** "Blank glowing panels with no text or images." Midjourney's lettering is
  garbled and its interfaces are wrong; everything readable is drawn in code on top.
- **No brand or product names.** They summon logos and garbled interface. Describe the thing: not the app's
  name but "a vertical video feed", not the operating system but the hill and the light.
- **No artist, director or designer names.** Describe the look in its own words.
- **"35mm film still" can draw a frame line** a few pixels inside the edge. Ask for the picture to fill the
  frame, and check the edges.
- **The real thing where it counts.** When the lyric names something real and specific (a famous photograph, a
  real product, a real interface), a generated lookalike loses the reference. Use the real thing if Drew has
  the right to, or rebuild it in code from measurements; Midjourney is for what does not already exist.

## One look per video

What keeps a dozen plates in one world is one closing line of style words, written once in the brief (the LOOK
slot) and pasted unchanged onto every plate prompt and every still of her: the light, two or three palette
colours, the finish. Change it per video; a new video gets a new picture.

When words are not enough, a look comes from pictures: three frames Drew picks, attached as style references
on every prompt (`--sw 60` if they overpower the place). In her films this brought a look at once where
research-written words had only produced generic editorial photographs. Agree the three frames with him
before the batch. Style references also bring their own kind of face, which is one more reason there are no
people in a plate.

## Picking

- Each job returns four images. Put the candidates on one numbered sheet per place and send Drew the sheets
  in one message with your pick first. If he says "you choose", choose, and say which.
- Pick for composition and the look: a clear subject at a clear scale, the empty space where it was asked for,
  nothing important at the very edge.
- **One image per shot.** A plate is never used for two shots. The three that were not picked are a free pool
  of variants for neighbouring shots and for the wall.
- Look at every pick at 800 px or more, and at its corners at full size. Midjourney printed a faint made-up
  stock-photo caption in a bottom corner of four picks in one film, whatever "no text" said, and a contact
  sheet does not show it. Frame such a corner out or pick another.
- Reject people who crept in, readable or half-readable lettering, a drawn border, a doubled object.

## Getting a pick into the project

Downloading is a separate yes: tell Drew which files, from which jobs, and that they land in his Downloads
folder. Then, for each pick, open its job page, use the page's own download button for that one image, and move
the file to `input/plates/<name>.png` in the project. Check each file by looking at it, not by its name: files
were once filed under the wrong prompt by their order in a batch. This step has not been run from this skill
yet; the first time, confirm with Drew where the files actually landed.

- A plate shown as it is: `tools/still.sh input/plates/<name>.png <name>` (to `public/img/`, 1080x1920), or
  `... <name> insert` for a picture in a post.
- Midjourney writes its job id into each image's metadata. A baked copy is clean; an original posted by itself
  is not until it is stripped.

## Putting her into a plate

On Higgsfield with the image model the footage stage uses (`references/footage.md`, Performer stills), the plate
first and her sheet second, both as image references, and an instruction of this shape:

> Add the woman in the second image, her character reference sheet, to the first image, exactly her: [her
> identity text]. She wears [her look, every garment that can come into frame]. She stands [where in the
> frame, how large, doing what], [her mood, on purpose]. Keep the place, the camera angle, the light, the
> colours and everything else in the first image exactly as it is. The second image is for her face and hair
> only: do not use its white tank top, its plain background or its several views. One star clip only. No text.

- She goes into the plate in the still, however small she is in the frame. A video model asked to bring her
  into an empty place drew a doll.
- A close-up in that setting is an edit of this wide still, not a new picture from the plate, or the room
  changes between the two.
- Then check the still like any other (one streak and one clip as on her sheet, adult face, hands, edges), and
  check the plate survived: an edit model invents details, so compare it with the original side by side.
- Fix a fault with a new edit or a new pick. Nothing is painted by hand.

## Moving pictures in volume (optional)

Midjourney can animate a picked image into a short loop with no prompt. Her films used it for volume, where
precision does not matter: dozens of small moving windows and feed cards. Anything with her in it, or anything
that has to do a particular thing on a particular beat, went to the video model instead. Here that means wall
tiles and feed pictures only, never her. It spends Fast time as well, so it is its own line in the cost and its
own yes. Bake a loop like any clip (`tools/bake.sh <name> --src <file> --wall`), and look at
what came back: three loops in one batch were once byte-for-byte copies of earlier ones under new names.

## What not to ask it for

- Her, or any person who has to be the same person twice.
- Readable text, logos, interface, captions, signage.
- A specific real product, vehicle or place that must be recognisable: asked for one real car, it drew a
  generic one four times out of four.
