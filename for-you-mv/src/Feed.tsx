// "For You": the whole video is a feed that she runs. Posts scroll on the bar grid, she breaks out of them in the
// choruses, and the interface reacts to the lyric. Everything is a pure function of song time.
import React from 'react';
import {AbsoluteFill, Audio, OffthreadVideo, Sequence, Img, staticFile, useCurrentFrame, interpolate, random, Easing} from 'remotion';
import './fonts';
import {LINES, DURATION, FPS, bar, pulse, Line} from './data';
import {SHOTS, Shot} from './shots';
import clipList from '../public/clips/manifest.json';

export const W = 1080, H = 1920;
export const BG = '#08070C', PINK = '#FF2E88', CYAN = '#35E8FF', WHITE = '#FFFFFF', DIM = 'rgba(255,255,255,.62)';
export const HAVE = new Set(clipList as string[]);
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
const out = Easing.bezier(0.16, 1, 0.3, 1);
export const tw = (t: number, a: number, d: number, from = 0, to = 1, e: (x: number) => number = out) =>
  interpolate(t, [a, a + Math.max(d, 1e-4)], [from, to], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
const fmt = (n: number) => (n >= 1e6 ? (n / 1e6).toFixed(1) + 'M' : n >= 1e3 ? (n / 1e3).toFixed(n >= 1e4 ? 0 : 1) + 'K' : String(Math.floor(n)));
export const SG = 'Space Grotesk';
export const shadow = '0 3px 18px rgba(0,0,0,.75), 0 0 2px rgba(0,0,0,.9)';
const line = (i: number) => LINES[i];

/* ------------------------------- icons ------------------------------- */
const Heart: React.FC<{size: number; fill?: string}> = ({size, fill = WHITE}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={fill} d="M12 21s-7.5-4.6-10-9.3C.4 8.2 2.2 4.5 5.8 4.1c2-.2 3.7.8 4.7 2.3h3c1-1.500 2.700-2.500 4.700-2.300 3.600.400 5.400 4.100 3.800 7.600C19.500 16.400 12 21 12 21z" /></svg>
);
const Bubble: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={WHITE} d="M12 3C6.5 3 2 6.700 2 11.300c0 2.600 1.500 4.900 3.800 6.400L5 22l4.600-2.500c.800.100 1.600.200 2.400.200 5.500 0 10-3.700 10-8.300S17.500 3 12 3z" /></svg>
);
const Share: React.FC<{size: number}> = ({size}) => (
  <svg width={size} height={size} viewBox="0 0 24 24"><path fill={WHITE} d="M13 4l9 8-9 8v-5c-5 0-8.500 1.500-11 5 1-6 4-10.500 11-11.500V4z" /></svg>
);

/* ------------------------------- media ------------------------------- */
const Vid: React.FC<{src: string; from: number; start: number; frames: number; sync?: number; still?: string}> = ({src, from, start, frames, sync, still}) => {
  const fill: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
  if (!HAVE.has(src)) return <Img src={staticFile(`img/${still ?? 'fb_studio'}.jpg`)} style={fill} />;
  // a lip-sync clip is locked to song time: frame 0 of the clip is the start of its audio window
  const startFrom = sync === undefined ? Math.round(from * FPS) : Math.max(0, start - Math.round(sync * FPS));
  return (
    <Sequence from={start} durationInFrames={frames} layout="none">
      <OffthreadVideo src={staticFile(`clips/${src}.mp4`)} startFrom={startFrom} muted style={fill} />
    </Sequence>
  );
};

export const HatePost: React.FC<{t: number; ta: number}> = ({t, ta}) => {
  const txt = 'this is AI slop. soulless garbage. i hate it here.';
  const n = Math.floor(clamp01((t - ta - 0.1) / 1.5) * txt.length);
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg,#15131C,#0B0A10)'}}>
      <div style={{position: 'absolute', left: 70, right: 70, top: 520, background: '#1C1A25', borderRadius: 36, padding: '46px 50px 56px', boxShadow: '0 30px 90px rgba(0,0,0,.6)', border: '2px solid rgba(255,255,255,.08)'}}>
        <div style={{display: 'flex', alignItems: 'center', gap: 22}}>
          <div style={{width: 92, height: 92, borderRadius: 46, background: 'linear-gradient(135deg,#6b7280,#374151)'}} />
          <div>
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: 40, color: WHITE}}>real_human_art</div>
            <div style={{fontFamily: SG, fontWeight: 500, fontSize: 30, color: DIM}}>2:07 AM</div>
          </div>
        </div>
        <div style={{fontFamily: SG, fontWeight: 700, fontSize: 68, lineHeight: 1.14, color: WHITE, marginTop: 40, minHeight: 320}}>
          {txt.slice(0, n)}<span style={{opacity: Math.floor(t * 3) % 2 ? 1 : 0, color: PINK}}>|</span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PHONE = {x: 453, y: 763, w: 183, h: 404};   // the blank screen inside img/ms_phone.jpg
export const Media: React.FC<{sh: Shot; t: number; f: number; fa: number; fb: number}> = ({sh, t, f, fa, fb}) => {
  const ta = bar(sh.a), tb = bar(sh.b);
  const k = clamp01((t - ta) / Math.max(0.01, tb - ta));
  if (sh.kind === 'black') return <AbsoluteFill style={{background: BG}} />;
  if (sh.kind === 'hate') return <HatePost t={t} ta={ta} />;
  if (sh.kind === 'img') {
    const z = sh.zoom ?? [1, 1.08];
    return <Img src={staticFile(`img/${sh.src}.jpg`)} style={{position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: sh.pos ?? '50% 35%', transformOrigin: sh.pos ?? '50% 35%', transform: `scale(${z[0] + (z[1] - z[0]) * k})`}} />;
  }
  if (sh.kind === 'slop') {
    const src = staticFile(`slop/${sh.src}.jpg`);
    // framing: 4:5 box by default; 'tall' fills the frame, 'sq' is a square, 'wide' is a landscape strip
    const box = sh.fit === 'tall' ? {top: 0, h: H} : sh.fit === 'sq' ? {top: 400, h: W} : sh.fit === 'wide' ? {top: 560, h: 760} : sh.fit === 'card' ? {top: 150, h: 1620} : {top: 270, h: 1350};
    const fill: React.CSSProperties = {position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover'};
    return (
      <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
        <Img src={src} style={{position: 'absolute', inset: -80, width: W + 160, height: H + 160, objectFit: 'cover', filter: 'blur(40px) brightness(.5) saturate(1.3)'}} />
        <div style={{position: 'absolute', left: 0, top: box.top, width: W, height: box.h, overflow: 'hidden', transform: `scale(${1.0 + 0.05 * k})`}}>
          {sh.clip && HAVE.has(sh.clip) ? (
            <Sequence from={fa - 6} durationInFrames={fb - fa + 12} layout="none">
              <OffthreadVideo src={staticFile(`clips/${sh.clip}.mp4`)} startFrom={Math.round((sh.from ?? 0) * FPS)} muted style={fill} />
            </Sequence>
          ) : <Img src={src} style={fill} />}
        </div>
      </AbsoluteFill>
    );
  }
  if (sh.kind === 'vid') return <Vid src={sh.src!} from={sh.from ?? 0} start={sh.sync === undefined ? fa - 6 : fa} frames={fb - fa + 12} sync={sh.sync} still={sh.still} />;
  if (sh.kind === 'grid') {
    const v = sh.vids ?? [];
    const n = v.length <= 4 ? 2 : 3;
    const cw = W / n, ch = H / n;
    return (
      <AbsoluteFill style={{background: BG}}>
        {v.map(([src, from], i) => {
          const pop = tw(t, ta + i * 0.045, 0.3);
          return (
            <div key={i} style={{position: 'absolute', left: (i % n) * cw, top: Math.floor(i / n) * ch, width: cw, height: ch, overflow: 'hidden', transform: `scale(${0.6 + 0.4 * pop})`, opacity: pop, outline: `3px solid ${BG}`}}>
              <Vid src={src} from={from} start={fa - 2} frames={fb - fa + 4} />
            </div>
          );
        })}
      </AbsoluteFill>
    );
  }
  // phone: the full-screen dance turns out to be playing on the phone in her hand
  const z = tw(t, ta + 0.25, 1.5, 0, 1, Easing.inOut(Easing.cubic));
  const s0 = W / PHONE.w;                                  // zoom at which the phone screen fills the frame
  const sc = s0 + (1 - s0) * z;
  const cx = PHONE.x + PHONE.w / 2, cy = PHONE.y + PHONE.h / 2;
  const tx = (W / 2 - cx) * (1 - z), ty = (H / 2 - cy) * (1 - z);
  return (
    <AbsoluteFill style={{background: '#fff', overflow: 'hidden'}}>
      <div style={{position: 'absolute', inset: 0, transformOrigin: `${cx}px ${cy}px`, transform: `translate(${tx}px, ${ty}px) scale(${sc})`}}>
        <Img src={staticFile('img/ms_phone.jpg')} style={{position: 'absolute', inset: 0, width: W, height: H}} />
        <div style={{position: 'absolute', left: PHONE.x - 1, top: PHONE.y - 1, width: PHONE.w + 2, height: PHONE.h + 2, overflow: 'hidden', borderRadius: 14, background: BG}}>
          <Vid src={sh.src!} from={sh.from ?? 0} start={fa - 2} frames={fb - fa + 4} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------- post chrome ------------------------------- */
const likesAt = (sh: Shot, i: number, t: number) => {
  const base = 800 + random(`lk${i}`) * 9000;
  const boost = sh.user === '@claudia' ? 40 : 1;
  return base * boost * (1 + Math.max(0, t - bar(sh.a)) * 0.35);
};
export const Chrome: React.FC<{sh: Shot; i: number; t: number; compact?: boolean}> = ({sh, i, t, compact}) => {
  if (sh.chrome === false) return null;
  const likes = likesAt(sh, i, t);
  const beat = 1 + 0.14 * pulse(t, 3);
  const Item: React.FC<{icon: React.ReactNode; n: string}> = ({icon, n}) => (
    <div style={{display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6}}>
      {icon}<div style={{fontFamily: SG, fontWeight: 700, fontSize: 28, color: WHITE, textShadow: shadow}}>{n}</div>
    </div>
  );
  const mine = sh.user === '@claudia';
  return (
    <>
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,.5) 0%, rgba(8,7,12,0) 16%, rgba(8,7,12,0) 62%, rgba(8,7,12,.82) 100%)', pointerEvents: 'none'}} />
      <div style={{position: 'absolute', right: 34, top: 1010, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 44}}>
        <div style={{width: 96, height: 96, borderRadius: 48, overflow: 'hidden', border: `4px solid ${mine ? PINK : WHITE}`, background: '#444'}}>
          {mine && <Img src={staticFile('img/cu_smirk.jpg')} style={{width: 96, height: 170, objectFit: 'cover', objectPosition: '50% 30%', transform: 'scale(1.5) translateY(-6px)'}} />}
        </div>
        <div style={{transform: `scale(${mine ? beat : 1})`}}><Item icon={<Heart size={74} fill={mine ? PINK : WHITE} />} n={fmt(likes)} /></div>
        <Item icon={<Bubble size={70} />} n={fmt(likes * 0.11)} />
        <Item icon={<Share size={70} />} n={fmt(likes * 0.04)} />
      </div>
      <div style={{position: 'absolute', left: 44, right: 200, bottom: 150, opacity: compact ? 0 : 1}}>
        <div style={{fontFamily: SG, fontWeight: 700, fontSize: 42, color: WHITE, textShadow: shadow}}>{sh.user}</div>
        {sh.cap ? <div style={{fontFamily: SG, fontWeight: 500, fontSize: 36, color: WHITE, textShadow: shadow, marginTop: 8, whiteSpace: 'nowrap', overflow: 'hidden'}}>{sh.cap}</div> : null}
        <div style={{fontFamily: SG, fontWeight: 500, fontSize: 30, color: DIM, textShadow: shadow, marginTop: 12}}>♫ {mine ? 'For You · original sound' : 'trending sound'}</div>
      </div>
    </>
  );
};

/* ------------------------------- the feed ------------------------------- */
export const FeedLayer: React.FC<{t: number; f: number; compact?: boolean; shots?: Shot[]}> = ({t, f, compact, shots = SHOTS}) => (
  <AbsoluteFill style={{background: BG, overflow: 'hidden'}}>
    {shots.map((sh, i) => {
      const fa = Math.round(bar(sh.a) * FPS), fb = Math.round(bar(sh.b) * FPS);
      const next = shots[i + 1];
      const slideIn = !sh.cut, slideOut = !!next && !next.cut;
      if (f < fa - (slideIn ? 5 : 0) || f >= fb + (slideOut ? 5 : 0)) return null;
      const yIn = slideIn ? interpolate(f, [fa - 5, fa + 5], [H, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) : 0;
      const yOut = slideOut ? interpolate(f, [fb - 5, fb + 5], [0, -H], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.inOut(Easing.cubic)}) : 0;
      return (
        <AbsoluteFill key={i} style={{transform: `translateY(${yIn + yOut}px)`, overflow: 'hidden'}}>
          <Media sh={sh} t={t} f={f} fa={fa} fb={fb} />
          <Chrome sh={sh} i={i} t={t} compact={compact} />
        </AbsoluteFill>
      );
    })}
  </AbsoluteFill>
);

export const TopTabs: React.FC<{amt: number}> = ({amt}) => (
  <div style={{position: 'absolute', left: 0, right: 0, top: 120, display: 'flex', justifyContent: 'center', gap: 60, opacity: amt}}>
    <div style={{fontFamily: SG, fontWeight: 500, fontSize: 40, color: DIM, textShadow: shadow}}>Following</div>
    <div style={{fontFamily: SG, fontWeight: 700, fontSize: 40, color: WHITE, textShadow: shadow, borderBottom: `5px solid ${WHITE}`, paddingBottom: 8}}>For You</div>
  </div>
);

/* ------------------------------- lyrics ------------------------------- */
export const EMPH: Record<number, number[]> = {
  2: [3, 9, 10], 3: [5, 6], 4: [1], 5: [3, 8], 6: [0, 1], 7: [8],
  8: [2, 3, 4, 5, 6, 7], 9: [1, 5], 10: [3, 7], 11: [2], 12: [0, 1, 2, 3, 4, 5], 13: [0], 14: [5],
  15: [1, 6], 16: [3, 4], 17: [0, 1, 2], 18: [4, 8], 19: [0, 1], 20: [3],
  21: [2, 3, 4, 5, 6, 7], 22: [1, 5], 23: [3, 7], 24: [2], 25: [0, 1, 2, 3, 4, 5], 26: [0], 27: [5],
  28: [6], 29: [3], 30: [2], 31: [4], 34: [3, 4], 35: [3],
  36: [2, 3, 4, 5, 6, 7], 37: [1, 5], 38: [2, 5], 39: [2], 40: [0, 1, 2, 3, 4, 5], 41: [2], 42: [2],
};
export const SKIP = new Set([0, 1, 32, 33, 43]);   // shown as interface text instead
const Lyric: React.FC<{t: number; l: Line; idx: number}> = ({t, l, idx}) => {
  const toks = l.text.split(' ');
  const chorus = l.sec.startsWith('ch');
  const quiet = l.sec === 'v3';
  const size = quiet ? 74 : chorus ? 124 : 100;
  const fade = 1 - tw(t, l.e + 0.25, 0.3, 0, 1, Easing.in(Easing.quad));
  const em = EMPH[idx] ?? [];
  return (
    <div style={{position: 'absolute', left: 60, right: quiet ? 60 : 170, bottom: quiet ? 330 : idx === 34 ? 800 : 420, display: 'flex', flexWrap: 'wrap', justifyContent: quiet ? 'center' : 'flex-start', alignItems: 'baseline', columnGap: size * 0.2, rowGap: 0, opacity: fade}}>
      {toks.map((w, i) => {
        const ts = l.words[i] - 0.05;
        const on = t >= ts;
        const k = tw(t, ts, 0.22);
        const hot = em.includes(i);
        return (
          <span key={i} style={{fontFamily: quiet ? SG : 'Anton', fontWeight: quiet ? 700 : 400, fontSize: hot && !quiet ? size * 1.14 : size, lineHeight: 1.05, whiteSpace: 'nowrap', textTransform: quiet ? 'none' : 'uppercase',
            color: hot ? (chorus ? PINK : CYAN) : WHITE, opacity: on ? k : 0, transform: `translateY(${(1 - k) * 30}px) scale(${0.86 + 0.14 * k}) rotate(${hot && !quiet ? (random(`r${idx}${i}`) - 0.5) * 5 : 0}deg)`,
            textShadow: '0 5px 26px rgba(0,0,0,.85), 0 0 3px rgba(0,0,0,.95)', WebkitTextStroke: quiet ? undefined : '2px rgba(8,7,12,.55)'}}>
            {w}
          </span>
        );
      })}
    </div>
  );
};
const Lyrics: React.FC<{t: number}> = ({t}) => (
  <>
    {LINES.map((l, idx) => (SKIP.has(idx) || t < l.s - 0.2 || t > l.e + 0.6 ? null : <Lyric key={idx} t={t} l={l} idx={idx} />))}
  </>
);

/* ------------------------------- comment storm ------------------------------- */
const HATE = ['slop', 'AI slop', 'soulless', 'who asked', 'this is fake', 'not art', 'unfollowing', 'ratio', 'garbage', 'touch grass', 'bot', 'zero effort', 'my eyes', 'reported', 'stop posting this', 'why is this on my feed', 'blocked', 'fake', 'cringe', 'a human would never'];
const TURN = ['ok this kinda slaps', 'wait', 'why am i still watching', 'third time watching this', 'the chorus though', 'i hate that i like it', 'ok fine', 'still slop', 'sending this to my group chat', 'who made this'];
export const Storm: React.FC<{t: number; a: number; b: number; n: number; turn: number; seed: string; w?: number; y0?: number; lanes?: number}> = ({t, a, b, n, turn, seed, w = W, y0 = 250, lanes = 9}) => {
  if (t < a - 0.2 || t > b + 3) return null;
  return (
    <AbsoluteFill style={{pointerEvents: 'none', overflow: 'hidden'}}>
      {Array.from({length: n}).map((_, i) => {
        const t0 = a + (i / n) * (b - a) + (random(`${seed}t${i}`) - 0.5) * 0.4;
        if (t < t0) return null;
        const speed = 420 + random(`${seed}s${i}`) * 420;
        const txt = random(`${seed}k${i}`) < turn * ((t0 - a) / (b - a)) ? TURN[Math.floor(random(`${seed}q${i}`) * TURN.length)] : HATE[Math.floor(random(`${seed}h${i}`) * HATE.length)];
        const x = w + 20 - (t - t0) * speed * (w / W > 1.5 ? 1.5 : 1);
        if (x < -700) return null;
        const y = y0 + Math.floor(random(`${seed}y${i}`) * lanes) * 86;
        const big = random(`${seed}b${i}`) < 0.18;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, display: 'flex', alignItems: 'center', gap: 14, background: 'rgba(8,7,12,.62)', borderRadius: 40, padding: big ? '12px 30px 12px 14px' : '8px 24px 8px 10px', whiteSpace: 'nowrap'}}>
            <div style={{width: big ? 52 : 40, height: big ? 52 : 40, borderRadius: 30, background: `hsl(${Math.floor(random(`${seed}c${i}`) * 360)} 45% 55%)`}} />
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: big ? 48 : 36, color: WHITE}}>{txt}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/* ------------------------------- interface gags ------------------------------- */
const Chip: React.FC<{children: React.ReactNode; x?: number; y: number; k: number; color?: string; size?: number}> = ({children, x = 44, y, k, color = WHITE, size = 38}) => (
  <div style={{position: 'absolute', left: x, top: y, opacity: k, transform: `translateX(${(1 - k) * -40}px)`, background: 'rgba(8,7,12,.78)', border: `2px solid ${color}`, borderRadius: 18, padding: '10px 22px', fontFamily: SG, fontWeight: 700, fontSize: size, color, whiteSpace: 'nowrap'}}>{children}</div>
);
const inOut = (t: number, a: number, b: number) => Math.min(tw(t, a, 0.3), 1 - tw(t, b, 0.25, 0, 1, Easing.in(Easing.quad)));

export const Gags: React.FC<{t: number}> = ({t}) => {
  const L = line;
  const views = Math.floor(interpolate(t, [L(3).s, L(3).words[8] + 0.2], [1200, 1000000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic)}));
  const kb = inOut(t, L(4).s - 0.1, L(4).e + 0.5);
  const sugg = ['soulless', 'slop', 'garbage'];
  const pick = t > L(4).words[4] ? (t > L(4).words[7] ? 2 : 1) : 0;
  const hearts = Math.floor(interpolate(t, [L(17).s, L(17).words[4]], [12, 9000], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.quad)}));
  const filt = tw(t, L(15).s, 1.0, 0, 1, Easing.inOut(Easing.cubic));
  const capTxt = 'cant believe people post this AI stuff';
  const capN = Math.floor(clamp01((t - L(15).words[5]) / 1.2) * capTxt.length);
  const watch = `${Math.floor(t / 60)}:${String(Math.floor(t % 60)).padStart(2, '0')}`;
  const bridgeA = bar(68), sheet = inOut(t, bridgeA + 0.1, L(35).s - 0.2);
  const tap1 = t > L(32).s + 0.1, tap2 = t > L(33).s + 0.1;
  const likers = ['maria.k', 'user_48213', 'dev_on_wheels', 'user_90177', 'jo.paints', 'user_55120'];
  return (
    <>
      {/* intro: the system speaks */}
      <Chip y={870} x={120} k={inOut(t, L(0).s - 0.1, bar(2) - 0.1)} size={70}>Suggested for you</Chip>
      <Chip y={250} k={inOut(t, L(1).s - 0.1, bar(4.6) - 0.2)} color={CYAN}>Because you watched something like this</Chip>
      {/* verse 1 */}
      <div style={{position: 'absolute', left: 44, top: 250, opacity: inOut(t, L(3).s, L(3).e + 0.7), fontFamily: 'Anton', fontSize: 120, color: WHITE, textShadow: shadow}}>
        ▶ {views.toLocaleString('en-US')}<div style={{fontFamily: SG, fontWeight: 700, fontSize: 36, color: CYAN, marginTop: -8}}>screens · and counting</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, height: 250, transform: `translateY(${(1 - kb) * 260}px)`, background: 'rgba(22,20,30,.96)', borderTop: '2px solid rgba(255,255,255,.12)'}}>
        <div style={{display: 'flex', gap: 14, padding: '26px 30px'}}>
          {sugg.map((w, i) => (
            <div key={w} style={{flex: 1, textAlign: 'center', fontFamily: SG, fontWeight: 700, fontSize: 44, color: i === pick ? BG : WHITE, background: i === pick ? CYAN : 'rgba(255,255,255,.1)', borderRadius: 18, padding: '18px 0'}}>{w}</div>
          ))}
        </div>
        <div style={{fontFamily: SG, fontWeight: 500, fontSize: 30, color: DIM, textAlign: 'center'}}>predicted before you typed it</div>
      </div>
      <Chip y={250} k={inOut(t, L(5).words[7], L(5).e + 1.2)} color={PINK} size={54}>#soulless · Trending now ↑</Chip>
      {/* verse 2 */}
      {t > L(15).s - 0.1 && t < bar(34.1) && (
        <>
          <AbsoluteFill style={{clipPath: `inset(0 0 0 ${filt * 100}%)`, backdropFilter: 'saturate(.35) contrast(1.25) brightness(.8)', WebkitBackdropFilter: 'saturate(.35) contrast(1.25) brightness(.8)'}} />
          <div style={{position: 'absolute', left: `${filt * 100}%`, top: 0, bottom: 0, width: 6, background: WHITE, boxShadow: `0 0 30px ${WHITE}`, opacity: filt < 0.99 ? 1 : 0}} />
          <Chip y={250} k={inOut(t, L(15).s, bar(34.1) - 0.2)} color={CYAN}>Beauty filter: ON</Chip>
          <div style={{position: 'absolute', left: 44, right: 200, bottom: 272, fontFamily: SG, fontWeight: 500, fontSize: 36, color: WHITE, textShadow: shadow}}>
            {capTxt.slice(0, capN)}{capN > 0 && capN < capTxt.length ? '|' : ''}
            <div style={{fontSize: 26, color: CYAN, opacity: capN > 0 ? 1 : 0}}>✦ caption suggested for you</div>
          </div>
        </>
      )}
      <Chip y={250} k={inOut(t, L(16).words[2], bar(36) - 0.2)} color={PINK} size={46}>♫ Angry Song · picked for you</Chip>
      <div style={{position: 'absolute', left: 44, top: 250, opacity: inOut(t, L(17).s, bar(38) - 0.2), display: 'flex', alignItems: 'center', gap: 20}}>
        <Heart size={130} fill={PINK} /><div style={{fontFamily: 'Anton', fontSize: 150, color: WHITE, textShadow: shadow}}>{hearts.toLocaleString('en-US')}</div>
      </div>
      <div style={{position: 'absolute', left: 44, top: 760, width: 500, opacity: inOut(t, L(18).s, bar(41) - 0.2)}}>
        {likers.map((u, i) => {
          const bot = u.startsWith('user_');
          const known = t > L(18).words[6] + i * 0.12;
          return (
            <div key={u} style={{display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(8,7,12,.72)', borderRadius: 16, padding: '10px 18px', marginBottom: 10, opacity: tw(t, L(18).s + i * 0.1, 0.25)}}>
              <Heart size={34} fill={PINK} />
              <div style={{fontFamily: SG, fontWeight: 700, fontSize: 34, color: WHITE, flex: 1}}>{u}</div>
              <div style={{fontFamily: SG, fontWeight: 700, fontSize: 28, color: bot ? PINK : CYAN, opacity: known ? 1 : 0}}>{bot ? 'not a person' : 'person'}</div>
            </div>
          );
        })}
      </div>
      <div style={{position: 'absolute', left: 44, top: 250, opacity: inOut(t, L(20).s, bar(44) - 0.15), fontFamily: 'Anton', fontSize: 170, color: WHITE, textShadow: shadow}}>
        {watch}<div style={{fontFamily: SG, fontWeight: 700, fontSize: 38, color: CYAN, marginTop: -14}}>your watch time, this video</div>
      </div>
      {/* bridge: the menu that does nothing */}
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 0, transform: `translateY(${(1 - sheet) * 700}px)`, background: 'rgba(22,20,30,.97)', borderRadius: '44px 44px 0 0', padding: '30px 50px 90px', borderTop: '2px solid rgba(255,255,255,.12)'}}>
        <div style={{width: 110, height: 8, borderRadius: 4, background: 'rgba(255,255,255,.3)', margin: '0 auto 30px'}} />
        {[['Not interested', tap1, L(32).s], ['Show me less of this', tap2, L(33).s]].map(([label, on, at]) => (
          <div key={label as string} style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: on ? 'rgba(255,46,136,.22)' : 'rgba(255,255,255,.07)', border: `2px solid ${on ? PINK : 'transparent'}`, borderRadius: 24, padding: '30px 36px', marginBottom: 22, transform: `scale(${on ? 1 - 0.04 * Math.max(0, 1 - (t - (at as number)) * 5) : 1})`}}>
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: 54, color: WHITE}}>{label as string}</div>
            <div style={{fontFamily: SG, fontWeight: 700, fontSize: 44, color: CYAN, opacity: on && t > (at as number) + (label === 'Not interested' ? 1.15 : 1.75) ? 1 : 0}}>Okay.</div>
          </div>
        ))}
        <div style={{fontFamily: SG, fontWeight: 500, fontSize: 32, color: DIM, textAlign: 'center', marginTop: 8}}>Your feedback helps us show you more of this.</div>
      </div>
      <div style={{position: 'absolute', left: 44, top: 250, opacity: inOut(t, L(34).s, L(35).e), fontFamily: 'Anton', fontSize: 190, color: WHITE, textShadow: shadow}}>
        0:40<div style={{fontFamily: SG, fontWeight: 700, fontSize: 38, color: PINK, marginTop: -16}}>you stayed</div>
      </div>
      {/* final chorus + outro */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 210, opacity: inOut(t, L(41).words[2], bar(89) - 0.2), transform: `translateY(${(1 - tw(t, L(41).words[2], 0.35)) * -160}px)`, background: 'rgba(22,20,30,.95)', borderRadius: 30, padding: '26px 34px', display: 'flex', gap: 24, alignItems: 'center', boxShadow: '0 20px 60px rgba(0,0,0,.6)'}}>
        <div style={{width: 84, height: 84, borderRadius: 20, background: PINK, display: 'flex', alignItems: 'center', justifyContent: 'center'}}><Heart size={52} /></div>
        <div>
          <div style={{fontFamily: SG, fontWeight: 700, fontSize: 38, color: WHITE}}>Reminder set · Tomorrow 2:07 AM</div>
          <div style={{fontFamily: SG, fontWeight: 500, fontSize: 32, color: DIM}}>claudia posted something for you</div>
        </div>
      </div>
      <Chip y={900} x={150} k={inOut(t, L(43).s - 0.15, bar(91) - 0.1)} size={64} color={CYAN}>Because you watched this</Chip>
      <div style={{position: 'absolute', left: 0, right: 0, top: 860, textAlign: 'center', opacity: inOut(t, bar(95.5) + 0.1, DURATION - 0.6), fontFamily: SG, fontWeight: 700, fontSize: 54, color: WHITE}}>
        Up next in {Math.max(1, 3 - Math.floor((t - bar(95.5)) / ((DURATION - 1 - bar(95.5)) / 3)))}
        <div style={{fontFamily: SG, fontWeight: 500, fontSize: 36, color: DIM, marginTop: 14}}>more for you</div>
      </div>
    </>
  );
};

/* ------------------------------- root ------------------------------- */
export const Grain: React.FC<{t: number; amt: number}> = ({t, amt}) => {
  const k = Math.floor(t * 15);
  return (
    <AbsoluteFill style={{pointerEvents: 'none', opacity: amt, mixBlendMode: 'overlay',
      backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent("<svg xmlns='http://www.w3.org/2000/svg' width='300' height='300'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.85' numOctaves='2' stitchTiles='stitch'/><feColorMatrix values='0 0 0 0 .5  0 0 0 0 .5  0 0 0 0 .5  0 0 0 1.4 -0.35'/></filter><rect width='300' height='300' filter='url(#n)'/></svg>")}")`,
      backgroundPosition: `${Math.floor(random(`gx${k}`) * 300)}px ${Math.floor(random(`gy${k}`) * 300)}px`}} />
  );
};

export const Feed: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const v3a = bar(59), v3b = bar(68);
  const ui = Math.min(tw(t, bar(2) - 0.1, 0.4), t < v3a ? 1 : t < v3b ? 1 - tw(t, v3a, 0.4) : tw(t, v3b, 0.3), 1 - tw(t, bar(95.5), 0.4));
  const fadeOut = 1 - tw(t, DURATION - 0.9, 0.8, 0, 1, Easing.in(Easing.quad));
  const CH: [number, number][] = [[16, 29], [44, 57], [74, 89]];
  const inChorus = CH.some(([a, b]) => t >= bar(a) && t < bar(b));
  const flash = Math.max(...CH.map(([a]) => (t >= bar(a) ? Math.max(0, 1 - (t - bar(a)) * 5) : 0)));
  return (
    <AbsoluteFill style={{background: BG}}>
      <Audio src={staticFile('song.wav')} />
      <AbsoluteFill style={{opacity: fadeOut}}>
        <AbsoluteFill style={{transform: `scale(${1 + (inChorus ? 0.022 * pulse(t, 3) : 0)})`}}>
          <FeedLayer t={t} f={f} />
        </AbsoluteFill>
        <Storm t={t} a={bar(16)} b={bar(28.5)} n={46} turn={0} seed="a" />
        <Storm t={t} a={bar(44)} b={bar(56.5)} n={62} turn={0.35} seed="b" />
        <Storm t={t} a={bar(74)} b={bar(85.5)} n={76} turn={0.95} seed="c" />
        <TopTabs amt={ui} />
        <Gags t={t} />
        <Lyrics t={t} />
        <AbsoluteFill style={{background: WHITE, opacity: flash * 0.55, pointerEvents: 'none'}} />
        <Grain t={t} amt={0.1} />
      </AbsoluteFill>
    </AbsoluteFill>
  );
};
