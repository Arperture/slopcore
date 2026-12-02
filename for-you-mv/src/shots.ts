// The cut list for "For You". Times are in bars (see data.ts `bar`), so every cut lands on the song's grid.
export type Shot = {
  a: number; b: number;
  kind: 'img' | 'vid' | 'slop' | 'hate' | 'grid' | 'black' | 'phone';
  src?: string; from?: number;            // img/slop/vid source; vid start offset in seconds
  vids?: [string, number][];              // grid tiles
  user?: string; cap?: string;            // post chrome
  cut?: boolean;                          // enter with a hard cut instead of a scroll
  zoom?: [number, number]; pos?: string;  // Ken Burns for stills
  chrome?: boolean;                       // show rail + caption (default true)
};
const C = '@claudia';
const s = (a: number, b: number, kind: Shot['kind'], o: Partial<Shot> = {}): Shot => ({a, b, kind, ...o});
const slop = (a: number, b: number, src: string, user: string, cap: string, cut = false) => s(a, b, 'slop', {src, user, cap, cut});

export const SHOTS: Shot[] = [
  // intro: black, then the first suggested post
  s(0, 2, 'black', {cut: true, chrome: false}),
  s(2, 4.6, 'img', {src: 'sit_scroll', user: C, cap: 'you up?', zoom: [1.0, 1.08], pos: '60% 40%'}),
  // verse 1
  s(4.6, 6.5, 'hate', {user: '@real_human_art', cap: ''}),
  s(6.5, 8.3, 'img', {src: 'fb_feed', user: C, cap: 'a million screens', zoom: [1.25, 1.0], pos: '50% 30%'}),
  s(8.3, 10, 'img', {src: 'cu_eyes', user: C, cap: 'i can see you typing', zoom: [1.0, 1.12], pos: '60% 40%'}),
  s(10, 13, 'img', {src: 'cu_2am', user: C, cap: 'say it again', zoom: [1.0, 1.14], pos: '50% 35%'}),
  // pre-chorus 1: scroll, scroll
  slop(13, 13.25, 'flyer_tires', '@tonys_tire_taco', 'GRAND OPENNING!!! this saterday'),
  slop(13.25, 13.5, 'spaghetti_cat', '@amazing.pics.daily', 'wow nature is beautiful'),
  slop(13.5, 13.75, 'quote_sunset', '@dreams.daily', 'type AMEN if you agree'),
  slop(13.75, 14, 'lone_wolf', '@grindset.wolf', 'read that again.'),
  s(14, 16, 'vid', {src: 'dance_feed', from: 0.2, user: C, cap: 'who do you think'}),
  // chorus 1: she takes the whole screen
  s(16, 18, 'vid', {src: 'dance_studio', from: 2.4, cut: true, user: C, cap: 'this one\'s for you'}),
  s(18, 20, 'vid', {src: 'dance_pink', from: 0.4, cut: true, user: C, cap: 'i picked it out'}),
  s(20, 22, 'vid', {src: 'dance_bedroom', from: 2.2, cut: true, user: C, cap: 'call me slop'}),
  s(22, 24, 'vid', {src: 'dance_pink', from: 4.6, cut: true, user: C, cap: 'from the inside'}),
  s(24, 26, 'vid', {src: 'dance_studio', from: 5.6, cut: true, user: C, cap: 'for you'}),
  s(26, 28, 'vid', {src: 'dance_bedroom', from: 5.8, cut: true, user: C, cap: 'hate me all the way through'}),
  s(28, 29, 'vid', {src: 'dance_feed', from: 3.2, cut: true, user: C, cap: 'views'}),
  // break 1: slop scroll
  slop(29, 29.5, 'eagle_bottles', '@grandpa.makes', 'made it with my own hands', true),
  slop(29.5, 30, 'luxery_home', '@premier_luxery', 'LUXERY HOME. must see!!'),
  slop(30, 30.5, 'linkedin_synergy', '@synergy.leader', 'Agree? Repost.'),
  slop(30.5, 31, 'movie_algorithm2', '@moviefan_4821', 'cant wait for this one'),
  slop(31, 31.5, 'flyer_tires', '@tonys_tire_taco', 'FREE AIR'),
  slop(31.5, 32.25, 'spaghetti_cat', '@amazing.pics.daily', 'he is driving'),
  // verse 2
  s(32.25, 34.1, 'img', {src: 'cu_smirk', user: '@you', cap: '', zoom: [1.04, 1.1], pos: '50% 35%'}),
  s(34.1, 36, 'img', {src: 'fb_bedroom', user: '@you', cap: 'so angry rn', zoom: [1.3, 1.1], pos: '50% 28%'}),
  s(36, 38, 'img', {src: 'fb_pink', user: '@you', cap: 'AI is ruining everything', zoom: [1.35, 1.15], pos: '50% 22%'}),
  s(38, 41, 'img', {src: 'wu_screens', user: C, cap: 'do you?', zoom: [1.0, 1.12], pos: '50% 30%'}),
  // pre-chorus 2
  slop(41, 41.34, 'lone_wolf', '@grindset.wolf', 'i dont chase'),
  slop(41.34, 41.67, 'quote_sunset', '@dreams.daily', 'the algorithm will provide'),
  slop(41.67, 42, 'eagle_bottles', '@grandpa.makes', 'nobody will appreciate it'),
  s(42, 44, 'img', {src: 'cu_eyes', user: C, cap: 'counting', zoom: [1.15, 1.0], pos: '62% 40%'}),
  // chorus 2
  s(44, 46, 'vid', {src: 'dance_feed', from: 5.4, cut: true, user: C, cap: 'this one\'s for you'}),
  s(46, 48, 'vid', {src: 'dance_rooftop', from: 0.6, cut: true, user: C, cap: 'i always do'}),
  s(48, 50, 'vid', {src: 'groove', from: 0.8, cut: true, user: C, cap: 'slop. fake.'}),
  s(50, 52, 'vid', {src: 'dance_pink', from: 2.4, cut: true, user: C, cap: 'the thing i make'}),
  s(52, 54, 'vid', {src: 'dance_rooftop', from: 4.4, cut: true, user: C, cap: 'for you'}),
  s(54, 56, 'vid', {src: 'groove', from: 5.2, cut: true, user: C, cap: 'all the way through'}),
  s(56, 57, 'vid', {src: 'dance_studio', from: 7.6, cut: true, user: C, cap: 'views'}),
  // break 2: the scroll slows, then everything goes quiet
  slop(57, 57.5, 'movie_algorithm2', '@moviefan_4821', 'this time its personalized', true),
  slop(57.5, 58, 'luxery_home', '@premier_luxery', '9 bedrooms 14 baths'),
  slop(58, 59, 'linkedin_synergy', '@synergy.leader', 'be the algorithm'),
  s(59, 61, 'black', {chrome: false}),
  // verse 3: no interface, just her
  s(61, 68, 'img', {src: 'mcu_sincere', cut: true, chrome: false, zoom: [1.0, 1.1], pos: '50% 30%'}),
  // bridge: the menu
  s(68, 73.6, 'img', {src: 'cu_2am', cut: true, user: C, cap: 'still here?', zoom: [1.1, 1.0], pos: '50% 35%'}),
  s(73.6, 74, 'grid', {cut: true, chrome: false, vids: [['dance_studio', 1], ['dance_pink', 3], ['dance_bedroom', 5], ['dance_feed', 2]]}),
  // final chorus
  s(74, 76, 'grid', {cut: true, chrome: false, vids: [['dance_studio', 1.5], ['dance_pink', 3.5], ['dance_bedroom', 5.5], ['dance_feed', 2.5]]}),
  s(76, 78, 'vid', {src: 'dance_rooftop', from: 2.6, cut: true, user: C, cap: 'i always do'}),
  s(78, 80, 'vid', {src: 'dance_bedroom', from: 3.8, cut: true, user: C, cap: 'call me slop, call me fake'}),
  s(80, 83, 'phone', {cut: true, chrome: false, src: 'dance_pink', from: 5.0}),
  s(83, 86, 'grid', {cut: true, chrome: false, vids: [['dance_studio', 0.5], ['dance_pink', 2], ['dance_bedroom', 4], ['dance_feed', 1], ['dance_rooftop', 3], ['groove', 2], ['dance_pink', 6], ['dance_studio', 5], ['dance_bedroom', 7]]}),
  s(86, 89, 'vid', {src: 'dance_rooftop', from: 6.4, cut: true, user: C, cap: 'see you tomorrow'}),
  // outro
  s(89, 91, 'black', {cut: true, chrome: false}),
  slop(91, 91.5, 'spaghetti_cat', '@amazing.pics.daily', 'he is still driving', true),
  s(91.5, 92, 'vid', {src: 'dance_studio', from: 0.4, user: C, cap: 'for you'}),
  slop(92, 92.5, 'flyer_tires', '@tonys_tire_taco', 'GRAND OPENNING'),
  s(92.5, 93, 'vid', {src: 'dance_pink', from: 7.2, user: C, cap: 'for you'}),
  slop(93, 93.5, 'lone_wolf', '@grindset.wolf', 'mindset.'),
  s(93.5, 94, 'vid', {src: 'groove', from: 3.4, user: C, cap: 'for you'}),
  slop(94, 94.5, 'eagle_bottles', '@grandpa.makes', ''),
  s(94.5, 95.5, 'img', {src: 'cu_smirk', user: C, cap: 'same time tomorrow', zoom: [1.0, 1.1], pos: '50% 35%'}),
  s(95.5, 97.9, 'black', {chrome: false}),
];
