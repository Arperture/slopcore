// 16:9 cut of "For You". Her clips are 9:16, so the wide frame is built out of vertical panels:
//  - verses: a horizontal carousel. The live post is in the middle and the posts before and after it sit either side.
//  - choruses: the frame splits into thirds, each with a different dance (or her singing in the middle).
//  - final chorus: a wall of screens slides past in rows that run in opposite directions, with her cut out in front.
//  - verse 3: one quiet panel, the room filled by a soft copy of the same shot.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, Loop, Img, staticFile, useCurrentFrame, random, Easing} from 'remotion';
import './fonts';
import {LINES, DURATION, FPS, bar, barAt, pulse, Line} from './data';
import {WIDE_SHOTS as SHOTS, Shot} from './shots';
import wallList from '../public/wall/manifest.json';
import {BG, PINK, CYAN, WHITE, HAVE, tw, SG, Media, FeedLayer, TopTabs, EMPH, SKIP, Storm, Gags, Grain, HatePost} from './Feed';

const W = 1920, H = 1080;
const PW = 608;                    // a 9:16 panel at full height
const S = PW / 1080;               // the vertical design is 1080x1920; this scales it into a panel
const WALL = wallList as Record<string, number>;
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const ease = Easing.inOut(Easing.cubic);
const cover: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};

type Mode = 'carousel' | 'thirds' | 'wall' | 'quiet';
const modeAt = (b: number): Mode =>
  (b >= 16 && b < 29) || (b >= 44.07 && b < 57) ? 'thirds' : b >= 60.35 && b < 68.15 ? 'quiet' : b >= 74 && b < 89 ? 'wall' : 'carousel';
const shotAt = (f: number) => {
  let cur = 0;
  SHOTS.forEach((sh, i) => { if (f >= Math.round(bar(sh.a) * FPS)) cur = i; });
  return cur;
};

/** Children are laid out in the vertical design's 1080x1920 space and scaled into a panel `w` wide */
const VPanel: React.FC<{x: number; w?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({x, w = PW, style, children}) => {
  const sc = w / 1080;
  return (
    <div style={{position: 'absolute', left: x, top: 0, width: w, height: H, overflow: 'hidden', background: BG, ...style}}>
      <div style={{position: 'absolute', left: 0, top: (H - 1920 * sc) / 2, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0'}}>{children}</div>
    </div>
  );
};

/* ------------------------------- carousel ------------------------------- */
const POSTER: Record<string, string> = {
  dance_studio: 'fb_studio', dance_pink: 'fb_pink', dance_bedroom: 'fb_bedroom', dance_feed: 'fb_feed', dance_rooftop: 'fb_rooftop', groove: 'wu_screens',
  l01: 'cu_2am', l07: 'cu_2am', portrait_2am: 'cu_2am', l02: 'cu_smirk', l03: 'cu_smirk', l09: 'cu_smirk', l04: 'wu_screens', l05: 'wu_screens', l08: 'wu_screens',
  l06: 'mcu_sincere', eyes_motion: 'cu_eyes', sit_motion: 'sit_scroll',
};
/** A still stand-in for a post, used for the neighbours in the carousel */
const Poster: React.FC<{sh: Shot}> = ({sh}) => {
  if (sh.kind === 'black') return <AbsoluteFill style={{background: BG}} />;
  if (sh.kind === 'hate') return <HatePost t={bar(sh.a) + 9} ta={bar(sh.a)} />;
  if (sh.kind === 'slop') {
    const src = staticFile(`slop/${sh.src}.jpg`);
    const box = sh.fit === 'tall' ? {top: 0, h: 1920} : sh.fit === 'sq' ? {top: 400, h: 1080} : sh.fit === 'wide' ? {top: 560, h: 760} : sh.fit === 'card' ? {top: 150, h: 1620} : {top: 270, h: 1350};
    return (
      <AbsoluteFill style={{background: '#15131C'}}>
        <div style={{position: 'absolute', left: 0, top: box.top, width: 1080, height: box.h, overflow: 'hidden'}}><Img src={src} style={cover} /></div>
      </AbsoluteFill>
    );
  }
  const still = sh.kind === 'img' ? sh.src! : sh.kind === 'vid' ? (sh.still ?? POSTER[sh.src!] ?? 'fb_studio') : sh.kind === 'phone' ? 'ms_phone' : 'fb_studio';
  return <Img src={staticFile(`img/${still}.jpg`)} style={{...cover, objectPosition: sh.pos ?? '50% 35%'}} />;
};

const Carousel: React.FC<{t: number; f: number}> = ({t, f}) => {
  const cur = shotAt(f);
  const fa = Math.round(bar(SHOTS[cur].a) * FPS), fb = Math.round(bar(SHOTS[cur].b) * FPS);
  // c is the (fractional) index of the post in the middle: it eases across each cut
  let c = cur;
  if (f < fa + 5 && cur > 0) c = cur - 1 + ease(clamp01((f - (fa - 5)) / 10));
  else if (f >= fb - 5) c = cur + ease(clamp01((f - (fb - 5)) / 10));
  const CX = (W - PW) / 2, GAP = 648;
  const ui = Math.min(tw(t, bar(2) - 0.1, 0.4), 1 - tw(t, bar(95.5), 0.4));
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
        <FeedLayer t={t} f={f} compact shots={SHOTS} />
        <TopTabs amt={ui} />
        <Gags t={t} />
      </VPanel>
    </>
  );
};

/* ------------------------------- thirds ------------------------------- */
const DANCES = ['dance_studio', 'dance_pink', 'dance_bedroom', 'dance_feed', 'dance_rooftop', 'groove'];
// Guest dancers. While she sings in the middle panel (l02 at bars 20-22, l05 at bars 44-46) the dancers either side
// are four other characters doing her moves: her dance clips with her swapped out (Higgsfield Genjutsu Lite).
// key = `${panel}-${segment}` (a segment is two bars), value = [clip, start offset in seconds].
const GUESTS: Record<string, [string, number]> = {
  '0-10': ['x_studio', 3.0],
  '2-10': ['x_pink', 4.0],
  '0-22': ['x_bedroom', 4.5],
  '2-22': ['x_rooftop', 1.0],
};
const Thirds: React.FC<{t: number; f: number}> = ({t, f}) => {
  const cur = shotAt(f);
  const sh = SHOTS[cur];
  const fa = Math.round(bar(sh.a) * FPS), fb = Math.round(bar(sh.b) * FPS);
  const b = barAt(t);
  const PWD = 636;
  const kick = 1 + 0.022 * pulse(t, 3);
  const side = (p: 0 | 2) => {
    const lag = p === 2 ? 0.25 : 0;                      // the right panel changes one beat after the left
    const seg = Math.floor((b - lag) / 2);
    let src = DANCES[(seg * 2 + (p === 0 ? 1 : 4)) % 6];
    if (src === sh.src) src = DANCES[(seg * 2 + (p === 0 ? 2 : 5)) % 6];
    const start = Math.round(bar(seg * 2 + lag) * FPS);
    const frames = Math.round((bar(seg * 2 + lag + 2) - bar(seg * 2 + lag)) * FPS) + 2;
    let from = ((seg * 1.3 + p * 1.7) % 5) + 0.3;
    const guest = GUESTS[`${p}-${seg}`];
    if (guest && HAVE.has(guest[0])) { src = guest[0]; from = guest[1]; }
    return (
      <div style={{position: 'absolute', left: p === 0 ? 0 : W - PWD, top: 0, width: PWD, height: H, overflow: 'hidden', background: BG}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${kick})`}}>
          <Sequence key={`${p}-${seg}`} from={start} durationInFrames={frames} layout="none">
            <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} startFrom={Math.round(from * FPS)} muted style={cover} />
          </Sequence>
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
const WALL_VIDS = Object.keys(WALL).filter((k) => k !== 'l06');
const WALL_STILLS = ['flyer_tires', 'eagle_bottles', 'u_steak_interview', 'lone_wolf', 'guru_ebook', 'u_card', 'pumpkin_house', 'wifi_monk', 'u_egg_salad', 'passive_income', 'quote_sunset', 'spaghetti_cat'];
const Wall: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  const TW = 196, TH = 348, PITCH = 208, ROWH = 360, N = 12;
  const loopW = N * PITCH;
  const speeds = [78, 104, 86];
  return (
    <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: 'rotate(-3deg) scale(1.14)', filter: 'brightness(.9) saturate(1.08)'}}>
        {[0, 1, 2].map((r) => {
          const dir = r % 2 ? 1 : -1;                      // neighbouring rows run in opposite directions
          const off = (t - t0) * speeds[r] * dir + r * 77;
          return Array.from({length: N}).map((_, i) => {
            const x = ((((i * PITCH + off) % loopW) + loopW) % loopW) - PITCH;
            if (x > W + 20) return null;
            const k = r * N + i;
            const isVid = k % 3 !== 2;
            const vid = WALL_VIDS[(k * 5 + r * 3) % WALL_VIDS.length];
            const still = WALL_STILLS[(k * 7) % WALL_STILLS.length];
            return (
              <div key={k} style={{position: 'absolute', left: x, top: r * ROWH + 6, width: TW, height: TH, borderRadius: 18, overflow: 'hidden', background: '#15131C', border: '2px solid rgba(255,255,255,.14)', boxShadow: '0 10px 30px rgba(0,0,0,.5)'}}>
                {isVid ? (
                  <Sequence from={-Math.floor(random(`w${k}`) * 90)} layout="none">
                    <Loop durationInFrames={WALL[vid] - 2}>
                      <OffthreadVideo src={staticFile(`wall/${vid}.mp4`)} muted style={cover} />
                    </Loop>
                  </Sequence>
                ) : <Img src={staticFile(`slop/${still}.jpg`)} style={cover} />}
              </div>
            );
          });
        })}
      </AbsoluteFill>
      <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 55%, rgba(8,7,12,.42) 0%, rgba(8,7,12,.05) 42%, rgba(8,7,12,.4) 100%)'}} />
    </AbsoluteFill>
  );
};

/** Her cut-out (a WebM with an alpha channel) standing in front of the wall */
const Cutout: React.FC<{src: string; start: number; frames: number; from: number; h?: number; bottom?: number}> = ({src, start, frames, from, h = H, bottom = 0}) => (
  <Sequence from={start} durationInFrames={frames} layout="none">
    <OffthreadVideo transparent src={staticFile(`key/${src}.webm`)} startFrom={from} muted
      style={{position: 'absolute', left: (W - h * 0.5625) / 2, bottom, height: h, width: h * 0.5625, filter: 'drop-shadow(0 0 3px rgba(8,7,12,.9)) drop-shadow(0 0 30px rgba(8,7,12,.8)) drop-shadow(0 0 22px rgba(255,46,136,.45))'}} />
  </Sequence>
);

const WallScene: React.FC<{t: number; f: number}> = ({t, f}) => {
  const cur = shotAt(f);
  const sh = SHOTS[cur];
  const fa = Math.round(bar(sh.a) * FPS), fb = Math.round(bar(sh.b) * FPS);
  const F = (b: number) => Math.round(bar(b) * FPS);
  const b = barAt(t);
  const kick = 1 + 0.02 * pulse(t, 3);
  // who is in front, by bar
  const panel = (b >= 78 && b < 79.4) || (b >= 80 && b < 83);          // an opaque post floats in front (lip-sync on the screen wall, then the phone reveal)
  return (
    <>
      <Wall t={t} t0={bar(74)} />
      <AbsoluteFill style={{transform: `scale(${kick})`, transformOrigin: '50% 100%'}}>
        {b >= 74 && b < 78 && <Cutout src="dance_pink" start={F(74)} frames={F(78) - F(74)} from={12} h={1160} bottom={-30} />}
        {b >= 79.4 && b < 80 && <Cutout src="dance_pink" start={F(79.4)} frames={F(80) - F(79.4)} from={228} h={1160} bottom={-30} />}
        {b >= 83 && b < 86.9 && <Cutout src="dance_pink" start={F(83)} frames={F(86.9) - F(83)} from={60} h={1160} bottom={-30} />}
        {b >= 86.9 && <Cutout src="l09" start={F(86.9)} frames={F(89) - F(86.9) + 2} from={F(86.9) - Math.round(159.9 * FPS)} h={1180} bottom={-100} />}
      </AbsoluteFill>
      {panel && (
        <VPanel x={(W - PW) / 2} style={{borderRadius: 30, boxShadow: '0 0 120px rgba(0,0,0,.9)', transform: 'scale(.94)'}}>
          <Media sh={sh} t={t} f={f} fa={fa} fb={fb} />
        </VPanel>
      )}
    </>
  );
};

/* ------------------------------- verse 3 ------------------------------- */
const Quiet: React.FC<{t: number; f: number}> = ({t, f}) => {
  const cur = shotAt(f);
  const sh = SHOTS[cur];
  const fa = Math.round(bar(sh.a) * FPS), fb = Math.round(bar(sh.b) * FPS);
  const sync = sh.sync ?? 113;
  return (
    <>
      <div style={{position: 'absolute', left: -100, top: -100, width: 424, height: 256, transformOrigin: '0 0', transform: 'scale(5)', filter: 'blur(9px) brightness(.5) saturate(1.1)'}}>
        <Sequence from={fa} durationInFrames={fb - fa + 4} layout="none">
          <OffthreadVideo src={staticFile('wall/l06.mp4')} startFrom={Math.max(0, fa - Math.round(sync * FPS))} muted style={{...cover, objectPosition: '50% 30%', transform: 'scale(1.3)'}} />
        </Sequence>
      </div>
      <VPanel x={(W - PW) / 2} style={{boxShadow: '0 0 140px rgba(0,0,0,.8)'}}>
        <Media sh={sh} t={t} f={f} fa={fa} fb={fb} />
      </VPanel>
    </>
  );
};

/* ------------------------------- lyrics ------------------------------- */
const WLyric: React.FC<{t: number; l: Line; idx: number}> = ({t, l, idx}) => {
  const toks = l.text.split(' ');
  const chorus = l.sec.startsWith('ch');
  const quiet = l.sec === 'v3';
  const size = quiet ? 62 : chorus ? 150 : 122;
  const fade = 1 - tw(t, l.e + 0.25, 0.3, 0, 1, Easing.in(Easing.quad));
  const em = EMPH[idx] ?? [];
  const pos: React.CSSProperties = idx === 34 || idx === 4 ? {top: 70} : {bottom: quiet ? 64 : 54};   // keep clear of the keyboard and the menu
  return (
    <div style={{position: 'absolute', left: 90, right: 90, ...pos, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline', columnGap: size * 0.2, rowGap: 0, opacity: fade}}>
      {toks.map((w, i) => {
        const ts = l.words[i] - 0.05;
        const k = tw(t, ts, 0.22);
        const hot = em.includes(i);
        return (
          <span key={i} style={{fontFamily: quiet ? SG : 'Anton', fontWeight: quiet ? 700 : 400, fontSize: hot && !quiet ? size * 1.14 : size, lineHeight: 1.04, whiteSpace: 'nowrap', textTransform: quiet ? 'none' : 'uppercase',
            color: hot ? (chorus ? PINK : CYAN) : WHITE, opacity: t >= ts ? k : 0, transform: `translateY(${(1 - k) * 30}px) scale(${0.86 + 0.14 * k}) rotate(${hot && !quiet ? (random(`r${idx}${i}`) - 0.5) * 4 : 0}deg)`,
            textShadow: '0 5px 30px rgba(0,0,0,.9), 0 0 4px rgba(0,0,0,.95)', WebkitTextStroke: quiet ? undefined : '2px rgba(8,7,12,.55)'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};

/* ------------------------------- root ------------------------------- */
export const FeedWide: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const b = barAt(t);
  const mode = modeAt(b);
  const fadeOut = 1 - tw(t, DURATION - 0.9, 0.8, 0, 1, Easing.in(Easing.quad));
  const CH: [number, number][] = [[16, 29], [44.07, 57], [74, 89]];
  const flash = Math.max(...CH.map(([a]) => (t >= bar(a) ? Math.max(0, 1 - (t - bar(a)) * 5) : 0)));
  return (
    <AbsoluteFill style={{background: BG}}>
      <Audio src={staticFile('song.wav')} />
      <AbsoluteFill style={{opacity: fadeOut}}>
        <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 40%, #1B1626 0%, #08070C 70%)'}} />
        {mode === 'carousel' && <Carousel t={t} f={f} />}
        {mode === 'thirds' && <Thirds t={t} f={f} />}
        {mode === 'quiet' && <Quiet t={t} f={f} />}
        {mode === 'wall' && <WallScene t={t} f={f} />}
        <Storm t={t} a={bar(16)} b={bar(28.5)} n={70} turn={0} seed="a" w={W} y0={70} lanes={7} />
        <Storm t={t} a={bar(44)} b={bar(56.5)} n={92} turn={0.35} seed="b" w={W} y0={70} lanes={7} />
        <Storm t={t} a={bar(74)} b={bar(85.5)} n={64} turn={0.95} seed="c" w={W} y0={70} lanes={7} />
        <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,0) 58%, rgba(8,7,12,.8) 100%)', pointerEvents: 'none', opacity: mode === 'quiet' ? 0.6 : 1}} />
        {LINES.map((l, idx) => (SKIP.has(idx) || t < l.s - 0.2 || t > l.e + 0.6 ? null : <WLyric key={idx} t={t} l={l} idx={idx} />))}
        <AbsoluteFill style={{background: WHITE, opacity: flash * 0.5, pointerEvents: 'none'}} />
        <Grain t={t} amt={0.1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
