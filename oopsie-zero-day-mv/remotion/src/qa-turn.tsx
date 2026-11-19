// TEMPORARY QA harness for the Turn scene (the current take has a zero-length turn). Delete after QA.
import React from 'react';
import {Composition, registerRoot, AbsoluteFill} from 'remotion';
import './fonts';
import {C} from './brand';
import {SEC, BAR} from './song';
import {Turn} from './scenes/Turn';
const Wrap: React.FC<{a: number; b: number}> = ({a, b}) => {
  const s = SEC('turn'); s.start = BAR(a); s.end = BAR(b);
  return <AbsoluteFill style={{background: C.night}}><Turn /></AbsoluteFill>;
};
const Root: React.FC = () => (
  <>
    <Composition id="Main" component={Wrap} width={1920} height={1080} fps={30} durationInFrames={5850} defaultProps={{a: 25, b: 27}} />
    <Composition id="Vertical" component={Wrap} width={1080} height={1920} fps={30} durationInFrames={5850} defaultProps={{a: 25, b: 27}} />
    <Composition id="Short" component={Wrap} width={1920} height={1080} fps={30} durationInFrames={5850} defaultProps={{a: 26, b: 27}} />
    <Composition id="Long" component={Wrap} width={1920} height={1080} fps={30} durationInFrames={5850} defaultProps={{a: 27, b: 29}} />
    <Composition id="Zero" component={Wrap} width={1920} height={1080} fps={30} durationInFrames={5850} defaultProps={{a: 27, b: 27}} />
  </>
);
registerRoot(Root);
