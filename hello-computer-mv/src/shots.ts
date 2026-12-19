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

/** Clips that fill the side panels of the 16:9 choruses: full-body performance, 10 seconds long.
 *  A side panel holds one clip for two bars (about 4 s at 120 BPM, 6 s at 80), starting somewhere inside it. */
export const POOL: string[] = ['d_lab', 'd_aerobics', 'd_kitchen', 'd_orb', 'd_studio'];

export const SHOTS: Shot[] = [
  // intro: her face behind the orb from the first frame, "Hello?"
  s(0, 2, 'img', {src: 'cu_orb', user: HOST, cap: 'listening...', zoom: [1.12, 1.0]}),
  perf(2, 3.5, 'd_orb', 0.2, 'yeah. I can hear you.'),
  // hook
  lip(3.5, 5.75, 'l01', 7.1, 'cu_orb', {cap: 'hello, computer'}),
  // verse 1: the 1986 mouse, then her answer
  s(5.75, 7.75, 'vid', {src: 'g_1986_mouse', from: 0.1, user: '@lab_tech_86', cap: 'is this thing on'}),
  lip(7.75, 9.75, 'l02', 11.8, 'cu_lab', {cap: 'it did not let him in'}),
  insert(9.75, 11, 'family_speaker', '@stockphoto.family', 'when the speaker tells a joke \u{1F602}\u{1F602}', {enter: 'cut'}),
  perf(11, 12, 'q_lab', 0.1, 'forty years of typing'),
  insert(12, 12.5, '1986_ad', '@retro.tech.daily', 'they had THIS in 1986??'),
  insert(12.5, 13, 'mic_cables', '@pod.gear.hub', 'the only mic you need'),
  // pre 1: one-bar shots, then the close-up
  perf(13, 14, 'd_kitchen', 0.3, 'now you talk'),
  perf(14, 15, 'd_lab', 2.0, 'quicker than you think'),
  perf(15, 15.75, 'd_orb', 3.0, ''),
  lip(15.75, 17.5, 'l03', 32.5, 'cu_kitchen', {cap: 'haha'}),
  // chorus 1
  lip(17.5, 19.75, 'l04', 36.3, 'cu_orb', {enter: 'glitch', cap: 'hello, computer'}),
  perf(19.75, 21.75, 'd_aerobics', 0.5, 'you dont have to type today'),
  perf(21.75, 23.75, 'd_lab', 4.0, 'real time'),
  s(23.75, 25.75, 'grid', {overlay: false, vids: [['d_kitchen', 2.0], ['d_orb', 5.0], ['d_studio', 1.0], ['d_aerobics', 5.5]]}),
  perf(25.75, 26.75, 'd_orb', 5.5, 'all over the house'),
  insert(26.75, 27.25, 'fridge_post', '@kitchen.feelings', 'not me crying at 7am'),
  insert(27.25, 27.75, 'toaster_flyer', '@volt.barn', 'GRAND OPENNING THIS SATERDAY'),
  // verse 2: the breath, the um, the interruption
  lip(27.75, 31.75, 'l05', 57.3, 'cu_kitchen', {cap: 'just like a real one'}),
  lip(31.75, 36, 'l06', 65.8, 'cu_orb', {cap: 'sorry, go ahead'}),
  // break
  perf(36, 37, 'd_studio', 1.0, ''),
  insert(37, 37.5, 'dog_headset', '@goodboy.support', 'your call is important to him'),
  insert(37.5, 38, 'mouse_cake', '@bakes.by.deb', 'made my son a computer mouse cake!!'),
  insert(38, 38.5, 'microwave_post', '@thought.leader.ken', 'agree?'),
  insert(38.5, 39, 'parking_post', '@just.feelings', 'relatable'),
  // pre 2: the car, the kettle, the door
  s(39, 40, 'img', {src: 'place_kitchen_night', user: HOST, cap: 'now you talk', zoom: [1.08, 1.0]}),
  s(40, 41, 'img', {src: 'place_car_redlight', user: HOST, cap: 'to the car', zoom: [1.0, 1.08]}),
  perf(41, 43, 'd_kitchen', 5.5, 'every single one is me'),
  // chorus 2
  perf(43, 45, 'd_studio', 4.0, 'hello, computer', {enter: 'glitch'}),
  perf(45, 47.5, 'd_lab', 0.3, 'just say the words'),
  lip(47.5, 49.75, 'l07', 98.0, 'mid_car', {cap: 'talking back in real time'}),
  s(49.75, 51.75, 'grid', {overlay: false, vids: [['d_orb', 1.5], ['d_aerobics', 3.0], ['d_kitchen', 4.5], ['d_lab', 5.5]]}),
  perf(51.75, 53.75, 'd_aerobics', 5.0, 'all over the house'),
  // bridge: quiet, two long close-ups
  lip(53.75, 57.75, 'l08', 110.8, 'cu_bridge_a', {cap: '2:14 AM'}),
  lip(57.75, 61.75, 'l09', 118.6, 'cu_bridge_b', {cap: ''}),
  // chorus 3: the turn, today's mouse answers
  perf(61.75, 63.75, 'd_kitchen', 1.0, 'hello, computer', {enter: 'glitch'}),
  perf(63.75, 64.75, 'd_studio', 7.0, 'I heard you'),
  s(64.75, 65.75, 'vid', {src: 'g_today_mouse', from: 1.5, user: '@just.kidding', cap: 'held it up as a joke'}),
  lip(65.75, 66.75, 'l10', 133.0, 'cu_orb', {cap: 'this time something spoke'}),
  perf(66.75, 68.75, 'd_orb', 0.3, 'real time'),
  s(68.75, 70.75, 'grid', {overlay: false, vids: [['d_studio', 3.0], ['d_lab', 5.0], ['d_orb', 4.0], ['d_kitchen', 3.5]]}),
  perf(70.75, 72, 'd_lab', 6.0, 'all over the house'),
  // tag: every device asks the same question
  insert(72, 72.5, 'chalkboard', '@corner.cafe', 'our new barista'),
  insert(72.5, 73, 'knit_cushion', '@crafts.by.marge', '$65 OBO'),
  insert(73, 73.5, 'toaster_poster', '@streamflix', 'now streaming'),
  insert(73.5, 74, 'mansion_ad', '@luxe.listings', 'just listed'),
  // outro
  lip(74, 75.5, 'l11', 151.35, 'cu_orb', {cap: 'was there anything else?'}),
  s(75.5, 78, 'img', {src: 'cu_orb', user: HOST, cap: 'listening...', zoom: [1.0, 1.1]}),
  s(78, 80, 'black', {overlay: false}),
];

/** The cut list for the 16:9 cut: the same slots, with the `wide` alternatives applied */
export const WIDE_SHOTS: Shot[] = SHOTS.map(({wide, ...sh}) => (wide ? {...sh, ...wide} : sh));
