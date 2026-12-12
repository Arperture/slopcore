// Editorial choices for the on-screen lyric. Line numbers are indexes into data/timing.json `lines`
// (tools/build_timing.py prints them).

/** Words to hit harder: line index -> word indexes. Bigger, coloured, slightly rotated. */
export const EMPH: Record<number, number[]> = {
  2: [0, 1, 2], 5: [2, 4], 6: [1, 2], 8: [3, 4], 9: [1, 2], 10: [2, 4], 12: [1, 4], 16: [2, 3, 4, 5],
  18: [1, 2], 20: [3, 4], 21: [1, 2], 22: [2, 4], 24: [1, 4], 28: [2, 3], 29: [2], 30: [3, 4], 31: [1, 2], 32: [2, 4], 33: [0, 1], 34: [1, 4],
};

/** Sung "A I", shown "AI": a token in JOIN[0] followed by one whose letters are JOIN[1] is drawn as one word,
 *  on the first word's time (the emphasis of either applies). */
export const JOIN: [string, string][] = [['A', 'I']];

/** Lines that are not drawn as lyric because the concept layer shows them another way (as interface text, say) */
export const SKIP = new Set<number>([0]);   // line 0 is typed on the recap card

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
