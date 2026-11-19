// Shared overlays, backgrounds and little vector props.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {C, F} from '../brand';

const NOISE = `url("data:image/svg+xml;utf8,${encodeURIComponent(
  `<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -0.35'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>`
)}")`;

/** Film grain: one static noise tile, shifted to a new offset every 2 frames. */
export const Grain: React.FC<{t: number; opacity?: number; blend?: React.CSSProperties['mixBlendMode']}> = ({t, opacity = 0.14, blend = 'overlay'}) => {
  const k = Math.floor(t * 15);
  return <AbsoluteFill style={{backgroundImage: NOISE, backgroundPosition: `${Math.floor(random(`gx${k}`) * 300)}px ${Math.floor(random(`gy${k}`) * 300)}px`, opacity, mixBlendMode: blend, pointerEvents: 'none'}} />;
};

export const Scanlines: React.FC<{opacity?: number; gap?: number}> = ({opacity = 0.22, gap = 4}) => (
  <AbsoluteFill style={{background: `repeating-linear-gradient(0deg, rgba(0,0,0,${opacity}) 0px, rgba(0,0,0,${opacity}) ${gap / 2}px, transparent ${gap / 2}px, transparent ${gap}px)`, pointerEvents: 'none'}} />
);

export const Vignette: React.FC<{strength?: number; color?: string}> = ({strength = 0.55, color = '0,0,0'}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at center, transparent 45%, rgba(${color},${strength}) 100%)`, pointerEvents: 'none'}} />
);

/** Kawaii checkerboard, drifting. */
export const Checker: React.FC<{t: number; a: string; b: string; size: number; speed?: number; angle?: number}> = ({t, a, b, size, speed = 30, angle = 0}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <div style={{position: 'absolute', inset: '-60%', transform: `rotate(${angle}deg)`,
      backgroundImage: `conic-gradient(${a} 25%, ${b} 0 50%, ${a} 0 75%, ${b} 0)`, backgroundSize: `${size}px ${size}px`,
      backgroundPosition: `${(t * speed) % size}px ${(t * speed * 0.6) % size}px`}} />
  </AbsoluteFill>
);

/** Soft drifting colour blobs (cheap gradient mesh). */
export const Blobs: React.FC<{t: number; colors: string[]; bg: string; seed?: string}> = ({t, colors, bg, seed = 'b'}) => (
  <AbsoluteFill style={{background: bg, overflow: 'hidden'}}>
    {colors.map((c, i) => {
      const a = random(`${seed}a${i}`) * 6.28, r = 12 + random(`${seed}r${i}`) * 16, sp = 0.12 + random(`${seed}s${i}`) * 0.18;
      const x = 20 + random(`${seed}x${i}`) * 60 + Math.cos(a + t * sp) * r, y = 20 + random(`${seed}y${i}`) * 60 + Math.sin(a + t * sp * 1.3) * r;
      return <div key={i} style={{position: 'absolute', left: `${x}%`, top: `${y}%`, width: '70%', aspectRatio: '1', transform: 'translate(-50%,-50%)', background: `radial-gradient(circle, ${c} 0%, transparent 62%)`, opacity: 0.85}} />;
    })}
  </AbsoluteFill>
);

/** Perspective grid floor (vaporwave-ish), scrolling toward the viewer. */
export const GridFloor: React.FC<{t: number; color: string; cell?: number; speed?: number; height?: string}> = ({t, color, cell = 90, speed = 60, height = '46%'}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height, perspective: 520, overflow: 'hidden'}}>
    <div style={{position: 'absolute', left: '-60%', right: '-60%', top: 0, height: '260%', transformOrigin: 'top center', transform: 'rotateX(72deg)',
      backgroundImage: `linear-gradient(${color} 3px, transparent 3px), linear-gradient(90deg, ${color} 3px, transparent 3px)`, backgroundSize: `${cell}px ${cell}px`,
      backgroundPosition: `0 ${(t * speed) % cell}px`}} />
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, ${C.ink} 0%, transparent 55%)`}} />
  </div>
);

/* ---------- vector props (all drawn at a 100x100 box) ---------- */
type IP = {size: number; color?: string; stroke?: string; sw?: number; style?: React.CSSProperties};
const Svg: React.FC<IP & {children: React.ReactNode; vb?: string}> = ({size, style, children, vb = '0 0 100 100'}) => (
  <svg viewBox={vb} width={size} height={size} style={{overflow: 'visible', display: 'block', ...style}}>{children}</svg>
);
export const Heart: React.FC<IP> = ({color = C.hot, stroke = C.ink, sw = 6, ...p}) => (
  <Svg {...p}><path d="M50 88 C10 58 6 32 24 20 C38 11 48 20 50 30 C52 20 62 11 76 20 C94 32 90 58 50 88Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /><ellipse cx={30} cy={32} rx={8} ry={5} fill="#fff" opacity={0.8} transform="rotate(-30 30 32)" /></Svg>
);
export const Sparkle: React.FC<IP> = ({color = '#fff', stroke = 'none', sw = 0, ...p}) => (
  <Svg {...p}><path d="M50 2 C54 34 66 46 98 50 C66 54 54 66 50 98 C46 66 34 54 2 50 C34 46 46 34 50 2Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /></Svg>
);
export const Daisy: React.FC<IP & {petals?: number; center?: string; plucked?: number}> = ({color = '#fff', stroke = C.ink, sw = 5, petals = 8, center = C.butter, plucked = 0, ...p}) => (
  <Svg {...p}>
    {Array.from({length: petals}).map((_, i) => i < petals - plucked && (
      <ellipse key={i} cx={50} cy={20} rx={11} ry={20} fill={color} stroke={stroke} strokeWidth={sw} transform={`rotate(${(360 / petals) * i} 50 50)`} />
    ))}
    <circle cx={50} cy={50} r={16} fill={center} stroke={stroke} strokeWidth={sw} />
  </Svg>
);
export const Key: React.FC<IP> = ({color = C.butter, stroke = C.ink, sw = 6, ...p}) => (
  <Svg {...p}><g fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round"><path d="M44 46 h48 v14 h-8 v-8 h-8 v12 h-10 v-12 h-22Z" /><circle cx={28} cy={52} r={22} /><circle cx={24} cy={52} r={7} fill={stroke} stroke="none" /></g></Svg>
);
export const Lock: React.FC<IP & {open?: number}> = ({color = C.lav, stroke = C.ink, sw = 6, open = 0, ...p}) => (
  <Svg {...p}><path d="M30 46 v-14 a20 20 0 0 1 40 0 v14" fill="none" stroke={stroke} strokeWidth={sw + 6} transform={`rotate(${-open * 38} 70 46) translate(0 ${-open * 8})`} strokeLinecap="round" /><rect x={18} y={44} width={64} height={48} rx={10} fill={color} stroke={stroke} strokeWidth={sw} /><circle cx={50} cy={64} r={7} fill={stroke} /><rect x={47} y={64} width={6} height={14} rx={2} fill={stroke} /></Svg>
);
export const Bandaid: React.FC<IP & {rot?: number}> = ({color = '#FFD9B8', stroke = C.ink, sw = 5, rot = 0, ...p}) => (
  <Svg {...p}><g transform={`rotate(${rot} 50 50)`}><rect x={4} y={34} width={92} height={32} rx={16} fill={color} stroke={stroke} strokeWidth={sw} /><rect x={36} y={34} width={28} height={32} fill="#FFF1E3" stroke={stroke} strokeWidth={sw} />{[[18, 44], [24, 54], [18, 56], [76, 44], [82, 54], [76, 56]].map(([x, y], i) => <circle key={i} cx={x} cy={y} r={2.4} fill={stroke} />)}</g></Svg>
);
export const Cloud: React.FC<IP> = ({color = '#fff', stroke = C.ink, sw = 6, ...p}) => (
  <Svg {...p}><path d="M24 78 a18 18 0 0 1 0 -36 a24 24 0 0 1 46 -8 a20 20 0 0 1 8 44Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /></Svg>
);
export const Plane: React.FC<IP> = ({color = '#fff', stroke = C.ink, sw = 5, ...p}) => (
  <Svg {...p}><path d="M50 6 c6 0 8 8 8 18 v14 l36 22 v10 l-36 -10 v18 l10 8 v8 l-18 -5 l-18 5 v-8 l10 -8 v-18 l-36 10 v-10 l36 -22 v-14 c0 -10 2 -18 8 -18Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /></Svg>
);
export const Bank: React.FC<IP> = ({color = '#fff', stroke = C.ink, sw = 5, ...p}) => (
  <Svg {...p}><g fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round"><path d="M50 8 L94 34 H6Z" /><rect x={10} y={80} width={80} height={12} />{[18, 40, 62].map((x) => <rect key={x} x={x} y={38} width={16} height={40} />)}</g></Svg>
);
export const Warn: React.FC<IP> = ({color = C.butter, stroke = C.ink, sw = 6, ...p}) => (
  <Svg {...p}><path d="M50 8 L94 88 H6Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /><rect x={45} y={36} width={10} height={26} rx={4} fill={stroke} /><circle cx={50} cy={74} r={6} fill={stroke} /></Svg>
);
export const Fingerprint: React.FC<IP> = ({color = C.hot, ...p}) => (
  <Svg {...p}><g fill="none" stroke={color} strokeWidth={5} strokeLinecap="round">{[40, 31, 22, 13].map((r, i) => <path key={r} d={`M${50 - r} ${58 + i * 2} a${r} ${r * 1.15} 0 0 1 ${r * 2} 0 v${10 + i * 5}`} />)}<path d="M50 54 v22" /></g></Svg>
);
export const Cursor: React.FC<IP> = ({color = '#fff', stroke = C.ink, sw = 6, ...p}) => (
  <Svg {...p}><path d="M14 6 L14 82 L34 64 L48 94 L62 88 L48 58 L76 58Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /></Svg>
);
export const Star: React.FC<IP> = ({color = C.butter, stroke = C.ink, sw = 5, ...p}) => (
  <Svg {...p}><path d="M50 6 L62 36 L94 38 L69 59 L78 92 L50 73 L22 92 L31 59 L6 38 L38 36Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /></Svg>
);
export const Flame: React.FC<IP> = ({color = '#FF8A3D', stroke = C.ink, sw = 5, ...p}) => (
  <Svg {...p}><path d="M50 4 C58 26 82 38 82 64 A32 32 0 0 1 18 64 C18 48 30 42 34 28 C42 36 44 44 46 48 C50 34 46 18 50 4Z" fill={color} stroke={stroke} strokeWidth={sw} strokeLinejoin="round" /><path d="M50 52 C56 62 64 66 64 76 A14 14 0 0 1 36 76 C36 68 44 64 50 52Z" fill={C.butter} /></Svg>
);

/** A field of twinkling sparkles/hearts, deterministic per seed. */
export const Confetti: React.FC<{t: number; n: number; seed: string; W: number; H: number; size: number; kinds?: ('sparkle' | 'heart' | 'star')[]; colors?: string[]; rise?: number}> = ({t, n, seed, W, H, size, kinds = ['sparkle', 'heart'], colors = ['#fff', C.butter, C.cyan, C.hot], rise = 30}) => (
  <AbsoluteFill style={{pointerEvents: 'none'}}>
    {Array.from({length: n}).map((_, i) => {
      const r = (k: string) => random(`${seed}${k}${i}`);
      const tw = 0.5 + 0.5 * Math.sin(t * (2 + r('f') * 4) + r('p') * 6.28);
      const s = size * (0.4 + r('s') * 0.9) * (0.55 + 0.45 * tw);
      const x = r('x') * W, y = ((r('y') * H - t * rise * (0.4 + r('v'))) % H + H) % H;
      const kind = kinds[Math.floor(r('k') * kinds.length)], color = colors[Math.floor(r('c') * colors.length)];
      const st: React.CSSProperties = {position: 'absolute', left: x - s / 2, top: y - s / 2, transform: `rotate(${r('a') * 40 - 20}deg)`, opacity: 0.35 + 0.65 * tw};
      return kind === 'heart' ? <Heart key={i} size={s} color={color} sw={7} style={st} /> : kind === 'star' ? <Star key={i} size={s} color={color} style={st} /> : <Sparkle key={i} size={s} color={color} style={st} />;
    })}
  </AbsoluteFill>
);

/** Text with a red/cyan split, for glitch hits. amt in px. */
export const chroma = (amt: number, a = C.cyan, b = C.err) => (amt === 0 ? 'none' : `${-amt}px 0 ${a}, ${amt}px 0 ${b}`);

/** Chunky sticker text style: fill + thick outline + hard drop. */
export const sticker = (fill: string, outline: string, ow: number, drop = 0, dropColor = C.ink): React.CSSProperties => ({
  color: fill, WebkitTextStroke: `${ow}px ${outline}`, paintOrder: 'stroke fill',
  textShadow: drop ? `${drop}px ${drop}px 0 ${dropColor}` : undefined,
});

export const mono = (size: number, color: string): React.CSSProperties => ({fontFamily: F.term, fontSize: size, color, lineHeight: 1.05, letterSpacing: '0.02em'});
