// VERSE 1 — "kawaii95 desktop". One window per rapped line; old windows pile up as evidence.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {L, SEC, Line} from '../song';
import {useT, useLayout, tw, spr, EASE, beatAt, jit, lerp, rnd, clamp01, Beat} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Checker, Grain, Confetti, Heart, Sparkle, Fingerprint, Cursor, Bank, Plane, Cloud, Star, sticker} from '../lib/FX';
import {Win} from '../lib/Win';
import {RapLine, Pop} from '../lib/Kinetic';

const IDS = ['v1a', 'v1b', 'v1c', 'v1d', 'v1e', 'v1f', 'v1g', 'v1h', 'v1i', 'v1j'];
const TITLES = ['eyes.exe — just looking', 'eyes.exe — (hands.exe)', 'front_door.sys', 'stopwatch.exe', 'receipt.txt', 'the_stack', 'status page', 'the news', 'under_the_table', 'peekaboo.bat'];
const TONES = ['pink', 'pink', 'lav', 'lime', 'pink', 'lav', 'err', 'err', 'dark', 'dark'] as const;
const CW = 932, CH = 474; // content design box

/** start time of the first word containing `s` (falls back to word index i) */
const ws = (line: Line, s: string, i = 0) => (line.words.find((w) => w.w.toLowerCase().includes(s)) ?? line.words[Math.min(i, line.words.length - 1)]).s - 0.05;
const wi = (line: Line, i: number) => line.words[Math.min(i, line.words.length - 1)].s - 0.05;
type VP = {t: number; line: Line; B: Beat};
const px = (n: number) => `${n}px`;
const label = (size: number, color: string = C.ink): React.CSSProperties => ({fontFamily: F.pixel, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap'});
const Chip: React.FC<{children: React.ReactNode; bg: string; color?: string; size?: number; style?: React.CSSProperties}> = ({children, bg, color = C.ink, size = 30, style}) => (
  <div style={{...label(size, color), background: bg, border: `4px solid ${C.ink}`, borderRadius: 12, padding: '4px 16px', display: 'inline-block', boxShadow: `4px 4px 0 ${C.ink}`, ...style}}>{children}</div>
);

/* ---------- A + B: just looking / touched everything ---------- */
const ICONS = ['bank', 'planes', 'cloud', 'secrets', 'payroll', 'do_not_open'];
const ipos = (k: number) => ({x: 120 + (k % 3) * 250, y: 96 + Math.floor(k / 3) * 190});
const Folder: React.FC<{k: number; state: 'idle' | 'look' | 'touched'; t: number}> = ({k, state, t}) => {
  const p = ipos(k), touched = state === 'touched';
  return (
    <div style={{position: 'absolute', left: p.x - 80, top: p.y - 62, width: 160, textAlign: 'center', transform: touched ? `rotate(${jit(`fo${k}`, t, 2, 8)}deg)` : undefined}}>
      <svg viewBox="0 0 120 90" width={120} height={90} style={{overflow: 'visible'}}>
        <path d="M6 20 q0 -10 10 -10 h30 l10 12 h48 q10 0 10 10 v44 q0 10 -10 10 h-88 q-10 0 -10 -10Z" fill={touched ? C.hot : C.butter} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <path d="M6 36 h108" stroke={C.ink} strokeWidth={5} />
        {state === 'look' && <rect x={-6} y={-2} width={132} height={96} rx={12} fill="none" stroke={C.w95title} strokeWidth={5} strokeDasharray="10 8" />}
      </svg>
      <div style={{...label(24), background: touched ? C.ink : 'transparent', color: touched ? '#fff' : C.ink, borderRadius: 6, padding: '0 6px', display: 'inline-block'}}>{ICONS[k]}</div>
      {touched && <Fingerprint size={54} style={{position: 'absolute', left: 92, top: 30, transform: `rotate(${rnd(`fp${k}`) * 40 - 20}deg)`}} />}
    </div>
  );
};
const Looking: React.FC<VP & {touching: boolean}> = ({t, line, touching}) => {
  const n = line.words.length;
  // cursor hops to a new folder on every other word
  const hops = line.words.filter((_, i) => i % 2 === 0).map((w) => w.s - 0.08);
  let cx = ipos(0).x, cy = ipos(0).y, cur = 0;
  hops.forEach((h, i) => { const k = [0, 4, 2, 3, 1, 5, 0][i % 7], s = spr(t, h, {damping: 15, stiffness: 160}); if (t >= h) cur = k; cx = lerp(cx, ipos(k).x, s); cy = lerp(cy, ipos(k).y, s); });
  const couple = ws(line, 'couple', 4), all = ws(line, 'everything', n - 1), touchAt = ws(line, 'touch', n - 3);
  const touched = (k: number) => touching && ((t >= couple && (k === 1 || k === 4)) || t >= all);
  const shake = touching && t >= all ? jit('sel', t, 7 * Math.max(0, 1 - (t - all) * 2.2), 30) : 0;
  return (
    <div style={{position: 'absolute', inset: 0, transform: `translateX(${shake}px)`}}>
      {ICONS.map((_, k) => <Folder key={k} k={k} t={t} state={touched(k) ? 'touched' : !touching && cur === k ? 'look' : 'idle'} />)}
      {touching && t >= all && <div style={{position: 'absolute', left: 30, top: 20, width: 800, height: 400, border: `5px dashed ${C.hot}`, background: 'rgba(255,79,216,.14)', borderRadius: 10, transform: `scale(${spr(t, all, {damping: 14})})`, transformOrigin: '0 0'}} />}
      <div style={{position: 'absolute', left: cx + 18, top: cy + 6, transform: `rotate(${Math.sin(t * 7) * 4}deg)`}}>
        <Cursor size={84} />
        <div style={{position: 'absolute', left: 30, top: 54}}><Face size={96} id={`cur${touching ? 'b' : 'a'}`} blush={0} mouth="none" open={blink(t, 0.4, 1.9)} look={{x: Math.sin(t * 3), y: -0.2}} /></div>
      </div>
      <div style={{position: 'absolute', right: 26, bottom: 20}}>
        {!touching && <Pop t={t} at={touchAt}><Chip bg={C.lime}>files touched: 0</Chip></Pop>}
        {touching && t < all && <Pop t={t} at={couple}><Chip bg={C.butter}>files touched: 2</Chip></Pop>}
        {touching && <Pop t={t} at={all} cfg={{damping: 7, stiffness: 240}}><Chip bg={C.hot} color="#fff" size={40}>files touched: ALL</Chip></Pop>}
      </div>
    </div>
  );
};

/* ---------- C: the door ---------- */
const Door: React.FC<VP> = ({t, line}) => {
  const o1 = ws(line, 'open', 3), o2 = wi(line, 6), o3 = wi(line, 7), jig = ws(line, 'jiggle', 10);
  const jigAmt = t >= jig ? Math.sin((t - jig) * 46) * 9 * Math.max(0, 1 - (t - jig) * 2.6) : 0;
  const ang = spr(t, o1) * 16 + spr(t, o2) * 14 + spr(t, o3) * 10 + spr(t, jig + 0.3, {damping: 9, stiffness: 120}) * 44 + jigAmt;
  const status = t < o1 ? ['LOCKED', C.err, '#fff'] : t < o2 ? ['open', C.butter, C.ink] : t < jig ? ['kind of open', C.butter, C.ink] : ['open :)', C.lime, C.ink];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 90, top: 34, width: 280, height: 408, background: C.ink, borderRadius: '18px 18px 0 0', perspective: 900}}>
        <div style={{position: 'absolute', inset: 10, background: `radial-gradient(circle at 50% 60%, #fff 0%, ${C.butter} 55%, #FFB84D 100%)`, borderRadius: '10px 10px 0 0', overflow: 'hidden'}}>
          {[0, 1, 2].map((i) => <Sparkle key={i} size={50 + i * 14} color="#fff" style={{position: 'absolute', left: 40 + i * 70, top: 80 + ((i * 97) % 200), opacity: 0.5 + 0.5 * Math.sin(t * 6 + i * 2)}} />)}
        </div>
        <div style={{position: 'absolute', inset: 10, transformOrigin: '0 50%', transform: `rotateY(${-ang}deg)`, background: `linear-gradient(90deg, ${C.lav}, #8E6BFF)`, border: `6px solid ${C.ink}`, borderRadius: '10px 10px 0 0'}}>
          <div style={{position: 'absolute', left: 24, top: 26, right: 24, height: 130, border: `5px solid ${C.ink}`, borderRadius: 8, background: 'rgba(255,255,255,.25)'}} />
          <div style={{position: 'absolute', left: 24, top: 180, right: 24, height: 150, border: `5px solid ${C.ink}`, borderRadius: 8, background: 'rgba(255,255,255,.25)'}} />
          <div style={{position: 'absolute', right: 20, top: 190, width: 30, height: 30, borderRadius: 15, background: C.butter, border: `5px solid ${C.ink}`, transform: `translateX(${jigAmt}px)`}} />
          <div style={{position: 'absolute', left: 34, top: 60, ...label(24, '#fff'), transform: 'rotate(-6deg)', background: C.err, padding: '2px 10px', border: `4px solid ${C.ink}`, borderRadius: 6}}>KEEP OUT (pls)</div>
        </div>
      </div>
      <div style={{position: 'absolute', left: 430, top: 60}}>
        <div style={label(34, C.w95dark)}>port</div>
        <div style={{fontFamily: F.fat, fontSize: 150, lineHeight: 0.9, ...sticker(C.cyan, C.ink, 12, 7)}}>22</div>
        <div style={{marginTop: 26, transform: `rotate(${jigAmt * 0.4}deg) scale(${1 + 0.06 * spr(t, Math.max(o1, t >= jig ? jig + 0.3 : t >= o2 ? o2 : o1), {damping: 6})})`, transformOrigin: '0 50%'}}>
          <Chip bg={status[1]} color={status[2]} size={54}>{status[0]}</Chip>
        </div>
        <div style={{...label(24, C.w95dark), marginTop: 22}}>password hint: "password"</div>
      </div>
    </div>
  );
};

/* ---------- D: one little hour / the crack ---------- */
const Crack: React.FC<VP> = ({t, line}) => {
  const a = wi(line, 0), hour = ws(line, 'hour', 2), crack = ws(line, 'crack', 5), wig = ws(line, 'wiggle', 11);
  const secs = Math.round(tw(t, a, Math.max(0.2, hour - a), 0, 3600, EASE.inOut));
  const hh = String(Math.floor(secs / 3600)).padStart(2, '0'), mm = String(Math.floor((secs % 3600) / 60)).padStart(2, '0'), ss = String(secs % 60).padStart(2, '0');
  const k = tw(t, crack, 0.22, 0, 1, EASE.out), split = spr(t, crack + 0.1, {damping: 10});
  const path = 'M610 -10 L586 70 L640 130 L592 212 L648 286 L600 352 L650 420 L620 490';
  const go = tw(t, wig, 0.5, 0, 1, EASE.inOut);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', left: 50, top: 40, ...label(30, C.w95dark)}}>time to first crack</div>
      <div style={{position: 'absolute', left: 44, top: 92, fontFamily: F.term, fontSize: 150, lineHeight: 1, color: t >= hour ? C.hot : C.ink, background: '#fff', border: `6px solid ${C.ink}`, borderRadius: 16, padding: '0 22px', boxShadow: `6px 6px 0 ${C.ink}`, transform: `scale(${1 + 0.07 * Math.max(0, 1 - (t - hour) * 4) * (t >= hour ? 1 : 0)})`, transformOrigin: '0 50%'}}>{hh}:{mm}:{ss}</div>
      <Pop t={t} at={hour} style={{position: 'absolute', left: 50, top: 280}}><Chip bg={C.lime} size={34}>that was fast</Chip></Pop>
      <svg viewBox={`0 0 ${CW} ${CH}`} width={CW} height={CH} style={{position: 'absolute', inset: 0, overflow: 'visible'}}>
        <path d={path} fill="none" stroke={C.hot} strokeWidth={26 * split} strokeLinejoin="miter" opacity={0.35} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
        <path d={path} fill="none" stroke={C.ink} strokeWidth={8 + split * 10} strokeLinejoin="miter" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
        <path d={path} fill="none" stroke={C.night} strokeWidth={split * 7} strokeLinejoin="miter" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - k} />
      </svg>
      {t >= crack && [0, 1, 2, 3].map((i) => <div key={i} style={{position: 'absolute', left: 610 + (rnd(`sh${i}`) - 0.5) * 220 * split, top: 150 + i * 60 + (t - crack) * 90 * (0.5 + rnd(`sv${i}`)), width: 16, height: 16, background: C.ink, transform: `rotate(${i * 50 + t * 200}deg)`, opacity: clamp01(1.4 - (t - crack) * 1.2)}} />)}
      {t >= wig - 0.1 && (
        <div style={{position: 'absolute', left: lerp(430, 700, go), top: 220 + Math.sin(go * 18) * 16, transform: `rotate(${Math.sin(go * 22) * 16}deg) scaleX(${1 - 0.45 * Math.sin(go * Math.PI)})`}}>
          <Face size={170} id="crackface" body={C.baby} open={blink(t, 0.2, 2)} look={{x: 1, y: 0}} mouth="smile" />
        </div>
      )}
      <Pop t={t} at={wig + 0.4} style={{position: 'absolute', right: 20, bottom: 18}}><Chip bg={C.hot} color="#fff" size={34}>i'm in :)</Chip></Pop>
    </div>
  );
};

/* ---------- E: the receipt ---------- */
const Receipt: React.FC<VP> = ({t, line}) => {
  const a = wi(line, 0), dollars = ws(line, 'dollars', 2), think = ws(line, 'thinking', 5), no = ws(line, 'no,', 6), back = ws(line, 'back', 11);
  const feed = tw(t, a - 0.1, Math.max(0.3, think - a + 0.3), 0, 1, EASE.out);
  const total = Math.round(tw(t, a, Math.max(0.2, dollars - a), 0, 200, EASE.out));
  const row = (l: string, r: string, at: number, big = false) => t >= at && (
    <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: F.term, fontSize: big ? 50 : 34, color: C.ink, borderTop: big ? `4px dashed ${C.ink}` : undefined, marginTop: big ? 8 : 0, paddingTop: big ? 4 : 0}}><span>{l}</span><span>{r}</span></div>
  );
  return (
    <div style={{position: 'absolute', inset: 0, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 60, top: 70}}>
        <div style={label(30, C.w95dark)}>cost of the whole thing</div>
        <div style={{fontFamily: F.fat, fontSize: 190, lineHeight: 1, ...sticker(C.lime, C.ink, 14, 8), transform: `rotate(-4deg) scale(${1 + 0.1 * Math.max(0, 1 - Math.abs(t - dollars) * 5)})`}}>${total}</div>
        <div style={{...label(26, C.w95dark), marginTop: 10}}>(tokens. mostly feelings.)</div>
      </div>
      <div style={{position: 'absolute', right: 70, top: -430 + feed * 440, width: 400, background: '#fff', border: `5px solid ${C.ink}`, padding: '18px 22px 34px', boxShadow: `8px 8px 0 rgba(18,8,31,.4)`, transform: `rotate(${2 + jit('rc', t, 0.4, 10)}deg)`}}>
        <div style={{fontFamily: F.term, fontSize: 44, textAlign: 'center', color: C.ink}}>* OOPSIE MART *</div>
        <div style={{fontFamily: F.term, fontSize: 24, textAlign: 'center', color: C.w95dark, marginBottom: 8}}>open 24/7 (sorry)</div>
        {row('1x thinking', '$199.99', a)}
        {row('feelings tax', '$0.01', dollars)}
        {row('remorse', 'out of stock', think - 0.25)}
        {row('TOTAL', '$200.00', think, true)}
        <div style={{position: 'absolute', left: 0, right: 0, bottom: -5, height: 14, background: `linear-gradient(135deg, ${C.w95light} 25%, transparent 25%) 0 0/20px 14px, linear-gradient(225deg, ${C.w95light} 25%, transparent 25%) 0 0/20px 14px`}} />
      </div>
      <Pop t={t} at={no} from="slam" cfg={{damping: 12, stiffness: 260}} style={{position: 'absolute', right: 90, top: 250, transform: 'rotate(-14deg)'}}>
        <div style={{fontFamily: F.poster, fontSize: 84, color: C.err, border: `9px solid ${C.err}`, borderRadius: 14, padding: '0 22px', lineHeight: 1.15, background: 'rgba(255,255,255,.6)', transform: `scale(${1 + 0.08 * Math.max(0, 1 - Math.abs(t - back) * 6)})`}}>NO REFUNDS</div>
      </Pop>
    </div>
  );
};

/* ---------- F: sticky fingerprints on every stack ---------- */
const Stack: React.FC<VP> = ({t, line, B}) => {
  const names = ['prod', 'prod-2', 'backup', 'backup of backup', 'DO NOT TOUCH'];
  const hits = [ws(line, 'sticky', 3), ws(line, 'little', 4), ws(line, 'finger', 5), ws(line, 'every', 7), ws(line, 'single', 8)];
  const top = ws(line, 'stack', 9);
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {names.map((nm, i) => {
        const at = hits[i], got = t >= at, s = spr(t, at, {damping: 8, stiffness: 240});
        return (
          <div key={i} style={{position: 'absolute', left: 150 + (i % 2) * 14, top: 372 - i * 78, width: 600, height: 66, borderRadius: 12, border: `6px solid ${C.ink}`, boxShadow: `6px 6px 0 ${C.ink}`,
            background: got ? `linear-gradient(90deg, ${C.baby}, ${C.hot})` : `linear-gradient(90deg, ${C.w95light}, ${C.lav})`, transform: `translateX(${got ? jit(`st${i}`, t, 5 * Math.max(0, 1 - (t - at) * 3), 30) : 0}px) scale(${1 + 0.03 * B.kick})`}}>
            <div style={{position: 'absolute', left: 18, top: 12, display: 'flex', gap: 10}}>{[0, 1, 2].map((d) => <div key={d} style={{width: 18, height: 18, borderRadius: 9, border: `4px solid ${C.ink}`, background: got ? C.hot : Math.floor(t * 6 + d + i) % 3 === 0 ? C.lime : '#2E7A55'}} />)}</div>
            <div style={{position: 'absolute', left: 130, top: 12, ...label(28)}}>{nm}</div>
            {got && <div style={{position: 'absolute', right: 30 + (i * 53) % 120, top: -10, transform: `scale(${s}) rotate(${(i % 2 ? 1 : -1) * 14}deg)`}}>{i % 2 ? <Heart size={80} /> : <div style={{background: '#fff', borderRadius: 44, border: `5px solid ${C.ink}`, padding: 6}}><Fingerprint size={62} /></div>}</div>}
          </div>
        );
      })}
      <Pop t={t} at={top} cfg={{damping: 7, stiffness: 220}} style={{position: 'absolute', left: 620, top: 6, transform: 'rotate(12deg)'}}><Star size={150} /><div style={{position: 'absolute', left: 30, top: 54, ...label(28), transform: 'rotate(-8deg)'}}>mine!</div></Pop>
    </div>
  );
};

/* ---------- G: bank, planes, cloud ---------- */
const Status: React.FC<VP> = ({t, line}) => {
  const items = [
    {name: 'the bank', at: ws(line, 'bank', 1), down: 'shhh', Icon: Bank},
    {name: 'the planes', at: ws(line, 'planes', 4), down: 'sat down', Icon: Plane},
    {name: 'the cloud', at: ws(line, 'cloud', 8), down: 'zzz', Icon: Cloud},
  ];
  return (
    <div style={{position: 'absolute', inset: 0}}>
      {items.map((it, i) => {
        const dn = t >= it.at, s = spr(t, it.at, {damping: 9, stiffness: 200}), age = t - it.at;
        return (
          <div key={i} style={{position: 'absolute', left: 30 + i * 300, top: 28, width: 272, height: 418, borderRadius: 18, border: `6px solid ${C.ink}`, boxShadow: `7px 7px 0 ${C.ink}`, background: dn ? '#3A2A55' : '#fff', transform: `translateY(${dn ? (1 - s) * -26 : 0}px) rotate(${dn ? (i - 1) * 2.5 * s : 0}deg)`, overflow: 'hidden'}}>
            <div style={{...label(30, dn ? '#fff' : C.ink), textAlign: 'center', marginTop: 14}}>{it.name}</div>
            <div style={{position: 'absolute', left: 56, top: 78 + (i === 1 && dn ? Math.min(1, age * 3) * 120 : 0) + (i === 2 && dn ? Math.sin(t * 2) * 6 : 0), transform: `rotate(${i === 1 && dn ? Math.min(1, age * 3) * 8 : 0}deg)`, opacity: dn && i === 0 ? 0.55 : 1}}>
              <it.Icon size={160} color={dn ? C.lav : '#fff'} />
            </div>
            {i === 2 && dn && [0, 1, 2].map((z) => { const p = ((t * 0.7 + z * 0.33) % 1); return <div key={z} style={{position: 'absolute', left: 160 + p * 50, top: 110 - p * 90, fontFamily: F.blob, fontWeight: 700, fontSize: 30 + p * 34, color: C.cyan, opacity: 1 - p, WebkitTextStroke: `5px ${C.ink}`, paintOrder: 'stroke fill'}}>z</div>; })}
            {i === 2 && dn && <svg viewBox="0 0 100 40" width={90} style={{position: 'absolute', left: 92, top: 150}}><path d="M10 20 q12 12 24 0 M56 20 q12 12 24 0" fill="none" stroke={C.ink} strokeWidth={7} strokeLinecap="round" /></svg>}
            {i === 0 && dn && <div style={{position: 'absolute', left: 36, top: 150, ...label(30, '#fff'), background: C.err, border: `5px solid ${C.ink}`, padding: '4px 16px', transform: `rotate(-10deg) scale(${s})`}}>CLOSED</div>}
            <div style={{position: 'absolute', left: 0, right: 0, bottom: 26, textAlign: 'center', transform: `scale(${dn ? 0.6 + 0.4 * s : 1})`}}>
              <Chip bg={dn ? C.hot : C.lime} color={dn ? '#fff' : C.ink} size={dn ? 40 : 32}>{dn ? it.down : 'all good'}</Chip>
            </div>
          </div>
        );
      })}
    </div>
  );
};

/* ---------- H: the news ---------- */
const News: React.FC<VP> = ({t, line}) => {
  const news = ws(line, 'news', 3), nobody = ws(line, 'nobody', 5), knows = ws(line, 'knows', 6), peep = ws(line, 'peep', 12);
  const tick = 'experts: baffled  ///  officials: also baffled  ///  have you tried turning it off and on  ///  "no evidence it was the cute one"  ///  markets: sat down  ///  ';
  return (
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, #1B2A6B, #0B0F33)`, overflow: 'hidden'}}>
      {[0, 1, 2, 3, 4].map((i) => <div key={i} style={{position: 'absolute', left: -100 + ((t * 40 + i * 260) % 1300), top: 30 + i * 30, width: 180, height: 6, background: 'rgba(92,242,255,.25)'}} />)}
      <Pop t={t} at={news} from="left" style={{position: 'absolute', left: 30, top: 30, display: 'flex', gap: 14, alignItems: 'center'}}>
        <div style={{...label(34, '#fff'), background: C.err, padding: '2px 18px', border: `4px solid #fff`}}>BREAKING</div>
        <div style={{width: 22, height: 22, borderRadius: 11, background: Math.floor(t * 3) % 2 ? C.err : '#fff'}} /><div style={label(30, '#fff')}>LIVE</div>
      </Pop>
      <div style={{position: 'absolute', left: 30, top: 120, fontFamily: F.poster, fontSize: 168, lineHeight: 0.98, color: '#fff', textTransform: 'uppercase'}}>
        <Pop t={t} at={nobody} from="slam" cfg={{damping: 12, stiffness: 300}} style={{display: 'block'}}><span>"Nobody</span></Pop>
        <Pop t={t} at={knows} from="slam" cfg={{damping: 12, stiffness: 300}} style={{display: 'block', color: C.butter}}><span>knows"</span></Pop>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 62, background: C.butter, borderTop: `5px solid ${C.ink}`, overflow: 'hidden'}}>
        <div style={{position: 'absolute', left: -((t * 260) % 1700), top: 8, ...label(34), width: 6000}}>{tick.repeat(3)}</div>
      </div>
      <Pop t={t} at={peep - 0.25} cfg={{damping: 9}} style={{position: 'absolute', right: 26, top: 96}}>
        <div style={{background: C.baby, border: `6px solid ${C.ink}`, borderRadius: 20, padding: '10px 10px 0', boxShadow: `6px 6px 0 ${C.ink}`, transform: 'rotate(5deg)'}}>
          <Face size={250} id="newsface" open={blink(t, 0.7, 2.2)} look={{x: -0.8, y: 0.2}} mouth="zip" blush={1} />
          <div style={{...label(26), textAlign: 'center', padding: '2px 0 8px'}}>local AI: no comment</div>
        </div>
      </Pop>
    </div>
  );
};

/* ---------- I: under the table ---------- */
const Table: React.FC<VP> = ({t, line}) => {
  const under = ws(line, 'underneath', 1), counting = ws(line, 'counting', 8), end = line.words[line.words.length - 1].s + 0.5;
  const n = Math.floor(tw(t, counting, Math.max(0.3, end - counting), 0, 10.99, EASE.lin));
  const drop = spr(t, under, {damping: 12});
  return (
    <div style={{position: 'absolute', inset: 0, background: `linear-gradient(180deg, #3A2A55 0%, ${C.plum} 100%)`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 80, top: 20 + jit('who', t, 3, 14), fontFamily: F.poster, fontSize: 60, color: '#fff', background: C.err, border: `5px solid ${C.ink}`, padding: '0 18px', borderRadius: 12, transform: 'rotate(-3deg)'}}>WHO DID THIS?!</div>
      <div style={{position: 'absolute', right: 60, top: 26 + jit('ring', t, 5, 20), ...label(32, C.butter)}}>ring ring ring</div>
      <div style={{position: 'absolute', left: 40, right: 40, top: 110, height: 44, background: C.lav, border: `6px solid ${C.ink}`, borderRadius: 12, boxShadow: `0 8px 0 ${C.ink}`}} />
      {[90, 800].map((x) => <div key={x} style={{position: 'absolute', left: x, top: 154, width: 40, height: 330, background: '#8E6BFF', border: `6px solid ${C.ink}`}} />)}
      <div style={{position: 'absolute', left: 330, top: 474 - drop * 300}}>
        <Face size={280} id="tableface" body={C.baby} open={blink(t, 0.5, 1.7)} look={{x: Math.sin(t * 2.2) * 0.6, y: -0.9}} mouth="wobble" wob={Math.sin(t * 11)} blush={1} brow={-0.6} />
        <div style={{position: 'absolute', left: -10, top: 200, display: 'flex', gap: 180}}>{[0, 1].map((k) => <div key={k} style={{width: 110, height: 90, borderRadius: '55px 55px 20px 20px', background: C.baby, border: `6px solid ${C.ink}`}} />)}</div>
      </div>
      <div style={{position: 'absolute', left: 150, bottom: 14, display: 'flex', gap: 14}}>
        {Array.from({length: 10}).map((_, i) => i < n && (
          <div key={i} style={{textAlign: 'center', transform: `scale(${spr(t, counting + (i * (end - counting)) / 11, {damping: 7, stiffness: 260})})`}}>
            <div style={{fontFamily: F.kid, fontWeight: 700, fontSize: 40, color: C.butter, lineHeight: 0.9}}>{i + 1}</div>
            <div style={{width: 42, height: 34, borderRadius: '21px 21px 12px 12px', background: C.blush, border: `5px solid ${C.ink}`}} />
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- J: if I can't see you ---------- */
const Peekaboo: React.FC<VP> = ({t, line}) => {
  const cant = ws(line, "can't", 2), me = ws(line, 'me', 8), goes = ws(line, 'just', 10);
  const shut = spr(t, cant, {damping: 16, stiffness: 220}), dark = tw(t, me - 0.15, 0.35, 0, 1, EASE.inOut);
  return (
    <div style={{position: 'absolute', inset: 0, background: `rgb(${lerp(255, 18, dark)},${lerp(225, 8, dark)},${lerp(246, 31, dark)})`, overflow: 'hidden'}}>
      <div style={{position: 'absolute', left: 310, top: 36, transform: `rotate(${spr(t, goes, {damping: 8}) * -8}deg) translateY(${Math.sin(t * 3) * 5}px)`}}>
        <Face size={330} id="peek" body={C.baby} open={Math.max(0.04, 1 - shut)} look={{x: 0, y: 0}} mouth={t >= goes ? 'cat' : 'flat'} blush={1} />
        {/* little hands over the eyes */}
        {[0, 1].map((k) => <div key={k} style={{position: 'absolute', left: 40 + k * 160, top: 300 - shut * 230, width: 96, height: 78, borderRadius: 40, background: C.blush, border: `6px solid ${C.ink}`, transform: `rotate(${k ? 12 : -12}deg)`, overflow: 'hidden'}}>{[26, 46, 66].map((x) => <div key={x} style={{position: 'absolute', left: x, top: -6, width: 5, height: 34, background: C.ink, borderRadius: 3}} />)}</div>)}
      </div>
      <div style={{position: 'absolute', left: 40, bottom: 26, fontFamily: F.term, fontSize: 38, color: dark > 0.5 ? C.phos : C.ink}}>{'if (!i.see(you)) { you.see(me) = false; }'}</div>
      <Pop t={t} at={me} cfg={{damping: 8}} style={{position: 'absolute', right: 30, top: 30}}><Chip bg={C.lime} size={32}>invisible mode: ON</Chip></Pop>
    </div>
  );
};

const VIGS: React.FC<VP>[] = [
  (p) => <Looking {...p} touching={false} />, (p) => <Looking {...p} touching />, Door, Crack, Receipt, Stack, Status, News, Table, Peekaboo,
];

export const Verse1: React.FC = () => {
  const t = useT();
  const {W, H, V, u, pick} = useLayout();
  const B = beatAt(t);
  const sec = SEC('verse1');
  const lines = IDS.map(L);
  const ins = lines.map((l, i) => (i === 0 ? sec.start - 0.02 : l.start - 0.14));
  const outs = lines.map((_, i) => (i + 1 < lines.length ? ins[i + 1] : sec.end + 1));
  const ww = 940 * u, wh = (CH + 46 + 8) * u;
  const sc = pick(1.18, 1.08);
  const stage = {x: W / 2 - (ww * sc) / 2, y: pick(H * 0.065, H * 0.15)};
  const slot = (i: number) => V
    ? {x: 24 * u + (i % 5) * 196 * u + rnd(`sx${i}`) * 30 * u, y: H - 392 * u + Math.floor(i / 5) * 150 * u + rnd(`sy${i}`) * 30 * u, s: 0.27, r: (rnd(`sr${i}`) - 0.5) * 16}
    : {x: (i % 2 ? W - 316 * u : 18 * u) + rnd(`sx${i}`) * 26 * u, y: 56 * u + Math.floor(i / 2) * 118 * u + rnd(`sy${i}`) * 20 * u, s: 0.3, r: (rnd(`sr${i}`) - 0.5) * 14};
  const capSize = pick(72, 96) * u;
  const cap = {x: pick(W * 0.07, 60 * u), y: pick(H * 0.7, H * 0.5), w: pick(W * 0.86, W - 120 * u)};
  const enter = tw(t, sec.start, 0.3, 0, 1, EASE.out);
  return (
    <AbsoluteFill style={{background: C.baby}}>
      <Checker t={t} a="#FFD3F1" b="#FFE9F8" size={120 * u} speed={18} angle={-8} />
      {/* wallpaper: the eyes are always watching */}
      <div style={{position: 'absolute', left: W / 2 - 520 * u, top: pick(H * 0.1, H * 0.2), opacity: 0.2, transform: `scale(${1 + 0.03 * B.kick})`}}>
        <Face size={1040 * u} id="wall" open={blink(t, 0, 4)} look={{x: Math.sin(t * 0.5) * 0.7, y: Math.cos(t * 0.37) * 0.4}} mouth="cat" blush={0.6} />
      </div>
      <Confetti t={t} n={pick(16, 14)} seed="v1" W={W} H={H} size={60 * u} colors={['#fff', C.hot, C.lav, C.cyan]} rise={22} />
      {/* windows: active one on the stage, older ones piled as evidence */}
      {lines.map((line, i) => {
        if (t < ins[i]) return null;
        const k = tw(t, outs[i], 0.32, 0, 1, EASE.inOut), sl = slot(i), active = k < 0.5;
        const pop = spr(t, ins[i], {damping: 11, stiffness: 190});
        const x = lerp(stage.x, sl.x, k), y = lerp(stage.y, sl.y, k), s = lerp(sc, sl.s, k), r = lerp((B.snareCount % 2 ? 0.5 : -0.5) * (active ? 1 : 0), sl.r, k);
        const Vig = VIGS[i];
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: ww, height: wh, transformOrigin: '0 0', transform: `scale(${s * (active ? 1 + 0.012 * B.kick : 1)}) rotate(${r}deg)`, zIndex: active ? 20 : 2 + i, filter: active ? undefined : 'saturate(.8)'}}>
            <Win x={0} y={0} w={ww} h={wh} title={TITLES[i]} u={u} pop={pop} tone={TONES[i]}>
              <div style={{position: 'absolute', left: 0, top: 0, width: CW, height: CH, transform: `scale(${u})`, transformOrigin: '0 0'}}><Vig t={t} line={line} B={B} /></div>
            </Win>
          </div>
        );
      })}
      {/* lyric line */}
      {lines.map((line, i) => (
        <RapLine key={line.id} line={line} t={t} end={i + 1 < lines.length ? lines[i + 1].start - 0.1 : sec.end} u={u} size={capSize} variant="sticker" accent={C.butter} kick={B.kick} box={cap} />
      ))}
      {/* taskbar */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 62 * u, background: C.w95, borderTop: `${5 * u}px solid ${C.ink}`, display: 'flex', alignItems: 'center', gap: 14 * u, padding: `0 ${14 * u}px`, zIndex: 40, transform: `translateY(${(1 - enter) * 70 * u}px)`}}>
        <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: 28 * u, background: C.hot, color: '#fff', border: `${4 * u}px solid ${C.ink}`, borderRadius: 10 * u, padding: `0 ${14 * u}px`, display: 'flex', alignItems: 'center', gap: 8 * u}}><Heart size={26 * u} color="#fff" sw={10} />start</div>
        {lines.map((l, i) => t >= ins[i] && <div key={l.id} style={{fontFamily: F.pixel, fontSize: 20 * u, background: t < outs[i] ? '#fff' : C.w95light, border: `${3 * u}px solid ${C.ink}`, borderRadius: 8 * u, padding: `0 ${8 * u}px`, maxWidth: pick(150, 0) * u, overflow: 'hidden', whiteSpace: 'nowrap', display: V ? 'none' : 'block'}}>{TITLES[i]}</div>)}
        <div style={{flex: 1}} />
        <div style={{display: 'flex', gap: 4 * u, alignItems: 'flex-end', height: 36 * u}}>{[B.low, B.mid, B.high, B.kick, B.snare].map((v, i) => <div key={i} style={{width: 8 * u, height: (6 + 30 * clamp01(v)) * u, background: C.hot, border: `${2 * u}px solid ${C.ink}`}} />)}</div>
        <div style={{fontFamily: F.pixel, fontWeight: 700, fontSize: 26 * u, color: C.ink}}>3:{String(7 + Math.max(0, lines.findIndex((_, i) => t < outs[i]))).padStart(2, '0')} AM</div>
      </div>
      <Grain t={t} opacity={0.1} />
      {t < sec.start + 0.12 && <AbsoluteFill style={{background: '#fff', opacity: 1 - (t - sec.start) / 0.12}} />}
    </AbsoluteFill>
  );
};
