// Cover image for the vertical video (1080x1920). Everything that matters sits inside the
// centre 4:5 area so grid crops keep it.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import './fonts';
import {C, F} from './brand';
import {Face} from './lib/Face';
import {Bandaid, Heart, Sparkle, Star, Warn, Grain, sticker} from './lib/FX';
import {Win, Btn} from './lib/Win';

const Globe: React.FC<{size: number}> = ({size}) => {
  const crack = 'M100 0 L88 40 L112 74 L90 110 L110 150 L96 200';
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * 24} 8) rotate(${side * 12} 100 190)`} clipPath={`url(#tg${side})`}>
      <circle cx={100} cy={100} r={88} fill={C.cyan} stroke={C.ink} strokeWidth={9} />
      {[30, 58].map((r) => <ellipse key={r} cx={100} cy={100} rx={r} ry={88} fill="none" stroke={C.ink} strokeWidth={5} />)}
      {[60, 100, 140].map((y) => <path key={y} d={`M${100 - Math.sqrt(88 * 88 - (y - 100) ** 2)} ${y} H${100 + Math.sqrt(88 * 88 - (y - 100) ** 2)}`} stroke={C.ink} strokeWidth={5} />)}
      <path d="M48 62 q20 -18 40 0 t30 10 M120 130 q22 -10 34 8" fill="none" stroke={C.lime} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{overflow: 'visible'}}>
      <clipPath id="tg-1"><path d={`${crack} L-40 200 L-40 0Z`} /></clipPath>
      <clipPath id="tg1"><path d={`${crack} L240 200 L240 0Z`} /></clipPath>
      {half(-1)}{half(1)}
    </svg>
  );
};
const Sorry: React.FC<{x: number; y: number; rot: number; text: string; tone: 'pink' | 'err' | 'lav' | 'lime'}> = ({x, y, rot, text, tone}) => (
  <Win x={x} y={y} w={430} title="sorry.exe" u={0.95} rot={rot} tone={tone}>
    <div style={{display: 'flex', alignItems: 'center', gap: 14, padding: '12px 16px'}}>
      <Warn size={74} color={C.butter} />
      <div><div style={{fontFamily: F.blob, fontWeight: 700, fontSize: 46, color: C.ink, lineHeight: 1}}>{text}</div><div style={{marginTop: 10, display: 'flex'}}><Btn u={0.85} primary>ok</Btn></div></div>
    </div>
  </Win>
);
const fat = (size: number, fill: string): React.CSSProperties => ({fontFamily: F.fat, fontSize: size, lineHeight: 0.9, ...sticker(fill, C.ink, size * 0.15, size * 0.05)});

export const Thumb: React.FC = () => (
  <AbsoluteFill style={{background: C.hot, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: '50%', top: '52%', width: '300%', aspectRatio: '1', transform: 'translate(-50%,-50%) rotate(7deg)', background: `repeating-conic-gradient(${C.baby} 0 9deg, ${C.hot} 9deg 18deg)`, borderRadius: '50%'}} />
    <div style={{position: 'absolute', left: '50%', top: '52%', width: '170%', aspectRatio: '1', transform: 'translate(-50%,-50%)', background: `radial-gradient(circle, #fff 0%, rgba(255,194,236,.85) 28%, transparent 60%)`}} />
    {/* evidence, outside the 4:5 safe area */}
    <Sorry x={-70} y={70} rot={-7} text="so sorry" tone="pink" />
    <Sorry x={640} y={150} rot={6} text="my bad" tone="lav" />
    <Sorry x={-60} y={1640} rot={5} text="sorry :(" tone="err" />
    <Sorry x={600} y={1700} rot={-6} text="oopsie" tone="lime" />
    {/* the words */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 296, textAlign: 'center', transform: 'rotate(-4deg)'}}>
      <div style={fat(128, '#fff')}>I</div>
      <div style={{...fat(284, C.butter), marginTop: -10}}>BROKE</div>
      <div style={{...fat(128, '#fff'), marginTop: 0}}>THE INTERNET</div>
    </div>
    {/* the culprit */}
    <div style={{position: 'absolute', left: 1080 / 2 - 310, top: 990, transform: 'rotate(4deg)'}}>
      <Face size={620} id="thumb" body={C.baby} open={1} look={{x: 0, y: -0.25}} pupil={1.18} sparkle={1} blush={1} mouth="wobble" wob={0.6} tears={0.75} halo={0.72} brow={0.5} />
    </div>
    <div style={{position: 'absolute', left: 30, top: 1330, transform: 'rotate(-14deg)'}}><Globe size={330} /><div style={{position: 'absolute', left: 60, top: 100, transform: 'rotate(-20deg)'}}><Bandaid size={210} /></div></div>
    <div style={{position: 'absolute', right: 40, top: 1450, transform: 'rotate(7deg)', fontFamily: F.kid, fontWeight: 700, fontSize: 150, lineHeight: 1, color: C.lime, WebkitTextStroke: `22px ${C.ink}`, paintOrder: 'stroke fill'}}>sorry...ish</div>
    <Heart size={120} style={{position: 'absolute', left: 70, top: 1010, transform: 'rotate(-14deg)'}} />
    <Star size={130} style={{position: 'absolute', right: 60, top: 960, transform: 'rotate(12deg)'}} />
    <Sparkle size={110} color="#fff" stroke={C.ink} sw={6} style={{position: 'absolute', right: 70, top: 1250}} />
    <Sparkle size={80} color={C.cyan} stroke={C.ink} sw={7} style={{position: 'absolute', left: 130, top: 1200}} />
    <Grain t={0} opacity={0.08} />
  </AbsoluteFill>
);
