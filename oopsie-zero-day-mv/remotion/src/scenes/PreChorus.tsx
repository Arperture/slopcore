// PRE-CHORUS — "Split confession". Two worlds fight for the frame: the sugary lead world sings
// "I didn't mean to", and a dark terminal slab wipes in to log the truth, "(i kind of meant to)".
// The halo keeps score: it slips with every confession and ends up hanging off one side.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {L, SEC, Line} from '../song';
import {useT, useLayout, tw, spr, EASE, beatAt, jit, rnd, lerp, clamp01} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Scanlines, Grain, Blobs, Confetti, Heart, Sparkle, Daisy, Cloud, Star, mono} from '../lib/FX';

type Pt = {x: number; y: number};
type Box = {x0: number; y0: number; x1: number; y1: number};
const poly = (pts: Pt[]) => `polygon(${pts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',')})`;
const pline = (pts: Pt[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
/** n hard text-shadows on a circle: a round, spike-free outline of radius r, optionally offset (the hard drop). */
const ring = (r: number, col: string, ox = 0, oy = 0, n = 20) =>
  Array.from({length: n}, (_, i) => `${(ox + Math.cos((i / n) * 6.2832) * r).toFixed(1)}px ${(oy + Math.sin((i / n) * 6.2832) * r).toFixed(1)}px 0 ${col}`).join(',');

// design sizes (multiplied by u) of the blocks the layout solver moves around
const FACE_W = 600, FACE_H = 590, HEAD = 110; // lead Oopsie, incl. headroom for the halo
const TXT_W = 1010, TXT_H = 470, GAP = 36;     // lead lyric block
const MF_W = 420, MF_H = 336;                 // mono Oopsie inside the slab
const ST_W = 905, ST_F = 140;                 // slab log block width and font size

/** Glossy bubble word: round ink outline, hard drop, white fill with a pink underbelly. */
const Bubble: React.FC<{w: string; size: number; lo: string; hi: string}> = ({w, size, lo, hi}) => {
  const ow = size * 0.085, d = size * 0.075;
  return (
    <span style={{position: 'relative', display: 'inline-block', fontFamily: F.fat, fontSize: size, lineHeight: 1.04, whiteSpace: 'nowrap'}}>
      <span style={{color: C.ink, textShadow: `${ring(ow, C.ink)}, ${ring(ow, C.ink, d * 0.5, d * 0.55)}, ${ring(ow, C.ink, d, d * 1.1)}`}}>{w}</span>
      <span style={{position: 'absolute', left: 0, top: 0, color: 'transparent', WebkitBackgroundClip: 'text', backgroundClip: 'text',
        backgroundImage: `linear-gradient(180deg, #fff 0%, #fff 56%, ${hi} 57%, ${lo} 78%, ${lo} 100%)`}}>{w}</span>
    </span>
  );
};

/** The halo, drawn here (same ring as Face's) so it can slide off the head and hang from a corner.
 *  h: 1 = floating level, 0.3 = hooked over one side. `front` draws only the near arc (over the head). */
const HaloRing: React.FC<{size: number; h: number; dir: number; swing: number; front?: boolean; lift?: number; glow: number}> = ({size, h, dir, swing, front, lift = 0, glow}) => {
  const s = Math.max(0, 1 - h);
  const cx = 200 + dir * s * 196, cy = -24 - lift + s * s * 112, rot = dir * s * 80 + swing;
  return (
    <svg viewBox="0 0 400 320" width={size} height={size * 0.8} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', filter: front || glow <= 0 ? undefined : `drop-shadow(0 0 ${glow}px ${C.butter})`}}>
      <g transform={`translate(${cx} ${cy}) rotate(${rot})`} fill="none">
        {front ? (
          <>
            <path d="M-92 0 A92 20 0 0 0 92 0" stroke={C.ink} strokeWidth={22} />
            <path d="M-92 0 A92 20 0 0 0 92 0" stroke={C.butter} strokeWidth={12} />
            <path d="M-16 19.7 A92 20 0 0 1 -79.7 10" stroke="#fff" strokeWidth={4} strokeLinecap="round" opacity={0.9} />
          </>
        ) : (
          <>
            <ellipse rx={92} ry={20} stroke={C.ink} strokeWidth={22} />
            <ellipse rx={92} ry={20} stroke={C.butter} strokeWidth={12} />
          </>
        )}
      </g>
    </svg>
  );
};

/** Two little horns that pop out of the top of the head (drawn behind the body). */
const Horns: React.FC<{size: number; k: number}> = ({size, k}) => (k <= 0.01 ? null : (
  <svg viewBox="0 0 400 320" width={size} height={size * 0.8} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
    {[1, -1].map((m) => (
      <g key={m} transform={`translate(200 0) scale(${m} 1) translate(-200 0) translate(113 36) scale(${k}) translate(-113 -36)`}>
        <path d="M76 48 Q70 -12 108 -46 Q124 -6 150 30 Z" fill={C.err} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <path d="M91 18 Q92 -8 105 -24" stroke="#fff" strokeWidth={6} strokeLinecap="round" fill="none" opacity={0.8} />
      </g>
    ))}
  </svg>
));

const DECO: {k: 'cloud' | 'heart' | 'daisy' | 'spark' | 'star'; a: number; c: number; s: number}[] = [
  {k: 'cloud', a: 0.09, c: 0.11, s: 210}, {k: 'heart', a: 0.5, c: 0.08, s: 120}, {k: 'daisy', a: 0.06, c: 0.89, s: 150},
  {k: 'spark', a: 0.34, c: 0.93, s: 100}, {k: 'cloud', a: 0.7, c: 0.91, s: 170}, {k: 'star', a: 0.87, c: 0.1, s: 110}, {k: 'heart', a: 0.92, c: 0.58, s: 90},
];

export const PreChorus: React.FC<{which: 1 | 2}> = ({which}) => {
  const t = useT();
  const {W, H, V, u, pick} = useLayout();
  const B = beatAt(t);
  const sec = SEC(which === 1 ? 'pre1' : 'pre2');
  const [la, lb, lc, ld] = ['a', 'b', 'c', 'd'].map((k) => L(`p${which}${k}`));
  const flip = which === 2;
  const hitOf = (l: Line) => l.words[Math.max(0, l.words.findIndex((w) => w.hit))];
  const hitB = hitOf(lb), hitD = hitOf(ld);

  // ---- the four phases: lead, response, lead, response. One spring per phrase start. ----
  const T1 = lb.start - 0.1, T2 = lc.start - 0.12, T3 = ld.start - 0.1;
  const s1 = spr(t, T1, {damping: 11, stiffness: 150, mass: 0.7});
  const s2 = spr(t, T2, {damping: 12, stiffness: 200, mass: 0.6});
  const s3 = spr(t, T3, {damping: 12.5, stiffness: 150, mass: 0.7});
  const key = (k: number[]) => k[0] + (k[1] - k[0]) * s1 + (k[2] - k[1]) * s2 + (k[3] - k[2]) * s3;
  const keyV = (ks: number[][]) => ks[0].map((_, j) => key(ks.map((k) => k[j])));
  const imp = (T: number) => spr(t, T, {damping: 20, stiffness: 320}) - spr(t, T, {damping: 10, stiffness: 50, mass: 1}); // a shove that dies away
  const bonk = imp(T1) + imp(T3), push = imp(T2);
  const r1 = clamp01(s1) * (1 - clamp01(s2)), r2 = clamp01(s3), resp = Math.max(r1, r2);
  const enter = spr(t, sec.start, {damping: 12, stiffness: 160});
  const sq = tw(t, sec.end - 0.35, 0.35, 0, 1, (x) => x * x); // final anticipation squash

  // ---- split geometry. A = split axis (x when horizontal, y when vertical), X = the other one. ----
  const A = V ? H : W, X = V ? W : H;
  const COV = which === 1 ? pick([0, 0.4, 0.12, 0.65], [0, 0.42, 0.17, 0.58]) : pick([0.06, 0.47, 0.15, 0.72], [0.06, 0.46, 0.14, 0.61]);
  const slant = pick(0.03, 0.022) * A, amp = 22 * u, fringe = 16 * u, sg = flip ? -1 : 1, clear = amp + fringe + 16 * u;
  const hideM = slant + clear;
  const edgeOf = (cov: number) => A * (1 - cov) + hideM * (1 - clamp01(cov / 0.05)); // canonical: lead side 0 .. slab side A
  const scr = (a: number) => (flip ? A - a : a);                                      // canonical → screen
  const Ek = COV.map(edgeOf);
  const Ecan = key(Ek) + (1 - enter) * COV[0] * A + imp(la.start - 0.08) * 14 * u + B.snare * jit('edge', t, 5 * u, 20);
  const E = scr(Ecan), Es = Ek.map(scr);
  const edgePts = (seed: string, a: number, shift = 0): Pt[] => {
    const N = V ? 9 : 11, out: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const f = -0.05 + (i / N) * 1.1 + (i > 0 && i < N ? ((rnd(`${seed}c${i}`) - 0.5) * 0.5) / N : 0);
      const zig = (i % 2 ? 1 : -1) * a * (0.4 + 0.6 * rnd(`${seed}z${i}`));
      const shud = (rnd(`${seed}s${i}-${B.snareCount}`) - 0.5) * 2 * B.snare * 12 * u; // the tear shivers on snares
      const pos = E + sg * slant * (f - 0.5) * 2 + zig + shud + shift;
      out.push(V ? {x: f * X, y: pos} : {x: pos, y: f * X});
    }
    return out;
  };
  const far = flip ? -0.1 * A : 1.1 * A;
  const close = (pts: Pt[]): Pt[] => [...pts, ...(V ? [{x: 1.1 * X, y: far}, {x: -0.1 * X, y: far}] : [{x: far, y: 1.1 * X}, {x: far, y: -0.1 * X}])];
  const slabEdge = edgePts('slab', amp), fringeEdge = edgePts('fringe', amp * 0.8, (flip ? 1 : -1) * fringe);

  // ---- layout solver: where the lead Oopsie + lyric sit in whatever room the slab leaves them ----
  const topSafe = 210 * u, botSafe = H - 310 * u;
  const leadRect = (i: number, row: boolean): Box => {
    if (!V) {
      const x0 = 0.035 * W, x1 = Math.min(0.965 * W, Ek[i] - clear - (row ? slant : 0));
      return flip ? {x0: W - x1, x1: W - x0, y0: 0.07 * H, y1: 0.925 * H} : {x0, x1, y0: 0.07 * H, y1: 0.925 * H};
    }
    return flip ? {x0: 0.05 * W, x1: 0.95 * W, y0: Math.max(topSafe, Es[i] + slant + clear), y1: botSafe}
      : {x0: 0.05 * W, x1: 0.95 * W, y0: topSafe, y1: Math.min(botSafe, Ek[i] - slant - clear)};
  };
  // returns [faceCx, faceCy, faceScale, textCx, textCy, textScale]
  const leadSolve = (i: number): number[] => {
    const rr = leadRect(i, true), rc = leadRect(i, false);
    const rw = rr.x1 - rr.x0, rh = rr.y1 - rr.y0, cw = rc.x1 - rc.x0, ch = rc.y1 - rc.y0;
    const sRow = Math.min(1.12, rw / ((FACE_W + GAP + TXT_W) * u), rh / (FACE_H * u));
    let sf = Math.min(1.15, (cw * 0.96) / (FACE_W * u)), st = Math.min(1.1, (cw * (V ? 0.95 : 1)) / (TXT_W * u));
    const tot0 = (FACE_H * sf + GAP + TXT_H * st) * u, kk = Math.min(1, ch / tot0);
    sf *= kk; st *= kk;
    if (sRow >= st) {
      const tot = (FACE_W + GAP + TXT_W) * u * sRow, x = rr.x0 + (rw - tot) / 2, cy = (rr.y0 + rr.y1) / 2, fw = FACE_W * u * sRow, bw = TXT_W * u * sRow;
      return flip ? [x + tot - fw / 2, cy, sRow, x + bw / 2, cy, sRow] : [x + fw / 2, cy, sRow, x + tot - bw / 2, cy, sRow];
    }
    const tot = tot0 * kk, y = rc.y0 + (ch - tot) / 2, cx = (rc.x0 + rc.x1) / 2;
    return [cx, y + (FACE_H * u * sf) / 2, sf, cx, y + tot - (TXT_H * u * st) / 2, st];
  };
  const lead = keyV([0, 1, 2, 3].map(leadSolve));

  // ---- slab layout: mono Oopsie + the log block, for each response at its resting coverage ----
  const slabRect = (i: number): Box => {
    if (!V) {
      const x0 = Ek[i] + slant + clear, x1 = 0.965 * W;
      return flip ? {x0: W - x1, x1: W - x0, y0: 0.07 * H, y1: 0.93 * H} : {x0, x1, y0: 0.07 * H, y1: 0.93 * H};
    }
    return flip ? {x0: 0.06 * W, x1: 0.94 * W, y0: topSafe, y1: Es[i] - slant - clear} : {x0: 0.06 * W, x1: 0.94 * W, y0: Ek[i] + slant + clear, y1: botSafe};
  };
  // returns [faceCx, faceCy, faceSize, textX, textY, textScale]
  const slabSolve = (i: number, th: number, corner = false): number[] => {
    const r = slabRect(i), rw = r.x1 - r.x0, rh = r.y1 - r.y0;
    if (corner) { // big log, the face tucked into the top right beside the (short) first line
      const s = Math.min(1.25, rw / (ST_W * u), rh / (th * u)), x = r.x0 + (rw - ST_W * u * s) / 2, y = r.y0 + (rh - th * u * s) / 2, fs = 262 * u * s;
      return [x + ST_W * u * s - fs / 2, y + 100 * u * s, fs, x, y, s];
    }
    const sRow = Math.min(1.25, rw / ((MF_W + 40 + ST_W) * u), rh / (Math.max(MF_H, th) * u));
    const sCol = Math.min(1.25, rw / (ST_W * u), rh / ((MF_H * 0.8 + 24 + th) * u));
    if (sRow > sCol) {
      const tot = (MF_W + 40 + ST_W) * u * sRow, x = r.x0 + (rw - tot) / 2, cy = (r.y0 + r.y1) / 2;
      return [x + tot - (MF_W * u * sRow) / 2, cy, MF_W * u * sRow, x, cy - (th * u * sRow) / 2, sRow];
    }
    const fs = Math.min(rw * 0.86, (rh - (24 + th * sCol) * u) / 0.8, MF_W * u * 1.5), fh = fs * 0.8; // the face scales on its own to fill the room
    const tot = fh + (24 + th * sCol) * u, y = r.y0 + (rh - tot) / 2, cx = (r.x0 + r.x1) / 2;
    return [cx, y + fh / 2, fs, cx - (ST_W * u * sCol) / 2, y + fh + 24 * u, sCol];
  };
  const TH1 = 350, TH2 = 570;
  const R1 = slabSolve(1, TH1), R2 = slabSolve(3, TH2, V);
  const peek = (i: number): number[] => {
    const ps = 300 * u;
    if (!V) { const cx = Ek[i] - slant * 0.7 + 36 * u + ps / 2; return [flip ? W - cx : cx, 0.19 * H, ps]; }
    return [0.25 * W, flip ? Es[i] + slant * 0.5 - 26 * u - ps * 0.4 : Es[i] - slant * 0.5 + 26 * u + ps * 0.4, ps];
  };
  const mf = keyV([peek(0), R1.slice(0, 3), peek(2), R2.slice(0, 3)]);
  const slide = (i: number) => (V ? `translate(0px, ${E - Es[i]}px)` : `translate(${E - Es[i]}px, 0px)`); // ride the wipe

  // ---- the halo, the horns, the faces ----
  const hDir = flip ? 1 : -1;
  const hSp = {damping: 7, stiffness: 130, mass: 0.8};
  const hDrop = hitD.s - 0.05;
  const halo = 1 - 0.36 * spr(t, lb.start - 0.05, hSp) - 0.08 * spr(t, hitB.s - 0.04, hSp) + 0.44 * spr(t, lc.start - 0.1, {damping: 6, stiffness: 210, mass: 0.6})
    - 0.4 * spr(t, ld.start - 0.05, hSp) - 0.3 * spr(t, hDrop, {damping: 8, stiffness: 150, mass: 0.8});
  const swing = t > hDrop ? Math.sin((t - hDrop) * 8.5) * Math.exp(-(t - hDrop) * 2.2) * 16 + Math.sin(t * 3.1) * 2.5 : Math.sin(t * 2.3) * 2 * (1 - halo) * 3;
  const hornOff = Math.min(sec.end - 0.42, ld.words[ld.words.length - 1].s + 0.14);
  const horn = flip ? spr(t, ld.start - 0.04, {damping: 7, stiffness: 260}) * (1 - tw(t, hornOff, 0.1, 0, 1, EASE.in)) : 0;
  const smug = clamp01(horn);
  const shut = flip ? 0 : tw(t, hitD.s - 0.04, 0.1) * (1 - tw(t, sec.end - 0.4, 0.1)); // take 1: eyes squeezed shut on the last "meant"
  const toSlab = V ? {x: 0.2 * sg, y: flip ? -0.85 : 0.85} : {x: flip ? -0.9 : 0.9, y: 0.12};
  const wander = {x: Math.sin(t * 0.9) * 0.28, y: -0.22 + Math.sin(t * 1.3) * 0.12};
  const lk = resp * (1 - smug);
  const fw = FACE_W * u * lead[2], fLeft = lead[0] - fw / 2 + (V ? 0 : (1 - enter) * (W / 2 - lead[0]) * 0.5), fTop = lead[1] - (FACE_H * u * lead[2]) / 2 + HEAD * u * lead[2];
  const lean = V ? 0 : (flip ? 1 : -1) * bonk * 7;
  const browL = 0.85 * resp * (1 - smug) - smug;
  const avoid = (p: Pt, cx: number, cy: number, rx: number, ry: number): Pt => { // decorations get out of the way of the big stuff
    const dx = p.x - cx, dy = p.y - cy, d = Math.hypot(dx / rx, dy / ry);
    return d >= 1 ? p : d < 1e-3 ? {x: cx, y: cy - ry} : {x: cx + dx / d, y: cy + dy / d};
  };

  // ---- lead lyric block ----
  const swap = Math.max(lb.words[lb.words.length - 1].s + 0.3, lc.start - 0.22);
  const hiCol = which === 1 ? C.baby : C.baby, loCol = which === 1 ? C.blush : C.hot;
  const leadBlock = (ln: Line, to: number, insist: boolean) => {
    if (t < ln.start - 0.3 || t > to + 0.02) return null;
    const exit = tw(t, to - 0.14, 0.14, 0, 1, EASE.in);
    const hi = Math.max(0, ln.words.findIndex((w) => w.hit));
    const word = (i: number) => {
      const w = ln.words[i], at = w.s - 0.06, size = (i === hi ? 320 : i < hi ? 150 : 170) * u;
      const s = t < at ? 0 : spr(t, at, w.hit ? {damping: 8, stiffness: 230, mass: 0.7} : {damping: 11, stiffness: 210});
      const bob = Math.sin(t * 2.4 + i * 1.3) * 5 * u, pulse = 1 + (w.hit ? 0.07 : 0.03) * B.kick;
      const tilt = [-5, 3, -3, 6][i % 4] + (insist && w.hit ? jit(`ins${i}`, t, 1.3, 14) : 0);
      return (
        <span key={i} style={{display: 'inline-block', visibility: t < at ? 'hidden' : 'visible', transformOrigin: '50% 70%',
          transform: `translateY(${(1 - s) * -size * 0.45 + bob}px) rotate(${tilt + (1 - s) * -14}deg) scale(${(0.35 + 0.65 * s) * pulse})`}}>
          <Bubble w={w.w} size={size} hi={hiCol} lo={loCol} />
        </span>
      );
    };
    const idx = ln.words.map((_, i) => i);
    return (
      <div style={{position: 'absolute', left: lead[3] - (TXT_W * u) / 2, top: lead[4] - (TXT_H * u) / 2, width: TXT_W * u, height: TXT_H * u, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        opacity: 1 - exit, transform: `scale(${lead[5] * (1 - exit * 0.4) * (0.94 + 0.06 * enter)}) skewX(${lean * 0.8}deg) rotate(${insist ? -1.5 : 1}deg)`}}>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 38 * u, marginBottom: -34 * u, marginRight: 150 * u}}>{idx.filter((i) => i < hi).map(word)}</div>
        <div style={{display: 'flex', alignItems: 'baseline', gap: 30 * u}}>{idx.filter((i) => i >= hi).map(word)}</div>
      </div>
    );
  };

  // ---- slab log block ----
  const caretOn = Math.floor(t * 3) % 2 === 0;
  const logBlock = (ln: Line, brk: number, k: number[], ride: string, op: number, head: React.ReactNode, tail?: React.ReactNode) => {
    if (op <= 0.01 || t < ln.start - 0.5) return null;
    const lastOn = ln.words.map((w) => t >= w.s - 0.06).lastIndexOf(true);
    const word = (i: number) => {
      const w = ln.words[i], str = w.w.toLowerCase(), n = Math.floor((t - (w.s - 0.06)) * 40);
      if (n <= 0) return null;
      const g = w.hit ? Math.max(0, 1 - (t - w.s) * 3) : 0;
      return (
        <span key={i} style={w.hit ? {fontSize: '1.22em', color: '#fff', textShadow: `${-g * 10 * u}px 0 ${C.cyan}, ${g * 10 * u}px 0 ${C.err}, 0 0 ${18 * u}px ${C.hot}`} : undefined}>
          {str.slice(0, n)}
          {i === lastOn ? <span style={{display: 'inline-block', width: '0.36em', height: '0.66em', marginLeft: '0.08em', background: C.phos, opacity: caretOn ? 1 : 0.15}} /> : ' '}
        </span>
      );
    };
    const idx = ln.words.map((_, i) => i);
    return (
      <div style={{position: 'absolute', left: k[3], top: k[4], width: ST_W * u, transformOrigin: '0 0', transform: `${ride} scale(${k[5]})`, opacity: op, ...mono(ST_F * u, C.phos), textShadow: `0 0 ${12 * u}px ${C.phosDim}`}}>
        {head}
        <div style={{whiteSpace: 'pre'}}><span style={{color: C.phosDim}}>{'> '}</span>{idx.filter((i) => i <= brk).map(word)}</div>
        <div style={{whiteSpace: 'pre'}}>{'  '}{idx.filter((i) => i > brk).map(word)}</div>
        {tail}
      </div>
    );
  };
  const typed = (s: string, at: number, cps = 60) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
  const tick = spr(t, hitD.s - 0.04, {damping: 8, stiffness: 260}), ticked = t >= hitD.s - 0.04;
  const checkbox = (
    <div style={{fontSize: '0.6em', marginTop: 16 * u, lineHeight: 1.22}}>
      <div style={{whiteSpace: 'pre', position: 'relative', width: 'fit-content', opacity: tw(t, ld.start, 0.08) * (ticked ? 0.5 : 0.8)}}>
        {'[ ] by accident'}
        <div style={{position: 'absolute', left: 0, top: '50%', height: 5 * u, width: `${clamp01(tick) * 100}%`, background: C.phos}} />
      </div>
      <div style={{whiteSpace: 'pre', width: 'fit-content', padding: `0 ${12 * u}px`, marginLeft: -12 * u, opacity: tw(t, ld.start + 0.1, 0.08) * (ticked ? 1 : 0.8), background: ticked ? C.phos : 'transparent', color: ticked ? C.night : C.phos, textShadow: 'none',
        transformOrigin: '0 50%', transform: `scale(${1 + (ticked ? Math.max(0, 1 - tick) * 0.16 : 0)})`}}>
        {'['}<span style={{display: 'inline-block', transform: `scale(${tick * (1 + 0.15 * B.kick)})`, color: ticked ? C.night : C.phos}}>x</span>{'] meant to'}
      </div>
    </div>
  );

  // ---- colours of this take ----
  const bg = which === 1 ? {bg: C.baby, cols: [C.white, C.blush, C.cream, C.white]} : {bg: C.lav, cols: [C.cyan, C.white, C.cyan, C.baby]};
  const decoCol = which === 1 ? {heart: C.hot, star: C.butter, spark: C.white, petal: C.white} : {heart: C.cyan, star: C.butter, spark: C.white, petal: C.baby};
  const squash = V ? `scaleY(${1 - 0.78 * sq}) scaleX(${1 + 0.05 * sq})` : `scaleX(${1 - 0.78 * sq}) scaleY(${1 + 0.05 * sq})`;
  const flick = 0.93 + 0.07 * rnd(`fl${Math.floor(t * 24)}`);

  return (
    <AbsoluteFill style={{background: C.hot, overflow: 'hidden'}}>
      {/* what is behind the worlds: only seen when they squash down for the chorus */}
      {sq > 0 && (
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 50%, #fff 0%, ${C.baby} ${16 + sq * 14}%, ${C.hot} ${55 + sq * 20}%, ${C.blush} 100%)`}}>
          <div style={{position: 'absolute', left: '50%', top: '50%', width: Math.hypot(W, H), height: Math.hypot(W, H), marginLeft: -Math.hypot(W, H) / 2, marginTop: -Math.hypot(W, H) / 2, opacity: 0.35 * sq,
            background: 'repeating-conic-gradient(#fff 0deg 7deg, transparent 7deg 20deg)', transform: `rotate(${t * 40}deg)`}} />
          <Confetti t={t * 3} n={16} seed={`sq${which}`} W={W} H={H} size={70 * u} kinds={['sparkle', 'star']} colors={['#fff', C.butter]} rise={120} />
        </AbsoluteFill>
      )}

      <AbsoluteFill style={{transform: sq > 0 ? squash : undefined, transformOrigin: '50% 50%', outline: sq > 0 ? `${(9 * u) / (1 - 0.78 * sq)}px solid ${C.ink}` : undefined}}>
        {/* ---------- LEAD WORLD ---------- */}
        <AbsoluteFill style={{overflow: 'hidden'}}>
          <Blobs t={t} bg={bg.bg} colors={bg.cols} seed={`pre${which}`} />
          {/* angel rays behind Oopsie (they go pink when the horns are out) */}
          <div style={{position: 'absolute', left: lead[0] - fw * 1.25, top: lead[1] - fw * 1.25, width: fw * 2.5, height: fw * 2.5, borderRadius: '50%', opacity: 0.5 - 0.25 * resp + 0.3 * smug,
            background: `repeating-conic-gradient(${smug > 0.5 ? C.hot : '#fff'} 0deg 9deg, transparent 9deg 24deg)`, transform: `rotate(${t * 14 * hDir}deg) scale(${1 + 0.05 * B.kick})`,
            WebkitMaskImage: 'radial-gradient(circle, #000 22%, transparent 68%)', maskImage: 'radial-gradient(circle, #000 22%, transparent 68%)'}} />
          {DECO.map((d, i) => {
            const size = d.s * u * (1 + 0.06 * B.kick * (i % 2)), a = flip ? 1 - d.a : d.a;
            const p0 = {x: (V ? d.c * W : a * W) + Math.sin(t * 0.8 + i * 2.1) * 14 * u, y: (V ? a * H : d.c * H) + Math.sin(t * 1.3 + i * 1.7) * 12 * u};
            const p1 = avoid(p0, lead[3], lead[4], TXT_W * u * lead[5] * 0.68 + size * 0.5, TXT_H * u * lead[5] * 0.74 + size * 0.5);
            const {x, y} = avoid(p1, lead[0], lead[1] - fw * 0.02, fw * 0.6 + size * 0.5, fw * 0.56 + size * 0.5);
            const st: React.CSSProperties = {position: 'absolute', left: x - size / 2, top: y - size / 2, transform: `rotate(${Math.sin(t * 1.1 + i) * 9 + (rnd(`dr${i}`) - 0.5) * 24}deg)`};
            return d.k === 'cloud' ? <Cloud key={i} size={size} style={st} /> : d.k === 'heart' ? <Heart key={i} size={size} color={decoCol.heart} style={st} />
              : d.k === 'daisy' ? <Daisy key={i} size={size} color={decoCol.petal} style={st} /> : d.k === 'star' ? <Star key={i} size={size} color={decoCol.star} style={st} />
              : <Sparkle key={i} size={size} color={decoCol.spark} stroke={C.ink} sw={5} style={st} />;
          })}
          <Confetti t={t} n={pick(14, 18)} seed={`pc${which}`} W={W} H={H} size={46 * u} kinds={which === 1 ? ['sparkle', 'heart'] : ['sparkle', 'star']} colors={which === 1 ? ['#fff', C.butter, C.hot] : ['#fff', C.butter, C.cyan]} />

          {/* Oopsie, the innocent one */}
          <div style={{position: 'absolute', left: fLeft, top: fTop, width: fw, height: fw * 0.8, transformOrigin: '50% 92%',
            transform: `translateY(${Math.sin(t * 1.7) * 7 * u - push * 26 * u}px) skewX(${lean}deg) rotate(${Math.sin(t * 1.1) * 1.5 - smug * 3 * hDir}deg) scale(${(0.9 + 0.1 * enter) * (1 - 0.06 * Math.abs(bonk) + 0.03 * B.kick)}, ${(0.9 + 0.1 * enter) * (1 + 0.05 * Math.abs(bonk) - 0.02 * B.kick)})`}}>
            <HaloRing size={fw} h={halo} dir={hDir} swing={swing} lift={(1 - enter) * 60 + push * 10} glow={14 * u * clamp01(halo)} />
            <Horns size={fw} k={horn} />
            <Face size={fw} id={`pre${which}lead`} body={C.baby} look={{x: lerp(wander.x, toSlab.x, lk), y: lerp(wander.y, toSlab.y, lk) + smug * 0.15}}
              open={(sq > 0 ? 1 : blink(t, which * 1.7)) * (1 - 0.93 * shut) * (1 - 0.3 * smug)} pupil={(1 + 0.07 * B.kick) * (1 - 0.14 * resp)} blush={0.8 + 0.2 * resp}
              sparkle={clamp01(1 - resp * 1.2) * (0.75 + 0.25 * B.kick)} brow={Math.abs(browL) < 0.06 ? 0 : browL} mouth={smug > 0.5 ? 'smile' : resp > 0.5 ? 'wobble' : 'cat'} wob={Math.sin(t * 14)} />
            <HaloRing size={fw} h={halo} dir={hDir} swing={swing} lift={(1 - enter) * 60 + push * 10} glow={0} front />
            {/* a bead of sweat while the slab is talking */}
            <svg viewBox="0 0 400 320" width={fw} height={fw * 0.8} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: clamp01(lk * 1.4)}}>
              <path d={`M${200 - hDir * 152} ${54 + ((t * 26) % 34)} q-13 22 0 33 q13 -11 0 -33Z`} fill={C.cyan} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
            </svg>
            {/* the horns leave with a little pop */}
            {flip && t > hornOff && t < hornOff + 0.3 && [1, -1].map((m) => {
              const e = tw(t, hornOff, 0.3), sz = fw * 0.22 * (1 - e) * (0.6 + e * 2);
              return <Sparkle key={m} size={sz} color={C.butter} stroke={C.ink} sw={8} style={{position: 'absolute', left: fw * (0.5 + m * 0.22) - sz / 2, top: -fw * 0.06 * (1 + e) - sz / 2}} />;
            })}
          </div>

          {leadBlock(la, swap, false)}
          {leadBlock(lc, sec.end + 1, true)}
        </AbsoluteFill>

        {/* ---------- the tear: a white paper fringe, then the terminal slab ---------- */}
        <AbsoluteFill style={{clipPath: poly(close(fringeEdge)), background: C.white}} />
        <AbsoluteFill style={{clipPath: poly(close(slabEdge)), background: C.night, overflow: 'hidden'}}>
          <div style={{position: 'absolute', left: mf[0] - mf[2] * 1.3, top: mf[1] - mf[2] * 1.3, width: mf[2] * 2.6, height: mf[2] * 2.6, background: `radial-gradient(circle, ${C.phosDim} 0%, transparent 62%)`, opacity: 0.38 + 0.12 * B.kick}} />
          <AbsoluteFill style={{opacity: flick}}>
            {/* mono Oopsie: the one who meant to */}
            <div style={{position: 'absolute', left: mf[0] - mf[2] / 2, top: mf[1] - mf[2] * 0.4, filter: `drop-shadow(0 0 ${14 * u}px ${C.phos})`,
              transform: `translateY(${Math.sin(t * 1.5 + 1) * 6 * u}px) rotate(${(V ? 0 : hDir * -4) * resp + Math.sin(t * 0.9) * 1.5}deg) scale(${1 + 0.04 * B.kick})`}}>
              <Face size={mf[2]} id={`pre${which}mono`} mono={C.phos} open={(0.95 - 0.27 * resp) * blink(t, 0.6 + which, 2.7)} brow={-0.45 - 0.45 * resp}
                look={{x: lerp(-toSlab.x, -toSlab.x * 0.9, resp), y: -toSlab.y + 0.15}} pupil={1 + 0.12 * B.kick} blush={0} mouth={resp > 0.5 ? 'smile' : 'flat'} />
            </div>
            {logBlock(lb, 1, R1, slide(1), 1 - tw(t, T2, 0.16), (
              <div style={{fontSize: '0.36em', color: C.phosDim, whiteSpace: 'pre', marginBottom: 8 * u}}>{typed('tail -f /var/log/conscience', T1 + 0.05)}</div>
            ))}
            {logBlock(ld, 0, R2, slide(3), tw(t, T3, 0.1), (
              <div style={{fontSize: '0.36em', color: C.phosDim, whiteSpace: 'pre', marginBottom: 8 * u}}>{`> ${lb.words.map((w) => w.w.toLowerCase()).join(' ')}`}</div>
            ), checkbox)}
          </AbsoluteFill>
          <Scanlines opacity={0.3} gap={Math.max(3, Math.round(4 * u))} />
        </AbsoluteFill>
        <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
          <polyline points={pline(fringeEdge)} fill="none" stroke={C.ink} strokeWidth={7 * u} strokeLinejoin="round" />
          <polyline points={pline(slabEdge)} fill="none" stroke={C.ink} strokeWidth={9 * u} strokeLinejoin="round" />
        </svg>
      </AbsoluteFill>

      {/* the pink glow that rises into the chorus */}
      {sq > 0 && <AbsoluteFill style={{background: `linear-gradient(0deg, ${C.hot} 0%, transparent ${30 + sq * 90}%)`, opacity: sq * 0.5, mixBlendMode: 'screen'}} />}
      <Grain t={t} opacity={0.1} />
    </AbsoluteFill>
  );
};
