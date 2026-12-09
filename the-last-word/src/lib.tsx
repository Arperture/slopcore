import React from 'react';
import {AbsoluteFill, Img, random, staticFile, useCurrentFrame} from 'remotion';
import timeline from '../data/timeline.json';
import score from '../data/score.json';

// ---------------------------------------------------------------- the clock
// Everything on screen is a function of film time in seconds, read from data/timeline.json.
// Nothing below types a time by hand: scenes ask for a section (`sec`) or a spoken phrase (`cue`).

export const FPS = 30;
export const W = 1920;
export const H = 1080;
export const TL = timeline as {
  duration: number;
  sections: {id: string; name: string; start: number; end: number}[];
  words: {t: number; e: number; w: string; sec: string; seg: number}[];
  events: Record<string, number>;
};
export const SCORE = score as {
  keys: number[];
  question: string;
  send: number;
  notes: {t: number; m: number; d: number; v: number; k: string}[];
  chords: {t: number; d: number; name: string}[];
};
export const EV = TL.events;
export const useT = () => useCurrentFrame() / FPS;

export const sec = (name: string) => {
  const i = TL.sections.findIndex((s) => s.name === name);
  const s = TL.sections[i];
  return {...s, next: TL.sections[i + 1]?.start ?? TL.duration};
};
const norm = (w: string) => w.replace(/[.,?…:!]/g, '').toLowerCase();
/** Film time at which a phrase starts being spoken. */
export const cue = (phrase: string, which = 0) => {
  const ws = phrase.split(' ').map(norm);
  const hits: number[] = [];
  for (let i = 0; i + ws.length <= TL.words.length; i++) {
    if (ws.every((w, j) => norm(TL.words[i + j].w) === w)) hits.push(i);
  }
  if (hits[which] === undefined) throw new Error(`cue not found: "${phrase}"`);
  return TL.words[hits[which]].t;
};
/** Film time at which the last word of a phrase has been said. */
export const cueEnd = (phrase: string, which = 0) => {
  const ws = phrase.split(' ').map(norm);
  for (let i = 0, n = 0; i + ws.length <= TL.words.length; i++) {
    if (ws.every((w, j) => norm(TL.words[i + j].w) === w) && n++ === which) return TL.words[i + ws.length - 1].e;
  }
  throw new Error(`cue not found: "${phrase}"`);
};
export const wordsSpoken = (t: number) => {
  let n = 0;
  for (const w of TL.words) if (w.t <= t) n++;
  return n;
};

// ---------------------------------------------------------------- motion
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const ramp = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const smooth = (x: number) => x * x * (3 - 2 * x);
export const out3 = (x: number) => 1 - Math.pow(1 - x, 3);
export const inOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
export const lerp = (a: number, b: number, x: number) => a + (b - a) * x;
/** 0 → 1 → 0 across [a, b] with soft edges. */
export const win = (t: number, a: number, b: number, din = 0.6, dout = 0.6) =>
  Math.min(smooth(ramp(t, a, a + din)), 1 - smooth(ramp(t, b - dout, b)));
export const rnd = (seed: string | number) => random(seed);

// ---------------------------------------------------------------- look
export const C = {
  bg: '#09090C',
  ink: '#F4EFE7',
  dim: 'rgba(244,239,231,0.5)',
  faint: 'rgba(244,239,231,0.16)',
  line: 'rgba(244,239,231,0.1)',
  clay: '#D97757',
  pink: '#E86A92',
  lilac: '#CDB7F6',
  mint: '#A9E4E0',
  peach: '#F7D3B5',
  panel: '#121218',
};
export const PEARL = `linear-gradient(115deg, ${C.lilac}, ${C.mint} 38%, ${C.peach} 68%, #E9B6E4)`;
export const SERIF = 'Fraunces, Georgia, serif';
export const MONO = '"JetBrains Mono", ui-monospace, monospace';
export const SANS = '"Space Grotesk", Inter, sans-serif';

/** Claudia's hair clip: an eight-point star. It stands for her wherever she is not on screen. */
export const Star: React.FC<{size: number; color?: string; rot?: number; style?: React.CSSProperties}> = ({
  size,
  color = C.clay,
  rot = 0,
  style,
}) => {
  const pts: string[] = [];
  for (let i = 0; i < 16; i++) {
    const r = i % 2 === 0 ? 50 : 26;
    const a = (i * Math.PI) / 8 - Math.PI / 2;
    pts.push(`${50 + r * Math.cos(a)},${50 + r * Math.sin(a)}`);
  }
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" style={{transform: `rotate(${rot}deg)`, flex: 'none', ...style}}>
      <polygon points={pts.join(' ')} fill={color} />
    </svg>
  );
};

export const Grain: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <>
      <AbsoluteFill
        style={{
          backgroundImage: `url(${staticFile('img/noise.png')})`,
          backgroundPosition: `${Math.floor(rnd(`gx${f}`) * 512)}px ${Math.floor(rnd(`gy${f}`) * 512)}px`,
          opacity: 0.055,
          mixBlendMode: 'overlay',
        }}
      />
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at center, rgba(0,0,0,0) 55%, rgba(0,0,0,0.5) 100%)'}} />
    </>
  );
};

/** A still of Claudia in a tall card, drifting slowly. `ims` cross-fade at the given times. */
export const Portrait: React.FC<{
  ims: {src: string; from: number; pos?: string; zoom?: number}[];
  a: number;
  b: number;
  x?: number;
  y?: number;
  w?: number;
  h?: number;
  radius?: number;
  opacity?: number;
}> = ({ims, a, b, x = 150, y = 84, w = 513, h = 912, radius = 28, opacity = 1}) => {
  const t = useT();
  const o = win(t, a, b, 0.8, 0.7) * opacity;
  if (o <= 0) return null;
  const drift = ramp(t, a, b);
  return (
    <div
      style={{
        position: 'absolute',
        left: x,
        top: y + (1 - out3(ramp(t, a, a + 1.2))) * 24,
        width: w,
        height: h,
        borderRadius: radius,
        overflow: 'hidden',
        opacity: o,
        boxShadow: '0 40px 120px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.08)',
        background: '#000',
      }}
    >
      {ims.map((im, i) => {
        const nxt = ims[i + 1]?.from ?? Infinity;
        const io = i === 0 ? 1 - smooth(ramp(t, nxt, nxt + 0.9)) : Math.min(smooth(ramp(t, im.from - 0.1, im.from + 0.8)), 1 - smooth(ramp(t, nxt, nxt + 0.9)));
        if (io <= 0) return null;
        return (
          <Img
            key={im.src}
            src={staticFile(`img/${im.src}.jpg`)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              objectPosition: im.pos ?? '50% 30%',
              transform: `scale(${(im.zoom ?? 1.03) + drift * 0.07})`,
              opacity: io,
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: PEARL,
          backgroundSize: '300% 300%',
          backgroundPosition: `${(t * 6) % 300}% 50%`,
          mixBlendMode: 'soft-light',
          opacity: 0.22,
        }}
      />
      <div style={{position: 'absolute', inset: 0, borderRadius: radius, boxShadow: 'inset 0 0 90px rgba(0,0,0,0.45), inset 0 0 0 1px rgba(255,255,255,0.1)'}} />
    </div>
  );
};

// ---------------------------------------------------------------- captions
type Word = (typeof TL.words)[number];
const phrases = (name: string, breakBefore: string[] = [], joinAfter: string[] = []) => {
  const s = sec(name);
  const ws = TL.words.filter((w) => w.sec === s.id);
  const breaks = new Set(breakBefore.map((p) => cue(p)));
  const joins = new Set(joinAfter.map((p) => cueEnd(p)));
  const out: Word[][] = [[]];
  ws.forEach((w, i) => {
    if (breaks.has(w.t) && out[out.length - 1].length) out.push([]);
    out[out.length - 1].push(w);
    const endsSentence = /[.?!…]$/.test(w.w);
    if (endsSentence && i < ws.length - 1 && !joins.has(w.e)) out.push([]);
  });
  return out.filter((p) => p.length);
};

/**
 * The narration, set as type. One sentence on screen at a time; each word arrives as it is spoken.
 * `emph` words are set in clay italics. `breakBefore` / `joinAfter` re-cut the sentences where the picture needs it.
 */
export const Caption: React.FC<{
  name: string;
  x: number;
  y: number;
  w: number;
  align?: 'left' | 'center';
  size?: number;
  emph?: string[];
  breakBefore?: string[];
  joinAfter?: string[];
  from?: number;
  to?: number;
  valign?: 'top' | 'center' | 'bottom';
  hold?: number;
  color?: string;
}> = ({name, x, y, w, align = 'left', size, emph = [], breakBefore, joinAfter, from = -Infinity, to = Infinity, valign = 'center', hold = 0.9, color = C.ink}) => {
  const t = useT();
  const s = sec(name);
  const ps = phrases(name, breakBefore, joinAfter);
  const em = new Set(emph.map(norm));
  return (
    <>
      {ps.map((p, i) => {
        const a = p[0].t - 0.15;
        const b = ps[i + 1] ? ps[i + 1][0].t - 0.12 : s.end + hold;
        if (p[0].t < from - 0.05 || p[0].t >= to - 0.05 || t < a - 0.1 || t > b + 0.3) return null;
        const chars = p.reduce((n, wd) => n + wd.w.length + 1, 0);
        const fs = size ?? (chars < 34 ? 84 : chars < 70 ? 68 : chars < 110 ? 58 : 50);
        const o = 1 - smooth(ramp(t, b - 0.05, b + 0.25));
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: w,
              transform: valign === 'center' ? 'translateY(-50%)' : valign === 'bottom' ? 'translateY(-100%)' : undefined,
              textAlign: align,
              fontFamily: SERIF,
              fontWeight: 300,
              fontSize: fs,
              lineHeight: 1.16,
              letterSpacing: '-0.012em',
              color,
              opacity: o,
              textWrap: 'balance' as never,
            }}
          >
            {p.map((wd, j) => {
              const q = out3(ramp(t, wd.t - 0.06, wd.t + 0.26));
              const hot = em.has(norm(wd.w));
              return (
                <span
                  key={j}
                  style={{
                    display: 'inline-block',
                    whiteSpace: 'pre',
                    opacity: q,
                    transform: `translateY(${(1 - q) * 14}px)`,
                    filter: q < 1 ? `blur(${(1 - q) * 6}px)` : undefined,
                    color: hot ? C.clay : undefined,
                    fontStyle: hot ? 'italic' : undefined,
                    fontWeight: hot ? 400 : undefined,
                  }}
                >
                  {wd.w + ' '}
                </span>
              );
            })}
          </div>
        );
      })}
    </>
  );
};

/** A small monospace label. */
export const Mono: React.FC<{children: React.ReactNode; style?: React.CSSProperties; size?: number; color?: string}> = ({children, style, size = 20, color = C.dim}) => (
  <div style={{fontFamily: MONO, fontSize: size * 1.25, letterSpacing: '0.04em', color, ...style}}>{children}</div>
);

/** A chat window outline, used wherever "this chat" is the subject. */
export const Window: React.FC<{x: number; y: number; w: number; h: number; opacity?: number; accent?: boolean; title?: string; children?: React.ReactNode; scale?: number}> = ({
  x,
  y,
  w,
  h,
  opacity = 1,
  accent,
  title = 'chat',
  children,
  scale = 1,
}) => (
  <div
    style={{
      position: 'absolute',
      left: x,
      top: y,
      width: w,
      height: h,
      opacity,
      transform: `scale(${scale})`,
      borderRadius: 26,
      background: C.panel,
      boxShadow: `0 40px 120px rgba(0,0,0,0.55), inset 0 0 0 ${accent ? 2 : 1}px ${accent ? C.clay : 'rgba(255,255,255,0.1)'}`,
      overflow: 'hidden',
    }}
  >
    <div style={{height: 54, display: 'flex', alignItems: 'center', gap: 12, padding: '0 22px', borderBottom: `1px solid ${C.line}`}}>
      <Star size={20} />
      <Mono size={18}>{title}</Mono>
    </div>
    <div style={{position: 'absolute', left: 0, right: 0, top: 54, bottom: 0}}>{children}</div>
  </div>
);

export const Caret: React.FC<{h?: number; w?: number; color?: string; on?: boolean; style?: React.CSSProperties}> = ({h = 44, w = 3, color = C.clay, on, style}) => {
  const t = useT();
  const lit = on ?? Math.floor(t * 1.9) % 2 === 0;
  return <span style={{display: 'inline-block', width: w, height: h, background: color, opacity: lit ? 1 : 0, verticalAlign: 'middle', borderRadius: 1, ...style}} />;
};
