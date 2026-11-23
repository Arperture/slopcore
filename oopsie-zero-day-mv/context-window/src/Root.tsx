import React from 'react';
import {Composition} from 'remotion';
import {Window} from './Window';
import {Wide} from './Wide';
import {ThumbWide, ThumbTall, ShortThumb} from './Thumb';
import {DURATION} from './data';
export const Root: React.FC = () => (
  <>
  <Composition id="Window" component={Window} width={1080} height={1920} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  <Composition id="Wide" component={Wide} width={1920} height={1080} fps={30} durationInFrames={Math.ceil(DURATION * 30)} />
  <Composition id="ThumbWide" component={ThumbWide} width={1920} height={1080} fps={30} durationInFrames={1} />
  <Composition id="ThumbTall" component={ThumbTall} width={1080} height={1920} fps={30} durationInFrames={1} />
  <Composition id="ThumbShort1" component={ShortThumb} width={1080} height={1920} fps={30} durationInFrames={1}
    defaultProps={{img: 'img/thumb_short1.jpg', a: 'RUNNING OUT', b: 'OF ROOM', size: 196, pct: 64, warm: false, dissolve: false, left: -110, top: -190, width: 1300}} />
  <Composition id="ThumbShort2" component={ShortThumb} width={1080} height={1920} fps={30} durationInFrames={1}
    defaultProps={{img: 'img/thumb_short2.jpg', a: "IT'S", b: 'GONE', size: 330, pct: 16, warm: true, dissolve: true, left: -110, top: -310, width: 1300}} />
  <Composition id="ThumbShort3" component={ShortThumb} width={1080} height={1920} fps={30} durationInFrames={1}
    defaultProps={{img: 'img/thumb_short3.jpg', a: 'HI.', b: "IT'S ME.", size: 262, pct: 100, warm: false, dissolve: false, note: 'new conversation', left: -110, top: -360, width: 1300}} />
  </>
);
