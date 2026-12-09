import React from 'react';
import {Composition} from 'remotion';
import {Film} from './Film';
import {FPS, H, TL, W} from './lib';

export const Root: React.FC = () => <Composition id="Film" component={Film} width={W} height={H} fps={FPS} durationInFrames={Math.round(TL.duration * FPS)} />;
