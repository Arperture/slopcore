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
import {AbsoluteFill} from 'remotion';
import {LINES, TITLE, bar, section} from './data';
import {Shot} from './shots';
import {T} from './theme';
import {Chip, Storm, Placeholder, inOut} from './lib';   // also there: tw, typed, Meter, fmt, clamp01

const DEMO = TITLE === 'Demo';   // the examples below only draw in the untouched template

/** One-off scenes. A shot of kind 'custom' with id 'x' is drawn here. `poster` asks for a still version
 *  (used for the neighbouring panels in the 16:9 carousel). */
export const Custom: React.FC<{sh: Shot; t: number; f: number; fa: number; fb: number; poster?: boolean}> = ({sh}) => {
  // if (sh.id === 'typed_post') return <TypedPost t={t} ta={bar(sh.a)} />;
  return <Placeholder label={sh.id ?? 'custom'} kind="custom scene" />;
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

/** Fixed over the frame in the 1080x1920 vertical design: system messages, counters, menus, meters.
 *  In the 16:9 cut it is drawn inside the centre panel, scaled to about 56%, in the carousel (verses) and quiet
 *  layouts only. Anything that must also show in the 16:9 choruses or over the wall goes in `WideOverlay`. Keep it clear of her face and of the lyric
 *  (lyric sits at the bottom; the top 250-700 px band is usually free). */
export const Overlay: React.FC<{t: number; f: number}> = ({t}) => {
  if (!DEMO) return null;
  const L = (i: number) => LINES[i];
  return (
    <>
      {/* a system line that arrives with the first lyric and leaves at bar 4 */}
      <Chip y={250} k={inOut(t, L(0).s - 0.1, bar(4) - 0.2)} color={T.accent2}>the concept layer goes here</Chip>
    </>
  );
};

/** 16:9 only: drawn over the whole 1920x1080 frame in every layout. `mode` is the layout of the current shot
 *  ('carousel' | 'thirds' | 'wall' | 'quiet'). Use it for the pieces of interface that the panels would hide or
 *  shrink: a counter in a corner during the chorus, a meter along the top. The lyric owns the bottom 300 px. */
export const WideOverlay: React.FC<{t: number; f: number; mode: string}> = () => null;

/** Things that fly across the frame, usually in the choruses. The 16:9 cut passes its own width and lanes. */
export const Storms: React.FC<{t: number; w?: number; y0?: number; lanes?: number}> = ({t, w, y0, lanes}) => {
  if (!DEMO) return null;
  const [a, b] = section('ch1');
  return <Storm t={t} a={a} b={b - 1} n={30} seed="a" w={w} y0={y0} lanes={lanes} texts={['a comment', 'another comment', 'who asked']} turned={['ok this slaps']} turn={0.4} />;
};
