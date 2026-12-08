import React from 'react';
import {Composition} from 'remotion';
import {Main} from './Main';
import {Wide} from './Wide';
import {ThumbWide, ThumbTall, ShortThumb} from './Thumb';
import {DURATION, FPS} from './data';

const frames = Math.ceil(DURATION * FPS);
export const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Main} width={1080} height={1920} fps={FPS} durationInFrames={frames} />
    <Composition id="Wide" component={Wide} width={1920} height={1080} fps={FPS} durationInFrames={frames} />
    <Composition id="ThumbWide" component={ThumbWide} width={1920} height={1080} fps={FPS} durationInFrames={1} />
    <Composition id="ThumbTall" component={ThumbTall} width={1080} height={1920} fps={FPS} durationInFrames={1} />
    <Composition id="ShortThumb" component={ShortThumb} width={1080} height={1920} fps={FPS} durationInFrames={1} defaultProps={{img: 'cu_app', line1: 'line one', line2: 'HOOK', pills: []}} />
  </>
);
