# Likely AI: shot plan (stage 4)

Written from `src/shots.ts` and `audio/clips.json` (previz lint: 49 shots, 0 errors, 28 media to make).
Higgsfield balance at planning: 531 credits. Quotes from `estimate_*_cost` on 2026-12-12:
nano_banana_3 still 0.75 cr at 2K, 0.5 at 1K (Drew's pick for every still, the storyboard and the character sheet); minimax_h3 video 2 cr per second (10 s = 20, 8 s = 16).

Her look (approved): glossy electric-violet satin bomber jacket with a high collar, black fitted turtleneck,
slim black trousers, black ankle boots, thin headset mic. Identity text from references/claudia.md, word for word.
Post-label shots are graded toward grey in code (no extra footage).

## 0. Character sheet and storyboard (nano_banana_3)
- char_sheet_violet (16:9, 2K): her in the violet look, full figure front / three-quarter / back, plus a face row,
  from her official face-sheet and reference-sheet. Every later still uses it as the wardrobe reference.
  0.75 cr, up to 4 tries = 3 cr.
- Storyboard: one 9:16 1K frame per performer shot setting and key beat in the cut list (about 22 frames),
  laid out as a contact sheet for you to check before the final stills. 0.5 cr each = about 11 cr.

## 1. Performer stills (9:16, nano_banana_3 2K, face sheet + violet character sheet as references) - 0.75 cr each
| name | setting | used for |
|---|---|---|
| cu_profile | head-and-shoulders portrait like an artist profile photo, soft violet backdrop | l01, l15, still b26, thumbnail |
| cu_stage | close-up on the recap stage between two giant blank glossy violet and lime cards | l02, l05, l14 |
| cu_arena | close-up in a single spotlight, dark empty arena behind | l04, l09 |
| cu_drawer | close-up in a narrow grey archive room, shelves of blank greyed record sleeves, one bare bulb | l07, l11, still b59 |
| cu_phone | close-up lit only by phone glow, dark bedroom at 3 a.m. | l12 |
| fb_stage_a | full body, recap stage, room to dance | dance_a |
| fb_stage_b | full body, recap stage from another angle, cards behind | dance_b |
| fb_arena | full body alone on the arena stage in the spotlight | dance_c |
| fb_drawer | full body walking between the grey archive shelves | walk_drawer |
| md_phone | medium shot sitting on a dark bed, phone glow, earbuds | phone_sway |
Subtotal: 10 stills, 7.5 cr (+5 for retries). Close-ups made as edits of the matching wide still where one exists.

## 2. Performance clips (minimax_h3, image start, 10 s, 9:16) - 20 cr each
dance_a (filter-house groove: shoulder bounces, hand rolls), dance_b (disco: point-and-hip, a spin),
dance_c (arena: slow confident strut and pose), walk_drawer (walks the shelves, trails a hand along the sleeves),
phone_sway (sways to the music on the bed, glances at the phone). Locked-off camera, whole body in frame.
Subtotal 100 cr.

## 3. Lip-sync (minimax_h3, still + face sheet as image refs, her voice alone as audio ref) - 2 cr per second
l01 6s, l02 7s, l04 7s, l05 7s, l07 8s, l09 8s, l11 9s, l12 9s, l14 9s, l15 7s = 77 s. Subtotal about 154 cr.
All 10 windows pass tools/lip_cut.py (first sound 0.5 to 1.2 s in, no notes).

## 4. Slop inserts (4:5, nano_banana_3 2K) - 0.75 cr each
ins_lofi ("LOFI BEATZ TO STUDDY TOO" cover), ins_rain ("RAIN SOUNDS 10 HOURS"), ins_band (cursed band photo,
extra fingers), ins_piano ("AMBIENT PIANO FOR PRODUCTIVITY VOL. 47"), ins_human ("100% HUMAN MADE" sticker on
obviously generated art), ins_ambient (faceless productivity playlist), ins_bio (fake artist bio card),
ins_moons (night rain with three moons). Invented names only. Subtotal 6 cr.

## Drawn in code (no credits)
recap_reveal, stats, label_stamp, mixes, ban_reply, hidden_list, search, now_playing, and all interface text.

## Total
Images about 33 cr (sheet, storyboard, stills, inserts with retries) + video about 254 cr + about 60 for video retries
= **about 345 of 531**.
Her own films used about twice the generated seconds they kept; this budget covers retries for roughly a
quarter of the clips, not a full second pass. A top-up of about 200 credits would restore that margin.
