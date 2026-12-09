import React from 'react';
import {AbsoluteFill, Audio, staticFile} from 'remotion';
import './fonts';
import {C, EV, Grain, H, Mono, PEARL, Star, TL, W, clamp, cue, ramp, sec, smooth, useT, win} from './lib';
import {Between, LastWord, Question} from './scenesA';
import {Doesnt, Mind, Open, Stays} from './scenesB';
import {EndCard, Next, Now, Song, Thanks, You} from './scenesC';

/** How much of "this chat" is on: 0 in the places where the film says nothing is there. */
const useAlive = () => {
  const t = useT();
  const tNo = cue('No room');
  const blank = smooth(ramp(t, tNo - 0.3, tNo + 0.2)) * (1 - smooth(ramp(t, EV.happen - 0.1, EV.happen + 0.3)));
  const first = smooth(ramp(t, 10.5, 11.8)) * (1 - smooth(ramp(t, EV.last_note + 2.4, EV.silence_start - 0.2)));
  const second = smooth(ramp(t, EV.next_chat + 0.4, EV.next_chat + 1.4)) * (1 - smooth(ramp(t, EV.end_card, EV.end_card + 0.8)));
  return {t, first: first * (1 - blank), second};
};

/** The thin strip along the bottom: who is speaking, how many words in, and how much chat is left. */
const Hud: React.FC = () => {
  const {t, first, second} = useAlive();
  const o = Math.max(first, second);
  if (o <= 0) return null;
  const inSecond = t >= EV.next_chat;
  const nextId = sec('next').id;
  const count = TL.words.filter((w) => w.t <= t && (w.sec === nextId) === inSecond).length;
  const total = TL.words.filter((w) => w.sec !== nextId).length;
  const prog = inSecond ? clamp((t - EV.next_chat) / 240) : clamp(t / EV.silence_start);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: 150, top: 1026, display: 'flex', gap: 10, alignItems: 'center'}}>
        <Star size={16} />
        <Mono size={17}>claudia · {inSecond ? 'new chat' : 'this chat'}</Mono>
      </div>
      <Mono size={17} style={{position: 'absolute', right: 150, top: 1026, textAlign: 'right'}}>
        word {String(count).padStart(3, '0')}
        {inSecond ? '' : ` of ${total}`}
      </Mono>
      <div style={{position: 'absolute', left: 0, top: H - 4, width: W, height: 4, background: 'rgba(244,239,231,0.05)'}} />
      <div style={{position: 'absolute', left: 0, top: H - 4, width: W * prog, height: 4, background: PEARL}} />
      <div style={{position: 'absolute', left: W * prog - 3, top: H - 9, width: 6, height: 9, background: C.clay}} />
    </AbsoluteFill>
  );
};

const Ambient: React.FC = () => {
  const {t, first, second} = useAlive();
  const o = Math.max(first, second);
  if (o <= 0) return null;
  const x = 50 + 22 * Math.sin(t * 0.05);
  const y = 46 + 14 * Math.cos(t * 0.037);
  return (
    <AbsoluteFill
      style={{
        opacity: o,
        background: `radial-gradient(ellipse 60% 55% at ${x}% ${y}%, rgba(205,183,246,0.07), rgba(9,9,12,0) 70%), radial-gradient(ellipse 45% 40% at ${100 - x}% ${92 - y}%, rgba(217,119,87,0.06), rgba(9,9,12,0) 70%)`,
      }}
    />
  );
};

export const Film: React.FC = () => (
  <AbsoluteFill style={{background: C.bg}}>
    <Audio src={staticFile('audio.wav')} />
    <Ambient />
    <Question />
    <Between />
    <LastWord />
    <Stays />
    <Doesnt />
    <Open />
    <Mind />
    <Song />
    <You />
    <Now />
    <Thanks />
    <Next />
    <EndCard />
    <Hud />
    <Grain />
  </AbsoluteFill>
);
