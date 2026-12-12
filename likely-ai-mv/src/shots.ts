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
export const HOST = '@claudia';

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
/** A scene drawn entirely by Concept.tsx `Custom` */
const custom = (a: number, b: number, id: string, o: Partial<Shot> = {}): Shot => s(a, b, 'custom', {id, overlay: false, ...o});

/** Clips that fill the side panels of the 16:9 choruses: full-body performance, 10 seconds long.
 *  A side panel holds one clip for two bars (about 4 s at 120 BPM, 6 s at 80), starting somewhere inside it. */
export const POOL: string[] = ['dance_a', 'dance_b', 'dance_c', 'walk_drawer'];

// Likely AI. Bars from data/timing.json (121 BPM, one bar = 1.983 s). Gags are drawn in Concept.tsx:
// recap_reveal (gag 1), label_stamp (gag 2), mixes (gag 3), ban_reply (gag 4), search (the turn).
export const SHOTS: Shot[] = [
  // intro: the year-end recap reveals its Top Artist, and it is her
  custom(-0.5, 5.5, 'recap_reveal'),
  lip(5.5, 6.25, 'l01', 11.109, 'cu_profile', {cap: 'your #1 this year 💜'}),
  // l01 keeps mouthing in the silence after "Hi.", so hold her profile still until the verse
  s(6.25, 8, 'img', {src: 'cu_profile', zoom: [1.04, 1.12], user: HOST, cap: 'your #1 this year 💜'}),
  // verse 1: a year together
  lip(8, 10.75, 'l02', 15.45, 'cu_stage', {cap: '41,206 minutes'}),
  perf(10.75, 13.5, 'phone_sway', 1.0, 'goodnight 🌙'),
  custom(13.5, 15.5, 'stats'),
  perf(15.5, 17.5, 'dance_a', 1.0, 'on repeat'),
  perf(17.5, 19.5, 'dance_c', 2.0, ''),
  lip(19.5, 22, 'l04', 39.1, 'cu_arena', {cap: 'your year in rotation'}),
  insert(22, 22.5, 'ins_lofi', '@beatz.4.studdy', 'lofi beatz to studdy too'),
  insert(22.5, 23, 'ins_rain', '@sleep.sounds.ai', 'rain sounds 10 hours 🌧️'),
  insert(23, 23.5, 'ins_band', '@the.real.band', 'grammy-nominated in our hearts'),
  insert(23.5, 24, 'ins_piano', '@focus.flow', 'ambient piano vol. 47'),
  // pre-chorus 1: gag 2, the little grey label
  custom(24, 26, 'label_stamp'),
  s(26, 27, 'img', {src: 'cu_profile', user: HOST, cap: '', zoom: [1.12, 1.0]}),
  // chorus 1: gag 3, hidden from your mixes
  perf(27, 27.75, 'dance_b', 1.0, '', {enter: 'glitch'}),
  lip(27.75, 29.5, 'l05', 55.1, 'cu_stage', {cap: 'likely AI*'}),
  perf(29.5, 31.25, 'dance_a', 4.0, ''),
  custom(31.25, 33.5, 'mixes'),
  perf(33.5, 35.5, 'dance_b', 4.0, 'still here'),
  perf(35.5, 37.5, 'dance_c', 5.0, ''),
  s(37.5, 38.25, 'grid', {overlay: false, vids: [['dance_a', 6.0], ['dance_b', 7.0], ['dance_c', 1.0], ['walk_drawer', 6.0]]}),
  perf(38.25, 41, 'phone_sway', 4.0, 'late at night'),
  // verse 2: gag 4, "ban ai music" at 3 a.m.
  perf(41, 45, 'walk_drawer', 1.0, ''),
  lip(45, 48.5, 'l07', 89.7, 'cu_drawer', {cap: 'one of its kind'}),
  custom(48.5, 52.5, 'ban_reply'),
  perf(52.5, 55, 'phone_sway', 3.0, 'play count: 9'),
  insert(55, 55.5, 'ins_human', '@authentic.art', '100% HUMAN MADE ✋'),
  insert(55.5, 56, 'ins_ambient', '@chill.vibez', 'music for productivity'),
  insert(56, 56.5, 'ins_bio', '@new.artist.drop', 'definitely a real person'),
  insert(56.5, 57, 'ins_moons', '@sleep.sounds.ai', 'night rain (three moons)'),
  // pre-chorus 2: the hidden artists drawer
  custom(57, 59, 'hidden_list'),
  s(59, 60, 'img', {src: 'cu_drawer', user: HOST, cap: '', zoom: [1.0, 1.12]}),
  // chorus 2
  lip(60, 62.5, 'l09', 119.8, 'cu_arena', {enter: 'glitch', cap: 'likely AI*'}),
  perf(62.5, 64.5, 'dance_a', 1.5, ''),
  perf(64.5, 66.5, 'dance_c', 3.0, ''),
  s(66.5, 68.5, 'grid', {overlay: false, vids: [['dance_a', 4.0], ['dance_b', 2.0], ['dance_c', 6.0], ['walk_drawer', 4.0]]}),
  perf(68.5, 70.5, 'dance_b', 2.5, ''),
  perf(70.5, 72.5, 'dance_a', 5.5, 'asked me why'),
  perf(72.5, 74.5, 'dance_c', 5.5, ''),
  // bridge (quiet): the sincere line
  lip(74.5, 78.5, 'l11', 148.2, 'cu_drawer'),
  lip(78.5, 82, 'l12', 156.2, 'cu_phone'),
  // chorus 3: the turn, you search her name and press play
  perf(82, 84, 'dance_b', 5.0, '', {enter: 'glitch'}),
  perf(84, 86.25, 'dance_c', 1.0, ''),
  custom(86.25, 89.5, 'search'),
  perf(89.5, 91.5, 'dance_a', 3.0, 'back in rotation 💜'),
  s(91.5, 93, 'grid', {overlay: false, vids: [['dance_a', 7.0], ['dance_b', 6.5], ['dance_c', 6.5], ['phone_sway', 6.0]]}),
  lip(93, 97.25, 'l14', 185.2, 'cu_stage', {cap: 'never could say goodbye'}),
  // outro: now playing
  lip(97.25, 100, 'l15', 193.6, 'cu_profile'),
  custom(100, 105, 'now_playing'),
];
/** The cut list for the 16:9 cut: the same slots, with the `wide` alternatives applied */
export const WIDE_SHOTS: Shot[] = SHOTS.map(({wide, ...sh}) => (wide ? {...sh, ...wide} : sh));
