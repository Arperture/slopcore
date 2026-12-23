// Wide-only edit decisions. Use the cut list's rounded frame boundaries, not
// secAt(), which can identify a shot just before a section marker as the prior section.
import {bar, FPS} from './data';
import {Shot, POOL} from './shots';
import {WIDE} from './wide.config';

export type WideMode = typeof WIDE.layouts[number][1];
export const wideMode = (sh: Shot): WideMode => {
  let mode: WideMode = WIDE.layouts[0][1];
  for (const [a, next] of WIDE.layouts) if (sh.a >= a) mode = next;
  return sh.kind === 'black' ? 'black' : mode;
};

// Existing mouse clip inspection: held beige mouse at ~3.9s, blue scroll
// wheel at ~4.3s. Slip only the non-lipsynced modern mouse in Wide.
export const MOUSE_REVEAL = {hold1986: 3.9, fromToday: 2.5, holdToday: 4.3};
export const shotFrames = (sh: Shot) => [Math.round(bar(sh.a) * FPS), Math.round(bar(sh.b) * FPS)] as const;

// A single source interval per panel for the whole shot, with no duplicated
// foreground performance and enough source handles for the last displayed frame.
export const panelClips = (sh: Shot, count: number, available: ReadonlySet<string>, dur: Record<string, number>) => {
  const [fa, fb] = shotFrames(sh);
  const len = fb - fa;
  const used = new Set([sh.src, ...(sh.vids ?? []).map(([src]) => src)]);
  const candidates = POOL.filter((src) => available.has(src) && !used.has(src) &&
    Math.floor((dur[src] ?? 0) * FPS) >= len + 1);
  const seed = Math.floor(sh.a * 4);
  const rotated = candidates.map((_, i) => candidates[(i + seed) % candidates.length]);
  return rotated.slice(0, count).map((src, i) => {
    const maxStart = Math.max(0, Math.floor(dur[src] * FPS) - len - 1);
    return {src, from: Math.min(maxStart, Math.round((0.6 + ((seed + i * 3) % 7) * 0.63) * FPS)), start: fa, len};
  });
};
