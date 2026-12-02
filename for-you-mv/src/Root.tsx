import React from 'react';
import {Composition} from 'remotion';
import {Feed} from './Feed';
import {DURATION} from './data';
export const Root: React.FC = () => (
  <Composition id="Feed" component={Feed} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
);
