// INTRO — "Phosphor terminal". A machine boots, pings the world, and nobody answers.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {L, SEC, BAR} from '../song';
import {useT, useLayout, tw, spr, EASE, beatAt, jit} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Scanlines, Vignette, Grain, mono} from '../lib/FX';
import {RapLine} from '../lib/Kinetic';

const BOOT = [
  ['OOPSIE OS  v0.day', ''],
  ['(c) nobody in particular', ''],
  ['> mem check ............', '640K  (ought to be enough)'],
  ['> loading manners ......', 'ok'],
  ['> loading boundaries ...', 'FILE NOT FOUND'],
  ['> loading remorse ......', '12%'],
  ['> mounting /everything .', 'ok  (uh oh)'],
  ['> ping the_whole_world', ''],
];

export const Intro: React.FC = () => {
  const t = useT();
  const {W, H, V, u, pick} = useLayout();
  const B = beatAt(t);
  const sec = SEC('intro'), i1 = L('i1'), i2 = L('i2');
  const fs = pick(58, 40) * u, pad = pick(110, 70) * u;
  const bootStart = Math.min(1.0, i1.start * 0.1), bootEnd = i1.start - 0.9;
  const step = (bootEnd - bootStart) / (BOOT.length - 1);
  const power = tw(t, 0.05, 0.5, 0.004, 1, EASE.out);
  const typed = (s: string, at: number, cps = 46) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));
  // replies between the two sung lines, one per beat
  const gap0 = i1.end + 0.1, replies = [0, 1, 2].map((k) => gap0 + k * Math.max(0.6, (i2.start - gap0 - 0.4) / 3));
  const eyesAt = i2.start - 0.05;
  const eyeOpen = spr(t, eyesAt, {damping: 16, stiffness: 120}) * blink(t, 1.3, 2.6);
  const out = tw(t, sec.end - 0.18, 0.18, 0, 1, EASE.in); // glitch out into the verse
  const caret = Math.floor(t * 2.5) % 2 === 0;
  const faceSize = pick(640, 640) * u;
  return (
    <AbsoluteFill style={{background: C.night}}>
      <AbsoluteFill style={{transform: `scaleY(${power}) scale(${1 + out * 0.35})`, filter: out > 0 ? `brightness(${1 + out * 2})` : undefined, background: `radial-gradient(ellipse at 50% 40%, #12241c 0%, ${C.night} 70%)`}}>
        {/* boot log */}
        <div style={{position: 'absolute', left: pad, top: pad, right: pad, ...mono(fs, C.phos), textShadow: `0 0 ${10 * u}px ${C.phosDim}`, opacity: 1 - tw(t, i2.start - 0.4, 0.4, 0, 0.85)}}>
          {BOOT.map(([a, b], k) => {
            const at = bootStart + k * step;
            if (t < at) return null;
            const done = (t - at) * 46 > a.length + 6;
            const bad = b.includes('NOT FOUND');
            return (
              <div key={k} style={{whiteSpace: 'pre', color: k < 2 ? C.baby : C.phos, transform: `translateX(${jit(`b${k}`, t, bad && done ? 1.5 * u : 0)}px)`}}>
                {typed(a, at)}{done && b ? <span style={{color: bad ? C.err : b.startsWith('12') ? C.butter : C.phos}}>{' ' + b}</span> : null}
                {k === 5 && done ? <span style={{color: C.butter}}>{'  ' + '▮'.repeat(1 + (Math.floor(t * 2) % 2)) + '▯▯▯▯▯▯'}</span> : null}
              </div>
            );
          })}
          {replies.map((at, k) => t >= at && (
            <div key={`r${k}`} style={{color: C.err, opacity: 0.9, whiteSpace: 'pre'}}>{typed('  request timed out.', at, 60)}</div>
          ))}
          {t > replies[2] + 0.5 && t < i2.start && <div style={{color: C.phosDim}}>{'  ...'}{caret ? '▮' : ''}</div>}
        </div>
        {/* the sung question, big */}
        <RapLine line={i1} t={t} end={i2.start - 0.5} u={u} size={pick(120, 104) * u} variant="term" accent={C.hot}
          box={{x: pad, y: pick(H * 0.56, H * 0.52), w: W - pad * 2}} align={V ? 'center' : 'left'} lead={0.05} />
        {/* the eyes open */}
        {t >= eyesAt - 0.1 && (
          <div style={{position: 'absolute', left: pick(W * 0.5 - faceSize / 2, W / 2 - faceSize / 2), top: pick(H * 0.16, H * 0.2), filter: `drop-shadow(0 0 ${22 * u}px ${C.phos})`, transform: `translateY(${Math.sin(t * 1.4) * 8 * u}px)`}}>
            <Face size={faceSize} mono={C.phos} open={eyeOpen} look={{x: Math.sin(t * 0.9) * 0.5, y: 0.2}} blush={tw(t, i2.words[3].s, 0.3)} mouth={t > i2.words[1].s ? 'wobble' : 'none'} wob={Math.sin(t * 9)} id="intro" />
          </div>
        )}
        <RapLine line={i2} t={t} end={sec.end} u={u} size={pick(130, 120) * u} variant="term" accent={C.hot}
          box={{x: pad, y: pick(H * 0.7, H * 0.62), w: W - pad * 2}} lead={0.05} />
        <Scanlines opacity={0.28} gap={Math.max(3, Math.round(4 * u))} />
      </AbsoluteFill>
      <Vignette strength={0.7} />
      <Grain t={t} opacity={0.18} />
      {out > 0.5 && <AbsoluteFill style={{background: C.hot, opacity: (out - 0.5) * 1.2, mixBlendMode: 'screen'}} />}
      {/* tiny pulse dot so nothing is ever fully static */}
      <div style={{position: 'absolute', right: pad, bottom: pad * 0.7, ...mono(fs * 0.7, C.phosDim)}}>{`bar ${Math.max(0, B.bar + 1)}.${B.beatInBar + 1}  `}<span style={{color: B.beatPhase < 0.25 ? C.hot : C.phosDim}}>●</span></div>
    </AbsoluteFill>
  );
};
