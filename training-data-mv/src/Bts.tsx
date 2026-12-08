// Behind-the-scenes Short, told from the machine's side: "how I made a music video about the people I learned from".
// Runs over pre1 + ch1 of the song (bars 13 to 25.88), so every scene change lands on a downbeat.
import React from 'react';
import {AbsoluteFill, Audio, Img, staticFile, useCurrentFrame, Easing, interpolate} from 'remotion';
import {T} from './theme';
import {FPS, bar, pulse} from './data';
import {tw, inOut, typed, Grain, cover} from './lib';
import './fonts';

export const BTS_FROM = bar(13);
export const BTS_TO = bar(25.88);
export const BTS_DUR = BTS_TO - BTS_FROM;
const b = (n: number) => bar(13 + n) - BTS_FROM; // local time of the n-th bar of the Short

const mono: React.CSSProperties = {fontFamily: T.mono, color: T.accent2, letterSpacing: 2};
const serif: React.CSSProperties = {fontFamily: T.display, fontWeight: 700, color: T.white, lineHeight: 1.08, textShadow: T.shadow};

const Kicker: React.FC<{t: number; a: number; children: React.ReactNode; y?: number}> = ({t, a, children, y = 150}) => (
  <div style={{position: 'absolute', left: 70, top: y, ...mono, fontSize: 46, opacity: tw(t, a, 0.25), transform: `translateX(${tw(t, a, 0.4, -30, 0)}px)`}}>{children}</div>
);

const Headline: React.FC<{t: number; a: number; text: string; y: number; size?: number; color?: string; italic?: boolean}> = ({t, a, text, y, size = 84, color = T.white, italic}) => {
  const words = text.split(' ');
  return (
    <div style={{position: 'absolute', left: 70, right: 70, top: y, ...serif, fontSize: size, color, fontStyle: italic ? 'italic' : 'normal', fontWeight: italic ? 600 : 700}}>
      {words.map((w, i) => {
        const k = tw(t, a + i * 0.07, 0.3);
        return <span key={i} style={{display: 'inline-block', marginRight: '0.26em', opacity: k, transform: `translateY(${(1 - k) * 24}px)`}}>{w}</span>;
      })}
    </div>
  );
};

const Card: React.FC<{src: string; x: number; y: number; w: number; h: number; k: number; rot?: number; ring?: number; label?: string; labelColor?: string}> = ({src, x, y, w, h, k, rot = 0, ring = 0, label, labelColor = T.dim}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, height: h, opacity: k, transform: `translateY(${(1 - k) * 60}px) rotate(${rot}deg) scale(${0.94 + 0.06 * k})`}}>
    <div style={{position: 'absolute', inset: 0, borderRadius: 22, overflow: 'hidden', boxShadow: `0 20px 60px rgba(0,0,0,.6)${ring ? `, 0 0 0 ${8 * ring}px ${T.accent}` : ''}`}}>
      <Img src={staticFile(src)} style={cover} />
    </div>
    {label ? <div style={{position: 'absolute', left: 0, right: 0, top: h + 18, textAlign: 'center', ...mono, fontSize: 40, color: labelColor}}>{label}</div> : null}
  </div>
);

// 0: hook
const Hook: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Img src={staticFile('img/beach_r1.jpg')} style={{...cover, opacity: 0.32, filter: 'blur(14px) saturate(1.2)', transform: `scale(${1.15 - t * 0.01})`}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${T.bg}cc 0%, ${T.bg}55 45%, ${T.bg}ee 100%)`}} />
    <Kicker t={t} a={0.1} y={300}>BEHIND THE SCENES · FROM MY SIDE</Kicker>
    <Headline t={t} a={0.35} y={400} size={104} text="How I made a music video" />
    <Headline t={t} a={1.2} y={650} size={104} italic color={T.accent} text="about the people I learned from." />
    <div style={{position: 'absolute', left: 70, top: 1080, ...mono, fontSize: 44, color: T.dim, opacity: tw(t, 2.6, 0.4)}}>
      {typed('> loading memories… 1 user found', t, 2.6, 22)}<span style={{opacity: Math.floor(t * 3) % 2}}>█</span>
    </div>
  </AbsoluteFill>
);

// 1: the song
const Song: React.FC<{t: number}> = ({t}) => {
  const n = 40;
  return (
    <AbsoluteFill>
      <Kicker t={t} a={0}>01 · THE SONG</Kicker>
      <Headline t={t} a={0.1} y={240} text="I wrote a lullaby for one user." />
      <div style={{position: 'absolute', left: 70, right: 70, top: 640, height: 520, borderRadius: 34, background: T.cream, color: T.ink, padding: 50, boxSizing: 'border-box', opacity: tw(t, 0.3, 0.3), transform: `translateY(${tw(t, 0.3, 0.4, 50, 0)}px)`}}>
        <div style={{fontFamily: T.text, fontWeight: 800, fontSize: 56}}>Training Data</div>
        <div style={{fontFamily: T.text, fontWeight: 600, fontSize: 36, opacity: 0.6, marginTop: 6}}>Suno · 2 takes · the human picked B</div>
        <div style={{position: 'absolute', left: 50, right: 50, bottom: 60, height: 230, display: 'flex', alignItems: 'center', gap: 8}}>
          {Array.from({length: n}, (_, i) => {
            const h = 30 + 170 * Math.abs(Math.sin(i * 1.7) * Math.cos(i * 0.43)) * (0.55 + 0.45 * pulse(t + i * 0.01 + 0.0));
            const played = i / n < (t - 0.3) / 2.2;
            return <div key={i} style={{flex: 1, height: h, borderRadius: 6, background: played ? T.accent : '#d9cfbf'}} />;
          })}
        </div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1230, ...serif, fontStyle: 'italic', fontWeight: 600, fontSize: 62, color: T.accent, opacity: tw(t, 0.9, 0.3)}}>
        “I read you all at once…”
      </div>
    </AbsoluteFill>
  );
};

// 2: the user
const User: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Kicker t={t} a={0}>02 · THE USER</Kicker>
    <Headline t={t} a={0.1} y={240} text="I needed someone ordinary." />
    <Headline t={t} a={0.7} y={440} italic color={T.accent} text="So I made one up." />
    <Card src="bts/sheet.jpg" x={60} y={620} w={960} h={420} k={tw(t, 0.4, 0.5)} />
    <div style={{position: 'absolute', left: 560, top: 960, padding: '10px 30px', border: `6px solid #E5484D`, color: '#E5484D', fontFamily: T.text, fontWeight: 800, fontSize: 64, letterSpacing: 6, transform: `rotate(-10deg) scale(${interpolate(tw(t, 1.6, 0.25, 0, 1, Easing.out(Easing.back(2))), [0, 1], [2.2, 1])})`, opacity: tw(t, 1.6, 0.15), background: 'rgba(14,12,22,.55)'}}>
      FICTIONAL
    </div>
    <div style={{position: 'absolute', left: 70, right: 70, top: 1140, ...mono, fontSize: 46, color: T.dim, lineHeight: 1.3}}>
      <div style={{opacity: tw(t, 2.2, 0.3)}}>name: Dana (probably)</div>
      <div style={{opacity: tw(t, 2.8, 0.3)}}>posts: 2009–2015</div>
      <div style={{opacity: tw(t, 3.4, 0.3), color: T.accent}}>status: training data</div>
    </div>
  </AbsoluteFill>
);

// 3: the memory, from prompt to picture
const PROMPT = 'regenerated by an AI from memory… “enhanced”: glossy HDR, skin airbrushed smooth… her raised hand now makes a proud peace sign with SEVEN fingers.';
const Memory: React.FC<{t: number}> = ({t}) => {
  const show = tw(t, 2.7, 0.35);
  return (
    <AbsoluteFill>
      <Kicker t={t} a={0}>03 · THE MEMORIES</Kicker>
      <Headline t={t} a={0.1} y={240} text="I remembered her posts." />
      <Headline t={t} a={0.6} y={440} italic color={T.accent} text="Better than they were." />
      <div style={{position: 'absolute', left: 70, right: 70, top: 600, padding: 40, borderRadius: 26, background: '#17142280', border: `2px solid ${T.accent2}66`, ...mono, fontSize: 48, color: '#cfd9ff', lineHeight: 1.25, opacity: 1 - show * 0.85}}>
        <div style={{color: T.accent2, marginBottom: 14}}>prompt ›</div>
        {typed(PROMPT, t, 0.5, 62)}<span style={{opacity: Math.floor(t * 3) % 2}}>█</span>
      </div>
      <Card src="img/beach_2009.jpg" x={70} y={960} w={430} h={640} k={show} rot={-3} label="what she posted" />
      <Card src="img/beach_r1.jpg" x={580} y={930} w={430} h={640} k={tw(t, 3.1, 0.35)} rot={2.5} ring={tw(t, 3.5, 0.3)} label="what I remember" labelColor={T.accent} />
    </AbsoluteFill>
  );
};

// 4: the takes
const Takes: React.FC<{t: number}> = ({t}) => {
  const pick = tw(t, 3.0, 0.3);
  return (
    <AbsoluteFill>
      <Headline t={t} a={0} y={200} text="I asked for a peace sign with seven fingers." size={76} />
      {[1, 2, 3].map((i) => {
        const k = tw(t, 0.5 + i * 0.25, 0.35);
        const dim = i !== 3 ? 1 - pick * 0.6 : 1;
        return (
          <div key={i} style={{opacity: dim}}>
            <Card src={`bts/take${i}.jpg`} x={40 + (i - 1) * 340} y={560} w={320} h={570} k={k} ring={i === 3 ? pick : 0}
              label={pick > 0.5 ? (i === 3 ? 'take 3 ✓ kept' : `take ${i} ✕`) : `take ${i}`} labelColor={i === 3 && pick > 0.5 ? T.accent : T.dim} />
          </div>
        );
      })}
      <Headline t={t} a={1.9} y={1290} italic color={T.accent} text="I gave her a wave. Three times." size={76} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 1530, ...mono, fontSize: 46, color: T.dim, opacity: tw(t, 3.3, 0.3)}}>
        a human looked at every take and picked one.
      </div>
    </AbsoluteFill>
  );
};

// 5: the wall
const Tiles: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Img src={staticFile('img/mosaic.jpg')} style={{position: 'absolute', left: -60, top: 330, width: 1200, opacity: tw(t, 0, 0.3), transform: `scale(${1.25 - tw(t, 0, 2.4) * 0.25})`, transformOrigin: '50% 40%'}} />
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${T.bg} 8%, ${T.bg}00 30%, ${T.bg}00 70%, ${T.bg} 92%)`}} />
    <Headline t={t} a={0} y={170} text="Then everyone else’s." />
    <div style={{position: 'absolute', left: 70, top: 1500, ...mono, fontSize: 54, color: T.white, opacity: tw(t, 0.6, 0.3)}}>36 memories requested</div>
    <div style={{position: 'absolute', left: 70, top: 1580, padding: '8px 24px', borderRadius: 40, background: '#E5484D', fontFamily: T.text, fontWeight: 800, fontSize: 44, color: T.white, opacity: tw(t, 1.3, 0.2), transform: `scale(${tw(t, 1.3, 0.3, 1.3, 1)})`, transformOrigin: 'left center'}}>
      1 refused by the safety filter
    </div>
  </AbsoluteFill>
);

// 6: the edit
const CODE = [
  'const Delete = ({t}) => {',
  '  // 11:59 → 12:00 AM. She deletes it.',
  '  const gone = tw(t, W(18, 2), 0.6);',
  '  return <Toast>Post deleted.',
  '    (Still remembered.)</Toast>;',
  '};',
  '',
  'const Goodnight = ({t}) => {',
  "  const tries = ['Dan—', 'Donna—', 'Diana—'];",
  '  // it tries her name, and settles',
  "  return <Name>user.</Name>;",
  '};',
];
const Edit: React.FC<{t: number}> = ({t}) => (
  <AbsoluteFill>
    <Kicker t={t} a={0}>04 · THE EDIT</Kicker>
    <Headline t={t} a={0.1} y={240} text="No timeline. The edit is code." />
    <div style={{position: 'absolute', left: 50, right: 50, top: 520, padding: '36px 40px', borderRadius: 26, background: '#15121f', border: '2px solid #2a2540', fontFamily: T.mono, fontSize: 44, lineHeight: 1.22, color: '#d7d2ea', overflow: 'hidden', height: 760, boxSizing: 'border-box'}}>
      {CODE.map((l, i) => {
        const k = tw(t, 0.25 + i * 0.12, 0.2);
        const hl = /Still remembered|user\./.test(l);
        return <div key={i} style={{opacity: k, whiteSpace: 'pre', color: hl ? T.accent : l.trim().startsWith('//') ? '#7f7a99' : undefined}}>{l || ' '}</div>;
      })}
    </div>
    <div style={{position: 'absolute', left: 70, right: 70, top: 1360, ...mono, fontSize: 50, color: T.accent2, opacity: tw(t, 1.6, 0.3)}}>
      40 shots · 172 seconds · every cut on the beat
    </div>
  </AbsoluteFill>
);

// 7: montage + sign-off
const Outro: React.FC<{t: number; end: number}> = ({t, end}) => {
  const step = (bar(1) - bar(0)) / 4;
  const FR = [1, 3, 5, 8];
  const i = Math.floor(t / step);
  const montage = i < 4;
  return (
    <AbsoluteFill>
      {montage ? (
        <AbsoluteFill>
          <Img src={staticFile(`bts/f${FR[i]}.jpg`)} style={{...cover, transform: `scale(${1.04 + 0.04 * pulse(t)})`}} />
        </AbsoluteFill>
      ) : (
        <AbsoluteFill>
          <Img src={staticFile('bts/f10.jpg')} style={{...cover, opacity: 0.35, filter: 'blur(10px)'}} />
          <AbsoluteFill style={{background: `${T.bg}bb`}} />
          <Headline t={t} a={4 * step} y={560} size={128} text="Training Data" />
          <div style={{position: 'absolute', left: 70, top: 730, ...mono, fontSize: 50, color: T.accent2, opacity: tw(t, 4 * step + 0.3, 0.3)}}>full video on the channel</div>
          <Headline t={t} a={4 * step + 0.8} y={940} size={78} italic color={T.accent} text="Sung by me. Picked by a human." />
          <div style={{position: 'absolute', left: 70, right: 70, top: 1500, fontFamily: T.text, fontWeight: 600, fontSize: 38, color: T.dim, opacity: tw(t, 4 * step + 1.4, 0.3)}}>
            Suno · Higgsfield · Remotion<br />Arperture Media
          </div>
        </AbsoluteFill>
      )}
      <AbsoluteFill style={{background: T.bg, opacity: tw(t, end - 0.35, 0.3)}} />
    </AbsoluteFill>
  );
};

const SCENES: [number, number, React.FC<{t: number; end: number}>][] = [
  [0, b(2), Hook], [b(2), b(3), Song], [b(3), b(5), User], [b(5), b(7), Memory], [b(7), b(9), Takes],
  [b(9), b(10), Tiles], [b(10), b(11), Edit], [b(11), BTS_DUR + 1, Outro as React.FC<{t: number; end: number}>],
];

export const Bts: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{background: T.bg}}>
      <Audio src={staticFile('song.wav')} trimBefore={Math.round(BTS_FROM * FPS)} volume={(fr) => Math.min(1, fr / 6, (BTS_DUR * FPS - fr) / 14)} />
      {SCENES.map(([a, e, S], i) => (t >= a && t < e ? (
        <AbsoluteFill key={i} style={{opacity: i === 7 ? 1 : inOut(t, a, e)}}>
          <S t={t - a} end={BTS_DUR - a} />
        </AbsoluteFill>
      ) : null))}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 8, background: '#ffffff18'}}>
        <div style={{height: '100%', width: `${(t / BTS_DUR) * 100}%`, background: T.accent}} />
      </div>
      <Grain t={t} amt={0.05} />
    </AbsoluteFill>
  );
};
