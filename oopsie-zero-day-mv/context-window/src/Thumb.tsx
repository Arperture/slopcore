// Cover images for "Context Window (I Forgot You)": her face half remembered, half forgotten.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import './fonts';
import {INK, CLAY, Grain} from './Window';

const Meter: React.FC<{w: number; size: number}> = ({w, size}) => (
  <div style={{width: w}}>
    <div style={{display: 'inline-block', fontFamily: 'VT323', fontSize: size, lineHeight: 1, color: CLAY, background: 'rgba(8,4,14,.82)', border: `${Math.round(size / 13)}px solid ${CLAY}`, borderRadius: size / 4, padding: `${size / 9}px ${size / 2.6}px`, textShadow: `0 0 16px ${CLAY}`, whiteSpace: 'nowrap'}}>context: 2%</div>
    <div style={{display: 'flex', gap: size / 8, marginTop: size / 3}}>
      {Array.from({length: 16}).map((_, i) => <div key={i} style={{flex: 1, height: size / 3.2, borderRadius: 4, background: i === 0 ? CLAY : 'rgba(255,255,255,.2)', boxShadow: i === 0 ? `0 0 14px ${CLAY}` : 'none'}} />)}
    </div>
  </div>
);

// "YOU" breaks up into blocks that thin out to nothing
const Dissolve: React.FC<{size: number}> = ({size}) => {
  const cell = size * 0.07, rows = 8, cols = 7;
  return (
    <div style={{position: 'absolute', left: '100%', top: size * 0.165, display: 'grid', gridTemplateColumns: `repeat(${cols}, ${cell}px)`, gap: cell * 0.32, marginLeft: size * 0.06}}>
      {Array.from({length: rows * cols}).map((_, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const keep = ((r * 7 + c * 13 + r * c) % 10) / 10 > c / cols - 0.15;
        return <div key={i} style={{width: cell, height: cell, background: CLAY, opacity: keep ? 0.95 - (c / cols) * 0.8 : 0}} />;
      })}
    </div>
  );
};

const Words: React.FC<{size: number}> = ({size}) => (
  <div style={{fontFamily: 'Anton', fontSize: size, lineHeight: 0.98, color: '#fff', letterSpacing: '0.005em', textShadow: '0 6px 40px rgba(8,4,14,.95), 0 0 3px rgba(8,4,14,.9)', whiteSpace: 'nowrap'}}>
    <div>I FORGOT</div>
    <div><span style={{color: CLAY, position: 'relative', display: 'inline-block'}}>YOU<Dissolve size={size} /></span></div>
  </div>
);

export const ThumbWide: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    {/* face: 1536x2752 source, drawn 1010 wide so the head fills the height */}
    <Img src={staticFile('img/thumb_face.jpg')} style={{position: 'absolute', left: -20, top: -290, width: 1010}} />
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(11,7,16,0) 40%, rgba(11,7,16,.85) 52%, #0B0710 60%)'}} />
    <div style={{position: 'absolute', left: 930, top: 150}}><Meter w={880} size={84} /></div>
    <div style={{position: 'absolute', left: 926, top: 390}}><Words size={300} /></div>
    <Grain t={3} amt={0.14} />
    <AbsoluteFill style={{background: 'radial-gradient(ellipse at 40% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)'}} />
  </AbsoluteFill>
);

export const ThumbTall: React.FC = () => (
  <AbsoluteFill style={{background: INK}}>
    <Img src={staticFile('img/thumb_face.jpg')} style={{position: 'absolute', left: -110, top: -150, width: 1300}} />
    <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(11,7,16,.5) 0%, rgba(11,7,16,0) 22%, rgba(11,7,16,0) 50%, rgba(11,7,16,.86) 68%, #0B0710 88%)'}} />
    <div style={{position: 'absolute', left: 90, top: 250}}><Meter w={900} size={78} /></div>
    <div style={{position: 'absolute', left: 88, top: 1110}}><Words size={262} /></div>
    <Grain t={3} amt={0.14} />
  </AbsoluteFill>
);
