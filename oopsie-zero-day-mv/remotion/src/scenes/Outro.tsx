// OUTRO + OFF — back to the intro's phosphor terminal, bookending the video. The machine has "learned" cute,
// so some of what was green is pink now. Outro: "Sorry..." typed at a prompt, "(not sorry)" typed and taken back,
// then the last S-o-r-r-y lands one huge letter at a time while the line dies. Off: "(connection lost)", and the
// CRT powers down to a line, then a dot.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {L, SEC, DURATION} from '../song';
import {useT, useLayout, tw, spr, EASE, beatAt, jit, rnd, lerp, clamp01} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Scanlines, Vignette, Grain, Cursor, Heart, mono} from '../lib/FX';
import {Win, Btn} from '../lib/Win';

const HOT = '255,79,216';
const HEAD: [string, string][] = [
  ['OOPSIE OS  v0.day', ''],
  ['> loading remorse ......', '13%'],
  ['> mounting /apology ....', 'ok  (ish)'],
];
/** block caret / round lamp, drawn rather than typed (the fonts are Latin subsets) */
const Caret: React.FC<{color?: string}> = ({color = C.hot}) => <span style={{display: 'inline-block', width: '0.34em', height: '0.62em', background: color, marginLeft: '0.04em', boxShadow: `0 0 0.2em ${color}`}} />;
const Lamp: React.FC<{color: string}> = ({color}) => <span style={{display: 'inline-block', width: '0.42em', height: '0.42em', borderRadius: '50%', background: color, marginLeft: '0.3em'}} />;
const bell = (t: number, c: number, w: number) => { const s = clamp01(1 - Math.abs(t - c) / w); return s * s * (3 - 2 * s); };

/* ---------- shared screen geometry, both formats ---------- */
const useScreen = () => {
  const {W, H, V, u, pick} = useLayout();
  const pad = pick(110, 70) * u;
  const cells = 6.5; // S o r r y + three half-width dots
  const adv = pick(216 * u, (W * 0.88) / cells), HF = adv / 0.4; // VT323 advances 0.4 em
  const sy = pick(1.25, 1.95), ph = 0.0625 * HF * sy; // CRT-stretched glyphs; ph = one glyph pixel row
  const base = pick(0.835, 0.75) * H, x0 = (W - cells * adv) / 2;
  const fs = pick(44, 38) * u, top = pick(62, 216) * u;
  return {W, H, V, u, pick, pad, cells, adv, HF, sy, ph, base, x0, fs, top};
};
type Scr = ReturnType<typeof useScreen>;

const Tube: React.FC<{children: React.ReactNode; style?: React.CSSProperties; u: number}> = ({children, style, u}) => (
  <AbsoluteFill style={{background: `radial-gradient(ellipse at 78% 96%, rgba(${HOT},.13) 0%, rgba(${HOT},0) 55%), radial-gradient(ellipse at 50% 40%, #12241c 0%, ${C.night} 70%)`, ...style}}>
    {children}
    <Scanlines opacity={0.28} gap={Math.max(3, Math.round(4 * u))} />
  </AbsoluteFill>
);

/* ---------- signal-strength bars ---------- */
const Bars: React.FC<{x: number; y: number; n: number; h: number; u: number; t: number}> = ({x, y, n, h, u, t}) => {
  const bw = h * 0.36, gap = h * 0.15, col = n >= 4 ? C.phos : n === 3 ? C.butter : C.err;
  return (
    <div style={{position: 'absolute', left: x, top: y, height: h, width: 5 * bw + 4 * gap}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const bh = h * (0.28 + 0.18 * i), lit = i < n && !(n === 1 && Math.floor(t * 7) % 3 === 0);
        return <div key={i} style={{position: 'absolute', left: i * (bw + gap), bottom: 0, width: bw, height: bh, boxSizing: 'border-box', background: lit ? col : 'transparent', border: `${2 * u}px solid ${lit ? col : C.phosDim}`, boxShadow: lit ? `0 0 ${10 * u}px ${col}` : undefined, opacity: lit ? 1 : 0.7}} />;
      })}
    </div>
  );
};

/* ---------- "reconnecting" spinner made of blocks ---------- */
const RING = [0, 1, 2, 5, 8, 7, 6, 3];
const Spinner: React.FC<{x: number; y: number; s: number; head: number; on: number}> = ({x, y, s, head, on}) => {
  const b = s * 0.28, g = (s - 3 * b) / 2;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: s, height: s, opacity: on}}>
      {RING.map((cell, i) => {
        const lag = ((head - i) % 8 + 8) % 8, k = Math.max(0.12, 1 - lag / 4.5);
        return <div key={i} style={{position: 'absolute', left: (cell % 3) * (b + g), top: Math.floor(cell / 3) * (b + g), width: b, height: b, background: lag === 0 ? '#fff' : C.hot, opacity: k, boxShadow: lag === 0 ? `0 0 ${b * 0.8}px ${C.hot}` : undefined}} />;
      })}
    </div>
  );
};

/* ---------- the huge word: letters landing one by one, torn into rows, losing pixels ---------- */
type Glyph = {ch: string; at: number; x: number; dot?: boolean};
type HugeProps = {S: Scr; t: number; id: string; glyphs: Glyph[]; deg: number; calm: number; dead: number; dim?: number; caret?: number; slots?: number; tearRate?: number};
const Huge: React.FC<HugeProps> = ({S, t, id, glyphs, deg, calm, dead, dim = 1, caret, slots = 0, tearRate = 7}) => {
  const {W, H, u, adv, HF, sy, ph, base, x0, cells, pick} = S;
  const topY = base - 10.5 * ph, botY = base + 3.5 * ph, NS = pick(9, 11), sh = (botY - topY) / NS;
  const landed = glyphs.filter((g) => !g.dot && t >= g.at).length;
  const amp = (5 + 46 * deg) * (adv / 216) * calm, tk = Math.floor(t * tearRate);
  const cw = adv / 5, cols = Math.ceil((cells * adv) / cw) + 2, rows = 14;
  const cellsDead: React.ReactNode[] = [];
  for (let r = 0; r < rows; r++) {
    if (rnd(`${id}row${r}-${Math.floor(t * 5)}`) < 0.06 * deg) { cellsDead.push(<rect key={`r${r}`} x={0} y={topY + r * ph} width={W} height={ph} fill="#000" />); continue; }
    for (let c = 0; c < cols; c++) {
      if (rnd(`dp${c}-${r}`) < dead || rnd(`${id}df${c}-${r}-${Math.floor(t * 10)}`) < 0.04 * deg) cellsDead.push(<rect key={`${c}-${r}`} x={x0 - cw + c * cw} y={topY + r * ph} width={cw + 0.5} height={ph + 0.5} fill="#000" />);
    }
  }
  const letters = (
    <g transform={`translate(0 ${base}) scale(1 ${sy}) translate(0 ${-base})`}>
      {glyphs.map((g, i) => {
        if (t < g.at) return null;
        const age = t - g.at, s = spr(t, g.at, {damping: 11, stiffness: 210}), flash = Math.exp(-age / 0.2);
        const idx = glyphs.slice(0, i + 1).filter((q) => !q.dot).length - 1;
        const op = dim * Math.max(0.5, 1 - 0.11 * Math.max(0, landed - 1 - idx));
        const cx = g.x + adv / 2, sc = g.dot ? Math.min(1, s) : lerp(1.5, 1, s);
        const p = {x: g.x, y: base, fontFamily: F.term, fontSize: HF};
        return (
          <g key={i} transform={`translate(${cx} ${base}) scale(${sc}) translate(${-cx} ${-base})`} opacity={op}>
            <text {...p} fill="none" stroke={C.hot} strokeWidth={(16 + 22 * flash) * (adv / 216)} strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={0.2 + 0.3 * flash}>{g.ch}</text>
            <text {...p} fill={C.baby}>{g.ch}</text>
            {flash > 0.02 && <text {...p} fill="#fff" opacity={flash}>{g.ch}</text>}
          </g>
        );
      })}
      {Array.from({length: slots}).map((_, i) => i > landed && <rect key={`slot${i}`} x={x0 + i * adv + adv * 0.08} y={base - (ph / sy) * 0.4} width={adv * 0.78} height={(ph / sy) * 0.4} fill={C.phosDim} opacity={0.75} />)}
      {caret !== undefined && Math.floor(t * 3.2) % 2 === 0 && <rect x={x0 + caret * adv + adv * 0.08} y={base - (ph / sy) * 1.1} width={adv * 0.78} height={(ph / sy) * 1.1} fill={C.hot} />}
    </g>
  );
  return (
    <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0}}>
      <defs>
        <mask id={`${id}-dead`} maskUnits="userSpaceOnUse" x={0} y={0} width={W} height={H}><rect width={W} height={H} fill="#fff" />{cellsDead}</mask>
        {Array.from({length: NS}).map((_, k) => <clipPath key={k} id={`${id}-sl${k}`}><rect x={-W} y={k === 0 ? 0 : topY + k * sh} width={W * 3} height={k === 0 ? topY + sh : k === NS - 1 ? H : sh} /></clipPath>)}
      </defs>
      <g mask={`url(#${id}-dead)`}>
        {Array.from({length: NS}).map((_, k) => {
          const big = rnd(`${id}tb${k}-${tk}`) < 0.12 + 0.36 * deg ? 1 : 0.1;
          return <g key={k} clipPath={`url(#${id}-sl${k})`}><g transform={`translate(${jit(`${id}tr${k}`, t, 1, tearRate) * amp * big} 0)`}>{letters}</g></g>;
        })}
      </g>
    </svg>
  );
};
/** split the stretched line into letter cells: "S o r r y..." → S o r r y . . . */
const glyphsOf = (S: Scr, words: {w: string; s: number}[], lead = 0.05): Glyph[] => {
  const out: Glyph[] = [];
  words.forEach((w, i) => {
    out.push({ch: w.w[0], at: w.s - lead, x: S.x0 + i * S.adv});
    const dots = (w.w.match(/\./g) ?? []).length;
    for (let d = 0; d < dots; d++) out.push({ch: '.', at: w.s + 0.28 + d * 0.22, x: S.x0 + (i + 0.88 + d * 0.5) * S.adv, dot: true});
  });
  return out;
};

const Header: React.FC<{S: Scr; t: number; lines: [string, string][]; dim?: number; right?: React.ReactNode}> = ({S, t, lines, dim = 1, right}) => (
  <div style={{position: 'absolute', left: S.pad, right: S.pad, top: S.top, ...mono(S.fs, C.phos), textShadow: `0 0 ${10 * S.u}px ${C.phosDim}`, opacity: dim}}>
    {lines.map(([a, b], k) => (
      <div key={k} style={{whiteSpace: 'pre', color: k === 0 ? C.baby : C.phos, display: 'flex', alignItems: 'center'}}>
        <span>{a}</span>
        {k === 0 && <Heart size={S.fs * 0.62} color={C.hot} stroke={C.hot} sw={0} style={{marginLeft: S.fs * 0.35, transform: `scale(${1 + 0.12 * Math.sin(t * 4)})`}} />}
        {b ? <span style={{color: b.startsWith('1') ? C.butter : b.includes('CARRIER') ? C.err : C.baby}}>{' ' + b}</span> : null}
        {k === 0 && right ? <span style={{marginLeft: 'auto', color: C.phosDim}}>{right}</span> : null}
      </div>
    ))}
  </div>
);

/* ================= OUTRO — o1, o2, o3 ================= */
const OutroScene: React.FC = () => {
  const t = useT();
  const S = useScreen();
  const {W, u, pick, pad, fs, top} = S;
  const B = beatAt(t);
  const sec = SEC('outro'), o1 = L('o1'), o2 = L('o2'), o3 = L('o3');
  const Ls = o3.words.map((w) => w.s), nL = Ls.length;
  // o1: typed at the prompt
  const o1At = o1.start - 0.05, s1 = o1.words.map((w) => w.w).join(' ');
  const n1 = Math.max(0, Math.min(s1.length, Math.floor((t - o1At) * 22)));
  // o2: typed fast, held, then taken back before the second letter of the long "Sorry"
  const s2 = o2.words.map((w) => w.w).join(' '), o2At = o2.start - 0.04, type2 = 0.22;
  const bsEnd = Math.min(o2.start + 1.4, Math.max(o2.start + 0.5, (Ls[1] ?? o2.start + 2) - 0.15)), bsStart = bsEnd - 0.4;
  const n2 = t < o2At ? 0 : t < bsStart ? Math.min(s2.length, Math.floor(((t - o2At) / type2) * s2.length) + 1) : Math.max(0, Math.ceil(s2.length * (1 - (t - bsStart) / 0.4)));
  // o3: the signal degrades between letters
  const landed = Ls.filter((s) => t >= s - 0.05).length, lastLand = landed ? Ls[landed - 1] - 0.05 : -99;
  const deg = landed === 0 ? 0 : clamp01((landed / nL) * 0.6 + Math.min(0.2, (t - lastLand) * 0.1) + 0.2 * tw(t, sec.end - 0.7, 0.7, 0, 1, EASE.in));
  const calm = landed === 0 ? 0 : clamp01((t - lastLand - 0.06) / 0.5);
  const drops = Ls.slice(0, -1).map((s, i) => (s + Ls[i + 1]) / 2);
  const lost = drops.filter((d) => t >= d).length, bars = 5 - lost;
  const glyphs = glyphsOf(S, o3.words);
  const linkAt = (Ls[0] ?? sec.start) + 0.25;
  const typed = (s: string, at: number, cps = 46) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
  const log = [{s: '> ping the_whole_world', at: linkAt, c: C.phos}, ...drops.map((d) => ({s: '  request timed out.', at: d + 0.08, c: C.err}))].filter((l) => t >= l.at).slice(-pick(2, 3));
  const caretOn = Math.floor(t * 2.5) % 2 === 0;
  const big = pick(184, 212) * u, small = pick(84, 100) * u;
  const enter = tw(t, sec.start, 0.22, 0, 1, EASE.out);
  const wobble = jit('ow', t, deg * 5 * u * calm, 9);
  // link panel: right column in 16:9, a band under the header in 9:16
  const px = pick(W * 0.6, pad), py = top + fs * pick(3.65, 3.3), bh = pick(92, 96) * u;
  const prY = pick(top + fs * 3.35, py + bh + 150 * u), pr2Y = prY + big * 0.98;
  const sY = py + bh + 22 * u, sp = pick(54, 54) * u;
  const logX = pick(px, W * 0.52), logY = pick(sY + sp + 14 * u, py - 2 * u), lfs = pick(38, 36) * u;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <Tube u={u} style={{transform: `translate(${wobble}px, ${(1 - enter) * -26 * u}px) scaleY(${0.94 + 0.06 * enter})`}}>
        <Header S={S} t={t} lines={HEAD} dim={0.8} right={<>{`bar ${Math.max(0, B.bar + 1)}.${B.beatInBar + 1}`}<Lamp color={B.beatPhase < 0.25 ? C.hot : C.phosDim} /></>} />
        {/* o1 — typed at the prompt, big, pink */}
        <div style={{position: 'absolute', left: pad, top: prY, ...mono(big, C.baby), whiteSpace: 'pre', textShadow: `0 0 ${16 * u}px ${C.hot}`, transform: `translateX(${jit('o1', t, deg * 14 * u * calm, 6)}px)`, opacity: 1 - 0.3 * deg}}>
          <span style={{color: C.phos, textShadow: `0 0 ${12 * u}px ${C.phosDim}`}}>{'> '}</span>{s1.slice(0, n1)}
          {t < o2At && caretOn && <Caret />}
        </div>
        {/* o2 — smaller, dim, in parentheses; then backspaced away */}
        <div style={{position: 'absolute', left: pad + big * 0.8, top: pr2Y, ...mono(small, C.phosDim), whiteSpace: 'pre', textShadow: `0 0 ${10 * u}px ${C.phosDim}`}}>
          <span style={{color: t >= bsStart ? C.err : C.phosDim, opacity: t >= bsStart ? 0.8 : 1}}>{s2.slice(0, n2)}</span>
          {t >= o2At && t < bsEnd + 0.45 && (caretOn || (t > o2At && t < o2At + type2) || (t >= bsStart && t < bsEnd)) && <Caret />}
        </div>
        {/* link status */}
        <Bars x={px} y={py} n={bars} h={bh} u={u} t={t} />
        <div style={{position: 'absolute', left: px + bh * 2.75, top: py + bh * 0.22, ...mono(pick(64, 66) * u, bars >= 4 ? C.phos : bars === 3 ? C.butter : C.err), whiteSpace: 'pre', transform: `translateX(${jit('lk', t, bell(t, drops[lost - 1] ?? -9, 0.25) * 10 * u, 14)}px)`}}>
          {`LINK ${bars}/5`}
        </div>
        {t >= linkAt && (
          <>
            <Spinner x={px} y={sY} s={sp} head={Math.floor(B.beat * 4)} on={1} />
            <div style={{position: 'absolute', left: px + sp + 22 * u, top: sY + sp * 0.5 - pick(46, 46) * u * 0.5, ...mono(pick(46, 46) * u, C.baby), whiteSpace: 'pre', textShadow: `0 0 ${10 * u}px ${C.hot}`}}>
              {typed('reconnecting', linkAt, 40)}{'.'.repeat(1 + (Math.floor(B.beat) % 3))}
              <span style={{color: C.phosDim}}>{`   try ${String(Math.max(1, landed)).padStart(2, '0')}`}</span>
            </div>
            <div style={{position: 'absolute', left: logX, top: logY, ...mono(lfs, C.phos), whiteSpace: 'pre'}}>
              {log.map((l, i) => <div key={l.at} style={{color: l.c, opacity: i === log.length - 1 ? 1 : 0.6}}>{typed(l.s, l.at, 60)}</div>)}
            </div>
          </>
        )}
        {/* o3 — S, o, r, r, y… each letter huge on its timestamp */}
        <Huge S={S} t={t} id="out" glyphs={glyphs} deg={deg} calm={calm} dead={0.34 * Math.pow(deg, 1.4)} caret={landed < nL ? landed : undefined} slots={nL} />
      </Tube>
      <Vignette strength={0.7} />
      <Grain t={t} opacity={0.18 + 0.1 * deg} />
    </AbsoluteFill>
  );
};

/* ================= OFF — o4 "(connection lost)", then the tube powers down ================= */
export const Off: React.FC = () => {
  const t = useT();
  const S = useScreen();
  const {W, H, V, u, pick} = S;
  const sec = SEC('off'), o4 = L('o4'), o3 = L('o3');
  const END = Math.min(sec.end, DURATION), offAt = END - 1.2; // the power-off always owns the last 1.2 s
  const dAt = Math.min(o4.start - 0.05, offAt - 0.6);
  const msg = o4.words.map((w) => w.w).join(' ').replace(/[()]/g, '');
  const shown = msg.slice(0, Math.max(0, Math.floor((t - dAt) * 45) + 1));
  const m1 = msg.split(' ').slice(0, -1).join(' ');
  const pop = 0.82 + 0.18 * spr(t, Math.min(dAt, sec.start) - 0.02, {damping: 14, stiffness: 160});
  // falling asleep: the eyes close in slow, heavy blinks
  const a = dAt + 0.7, b = Math.max(a + 0.3, offAt - 0.4);
  const droop = tw(t, a, b - a, 0, 1, EASE.inOut);
  const open = Math.max(0.05, lerp(1, 0.08, droop) * (1 - 0.8 * bell(t, lerp(a, b, 0.3), 0.22)) * (1 - 0.8 * bell(t, lerp(a, b, 0.62), 0.26)) * blink(t, 0.4, 5.3));
  // dialog geometry
  const ww = pick(960, 880) * u, wh = pick(500, 960) * u, wx = (W - ww) / 2, wy = pick(H * 0.5 - wh / 2 - 6 * u, H * 0.47 - wh / 2) + Math.sin(t * 1.1) * 3 * u;
  const bar = 46 * u, panel = pick({w: 320, h: 320}, {w: 520, h: 400}), face = pick(280, 400) * u;
  const btnW = pick(190, 250) * u, btnH = pick(64, 84) * u;
  const btnX = pick(wx + ww - 62 * u - btnW, wx + (ww - btnW) / 2), btnY = wy + wh - pick(52, 64) * u - btnH;
  const pressAt = offAt - 0.16, pressed = t >= pressAt;
  const cur0 = offAt - 1.75, curP = tw(t, cur0, 1.4, 0, 1, EASE.inOut);
  const curX = lerp(btnX + btnW + 170 * u, btnX + btnW * 0.8, curP), curY = lerp(btnY + btnH + 150 * u, btnY + btnH * 0.55, curP) + (pressed ? 4 * u : 0);
  // CRT power-off: picture → horizontal line → dot
  const q = t - offAt;
  const sy = tw(t, offAt, 0.17, 1, 0.004, EASE.in), white = tw(t, offAt, 0.17, 0, 0.9, EASE.in);
  const lineK = tw(t, offAt + 0.17, 0.2, 0, 1, EASE.inOut);
  const dot = tw(t, offAt + 0.37, 0.83, 0, 1, EASE.lin);
  const dotSize = lerp(18, 10, dot) * u, halo = lerp(130, 64, dot) * u;
  const glyphs = glyphsOf(S, o3.words).map((g) => ({...g, at: -1}));
  const txt = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: F.pixel, fontWeight: 700, fontSize: size, color, lineHeight: 0.98, whiteSpace: 'pre'});
  return (
    <AbsoluteFill style={{background: C.night}}>
      {q < 0.17 && (
        <Tube u={u} style={{transform: `scaleY(${sy})`}}>
          {/* what is left on the line */}
          <Header S={S} t={t} lines={[HEAD[0], ['> ping the_whole_world', ''], ['', Math.floor(t * 1.2) % 2 === 0 ? 'NO CARRIER' : '']]} dim={0.55} />
          <div style={{opacity: 0.5}}>
            <Bars x={pick(W * 0.6, S.pad)} y={pick(S.top + S.fs * 3.35 + 14 * u, S.top + S.fs * 3.3)} n={0} h={pick(92, 96) * u} u={u} t={t} />
          </div>
          <Huge S={S} t={t} id="off" glyphs={glyphs} deg={0.28} calm={1} dead={0.55} dim={0.3} tearRate={2.5} />
          <AbsoluteFill style={{background: `rgba(7,3,13,${0.45 * tw(t, sec.start, 0.5, 0.4, 1)})`}} />
          {/* the dialog */}
          <Win x={wx} y={wy} w={ww} h={wh} title="oopsie.exe" u={u} tone="err" pop={pop} shake={jit('cl', t, 7 * u * Math.exp(-Math.max(0, t - dAt) / 0.12), 30)} z={5}
            bodyStyle={{display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: V ? 'center' : 'flex-start', gap: pick(36, 30) * u, padding: pick(`${34 * u}px ${40 * u}px`, `${40 * u}px ${40 * u}px`)}}>
            <div style={{width: panel.w * u, height: panel.h * u, flex: 'none', background: C.night, border: `${4 * u}px solid ${C.ink}`, borderRadius: 14 * u, boxShadow: `inset 0 0 ${30 * u}px rgba(${HOT},.25)`, display: 'flex', alignItems: 'center', justifyContent: 'center', overflow: 'hidden', position: 'relative'}}>
              <div style={{transform: `translateY(${(10 + 14 * droop) * u}px) rotate(${droop * -4}deg)`}}>
                <Face size={face} mono={C.baby} open={open} look={{x: Math.sin(t * 0.7) * 0.25 * (1 - droop), y: 0.2 + 0.6 * droop}} blush={0.5 + 0.4 * droop} mouth="pout" tears={tw(t, lerp(a, b, 0.45), (b - a) * 0.55, 0, 0.55)} pupil={1 - 0.15 * droop} id="off" />
              </div>
              <Scanlines opacity={0.3} gap={Math.max(3, Math.round(4 * u))} />
            </div>
            <div style={{display: 'flex', flexDirection: 'column', alignItems: V ? 'center' : 'flex-start', textAlign: V ? 'center' : 'left', gap: 14 * u}}>
              <div style={txt(pick(84, 116) * u)}>{shown.slice(0, m1.length)}{'\n'}{shown.slice(m1.length + 1) || ' '}{shown.length < msg.length ? <span style={{color: C.err}}>_</span> : null}</div>
              <div style={{...txt(pick(27, 32) * u, C.w95dark), fontWeight: 500, opacity: tw(t, dAt + 0.5, 0.4, 0, 1)}}>the other end went quiet.</div>
            </div>
          </Win>
          <div style={{position: 'absolute', left: btnX, top: btnY, zIndex: 6, opacity: Math.min(1, (pop - 0.82) / 0.1)}}>
            <Btn u={u} pressed={pressed} style={{width: btnW, height: btnH, boxSizing: 'border-box', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: pick(30, 38) * u, padding: 0}}>ok :(</Btn>
          </div>
          {t >= cur0 && <Cursor size={pick(64, 78) * u} style={{position: 'absolute', left: curX, top: curY, zIndex: 7, opacity: tw(t, cur0, 0.35, 0, 1), transform: `scale(${pressed ? 0.88 : 1})`, transformOrigin: '10% 5%'}} />}
          <AbsoluteFill style={{background: '#fff', opacity: white, zIndex: 9}} />
        </Tube>
      )}
      {q >= 0.13 && (
        <>
          {/* the line, collapsing to the dot */}
          {lineK < 1 && <div style={{position: 'absolute', left: W / 2 - lerp(W * 0.92, dotSize, lineK) / 2, top: H / 2 - lerp(6 * u, dotSize, lineK) / 2, width: lerp(W * 0.92, dotSize, lineK), height: lerp(6 * u, dotSize, lineK),
            borderRadius: dotSize, background: '#fff', boxShadow: `0 0 ${22 * u}px ${7 * u}px rgba(${HOT},.65)`}} />}
          {lineK >= 1 && (
            <>
              <div style={{position: 'absolute', left: W / 2 - halo / 2, top: H / 2 - halo / 2, width: halo, height: halo, background: `radial-gradient(circle, rgba(${HOT},${0.55 - 0.25 * dot}) 0%, rgba(${HOT},0.12) 40%, rgba(${HOT},0) 70%)`}} />
              <div style={{position: 'absolute', left: W / 2 - dotSize / 2, top: H / 2 - dotSize / 2, width: dotSize, height: dotSize, borderRadius: dotSize, background: '#fff', opacity: lerp(1, 0.72, dot) * (0.9 + 0.1 * Math.sin(t * 9))}} />
            </>
          )}
          <div style={{position: 'absolute', left: 0, width: W, top: H / 2 + 74 * u, textAlign: 'center', ...mono(pick(36, 40) * u, C.baby), letterSpacing: '0.22em', textIndent: '0.22em', opacity: tw(t, offAt + 0.5, 0.4, 0, 0.82)}}>oopsie (zero day)</div>
        </>
      )}
      <Vignette strength={0.7} />
      <Grain t={t} opacity={0.16} />
    </AbsoluteFill>
  );
};

/** Section 'outro' (o1–o3). If it is ever mounted during 'off' it hands over to <Off />, so either routing works. */
export const Outro: React.FC = () => {
  const t = useT();
  const off = SEC('off');
  return off && t >= off.start ? <Off /> : <OutroScene />;
};
