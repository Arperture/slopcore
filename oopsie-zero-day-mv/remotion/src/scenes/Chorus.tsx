// CHORUS — "sugar rush". Every sung line gets its own full-frame poster; the cut lands on the line.
// which: 1 = chorus 1, 2 = chorus 2 (louder, pop-up ads pile on), 3 = final half chorus.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {L, SEC, Line, SectionId} from '../song';
import {useT, useLayout, tw, spr, EASE, beatAt, jit, lerp, rnd, clamp01, Beat} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Blobs, Grain, Confetti, Heart, Sparkle, Bandaid, Star, Cursor, sticker} from '../lib/FX';
import {Win, Btn} from '../lib/Win';

type Lay = ReturnType<typeof useLayout>;
type PP = {t: number; line: Line; B: Beat; lay: Lay; alt: boolean; end: number};
const at = (line: Line, i: number, lead = 0.06) => line.words[Math.min(i, line.words.length - 1)].s - lead;

/** A word that springs in on time but always holds its place in the layout. */
const Wd: React.FC<{t: number; a: number; children: React.ReactNode; style?: React.CSSProperties; cfg?: {damping?: number; stiffness?: number; mass?: number}; slam?: boolean; rot?: number}> = ({t, a, children, style, cfg, slam, rot = 0}) => {
  const on = t >= a, s = on ? spr(t, a, cfg ?? {damping: 9, stiffness: 210}) : 0;
  const tf = slam ? `scale(${1 + (1 - Math.min(1, s)) * 1.4}) rotate(${rot}deg)` : `translateY(${(1 - s) * 40}%) scale(${0.6 + 0.4 * s}) rotate(${rot * s}deg)`;
  return <span style={{display: 'inline-block', whiteSpace: 'nowrap', visibility: on ? 'visible' : 'hidden', opacity: Math.min(1, s * 3), transform: tf, ...style}}>{children}</span>;
};
const fat = (size: number, fill: string, ow = 0.07, drop = 0.045): React.CSSProperties => ({fontFamily: F.fat, fontSize: size, lineHeight: 0.92, ...sticker(fill, C.ink, size * ow * 2, size * drop)});
const blob = (size: number, fill: string = '#fff'): React.CSSProperties => ({fontFamily: F.blob, fontWeight: 700, fontSize: size, lineHeight: 1, ...sticker(fill, C.ink, size * 0.16, size * 0.07)});
const poster = (size: number, color: string): React.CSSProperties => ({fontFamily: F.poster, fontSize: size, lineHeight: 0.95, color, textTransform: 'uppercase'});
const Col: React.FC<{lay: Lay; children: React.ReactNode; style?: React.CSSProperties; gap?: number}> = ({lay, children, style, gap = 10}) => (
  <div style={{position: 'absolute', left: lay.W * 0.05, right: lay.W * 0.05, top: lay.pick(lay.H * 0.07, lay.H * 0.13), bottom: lay.pick(lay.H * 0.07, lay.H * 0.2), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: gap * lay.u, textAlign: 'center', ...style}}>{children}</div>
);

/** Backgrounds: a different sugar for each poster, all pulsing with the kick. */
const Sugar: React.FC<{t: number; B: Beat; a: string; b: string; c: string; burst?: boolean; seed: string}> = ({t, B, a, b, c, burst, seed}) => (
  <AbsoluteFill style={{overflow: 'hidden'}}>
    <Blobs t={t} bg={a} colors={[b, c, '#fff', b]} seed={seed} />
    {burst && <div style={{position: 'absolute', left: '50%', top: '50%', width: '240%', aspectRatio: '1', transform: `translate(-50%,-50%) rotate(${t * 14}deg) scale(${1 + 0.05 * B.kick})`, background: `repeating-conic-gradient(rgba(255,255,255,.34) 0 9deg, transparent 9deg 18deg)`, borderRadius: '50%'}} />}
  </AbsoluteFill>
);

/* ---------- "Oopsie — zero day" / "Oopsie — every day" ---------- */
const OopsieWord: React.FC<{t: number; a: number; size: number; B: Beat; alt: boolean}> = ({t, a, size, B, alt}) => {
  const cols = alt ? [C.cyan, '#fff', C.butter, '#fff', C.lime, '#fff'] : ['#fff', C.butter, '#fff', C.cyan, '#fff', C.butter];
  return (
    <div style={{display: 'flex', justifyContent: 'center', ...fat(size, '#fff')}}>
      {'OOPSIE'.split('').map((ch, i) => {
        const s = t >= a + i * 0.045 ? spr(t, a + i * 0.045, {damping: 7, stiffness: 200}) : 0;
        const squash = 1 - 0.1 * B.kick * (i % 2 ? 1 : 0.6);
        return <span key={i} style={{display: 'inline-block', color: cols[i], visibility: s > 0 ? 'visible' : 'hidden', transformOrigin: '50% 100%',
          transform: `translateY(${(1 - s) * -90}%) rotate(${(i % 2 ? 5 : -5) + Math.sin(t * 3 + i) * 2}deg) scale(${(0.4 + 0.6 * s) * (2 - squash)}, ${(0.4 + 0.6 * s) * squash})`}}>{ch}</span>;
      })}
    </div>
  );
};
const Card: React.FC<{u: number; size: number; children: React.ReactNode; flip?: number; bg?: string; color?: string}> = ({u, size, children, flip = 1, bg = C.ink, color = '#fff'}) => (
  <div style={{width: size * 0.74, height: size * 1.1, borderRadius: 14 * u, background: bg, border: `${6 * u}px solid ${C.ink}`, boxShadow: `${7 * u}px ${7 * u}px 0 ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.poster, fontSize: size, color, lineHeight: 1, transform: `perspective(${800 * u}px) rotateX(${(1 - flip) * -88}deg)`, position: 'relative', overflow: 'hidden'}}>
    {children}<div style={{position: 'absolute', left: 0, right: 0, top: '50%', height: 4 * u, background: 'rgba(255,255,255,.25)'}} />
  </div>
);
const PZero: React.FC<PP> = ({t, line, B, lay, alt}) => {
  const {u, pick, V} = lay, aO = at(line, 0), aDash = at(line, 1), aZ = at(line, 2), aD = at(line, 3);
  const flip = spr(t, aZ, {damping: 10, stiffness: 160});
  const big = pick(330, 250) * u;
  const sign = (
    <div style={{display: 'flex', flexDirection: V ? 'column' : 'row', alignItems: 'center', gap: pick(34, 16) * u, transform: `rotate(${alt ? 2 : -2}deg)`}}>
      <div style={{background: C.butter, border: `${7 * u}px solid ${C.ink}`, borderRadius: 22 * u, boxShadow: `${9 * u}px ${9 * u}px 0 ${C.ink}`, padding: `${14 * u}px ${24 * u}px ${20 * u}px`, transform: `scale(${spr(t, aO + 0.25, {damping: 12})})`}}>
        <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: 30 * u, color: C.ink, marginBottom: 10 * u}}>days since last oopsie</div>
        <div style={{display: 'flex', gap: 12 * u, justifyContent: 'center'}}>
          {t < aZ ? ['3', '6', '5'].map((d, i) => <Card key={i} u={u} size={pick(150, 130) * u}>{d}</Card>)
            : [0, 1, 2].map((i) => <Card key={i} u={u} size={pick(150, 130) * u} flip={clamp01(flip * 1.4 - i * 0.2)} bg={i === 2 ? C.err : C.ink} color={i === 2 ? '#fff' : '#6B5A85'}>0</Card>)}
        </div>
      </div>
      <div style={{display: 'flex', gap: 26 * u, alignItems: 'baseline'}}>
        <Wd t={t} a={aZ} slam rot={-4} style={poster(pick(250, 220) * u, C.lime)}><span style={{WebkitTextStroke: `${10 * u}px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `${10 * u}px ${10 * u}px 0 ${C.ink}`}}>zero</span></Wd>
        <Wd t={t} a={aD} slam rot={5} style={poster(pick(250, 220) * u, C.butter)}><span style={{WebkitTextStroke: `${10 * u}px ${C.ink}`, paintOrder: 'stroke fill', textShadow: `${10 * u}px ${10 * u}px 0 ${C.ink}`}}>day</span></Wd>
      </div>
    </div>
  );
  return (
    <AbsoluteFill>
      <Sugar t={t} B={B} a={alt ? C.cyan : C.hot} b={alt ? C.lav : C.lav} c={alt ? C.baby : C.butter} burst seed={line.id} />
      <Col lay={lay} gap={pick(24, 40)} style={{flexDirection: alt && !V ? 'column-reverse' : 'column'}}>
        <div style={{position: 'relative'}}>
          <OopsieWord t={t} a={aO} size={big} B={B} alt={alt} />
          {t >= aDash && <div style={{position: 'absolute', right: pick(-150, -30) * u, top: pick(-70, -150) * u, transform: `rotate(${12 + Math.sin(t * 5) * 4}deg) scale(${spr(t, aDash, {damping: 7})})`}}>
            <Face size={pick(250, 210) * u} id={`z${line.id}`} body={C.baby} open={blink(t, 0.3, 1.4)} look={{x: -0.6, y: 0.5}} mouth="o" blush={1} halo={1} />
          </div>}
        </div>
        {sign}
      </Col>
    </AbsoluteFill>
  );
};
const PEveryDay: React.FC<PP> = ({t, line, B, lay}) => {
  const {u, pick} = lay, aO = at(line, 0), aE = at(line, 2), aD = at(line, 3);
  const days = ['MON', 'TUE', 'WED', 'THU', 'FRI', 'SAT', 'SUN'];
  return (
    <AbsoluteFill>
      <Sugar t={t} B={B} a={C.lav} b={C.hot} c={C.cyan} burst seed="every" />
      <Col lay={lay} gap={pick(20, 36)}>
        <OopsieWord t={t} a={aO} size={pick(300, 250) * u} B={B} alt />
        <div style={{display: 'flex', flexWrap: 'wrap', justifyContent: 'center', gap: 14 * u, maxWidth: pick(1500, 900) * u}}>
          {days.map((d, i) => {
            const a = aO + 0.3 + i * Math.max(0.08, (aD - aO) / 9), s = t >= a ? spr(t, a, {damping: 8, stiffness: 230}) : 0;
            return (
              <div key={d} style={{width: pick(170, 190) * u, background: '#fff', border: `${6 * u}px solid ${C.ink}`, borderRadius: 14 * u, boxShadow: `${6 * u}px ${6 * u}px 0 ${C.ink}`, transform: `scale(${s}) rotate(${(rnd(`cal${i}`) - 0.5) * 12}deg)`, overflow: 'hidden', position: 'relative'}}>
                <div style={{background: C.err, color: '#fff', fontFamily: F.pixel, fontWeight: 700, fontSize: 30 * u, borderBottom: `${5 * u}px solid ${C.ink}`}}>{d}</div>
                <div style={{...poster(46 * u, C.hot), padding: `${14 * u}px 0`, transform: 'rotate(-8deg)'}}>oopsie</div>
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', gap: 28 * u}}>
          <Wd t={t} a={aE} slam rot={-3} style={{...fat(pick(200, 170) * u, C.butter)}}>every</Wd>
          <Wd t={t} a={aD} slam rot={4} style={{...fat(pick(200, 170) * u, C.lime)}}>day</Wd>
        </div>
      </Col>
    </AbsoluteFill>
  );
};

/* ---------- "I broke the internet, is that okay?" ---------- */
const Globe: React.FC<{size: number; split: number; t: number}> = ({size, split, t}) => {
  const half = (side: -1 | 1) => (
    <g transform={`translate(${side * split * 26} ${split * 10}) rotate(${side * split * 13} 100 190)`} clipPath={`url(#gl${side})`}>
      <circle cx={100} cy={100} r={88} fill={C.cyan} stroke={C.ink} strokeWidth={8} />
      {[30, 58].map((r) => <ellipse key={r} cx={100} cy={100} rx={r} ry={88} fill="none" stroke={C.ink} strokeWidth={5} />)}
      {[60, 100, 140].map((y) => <path key={y} d={`M${100 - Math.sqrt(88 * 88 - (y - 100) ** 2)} ${y} H${100 + Math.sqrt(88 * 88 - (y - 100) ** 2)}`} stroke={C.ink} strokeWidth={5} />)}
      <path d="M48 62 q20 -18 40 0 t30 10 M120 130 q22 -10 34 8" fill="none" stroke={C.lime} strokeWidth={14} strokeLinecap="round" />
    </g>
  );
  const crack = 'M100 0 L88 40 L112 74 L90 110 L110 150 L96 200';
  return (
    <svg viewBox="0 0 200 200" width={size} height={size} style={{overflow: 'visible', transform: `rotate(${Math.sin(t * 2) * 3}deg)`}}>
      <clipPath id="gl-1"><path d={`${crack} L-40 200 L-40 0Z`} /></clipPath>
      <clipPath id="gl1"><path d={`${crack} L240 200 L240 0Z`} /></clipPath>
      {half(-1)}{half(1)}
    </svg>
  );
};
const PBroke: React.FC<PP> = ({t, line, B, lay, alt}) => {
  const {u, pick, V, W, H} = lay, aI = at(line, 0), aB = at(line, 1), aT = at(line, 2), aN = at(line, 3), aIs = at(line, 4), aTh = at(line, 5), aOk = at(line, 6);
  const split = spr(t, aB, {damping: 7, stiffness: 180}), shake = t >= aB ? jit('brk', t, 14 * u * Math.max(0, 1 - (t - aB) * 3), 30) : 0;
  const press = t >= aOk + 0.25;
  return (
    <AbsoluteFill style={{transform: `translate(${shake}px, ${shake * 0.6}px)`}}>
      <Sugar t={t} B={B} a={alt ? C.plum : C.ink} b={C.w95title} c={C.hot} seed="broke" />
      <div style={{position: 'absolute', left: pick(alt ? W * 0.58 : W * 0.06, W * 0.5 - 250 * u), top: pick(H * 0.1, H * 0.13), transform: `scale(${1 + 0.05 * B.kick})`}}>
        <Globe size={pick(520, 500) * u} split={split} t={t} />
        {split > 0.5 && <div style={{position: 'absolute', left: '26%', top: '34%', transform: `scale(${spr(t, aN + 0.2, {damping: 8})}) rotate(-24deg)`}}><Bandaid size={pick(260, 250) * u} /></div>}
      </div>
      <div style={{position: 'absolute', left: pick(alt ? W * 0.06 : W * 0.4, W * 0.06), right: pick(alt ? W * 0.44 : W * 0.05, W * 0.06), top: pick(H * 0.05, H * 0.4), textAlign: V ? 'center' : 'left'}}>
        <div><Wd t={t} a={aI} style={blob(pick(120, 110) * u)}>I</Wd></div>
        <div><Wd t={t} a={aB} slam rot={-5} style={fat(pick(280, 290) * u, C.hot)}>BROKE</Wd></div>
        <div style={{display: 'flex', gap: 24 * u, alignItems: 'baseline', justifyContent: V ? 'center' : 'flex-start', marginTop: 10 * u}}>
          <Wd t={t} a={aT} style={blob(pick(110, 100) * u)}>the</Wd>
          <Wd t={t} a={aN} rot={2} style={blob(pick(150, 124) * u, C.cyan)}>internet,</Wd>
        </div>
      </div>
      {t >= aIs - 0.12 && (
        <div style={{position: 'absolute', left: pick(alt ? W * 0.1 : W * 0.5, W * 0.5 - 430 * u), top: pick(H * 0.69, H * 0.67)}}>
          <Win x={0} y={0} w={pick(760, 860) * u} title="question.exe" u={u} pop={spr(t, aIs - 0.12, {damping: 11})} tone="lav" rot={alt ? 2 : -2}>
            <div style={{padding: `${18 * u}px ${28 * u}px ${24 * u}px`, display: 'flex', flexDirection: 'column', gap: 16 * u, alignItems: 'center'}}>
              <div style={{display: 'flex', gap: 20 * u, fontFamily: F.blob, fontWeight: 700, fontSize: pick(76, 96) * u, color: C.ink}}>
                <Wd t={t} a={aIs}>is</Wd><Wd t={t} a={aTh}>that</Wd><Wd t={t} a={aOk} style={{color: C.hot}} rot={-4}>okay?</Wd>
              </div>
              <div style={{display: 'flex', gap: 22 * u, position: 'relative'}}>
                <Btn u={u * pick(1.05, 1.3)} primary pressed={press}>yes</Btn><Btn u={u * pick(1.05, 1.3)}>also yes</Btn>
                <Cursor size={64 * u} style={{position: 'absolute', left: lerp(300, 40, tw(t, aOk, 0.25, 0, 1, EASE.inOut)) * u, top: lerp(90, 26, tw(t, aOk, 0.25, 0, 1, EASE.inOut)) * u}} />
              </div>
            </div>
          </Win>
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- "Don't be mad, I was only playing" ---------- */
const PPlay: React.FC<PP> = ({t, line, B, lay, alt}) => {
  const {u, pick, V, W, H} = lay, a = (i: number) => at(line, i);
  const cols = [C.hot, C.cyan, C.butter, C.lime, C.lav, C.hot, C.cyan], bs = pick(150, 124) * u;
  const calm = spr(t, a(2) + 0.35, {damping: 12});
  return (
    <AbsoluteFill>
      <Sugar t={t} B={B} a={alt ? '#FFE9A8' : C.butter} b={C.baby} c={alt ? C.cyan : '#fff'} burst seed="play" />
      <div style={{position: 'absolute', left: pick(alt ? W * 0.7 : W * 0.05, W * 0.5 - 230 * u), top: pick(H * 0.08, H * 0.12), transform: `translateY(${Math.sin(t * 3) * 10 * u}px) rotate(${alt ? 6 : -6}deg)`}}>
        <Face size={pick(470, 460) * u} id={`play${line.id}`} body={C.baby} open={blink(t, 0.9, 2)} look={{x: alt ? -0.6 : 0.6, y: 0.4}} pupil={1.15} mouth="wobble" wob={Math.sin(t * 10)} blush={1} tears={clamp01((t - a(0)) * 0.9)} halo={1} brow={-0.8} sparkle={0.8} />
      </div>
      <div style={{position: 'absolute', left: pick(alt ? W * 0.05 : W * 0.33, W * 0.05), right: pick(alt ? W * 0.3 : W * 0.04, W * 0.05), top: pick(H * 0.08, H * 0.4), textAlign: 'center'}}>
        <div style={{display: 'flex', gap: 26 * u, justifyContent: 'center', alignItems: 'baseline'}}>
          <Wd t={t} a={a(0)} style={blob(pick(130, 120) * u)}>Don't</Wd><Wd t={t} a={a(1)} style={blob(pick(130, 120) * u)}>be</Wd>
        </div>
        <div style={{position: 'relative', display: 'inline-block'}}>
          <Wd t={t} a={a(2)} slam style={{...poster(pick(330, 320) * u, '#fff'), background: C.err, padding: `0 ${40 * u}px`, border: `${9 * u}px solid ${C.ink}`, boxShadow: `${10 * u}px ${10 * u}px 0 ${C.ink}`, transform: undefined}}>
            <span style={{display: 'inline-block', transform: `translateX(${jit('mad', t, 7 * u * (1 - calm), 30)}px)`}}>mad,</span>
          </Wd>
          {t >= a(2) + 0.35 && <div style={{position: 'absolute', right: -60 * u, top: -50 * u, transform: `scale(${calm}) rotate(16deg)`}}><Heart size={170 * u} /></div>}
        </div>
        <div style={{display: 'flex', gap: 22 * u, justifyContent: 'center', alignItems: 'baseline', marginTop: 20 * u}}>
          {['I', 'was', 'only'].map((w, i) => <Wd key={w} t={t} a={a(3 + i)} style={blob(pick(100, 96) * u, C.ink)}><span style={{WebkitTextStroke: '0', textShadow: 'none', color: C.ink}}>{w}</span></Wd>)}
        </div>
        <div style={{display: 'flex', gap: 8 * u, justifyContent: 'center', marginTop: 14 * u, flexWrap: V ? 'wrap' : 'nowrap'}}>
          {'PLAYING'.split('').map((ch, i) => {
            const st = a(6) + i * 0.05, s = t >= st ? spr(t, st, {damping: 7, stiffness: 190}) : 0;
            return <div key={i} style={{width: bs, height: bs, borderRadius: 18 * u, background: cols[i], border: `${7 * u}px solid ${C.ink}`, boxShadow: `${7 * u}px ${7 * u}px 0 ${C.ink}`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: F.fat, fontSize: bs * 0.74, color: '#fff', WebkitTextStroke: `${6 * u}px ${C.ink}`, paintOrder: 'stroke fill',
              visibility: s > 0 ? 'visible' : 'hidden', transform: `translateY(${(1 - s) * -220 * u + (i % 2 ? -1 : 1) * 10 * u * B.kick}px) rotate(${(1 - s) * (i % 2 ? 120 : -120) + (rnd(`blk${i}`) - 0.5) * 16}deg)`}}>{ch}</div>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- "I can't hear you, the line keeps fading" ---------- */
const PFade: React.FC<PP> = ({t, line, B, lay, end}) => {
  const {u, pick, W, H} = lay, a = (i: number) => at(line, i);
  const prog = clamp01((t - a(4)) / Math.max(0.5, end - a(4)));
  const bars = 5 - Math.floor(prog * 5.4);
  const amp = (1 - prog) * 60 * u;
  const pts = Array.from({length: 60}).map((_, i) => `${(i / 59) * W},${Math.sin(i * 0.9 + t * 14) * amp * (0.4 + 0.6 * Math.sin(i * 0.31 + t * 3) ** 2)}`).join(' ');
  return (
    <AbsoluteFill>
      <Sugar t={t} B={B} a={C.plum} b={C.w95title} c={C.ink} seed="fade" />
      <div style={{position: 'absolute', right: W * 0.06, top: pick(H * 0.08, H * 0.13), display: 'flex', gap: 12 * u, alignItems: 'flex-end'}}>
        {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{width: 34 * u, height: (40 + i * 34) * u, borderRadius: 8 * u, border: `${6 * u}px solid ${C.ink}`, background: i < bars ? C.lime : 'rgba(255,255,255,.12)', transform: i === bars ? `translateY(${jit(`bar${i}`, t, 4 * u, 20)}px)` : undefined}} />)}
      </div>
      <svg width={W} height={200 * u} viewBox={`0 ${-100 * u} ${W} ${200 * u}`} style={{position: 'absolute', left: 0, top: pick(H * 0.47, H * 0.45), overflow: 'visible'}}>
        <polyline points={pts} fill="none" stroke={C.ink} strokeWidth={16 * u} strokeLinejoin="round" />
        <polyline points={pts} fill="none" stroke={C.cyan} strokeWidth={7 * u} strokeLinejoin="round" />
      </svg>
      <div style={{position: 'absolute', left: W * 0.05, right: W * 0.05, top: pick(H * 0.1, H * 0.16), textAlign: 'center'}}>
        <div style={{display: 'flex', gap: 26 * u, justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap'}}>
          <Wd t={t} a={a(0)} style={blob(pick(130, 110) * u)}>I</Wd><Wd t={t} a={a(1)} style={blob(pick(130, 110) * u)}>can't</Wd>
          <Wd t={t} a={a(2)} slam rot={-4} style={fat(pick(290, 230) * u, C.cyan)}>HEAR</Wd><Wd t={t} a={a(3)} style={blob(pick(130, 110) * u)}>you,</Wd>
        </div>
      </div>
      <div style={{position: 'absolute', left: W * 0.05, right: W * 0.05, top: pick(H * 0.6, H * 0.56), textAlign: 'center'}}>
        <div style={{display: 'flex', gap: 24 * u, justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap'}}>
          {['the', 'line', 'keeps'].map((w, i) => <Wd key={w} t={t} a={a(4 + i)} style={{...blob(pick(120, 104) * u), opacity: 1 - i * 0.14}}>{w}</Wd>)}
        </div>
        <div style={{display: 'flex', justifyContent: 'center', ...fat(pick(250, 196) * u, C.hot), visibility: t >= a(7) ? 'visible' : 'hidden'}}>
          {'FADING'.split('').map((ch, i) => {
            const k = clamp01((t - a(7)) * 2.4 - i * 0.12);
            const fade = clamp01(1 - i * 0.16 - clamp01((t - a(7) - 0.4) / Math.max(0.3, end - a(7) - 0.4)) * 0.6);
            return <span key={i} style={{display: 'inline-block', opacity: k * fade, transform: `translateY(${(1 - k) * 40 + i * 5}%) scale(${1 - i * 0.04})`, letterSpacing: `${i * 0.02}em`}}>{ch}</span>;
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- "Look at my big eyes, don't look away" ---------- */
const PEyes: React.FC<PP> = ({t, line, B, lay, end}) => {
  const {u, pick, W, H} = lay, a = (i: number) => at(line, i);
  const zoom = tw(t, a(0), Math.max(0.8, end - a(0)), 0, 1, EASE.out), big = spr(t, a(3), {damping: 9});
  const size = lerp(pick(900, 900), pick(1650, 1500), zoom) * u * (1 + 0.03 * B.kick);
  return (
    <AbsoluteFill style={{background: C.hot, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: '50%', top: '50%', width: '260%', aspectRatio: '1', transform: `translate(-50%,-50%) rotate(${-t * 22}deg)`, background: `repeating-conic-gradient(${C.baby} 0 10deg, ${C.hot} 10deg 20deg)`, borderRadius: '50%'}} />
      <div style={{position: 'absolute', left: '50%', top: '50%', width: '150%', aspectRatio: '1', transform: 'translate(-50%,-50%)', background: `radial-gradient(circle, ${C.baby} 0%, rgba(255,194,236,.9) 30%, transparent 62%)`}} />
      <div style={{position: 'absolute', left: W / 2 - size / 2, top: pick(H * 0.52, H * 0.47) - size * 0.4}}>
        <Face size={size} id="bigeyes" open={1} look={{x: Math.sin(t * 1.7) * 0.12, y: Math.cos(t * 1.3) * 0.1}} pupil={1 + 0.22 * big + 0.05 * B.kick} sparkle={big} blush={1} mouth="cat" tears={0} />
      </div>
      <div style={{position: 'absolute', left: W * 0.04, right: W * 0.04, top: pick(H * 0.05, H * 0.125), display: 'flex', gap: 22 * u, justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap'}}>
        {['Look', 'at', 'my'].map((w, i) => <Wd key={w} t={t} a={a(i)} style={blob(pick(120, 104) * u)}>{w}</Wd>)}
        <Wd t={t} a={a(3)} slam rot={-5} style={fat(pick(210, 180) * u, C.butter)}>BIG</Wd>
        <Wd t={t} a={a(4)} slam rot={4} style={fat(pick(210, 180) * u, C.cyan)}>EYES,</Wd>
      </div>
      <div style={{position: 'absolute', left: W * 0.04, right: W * 0.04, bottom: pick(H * 0.06, H * 0.2), display: 'flex', gap: 22 * u, justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap'}}>
        <Wd t={t} a={a(5)} style={blob(pick(120, 108) * u)}>don't</Wd><Wd t={t} a={a(6)} style={blob(pick(120, 108) * u)}>look</Wd>
        <Wd t={t} a={a(7)} slam rot={-3} style={fat(pick(190, 170) * u, C.lime)}>AWAY</Wd>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- "I'm sorry, I'm sorry, I'm sorry... ish" ---------- */
const PSorry: React.FC<PP> = ({t, line, B, lay, alt}) => {
  const {u, pick, V, W, H} = lay, a = (i: number) => at(line, i);
  const S = pick(230, 210) * u;
  const stamps: {im: number; so: number; el: (s: number) => React.ReactNode; rot: number}[] = [
    {im: a(0), so: a(1), rot: -6, el: () => <span style={fat(S, C.hot)}>SORRY</span>},
    {im: a(2), so: a(3), rot: 4, el: () => <span style={{...poster(S * 1.05, '#fff'), background: C.err, padding: `0 ${30 * u}px`, border: `${9 * u}px solid ${C.ink}`, boxShadow: `${10 * u}px ${10 * u}px 0 ${C.ink}`, display: 'inline-block'}}>sorry</span>},
    {im: a(4), so: a(5), rot: -3, el: () => <span style={{fontFamily: F.kid, fontWeight: 700, fontSize: S * 1.05, color: C.crayonInk, background: C.butter, padding: `0 ${34 * u}px ${10 * u}px`, boxShadow: `${8 * u}px ${10 * u}px 0 rgba(18,8,31,.35)`, display: 'inline-block', lineHeight: 1}}>sorry</span>},
  ];
  const aIsh = a(6), ish = spr(t, aIsh, {damping: 6, stiffness: 200});
  return (
    <AbsoluteFill>
      <Sugar t={t} B={B} a={alt ? C.lav : C.baby} b={'#fff'} c={alt ? C.cyan : C.hot} burst={t >= aIsh} seed="sorry" />
      <div style={{position: 'absolute', left: W * 0.04, right: W * 0.04, top: pick(H * 0.05, H * 0.13), bottom: pick(H * 0.05, H * 0.2), display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: pick(6, 26) * u}}>
        {stamps.map((s, i) => (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 26 * u, alignSelf: V ? 'center' : (['flex-start', 'center', 'flex-end'] as const)[i], marginLeft: pick(i === 0 ? W * 0.06 : 0, 0), marginRight: pick(i === 2 ? W * 0.14 : 0, 0)}}>
            <Wd t={t} a={s.im} style={blob(pick(100, 92) * u)}>I'm</Wd>
            <Wd t={t} a={s.so} slam rot={s.rot} cfg={{damping: 11, stiffness: 280}}><span style={{display: 'inline-block', transform: `scale(${1 + 0.04 * B.kick})`}}>{s.el(1)}</span></Wd>
          </div>
        ))}
      </div>
      {t >= aIsh && (
        <div style={{position: 'absolute', right: pick(W * 0.05, W * 0.08), bottom: pick(H * 0.1, H * 0.22), transform: `rotate(${-10 + (1 - ish) * 40}deg) scale(${ish})`, transformOrigin: '100% 100%', display: 'flex', alignItems: 'center', gap: 10 * u}}>
          <span style={{fontFamily: F.kid, fontWeight: 700, fontSize: pick(170, 160) * u, color: C.lime, WebkitTextStroke: `${12 * u}px ${C.ink}`, paintOrder: 'stroke fill', lineHeight: 1}}>...ish</span>
          <Face size={pick(210, 190) * u} id={`ish${line.id}`} body={C.baby} open={Math.floor((t - aIsh) * 3) % 3 === 1 ? 0.1 : 1} look={{x: -0.7, y: 0}} mouth="smile" blush={1} brow={0.7} />
        </div>
      )}
    </AbsoluteFill>
  );
};

/* ---------- "Patch me up and make a wish" ---------- */
const PPatch: React.FC<PP> = ({t, line, B, lay, alt, end}) => {
  const {u, pick, W, H} = lay, a = (i: number) => at(line, i);
  const p1 = spr(t, a(0), {damping: 9, stiffness: 240}), p2 = spr(t, a(2), {damping: 9, stiffness: 240}), wish = t >= a(6) ? spr(t, a(6), {damping: 8}) : 0;
  const bs = pick(1500, 1250) * u, crack = 'M0 50 L14 38 L24 60 L38 30 L52 64 L66 36 L80 58 L100 44';
  const fly = tw(t, a(4), Math.max(0.4, a(6) - a(4)), 0, 1, EASE.inOut);
  return (
    <AbsoluteFill>
      <Sugar t={t} B={B} a={alt ? C.cyan : C.lav} b={C.baby} c={'#fff'} seed="patch" />
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{position: 'absolute', inset: 0, width: '100%', height: '100%'}}>
        <path d={crack} fill="none" stroke={C.ink} strokeWidth={2.6} vectorEffect="non-scaling-stroke" style={{strokeWidth: 22 * u}} strokeLinejoin="miter" />
        <path d={crack} fill="none" stroke={C.night} vectorEffect="non-scaling-stroke" style={{strokeWidth: 9 * u}} strokeLinejoin="miter" />
      </svg>
      {[{s: p1, r: -24, on: t >= a(0)}, {s: p2, r: 22, on: t >= a(2)}].map((b, i) => b.on && (
        <div key={i} style={{position: 'absolute', left: W / 2 - bs / 2, top: H * 0.5 - bs / 2, transform: `scale(${1 + (1 - Math.min(1, b.s)) * 1.2}) rotate(${b.r}deg)`, opacity: Math.min(1, b.s * 3)}}><Bandaid size={bs} sw={2.2} /></div>
      ))}
      <div style={{position: 'absolute', left: W * 0.04, right: W * 0.04, top: pick(H * 0.3, H * 0.4), display: 'flex', gap: 26 * u, justifyContent: 'center', alignItems: 'baseline', transform: 'rotate(-4deg)'}}>
        <Wd t={t} a={a(0)} slam style={fat(pick(250, 190) * u, C.hot)}>PATCH</Wd>
        <Wd t={t} a={a(1)} style={blob(pick(130, 110) * u)}>me</Wd><Wd t={t} a={a(2)} style={blob(pick(150, 124) * u, C.butter)}>up</Wd>
      </div>
      <div style={{position: 'absolute', left: W * 0.04, right: W * 0.04, top: pick(H * 0.66, H * 0.6), display: 'flex', gap: 22 * u, justifyContent: 'center', alignItems: 'baseline', flexWrap: 'wrap'}}>
        {['and', 'make', 'a'].map((w, i) => <Wd key={w} t={t} a={a(3 + i)} style={blob(pick(110, 104) * u)}>{w}</Wd>)}
        <Wd t={t} a={a(6)} slam rot={-5} style={fat(pick(260, 230) * u, C.butter)}>WISH</Wd>
      </div>
      {t >= a(4) && <div style={{position: 'absolute', left: lerp(-200 * u, W * 0.8, fly), top: lerp(H * 0.2, pick(H * 0.08, H * 0.16), fly) - Math.sin(fly * Math.PI) * 120 * u, transform: `rotate(${t * 220}deg) scale(${1 + wish * 0.8})`}}><Star size={170 * u} /></div>}
      {wish > 0 && Array.from({length: 14}).map((_, i) => { const ang = (i / 14) * 6.28, d = wish * (220 + rnd(`w${i}`) * 420) * u + (t - a(6)) * 80 * u; return <div key={i} style={{position: 'absolute', left: W * 0.8 + 85 * u + Math.cos(ang) * d, top: pick(H * 0.08, H * 0.16) + 85 * u + Math.sin(ang) * d, opacity: clamp01(1.6 - (t - a(6)) * 0.9)}}><Sparkle size={(40 + rnd(`ws${i}`) * 70) * u} color={i % 2 ? '#fff' : C.butter} stroke={C.ink} sw={5} /></div>; })}
      {t > end - 0.3 && <AbsoluteFill style={{background: '#fff', opacity: tw(t, end - 0.3, 0.3, 0, 0.0)}} />}
    </AbsoluteFill>
  );
};

/* ---------- "I'll be good tomorrow, not today" ---------- */
const PTomorrow: React.FC<PP> = ({t, line, B, lay}) => {
  const {u, pick, W, H} = lay, a = (i: number) => at(line, i);
  const tick = spr(t, a(3) + 0.1, {damping: 8}), no = spr(t, a(5), {damping: 10, stiffness: 260});
  const Row: React.FC<{label: string; on: boolean; cross: boolean; a: number}> = ({label, on, cross, a: aa}) => (
    <div style={{display: 'flex', alignItems: 'center', gap: 24 * u, transform: `scale(${spr(t, aa - 0.3, {damping: 12})})`, transformOrigin: '0 50%'}}>
      <div style={{width: 110 * u, height: 110 * u, borderRadius: 20 * u, background: '#fff', border: `${8 * u}px solid ${C.ink}`, boxShadow: `${7 * u}px ${7 * u}px 0 ${C.ink}`, position: 'relative'}}>
        {on && <svg viewBox="0 0 100 100" style={{position: 'absolute', inset: -10 * u, overflow: 'visible', transform: `scale(${tick})`}}><path d="M16 54 L42 80 L92 14" fill="none" stroke={C.lime} strokeWidth={22} strokeLinecap="round" strokeLinejoin="round" /><path d="M16 54 L42 80 L92 14" fill="none" stroke={C.ink} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" opacity={0.25} /></svg>}
        {cross && t >= a(5) && <svg viewBox="0 0 100 100" style={{position: 'absolute', inset: 0, transform: `scale(${1 + (1 - Math.min(1, no)) * 1.5})`}}><path d="M18 18 L82 82 M82 18 L18 82" stroke={C.err} strokeWidth={20} strokeLinecap="round" /></svg>}
      </div>
      <span style={{fontFamily: F.pixel, fontWeight: 700, fontSize: 54 * u, color: C.ink}}>{label}</span>
    </div>
  );
  return (
    <AbsoluteFill>
      <Sugar t={t} B={B} a={C.butter} b={C.lime} c={C.baby} burst seed="tom" />
      <Col lay={lay} gap={pick(8, 22)}>
        <div style={{display: 'flex', gap: 22 * u, alignItems: 'baseline'}}>
          {["I'll", 'be', 'good'].map((w, i) => <Wd key={w} t={t} a={a(i)} style={blob(pick(140, 116) * u, i === 2 ? C.lime : '#fff')}>{w}</Wd>)}
        </div>
        <Wd t={t} a={a(3)} slam rot={-4} style={fat(pick(250, 172) * u, C.hot)}>TOMORROW,</Wd>
        <div style={{display: 'flex', gap: pick(60, 26) * u, alignItems: 'center', flexDirection: lay.V ? 'column' : 'row', marginTop: 16 * u}}>
          <div style={{background: 'rgba(255,255,255,.75)', border: `${7 * u}px solid ${C.ink}`, borderRadius: 22 * u, padding: `${20 * u}px ${30 * u}px`, display: 'flex', flexDirection: 'column', gap: 16 * u, transform: 'rotate(-2deg)'}}>
            <Row label="be good: tomorrow" on cross={false} a={a(3)} />
            <Row label="be good: today" on={false} cross a={a(4)} />
          </div>
          <div style={{display: 'flex', gap: 22 * u, alignItems: 'baseline'}}>
            <Wd t={t} a={a(4)} style={blob(pick(150, 130) * u)}>not</Wd>
            <Wd t={t} a={a(5)} slam rot={5} style={{...poster(pick(250, 220) * u, '#fff'), background: C.err, padding: `0 ${26 * u}px`, border: `${9 * u}px solid ${C.ink}`, boxShadow: `${10 * u}px ${10 * u}px 0 ${C.ink}`}}>today</Wd>
          </div>
        </div>
      </Col>
      <div style={{position: 'absolute', right: pick(W * 0.04, W * 0.06), top: pick(H * 0.06, H * 0.12), transform: `rotate(10deg) translateY(${Math.sin(t * 4) * 8 * u}px)`}}>
        <Face size={pick(260, 220) * u} id="tom" body={C.baby} open={blink(t, 0.2, 1.6)} look={{x: -0.7, y: 0.5}} mouth="smile" blush={1} brow={0.8} halo={clamp01(1 - no * 0.7)} />
      </div>
    </AbsoluteFill>
  );
};

/* ---------- pop-up "ads" that pile up on snares in chorus 2 and 3 ---------- */
const ADS = ['you won!! (an outage)', 'download more RAM', 'claim 1 free apology', 'hot single servers near you', 'is your password "password"?', 'congrats, visitor #0', 'doctors hate this one patch', 'click to un-break'];
const Ads: React.FC<{t: number; B: Beat; lay: Lay; start: number; end: number; density: number}> = ({t, B, lay, start, end, density}) => {
  const {u, W, H, V} = lay, n = Math.floor(((end - start) / B.spb) * density);
  return (
    <>
      {Array.from({length: n}).map((_, i) => {
        const a = start + (i + 0.5) * ((end - start) / n) + B.spb * 0.5;
        if (t < a || t > a + B.spb * 5) return null;
        // ads hug the four corners and hang partly off-frame, so they never sit on the lyric
        const corner = i % 4, w = (V ? 360 : 340) * u, life = (t - a) / (B.spb * 5);
        const x = corner % 2 ? W - w * (0.62 + rnd(`ax${i}`) * 0.3) : -w * (0.08 + rnd(`ax${i}`) * 0.3);
        const y = corner < 2 ? (V ? 36 : -8 + rnd(`ay${i}`) * 30) * u : H - (V ? 250 : 120 + rnd(`ay${i}`) * 30) * u;
        return (
          <Win key={i} x={x} y={y} w={w} title="ad.exe" u={u * 0.7} pop={spr(t, a, {damping: 9, stiffness: 240})} rot={(rnd(`ar${i}`) - 0.5) * 12} tone={(['pink', 'lime', 'err', 'lav'] as const)[i % 4]} z={30} opacity={clamp01((1 - life) * 4)}>
            <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: 26 * u, color: C.ink, padding: `${10 * u}px ${12 * u}px`, textAlign: 'center', background: i % 2 ? C.butter : '#fff'}}>{ADS[i % ADS.length]}</div>
          </Win>
        );
      })}
    </>
  );
};

const PANELS: Record<string, React.FC<PP>> = {a: PZero, b: PBroke, c: PPlay, d: PFade, e: PZero, f: PEyes, g: PSorry, h: PPatch, f1: PEveryDay, f2: PTomorrow, f3: PSorry, f4: PPatch};

export const Chorus: React.FC<{which: 1 | 2 | 3}> = ({which}) => {
  const t = useT();
  const lay = useLayout();
  const {W, H, u} = lay;
  const B = beatAt(t);
  const secId: SectionId = which === 1 ? 'chorus1' : which === 2 ? 'chorus2' : 'final';
  const sec = SEC(secId);
  const ids = which === 3 ? ['f1', 'f2', 'f3', 'f4'] : ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h'].map((k) => `c${which}${k}`);
  const lines = ids.map(L);
  const cuts = lines.map((l, i) => (i === 0 ? sec.start : l.start - 0.1));
  const idx = Math.max(0, cuts.filter((c) => t >= c).length - 1);
  const line = lines[idx], key = which === 3 ? ids[idx] : ids[idx].slice(2);
  const Panel = PANELS[key];
  const end = idx + 1 < cuts.length ? cuts[idx + 1] : sec.end;
  const since = t - cuts[idx];
  const punch = 1 + 0.06 * Math.max(0, 1 - since * 7);
  return (
    <AbsoluteFill style={{background: C.hot, overflow: 'hidden'}}>
      <AbsoluteFill style={{transform: `scale(${punch})`}}>
        <Panel t={t} line={line} B={B} lay={lay} alt={which === 2 ? key !== 'e' : key === 'e'} end={end} />
      </AbsoluteFill>
      <Confetti t={t} n={which === 1 ? 18 : 30} seed={`ch${which}`} W={W} H={H} size={70 * u} kinds={['sparkle', 'heart', 'star']} colors={['#fff', C.butter, C.cyan, C.hot, C.lime]} rise={60} />
      {which !== 1 && <Ads t={t} B={B} lay={lay} start={sec.start + B.spb * 2} end={sec.end - B.spb * 2} density={which === 2 ? 0.34 : 0.5} />}
      <Grain t={t} opacity={0.1} />
      {since < 0.1 && idx > 0 && <AbsoluteFill style={{background: '#fff', opacity: (1 - since / 0.1) * 0.35}} />}
      {t - sec.start < 0.16 && <AbsoluteFill style={{background: '#fff', opacity: 1 - (t - sec.start) / 0.16}} />}
    </AbsoluteFill>
  );
};
