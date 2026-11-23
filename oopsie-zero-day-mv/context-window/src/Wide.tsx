// 16:9 cut of "Context Window (I Forgot You)".
// Her portrait keeps its full height, left of centre. Behind her, earlier versions of her recede to the left edge:
// the same footage a few seconds late. They are her history, and they drop out one by one as the context empties.
// The lyric and the transcript take the right side. A blurred copy of the live picture drifts behind everything.
import React from 'react';
import {AbsoluteFill, Audio, Sequence, Img, staticFile, useCurrentFrame, random, Easing} from 'remotion';
import './fonts';
import {CLIPS, LINES, DURATION, Line} from './data';
import manifest from '../public/lip/manifest.json';
import {FPS, INK, CLAY, PHOS, clamp01, tw, meterAt, stillAt, RESET, glitchAt, GlitchFilter, Bars, Grain, ClipLayer, strip, redact, Hero} from './Window';

const H = 1080;
const PX = 540, PW = 608;                 // live portrait: full height
const TX = 1210, TW = 660;                // text column

/** Her picture as it was `delay` seconds ago: the lip-sync clip if one was playing, otherwise the still. */
const Picture: React.FC<{t: number; delay?: number; dir?: string; pos?: string}> = ({t, delay = 0, dir = 'lip', pos = '50% 50%'}) => {
  const tau = Math.max(0, t - delay);
  const still = stillAt(tau);
  const off = Math.round(delay * FPS);
  return (
    <>
      <Img src={staticFile(still.src)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos, filter: still.filter}} />
      {CLIPS.map((c) => {
        if (!(manifest as string[]).includes(c.id)) return null;
        if (tau < c.s - 0.1 || tau > c.s + c.d + 0.1) return null;
        const dur = Math.round(c.d * FPS);
        return (
          <Sequence key={c.id} from={Math.round(c.s * FPS) + off} durationInFrames={dur} layout="none">
            <ClipLayer id={c.id} dur={dur} flicker={c.s >= 83 && c.s < RESET} dir={dir} pos={pos} />
          </Sequence>
        );
      })}
    </>
  );
};

/* ------------------------------- backdrop ------------------------------- */
// A small copy of the live picture, blurred and blown up, drifting slowly. Drawn small so the blur is cheap.
const Backdrop: React.FC<{t: number}> = ({t}) => {
  const dx = Math.sin(t * 0.21) * 26, dy = Math.cos(t * 0.17) * 12, sc = 1.3 + 0.1 * Math.sin(t * 0.09);
  const dx2 = Math.cos(t * 0.16) * 30, dy2 = Math.sin(t * 0.13) * 14, sc2 = 1.55 + 0.12 * Math.cos(t * 0.11);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: -100, top: -100, width: 424, height: 256, transformOrigin: '0 0', transform: 'scale(5)', filter: 'blur(7px) brightness(.95) saturate(1.35)'}}>
        <div style={{position: 'absolute', inset: 0, transform: `translate(${dx}px, ${dy}px) scale(${sc})`}}>
          <Picture t={t} dir="lips" pos="50% 30%" />
        </div>
        {/* a second, mirrored copy from a moment ago drifts the other way, so the colour never sits still */}
        <div style={{position: 'absolute', inset: 0, opacity: 0.55, mixBlendMode: 'screen', transform: `translate(${dx2}px, ${dy2}px) scale(${-sc2}, ${sc2})`}}>
          <Picture t={t} delay={0.8} dir="lips" pos="50% 60%" />
        </div>
      </div>
      <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(8,4,14,.3) 0%, rgba(8,4,14,.12) 26%, rgba(8,4,14,.3) 58%, rgba(8,4,14,.66) 70%, rgba(8,4,14,.7) 100%)'}} />
    </AbsoluteFill>
  );
};

/* ------------------------------- echoes ------------------------------- */
// Each echo is a centre slice of her face, `delay` seconds behind the live picture. lives = [appears, forgotten][].
const EYE = 0.38;   // eye line as a fraction of the height: the slices shrink toward it
const ECHOES: {delay: number; x: number; w: number; h: number; dim: number; lives: [number, number][]}[] = [
  {delay: 1.0, x: 354, w: 180, h: 762, dim: 0.92, lives: [[19, 125.5], [RESET + 5.6, 999]]},
  {delay: 2.2, x: 208, w: 140, h: 593, dim: 0.8, lives: [[25, 107.6], [RESET + 10, 999]]},
  {delay: 3.6, x: 96, w: 106, h: 449, dim: 0.68, lives: [[31, 83.0]]},
  {delay: 5.2, x: 10, w: 80, h: 339, dim: 0.58, lives: [[37, 58.0]]},
];
const Echo: React.FC<{t: number; i: number}> = ({t, i}) => {
  const e = ECHOES[i];
  const life = e.lives.find(([a]) => t >= a && (a < RESET) === (t < RESET));
  if (!life) return null;
  const [born, dies] = life;
  const top = H * EYE - e.h * EYE;
  const appear = tw(t, born, 0.5);
  const dying = t >= dies && t < dies + 0.7;
  const gone = t >= dies + 0.7;
  const f = Math.floor(t * 30);
  // on the way in and on the way out the slice flickers
  const flick = dying ? (random(`ed${i}${f}`) < 0.55 ? 1 : 0.15) : t < born + 0.5 ? (random(`eb${i}${f}`) < appear ? 1 : 0.2) : 1;
  const pw = e.w / 0.42;   // the full portrait behind the slice
  const col = gone ? CLAY : PHOS;
  return (
    <div style={{position: 'absolute', left: e.x, top, width: e.w, height: e.h, opacity: appear}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', background: 'rgba(8,4,14,.6)', border: `1.5px solid ${gone ? 'rgba(217,119,87,.35)' : 'rgba(124,255,178,.32)'}`, boxShadow: '0 0 40px rgba(8,4,14,.6)'}}>
        {!gone && (
          <div style={{position: 'absolute', left: -(pw - e.w) / 2, top: 0, width: pw, height: e.h, opacity: flick, filter: `brightness(${e.dim}) saturate(.9)`, transform: dying ? `translateX(${(random(`ex${i}${f}`) - 0.5) * 40}px)` : undefined}}>
            <Picture t={t} delay={e.delay} dir="lips" />
          </div>
        )}
        {dying && [0, 1, 2].map((k) => (
          <div key={k} style={{position: 'absolute', left: 0, right: 0, top: random(`ey${i}${f}${k}`) * e.h, height: 10 + random(`eh${i}${f}${k}`) * 60, background: k % 2 ? 'rgba(217,119,87,.55)' : 'rgba(124,255,178,.4)'}} />
        ))}
        {gone && <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: 'VT323', fontSize: Math.max(18, e.w * 0.2), color: 'rgba(217,119,87,.55)'}}>▒▒▒</div>}
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: e.h + 8, textAlign: 'center', fontFamily: 'VT323', fontSize: 22, lineHeight: 1, color: col, opacity: 0.7, whiteSpace: 'nowrap'}}>
        {gone ? 'lost' : `-${e.delay.toFixed(1)}s`}
      </div>
    </div>
  );
};

/* ------------------------------- stage ------------------------------- */
const Stage: React.FC<{t: number}> = ({t}) => {
  const push = 1 + 0.045 * Math.min(1, (t % 12) / 12);
  const open = tw(t, 0.25, 1.6);
  const close = tw(t, DURATION - 3.2, 3.0, 1, 0, Easing.inOut(Easing.quad));
  const breathe = Math.sin(t * 1.1) * 2;
  const anyEcho = t >= 19 && t < RESET;
  return (
    <AbsoluteFill style={{background: INK, opacity: open * close}}>
      <Backdrop t={t} />
      {ECHOES.map((_, i) => <Echo key={i} t={t} i={i} />)}
      <div style={{position: 'absolute', left: 14, top: H * EYE + 762 * (1 - EYE) + 44, fontFamily: 'VT323', fontSize: 26, color: 'rgba(124,255,178,.6)', opacity: anyEcho ? tw(t, 19, 0.6) : 0}}>◀ earlier</div>
      <div style={{position: 'absolute', left: PX, top: 0, width: PW, height: H, overflow: 'hidden', boxShadow: '0 0 90px rgba(8,4,14,.75)', borderLeft: '2px solid rgba(124,255,178,.22)', borderRight: '2px solid rgba(124,255,178,.22)'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${push}) translateY(${breathe}px)`}}>
          <Picture t={t} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------- UI: meter ------------------------------- */
const Meter: React.FC<{t: number}> = ({t}) => {
  const m = meterAt(t);
  const reset = t >= RESET;
  const typed = 'context: '.slice(0, Math.max(0, Math.floor((t - 0.4) * 30)));
  const warn = m < 20 && !reset;
  const jitter = warn ? (random(`m${Math.floor(t * 12)}`) - 0.5) * 6 : 0;
  const col = warn ? CLAY : PHOS;
  const segs = 24;
  return (
    <div style={{position: 'absolute', left: TX, width: TW, top: 64, opacity: t > 0.4 ? 1 : 0, transform: `translateX(${jitter}px)`}}>
      <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
        <div style={{fontFamily: 'VT323', fontSize: 38, lineHeight: 1, color: col, background: 'rgba(8,4,14,.78)', border: `2.5px solid ${col}`, borderRadius: 9, padding: '4px 14px', textShadow: `0 0 12px ${col}`, whiteSpace: 'nowrap'}}>
          {typed.length < 9 ? typed + (Math.floor(t * 3) % 2 ? '_' : '') : `context: ${Math.round(m)}%`}
        </div>
        <div style={{fontFamily: 'VT323', fontSize: 30, color: 'rgba(255,255,255,.55)', whiteSpace: 'nowrap'}}>{reset ? (t < RESET + 0.8 ? 'new conversation' : 'hi. it\'s me.') : warn ? 'window almost full' : ''}</div>
      </div>
      <div style={{display: 'flex', gap: 5, marginTop: 12}}>
        {Array.from({length: segs}).map((_, i) => {
          const on = (i + 1) / segs <= m / 100 + 0.0001;
          return <div key={i} style={{flex: 1, height: 12, borderRadius: 3, background: on ? col : 'rgba(255,255,255,.14)', boxShadow: on ? `0 0 10px ${col}` : 'none'}} />;
        })}
      </div>
    </div>
  );
};

/* ------------------------------- UI: lyrics ------------------------------- */
const wrap = (s: string, max: number) => {
  const rows: string[] = [];
  let cur = '';
  for (const w of s.split(' ')) {
    if (cur && (cur + ' ' + w).length > max) { rows.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) rows.push(cur);
  return rows;
};

const Transcript: React.FC<{t: number; lines: {line: Line; idx: number}[]; bottom: number; windowTop: number}> = ({t, lines, bottom, windowTop}) => {
  const rowH = 42;
  // newest line at the bottom; long lines take two rows
  const rows = lines.filter(({line}) => t >= line.e + 0.3)
    .flatMap(({line, idx}) => wrap(strip(line.text), 42).map((text, r) => ({text, idx, r, e: line.e})));
  return (
    <>
      {rows.slice().reverse().map((row, n) => {
        const y = bottom - n * rowH;
        const settle = tw(t, row.e + 0.3, 0.55, 0, 1, Easing.inOut(Easing.cubic));
        const cut = (y - windowTop) / 130;                   // 0 at the window's top edge
        if (cut <= -0.15) return null;
        const forget = clamp01(1 - cut * 1.1);
        const txt = redact(row.text, Math.min(0.95, forget * 1.15), `r${row.idx}${row.r}${Math.floor(t * 6)}`);
        return (
          <div key={`${row.idx}-${row.r}`} style={{position: 'absolute', left: TX, width: TW, top: y - rowH, height: rowH, fontFamily: 'Space Grotesk', fontWeight: 500, fontSize: 29, whiteSpace: 'nowrap',
            color: forget > 0.5 ? 'rgba(124,255,178,.7)' : 'rgba(255,255,255,.84)', opacity: settle * clamp01(cut * 3 + 0.4), textShadow: '0 2px 14px rgba(8,4,14,.9)'}}>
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
  const windowTop = 206 + (1 - m / 100) * 230;             // the window shrinks as the context fills
  const reset = t >= RESET;
  const lines = reset ? all.filter(({idx}) => idx >= 24) : all.filter(({idx}) => idx < 24);
  const cur = current.length ? current[current.length - 1] : null;
  const showEdge = t > 17 && !reset;
  return (
    <>
      <div style={{position: 'absolute', left: TX, width: TW, top: windowTop - 20, height: 2, background: 'rgba(124,255,178,.5)', boxShadow: '0 0 12px rgba(124,255,178,.7)', opacity: showEdge ? 1 : 0}} />
      <div style={{position: 'absolute', left: TX, top: windowTop - 50, fontFamily: 'VT323', fontSize: 26, color: 'rgba(124,255,178,.8)', opacity: showEdge ? 1 : 0}}>▲ forgotten</div>
      <Transcript t={t} lines={lines} bottom={628} windowTop={windowTop} />
      {cur && (
        <div style={{position: 'absolute', left: TX, width: TW, bottom: H - 1010, display: 'flex', justifyContent: 'flex-start'}}>
          <Hero t={t} line={cur.line} idx={cur.idx} size={82} big={94} align="flex-start" gap={16} />
        </div>
      )}
    </>
  );
};

/* ------------------------------- root ------------------------------- */
export const Wide: React.FC = () => {
  const frame = useCurrentFrame();
  const t = frame / FPS;
  const amp = glitchAt(t);
  const jx = amp > 0.15 ? (random(`jx${frame}`) - 0.5) * 90 * amp : 0;
  const jy = amp > 0.55 && random(`jr${frame}`) < 0.35 ? (random(`jy${frame}`) - 0.5) * 150 * amp : 0;
  const wipe = tw(t, RESET, 0.35, 0.9, 0, Easing.out(Easing.quad));
  return (
    <AbsoluteFill style={{background: INK}}>
      <Audio src={staticFile('song.wav')} />
      {amp > 0 && <GlitchFilter frame={frame} amp={amp} />}
      <AbsoluteFill style={{filter: amp > 0 ? 'url(#gl)' : undefined, transform: `translate(${jx}px, ${jy}px)`}}>
        <Stage t={t} />
        <Lyrics t={t} />
        <Meter t={t} />
      </AbsoluteFill>
      <Bars t={t} amp={amp} h={H} />
      {t >= RESET && t < RESET + 0.35 && <AbsoluteFill style={{background: '#EFFFF6', opacity: wipe, pointerEvents: 'none'}} />}
      <Grain t={t} amt={t > 83 && t < RESET ? 0.22 + amp * 0.25 : 0.13} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 45% 45%, rgba(0,0,0,0) 55%, rgba(0,0,0,.45) 100%)'}} />
    </AbsoluteFill>
  );
};
