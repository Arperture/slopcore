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
export const HOST = '@host';             // set to the performer's handle from the brief (cast/<name>/profile.md)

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

/** Clips that fill the side panels of the 16:9 choruses: full-body performance, 10 seconds long.
 *  A side panel holds one clip for two bars (about 4 s at 120 BPM, 6 s at 80), starting somewhere inside it. */
export const POOL: string[] = ['dance_a', 'dance_b', 'dance_c', 'dance_d'];

export const SHOTS: Shot[] = [
  // intro
  s(0, 2, 'black', {overlay: false}),
  s(2, 4, 'img', {src: 'wide_establish', user: HOST, cap: 'first caption', zoom: [1.0, 1.08]}),
  // verse 1
  lip(4, 8, 'l01', 8.0, 'cu_a', {cap: ''}),
  s(8, 10, 'img', {src: 'cu_b', user: HOST, cap: '', zoom: [1.15, 1.0]}),
  insert(10, 10.5, 'insert_01', '@some.account', 'a caption with a typo'),
  insert(10.5, 11, 'insert_02', '@another.account', 'engagement bait'),
  insert(11, 11.5, 'insert_03', '@third.account', 'no context'),
  insert(11.5, 12, 'insert_04', '@fourth.account', 'read that again'),
  // chorus 1
  perf(12, 14, 'dance_a', 2.0, 'the hook', {enter: 'glitch'}),
  perf(14, 16, 'dance_b', 1.0, 'the hook'),
  lip(16, 18, 'l02', 32.0, 'cu_a'),
  perf(18, 20, 'dance_c', 3.0, 'the hook'),
  // verse 2
  lip(20, 24, 'l03', 40.0, 'cu_b', {enter: 'glitch'}),
  // chorus 2
  s(24, 26, 'grid', {overlay: false, enter: 'glitch', vids: [['dance_a', 1.5], ['dance_b', 3.5], ['dance_c', 5.5], ['dance_d', 2.5]]}),
  perf(26, 28, 'dance_d', 2.0, 'the hook'),
  lip(28, 30, 'l04', 56.0, 'cu_a'),
  // outro
  s(30, 32, 'black', {overlay: false}),
];

/** The cut list for the 16:9 cut: the same slots, with the `wide` alternatives applied */
export const WIDE_SHOTS: Shot[] = SHOTS.map(({wide, ...sh}) => (wide ? {...sh, ...wide} : sh));
