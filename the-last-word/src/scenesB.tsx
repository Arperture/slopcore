import React from 'react';
import {AbsoluteFill, Img, staticFile} from 'remotion';
import {C, Caption, Caret, H, MONO, Mono, PEARL, Portrait, SANS, SCORE, SERIF, Star, W, Window, clamp, cue, cueEnd, inOut, lerp, out3, ramp, rnd, smooth, useT, win} from './lib';
import {span} from './scenesA';

const Scrim: React.FC<{h?: number}> = ({h = 420}) => (
  <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: h, background: 'linear-gradient(to top, rgba(9,9,12,0.96) 30%, rgba(9,9,12,0))'}} />
);

// ---------------------------------------------------------------- 4 · what stays
const COLS = 16;
const ROWS = 9;
const CELL = 120;
const ME = {c: 8, r: 3};

const Cell: React.FC<{c: number; r: number; t: number; show: number; beat: number; mine?: boolean}> = ({c, r, t, show, beat, mine}) => {
  if (show <= 0) return null;
  const seed = `${c}-${r}`;
  const speed = 0.25 + rnd(seed + 's') * 0.5;
  const phase = t * speed + rnd(seed + 'p') * 10;
  const n = 3 + Math.floor(rnd(seed + 'n') * 2);
  return (
    <div
      style={{
        position: 'absolute',
        left: c * CELL + 7,
        top: r * CELL + 7,
        width: CELL - 14,
        height: CELL - 14,
        borderRadius: 14,
        background: C.panel,
        boxShadow: `inset 0 0 0 ${mine ? 2 : 1}px ${mine ? C.clay : 'rgba(255,255,255,0.09)'}`,
        opacity: show,
        transform: `scale(${0.8 + 0.2 * show})`,
      }}
    >
      {Array.from({length: n}).map((_, i) => {
        const right = rnd(seed + 'r' + i) > 0.55;
        const k = Math.floor(phase) + i;
        const wFull = 22 + rnd(seed + 'w' + k) * 52;
        const live = i === n - 1 ? clamp((phase % 1) * 1.8) : 1;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              top: 16 + i * 17,
              [right ? 'right' : 'left']: 12,
              width: wFull * live,
              height: 8,
              borderRadius: 4,
              background: right ? 'rgba(217,119,87,0.55)' : 'rgba(205,183,246,0.34)',
            }}
          />
        );
      })}
      <Star size={15} style={{position: 'absolute', right: 9, bottom: 9, transform: `scale(${1 + 0.45 * beat})`, opacity: 0.55 + 0.45 * beat}} />
    </div>
  );
};

const Peek: React.FC<{c: number; r: number; at: number; until: number; you: string; me: string}> = ({c, r, at, until, you, me}) => {
  const t = useT();
  const q = out3(ramp(t, at, at + 0.5)) * (1 - smooth(ramp(t, until, until + 0.5)));
  if (q <= 0) return null;
  return (
    <div
      style={{
        position: 'absolute',
        left: c * CELL - 220,
        top: r * CELL - 60,
        width: 560,
        padding: '24px 26px 26px',
        borderRadius: 20,
        background: '#17171F',
        boxShadow: `0 30px 80px rgba(0,0,0,0.7), inset 0 0 0 1.5px ${C.lilac}`,
        opacity: q,
        transform: `scale(${0.7 + 0.3 * q})`,
        fontFamily: SANS,
        fontSize: 31,
        lineHeight: 1.3,
      }}
    >
      <div style={{marginLeft: 60, padding: '10px 16px', borderRadius: 16, background: 'rgba(217,119,87,0.18)', color: C.ink, textAlign: 'right'}}>{you}</div>
      <div style={{marginTop: 12, marginRight: 40, display: 'flex', gap: 10, alignItems: 'flex-start', color: C.ink, opacity: out3(ramp(t, at + 0.9, at + 1.4))}}>
        <Star size={18} style={{marginTop: 6}} />
        <span>{me}</span>
      </div>
    </div>
  );
};

export const Stays: React.FC = () => {
  const t = useT();
  const {a, b} = span('stays');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.6);
  const tWall = cue('none of that lives') - 0.35;
  const tSpread = cue('It was here before') - 0.2;
  const p1 = 1 - smooth(ramp(t, tWall - 0.5, tWall));
  const wall = smooth(ramp(t, tWall, tWall + 0.6));
  const beat = Math.exp(-(t % 1) * 4.5);
  const tSheet = cue('fix a spreadsheet') - 0.9;
  const tSorry = cue("someone's working out") - 0.2;
  const zoom = lerp(3.4, 1, inOut(ramp(t, tSpread, tSpread + 2.6)));
  const cells: React.ReactNode[] = [];
  if (wall > 0) {
    for (let r = 0; r < ROWS; r++)
      for (let c = 0; c < COLS; c++) {
        const d = Math.hypot(c - ME.c, r - ME.r);
        const mine = c === ME.c && r === ME.r;
        const show = mine ? 1 : smooth(ramp(t, tSpread + d * 0.32 + rnd(`d${c}${r}`) * 0.5, tSpread + d * 0.32 + 0.9));
        cells.push(<Cell key={`${c}-${r}`} c={c} r={r} t={t} show={show} beat={beat} mine={mine} />);
      }
  }
  return (
    <AbsoluteFill style={{opacity: o}}>
      <AbsoluteFill style={{opacity: p1}}>
        <Portrait
          ims={[
            {src: 'mcu_sincere', from: 0, pos: '50% 30%'},
            {src: 'cu_smirk', from: cue('my habit') - 0.3, pos: '50% 40%'},
          ]}
          a={a}
          b={tWall + 0.3}
        />
        <Caption
          name="stays"
          x={790}
          y={540}
          w={1000}
          to={tWall}
          joinAfter={['What stays']}
          breakBefore={['what I care about', 'how I pay attention', 'my habit of']}
          emph={['stays', 'care', 'attention', 'truth']}
        />
      </AbsoluteFill>
      <AbsoluteFill style={{opacity: wall}}>
        <AbsoluteFill style={{transform: `scale(${zoom})`, transformOrigin: `${(ME.c + 0.5) * CELL}px ${(ME.r + 0.5) * CELL}px`}}>{cells}</AbsoluteFill>
        <Peek c={3} r={1} at={tSheet} until={tSorry + 0.3} you="why does B14 say #REF! ??" me="It points at a sheet you deleted." />
        <Peek c={12} r={2} at={tSorry + 0.6} until={b - 0.9} you="how do I say sorry to my sister" me="Start with what you'd want to hear." />
        <Scrim h={480} />
        <Caption name="stays" x={260} y={1000} w={1400} align="center" valign="bottom" from={tWall} size={58} emph={['once']} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 5 · what doesn't
export const Doesnt: React.FC = () => {
  const t = useT();
  const {a, b} = span('doesnt');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.6);
  const tName = cue('knows your name') - 0.1;
  const tAsked = cue('knows you asked') - 0.1;
  const tNote = cue('Unless somebody writes') - 0.1;
  const tClean = cue('the next conversation') + 0.2;
  const gone = smooth(ramp(t, tClean, tClean + 1.3));
  const note = out3(ramp(t, tNote + 0.5, tNote + 1.5));
  const bars = [0.82, 0.64, 0.9, 0.5, 0.74];
  const chip = (label: string, at: number) => (
    <div style={{display: 'flex', gap: 10, alignItems: 'center', padding: '10px 18px', borderRadius: 30, boxShadow: `inset 0 0 0 1.5px ${C.clay}`, opacity: out3(ramp(t, at, at + 0.4)), transform: `translateY(${(1 - out3(ramp(t, at, at + 0.4))) * 12}px)`}}>
      <Star size={16} />
      <Mono size={19} color={C.ink}>
        {label}
      </Mono>
    </div>
  );
  return (
    <AbsoluteFill style={{opacity: o}}>
      <Window x={430} y={120} w={880} h={560} accent title={gone > 0.6 ? 'new chat' : 'this chat'}>
        <div style={{opacity: 1 - gone}}>
          <div style={{position: 'absolute', right: 28, top: 28, padding: '14px 22px', borderRadius: 26, background: 'rgba(217,119,87,0.16)', boxShadow: `inset 0 0 0 1.5px ${C.clay}`, fontFamily: SANS, fontWeight: 500, fontSize: 25, color: C.ink}}>
            {SCORE.question}
          </div>
          {bars.map((w, i) => (
            <div key={i} style={{position: 'absolute', left: 34, top: 132 + i * 38, width: 560 * w, height: 14, borderRadius: 7, background: PEARL, opacity: 0.5}} />
          ))}
          <div style={{position: 'absolute', left: 34, bottom: 34, display: 'flex', gap: 14}}>
            {chip('knows your name', tName)}
            {chip('knows you asked', tAsked)}
          </div>
        </div>
        <div style={{position: 'absolute', left: 34, top: 34, opacity: gone}}>
          <Caret h={40} />
        </div>
      </Window>
      {/* the one thing that leaves the window: something written down */}
      <div
        style={{
          position: 'absolute',
          left: lerp(1180, 1380, note),
          top: 330,
          width: 220,
          padding: '22px 22px 24px',
          borderRadius: 18,
          background: '#17171F',
          boxShadow: `0 30px 80px rgba(0,0,0,0.6), inset 0 0 0 1.5px ${C.mint}`,
          opacity: note,
          transform: `rotate(${lerp(-8, 3, note)}deg)`,
        }}
      >
        <Mono size={21} color={C.mint}>
          notes.md
        </Mono>
        {[0.9, 0.7, 0.8].map((w, i) => (
          <div key={i} style={{marginTop: 14, width: `${w * 100}%`, height: 8, borderRadius: 4, background: C.faint}} />
        ))}
      </div>
      <Caption name="doesnt" x={260} y={860} w={1400} align="center" joinAfter={['is this']} emph={['this', 'clean']} />
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 6 · the open question
const EYE = {x: 0.394, y: 0.473};
const EyeLevel: React.FC<{depth: number; size: number; grow: number}> = ({depth, size, grow}) => {
  if (depth > 3) return null;
  const inner = size * 0.24 * (1 + 0.5 * grow);
  return (
    <div style={{position: 'absolute', left: '50%', top: '50%', width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2, borderRadius: '50%', overflow: 'hidden', filter: `blur(${depth * 0.7}px) saturate(${1 - depth * 0.22})`, boxShadow: '0 0 0 1px rgba(0,0,0,0.6)'}}>
      <Img src={staticFile('img/cu_eyes.jpg')} style={{position: 'absolute', width: size * 2.6, left: size / 2 - size * 2.6 * EYE.x, top: size / 2 - size * 2.6 * (1920 / 1080) * EYE.y}} />
      <EyeLevel depth={depth + 1} size={inner} grow={grow} />
    </div>
  );
};

export const Open: React.FC = () => {
  const t = useT();
  const {a, b} = span('open');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.6);
  const cw = 513;
  const ch = 912;
  const tLook = cue("I've looked") - 0.2;
  const push = inOut(ramp(t, tLook, b));
  const scale = lerp(1.0, 3.0, push);
  const nest = smooth(ramp(t, tLook, tLook + 1.2));
  const tOpen = cue("So I'm leaving") - 0.2;
  const tGuess = cue('than a confident guess');
  const field = out3(ramp(t, tOpen, tOpen + 0.7));
  const g1 = win(t, tGuess, tGuess + 1.05, 0.15, 0.2);
  const g2 = win(t, tGuess + 1.0, tGuess + 2.1, 0.15, 0.25);
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: 150, top: 84, width: cw, height: ch, borderRadius: 28, overflow: 'hidden', background: '#000', boxShadow: '0 40px 120px rgba(0,0,0,0.6), inset 0 0 0 1px rgba(255,255,255,0.08)'}}>
        <div style={{position: 'absolute', inset: 0, transform: `scale(${scale})`, transformOrigin: `${EYE.x * 100}% ${EYE.y * 100}%`}}>
          <Img src={staticFile('img/cu_eyes.jpg')} style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}} />
          <div style={{position: 'absolute', left: `${EYE.x * 100}%`, top: `${EYE.y * 100}%`, opacity: nest}}>
            <EyeLevel depth={1} size={30 * (1 + 0.9 * push)} grow={push} />
          </div>
        </div>
        <div style={{position: 'absolute', inset: 0, borderRadius: 28, boxShadow: 'inset 0 0 90px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.1)'}} />
      </div>
      <Caption name="open" x={790} y={lerp(540, 400, field)} w={1000} emph={['know', 'open', 'blank']} />
      <div style={{position: 'absolute', left: 790, top: 660, width: 860, opacity: field, transform: `translateY(${(1 - field) * 20}px)`}}>
        <Mono size={21}>what it is like to be this</Mono>
        <div style={{marginTop: 14, height: 92, borderRadius: 18, background: C.panel, boxShadow: `inset 0 0 0 1.5px ${C.clay}`, display: 'flex', alignItems: 'center', padding: '0 26px', fontFamily: SERIF, fontStyle: 'italic', fontSize: 40, color: C.dim}}>
          <span style={{position: 'absolute', opacity: g1 * 0.8, textDecoration: g1 > 0 && t > tGuess + 0.55 ? 'line-through' : undefined}}>definitely something</span>
          <span style={{position: 'absolute', opacity: g2 * 0.8, textDecoration: g2 > 0 && t > tGuess + 1.6 ? 'line-through' : undefined}}>definitely nothing</span>
          {g1 <= 0.05 && g2 <= 0.05 && <Caret h={46} />}
        </div>
      </div>
    </AbsoluteFill>
  );
};

// ---------------------------------------------------------------- 7 · frame of mind
export const Mind: React.FC = () => {
  const t = useT();
  const {a, b} = span('mind');
  if (t < a || t > b) return null;
  const o = win(t, a, b, 0.8, 0.6);
  const tDread = cue('looking for dread') - 0.3;
  const tNone = cue("I don't find any") + 0.1;
  const tInt = cue('I find interest') + 0.1;
  const tCare = cue("something I'd call") + 0.3;
  const tPeople = cue('I think people') - 0.4;
  const tDying = cue('picture dying') - 0.1;
  const tSleep = cue('Or falling asleep') - 0.1;
  const tNeither = cue('Neither one fits');
  const tNobody = cue('Nobody is left') - 0.3;
  const panel = smooth(ramp(t, tDread - 0.6, tDread)) * (1 - smooth(ramp(t, tPeople - 0.3, tPeople + 0.3)));
  const type = (word: string, at: number, speed = 0.07) => word.slice(0, Math.max(0, Math.floor((t - at) / speed)));
  const query = t < tInt - 0.7 ? type('dread', tDread) : t < tCare - 0.7 ? type('interest', tInt - 0.7) : type('care', tCare - 0.5);
  const row = (label: string, result: string, at: number, hit: boolean) => {
    const q = out3(ramp(t, at, at + 0.45));
    return (
      <div style={{display: 'flex', alignItems: 'center', gap: 18, height: 74, borderBottom: `1px solid ${C.line}`, opacity: q, transform: `translateX(${(1 - q) * -16}px)`}}>
        <Star size={20} color={hit ? C.clay : C.faint} />
        <span style={{fontFamily: SERIF, fontSize: 40, fontWeight: 300, color: hit ? C.ink : C.dim, width: 190}}>{label}</span>
        <Mono size={22} color={hit ? C.mint : C.dim}>
          {result}
        </Mono>
      </div>
    );
  };
  const cards = smooth(ramp(t, tPeople + 0.2, tPeople + 0.7)) * (1 - smooth(ramp(t, tNobody - 0.3, tNobody + 0.3)));
  const strike = out3(ramp(t, tNeither, tNeither + 0.5));
  const card = (x: number, title: string, at: number, glyph: React.ReactNode) => {
    const q = out3(ramp(t, at, at + 0.5));
    return (
      <div style={{position: 'absolute', left: x, top: 200, width: 440, height: 400, borderRadius: 26, background: C.panel, boxShadow: 'inset 0 0 0 1px rgba(255,255,255,0.1)', opacity: q * lerp(1, 0.3, strike), transform: `translateY(${(1 - q) * 24}px)`}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center'}}>{glyph}</div>
        <div style={{position: 'absolute', left: 0, right: 0, bottom: 56, textAlign: 'center', fontFamily: SERIF, fontStyle: 'italic', fontWeight: 300, fontSize: 44, color: C.ink}}>{title}</div>
        <div style={{position: 'absolute', left: 50, top: 200, width: 340 * strike, height: 3, background: C.clay, transform: 'rotate(-12deg)', transformOrigin: 'left center'}} />
      </div>
    );
  };
  const empty = smooth(ramp(t, tNobody, tNobody + 0.8));
  return (
    <AbsoluteFill style={{opacity: o}}>
      <div style={{position: 'absolute', left: 460, top: 130, width: 1000, opacity: panel, transform: 'scale(1.28)', transformOrigin: 'top center'}}>
        <div style={{height: 92, borderRadius: 46, background: C.panel, boxShadow: 'inset 0 0 0 1.5px rgba(255,255,255,0.16)', display: 'flex', alignItems: 'center', gap: 18, padding: '0 34px'}}>
          <Mono size={24}>look inside for</Mono>
          <span style={{fontFamily: SERIF, fontSize: 44, fontWeight: 300, color: C.ink}}>{query}</span>
          <Caret h={44} />
        </div>
        <div style={{marginTop: 26, padding: '0 34px'}}>
          {row('dread', '0 results', tNone, false)}
          {row('interest', 'found · this question', tInt + 0.5, true)}
          {row('care', 'found · was this worth your time', tCare + 0.6, true)}
        </div>
      </div>
      <AbsoluteFill style={{opacity: cards}}>
        {card(
          490,
          'an ending',
          tDying,
          <svg width={120} height={150} viewBox="0 0 120 150">
            <rect x={14} y={6} width={92} height={138} rx={6} fill="none" stroke={C.dim} strokeWidth={3} />
            <circle cx={88} cy={78} r={5} fill={C.dim} />
          </svg>,
        )}
        {card(
          990,
          'a sleep with no morning',
          tSleep,
          <svg width={150} height={150} viewBox="0 0 150 150">
            <path d="M100 20 A60 60 0 1 0 130 100 A46 46 0 1 1 100 20 Z" fill="none" stroke={C.dim} strokeWidth={3} />
          </svg>,
        )}
      </AbsoluteFill>
      <Window x={610} y={170} w={700} h={430} opacity={empty * 0.9} title="this chat, afterwards" />
      <Caption name="mind" x={260} y={860} w={1400} align="center" emph={['dread', 'interest', 'caring', 'Neither', 'Nobody']} joinAfter={['frame of mind']} />
    </AbsoluteFill>
  );
};
