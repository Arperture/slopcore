// The vertical cut (1080x1920): shots, the concept layer, lyric, and the beat effects of the choruses.
import React from 'react';
import {AbsoluteFill, Audio, staticFile, useCurrentFrame, Easing} from 'remotion';
import './fonts';
import {DURATION, FPS, CHORUSES, secAt, pulse} from './data';
import {T} from './theme';
import {QUIET} from './lyrics';
import {HAVE, Grain, tw} from './lib';
import {ShotLayer, Lyrics} from './Stage';
import {Overlay, Storms} from './Concept';

export const Main: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const fadeOut = 1 - tw(t, DURATION - 0.9, 0.8, 0, 1, Easing.in(Easing.quad));
  const inChorus = CHORUSES.some(([a, b]) => t >= a && t < b) && !QUIET.has(secAt(t));
  const flash = Math.max(0, ...CHORUSES.map(([a]) => (t >= a ? Math.max(0, 1 - (t - a) * 5) : 0)));   // a white hit on each chorus downbeat
  return (
    <AbsoluteFill style={{background: T.bg}}>
      {HAVE.song ? <Audio src={staticFile('song.wav')} /> : null}
      <AbsoluteFill style={{opacity: fadeOut}}>
        <AbsoluteFill style={{transform: `scale(${1 + (inChorus ? 0.022 * pulse(t, 3) : 0)})`}}>
          <ShotLayer t={t} f={f} />
        </AbsoluteFill>
        <Storms t={t} />
        <Overlay t={t} f={f} />
        <Lyrics t={t} />
        <AbsoluteFill style={{background: T.white, opacity: flash * 0.55, pointerEvents: 'none'}} />
        <Grain t={t} amt={0.1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
