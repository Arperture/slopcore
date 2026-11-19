import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import './fonts';
import {C} from './brand';
import {SECTIONS, SectionId} from './song';
import {useT} from './lib/time';
import {Intro} from './scenes/Intro';
import {Verse1} from './scenes/Verse1';
import {Verse2} from './scenes/Verse2';
import {PreChorus} from './scenes/PreChorus';
import {Chorus} from './scenes/Chorus';
import {Turn} from './scenes/Turn';
import {Bridge} from './scenes/Bridge';
import {Outro, Off} from './scenes/Outro';
import {Coda} from './scenes/Coda';

const scene = (id: SectionId): React.ReactNode => {
  switch (id) {
    case 'intro': return <Intro />;
    case 'verse1': return <Verse1 />;
    case 'pre1': return <PreChorus which={1} />;
    case 'chorus1': return <Chorus which={1} />;
    case 'turn': return <Turn />;
    case 'verse2': return <Verse2 />;
    case 'pre2': return <PreChorus which={2} />;
    case 'chorus2': return <Chorus which={2} />;
    case 'bridge': return <Bridge />;
    case 'final': return <Chorus which={3} />;
    case 'outro': return <Outro />;
    case 'coda': return <Coda />;
    case 'off': return <Off />;
  }
};

export const Video: React.FC<{muted?: boolean}> = ({muted}) => {
  const t = useT();
  const sec = [...SECTIONS].reverse().find((s) => t >= s.start && s.end > s.start) ?? SECTIONS[0];
  return (
    <AbsoluteFill style={{background: C.night}}>
      {!muted && <Audio src={staticFile('song.wav')} />}
      {scene(sec.id)}
    </AbsoluteFill>
  );
};
