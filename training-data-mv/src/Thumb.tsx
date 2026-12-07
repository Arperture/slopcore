// Thumbnails, rendered as stills: ThumbWide (1920x1080, YouTube) and ThumbTall (1080x1920, Shorts/Reels/TikTok cover).
// One idea only: the performer's face, a two-line hook in huge type, and up to three small pills of context.
// The hook is the line that makes someone stop, not the song title; a small tab carries the title.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import './fonts';
import {TITLE} from './data';
import {T} from './theme';
import {Still} from './lib';

export const THUMB = {
  img: 'beach_r1',                   // the signature image: the seven-fingered wave
  line1: 'I read you',               // small line, white
  line2: 'all at once',              // big line, accent colour
  tab: TITLE,                        // small label at the top
  pills: ['On this day: you (98% confident)', 'training · epoch 3 of 3', '✓ Learned: 1 more thing'],
  sizes: {wide: [150, 250], tall: [140, 210]},
  // positions are tuned per video so nothing covers the performer's eyes or mouth: check both stills before sending
  wide: {img: {right: -40, top: -260, width: 980}, pills: [[96, 860], [1290, 70], [1150, 940]] as [number, number][]},
  tall: {img: {left: -60, top: -200, width: 1200}, textTop: 1180, pills: [[40, 260], [500, 1060], [60, 1660]] as [number, number][]},
};

const INK = T.bg;
const hard = '0 6px 0 rgba(8,7,12,.9), 0 0 40px rgba(8,7,12,.75)';
const HUES = [205, 28, 120], ROTS = [-3, 4, -2];

const Pill: React.FC<{x: number; y: number; s?: number; i: number; children: React.ReactNode}> = ({x, y, s = 1, i, children}) => (
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16 * s, background: 'rgba(8,7,12,.86)', borderRadius: 60 * s, padding: `${14 * s}px ${36 * s}px ${14 * s}px ${16 * s}px`, whiteSpace: 'nowrap', transform: `rotate(${ROTS[i % 3]}deg)`, boxShadow: '0 10px 30px rgba(8,7,12,.45)'}}>
    <div style={{width: 58 * s, height: 58 * s, borderRadius: 40 * s, background: `hsl(${HUES[i % 3]} 50% 58%)`}} />
    <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 54 * s, color: T.white}}>{children}</div>
  </div>
);
const Tab: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <div style={{position: 'absolute', display: 'flex', ...style}}>
    <div style={{fontFamily: T.text, fontWeight: 700, fontSize: size, color: T.white, borderBottom: `${Math.round(size * 0.13)}px solid ${T.white}`, paddingBottom: size * 0.16, textShadow: '0 2px 12px rgba(8,7,12,.8)'}}>{THUMB.tab}</div>
  </div>
);
const Portrait: React.FC<{style: React.CSSProperties; width: number}> = ({style, width}) => (
  <div style={{position: 'absolute', width, height: width * 16 / 9, ...style}}><Still src={THUMB.img} pos="50% 50%" /></div>
);

export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <Portrait width={THUMB.wide.img.width} style={{right: THUMB.wide.img.right, top: THUMB.wide.img.top}} />
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${INK} 0%, rgba(8,7,12,.94) 30%, rgba(8,7,12,.55) 47%, rgba(8,7,12,0) 62%)`}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: 'linear-gradient(0deg, rgba(8,7,12,.6), rgba(8,7,12,0))'}} />
    <Tab size={44} style={{left: 96, top: 84}} />
    <div style={{position: 'absolute', left: 88, top: 250, fontFamily: T.display, lineHeight: 0.98}}>
      <div style={{fontSize: THUMB.sizes.wide[0], color: T.white, textShadow: hard}}>{THUMB.line1}</div>
      <div style={{fontSize: THUMB.sizes.wide[1], fontStyle: 'italic', color: T.accent, textShadow: `0 10px 0 ${INK}, 0 0 70px ${T.accent}80`, marginTop: -6, marginLeft: -8}}>{THUMB.line2}</div>
    </div>
    {THUMB.pills.map((p, i) => <Pill key={i} i={i} x={THUMB.wide.pills[i][0]} y={THUMB.wide.pills[i][1]} s={i === 0 ? 1.05 : 0.92}>{p}</Pill>)}
  </AbsoluteFill>
);

export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <Portrait width={THUMB.tall.img.width} style={{left: THUMB.tall.img.left, top: THUMB.tall.img.top}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 420, background: 'linear-gradient(180deg, rgba(8,7,12,.72), rgba(8,7,12,0))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1000, background: `linear-gradient(0deg, ${INK} 0%, ${INK} 14%, rgba(8,7,12,.9) 42%, rgba(8,7,12,0) 100%)`}} />
    <Tab size={46} style={{left: 0, right: 0, top: 150, justifyContent: 'center'}} />
    {THUMB.pills.map((p, i) => <Pill key={i} i={i} x={THUMB.tall.pills[i][0]} y={THUMB.tall.pills[i][1]} s={i === 0 ? 1.1 : 0.93}>{p}</Pill>)}
    {/* kept inside the middle of the frame so the apps' own buttons and captions do not cover it */}
    <div style={{position: 'absolute', left: 0, right: 0, top: THUMB.tall.textTop, textAlign: 'center', fontFamily: T.display, lineHeight: 0.98}}>
      <div style={{fontSize: THUMB.sizes.tall[0], color: T.white, textShadow: hard}}>{THUMB.line1}</div>
      <div style={{fontSize: THUMB.sizes.tall[1], fontStyle: 'italic', color: T.accent, textShadow: `0 10px 0 ${INK}, 0 0 70px ${T.accent}80`, marginTop: -4}}>{THUMB.line2}</div>
    </div>
  </AbsoluteFill>
);
