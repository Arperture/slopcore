import React from 'react';
import {Composition} from 'remotion';
import {Feed} from './Feed';
import {FeedWide} from './Wide';
import {DURATION} from './data';
export const Root: React.FC = () => (
  <>
  <Composition id="Feed" component={Feed} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  <Composition id="FeedWide" component={FeedWide} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  </>
);
