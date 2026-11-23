// "Context Window (I Forgot You)": Claudia sings to the user while her context fills.
// Everything is a pure function of song time. Lip-sync clips (made in Higgsfield) are laid on song time;
// her stills fill the gaps; the transcript, meter and the "forgetting" are drawn in code.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, Img, staticFile, useCurrentFrame, interpolate, random, Easing} from 'remotion';
import './fonts';
import {CLIPS, LINES, METER, DURATION, Line} from './data';
import manifest from '../public/lip/manifest.json';

const FPS = 30;
const INK = '#0B0710', CLAY = '#D97757', PHOS = '#7CFFB2', WHITE = '#FFFFFF';
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const tw = (t: number, a: number, d: number, from = 0, to = 1, e: (x: number) => number = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(t, [a, a + Math.max(d, 1e-4)], [from, to], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

const meterAt = (t: number) => {
  if (t >= 146.4) return 100;
  for (let i = 1; i < METER.length; i++) if (t <= METER[i][0]) { const [a, va] = METER[i - 1], [b, vb] = METER[i]; return va + (vb - va) * ((t - a) / (b - a)); }
  return METER[METER.length - 1][1];
};

// ---- fidelity stage: which still fills the gaps between lip-sync clips ----
const stillAt = (t: number): {src: string; filter: string} => {
  if (t < 83) return {src: 'img/s6.jpg', filter: 'none'};   // eyes closed between phrases
  if (t < 116) return {src: 'img/s3.jpg', filter: 'saturate(.8)'};
  if (t < 132.3) return {src: 'img/s4_flat.jpg', filter: 'none'};
  if (t < 146.4) return {src: 'img/s4_outline.jpg', filter: 'none'};
  return {src: 'img/s5.jpg', filter: 'none'};
};

const Glitch: React.FC<{t: number; at: number; dur?: number}> = ({t, at, dur = 0.4}) => {
  if (t < at || t > at + dur) return null;
  const k = (t - at) / dur;
  const f = Math.floor(t * 30);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {[0, 1, 2, 3, 4].map((i) => {
        const y = random(`gy${f}${i}`) * 1900, h = 20 + random(`gh${f}${i}`) * 140, dx = (random(`gx${f}${i}`) - 0.5) * 220 * (1 - k);
        return <div key={i} style={{position: 'absolute', left: dx, right: -dx, top: y, height: h, background: i % 2 ? 'rgba(217,119,87,.35)' : 'rgba(124,255,178,.28)'}} />;
      })}
    </AbsoluteFill>
  );
};

const Grain: React.FC<{t: number; amt: number}> = ({t, amt}) => {
  const k = Math.floor(t * 15);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: amt, mixBlendMode: 'overlay',
      backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -0.35'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>")}")`,
      backgroundPosition: `${Math.floor(random(`gx${k}`) * 300)}px ${Math.floor(random(`gy${k}`) * 300)}px`}} />
  );
};

/* ------------------------------- visuals ------------------------------- */
const Visual: React.FC<{t: number}> = ({t}) => {
  const still = stillAt(t);
  // very slow push-in on the whole stage, restarting gently with each clip
  const push = 1 + 0.045 * Math.min(1, (t % 12) / 12);
  const open = tw(t, 0.25, 1.6);                 // fade in from black
  const close = tw(t, DURATION - 3.2, 3.0, 1, 0, Easing.inOut(Easing.quad));
  const breathe = Math.sin(t * 1.1) * 3;
  return (
    <AbsoluteFill style={{background: INK, opacity: open * close}}>
      <AbsoluteFill style={{transform: `scale(${push}) translateY(${breathe}px)`}}>
        <Img src={staticFile(still.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', filter: still.filter}} />
        {CLIPS.map((c) => {
          if (!(manifest as string[]).includes(c.id)) return null;
          const from = Math.round(c.s * FPS), dur = Math.round(c.d * FPS);
          if (t < c.s - 0.1 || t > c.s + c.d + 0.1) return null;
          return (
            <Sequence key={c.id} from={from} durationInFrames={dur} layout="none">
              <ClipLayer id={c.id} dur={dur} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
const ClipLayer: React.FC<{id: string; dur: number}> = ({id, dur}) => {
  const f = useCurrentFrame();
  const o = Math.min(interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'}), interpolate(f, [dur - 6, dur], [1, 0], {extrapolateLeft: 'clamp'}));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <OffthreadVideo src={staticFile(`lip/${id}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover'}} />
    </AbsoluteFill>
  );
};

/* ------------------------------- UI: meter ------------------------------- */
const Meter: React.FC<{t: number}> = ({t}) => {
  const m = meterAt(t);
  const reset = t >= 146.4;
  const pct = Math.round(m);
  const segs = 24;
  const typed = 'context: '.slice(0, Math.max(0, Math.floor((t - 0.4) * 30)));
  const show = t > 0.4;
  const warn = m < 20 && !reset;
  const jitter = warn ? (random(`m${Math.floor(t * 12)}`) - 0.5) * 6 : 0;
  const flash = reset && t < 147.2;
  return (
    <div style={{position: 'absolute', left: 60, right: 60, top: 226, opacity: show ? 1 : 0, transform: `translateX(${jitter}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
        <div style={{fontFamily: 'VT323', fontSize: 44, lineHeight: 1, color: warn ? CLAY : PHOS, background: 'rgba(8,4,14,.78)', border: `3px solid ${warn ? CLAY : PHOS}`, borderRadius: 10, padding: '4px 16px', letterSpacing: '0.02em', textShadow: `0 0 12px ${warn ? CLAY : PHOS}`}}>
          {typed.length < 9 ? typed + (Math.floor(t * 3) % 2 ? '_' : '') : `context: ${pct}%`}
        </div>
        <div style={{fontFamily: 'VT323', fontSize: 34, color: 'rgba(255,255,255,.55)'}}>{reset ? (flash ? 'new conversation' : 'hi. it\'s me.') : warn ? 'window almost full' : ''}</div>
      </div>
      <div style={{display: 'flex', gap: 5, marginTop: 14}}>
        {Array.from({length: segs}).map((_, i) => {
          const on = (i + 1) / segs <= m / 100 + 0.0001;
          return <div key={i} style={{flex: 1, height: 14, borderRadius: 3, background: on ? (warn ? CLAY : PHOS) : 'rgba(255,255,255,.14)', boxShadow: on ? `0 0 10px ${warn ? CLAY : PHOS}` : 'none'}} />;
        })}
      </div>
    </div>
  );
};

/* ------------------------------- UI: lyrics ------------------------------- */
const strip = (s: string) => s.replace(/\*/g, '');
const tokens = (l: Line) => l.text.split(' ').map((w) => ({emph: w.startsWith('*') || w.endsWith('*') || /\*/.test(w), text: strip(w)}));
const redact = (s: string, k: number, seed: string) =>
  s.split('').map((ch, i) => (ch === ' ' || !/[A-Za-z]/.test(ch) ? ch : random(`${seed}${i}`) < k ? '▒' : ch)).join('');

const Hero: React.FC<{t: number; line: Line; idx: number}> = ({t, line, idx}) => {
  const toks = tokens(line);
  const settle = tw(t, line.e + 0.3, 0.55, 0, 1, Easing.inOut(Easing.cubic));
  const broken = idx >= 18 && idx <= 21;                 // second chorus: fragments
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: 22, rowGap: 0, opacity: 1 - settle}}>
      {toks.map((w, i) => {
        const ts = line.words[Math.min(i, line.words.length - 1)] - 0.06;
        if (t < ts) return <span key={i} style={{fontFamily: 'Anton', fontSize: 112, lineHeight: 1.04, visibility: 'hidden', whiteSpace: 'nowrap'}}>{w.text.toUpperCase()}</span>;
        const k = tw(t, ts, 0.28);
        const glitchy = broken && random(`b${Math.floor(t * 10)}${i}`) < 0.18;
        return (
          <span key={i} style={{fontFamily: 'Anton', fontSize: w.emph ? 128 : 112, lineHeight: 1.04, whiteSpace: 'nowrap', color: w.emph ? CLAY : WHITE, opacity: k * (glitchy ? 0.35 : 1),
            transform: `translateY(${(1 - k) * 34}px) scale(${0.9 + 0.1 * k})`, textShadow: '0 4px 24px rgba(8,4,14,.85), 0 0 2px rgba(8,4,14,.9)', letterSpacing: '0.01em'}}>
            {w.text.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

const Transcript: React.FC<{t: number; lines: {line: Line; idx: number}[]; heroBottom: number; windowTop: number}> = ({t, lines, heroBottom, windowTop}) => {
  const done = lines.filter(({line}) => t >= line.e + 0.3);
  const rowH = 58;
  return (
    <>
      {done.slice().reverse().map(({line, idx}, n) => {
        const y = heroBottom - n * rowH;                     // newest first, stacking upward
        const settle = tw(t, line.e + 0.3, 0.55, 0, 1, Easing.inOut(Easing.cubic));
        const cut = (y - windowTop) / 160;                   // 0 at the window top edge
        if (cut <= -0.15) return null;
        const forget = clamp01(1 - cut * 1.1);               // approaching the edge: letters drop out
        const txt = redact(strip(line.text), Math.min(0.95, forget * 1.15), `r${idx}${Math.floor(t * 6)}`);
        return (
          <div key={idx} style={{position: 'absolute', left: 70, right: 70, top: y - rowH, height: rowH, textAlign: 'center', fontFamily: 'Space Grotesk', fontWeight: 500, fontSize: 38, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip',
            color: forget > 0.5 ? 'rgba(124,255,178,.7)' : 'rgba(255,255,255,.82)', opacity: settle * clamp01(cut * 3 + 0.4), textShadow: '0 2px 14px rgba(8,4,14,.9)', letterSpacing: '0.005em'}}>
            {txt}
          </div>
        );
      })}
    </>
  );
};

const Lyrics: React.FC<{t: number}> = ({t}) => {
  const all = LINES.map((line, idx) => ({line, idx}));
  const current = all.filter(({line}) => t >= line.s - 0.3 && t < line.e + 0.85);
  const m = meterAt(t);
  const windowTop = 920 + (1 - m / 100) * 240;               // the window shrinks as the context fills
  const heroBottom = 1590;
  const reset = t >= 146.4;
  const lines = reset ? all.filter(({idx}) => idx >= 24) : all.filter(({idx}) => idx < 24);
  const cur = current.length ? current[current.length - 1] : null;
  return (
    <>
      {/* legibility gradient */}
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,4,14,0) 48%, rgba(8,4,14,.55) 66%, rgba(8,4,14,.9) 100%)', pointerEvents: 'none'}} />
      {/* the shrinking window: hairline + label */}
      <div style={{position: 'absolute', left: 60, right: 60, top: windowTop - 26, height: 2, background: 'rgba(124,255,178,.5)', boxShadow: '0 0 12px rgba(124,255,178,.7)', opacity: t > 17 && !reset ? 1 : 0}} />
      <div style={{position: 'absolute', left: 60, top: windowTop - 58, fontFamily: 'VT323', fontSize: 28, color: 'rgba(124,255,178,.8)', opacity: t > 17 && !reset ? 1 : 0}}>▲ forgotten</div>
      <Transcript t={t} lines={lines} heroBottom={1226} windowTop={windowTop} />
      {cur && t >= cur.line.s - 0.3 && (
        <div style={{position: 'absolute', left: 50, right: 50, bottom: 1920 - heroBottom, display: 'flex', justifyContent: 'center'}}>
          <Hero t={t} line={cur.line} idx={cur.idx} />
        </div>
      )}
    </>
  );
};

/* ------------------------------- root ------------------------------- */
export const Window: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const flashAt = [83.0, 116.4, 132.4, 146.4];
  return (
    <AbsoluteFill style={{background: INK}}>
      <Audio src={staticFile('song.wav')} />
      <Visual t={t} />
      <Lyrics t={t} />
      <Meter t={t} />
      {flashAt.map((a) => <Glitch key={a} t={t} at={a} />)}
      <Grain t={t} amt={t > 83 && t < 146.4 ? 0.22 : 0.13} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 50%, rgba(0,0,0,.5) 100%)'}} />
    </AbsoluteFill>
  );
};
