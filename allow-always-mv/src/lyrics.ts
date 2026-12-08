// Editorial choices for the on-screen lyric. Line numbers are indexes into data/timing.json `lines`
// (tools/build_timing.py prints them).

/** Words to hit harder: line index -> word indexes. Bigger, coloured, slightly rotated. */
export const EMPH: Record<number, number[]> = {
  8: [2, 3], 20: [2, 3], 30: [2, 3], 12: [0, 1], 24: [0, 1], 34: [0, 1],
  15: [5], 17: [5], 32: [1, 2], 33: [3],
};

/** Lines that are not drawn as lyric because the concept layer shows them another way (as interface text, say) */
export const SKIP = new Set<number>([0, 1, 37]);

/** Sections sung quietly: small sentence-case type, centred, no beat effects */
export const QUIET = new Set<string>(['bridge']);

export const LYRIC = {
  left: 60, right: 60,         // side margins in the 1080-wide vertical design; raise `right` to clear a side rail
  bottom: 420,                 // distance from the bottom of the frame
  quietBottom: 330,
  size: {verse: 100, chorus: 124, quiet: 74},
  wideSize: {verse: 122, chorus: 150, quiet: 62},
  /** Move single lines out of the way of something on screen: line index -> CSS position */
  place: {} as Record<number, {bottom?: number; top?: number}>,
  widePlace: {} as Record<number, {bottom?: number; top?: number}>,
};
