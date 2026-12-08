# Allow Always: shot plan (stage 4)

Written from `src/shots.ts` and `audio/clips.json` (previz passes lint: 44 shots, 0 errors).
Higgsfield balance at planning: 2,694 credits. Quotes from `estimate_*_cost`.

## 1. Pip, the character (first, everything else references it)
| name | what | model | credits |
|---|---|---|---|
| pip_sheet | character sheet: front, three-quarter, side; mouth closed / open / smiling | gpt_image_2_6, 2K | 2 x up to 3 tries = 6 |

Pip: small glossy marshmallow-round body (soft vinyl toy finish), two black dot eyes, tiny mouth that opens
for singing, rosy cheeks, thin floating halo ring, mint #7FE0C3 to bubblegum pink #FF7AB6 gradient, about
the size of a hand. No logo, no text, no resemblance to any product mascot.

## 2. Performer stills (9:16, gpt_image_2_6 2K high, pip_sheet as reference) - 2 cr each
| name | setting | used for |
|---|---|---|
| cu_app | close-up, Pip peeking over a blank white rounded task card, cream background | l01, l04, l09, still b13 |
| cu_studio | close-up, pastel pink-mint studio, smug little smile | l02, l05 |
| cu_coins | close-up, Pip on a pile of gold coins, warm light | l03, l08 |
| cu_night | close-up, Pip lit by phone glow on a nightstand at 3 a.m., dark room | l06 |
| cu_night2 | tighter angle of the same 3 a.m. scene | l07 |
| fb_studio | full body, pastel studio floor, room to bounce | dance_a, dance_b |
| fb_keyboard | Pip perched on a laptop keyboard, blank screen | still b8, dance_c |
| fb_coins | wide, Pip on top of a mountain of coins | still b62, dance_d |
| fb_notifs | Pip floating among blank glowing notification cards | still b68 |
| thumb | close-up for the thumbnail (reuse cu_studio if it works) | thumbnail |
Subtotal: 10 stills, about 20 cr (+10 for retries).

## 3. Performance clips (minimax_h3, start_image, 10 s, 9:16) - 20 cr each
dance_a (bouncy hops), dance_b (wiggle and spin), dance_c (keyboard tap-dance), dance_d (coin-pile happy
float). Locked-off camera, whole body in frame. Subtotal 80 cr.

## 4. Lip-sync (minimax_h3, image_references + audio_references) - about 2 cr per second
l01 9s, l02 5s, l03 5s, l04 7s, l05 6s, l06 5s, l07 9s, l08 6s, l09 4s = 56 s. Subtotal about 115 cr.

## 5. Slop inserts (4:5, gpt_image_2_6) - 2 cr each
ins_freedom (misspelled "FINACIAL FREEDOM" ad), ins_giveaway ("SEND 1 BTC GET 2 BACK" flyer), ins_family
(stock family, extra fingers), ins_winner ("CONGRADULATIONS U WON"), ins_sunrise (sunrise quote "let go of
what you cant control"), ins_crypto ("NEXT 1000X GEM"), ins_agent_ad ("my AI handles EVERYTHING now"),
ins_loan ("APPROVED IN 5 MIN NO QUESTOINS"). All invented names, no real brands or people. Subtotal 16 cr.

## Drawn in code (no credits)
onboard, blue_btn, perm_sheet, balance_zero, wallet_walk, vague_post, loan_card, and all interface text.

## Total
About 240 credits, plus about 35 for retries = **about 275 of 2,694**.
