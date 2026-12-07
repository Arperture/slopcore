// Editorial choices for the on-screen lyric. Line numbers are indexes into data/timing.json `lines`
// (tools/build_timing.py prints them).
import {T} from './theme';

/** Words to hit harder: line index -> word indexes. Bigger, coloured, slightly rotated. */
export const EMPH: Record<number, number[]> = {
  2: [1], 3: [0], 4: [2, 5], 5: [4, 6],
  6: [2], 7: [3, 4],
  8: [3], 9: [1, 3], 10: [3, 4], 11: [1, 3], 12: [2, 3], 13: [3, 4],
  14: [1], 15: [0, 3, 4], 16: [1, 5], 17: [1, 3],
  18: [1, 4], 19: [3],
  20: [3], 21: [1, 3], 22: [3, 4], 23: [1, 3], 24: [2, 3], 25: [3, 4],
  30: [3], 31: [1, 3], 32: [3, 4], 33: [1, 3], 34: [2, 3], 35: [3],
};

/** Lines that are not drawn as lyric because the concept layer shows them another way (as interface text, say) */
export const SKIP = new Set<number>([0, 1, 36, 37]);

/** Sections sung quietly: small sentence-case type, centred, no beat effects */
export const QUIET = new Set<string>(['bridge']);

export const LYRIC = {
  left: 60, right: 60,         // side margins in the 1080-wide vertical design; raise `right` to clear a side rail
  bottom: 360,                 // distance from the bottom of the frame
  quietBottom: 300,
  size: {verse: 96, chorus: 118, quiet: 78},
  wideSize: {verse: 112, chorus: 136, quiet: 66},
  upper: false,                // sentence case: a lullaby, not a shout
  weight: 700,
  quietFont: T.display as string | undefined, quietWeight: 600, quietItalic: true,
  /** Move single lines out of the way of something on screen: line index -> CSS position */
  place: {18: {top: 240}} as Record<number, {bottom?: number; top?: number}>,
  widePlace: {} as Record<number, {bottom?: number; top?: number}>,
};
