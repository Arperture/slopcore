// Song timing. Everything on screen is a pure function of song time, and every cut is written in bars.
// data/timing.json is written by tools/build_timing.py from Suno's word alignment and beat analysis.
import timing from '../data/timing.json';

export type Line = {sec: string; s: number; e: number; text: string; words: number[]};
export const TITLE = timing.title as string;
export const LINES = timing.lines as unknown as Line[];
export const D = timing.downbeats as number[];
/** [name, start seconds, end seconds]. Names are the ones given to tools/build_timing.py: intro, v1, pre1, ch1, bridge, outro ... (ch* = chorus) */
export const SECTIONS = timing.sections as unknown as [string, number, number][];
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

/** Name of the section playing at song time t */
export const secAt = (t: number) => {
  let name = SECTIONS.length ? SECTIONS[0][0] : '';
  for (const [n, a] of SECTIONS) if (t >= a) name = n;
  return name;
};
export const isChorus = (sec: string) => sec.startsWith('ch');
/** The downbeat nearest to a song time (times before the first or after the last downbeat are left alone) */
export const snap = (t: number) => (t <= D[0] || t >= D[D.length - 1] ? t : bar(Math.round(barAt(t))));
/** Chorus ranges in seconds, snapped to downbeats so the hit on each chorus lands on the one */
export const CHORUSES: [number, number][] = SECTIONS.filter(([n]) => isChorus(n)).map(([, a, b]) => [snap(a), snap(b)]);
/** [start, end] of a section in seconds. A name that is not in the timing stops the render with a clear message,
 *  because a silently wrong time puts a gag at the start of the video. */
export const section = (name: string): [number, number] => {
  const s = SECTIONS.find(([n]) => n === name);
  if (!s) throw new Error(`No section named "${name}" in data/timing.json. Sections: ${SECTIONS.map(([n]) => n).join(', ')}`);
  return [s[1], s[2]];
};
