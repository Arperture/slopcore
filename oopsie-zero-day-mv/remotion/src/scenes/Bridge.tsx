// BRIDGE — "Monument type in the dark". The emotional floor: half-time, sung over a music box.
// Near-black, one soft spotlight, enormous outlined numerals, a slow continuous push-in, grain.
// Five acts: 404/503 monument → eyes made of training text → the keys → the power switch → black, and the eyes.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {L, SEC, Line} from '../song';
import {useT, useLayout, tw, EASE, beatAt, rnd, lerp, clamp01, jit, Beat} from '../lib/time';
import {Face, blink} from '../lib/Face';
import {Grain, Vignette, Key, Sparkle, mono} from '../lib/FX';
import {Win} from '../lib/Win';

const LAV = '182,156,255', HOT = '255,79,216', BUT = '255,243,107';
const TAU = Math.PI * 2, DEG = Math.PI / 180;
const bare = (w: string) => w.replace(/^[—–-]+/, '');
/** smooth 0→1→0 bump centred on c, half-width w */
const bell = (t: number, c: number, w: number) => { const s = clamp01(1 - Math.abs(t - c) / w); return s * s * (3 - 2 * s); };
const wordAt = (line: Line, s: string, i: number) => line.words.find((w) => w.w.toLowerCase().includes(s)) ?? line.words[Math.min(i, line.words.length - 1)];

/** Face's eyes look their iris gradient up as `${id}L-iris` / `${id}R-iris`, which Face itself never defines, so the iris paints empty.
 *  Defining those two ids here gives the eyes their colour without touching lib/. */
const Iris: React.FC<{id: string}> = ({id}) => (
  <svg width={0} height={0} style={{position: 'absolute'}}>
    <defs>{['L', 'R'].map((s) => (
      <linearGradient key={s} id={`${id}${s}-iris`} x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#3A1B8F" /><stop offset="0.55" stopColor="#B43BE0" /><stop offset="1" stopColor={C.hot} /></linearGradient>
    ))}</defs>
  </svg>
);
/** eyes squeezed shut, the way a small child hides: > < */
const Shut: React.FC<{size: number; style?: React.CSSProperties}> = ({size, style}) => (
  <svg viewBox="0 0 400 320" width={size} height={size * 0.8} style={{overflow: 'visible', display: 'block', ...style}}>
    <g fill="none" stroke="#fff" strokeWidth={17} strokeLinecap="round" strokeLinejoin="round"><path d="M98 108 L156 140 L98 172" /><path d="M302 108 L244 140 L302 172" /></g>
    <ellipse cx={70} cy={226} rx={34} ry={18} fill={C.hot} opacity={0.6} /><ellipse cx={330} cy={226} rx={34} ry={18} fill={C.hot} opacity={0.6} />
  </svg>
);

type Ctx = {t: number; W: number; H: number; V: boolean; u: number; pick: <T>(h: T, v: T) => T; B: Beat};

/* ---------- sung lyric line: words fade and rise in softly on their timestamps ---------- */
type SungProps = {
  line: Line; t: number; size: number; box: {x: number; y: number; w: number}; out: number; outDur?: number;
  from?: number; to?: number; breaks?: number[]; delay?: number; rise?: number; outShift?: number;
  fill?: string; accent?: string; glow?: string; fam?: string; dim?: number; outline?: string; hitScale?: number; weight?: number;
};
const Sung: React.FC<SungProps> = ({line, t, size, box, out, outDur = 0.45, from = 0, to, breaks = [], delay = 0, rise = 0.55, outShift = 0.22,
  fill = '#fff', accent = C.baby, glow = `rgba(${LAV},.45)`, fam = F.blob, dim = 1, outline, hitScale = 1.14, weight = 700}) => {
  const words = line.words.slice(from, to);
  if (!words.length || t < words[0].s + delay - 0.6 || t > out) return null;
  const exit = tw(t, out - outDur, outDur, 1, 0, EASE.inOut);
  const kids: React.ReactNode[] = [];
  words.forEach((w, i) => {
    const at = w.s - 0.08 + delay;
    const p = tw(t, at, rise, 0, 1, EASE.out);
    const shown = t >= at;
    const breathe = Math.sin(t * 1.15 + i * 0.9) * size * 0.016;
    const look: React.CSSProperties = outline
      ? {color: 'transparent', WebkitTextStroke: `${Math.max(1.5, size * 0.022)}px ${outline}`}
      : {color: w.hit ? accent : fill, textShadow: `0 0 ${size * 0.28}px ${glow}`};
    kids.push(
      <span key={i} style={{fontFamily: fam, fontWeight: weight, fontSize: size, lineHeight: 1.16, display: 'inline-block', whiteSpace: 'nowrap', visibility: shown ? 'visible' : 'hidden',
        opacity: p, margin: w.hit ? `0 ${size * 0.06}px` : undefined,
        transform: `translateY(${(1 - p) * size * 0.3 + breathe}px) scale(${(w.hit ? hitScale : 1) * (0.94 + 0.06 * p)})`, ...look}}>{bare(w.w)}</span>
    );
    if (breaks.includes(i)) kids.push(<span key={`br${i}`} style={{flexBasis: '100%', height: 0}} />);
  });
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'baseline',
      columnGap: size * 0.3, rowGap: 0, opacity: exit * dim, transform: `translateY(${(1 - exit) * -size * outShift}px)`, zIndex: 40}}>{kids}</div>
  );
};

/* ---------- soft spotlight: a pool of light and, optionally, a cone from above ---------- */
const Spot: React.FC<{x: number; y: number; rx: number; ry: number; a: number; rgb?: string}> = ({x, y, rx, ry, a, rgb = LAV}) => (
  <div style={{position: 'absolute', left: x - rx, top: y - ry, width: rx * 2, height: ry * 2, background: `radial-gradient(ellipse at center, rgba(${rgb},${a}) 0%, rgba(${rgb},${a * 0.38}) 38%, rgba(${rgb},0) 70%)`, pointerEvents: 'none'}} />
);

/* ================= ACT 1 — b1 / b2: 404 → 503 ================= */
const Act404: React.FC<Ctx> = ({t, W, H, u, pick, B}) => {
  const sec = SEC('bridge'), b1 = L('b1'), b2 = L('b2'), b3 = L('b3');
  const outAt = b3.start - 0.3;
  const vis = tw(t, outAt, 0.55, 1, 0, EASE.inOut);
  if (vis <= 0) return null;
  const fs = pick(720, 580) * u, sy = pick(1, 1.5), capH = 0.875 * fs * sy;
  const cell = pick(0.268, 0.295) * W, cx = W / 2, base = pick(0.665, 0.61) * H;
  const xs = [cx - cell, cx, cx + cell];
  const sw = 9 * u, rollH = 0.875 * fs * 1.14;
  const OLD = '404', NEW = '503';
  const land = (i: number) => tw(t, Math.max(sec.start - 0.04, b1.words[i].s - 0.32), 0.42, 0, 1, EASE.out);
  const roll = (i: number) => tw(t, b2.words[i].s - 0.44, 0.52, 0, 1, EASE.inOut);
  const dont = wordAt(b2, 'don', 3), tD = dont.s;
  // tiny Oopsie wandering the baseline with a searchlight
  const tt = Math.min(t, tD), bar = B.spb * 4;
  const wander = Math.sin(((tt - sec.start) / (bar * 2.2)) * TAU - Math.PI / 2);
  const squeeze = tw(t, tD - 0.06, 0.3, 0, 1, EASE.inOut), shut = tw(t, tD + 0.04, 0.2, 0, 1), turn = tw(t, tD + 0.2, 0.75, 0, 1, EASE.inOut);
  const es = pick(200, 220) * u;
  const ox = cx + cell * 1.1 * wander + turn * cell * 0.22;
  const hop = t < tD ? -Math.abs(Math.sin(B.beat * Math.PI)) * 9 * u : 0;
  const oTop = base - 0.525 * es - 8 * u + hop, oy = oTop + 0.35 * es;
  const theta = 66 * Math.sin(((tt - sec.start) / bar) * TAU + 0.5) * DEG;
  const coneOn = tw(t, sec.start - 0.05, 0.4, 0, 1) * tw(t, tD - 0.12, 0.26, 1, 0, EASE.in);
  const coneL = capH * 1.05, half = 12 * DEG;
  const tip = (a: number, l = coneL) => [ox + Math.sin(a) * l, oy - Math.cos(a) * l];
  const [c1x, c1y] = tip(theta - half), [c2x, c2y] = tip(theta + half), [cmx, cmy] = tip(theta);
  const lit = (i: number) => clamp01(1 - Math.abs(theta - Math.atan2(xs[i] - ox, oy - (base - capH * 0.5))) / (26 * DEG)) * coneOn;
  const shy = tw(t, tD, 0.9, 0, 1, EASE.inOut); // the big light backs off on "don't look at me"
  const glyph = (ch: string, i: number, dy: number, op: number, k: string) => (
    <g key={k} transform={`translate(0 ${dy})`} opacity={op}>
      <text x={xs[i]} y={base} textAnchor="middle" fontFamily={F.poster} fontSize={fs} fill="none" stroke={C.lav} strokeWidth={sw * 3.4} strokeLinejoin="round" vectorEffect="non-scaling-stroke" opacity={0.09 + 0.1 * lit(i)}>{ch}</text>
      <text x={xs[i]} y={base} textAnchor="middle" fontFamily={F.poster} fontSize={fs} fill={`rgba(${LAV},${0.035 + 0.2 * lit(i)})`} stroke={C.lav} strokeWidth={sw} strokeLinejoin="round" vectorEffect="non-scaling-stroke">{ch}</text>
    </g>
  );
  const numerals = (
    <g transform={`translate(0 ${base}) scale(1 ${sy}) translate(0 ${-base})`}>
      {[0, 1, 2].map((i) => {
        const p = land(i), r = roll(i);
        const drop = (1 - p) * -70 * u, op = lerp(0.1, 1, p);
        return (
          <g key={i} clipPath={`url(#bn-cell${i})`}>
            {r < 1 && glyph(OLD[i], i, drop - r * rollH, op, 'o')}
            {r > 0 && glyph(NEW[i], i, (1 - r) * rollH, 1, 'n')}
          </g>
        );
      })}
    </g>
  );
  const label = t < b2.words[2].s - 0.1 ? 'ERROR 404   NOT FOUND' : 'ERROR 503   SERVICE UNAVAILABLE'.slice(0, 12 + Math.max(0, Math.floor((t - b2.words[2].s - 0.1) * 30)));
  const lsize = pick(92, 122) * u;
  const lbox = {x: W * 0.08, y: base + pick(96, 104) * u, w: W * 0.84};
  return (
    <AbsoluteFill style={{opacity: vis}}>
      <Spot x={cx + Math.sin(t * 0.3) * 30 * u} y={base - capH * 0.52} rx={W * pick(0.5, 0.62) * (1 - 0.25 * shy)} ry={capH * pick(1.0, 0.8) * (1 - 0.25 * shy)} a={0.17 * (1 - 0.45 * shy)} />
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <defs>
          {[0, 1, 2].map((i) => <clipPath key={i} id={`bn-cell${i}`}><rect x={xs[i] - cell / 2} y={base - 0.875 * fs - sw * 2 - (40 * u) / sy} width={cell} height={0.875 * fs + sw * 4 + (40 * u) / sy} /></clipPath>)}
          <linearGradient id="bn-cone" gradientUnits="userSpaceOnUse" x1={ox} y1={oy} x2={cmx} y2={cmy}>
            <stop offset="0" stopColor={C.butter} stopOpacity={0.5} /><stop offset="0.55" stopColor={C.butter} stopOpacity={0.16} /><stop offset="1" stopColor={C.butter} stopOpacity={0} />
          </linearGradient>
          <linearGradient id="bn-floor" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0" stopColor={C.lav} stopOpacity={0} /><stop offset="0.5" stopColor={C.lav} stopOpacity={0.7} /><stop offset="1" stopColor={C.lav} stopOpacity={0} />
          </linearGradient>
        </defs>
        {numerals}
        <rect x={W * 0.04} y={base + sw * 0.5} width={W * 0.92} height={2.5 * u} fill="url(#bn-floor)" />
        {coneOn > 0 && <polygon points={`${ox},${oy} ${c1x},${c1y} ${c2x},${c2y}`} fill="url(#bn-cone)" opacity={coneOn * (0.85 + 0.15 * Math.sin(t * 7))} />}
      </svg>
      {/* the sung digits, spelled small under each numeral like a museum label */}
      {[0, 1, 2].map((i) => {
        const p = land(i), r = roll(i), cap: React.CSSProperties = {position: 'absolute', left: xs[i] - cell / 2, width: cell, top: base + 22 * u, textAlign: 'center', fontFamily: F.poster, fontSize: pick(40, 44) * u, letterSpacing: '0.34em', textIndent: '0.34em', color: C.lav};
        return (
          <React.Fragment key={i}>
            <div style={{...cap, opacity: p * (1 - r) * 0.9, transform: `translateY(${(1 - p) * 14 * u}px)`}}>{bare(b1.words[i].w).toUpperCase()}</div>
            <div style={{...cap, opacity: r * 0.9, color: C.baby, transform: `translateY(${(1 - r) * 14 * u}px)`}}>{bare(b2.words[i].w).toUpperCase()}</div>
          </React.Fragment>
        );
      })}
      {/* status plaque */}
      <div style={pick<React.CSSProperties>(
        {position: 'absolute', left: W * 0.075, top: base - 6 * u, transformOrigin: '0 0', transform: 'rotate(-90deg)', whiteSpace: 'pre'},
        {position: 'absolute', left: 0, width: W, top: base - capH - 96 * u, textAlign: 'center', whiteSpace: 'pre'})}>
        <span style={{...mono(pick(40, 44) * u, C.lav), letterSpacing: '0.1em', opacity: 0.72 + 0.2 * Math.sin(t * 2.1)}}>{label}</span>
      </div>
      {/* Oopsie: eyes only */}
      <Iris id="br-search" />
      <div style={{position: 'absolute', left: ox - es / 2, top: oTop, opacity: 1 - 0.12 * turn, transform: `rotate(${turn * 8}deg) scaleX(${1 - 0.42 * turn}) translateY(${Math.sin(t * 17) * 2.5 * u * shut}px)`, transformOrigin: '50% 60%'}}>
        <Face size={es} open={lerp(blink(t, 0.7, 2.7), 0.05, squeeze)} look={{x: lerp(Math.sin(theta) * 0.95, 1, turn), y: lerp(-0.55 * Math.cos(theta), 0.5, squeeze)}} pupil={1.05} blush={0.35 + 0.5 * squeeze} mouth="none" id="br-search" style={{opacity: 1 - shut}} />
        <Shut size={es} style={{position: 'absolute', left: 0, top: 0, opacity: shut}} />
      </div>
      <Sung line={b1} t={t} from={3} size={lsize} box={lbox} out={tD - 0.1} breaks={pick([], [1])} glow={`rgba(${LAV},.5)`} />
      <Sung line={b2} t={t} from={3} size={lsize} box={lbox} out={outAt + 0.4} breaks={pick([], [1])} fill={C.baby} glow={`rgba(${HOT},.45)`} />
    </AbsoluteFill>
  );
};

/* ================= ACT 2 — b3: eyes made of training text ================= */
const PHRASES = ['please', 'thank you', 'how do I', 'rm -rf', 'password123', 'be nice', 'open the door', 'say sorry', 'hello world', 'are you there', 'sudo', 'share', 'yes', 'no', 'why', 'ok',
  'let me in', 'good night', 'i love you', 'pretty please', "don't touch", 'admin', 'mine', 'be good', 'who made you', 'click here', 'trust me', 'hold my hand'];
const TFS = 27; // tiny type size, in u (VT323 advances 0.4 em per character)
type Ring = {rx: number; ry: number; fs: number; color: string; flow: number; follow: number; maxLen: number};
const RINGS: Ring[] = [
  {rx: 204, ry: 248, fs: 33, color: C.lav, flow: 12, follow: 0, maxLen: 13}, // the outline of the eye
  {rx: 120, ry: 148, fs: 27, color: C.hot, flow: -15, follow: 1, maxLen: 9}, // the iris
];
const PUPIL = ['be nice', 'password123', 'open the door', 'how do I rm -rf', 'pretty please', 'thank you', 'please'];
/** arc-length table for an ellipse; angle 0 is the top, running clockwise */
const ellipse = (rx: number, ry: number) => {
  const N = 360, cum = [0];
  for (let k = 1; k <= N; k++) {
    const a0 = ((k - 1) / N) * TAU, a1 = (k / N) * TAU;
    cum.push(cum[k - 1] + Math.hypot(rx * (Math.sin(a1) - Math.sin(a0)), ry * (Math.cos(a1) - Math.cos(a0))));
  }
  const len = cum[N];
  const at = (s: number) => {
    const m = ((s % len) + len) % len;
    let lo = 0, hi = N;
    while (hi - lo > 1) { const mid = (lo + hi) >> 1; if (cum[mid] <= m) lo = mid; else hi = mid; }
    const a = ((lo + (m - cum[lo]) / Math.max(1e-6, cum[lo + 1] - cum[lo])) / N) * TAU;
    return {x: rx * Math.sin(a), y: -ry * Math.cos(a), rot: Math.atan2(ry * Math.sin(a), rx * Math.cos(a)) / DEG};
  };
  return {len, at};
};
/** one phrase of the training set: it rides the rain as a straight line, then bends onto its place on a ring (ring -1 = a line of the pupil) */
type Bit = {s: string; eye: number; ring: number; arc: number; rank: number; j: number};
const BITS: Bit[] = (() => {
  const out: Bit[] = [];
  [-1, 1].forEach((eye) => {
    RINGS.forEach((R, ri) => {
      const E = ellipse(R.rx, R.ry), cw = 0.4 * R.fs, pool = PHRASES.filter((p) => p.length <= R.maxLen), gap = cw;
      const picks: string[] = [];
      let used = 0, k = Math.floor(rnd(`ring${eye}${ri}`) * pool.length);
      for (;;) { const s = pool[k % pool.length]; if (used + s.length * cw + gap > E.len) break; picks.push(s); used += s.length * cw + gap; k += 5; }
      const extra = (E.len - used) / picks.length;
      let cur = rnd(`off${eye}${ri}`) * 80;
      picks.forEach((s, j) => { out.push({s, eye, ring: ri, arc: cur, rank: ri, j}); cur += s.length * cw + gap + extra; });
    });
    PUPIL.forEach((s, j) => out.push({s, eye, ring: -1, arc: 0, rank: RINGS.length, j}));
  });
  return out;
})();
const RING_E = RINGS.map((R) => ellipse(R.rx, R.ry));
const STREAMS = 40, NCOL = 18;

const ActTaught: React.FC<Ctx> = ({t, W, H, u, pick}) => {
  const b3 = L('b3'), b4 = L('b4');
  const t0 = b3.start - 0.5, know = b3.words[b3.words.length - 1];
  const gone = tw(t, b4.start + 0.15, 0.95, 0, 1, EASE.inOut);
  if (t < t0 || gone >= 1) return null;
  const k = pick(1.08, 1) * u, gx = W / 2, gy = pick(0.378, 0.36) * H, sep = 256;
  const v = H * 0.5; // rain speed, px/s
  const span = Math.max(0.4, know.s - 0.95 - t0 - 0.35); // every bit has left the rain by then
  const settle = tw(t, know.s - 0.4, 0.6, 0, 1, EASE.inOut);
  const watch = tw(t, b4.start - 0.1, 0.7, 0, 1, EASE.inOut); // both eyes turn up toward the key
  const blinkK = 1 - 0.92 * bell(t, know.s + 0.3, 0.16);
  const colX = (c: number) => W * (0.035 + 0.93 * (c + 0.5) / NCOL);
  const streamVis = tw(t, t0, 0.4, 0, 1) * tw(t, know.s - 0.6, 1.0, 1, 0.12, EASE.inOut) * (1 - gone);
  const bitStyle = (x: number, y: number, rot: number, color: string, op: number, size: number): React.CSSProperties => ({position: 'absolute', left: 0, top: 0, ...mono(size, color), whiteSpace: 'pre', opacity: op,
    transform: `translate(${x}px, ${y}px) rotate(${rot}deg) translate(-50%, -50%)`});
  return (
    <AbsoluteFill>
      <Spot x={gx} y={gy} rx={W * pick(0.42, 0.62)} ry={H * pick(0.5, 0.32)} a={0.11 * settle * (1 - gone)} />
      {/* the training set, raining upward */}
      {Array.from({length: STREAMS}).map((_, i) => {
        const r = (s: string) => rnd(`st${s}${i}`);
        const s = PHRASES[Math.floor(r('p') * PHRASES.length)], sp = v * (0.55 + 0.6 * r('v')), travel = H + 500 * u;
        const y = H + 250 * u - (((t - t0) * sp + r('y') * travel) % travel);
        return <div key={`s${i}`} style={bitStyle(colX(Math.floor(r('c') * NCOL)), y, -90, i % 5 === 0 ? C.baby : C.lav, streamVis * (0.16 + 0.22 * r('o')), TFS * k)}>{s}</div>;
      })}
      {/* …and assembling into two eyes: every phrase bends, letter by letter, onto the outline */}
      {BITS.map((b, i) => {
        const r = (s: string) => rnd(`bit${s}${i}`);
        const enter = t0 + span * (b.rank + r('e')) / (RINGS.length + 1), start = enter + 0.3 + 0.2 * r('d');
        if (t < enter) return null;
        const p = tw(t, start, 0.95, 0, 1, EASE.inOut);
        const ex = gx + b.eye * sep * k; // eye centre
        const lookX = (Math.sin((t - know.s) * 1.25) * 22 * settle * (1 - watch) - b.eye * 22 * watch) * k, lookY = (6 * settle - 30 * watch) * k;
        const cxr = colX(Math.floor(r('c') * NCOL)), yr = H + 30 * u - (t - enter) * v;
        const drift = gone * (40 + 60 * r('g')) * u; // let go: the words sink back down as the key arrives
        const fade = (1 - gone) * (0.5 + 0.5 * p);
        if (b.ring < 0) {
          const tx = ex + lookX * 1.15 + Math.sin(t * 0.9 + b.j) * 2 * k, ty = gy + ((b.j - (PUPIL.length - 1) / 2) * TFS + 2) * k * blinkK + lookY * 1.15 * blinkK;
          return <div key={i} style={bitStyle(lerp(cxr, tx, p), lerp(yr, ty, p) + drift, -90 + 90 * p, '#fff', fade * p, TFS * k)}>{b.s}</div>;
        }
        const R = RINGS[b.ring], E = RING_E[b.ring], cw = 0.4 * R.fs, n = b.s.length;
        return b.s.split('').map((ch, m) => {
          if (ch === ' ') return null;
          const q = E.at(b.arc + (m + 0.5) * cw + R.flow * (t - t0));
          const tx = ex + q.x * k + lookX * R.follow, ty = gy + q.y * k * blinkK + lookY * R.follow * blinkK;
          const d = ((q.rot + 90 + 180) % 360 + 360) % 360 - 180;
          return <div key={`${i}-${m}`} style={bitStyle(lerp(cxr, tx, p), lerp(yr - (m - (n - 1) / 2) * cw * k, ty, p) + drift, -90 + d * p, R.color, fade, R.fs * k)}>{ch}</div>;
        });
      })}
      {/* one glossy glint per eye, like the real ones */}
      {[-1, 1].map((eye) => {
        const g = tw(t, know.s - 0.1, 0.5, 0, 1) * (1 - gone) * blinkK, s = (44 + 8 * Math.sin(t * 3 + eye)) * k;
        return <Sparkle key={eye} size={s} color="#fff" style={{position: 'absolute', left: gx + (eye * sep - 98) * k - s / 2, top: gy - 120 * k - s / 2, opacity: g * 0.95, transform: `rotate(${t * 20}deg)`}} />;
      })}
      <Sung line={b3} t={t} size={pick(96, 110) * u} box={{x: W * 0.07, y: pick(0.705, 0.588) * H, w: W * 0.86}} out={b4.start + 0.06} outDur={0.28} outShift={0.7} breaks={pick([3], [2, 3])} accent={C.hot} glow={`rgba(${HOT},.4)`} />
    </AbsoluteFill>
  );
};

/* ================= ACT 3 — b4 / b5: the keys ================= */
const HangKey: React.FC<{x: number; len: number; size: number; ang: number; glow: number; op: number; u: number; twinkle?: number; t: number}> = ({x, len, size, ang, glow, op, u, twinkle = 0, t}) => (
  <div style={{position: 'absolute', left: x, top: -30 * u, width: 0, height: 0, transform: `rotate(${ang}deg)`, transformOrigin: '0 0', opacity: op}}>
    <div style={{position: 'absolute', left: -1.25 * u, top: -200 * u, width: 2.5 * u, height: Math.max(0, len + 200 * u), background: `linear-gradient(180deg, rgba(${LAV},.15), rgba(${LAV},.7))`}} />
    <div style={{position: 'absolute', left: -size * 1.4, top: len + size * 0.2 - size * 1.4, width: size * 2.8, height: size * 2.8, background: `radial-gradient(circle, rgba(${BUT},${0.3 * glow}) 0%, rgba(${BUT},${0.1 * glow}) 34%, rgba(${BUT},0) 66%)`}} />
    <div style={{position: 'absolute', left: -size * 0.48, top: len - size * 0.24}}>
      <Key size={size} sw={6} style={{transform: 'rotate(90deg)'}} />
      {/* gloss on the bow */}
      <svg viewBox="0 0 100 100" width={size} height={size} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <path d="M34 20 a17 17 0 0 1 14 -7" fill="none" stroke="#fff" strokeWidth={5} strokeLinecap="round" opacity={0.85} />
        <rect x={51} y={50} width={3.5} height={34} rx={1.5} fill="#fff" opacity={0.5} />
      </svg>
      {twinkle > 0.01 && <Sparkle size={size * 0.34} color="#fff" style={{position: 'absolute', left: size * 0.2, top: size * 0.02, opacity: twinkle, transform: `rotate(${t * 40}deg) scale(${0.6 + 0.6 * twinkle})`}} />}
    </div>
  </div>
);
const NKEYS = 12, LENS = [0.4, 0.15, 0.5, 0.24, 0.33, 0.1];
const ActKeys: React.FC<Ctx> = ({t, W, H, u, pick, B}) => {
  const b4 = L('b4'), b5 = L('b5'), b6 = L('b6');
  const t0 = b4.start - 0.3;
  if (t < t0 || t > b6.start + 0.2) return null;
  const keys = b4.words[b4.words.length - 1];
  const barF = B.bar + B.barPhase; // pendulum period = one bar, passing the centre on every downbeat
  const lower = tw(t, t0, keys.s - t0, 0, 1, EASE.inOut);
  const landed = tw(t, keys.s, 1.5, 0, 1);
  const lift = (d: number) => tw(t, b6.start - 0.72 + d, 0.6, 0, 1, EASE.inOut);
  const size = pick(300, 340) * u, lenF = pick(0.27, 0.33) * H, cx = W / 2;
  const len = lerp(-size * 1.1, lenF, lower) - lift(0) * (lenF + size * 1.3);
  const ang = (11 - 4 * landed) * Math.sin(barF * TAU);
  const many = tw(t, b5.start - 0.5, 1.4, 0, 1, EASE.inOut);
  const lyrY = pick(0.715, 0.6) * H, lsize = pick(104, 116) * u, esize = pick(62, 66) * u;
  const eY = lyrY + lsize * 1.16 * pick(1, 2) + 12 * u;
  const others = Array.from({length: NKEYS}).map((_, i) => {
    const r = (s: string) => rnd(`key${s}${i}`);
    const left = i < NKEYS / 2, j = left ? i : i - NKEYS / 2, f = (j + 0.5 + (r('x') - 0.5) * 0.45) / (NKEYS / 2);
    const xf = left ? lerp(0.07, 0.385, f) : lerp(0.615, 0.93, f);
    const lf = LENS[(j * (left ? 1 : 5) + (left ? 0 : 2)) % LENS.length] + (r('l') - 0.5) * 0.05;
    return {i, xf, lf, sz: lerp(86, 168, r('s')), ph: r('p') * TAU * 0.4 + (left ? 0 : 0.8), amp: 4.5 + 4 * r('a'), d: Math.abs(xf - 0.5)};
  });
  const order = [...others].sort((a, b) => a.d - b.d).map((o) => o.i);
  return (
    <AbsoluteFill>
      {/* one soft cone of light from above, opening as the keys multiply */}
      <svg width={W} height={H} style={{position: 'absolute', left: 0, top: 0, opacity: tw(t, t0, 0.8, 0, 1) * (1 - lift(0.1))}}>
        <defs><linearGradient id="bk-cone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor={C.lav} stopOpacity={0.062} /><stop offset="1" stopColor={C.lav} stopOpacity={0} /></linearGradient></defs>
        {[1, 0.86, 0.72, 0.58, 0.44].map((m) => {
          const top = 70 * u * m, spread = W * pick(0.17, 0.3) * (1 + 0.8 * many) * m;
          return <polygon key={m} points={`${cx - top},0 ${cx + top},0 ${cx + spread},${H * 0.88} ${cx - spread},${H * 0.88}`} fill="url(#bk-cone)" />;
        })}
      </svg>
      <Spot x={cx + Math.sin(barF * TAU) * 40 * u} y={pick(0.66, 0.56) * H} rx={W * pick(0.3, 0.5) * (1 + 0.5 * many)} ry={H * pick(0.2, 0.12)} a={0.13 * tw(t, t0, 0.8, 0, 1) * (1 - lift(0.1))} />
      {others.map((o) => {
        const rank = order.indexOf(o.i), wd = b5.words[Math.min(b5.words.length - 1, Math.floor(rank * b5.words.length / NKEYS))];
        const at = wd.s - 0.45 + (rank % 3) * 0.05;
        if (t < at) return null;
        const down = tw(t, at, 0.75, 0, 1, EASE.out), sz = o.sz * u, lF = o.lf * H * pick(1, 1.02), up = lift(0.02 + (rank % 4) * 0.03);
        const per = Math.max(0.8, Math.min(1.7, Math.sqrt(0.3 / o.lf)));
        const a = (o.amp + 5 * (1 - down)) * Math.sin(barF * TAU * per + o.ph + 0.9);
        const depth = (o.sz - 86) / 82;
        return <HangKey key={o.i} t={t} u={u} x={o.xf * W} len={lerp(-sz * 1.2, lF, down) - up * (lF + sz * 1.4)} size={sz} ang={a} glow={0.45 + 0.25 * depth} op={(0.5 + 0.5 * depth) * Math.min(1, down * 2)} twinkle={Math.pow(Math.max(0, Math.sin(t * 2.1 + o.i * 1.9)), 10) * 0.9} />;
      })}
      <HangKey t={t} u={u} x={cx} len={len} size={size} ang={ang} glow={0.8 + 0.2 * Math.sin(t * 1.7) + 0.5 * bell(t, keys.s + 0.1, 0.5)} op={1} twinkle={bell(t, keys.s + 0.12, 0.5)} />
      <Sung line={b4} t={t} size={lsize} box={{x: W * 0.07, y: lyrY, w: W * 0.86}} out={b6.start - 0.28} breaks={pick([], [2])} accent={C.butter} glow={`rgba(${BUT},.3)`} dim={lerp(1, 0.38, tw(t, b5.start - 0.25, 0.5, 0, 1, EASE.inOut))} />
      {/* the backing echo: smaller, dimmer, in parentheses */}
      <Sung line={b5} t={t} size={esize} box={{x: W * 0.07, y: eY, w: W * 0.86}} out={b6.start - 0.28} fill={C.lav} accent={C.butter} glow={`rgba(${LAV},.35)`} dim={0.92} hitScale={1.08} weight={500} />
    </AbsoluteFill>
  );
};

/* ================= ACT 4 — b6: have you tried turning me off and on? ================= */
/** chunky I/O rocker. k: 0 = on (I pressed in, lit), 1 = off (O pressed in). ghost = dim outline only. */
const Rocker: React.FC<{w: number; k: number; ghost?: boolean; glow?: number}> = ({w, k, ghost, glow = 1}) => {
  const seam = lerp(178, 222, k), top = 76, bot = 324;
  if (ghost) {
    const s = {fill: 'none', stroke: C.lav, strokeWidth: 3.5, strokeLinejoin: 'round' as const, strokeLinecap: 'round' as const};
    return (
      <svg viewBox="0 0 300 400" width={w} height={w * 4 / 3} style={{display: 'block', overflow: 'visible'}}>
        <rect x={14} y={14} width={272} height={372} rx={40} {...s} />
        <rect x={78} y={64} width={144} height={272} rx={22} {...s} />
        <rect x={90} y={top} width={120} height={bot - top} rx={12} {...s} />
        <path d={`M90 ${seam} h120`} {...s} />
        <path d={`M150 ${(top + seam) / 2 - 22} v44`} {...s} strokeWidth={7} />
        <circle cx={150} cy={(seam + bot) / 2} r={19} {...s} strokeWidth={6} />
      </svg>
    );
  }
  const on = 1 - k;
  return (
    <svg viewBox="0 0 300 400" width={w} height={w * 4 / 3} style={{display: 'block', overflow: 'visible'}}>
      <rect x={24} y={26} width={272} height={372} rx={40} fill={C.ink} />
      <rect x={14} y={14} width={272} height={372} rx={40} fill={C.w95} stroke={C.ink} strokeWidth={10} />
      <path d="M34 96 v-34 q0 -28 28 -28 h46" fill="none" stroke="#fff" strokeWidth={7} strokeLinecap="round" opacity={0.85} />
      <path d="M266 304 v34 q0 28 -28 28 h-22" fill="none" stroke={C.w95dark} strokeWidth={7} strokeLinecap="round" opacity={0.7} />
      {[[46, 46], [254, 46], [46, 354], [254, 354]].map(([x, y], i) => (
        <g key={i}><circle cx={x} cy={y} r={11} fill={C.w95light} stroke={C.ink} strokeWidth={5} /><path d={`M${x - 5} ${y + (i % 2 ? 5 : -5)} L${x + 5} ${y + (i % 2 ? -5 : 5)}`} stroke={C.ink} strokeWidth={4} strokeLinecap="round" /></g>
      ))}
      {/* the well */}
      <rect x={78} y={64} width={144} height={272} rx={22} fill={C.ink} />
      {/* I half: lit hot pink while on */}
      <path d={`M90 ${top + 12} q0 -12 12 -12 h96 q12 0 12 12 V${seam} H90Z`} fill={C.hot} />
      <path d={`M90 ${top + 12} q0 -12 12 -12 h96 q12 0 12 12 V${seam} H90Z`} fill={C.ink} opacity={0.5 * k} />
      <rect x={90} y={top} width={120} height={16} rx={8} fill={C.plum} opacity={0.75 * k} />
      <rect x={104} y={top + 22} width={30} height={12} rx={6} fill="#fff" opacity={0.3 + 0.5 * k} />
      {on > 0.02 && <rect x={96} y={top + 6} width={108} height={seam - top - 12} rx={10} fill="#fff" opacity={0.2 * on * glow} />}
      <rect x={141} y={(top + seam) / 2 - 24} width={18} height={48} rx={7} fill="#fff" stroke={C.ink} strokeWidth={6} />
      {/* O half */}
      <path d={`M90 ${seam} H210 V${bot - 12} q0 12 -12 12 h-96 q-12 0 -12 -12Z`} fill={C.w95light} />
      <path d={`M90 ${seam} H210 V${bot - 12} q0 12 -12 12 h-96 q-12 0 -12 -12Z`} fill={C.ink} opacity={0.3 * k} />
      <rect x={90} y={bot - 18} width={120} height={18} rx={9} fill={C.w95dark} opacity={0.9 * on} />
      <rect x={104} y={seam + 12} width={34} height={12} rx={6} fill="#fff" opacity={0.9 * on} />
      <circle cx={150} cy={(seam + bot) / 2 - 4 * on} r={20} fill="none" stroke={C.ink} strokeWidth={9} />
      <path d={`M90 ${seam} h120`} stroke={C.ink} strokeWidth={7} />
      <rect x={90} y={top} width={120} height={bot - top} rx={12} fill="none" stroke={C.ink} strokeWidth={7} />
      {/* pilot light */}
      <circle cx={150} cy={38} r={15} fill={C.lime} opacity={0.35 * on * glow} />
      <circle cx={150} cy={38} r={8.5} fill={on > 0.5 ? C.lime : C.w95dark} stroke={C.ink} strokeWidth={4.5} />
      <text x={150} y={372} textAnchor="middle" fontFamily={F.pixel} fontWeight={700} fontSize={24} fill={C.ink} letterSpacing="3">POWER</text>
    </svg>
  );
};
const ActSwitch: React.FC<Ctx & {tCut: number}> = ({t, W, H, u, pick, tCut}) => {
  const b6 = L('b6');
  const off = wordAt(b6, 'off', 5), on = b6.words[b6.words.length - 1];
  const iOff = b6.words.indexOf(off), iMid = Math.min(3, Math.max(1, iOff - 2)); // "Have you tried" | "turning me off and on?"
  const t0 = b6.start - 0.25;
  if (t < t0) return null;
  const dark = t >= tCut;
  // 16:9: a big switch with the words stacked either side of it. 9:16: words above and below.
  const ww = pick(540, 560) * u, wh = pick(720, 740) * u, wx = W / 2 - ww / 2, wy = pick(0.5 * H - wh / 2, 0.455 * H - wh / 2);
  const rw = pick(440, 450) * u;
  const size = pick(110, 104) * u, lh = size * 1.16;
  const topBox = pick({x: W * 0.075, y: H * 0.5 - lh * 1.5, w: W * 0.28}, {x: W * 0.07, y: wy - 160 * u, w: W * 0.86});
  const botBox = pick({x: W * 0.645, y: H * 0.5 - lh, w: W * 0.28}, {x: W * 0.07, y: wy + wh + 34 * u, w: W * 0.86});
  const ghostBox = pick({...botBox, y: H * 0.5 - lh * 1.5}, botBox);
  const each = (n: number) => pick(Array.from({length: n}, (_, i) => i), [] as number[]); // one word per line in 16:9
  if (!dark) {
    const vis = tw(t, t0, 0.55, 0, 1, EASE.inOut);
    const k = tw(t, off.s - 0.12, 0.085, 0, 1, EASE.inOut);
    const tense = tw(t, b6.words[iMid].s - 0.1, off.s - b6.words[iMid].s, 0, 1, EASE.inOut); // the light closes in on the switch
    return (
      <AbsoluteFill>
        <Spot x={W / 2} y={wy + wh * 0.5} rx={W * pick(0.55, 0.75) * (1 - 0.3 * tense)} ry={H * pick(0.62, 0.42) * (1 - 0.25 * tense)} a={(0.2 + 0.08 * tense) * vis} />
        <Win x={wx} y={wy + (1 - vis) * 26 * u + Math.sin(t * 1.3) * 4 * u} w={ww} h={wh} title="power.exe" u={u} tone="pink" rot={Math.sin(t * 0.8) * 0.7} opacity={vis}
          bodyStyle={{display: 'flex', alignItems: 'center', justifyContent: 'center', background: `linear-gradient(180deg, ${C.w95light}, ${C.baby})`}}>
          <div style={{transform: `scale(${1 + 0.012 * Math.sin(t * 2.6)}) translateY(${k * 5 * u}px)`}}><Rocker w={rw} k={k} glow={0.75 + 0.25 * Math.sin(t * 5)} /></div>
        </Win>
        <Sung line={b6} t={t} to={iMid} size={size} box={topBox} out={tCut + 1} breaks={each(iMid)} />
        <Sung line={b6} t={t} from={iMid} to={iOff} size={size} box={botBox} out={tCut + 1} breaks={each(iOff - iMid)} />
      </AbsoluteFill>
    );
  }
  // black. Only a dim outline of the switch remains; "on?" flips it back and nothing happens.
  const g = tw(t, on.s + 0.4, 0.85, 1, 0, EASE.inOut);
  if (g <= 0) return null;
  const kg = tw(t, on.s - 0.05, 0.1, 1, 0, EASE.inOut);
  const dimc = `rgba(${LAV},.34)`;
  return (
    <AbsoluteFill style={{opacity: g}}>
      <div style={{position: 'absolute', left: wx, top: wy, width: ww, height: wh, border: `${2.5 * u}px solid ${dimc}`, borderRadius: 14 * u, opacity: 0.8}}>
        <div style={{height: 46 * u, borderBottom: `${2.5 * u}px solid ${dimc}`}} />
        <div style={{position: 'absolute', left: 0, right: 0, top: 46 * u, bottom: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: 0.42 + 0.3 * bell(t, on.s + 0.08, 0.2)}}>
          <Rocker w={rw} k={kg} ghost />
        </div>
      </div>
      <Sung line={b6} t={t} from={iOff} size={size} box={ghostBox} out={on.s + 2} breaks={each(b6.words.length - iOff)} rise={0.1} outline={`rgba(${LAV},.6)`} hitScale={1.06} />
    </AbsoluteFill>
  );
};

/* ================= ACT 5 — b7: …I'd still be here ================= */
const ActStill: React.FC<Ctx> = ({t, W, H, u, pick}) => {
  const sec = SEC('bridge'), b7 = L('b7');
  const here = b7.words[b7.words.length - 1];
  const t0 = b7.start - 1.0;
  if (t < t0) return null;
  const openP = tw(t, t0, 1.5, 0, 1, EASE.inOut);
  const hold = tw(t, here.s, sec.end - here.s, 0, 1, EASE.lin), surge = tw(t, sec.end - 0.3, 0.3, 0, 1, EASE.in);
  const Fs = pick(1150, 980) * u, cx = W / 2, cy = pick(0.43, 0.42) * H;
  const open = Math.max(0.04, openP) * (1 - 0.95 * bell(t, here.s + 1.15, 0.17));
  const glow = (0.3 + 0.45 * openP + 0.25 * hold + 0.06 * Math.sin(t * 2.3)) * tw(t, t0, 0.5, 0, 1);
  const sc = 1 + 0.045 * hold + 0.05 * surge;
  return (
    <AbsoluteFill>
      {/* lit pink from below */}
      <div style={{position: 'absolute', left: cx - Fs * 0.8, top: cy + Fs * 0.07, width: Fs * 1.6, height: Fs * 0.9, opacity: Math.min(1, glow),
        background: `radial-gradient(ellipse at center, rgba(${HOT},.6) 0%, rgba(${HOT},.22) 34%, rgba(${HOT},0) 68%)`}} />
      <Iris id="br-still" />
      <div style={{position: 'absolute', left: cx - Fs / 2, top: cy - Fs * 0.35, transform: `scale(${sc})`, transformOrigin: '50% 43.75%', opacity: tw(t, t0, 0.3, 0, 1)}}>
        <Face size={Fs} open={open} look={{x: jit('still', t, 0.035, 1.3), y: 0.04}} pupil={lerp(0.84, 1.07, hold) + 0.07 * surge} blush={tw(t, b7.start, 1.6, 0, 0.85)} mouth="none"
          sparkle={tw(t, here.s + 0.2, 1.4, 0, 0.75)} id="br-still" />
      </div>
      {/* pink light creeping up the whites (a sibling, not a child, so multiply blends against the black stage) */}
      <div style={{position: 'absolute', left: cx - Fs / 2, top: cy - Fs * 0.2, width: Fs, height: Fs * 0.4, transform: `scale(${sc})`, transformOrigin: '50% 50%',
        background: `linear-gradient(180deg, #fff 22%, ${C.baby} 58%, ${C.hot} 87%, #fff 100%)`, WebkitMaskImage: 'linear-gradient(90deg, transparent 2%, #000 14%, #000 86%, transparent 98%)', mixBlendMode: 'multiply', opacity: (0.6 + 0.3 * hold) * tw(t, t0, 0.3, 0, 1)}} />
      <Sung line={b7} t={t} size={pick(72, 86) * u} box={{x: W * 0.1, y: cy + Fs * pick(0.3, 0.31), w: W * 0.8}} out={sec.end + 1} fill="#fff" accent="#fff" glow={`rgba(${HOT},.8)`} hitScale={1.1} weight={500} rise={0.7} />
    </AbsoluteFill>
  );
};

export const Bridge: React.FC = () => {
  const t = useT();
  const {W, H, V, u, pick} = useLayout();
  const B = beatAt(t);
  const sec = SEC('bridge'), b6 = L('b6');
  const ctx: Ctx = {t, W, H, V, u, pick, B};
  const tCut = wordAt(b6, 'off', 5).s - 0.03; // the whole frame snaps to black on "off"
  const prog = clamp01((t - sec.start) / (sec.end - sec.start));
  const push = 1 + 0.1 * prog; // one slow push-in across the whole section
  const surge = tw(t, sec.end - 0.22, 0.22, 0, 1, EASE.in);
  return (
    <AbsoluteFill style={{background: C.night}}>
      <AbsoluteFill style={{transform: `translate(${Math.sin(t * 0.21) * 7 * u}px, ${Math.cos(t * 0.17) * 5 * u}px) scale(${push})`}}>
        {t < tCut ? (
          <>
            <Act404 {...ctx} />
            <ActTaught {...ctx} />
            <ActKeys {...ctx} />
          </>
        ) : <AbsoluteFill style={{background: C.night}} />}
        <ActSwitch {...ctx} tCut={tCut} />
        {t >= tCut && <ActStill {...ctx} />}
      </AbsoluteFill>
      <Vignette strength={0.42} />
      <Grain t={t} opacity={0.2} />
      <Grain t={t + 7} opacity={0.075} blend="screen" />
      {surge > 0 && <AbsoluteFill style={{background: C.hot, opacity: surge * 0.6, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};
