// THE CONCEPT LAYER for "Likely AI".
// The song lives inside "Rotation", an invented music app (no real app, logo or layout), on its year-end recap.
// Gags: 1 the Top Artist reveal (recap_reveal), 2 the grey "Likely AI Persona" label stamping under her name
// (label_stamp), 3 her tile leaving your mixes (mixes), 4 "ban ai music" typed at 3 a.m. (ban_reply), and the
// turn: you search her name and press play (search). After the label lands, her footage drains toward grey
// (`grade` below); colour comes back on "Pressed play". Everything is timed from the lyric or the bar grid.
import React from 'react';
import {AbsoluteFill, Img, staticFile, random, Easing, interpolate} from 'remotion';
import {LINES, bar, section} from './data';
import {Shot, HOST, SHOTS} from './shots';
import {T} from './theme';
import {Storm, inOut, tw, typed, clamp01, fmt} from './lib';

const L = (i: number) => LINES[i];
const W = (i: number, j: number) => LINES[i].words[j];
const ease = {extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const};

// Story times, all from the lyric
const LABEL_AT = W(6, 2) - 0.05;          // "label," in "Little grey label, under my name": the pill stamps
const PLAY_AT = W(33, 1) - 0.05;          // "play" in "Pressed play one more time": colour comes back
const MINUTES = 41_206;

/** How grey her footage is at song time t (0 = full colour, 1 = greyscale) */
export const grade = (t: number) => {
  if (t >= PLAY_AT) return 0.9 * (1 - tw(t, PLAY_AT, 0.6));
  return interpolate(t, [LABEL_AT, W(6, 5) + 0.4, L(18).s, L(19).e, section('bridge')[0], L(28).s], [0, 0.55, 0.55, 0.72, 0.72, 0.9], ease);
};

const UI = {
  card: '#16131F', line: 'rgba(255,255,255,.12)', grey: '#9A9A9A', violetGrad: 'linear-gradient(160deg, #7A5CFF 0%, #4B2FD6 55%, #1C1240 100%)',
  limeGrad: 'linear-gradient(160deg, #C6FF3D 0%, #7BD41E 100%)',
};

/** The grey pill. `k` 0..1 is how far it has stamped in */
const LabelPill: React.FC<{k?: number; size?: number; glitch?: number}> = ({k = 1, size = 34, glitch = 0}) => (
  <div style={{display: 'inline-flex', alignItems: 'center', gap: size * 0.3, background: '#2A2A2E', border: `2px solid ${UI.grey}`, borderRadius: size, padding: `${size * 0.18}px ${size * 0.55}px`,
    fontFamily: T.text, fontWeight: 700, fontSize: size, color: '#D0D0D0', whiteSpace: 'nowrap', opacity: clamp01(k * 3),
    transform: `scale(${1 + (1 - k) * 0.9}) translateX(${glitch * (random(`pg${Math.round(glitch * 97)}`) - 0.5) * 40}px)`}}>
    <span style={{width: size * 0.62, height: size * 0.62, borderRadius: size, border: `${Math.max(2, size * 0.08)}px solid #C8C8C8`, display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: size * 0.45}}>i</span>
    Likely AI Persona
  </div>
);

/** App chrome along the top of every recap screen */
const AppBar: React.FC<{title: string; onViolet?: boolean}> = ({title, onViolet}) => (
  <div style={{position: 'absolute', left: 60, right: 60, top: 110, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: T.text, fontWeight: 700, color: T.white}}>
    <div style={{display: 'flex', alignItems: 'center', gap: 16, fontSize: 40}}>
      <div style={{width: 44, height: 44, borderRadius: 22, border: `7px solid ${onViolet ? T.white : T.accent}`, boxSizing: 'border-box', position: 'relative'}}><div style={{position: 'absolute', inset: 8, borderRadius: 10, background: T.accent2}} /></div>
      rotation
    </div>
    <div style={{fontSize: 32, color: T.dim, fontWeight: 500}}>{title}</div>
  </div>
);

const Photo: React.FC<{src: string; style: React.CSSProperties; grey?: number}> = ({src, style, grey = 0}) => (
  <Img src={staticFile(`img/${src}.jpg`)} style={{objectFit: 'cover', objectPosition: '50% 30%', filter: grey ? `grayscale(${grey})` : undefined, ...style}} />
);

/* ------------------------------- custom scenes ------------------------------- */

/** Gag 1: the recap opens, counts your minutes, and drumrolls to its Top Artist. Line 0 is drawn here, not as lyric. */
const RecapReveal: React.FC<{t: number}> = ({t}) => {
  const c2 = bar(1.5), c3 = L(0).s - 0.35;
  const k1 = 1 - tw(t, c2 - 0.2, 0.3), k2 = Math.min(tw(t, c2, 0.4), 1 - tw(t, c3 - 0.2, 0.3)), k3 = tw(t, c3, 0.4);
  const mins = Math.round(interpolate(t, [c2 + 0.2, c3 - 0.6], [0, 52_380], {...ease, easing: Easing.out(Easing.cubic)}));
  const roll = Math.max(0, t - W(0, 6));
  return (
    <AbsoluteFill style={{background: UI.violetGrad}}>
      <AppBar title="Your Year in Rotation" onViolet />
      {/* card 1: the opening line of the recap */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 640, opacity: k1, transform: `translateY(${(1 - tw(t, 0, 0.5)) * 60}px)`}}>
        <div style={{fontFamily: T.display, fontSize: 210, lineHeight: 0.95, color: T.white, textTransform: 'uppercase'}}>2026<br />on<br />repeat.</div>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 52, color: T.accent2, marginTop: 40}}>Your year in Rotation</div>
      </div>
      {/* card 2: the minutes counter */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 700, opacity: k2}}>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 54, color: T.white}}>You listened for</div>
        <div style={{fontFamily: T.display, fontSize: 250, lineHeight: 1.05, color: T.accent2}}>{mins.toLocaleString('en-US')}</div>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 54, color: T.white}}>minutes. Mostly one artist.</div>
      </div>
      {/* card 3: the Top Artist drumroll */}
      <div style={{position: 'absolute', left: 80, right: 80, top: 330, opacity: k3}}>
        <div style={{display: 'flex', flexWrap: 'wrap', columnGap: 26, fontFamily: T.display, fontSize: 132, lineHeight: 1.02, color: T.white, textTransform: 'uppercase'}}>
          {L(0).text.split(' ').map((w, i) => <span key={i} style={{opacity: tw(t, W(0, i) - 0.05, 0.15), color: i >= 1 && i <= 2 ? T.accent2 : T.white}}>{w}</span>)}
        </div>
        <div style={{position: 'relative', width: 560, height: 560, margin: '110px auto 0', borderRadius: 300, background: 'rgba(8,7,12,.35)', border: `10px solid ${T.accent2}`,
          transform: `scale(${1 + 0.04 * Math.sin(roll * 40) * clamp01(roll)})`, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
          <div style={{fontFamily: T.display, fontSize: 300, color: T.white, opacity: 0.85}}>?</div>
        </div>
        <div style={{textAlign: 'center', fontFamily: T.text, fontWeight: 700, fontSize: 60, color: T.accent2, marginTop: 50, opacity: tw(t, W(0, 6), 0.3)}}>
          {'● '.repeat(1 + (Math.floor(roll * 6) % 3)).trim()}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Verse 1: the stat cards of a year together */
const Stats: React.FC<{t: number; ta: number}> = ({t, ta}) => {
  const rows: [string, string, string][] = [['Most played at', '2:14 AM', T.accent2], ['Your #1 song: Likely AI', '312 plays', T.white], ['You were in her top', '0.01%', T.accent2]];
  return (
    <AbsoluteFill style={{background: T.bg}}>
      <AppBar title="Your Year in Rotation" />
      {rows.map(([a, b, c], i) => {
        const k = tw(t, ta + i * 0.66, 0.35);
        return (
          <div key={i} style={{position: 'absolute', left: 70, right: 70, top: 260 + i * 300, height: 260, borderRadius: 48, background: i === 1 ? UI.violetGrad : UI.card, border: `2px solid ${UI.line}`,
            padding: '36px 48px', boxSizing: 'border-box', opacity: k, transform: `translateY(${(1 - k) * 80}px)`}}>
            <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 44, color: T.dim}}>{a}</div>
            <div style={{fontFamily: T.display, fontSize: 130, lineHeight: 1.1, color: c}}>{b}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

/** Her artist profile, shared by the label stamp and the hidden list */
const Profile: React.FC<{t: number; stamp: number; grey: number}> = ({t, stamp, grey}) => {
  const k = tw(t, stamp, 0.18, 0, 1, Easing.out(Easing.back(2)));
  const glitch = t >= stamp && t < stamp + 0.25 ? 1 - (t - stamp) / 0.25 : 0;
  return (
    <AbsoluteFill style={{background: T.bg}}>
      <Photo src="cu_profile" grey={grey} style={{position: 'absolute', left: 0, top: 0, width: 1080, height: 1150}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,.5) 0%, rgba(8,7,12,0) 18%, rgba(8,7,12,0) 42%, rgba(8,7,12,1) 60%)'}} />
      <AppBar title="Artist" />
      <div style={{position: 'absolute', left: 70, right: 70, top: 840}}>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 40, color: T.dim}}>Your Top Artist{t >= stamp ? '*' : ''}</div>
        <div style={{fontFamily: T.display, fontSize: 190, lineHeight: 1, color: T.white, textTransform: 'uppercase'}}>Claudia</div>
        <div style={{height: 78, marginTop: 18}}>{t >= stamp - 0.02 ? <LabelPill k={k} size={42} glitch={glitch} /> : null}</div>
        <div style={{fontFamily: T.text, fontWeight: 500, fontSize: 36, color: T.dim, marginTop: 14}}>{MINUTES.toLocaleString('en-US')} minutes with you this year</div>
      </div>
      {glitch ? <AbsoluteFill style={{background: `rgba(154,154,154,${0.35 * glitch})`, mixBlendMode: 'difference'}} /> : null}
    </AbsoluteFill>
  );
};

/** Chorus 1, gag 3: her tile slides out of "Made for You" and a drawer marked "Hidden artists (1)" shuts on her */
const Mixes: React.FC<{t: number}> = ({t}) => {
  const out = tw(t, W(10, 2) - 0.05, 0.45, 0, 1, Easing.in(Easing.cubic));   // "off"
  const close = tw(t, W(10, 4), 0.4);                                         // "mixes": the row closes up
  const drawer = Math.min(tw(t, W(10, 4) + 0.2, 0.35), 1 - tw(t, W(11, 0) - 0.05, 0.35, 0, 1, Easing.in(Easing.cubic)));
  const tiles: [string, string, string | null][] = [['Daily Mix 1', 'Claudia, and more', 'cu_stage'], ['Night Drive', 'for 2 a.m.', null], ['Focus Flow', 'ambient piano vol. 47', null], ['On Repeat', 'songs you love', null]];
  const g = grade(t);
  return (
    <AbsoluteFill style={{background: T.bg}}>
      <AppBar title="Home" />
      <div style={{position: 'absolute', left: 70, top: 470, fontFamily: T.display, fontSize: 110, color: T.white, textTransform: 'uppercase'}}>Made for you</div>
      {tiles.map(([name, sub, img], i) => {
        const mine = i === 0;
        const x = 70 + (i - (mine ? 0 : close)) * 470 + (mine ? -out * 1200 : 0);
        return (
          <div key={i} style={{position: 'absolute', left: x, top: 630, width: 430, opacity: mine ? 1 - out * 0.6 : 1}}>
            <div style={{width: 430, height: 430, borderRadius: 36, overflow: 'hidden', background: [UI.violetGrad, UI.limeGrad, '#2D3A55', '#55243F'][i]}}>
              {img ? <Photo src={img} grey={g} style={{width: 430, height: 430}} /> : <div style={{fontFamily: T.display, fontSize: 92, color: i === 1 ? T.bg : T.white, padding: 30, textTransform: 'uppercase', lineHeight: 0.95}}>{name}</div>}
            </div>
            <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 40, color: T.white, marginTop: 18}}>{name}</div>
            <div style={{fontFamily: T.text, fontWeight: 500, fontSize: 32, color: T.dim, marginTop: 4}}>{sub}</div>
          </div>
        );
      })}
      {/* the drawer: rises, takes her, shuts */}
      <div style={{position: 'absolute', left: 50, right: 50, top: -320 + drawer * 500, height: 280, borderRadius: 40, background: '#26242C', border: `3px solid ${UI.grey}`, opacity: clamp01(drawer * 2),
        padding: '30px 40px', boxSizing: 'border-box', overflow: 'hidden'}}>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 44, color: '#D0D0D0'}}>Hidden artists (1)</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 26, marginTop: 22}}>
          <Photo src="cu_profile" grey={1} style={{width: 120, height: 120, borderRadius: 60}} />
          <div><div style={{fontFamily: T.text, fontWeight: 700, fontSize: 42, color: '#BDBDBD'}}>Claudia</div><LabelPill size={26} /></div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Verse 2, gag 4: at 3:04 a.m. you reply "ban ai music 🙏" under a slop post; underneath, her song keeps playing */
const BanReply: React.FC<{t: number}> = ({t}) => {
  const typeAt = W(16, 1) - 0.05;
  const msg = 'ban ai music 🙏';
  const sent = W(16, 6) - 0.1;                                     // "underneath": the reply posts
  const likes = Math.round(interpolate(t, [sent + 0.3, L(16).e + 2.5], [0, 2140], {...ease, easing: Easing.in(Easing.quad)}));
  const progress = interpolate(t, [L(16).s - 1, L(17).s + 1], [0.32, 0.47], ease);
  return (
    <AbsoluteFill style={{background: T.bg}}>
      <AppBar title="3:04 AM" />
      {/* the post */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 220, borderRadius: 40, background: UI.card, border: `2px solid ${UI.line}`, padding: 34, boxSizing: 'border-box'}}>
        <div style={{display: 'flex', gap: 18, alignItems: 'center', fontFamily: T.text, fontWeight: 700, fontSize: 36, color: T.white}}>
          <div style={{width: 64, height: 64, borderRadius: 32, background: UI.limeGrad}} />@new.artist.drop<span style={{color: T.dim, fontWeight: 500}}> · 2h</span>
        </div>
        <Img src={staticFile('inserts/ins_bio.jpg')} style={{width: '100%', height: 430, objectFit: 'cover', borderRadius: 24, marginTop: 22}} />
        <div style={{fontFamily: T.text, fontWeight: 500, fontSize: 34, color: T.white, marginTop: 18}}>new single out now, definitely a real person</div>
      </div>
      {/* your reply, composing */}
      <div style={{position: 'absolute', left: 120, right: 60, top: 940, borderRadius: 32, background: t >= sent ? '#1F1B2B' : 'transparent', border: `3px solid ${t >= sent ? UI.line : T.accent}`, padding: '24px 30px', boxSizing: 'border-box', opacity: tw(t, typeAt - 0.3, 0.2)}}>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 32, color: T.dim}}>{t >= sent ? '@you · 3:04 AM' : 'Replying as @you'}</div>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 56, color: T.white, marginTop: 8, minHeight: 70}}>
          {typed(msg, t, typeAt, 11)}{t < sent && Math.floor(t * 3) % 2 === 0 ? '|' : ''}
        </div>
        {t >= sent ? <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 36, color: T.accent2, marginTop: 6}}>♥ {fmt(likes)}</div> : null}
      </div>
      {/* the now-playing bar, still playing her */}
      <div style={{position: 'absolute', left: 40, right: 40, bottom: 160, height: 150, borderRadius: 30, background: '#2A2140', display: 'flex', alignItems: 'center', gap: 26, padding: '0 30px', boxSizing: 'border-box', overflow: 'hidden'}}>
        <Photo src="cu_stage" grey={grade(t)} style={{width: 100, height: 100, borderRadius: 16}} />
        <div style={{flex: 1}}>
          <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 40, color: T.white}}>Likely AI</div>
          <div style={{fontFamily: T.text, fontWeight: 500, fontSize: 30, color: T.dim}}>Claudia</div>
        </div>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 56, color: T.white}}>❚❚</div>
        <div style={{position: 'absolute', left: 0, bottom: 0, height: 8, width: `${progress * 100}%`, background: T.accent}} />
      </div>
    </AbsoluteFill>
  );
};

/** Chorus 3, the turn: you type her name into search; her row comes up grey; you press play; the minutes tick over */
const Search: React.FC<{t: number}> = ({t}) => {
  const typeAt = W(32, 0) - 0.05;
  const q = typed('claudia', t, typeAt, 7);
  const found = tw(t, W(32, 4) - 0.05, 0.3);                     // "search,": the result appears
  const press = PLAY_AT;
  const ring = t >= press - 0.4 && t < press + 0.6 ? clamp01((t - (press - 0.4)) / 1) : 0;
  const colour = 1 - grade(t) / 0.9;
  const mins = t >= press + 0.4 ? MINUTES + 1 : MINUTES;
  const tick = tw(t, press + 0.4, 0.35, 0, 1, Easing.out(Easing.back(2)));
  return (
    <AbsoluteFill style={{background: T.bg}}>
      <AppBar title="Search" />
      <div style={{position: 'absolute', left: 60, right: 60, top: 260, height: 130, borderRadius: 65, background: '#F2F0F7', display: 'flex', alignItems: 'center', padding: '0 46px', boxSizing: 'border-box', gap: 26}}>
        <div style={{width: 46, height: 46, borderRadius: 23, border: `7px solid ${T.bg}`, boxSizing: 'border-box'}} />
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 60, color: T.bg}}>{q || <span style={{color: '#8A8794'}}>Artists, songs, moods</span>}{q && t < W(32, 4) && Math.floor(t * 3) % 2 === 0 ? '|' : ''}</div>
      </div>
      <div style={{position: 'absolute', left: 60, right: 60, top: 470, opacity: found, transform: `translateY(${(1 - found) * 40}px)`}}>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 40, color: T.dim, marginBottom: 24}}>Top result</div>
        <div style={{borderRadius: 40, background: colour > 0.5 ? '#2A2140' : '#222126', border: `3px solid ${colour > 0.5 ? T.accent : UI.grey}`, padding: 36, boxSizing: 'border-box', display: 'flex', alignItems: 'center', gap: 34}}>
          <Photo src="cu_profile" grey={1 - colour} style={{width: 220, height: 220, borderRadius: 110}} />
          <div style={{flex: 1}}>
            <div style={{fontFamily: T.display, fontSize: 104, color: T.white, textTransform: 'uppercase', lineHeight: 1}}>Claudia</div>
            <div style={{marginTop: 14}}><LabelPill size={30} /></div>
          </div>
          <div style={{position: 'relative', width: 150, height: 150}}>
            <div style={{position: 'absolute', inset: 0, borderRadius: 75, background: colour > 0.5 ? T.accent : '#5A5A60', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, color: T.white, transform: `scale(${1 - 0.12 * Math.sin(ring * Math.PI)})`}}>▶</div>
            {ring ? <div style={{position: 'absolute', inset: -ring * 70, borderRadius: 200, border: `6px solid rgba(255,255,255,${1 - ring})`}} /> : null}
          </div>
        </div>
      </div>
      {/* the minutes card */}
      <div style={{position: 'absolute', left: 60, right: 60, top: 860, borderRadius: 40, background: colour > 0.5 ? UI.violetGrad : UI.card, padding: '34px 44px', boxSizing: 'border-box', opacity: tw(t, W(33, 0) - 0.2, 0.3)}}>
        <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 42, color: T.dim}}>Minutes with Claudia</div>
        <div style={{fontFamily: T.display, fontSize: 170, lineHeight: 1.05, color: colour > 0.5 ? T.accent2 : T.white, transform: `scale(${1 + 0.1 * (1 - tick) * (t >= press + 0.4 ? 1 : 0)})`, transformOrigin: 'left center'}}>{mins.toLocaleString('en-US')}</div>
      </div>
    </AbsoluteFill>
  );
};

/** Outro: the full now-playing screen, on repeat, label and all */
const NowPlaying: React.FC<{t: number; ta: number; tb: number}> = ({t, ta, tb}) => {
  const p = interpolate(t, [ta, tb], [0.04, 0.2], ease);
  const fmtT = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
  return (
    <AbsoluteFill style={{background: 'linear-gradient(180deg, #2B1D63 0%, #08070C 70%)'}}>
      <AppBar title="Now playing" />
      <Photo src="cu_profile" style={{position: 'absolute', left: 90, top: 270, width: 900, height: 900, borderRadius: 40}} />
      <div style={{position: 'absolute', left: 90, right: 90, top: 1210}}>
        <div style={{fontFamily: T.display, fontSize: 120, color: T.white, textTransform: 'uppercase', lineHeight: 1}}>Likely AI</div>
        <div style={{display: 'flex', alignItems: 'center', gap: 22, marginTop: 12}}>
          <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 46, color: T.dim}}>Claudia</div><LabelPill size={28} />
        </div>
        <div style={{height: 10, borderRadius: 5, background: 'rgba(255,255,255,.2)', marginTop: 50}}><div style={{width: `${p * 100}%`, height: '100%', borderRadius: 5, background: T.white}} /></div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontFamily: T.text, fontWeight: 500, fontSize: 30, color: T.dim, marginTop: 12}}><span>{fmtT(p * 208)}</span><span>3:28</span></div>
        <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily: T.text, fontWeight: 700, fontSize: 60, color: T.white, marginTop: 30, padding: '0 40px'}}>
          <span style={{color: T.dim}}>⤨</span><span>⏮</span><span style={{fontSize: 90}}>❚❚</span><span>⏭</span>
          <span style={{color: T.accent2, position: 'relative'}}>↻<span style={{position: 'absolute', right: -14, top: -6, fontSize: 26}}>1</span></span>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const Custom: React.FC<{sh: Shot; t: number; f: number; fa: number; fb: number; poster?: boolean}> = ({sh, t: t0, poster}) => {
  const t = poster ? bar(sh.a) + (bar(sh.b) - bar(sh.a)) * 0.8 : t0;
  if (sh.id === 'recap_reveal') return <RecapReveal t={t} />;
  if (sh.id === 'stats') return <Stats t={t} ta={bar(sh.a)} />;
  if (sh.id === 'label_stamp') return <Profile t={t} stamp={LABEL_AT} grey={interpolate(t, [W(6, 3), W(6, 5) + 0.4], [0, 1], ease)} />;
  if (sh.id === 'hidden_list') return <Profile t={t} stamp={W(18, 2) - 0.05} grey={1} />;
  if (sh.id === 'mixes') return <Mixes t={t} />;
  if (sh.id === 'ban_reply') return <BanReply t={t} />;
  if (sh.id === 'search') return <Search t={t} />;
  if (sh.id === 'now_playing') return <NowPlaying t={t} ta={bar(sh.a)} tb={bar(sh.b)} />;
  return null;
};

/** On every footage shot: the grade, her name with the label (once it exists), and the caption */
export const ShotOverlay: React.FC<{sh: Shot; i: number; t: number; compact?: boolean}> = ({sh, t, compact}) => {
  if (sh.kind === 'custom') return null;
  const g = sh.kind === 'insert' ? 0 : grade(t);
  const hers = sh.user === HOST;
  return (
    <>
      {g > 0.01 ? <AbsoluteFill style={{backdropFilter: `grayscale(${g}) contrast(${1 + 0.06 * g})`, WebkitBackdropFilter: `grayscale(${g})`, pointerEvents: 'none'}} /> : null}
      {sh.overlay === false || (!sh.user && !sh.cap) ? null : (
        <>
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(8,7,12,.4) 0%, rgba(8,7,12,0) 16%, rgba(8,7,12,0) 62%, rgba(8,7,12,.8) 100%)', pointerEvents: 'none'}} />
          <div style={{position: 'absolute', left: 44, right: 120, bottom: 150, opacity: compact ? 0 : 1}}>
            <div style={{display: 'flex', alignItems: 'center', gap: 18}}>
              {sh.user ? <div style={{fontFamily: T.text, fontWeight: 700, fontSize: 42, color: T.white, textShadow: T.shadow}}>{hers ? 'Claudia' : sh.user}</div> : null}
              {hers && t >= LABEL_AT ? <LabelPill size={26} /> : null}
            </div>
            {sh.cap ? <div style={{fontFamily: T.text, fontWeight: 500, fontSize: 36, color: T.white, textShadow: T.shadow, marginTop: 8, whiteSpace: 'nowrap', overflow: 'hidden'}}>{sh.cap}</div> : null}
          </div>
        </>
      )}
    </>
  );
};

/** Fixed over the frame: confetti and the "#1" banner when the reveal cuts to her */
export const Overlay: React.FC<{t: number; f: number}> = ({t}) => {
  const a = bar(5.5);
  if (t < a - 0.1 || t > a + 2.6) return null;
  const k = inOut(t, a, a + 2.2);
  return (
    <AbsoluteFill style={{pointerEvents: 'none'}}>
      {Array.from({length: 70}).map((_, i) => {
        const dt = t - a, vx = (random(`cx${i}`) - 0.5) * 1400, vy = -900 - random(`cy${i}`) * 900;
        const x = 540 + vx * dt * 1.3, y = 150 + vy * 0.5 * dt + 900 * dt * dt;
        return <div key={i} style={{position: 'absolute', left: x, top: y, width: 18, height: 34, borderRadius: 4, background: [T.accent, T.accent2, '#FFFFFF'][i % 3],
          transform: `rotate(${random(`cr${i}`) * 360 + dt * 500}deg)`, opacity: (1 - clamp01((dt - 1.8) / 0.6)) * (1 - clamp01((y - 330) / 120))}} />;
      })}
      <div style={{position: 'absolute', left: 0, right: 0, top: 70, display: 'flex', justifyContent: 'center', opacity: k, transform: `scale(${0.7 + 0.3 * tw(t, a, 0.25, 0, 1, Easing.out(Easing.back(2.5)))})`}}>
        <div style={{background: T.accent, borderRadius: 60, padding: '16px 48px', fontFamily: T.display, fontSize: 84, color: T.white, textTransform: 'uppercase'}}>#1 Top Artist</div>
      </div>
    </AbsoluteFill>
  );
};

/** 16:9: the thirds and the wall draw no ShotOverlay, so the grade is laid over the whole picture there (not over custom scenes) */
export const WideOverlay: React.FC<{t: number; f: number; mode: string}> = ({t, mode}) => {
  if (mode !== 'thirds' && mode !== 'wall') return null;
  const cur = SHOTS.find((sh) => t >= bar(sh.a) && t < bar(sh.b));
  const g = cur && cur.kind !== 'custom' ? grade(t) : 0;
  return g > 0.01 ? <AbsoluteFill style={{backdropFilter: `grayscale(${g}) contrast(${1 + 0.06 * g})`, pointerEvents: 'none'}} /> : null;
};

/** The replies: suspicion in chorus 2; in chorus 3 they turn after "Pressed play" */
const HATE = ['is this AI??', 'ban ai music', 'unfollowed', 'she isn’t even real', 'report it', 'fake artist 🙄', 'label it!!', 'who made this', 'unsubscribed', 'not a real voice'];
const LOVE = ['ok still a banger', 'played it again', 'same song tho', 'back on repeat 💜', 'didn’t skip', 'label or not 🎧', 'my #1 again', 'added to liked', 'this goes hard', 'cancel the ban', 'one more time'];
export const Storms: React.FC<{t: number; w?: number; y0?: number; lanes?: number}> = ({t, w, y0, lanes}) => {
  const [c2a, c2b] = section('ch2');
  const [c3a, c3b] = section('ch3');
  return (
    <>
      <Storm t={t} a={c2a + 6} b={c2b - 1} n={26} seed="h" w={w} y0={y0} lanes={lanes} texts={HATE} />
      <Storm t={t} a={c3a + 1} b={bar(86.25) - 2.6} n={12} seed="l" w={w} y0={y0} lanes={lanes} texts={HATE} />
      <Storm t={t} a={bar(89.5) - 0.4} b={c3b - 1} n={16} seed="v" w={w} y0={y0} lanes={lanes} texts={LOVE} />
    </>
  );
};
