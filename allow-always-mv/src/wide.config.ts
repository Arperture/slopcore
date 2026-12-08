// Choices for the 16:9 cut. The performer's clips are 9:16, so the wide frame is built out of vertical panels
// instead of being cropped or pillarboxed. Which layout a shot gets depends on its song section:
//   carousel  verses and anything else: the live shot in the middle, the shots before and after it either side
//   thirds    choruses: three panels, the current shot in the middle and POOL clips (shots.ts) either side
//   wall      sections named in `wall`: rows of small screens sliding in opposite directions, the performer in front
//   quiet     sections in QUIET (lyrics.ts): one panel over a soft blurred copy of itself
export const WIDE = {
  /** Split choruses into thirds (needs two or more names in POOL; clips not made yet show as placeholders) */
  thirds: true,
  /** Sections that use the wall of screens, usually the last chorus: e.g. ['ch3']. Needs at least six wall tiles and inserts together
   *  (tools/bake.sh <name> --wall makes a tile); until then those sections fall back to the carousel. */
  wall: ['ch3'] as string[],
  /** Wall tiles to leave out (clip names), e.g. a quiet close-up that does not belong on the wall */
  wallExclude: ['l06', 'l07'] as string[],
  /** The performer cut out in front of the wall: public/key/<src>.webm (tools/key.py), placed in bars.
   *  `sync` = song time of a lip-sync clip's audio window; otherwise `from` = start offset in seconds.
   *  Without cutouts the current shot floats in a centre panel instead.
   *  While a cutout is on screen the cut list's own shot is NOT drawn (the wall and the cutout replace it), unless
   *  its bars are listed in `wallPanels`. One entry plays one stretch of one clip: a 10 s cut-out covers about five
   *  bars at 120 BPM, so a whole chorus needs several entries (different clips, or the same one from different `from`). */
  cutouts: [] as {src: string; a: number; b: number; from?: number; sync?: number; h?: number; bottom?: number}[],
  /** Bars (within wall sections) where the current shot floats as an opaque centre panel over the cutout: [a, b] */
  wallPanels: [] as [number, number][],
  /** Guest clips in the side panels of the thirds: key = `${panel}-${segment}` where panel is 0 (left) or 2 (right)
   *  and segment = floor(bar / 2); value = [clip, start offset]. e.g. {'0-10': ['x_guest', 3.0]} */
  guests: {} as Record<string, [string, number]>,
};
