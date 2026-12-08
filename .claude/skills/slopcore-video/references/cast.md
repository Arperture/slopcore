# The cast: who (or what) performs

Slopcore does not need a particular face. It needs an anchor: something steady the viewer can hold on to while
the scenery goes wrong around it. Pick the cast in the brief (decision 1), from the options below, by asking
what the song's "I" is. If the singer is the feed, the feed can sing through a person, a mascot or its own
interface. The choice changes the footage budget more than anything else.

**House rule (Drew, after Training Data): slopcore is written from the machine's side.** The "I" is always an
AI, a feed, a model, a bot or a mascot of one, never a regular human. There is no recurring human cast. A person
can appear only as the machine's material (a user it read, a face it averaged, a crowd it generated), made up
for that one video, unnamed in the cast list and never carried to the next. Claudia is the house avatar of AI:
reusable whenever an AI speaking for itself fits, but not in every video; choosing someone or something else is
normal.

Contents: the options · recurring cast (`assets/cast/`) · building a new avatar · non-human and no-performer
videos · voice

## The options

| Cast | Good for | Cost and effort | Example |
|---|---|---|---|
| **Claudia** (recurring) | an AI speaking for itself, calm and a little amused | lowest: references exist, two finished stills reusable | For You, Context Window |
| **A new avatar** built for this video | a different "I": a hype-bro AI founder, a tired customer-service bot, a prompt that became a person, a corporate mascot | one character-sheet round plus checks before footage | (next one) |
| **A creature or object** | the absurd: a sentient loading spinner, a six-fingered hand, a toaster with a ring light | like an avatar; lip-sync is less reliable on non-human mouths, test one clip first | |
| **An ensemble** | "everyone is doing it": a crowd of generated influencers, a chorus of chatbots | one lead built properly, the rest as guests (character swaps) or slop inserts | |
| **No performer** | the interface itself sings: terminal, chat window, feed, keynote slides, all drawn in code | cheapest in credits, most work in `Concept.tsx` | Oopsie (Zero Day) |

Recommend one in the brief, with the reason, and say what it costs in credits roughly. When in doubt between
Claudia and a new avatar: if the song's "I" is an AI being honest about itself, Claudia fits; if the "I" is a
different kind of character (a salesman bot, a mascot, a meme, a feed), build someone new, because forcing Claudia
into it blurs who she is.

## Recurring cast: `assets/cast/`

Each recurring performer has a folder in the skill: `assets/cast/<name>/` with reference images and a
`profile.md`. `scripts/new_project.sh <dest> <name> [<name>...]` copies the named folders into the project's
`assets/cast/`. Read the profile before writing any prompt for that performer; its identity block opens every
image and video prompt, word for word, because changing the wording changes the face.

A `profile.md` holds:

```
NAME / HANDLE     Claudia / @claudia            (HOST in src/shots.ts)
WHAT              what they are, in one line
ATTITUDE          how they sing to "you"
IDENTITY BLOCK    the paragraph that opens every prompt (fixed traits only, no setting)
SIGNATURES        the 2-3 details checked in every still (a streak, a clip, a mic...)
REFERENCES        which file is the sheet, the face, any reusable finished stills
VOICE             Suno vocal_gender and the delivery words for the style line; any saved Suno voice
CREDIT            the line for the post copy
NEVER             what would make them stop being them
```

Claudia's profile is in `assets/cast/claudia/profile.md`; how her own films direct her, and her fixed identity
text, are in `references/claudia.md`.

## Building a new avatar

Do this in stage 1 and 2: design in the brief, generate the sheet while Suno renders, show both at decision 2.
Footage cannot start before the look is approved, because every still and clip is generated from the sheet.

1. **Design on paper first** (in the brief's CAST slot). Fill a profile: name and handle, what they are, the
   attitude, 6 to 8 fixed visual traits. Make them readable at thumbnail size: one strong silhouette (hair
   shape, helmet, mascot head), one signature colour that is not either of the video's accent colours, one
   signature prop (Claudia has the orange streak, the star clip and the headset). A slopcore avatar can carry
   one deliberate uncanny trait as part of its design (a smile slightly too wide, a sixth finger it is proud of,
   skin with a plastic sheen), but only one, and written into the identity block so it is the same in every
   shot. Uncanny that changes from shot to shot is just inconsistency.
2. **Keep it original.** No resemblance to a real person (no "looks like" a celebrity, politician or creator),
   no one else's character, mascot or costume. Describe from scratch.
3. **Write the identity block**: one paragraph, fixed traits only, in the order face, hair, signatures, outfit.
   No setting, no pose, no lighting; those change per shot.
4. **Generate the sheet on Higgsfield.** Read the server's own guidance first: `get_preset_instructions` with
   `/character-sheet` if it is offered (its workflow beats a hand-written prompt); otherwise `generate_image` with
   `gpt_image_2_6`, 2K, high quality: a three-panel sheet (front close-up, three-quarter mid shot, full body head
   to feet) on a plain light-grey backdrop, plus a separate clean face close-up. Estimate the cost first and make
   two or three takes; pick the one whose face is clearest and whose signatures all show.
5. **Prove it holds.** Generate three test stills in very different settings from the brief's PERFORMER LOOKS,
   with the sheet and face as `image_references`. Read each image: are the signatures there, is it the same
   face? If it drifts, tighten the identity block (more specific nouns, fewer adjectives) rather than adding
   more references. These test stills are usually usable footage, so they are not wasted.
6. **Show Drew** the sheet and the three tests at decision 2, with the identity block, and one line on what to
   change if he wants changes. A changed look means regenerating the sheet, so settle it here.
7. **Save** to `assets/cast/<name>/` in the project: `sheet.jpg`, `face.jpg`, the approved tests, `profile.md`.
   If the avatar may recur and Higgsfield offers character training (Soul), mention it at delivery with its
   cost: it gives stronger consistency for a character used across many videos, and is not worth it for one.

At delivery (decision 5) ask whether the avatar joins the permanent cast. If yes, its folder is copied into the
skill's `assets/cast/` and the skill is re-saved, which only Drew can do from the skill card: say so plainly.

## Non-human and no-performer videos

- **Creatures and objects** can lip-sync if they have a face with a mouth, but the lip-sync model is trained on
  people: generate one window first and check its offset with `tools/lip_fetch.py` before batching. If it fails,
  the performer can "sing" through the interface instead (a speaker grille pulsing on `pulse(t)`, a caption
  bubble per line) and dance clips carry the performance.
- **No performer**: the lyric type, the interface and the slop inserts are the whole video. `kind: 'custom'`
  shots drawn by `Concept.tsx` replace the performer's shots, the lyric can go bigger, and the budget moves to
  slop inserts and slop-world clips. Set `HOST` to the interface's own handle (`@system`, `@your.feed`).
- **An ensemble**: build the lead as an avatar; make the rest with character swaps on finished dance clips
  (`references/footage.md`, Guests) or as stills in the slop inserts.

## Voice

The singer's voice is part of the identity. Put it in the profile: `vocal_gender` for Suno and three or four
delivery words for the style line ("deadpan talk-sung verses, sugary chorus"). If the Suno connector lists saved
voices or characters (`voices-list`, `characters-list`), and the performer will recur, offer to save the chosen
take's voice so the next song sounds like the same singer; check the tool's own description for how, and quote
any cost. A performer with no human voice (a robot, a feed) can use a vocoded or processed voice in the style
line: say so in the brief's SOUND slot.
