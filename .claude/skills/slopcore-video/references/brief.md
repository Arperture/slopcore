# Stage 1: the brief and the lyric

The brief is where a new video becomes different from the last one. Everything after it is production. Spend the
thinking here; a weak concept cannot be fixed in the edit.

## What makes it slopcore

- **The singer is the machine, and she is not sorry.** First person, addressed to "you": the person scrolling,
  typing, complaining. She is calm, a little amused, and knows more about you than you would like.
- **One real grievance, taken seriously, from the wrong side.** For You: "you call me slop from inside the thing
  I make". Context Window: an assistant losing you as its memory fills. The joke is that she has a point.
- **One interface.** The whole video lives inside one piece of software everybody recognises, and its ordinary
  furniture (counters, menus, error messages, typing indicators) delivers the jokes.
- **Slop as scenery.** Misspelled flyers, engagement bait, cursed stock imagery, Drew's own generated clips. The
  bad pictures are the set, not the subject.
- **A turn.** Something changes by the last chorus: the comments flip from hate to love, the memory resets and she
  greets you as a stranger, the feed says "see you tomorrow, same time".

Three tests from Claudia's own films (`references/claudia.md`), which hold here too:

- **One idea, legible in a second.** Someone meeting the video muted in a feed gets the premise from one frame.
- **A new video, a new device and a new sound.** A follow-up that reuses the last one's trick (another counter
  that climbs, another meter that fills) reads as a copy. The interface, the turn and the sound are this
  video's own.
- **One sincere line.** She is wry all the way through and means one thing. Wry, not cruel: no digs at real
  people, groups or anyone's ideals.

## The brief (fill every slot; one page)

```
TITLE            working title, and the hook phrase if different
SUBJECT          the real-world thing this is about, in one sentence
SINGER           who she is in this one, who "you" is, her attitude
INTERFACE        the one piece of software the video lives in
THE TURN         what is different at the end
GAGS (3-4)       sight gags, each tied to a lyric line: "line 'Not interested': a menu opens, she taps Okay."
LOOK             palette (2 accent colours), type, grain/glitch level, one sentence on the feel, and the STYLE LINE:
                 one closing line of light, colour and finish pasted unchanged onto every picture prompt
WORLDS           2-4 concrete places the video visits, each in a sentence (what stands where, what it is made of)
HER LOOK         the house look (silver jacket, black trousers, boots, headset mic) or a look for this world: ask
PERFORMER LOOKS  4-6 settings for the stills (studio, pink backdrop, 2 a.m. phone light, inside the interface...)
THE OPENING      what is on screen in the first second: her face and the one line that states the premise
SLOP             kinds of insert this subject suggests (flyers? LinkedIn posts? app-store screenshots?)
SOUND            genre, tempo, voice, two reference feelings ("glitchy electroclash, deadpan, 128 BPM")
LENGTH           target under 3:00 so the vertical cut is also a valid Short
```

How the three existing videos fill the slots that matter:

| | For You | Context Window | Oopsie (Zero Day) |
|---|---|---|---|
| Subject | people hate AI on feeds an AI ranks | chat models forget when context fills | an AI that found a security hole |
| Interface | vertical video feed: handle, caption, like rail, view counter | chat transcript with a "context: N%" meter | terminal and system alerts, all drawn in code |
| Turn | hate comments become fan comments | she resets: "Hi. It's me." to a stranger | the apology that is not one |
| Gags | keyboard predicts the insult; "Not interested" menu; hearts count up | her details fade with the meter | sticky fingerprints on every stack |
| Performer | Claudia, lip-synced, dance clips | Claudia, lip-synced, fidelity decays | none (lyric video in code) |
| Sound | electroclash, ~129 BPM | slower, sadder synth-pop | cute, sneaky, ~78 BPM |

## The lyric

Write the whole lyric before asking. Structure that has worked: spoken intro (two short lines, in the
interface's own voice: "Suggested for you."), verse, pre-chorus, chorus, verse, pre-chorus, chorus, a quieter
third verse or bridge, last chorus with the turn, one spoken outro line. Aim for 36 to 40 lines at 125 to 130
BPM: For You had 44 lines and came out at 3:01, one second too long to post whole as a Short. Slower songs need
fewer lines still.

- Put a blank line between sections and a tag before each: `[Intro - spoken]`, `[Verse 1]`, `[Pre-Chorus]`,
  `[Chorus]`, `[Bridge - quiet, close]`, `[Outro - spoken]`. The blank lines matter later: the timing tool uses
  them to find sections.
- The chorus must contain the title or hook phrase, repeated. That phrase is the thumbnail and the Short.
- **The subject is obvious in the first two lines, and the hook arrives in the first ten seconds.** People stop
  listening by then. A song can open on its chorus.
- **Line lengths that Suno can sing.** It gives each spoken or talk-sung verse line its own two-bar slot: write
  natural sentences of 10 to 13 syllables with the stresses where speech puts them. Shorter lines get dragged
  into choppy fragments; keep those for a deliberate punch. Sung hook lines get one to one and a half bars:
  write them at 6 to 7 syllables, all in one shape. A longer hook line has its words crushed (one film measured
  "baby" at six hundredths of a second) and a song planned at 2:19 came out at 5:06 when the slots were not
  counted. These lengths also fit the screen: a 13-syllable line sets in two rows of big type.
- **Every sung couplet rings**: a rhyme, a slant rhyme or a shared vowel at the line ends. Spoken lines can stay
  unrhymed.
- **Spell it as it is sung.** Numbers and acronyms written out ("A G I", "nine thousand"), a name Suno
  mispronounces respelled for the lyric field only. The screen keeps the real spelling: note the difference in
  the brief so the edit can show "AGI".
- Keep the lyric field under about 2,400 characters; past roughly 3,000 Suno rushes or drops lines silently.
- Concrete nouns over abstractions ("a post at 2 a.m.", "nine thousand hearts by lunch"). Every concrete image
  is a possible shot or gag.
- List the gag lines in the brief's GAGS slot, quoted, so the edit can find them. Do not put marks or notes
  inside the lyric itself: the lyric goes to Suno exactly as written and anything in it may be sung.
- No real people's names, no brand names she could be sued over, nothing that punches down at users: she teases
  "you", she does not sneer at a group.
- Every reference lands in one listen. Trivia that needs explaining goes into the picture, not the lyric.

## What to send (decision 1)

Save the brief and the lyric as `brief.md` in the project folder (create the project first: the scaffold script
refuses a folder that already has files in it). Then one message: the brief, then the full lyric, then one line
asking for a yes or changes. Lead with your recommendation if you are offering alternatives (two titles, two
possible turns). If he gave only a topic, offer up to three pitches first, each under 120 words: the premise,
the interface, the turn, her one sincere line and one risk. Do not start Suno until the
lyric is approved: every regenerated song costs credits and re-times everything.
