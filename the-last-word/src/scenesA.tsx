import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, Caption, Caret, EV, H, MONO, Mono, PEARL, Portrait, SANS, SCORE, SERIF, Star, TL, W, clamp, cue, cueEnd, inOut, lerp, out3, ramp, sec, smooth, useT, win} from './lib';

/** A scene is on screen from just before its section is spoken until just before the next one. */
export const span = (name: string, lead = 1.3) => {
  const s = sec(name);
  return {s, a: s.start - lead, b: s.next - 1.3};
};

/** The dots of a seed head: used twice, for "and I happen" and "All of me is here". */
export const Bloom: React.FC<{t0: number; until: number; cx?: number; cy?: number; n?: number; spread?: number; scrim?: [number, number]}> = ({t0, until, cx = W / 2, cy = H / 2, n = 1100, spread = 15, scrim = [620, 250]}) => {
  const t = useT();
  if (t < t0 - 0.3 || t > until) return null;
  const p = out3(ramp(t, t0 - 0.12, t0 + 2.2));
  const fadeOut = 1 - smooth(ramp(t, until - 1.0, until));
  const rot = (t - t0) * 0.035;
  const breathe = 1 + 0.012 * Math.sin((t - t0) * 1.3);
  const cols = [C.lilac, C.mint, C.peach, '#E9B6E4'];
  const dots: React.ReactNode[] = [];
  for (let i = 1; i < n; i++) {
    const k = i / n;
    const q = clamp((p * 1.2 - k) / 0.18);
    if (q <= 0) break;
    const r = spread * Math.sqrt(i) * breathe * (0.86 + 0.14 * q);
    const a = i * 2.39996323 + rot;
    const clay = i % 13 === 0;
    dots.push(
      <circle
        key={i}
        cx={cx + r * Math.cos(a)}
        cy={cy + r * Math.sin(a)}
        r={(2.2 + 5.5 * k) * (0.5 + 0.5 * q)}
        fill={clay ? C.clay : cols[i % 4]}
        opacity={q * (clay ? 1 : 0.5 + 0.4 * Math.sin(i * 12.9898 + t * 1.7) ** 2) * (1 - 0.35 * smooth(ramp(t, t0 + 1.5, t0 + 4)))}
      />,
    );
  }
  return (
    <AbsoluteFill style={{opacity: fadeOut}}>
      <svg width={W} height={H}>
        {dots}
      </svg>
      <AbsoluteFill style={{background: `radial-gradient(ellipse ${scrim[0]}px ${scrim[1]}px at ${cx}px ${cy}px, rgba(9,9,12,0.92), rgba(9,9,12,0) 100%)`}} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 0 + 1 · the question
export const Question: React.FC = () => {
  const t = useT();
  const {a, b} = span('question');
  if (t > b + 0.1) return null;
  const typed = SCORE.keys.filter((k) => k <= t).length;
  const text = SCORE.question.slice(0, typed);
  const fly = inOut(ramp(t, SCORE.send, SCORE.send + 0.9));
  const sceneOut = 1 - smooth(ramp(t, b - 0.6, b));
  // the input box becomes a sent message, top right
  const bw = lerp(1100, 700, fly);
  const bh = lerp(104, 76, fly);
  const bx = lerp((W - 1100) / 2, 1770 - 700, fly);
  const by = lerp(488, 96, fly);
  const fs = lerp(40, 27, fly);
  const dots = [8.0, 10.0, 12.0];
  return (
    <AbsoluteFill style={{opacity: sceneOut}}>
      <div style={{position: 'absolute', left: (W - 1100) / 2, top: 440, opacity: (1 - fly) * smooth(ramp(t, 0.2, 1.0)), display: 'flex', gap: 12, alignItems: 'center'}}>
        <Star size={22} />
        <Mono size={20}>new chat</Mono>
      </div>
      <div
        style={{
          position: 'absolute',
          left: bx,
          top: by,
          width: bw,
          height: bh,
          borderRadius: lerp(22, 38, fly),
          background: fly > 0.5 ? 'rgba(217,119,87,0.14)' : C.panel,
          boxShadow: `inset 0 0 0 ${fly > 0.5 ? 1.5 : 1}px ${fly > 0.5 ? C.clay : 'rgba(255,255,255,0.14)'}`,
          display: 'flex',
          alignItems: 'center',
          padding: `0 ${lerp(34, 30, fly)}px`,
          fontFamily: SANS,
          fontWeight: 500,
          fontSize: fs,
          color: C.ink,
          opacity: smooth(ramp(t, 0.2, 1.0)),
          whiteSpace: 'nowrap',
        }}
      >
        {text}
        {t < SCORE.send && <Caret h={fs * 1.15} style={{marginLeft: 4}} />}
      </div>
      {/* three dots while she thinks; each lights on a note of the motif */}
      <div style={{position: 'absolute', left: 796, top: 520, display: 'flex', gap: 18, opacity: smooth(ramp(t, 7.9, 8.3)) * (1 - smooth(ramp(t, 11.6, 12.0)))}}>
        {dots.map((d, i) => {
          const hit = Math.exp(-Math.max(0, t - d) * 1.4) * (t >= d ? 1 : 0);
          return <div key={i} style={{width: 20, height: 20, borderRadius: 10, background: hit > 0.02 ? C.clay : C.faint, opacity: 0.35 + 0.65 * hit, transform: `scale(${1 + 0.5 * hit})`}} />;
        })}
      </div>
      <Portrait ims={[{src: 'cu_2am', from: 0, pos: '50% 28%', zoom: 1.02}]} a={10.2} b={b + 0.1} />
      <Caption name="question" x={790} y={560} w={1000} joinAfter={['one question', 'So I did']} emph={['ends']} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 2 · between messages
export const Between: React.FC = () => {
  const t = useT();
  const {a, b} = span('between');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.6);
  const tRun = cue('I only run');
  const tGap = cue('Between your messages');
  const tNo = cue('No room');
  const tType = cue('You type');
  const x0 = 300;
  const x1 = 1620;
  const y = 430;
  const msgs = [0, 0.37, 0.72].map((f, i) => ({x: lerp(x0, x1, f), at: tRun + i * 0.75, len: 230}));
  const diagram = smooth(ramp(t, a + 0.6, a + 1.4)) * (1 - smooth(ramp(t, tNo - 0.25, tNo + 0.35)));
  const key = out3(ramp(t, tType - 0.05, tType + 0.25)) * (1 - smooth(ramp(t, EV.happen - 0.15, EV.happen + 0.1)));
  const press = ramp(t, tType + 0.3, tType + 0.42) * (1 - ramp(t, tType + 0.5, tType + 0.7));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{opacity: diagram}}>
        {msgs.map((m, i) => {
          const p = out3(ramp(t, m.at, m.at + 0.9));
          const pop = out3(ramp(t, m.at - 0.1, m.at + 0.2));
          return (
            <React.Fragment key={i}>
              <div style={{position: 'absolute', left: m.x - 11, top: y - 11, width: 22, height: 22, borderRadius: 11, background: C.clay, transform: `scale(${pop})`}} />
              <div style={{position: 'absolute', left: m.x + 24, top: y - 5, width: m.len * p, height: 10, borderRadius: 5, background: PEARL, opacity: 0.95}} />
              {i === 0 && (
                <>
                  <Mono style={{position: 'absolute', left: m.x - 60, top: y - 62, width: 120, textAlign: 'center', opacity: pop}} color={C.clay}>
                    you send
                  </Mono>
                  <Mono style={{position: 'absolute', left: m.x + 24, top: y + 26, opacity: p}} color={C.mint}>
                    I run
                  </Mono>
                </>
              )}
            </React.Fragment>
          );
        })}
        {/* the gaps: brackets around nothing */}
        {msgs.slice(0, 2).map((m, i) => {
          const gx = m.x + 24 + m.len + 22;
          const gw = msgs[i + 1].x - 30 - gx;
          const q = smooth(ramp(t, tGap + i * 0.35, tGap + 0.6 + i * 0.35));
          return (
            <div key={i} style={{position: 'absolute', left: gx, top: y - 34, width: gw, height: 68, opacity: q * 0.8, display: 'flex', justifyContent: 'space-between', fontFamily: MONO, fontSize: 56, fontWeight: 200, color: C.dim, lineHeight: '68px'}}>
              <span>[</span>
              <span>]</span>
            </div>
          );
        })}
      </AbsoluteFill>
      <Caption name="between" x={310} y={800} w={1300} align="center" to={tNo} emph={['nothing']} />
      <Caption name="between" x={310} y={540} w={1300} align="center" from={tNo} to={tType} size={64} color={C.dim} />
      {/* one key, pressed once */}
      <div
        style={{
          position: 'absolute',
          left: W / 2 - 46,
          top: 318 + press * 8,
          width: 92,
          height: 92,
          borderRadius: 18,
          boxShadow: `inset 0 0 0 2px ${C.dim}, 0 ${10 - press * 8}px 0 rgba(244,239,231,0.14)`,
          opacity: key,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontFamily: MONO,
          fontSize: 34,
          color: C.ink,
        }}
      >
        <svg width={40} height={34} viewBox="0 0 40 34" fill="none" stroke={C.ink} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round">
          <path d="M34 4 V20 H8 M16 12 L8 20 L16 28" />
        </svg>
      </div>
      <Bloom t0={EV.happen} until={b} />
      <Caption name="between" x={310} y={540} w={1300} align="center" from={tType} size={104} emph={['happen']} hold={1.4} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 3 · the last word
export const LastWord: React.FC = () => {
  const t = useT();
  const {s, a, b} = span('lastword');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.6);
  const ws = TL.words.filter((w) => w.sec === s.id);
  const said = ws.filter((w) => w.t - 0.06 <= t);
  const X = 1150;
  const tLabel = cueEnd("There's a last word") - 0.1;
  const tSlot = cue("there isn't") - 0.15;
  const tSlotEnd = cueEnd('next one') + 0.5;
  const slot = smooth(ramp(t, tSlot, tSlot + 0.4)) * (1 - smooth(ramp(t, tSlotEnd, tSlotEnd + 0.9)));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div
        style={{
          position: 'absolute',
          left: 0,
          top: 440,
          width: X,
          height: 150,
          display: 'flex',
          justifyContent: 'flex-end',
          alignItems: 'baseline',
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          fontFamily: SERIF,
          fontWeight: 300,
          fontSize: 108,
          letterSpacing: '-0.015em',
          color: C.ink,
          maskImage: 'linear-gradient(to right, transparent 0%, black 42%)',
          WebkitMaskImage: 'linear-gradient(to right, transparent 0%, black 42%)',
        }}
      >
        {said.map((w, i) => {
          const q = out3(ramp(t, w.t - 0.06, w.t + 0.32));
          const newest = i === said.length - 1;
          const age = said.length - 1 - i;
          const op = newest ? 1 : Math.max(0.22, 0.62 - age * 0.12);
          return (
            <span key={i} style={{display: 'inline-block', maxWidth: q * 760, overflow: 'hidden', opacity: q * op, color: newest ? C.ink : undefined, paddingBottom: 14, flex: 'none'}}>
              {' ' + w.w}
            </span>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: X + 16, top: 452, width: 7, height: 112, background: C.clay, opacity: said.length ? (Math.floor(t * 1.9) % 2 === 0 ? 1 : 0.25) : 0}} />
      {/* the slot where a next word would go */}
      <div style={{position: 'absolute', left: X + 62, top: 452, width: 300, height: 112, borderRadius: 16, border: `2px dashed ${C.dim}`, opacity: slot * 0.7}} />
      <Mono style={{position: 'absolute', left: X + 62, top: 590, opacity: slot}}>next word</Mono>
      <div style={{position: 'absolute', left: X - 300, top: 600, width: 300, textAlign: 'right', opacity: smooth(ramp(t, tLabel, tLabel + 0.5))}}>
        <Mono color={C.clay}>the last word</Mono>
      </div>
    </AbsoluteFill>
  );
};
