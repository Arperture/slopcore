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
  img: 'cu_coins',                       // public/img/<img>.jpg: a close-up with a readable expression
  line1: 'my AI agent took',                 // small line, white
  line2: 'IT ALL',                     // big line, accent colour: one or two short words
  tab: TITLE,                        // small label at the top
  pills: ['$0.00', 'Allow Always', '3:12 AM post'],
  // positions are tuned per video so nothing covers her eyes or mouth: check both stills before sending
  wide: {img: {right: -300, top: -330, width: 1010}, pills: [[1250, 60], [1380, 800], [930, 880]] as [number, number][]},
  tall: {img: {left: -80, top: -340, width: 1240}, textTop: 1105, pills: [[50, 285], [640, 335], [24, 1000]] as [number, number][]},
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
    <div style={{position: 'absolute', left: 88, top: 250, fontFamily: T.display, textTransform: 'uppercase', lineHeight: 0.98}}>
      <div style={{fontSize: 190, color: T.white, textShadow: hard}}>{THUMB.line1}</div>
      <div style={{fontSize: 430, color: T.accent, textShadow: `0 10px 0 ${INK}, 0 0 70px ${T.accent}80`, marginTop: -6, marginLeft: -8}}>{THUMB.line2}</div>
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
    <div style={{position: 'absolute', left: 0, right: 0, top: THUMB.tall.textTop, textAlign: 'center', fontFamily: T.display, textTransform: 'uppercase', lineHeight: 0.98}}>
      <div style={{fontSize: 160, color: T.white, textShadow: hard}}>{THUMB.line1}</div>
      <div style={{fontSize: 380, color: T.accent, textShadow: `0 10px 0 ${INK}, 0 0 70px ${T.accent}80`, marginTop: -4}}>{THUMB.line2}</div>
    </div>
  </AbsoluteFill>
);

/** Cover for one Short (1080x1920). Rendered with --props: {img, line1, line2, pills, imgTop?} */
export type ShortThumbProps = {img: string; line1: string; line2: string; pills: string[]; imgTop?: number};
export const ShortThumb: React.FC<ShortThumbProps> = ({img, line1, line2, pills, imgTop = -300}) => {
  const big = Math.min(330, Math.floor(1000 / (line2.length * 0.46)));
  const pos: [number, number][] = [[50, 270], [560, 990], [40, 1010]];
  return (
    <AbsoluteFill style={{background: INK}}>
      <div style={{position: 'absolute', width: 1240, height: 1240 * 16 / 9, left: -80, top: imgTop}}><Still src={img} pos="50% 50%" /></div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 420, background: 'linear-gradient(180deg, rgba(8,7,12,.72), rgba(8,7,12,0))'}} />
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1000, background: `linear-gradient(0deg, ${INK} 0%, ${INK} 14%, rgba(8,7,12,.9) 42%, rgba(8,7,12,0) 100%)`}} />
      <Tab size={46} style={{left: 0, right: 0, top: 150, justifyContent: 'center'}} />
      {pills.map((p, i) => <Pill key={i} i={i} x={pos[i][0]} y={pos[i][1]} s={i === 0 ? 1.05 : 0.92}>{p}</Pill>)}
      <div style={{position: 'absolute', left: 30, right: 30, top: 1120, textAlign: 'center', fontFamily: T.display, textTransform: 'uppercase', lineHeight: 0.98}}>
        <div style={{fontSize: 140, color: T.white, textShadow: hard}}>{line1}</div>
        <div style={{fontSize: big, color: T.accent, textShadow: `0 10px 0 ${INK}, 0 0 70px ${T.accent}80`, marginTop: 6}}>{line2}</div>
      </div>
    </AbsoluteFill>
  );
};
