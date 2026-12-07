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
export const HOST = '@memories';             // set to the performer's handle from the brief (cast/<name>/profile.md)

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

/** Clips that fill the side panels of the 16:9 choruses. No performer here: the "live photos" (a memory that
 *  moves wrong) fill them instead. */
export const POOL: string[] = ['beach_live', 'candle_live', 'sandwich_live', 'waves_live'];

// Dana's own posts. `user` is her handle; the memory card (date, likes, confidence) is drawn by Concept.tsx from MEM.
const DANA = '@dana.k';
const mem = (a: number, b: number, src: string, cap: string, o: Partial<Shot> = {}): Shot =>
  s(a, b, 'img', {src, user: DANA, cap, zoom: [1.0, 1.06], ...o});
const live = (a: number, b: number, src: string, from: number, cap: string, o: Partial<Shot> = {}): Shot =>
  s(a, b, 'vid', {src, from, user: DANA, cap, ...o});
// Strangers posting the exact same moment
const LCL = 'life changing lol';

export const SHOTS: Shot[] = [
  // intro: "On this day. / Fifteen years ago." The Memories screen opens.
  s(0, 1.5, 'black', {overlay: false}),
  s(1.5, 5.75, 'custom', {id: 'onthisday', overlay: false}),
  // verse 1: honest old phone photos, only a faint shimmer
  mem(5.75, 9.5, 'sandwich_2011', 'this sandwich is life changing lol'),
  s(9.5, 11.25, 'custom', {id: 'typo_post', overlay: false}),                 // "definatly" glows, strangers' bots say it back
  mem(11.25, 11.75, 'dorm_2010', 'new room!!! (mess not included)', {enter: 'scroll'}),
  mem(11.75, 12.25, 'concert_2012', 'BEST NIGHT EVER', {enter: 'scroll'}),
  mem(12.25, 12.75, 'sunset_2014', 'no filter', {enter: 'scroll'}),
  mem(12.75, 13, 'rain_2015', 'mood', {enter: 'scroll'}),
  // pre-chorus 1: "nobody reads this" -> 1 reply from @memories: "I did."
  s(13, 16, 'custom', {id: 'nobody_reads', overlay: false}),
  // chorus 1: the photos are "remembered": seven fingers, extra sandwich, misspelled signs
  mem(16, 18, 'beach_r1', 'summer 09 ✌️', {enter: 'glitch', zoom: [1.08, 1.0]}),    // signature image
  mem(18, 18.75, 'sandwich_r1', 'this sandwich is life changing lol'),
  mem(18.75, 19.4, 'sunset_r1', 'no filter'),
  mem(19.4, 20.25, 'crush_r1', 'ok who is this 👀'),
  live(20.25, 22, 'beach_live', 0.5, 'summer 09 ✌️'),
  mem(22, 24, 'birthday_r1', '21!!!!', {zoom: [1.0, 1.12]}),
  // end of chorus 1: four strangers post the same sandwich (the turn, foreshadowed)
  insert(24, 24.5, 'ins_sand_a', '@kyle.eats', LCL),
  insert(24.5, 25, 'ins_sand_b', '@mo_lunchbox', LCL),
  insert(25, 25.5, 'ins_sand_c', '@jenn.y.2011', LCL),
  insert(25.5, 25.88, 'ins_sand_d', '@sandwich_guy_99', LCL),
  // verse 2: the beach, honest, then cropped, then painted back in
  mem(25.88, 27.75, 'beach_2009', 'summer 09 ✌️'),
  mem(27.75, 29.25, 'beach_2009', 'summer 09 ✌️', {zoom: [1.35, 1.6], pos: '40% 35%'}),   // in on the red eyes
  mem(29.25, 31.25, 'beach_cropped', 'summer 09 ✌️ (cropped)'),
  mem(31.25, 33, 'beach_inpaint', 'summer 09 ✌️', {enter: 'glitch'}),
  // pre-chorus 2: Delete -> "Post deleted. (Still remembered.)"
  s(33, 36, 'custom', {id: 'delete', overlay: false}),
  // chorus 2: strangers' lives blend into hers
  mem(36, 38, 'birthday_r2', '21!!!!', {enter: 'glitch'}),
  mem(38, 38.875, 'face_avg', 'me apparently'),
  mem(38.875, 39.5, 'sunset_r2', 'no filter'),
  mem(39.5, 40.25, 'crush_r2', 'ok who is this 👀'),
  live(40.25, 42, 'candle_live', 0.5, '21!!!!'),
  mem(42, 44, 'beach_r2', 'summer 09 ✌️', {zoom: [1.0, 1.12]}),
  // bridge (quiet): the one honest photo held long, then her words in strangers' mouths
  mem(44, 46.25, 'rain_2015', 'mood', {zoom: [1.0, 1.1]}),
  s(46.25, 48.25, 'custom', {id: 'strangers', overlay: false}),
  s(48.25, 52, 'custom', {id: 'mom_comment', overlay: false}),
  // last chorus: the zoom out. Her timeline is one tile in a wall of identical moments
  s(52, 56, 'custom', {id: 'wall', overlay: false, enter: 'glitch'}),
  insert(56, 56.5, 'ins_beach_a', '@brit.ttany', 'summer 09 ✌️'),
  insert(56.5, 57, 'ins_beach_b', '@jjjosh', 'summer 09 ✌️'),
  insert(57, 57.5, 'ins_beach_c', '@la.ur.en', 'summer 09 ✌️'),
  insert(57.5, 58, 'ins_beach_d', '@mike_from_2009', 'summer 09 ✌️'),
  s(58, 60, 'custom', {id: 'zoomout', overlay: false}),          // "You and a billion more"
  // outro: it tries her name and misses. "Goodnight, user."
  s(60, 68, 'custom', {id: 'goodnight', overlay: false}),
];

/** The cut list for the 16:9 cut: the same slots, with the `wide` alternatives applied */
export const WIDE_SHOTS: Shot[] = SHOTS.map(({wide, ...sh}) => (wide ? {...sh, ...wide} : sh));
