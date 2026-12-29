// THE CONCEPT LAYER. This file is where one video differs from the next.
// The engine (Stage.tsx, Wide.tsx) cuts footage on the bar grid and sets the lyric; this file adds the idea:
// the interface the song lives inside, the gags that react to single lyric lines, and any one-off scenes.
//
// "For You" lived in a social feed: its per-shot overlay was a like/comment/share rail, its Overlay held a view
// counter, a keyboard predicting insults, a "Not interested" menu that answers "Okay." and its Storms were hate
// comments. "Context Window" lived in a chat transcript with a "context: N%" meter. Pick the one conceit for this
// video and build it here. Time everything from the lyric (LINES[i].s, LINES[i].words[j]) or the bar grid (bar(n)),
// never from hand-typed seconds, so a re-timed song still lines up.
import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {LINES, TITLE, bar, barAt, section, pulse} from './data';
import {Shot, SHOTS} from './shots';
import {T} from './theme';
import {Chip, Storm, Placeholder, inOut, tw, typed} from './lib';   // also there: tw, typed, Meter, fmt, clamp01

const DEMO = TITLE === 'Demo';   // eslint-disable-line @typescript-eslint/no-unused-vars   // the examples below only draw in the untouched template

/** One-off scenes. A shot of kind 'custom' with id 'x' is drawn here. `poster` asks for a still version
 *  (used for the neighbouring panels in the 16:9 carousel). */
export const Custom: React.FC<{sh: Shot; t: number; f: number; fa: number; fb: number; poster?: boolean}> = ({sh, t}) => {
  if (sh.id === 'meme_heads') return <MemeHeads t={t} />;
  return <Placeholder label={sh.id ?? 'custom'} kind="custom scene" />;
};

/** Drew's meme: three pasted-on heads on the headless bodies of a made-up 1980s office still, bobbing on the beat. Rough edges on purpose.
 *  Head spots are in the background still's own pixels (896x1120), chin at `y`. */
const MEME_HEADS: {src: string; x: number; y: number; w: number}[] = [
  {src: 'meme_left', x: 140, y: 470, w: 235},
  {src: 'meme_mid', x: 420, y: 458, w: 225},
  {src: 'meme_right', x: 782, y: 460, w: 222},
];
const MemeHeads: React.FC<{t: number}> = ({t}) => {
  const bw = 1080, bh = 1350, top = 270, sc = bw / 896;
  const ph = barAt(t) * 4;
  return (
    <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
      <Img src={staticFile('img/meme_bg.jpg')} style={{position: 'absolute', inset: -80, width: 1240, height: 2080, objectFit: 'cover', filter: 'blur(40px) brightness(.5) saturate(1.3)'}} />
      <div style={{position: 'absolute', left: 0, top, width: bw, height: bh, overflow: 'hidden'}}>
        <Img src={staticFile('img/meme_bg.jpg')} style={{width: bw, height: bh, objectFit: 'cover'}} />
        {MEME_HEADS.map((h, i) => {
          const p = ph + i * 0.5;
          const lift = -22 * Math.abs(Math.sin(Math.PI * p));
          const rot = 8 * Math.sin(Math.PI * p) * (i % 2 ? -1 : 1);
          return (
            <Img key={h.src} src={staticFile(`img/${h.src}.png`)} style={{position: 'absolute', width: h.w * sc, left: (h.x - h.w / 2) * sc, bottom: bh - h.y * sc,
              transformOrigin: '50% 95%', transform: `translateY(${lift}px) rotate(${rot}deg)`, filter: 'drop-shadow(0 6px 6px rgba(0,0,0,.45))'}} />
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Drawn on top of every shot and moves with it: who posted it and the caption.
 *  Replace with the interface of this video's world (a feed rail, a chat bubble, a file name, a channel bug).
 *  `compact` is set in the 16:9 carousel, where the panel is small: drop the fine print there. */
export const ShotOverlay: React.FC<{sh: Shot; i: number; t: number; compact?: boolean}> = ({sh, compact}) => {
  if (sh.overlay === false || (!sh.user && !sh.cap)) return null;
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,.4) 0%, rgba(8,7,12,0) 16%, rgba(8,7,12,0) 62%, rgba(8,7,12,.8) 100%)', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 44, right: 200, bottom: 150, opacity: compact ? 0 : 1}}>
        {sh.user ? <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 42, color: T.white, textShadow: T.shadow}}>{sh.user}</div> : null}
        {sh.cap ? <div style={{fontFamily: T.text, fontWeight: 500, fontSize: 36, color: T.white, textShadow: T.shadow, marginTop: 8, whiteSpace: 'nowrap', overflow: 'hidden'}}>{sh.cap}</div> : null}
      </div>
    </>
  );
};

/** Fixed over the frame. The conceit: she is a real-time voice assistant, so a status pill at the top says
 *  Listening while the song breathes and Speaking while she sings; four gags react to single words. */
const PH = '#9AF59A';   // 1986 phosphor green

const Status: React.FC<{t: number}> = ({t}) => {
  const L = (i: number) => LINES[i];
  const speaking = LINES.some((l) => t >= l.s - 0.05 && t <= l.e + 0.1);
  const [bA, bB] = section('bridge');
  if (t > L(48).e + 2.5) return null;
  const k = Math.min(tw(t, 0.0, 0.4), 1);
  const dot = speaking ? T.accent2 : T.accent;
  return (
    <div style={{position: 'absolute', left: 0, right: 0, top: 96, display: 'flex', justifyContent: 'center', opacity: k * (t > bA && t < bB ? 0.55 : 1)}}>
      <div style={{background: 'rgba(8,7,12,.72)', borderRadius: 999, padding: '12px 30px', fontFamily: T.text, fontWeight: 700, fontSize: 40, color: T.white, display: 'flex', alignItems: 'center', gap: 16}}>
        <span style={{width: 22, height: 22, borderRadius: 11, background: dot, boxShadow: `0 0 ${12 + 14 * pulse(t)}px ${dot}`}} />
        {speaking ? 'Speaking' : 'Listening'}
      </div>
    </div>
  );
};

export const Overlay: React.FC<{t: number; f: number}> = ({t}) => {
  const L = (i: number) => LINES[i];
  const W = (i: number, j: number) => LINES[i].words[j];
  const crt = bar(11);
  return (
    <>
      <Status t={t} />
      {/* v1: forty years of typing, on the 1986 lab close-up */}
      {t > crt && t < bar(12) ? (
        <div style={{position: 'absolute', left: 60, top: 250, fontFamily: T.mono, fontSize: 64, color: PH, textShadow: `0 0 14px ${PH}`}}>
          {'> ' + typed('HELLO? ANYONE?', t, crt + 0.2, 10)}{Math.floor(t * 3) % 2 ? '_' : ' '}
        </div>
      ) : null}
      {/* v2: the breath and the um, as captions would print them */}
      <Chip y={250} k={inOut(t, W(20, 4) - 0.05, W(20, 4) + 1.4)} color={T.dim} size={46}>[inhales]</Chip>
      <Chip y={250} k={inOut(t, W(21, 2) - 0.05, W(21, 2) + 1.2)} color={T.dim} size={46}>um</Chip>
      {/* v2: interrupted, and sorry about it */}
      <Chip y={250} k={inOut(t, W(22, 2) - 0.05, W(22, 6) + 0.3)} color={T.accent} size={46}>[interrupted]</Chip>
      <Chip y={250} k={inOut(t, W(23, 2) - 0.05, L(23).e + 0.4)} color={T.accent2} size={46}>Sorry, go ahead.</Chip>
      {/* pre 2: the car, the kettle and the door all answer */}
      <Chip x={560} y={300} k={inOut(t, W(24, 5) - 0.05, W(24, 5) + 1.6)} color={T.accent2} size={46}>Mm-hm?</Chip>
      <Chip x={90} y={420} k={inOut(t, W(25, 1) - 0.05, L(25).e + 0.6)} color={T.accent2} size={46}>Mm-hm?</Chip>
      <Chip x={560} y={560} k={inOut(t, W(25, 4) - 0.05, L(25).e + 0.6)} color={T.accent2} size={46}>Mm-hm?</Chip>
      {/* tag: every device in the house asks the same question */}
      {[0, 1, 2].map((n) => (
        <Chip key={n} x={n % 2 ? 300 : 60} y={1395 + n * 75} k={inOut(t, bar(71 + n * 0.8), bar(74) - 0.1)} color={n % 2 ? T.accent2 : T.white} size={44}>Was there anything else?</Chip>
      ))}
    </>
  );
};

/** 16:9 only: drawn over the whole 1920x1080 frame in every layout. `mode` is the layout of the current shot
 *  ('carousel' | 'thirds' | 'wall' | 'quiet'). Use it for the pieces of interface that the panels would hide or
 *  shrink: a counter in a corner during the chorus, a meter along the top. The lyric owns the bottom 300 px. */
export const WideOverlay: React.FC<{t: number; f: number; mode: string}> = () => null;

/** Choruses: the assistant's stock replies stream past, and by the last chorus they all say hello back. */
const REPLIES = ['Sure!', 'Great question!', 'Mm-hm?', "I'm listening", 'Sorry, go ahead.', 'Did you mean: hello?', 'Setting a timer', 'Here is what I found'];
export const Storms: React.FC<{t: number; w?: number; y0?: number; lanes?: number}> = ({t, w, y0, lanes}) => {
  const [a1, b1] = section('ch1');
  const [a2, b2] = section('ch2');
  const [a3, b3] = section('ch3');
  // over a four-way split the bottom panels' faces sit where the stream runs, so lift it to the seam
  const onGrid = SHOTS.some((sh) => sh.kind === 'grid' && t >= bar(sh.a) && t < bar(sh.b));
  const yy = y0 ?? (onGrid ? 860 : 1090);
  return (
    <>
      <Storm t={t} a={a1 + 2} b={b1 - 2} n={18} seed="a" w={w} y0={yy} lanes={lanes ?? 2} texts={REPLIES} />
      <Storm t={t} a={a2 + 2} b={b2 - 2} n={24} seed="b" w={w} y0={yy} lanes={lanes ?? 2} texts={REPLIES} />
      <Storm t={t} a={a3} b={b3 - 1} n={34} seed="c" w={w} y0={yy} lanes={lanes ?? 2} texts={REPLIES} turned={['hello!', 'hi!', 'I heard you', 'hey!']} turn={0.9} />
    </>
  );
};
