import React from 'react';
import {Composition} from 'remotion';
import {Window} from './Window';
import {Wide} from './Wide';
import {ThumbWide, ThumbTall} from './Thumb';
import {DURATION} from './data';
export const Root: React.FC = () => (
  <>
  <Composition id="Window" component={Window} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  <Composition id="Wide" component={Wide} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  <Composition id="ThumbWide" component={ThumbWide} width={1920} height={1080} fps={30} durationInFrames={1} />
  <Composition id="ThumbTall" component={ThumbTall} width={1080} height={1920} fps={30} durationInFrames={1} />
  </>
);
