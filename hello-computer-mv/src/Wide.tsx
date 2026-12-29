// The 16:9 cut uses the existing bar grid, media, source offsets and lyric track.
// Portrait photography is composed into deliberate widescreen arrangements.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, Loop, Freeze, Img, staticFile, useCurrentFrame, random, Easing} from 'remotion';
import './fonts';
import {DURATION, FPS, CHORUSES, LINES, bar, pulse} from './data';
import {WIDE_SHOTS as SHOTS, Shot} from './shots';
import {T} from './theme';
import {HAVE, WALL, Still, Placeholder, Grain, tw, clamp01, cover, DUR} from './lib';
import {Media, ShotLayer, Lyrics, insertBox} from './Stage';
import {Custom, Overlay, Storms} from './Concept';
import {wideMode, shotFrames as frames, panelClips, MOUSE_REVEAL} from './wide-plan';
import {WIDE} from './wide.config';

const W = 1920, H = 1080, PW = 608;
const PH = '#9AF59A';
const ease = Easing.inOut(Easing.cubic);
const shotAt = (f: number) => {
  let cur = 0;
  SHOTS.forEach((sh, i) => { if (f >= frames(sh)[0]) cur = i; });
  return cur;
};

/** Exact 9:16 viewport, no stretching or aggressive reframing of portrait footage. */
const Portrait: React.FC<{x: number; y: number; h: number; style?: React.CSSProperties; children: React.ReactNode}> = ({x, y, h, style, children}) => {
  const w = h * 9 / 16, sc = h / 1920;
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', background: T.bg, ...style}}>
      <div style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, transform: `scale(${sc})`, transformOrigin: '0 0'}}>{children}</div>
    </div>
  );
};

const activeFrame = {borderRadius: 16, boxShadow: '0 0 0 2px rgba(111,211,255,.55), 0 0 55px rgba(61,166,255,.23)'};
const sideFrame = {borderRadius: 12, boxShadow: '0 0 0 1px rgba(111,211,255,.22)'};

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
  const still = sh.kind === 'img' ? sh.src! : sh.still && HAVE.img.has(sh.still) ? sh.still : sh.src!;
  return <Still src={still} pos={sh.pos} />;
};

const Carousel: React.FC<{t: number; f: number}> = ({t, f}) => {
  const cur = shotAt(f);
  const [fa, fb] = frames(SHOTS[cur]);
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
          <Portrait key={j} x={CX + pos * GAP} y={0} h={H} style={{borderRadius: 28, transform: `scale(${1 - 0.07 * far})`, filter: `brightness(${1 - 0.52 * far}) saturate(${1 - 0.25 * far})`}}>
            <Poster sh={SHOTS[j]} />
          </Portrait>
        );
      })}
      <Portrait x={CX} y={0} h={H} style={{boxShadow: '0 0 120px rgba(0,0,0,.85)'}}>
        {f < frames(SHOTS[0])[0] ? <Poster sh={SHOTS[0]} /> : <ShotLayer t={t} f={f} compact shots={SHOTS} />}
        <Overlay t={t} f={f} />
      </Portrait>
    </>
  );
};

type SceneProps = {sh: Shot; t: number; f: number};
const Hero: React.FC<SceneProps> = ({sh, t, f}) => {
  const [fa, fb] = frames(sh);
  return <Media sh={sh} t={t} f={f} fa={fa} fb={fb} />;
};

const SideClip: React.FC<{clip: ReturnType<typeof panelClips>[number]}> = ({clip}) => (
  <Sequence from={clip.start} durationInFrames={clip.len} layout="none">
    <OffthreadVideo src={staticFile(`clips/${clip.src}.mp4`)} startFrom={clip.from} muted style={cover} />
  </Sequence>
);

/** Expand every planned 2x2 portrait grid into a native, four-across wide layout.
 * Keep the exact source offsets and the same two-frame pre-roll as Stage.Media. */
const FourUp: React.FC<SceneProps> = ({sh, t, f}) => {
  const [fa, fb] = frames(sh);
  const h = 774, w = h * 9 / 16, gap = 20;
  const vids = sh.vids ?? [];
  const left = (W - (vids.length * w + (vids.length - 1) * gap)) / 2;
  return (
    <>
      {vids.map(([src, from], i) => (
        <Portrait key={src + i} x={left + i * (w + gap)} y={42} h={h} style={{...activeFrame, opacity: tw(t, bar(sh.a) + i * 0.045, 0.24)}}>
          {/* The primary source timing is untouched; don't request frames beyond this shot. */}
          {HAVE.clips.has(src) ? <Sequence from={fa - 2} durationInFrames={fb - fa + 2} layout="none"><OffthreadVideo src={staticFile(`clips/${src}.mp4`)} startFrom={Math.round(from * FPS)} muted style={cover} /></Sequence> : <Still src={src} />}
        </Portrait>
      ))}
    </>
  );
};

/** Chorus one: the performance is a lead with two clear backup dancers.
 * Chorus two: expanded satellite layout, a lead and four independent feeds. */
const Chorus: React.FC<SceneProps & {expanded?: boolean}> = ({sh, t, f, expanded = false}) => {
  if (sh.kind === 'grid') return <FourUp sh={sh} t={t} f={f} />;
  // Give the short joke inserts their own visual space rather than competing with dancers.
  if (sh.kind === 'insert') return <Portrait x={(W - 900 * 9 / 16) / 2} y={12} h={900} style={activeFrame}><Hero sh={sh} t={t} f={f} /></Portrait>;
  const sides = panelClips(sh, expanded ? 4 : 2, HAVE.clips, DUR);
  const kick = 1 + 0.012 * pulse(t, 3);
  const h = 900;
  return (
    <>
      {sides.map((clip, i) => {
        // Keep the singer on axis. Add an outer pair on the second refrain.
        const outer = i >= 2;
        const ch = expanded ? (outer ? 480 : 570) : 802;
        const cw = ch * 9 / 16;
        const offset = expanded ? (outer ? 778 : 457) : 565;
        const x = W / 2 + (i % 2 ? offset : -offset) - cw / 2;
        const y = 462 - ch / 2;
        return (
          <Portrait key={clip.src} x={x} y={y} h={ch} style={{...sideFrame, filter: 'brightness(.85) saturate(.92)', transform: `scale(${kick})`}}>
            <SideClip clip={clip} />
          </Portrait>
        );
      })}
      <Portrait x={(W - h * 9 / 16) / 2} y={12} h={h} style={{...activeFrame, transform: `scale(${kick})`}}>
        <Hero sh={sh} t={t} f={f} />
      </Portrait>
    </>
  );
};

const Label: React.FC<{x: number; y: number; w: number; color?: string; children: React.ReactNode}> = ({x, y, w, color = T.accent2, children}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, color, fontFamily: T.mono, fontSize: 34, letterSpacing: 2, textAlign: 'center', textShadow: T.shadow}}>{children}</div>
);

/** Near-silent callback: keep the two mice legible. The modern mouse is live
 * until the original cut to synced l10; its poster then stays beside Claudia. */
const Recall: React.FC<SceneProps> = ({sh, t, f}) => {
  const answer = sh.src === 'l10';
  const spoke = LINES[43].words[4];
  const frozen = answer ? 'g_today_mouse' : 'g_1986_mouse';
  const h = 790, w = h * 9 / 16, lx = 355, rx = W - lx - w;
  const k = answer ? tw(t, spoke, 0.22) : 0;
  return (
    <>
      <Portrait x={lx} y={75} h={h} style={{...sideFrame, boxShadow: `0 0 0 2px ${answer ? T.accent2 : PH}70`}}>
        {HAVE.clips.has(frozen) ? (
          <Freeze frame={Math.round((answer ? MOUSE_REVEAL.holdToday : MOUSE_REVEAL.hold1986) * FPS)}>
            <OffthreadVideo src={staticFile(`clips/${frozen}.mp4`)} muted style={cover} />
          </Freeze>
        ) : <Still src={frozen} />}
        <AbsoluteFill style={{background: 'linear-gradient(transparent 75%, rgba(8,7,12,.76))'}} />
      </Portrait>
      <Portrait x={rx} y={75} h={h} style={activeFrame}>
        {/* Wide-only slip, not a new cut: the mouse light actually turns blue
            near the tail of the existing clip. Preserve the l10 sync. */}
        <Hero sh={answer ? sh : {...sh, from: MOUSE_REVEAL.fromToday}} t={t} f={f} />
      </Portrait>
      <Label x={lx} y={26} w={w} color={answer ? T.accent2 : PH}>{answer ? 'TODAY / MOUSE' : '1986 / NO RESPONSE'}</Label>
      <Label x={rx} y={26} w={w}>{answer ? 'VOICE / LIVE' : 'TODAY / MOUSE'}</Label>
      {/* Response is an interface signal, not a composited claim about a particular point on the mouse. */}
      <div style={{position: 'absolute', left: W / 2 - 68, top: 378, width: 136, height: 136, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
        <div style={{width: 64, height: 64, borderRadius: '50%', border: `3px solid ${answer ? T.accent2 : PH}`, opacity: answer ? 0.4 + 0.6 * k : .4, transform: `scale(${1 + k * .22})`, boxShadow: `0 0 ${12 + k * 38}px ${answer ? T.accent2 : PH}`}} />
      </div>
      {answer && <Label x={W / 2 - 105} y={510} w={210}>{k > 0.1 ? 'CONNECTED' : '…'}</Label>}
    </>
  );
};

const networkTiles = [
  {name: 'd_lab', kind: 'wall'}, {name: 'fridge_post', kind: 'inserts'}, {name: 'place_car_redlight', kind: 'img'},
  {name: 'place_kitchen_night', kind: 'img'}, {name: 'd_kitchen', kind: 'wall'}, {name: 'toaster_flyer', kind: 'inserts'},
  {name: 'd_studio', kind: 'wall'}, {name: 'family_speaker', kind: 'inserts'}, {name: 'place_desk_today', kind: 'img'},
  {name: 'microwave_post', kind: 'inserts'}, {name: 'd_orb', kind: 'wall'}, {name: 'mansion_ad', kind: 'inserts'},
] as const;

/** Last chorus after the answer: a curated network, not a random wall of unsynced mouths.
 * Four low-resolution moving tiles + eight existing stills; stay out of the lyric region. */
const Network: React.FC<SceneProps> = ({sh, t, f}) => {
  if (sh.kind === 'grid') return <FourUp sh={sh} t={t} f={f} />;
  const hh = 900;
  const origin = Math.round(bar(66.75) * FPS);
  const beat = pulse(t, 3);
  return (
    <>
      {networkTiles.map((tile, i) => {
        const right = i >= 6, n = i % 6;
        const h = 348, w = h * 9 / 16;
        const x = (right ? 1286 : 42) + (n % 3) * 205;
        const y = 34 + Math.floor(n / 3) * 363;
        // Light both banks from the singer outward.
        const distance = right ? n % 3 : 2 - n % 3;
        const reveal = tw(t, bar(66.75) + distance * 0.13 + Math.floor(n / 3) * 0.07, 0.32);
        const moving = tile.kind === 'wall' && !!WALL[tile.name] && tile.name !== sh.src;
        const path = tile.kind === 'wall' ? 'img' : tile.kind;
        const stillName = tile.name === sh.src ? 'place_orbspace' : tile.name;
        const hasStill = path === 'img' ? HAVE.img.has(stillName) : HAVE.inserts.has(stillName);
        return (
          <Portrait key={tile.name} x={x} y={y} h={h} style={{...sideFrame, opacity: reveal, transform: `scale(${.92 + reveal * .08})`, boxShadow: `0 0 0 1px rgba(111,211,255,${.4 + beat * .3})`}}>
            {moving ? (
              <Sequence from={origin - Math.floor(random(tile.name) * 75)} layout="none">
                <Loop durationInFrames={Math.max(1, WALL[tile.name] - 1)}>
                  <OffthreadVideo src={staticFile(`wall/${tile.name}.mp4`)} muted style={cover} />
                </Loop>
              </Sequence>
            ) : hasStill ? <Img src={staticFile(`${path}/${stillName}.jpg`)} style={{...cover, objectFit: path === 'inserts' ? 'contain' : 'cover'}} /> : <Placeholder label={tile.name} kind="screen" />}
          </Portrait>
        );
      })}
      <Portrait x={(W - hh * 9 / 16) / 2} y={12} h={hh} style={activeFrame}><Hero sh={sh} t={t} f={f} /></Portrait>
    </>
  );
};

const devices = [
  {label: 'DESK', src: 'place_desk_today', folder: 'img'}, {label: 'KITCHEN', src: 'place_kitchen_night', folder: 'img'},
  {label: 'CAR', src: 'place_car_redlight', folder: 'img'}, {label: 'SPEAKER', src: 'family_speaker', folder: 'inserts'},
] as const;

/** The same question appears on all device screens simultaneously, on the
 * actual outro words. The centre still carries the unchanged tag and l11. */
const Devices: React.FC<SceneProps> = ({sh, t, f}) => {
  const l = LINES[48];
  const closing = wideMode(sh) === 'closing';
  const question = l.text.split(' ').filter((_, i) => t >= l.words[i]).join(' ');
  const hh = 900;
  return (
    <>
      {closing && <Quiet sh={sh} t={t} f={f} />}
      {devices.map((d, i) => {
        const left = i < 2;
        const x = left ? 54 : 1310, y = 42 + i % 2 * 366, w = 556, h = 342;
        const arrived = tw(t, bar(72) + i * 0.13, 0.4);
        // The screens sleep in pairs, but their microphones stay awake.
        const sleep = closing ? tw(t, bar(75.5) + (i % 2) * 0.28, 0.62) : 0;
        const talking = t >= l.s && t <= l.e + 0.7;
        const exists = d.folder === 'img' ? HAVE.img.has(d.src) : HAVE.inserts.has(d.src);
        return (
          <div key={d.label} style={{position: 'absolute', left: x, top: y, width: w, height: h, overflow: 'hidden', borderRadius: 16, background: T.bg, opacity: arrived, boxShadow: `0 0 0 2px ${talking ? T.accent2 : '#45546A'}, 0 0 ${talking ? 28 : 0}px #6FD3FF60`}}>
            <AbsoluteFill style={{opacity: 1 - sleep}}>
            {exists ? <Img src={staticFile(`${d.folder}/${d.src}.jpg`)} style={{...cover, objectPosition: d.label === 'SPEAKER' ? '50% 73%' : '50% 48%', filter: 'brightness(.72)'}} /> : <Placeholder label={d.src} kind="device" />}
            <AbsoluteFill style={{background: 'linear-gradient(rgba(8,7,12,.7), transparent 38%, rgba(8,7,12,.85))'}} />
            </AbsoluteFill>
            <div style={{position: 'absolute', left: 20, top: 18, display: 'flex', gap: 12, alignItems: 'center', fontFamily: T.mono, fontSize: 30, color: T.white}}>
              <span style={{background: talking ? T.accent2 : T.accent, width: 14, height: 14, borderRadius: 7, boxShadow: talking ? '0 0 16px #6FD3FF' : `0 0 ${sleep * (14 + 10 * pulse(t))}px ${T.accent}`}} />{d.label}
            </div>
            <div style={{position: 'absolute', left: 20, right: 20, bottom: 20, color: talking ? T.accent2 : T.white, fontFamily: T.text, fontWeight: 700, fontSize: 35, textShadow: T.shadow}}>{closing ? 'Listening…' : question || 'Listening…'}</div>
          </div>
        );
      })}
      {!closing && <Portrait x={(W - hh * 9 / 16) / 2} y={12} h={hh} style={activeFrame}><Hero sh={sh} t={t} f={f} /></Portrait>}
    </>
  );
};

const Quiet: React.FC<SceneProps> = ({sh, t, f}) => {
  const [fa, fb] = frames(sh);
  const small = sh.kind === 'vid' && sh.src && WALL[sh.src] ? sh.src : null;
  return (
    <>
      {small ? (
        <div style={{position: 'absolute', left: -100, top: -100, width: 424, height: 256, transformOrigin: '0 0', transform: 'scale(5)', filter: 'blur(9px) brightness(.43) saturate(1.1)'}}>
          <Sequence from={fa} durationInFrames={fb - fa} layout="none">
            <OffthreadVideo src={staticFile(`wall/${small}.mp4`)} startFrom={sh.sync !== undefined ? Math.max(0, fa - Math.round(sh.sync * FPS)) : Math.round((sh.from ?? 0) * FPS)} muted style={{...cover, objectPosition: '50% 30%', transform: 'scale(1.3)'}} />
          </Sequence>
        </div>
      ) : sh.kind === 'img' && HAVE.img.has(sh.src!) ? <Img src={staticFile(`img/${sh.src}.jpg`)} style={{...cover, filter: 'blur(50px) brightness(.42)', transform: 'scale(1.1)'}} /> : null}
      <Portrait x={(W - PW) / 2} y={0} h={H} style={{boxShadow: '0 0 140px rgba(0,0,0,.8)'}}>
        <Hero sh={sh} t={t} f={f} />
        <Overlay t={t} f={f} />
      </Portrait>
    </>
  );
};

export const Wide: React.FC = () => {
  const f = useCurrentFrame(), t = f / FPS;
  const sh = SHOTS[shotAt(f)], mode = wideMode(sh);
  const p = {sh, t, f};
  const closingCut = bar(WIDE.layouts[WIDE.layouts.length - 1][0]);
  const fadeOut = 1 - tw(t, Math.min(DURATION - 0.9, closingCut - 0.65), 0.65, 0, 1, Easing.in(Easing.quad));
  const flash = Math.max(0, ...CHORUSES.map(([a]) => (t >= a ? Math.max(0, 1 - (t - a) * 5) : 0)));
  const chorus = mode === 'thirds' || mode === 'satellites' || mode === 'network';
  return (
    <AbsoluteFill style={{background: T.bg}}>
      {HAVE.song ? <Audio src={staticFile('song.wav')} /> : null}
      {mode !== 'black' && (
        <AbsoluteFill style={{opacity: fadeOut}}>
          <AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 36%, #142B40 0%, #080B16 52%, #08070C 90%)'}} />
          {mode === 'carousel' && <Carousel t={t} f={f} />}
          {mode === 'thirds' && <Chorus {...p} />}
          {mode === 'satellites' && <Chorus {...p} expanded />}
          {mode === 'quiet' && <Quiet {...p} />}
          {mode === 'recall' && <Recall {...p} />}
          {mode === 'network' && <Network {...p} />}
          {(mode === 'devices' || mode === 'closing') && <Devices {...p} />}
          {chorus && mode !== 'network' && sh.kind !== 'grid' && <Storms t={t} w={W} y0={10} lanes={1} />}
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,0) 63%, rgba(8,7,12,.9) 100%)', pointerEvents: 'none'}} />
          <Lyrics t={t} wide />
          {flash > 0 && mode !== 'recall' && <AbsoluteFill style={{background: T.white, opacity: flash * 0.32, pointerEvents: 'none'}} />}
          <Grain t={t} amt={0.1} />
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};
