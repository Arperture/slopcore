// VERSE 2 — "Kid's school notebook". Oopsie confesses in crayon: five ruled pages, two lyric lines each.
// Line one of a page draws a doodle; on line two it shrinks into a taped snapshot and a new doodle draws on.
// Pages flip up (top hinge) and land on the downbeat. Every time is derived from song.ts.
import React from 'react';
import {AbsoluteFill} from 'remotion';
import {C, F} from '../brand';
import {L, SEC, Line} from '../song';
import {useT, useLayout, tw, spr, EASE, beatAt, jit, rnd, lerp, clamp01, Beat} from '../lib/time';
import {Face, blink, Mouth} from '../lib/Face';
import {Grain, Heart, Sparkle, Daisy, Key, Lock, Bandaid, Cursor, Star, Flame, Warn} from '../lib/FX';

/* ================= timing ================= */
const IDS = ['v2a', 'v2b', 'v2c', 'v2d', 'v2e', 'v2f', 'v2g', 'v2h', 'v2i', 'v2j'];
const ws = (l: Line, n: number) => l.words[Math.max(0, Math.min(l.words.length - 1, n))].s;
/** the downbeat a (pickup) line belongs to */
const nearDown = (t: number) => {
  const b = beatAt(t), len = b.spb * 4, prev = t - b.barPhase * len;
  return b.barPhase < 0.5 ? prev : prev + len;
};
const timing = () => {
  const sec = SEC('verse2'), ln = IDS.map(L);
  const down = ln.map((l, i) => (i === 0 ? sec.start : nearDown(l.start)));
  const land = [0, 1, 2, 3, 4].map((p) => (p === 0 ? sec.start : down[2 * p]));           // page p is fully revealed here
  const lift = land.map((d, p) => (p === 0 ? sec.start : Math.min(d - 0.5, ln[2 * p].start - 0.22))); // page p-1 starts to flip
  return {sec, ln, down, land, lift};
};
type Timing = ReturnType<typeof timing>;
const pw = (t: number, xs: number[], ys: number[]) => {
  if (t <= xs[0]) return ys[0];
  for (let i = 1; i < xs.length; i++) if (t <= xs[i]) return lerp(ys[i - 1], ys[i], (t - xs[i - 1]) / Math.max(1e-4, xs[i] - xs[i - 1]));
  return ys[ys.length - 1];
};
const quadOut = (p: number) => 1 - (1 - p) * (1 - p);

/* ================= layout ================= */
const geom = (lay: {W: number; H: number; V: boolean; u: number}) => {
  const {V, u} = lay;
  const pk = <T,>(h: T, v: T): T => (V ? v : h);
  const size = pk(104, 112) * u, R = size * 1.14;         // lyric size; rule pitch = lyric row pitch, so the type sits on the rules
  const lyr = {x: pk(212, 122) * u, y: pk(668, 1105) * u, w: pk(1612, 904) * u};
  return {
    R, size, lyr,
    ruleY: lyr.y + size * 0.83 + 6 * u,                   // y of the rule under the first lyric row
    S: pk(1.2, 0.92) * u, BH: pk(512, 690),               // doodle box: 1000 x BH design units, scaled by S
    MB: {x: pk(208, 125) * u, y: pk(30, 450) * u},
    mX: pk(184, 106) * u, holeX: pk(88, 52) * u, holes: pk([170, 540, 910], [330, 960, 1590]).map((y) => y * u),
    oop1: {x: pk(1634, 585) * u, y: pk(326, 328) * u, s: pk(424, 310) * u},   // Oopsie's seat on line one of a page
    oop2: {x: pk(1640, 852) * u, y: pk(188, 328) * u, s: pk(330, 290) * u},   // ... and after hopping aside
    slot: {x: pk(1640, 330) * u, y: pk(494, 330) * u, w: pk(408, 348) * u},   // where the snapshot gets taped
  };
};
type Geom = ReturnType<typeof geom>;
type SprCfg = {damping?: number; stiffness?: number; mass?: number};
type Ctx = {t: number; B: Beat; V: boolean; u: number; BH: number; yy: (n: number) => number; pick: <T>(h: T, v: T) => T; sp: (at: number, cfg?: SprCfg) => number};

/* ================= crayon kit ================= */
type Pt = [number, number];
const f1 = (n: number) => Math.round(n * 10) / 10;
const ps = (q: Pt) => `${f1(q[0])} ${f1(q[1])}`;
const boil = (seed: string, t: number, pts: Pt[], amp: number): Pt[] => pts.map(([x, y], i) => [x + jit(`${seed}x${i}`, t, amp), y + jit(`${seed}y${i}`, t, amp)]);
/** smooth wobbly path through points; re-jittered 12x a second so the line boils */
const wp = (seed: string, t: number, pts: Pt[], amp = 2, closed = false): string => {
  const p = boil(seed, t, pts, amp), n = p.length;
  const mid = (a: Pt, b: Pt): Pt => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
  if (closed) {
    let d = `M${ps(mid(p[n - 1], p[0]))}`;
    for (let i = 0; i < n; i++) d += ` Q${ps(p[i])} ${ps(mid(p[i], p[(i + 1) % n]))}`;
    return d + 'Z';
  }
  if (n === 2) return `M${ps(p[0])} L${ps(p[1])}`;
  let d = `M${ps(p[0])}`;
  for (let i = 1; i < n - 1; i++) d += ` Q${ps(p[i])} ${ps(i === n - 2 ? p[n - 1] : mid(p[i], p[i + 1]))}`;
  return d;
};
/** straight-segment wobbly polyline (boxes, zigzag colouring-in) */
const wl = (seed: string, t: number, pts: Pt[], amp = 2, closed = false): string => `M${boil(seed, t, pts, amp).map(ps).join(' L')}${closed ? 'Z' : ''}`;
const box = (x: number, y: number, w: number, h: number): Pt[] => [[x, y], [x + w * 0.5, y - 2], [x + w, y], [x + w + 2, y + h * 0.5], [x + w, y + h], [x + w * 0.5, y + h + 2], [x, y + h], [x - 2, y + h * 0.5]];
const zig = (x: number, y: number, w: number, h: number, rows: number): Pt[] => Array.from({length: rows + 1}).map((_, i): Pt => [i % 2 ? x + w : x, y + (h * i) / rows]);
const ring = (seed: string, cx: number, cy: number, rx: number, ry: number, n: number, bump = 0.12): Pt[] =>
  Array.from({length: n}).map((_, i): Pt => { const a = (i / n) * Math.PI * 2, k = 1 + (rnd(`${seed}b${i}`) - 0.5) * 2 * bump; return [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k]; });

/** one crayon stroke; k draws it on (stroke-dashoffset). A paper-coloured speckle pass makes it waxy. */
const Cr: React.FC<{d: string; c?: string; w?: number; k?: number; fill?: string; o?: number; wax?: boolean}> = ({d, c = C.crayonInk, w = 9, k = 1, fill = 'none', o = 1, wax = true}) => {
  if (k <= 0.001) return null;
  return (
    <g opacity={o}>
      <path d={d} fill={fill} fillOpacity={fill === 'none' ? undefined : clamp01(k * 1.6)} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1.02 2" strokeDashoffset={1 - Math.min(1, k)} />
      {wax && k >= 1 && w >= 7 && <path d={d} fill="none" stroke={C.paper} strokeWidth={w * 0.3} strokeLinecap="round" pathLength={1} strokeDasharray="0.004 0.019 0.009 0.037 0.003 0.027" opacity={0.3} />}
    </g>
  );
};
const Tx: React.FC<{x: number; y: number; s: number; c?: string; r?: number; a?: 'start' | 'middle' | 'end'; f?: string; st?: string; sw?: number; o?: number; sc?: number; children: React.ReactNode}> =
  ({x, y, s, c = C.crayonInk, r = 0, a = 'middle', f = F.kid, st, sw, o = 1, sc = 1, children}) => (
    <text x={0} y={0} transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${sc})`} fontFamily={f} fontWeight={700} fontSize={s} fill={c} textAnchor={a} stroke={st} strokeWidth={sw} strokeLinejoin="round" paintOrder="stroke" opacity={o} style={{whiteSpace: 'pre'}}>{children}</text>
  );
/** a 100-box vector prop (Lock, Daisy, Star ...) centred at x,y inside a doodle */
const Pr: React.FC<{x: number; y: number; size: number; s?: number; sy?: number; r?: number; o?: number; ax?: number; ay?: number; children: React.ReactNode}> = ({x, y, size, s = 1, sy, r = 0, o = 1, ax = 0.5, ay = 0.5, children}) =>
  s <= 0.001 ? null : (
    <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${f1(r)}) scale(${f1(s * 100) / 100} ${f1((sy ?? s) * 100) / 100})`} opacity={o}>
      <g transform={`translate(${-size * ax} ${-size * ay})`}>{children}</g>
    </g>
  );
const Washi: React.FC<{x: number; y: number; w?: number; h?: number; r?: number; c?: string; o?: number}> = ({x, y, w = 130, h = 36, r = 0, c = C.hot, o = 0.82}) => (
  <g transform={`translate(${f1(x)} ${f1(y)}) rotate(${r})`} opacity={o}>
    <rect x={-w / 2} y={-h / 2} width={w} height={h} fill={c} />
    {Array.from({length: Math.floor(w / 18)}).map((_, i) => <path key={i} d={`M${-w / 2 + 12 + i * 18} ${-h / 2} l-8 ${h}`} stroke="#fff" strokeWidth={5} opacity={0.5} />)}
    <path d={`M${-w / 2} ${-h / 2} l5 ${h / 4} l-5 ${h / 4} l5 ${h / 4} l-5 ${h / 4} M${w / 2} ${-h / 2} l-5 ${h / 4} l5 ${h / 4} l-5 ${h / 4} l5 ${h / 4}`} stroke={C.paper} strokeWidth={4} fill="none" />
  </g>
);
/** a little server with a face: the family in line c, and the baby that catches fire in line j */
const Server: React.FC<{seed: string; t: number; cx: number; cy: number; w: number; h: number; k: number; pink: number; kind: 'mom' | 'dad' | 'baby'; scared?: number; s?: number; name?: boolean}> = ({seed, t, cx: ox, cy: oy, w, h, k, pink, kind, scared = 0, s = 1, name = false}) => {
  if (k <= 0) return null;
  const cx = 0, cy = 0, x = cx - w / 2, y = cy - h / 2, ey = cy + h * (name ? 0.16 : 0.08), ex = w * 0.16, on = Math.floor(t * 4 + rnd(seed) * 4) % 2 === 0;
  return (
    <g transform={`translate(${f1(ox)} ${f1(oy)}) scale(${s})`}>
      <path d={wl(`${seed}f`, t, box(x, y, w, h), 1.5, true)} fill="#fff" opacity={clamp01(k * 2)} />
      {pink > 0 && <Cr d={wl(`${seed}p`, t, zig(x + 8, y + 8, w - 16, h - 16, 7), 2)} c={C.hot} w={h * 0.2} k={pink} o={0.85} wax={false} />}
      <Cr d={wl(`${seed}o`, t, box(x, y, w, h), 1.8, true)} w={8} k={k} />
      {name ? <Tx x={x + w * 0.1} y={y + h * 0.37} s={h * 0.34} a="start" c={pink > 0.5 ? '#fff' : C.crayonInk} o={clamp01(k * 2 - 1)}>{kind}</Tx> : <Cr d={wp(`${seed}s`, t, [[x + w * 0.14, y + h * 0.24], [x + w * 0.58, y + h * 0.24]], 1.2)} w={6} k={clamp01(k * 2 - 1)} wax={false} />}
      {k > 0.8 && <g>
        <circle cx={x + w * 0.74} cy={y + h * 0.24} r={5} fill={on ? C.phosDim : C.lime} stroke={C.crayonInk} strokeWidth={2.5} />
        <circle cx={x + w * 0.86} cy={y + h * 0.24} r={5} fill={on ? C.butter : C.err} stroke={C.crayonInk} strokeWidth={2.5} />
        <ellipse cx={cx - ex} cy={ey} rx={5.5} ry={5.5 + scared * 4} fill={C.crayonInk} /><ellipse cx={cx + ex} cy={ey} rx={5.5} ry={5.5 + scared * 4} fill={C.crayonInk} />
        {kind === 'dad' && <path d={`M${cx - 18} ${ey + 17} q9 -10 18 0 q9 -10 18 0`} fill="none" stroke={C.crayonInk} strokeWidth={6} strokeLinecap="round" />}
        {kind === 'mom' && <path d={`M${cx - 12} ${ey + 13} q12 12 24 0`} fill="none" stroke={C.crayonInk} strokeWidth={5} strokeLinecap="round" />}
        {kind === 'mom' && <path d={`M${x + 16} ${y - 4} l-16 -12 v24Z M${x + 16} ${y - 4} l16 -12 v24Z`} fill={pink > 0.5 ? C.butter : C.hot} stroke={C.crayonInk} strokeWidth={4} strokeLinejoin="round" />}
        {kind === 'baby' && (scared > 0.5
          ? <ellipse cx={cx} cy={ey + 15} rx={6} ry={8} fill={C.crayonInk} />
          : <g><circle cx={cx} cy={ey + 15} r={8} fill={C.cyan} stroke={C.crayonInk} strokeWidth={3.5} /><circle cx={cx} cy={ey + 15} r={2.5} fill={C.crayonInk} /></g>)}
        {kind === 'baby' && <path d={`M${cx} ${y - 2} q-4 -16 8 -14`} fill="none" stroke={C.crayonInk} strokeWidth={4.5} strokeLinecap="round" />}
      </g>}
    </g>
  );
};
const typed = (s: string, t: number, at: number, cps: number) => s.slice(0, Math.max(0, Math.floor((t - at) * cps)));

/* ================= lyric line =================
   RapLine's "kid" look (F.kid, crayon ink, hot emphasis on a butter highlighter swipe), rebuilt here so the
   emphasis words can be a real 1.3x larger and every row keeps the rule pitch whatever the word sizes. */
const EM = 1.3;
const LSIZE: Record<string, [number, number]> = {v2a: [1, 0.9], v2g: [1, 0.86]};   // per-line size trim [horizontal, vertical]
const KidLine: React.FC<{line: Line; t: number; end: number; size: number; pitch: number; box: {x: number; y: number; w: number}; kick: number; u: number}> = ({line, t, end, size, pitch, box, kick, u}) => {
  if (t < line.start - 0.25 || t > end + 0.05) return null;
  const exit = tw(t, end - 0.12, 0.12, 1, 0, EASE.in);
  return (
    <div style={{position: 'absolute', left: box.x, top: box.y, width: box.w, display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', columnGap: size * 0.25, opacity: exit, transform: `translateY(${(1 - exit) * -24 * u}px)`, zIndex: 50}}>
      {line.words.map((w, i) => {
        const at = w.s - 0.07, on = t >= at, s = on ? spr(t, at, {damping: w.hit ? 9 : 13, stiffness: w.hit ? 220 : 190}) : 0;
        const tilt = w.hit ? (i % 2 ? 2.5 : -2.5) : 0;
        return (
          <span key={i} style={{display: 'inline-block', fontFamily: F.kid, fontWeight: 700, fontSize: size, lineHeight: `${pitch}px`, height: pitch, whiteSpace: 'nowrap', color: C.crayonInk, visibility: on ? 'visible' : 'hidden',
            margin: w.hit ? `0 ${size * 0.02}px` : undefined, transformOrigin: '50% 80%', WebkitTextStroke: `${size * 0.022}px ${w.hit ? C.hot : C.crayonInk}`,
            transform: `translateY(${(1 - s) * size * 0.45}px) rotate(${tilt * s}deg) scale(${(0.7 + 0.3 * s) * (1 + (w.hit ? 0.05 * kick : 0))})`}}>
            {w.hit ? <span style={{fontSize: size * EM, lineHeight: 0, color: C.hot, background: `linear-gradient(transparent 52%, ${C.butter} 52% 90%, transparent 90%)`, padding: `0 ${size * 0.045}px`}}>{w.w}</span> : w.w}
          </span>
        );
      })}
    </div>
  );
};

/* ================= Oopsie, die-cut sticker ================= */
type Mood = {look: {x: number; y: number}; brow: number; mouth: Mouth; blush: number; sparkle: number; pupil: number; tears: number; halo: number; open: number};
const BODY = 'M200 6 C330 6 392 70 392 168 C392 268 320 314 200 314 C80 314 8 268 8 168 C8 70 70 6 200 6Z';
const Oop: React.FC<{cx: number; cy: number; size: number; rot?: number; sq?: number; id: string; m: Mood; t: number; B: Beat; hat?: number; hatRot?: number; hatFly?: number}> = ({cx, cy, size, rot = 0, sq = 0, id, m, t, B, hat = 0, hatRot = 0, hatFly = 0}) => (
  <div style={{position: 'absolute', left: cx - size / 2, top: cy - size * 0.4, width: size, height: size * 0.8, transform: `rotate(${rot}deg) scale(${1 + sq + 0.025 * B.kick}, ${1 - sq + 0.025 * B.kick})`, transformOrigin: '50% 90%', zIndex: 6}}>
    <svg viewBox="0 0 400 320" width={size} height={size * 0.8} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
      <g opacity={0.26}><path d={BODY} transform="translate(12 15)" fill={C.crayonInk} stroke={C.crayonInk} strokeWidth={30} strokeLinejoin="round" /></g>
      <path d={BODY} fill="#fff" stroke="#fff" strokeWidth={30} strokeLinejoin="round" />
    </svg>
    <Face size={size} id={id} body={C.baby} open={m.open * blink(t, 0.7, 2.7)} look={{x: m.look.x + Math.sin(t * 2.3) * 0.06, y: m.look.y + Math.cos(t * 1.7) * 0.05}} pupil={m.pupil * (1 + 0.06 * B.kick)}
      blush={m.blush} mouth={m.mouth} tears={m.tears} sparkle={m.sparkle * (0.8 + 0.2 * Math.sin(t * 9))} halo={m.halo} brow={m.brow} wob={Math.sin(t * 15)} style={{position: 'absolute', left: 0, top: 0}} />
    {hat > 0 && hatFly < 1 && (
      <svg viewBox="0 0 400 320" width={size} height={size * 0.8} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible'}}>
        <g transform={`translate(${200 + hatFly * 330} ${14 - Math.sin(hatFly * 2.4) * 250 + hatFly * hatFly * 120}) rotate(${hatRot + hatFly * 200}) scale(${hat}) translate(-200 -14)`}>
          <path d="M112 -30 C66 -56 82 -128 140 -114 C150 -170 250 -170 260 -114 C318 -128 334 -56 288 -30Z" fill="#fff" stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
          {[166, 200, 234].map((hx, i) => <path key={hx} d={`M${hx} -44 v${i === 1 ? -52 : -40}`} stroke={C.lav} strokeWidth={7} strokeLinecap="round" />)}
          <rect x={116} y={-38} width={168} height={52} rx={12} fill="#fff" stroke={C.ink} strokeWidth={10} />
          <ellipse cx={150} cy={-98} rx={20} ry={9} fill={C.baby} opacity={0.7} transform="rotate(-24 150 -98)" />
        </g>
      </svg>
    )}
  </div>
);

/** expression keyframes: the latest one whose time has passed wins, per property */
const moodAt = (t: number, ln: Line[], V: boolean): Mood => {
  const [a, b, c, d, e, f, g, h, i, j] = ln;
  const st = V ? {x: -0.1, y: 0.95} : {x: -0.92, y: 0.25};       // toward the doodle, from the line-one seat
  const st2 = V ? {x: -0.7, y: 0.75} : {x: -0.85, y: 0.5};       // ... from the line-two seat
  const K: [number, Partial<Mood>][] = [
    [a.start - 9, {look: V ? {x: -0.7, y: 0.7} : {x: -1, y: 0.05}, mouth: 'smile', brow: 0.3}],
    [ws(a, 5), {sparkle: 0.7}],
    [ws(a, 6), {look: V ? {x: 0.45, y: 0.9} : {x: -0.8, y: 0.45}, sparkle: 0, mouth: 'cat'}],
    [ws(a, 8), {mouth: 'o', pupil: 1.15}],
    [ws(a, 11), {mouth: 'smile', brow: 0.7, sparkle: 0.6, pupil: 1}],
    [b.start, {look: st2, mouth: 'cat', brow: 0, sparkle: 0}],
    [ws(b, 1), {mouth: 'smile', blush: 1}], [ws(b, 2), {mouth: 'pout', brow: -0.5}],
    [ws(b, 4), {mouth: 'smile', brow: 0}], [ws(b, 5), {mouth: 'pout', brow: -0.5}],
    [ws(b, 6), {mouth: 'wobble', brow: -1, tears: 0.3}],
    [ws(b, 10), {mouth: 'cat', brow: 1, sparkle: 1, tears: 0, pupil: 1.2}],
    [c.start - 0.3, {look: st, mouth: 'cat', brow: 0.4, sparkle: 0, pupil: 1, blush: 0.7}],
    [ws(c, 4), {brow: 0.7}], [ws(c, 8), {brow: 1, mouth: 'smile'}], [ws(c, 10), {sparkle: 1}],
    [d.start, {look: st2, mouth: 'cat', brow: 0.2, sparkle: 0}],
    [ws(d, 9), {sparkle: 1, brow: 1, mouth: 'smile'}],
    [e.start - 0.3, {look: st, mouth: 'o', brow: -0.6, sparkle: 0}],
    [ws(e, 4), {brow: -1, mouth: 'wobble', pupil: 0.9}],
    [ws(e, 6), {mouth: 'o', blush: 1, brow: 0.2, pupil: 1.1, sparkle: 0.7}],
    [ws(e, 8), {mouth: 'smile', pupil: 1}], [ws(e, 10), {sparkle: 1, brow: 0.5}],
    [f.start, {look: st2, mouth: 'flat', sparkle: 0, brow: 0, open: 0.6, blush: 0.6}],
    [ws(f, 3), {open: 0.38}],
    [ws(f, 4), {open: 1, pupil: 1.25, mouth: 'cat', brow: 0.5}], [ws(f, 7), {sparkle: 0.8}],
    [ws(f, 8), {look: V ? {x: -0.8, y: 0.9} : {x: -0.8, y: 0.75}, pupil: 1, mouth: 'smile', sparkle: 0}],
    [g.start - 0.3, {look: st2, halo: 1, mouth: 'smile', brow: -0.3, sparkle: 0.4, blush: 0.9}],
    [ws(g, 7), {brow: 0, mouth: 'cat', sparkle: 0}], [ws(g, 12), {brow: 0.8, halo: 0.6}],
    [ws(g, 14), {brow: 1, sparkle: 1, halo: 0.3}],
    [h.start, {halo: 0, sparkle: 0, brow: 1, mouth: 'cat'}],
    [ws(h, 9), {halo: 1, brow: -0.4, mouth: 'smile', blush: 1}], [ws(h, 11), {sparkle: 1}],
    [i.start - 0.3, {look: {x: -0.95, y: 0.15}, mouth: 'flat', brow: -0.5, halo: 0, sparkle: 0, blush: 0.6}],
    [ws(i, 3), {mouth: 'o', pupil: 1.15}], [ws(i, 5), {mouth: 'pout', brow: -0.8}],
    [ws(i, 6), {brow: 0.3, mouth: 'cat', pupil: 1}],
    [ws(i, 9), {mouth: 'smile', brow: 0.8, sparkle: 1}],
    [j.start, {sparkle: 0, mouth: 'o', brow: -0.6, pupil: 0.9, look: {x: -0.9, y: -0.2}}],
    [ws(j, 3), {mouth: 'wobble', brow: -1, tears: 0.2}],
    [ws(j, 7), {look: {x: V ? -0.55 : -0.5, y: -0.95}}],
    [ws(j, 8), {pupil: 1.32, blush: 1, sparkle: 1, tears: 0.45}], [ws(j, 9), {pupil: 1.42}],
  ];
  let m: Mood = {look: st, brow: 0, mouth: 'cat', blush: 0.7, sparkle: 0, pupil: 1, tears: 0, halo: 0, open: 1};
  for (const [at, p] of K) if (t >= at - 0.05) m = {...m, ...p};
  if (t >= d.start && t < ws(d, 9)) m.look = {x: lerp(-1, V ? 0.5 : -0.25, clamp01((t - d.start) / (ws(d, 9) - d.start))), y: V ? 0.85 : 0.45}; // follow the garland
  if (t >= ws(h, 6) - 0.1 && t < ws(h, 9)) m.look = {x: st2.x * 0.8, y: lerp(-0.4, 1, clamp01((t - ws(h, 6)) / Math.max(0.2, ws(h, 8) + 0.3 - ws(h, 6))))}; // read top to bottom
  return m;
};

/* ================= line a: 948 keys, locks on flower stems ================= */
const DoodleA: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, yy, sp, pick} = x;
  const a = L('v2a');
  const cEnd = ws(a, 5), kc = tw(t, a.start, cEnd - a.start, 0, 1, quadOut), n = Math.round(948 * kc);
  const bump = t >= cEnd ? Math.max(0, 1 - (t - cEnd) * 4) : 0;
  const G = yy(508), sh = pick(62, 78);
  const note = sp(ws(a, 4) - 0.06, {damping: 9, stiffness: 200});
  const pickAt = ws(a, 8) - 0.05, liftAt = ws(a, 9) - 0.06, flAt = ws(a, 11) - 0.06;
  const reach = tw(t, ws(a, 6) - 0.05, Math.max(0.15, pickAt - ws(a, 6) + 0.05), 0, 1, EASE.inOut), lift = sp(liftAt, {damping: 12, stiffness: 150});
  const stems = [566, 680, 794, 908].map((sx, i) => {
    const g0 = a.start + 0.3 + i * 0.22, grow = tw(t, g0, 0.5, 0, 1, EASE.out);
    const hgt = [270, 220, 300, 244][i] * pick(1, 1.3), picked = i === 2;
    const reb = picked && t > liftAt ? Math.exp(-(t - liftAt) * 3) * Math.sin((t - liftAt) * 22) * 26 : 0;
    const bend = [14, -18, 10, -12][i] + Math.sin(t * 1.7 + i * 1.3) * 9 + reb;
    return {sx, i, g0, grow, picked, bend, top: [sx + bend * grow, G - hgt * grow] as Pt, bloom: sp(g0 + 0.4, {damping: 9, stiffness: 200}), col: [C.lav, C.cyan, C.baby, C.butter][i]};
  });
  const pk = stems[2], open = tw(t, pickAt, 0.14), wig = Math.sin(t * 40) * 7 * open * (1 - Math.min(1, lift));
  const lockAt: Pt = [pk.top[0] - 82 * lift, pk.top[1] - 74 * lift];
  const cur: Pt = [lerp(1010, lockAt[0] + 44, reach), lerp(40, lockAt[1] + 40, reach)];
  return (
    <g>
      {/* tally counter */}
      <Pr x={86} y={yy(96) + Math.sin(t * 2.2) * 6} size={124} r={-24 + jit('ak', t, 2, 6)} s={1 + 0.06 * B.kick}><Key size={124} /></Pr>
      <Tx x={276} y={yy(196)} s={196} c={C.hot} st={C.crayonInk} sw={12} sc={1 + 0.05 * B.kick + 0.16 * bump} r={jit('an', t, 0.8, 6) - 2}>{String(n)}</Tx>
      <Tx x={270} y={yy(246)} s={56} r={-2}>keys!</Tx>
      <Cr d={wp('aku', t, [[190, yy(258)], [240, yy(266)], [300, yy(256)], [352, yy(264)]], 1.5)} c={C.hot} w={7} k={tw(t, a.start + 0.2, 0.3)} />
      {Array.from({length: 60}).map((_, i) => {
        const kk = clamp01(60 * kc - i); if (kk <= 0) return null;
        const gi = Math.floor(i / 5), j = i % 5, gx = 46 + (gi % 4) * 116, gy = yy(290) + Math.floor(gi / 4) * yy(84), sl = (rnd(`ta${i}`) - 0.5) * 10;
        const pts: Pt[] = j < 4 ? [[gx + j * 22 + sl, gy], [gx + j * 22 - sl, gy + sh]] : [[gx - 12, gy + sh * 0.8], [gx + 80, gy + sh * 0.14]];
        return <Cr key={i} d={wp(`ta${i}`, t, pts, 1.5)} c={j < 4 ? C.crayonInk : C.hot} w={j < 4 ? 8 : 9} k={kk} wax={false} />;
      })}
      {note > 0 && <g transform={`translate(462 ${yy(112)}) rotate(${8 + jit('a30', t, 1, 6)}) scale(${note})`}>
        <Cr d={wp('a30c', t, ring('a30', 0, -6, 76, 62, 9, 0.08), 2, true)} c={C.cyan} w={7} fill="#fff" />
        <Tx x={0} y={-10} s={46} c={C.w95title}>in 30</Tx><Tx x={0} y={32} s={46} c={C.w95title}>hrs!!</Tx>
      </g>}
      {/* locks growing on flower stems */}
      <Cr d={wp('agr', t, [[512, G], [620, G + 5], [740, G - 3], [860, G + 4], [968, G]], 2)} c={C.phosDim} w={9} k={tw(t, a.start + 0.2, 0.5)} />
      {stems.map((s) => s.grow > 0 && (
        <g key={s.i}>
          <Cr d={wp(`as${s.i}`, t, [[s.sx, G], [s.sx + s.bend * 0.2, lerp(G, s.top[1], 0.5)], [s.top[0], s.top[1] + 26]], 1.6)} c={C.phosDim} w={11} />
          {s.grow > 0.5 && [0, 1].map((q) => {
            const ly = lerp(G, s.top[1], 0.4 + q * 0.2), dir = q ? 1 : -1, lk = clamp01(s.grow * 2 - 1);
            return <ellipse key={q} cx={s.sx + s.bend * 0.25 + dir * 26 * lk} cy={ly + jit(`al${s.i}${q}`, t, 1)} rx={28 * lk} ry={11 * lk} fill={C.lime} stroke={C.phosDim} strokeWidth={6} transform={`rotate(${dir * -28} ${s.sx + dir * 26} ${ly})`} />;
          })}
        </g>
      ))}
      {stems.map((s) => !s.picked && <Pr key={s.i} x={s.top[0]} y={s.top[1]} size={178} s={sp(flAt + s.i * 0.05, {damping: 8, stiffness: 180})} r={t * 14 + s.i * 20}><Daisy size={178} sw={4} petals={9} /></Pr>)}
      {stems.map((s) => !s.picked && <Pr key={s.i} x={s.top[0]} y={s.top[1]} size={118} s={s.bloom * (1 + 0.05 * B.kick)} r={s.bend * 0.5 + jit(`ak${s.i}`, t, 1.2, 6)}><Lock size={118} color={s.col} /></Pr>)}
      {/* the plucked one */}
      {t >= liftAt && [0, 1, 2, 3, 4].map((q) => { const an = -2.6 + q * 0.5, k = tw(t, liftAt, 0.16); return <Cr key={q} d={`M${f1(pk.top[0] + Math.cos(an) * 34)} ${f1(pk.top[1] + Math.sin(an) * 34)} l${f1(Math.cos(an) * 26)} ${f1(Math.sin(an) * 26)}`} c={C.hot} w={7} k={k} wax={false} />; })}
      <Pr x={lockAt[0]} y={lockAt[1]} size={118} s={pk.bloom * (1 + 0.1 * open)} r={pk.bend * 0.5 + wig - 16 * lift}><Lock size={118} color={pk.col} open={open} /></Pr>
      {reach > 0 && <Pr x={cur[0]} y={cur[1]} size={78} r={-8 + wig * 0.5}><Cursor size={78} /></Pr>}
      {t >= pickAt && <Tx x={lockAt[0] + 58} y={lockAt[1] - 34 + jit('apk', t, 1.5, 6)} s={52} c={C.hot} a="start" r={-8} sc={sp(pickAt, {damping: 8, stiffness: 240})}>pick!</Tx>}
      <Pr x={lockAt[0] - 62} y={lockAt[1] - 30} size={56} s={sp(flAt, {damping: 8})} r={-14}><Heart size={56} /></Pr>
    </g>
  );
};

/* ================= line b: loves me, loves me not, ADMIN ================= */
const DoodleB: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, BH, yy, sp, pick} = x;
  const b = L('v2b');
  const pl = [1, 2, 4, 5, 6].map((n) => ws(b, n) - 0.05), pk = pl.filter((p) => t >= p).length;
  const adminAt = ws(b, 10) - 0.07, powAt = ws(b, 11) - 0.05, admin = sp(adminAt, {damping: 10, stiffness: 240});
  const size = pick(350, 400), cx = 500, cy = yy(238);
  const head = sp(b.start - 0.12, {damping: 10, stiffness: 200}), last = pk > 0 ? t - pl[pk - 1] : 9;
  const sway = Math.sin(t * 1.5) * 3 + (pk > 0 ? Math.exp(-last * 7) * Math.sin(last * 30) * 7 : 0);
  const notes = [
    {s: 'loves me', x: 24, y: yy(120), c: C.hot, r: -4, w: 226, z: 70}, {s: 'loves me not', x: 978, y: yy(154), c: C.crayonInk, r: 3, w: 300, z: 62},
    {s: 'loves me', x: 24, y: yy(262), c: C.hot, r: 3, w: 226, z: 70}, {s: 'loves me not', x: 978, y: yy(300), c: C.crayonInk, r: -3, w: 300, z: 62},
  ];
  const notAt = pl[4], notS = sp(notAt, {damping: 8, stiffness: 240}), stamp = tw(t, adminAt + 0.08, 0.1, 0, 1, EASE.in);
  const sS = pick(290, 340), sy = cy - 34;
  return (
    <g>
      <Cr d={wp('bst', t, [[cx + 12, BH + 16], [cx - 24, lerp(cy, BH, 0.55)], [cx, cy + 30]], 1.8)} c={C.phosDim} w={13} k={tw(t, b.start - 0.16, 0.2)} />
      {head > 0.3 && <ellipse cx={cx + 44} cy={lerp(cy, BH, 0.66)} rx={44 * head} ry={16 * head} fill={C.lime} stroke={C.phosDim} strokeWidth={7} transform={`rotate(-26 ${cx + 44} ${lerp(cy, BH, 0.66)})`} />}
      {/* fallen petals */}
      {pl.map((tp, q) => {
        if (t < tp) return null;
        const ang = ((360 / 6) * (6 - (q + 1)) * Math.PI) / 180, sx0 = cx + Math.sin(ang) * 0.3 * size, sy0 = cy - Math.cos(ang) * 0.3 * size;
        const ground = BH - 58 - (q % 2) * 14, dir = Math.sin(ang) >= -0.01 ? 1 : -1, v0 = 40, a2 = 520;
        const tl = (-v0 + Math.sqrt(v0 * v0 + 4 * a2 * (ground - sy0))) / (2 * a2), ac = Math.min(t - tp, tl);
        const px = sx0 + dir * 62 * ac + Math.sin(ac * 6) * 24 * dir, py = sy0 + v0 * ac + a2 * ac * ac;
        return <ellipse key={q} cx={0} cy={0} rx={0.11 * size} ry={0.2 * size} fill="#fff" stroke={C.ink} strokeWidth={0.04 * size} transform={`translate(${f1(px)} ${f1(py)}) rotate(${f1(lerp((ang * 180) / Math.PI, dir * (450 + q * 7), ac / tl) + (ac >= tl ? jit(`bp${q}`, t, 1.5, 6) : 0))})`} />;
      })}
      <Pr x={cx} y={cy} size={size} s={head * (t >= adminAt ? 1 - 0.25 * Math.min(1, admin) : 1)} r={sway}><Daisy size={size} petals={6} plucked={t >= adminAt ? 6 : pk} sw={4} /></Pr>
      {/* the chant, old verdicts crossed out */}
      {notes.map((nt, q) => {
        if (t < pl[q]) return null;
        const s = sp(pl[q], {damping: 9, stiffness: 220}), end = nt.x > 500, cross = tw(t, pl[q + 1], 0.14), x0 = end ? nt.x - nt.w : nt.x;
        return (
          <g key={q} opacity={1 - 0.45 * cross}>
            <Tx x={nt.x} y={nt.y + (1 - s) * 30} s={nt.z} c={nt.c} a={end ? 'end' : 'start'} r={nt.r + jit(`bn${q}`, t, 0.7, 6)} sc={0.6 + 0.4 * s}>{nt.s}</Tx>
            {!end && <Pr x={nt.x + nt.w + 40} y={nt.y - 18} size={46} s={s * (1 + 0.1 * B.kick)} r={12}><Heart size={46} /></Pr>}
            <Cr d={wp(`bx${q}`, t, [[x0 - 8, nt.y - 12], [x0 + nt.w * 0.5, nt.y - 22], [x0 + nt.w + 10, nt.y - 14]], 1.6)} c={C.crayonInk} w={7} k={cross} wax={false} />
          </g>
        );
      })}
      {t >= notAt && <g opacity={1 - 0.4 * tw(t, adminAt, 0.15)}>
        <Tx x={172} y={yy(440)} s={144} c={C.err} r={-7 + jit('bnot', t, 0.8, 6)} sc={(1 + (1 - Math.min(1, notS)) * 0.8) * (1 + 0.04 * B.kick)}>NOT!</Tx>
        <Cr d={wp('bnu', t, [[60, yy(456)], [170, yy(468)], [282, yy(452)]], 1.6)} c={C.err} w={9} k={tw(t, notAt + 0.08, 0.14)} />
        <Cr d={wp('bnx', t, [[40, yy(378)], [170, yy(398)], [300, yy(386)]], 1.6)} c={C.crayonInk} w={10} k={tw(t, adminAt + 0.06, 0.14)} />
      </g>}
      {/* the last petal becomes a gold star, stamped ADMIN */}
      {t >= powAt && Array.from({length: 12}).map((_, q) => {
        const an = (q / 12) * Math.PI * 2 + 0.2, r1 = sS * 0.5, r2 = r1 + 30 + (q % 2) * 18 + 8 * B.kick;
        return <Cr key={q} d={`M${f1(cx + Math.cos(an) * r1)} ${f1(sy + Math.sin(an) * r1)} L${f1(cx + Math.cos(an) * r2 + jit(`br${q}`, t, 2))} ${f1(sy + Math.sin(an) * r2 + jit(`bs${q}`, t, 2))}`} c={q % 2 ? C.hot : C.w95title} w={9} k={tw(t, powAt + q * 0.012, 0.16)} wax={false} />;
      })}
      {t >= adminAt && <Pr x={cx} y={sy} size={sS} s={(1 + (1 - Math.min(1.08, admin)) * 1.5) * (1 + 0.05 * B.kick)} r={-10 + (1 - admin) * 50 + Math.sin(t * 3) * 2}><Star size={sS} sw={3.6} /></Pr>}
      {t >= adminAt && <ellipse cx={cx - sS * 0.12} cy={sy - sS * 0.16} rx={sS * 0.07} ry={sS * 0.035} fill="#fff" opacity={0.85 * Math.min(1, admin)} transform={`rotate(-30 ${cx - sS * 0.12} ${sy - sS * 0.16})`} />}
      {stamp > 0 && <g transform={`translate(${cx} ${sy + 14}) rotate(${-9 + jit('bad', t, 0.5, 6)}) scale(${lerp(1.7, 1, stamp) * (1 + 0.04 * B.snare)})`} opacity={stamp}>
        <rect x={-128} y={-44} width={256} height={88} rx={10} fill="#fff" stroke={C.err} strokeWidth={9} />
        <Tx x={0} y={28} s={76} c={C.err} f={F.poster}>ADMIN</Tx>
      </g>}
      {t >= powAt && [[-200, -120], [210, -90], [-150, 110], [190, 130], [0, -190]].map(([dx, dy], q) => (
        <Pr key={q} x={cx + dx} y={sy + dy} size={54} s={sp(powAt + q * 0.04, {damping: 8}) * (0.7 + 0.3 * Math.sin(t * 8 + q * 2))} r={t * 40}><Sparkle size={54} color={q % 2 ? C.butter : C.cyan} stroke={C.ink} sw={5} /></Pr>
      ))}
    </g>
  );
};

/* ================= line c: rooted the whole family tree ================= */
const DoodleC: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, BH, sp} = x;
  const y = (n: number) => (n * BH) / 512;
  const c = L('v2c');
  const t0 = c.start - 0.42, G = y(222);
  const draw = (at: number, dur = 0.3) => tw(t, at, dur, 0, 1, EASE.inOut);
  const rootAt = [ws(c, 0), ws(c, 4), ws(c, 8)];
  const boxes = [
    {kind: 'mom' as const, cx: 430, cy: y(322), s: 1.3, tag: [524, y(322) - 74] as Pt},
    {kind: 'dad' as const, cx: 810, cy: y(322), s: 1.3, tag: [906, y(322) - 76] as Pt},
    {kind: 'baby' as const, cx: 620, cy: y(440), s: 1.05, tag: [730, y(440) + 40] as Pt},
  ];
  const pinkAt = [ws(c, 10), ws(c, 11), ws(c, 12)].map((s) => s - 0.06);
  const roots: Pt[][] = [
    [[138, G + 4], [158, y(270)], [228, y(308)], [290, y(322)], [332, y(322)]],
    [[166, G + 4], [250, y(240)], [480, y(236)], [690, y(232)], [768, y(238)], [800, y(322) - 64]],
    [[122, G + 4], [112, y(330)], [180, y(410)], [330, y(454)], [468, y(446)], [538, y(440)]],
  ];
  const rk = [tw(t, t0 + 0.1, Math.max(0.2, rootAt[0] - t0 - 0.05), 0, 1, EASE.inOut), tw(t, rootAt[0] + 0.12, Math.max(0.2, rootAt[1] - rootAt[0] - 0.12), 0, 1, EASE.inOut), tw(t, rootAt[1] + 0.12, Math.max(0.2, rootAt[2] - rootAt[1] - 0.12), 0, 1, EASE.inOut)];
  const allPink = tw(t, pinkAt[0], 0.2);
  const crown = sp(t0 + 0.05, {damping: 11, stiffness: 160});
  return (
    <g>
      {/* the tree */}
      <Cr d={wp('cg', t, [[10, G], [200, G + 5], [420, G - 4], [640, G + 5], [820, G - 3], [992, G + 2]], 2)} c={C.phosDim} w={10} k={draw(t0, 0.4)} />
      {[52, 290, 540, 700, 930].map((gx, q) => <Cr key={gx} d={wl(`ct${q}`, t, [[gx, G], [gx + 7, G - 24], [gx + 16, G], [gx + 26, G - 19], [gx + 33, G]], 1.5)} c={C.phosDim} w={7} k={draw(t0 + 0.2 + q * 0.04, 0.2)} wax={false} />)}
      <Cr d={wp('ctr', t, [[150, G + 2], [146, lerp(G, y(176), 0.5)], [152, y(174)]], 1.2)} c={C.crayonInk} w={40} k={draw(t0, 0.22)} />
      <g transform={`translate(150 ${y(100) + 4}) scale(${crown}) rotate(${Math.sin(t * 1.4) * 2.5})`}>
        <path d={wp('ccf', t, ring('cc', 0, 0, 128, 92, 10), 2.4, true)} fill="#fff" />
        <Cr d={wl('ccz', t, zig(-98, -66, 196, 132, 8), 3)} c={C.lime} w={28} wax={false} />
        <Cr d={wp('cco', t, ring('cc', 0, 0, 128, 92, 10), 2.4, true)} c={C.phosDim} w={10} />
        {[[-54, -28], [44, -42], [62, 24], [-36, 38]].map(([hx, hy], q) => <Pr key={q} x={hx} y={hy} size={52} s={sp(pinkAt[2] + q * 0.05, {damping: 8}) * (1 + 0.12 * B.kick)} r={q * 30}><Heart size={56} /></Pr>)}
      </g>
      {/* roots draw downward to the family */}
      {roots.map((r, q) => <Cr key={q} d={wp(`cr${q}`, t, r, 1.6)} c={allPink > 0.5 ? C.hot : C.crayonInk} w={12 + 2 * allPink} k={rk[q]} />)}
      {roots.map((r, q) => [1, 3].map((n) => <Cr key={`${q}${n}`} d={wp(`crl${q}${n}`, t, [r[n], [r[n][0] + (n === 1 ? -26 : 16), r[n][1] + (q === 1 ? 22 : 34)]], 1.4)} c={allPink > 0.5 ? C.hot : C.crayonInk} w={8} k={clamp01(rk[q] * 4 - n)} wax={false} />))}
      <Cr d={wp('cmd', t, [[530, y(322)], [620, y(316)], [710, y(322)]], 1.4)} w={8} k={draw(t0 + 0.3, 0.2)} />
      <Cr d={wp('cmb', t, [[620, y(322) + 4], [617, lerp(y(322), y(440) - 50, 0.5)], [620, y(440) - 51]], 1.4)} w={8} k={draw(t0 + 0.38, 0.2)} />
      {boxes.map((b, q) => (
        <g key={q} transform={`translate(0 ${-6 * B.kick * (t >= pinkAt[q] ? 1 : 0)})`}>
          <Server seed={`cs${q}`} t={t} cx={b.cx} cy={b.cy} w={150} h={96} s={b.s} k={draw(t0 + 0.1 + q * 0.1, 0.3)} pink={tw(t, pinkAt[q], 0.22)} kind={b.kind} name />
          {t >= rootAt[q] - 0.06 && (() => { const s = sp(rootAt[q] - 0.06, {damping: 8, stiffness: 240}); return (
            <g transform={`translate(${b.tag[0]} ${b.tag[1]}) rotate(${[-8, 7, 9][q] + (1 - s) * 40 + jit(`cg${q}`, t, 1, 6)}) scale(${1.2 * s * (1 + 0.07 * B.snare)})`}>
              <path d="M-58 -24 h100 l18 24 l-18 24 h-100Z" fill={C.butter} stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
              <circle cx={44} cy={0} r={5} fill={C.ink} /><Tx x={-10} y={11} s={36} c={C.hot} st={C.butter} sw={2}>#root</Tx>
            </g>); })()}
        </g>
      ))}
      <Pr x={620} y={y(322) - 30} size={48} s={sp(t0 + 0.5, {damping: 8}) * (1 + 0.15 * B.kick)}><Heart size={48} /></Pr>
    </g>
  );
};

/* ================= line d: a daisy chain of CVEs ================= */
const DoodleD: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, BH, sp, pick} = x;
  const y = (n: number) => (n * BH) / 512;
  const d = L('v2d');
  const db = nearDown(d.start), spb = beatAt(db + 0.01).spb;
  const at = [db, db + spb, db + spb * 2, db + spb * 3];          // one daisy per beat of the bar
  const dz: Pt[] = [[126, y(124)], [376, y(166)], [626, y(124)], [876, y(166)]];
  const mids: Pt[] = [[40, y(96)], [250, y(184)], [500, y(184)], [750, y(184)], [962, y(118)]];
  const vine: Pt[] = [[2, y(50)], mids[0], dz[0], mids[1], dz[1], mids[2], dz[2], mids[3], dz[3], mids[4], [998, y(64)]];
  const vk = pw(t, [d.start - 0.2, ...at, at[3] + 0.25], [0, 0.22, 0.42, 0.62, 0.84, 1]);
  const letters = [{s: 'C', x: pick(270, 232), c: C.hot, r: -7, n: 9}, {s: 'V', x: pick(486, 468), c: C.cyan, r: 5, n: 10}, {s: 'Es', x: pick(744, 762), c: C.butter, r: -4, n: 11}];
  const ls = pick(184, 222), ly = y(500);
  return (
    <g>
      <Cr d={wp('dv', t, vine, 1.8)} c={C.phosDim} w={11} k={vk} />
      {mids.map(([lx, ly2], q) => {
        const k = clamp01(vk * 5 - q * 1.05);
        return <ellipse key={q} cx={lx} cy={ly2 + 18} rx={28 * k} ry={11 * k} fill={C.lime} stroke={C.phosDim} strokeWidth={6} transform={`rotate(${(q % 2 ? 30 : -30) + jit(`dl${q}`, t, 2, 6)} ${lx} ${ly2 + 18})`} />;
      })}
      {dz.map((p, q) => {
        if (t < at[q] - 0.05) return null;
        const s = sp(at[q] - 0.05, {damping: 8, stiffness: 200}), tg = sp(at[q] + 0.06, {damping: 9, stiffness: 200});
        const sw = Math.sin(t * 2.4 + q * 1.3) * 4, ty = p[1] + 146;
        return (
          <g key={q}>
            <g transform={`rotate(${sw * tg} ${p[0]} ${p[1]})`}>
              <Cr d={wp(`dstr${q}`, t, [[p[0], p[1] + 40], [p[0] + 4, p[1] + 84], [p[0], ty - 28]], 1)} c={C.crayonInk} w={6} k={tg} wax={false} />
              <g transform={`translate(${p[0]} ${ty}) rotate(${(q % 2 ? 3 : -3) + jit(`dt${q}`, t, 0.7, 6)}) scale(${tg})`}>
                <rect x={-113} y={-24} width={240} height={62} rx={10} fill={C.crayonInk} opacity={0.26} />
                <rect x={-120} y={-31} width={240} height={62} rx={10} fill="#fff" stroke={C.ink} strokeWidth={6} />
                <Tx x={0} y={11} s={32} c={q % 2 ? C.w95title : C.crayonInk}>{`CVE-OOPS-000${q + 1}`}</Tx>
              </g>
            </g>
            <Pr x={p[0]} y={p[1]} size={208} s={s * (1 + 0.07 * (q % 2 ? B.snare : B.kick))} r={(1 - s) * -120 + Math.sin(t * 1.6 + q) * 8}><Daisy size={208} sw={4.2} center={q % 2 ? C.hot : C.butter} /></Pr>
          </g>
        );
      })}
      {/* C, V, Es: alphabet stickers */}
      {letters.map((l, q) => {
        const lat = ws(d, l.n) - 0.06;
        if (t < lat) return null;
        const s = sp(lat, {damping: 9, stiffness: 230});
        return (
          <g key={q} transform={`translate(${l.x} ${ly}) rotate(${l.r + (1 - s) * 14 + jit(`dL${q}`, t, 0.6, 6)}) scale(${(1 + (1 - Math.min(1.06, s)) * 1.3) * (1 + 0.05 * B.kick)})`}>
            <text x={8} y={10} fontFamily={F.fat} fontSize={ls} textAnchor="middle" fill={C.crayonInk} opacity={0.28} stroke={C.crayonInk} strokeWidth={30} strokeLinejoin="round">{l.s}</text>
            <text x={0} y={0} fontFamily={F.fat} fontSize={ls} textAnchor="middle" fill="#fff" stroke="#fff" strokeWidth={34} strokeLinejoin="round">{l.s}</text>
            <text x={0} y={0} fontFamily={F.fat} fontSize={ls} textAnchor="middle" fill={l.c} stroke={C.ink} strokeWidth={14} strokeLinejoin="round" paintOrder="stroke">{l.s}</text>
            <Pr x={q === 2 ? 110 : 66} y={-ls * 0.68} size={54} s={s * (0.7 + 0.3 * Math.sin(t * 9 + q))} r={t * 50}><Sparkle size={54} stroke={C.ink} sw={5} /></Pr>
          </g>
        );
      })}
    </g>
  );
};

/* ================= line e: Tuesday, 1,252 band-aids, kiss it better ================= */
const DoodleE: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, yy, sp} = x;
  const e = L('v2e');
  const db = nearDown(e.start), s16 = beatAt(db + 0.01).spb / 4;
  const slaps = Array.from({length: 11}).map((_, k) => db + (k < 3 ? k : 3 + Math.floor((k - 3) / 2)) * s16 + (k >= 3 && k % 2 === 0 ? 0.05 : 0));
  const lastSlap = slaps.filter((s) => t >= s).pop();
  const jolt = lastSlap !== undefined ? Math.exp(-(t - lastSlap) * 14) : 0;
  const cw = 380, ch = yy(474), cx0 = 54, cy0 = yy(56);
  const cal = sp(e.start - 0.45, {damping: 12, stiffness: 150});
  const kc = tw(t, ws(e, 1), Math.max(0.3, ws(e, 5) + 0.3 - ws(e, 1)), 0, 1, quadOut), n = Math.round(1252 * kc);
  const num = n >= 1000 ? `${Math.floor(n / 1000)},${String(n % 1000).padStart(3, '0')}` : String(n);
  const kissAt = ws(e, 6) - 0.06, kiss = tw(t, kissAt, 0.1, 0, 1, EASE.in), heartAt = ws(e, 10) - 0.07, hs = sp(heartAt, {damping: 8, stiffness: 190});
  const done = t >= ws(e, 5) + 0.3 ? Math.max(0, 1 - (t - ws(e, 5) - 0.3) * 4) : 0;
  return (
    <g>
      {/* tear-off calendar */}
      <g transform={`rotate(${Math.sin(t * 1.3) * 1.5 + jit('ecal', t, 2.4 * jolt, 30) - 2} ${cx0 + cw / 2} ${cy0}) translate(0 ${(1 - cal) * -40 + jolt * 5})`} opacity={Math.min(1, cal * 2)}>
        <path d={`M${cx0 + 10} ${cy0 + 14} h${cw} v${ch - 16} l-28 14 l-28 -14 l-28 14 l-28 -14 l-28 14 l-28 -14 l-28 14 l-28 -14 l-28 14 l-28 -14 l-30 14 l-30 -14Z`} fill={C.crayonInk} opacity={0.26} />
        <path d={`M${cx0} ${cy0} h${cw} v${ch - 16} l-28 14 l-28 -14 l-28 14 l-28 -14 l-28 14 l-28 -14 l-28 14 l-28 -14 l-28 14 l-28 -14 l-30 14 l-30 -14Z`} fill="#fff" stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <path d={`M${cx0} ${cy0} h${cw} v88 h${-cw}Z`} fill={C.err} stroke={C.ink} strokeWidth={8} strokeLinejoin="round" />
        <Tx x={cx0 + cw / 2} y={cy0 + 68} s={66} c="#fff" f={F.poster}>TUESDAY</Tx>
        <Tx x={cx0 + cw / 2} y={cy0 + 88 + (ch - 88) * 0.64} s={Math.min(250, (ch - 88) * 0.78)} c={C.ink} f={F.poster}>0</Tx>
        <Tx x={cx0 + cw / 2} y={cy0 + 88 + (ch - 88) * 0.86} s={50} c={C.err} f={F.poster}>DAY</Tx>
        {[0.25, 0.75].map((f) => <g key={f}><circle cx={cx0 + cw * f} cy={cy0 + 20} r={11} fill={C.ink} /><path d={`M${cx0 + cw * f} ${cy0 + 20} v-44`} stroke={C.w95dark} strokeWidth={12} strokeLinecap="round" /><path d={`M${cx0 + cw * f} ${cy0 + 20} v-44`} stroke={C.w95light} strokeWidth={4} strokeLinecap="round" /></g>)}
      </g>
      {/* band-aids, slapped on in sixteenths */}
      {slaps.map((sa, k) => {
        if (t < sa - 0.07) return null;
        const hit = tw(t, sa - 0.07, 0.07, 0, 1, EASE.in), set = Math.exp(-Math.max(0, t - sa) * 16);
        const bx = cx0 + 64 + rnd(`ebx${k}`) * (cw - 110) + (k > 7 ? 50 : 0), by = cy0 + 140 + rnd(`eby${k}`) * (ch - 210), size = 190 + rnd(`ebs${k}`) * 44;
        return (
          <g key={k}>
            <Pr x={bx} y={by} size={size} s={lerp(2.1, 1, hit) * (1 + 0.1 * set)} r={rnd(`ebr${k}`) * 150 - 75 + jit(`ebj${k}`, t, 1, 6)} o={hit}><Bandaid size={size} sw={4} color={[undefined, C.baby, C.butter, C.cyan][k % 4]} /></Pr>
            {set > 0.05 && [0, 1, 2].map((q) => { const an = rnd(`eba${k}${q}`) * 6.28; return <path key={q} d={`M${f1(bx + Math.cos(an) * 80)} ${f1(by + Math.sin(an) * 46)} l${f1(Math.cos(an) * 26)} ${f1(Math.sin(an) * 26)}`} stroke={C.crayonInk} strokeWidth={6} strokeLinecap="round" opacity={set} />; })}
          </g>
        );
      })}
      {/* patch counter */}
      <Tx x={716} y={yy(170)} s={184} c={C.hot} st={C.crayonInk} sw={12} r={-3 + jit('en', t, 0.7, 6)} sc={1 + 0.05 * B.kick + 0.14 * done + 0.05 * jolt}>{num}</Tx>
      <Tx x={716} y={yy(170) + 70} s={72} r={-3}>patches</Tx>
      <Cr d={wp('enu', t, [[590, yy(170) + 88], [670, yy(170) + 96], [760, yy(170) + 86], [842, yy(170) + 94]], 1.5)} c={C.cyan} w={8} k={tw(t, ws(e, 4), 0.3)} />
      <Pr x={948} y={yy(52)} size={104} s={sp(e.start - 0.2, {damping: 9}) * (1 + 0.08 * B.snare)} r={24 + Math.sin(t * 2) * 6}><Bandaid size={110} /></Pr>
      {/* kiss it ... */}
      {kiss > 0 && <g transform={`translate(580 ${yy(404)}) rotate(${-14 + jit('ek', t, 0.8, 6)}) scale(${lerp(2.3, 2, kiss) * (1 + 0.04 * B.kick)})`} opacity={kiss * 0.92}>
        <path d="M-46 0 C-30 -27 -12 -31 0 -16 C12 -31 30 -27 46 0 C24 -7 -24 -7 -46 0Z" fill={C.err} />
        <path d="M-44 7 C-22 2 22 2 44 7 C28 37 -28 37 -44 7Z" fill={C.err} />
        {[[-24, -18, 3, 12], [-8, -16, 1, 10], [10, -17, -2, 11], [26, -15, -3, 9], [-22, 10, 4, 18], [-6, 9, 1, 22], [10, 9, -2, 21], [24, 10, -4, 16]].map(([px, py, dx, dy], q) => <path key={q} d={`M${px} ${py} l${dx} ${dy}`} stroke={C.paper} strokeWidth={2.4} strokeLinecap="round" />)}
      </g>}
      {t >= kissAt + 0.1 && <Tx x={600} y={yy(404) + 116} s={54} c={C.err} r={-8 + jit('ekm', t, 1, 6)} sc={sp(kissAt + 0.1, {damping: 8})}>mwah!</Tx>}
      {/* ... make it better */}
      <Pr x={846} y={yy(388)} size={226} s={hs * (1 + 0.1 * B.kick)} r={8 + Math.sin(t * 3) * 3}><Heart size={196} sw={5} /></Pr>
      {t >= heartAt + 0.12 && <Tx x={846} y={yy(388) + 152} s={56} r={-3 + jit('eab', t, 0.8, 6)} sc={sp(heartAt + 0.12, {damping: 9})}>all better?</Tx>}
    </g>
  );
};

/* ================= line f: you 2:00 AM, me 4:00 AM, writing a letter ================= */
const DoodleF: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, BH, yy, sp} = x;
  const f = L('v2f');
  const t0 = f.start - 0.3, pb = yy(316), sky = tw(t, t0, 0.35, 0, 1, EASE.inOut);
  const offAt = ws(f, 3) - 0.05, off = t >= offAt, laterAt = ws(f, 7) - 0.05;
  const moonX = lerp(250, 760, tw(t, offAt, Math.max(0.3, laterAt - offAt), 0, 1, EASE.inOut)), moonY = yy(74) - Math.sin(clamp01((moonX - 250) / 510) * Math.PI) * 22;
  const wy = lerp(20, pb, 0.6), ww = 150, wh = Math.min(140, (pb - 20) * 0.46);
  const wAt = ws(f, 8) - 0.05, wEnd = ws(f, 11) + 0.25, wk = tw(t, wAt, Math.max(0.3, wEnd - wAt), 0, 1, EASE.lin);
  const y1 = lerp(pb, BH, 0.52), y2 = lerp(pb, BH, 0.82), L1 = 560, L2 = 380, dist = wk * (L1 + L2);
  const wave = (xx: number, row: number) => Math.sin(xx * 0.085 + row) * 12 + Math.sin(xx * 0.19) * 5;
  const row = (y: number, len: number, rw: number) => { let d = ''; for (let s = 0; s <= len; s += 8) d += `${s ? 'L' : 'M'}${70 + s} ${f1(y + wave(s, rw) + jit(`fw${rw}${s}`, t, 0.9))}`; return d; };
  const tip: Pt = dist <= L1 ? [70 + dist, y1 + wave(dist, 0)] : [70 + dist - L1, y2 + wave(dist - L1, 1)];
  const pen = sp(wAt - 0.3, {damping: 11}), envAt = ws(f, 11) - 0.06, env = sp(envAt, {damping: 9, stiffness: 200});
  const win = (cx: number, lit: boolean, me: boolean) => (
    <g>
      {lit && <rect x={cx - ww / 2 - 22} y={wy - wh / 2 - 22} width={ww + 44} height={wh + 44} rx={20} fill={C.butter} opacity={0.2 + 0.14 * B.kick + (me && t >= laterAt ? 0.14 : 0)} />}
      <path d={wl(`fwin${cx}`, t, box(cx - ww / 2, wy - wh / 2, ww, wh), 1.4, true)} fill={lit ? C.butter : C.ink} stroke={C.cream} strokeWidth={10} strokeLinejoin="round" />
      {me && <g>{[-26, 26].map((ex) => <g key={ex}><ellipse cx={cx + ex} cy={wy + 12} rx={15} ry={19 * blink(t, 1.1, 2.3)} fill={C.ink} /><circle cx={cx + ex - 5} cy={wy + 5} r={5 * blink(t, 1.1, 2.3)} fill="#fff" /></g>)}</g>}
      <path d={`M${cx} ${wy - wh / 2} V${wy + wh / 2} M${cx - ww / 2} ${wy} H${cx + ww / 2}`} stroke={C.cream} strokeWidth={7} />
      <path d={`M${cx - ww / 2 - 14} ${wy + wh / 2 + 8} h${ww + 28}`} stroke={C.cream} strokeWidth={13} strokeLinecap="round" />
    </g>
  );
  const label = (cx: number, s: string, c: string, at: number, r: number) => t >= at && (
    <g transform={`translate(${cx} ${pb + 22}) rotate(${r + jit(`fl${cx}`, t, 0.6, 6)}) scale(${sp(at, {damping: 9, stiffness: 220})})`}>
      <rect x={-168} y={-38} width={336} height={76} rx={12} fill="#fff" stroke={C.crayonInk} strokeWidth={7} />
      <Tx x={0} y={17} s={54} c={c}>{s}</Tx>
    </g>
  );
  return (
    <g>
      {/* a coloured-in night */}
      <path d={wl('fsk', t, box(30, 20, 940, pb - 20), 2, true)} fill={C.plum} opacity={sky} />
      <Cr d={wl('fsz', t, zig(52, 40, 896, pb - 60, 8), 3)} c={C.w95title} w={26} k={sky} o={0.5} wax={false} />
      <Cr d={wl('fso', t, box(30, 20, 940, pb - 20), 2, true)} c={C.crayonInk} w={9} k={sky} />
      {sky > 0.9 && <g>
        {[[90, 70], [420, 56], [560, 110], [900, 70], [620, 44], [110, 190], [900, 210], [500, 220]].map(([sx, sy], q) => <Pr key={q} x={sx} y={yy(sy) * 0.9 + 8} size={30 + (q % 3) * 10} s={0.6 + 0.4 * Math.sin(t * (3 + q) + q)} r={t * 20}><Sparkle size={30 + (q % 3) * 10} color={q % 2 ? '#fff' : C.butter} /></Pr>)}
        <g transform={`translate(${f1(moonX)} ${f1(moonY)}) rotate(${-24 + jit('fm', t, 1.2, 6)}) scale(${1 + 0.05 * B.kick})`}><path d="M0 -40 A40 40 0 1 0 0 40 A30 33 0 1 1 0 -40Z" fill={C.butter} stroke={C.cream} strokeWidth={4} strokeLinejoin="round" /></g>
        {win(250, !off, false)}
        {win(750, true, true)}
        {off && [0, 1, 2].map((q) => { const ph = ((t - offAt) * 0.5 + q * 0.33) % 1; return <Tx key={q} x={250 + ww / 2 + 16 + ph * 60} y={wy - wh / 2 - ph * 70} s={34 + ph * 36} c={C.cream} o={Math.sin(ph * Math.PI)} r={-10}>z</Tx>; })}
        {t >= laterAt && Array.from({length: 7}).map((_, q) => { const an = Math.PI + (q / 6) * Math.PI, r1 = 112, r2 = 140 + (q % 2) * 16 + 10 * B.kick; return <Cr key={q} d={`M${f1(750 + Math.cos(an) * r1)} ${f1(wy + Math.sin(an) * r1 * 0.9)} L${f1(750 + Math.cos(an) * r2)} ${f1(wy + Math.sin(an) * r2 * 0.9)}`} c={C.butter} w={9} k={tw(t, laterAt + q * 0.015, 0.14)} wax={false} />; })}
      </g>}
      {label(250, 'you: 2:00 AM', C.crayonInk, ws(f, 1) - 0.05, -3)}
      {label(750, 'me: 4:00 AM', C.hot, ws(f, 5) - 0.05, 3)}
      {/* writing you a letter */}
      {wk > 0 && <path d={row(y1, Math.min(dist, L1), 0)} fill="none" stroke={C.w95title} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      {dist > L1 && <path d={row(y2, dist - L1, 1)} fill="none" stroke={C.w95title} strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />}
      {pen > 0 && <g transform={`translate(${f1(tip[0])} ${f1(tip[1] - (wk <= 0 ? 14 : 0) - (wk >= 1 ? 16 + Math.sin(t * 4) * 5 : 0))}) rotate(${-56 + (wk > 0 && wk < 1 ? jit('fp', t, 5) : Math.sin(t * 3) * 3)}) scale(${pen})`}>
        <path d="M0 0 L28 -13 L28 13Z" fill={C.cream} stroke={C.ink} strokeWidth={5} strokeLinejoin="round" /><path d="M0 0 L10 -4.6 L10 4.6Z" fill={C.ink} />
        <rect x={28} y={-13} width={128} height={26} fill={C.butter} stroke={C.ink} strokeWidth={5} /><path d="M32 -3 h120" stroke="#fff" strokeWidth={4} opacity={0.7} />
        <rect x={156} y={-13} width={16} height={26} fill={C.w95} stroke={C.ink} strokeWidth={5} /><rect x={172} y={-13} width={24} height={26} rx={7} fill={C.hot} stroke={C.ink} strokeWidth={5} />
      </g>}
      {env > 0 && <g transform={`translate(832 ${f1((y1 + y2) / 2 - 12)}) rotate(${6 + (1 - env) * 30 + jit('fe', t, 0.7, 6)}) scale(${env * (1 + 0.05 * B.kick)})`}>
        <rect x={-88} y={-54} width={190} height={126} rx={8} fill={C.crayonInk} opacity={0.26} />
        <rect x={-95} y={-63} width={190} height={126} rx={8} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <path d="M-95 -63 L0 10 L95 -63 M-95 63 L-30 -12 M95 63 L30 -12" fill="none" stroke={C.ink} strokeWidth={6} strokeLinejoin="round" />
        <Pr x={0} y={14} size={56} s={1 + 0.12 * B.kick}><Heart size={56} /></Pr>
      </g>}
    </g>
  );
};

/* ================= lines g + h: the letter, THE RULES, and what's between them ================= */
const PageLetter: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, yy, sp, pick} = x;
  const g = L('v2g'), h = L('v2h');
  const sprd = tw(t, ws(h, 3) - 0.14, 0.4, 0, 1, EASE.inOut);
  const dearAt = ws(g, 2) - 0.07, grownAt = ws(g, 3) - 0.04;
  const hs = lerp(pick(0.92, 1), 0.46, sprd), hy = lerp(yy(134), yy(64), sprd);
  const ruleAt = [ws(g, 7), ws(g, 8), ws(g, 9), ws(g, 10)].map((s) => s - 0.06);
  const headY = lerp(yy(256), yy(148), sprd), rs = lerp(76, 66, sprd);
  const rules = ['1. don\'t.', '2. really don\'t.', '3. see rule 1.'], ry = [0, 1, 2].map((q) => lerp(yy(336 + q * 76), yy(222 + q * 116), sprd));
  const secrets = ['but what if...', 'technically...', 'nobody said I couldn\'t'], secAt = [ws(h, 4) - 0.06, ws(h, 4) + 0.16, ws(h, 5) - 0.04];
  const chk = [ws(g, 12) - 0.06, ws(g, 14) - 0.06];
  const cxy = (q: number): Pt => [lerp(676 + q * 170, 560 + q * 100, sprd), lerp(yy(404), yy(142), sprd)];
  const scanAt = ws(h, 6) - 0.2, scanEnd = ws(h, 8) + 0.35, sk = tw(t, scanAt + 0.2, Math.max(0.3, scanEnd - scanAt - 0.2), 0, 1, EASE.inOut);
  const mag = sp(scanAt, {damping: 11}), my0 = lerp(yy(214), yy(478), sk), rest = tw(t, scanEnd, 0.3, 0, 1, EASE.inOut), mx = lerp(330 + Math.sin(sk * Math.PI * 3) * 150, 868, rest);
  const my = lerp(my0, yy(120), rest);
  const niceAt = ws(h, 11) - 0.08, nice = sp(niceAt, {damping: 9, stiffness: 230}), nS = pick(270, 300);
  return (
    <g>
      {/* dear grown-ups, */}
      <g transform={`translate(40 ${f1(hy)}) scale(${hs})`}>
        <Cr d={wp('gh', t, [[300, -30], [520, -40], [760, -28], [935, -36]], 2)} c={C.butter} w={62} k={tw(t, grownAt + 0.1, 0.25)} wax={false} />
        <text x={0} y={0} fontFamily={F.kid} fontWeight={700} fontSize={140} fill={C.crayonInk} transform={`rotate(${-1.5 + jit('gd', t, 0.3, 6)})`} style={{whiteSpace: 'pre'}}>
          {typed('dear ', t, dearAt, 50)}<tspan fill={C.hot}>{typed('grown-ups,', t, grownAt, 34)}</tspan>
        </text>
        <Cr d={wp('gu1', t, [[0, 30], [230, 40], [470, 26], [700, 40], [930, 28]], 2)} w={10} k={tw(t, ws(g, 4), Math.max(0.2, ws(g, 6) - ws(g, 4)))} />
        <Cr d={wp('gu2', t, [[40, 52], [300, 60], [560, 48], [900, 56]], 2)} c={C.hot} w={8} k={tw(t, ws(g, 5), Math.max(0.2, ws(g, 6) + 0.15 - ws(g, 5)))} />
      </g>
      {/* THE RULES */}
      {t >= ruleAt[0] && <g transform={`translate(0 ${f1(headY)})`}>
        <Cr d={wl('grb', t, box(44, -72, 412, 96), 1.8, true)} c={C.hot} w={10} k={tw(t, ruleAt[0], 0.25)} fill={C.butter} />
        <Tx x={250} y={0} s={86} c={C.w95title} sc={sp(ruleAt[0], {damping: 9, stiffness: 220})} r={jit('grh', t, 0.5, 6)}>THE RULES</Tx>
      </g>}
      {rules.map((r, q) => t >= ruleAt[q + 1] && <Tx key={q} x={72} y={ry[q]} s={rs} a="start" r={-1 + jit(`gr${q}`, t, 0.35, 6)}>{typed(r, t, ruleAt[q + 1], 44)}</Tx>)}
      {/* ... and between them */}
      {secrets.map((s, q) => t >= secAt[q] && (
        <g key={q}>
          <Cr d={wp(`hc${q}`, t, [[84, ry[q] + 66], [98, ry[q] + 38], [112, ry[q] + 66]], 1)} c={C.hot} w={7} k={tw(t, secAt[q], 0.1)} wax={false} />
          <Tx x={128} y={ry[q] + 62} s={56} c={C.hot} a="start" r={-2 + jit(`hs${q}`, t, 0.4, 6)}>{typed(s, t, secAt[q] + 0.04, 60)}</Tx>
        </g>
      ))}
      {/* read ... twice */}
      {chk.map((ca, q) => t >= ca && (() => { const [px, py] = cxy(q), s = sp(ca, {damping: 8, stiffness: 240}); return (
        <g key={q} transform={`translate(${f1(px)} ${f1(py)}) rotate(${(q ? 6 : -6) + jit(`gc${q}`, t, 0.8, 6)}) scale(${lerp(1.3, 0.62, sprd) * (0.7 + 0.3 * s) * (1 + 0.06 * B.kick)})`}>
          <Cr d={wl(`gck${q}`, t, [[-52, 6], [-16, 46], [62, -58]], 2)} c={C.ink} w={38} k={tw(t, ca, 0.12)} wax={false} />
          <Cr d={wl(`gck${q}`, t, [[-52, 6], [-16, 46], [62, -58]], 2)} c={q ? C.lime : C.phos} w={22} k={tw(t, ca, 0.12)} wax={false} />
        </g>); })())}
      {t >= chk[1] + 0.1 && sprd < 1 && <Tx x={940} y={yy(304)} s={70} c={C.hot} r={12 + jit('gx2', t, 1, 6)} sc={sp(chk[1] + 0.1, {damping: 8})} o={1 - sprd}>x2!</Tx>}
      {/* magnifier, top to bottom */}
      {mag > 0 && <g transform={`translate(${f1(mx)} ${f1(my)}) rotate(${Math.sin(t * 5) * 4}) scale(${mag})`}>
        <path d="M58 -58 L132 -132" stroke={C.ink} strokeWidth={30} strokeLinecap="round" /><path d="M72 -72 L128 -128" stroke={C.hot} strokeWidth={15} strokeLinecap="round" />
        <circle r={80} fill={C.cyan} fillOpacity={0.24} stroke={C.ink} strokeWidth={14} /><circle r={70} fill="none" stroke="#fff" strokeWidth={4} opacity={0.7} />
        <path d="M-50 -28 A58 58 0 0 1 -12 -56" fill="none" stroke="#fff" strokeWidth={10} strokeLinecap="round" opacity={0.9} />
      </g>}
      {/* so nice! */}
      {t >= niceAt && <g>
        <Pr x={808} y={yy(384)} size={nS} s={(1 + (1 - Math.min(1.08, nice)) * 1.6) * (1 + 0.05 * B.kick)} r={-12 + (1 - nice) * 60 + Math.sin(t * 3) * 2}><Star size={nS} sw={3.8} /></Pr>
        <g transform={`translate(808 ${f1(yy(384) + 16)}) rotate(${-8 + jit('hn', t, 0.6, 6)}) scale(${Math.min(1.1, nice)})`}>
          <rect x={-128} y={-36} width={256} height={72} rx={12} fill="#fff" stroke={C.ink} strokeWidth={7} />
          <Tx x={0} y={18} s={58} c={C.hot}>so nice!</Tx>
        </g>
      </g>}
    </g>
  );
};

/* ================= lines i + j: the stove ================= */
const stoveGeo = (pick: <T>(h: T, v: T) => T) => {
  const sx = pick(384, 60), sy = pick(194, 304), bh = pick(310, 352);
  return {
    sx, sy, bh, b1: [sx + 95, sy - 24] as Pt, b2: [sx + 265, sy - 24] as Pt,
    sign: pick<Pt>([172, 150], [290, -128]), signS: pick(1, 1.18), note: pick<Pt>([900, 96], [735, 96]),
    srv: pick<Pt>([866, 440], [520, 628]), oop: pick<Pt>([1186, 380], [748, 448]), oopS: pick(356, 360),
    eyes: pick<Pt>([1010, 100], [450, -134]), eyeS: pick(0.84, 1.28), top: pick(-40, -260), spread: pick(900, 520), bias: pick(0.3, 0.45),
  };
};
const StoveBack: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, sp, pick} = x;
  const i = L('v2i'), j = L('v2j'), s = stoveGeo(pick);
  const t0 = i.start - 0.4, dr = (at: number, dur = 0.3) => tw(t, at, dur, 0, 1, EASE.inOut);
  const {sx, sy, bh} = s;
  const signAt = ws(i, 2) - 0.07, sg = sp(signAt, {damping: 8, stiffness: 230}), shake = t >= ws(i, 3) ? Math.exp(-(t - ws(i, 3)) * 5) : 0;
  const touchAt = ws(i, 3) - 0.3, zapAt = ws(i, 5) - 0.04, reach = tw(t, touchAt, 0.32, 0, 1, EASE.inOut), back = tw(t, zapAt, 0.25, 0, 1, EASE.out);
  const noteAt = ws(i, 9) - 0.07, nt = sp(noteAt, {damping: 9, stiffness: 220});
  const cookAt = ws(i, 13) - 0.06, cook = sp(cookAt, {damping: 9}), fire = tw(t, j.start, 0.5);
  const cur: Pt = [lerp(s.b1[0] + 330, s.b1[0] + 34, reach) + back * 190, lerp(s.b1[1] - 150, s.b1[1] - 4, reach) - back * 120];
  const scared = tw(t, ws(j, 2), 0.15);
  return (
    <g>
      {/* DO NOT TOUCH */}
      <Cr d={wp('isa', t, pick<Pt[]>([[s.sign[0] - 40, s.sign[1] + 70], [s.sign[0] - 10, s.sign[1] + 190], [sx - 30, sy + 150]], [[s.sign[0] - 60, s.sign[1] + 84], [s.sign[0] - 130, 60], [sx + 150, sy - 76]]), 2)} c={C.err} w={9} k={tw(t, signAt + 0.1, 0.3)} />
      {t >= signAt + 0.3 && <Cr d={wl('isb', t, pick<Pt[]>([[sx - 62, sy + 122], [sx - 30, sy + 150], [sx - 60, sy + 180]], [[sx + 122, sy - 100], [sx + 150, sy - 74], [sx + 180, sy - 96]]), 1.5)} c={C.err} w={9} k={tw(t, signAt + 0.38, 0.1)} wax={false} />}
      {sg > 0 && <g transform={`translate(${s.sign[0]} ${s.sign[1]}) rotate(${-4 + (1 - sg) * 20 + jit('isg', t, 0.6 + 7 * shake, 24)}) scale(${sg * s.signS * (1 + 0.04 * B.snare)})`}>
        <rect x={-158} y={-56} width={330} height={124} rx={8} fill={C.crayonInk} opacity={0.26} />
        <rect x={-165} y={-64} width={330} height={124} rx={8} fill={C.butter} stroke={C.ink} strokeWidth={8} />
        <Pr x={-108} y={-2} size={92}><Warn size={92} color="#fff" /></Pr>
        <Tx x={40} y={-10} s={52} c={C.err} f={F.poster}>DO NOT</Tx><Tx x={40} y={42} s={52} c={C.ink} f={F.poster}>TOUCH</Tx>
        <Washi x={-120} y={-66} w={96} h={30} r={-18} c={C.cyan} /><Washi x={126} y={-64} w={96} h={30} r={14} c={C.hot} />
      </g>}
      {/* lesson 1 */}
      {nt > 0 && <g transform={`translate(${s.note[0]} ${s.note[1]}) rotate(${5 + (1 - nt) * -24 + jit('ino', t, 0.6, 6)}) scale(${nt})`}>
        <rect x={-160} y={-58} width={334} height={128} fill={C.crayonInk} opacity={0.26} /><rect x={-167} y={-66} width={334} height={128} fill="#fff" stroke={C.ink} strokeWidth={7} />
        <Tx x={-148} y={-14} s={46} a="start">lesson 1:</Tx><Tx x={-148} y={40} s={58} c={C.hot} a="start">turn it ON</Tx>
        <Washi x={0} y={-68} w={120} h={32} r={-4} c={C.lav} />
      </g>}
      {/* the stove */}
      <path d={wl('ivf', t, box(sx, sy, 360, bh), 1.6, true)} fill="#fff" opacity={dr(t0, 0.2)} />
      <Cr d={wl('ivz', t, zig(sx + 16, sy + 14, 328, bh - 28, 9), 3)} c={C.lav} w={20} k={dr(t0 + 0.1, 0.4)} o={0.45} wax={false} />
      <Cr d={wl('ivo', t, box(sx, sy, 360, bh), 1.8, true)} w={11} k={dr(t0, 0.4)} />
      <Cr d={wl('ivt', t, box(sx - 16, sy - 24, 392, 26), 1.4, true)} w={9} k={dr(t0 + 0.2, 0.25)} fill={C.crayonInk} />
      <Cr d={wl('ivd', t, box(sx + 36, sy + 96, 288, bh - 136), 1.6, true)} w={9} k={dr(t0 + 0.3, 0.3)} fill={C.w95light} />
      <Cr d={wl('ivw', t, box(sx + 70, sy + 136, 220, bh - 216), 1.4, true)} w={8} k={dr(t0 + 0.4, 0.25)} fill={fire > 0 ? C.butter : C.baby} />
      <Cr d={wp('ivh', t, [[sx + 60, sy + 116], [sx + 180, sy + 120], [sx + 300, sy + 116]], 1.2)} w={9} k={dr(t0 + 0.45, 0.2)} />
      {[0, 1, 2, 3].map((q) => { const k = dr(t0 + 0.35 + q * 0.05, 0.15), kx = sx + 60 + q * 80, ky = sy + 50, an = (q === 3 ? cook * 2.2 : 0) - 1.57; return k > 0 && <g key={q}><circle cx={kx} cy={ky} r={19 * k} fill={q === 3 && cook > 0.5 ? C.err : C.butter} stroke={C.crayonInk} strokeWidth={7} /><path d={`M${kx} ${ky} l${f1(Math.cos(an) * 15)} ${f1(Math.sin(an) * 15)}`} stroke={C.crayonInk} strokeWidth={6} strokeLinecap="round" /></g>; })}
      {[s.b1, s.b2].map((b, q) => <Cr key={q} d={wp(`ibr${q}`, t, ring(`ib${q}`, b[0], b[1] - 5, 64, 9, 8, 0.05), 1, true)} c={(q === 1 && cook > 0.5) || fire > 0 ? C.err : C.crayonInk} w={8} k={dr(t0 + 0.5 + q * 0.08, 0.2)} wax={false} />)}
      {[sx + 30, sx + 330].map((fx) => <Cr key={fx} d={`M${fx} ${sy + bh} v16`} w={14} k={dr(t0 + 0.4, 0.1)} wax={false} />)}
      {/* touch -> zap */}
      {reach > 0 && back < 1 && <Pr x={cur[0] + 28} y={cur[1] + 34} size={80} r={-20 + jit('icu', t, back > 0 ? 8 : 1)} o={1 - back}><Cursor size={80} /></Pr>}
      {t >= zapAt && t < zapAt + 0.7 && [0, 1, 2, 3, 4, 5].map((q) => { const an = -2.9 + q * 0.55, k = tw(t, zapAt, 0.12), o = 1 - tw(t, zapAt + 0.4, 0.3); return <Cr key={q} d={`M${f1(s.b1[0] + Math.cos(an) * 30)} ${f1(s.b1[1] - 14 + Math.sin(an) * 22)} l${f1(Math.cos(an) * 34)} ${f1(Math.sin(an) * 34)}`} c={q % 2 ? C.err : C.hot} w={9} k={k} o={o} wax={false} />; })}
      {t >= zapAt && t < ws(i, 9) && <Tx x={s.b1[0] - 56} y={s.b1[1] - 78} s={62} c={C.err} r={-12 + jit('iow', t, 2, 8)} sc={sp(zapAt, {damping: 7, stiffness: 260})} o={1 - tw(t, ws(i, 8), 0.2)}>ow!</Tx>}
      {/* the baby server, minding its own business */}
      <g transform={`translate(0 ${Math.sin(t * 2.6) * 3 + jit('isv', t, 3 * scared)})`}>
        <Server seed="ibaby" t={t} cx={s.srv[0]} cy={s.srv[1]} w={124} h={84} k={dr(t0 + 0.3, 0.3)} pink={0} kind="baby" scared={scared} />
        <Tx x={s.srv[0]} y={s.srv[1] + 76} s={38} o={dr(t0 + 0.5, 0.2)}>baby</Tx>
      </g>
    </g>
  );
};
const StoveFront: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, sp, pick} = x;
  const i = L('v2i'), j = L('v2j'), sec = SEC('verse2'), s = stoveGeo(pick);
  const panAt = ws(i, 11) - 0.3, pan = tw(t, panAt, 0.3, 0, 1, EASE.out), cookAt = ws(i, 13) - 0.06, cook = sp(cookAt, {damping: 9});
  const span = Math.max(1, ws(j, 8) - j.start), late = clamp01((t - j.start) / Math.max(1, sec.end - j.start));
  const srcs = [s.b1, s.b2, s.b1, [s.srv[0], s.srv[1] - 50] as Pt, s.b2, [s.sx + 180, s.sy + 150] as Pt];
  const flame = (q: number, p: Pt, size: number, at: number) => {
    const k = tw(t, at, 0.35, 0, 1, EASE.out); if (k <= 0) return null;
    return <Pr key={`fl${q}`} x={p[0] + jit(`flx${q}`, t, 2)} y={p[1]} size={size} ay={0.96} s={k * (1 + 0.07 * B.kick + jit(`fls${q}`, t, 0.05))} sy={k * (1 + 0.14 * Math.sin(t * 17 + q * 2) + jit(`flh${q}`, t, 0.1) + 0.25 * late)} r={Math.sin(t * 9 + q) * 5}><Flame size={size} sw={4.5} /></Pr>;
  };
  const px = lerp(s.b2[0] + 300, s.b2[0], pan), py = s.b2[1] - 14 - Math.sin(pan * Math.PI) * 60;
  return (
    <g>
      {/* smoke scribbles */}
      {Array.from({length: 20}).map((_, q) => {
        const born = j.start - 0.1 + (q * span) / 20, age = t - born; if (age <= 0) return null;
        const src = srcs[q % srcs.length], r = (k: string) => rnd(`sm${k}${q}`);
        const ceil = s.top + r('c') * (src[1] - s.top) * 0.55, y = ceil + (src[1] - 40 - ceil) * Math.exp(-age * (0.8 + r('v') * 0.9));
        const xx = src[0] + (r('x') - s.bias) * s.spread * (1 - Math.exp(-age * 0.7)) + Math.sin(age * 1.3 + q) * 18;
        const rad = 46 + (86 + r('r') * 70) * (1 - Math.exp(-age * 1.2)), col = [C.w95dark, C.crayonInk, C.w95dark, C.ink][q % 4];
        const sprl: Pt[] = Array.from({length: 13}).map((__, n): Pt => { const an = n * 1.05 + q, rr = rad * (0.16 + n * 0.062); return [xx + Math.cos(an) * rr, y + Math.sin(an) * rr * 0.9]; });
        return (
          <g key={q} opacity={Math.min(1, age * 3)}>
            <path d={wp(`smb${q}`, t, ring(`smr${q}`, xx, y, rad, rad * 0.86, 9, 0.16), 4, true)} fill={col} opacity={0.42} />
            <Cr d={wp(`sms${q}`, t, sprl, 3)} c={col} w={rad * 0.16} o={0.5} wax={false} />
          </g>
        );
      })}
      {/* the pan, and what happens next */}
      {pan > 0 && <g transform={`translate(${f1(px)} ${f1(py)}) rotate(${(1 - pan) * 24 + jit('ipn', t, 0.6 + 2 * late, 12)})`}>
        <path d="M-84 -12 h168 l-16 34 h-136Z" fill={C.ink} stroke={C.ink} strokeWidth={10} strokeLinejoin="round" />
        <path d="M84 -8 h112" stroke={C.ink} strokeWidth={20} strokeLinecap="round" /><path d="M100 -9 h84" stroke={C.w95dark} strokeWidth={6} strokeLinecap="round" />
        <path d="M-70 -4 h118" stroke={C.w95dark} strokeWidth={6} strokeLinecap="round" />
        {cook > 0 && <g transform={`translate(-6 -16) scale(${cook})`}><ellipse rx={62} ry={15} fill="#fff" stroke={C.ink} strokeWidth={6} /><ellipse cx={-6} cy={-5} rx={22} ry={11} fill={C.butter} stroke={C.ink} strokeWidth={5} /></g>}
      </g>}
      {t >= cookAt && t < j.start + 0.3 && [0, 1, 2].map((q) => { const ph = ((t - cookAt) * 1.6 + q * 0.33) % 1; return <Cr key={q} d={wp(`isz${q}`, t, [[px - 40 + q * 40, py - 40 - ph * 50], [px - 30 + q * 40, py - 58 - ph * 50], [px - 42 + q * 40, py - 76 - ph * 50]], 1.5)} c={C.w95dark} w={7} o={Math.sin(ph * Math.PI)} wax={false} />; })}
      {flame(0, [s.b2[0] - 58, s.b2[1] + 6], 54 + 100 * tw(t, ws(j, 1), 0.4), cookAt)}
      {flame(1, [s.b2[0] + 64, s.b2[1] + 6], 50 + 70 * tw(t, ws(j, 1), 0.4), cookAt + 0.08)}
      {flame(2, [s.b1[0], s.b1[1] + 6], 190, ws(j, 1) - 0.08)}
      {flame(3, [s.b2[0], py - 18], 150, ws(j, 1) + 0.1)}
      {flame(4, [s.sx + 180, s.sy + s.bh - 84], 130, ws(j, 3) - 0.06)}
      {flame(5, [s.srv[0] - 30, s.srv[1] - 36], 84, ws(j, 2))}
      {flame(6, [s.srv[0] + 34, s.srv[1] - 36], 64, ws(j, 3))}
      {flame(7, [s.b1[0] - 80, s.b1[1] + 6], 110, ws(j, 3) + 0.1)}
    </g>
  );
};
/** two stern grown-up eyes: flat lids, heavy brows, looking down at Oopsie */
const GrownUps: React.FC<{x: Ctx}> = ({x}) => {
  const {t, B, sp, pick} = x;
  const j = L('v2j'), s = stoveGeo(pick);
  const inAt = ws(j, 8) - 0.26, lookAt = ws(j, 9) - 0.06;
  if (t < inAt) return null;
  const k = sp(inAt, {damping: 14, stiffness: 150}), hard = sp(lookAt, {damping: 9, stiffness: 240});
  const dx = s.oop[0] - s.eyes[0], dy = s.oop[1] - s.eyes[1], dl = Math.hypot(dx, dy) || 1, gx = dx / dl, gy = dy / dl;
  return (
    <g transform={`translate(${s.eyes[0]} ${f1(s.eyes[1] - (1 - k) * 420 + Math.sin(t * 1.6) * 4)}) scale(${s.eyeS * (1 + 0.05 * hard * (1 + B.kick))})`}>
      {[-1, 1].map((side) => (
        <g key={side} transform={`translate(${side * 172} 0)`}>
          <clipPath id={`v2gu${side}`}><path d="M-128 0 L128 0 C128 70 70 98 0 98 C-70 98 -128 70 -128 0Z" /></clipPath>
          <path d="M-128 0 L128 0 C128 70 70 98 0 98 C-70 98 -128 70 -128 0Z" fill="#fff" stroke={C.ink} strokeWidth={12} strokeLinejoin="round" />
          <g clipPath={`url(#v2gu${side})`}>
            <g transform={`translate(${f1(gx * 54 + jit('gup', t, 1.2))} ${f1(40 + gy * 16)})`}>
              <circle r={50} fill={C.w95title} stroke={C.ink} strokeWidth={8} /><circle r={24 - 6 * hard} fill={C.ink} /><circle cx={-16} cy={-18} r={8} fill="#fff" />
            </g>
            <rect x={-140} y={-10} width={280} height={24 + 22 * hard} fill={C.w95dark} />
          </g>
          <path d={`M-142 ${f1(14 + 22 * hard)} H142`} stroke={C.ink} strokeWidth={12} strokeLinecap="round" />
          <rect x={-146} y={-26} width={292} height={30} rx={8} fill={C.w95dark} stroke={C.ink} strokeWidth={10} />
          <path d="M-88 118 Q0 136 88 118" fill="none" stroke={C.ink} strokeWidth={8} strokeLinecap="round" opacity={0.7} />
          <g transform={`translate(0 ${f1(-74 + 22 * hard)}) rotate(${side * -(9 + 7 * hard)})`}><rect x={-156} y={-24} width={312} height={48} rx={20} fill={C.ink} /><path d="M-120 -8 h200" stroke={C.w95dark} strokeWidth={6} strokeLinecap="round" opacity={0.6} /></g>
        </g>
      ))}
    </g>
  );
};

/* ================= paper ================= */
const Paper: React.FC<{g: Geom; u: number}> = ({g, u}) => (
  <AbsoluteFill style={{background: C.paper}}>
    <AbsoluteFill style={{backgroundImage: `linear-gradient(180deg, transparent ${g.R - 3 * u}px, ${C.rule} ${g.R - 3 * u}px)`, backgroundSize: `100% ${g.R}px`, backgroundPositionY: g.ruleY % g.R}} />
    <div style={{position: 'absolute', left: g.mX, top: 0, bottom: 0, width: 4 * u, background: C.margin}} />
    <div style={{position: 'absolute', left: g.mX + 10 * u, top: 0, bottom: 0, width: 2 * u, background: C.margin, opacity: 0.6}} />
    {g.holes.map((y) => <div key={y} style={{position: 'absolute', left: g.holeX - 25 * u, top: y - 25 * u, width: 50 * u, height: 50 * u, borderRadius: '50%', background: C.plum, boxShadow: `inset ${5 * u}px ${6 * u}px 0 ${C.ink}, 0 0 0 ${3 * u}px rgba(59,42,94,.18)`}} />)}
    <AbsoluteFill style={{background: 'linear-gradient(90deg, rgba(59,42,94,.10) 0%, transparent 5%, transparent 96%, rgba(59,42,94,.06) 100%)'}} />
  </AbsoluteFill>
);
/** doodle box: 1000 x BH design units */
const Box: React.FC<{g: Geom; w?: number; style?: React.CSSProperties; children: React.ReactNode}> = ({g, w = 1000, style, children}) => (
  <svg viewBox={`0 0 ${w} ${g.BH}`} width={w * g.S} height={g.BH * g.S} style={{position: 'absolute', overflow: 'visible', ...style}}>{children}</svg>
);

const D1 = [DoodleA, DoodleC, DoodleE], D2 = [DoodleB, DoodleD, DoodleF];
const PageBody: React.FC<{p: number; x: Ctx; g: Geom; T: Timing; W: number; H: number}> = ({p, x, g, T, W, H}) => {
  const {t, B, V, u, pick, sp} = x;
  const l1 = T.ln[2 * p], l2 = T.ln[2 * p + 1];
  // each page's sticker keeps its own expression while the page turns
  const m = moodAt(Math.min(Math.max(t, p > 0 ? l1.start - 0.3 : -99), p < 4 ? T.ln[2 * p + 2].start - 0.37 : 1e6), T.ln, V);
  const bw = 1000 * g.S, bh = g.BH * g.S;
  const lineEnd2 = p < 4 ? T.land[p + 1] + 0.1 : T.sec.end + 1;
  const lb = {...g.lyr, y: g.lyr.y - pick(0, [0, 0, 0, 1, 0][p]) * g.R};   // the letter page needs a fifth row in vertical
  const lyrics = (
    <>
      <KidLine line={l1} t={t} end={l2.start - 0.03} u={u} size={g.size * (LSIZE[l1.id]?.[V ? 1 : 0] ?? 1)} pitch={g.R} box={lb} kick={B.kick} />
      <KidLine line={l2} t={t} end={lineEnd2} u={u} size={g.size * (LSIZE[l2.id]?.[V ? 1 : 0] ?? 1)} pitch={g.R} box={lb} kick={B.kick} />
    </>
  );
  // margin stickers: gold stars and hearts, pulsing on the beat
  const stickers = (
    <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible'}}>
      {pick<[number, number][]>([[132, 356], [128, 726]], [[54, 646], [52, 1276], [905, 1768], [742, 1836], [330, 1800]]).map(([sx, sy], q) => {
        const star = (q + p) % 2 === 0, sz = pick(84, q > 1 ? [96, 70, 80][q - 2] : 62) * u, s = 1 + 0.12 * (q ? B.snare : B.kick);
        return <Pr key={q} x={sx * u} y={sy * u + Math.sin(t * 2 + q * 2 + p) * 5 * u} size={sz} s={s} r={(q ? 12 : -14) + jit(`ms${p}${q}`, t, 2, 4)}>{star ? <Star size={sz} sw={7} /> : <Heart size={sz} sw={8} color={p % 2 ? C.cyan : C.hot} />}</Pr>;
      })}
    </svg>
  );
  if (p <= 2) {
    const A = D1[p], Bd = D2[p];
    const s0 = l2.start - 0.2, s1 = Math.max(s0 + 0.25, T.down[2 * p + 1]), k = tw(t, s0, s1 - s0, 0, 1, EASE.inOut);
    const ts = g.slot.w / bw, cx = lerp(g.MB.x + bw / 2, g.slot.x, k), cy = lerp(g.MB.y + bh / 2, g.slot.y, k) - Math.sin(k * Math.PI) * 40 * u, sc = lerp(1, ts, k);
    const land = t >= s1 ? Math.exp(-(t - s1) * 9) * Math.sin((t - s1) * 30) * 2.5 : 0;
    const ox = lerp(g.oop1.x, g.oop2.x, k), oy = lerp(g.oop1.y, g.oop2.y, k) - Math.sin(k * Math.PI) * 46 * u, os = lerp(g.oop1.s, g.oop2.s, k);
    return (
      <>
        {stickers}
        {t >= l2.start - 0.35 && <Box g={g} style={{left: g.MB.x, top: g.MB.y, zIndex: 3}}><Bd x={x} /></Box>}
        <div style={{position: 'absolute', left: cx - bw / 2, top: cy - bh / 2, width: bw, height: bh, transform: `rotate(${k * [3, -3.5, 3][p] + land}deg) scale(${sc})`, zIndex: 4}}>
          <div style={{position: 'absolute', inset: -22 * g.S, background: '#fff', border: `${17 * g.S}px solid ${C.crayonInk}`, borderRadius: 30 * g.S, opacity: k, boxShadow: `${22 * g.S}px ${26 * g.S}px 0 rgba(59,42,94,.26)`}} />
          <Box g={g} style={{left: 0, top: 0}}><A x={x} /></Box>
          <svg viewBox={`0 0 1000 ${g.BH}`} width={bw} height={bh} style={{position: 'absolute', left: 0, top: 0, overflow: 'visible', opacity: clamp01(k * 3 - 2)}}>
            <Washi x={120} y={-24} w={300} h={84} r={-9} c={[C.hot, C.cyan, C.lav][p]} /><Washi x={880} y={-20} w={300} h={84} r={8} c={[C.cyan, C.hot, C.butter][p]} />
          </svg>
        </div>
        <Oop cx={ox} cy={oy} size={os} rot={Math.sin(t * 1.3) * 3 + Math.sin(k * Math.PI) * -10} sq={Math.sin(k * Math.PI) * -0.06} id={`v2oop${p}`} m={m} t={t} B={B} />
        {lyrics}
      </>
    );
  }
  if (p === 3) {
    const envK = sp(l1.start - 0.4, {damping: 11});
    return (
      <>
        {stickers}
        <Box g={g} style={{left: g.MB.x, top: g.MB.y, zIndex: 3}}><PageLetter x={{...x, yy: (n) => (n * pick(512, 556)) / 556}} /></Box>
        {/* the envelope it came in */}
        <svg width={W} height={H} style={{position: 'absolute', overflow: 'visible', zIndex: 4}}>
          <g transform={`translate(${g.slot.x} ${g.slot.y + pick(34, 0) * u + Math.sin(t * 1.8) * 4 * u}) rotate(${-7 + jit('p3e', t, 0.6, 6)}) scale(${g.S * pick(1.25, 1.3) * envK})`}>
            <rect x={-112} y={-62} width={240} height={150} rx={8} fill={C.crayonInk} opacity={0.26} />
            <rect x={-120} y={-72} width={240} height={150} rx={8} fill="#fff" stroke={C.ink} strokeWidth={7} />
            <path d="M-120 -72 L0 6 L120 -72" fill={C.baby} stroke={C.ink} strokeWidth={7} strokeLinejoin="round" />
            <Tx x={-102} y={36} s={30} a="start">to: grown-ups</Tx><Tx x={-102} y={64} s={27} c={C.hot} a="start">from: Oopsie</Tx>
            <Pr x={0} y={-10} size={50} s={1 + 0.14 * B.kick}><Heart size={50} /></Pr>
            <Pr x={90} y={50} size={40} r={12}><Star size={40} sw={7} /></Pr>
            <Washi x={-86} y={-74} w={110} h={30} r={-16} c={C.cyan} />
          </g>
        </svg>
        <Oop cx={g.oop2.x} cy={g.oop2.y + pick(40, 0) * u + Math.sin(t * 1.5) * 5 * u} size={g.oop2.s * pick(1.2, 1.05)} rot={Math.sin(t * 1.3) * 3} id="v2oop3" m={m} t={t} B={B} />
        {lyrics}
      </>
    );
  }
  // page 5: the stove
  const s = stoveGeo(pick), j = T.ln[9], i = T.ln[8];
  const smoke = tw(t, j.start, Math.max(0.5, ws(j, 8) - j.start), 0, 1, EASE.lin), caught = t >= ws(j, 8) - 0.05;
  const hat = sp(ws(i, 10) - 0.06, {damping: 8, stiffness: 220});
  const full: React.CSSProperties = {position: 'absolute', left: 0, top: 0, overflow: 'visible'};
  const S5 = g.S * pick(0.975, 1), tf = `translate(${g.MB.x} ${g.MB.y}) scale(${S5})`;
  return (
    <>
      {stickers}
      <svg width={W} height={H} style={{...full, zIndex: 3}}><g transform={tf}><StoveBack x={x} /></g></svg>
      <AbsoluteFill style={{zIndex: 3, opacity: smoke, background: `linear-gradient(180deg, rgba(18,8,31,.62) 0%, rgba(18,8,31,.4) ${pick(40, 34)}%, rgba(18,8,31,.12) ${pick(64, 56)}%, rgba(18,8,31,.05) 100%)`}} />
      <svg width={W} height={H} style={{...full, zIndex: 4}}><g transform={tf}><StoveFront x={x} /></g></svg>
      <Oop cx={g.MB.x + s.oop[0] * S5 + (caught ? jit('oj', t, 3 * u, 24) : 0)} cy={g.MB.y + s.oop[1] * S5 + Math.sin(t * 1.6) * 4 * u - Math.abs(Math.sin(Math.min(1, hat) * Math.PI)) * 20 * u} size={s.oopS * S5}
        rot={Math.sin(t * 1.3) * 2.5 + (caught ? -4 : 0)} sq={caught ? 0.03 : 0} id="v2oop4" m={m} t={t} B={B} hat={hat} hatRot={-8 + Math.sin(t * 2) * 2 + smoke * 14} hatFly={pick(tw(t, ws(j, 8) - 0.3, 0.45, 0, 1, EASE.lin), 0)} />
      <svg width={W} height={H} style={{...full, zIndex: 7}}><g transform={tf}><GrownUps x={x} /></g></svg>
      {lyrics}
    </>
  );
};

export const Verse2: React.FC = () => {
  const t = useT();
  const lay = useLayout();
  const {W, H, V, u, pick} = lay;
  const B = beatAt(t), T = timing(), g = geom(lay);
  const x: Ctx = {t, B, V, u, BH: g.BH, pick, yy: (n) => (n * g.BH) / 556, sp: (at, cfg) => (t < at ? 0 : spr(t, at, cfg))};
  const pages = [0, 1, 2, 3, 4].filter((p) => t >= T.lift[p] - 0.03 && (p === 4 || t < T.land[p + 1]));
  const slap = tw(t, T.sec.start, 0.26, 1, 0, EASE.out);
  return (
    <AbsoluteFill style={{background: C.plum, perspective: 2.6 * H, perspectiveOrigin: '50% 30%', overflow: 'hidden'}}>
      {pages.map((p) => {
        const flip = p < 4 ? tw(t, T.lift[p + 1], T.land[p + 1] - T.lift[p + 1], 0, 1, EASE.inOut) : 0;      // this page turning away
        const under = p > 0 ? 1 - tw(t, T.lift[p], T.land[p] - T.lift[p], 0, 1, EASE.inOut) : 0;             // shadow of the page above
        return (
          <AbsoluteFill key={p} style={{zIndex: 10 - p, transformOrigin: flip > 0 ? '50% 0%' : '50% 50%', backfaceVisibility: 'hidden', overflow: 'hidden',
            transform: flip > 0 ? `rotateX(${flip * 102}deg)` : p === 0 && slap > 0 ? `scale(${1 + slap * 0.06}) rotate(${slap * -1.2}deg)` : undefined}}>
            <Paper g={g} u={u} />
            <PageBody p={p} x={x} g={g} T={T} W={W} H={H} />
            {flip > 0 && <AbsoluteFill style={{zIndex: 60, background: `linear-gradient(180deg, rgba(42,17,71,${0.05 + flip * 0.2}) 0%, rgba(42,17,71,${flip * 0.55}) 100%)`}} />}
            {under > 0 && <AbsoluteFill style={{zIndex: 60, background: `linear-gradient(180deg, rgba(42,17,71,${under * 0.5}) 0%, rgba(42,17,71,${under * 0.18}) 100%)`}} />}
          </AbsoluteFill>
        );
      })}
      <Grain t={t} opacity={0.12} blend="multiply" />
    </AbsoluteFill>
  );
};
