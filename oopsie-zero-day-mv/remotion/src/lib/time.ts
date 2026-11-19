// Song-time helpers. Everything on screen is a pure function of song time t (seconds).
import {useCurrentFrame, useVideoConfig, Easing, interpolate, random, spring} from 'remotion';
import {DOWNBEATS, DURATION} from '../song';
import beatmap from '../beatmap.json';

export const FPS = 30;

export const EASE = {
  out: Easing.bezier(0.16, 1, 0.3, 1),
  inOut: Easing.bezier(0.65, 0, 0.35, 1),
  in: Easing.bezier(0.7, 0, 0.84, 0),
  snap: Easing.bezier(0.34, 1.56, 0.64, 1),
  lin: (x: number) => x,
};

/** tween on song time: from → to over [start, start+dur] seconds */
export const tw = (t: number, start: number, dur: number, from = 0, to = 1, ease: (x: number) => number = EASE.out) =>
  interpolate(t, [start, start + Math.max(dur, 1e-4)], [from, to], {easing: ease, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/** spring that starts at song time `start` */
export const spr = (t: number, start: number, cfg: {damping?: number; stiffness?: number; mass?: number} = {}) =>
  spring({frame: (t - start) * FPS, fps: FPS, config: {damping: 13, stiffness: 170, mass: 0.6, ...cfg}});

/** 0 before a, 1 between, fading back to 0 at b (seconds) */
export const win = (t: number, a: number, b: number, fin = 0.12, fout = 0.12) =>
  Math.min(tw(t, a, fin, 0, 1), tw(t, b - fout, fout, 1, 0, EASE.in));

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const lerp = (a: number, b: number, k: number) => a + (b - a) * k;
export const rnd = (seed: string | number) => random(seed);
export const stepped = (t: number, perSec = 12) => Math.floor(t * perSec) / perSec;
export const jit = (seed: string, t: number, amp = 1.5, perSec = 12) => (random(`${seed}-${Math.floor(t * perSec)}`) - 0.5) * 2 * amp;

const lastLE = (a: number[], t: number) => {
  let lo = 0, hi = a.length - 1, r = -1;
  while (lo <= hi) { const m = (lo + hi) >> 1; if (a[m] <= t) { r = m; lo = m + 1; } else hi = m - 1; }
  return r;
};

type Map = {hits?: {kick?: number[]; snare?: number[]; hat?: number[]}; levels?: Record<string, number[]>; fps?: number};
const M = beatmap as Map;
const hit = (name: 'kick' | 'snare' | 'hat', t: number, decay: number, fallback: (b: Beat) => number) => {
  const a = M.hits?.[name];
  if (!a || !a.length) return null;
  const i = lastLE(a, t);
  return {env: i < 0 ? 0 : Math.exp(-(t - a[i]) / decay), age: i < 0 ? 99 : t - a[i], count: i + 1, next: i + 1 < a.length ? a[i + 1] - t : 99, fallback};
};
// How much the drums are "in" around time t (0..1): the mix level smoothed over about 1.5 s.
const DRIVE: number[] = (() => {
  const a = M.levels?.mix; if (!a) return [];
  const n = a.length, w = 22, out = new Array(n).fill(0); let sum = 0;
  const pre = [0]; for (let i = 0; i < n; i++) { sum += a[i]; pre.push(sum); }
  for (let i = 0; i < n; i++) { const lo = Math.max(0, i - w), hi = Math.min(n, i + w + 1); out[i] = (pre[hi] - pre[lo]) / (hi - lo); }
  return out;
})();
export const driveAt = (t: number) => {
  if (!DRIVE.length) return 1;
  const v = DRIVE[Math.max(0, Math.min(DRIVE.length - 1, Math.round(t * (M.fps ?? 30))))];
  return Math.max(0, Math.min(1, (v - 0.14) / 0.2));
};
const level = (name: string, t: number) => {
  const a = M.levels?.[name];
  if (!a) return null;
  const f = t * (M.fps ?? 30), i = Math.max(0, Math.min(a.length - 1, Math.floor(f))), j = Math.min(a.length - 1, i + 1);
  return a[i] + (a[j] - a[i]) * (f - Math.floor(f));
};

export type Beat = {
  t: number; bar: number; barPhase: number; beat: number; beatInBar: number; beatPhase: number; spb: number;
  kick: number; snare: number; hat: number; kickCount: number; snareCount: number; snareIn: number; kickIn: number;
  low: number; mid: number; high: number; mix: number; drive: number;
};

/** Everything a frame needs to know about the music at song time t. */
export const beatAt = (t: number): Beat => {
  const n = DOWNBEATS.length;
  const barLen0 = DOWNBEATS[1] - DOWNBEATS[0];
  let bar: number, barPhase: number, barLen: number;
  if (t < DOWNBEATS[0]) { bar = -1; barLen = barLen0; barPhase = 1 - (DOWNBEATS[0] - t) / barLen0; }
  else {
    bar = lastLE(DOWNBEATS, t);
    barLen = bar + 1 < n ? DOWNBEATS[bar + 1] - DOWNBEATS[bar] : DOWNBEATS[n - 1] - DOWNBEATS[n - 2];
    barPhase = Math.min(0.9999, (t - DOWNBEATS[bar]) / barLen);
  }
  const b4 = barPhase * 4, beatInBar = Math.floor(b4), beatPhase = b4 - beatInBar, spb = barLen / 4;
  const base: Beat = {t, bar, barPhase, beat: bar * 4 + b4, beatInBar, beatPhase, spb, kick: 0, snare: 0, hat: 0, kickCount: 0, snareCount: 0, snareIn: 99, kickIn: 99, low: 0, mid: 0, high: 0, mix: 0, drive: 0};
  // Until the real beat map is in, assume a trip-hop pattern: kick on 1 and 3, snare on 2 and 4.
  const age = beatPhase * spb;
  const K = hit('kick', t, 0.16, () => 0), S = hit('snare', t, 0.14, () => 0), H = hit('hat', t, 0.05, () => 0);
  const drive = bar < 0 ? 0 : driveAt(t);
  base.kick = K ? K.env : beatInBar % 2 === 0 ? Math.exp(-age / 0.16) * drive : 0;
  base.snare = S ? S.env : beatInBar % 2 === 1 ? Math.exp(-age / 0.14) * drive : 0;
  base.hat = H ? H.env : Math.exp(-((b4 * 2) % 1) * spb * 0.5 / 0.05);
  base.kickCount = K ? K.count : Math.max(0, bar * 2 + Math.floor(b4 / 2) + 1);
  base.snareCount = S ? S.count : Math.max(0, bar * 2 + Math.floor((b4 + 1) / 2));
  base.snareIn = S ? S.next : (beatInBar % 2 === 0 ? (1 - beatPhase) * spb : (2 - beatPhase) * spb);
  base.kickIn = K ? K.next : (beatInBar % 2 === 1 ? (1 - beatPhase) * spb : (2 - beatPhase) * spb);
  base.drive = drive;
  base.low = level('low', t) ?? base.kick * 0.8;
  base.mid = level('mid', t) ?? 0.5;
  base.high = level('high', t) ?? base.hat * 0.5;
  base.mix = level('mix', t) ?? 0.6;
  return base;
};

export const useT = () => useCurrentFrame() / FPS;
export const useBeat = () => beatAt(useT());

export const useLayout = () => {
  const {width: W, height: H} = useVideoConfig();
  const V = H > W;
  const u = Math.min(W, H) / 1080;
  /** pick a value by format: horizontal, vertical */
  const pick = <T,>(h: T, v: T): T => (V ? v : h);
  return {W, H, V, u, pick};
};
export {DURATION};
