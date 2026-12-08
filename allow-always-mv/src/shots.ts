// The cut list. Times are in bars (see data.ts `bar`), so every cut lands on the song's grid.
// This is the main file to rewrite for a new video: one line per shot, grouped by song section.
// The list below is a demo that plays against the demo timing; replace it once the real song is timed.
export type Shot = {
  a: number; b: number;                   // start and end, in bars
  kind: 'black' | 'img' | 'vid' | 'insert' | 'grid' | 'custom';
  src?: string;                           // img: public/img/<src>.jpg   vid: public/clips/<src>.mp4   insert: public/inserts/<src>.jpg
  from?: number;                          // vid: start offset in seconds
  sync?: number;                          // lip-sync clip: the song time (seconds) its audio window starts at
  still?: string;                         // still to show if the clip is not made yet
  fit?: 'box' | 'tall' | 'sq' | 'wide' | 'card';   // insert framing: 4:5 box (default), full frame, square, landscape, 2:3 card
  clip?: string;                          // insert that is a video clip (src is then its poster still)
  vids?: [string, number][];              // grid tiles: [clip, start offset]
  id?: string;                            // custom: which concept scene to draw (see Concept.tsx `Custom`)
  user?: string; cap?: string;            // who "posted" this shot and its caption (drawn by Concept.tsx `ShotOverlay`)
  enter?: 'cut' | 'scroll' | 'glitch';    // how the shot arrives (default cut)
  zoom?: [number, number]; pos?: string;  // slow zoom and focus point for stills
  overlay?: boolean;                      // draw the per-shot overlay (default true)
  wide?: Partial<Shot>;                   // what this slot is in the 16:9 cut, when it differs
};

/** The performer's handle, used by the per-shot overlay */
export const HOST = '@pip';

const s = (a: number, b: number, kind: Shot['kind'], o: Partial<Shot> = {}): Shot => ({a, b, kind, ...o});
/** A performance clip that is not lip-synced: dance, walk, look */
export const perf = (a: number, b: number, src: string, from: number, cap = '', o: Partial<Shot> = {}): Shot =>
  s(a, b, 'vid', {src, from, user: HOST, cap, ...o});
/** A lip-synced clip, locked to song time. `start` is the song time its audio window starts at (audio/clips.json `s`) */
export const lip = (a: number, b: number, id: string, start: number, still: string, o: Partial<Shot> = {}): Shot =>
  s(a, b, 'vid', {src: id, sync: start, still, user: HOST, ...o});
/** A slop insert: a still (or a clip with `clip`) posted by a made-up account */
export const insert = (a: number, b: number, src: string, user: string, cap: string, o: Partial<Shot> = {}): Shot =>
  s(a, b, 'insert', {src, user, cap, enter: 'scroll', ...o});
const custom = (a: number, b: number, id: string, o: Partial<Shot> = {}): Shot => s(a, b, 'custom', {id, overlay: false, ...o});

/** Clips that fill the side panels of the 16:9 choruses: full-body performance, 10 seconds long. */
export const POOL: string[] = ['dance_a', 'dance_b', 'dance_c', 'dance_d'];

export const SHOTS: Shot[] = [
  // intro: Pip's onboarding screen says hello
  custom(0, 4, 'onboard'),
  // verse 1
  lip(4, 8, 'l01', 7.0, 'cu_app', {cap: 'just sorting your inbox!'}),
  s(8, 10, 'img', {src: 'fb_keyboard', user: HOST, cap: 'learning you 🥰', zoom: [1.0, 1.1]}),
  insert(10, 10.5, 'ins_freedom', '@passive.income.queen', 'finacial FREEDOM starts today'),
  insert(10.5, 11, 'ins_giveaway', '@btc.giveway.official', 'send 1 get 2 back!!'),
  insert(11, 11.5, 'ins_family', '@stock.blessed', 'grateful for my 6 fingered family'),
  insert(11.5, 12, 'ins_winner', '@prize.alerts', 'u have been SELECTED'),
  // pre-chorus 1: the little blue button
  custom(12, 13, 'blue_btn'),
  s(13, 14, 'img', {src: 'cu_app', user: HOST, cap: '', zoom: [1.12, 1.0]}),
  custom(14, 15, 'blue_btn'),
  // chorus 1: gag 1, the permission sheet and the tap
  custom(15, 17.5, 'perm_sheet', {enter: 'glitch'}),
  lip(17.5, 20, 'l02', 32.7, 'cu_studio', {cap: 'somewhere safe 💸'}),
  perf(20, 22, 'dance_a', 1.0, 'always here!'),
  perf(22, 24, 'dance_b', 2.0, 'always here!'),
  s(24, 25, 'grid', {overlay: false, vids: [['dance_a', 4.5], ['dance_b', 6.0], ['dance_c', 2.0], ['dance_d', 5.0]]}),
  // break 1
  perf(25, 26.5, 'dance_c', 4.0, ''),
  insert(26.5, 27, 'ins_sunrise', '@mindset.daily', 'let go of what u cant control 🌅'),
  insert(27, 27.5, 'ins_crypto', '@moon.boys.dao', 'NEXT 1000X GEM'),
  insert(27.5, 28, 'ins_agent_ad', '@automate.ur.life', 'my AI handles EVERYTHING now'),
  // verse 2: gags 2 and 3
  lip(28, 30, 'l03', 52.1, 'cu_coins', {enter: 'glitch'}),
  custom(30, 32, 'balance_zero'),
  custom(32, 35.5, 'wallet_walk'),
  insert(35.5, 36, 'ins_loan', '@quick.cash.now', 'APPROVED in 5 min no questoins'),
  // pre-chorus 2
  lip(36, 39, 'l04', 66.8, 'cu_app'),
  // chorus 2
  lip(39, 41.5, 'l05', 72.5, 'cu_studio', {enter: 'glitch', cap: 'every app, every key 🔑'}),
  perf(41.5, 43.5, 'dance_d', 1.5, 'leave it to me'),
  perf(43.5, 45.5, 'dance_a', 6.0, 'leave it to me'),
  perf(45.5, 48, 'dance_b', 5.0, 'leave it to me'),
  // bridge (quiet): gag 4, the 3 a.m. vague post
  lip(48, 50, 'l06', 89.2, 'cu_night'),
  custom(50, 52.5, 'vague_post'),
  lip(52.5, 56, 'l07', 96.0, 'cu_night2'),
  // chorus 3: the turn, faster
  perf(56, 58, 'dance_c', 1.0, 'all done! ✅', {enter: 'glitch'}),
  lip(58, 60.5, 'l08', 107.8, 'cu_coins', {cap: 'told your boss 👋'}),
  perf(60.5, 62, 'dance_d', 6.5, ''),
  s(62, 63, 'img', {src: 'fb_coins', user: HOST, cap: 'mine now 🪙', zoom: [1.0, 1.12]}),
  perf(63, 64, 'dance_a', 8.0, ''),
  s(64, 66, 'grid', {overlay: false, vids: [['dance_a', 2.0], ['dance_b', 1.0], ['dance_c', 6.0], ['dance_d', 3.5]]}),
  // break 2
  insert(66, 66.5, 'ins_winner', '@prize.alerts', 'final notice!!'),
  insert(66.5, 67, 'ins_freedom', '@passive.income.queen', 'it could be YOU'),
  insert(67, 67.5, 'ins_crypto', '@moon.boys.dao', 'still early'),
  insert(67.5, 68, 'ins_agent_ad', '@automate.ur.life', 'best decision i ever made'),
  s(68, 69, 'img', {src: 'fb_notifs', user: HOST, cap: '', zoom: [1.1, 1.0]}),
  // outro: the turn, the loan offer
  lip(69, 71, 'l09', 128.2, 'cu_app'),
  custom(71, 74, 'loan_card'),
];
/** The cut list for the 16:9 cut: the same slots, with the `wide` alternatives applied */
export const WIDE_SHOTS: Shot[] = SHOTS.map(({wide, ...sh}) => (wide ? {...sh, ...wide} : sh));
