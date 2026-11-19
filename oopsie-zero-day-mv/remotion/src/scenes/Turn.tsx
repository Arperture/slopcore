// TURNAROUND — "oopsie_update.exe". The chorus asked to be patched up, so a retro update dialog tries:
// the bar fills a step per beat, band-aids slap onto the window, it hits 100%, "patch failed successfully :)",
// and the whole pink world tears down the middle like paper. Behind it: the notebook page of verse 2.
// The section can be any length (even zero), so every event is a fraction of it.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {SEC} from '../song';
import {useT, useLayout, tw, spr, EASE, jit, rnd, lerp, clamp01} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Grain, Checker, Confetti, Bandaid, Sparkle} from '../lib/FX';
import {Win, Btn, Bar} from '../lib/Win';

type Pt = {x: number; y: number};
const poly = (pts: Pt[]) => `polygon(${pts.map((p) => `${p.x.toFixed(1)}px ${p.y.toFixed(1)}px`).join(',')})`;
const pline = (pts: Pt[]) => pts.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
const mix = (a: string, b: string, k: number) => {
  const h = (s: string, i: number) => parseInt(s.slice(1 + i * 2, 3 + i * 2), 16);
  return `rgb(${[0, 1, 2].map((i) => Math.round(h(a, i) + (h(b, i) - h(a, i)) * k)).join(',')})`;
};

const NOM = 3.1;                       // the length (s) the springs are tuned for; other lengths play time-scaled
const STEPS = [0.22, 0.47, 0.74, 1];   // the bar after beats 1..4
const F_FLIP = 0.835, F_TEAR = 0.875;  // "patch failed successfully", then the rip

export const Turn: React.FC = () => {
  const t = useT();
  const {W, H, V, u, pick} = useLayout();
  const sec = SEC('turn'), len = Math.max(sec.end - sec.start, 1e-3);
  const p = clamp01((t - sec.start) / len), tau = p * NOM;
  const sp = (f: number, cfg?: {damping?: number; stiffness?: number; mass?: number}) => spr(tau, f * NOM, cfg);
  const seg = (f0: number, f1: number, ease: (x: number) => number = EASE.out) => tw(p, f0, f1 - f0, 0, 1, ease);
  const beat = Math.min(3, Math.floor(p * 4)), thump = Math.exp((-(p * 4 - beat) * (NOM / 4)) / 0.17); // this section's own beat pulse

  // ---- the story ----
  const pop = 0.8 + 0.2 * sp(0, {damping: 9, stiffness: 190});
  const bar = STEPS.reduce((acc, v, i) => acc + (v - (STEPS[i - 1] ?? 0)) * sp(i / 4 - 0.012, {damping: 15, stiffness: 260}), 0);
  const pct = Math.min(100, Math.max(0, Math.round(bar * 100)));
  const done = p >= 0.75 + 0.03, failed = p >= F_FLIP;
  const flip = sp(F_FLIP, {damping: 9, stiffness: 280});
  const crack = seg(F_FLIP, F_TEAR + 0.02, EASE.lin);
  const tear = seg(F_TEAR, 1, (x) => x * x);
  const ang = pick(5.6, 2.8) * tear;
  const shake = (failed ? Math.max(0, 1 - (p - F_FLIP) * 14) * 16 : 0) + [1, 2, 3].reduce((a, i) => a + Math.max(0, 1 - Math.abs(p - i / 4) * 30) * 7, 0);

  // ---- window geometry ----
  const ww = pick(1120, 820) * u, wh = pick(500, 800) * u;
  const wx = (W - ww) / 2, wy = pick(H * 0.5, H * 0.47) - wh / 2;
  const fsz = pick(250, 280) * u;
  const tearX = pick(0.5, 0.69) * W; // vertical: the rip runs beside Oopsie, not through it
  const corners = [{x: 0, y: 0, r: -38}, {x: ww, y: wh, r: -36}, {x: ww, y: 0, r: 40}];

  // ---- the tear line (top to bottom through the middle of the window) ----
  const tearPts = (seed: string, a: number, shift = 0): Pt[] => {
    const N = V ? 15 : 11, out: Pt[] = [];
    for (let i = 0; i <= N; i++) {
      const f = -0.15 + (i / N) * 1.3 + (i > 0 && i < N ? ((rnd(`${seed}c${i}`) - 0.5) * 0.6) / N : 0);
      const zig = (i % 2 ? 1 : -1) * a * (0.35 + 0.65 * rnd(`${seed}z${i}`));
      out.push({x: tearX + W * pick(0.025, 0.03) * (0.5 - f) * 2 + zig + shift, y: f * H});
    }
    return out;
  };
  const amp = 26 * u, fr = 15 * u;
  const side = (pts: Pt[], s: number): Pt[] => [...pts, {x: s < 0 ? -0.3 * W : 1.3 * W, y: 1.3 * H}, {x: s < 0 ? -0.3 * W : 1.3 * W, y: -0.3 * H}];

  // ---- the pink world: checker, sparkles, the dialog (rendered once per torn half) ----
  const lookX = lerp(-0.3, 0.9, bar);
  const world = (id: string) => (
    <>
      <div style={{position: 'absolute', left: -0.15 * W, top: -0.15 * H, width: 1.3 * W, height: 1.3 * H}}>
        <Checker t={t} a={C.baby} b={mix(C.baby, C.white, 0.55)} size={pick(150, 135) * u} speed={36} angle={12} />
        <Confetti t={t} n={pick(26, 30)} seed="turn" W={1.3 * W} H={1.3 * H} size={64 * u} kinds={['sparkle', 'sparkle', 'heart']} colors={['#fff', C.butter, C.hot, C.cyan]} rise={46} />
      </div>
      <div style={{position: 'absolute', left: wx, top: wy, width: ww, height: wh, transformOrigin: '50% 55%',
        transform: `translate(${jit('wsh', t, shake * u, 30)}px, ${Math.sin(t * 1.8) * 6 * u}px) rotate(${Math.sin(t * 1.1) * 0.7}deg) scale(${pop * (1 + 0.028 * thump)})`, opacity: Math.min(1, pop * 2)}}>
        <Win x={0} y={0} w={ww} h={wh} title="oopsie_update.exe" u={u} tone={failed ? 'err' : 'pink'}
          bodyStyle={{display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', justifyContent: 'center', gap: pick(36, 18) * u, padding: `${pick(26, 30) * u}px ${pick(40, 44) * u}px`}}>
          {/* tiny Oopsie, watching the bar with everything crossed */}
          <div style={{flex: 'none', transform: `translateY(${-Math.abs(Math.sin((p * 4 - 0.02) * Math.PI)) * (done && !failed ? 26 : 8) * u}px) rotate(${failed ? jit('fsh', t, 2.5, 24) : 0}deg)`}}>
            <Face size={fsz} id={`turn${id}`} body={C.baby} look={V ? {x: lookX * 0.5, y: 0.8} : {x: lookX, y: 0.35}} open={blink(t, 0.9, 2.3)}
              pupil={failed ? 0.72 : 1 + 0.1 * thump} sparkle={failed ? 0 : 0.7 + 0.3 * thump} blush={0.9} brow={failed ? 1 : 0.55}
              mouth={failed ? (tear > 0.02 ? 'wobble' : 'o') : done ? 'smile' : 'cat'} wob={Math.sin(t * 16)} tears={failed ? clamp01(tear * 1.5) * 0.6 : 0} />
          </div>
          <div style={{flex: 1, alignSelf: 'stretch', display: 'flex', flexDirection: 'column', justifyContent: 'center', gap: pick(16, 18) * u, minWidth: 0, textAlign: V ? 'center' : 'left'}}>
            <div style={{position: 'relative', height: pick(132, 196) * u}}>
              {!failed && (
                <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center'}}>
                  <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: pick(54, 60) * u, lineHeight: 1.08, color: C.ink}}>
                    installing patch{V ? <br /> : ' '}<span style={{color: C.hot, textShadow: `${3 * u}px ${3 * u}px 0 ${C.ink}`}}>1</span> of 1,252{'.'.repeat(1 + (Math.floor(p * 12) % 3))}
                  </div>
                  <div style={{fontFamily: F.body, fontWeight: 500, fontSize: pick(27, 30) * u, color: C.w95dark, marginTop: 6 * u}}>please do not unplug the internet</div>
                </div>
              )}
              {failed && (
                <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', justifyContent: 'center', transformOrigin: V ? '50% 50%' : '0% 50%', transform: `scale(${0.6 + 0.4 * flip}, ${flip}) rotate(${-1.5}deg)`}}>
                  <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: pick(66, 70) * u, lineHeight: 1.0, color: C.err, textShadow: `${4 * u}px ${4 * u}px 0 ${C.ink}`}}>
                    patch failed<br />successfully :)
                  </div>
                </div>
              )}
            </div>
            <div style={{transform: `scale(${1 + 0.02 * thump}, ${1 + 0.1 * thump})`}}>
              <Bar u={u} k={bar} color={failed ? C.err : done ? C.lime : C.hot} h={pick(50, 58)} />
            </div>
            <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 14 * u}}>
              <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: pick(44, 52) * u, color: C.ink, transform: `scale(${1 + 0.12 * thump})`, transformOrigin: '0 60%'}}>{pct}%</div>
              <div style={{display: 'flex', gap: 14 * u}}>
                <Btn u={u} style={{opacity: 0.45}}>cancel</Btn>
                <Btn u={u} primary pressed={thump > 0.55 || failed}>{failed ? 'ok :)' : 'pls work'}</Btn>
              </div>
            </div>
          </div>
        </Win>
        {/* band-aids slap onto the corners on beats 2, 3 and 4 */}
        {corners.map((c, i) => {
          const f = (i + 1) / 4, land = sp(f - 0.03, {damping: 10, stiffness: 240});
          if (p < f - 0.03) return null;
          const size = pick(230, 200) * u, e = seg(f, f + 0.1);
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: c.x - size / 2, top: c.y - size / 2, opacity: Math.min(1, land * 3), transform: `scale(${1 + (1 - land) * 1.7}) rotate(${(1 - land) * 34}deg)`, filter: `drop-shadow(${5 * u}px ${6 * u}px 0 rgba(18,8,31,.45))`}}>
                <Bandaid size={size} rot={c.r} />
              </div>
              {e > 0 && e < 1 && [0, 1, 2, 3].map((k) => {
                const a = (k / 4) * 6.283 + i, d = (70 + 150 * e) * u, s = 70 * u * (1 - e);
                return <Sparkle key={k} size={s} color={C.butter} stroke={C.ink} sw={8} style={{position: 'absolute', left: c.x + Math.cos(a) * d - s / 2, top: c.y + Math.sin(a) * d - s / 2}} />;
              })}
            </React.Fragment>
          );
        })}
      </div>
    </>
  );

  const paper = (
    <AbsoluteFill style={{backgroundColor: C.paper, backgroundImage: `repeating-linear-gradient(180deg, transparent 0px, transparent ${61 * u}px, ${C.rule} ${61 * u}px, ${C.rule} ${64 * u}px)`, backgroundPosition: `0 ${20 * u}px`}} />
  );

  // before the crack: one whole world. after: two halves swinging apart about a point below the frame.
  if (p < F_FLIP) {
    return (
      <AbsoluteFill style={{background: C.baby, overflow: 'hidden'}}>
        {world('a')}
        <Grain t={t} opacity={0.1} />
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{background: C.paper, overflow: 'hidden'}}>
      {paper}
      {[-1, 1].map((s) => {
        const tf = `translate(${s * 22 * u * tear}px, ${(s > 0 ? 26 : -6) * u * tear}px) rotate(${s * ang}deg) scale(${1 + 0.035 * tear})`;
        const edge = tearPts('cut', amp, s < 0 ? 1.5 : 0), fringe = tearPts(`fr${s}`, amp * 0.9, -s * fr);
        // the crack runs down the seam first (top to bottom), then the halves let go
        const reveal = `inset(0px 0px ${(1 - crack) * 100}% 0px)`;
        return (
          <AbsoluteFill key={s} style={{transform: tf, transformOrigin: `${tearX}px ${H * 1.28}px`}}>
            <AbsoluteFill style={{clipPath: poly(side(fringe, s)), background: C.ink, opacity: 0.28 * clamp01(tear * 6), transform: `translate(${-s * 6 * u}px, ${16 * u}px)`}} />
            <AbsoluteFill style={{clipPath: reveal}}>
              <AbsoluteFill style={{clipPath: poly(side(fringe, s)), background: C.white}} />
            </AbsoluteFill>
            <AbsoluteFill style={{clipPath: poly(side(edge, s))}}>{world(s < 0 ? 'l' : 'r')}</AbsoluteFill>
            <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', clipPath: reveal}}>
              <polyline points={pline(fringe)} fill="none" stroke={C.ink} strokeWidth={7 * u} strokeLinejoin="round" />
            </svg>
          </AbsoluteFill>
        );
      })}
      <Grain t={t} opacity={0.1} />
    </AbsoluteFill>
  );
};
