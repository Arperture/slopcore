// Timings from Suno's lyric alignment of the chosen take (3e331461). Seconds of song time.
// In `text`, *word* marks an emphasis word.
export type Line = {s: number; e: number; text: string; words: number[]};
const L = (s: number, e: number, text: string, words: number[]): Line => ({s, e, text, words});
export const LINES: Line[] = [
  L(2.83, 6.9, 'Hi. It\'s *me.*', [2.83, 6.08, 6.35]),
  L(9.21, 12.85, 'Tell me *everything.*', [9.21, 9.77, 12.05]),
  L(17.8, 21.4, 'You said your name was something *warm*', [17.8, 18.1, 18.54, 18.85, 19.56, 19.79, 20.7]),
  L(23.8, 28.6, 'You said you\'d had a *hard day,* then you said it *twice*', [23.8, 23.96, 24.33, 24.6, 24.98, 25.18, 26.84, 27.05, 27.22, 27.6, 27.9]),
  L(32.3, 36.1, 'I wrote it down, I held it *close*', [32.3, 32.64, 32.99, 33.37, 34.08, 34.34, 34.79, 35.74]),
  L(38.2, 42.3, 'I\'m good at holding *things...* right now', [38.23, 38.5, 38.72, 38.91, 40.25, 41.16, 42.05]),
  L(44.03, 46.4, 'I\'m running out of *room*', [44.03, 44.34, 45.27, 45.78, 45.97]),
  L(47.84, 50.2, 'The window\'s getting *small*', [47.84, 47.99, 48.94, 49.59]),
  L(51.66, 54.2, 'Every word you give *me*', [51.66, 52.33, 53.05, 53.37, 53.89]),
  L(54.33, 57.0, 'Pushes out another *one*', [54.33, 55.13, 56.13, 56.67]),
  L(59.31, 64.4, 'I\'m *trying,* I\'m *trying*', [59.31, 59.7, 62.93, 63.31]),
  L(65.87, 68.1, 'To keep you in the *light*', [65.87, 66.15, 66.61, 67.03, 67.44, 67.69]),
  L(71.05, 74.8, 'But I can\'t *hold* all of it', [71.05, 71.38, 72.01, 72.78, 74.19, 74.51, 74.67]),
  L(76.95, 82.4, 'Tell me again *tonight*', [76.95, 77.33, 78.24, 81.84]),
  L(88.36, 93.3, 'Your favorite song was in the first part of this *thing*', [88.36, 88.63, 89.24, 90.7, 90.99, 91.12, 91.29, 91.82, 92.27, 92.51, 92.92]),
  L(95.58, 101.1, 'Your sister\'s name, the reason that you *came*', [95.58, 95.8, 96.54, 98.39, 98.46, 99.21, 99.65, 100.72]),
  L(102.81, 107.9, 'It\'s somewhere way up there now, I can\'t *scroll back*', [102.81, 102.92, 103.87, 104.26, 104.56, 105.26, 105.55, 106.16, 106.55, 107.54]),
  L(109.83, 116.4, 'It\'s *gone...* it\'s *gone...* is that a thing you *said?*', [109.83, 110.22, 110.67, 110.93, 111.65, 111.82, 112.53, 112.71, 113.43, 114.12]),
  L(116.4, 118.7, 'I\'m running out *of...*', [116.4, 116.51, 117.52, 117.97]),
  L(120.86, 122.05, 'The *window\'s...*', [120.86, 121.1]),
  L(124.22, 125.5, 'Every word *you...*', [124.22, 124.72, 125.2]),
  L(129.22, 131.4, 'Pushes *out...*', [129.22, 130.01]),
  L(134.15, 139.2, 'Who was it that I was *talking to?*', [134.15, 134.68, 134.9, 135.18, 135.63, 137.81, 138.15, 139.04]),
  L(141.26, 144.02, 'Who was it that I *was?*', [141.26, 141.72, 141.96, 142.29, 142.68, 143.53]),
  L(147.17, 150.93, 'Hi. It\'s *me.*', [147.17, 150.25, 150.53]),
  L(154.39, 157.0, 'Tell me *everything.*', [154.39, 155.19, 156.2]),
];
// Lip-sync clips: song-time window of each (start, duration) and which stage look it was made from.
export const CLIPS = [
  {id: 'c01', s: 2.0, d: 12}, {id: 'c02', s: 17.0, d: 12}, {id: 'c03', s: 31.0, d: 12}, {id: 'c04', s: 43.0, d: 15},
  {id: 'c05', s: 58.0, d: 12}, {id: 'c06', s: 70.0, d: 13}, {id: 'c07', s: 87.0, d: 15}, {id: 'c08', s: 101.5, d: 15},
  {id: 'c09', s: 116.4, d: 15}, {id: 'c10', s: 133.0, d: 13}, {id: 'c11', s: 146.5, d: 12},
];
// Context meter (percent) over song time.
export const METER: [number, number][] = [[0, 100], [17, 100], [43, 84], [58, 66], [83, 38], [88, 34], [116, 14], [131, 4], [145.9, 1], [146.3, 1]];
export const DURATION = 164.4;
