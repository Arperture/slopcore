// The engine for the vertical (1080x1920) design: draws each shot of the cut list on the bar grid, moves between
// them, and sets the lyric word by word. The 16:9 cut (Wide.tsx) reuses all of it inside panels.
import React from 'react';
import {AbsoluteFill, OffthreadVideo, Sequence, Img, staticFile, interpolate, random, Easing} from 'remotion';
import {LINES, FPS, bar, isChorus, Line} from './data';
import {SHOTS, Shot} from './shots';
import {T} from './theme';
import {EMPH, SKIP, QUIET, LYRIC, JOIN} from './lyrics';
import {HAVE, Still, Vid, Placeholder, GlitchBars, tw, clamp01, cover} from './lib';
import {Custom, ShotOverlay} from './Concept';

export const W = 1080, H = 1920;

/** Where an insert sits in the vertical frame, by `fit` */
export const insertBox = (fit: Shot['fit']) =>
  fit === 'tall' ? {top: 0, h: H} : fit === 'sq' ? {top: 400, h: W} : fit === 'wide' ? {top: 560, h: 760} : fit === 'card' ? {top: 150, h: 1620} : {top: 270, h: 1350};

/** One shot's picture, without its overlay */
export const Media: React.FC<{sh: Shot; t: number; f: number; fa: number; fb: number}> = ({sh, t, f, fa, fb}) => {
  const ta = bar(sh.a), tb = bar(sh.b);
  const k = clamp01((t - ta) / Math.max(0.01, tb - ta));
  if (sh.kind === 'black') return <AbsoluteFill style={{background: T.bg}} />;
  if (sh.kind === 'custom') return <Custom sh={sh} t={t} f={f} fa={fa} fb={fb} />;
  if (sh.kind === 'img') return <Still src={sh.src!} pos={sh.pos} zoom={sh.zoom ?? [1, 1.08]} k={k} />;
  if (sh.kind === 'vid') {
    // a clip that is not lip-synced starts a few frames early so a scroll or glitch never shows a frozen first frame
    return <Vid src={sh.src!} from={sh.from} start={sh.sync === undefined ? fa - 6 : fa} frames={fb - fa + 12} sync={sh.sync} still={sh.still} />;
  }
  if (sh.kind === 'insert') {
    if (!HAVE.inserts.has(sh.src!)) return <Placeholder label={sh.src!} kind="insert" />;
    const src = staticFile(`inserts/${sh.src}.jpg`);
    const box = insertBox(sh.fit);
    return (
      <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
        {/* a blurred copy fills the frame behind the post */}
        <Img src={src} style={{position: 'absolute', inset: -80, width: W + 160, height: H + 160, objectFit: 'cover', filter: 'blur(40px) brightness(.5) saturate(1.3)'}} />
        <div style={{position: 'absolute', left: 0, top: box.top, width: W, height: box.h, overflow: 'hidden', transform: `scale(${1.0 + 0.05 * k})`}}>
          {sh.clip && HAVE.clips.has(sh.clip) ? (
            <Sequence from={fa - 6} durationInFrames={fb - fa + 12} layout="none">
              <OffthreadVideo src={staticFile(`clips/${sh.clip}.mp4`)} startFrom={Math.round((sh.from ?? 0) * FPS)} muted style={cover} />
            </Sequence>
          ) : <Img src={src} style={cover} />}
        </div>
      </AbsoluteFill>
    );
  }
  // grid: 2x2 for up to four tiles, 3x3 above that
  const v = sh.vids ?? [];
  const n = v.length <= 4 ? 2 : 3;
  const cw = W / n, ch = H / n;
  return (
    <AbsoluteFill style={{background: T.bg}}>
      {v.map(([src, from], i) => {
        const pop = tw(t, ta + i * 0.045, 0.3);
        return (
          <div key={i} style={{position: 'absolute', left: (i % n) * cw, top: Math.floor(i / n) * ch, width: cw, height: ch, overflow: 'hidden', transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop, outline: `3px solid ${T.bg}`}}>
            <Vid src={src} from={from} start={fa - 2} frames={fb - fa + 4} />
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Every shot of the cut list, with its way in: a hard cut, a feed-style scroll, or a few frames of glitch */
export const ShotLayer: React.FC<{t: number; f: number; compact?: boolean; shots?: Shot[]}> = ({t, f, compact, shots = SHOTS}) => (
  <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
    {shots.map((sh, i) => {
      const fa = Math.round(bar(sh.a) * FPS), fb = Math.round(bar(sh.b) * FPS);
      const next = shots[i + 1];
      const scrollIn = sh.enter === 'scroll', scrollOut = !!next && next.enter === 'scroll';
      if (f < fa - (scrollIn ? 5 : 0) || f >= fb + (scrollOut ? 5 : 0)) return null;
      const ease = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const, easing: Easing.inOut(Easing.cubic)};
      const yIn = scrollIn ? interpolate(f, [fa - 5, fa + 5], [H, 0], ease) : 0;
      const yOut = scrollOut ? interpolate(f, [fb - 5, fb + 5], [0, -H], ease) : 0;
      const g = sh.enter === 'glitch' ? clamp01(1 - (f - fa) / 6) : 0;          // 1 -> 0 over the first six frames
      const jx = g ? (random(`jx${i}-${f}`) - 0.5) * 110 * g : 0;
      return (
        <AbsoluteFill key={i} style={{transform: `translate(${jx}px, ${yIn + yOut}px)${g ? ` skewX(${(random(`sk${i}-${f}`) - 0.5) * 8 * g}deg)` : ''}`, filter: g ? `saturate(${1 + 1.2 * g}) contrast(${1 + 0.5 * g}) hue-rotate(${Math.round((random(`hr${i}-${f}`) - 0.5) * 120 * g)}deg)` : undefined, overflow: 'hidden'}}>
          <Media sh={sh} t={t} f={f} fa={fa} fb={fb} />
          <ShotOverlay sh={sh} i={i} t={t} compact={compact} />
          <GlitchBars f={f} k={g} />
        </AbsoluteFill>
      );
    })}
  </AbsoluteFill>
);

/* ------------------------------- lyrics ------------------------------- */
/** One line, word by word on Suno's word timings. `wide` lays it out for the 1920x1080 frame. */
export const Lyric: React.FC<{t: number; l: Line; idx: number; wide?: boolean; until?: number}> = ({t, l, idx, wide, until = Infinity}) => {
  // tokens with the index of their first word (for its time and emphasis); JOIN pairs are drawn as one word
  const raw = l.text.split(' ');
  const toks: [string, number, number?][] = [];
  raw.forEach((w, i) => {
    const prev = toks[toks.length - 1];
    if (prev && prev[2] === undefined && JOIN.some(([a, b]) => prev[0] === a && w.replace(/[^A-Za-z']/g, '') === b)) { prev[0] += w; prev[2] = i; return; }
    toks.push([w, i]);
  });
  const chorus = isChorus(l.sec);
  const quiet = QUIET.has(l.sec);
  const sizes = wide ? LYRIC.wideSize : LYRIC.size;
  const size = quiet ? sizes.quiet : chorus ? sizes.chorus : sizes.verse;
  // a line leaves a moment after its last word, or sooner if the next line is about to start: never two at once
  const leave = Math.min(l.e + 0.25, until - 0.2);
  const fade = 1 - tw(t, leave, leave < l.e + 0.25 ? 0.12 : 0.3, 0, 1, Easing.in(Easing.quad));
  const em = EMPH[idx] ?? [];
  const place = (wide ? LYRIC.widePlace : LYRIC.place)[idx];
  const pos: React.CSSProperties = wide
    ? {left: 90, right: 90, ...(place ?? {bottom: quiet ? 64 : 54})}
    : {left: LYRIC.left, right: LYRIC.right, ...(place ?? {bottom: quiet ? LYRIC.quietBottom : LYRIC.bottom})};
  return (
    <div style={{position: 'absolute', ...pos, display: 'flex', flexWrap: 'wrap', justifyContent: wide || quiet ? 'center' : 'flex-start', alignItems: 'baseline', columnGap: size * 0.2, rowGap: 0, opacity: fade}}>
      {toks.map(([w, i, j]) => {
        const ts = (l.words[i] ?? l.s) - 0.05;
        const k = tw(t, ts, 0.22);
        const hot = em.includes(i) || (j !== undefined && em.includes(j));
        return (
          <span key={i} style={{fontFamily: quiet ? T.text : T.display, fontWeight: quiet ? 700 : 400, fontSize: hot && !quiet ? size * 1.14 : size, lineHeight: 1.05, whiteSpace: 'nowrap', textTransform: quiet ? 'none' : 'uppercase',
            color: hot ? (chorus ? T.accent : T.accent2) : T.white, opacity: t >= ts ? k : 0, transform: `translateY(${(1 - k) * 30}px) scale(${0.86 + 0.14 * k}) rotate(${hot && !quiet ? (random(`r${idx}${i}`) - 0.5) * 5 : 0}deg)`,
            textShadow: '0 5px 26px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.95)', WebkitTextStroke: quiet ? undefined : '2px rgba(8,7,12,.55)'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};
export const Lyrics: React.FC<{t: number; wide?: boolean}> = ({t, wide}) => {
  const shown = LINES.map((l, idx) => ({l, idx})).filter(({idx}) => !SKIP.has(idx));
  return (
    <>
      {shown.map(({l, idx}, n) => {
        const until = shown[n + 1]?.l.s ?? Infinity;
        return t < l.s - 0.2 || t > Math.min(l.e + 0.6, until) ? null : <Lyric key={idx} t={t} l={l} idx={idx} wide={wide} until={until} />;
      })}
    </>
  );
};
