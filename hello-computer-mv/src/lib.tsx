// Shared building blocks: tween helpers, the media manifest, stills and clips with placeholders, and small
// reusable devices (chip, pill storm, grain). Nothing in here knows about the concept of the video.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, staticFile, interpolate, random, Easing} from 'remotion';
import manifest from '../public/manifest.json';
import {FPS} from './data';
import {T} from './theme';

/* ------------------------------- manifest ------------------------------- */
// public/manifest.json lists what is actually on disk (tools/manifest.py writes it). Anything a shot asks for that
// is not there yet is drawn as a labelled placeholder, so the edit can be cut before the footage exists.
type Manifest = {song: boolean; img: string[]; clips: string[]; inserts: string[]; key: string[]; wall: Record<string, number>; dur?: Record<string, number>};
const M = manifest as unknown as Manifest;
export const HAVE = {song: M.song, img: new Set(M.img), clips: new Set(M.clips), inserts: new Set(M.inserts), key: new Set(M.key)};
/** Small looping copies for the wall of screens: name -> frame count */
export const WALL = M.wall;
/** Length of each clip in seconds: name -> seconds (cut-outs as 'key/<name>') */
export const DUR: Record<string, number> = M.dur ?? {};

/* ------------------------------- helpers ------------------------------- */
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const out = Easing.bezier(0.16, 1, 0.3, 1);
/** Tween: 0..1 (or from..to) starting at time a, lasting d seconds */
export const tw = (t: number, a: number, d: number, from = 0, to = 1, e: (x: number) => number = out) =>
  interpolate(t, [a, a + Math.max(d, 1e-4)], [from, to], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
/** 0 -> 1 at a, back to 0 at b: for things that appear and leave */
export const inOut = (t: number, a: number, b: number) => Math.min(tw(t, a, 0.3), 1 - tw(t, b, 0.25, 0, 1, Easing.in(Easing.quad)));
export const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K' : String(Math.floor(n)));
export const cover: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};

/* ------------------------------- media ------------------------------- */
export const Placeholder: React.FC<{label: string; kind: string}> = ({label, kind}) => {
  const hue = Math.floor(random(label) * 360);
  return (
    <AbsoluteFill style={{background: `linear-gradient(160deg, hsl(${hue} 45% 24%), hsl(${(hue + 40) % 360} 50% 9%))`, alignItems: 'center', justifyContent: 'center'}}>
      <div style={{fontFamily: T.mono, fontSize: 64, lineHeight: 1.1, color: 'rgba(255,255,255,.8)', textAlign: 'center'}}>
        <div style={{fontSize: 40, opacity: 0.7}}>{kind}</div>{label}
      </div>
    </AbsoluteFill>
  );
};

/** A still from public/img, with an optional slow zoom (k runs 0..1 across the shot) */
export const Still: React.FC<{src: string; pos?: string; zoom?: [number, number]; k?: number}> = ({src, pos = '50% 35%', zoom = [1, 1], k = 0}) =>
  HAVE.img.has(src) ? (
    <Img src={staticFile(`img/${src}.jpg`)} style={{...cover, objectPosition: pos, transformOrigin: pos, transform: `scale(${zoom[0] + (zoom[1] - zoom[0]) * k})`}} />
  ) : <Placeholder label={src} kind="still" />;

/** A clip from public/clips. `start` and `frames` are in composition frames.
 *  A lip-sync clip passes `sync` (the song time its audio window starts at) and is then locked to song time:
 *  whatever frame the shot starts on, the mouth matches the music. If the shot starts before the window opens,
 *  the clip's source still holds until it does. Other clips start `from` seconds in. */
export const Vid: React.FC<{src: string; from?: number; start: number; frames: number; sync?: number; still?: string}> = ({src, from = 0, start, frames, sync, still}) => {
  const backup = still && HAVE.img.has(still) ? <Still src={still} /> : null;
  if (!HAVE.clips.has(src)) {
    // the clip is not made yet: show its source still, tagged so a contact sheet cannot pass it off as finished
    if (!backup) return <Placeholder label={src} kind={sync === undefined ? 'clip' : 'lip-sync'} />;
    return <>{backup}<div style={{position: 'absolute', left: 30, top: 30, background: 'rgba(8,7,12,.8)', color: T.white, fontFamily: T.mono, fontSize: 40, padding: '4px 16px'}}>{sync === undefined ? 'clip' : 'lip-sync'} to make: {src}</div></>;
  }
  const open = sync === undefined ? start : Math.max(start, Math.round(sync * FPS));     // first frame the clip can play
  const startFrom = sync === undefined ? Math.round(from * FPS) : open - Math.round(sync * FPS);
  return (
    <>
      {open > start ? backup : null}
      <Sequence from={open} durationInFrames={Math.max(1, frames - (open - start))} layout="none">
        <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} startFrom={startFrom} muted style={cover} />
      </Sequence>
    </>
  );
};

/* ------------------------------- devices ------------------------------- */
/** A small label that slides in: system messages, tags, counters */
export const Chip: React.FC<{children: React.ReactNode; x?: number; y: number; k: number; color?: string; size?: number}> = ({children, x = 44, y, k, color = T.white, size = 38}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, background: 'rgba(8,7,12,.78)', border: `2px solid ${color}`, borderRadius: 18, padding: '10px 22px', fontFamily: T.text, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap'}}>{children}</div>
);

/** Pills of text flying right to left between song times a and b: comments, notifications, error messages.
 *  `turn` (0..1) is the share of pills that say `turned` instead of `texts` once the stream is 60% through; it
 *  climbs to that from zero, so 1 means the stream has flipped completely for its last 40%.
 *  The band is y0 downward, `lanes` rows of 86 px. The default sits above her head in most vertical shots; widen
 *  it only after checking the stills, because a pill across the eyes reads as a mistake. */
export const Storm: React.FC<{t: number; a: number; b: number; n: number; texts: string[]; turned?: string[]; turn?: number; seed: string; w?: number; y0?: number; lanes?: number}> =
  ({t, a, b, n, texts, turned = [], turn = 0, seed, w = 1080, y0 = 170, lanes = 3}) => {
    if (b <= a) return null;
    if (t < a - 0.2 || t > b + 3 || !texts.length) return null;
    return (
      <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
        {Array.from({length: n}).map((_, i) => {
          const t0 = a + (i / n) * (b - a) + (random(`${seed}t${i}`) - 0.5) * 0.4;
          if (t < t0) return null;
          const speed = (420 + random(`${seed}s${i}`) * 420) * (w > 1600 ? 1.5 : 1);
          const x = w + 20 - (t - t0) * speed;
          if (x < -700) return null;
          const useTurned = turned.length > 0 && random(`${seed}k${i}`) < turn * clamp01((t0 - a) / (b - a) / 0.6);
          const txt = useTurned ? turned[Math.floor(random(`${seed}q${i}`) * turned.length)] : texts[Math.floor(random(`${seed}h${i}`) * texts.length)];
          const y = y0 + Math.floor(random(`${seed}y${i}`) * lanes) * 86;
          const big = random(`${seed}b${i}`) < 0.18;
          return (
            <div key={i} style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(8,7,12,.62)', borderRadius: 40, padding: big ? '12px 30px 12px 14px' : '8px 24px 8px 10px', whiteSpace: 'nowrap'}}>
              <div style={{width: big ? 52 : 40, height: big ? 52 : 40, borderRadius: 30, background: `hsl(${Math.floor(random(`${seed}c${i}`) * 360)} 45% 55%)`}} />
              <div style={{fontFamily: T.text, fontWeight: 700, fontSize: big ? 48 : 36, color: T.white}}>{txt}</div>
            </div>
          );
        })}
      </AbsoluteFill>
    );
  };

/** Text being typed: the part of `text` on screen at time t, when typing starts at `a` at `cps` characters a second */
export const typed = (text: string, t: number, a: number, cps = 18) => text.slice(0, Math.max(0, Math.floor((t - a) * cps)));

/** A labelled meter: battery, memory, health score. `v` runs 0..1, `k` is its appearance (0..1) */
export const Meter: React.FC<{label: string; v: number; x?: number; y: number; w?: number; k?: number; color?: string}> = ({label, v, x = 44, y, w = 420, k = 1, color = T.accent2}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: k, fontFamily: T.mono, fontSize: 40, color: T.white, textShadow: T.shadow}}>
    <div style={{display: 'flex', justifyContent: 'space-between'}}><span>{label}</span><span>{Math.round(clamp01(v) * 100)}%</span></div>
    <div style={{height: 14, background: 'rgba(255,255,255,.22)', borderRadius: 7, overflow: 'hidden', marginTop: 4}}><div style={{width: `${clamp01(v) * 100}%`, height: '100%', background: color}} /></div>
  </div>
);

/** Film grain, re-seeded 15 times a second */
export const Grain: React.FC<{t: number; amt: number}> = ({t, amt}) => {
  const k = Math.floor(t * 15);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: amt, mixBlendMode: 'overlay',
      backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -0.35'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>")}")`,
      backgroundPosition: `${Math.floor(random(`gx${k}`) * 300)}px ${Math.floor(random(`gy${k}`) * 300)}px`}} />
  );
};

/** Bands of colour for the few frames of a glitch cut. k runs 1 -> 0 */
export const GlitchBars: React.FC<{f: number; k: number; w?: number; h?: number}> = ({f, k, w = 1080, h = 1920}) => {
  if (k <= 0) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'difference', opacity: Math.min(1, k * 1.4)}}>
      {Array.from({length: 7}).map((_, i) => {
        const y = random(`gb${f}-${i}`) * h, bh = 12 + random(`gh${f}-${i}`) * 150 * k;
        const dx = (random(`gd${f}-${i}`) - 0.5) * 0.5 * w;
        return <div key={i} style={{position: 'absolute', left: dx, top: y, width: w, height: bh, background: i % 3 === 0 ? T.accent : i % 3 === 1 ? T.accent2 : T.white}} />;
      })}
    </AbsoluteFill>
  );
};
