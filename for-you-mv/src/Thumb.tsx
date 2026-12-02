// Thumbnails for "For You". One idea: her smirk, the comments calling her slop, and the line she sings back.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import './fonts';
import {PINK, WHITE, SG} from './Feed';

const INK = '#08070C';
const hard = '0 6px 0 rgba(8,7,12,.9), 0 0 40px rgba(8,7,12,.75)';

/** A hate comment pill, the same look as the comments that fly past in the video */
const Hate: React.FC<{x: number; y: number; s?: number; hue: number; rot?: number; children: React.ReactNode}> = ({x, y, s = 1, hue, rot = 0, children}) => (
  <div style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 16 * s, background: 'rgba(8,7,12,.86)', borderRadius: 60 * s, padding: `${14 * s}px ${36 * s}px ${14 * s}px ${16 * s}px`, whiteSpace: 'nowrap', transform: `rotate(${rot}deg)`, boxShadow: '0 10px 30px rgba(8,7,12,.45)'}}>
    <div style={{width: 58 * s, height: 58 * s, borderRadius: 40 * s, background: `hsl(${hue} 50% 58%)`}} />
    <div style={{fontFamily: SG, fontWeight: 700, fontSize: 54 * s, color: WHITE}}>{children}</div>
  </div>
);

/** The app's top tabs, with For You selected: this is the song title */
const Tabs: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <div style={{position: 'absolute', display: 'flex', gap: size * 1.3, alignItems: 'flex-start', ...style}}>
    <div style={{fontFamily: SG, fontWeight: 500, fontSize: size, color: 'rgba(255,255,255,.62)', textShadow: '0 2px 12px rgba(8,7,12,.8)'}}>Following</div>
    <div style={{fontFamily: SG, fontWeight: 700, fontSize: size, color: WHITE, borderBottom: `${Math.round(size * 0.13)}px solid ${WHITE}`, paddingBottom: size * 0.16, textShadow: '0 2px 12px rgba(8,7,12,.8)'}}>For You</div>
  </div>
);

export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    {/* her portrait fills the right side; the pink backdrop carries on to the left under a dark fade */}
    <div style={{position: 'absolute', inset: 0, background: 'linear-gradient(180deg, #C65D7C 0%, #E3799F 55%, #B64D6B 100%)'}} />
    <Img src={staticFile('img/cu_smirk.jpg')} style={{position: 'absolute', right: -40, top: -330, width: 1010, height: 1796}} />
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(90deg, ${INK} 0%, rgba(8,7,12,.94) 30%, rgba(8,7,12,.55) 47%, rgba(8,7,12,0) 62%)`}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 260, background: 'linear-gradient(0deg, rgba(8,7,12,.6), rgba(8,7,12,0))'}} />

    <Tabs size={44} style={{left: 96, top: 84}} />

    <div style={{position: 'absolute', left: 88, top: 250, fontFamily: 'Anton', textTransform: 'uppercase', lineHeight: 0.98}}>
      <div style={{fontSize: 190, color: WHITE, textShadow: hard}}>Call me</div>
      <div style={{fontSize: 430, color: PINK, textShadow: `0 10px 0 ${INK}, 0 0 70px rgba(255,46,136,.5)`, marginTop: -6, marginLeft: -8}}>Slop</div>
    </div>

    <Hate x={990} y={110} hue={205} rot={-3} s={1.05}>AI slop</Hate>
    <Hate x={1570} y={800} hue={28} rot={4} s={0.92}>soulless</Hate>
    <Hate x={930} y={880} hue={120} rot={-2} s={0.92}>this is fake</Hate>
  </AbsoluteFill>
);

export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <Img src={staticFile('img/cu_smirk.jpg')} style={{position: 'absolute', left: -80, top: -340, width: 1240, height: 2204}} />
    <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 420, background: 'linear-gradient(180deg, rgba(8,7,12,.72), rgba(8,7,12,0))'}} />
    <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 1000, background: `linear-gradient(0deg, ${INK} 0%, ${INK} 14%, rgba(8,7,12,.9) 42%, rgba(8,7,12,0) 100%)`}} />

    <Tabs size={46} style={{left: 0, right: 0, top: 150, justifyContent: 'center'}} />

    <Hate x={50} y={285} hue={205} rot={-4} s={1.1}>AI slop</Hate>
    <Hate x={640} y={335} hue={28} rot={3} s={0.95}>soulless</Hate>
    <Hate x={24} y={1000} hue={120} rot={-3} s={0.9}>this is fake</Hate>

    {/* kept inside the middle of the frame so the apps' own buttons and captions do not cover it */}
    <div style={{position: 'absolute', left: 0, right: 0, top: 1105, textAlign: 'center', fontFamily: 'Anton', textTransform: 'uppercase', lineHeight: 0.98}}>
      <div style={{fontSize: 160, color: WHITE, textShadow: hard}}>Call me</div>
      <div style={{fontSize: 380, color: PINK, textShadow: `0 10px 0 ${INK}, 0 0 70px rgba(255,46,136,.5)`, marginTop: -4}}>Slop</div>
    </div>
  </AbsoluteFill>
);
