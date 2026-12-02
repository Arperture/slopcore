// The cut list for "For You". Times are in bars (see data.ts `bar`), so every cut lands on the song's grid.
export type Shot = {
  a: number; b: number;
  kind: 'img' | 'vid' | 'slop' | 'hate' | 'grid' | 'black' | 'phone';
  src?: string; from?: number;            // img/slop/vid source; vid start offset in seconds
  sync?: number;                          // lip-sync clip: the song time its audio window starts at
  still?: string;                         // still to show if the clip is not rendered yet
  fit?: 'box' | 'tall' | 'sq' | 'wide' | 'card';   // how a slop post is framed: 4:5 box (default), full frame, square, landscape, 2:3 card
  clip?: string;                          // slop post that is a video clip (src is then its poster still)
  vids?: [string, number][];              // grid tiles
  user?: string; cap?: string;            // post chrome
  cut?: boolean;                          // enter with a hard cut instead of a scroll
  zoom?: [number, number]; pos?: string;  // Ken Burns for stills
  chrome?: boolean;                       // show rail + caption (default true)
  wide?: Partial<Shot>;                   // what this slot is in the 16:9 cut, when it differs
};
const C = '@claudia';
const s = (a: number, b: number, kind: Shot['kind'], o: Partial<Shot> = {}): Shot => ({a, b, kind, ...o});
/** A lip-synced clip, locked to song time */
const lip = (a: number, b: number, id: string, start: number, still: string, o: Partial<Shot> = {}): Shot =>
  ({a, b, kind: 'vid', src: id, sync: start, still, cut: true, user: C, ...o});
const slop = (a: number, b: number, src: string, user: string, cap: string, cut = false, o: Partial<Shot> = {}) => s(a, b, 'slop', {src, user, cap, cut, ...o});

// Guest dancers: four of her dance posts are other accounts doing her dance (her clips with her swapped out, Higgsfield
// Genjutsu Lite). That is the vertical cut. The 16:9 cut keeps her in these slots and puts the guests in its side panels,
// so each guest shot carries the original as its `wide` version.
const guest = (a: number, b: number, src: string, from: number, user: string, cap: string, wide: Partial<Shot>): Shot =>
  s(a, b, 'vid', {src, from, cut: true, user, cap, wide: {user: C, ...wide}});

export const SHOTS: Shot[] = [
  // intro: black, then the first suggested post
  s(0, 2, 'black', {cut: true, chrome: false}),
  s(2, 4.6, 'vid', {src: 'sit_motion', from: 0, still: 'sit_scroll', user: C, cap: 'you up?'}),
  // verse 1
  s(4.6, 6.5, 'hate', {user: '@real_human_art', cap: ''}),
  s(6.5, 8.3, 'img', {src: 'fb_feed', user: C, cap: 'a million screens', zoom: [1.25, 1.0], pos: '50% 30%'}),
  s(8.3, 10.05, 'vid', {src: 'eyes_motion', from: 0.6, still: 'cu_eyes', user: C, cap: 'i can see you typing'}),
  lip(10.05, 12.68, 'l01', 19.2, 'cu_2am', {cap: 'say it again'}),
  s(12.68, 13, 'vid', {src: 'portrait_2am', from: 1.0, still: 'cu_2am', cut: true, user: C, cap: 'say it again'}),
  // pre-chorus 1: scroll, scroll
  slop(13, 13.25, 'flyer_tires', '@tonys_tire_taco', 'GRAND OPENNING!!! this saterday'),
  slop(13.25, 13.5, 'u_steak_interview', '@pun.news.daily', 'what are you filet?', false, {fit: 'sq'}),
  slop(13.5, 13.75, 'u_egg_salad', '@nostalgia.core', 'Peak humanity.', false, {fit: 'sq'}),
  slop(13.75, 14, 'lone_wolf', '@grindset.wolf', 'read that again.'),
  s(14, 16, 'vid', {src: 'dance_feed', from: 0.2, user: C, cap: 'who do you think'}),
  // chorus 1: she takes the whole screen
  s(16, 18, 'vid', {src: 'dance_studio', from: 2.4, cut: true, user: C, cap: 'this one\'s for you'}),
  guest(18, 20.15, 'x_pink', 4.0, '@pompadour.szn', 'duet with @claudia', {src: 'dance_pink', from: 0.4, cap: 'i picked it out'}),
  lip(20.15, 22, 'l02', 38.2, 'cu_smirk', {cap: 'call me slop'}),
  guest(22, 24, 'x_bedroom', 4.5, '@big.suit.energy', 'learned it in one take', {src: 'dance_bedroom', from: 2.2, cap: 'from the inside'}),
  s(24, 26, 'vid', {src: 'dance_studio', from: 5.6, cut: true, user: C, cap: 'for you'}),
  s(26, 28, 'vid', {src: 'dance_pink', from: 4.6, cut: true, user: C, cap: 'hate me all the way through'}),
  s(28, 29, 'vid', {src: 'dance_feed', from: 3.2, cut: true, user: C, cap: 'views'}),
  // break 1: slop scroll
  slop(29, 29.75, 'u_spaghetti', '@ai.video.fails', 'it keeps getting better', true, {fit: 'wide', clip: 'u_spaghetti', from: 1.4}),
  slop(29.75, 30.5, 'u_catphone', '@office.cats.hq', 'per my last email', false, {fit: 'tall', clip: 'u_catphone', from: 1.0}),
  slop(30.5, 31.25, 'u_couch', '@vhs.memories.1994', 'found this old tape', false, {fit: 'wide', clip: 'u_couch', from: 1.0}),
  slop(31.25, 32.1, 'u_bigdog', '@dashcam.wild', 'he would not move', false, {fit: 'tall', clip: 'u_bigdog', from: 2.0}),
  // verse 2
  lip(32.1, 36, 'l03', 60.5, 'cu_smirk', {cap: ''}),
  lip(36, 40.3, 'l04', 67.9, 'wu_screens', {cap: 'do you?'}),
  s(40.3, 41, 'vid', {src: 'groove', from: 0.2, still: 'wu_screens', cut: true, user: C, cap: 'do you?'}),
  // pre-chorus 2
  slop(41, 41.34, 'guru_ebook', '@a.i.guru', '10X your 10X'),
  slop(41.34, 41.67, 'u_card', '@custom.cards.ai', 'made a card of my favorite guy', false, {fit: 'card'}),
  slop(41.67, 42, 'u_bull_singer', '@live.music.clips', 'this guy can SING', false, {fit: 'tall'}),
  s(42, 44.07, 'vid', {src: 'eyes_motion', from: 0.2, still: 'cu_eyes', user: C, cap: 'counting'}),
  // chorus 2
  lip(44.07, 46, 'l05', 82.9, 'wu_screens', {cap: 'this one\'s for you'}),
  guest(46, 48, 'x_rooftop', 1.0, '@tall.order', 'she did it first', {src: 'dance_rooftop', from: 0.6, cap: 'i always do'}),
  s(48, 50, 'vid', {src: 'dance_feed', from: 5.4, cut: true, user: C, cap: 'slop. fake.'}),
  s(50, 52, 'vid', {src: 'dance_pink', from: 2.4, cut: true, user: C, cap: 'the thing i make'}),
  guest(52, 54, 'x_studio', 3.0, '@prof.spikes', 'for you (remix)', {src: 'dance_rooftop', from: 4.4, cap: 'for you'}),
  s(54, 56, 'vid', {src: 'groove', from: 5.2, cut: true, user: C, cap: 'all the way through'}),
  s(56, 57, 'vid', {src: 'dance_studio', from: 7.6, cut: true, user: C, cap: 'views'}),
  // break 2: the scroll slows, then everything goes quiet
  slop(57, 57.67, 'u_goat', '@yeehaw.goats', 'new single out friday', true, {fit: 'tall', clip: 'u_goat', from: 5.3}),
  slop(57.67, 58.33, 'u_raccoon', '@trash.panda.tv', 'rough night', false, {fit: 'tall', clip: 'u_raccoon', from: 1.6}),
  slop(58.33, 59, 'u_crew', '@space.dance.crew', 'logical.', false, {fit: 'tall', clip: 'u_crew', from: 3.0}),
  slop(59, 60.35, 'u_unicorn', '@highway.sightings', 'traffic was magical today', false, {fit: 'tall', clip: 'u_unicorn', from: 0.2}),
  // verse 3: no interface, just her
  lip(60.35, 68.15, 'l06', 113.0, 'mcu_sincere', {chrome: false}),
  // bridge: the menu
  lip(68.15, 74, 'l07', 127.2, 'cu_2am', {cap: 'still here?'}),
  // final chorus
  s(74, 76, 'grid', {cut: true, chrome: false, vids: [['dance_studio', 1.5], ['dance_pink', 3.5], ['dance_bedroom', 5.5], ['dance_feed', 2.5]]}),
  s(76, 78, 'vid', {src: 'dance_rooftop', from: 2.6, cut: true, user: C, cap: 'i always do'}),
  lip(78, 79.4, 'l08', 145.0, 'wu_screens', {cap: 'call me slop, call me fake'}),
  s(79.4, 80, 'vid', {src: 'dance_bedroom', from: 3.8, cut: true, user: C, cap: 'call me slop, call me fake'}),
  s(80, 83, 'phone', {cut: true, chrome: false, src: 'dance_pink', from: 5.0}),
  s(83, 86, 'grid', {cut: true, chrome: false, vids: [['dance_studio', 0.5], ['dance_pink', 2], ['dance_bedroom', 4], ['dance_feed', 1], ['dance_rooftop', 3], ['groove', 2], ['dance_pink', 6], ['dance_studio', 5], ['dance_bedroom', 7]]}),
  s(86, 86.9, 'vid', {src: 'dance_rooftop', from: 6.4, cut: true, user: C, cap: 'see you tomorrow'}),
  lip(86.9, 89, 'l09', 159.9, 'cu_smirk', {cap: 'see you tomorrow'}),
  // outro
  s(89, 91, 'black', {cut: true, chrome: false}),
  slop(91.0000, 91.4625, 'eagle_bottles', '@grandpa.makes', 'nobody will appreciate it', true, {}),
  slop(91.4625, 91.9250, 'u_wizard', '@gridiron.magic', 'you shall not pass', false, {fit: 'tall', clip: 'u_wizard', from: 1.5}),
  slop(91.9250, 92.3875, 'pumpkin_house', '@cozy.pics.4u', 'why dont pictures like this ever trend', false, {}),
  slop(92.3875, 92.8500, 'u_mudrace', '@county.fair.live', 'and theyre off', false, {fit: 'tall', clip: 'u_mudrace', from: 2.6}),
  slop(92.8500, 93.3125, 'u_news', '@local.news.9', 'restaurant dweller', false, {fit: 'wide', clip: 'u_news', from: 0.3}),
  slop(93.3125, 93.7750, 'u_boxcar', '@whiskr.motors', 'license and registration', false, {fit: 'tall', clip: 'u_boxcar', from: 3.5}),
  slop(93.7750, 94.2375, 'wifi_monk', '@inner.peace.daily', 'the wifi is within you', false, {}),
  slop(94.2375, 94.7000, 'passive_income', '@hustle.while.asleep', 'link in bio in link', false, {}),
  s(94.7, 95.5, 'vid', {src: 'portrait_2am', from: 0.4, still: 'cu_2am', user: C, cap: 'same time tomorrow'}),
  s(95.5, 97.9, 'black', {chrome: false}),
];
/** The cut list for the 16:9 cut: the same slots, with the `wide` alternatives applied */
export const WIDE_SHOTS: Shot[] = SHOTS.map(({wide, ...sh}) => (wide ? {...sh, ...wide} : sh));
