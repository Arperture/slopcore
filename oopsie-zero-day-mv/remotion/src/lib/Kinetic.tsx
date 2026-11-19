// Kinetic lyric engine: each word lands just before it is sung; emphasis words hit harder.
import React from 'react';
import {C, F} from '../brand';
import {Line} from '../song';
import {spr, tw, EASE} from './time';

export type RapStyle = 'sticker' | 'kid' | 'term' | 'ghost';
type Props = {
  line: Line; t: number; end?: number; u: number; size: number; variant?: RapStyle;
  box: {x: number; y: number; w: number}; align?: 'center' | 'left'; accent?: string; fill?: string; kick?: number; lead?: number;
};
const LEAD = 0.07;

export const RapLine: React.FC<Props> = ({line, t, end, u, size, variant = 'sticker', box, align = 'center', accent = C.hot, fill, kick = 0, lead = LEAD}) => {
  const out = end ?? line.end;
  if (t < line.start - 0.25 || t > out + 0.05) return null;
  const exit = tw(t, out - 0.12, 0.12, 1, 0, EASE.in);
  const fam = variant === 'kid' ? F.kid : variant === 'term' ? F.term : F.blob;
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start',
      alignItems: 'baseline', columnGap: size * 0.3, rowGap: size * 0.1, opacity: exit, transform: `translateY(${(1 - exit) * -24 * u}px)`, zIndex: 50}}>
      {line.words.map((w, i) => {
        const at = w.s - lead;
        if (t < at) return <span key={i} style={{fontFamily: fam, fontSize: size, fontWeight: 700, visibility: 'hidden', display: 'inline-block', transform: w.hit ? 'scale(1.18)' : undefined, margin: w.hit ? `0 ${size * (0.1 + 0.05 * w.w.length)}px` : undefined}}>{w.w}</span>;
        const s = spr(t, at, {damping: w.hit ? 9 : 13, stiffness: w.hit ? 220 : 190});
        const age = t - at;
        const tilt = w.hit ? ((i % 2 ? 1 : -1) * 3) : 0;
        const base: React.CSSProperties = {fontFamily: fam, fontSize: size, fontWeight: 700, display: 'inline-block', lineHeight: 1.08, whiteSpace: 'nowrap',
          transform: `translateY(${(1 - s) * size * 0.5}px) rotate(${tilt * s}deg) scale(${(w.hit ? 1.18 : 1) * (0.7 + 0.3 * s) * (1 + (w.hit ? 0.05 * kick : 0))})`, margin: w.hit ? `0 ${size * (0.1 + 0.05 * w.w.length)}px` : undefined};
        let look: React.CSSProperties;
        if (variant === 'kid') {
          look = {color: w.hit ? accent : (fill ?? C.crayonInk), background: w.hit ? `linear-gradient(transparent 55%, ${C.butter} 55% 92%, transparent 92%)` : undefined, padding: `0 ${size * 0.06}px`};
        } else if (variant === 'term') {
          look = {color: w.hit ? '#fff' : (fill ?? C.phos), textShadow: `0 0 ${12 * u}px ${w.hit ? accent : (fill ?? C.phos)}`, fontWeight: 400};
        } else if (variant === 'ghost') {
          look = {color: w.hit ? accent : (fill ?? '#fff'), textShadow: `0 0 ${24 * u}px rgba(255,79,216,.55)`, opacity: 0.55 + 0.45 * Math.min(1, age * 4)};
        } else {
          look = {color: w.hit ? accent : (fill ?? '#fff'), WebkitTextStroke: `${size * 0.13}px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `${size * 0.06}px ${size * 0.07}px 0 ${C.ink}`};
        }
        return <span key={i} style={{...base, ...look}}>{w.w}</span>;
      })}
    </div>
  );
};

/** One word or short phrase as a hero element: springs in at `at`, optional exit at `out`. */
export const Pop: React.FC<{t: number; at: number; out?: number; children: React.ReactNode; style?: React.CSSProperties; from?: 'scale' | 'up' | 'down' | 'slam' | 'left' | 'right'; cfg?: {damping?: number; stiffness?: number; mass?: number}; dist?: number}> = ({t, at, out, children, style, from = 'scale', cfg, dist = 80}) => {
  if (t < at) return null;
  if (out !== undefined && t > out + 0.02) return null;
  const s = spr(t, at, cfg);
  const e = out !== undefined ? tw(t, out - 0.1, 0.1, 1, 0, EASE.in) : 1;
  const tf = from === 'scale' ? `scale(${s})` : from === 'slam' ? `scale(${1 + (1 - Math.min(1, s)) * 1.6})` : from === 'up' ? `translateY(${(1 - s) * dist}px)` : from === 'down' ? `translateY(${(s - 1) * dist}px)` : from === 'left' ? `translateX(${(s - 1) * dist}px)` : `translateX(${(1 - s) * dist}px)`;
  return <div style={{...style, opacity: Math.min(1, s * 2.5) * e * (typeof style?.opacity === 'number' ? style.opacity : 1), transform: `${style?.transform ?? ''} ${tf}`}}>{children}</div>;
};

/** Split a string into letters that cascade in. */
export const Letters: React.FC<{text: string; t: number; at: number; gap?: number; style?: React.CSSProperties; letter?: (i: number, s: number) => React.CSSProperties; cfg?: {damping?: number; stiffness?: number; mass?: number}}> = ({text, t, at, gap = 0.04, style, letter, cfg}) => (
  <span style={{display: 'inline-flex', ...style}}>
    {text.split('').map((ch, i) => {
      const s = spr(t, at + i * gap, cfg ?? {damping: 8, stiffness: 200});
      return <span key={i} style={{display: 'inline-block', whiteSpace: 'pre', transform: `translateY(${(1 - s) * -60}%) scale(${0.3 + 0.7 * s}, ${0.3 + 0.7 * s})`, opacity: Math.min(1, s * 3), ...(letter ? letter(i, s) : {})}}>{ch}</span>;
    })}
  </span>
);
