# Training Data — shot plan (decision 3)

No performer. Everything readable (cards, captions, likes, replies, toasts, names) is drawn in code.
Dana is fictional (option A). Balance at planning: 2,897 Higgsfield credits.

Prices quoted with Higgsfield's estimator on 2026-12-07:
- gpt_image_2_6, 9:16, 2K high: 2 credits / image. Default quality: 0.75.
- minimax_h3 image-to-video, 6 s, 9:16: 12 credits / clip. (Seedance 2.5 720p was 42; not worth it for lo-fi "live photos".)

## 1. Dana reference (consistency anchor) — ~4 credits
Fictional woman, early 20s in 2009: wavy shoulder-length chestnut hair with a heavy side fringe, round face,
gap in her front teeth, small silver hoop in one ear, oversized mint-green hoodie. Two takes of a face + half-body
sheet; pick one; used as image reference for every still she is in.

## 2. Memory stills (9:16, 3 takes each, keep 1) — 17 slots, ~102 credits at 2K high
Look: early-2010s phone camera: flash, soft focus, blown highlights, slight JPEG blockiness, date stamp NOT drawn
(added in code). Slop ladder by section.

| Slot | Section | What | Wrongness |
|---|---|---|---|
| sandwich_2011 | v1 | a towering deli sandwich on a diner plate, flash | none |
| dorm_2010 | v1 | Dana in a messy dorm room, posters blank | none |
| concert_2012 | v1 | blurry crowd, stage lights, Dana's raised arm | none |
| sunset_2014 | v1 | sunset over a parking lot | none |
| rain_2015 | v1, bridge | rainy window at night, Dana's reflection | none (the one honest photo, held in the bridge) |
| beach_2009 | v2 | Dana's blurry selfie, thumbs up, red-eye; half a person cut by the right edge | none |
| beach_inpaint | v2 | the same, the edge person "painted back in": too smiley, wearing Dana's sunglasses | one obvious |
| beach_r1 ⭐ | ch1 | the beach selfie regenerated: seven-finger peace sign | signature / thumbnail |
| sandwich_r1 | ch1 | the sandwich with an extra layer of sandwich inside it | |
| sunset_r1 | ch1 | the sunset, two suns | |
| crush_r1 | ch1 | a boy at a party seen from behind, his ear is on backwards | |
| birthday_r1 | ch1 | Dana's 21st, cake says "HAPY 21 BIRTHDY" | |
| birthday_r2 | ch2 | same party; a stranger's golden retriever wearing her party hat at the head of the table | merging |
| face_avg | ch2 | Dana's face averaged with strangers: smooth, symmetrical, too many teeth | merging |
| sunset_r2 | ch2 | sunset with three suns and a parking lot that tiles forever | merging |
| crush_r2 | ch2 | the crush now has Dana's hoodie and Dana's face | merging |
| beach_r2 | ch2 | beach with three moons at noon, sand made of other people's towels | merging |

beach_cropped is made in code from beach_2009 (free).

## 3. Strangers' posts (4:5 inserts, 3 takes each) — 8 slots, ~18 credits
ins_sand_a..d: four different strangers' photos of the *same* sandwich, all captioned "life changing lol" (end of ch1).
ins_beach_a..d: four strangers' beach selfies, all seven-finger peace signs, "summer 09 ✌️" (ch3).

## 4. Wall tiles for the last chorus — 40 tiles, ~30 credits
Generic memories at 0.75 each (sandwiches, sunsets, beach selfies, birthday cakes, concert arms, rainy windows),
getting blander; the zoom-out shows Dana's timeline as one tile among them.

## 5. Live photos (6 s, minimax_h3) — 4 clips, ~48 credits (+24 reserve for 2 retakes)
- beach_live (ch1): beach_r1 comes alive, the seven-finger hand waves, waves roll in
- candle_live (ch2): birthday candles blown out, then relight themselves one by one
- sandwich_live (16:9 side panels): the sandwich layers keep stacking upward
- waves_live (16:9 side panels): the beach waves roll backwards

## Total
About **225 credits** of 2,897 (stills at 2K high; dropping them to default quality saves ~60).
Nothing of Drew's own is used (option A).
