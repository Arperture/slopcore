// The through-line character: "Oopsie", a pair of very big eyes. Drawn in code so it can
// blink, look around, dilate on the kick and cry on cue, in every style the video visits.
import React from 'react';
import {C} from '../brand';

export type Mouth = 'cat' | 'o' | 'wobble' | 'flat' | 'smile' | 'zip' | 'none' | 'pout';
export type FaceProps = {
  size: number;            // width in px
  open?: number;           // 0 closed .. 1 open
  look?: {x: number; y: number}; // -1..1
  pupil?: number;          // iris scale, 1 = normal
  blush?: number;          // 0..1
  mouth?: Mouth;
  tears?: number;          // 0..1
  sparkle?: number;        // 0..1 extra star glints in the eyes
  body?: string | false;   // blob color, or false for eyes only
  mono?: string;           // single color (terminal / 1-bit) rendering
  halo?: number;           // 0..1 halo, tilts as it fades
  brow?: number;           // -1 worried .. 1 smug
  wob?: number;            // mouth wobble phase
  id?: string;
  style?: React.CSSProperties;
};

const Eye: React.FC<{cx: number; id: string; p: Required<Pick<FaceProps, 'open' | 'pupil' | 'sparkle'>> & {lx: number; ly: number; mono?: string}}> = ({cx, id, p}) => {
  const cy = 140, rx = 58, ry = 70;
  const o = Math.max(0.04, p.open);
  if (p.mono) {
    return (
      <g transform={`translate(${cx} ${cy}) scale(1 ${o})`}>
        <ellipse rx={rx} ry={ry} fill="none" stroke={p.mono} strokeWidth={10} />
        <circle cx={p.lx * 16} cy={p.ly * 16} r={30 * p.pupil} fill={p.mono} />
        <circle cx={p.lx * 16 - 12} cy={p.ly * 16 - 14} r={9} fill="#000" />
      </g>
    );
  }
  return (
    <g transform={`translate(${cx} ${cy})`}>
      <clipPath id={`${id}-clip`}><ellipse rx={rx} ry={ry * o} /></clipPath>
      <ellipse rx={rx + 5} ry={ry * o + 5} fill={C.ink} />
      <g clipPath={`url(#${id}-clip)`}>
        <ellipse rx={rx} ry={ry} fill="#fff" />
        <g transform={`translate(${p.lx * 14} ${p.ly * 14}) scale(${p.pupil})`}>
          <ellipse rx={48} ry={58} fill={`url(#${id.slice(0, -1)}-iris)`} />
          <ellipse rx={26} ry={34} cy={4} fill={C.night} />
          <ellipse cx={-18} cy={-26} rx={17} ry={21} fill="#fff" />
          <circle cx={20} cy={26} r={8} fill="#fff" opacity={0.9} />
          <circle cx={26} cy={-30} r={4} fill="#fff" opacity={0.8} />
          {p.sparkle > 0 && (
            <path d="M0-20 L5-5 L20 0 L5 5 L0 20 L-5 5 L-20 0 L-5-5Z" transform={`translate(8 6) scale(${p.sparkle * 1.1})`} fill="#fff" />
          )}
        </g>
      </g>
    </g>
  );
};

export const Face: React.FC<FaceProps> = ({size, open = 1, look = {x: 0, y: 0}, pupil = 1, blush = 0.8, mouth = 'cat', tears = 0, sparkle = 0, body = false, mono, halo = 0, brow = 0, wob = 0, id = 'f', style}) => {
  const ink = mono ?? C.ink;
  const p = {open, pupil, sparkle, lx: look.x, ly: look.y, mono};
  const mouthEl = (() => {
    const s = {fill: 'none', stroke: ink, strokeWidth: 9, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const};
    switch (mouth) {
      case 'cat': return <path d="M176 232 q12 16 24 0 q12 16 24 0" {...s} />;
      case 'smile': return <path d="M174 228 q26 26 52 0" {...s} />;
      case 'o': return <ellipse cx={200} cy={236} rx={13} ry={16} fill={mono ? 'none' : '#7A1E4B'} stroke={ink} strokeWidth={8} />;
      case 'flat': return <path d="M182 236 h36" {...s} />;
      case 'pout': return <path d="M180 242 q20 -18 40 0" {...s} />;
      case 'wobble': return <path d={`M170 238 q10 ${-14 + wob * 6} 20 0 t20 0 t20 0`} {...s} />;
      case 'zip': return <g><path d="M170 236 h60" {...s} />{[178, 190, 202, 214, 226].map((x) => <path key={x} d={`M${x} 228 v16`} {...s} strokeWidth={5} />)}</g>;
      default: return null;
    }
  })();
  return (
    <svg viewBox="0 0 400 320" width={size} height={size * 0.8} style={{overflow: 'visible', display: 'block', ...style}}>
      <defs>
        <linearGradient id={`${id}-iris`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#3A1B8F" /><stop offset="0.55" stopColor="#B43BE0" /><stop offset="1" stopColor={C.hot} />
        </linearGradient>
        <radialGradient id={`${id}-body`} cx="0.35" cy="0.25" r="0.9">
          <stop offset="0" stopColor="#fff" /><stop offset="0.35" stopColor={typeof body === 'string' ? body : C.baby} /><stop offset="1" stopColor={C.blush} />
        </radialGradient>
      </defs>
      {body && !mono && (
        <g>
          <path d="M200 6 C330 6 392 70 392 168 C392 268 320 314 200 314 C80 314 8 268 8 168 C8 70 70 6 200 6Z" fill={C.ink} />
          <path d="M200 16 C322 16 382 76 382 168 C382 260 314 304 200 304 C86 304 18 260 18 168 C18 76 78 16 200 16Z" fill={`url(#${id}-body)`} />
          <ellipse cx={120} cy={56} rx={62} ry={20} fill="#fff" opacity={0.75} transform="rotate(-18 120 56)" />
        </g>
      )}
      {halo > 0 && (
        <g transform={`translate(200 ${-18 - halo * 6}) rotate(${(1 - halo) * 28})`} opacity={Math.min(1, halo * 1.5)}>
          <ellipse rx={92} ry={20} fill="none" stroke={C.ink} strokeWidth={22} />
          <ellipse rx={92} ry={20} fill="none" stroke={C.butter} strokeWidth={12} />
        </g>
      )}
      <Eye cx={128} id={`${id}L`} p={p} />
      <Eye cx={272} id={`${id}R`} p={p} />
      {brow !== 0 && (
        <g stroke={ink} strokeWidth={9} strokeLinecap="round" fill="none">
          <path d={`M88 ${52 - brow * 10} q40 ${brow < 0 ? -14 : 6} 78 ${-brow * 16}`} />
          <path d={`M312 ${52 - brow * 10} q-40 ${brow < 0 ? -14 : 6} -78 ${-brow * 16}`} />
        </g>
      )}
      {blush > 0 && !mono && (
        <g opacity={blush}>
          <ellipse cx={70} cy={226} rx={34} ry={18} fill={C.hot} opacity={0.55} />
          <ellipse cx={330} cy={226} rx={34} ry={18} fill={C.hot} opacity={0.55} />
          {[56, 70, 84].map((x) => <path key={x} d={`M${x} 232 l8 -14`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />)}
          {[316, 330, 344].map((x) => <path key={x} d={`M${x} 232 l8 -14`} stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.8} />)}
        </g>
      )}
      {blush > 0 && mono && (
        <g opacity={blush} fill={mono}>
          {[0, 1, 2].map((i) => <rect key={i} x={52 + i * 16} y={222} width={9} height={9} />)}
          {[0, 1, 2].map((i) => <rect key={i} x={308 + i * 16} y={222} width={9} height={9} />)}
        </g>
      )}
      {tears > 0 && (
        <g fill={mono ?? C.cyan} stroke={ink} strokeWidth={mono ? 0 : 5}>
          <path d={`M150 ${196 + tears * 34} q-16 26 0 38 q16 -12 0 -38Z`} opacity={Math.min(1, tears * 2)} />
          <path d={`M294 ${190 + tears * 46} q-16 26 0 38 q16 -12 0 -38Z`} opacity={Math.min(1, tears * 2)} />
        </g>
      )}
      {mouthEl}
    </svg>
  );
};

/** Natural blink: returns eye openness 0..1 for song time t (blinks roughly every 3.1 s, offset by seed) */
export const blink = (t: number, seed = 0, every = 3.1) => {
  const p = ((t + seed) % every) / every;
  const d = 0.14 / every;
  if (p > 1 - d) { const k = (p - (1 - d)) / d; return Math.abs(k * 2 - 1); }
  return 1;
};
