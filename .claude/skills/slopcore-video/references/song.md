# Stage 2: the song and its timing

Uses the Suno connector. Load the tool schemas with ToolSearch before the first call
(`mcp__Suno__audio-create`, `audio-wait`, `audio-listen`, `audio-listen-wait`, `audio-lyrics-alignment`,
`audio-analysis`, `audio-download`, `audio-stems-create`, `audio-stems-retrieve`, `account-usage`).

The lessons behind this page come from Claudia's own films (`references/claudia.md`, The song). The one that
cost them a whole film: the song is picked by a person's ear, never from a description.

## Generate

Call `audio-create` once; it returns two takes.

- `lyrics`: the approved lyric with its section tags and blank lines, unchanged.
- `style`: from the brief's SOUND slot, as a comma list: genre, tempo, how the verses and the chorus are
  delivered, the instruments, the mood. The one used for For You: "glitchy electroclash, hyperpop-leaning
  dance-pop, 126 BPM, deadpan talk-sung female verses, sugary sung chorus with stacked harmonies, notification
  pings and UI clicks as percussion, rubbery synth bass, chopped vocal stutters, half-time breakdown before the
  bridge, dry close spoken intro and outro, punchy and bright". Sounds from the interface (pings, clicks, modem
  noise) in the style line tie the song to the concept. Suno's pull is toward stock music, and pleasant
  adjectives ("polished", "catchy", "uplifting pop") take it there. Name a concrete, slightly odd pairing, a
  record that does not exist, and give this video a sound the last one did not have.
- `negative_style`: what would ruin it. For You used: "male vocals, guitar solo, trap, rap, acoustic, ballad,
  long instrumental intro, heavy autotune warble".
- Delivery notes can also go in the section tags of the lyric: `[Intro, spoken, dry, deadpan]`,
  `[Verse 3, half-time, quiet]`. A tag that also says how long its section is and what plays in it ("8 bars,
  drums drop out") keeps the song's shape from drifting. For a sung hook, "one syllable per note, never rushed".
  Tags go in square brackets on their own lines; anything in parentheses gets sung.
- `vocal_gender` and the delivery words: from the performer's `profile.md` (VOICE). Claudia is female, deadpan
  verses, sugary chorus. A new avatar's voice is set in its profile at decision 1; a non-human performer can ask
  for a vocoded, robotic or pitched voice in the style line. A video with no performer still has a singer: pick
  the voice that fits whoever the lyric's "I" is. If the connector offers saved voices or characters and the
  performer has one, use it (`references/cast.md`, Voice).
- Model: the newest the connector lists (`account-usage` shows the labels this plan may send); tell Drew which
  one. Claudia's films' director prefers `v6-wild` with Max Mode for staying out of stock music. Max Mode costs a
  multiple of the credits, so it is his call: offer it, do not switch it on.
- **Never pass `duration`.** It does not target a length, it cuts the song off there. Two takes were lost to this.
  Control length with the lyric.

Then `audio-wait` until both are complete.

Before sending them on, check the words. A lyric field over about 3,000 characters is rushed or cut short
without warning, and a hook line too long for its slot gets syllables crushed to nothing (`brief.md` has the
line lengths that fit).

## Let Drew pick (decision 2)

You cannot hear them, and a description is not a listen. On FABLE, her tenth film, the production chose a take
from word checks and a listening model's written description; the director then called it the worst of all
fourteen takes (the mix drifted off key and collapsed in its second half, which no description had mentioned),
and every shot of her singing was paid for twice. So the pick is Drew's, by ear, before anything is generated
to the song. What follows gives him notes to listen with; it does not choose.

`audio-listen` takes the take's id and a `question` and has a listening model answer it
(`audio-listen-wait` collects the answer). Ask both takes the same question, built from the brief: how the
verses and chorus are delivered, whether the sections that matter happen as written (the quiet verse, the spoken
bridge, the last line), whether any lyric is skipped, repeated or garbled, and any flaws (harshness, glitches,
an abrupt ending); ask it to end with a JSON block of bpm, key, all_lyrics_sung and flaws. Treat the answer as
a second-hand description, and say that it is one. For a harder check, run `audio-lyrics-alignment` on both: a
take that dropped a section shows up as missing lines. Give him the two Suno links,
a two-line comparison, and what you can vouch for ("B sings every line and runs 3:01; A skips the bridge"),
labelled as checks of the words, not of how it sounds. Ask: "Which take, after a listen? Or what's wrong: name
the line." Do not go on until he names one. If neither is right, another round costs a few credits and a wrong
song costs every clip of her: change the style or ease only the lines both takes stumbled on, and generate
again. In the same message ask for the OK to spend the download credit on the take he picks, and 10 more
credits on its stems (below).

A take longer than about 3:00 still works, but the vertical cut will need a shortened Shorts version; say so now.

## Download

`audio-download` first answers `requires_credit`. After his yes, call it again with `confirm: true`. It returns
a download address that expires, so fetch at once:

```bash
tools/song.sh "<address>"
```

That keeps the original as `input/song.wav` and writes `public/song.wav` (44.1 kHz), which the video plays.

## Stems

A model given her voice alone lip-syncs to it far better than one given the whole mix, and with her voice alone
each window can be checked before it is paid for. So split the take that was just downloaded, that exact one:

1. `audio-stems-create` with the song's id and `mode: "two"` (vocals and instrumental; 10 credits, agreed at
   decision 2). Poll `audio-stems-retrieve` until it is no longer pending. It returns two takes of each stem;
   use the first of each.
2. Download the vocals stem and the instrumental stem the same way as the song, then:

   ```bash
   python3 tools/stems.py "<vocals address or file>" "<instrumental address or file>"
   ```

It writes `audio/vocals.wav` and `audio/inst.wav` and checks each against `public/song.wav`: a stem of this
take sits at zero lag and is audibly part of the mix. If it prints NOT THIS TAKE, stop: stems of another take
have the same title and nearly the same length (the films once matched one by length and shot to the wrong
song). From here `tools/lip_cut.py` cuts lip-sync windows from her voice, and a window with `"src": "inst"`
gets the music without her, for a dance that has to land on the beat (`footage.md`).

If Drew declines the stems, everything still works from the mix, the way the first videos were made; say that
the windows then cannot be checked before spending.

## Timing

Call both of these for the chosen take. The first call usually answers `status: "processing"`: call again until
it is complete.

- `audio-lyrics-alignment`: every piece of every word with its start time.
- `audio-analysis`: beats with their position in the bar, tempo, key, sections.

Then, in the project folder:

```bash
python3 tools/build_timing.py --title "Title" --suno-id <audio id>
```

With no `--sections` it lists the lyric's stanzas (it finds the two Suno results in this session's log by the
song id, so there is nothing to copy by hand; if it cannot, save each result to a file and pass `--align` and
`--analysis`). Name the stanzas and run it again:

```bash
python3 tools/build_timing.py --title "Title" --suno-id <audio id> \
  --sections intro,v1,pre1,ch1,v2,pre2,ch2,v3,bridge,ch3,outro --add break1@b29,break2@b58
```

- One name per stanza, in order. Repeat a name to merge neighbouring stanzas into one section. The names are
  yours (`bridge`, `br`, `drop`): the edit refers to sections by exactly these names, and a misspelled one is
  reported by the lint or stops the render.
- Names starting `ch` are choruses: bigger lyric, beat pulse, white hit on the downbeat, thirds in the 16:9 cut.
- `--add name@bN` (bar number) or `name@seconds` marks a stretch with no lyric: an instrumental break, the outro.
  Find them by looking for gaps between a stanza's last line and the next stanza in the printed table.

It writes `data/timing.json` and prints the table you will work from for the rest of the project: every section
with its bars, every line with its index, start and end time and bar. Print it again at any time, in any later
session, with `python3 tools/table.py` (`--words` adds every word's index and time; `tools/table.py 12 13`
shows just those lines).

Read its warnings:

- **Bars of unusual length**: tempo change or a beat-detection slip. Cuts in that region may look late; check
  with stills against the lyric there.
- **Not 4/4**: the beat pulse assumes four beats to a bar. Tell Drew; the engine needs a small change.
- **Low-confidence words**: those lines' word timings may be off. They still work; do not hang a precise gag on
  them.
- **The first word after a pause** is where word timing is weakest: recognisers place it early, in the films'
  records by up to two seconds. Lyrics on screen tolerate that; a gag fired on such a word, or a lip-sync
  window opened on it, does not. For those, trust her voice: `tools/lip_cut.py` prints where her first sound
  really falls in a window.
- **The tempo is a map, not a number.** Suno takes speed up a little as they go, and a tracker can lock onto
  two-thirds or four-thirds of the real tempo. The bar grid here comes from the beat analysis, so cuts follow
  the drift; if the tempo it reports does not fit the genre or the style you asked for, say so before building
  on it.
- A sung line that is missing from the table was not sung (Suno skipped it) or was merged. Compare the line
  count with the lyric before going on.

Commit `data/timing.json` now. If the song is ever replaced, re-run both steps: because the edit is written in
bars and line indexes, most of it survives a re-time; check the cut list against the new section bars.
