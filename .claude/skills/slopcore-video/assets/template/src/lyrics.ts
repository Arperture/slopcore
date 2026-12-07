// Editorial choices for the on-screen lyric. Line numbers are indexes into data/timing.json `lines`
// (tools/build_timing.py prints them).

/** Words to hit harder: line index -> word indexes. Bigger, coloured, slightly rotated. */
export const EMPH: Record<number, number[]> = {
  // 2: [3, 9],
};

/** Lines that are not drawn as lyric because the concept layer shows them another way (as interface text, say) */
export const SKIP = new Set<number>([]);

/** Sections sung quietly: small sentence-case type, centred, no beat effects */
export const QUIET = new Set<string>([]);

export const LYRIC = {
  left: 60, right: 60,         // side margins in the 1080-wide vertical design; raise `right` to clear a side rail
  bottom: 420,                 // distance from the bottom of the frame
  quietBottom: 330,
  size: {verse: 100, chorus: 124, quiet: 74},
  wideSize: {verse: 122, chorus: 150, quiet: 62},
  /** Type options (all optional): upper false keeps sentence case; weight sets the display weight;
   *  quietFont / quietWeight / quietItalic restyle the quiet sections (e.g. T.display, 600, true for a serif italic) */
  upper: undefined as boolean | undefined,
  weight: undefined as number | undefined,
  quietFont: undefined as string | undefined,
  quietWeight: undefined as number | undefined,
  quietItalic: undefined as boolean | undefined,
  /** Move single lines out of the way of something on screen: line index -> CSS position */
  place: {} as Record<number, {bottom?: number; top?: number}>,
  widePlace: {} as Record<number, {bottom?: number; top?: number}>,
};
