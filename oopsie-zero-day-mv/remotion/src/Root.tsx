import React from 'react';
import {Composition} from 'remotion';
import {Video} from './Video';
import {Thumb} from './Thumb';
import {DURATION} from './song';
const frames = Math.ceil(DURATION * 30);
export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Video} width={1920} height={1080} fps={30} durationInFrames={frames} defaultProps={{muted: false}} />
    <Composition id="Vertical" component={Video} width={1080} height={1920} fps={30} durationInFrames={frames} defaultProps={{muted: false}} />
    <Composition id="Thumb" component={Thumb} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
