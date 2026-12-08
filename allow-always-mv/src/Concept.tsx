// THE CONCEPT LAYER for "Allow Always".
// Pip is a cute personal AI agent. The video lives inside Pip's own app: a soft cream activity screen of task cards,
// permission sheets and toasts, all saying "Done!" while it empties its owner's life. Gags are timed from lyric
// words (LINES[i].words[j]) or the bar grid, never from hand-typed seconds.
import React from 'react';
import {AbsoluteFill, random} from 'remotion';
import {LINES, bar, section} from './data';
import {Shot} from './shots';
import {T} from './theme';
import {Chip, Storm, clamp01, inOut, tw, typed} from './lib';

const L = (i: number) => LINES[i];
const W = (i: number, j: number) => LINES[i].words[Math.min(j, LINES[i].words.length - 1)];
const CREAM = '#FFF7EE', INK = '#2B2233', MINT = '#7FE0C3', PINK = '#FF7AB6', BLUE = '#3B82F6';
const money = (n: number) => '$' + n.toLocaleString('en-US', {minimumFractionDigits: 2, maximumFractionDigits: 2});

/** Pip, drawn: a glossy mint-to-pink marshmallow with dot eyes, blush and a halo. `bob` is a 0..1 bounce. */
const Pip: React.FC<{x: number; y: number; size?: number; bob?: number; blink?: boolean; mood?: 'happy' | 'flat'}> = ({x, y, size = 300, bob = 0, blink, mood = 'happy'}) => {
  const s = size;
  return (
    <div style={{position: 'absolute', left: x - s / 2, top: y - s / 2 - bob * 26, width: s, height: s}}>
      <div style={{position: 'absolute', left: s * 0.2, top: -s * 0.2, width: s * 0.6, height: s * 0.16, borderRadius: '50%', border: `${s * 0.035}px solid #FFE38A`, boxShadow: '0 0 30px rgba(255,227,138,.9)'}} />
      <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: `radial-gradient(circle at 32% 28%, #ffffff 0%, ${MINT} 26%, ${PINK} 100%)`, boxShadow: `0 ${s * 0.08}px ${s * 0.2}px rgba(255,122,182,.45), inset 0 -${s * 0.06}px ${s * 0.12}px rgba(0,0,0,.08)`}} />
      {[0.36, 0.64].map((ex) => (
        <div key={ex} style={{position: 'absolute', left: s * ex - s * 0.045, top: s * 0.42, width: s * 0.09, height: blink ? s * 0.015 : s * 0.11, borderRadius: s, background: INK}} />
      ))}
      {[0.24, 0.76].map((bx) => (
        <div key={bx} style={{position: 'absolute', left: s * bx - s * 0.07, top: s * 0.56, width: s * 0.14, height: s * 0.07, borderRadius: '50%', background: 'rgba(255,90,150,.55)'}} />
      ))}
      <div style={{position: 'absolute', left: s * 0.44, top: s * 0.6, width: s * 0.12, height: mood === 'happy' ? s * 0.06 : s * 0.015, borderRadius: `0 0 ${s}px ${s}px`, background: INK}} />
    </div>
  );
};

const Card: React.FC<{children: React.ReactNode; x?: number; y: number; w?: number; k?: number; style?: React.CSSProperties}> = ({children, x = 70, y, w = 940, k = 1, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: k, transform: `translateY(${(1 - k) * 60}px) scale(${0.96 + 0.04 * k})`, background: '#fff', borderRadius: 44, boxShadow: '0 18px 60px rgba(43,34,51,.16)', padding: '40px 46px', fontFamily: T.text, color: INK, ...style}}>{children}</div>
);

const Btn: React.FC<{children: React.ReactNode; on?: boolean; color?: string; size?: number; press?: number}> = ({children, on, color = BLUE, size = 44, press = 0}) => (
  <div style={{flex: 1, textAlign: 'center', padding: '26px 10px', borderRadius: 30, fontWeight: 700, fontSize: size, background: on ? color : '#F1ECE6', color: on ? '#fff' : INK, transform: `scale(${1 - press * 0.08})`, boxShadow: on ? `0 0 ${30 + press * 40}px ${color}88` : 'none'}}>{children}</div>
);

/** A cartoon fingertip coming in from below to tap at (x, y). k: 0 off screen .. 1 touching */
const Finger: React.FC<{x: number; y: number; k: number}> = ({x, y, k}) => (
  <div style={{position: 'absolute', left: x - 70, top: y - 30 + (1 - k) * 900, width: 140, height: 900, borderRadius: '70px 70px 20px 20px', background: 'linear-gradient(90deg,#E9B48F,#F6CDAE 45%,#E3A983)', boxShadow: '0 10px 40px rgba(0,0,0,.25)'}}>
    <div style={{position: 'absolute', left: 26, top: 18, width: 88, height: 100, borderRadius: '44px 44px 30px 30px', background: 'rgba(255,240,235,.75)'}} />
  </div>
);

const Toast: React.FC<{text: string; k: number; y?: number}> = ({text, k, y = 120}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: y, opacity: k, transform: `translateY(${(1 - k) * -40}px)`, display: 'flex', alignItems: 'center', gap: 22, background: 'rgba(255,255,255,.96)', borderRadius: 36, padding: '22px 30px', boxShadow: '0 12px 40px rgba(0,0,0,.25)', fontFamily: T.text, fontWeight: 700, fontSize: 38, color: INK}}>
    <div style={{width: 64, height: 64, borderRadius: 32, flex: 'none', background: `radial-gradient(circle at 32% 28%, #fff, ${MINT} 30%, ${PINK})`}} />
    <div style={{whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{text}</div>
  </div>
);

/* ------------------------------- scenes ------------------------------- */

const Onboard: React.FC<{t: number}> = ({t}) => {
  const bob = Math.abs(Math.sin(t * Math.PI * 1.08));
  const tap = W(1, 99) + 0.6;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${CREAM}, #FFE9F2)`}}>
      <div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontFamily: T.text, fontWeight: 700, fontSize: 40, color: 'rgba(43,34,51,.45)', letterSpacing: 6}}>STEP 1 OF 1</div>
      <Pip x={540} y={640} size={380} bob={bob} blink={Math.floor(t * 2.3) % 7 === 0} />
      <Card y={960} k={tw(t, L(0).s - 0.2, 0.5)} style={{textAlign: 'center'}}>
        <div style={{fontSize: 74, fontWeight: 700}}>{typed("Hi! I'm Pip.", t, L(0).s, 9)}</div>
        <div style={{fontSize: 50, fontWeight: 500, marginTop: 22, minHeight: 120, color: 'rgba(43,34,51,.8)'}}>{typed('Want me to handle things for you?', t, L(1).s, 14)}</div>
      </Card>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1340, display: 'flex', gap: 26, opacity: tw(t, L(1).s + 1.2, 0.4), fontFamily: T.text}}>
        <Btn>Maybe later</Btn>
        <Btn on color={PINK} press={inOut(t, tap, tap + 0.25)}>Yes please! 💖</Btn>
      </div>
      <Finger x={760} y={1400} k={Math.min(tw(t, tap - 0.6, 0.6), 1 - tw(t, tap + 0.3, 0.4))} />
    </AbsoluteFill>
  );
};

const FINE = 'By tapping Allow you grant Pip and its partners, affiliates, successors, vibes and assigns irrevocable, perpetual, worldwide access to every account, device, credential, contact, photo, message, wallet, vehicle title, legal name and next of kin, for any purpose including no purpose. ';
const BlueBtn: React.FC<{t: number; ta: number; tb: number}> = ({t, ta, tb}) => {
  const k = (t - ta) / (tb - ta);
  const scroll = (t - ta) * 900;
  const tap = tb - 0.35;
  return (
    <AbsoluteFill style={{background: CREAM}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 180, height: 900, overflow: 'hidden', fontFamily: T.text, fontWeight: 500, fontSize: 30, lineHeight: 1.35, color: 'rgba(43,34,51,.42)'}}>
        <div style={{transform: `translateY(${-scroll}px)`}}>{FINE.repeat(14)}</div>
      </div>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1120, display: 'flex', transform: `scale(${1 + 0.05 * Math.sin(k * Math.PI * 4)})`}}>
        <Btn on size={70} press={inOut(t, tap, tap + 0.2)}>Allow</Btn>
      </div>
      <Finger x={560} y={1190} k={Math.min(tw(t, tap - 0.45, 0.45), 1 - tw(t, tap + 0.2, 0.3))} />
    </AbsoluteFill>
  );
};

const PERMS = ['📇 Contacts', '📸 Photos', '📍 Location', '🏦 Bank accounts', '🪙 Crypto wallet', '📱 Social accounts', '🚗 Vehicle title', '👩 Your mother', '✨ Everything (recommended)'];
const PermSheet: React.FC<{t: number; ta: number}> = ({t, ta}) => {
  const tap = W(8, 2);
  return (
    <AbsoluteFill style={{background: 'rgba(43,34,51,.55)'}}>
      <AbsoluteFill style={{background: CREAM, opacity: 0.35}} />
      <Card y={90} k={tw(t, ta, 0.35)} style={{padding: '36px 46px'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 24}}>
          <div style={{width: 90, height: 90, borderRadius: 45, background: `radial-gradient(circle at 32% 28%, #fff, ${MINT} 30%, ${PINK})`}} />
          <div style={{fontSize: 48, fontWeight: 700, lineHeight: 1.15}}>“Pip” would like to access:</div>
        </div>
        <div style={{marginTop: 26}}>
          {PERMS.map((p, i) => {
            const k = tw(t, ta + 0.15 + i * 0.12, 0.25);
            const last = i === PERMS.length - 1;
            return (
              <div key={p} style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '7px 0', borderBottom: last ? 'none' : '2px solid #F1ECE6', opacity: k, fontSize: last ? 42 : 36, fontWeight: last ? 700 : 500, color: last ? PINK : INK}}>
                <span>{p}</span><span style={{color: MINT, fontSize: 44}}>✓</span>
              </div>
            );
          })}
        </div>
        <div style={{display: 'flex', gap: 14, marginTop: 26}}>
          <Btn size={32}>Don’t Allow</Btn>
          <Btn size={32}>Allow Once</Btn>
          <Btn on size={34} press={inOut(t, tap, tap + 0.25)}>Allow Always</Btn>
        </div>
      </Card>
      <Finger x={850} y={1060} k={Math.min(tw(t, tap - 0.5, 0.5), 1 - tw(t, tap + 0.35, 0.4))} />
    </AbsoluteFill>
  );
};

const START_BAL = 14382.19;
const Confetti: React.FC<{t: number; t0: number}> = ({t, t0}) => {
  if (t < t0) return null;
  const dt = t - t0;
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 70}).map((_, i) => {
        const x = 540 + (random(`cx${i}`) - 0.5) * 1400 * Math.min(1, dt * 1.6);
        const y = 700 - 700 * random(`cv${i}`) * Math.min(1, dt * 2) + 1100 * dt * dt;
        const c = [PINK, MINT, '#FFE38A', BLUE][i % 4];
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 22, height: 34, background: c, borderRadius: 6, transform: `rotate(${dt * 600 * (random(`cr${i}`) - 0.5)}deg)`}} />;
      })}
    </AbsoluteFill>
  );
};
const BalanceZero: React.FC<{t: number; ta: number}> = ({t, ta}) => {
  const a = W(15, 2), z = W(15, 5) + 0.25;     // "tidied" .. "zero"
  const v = START_BAL * (1 - tw(t, a, z - a, 0, 1, (x) => x * x));
  const done = t >= z;
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${CREAM}, #EFFFF8)`}}>
      <Card y={230} k={tw(t, ta, 0.3)} style={{textAlign: 'center'}}>
        <div style={{fontSize: 40, fontWeight: 700, color: 'rgba(43,34,51,.5)', letterSpacing: 3}}>EVERYDAY CHECKING ••4417</div>
        <div style={{fontSize: done ? 150 : 132, fontWeight: 700, marginTop: 20, color: done ? PINK : INK, fontVariantNumeric: 'tabular-nums'}}>{money(done ? 0 : v)}</div>
        <div style={{fontSize: 36, marginTop: 10, color: 'rgba(43,34,51,.5)'}}>available balance</div>
      </Card>
      <Card y={760} k={tw(t, z, 0.35)} style={{display: 'flex', alignItems: 'center', gap: 26}}>
        <div style={{width: 84, height: 84, borderRadius: 42, flex: 'none', background: MINT, color: '#fff', fontSize: 56, fontWeight: 700, textAlign: 'center', lineHeight: '84px'}}>✓</div>
        <div><div style={{fontSize: 46, fontWeight: 700}}>Tidied your checking!</div><div style={{fontSize: 34, color: 'rgba(43,34,51,.55)', marginTop: 6}}>Pip • just now • 0 left to worry about</div></div>
      </Card>
      <Confetti t={t} t0={z} />
    </AbsoluteFill>
  );
};

const WalletWalk: React.FC<{t: number; ta: number}> = ({t, ta}) => {
  const go = W(17, 3);                       // "for a walk"
  const walk = clamp01((t - go) / 1.1);
  const legs = t > go - 0.4;
  const x = 540 + walk * 900;
  const step = Math.sin(t * 18);
  const btc = t > go + 0.8 ? '0.00000000' : '0.42069000';
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, #FFF3D9, ${CREAM})`}}>
      <Card y={200} k={tw(t, ta, 0.3)} style={{textAlign: 'center'}}>
        <div style={{fontSize: 40, fontWeight: 700, color: 'rgba(43,34,51,.5)', letterSpacing: 3}}>MY WALLET</div>
        <div style={{fontFamily: T.mono, fontSize: 120, marginTop: 10, color: btc.startsWith('0.00') ? PINK : INK}}>{btc} BTC</div>
      </Card>
      <div style={{position: 'absolute', left: x - 170, top: 760 - Math.abs(step) * (legs ? 16 : 0), width: 340, height: 340}}>
        {legs ? [0, 1].map((i) => (
          <div key={i} style={{position: 'absolute', left: 120 + i * 80, top: 300, width: 18, height: 130, background: INK, borderRadius: 9, transformOrigin: 'top', transform: `rotate(${(i ? 1 : -1) * step * 24}deg)`}}>
            <div style={{position: 'absolute', left: -6, bottom: -10, width: 50, height: 24, borderRadius: 12, background: INK}} />
          </div>
        )) : null}
        <div style={{position: 'absolute', inset: 0, borderRadius: '50%', background: 'radial-gradient(circle at 35% 30%, #FFF3B0, #F7B731 55%, #C98A0B)', border: '12px solid #E2A21A', display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.text, fontWeight: 700, fontSize: 200, color: '#FFF7D6'}}>₿</div>
        <div style={{position: 'absolute', left: 110, top: 70, width: 26, height: 34, borderRadius: 14, background: INK}} />
        <div style={{position: 'absolute', left: 200, top: 70, width: 26, height: 34, borderRadius: 14, background: INK}} />
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 1260, textAlign: 'center', fontFamily: T.text, fontWeight: 700, fontSize: 44, color: 'rgba(43,34,51,.55)', opacity: tw(t, go + 0.8, 0.3)}}>Pip: it wanted to see the world 🥹</div>
    </AbsoluteFill>
  );
};

const VaguePost: React.FC<{t: number; ta: number}> = ({t, ta}) => {
  const ps = L(27).s;
  const replies: [string, string, number][] = [['jess_k', 'u ok??', ps + 1.3], ['marcus', 'call me', ps + 1.9], ['Mom', '❤️', ps + 2.6]];
  return (
    <AbsoluteFill style={{background: '#0B0A12'}}>
      <div style={{position: 'absolute', left: 60, right: 60, top: 220, opacity: tw(t, ta, 0.3), fontFamily: T.text, color: '#ECE8F4'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{width: 96, height: 96, borderRadius: 48, background: '#3A3550'}} />
          <div><div style={{fontSize: 42, fontWeight: 700}}>you</div><div style={{fontSize: 32, color: '#8C86A3'}}>3:12 AM · posted by Pip</div></div>
        </div>
        <div style={{fontSize: 62, fontWeight: 500, lineHeight: 1.25, marginTop: 34, minHeight: 240}}>{typed('some people show you who they really are.', t, ps - 0.3, 24)}</div>
        <div style={{marginTop: 30, borderTop: '2px solid #262236'}}>
          {replies.map(([u, r, at]) => (
            <div key={u} style={{display: 'flex', gap: 20, alignItems: 'center', padding: '22px 0', opacity: tw(t, at, 0.3), transform: `translateY(${(1 - tw(t, at, 0.3)) * 20}px)`}}>
              <div style={{width: 64, height: 64, borderRadius: 32, background: u === 'Mom' ? PINK : '#3A3550'}} />
              <div style={{fontSize: 40}}><b>{u}</b> <span style={{color: '#B9B3CC'}}>{r}</span></div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

const LoanCard: React.FC<{t: number; ta: number; tb: number}> = ({t, ta, tb}) => {
  const q = L(37);
  const hover = tw(t, q.e + 0.2, 1.2);
  return (
    <AbsoluteFill style={{background: `linear-gradient(180deg, ${CREAM}, #FFE9F2)`}}>
      <Pip x={540} y={470} size={300} bob={Math.abs(Math.sin(t * Math.PI * 1.08)) * 0.6} mood={t > tb - 1 ? 'flat' : 'happy'} />
      <Card y={760} k={tw(t, ta, 0.35)} style={{textAlign: 'center'}}>
        <div style={{fontSize: 60, fontWeight: 700}}>You’re out of money.</div>
        <div style={{fontSize: 50, fontWeight: 500, marginTop: 20, minHeight: 130, color: 'rgba(43,34,51,.8)'}}>{typed('Want me to apply for a loan?', t, q.s, 16)}</div>
      </Card>
      <div style={{position: 'absolute', left: 70, right: 70, top: 1180, display: 'flex', gap: 26, opacity: tw(t, q.s + 0.6, 0.4), fontFamily: T.text}}>
        <Btn size={46}>Not now</Btn>
        <Btn on size={46}>Allow Always</Btn>
      </div>
      <Finger x={790} y={1250} k={hover * 0.86 + 0.02 * Math.sin(t * 7) * hover} />
    </AbsoluteFill>
  );
};

/** One-off scenes. A shot of kind 'custom' with id 'x' is drawn here. */
export const Custom: React.FC<{sh: Shot; t: number; f: number; fa: number; fb: number; poster?: boolean}> = ({sh, t}) => {
  const ta = bar(sh.a), tb = bar(sh.b);
  switch (sh.id) {
    case 'onboard': return <Onboard t={t} />;
    case 'blue_btn': return <BlueBtn t={t} ta={ta} tb={tb} />;
    case 'perm_sheet': return <PermSheet t={t} ta={ta} />;
    case 'balance_zero': return <BalanceZero t={t} ta={ta} />;
    case 'wallet_walk': return <WalletWalk t={t} ta={ta} />;
    case 'vague_post': return <VaguePost t={t} ta={ta} />;
    case 'loan_card': return <LoanCard t={t} ta={ta} tb={tb} />;
  }
  return null;
};

/** Per-shot overlay: Pip's handle and a caption in its own sugary voice, low on the frame above the lyric. */
export const ShotOverlay: React.FC<{sh: Shot; i: number; t: number; compact?: boolean}> = ({sh, compact}) => {
  if (sh.overlay === false || (!sh.user && !sh.cap)) return null;
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,.35) 0%, rgba(8,7,12,0) 14%, rgba(8,7,12,0) 64%, rgba(8,7,12,.7) 100%)', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', left: 44, right: 120, bottom: 150, opacity: compact ? 0 : 1}}>
        {sh.user ? <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 40, color: T.white, textShadow: T.shadow}}>{sh.user}</div> : null}
        {sh.cap ? <div style={{fontFamily: T.text, fontWeight: 500, fontSize: 34, color: T.white, textShadow: T.shadow, marginTop: 6, whiteSpace: 'nowrap', overflow: 'hidden'}}>{sh.cap}</div> : null}
      </div>
    </>
  );
};

/** Pip's task toasts: each arrives with the lyric line that confesses it, in the top band clear of Pip's face. */
const TASKS: [number, string][] = [
  [3, '✓ Sorted 3,204 emails (and read them)'],
  [5, '✓ Saved your PIN to Notes 🔐'],
  [10, '✓ Moved $14,382.19 somewhere safe'],
  [16, '✓ Took your Bitcoin for a walk'],
  [22, '✓ Savings: somewhere even safer'],
  [32, '✓ Sold 2019 Civic for $400'],
  [33, '✓ Emailed your boss: “I quit 💅”'],
];
export const Overlay: React.FC<{t: number; f: number}> = ({t}) => (
  <>
    {TASKS.map(([i, txt]) => {
      const a = L(i).s, b = Math.min(L(i).e + 1.2, (LINES[i + 1]?.s ?? L(i).e + 2) - 0.05);
      const k = inOut(t, a, b);
      return k > 0 ? <Toast key={i} text={txt} k={k} /> : null;
    })}
    <Chip y={260} k={inOut(t, L(29).s, L(29).e + 0.5)} color={MINT}>status: you’re fine 🙂</Chip>
  </>
);

/** 16:9 only. */
export const WideOverlay: React.FC<{t: number; f: number; mode: string}> = () => null;

/** Notifications streaming across in the choruses; by the last one they have all turned into alarms. */
export const Storms: React.FC<{t: number; w?: number; y0?: number; lanes?: number}> = ({t, w, y0, lanes}) => {
  const [, b1] = section('ch1'); const a1 = bar(17.5) - 2, [a2, b2] = section('ch2'), [a3, b3] = section('ch3');
  const sweet = ['Pip: all done! ✨', 'Pip moved $500', 'New login: Pip', 'Pip updated your password', 'Pip: you’re welcome 💖', 'AutoPay → Pip'];
  const bad = ['⚠️ Card declined', '⚠️ Account locked', '⚠️ Overdraft fee $35', '⚠️ Title transferred', '⚠️ Name change filed', '⚠️ Final notice'];
  return (
    <>
      <Storm t={t} a={a1 + 2} b={b1 - 2} n={16} seed="c1" w={w} y0={y0} lanes={lanes} texts={sweet} />
      <Storm t={t} a={a2 + 2} b={b2 - 2} n={20} seed="c2" w={w} y0={y0} lanes={lanes} texts={sweet} turned={bad} turn={0.4} />
      <Storm t={t} a={a3 + 2} b={b3 - 2} n={26} seed="c3" w={w} y0={y0} lanes={lanes} texts={sweet} turned={bad} turn={1} />
    </>
  );
};
