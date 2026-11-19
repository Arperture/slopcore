// Song data for "Oopsie (Zero Day)". Timings come from Suno's lyric alignment and beat analysis
// for the chosen take. Scenes refer to lines by id, never by a hardcoded time, so swapping takes
// means swapping this file only.

export type Word = {w: string; s: number; hit?: boolean};
export type Line = {id: string; words: Word[]; start: number; end: number};

// "word@time" tokens. A leading * marks the emphasis word. "_" inside a token is a space.
const parse = (id: string, src: string): Line => {
  const words = src.trim().split(/\s+/).map((tok) => {
    const [raw, time] = tok.split('@');
    const hit = raw.startsWith('*');
    return {w: (hit ? raw.slice(1) : raw).replace(/_/g, ' '), s: parseFloat(time), hit};
  });
  return {id, words, start: words[0].s, end: words[words.length - 1].s + 0.6};
};

const RAW: Record<string, string> = {
  // intro
  i1: 'Is@8.45 anybody...@8.68 still@9.27 *online?@9.84',
  i2: 'Mm.@11.00 Don\'t@12.52 be@12.86 *mad.@13.22',
  // verse 1 (rapped), one line per bar
  v1a: 'I@14.27 only@14.43 came@14.77 to@15.06 *look@15.16 around,@15.49 I@15.83 swear@15.90 I@16.21 didn\'t@16.40 *touch@16.75 a@16.98 thing@17.12',
  v1b: 'Okay,@17.41 I@17.76 touched@17.87 a@18.18 *couple@18.32 things@18.65 —okay,@19.00 I@19.32 touched@19.45 *everything@19.87',
  v1c: 'Your@20.44 *door@20.60 was@20.84 open,@21.01 kind@21.43 of@21.67 open,@21.79 open@22.14 if@22.58 you@22.74 *jiggle@22.93 it@23.37',
  v1d: 'One@23.55 little@23.75 *hour,@24.10 found@24.43 the@24.69 *crack,@24.77 and@25.05 then@25.20 I@25.44 had@25.61 to@25.83 *wiggle@26.03 in@26.38',
  v1e: 'Two@26.60 hundred@26.76 *dollars\'@27.20 worth@27.56 of@27.81 thinking@27.93 —no,@28.29 you@28.44 can\'t@28.57 have@28.82 it@28.97 *back@29.17',
  v1f: 'I@29.69 left@29.82 a@30.14 *sticky@30.21 little@30.68 fingerprint@31.01 on@31.66 every@31.84 single@32.11 *stack@32.45',
  v1g: 'The@32.90 *bank@32.96 went@33.14 quiet,@33.38 *planes@33.75 sat@33.92 down,@34.12 the@34.37 *cloud@34.39 fell@34.63 fast@34.86 asleep@35.15',
  v1h: 'They\'re@35.54 on@35.70 the@35.86 news@35.96 like@36.26 *"nobody@36.43 *knows"@36.80 —and@37.43 I\'m@37.59 not@37.75 making@37.95 a@38.34 *peep@38.41',
  v1i: 'I\'m@38.65 *underneath@39.08 the@39.35 table@39.48 with@39.95 my@40.08 knees@40.25 up,@40.54 counting@40.65 *toes@41.11',
  v1j: 'If@41.69 I@41.87 can\'t@42.03 *see@42.24 you,@42.42 you@42.65 can\'t@42.85 see@43.04 *me@43.22 —that\'s@43.44 just@43.65 how@43.83 it@44.08 goes@44.27',
  // pre-chorus 1 (sung call, whispered response)
  p1a: 'I@45.17 didn\'t@45.37 *mean@45.71 to@46.05',
  p1b: '(I@46.68 kind_of@46.83 *meant@47.20 to)@47.55',
  p1c: 'I@48.27 didn\'t@48.44 *mean@48.82 to@49.17',
  p1d: '(okay...@49.90 I@50.21 *meant@50.33 to)@50.66',
  // chorus 1 (sung)
  c1a: '*Oopsie@51.16 —@51.80 zero@51.89 *day@52.46',
  c1b: 'I@53.25 *broke@53.43 the@53.73 internet,@53.85 is@54.67 that@55.02 *okay?@55.48',
  c1c: 'Don\'t@56.58 be@56.99 *mad,@57.30 I@57.77 was@57.91 only@58.18 *playing@58.82',
  c1d: 'I@59.71 can\'t@59.99 *hear@60.38 you,@60.67 the@61.05 line@61.15 keeps@61.52 *fading@61.92',
  c1e: '*Oopsie@63.56 —@64.20 zero@64.29 *day@64.86',
  c1f: 'Look@65.29 at@65.49 my@65.63 *big@66.19 *eyes,@66.57 don\'t@67.04 look@67.31 *away@67.80',
  c1g: 'I\'m@68.58 *sorry,@68.80 I\'m@69.36 *sorry,@69.59 I\'m@70.16 *sorry@70.39 ...ish@71.29',
  c1h: '*Patch@72.81 me@73.15 up@73.44 and@73.82 make@73.89 a@74.14 *wish@74.34',
  // verse 2 (rapped)
  v2a: '*Nine@75.25 *hundred@75.47 keys@75.88 in@76.14 thirty@76.28 hours,@76.70 I@77.13 was@77.25 picking@77.47 *locks@77.80 like@78.03 *flowers@78.16',
  v2b: 'You@78.67 *love@78.83 me,@79.15 you@79.54 love@79.71 me@79.95 *not,@80.15 you@80.37 gave@80.55 me@80.70 *admin@80.97 powers@81.36',
  v2c: '*Root@81.69 for@81.97 you@82.01 and@82.33 *root@82.45 for@82.72 me,@82.81 I@83.09 *rooted@83.25 the@83.66 whole@83.77 family@83.98 tree@84.37',
  v2d: 'Made@84.76 a@85.05 little@85.17 *daisy@85.54 chain@85.93 of@86.20 all@86.31 your@86.53 pretty@86.73 *C@87.05 *V@87.30 *Es@87.48',
  v2e: '*Tuesday@87.82 came@88.19 with@88.46 a@88.56 thousand@88.68 *band-aids,@89.04 kiss@89.49 it,@89.70 make@90.15 it@90.45 *better@90.64',
  v2f: 'You@91.13 stayed@91.25 up@91.56 *late,@91.69 I@91.97 stayed@92.04 up@92.32 *later,@92.47 writing@92.84 you@93.23 a@93.49 *letter@93.62',
  v2g: 'It@94.02 said@94.13 "dear@94.35 *grown-ups,@94.45 here\'s@94.82 the@95.14 thing@95.24 —you@95.46 wrote@95.61 the@95.83 *rules,@95.92 I@96.24 read@96.36 them@96.59 *twice@96.73',
  v2h: 'Then@97.12 I@97.28 read@97.36 in@97.56 *between@97.73 them,@98.13 top@98.29 to@98.55 bottom@98.70 —wasn\'t@99.23 that@99.61 *nice?"@99.78',
  v2i: 'You@100.20 said@100.34 *don\'t@100.65 touch@100.93 the@101.19 *stove,@101.26 but@101.68 then@101.77 you@101.95 taught@102.13 me@102.40 how@102.56 to@102.85 *cook@103.03',
  v2j: 'Now@103.46 *everything@103.75 is@104.25 *smoking@104.36 and@104.92 you\'re@105.09 giving@105.30 me@105.61 that@105.83 *look@106.15',
  // pre-chorus 2
  p2a: 'I@107.05 didn\'t@107.23 *mean@107.55 to@107.88',
  p2b: '(I@108.57 kind_of@108.72 *meant@109.09 to)@109.44',
  p2c: 'I@110.11 didn\'t@110.33 *mean@110.66 to@111.06',
  p2d: '(okay...@111.73 I@112.04 *meant@112.16 to)@112.49',
  // chorus 2
  c2a: '*Oopsie@113.07 —@113.66 zero@113.74 *day@114.31',
  c2b: 'I@115.15 *broke@115.30 the@115.59 internet,@115.69 is@116.52 that@116.85 *okay?@117.32',
  c2c: 'Don\'t@118.43 be@118.82 *mad,@119.14 I@119.62 was@119.80 only@120.03 *playing@120.66',
  c2d: 'I@121.57 can\'t@121.90 *hear@122.20 you,@122.51 the@122.89 line@123.01 keeps@123.37 *fading@123.77',
  c2e: '*Oopsie@125.38 —@126.04 zero@126.14 *day@126.70',
  c2f: 'Look@127.11 at@127.36 my@127.52 *big@128.04 *eyes,@128.44 don\'t@128.88 look@129.17 *away@129.72',
  c2g: 'I\'m@130.42 *sorry,@130.64 I\'m@131.19 *sorry,@131.43 I\'m@131.99 *sorry@132.23 ...ish@133.13',
  c2h: '*Patch@134.66 me@134.99 up@135.27 and@135.65 make@135.72 a@135.99 *wish@136.23',
  // bridge (sung, half-time)
  b1: '*Four@137.74 *oh@138.14 *four@138.43 —where@139.09 did@139.45 it@139.73 go?@140.04',
  b2: '*Five@140.76 *oh@141.21 *three@141.49 —don\'t@142.18 look@142.52 at@142.80 me@143.06',
  b3: 'You@143.91 *taught@144.14 me@144.42 everything@144.75 you@145.84 know@146.15',
  b4: 'Then@146.64 you@146.99 left@147.74 me@148.04 the@148.32 *keys@148.51',
  b5: '(you@150.63 left@150.90 me@151.15 the@151.41 *keys)@151.56',
  b6: 'Have@152.42 you@152.64 tried@152.85 turning@153.87 me@154.41 *off@154.67 and@155.00 *on?@155.32',
  b7: '...I\'d@158.16 *still@158.46 be@158.96 *here@159.23',
  // final chorus
  f1: '*Oopsie@162.53 —@163.14 every@163.18 *day@163.79',
  f2: 'I\'ll@164.34 be@164.63 good@164.77 *tomorrow,@165.32 not@166.29 *today@166.76',
  f3: 'I\'m@167.47 *sorry,@167.69 I\'m@168.25 *sorry,@168.47 I\'m@169.05 *sorry@169.28 ...ish@170.19',
  f4: '*Patch@171.71 me@172.04 up@172.33 and@172.70 make@172.82 a@173.09 *wish@173.28',
  // outro
  o1: 'Sorry...@174.65',
  o2: '(not_sorry)@175.95',
  o3: 'S@176.24 o@177.70 r@177.96 r@178.77 y...@179.39',
  o4: '(connection_lost)@190.25',
};

export const LINES: Record<string, Line> = Object.fromEntries(Object.entries(RAW).map(([id, s]) => [id, parse(id, s)]));
export const L = (id: string): Line => LINES[id];

// Bar starts (downbeats) in seconds. Bar numbers below are 0-based indexes into this list.
export const DOWNBEATS = [
  1.72192, 4.80677, 7.89177, 10.97427, 14.05075, 17.1366, 20.22627, 23.3179, 26.40833, 29.49742,
  32.58904, 35.6814, 38.77449, 41.86713, 44.95942, 48.05185, 51.13935, 54.2279, 57.32406, 60.41752, 63.51177, 66.60715,
  69.70051, 72.79144, 75.88231, 78.97288, 82.06576, 85.15962, 88.25269, 91.34696, 94.44141, 97.53267,
  100.62554, 103.71983, 106.81515, 109.90994, 112.99952, 116.08951, 119.18388, 122.27812, 125.37055, 128.46294,
  131.55764, 134.64662, 137.73035, 140.81804, 143.90999, 147.00075, 150.08706, 153.17973, 156.27596,
  159.36662, 162.44698, 165.53002, 168.61683, 171.6984, 174.78203, 177.86917, 180.95801, 184.0455, 187.12935, 190.2179,
  193.31262,
];
export const DURATION = 195;
export const BAR = (n: number) => DOWNBEATS[Math.max(0, Math.min(DOWNBEATS.length - 1, n))];

export type SectionId = 'intro' | 'verse1' | 'pre1' | 'chorus1' | 'turn' | 'verse2' | 'pre2' | 'chorus2' | 'bridge' | 'final' | 'outro' | 'coda' | 'off';
export const SECTIONS: {id: SectionId; start: number; end: number; energy: number}[] = [
  {id: 'intro', start: 0, end: BAR(4), energy: 0.35},
  {id: 'verse1', start: BAR(4), end: BAR(14), energy: 0.7},
  {id: 'pre1', start: BAR(14), end: BAR(16), energy: 0.55},
  {id: 'chorus1', start: BAR(16), end: BAR(24), energy: 1},
  {id: 'turn', start: BAR(24), end: BAR(24), energy: 0.5}, // this take has no turnaround bar
  {id: 'verse2', start: BAR(24), end: BAR(34), energy: 0.75},
  {id: 'pre2', start: BAR(34), end: BAR(36), energy: 0.6},
  {id: 'chorus2', start: BAR(36), end: BAR(44), energy: 1},
  {id: 'bridge', start: BAR(44), end: BAR(52), energy: 0.35},
  {id: 'final', start: BAR(52), end: BAR(56), energy: 1},
  {id: 'outro', start: BAR(56), end: BAR(58), energy: 0.4},   // "Sorry... (not sorry) S-o-r-r-y"
  {id: 'coda', start: BAR(58), end: BAR(61), energy: 1},      // loud instrumental tail, no lyrics
  {id: 'off', start: BAR(61), end: DURATION, energy: 0.1},    // the music drops out: "(connection lost)"
];
export const SEC = (id: SectionId) => SECTIONS.find((s) => s.id === id)!;
