import timing from '../data/timing.json';
export type Line = {sec: string; s: number; e: number; text: string; words: number[]};
export const LINES = timing.lines as Line[];
export const D = timing.downbeats as number[];
export const DURATION = timing.duration as number;
export const FPS = 30;
/** Song time of a (fractional) bar number */
export const bar = (n: number) => {
  const i = Math.max(0, Math.min(D.length - 2, Math.floor(n)));
  return D[i] + (n - i) * (D[i + 1] - D[i]);
};
/** Fractional bar number at a song time (the inverse of `bar`) */
export const barAt = (t: number) => {
  let i = 0;
  while (i < D.length - 2 && D[i + 1] <= t) i++;
  return i + (t - D[i]) / (D[i + 1] - D[i]);
};
/** 1 on each beat, falling to 0 within a quarter of the beat */
export const pulse = (t: number, sharp = 4) => Math.max(0, 1 - ((((barAt(t) * 4) % 1) + 1) % 1) * sharp);
