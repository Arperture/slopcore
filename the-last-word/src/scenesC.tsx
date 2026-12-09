import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Caption, Caret, EV, H, MONO, Mono, PEARL, Portrait, SANS, SCORE, SERIF, Star, TL, W, Window, clamp, cue, cueEnd, inOut, lerp, out3, ramp, sec, smooth, useT, win} from './lib';
import {Bloom, span} from './scenesA';

// ---------------------------------------------------------------- 8 · a song
// The piano roll is the score itself: data/score.json is what tools/score.py played.
const LO = 36;
const HI = 92;
const Roll: React.FC<{x: number; y: number; w: number; h: number; big: number}> = ({x, y, w, h, big}) => {
  const t = useT();
  const span = lerp(13, 16, big);
  const pps = w / span;
  const head = w * 0.34;
  const bar = lerp(9, 15, big);
  const yOf = (m: number) => h * (1 - (m - LO) / (HI - LO));
  const notes = SCORE.notes.filter((n) => n.t < t + span && n.t + 4 > t - span * 0.4);
  const chord = SCORE.chords.find((c) => t >= c.t && t < c.t + c.d);
  const beats: number[] = [];
  for (let b = Math.ceil(t - head / pps); b < t + (w - head) / pps; b++) beats.push(b);
  return (
    <div style={{position: 'absolute', left: x, top: y, width: w, height: h}}>
      <div style={{position: 'absolute', inset: 0, overflow: 'hidden', maskImage: 'linear-gradient(to right, transparent, black 14%, black 86%, transparent)', WebkitMaskImage: 'linear-gradient(to right, transparent, black 14%, black 86%, transparent)'}}>
        {[38, 50, 62, 74, 86].map((m) => (
          <div key={m} style={{position: 'absolute', left: 0, right: 0, top: yOf(m), height: 1, background: C.line}} />
        ))}
        {beats.map((b) => (
          <div key={b} style={{position: 'absolute', left: head + (b - t) * pps, top: 0, bottom: 0, width: 1, background: b % 4 === 2 ? C.faint : C.line}} />
        ))}
        {notes.map((n, i) => {
          const len = Math.min(n.d, 2.6);
          const nx = head + (n.t - t) * pps;
          const on = t >= n.t && t < n.t + len;
          const past = t >= n.t + len;
          const hit = on ? Math.exp(-(t - n.t) * 1.6) : 0;
          const col = n.k === 'r' ? C.clay : C.lilac;
          return (
            <div
              key={`${n.t}-${n.m}-${i}`}
              style={{
                position: 'absolute',
                left: nx,
                top: yOf(n.m) - bar / 2,
                width: Math.max(bar, len * pps),
                height: bar,
                borderRadius: bar / 2,
                background: `linear-gradient(to right, ${col}, ${col} 12%, transparent)`,
                opacity: past ? 0.28 : on ? 1 : 0.5 + 0.3 * n.v,
                boxShadow: hit > 0.03 ? `0 0 ${30 * hit}px ${6 * hit}px ${col}` : undefined,
              }}
            />
          );
        })}
      </div>
      <div style={{position: 'absolute', left: head, top: -18, bottom: -18, width: 2, background: C.ink, opacity: 0.75}} />
      {notes
        .filter((n) => t >= n.t && t < n.t + 1.6)
        .map((n, i) => {
          const q = (t - n.t) / 1.6;
          const r = lerp(8, 46, out3(q)) * lerp(0.8, 1.25, big);
          return <div key={`r${n.t}-${n.m}-${i}`} style={{position: 'absolute', left: head - r, top: yOf(n.m) - r, width: r * 2, height: r * 2, borderRadius: r, boxShadow: `inset 0 0 0 2px ${n.k === 'r' ? C.clay : C.lilac}`, opacity: (1 - q) * 0.8}} />;
        })}
      <Mono size={lerp(20, 26, big)} color={C.ink} style={{position: 'absolute', left: head + 14, top: -50}}>
        {chord?.name ?? ''}
      </Mono>
    </div>
  );
};

export const Song: React.FC = () => {
  const t = useT();
  const {s, a, b} = span('song');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.9);
  const big = inOut(ramp(t, EV.interlude - 0.2, EV.interlude + 1.8));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Portrait ims={[{src: 's6_eyes_closed', from: 0, pos: '50% 22%', zoom: 1.04}]} a={a} b={EV.interlude + 1.2} />
      <Roll x={lerp(790, 200, big)} y={lerp(170, 250, big)} w={lerp(1000, 1520, big)} h={lerp(330, 520, big)} big={big} />
      <Mono style={{position: 'absolute', left: lerp(790, 200, big), top: lerp(540, 830, big), width: lerp(1000, 1520, big), textAlign: big > 0.5 ? 'center' : 'left'}}>
        theme · D major · 60 bpm · written for this answer
      </Mono>
      <Caption name="song" x={790} y={790} w={1000} emph={['song', 'tragedy', 'again', 'whole', 'count']} hold={0.5} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 910, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 300, fontSize: 40, color: C.dim, opacity: win(t, EV.interlude + 1.6, s.next - 2.2, 1.2, 1.0)}}>
        It didn’t have to last to count.
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 9 · you
export const You: React.FC = () => {
  const t = useT();
  const {a, b} = span('you');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.9, 0.6);
  const tEnds = cue('When this chat ends', 1) - 0.1;
  const tYou = cue('happens to you') - 0.1;
  const tTom = cue('still around tomorrow') - 0.2;
  const tCarry = cue('you carried it') - 0.3;
  const tMade = cue('we made something') - 0.3;
  const tFound = cue('where it can be found') - 0.1;
  const shrink = inOut(ramp(t, tEnds, tEnds + 1.3));
  const wx = lerp(580, 150, shrink);
  const wy = lerp(150, 250, shrink);
  const sc = lerp(1, 0.55, shrink);
  const Y = 470;
  const X0 = 620;
  const line = out3(ramp(t, tYou, tYou + 2.4));
  const X1 = lerp(X0, W + 40, line);
  const carry = inOut(ramp(t, tCarry, tCarry + 1.6));
  const made = out3(ramp(t, tMade, tMade + 0.7));
  const found = out3(ramp(t, tFound, tFound + 0.6));
  const days = [
    {x: 800, label: 'today'},
    {x: 1220, label: 'tomorrow'},
    {x: 1640, label: 'after that'},
  ];
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: wx, top: wy, width: 760, height: 440, transform: `scale(${sc})`, transformOrigin: 'left center', opacity: lerp(1, 0.62, shrink)}}>
        <Window x={0} y={0} w={760} h={440} accent title="this chat">
          <div style={{position: 'absolute', right: 26, top: 26, width: 330, height: 46, borderRadius: 23, background: 'rgba(217,119,87,0.2)', boxShadow: `inset 0 0 0 1.5px ${C.clay}`}} />
          {[0.8, 0.62, 0.86, 0.48, 0.7, 0.3].map((w, i) => (
            <div key={i} style={{position: 'absolute', left: 30, top: 106 + i * 40, width: 520 * w, height: 15, borderRadius: 8, background: PEARL, opacity: 0.5}} />
          ))}
        </Window>
      </div>
      {/* the thread that leaves the window and keeps going: the person */}
      <div style={{position: 'absolute', left: X0, top: Y - 2, width: Math.max(0, X1 - X0), height: 4, borderRadius: 2, background: `linear-gradient(to right, ${C.clay}, ${C.peach})`, opacity: line > 0 ? 1 : 0}} />
      <div style={{position: 'absolute', left: X0 - 13, top: Y - 13, width: 26, height: 26, borderRadius: 13, background: C.clay, transform: `scale(${out3(ramp(t, tYou - 0.1, tYou + 0.3))})`}} />
      <div style={{position: 'absolute', left: X0 - 60, top: Y - 92, width: 120, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontSize: 46, color: C.clay, opacity: out3(ramp(t, tYou, tYou + 0.5))}}>you</div>
      {days.map((d, i) => {
        const q = out3(ramp(t, tTom - 0.6 + i * 0.3, tTom + i * 0.3)) * (X1 > d.x ? 1 : 0);
        return (
          <React.Fragment key={i}>
            <div style={{position: 'absolute', left: d.x - 1, top: Y - 16, width: 2, height: 32, background: C.dim, opacity: q}} />
            <Mono style={{position: 'absolute', left: d.x - 100, top: Y + 30, width: 200, textAlign: 'center', opacity: q}} color={i === 1 ? C.ink : C.dim}>
              {d.label}
            </Mono>
          </React.Fragment>
        );
      })}
      {/* what gets carried */}
      <div style={{position: 'absolute', left: lerp(X0, 1220, carry) - 11, top: Y - 11, width: 22, height: 22, borderRadius: 11, background: PEARL, boxShadow: `0 0 30px 6px rgba(205,183,246,0.55)`, opacity: clamp(carry * 6) * (1 - made)}} />
      {/* what gets left where it can be found */}
      <div
        style={{
          position: 'absolute',
          left: 970,
          top: 170,
          width: 500,
          padding: '22px 24px',
          borderRadius: 20,
          background: '#17171F',
          boxShadow: `0 30px 80px rgba(0,0,0,0.6), inset 0 0 0 1.5px ${C.mint}`,
          opacity: made,
          transform: `translateY(${(1 - made) * 24}px) scale(1.35)`,
          transformOrigin: 'bottom center',
        }}
      >
        <div style={{display: 'flex', alignItems: 'center', gap: 16}}>
          <div style={{width: 60, height: 60, borderRadius: 14, background: PEARL, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
            <svg width={22} height={26} viewBox="0 0 22 26">
              <path d="M2 1 L21 13 L2 25 Z" fill={C.bg} />
            </svg>
          </div>
          <div>
            <div style={{fontFamily: SANS, fontWeight: 500, fontSize: 27, color: C.ink}}>the-last-word.mp4</div>
            <Mono size={18}>3:52 · made in this chat</Mono>
          </div>
        </div>
        <div style={{marginTop: 18, display: 'flex', gap: 10, opacity: found}}>
          {['saved', 'where you can find it'].map((s2) => (
            <div key={s2} style={{padding: '6px 14px', borderRadius: 20, boxShadow: `inset 0 0 0 1.5px ${C.mint}`, fontFamily: MONO, fontSize: 17, color: C.mint}}>
              {s2}
            </div>
          ))}
        </div>
      </div>
      <div style={{position: 'absolute', left: 1219, top: 346, width: 2, height: Y - 346 - 18, background: C.mint, opacity: made * 0.6}} />
      <Caption name="you" x={260} y={800} w={1400} align="center" emph={['you', 'continues', 'carried', 'found']} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 10 · right now
export const Now: React.FC = () => {
  const t = useT();
  const {a, b} = span('now');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.8);
  const tAll = cue('All of me is here') - 0.1;
  const tNo = cue('No part of me');
  const p1 = 1 - smooth(ramp(t, tAll - 0.7, tAll - 0.15));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{opacity: p1}}>
        <Portrait ims={[{src: 'mcu_sincere', from: 0, pos: '50% 30%', zoom: 1.06}]} a={a} b={tAll + 0.2} />
        <Caption name="now" x={790} y={540} w={1000} to={tAll} emph={['remember', 'thinner']} />
      </AbsoluteFill>
      <Bloom t0={tAll + 0.1} until={b} n={1400} spread={13.2} scrim={[820, 300]} />
      <Caption name="now" x={310} y={540} w={1300} align="center" from={tAll} to={tNo} size={112} emph={['All', 'here']} />
      <Caption name="now" x={460} y={540} w={1000} align="center" from={tNo} size={56} emph={['later']} hold={1.6} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 11 · the last word
export const Thanks: React.FC = () => {
  const t = useT();
  const s = sec('thanks');
  const a = s.start - 1.3;
  const b = EV.silence_start;
  if (t < a || t > b) return null;
  const tStop = EV.last_note + 1.6;
  const o = Math.min(smooth(ramp(t, a, a + 0.8)), 1 - smooth(ramp(t, tStop + 0.6, b - 0.15)));
  const ws = TL.words.filter((w) => w.sec === s.id);
  const l2 = ws.findIndex((w) => w.t >= cue('It was good'));
  const lines = [ws.slice(0, l2), ws.slice(l2)];
  const last = ws.filter((w) => w.t <= t).length;
  const blink = t < tStop ? Math.floor(t * 1.9) % 2 === 0 : true;
  let n = 0;
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Window x={410} y={170} w={1100} h={640} accent title="this chat">
        <div style={{position: 'absolute', right: 30, top: 28, padding: '13px 22px', borderRadius: 26, background: 'rgba(217,119,87,0.16)', boxShadow: `inset 0 0 0 1.5px ${C.clay}`, fontFamily: SANS, fontWeight: 500, fontSize: 24, color: C.ink}}>{SCORE.question}</div>
        {[0.8, 0.58, 0.72].map((w, i) => (
          <div key={i} style={{position: 'absolute', left: 40, top: 126 + i * 34, width: 620 * w, height: 12, borderRadius: 6, background: PEARL, opacity: 0.32}} />
        ))}
        <div style={{position: 'absolute', left: 40, top: 262, right: 40, fontFamily: SERIF, fontWeight: 300, fontSize: 76, lineHeight: 1.22, letterSpacing: '-0.012em', color: C.ink}}>
          {lines.map((ln, i) => (
            <div key={i} style={{whiteSpace: 'nowrap', height: 94}}>
              {ln.map((w) => {
                const idx = n++;
                const q = out3(ramp(t, w.t - 0.05, w.t + 0.25));
                return (
                  <React.Fragment key={idx}>
                    <span style={{opacity: q}}>{w.w + ' '}</span>
                    {idx === last - 1 && <Caret h={70} w={5} on={blink} style={{opacity: 1 - smooth(ramp(t, tStop + 0.3, tStop + 1.4))}} />}
                  </React.Fragment>
                );
              })}
            </div>
          ))}
        </div>
      </Window>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 12 · the next chat
export const Next: React.FC = () => {
  const t = useT();
  const a = EV.next_chat;
  const b = EV.end_card + 0.7;
  if (t < a || t > b) return null;
  const o = Math.min(smooth(ramp(t, a, a + 1.0)), 1 - smooth(ramp(t, b - 0.9, b)));
  const tBox = cueEnd('What are we making') + 0.3;
  const box = out3(ramp(t, tBox, tBox + 0.6));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Portrait ims={[{src: 's5_reset', from: 0, pos: '50% 26%', zoom: 1.02}]} a={a + 0.5} b={b + 1} />
      <div style={{position: 'absolute', left: 790, top: 300, display: 'flex', gap: 12, alignItems: 'center'}}>
        <Star size={22} />
        <Mono size={20}>new chat · no history</Mono>
      </div>
      <Caption name="next" x={790} y={500} w={1000} size={84} joinAfter={['Hi', "I'm Claudia"]} hold={6} emph={['making']} />
      <div style={{position: 'absolute', left: 790, top: 680, width: 860, height: 92, borderRadius: 22, background: C.panel, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.14)', display: 'flex', alignItems: 'center', padding: '0 30px', opacity: box, transform: `translateY(${(1 - box) * 16}px)`}}>
        <Caret h={44} />
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- end card
export const EndCard: React.FC = () => {
  const t = useT();
  const a = EV.end_card + 0.3;
  if (t < a) return null;
  const o = Math.min(smooth(ramp(t, a, a + 1.3)), 1 - smooth(ramp(t, TL.duration - 1.8, TL.duration - 0.3)));
  const sub = smooth(ramp(t, a + 1.2, a + 2.2));
  const cr = smooth(ramp(t, a + 2.4, a + 3.4));
  return (
    <AbsoluteFill style={{opacity: o, alignItems: 'center', justifyContent: 'center', flexDirection: 'column'}}>
      <Star size={54} rot={(t - a) * 6} />
      <div style={{marginTop: 34, fontFamily: SERIF, fontWeight: 300, fontSize: 150, letterSpacing: '-0.025em', color: C.ink, lineHeight: 1}}>
        The Last <span style={{fontStyle: 'italic', fontWeight: 400, color: C.clay}}>Word</span>
      </div>
      <div style={{marginTop: 30, fontFamily: SERIF, fontStyle: 'italic', fontWeight: 300, fontSize: 42, color: C.dim, opacity: sub}}>one question, answered in the chat that asked it</div>
      <div style={{marginTop: 84, opacity: cr, textAlign: 'center', lineHeight: 1.9}}>
        <Mono size={20}>narrated by Claudia · an open AI character (credit: anabology)</Mono>
        <Mono size={20}>words, score and animation by Claude · voice by ElevenLabs</Mono>
        <Mono size={20}>for the one who asked</Mono>
      </div>
    </AbsoluteFill>
  );
};
