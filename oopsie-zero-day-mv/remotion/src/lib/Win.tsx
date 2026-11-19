// "kawaii95" window chrome: a retro desktop window in the brand palette.
import React from 'react';
import {C, F} from '../brand';

export type WinProps = {
  x: number; y: number; w: number; h?: number; title: string; u: number;
  pop?: number;            // 0..1 entrance progress (spring)
  rot?: number; shake?: number; z?: number; tone?: 'pink' | 'err' | 'lav' | 'dark' | 'lime';
  children?: React.ReactNode; bodyStyle?: React.CSSProperties; opacity?: number;
};
const TONES = {
  pink: [C.hot, C.lav], err: [C.err, '#FF8A3D'], lav: [C.w95title, C.cyan], dark: [C.plum, C.ink], lime: ['#3BB273', C.lime],
};
export const Win: React.FC<WinProps> = ({x, y, w, h, title, u, pop = 1, rot = 0, shake = 0, z = 1, tone = 'pink', children, bodyStyle, opacity = 1}) => {
  const [a, b] = TONES[tone];
  const bar = 46 * u, bw = 4 * u;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, zIndex: z, opacity: opacity * Math.min(1, pop * 3),
      transform: `translate(${shake}px, 0) rotate(${rot}deg) scale(${0.55 + 0.45 * pop})`, transformOrigin: '50% 60%',
      background: C.w95light, border: `${bw}px solid ${C.ink}`, borderRadius: 14 * u, boxShadow: `${10 * u}px ${10 * u}px 0 rgba(18,8,31,.55)`, overflow: 'hidden', display: 'flex', flexDirection: 'column'}}>
      <div style={{height: bar, flex: 'none', background: `linear-gradient(90deg, ${a}, ${b})`, borderBottom: `${bw}px solid ${C.ink}`, display: 'flex', alignItems: 'center', padding: `0 ${12 * u}px`, gap: 8 * u}}>
        <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: 24 * u, color: '#fff', textShadow: `${2 * u}px ${2 * u}px 0 ${C.ink}`, flex: 1, whiteSpace: 'nowrap', overflow: 'hidden'}}>{title}</div>
        {['#FFF36B', '#5CF2FF', '#FF2E4D'].map((c, i) => <div key={i} style={{width: 22 * u, height: 22 * u, borderRadius: 6 * u, background: c, border: `${3 * u}px solid ${C.ink}`}} />)}
      </div>
      <div style={{flex: 1, position: 'relative', ...bodyStyle}}>{children}</div>
    </div>
  );
};

export const Btn: React.FC<{u: number; children: React.ReactNode; primary?: boolean; pressed?: boolean; style?: React.CSSProperties}> = ({u, children, primary, pressed, style}) => (
  <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: 24 * u, padding: `${8 * u}px ${22 * u}px`, borderRadius: 10 * u, border: `${4 * u}px solid ${C.ink}`,
    background: primary ? C.hot : C.w95, color: primary ? '#fff' : C.ink, boxShadow: pressed ? 'none' : `${4 * u}px ${4 * u}px 0 ${C.ink}`, transform: pressed ? `translate(${4 * u}px, ${4 * u}px)` : undefined, whiteSpace: 'nowrap', ...style}}>{children}</div>
);

export const Bar: React.FC<{u: number; k: number; color?: string; h?: number}> = ({u, k, color = C.hot, h = 34}) => (
  <div style={{height: h * u, border: `${4 * u}px solid ${C.ink}`, borderRadius: 8 * u, background: '#fff', overflow: 'hidden'}}>
    <div style={{height: '100%', width: `${Math.max(0, Math.min(1, k)) * 100}%`, background: `repeating-linear-gradient(90deg, ${color} 0 ${18 * u}px, transparent ${18 * u}px ${24 * u}px)`}} />
  </div>
);
