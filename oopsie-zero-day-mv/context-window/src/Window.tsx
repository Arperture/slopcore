// "Context Window (I Forgot You)": Claudia sings to the user while her context fills.
// Everything is a pure function of song time. Lip-sync clips (made in Higgsfield) are laid on song time;
// her stills fill the gaps; the transcript, meter and the "forgetting" are drawn in code.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, Img, staticFile, useCurrentFrame, interpolate, random, Easing} from 'remotion';
import './fonts';
import {CLIPS, LINES, METER, DURATION, Line} from './data';
import manifest from '../public/lip/manifest.json';

export const FPS = 30;
export const INK = '#0B0710', CLAY = '#D97757', PHOS = '#7CFFB2', WHITE = '#FFFFFF';
export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const tw = (t: number, a: number, d: number, from = 0, to = 1, e: (x: number) => number = Easing.bezier(0.16, 1, 0.3, 1)) =>
  interpolate(t, [a, a + Math.max(d, 1e-4)], [from, to], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

export const meterAt = (t: number) => {
  if (t >= 146.4) return 100;
  for (let i = 1; i < METER.length; i++) if (t <= METER[i][0]) { const [a, va] = METER[i - 1], [b, vb] = METER[i]; return va + (vb - va) * ((t - a) / (b - a)); }
  return METER[METER.length - 1][1];
};

// ---- fidelity stage: which still fills the gaps between lip-sync clips ----
export const stillAt = (t: number): {src: string; filter: string} => {
  if (t < 83) return {src: 'img/s6.jpg', filter: 'none'};   // eyes closed between phrases
  if (t < 116) return {src: 'img/s3.jpg', filter: 'saturate(.8)'};
  if (t < 132.3) return {src: 'img/s4_flat.jpg', filter: 'none'};
  if (t < 146.4) return {src: 'img/s4_outline.jpg', filter: 'none'};
  return {src: 'img/s5.jpg', filter: 'none'};
};

// ---- glitch: how broken the picture is at time t (0 = clean, 1 = meltdown) ----
// Clean for the first half. From the second verse on, every stage change and clip cut tears; the tears get
// bigger and more frequent as the context empties, peak just before the reset, then the picture is spotless.
export const RESET = 146.4;
const HITS: [number, number, number][] = [   // [time, length, strength]
  [83.0, 0.5, 0.5], [87.0, 0.3, 0.35], [101.5, 0.4, 0.5],
  [110.22, 0.22, 0.4], [111.82, 0.25, 0.5], [114.12, 0.3, 0.45],          // "gone... gone... said?"
  [116.4, 0.7, 0.8],                                                       // flat colour
  [118.7, 0.45, 0.6], [122.05, 0.45, 0.65], [125.5, 0.5, 0.7], [131.4, 0.6, 0.8],   // each chorus line breaking off
  [132.4, 0.9, 0.95], [133.0, 0.3, 0.6],                                   // outline
  [139.2, 0.5, 0.7], [144.02, 0.5, 0.85],                                  // "talking to?" / "was?"
];
export const glitchAt = (t: number) => {
  if (t < 83 || t >= RESET) return 0;
  let a = 0;
  for (const [at, d, amp] of HITS) if (t >= at && t < at + d) a = Math.max(a, amp * (1 - Math.pow((t - at) / d, 2)));
  // stray dropouts, rarer early, constant by the bridge
  const p = interpolate(t, [101.5, 116.4, 132.4, 146.4], [0, 0.04, 0.09, 0.22], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const k = Math.floor(t * 10);
  if (random(`sp${k}`) < p) a = Math.max(a, 0.22 + random(`sa${k}`) * 0.4);
  // the last seconds before the reset: nothing holds
  if (t >= 144.6) a = Math.max(a, interpolate(t, [144.6, RESET], [0.2, 1]) * (0.65 + 0.35 * random(`md${Math.floor(t * 30)}`)));
  return a;
};

/** Tears the picture into horizontal bands and splits the colour channels. Applied with CSS filter: url(#gl). */
export const GlitchFilter: React.FC<{frame: number; amp: number}> = ({frame, amp}) => (
  <svg width="0" height="0" style={{position: 'absolute'}}>
    <filter id="gl" x="0" y="0" width="100%" height="100%" colorInterpolationFilters="sRGB">
      <feTurbulence type="fractalNoise" baseFrequency={`0.0001 ${0.006 + amp * 0.012}`} numOctaves="2" seed={frame % 997} result="n" />
      <feComponentTransfer in="n" result="bands">
        <feFuncR type="discrete" tableValues="0.5 0.5 0.5 0.5 0.5 0.5 0.95 0.5 0.15 0.5 0.5 0.8 0.5 0.05 0.5 0.5 0.5 0.5 0.5 0.5" />
        <feFuncG type="table" tableValues="0.5 0.5" />
        <feFuncA type="table" tableValues="1 1" />
      </feComponentTransfer>
      <feDisplacementMap in="SourceGraphic" in2="bands" scale={amp * 300} xChannelSelector="R" yChannelSelector="G" result="d" />
      <feColorMatrix in="d" type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" result="r" />
      <feOffset in="r" dx={amp * 26} dy="0" result="ro" />
      <feColorMatrix in="d" type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 1 0" result="gb" />
      <feOffset in="gb" dx={-amp * 26} dy="0" result="gbo" />
      <feBlend in="ro" in2="gbo" mode="screen" />
    </filter>
  </svg>
);

/** Colour bars that slide across on a tear */
export const Bars: React.FC<{t: number; amp: number; h?: number}> = ({t, amp, h = 1920}) => {
  if (amp < 0.3) return null;
  const f = Math.floor(t * 30);
  const n = Math.round(amp * 7);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', mixBlendMode: 'screen'}}>
      {Array.from({length: n}).map((_, i) => {
        const y = random(`gy${f}${i}`) * (h - 20), bh = 12 + random(`gh${f}${i}`) * 150 * amp, dx = (random(`gx${f}${i}`) - 0.5) * 260 * amp;
        return <div key={i} style={{position: 'absolute', left: dx, right: -dx, top: y, height: bh, background: i % 2 ? 'rgba(217,119,87,.35)' : 'rgba(124,255,178,.28)'}} />;
      })}
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{t: number; amt: number}> = ({t, amt}) => {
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
              <ClipLayer id={c.id} dur={dur} flicker={c.s >= 83 && c.s < RESET} />
            </Sequence>
          );
        })}
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
export const ClipLayer: React.FC<{id: string; dur: number; flicker: boolean; dir?: string; pos?: string}> = ({id, dur, flicker, dir = 'lip', pos = '50% 50%'}) => {
  const f = useCurrentFrame();
  const soft = Math.min(interpolate(f, [0, 6], [0, 1], {extrapolateRight: 'clamp'}), interpolate(f, [dur - 6, dur], [1, 0], {extrapolateLeft: 'clamp'}));
  // late clips don't fade: they flicker in and out against the still underneath
  const edge = Math.min(f, dur - 1 - f);
  const o = !flicker ? soft : edge >= 9 ? 1 : random(`fl${id}${f}`) < (edge + 1) / 10 ? 1 : 0;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <OffthreadVideo src={staticFile(`${dir}/${id}.mp4`)} muted style={{width: '100%', height: '100%', objectFit: 'cover', objectPosition: pos}} />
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
export const strip = (s: string) => s.replace(/\*/g, '');
export const tokens = (l: Line) => l.text.split(' ').map((w) => ({emph: w.startsWith('*') || w.endsWith('*') || /\*/.test(w), text: strip(w)}));
export const redact = (s: string, k: number, seed: string) =>
  s.split('').map((ch, i) => (ch === ' ' || !/[A-Za-z]/.test(ch) ? ch : random(`${seed}${i}`) < k ? '▒' : ch)).join('');

export const Hero: React.FC<{t: number; line: Line; idx: number; size?: number; big?: number; align?: string; gap?: number}> = ({t, line, idx, size = 112, big = 128, align = 'center', gap = 22}) => {
  const toks = tokens(line);
  const settle = tw(t, line.e + 0.3, 0.55, 0, 1, Easing.inOut(Easing.cubic));
  const broken = idx >= 18 && idx <= 21;                 // second chorus: fragments
  return (
    <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: align, alignItems: 'baseline', columnGap: gap, rowGap: 0, opacity: 1 - settle}}>
      {toks.map((w, i) => {
        const ts = line.words[Math.min(i, line.words.length - 1)] - 0.06;
        if (t < ts) return <span key={i} style={{fontFamily: 'Anton', fontSize: size, lineHeight: 1.04, visibility: 'hidden', whiteSpace: 'nowrap'}}>{w.text.toUpperCase()}</span>;
        const k = tw(t, ts, 0.28);
        const glitchy = broken && random(`b${Math.floor(t * 10)}${i}`) < 0.18;
        return (
          <span key={i} style={{fontFamily: 'Anton', fontSize: w.emph ? big : size, lineHeight: 1.04, whiteSpace: 'nowrap', color: w.emph ? CLAY : WHITE, opacity: k * (glitchy ? 0.35 : 1),
            transform: `translateY(${(1 - k) * 34}px) scale(${0.9 + 0.1 * k})`, textShadow: '0 4px 24px rgba(8,4,14,.85), 0 0 2px rgba(8,4,14,.9)', letterSpacing: '0.01em'}}>
            {w.text.toUpperCase()}
          </span>
        );
      })}
    </div>
  );
};

/** Greedy word wrap, so a long transcript line takes two rows instead of running off the edge */
export const wrap = (s: string, max: number) => {
  const rows: string[] = [];
  let cur = '';
  for (const w of s.split(' ')) {
    if (cur && (cur + ' ' + w).length > max) { rows.push(cur); cur = w; } else cur = cur ? cur + ' ' + w : w;
  }
  if (cur) rows.push(cur);
  return rows;
};

const Transcript: React.FC<{t: number; lines: {line: Line; idx: number}[]; heroBottom: number; windowTop: number}> = ({t, lines, heroBottom, windowTop}) => {
  const rowH = 58;
  const rows = lines.filter(({line}) => t >= line.e + 0.3)
    .flatMap(({line, idx}) => wrap(strip(line.text), 46).map((text, r) => ({text, idx, r, e: line.e})));
  return (
    <>
      {rows.slice().reverse().map((row, n) => {
        const y = heroBottom - n * rowH;                     // newest first, stacking upward
        const settle = tw(t, row.e + 0.3, 0.55, 0, 1, Easing.inOut(Easing.cubic));
        const cut = (y - windowTop) / 160;                   // 0 at the window top edge
        if (cut <= -0.15) return null;
        const forget = clamp01(1 - cut * 1.1);               // approaching the edge: letters drop out
        const txt = redact(row.text, Math.min(0.95, forget * 1.15), `r${row.idx}${row.r}${Math.floor(t * 6)}`);
        return (
          <div key={`${row.idx}-${row.r}`} style={{position: 'absolute', left: 70, right: 70, top: y - rowH, height: rowH, textAlign: 'center', fontFamily: 'Space Grotesk', fontWeight: 500, fontSize: 38, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'clip',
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
  const amp = glitchAt(t);
  const jx = amp > 0.15 ? (random(`jx${frame}`) - 0.5) * 70 * amp : 0;
  const jy = amp > 0.55 && random(`jr${frame}`) < 0.35 ? (random(`jy${frame}`) - 0.5) * 240 * amp : 0;   // the picture rolls
  const wipe = tw(t, RESET, 0.35, 0.9, 0, Easing.out(Easing.quad));        // one clean flash: new conversation
  return (
    <AbsoluteFill style={{background: INK}}>
      <Audio src={staticFile('song.wav')} />
      {amp > 0 && <GlitchFilter frame={frame} amp={amp} />}
      <AbsoluteFill style={{filter: amp > 0 ? 'url(#gl)' : undefined, transform: `translate(${jx}px, ${jy}px)`}}>
        <Visual t={t} />
        <Lyrics t={t} />
        <Meter t={t} />
      </AbsoluteFill>
      <Bars t={t} amp={amp} />
      {t >= RESET && t < RESET + 0.35 && <AbsoluteFill style={{background: '#EFFFF6', opacity: wipe, pointerEvents: 'none'}} />}
      <Grain t={t} amt={t > 83 && t < RESET ? 0.22 + amp * 0.25 : 0.13} />
      <AbsoluteFill style={{pointerEvents: 'none', background: 'radial-gradient(ellipse at 50% 42%, rgba(0,0,0,0) 50%, rgba(0,0,0,.5) 100%)'}} />
    </AbsoluteFill>
  );
};
