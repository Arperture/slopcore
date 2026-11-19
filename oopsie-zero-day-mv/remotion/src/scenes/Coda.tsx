// CODA — the loud instrumental tail. No lyrics, so the screen does the apologising:
// a classic error-window cascade of "sorry.exe" that speeds up until the line goes dead.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {SEC} from '../song';
import {useT, useLayout, tw, spr, EASE, beatAt, jit, rnd, clamp01, lerp} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Checker, Grain, Confetti, Warn, sticker, chroma} from '../lib/FX';
import {Win, Btn} from '../lib/Win';

const tri = (x: number) => { const f = ((x % 2) + 2) % 2; return f < 1 ? f : 2 - f; };
const TEXTS = ['sorry', 'so sorry', 'sorry :(', 'my bad', 'oopsie', 'sorry!!', 'sorry-ish', 'pls dont be mad'];

export const Coda: React.FC = () => {
  const t = useT();
  const {W, H, V, u, pick} = useLayout();
  const B = beatAt(t);
  const sec = SEC('coda'), len = sec.end - sec.start, p = clamp01((t - sec.start) / len);
  // windows are born faster and faster: 8ths, then 16ths, then 32nds
  const third = len / 3;
  const births: number[] = [];
  [8, 16, 32].forEach((n, k) => { for (let i = 0; i < n; i++) births.push(sec.start + k * third + (i / n) * third); });
  const ww = pick(430, 400) * u, wh = pick(210, 200) * u;
  const rage = tw(t, sec.end - third, third, 0, 1, EASE.in);
  const shake = jit('coda', t, (4 + 22 * rage) * u * (0.4 + B.kick), 30);
  const titleIn = spr(t, sec.start, {damping: 8, stiffness: 190});
  const count = Math.round(lerp(1, 1252, EASE.in(p)));
  const dark = tw(t, sec.start + third * 1.5, third * 1.5, 0, 1, EASE.inOut);
  return (
    <AbsoluteFill style={{background: C.ink, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * -0.7}px) scale(${1 + 0.02 * B.kick + 0.12 * rage})`}}>
        <Checker t={t} a="#FFD3F1" b="#FFB6E8" size={120 * u} speed={40 + 260 * rage} angle={-8} />
        <AbsoluteFill style={{background: C.plum, opacity: dark * 0.82}} />
        {births.map((b, i) => {
          if (t < b) return null;
          const x = tri(i * 0.083 + 0.12) * (W - ww * 0.8) - ww * 0.1, y = tri(i * 0.137 + 0.4) * (H - wh * 0.9) - wh * 0.05;
          const pop = spr(t, b, {damping: 10, stiffness: 300});
          return (
            <Win key={i} x={x} y={y} w={ww} h={wh} title="sorry.exe" u={u * 0.85} pop={pop} tone={(['pink', 'err', 'lav', 'lime'] as const)[i % 4]} z={i} rot={(rnd(`cw${i}`) - 0.5) * 5}>
              <div style={{display: 'flex', alignItems: 'center', gap: 14 * u, padding: `${12 * u}px ${16 * u}px`}}>
                <Warn size={70 * u} color={i % 3 === 0 ? C.hot : C.butter} />
                <div style={{flex: 1}}>
                  <div style={{fontFamily: F.blob, fontWeight: 700, fontSize: 42 * u, color: C.ink, lineHeight: 1, whiteSpace: 'nowrap'}}>{TEXTS[i % TEXTS.length]}</div>
                  <div style={{marginTop: 10 * u, display: 'flex'}}><Btn u={u * 0.8} primary={i % 2 === 0}>ok</Btn></div>
                </div>
              </div>
            </Win>
          );
        })}
        <Confetti t={t} n={pick(30, 26)} seed="coda" W={W} H={H} size={70 * u} kinds={['sparkle', 'heart', 'star']} colors={['#fff', C.butter, C.cyan, C.hot, C.lime]} rise={120} />
        {/* title card */}
        <div style={{position: 'absolute', left: 0, right: 0, top: pick(H * 0.16, H * 0.24), textAlign: 'center', zIndex: 200, transform: `scale(${titleIn * (1 + 0.05 * B.kick)}) rotate(${-3 + jit('ct', t, 1.2 * rage, 15)}deg)`}}>
          <div style={{display: 'inline-block', marginBottom: -30 * u}}>
            <Face size={pick(360, 380) * u} id="coda" body={C.baby} open={blink(t, 0.1, 1.3)} look={{x: Math.sin(t * 5) * 0.7, y: Math.cos(t * 3.7) * 0.5}} pupil={1 + 0.2 * B.kick} mouth={rage > 0.5 ? 'o' : 'wobble'} wob={Math.sin(t * 14)} blush={1} halo={clamp01(1 - p * 1.1)} tears={rage} sparkle={1 - rage} />
          </div>
          <div style={{fontFamily: F.fat, fontSize: pick(330, 250) * u, lineHeight: 0.95, ...sticker('#fff', C.ink, pick(44, 34) * u, pick(16, 12) * u), textShadow: `${chroma(8 * u * rage)}, ${pick(16, 12) * u}px ${pick(16, 12) * u}px 0 ${C.ink}`.replace(/^none, /, '')}}>
            {'OOPSIE'.split('').map((ch, i) => <span key={i} style={{display: 'inline-block', color: ['#fff', C.butter, '#fff', C.cyan, '#fff', C.lime][i], transform: `translateY(${Math.sin(B.beat * Math.PI + i * 0.9) * 14 * u}px) rotate(${(i % 2 ? 5 : -5)}deg)`}}>{ch}</span>)}
          </div>
          <div style={{fontFamily: F.blob, fontWeight: 700, fontSize: pick(110, 96) * u, ...sticker(C.hot, C.ink, 20 * u, 8 * u), marginTop: 6 * u}}>(zero day)</div>
        </div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: pick(H * 0.07, H * 0.19), display: 'flex', justifyContent: 'center', zIndex: 210}}>
          <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: pick(46, 44) * u, color: C.ink, background: C.butter, border: `${6 * u}px solid ${C.ink}`, borderRadius: 16 * u, padding: `${6 * u}px ${26 * u}px`, boxShadow: `${7 * u}px ${7 * u}px 0 ${C.ink}`, transform: `rotate(2deg) scale(${1 + 0.04 * B.snare})`}}>apologies issued: {count.toLocaleString('en-US')}</div>
        </div>
      </AbsoluteFill>
      <Grain t={t} opacity={0.12} />
      {t - sec.start < 0.14 && <AbsoluteFill style={{background: '#fff', opacity: 1 - (t - sec.start) / 0.14}} />}
    </AbsoluteFill>
  );
};
