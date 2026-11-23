import React from 'react';
import {Composition} from 'remotion';
import {Window} from './Window';
import {DURATION} from './data';
export const Root: React.FC = () => (
  <Composition id="Window" component={Window} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
);
