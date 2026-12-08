// The 16:9 cut (1920x1080). The performer's clips are 9:16, so the wide frame is built out of vertical panels:
// a carousel in the verses, thirds in the choruses, a wall of screens, and one quiet panel. See wide.config.ts.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, Loop, Img, staticFile, useCurrentFrame, random, Easing} from 'remotion';
import './fonts';
import {DURATION, FPS, CHORUSES, bar, barAt, pulse, secAt, isChorus} from './data';
import {WIDE_SHOTS as SHOTS, Shot, POOL} from './shots';
import {T} from './theme';
import {QUIET} from './lyrics';
import {WIDE} from './wide.config';
import {HAVE, WALL, Still, Placeholder, Grain, tw, clamp01, cover, DUR} from './lib';
import {Media, ShotLayer, Lyrics, insertBox} from './Stage';
import {Custom, Overlay, Storms, WideOverlay} from './Concept';

const W = 1920, H = 1080;
const PW = 608;                    // a 9:16 panel at full height
const ease = Easing.inOut(Easing.cubic);
// side-panel clips: the ones on disk, or (before any exist) the whole list drawn as placeholders, so the
// chorus layout can be judged in previz
const onDisk = POOL.filter((c) => HAVE.clips.has(c));
const pool = onDisk.length >= 2 ? onDisk : POOL;
const wallVids = Object.keys(WALL).filter((k) => !WIDE.wallExclude.includes(k));
const wallStills = [...HAVE.inserts];

type Mode = 'carousel' | 'thirds' | 'wall' | 'quiet';
/** The layout is chosen per shot, from the section the shot starts in, so it only ever changes on a cut */
const modeOf = (sh: Shot): Mode => {
  const sec = secAt(bar(sh.a) + 0.05);
  if (WIDE.wall.includes(sec) && wallVids.length + wallStills.length >= 6) return 'wall';
  if (QUIET.has(sec)) return 'quiet';
  if (isChorus(sec) && WIDE.thirds && pool.length >= 2) return 'thirds';
  return 'carousel';
};
const shotAt = (f: number) => {
  let cur = 0;
  SHOTS.forEach((sh, i) => { if (f >= Math.round(bar(sh.a) * FPS)) cur = i; });
  return cur;
};
const frames = (sh: Shot) => [Math.round(bar(sh.a) * FPS), Math.round(bar(sh.b) * FPS)] as const;

/** Children are laid out in the vertical design's 1080x1920 space and scaled into a panel `w` wide */
const VPanel: React.FC<{x: number; w?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({x, w = PW, style, children}) => {
  const sc = w / 1080;
  return (
    <div style={{position: 'absolute', left: x, top: 0, width: w, height: H, overflow: 'hidden', background: T.bg, ...style}}>
      <div style={{position: 'absolute', left: 0, top: (H - 1920 * sc) / 2, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0'}}>{children}</div>
    </div>
  );
};

/* ------------------------------- carousel ------------------------------- */
/** A still stand-in for a shot, used for the neighbours in the carousel */
const Poster: React.FC<{sh: Shot}> = ({sh}) => {
  if (sh.kind === 'black') return <AbsoluteFill style={{background: T.bg}} />;
  if (sh.kind === 'custom') { const [fa, fb] = frames(sh); return <Custom sh={sh} t={bar(sh.b) - 0.05} f={fb - 1} fa={fa} fb={fb} poster />; }
  if (sh.kind === 'insert') {
    if (!HAVE.inserts.has(sh.src!)) return <Placeholder label={sh.src!} kind="insert" />;
    const box = insertBox(sh.fit);
    return (
      <AbsoluteFill style={{background: '#15131C'}}>
        <div style={{position: 'absolute', left: 0, top: box.top, width: 1080, height: box.h, overflow: 'hidden'}}><Img src={staticFile(`inserts/${sh.src}.jpg`)} style={cover} /></div>
      </AbsoluteFill>
    );
  }
  if (sh.kind === 'grid') return <Still src={sh.vids?.[0]?.[0] ?? 'grid'} />;
  // img, or a clip: its `still`, else a still with the clip's own name (tools/bake.sh <name> --poster <second> makes one)
  const still = sh.kind === 'img' ? sh.src! : sh.still && HAVE.img.has(sh.still) ? sh.still : sh.src!;
  return <Still src={still} pos={sh.pos} />;
};

const Carousel: React.FC<{t: number; f: number}> = ({t, f}) => {
  const cur = shotAt(f);
  const [fa, fb] = frames(SHOTS[cur]);
  // c is the (fractional) index of the shot in the middle: it eases across each cut
  let c = cur;
  if (f < fa + 5 && cur > 0) c = cur - 1 + ease(clamp01((f - (fa - 5)) / 10));
  else if (f >= fb - 5) c = cur + ease(clamp01((f - (fb - 5)) / 10));
  const CX = (W - PW) / 2, GAP = 648;
  return (
    <>
      {[-2, -1, 1, 2, 3].map((d) => {
        const j = cur + d;
        if (j < 0 || j >= SHOTS.length) return null;
        const pos = j - c;
        if (Math.abs(pos) < 0.35 || Math.abs(pos) > 2.2) return null;
        const far = Math.min(1, Math.abs(pos));
        return (
          <VPanel key={j} x={CX + pos * GAP} style={{borderRadius: 28, transform: `scale(${1 - 0.07 * far})`, filter: `brightness(${1 - 0.52 * far}) saturate(${1 - 0.25 * far})`}}>
            <Poster sh={SHOTS[j]} />
          </VPanel>
        );
      })}
      <VPanel x={CX} style={{boxShadow: '0 0 120px rgba(0,0,0,.85)'}}>
        <ShotLayer t={t} f={f} compact shots={SHOTS} />
        <Overlay t={t} f={f} />
      </VPanel>
    </>
  );
};

/* ------------------------------- thirds ------------------------------- */
const Thirds: React.FC<{t: number; f: number}> = ({t, f}) => {
  const sh = SHOTS[shotAt(f)];
  const [fa, fb] = frames(sh);
  const b = barAt(t);
  const PWD = 636, n = pool.length;
  const kick = 1 + 0.022 * pulse(t, 3);
  const side = (p: 0 | 2) => {
    const lag = p === 2 ? 0.25 : 0;                      // the right panel changes one beat after the left
    const seg = Math.floor((b - lag) / 2);               // side panels change every two bars
    let src = pool[(seg * 2 + (p === 0 ? 1 : 4)) % n];
    if (src === sh.src) src = pool[(seg * 2 + (p === 0 ? 2 : 5)) % n];
    const start = Math.round(bar(seg * 2 + lag) * FPS);
    const len = Math.round((bar(seg * 2 + lag + 2) - bar(seg * 2 + lag)) * FPS) + 2;
    let from = ((seg * 1.3 + p * 1.7) % 5) + 0.3;
    const guest = WIDE.guests[`${p}-${seg}`];
    if (guest && HAVE.clips.has(guest[0])) { src = guest[0]; from = guest[1]; }
    // never start so late that the clip runs out before the panel changes
    if (DUR[src]) from = Math.max(0, Math.min(from, DUR[src] - len / FPS - 0.2));
    return (
      <div style={{position: 'absolute', left: p === 0 ? 0 : W - PWD, top: 0, width: PWD, height: H, overflow: 'hidden', background: T.bg}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${kick})`}}>
          {HAVE.clips.has(src) ? (
            <Sequence key={`${p}-${seg}`} from={start} durationInFrames={len} layout="none">
              <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} startFrom={Math.round(from * FPS)} muted style={cover} />
            </Sequence>
          ) : <Placeholder label={src} kind="side panel" />}
        </div>
      </div>
    );
  };
  return (
    <>
      {side(0)}
      {side(2)}
      <VPanel x={(W - PWD) / 2} w={PWD}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${kick})`}}><Media sh={sh} t={t} f={f} fa={fa} fb={fb} /></div>
      </VPanel>
    </>
  );
};

/* ------------------------------- the wall ------------------------------- */
const Wall: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const TW = 196, TH = 348, PITCH = 208, ROWH = 360, N = 12;
  const loopW = N * PITCH;
  const speeds = [78, 104, 86];
  return (
    <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: 'rotate(-3deg) scale(1.14)', filter: 'brightness(.9) saturate(1.08)'}}>
        {[0, 1, 2].map((r) => {
          const dir = r % 2 ? 1 : -1;                      // neighbouring rows run in opposite directions
          const off = (t - t0) * speeds[r] * dir + r * 77;
          return Array.from({length: N}).map((_, i) => {
            const x = ((((i * PITCH + off) % loopW) + loopW) % loopW) - PITCH;
            if (x > W + 20) return null;
            const k = r * N + i;
            const isVid = wallVids.length > 0 && (wallStills.length === 0 || k % 3 !== 2);   // two video tiles to each still
            const vid = wallVids[(k * 5 + r * 3) % Math.max(1, wallVids.length)];
            const still = wallStills[(k * 7) % Math.max(1, wallStills.length)];
            return (
              <div key={k} style={{position: 'absolute', left: x, top: r * ROWH + 6, width: TW, height: TH, borderRadius: 18, overflow: 'hidden', background: '#15131C', border: '2px solid rgba(255,255,255,.14)', boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}>
                {isVid ? (
                  <Sequence from={-Math.floor(random(`w${k}`) * 90)} layout="none">
                    <Loop durationInFrames={Math.max(2, WALL[vid] - 2)}>
                      <OffthreadVideo src={staticFile(`wall/${vid}.mp4`)} muted style={cover} />
                    </Loop>
                  </Sequence>
                ) : <Img src={staticFile(`inserts/${still}.jpg`)} style={cover} />}
              </div>
            );
          });
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(8,7,12,.42) 0%, rgba(8,7,12,.05) 42%, rgba(8,7,12,.4) 100%)'}} />
    </AbsoluteFill>
  );
};

/** The performer's cut-out (a WebM with an alpha channel) standing in front of the wall */
const Cutout: React.FC<{src: string; start: number; len: number; from: number; h?: number; bottom?: number}> = ({src, start, len, from, h = 1160, bottom = -30}) => (
  <Sequence from={start} durationInFrames={len} layout="none">
    <OffthreadVideo transparent src={staticFile(`key/${src}.webm`)} startFrom={from} muted
      style={{position: 'absolute', left: (W - h * 0.5625) / 2, bottom, height: h, width: h * 0.5625, filter: `drop-shadow(0 0 3px rgba(8,7,12,.9)) drop-shadow(0 0 30px rgba(8,7,12,.8)) drop-shadow(0 0 22px ${T.accent}73)`}} />
  </Sequence>
);

const WallScene: React.FC<{t: number; f: number; t0: number}> = ({t, f, t0}) => {
  const sh = SHOTS[shotAt(f)];
  const [fa, fb] = frames(sh);
  const F = (b: number) => Math.round(bar(b) * FPS);
  const b = barAt(t);
  const kick = 1 + 0.02 * pulse(t, 3);
  const cuts = WIDE.cutouts.filter((c) => b >= c.a && b < c.b && HAVE.key.has(c.src));
  const panel = cuts.length === 0 || WIDE.wallPanels.some(([a, e]) => b >= a && b < e);
  return (
    <>
      <Wall t={t} t0={t0} />
      <AbsoluteFill style={{transform: `scale(${kick})`, transformOrigin: '50% 100%'}}>
        {cuts.map((c) => (
          <Cutout key={`${c.src}-${c.a}`} src={c.src} start={F(c.a)} len={F(c.b) - F(c.a) + 2} h={c.h} bottom={c.bottom}
            from={c.sync !== undefined ? Math.max(0, F(c.a) - Math.round(c.sync * FPS)) : Math.round((c.from ?? 0) * FPS)} />
        ))}
      </AbsoluteFill>
      {panel && (
        <VPanel x={(W - PW) / 2} style={{borderRadius: 30, boxShadow: '0 0 120px rgba(0,0,0,.9)', transform: 'scale(.94)'}}>
          <Media sh={sh} t={t} f={f} fa={fa} fb={fb} />
        </VPanel>
      )}
    </>
  );
};

/* ------------------------------- quiet ------------------------------- */
const Quiet: React.FC<{t: number; f: number}> = ({t, f}) => {
  const sh = SHOTS[shotAt(f)];
  const [fa, fb] = frames(sh);
  const small = sh.kind === 'vid' && sh.src && WALL[sh.src] ? sh.src : null;   // the wall copy doubles as a cheap blurred backdrop
  return (
    <>
      {small && (
        <div style={{position: 'absolute', left: -100, top: -100, width: 424, height: 256, transformOrigin: '0 0', transform: 'scale(5)', filter: 'blur(9px) brightness(.5) saturate(1.1)'}}>
          <Sequence from={fa} durationInFrames={fb - fa + 4} layout="none">
            <OffthreadVideo src={staticFile(`wall/${small}.mp4`)} startFrom={sh.sync !== undefined ? Math.max(0, fa - Math.round(sh.sync * FPS)) : Math.round((sh.from ?? 0) * FPS)} muted style={{...cover, objectPosition: '50% 30%', transform: 'scale(1.3)'}} />
          </Sequence>
        </div>
      )}
      <VPanel x={(W - PW) / 2} style={{boxShadow: '0 0 140px rgba(0,0,0,.8)'}}>
        <Media sh={sh} t={t} f={f} fa={fa} fb={fb} />
        <Overlay t={t} f={f} />
      </VPanel>
    </>
  );
};

/* ------------------------------- root ------------------------------- */
export const Wide: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const cur = SHOTS[shotAt(f)];
  const mode = modeOf(cur);
  // the wall keeps sliding from the first wall shot of its section, so find where this run of wall shots began
  let i0 = shotAt(f);
  while (mode === 'wall' && i0 > 0 && modeOf(SHOTS[i0 - 1]) === 'wall') i0--;
  const fadeOut = 1 - tw(t, DURATION - 0.9, 0.8, 0, 1, Easing.in(Easing.quad));
  const flash = Math.max(0, ...CHORUSES.map(([a]) => (t >= a ? Math.max(0, 1 - (t - a) * 5) : 0)));
  return (
    <AbsoluteFill style={{background: T.bg}}>
      {HAVE.song ? <Audio src={staticFile('song.wav')} /> : null}
      <AbsoluteFill style={{opacity: fadeOut}}>
        <AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 40%, #1B1626 0%, ${T.bg} 70%)`}} />
        {mode === 'carousel' && <Carousel t={t} f={f} />}
        {mode === 'thirds' && <Thirds t={t} f={f} />}
        {mode === 'quiet' && <Quiet t={t} f={f} />}
        {mode === 'wall' && <WallScene t={t} f={f} t0={bar(SHOTS[i0].a)} />}
        <Storms t={t} w={W} y0={36} lanes={2} />
        <WideOverlay t={t} f={f} mode={mode} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,0) 58%, rgba(8,7,12,.8) 100%)', pointerEvents: 'none', opacity: mode === 'quiet' ? 0.6 : 1}} />
        <Lyrics t={t} wide />
        <AbsoluteFill style={{background: T.white, opacity: flash * 0.5, pointerEvents: 'none'}} />
        <Grain t={t} amt={0.1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
