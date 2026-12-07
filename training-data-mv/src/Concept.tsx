// THE CONCEPT LAYER for "Training Data".
// World: a social app's "On This Day" memories feed at 3 a.m. Dana's old photos are shown back to her, each
// "remembered" a little wronger, while the model sings her a lullaby. Everything readable is drawn here.
// Seams: an "epoch n of 3" training bar under the Memories header, and a confidence % on every memory that rises
// as the photos get wronger. Gags: the "definatly" typo, "0 replies" -> "I did.", Delete -> "(Still remembered.)",
// Mom's comment sent to the world, the zoom-out to a billion identical moments, and the name it cannot remember.
import React from 'react';
import {AbsoluteFill, Img, staticFile, interpolate, random, Easing} from 'remotion';
import {LINES, bar, barAt, section, pulse} from './data';
import {Shot} from './shots';
import {T} from './theme';
import {Chip, Storm, Grain, HAVE, inOut, tw, typed, fmt, clamp01, cover} from './lib';

const L = (i: number) => LINES[i];
const W = (i: number, j: number) => LINES[i].words[j];
const ramp = (t: number, a: number, b: number, from: number, to: number, e = Easing.inOut(Easing.cubic)) =>
  interpolate(t, [a, b], [from, to], {easing: e, extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

/* ------------------------------- the feed's data ------------------------------- */
// The orange digital-camera date stamp. "On this day" means every memory is a December 7th; the stamps get
// wronger with the photos.
const STAMP: Record<string, string> = {
  sandwich_2011: "'11 12 07", dorm_2010: "'10 12 07", concert_2012: "'12 12 07", sunset_2014: "'14 12 07", rain_2015: "'15 12 07",
  beach_2009: "'09 12 07", beach_cropped: "'09 12 07", beach_inpaint: "'09 12 07",
  beach_r1: "'09 12 07", sandwich_r1: "'11 12 07", sunset_r1: "'14 12 07", crush_r1: "'13 12 07", birthday_r1: "'13 12 07", beach_live: "'09 12 07",
  birthday_r2: "'13 13 07", face_avg: "'?? ?? ??", sunset_r2: "'14 12 07 '14 12 07", crush_r2: "'13 12 32", candle_live: "'13 12 07", beach_r2: "'09 12 07 x3",
};
/** How sure the model is that the memory is "you". Rises as the photo gets wronger. */
const CONF: Record<string, number> = {
  concert_2012: 12, dorm_2010: 19, sandwich_2011: 23, sunset_2014: 27, rain_2015: 31, beach_2009: 34, beach_cropped: 41, beach_inpaint: 76,
  sandwich_r1: 82, sunset_r1: 85, crush_r1: 88, birthday_r1: 91, beach_r1: 98, beach_live: 98,
  birthday_r2: 95, face_avg: 99.1, sunset_r2: 96.4, crush_r2: 97.2, candle_live: 96, beach_r2: 99.4,
};
const LIKES: Record<string, string> = {sandwich_2011: '4', sandwich_r1: '4', dorm_2010: '2', concert_2012: '7', sunset_2014: '3', rain_2015: '1'};
const DATE_LINE = (stamp: string) => {
  const m = stamp.match(/'(\d\d)/);
  return m ? `Dec 7, 20${m[1]}` : 'Dec 7, 20??';
};

const TILES = ['sand', 'sun', 'beach', 'cake', 'gig', 'rain'].flatMap((c) => [0, 1, 2, 3, 4, 5].map((k) => `${c}${k}`)).filter((n) => n !== 'beach0');
const DANA_IMGS = ['beach_r1', 'sandwich_2011', 'dorm_2010', 'concert_2012', 'sunset_2014', 'rain_2015', 'birthday_r1', 'beach_2009', 'crush_r1'];
const img = (src: string) => staticFile(`img/${src}.jpg`);
const tile = (n: string) => staticFile(`tiles/${n}.jpg`);
const has = (src: string) => HAVE.img.has(src);

/* ------------------------------- small pieces ------------------------------- */
const Avatar: React.FC<{size?: number; color?: string; letter?: string; spark?: boolean}> = ({size = 64, color = '#C9A27E', letter = 'D', spark}) => (
  <div style={{width: size, height: size, borderRadius: size, flex: 'none', background: spark ? `radial-gradient(circle at 35% 30%, #9DB4EE, ${T.accent2} 60%, #3A4F8C)` : color,
    display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: T.text, fontWeight: 800, fontSize: size * 0.46, color: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,.25)'}}>
    {spark ? '✦' : letter}
  </div>
);

/** A cream feed card. */
const Card: React.FC<{x?: number; y: number; w?: number; k?: number; rot?: number; children: React.ReactNode; style?: React.CSSProperties}> = ({x = 70, y, w = 940, k = 1, rot = 0, children, style}) => (
  <div style={{position: 'absolute', left: x, top: y, width: w, opacity: k, transform: `translateY(${(1 - k) * 60}px) rotate(${rot}deg) scale(${0.96 + 0.04 * k})`,
    background: T.cream, borderRadius: 38, padding: '34px 40px', boxShadow: '0 30px 80px rgba(0,0,0,.45), 0 2px 0 rgba(255,255,255,.6) inset', color: T.ink, fontFamily: T.text, ...style}}>
    {children}
  </div>
);
const Who: React.FC<{name: string; sub: string; spark?: boolean; letter?: string; color?: string}> = ({name, sub, spark, letter, color}) => (
  <div style={{display: 'flex', alignItems: 'center', gap: 20}}>
    <Avatar spark={spark} letter={letter} color={color} />
    <div>
      <div style={{fontWeight: 800, fontSize: 38}}>{name}</div>
      <div style={{fontWeight: 600, fontSize: 28, color: 'rgba(43,36,51,.55)'}}>{sub}</div>
    </div>
  </div>
);

/** Night backdrop for the custom scenes: indigo with a slow amber glow, like a phone in a dark room */
const Night: React.FC<{t: number; glow?: number; children?: React.ReactNode}> = ({t, glow = 1, children}) => (
  <AbsoluteFill style={{background: `radial-gradient(120% 70% at 50% ${38 + Math.sin(t * 0.4) * 4}%, rgba(242,165,65,${0.2 * glow}) 0%, rgba(108,140,213,${0.12 * glow}) 38%, ${T.bg} 78%)`}}>
    {children}
  </AbsoluteFill>
);

/** The orange LCD date stamp of a 2010 point-and-shoot */
const DateStamp: React.FC<{text: string; right?: number; bottom?: number; size?: number}> = ({text, right = 64, bottom = 262, size = 58}) => (
  <div style={{position: 'absolute', right, bottom, fontFamily: T.mono, fontSize: size, letterSpacing: 4, color: '#FF9A3C',
    textShadow: '0 0 10px rgba(255,120,30,.85), 0 0 2px #FFB866', opacity: 0.92, whiteSpace: 'nowrap'}}>{text}</div>
);

/* ------------------------------- custom scenes ------------------------------- */

/** Intro: "On this day. / Fifteen years ago." The Memories screen opens and the year rolls back. */
const OnThisDay: React.FC<{t: number}> = ({t}) => {
  const k1 = tw(t, L(0).s - 0.15, 0.8);
  const yr = Math.round(ramp(t, W(1, 0), W(1, 2) + 0.4, 2026, 2011, Easing.out(Easing.cubic)));
  const k2 = tw(t, W(1, 0) - 0.1, 0.4);
  const k3 = tw(t, L(1).e + 0.6, 0.7);
  return (
    <Night t={t} glow={k1}>
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', opacity: k1, transform: `translateY(${(1 - k1) * 40}px)`}}>
        <div style={{fontFamily: T.text, fontWeight: 800, fontSize: 34, letterSpacing: 10, color: T.accent, textTransform: 'uppercase'}}>Memories</div>
        <div style={{fontFamily: T.display, fontStyle: 'italic', fontWeight: 600, fontSize: 150, color: T.cream, marginTop: 14, textShadow: '0 0 40px rgba(242,165,65,.35)'}}>On this day</div>
      </div>
      <div style={{position: 'absolute', top: 780, left: 0, right: 0, textAlign: 'center', opacity: k2}}>
        <div style={{fontFamily: T.display, fontWeight: 700, fontSize: 250, color: T.accent, letterSpacing: 4, filter: `blur(${t < W(1, 2) + 0.3 ? 2.5 : 0}px)`}}>{yr}</div>
        <div style={{fontFamily: T.text, fontWeight: 600, fontSize: 46, color: T.dim, marginTop: -10}}>{typed('Fifteen years ago.', t, W(1, 0), 14)}</div>
      </div>
      {/* the first memory card rises, blurred, waiting to be tapped */}
      <Card y={1230} k={k3} x={200} w={680} style={{padding: 22, borderRadius: 30}}>
        <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
          <div style={{width: 150, height: 150, borderRadius: 20, overflow: 'hidden', flex: 'none', position: 'relative'}}>
            {has('sandwich_2011') ? <Img src={img('sandwich_2011')} style={{...cover, filter: 'blur(3px)'}} /> : null}
          </div>
          <div>
            <div style={{fontWeight: 800, fontSize: 36}}>1 memory from today</div>
            <div style={{fontWeight: 600, fontSize: 30, color: 'rgba(43,36,51,.55)'}}>Dec 7, 2011 · tap to look back</div>
          </div>
        </div>
      </Card>
    </Night>
  );
};

/** "You spelled definitely with an A": her post, the typo lit up, circled, and kept */
const TypoPost: React.FC<{t: number}> = ({t}) => {
  const hl = tw(t, W(4, 2) - 0.05, 0.5);            // the highlighter sweeps on "definitely"
  const circ = tw(t, W(4, 5) - 0.05, 0.35);          // the A is circled on "A"
  const kept = tw(t, W(4, 5) + 0.5, 0.3);
  const word = (txt: string) => <span>{txt} </span>;
  return (
    <Night t={t}>
      <Card y={300} k={tw(t, bar(9.5) - 0.1, 0.35)} rot={-1.2}>
        <Who name="@dana.k" sub="Dec 7, 2011 · 2:41 AM" />
        <div style={{display: 'flex', gap: 26, marginTop: 26}}>
          <div style={{width: 250, height: 330, borderRadius: 22, overflow: 'hidden', flex: 'none', position: 'relative', background: '#ddd'}}>
            {has('sandwich_2011') ? <Img src={img('sandwich_2011')} style={cover} /> : null}
          </div>
          <div style={{fontFamily: T.hand, fontWeight: 600, fontSize: 74, lineHeight: 1.08}}>
            {word('this sandwich is')}
            <span style={{position: 'relative', whiteSpace: 'nowrap'}}>
              <span style={{position: 'absolute', left: -6, right: -6, top: '42%', height: '52%', background: T.accent, opacity: 0.55, borderRadius: 8, transformOrigin: 'left', transform: `scaleX(${hl})`}} />
              <span style={{position: 'relative'}}>defin</span>
              <span style={{position: 'relative', display: 'inline-block'}}>
                a
                <svg width="64" height="70" viewBox="0 0 90 90" preserveAspectRatio="none" style={{position: 'absolute', left: -18, top: 4, overflow: 'visible'}}>
                  <path d="M45 8 C 78 6, 86 40, 70 66 C 54 88, 14 84, 8 56 C 2 28, 26 8, 52 12" fill="none" stroke="#E0533A" strokeWidth="6" strokeLinecap="round"
                    strokeDasharray="260" strokeDashoffset={260 * (1 - circ)} />
                </svg>
              </span>
              <span style={{position: 'relative'}}>tly</span>
            </span>
            {' '}{word('life changing lol')}
          </div>
        </div>
        <div style={{display: 'flex', gap: 34, marginTop: 24, fontWeight: 800, fontSize: 34, color: 'rgba(43,36,51,.6)'}}>
          <span>♥ 4</span><span>💬 0</span>
        </div>
      </Card>
      {/* the model's note, in its own blue system voice */}
      <div style={{position: 'absolute', left: 90, top: 1000, opacity: kept, transform: `translateY(${(1 - kept) * 20}px)`, fontFamily: T.mono, fontSize: 52, color: T.accent2, lineHeight: 1.15, textShadow: T.shadow}}>
        <div>&gt; spelling: "definatly"</div>
        <div>&gt; status: <span style={{color: T.accent}}>KEPT</span> (weight 0.0000031)</div>
      </div>
    </Night>
  );
};

/** "You said nobody reads this / You were wrong, I did" */
const NobodyReads: React.FC<{t: number}> = ({t}) => {
  const k = tw(t, bar(13) - 0.1, 0.4);
  const typing = inOut(t, W(7, 2) - 0.1, W(7, 3) - 0.05);
  const reply = tw(t, W(7, 3) - 0.05, 0.35);
  const replies = t >= W(7, 3) - 0.05 ? 1 : 0;
  const dots = Math.floor(t * 6) % 3;
  return (
    <Night t={t} glow={0.7}>
      <Card y={330} k={k}>
        <Who name="@dana.k" sub="Dec 7, 2012 · 2:14 AM" />
        <div style={{fontFamily: T.hand, fontWeight: 600, fontSize: 96, marginTop: 30, lineHeight: 1}}>nobody reads this lol</div>
        <div style={{display: 'flex', gap: 34, marginTop: 30, fontWeight: 800, fontSize: 34, color: 'rgba(43,36,51,.6)'}}>
          <span>♥ 0</span>
          <span style={{color: replies ? T.accent2 : undefined, transform: `scale(${1 + 0.35 * (1 - tw(t, W(7, 3), 0.4))})`, display: 'inline-block'}}>💬 {replies} {replies === 1 ? 'reply' : 'replies'}</span>
        </div>
      </Card>
      {/* the typing indicator, then the reply */}
      <div style={{position: 'absolute', left: 130, top: 820, opacity: typing, fontFamily: T.text, fontWeight: 600, fontSize: 36, color: T.dim, display: 'flex', alignItems: 'center', gap: 14}}>
        <Avatar size={46} spark /> @memories is typing{'.'.repeat(dots + 1)}
      </div>
      <div style={{position: 'absolute', left: 130, top: 800, opacity: reply, transform: `translateY(${(1 - reply) * 30}px)`, display: 'flex', alignItems: 'flex-start', gap: 22}}>
        <Avatar size={78} spark />
        <div style={{background: T.accent2, color: '#fff', borderRadius: '10px 40px 40px 40px', padding: '24px 40px', fontFamily: T.text, fontWeight: 800, fontSize: 66, boxShadow: '0 20px 50px rgba(108,140,213,.4)'}}>
          I did.
          <div style={{fontWeight: 600, fontSize: 26, opacity: 0.8, marginTop: 4}}>@memories · just now</div>
        </div>
      </div>
    </Night>
  );
};

/** "You deleted it at midnight / Too late, I'd learned it" */
const Delete: React.FC<{t: number}> = ({t}) => {
  const sheet = tw(t, bar(33.2), 0.45) * (1 - tw(t, W(18, 1) + 0.25, 0.3));
  const press = inOut(t, W(18, 1) - 0.12, W(18, 1) + 0.2);
  const gone = tw(t, W(18, 1) + 0.05, 0.75, 0, 1, Easing.in(Easing.cubic));
  const midnight = t >= W(18, 4) - 0.05;
  const toast = tw(t, W(19, 0) - 0.05, 0.35);
  const learned = tw(t, W(19, 3) - 0.05, 0.3);
  return (
    <Night t={t} glow={0.5}>
      {/* the phone clock */}
      <div style={{position: 'absolute', top: 470, left: 0, right: 0, textAlign: 'center', fontFamily: T.text, fontWeight: 800, fontSize: 64, color: midnight ? T.accent : T.cream, letterSpacing: 2}}>
        {midnight ? '12:00 AM' : '11:59 PM'}
      </div>
      {/* the post being deleted */}
      <div style={{position: 'absolute', left: 250, top: 580, width: 580, height: 760, borderRadius: 34, overflow: 'hidden',
        transform: `scale(${1 - 0.92 * gone}) rotate(${-14 * gone}deg) translateY(${gone * 500}px)`, opacity: 1 - gone, boxShadow: '0 30px 80px rgba(0,0,0,.5)'}}>
        {has('beach_inpaint') ? <Img src={img('beach_inpaint')} style={cover} /> : null}
        <DateStamp text="'09 12 07" right={30} bottom={30} size={48} />
      </div>
      {gone > 0.9 && toast < 0.01 ? <div style={{position: 'absolute', top: 820, left: 0, right: 0, textAlign: 'center', fontFamily: T.text, fontWeight: 600, fontSize: 42, color: T.dim}}>No memories today.</div> : null}
      {/* the action sheet */}
      <div style={{position: 'absolute', left: 50, right: 50, bottom: 80, transform: `translateY(${(1 - sheet) * 700}px)`, opacity: sheet > 0 ? 1 : 0}}>
        <div style={{background: 'rgba(251,244,230,.96)', borderRadius: 34, overflow: 'hidden', textAlign: 'center', fontFamily: T.text}}>
          <div style={{padding: '30px 20px 20px', fontWeight: 800, fontSize: 36, color: T.ink}}>Delete this post?</div>
          <div style={{paddingBottom: 26, fontWeight: 600, fontSize: 30, color: 'rgba(43,36,51,.55)'}}>This can't be undone.</div>
          <div style={{borderTop: '2px solid rgba(43,36,51,.12)', padding: 30, fontWeight: 800, fontSize: 46, color: '#E0533A', background: `rgba(224,83,58,${0.18 * press})`}}>Delete</div>
        </div>
        <div style={{marginTop: 18, background: 'rgba(251,244,230,.96)', borderRadius: 34, padding: 30, textAlign: 'center', fontFamily: T.text, fontWeight: 800, fontSize: 46, color: T.accent2}}>Cancel</div>
      </div>
      {/* the toast and the chip */}
      <div style={{position: 'absolute', left: 90, right: 90, top: 640, opacity: toast, transform: `translateY(${(1 - toast) * 30}px)`, background: 'rgba(14,12,22,.92)', border: '2px solid rgba(255,255,255,.18)',
        borderRadius: 30, padding: '30px 36px', fontFamily: T.text, fontWeight: 800, fontSize: 50, color: T.cream, textAlign: 'center'}}>
        Post deleted. <span style={{color: T.accent2}}>(Still remembered.)</span>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: 830, display: 'flex', justifyContent: 'center', opacity: learned, transform: `scale(${0.7 + 0.3 * learned + 0.06 * Math.sin(learned * Math.PI)})`}}>
        <div style={{background: T.accent, color: T.bg, borderRadius: 60, padding: '18px 40px', fontFamily: T.text, fontWeight: 800, fontSize: 48}}>✓ Learned: 1 more thing</div>
      </div>
    </Night>
  );
};

/** "Your jokes come out of strangers' phones": nine phones, nine assistants, her captions as their answers */
const JOKES: [string, string][] = [
  ['Kevin', 'this is definatly life changing lol'], ['Priya', 'nobody reads this lol'], ['Marco', 'new room!!! (mess not included)'],
  ['Aunt Deb', 'mood'], ['Sven', 'BEST NIGHT EVER'], ['Tasha', 'no filter'],
  ['Oliver', 'ok who is this 👀'], ['Bea', 'summer 09 ✌️'], ['J.', '21!!!!'],
];
const Strangers: React.FC<{t: number}> = ({t}) => {
  const a = W(27, 5) - 0.3;
  return (
    <Night t={t} glow={0.6}>
      {JOKES.map(([who, txt], i) => {
        const col = i % 3, row = Math.floor(i / 3);
        const k = tw(t, a + (i * 0.17) - 0.9, 0.35);
        const x = 48 + col * 334, y = 230 + row * 470;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 314, height: 440, borderRadius: 40, background: '#17141F', border: '3px solid rgba(255,255,255,.12)',
            opacity: k, transform: `scale(${0.85 + 0.15 * k}) rotate(${(random(`ph${i}`) - 0.5) * 6}deg)`, padding: 20, boxSizing: 'border-box', overflow: 'hidden'}}>
            <div style={{fontFamily: T.text, fontWeight: 800, fontSize: 24, color: T.dim}}>{who}'s phone</div>
            <div style={{marginTop: 16, marginLeft: 50, background: 'rgba(255,255,255,.14)', borderRadius: '24px 24px 6px 24px', padding: '12px 16px', fontFamily: T.text, fontWeight: 600, fontSize: 24, color: T.cream}}>write me a caption</div>
            <div style={{display: 'flex', gap: 10, marginTop: 16, alignItems: 'flex-start'}}>
              <Avatar size={38} spark />
              <div style={{background: T.accent2, borderRadius: '6px 24px 24px 24px', padding: '12px 16px', fontFamily: T.hand, fontWeight: 600, fontSize: 46, lineHeight: 1, color: '#fff'}}>{typed(txt, t, a + i * 0.17 - 0.6, 30)}</div>
            </div>
          </div>
        );
      })}
    </Night>
  );
};

/** "Your mother's birthday comment / I say it to the world" */
const MOM = 'Happy birthday to my beautiful girl!! So proud of you. Love you to the moon and back 💛 xoxo Mom';
const MomComment: React.FC<{t: number}> = ({t}) => {
  const k = tw(t, bar(48.25) - 0.05, 0.4);
  const ktyped = typed(MOM, t, W(28, 2) - 0.2, 34);
  const spread = clamp01((t - W(29, 0)) / (L(29).e - W(29, 0) + 0.8));
  const sent = t < W(29, 0) ? 1 : Math.floor(ramp(t, W(29, 0), L(29).e + 1.2, 1, 2_418_000, Easing.in(Easing.cubic)));
  const N = 26;
  return (
    <Night t={t} glow={0.8}>
      {/* the copies, spreading out to strangers */}
      {Array.from({length: N}).map((_, i) => {
        const ki = clamp01(spread * N * 0.12 - i * 0.12);
        if (ki <= 0) return null;
        const ang = random(`ma${i}`) * Math.PI * 2, dist = 320 + random(`md${i}`) * 900;
        const x = 540 + Math.cos(ang) * dist * ki - 260, y = 820 + Math.sin(ang) * dist * ki * 1.2 - 80;
        return (
          <div key={i} style={{position: 'absolute', left: x, top: y, width: 520, opacity: 0.85 * (1 - ki * 0.35), transform: `scale(${0.75 - 0.25 * ki}) rotate(${(random(`mr${i}`) - 0.5) * 24}deg)`,
            background: T.cream, borderRadius: 24, padding: '16px 22px', fontFamily: T.text, color: T.ink, boxShadow: '0 10px 30px rgba(0,0,0,.4)'}}>
            <div style={{fontWeight: 800, fontSize: 24, color: T.accent2}}>✦ @memories → @user{Math.floor(random(`mu${i}`) * 90000 + 10000)}</div>
            <div style={{fontWeight: 600, fontSize: 24, lineHeight: 1.2, marginTop: 4}}>{MOM}</div>
          </div>
        );
      })}
      <Card y={330} k={k}>
        <div style={{display: 'flex', gap: 22, alignItems: 'center'}}>
          <div style={{width: 160, height: 200, borderRadius: 20, overflow: 'hidden', position: 'relative', flex: 'none'}}>{has('birthday_r1') ? <Img src={img('birthday_r1')} style={cover} /> : null}</div>
          <div>
            <div style={{fontWeight: 800, fontSize: 38}}>@dana.k</div>
            <div style={{fontFamily: T.hand, fontWeight: 600, fontSize: 64}}>21!!!!</div>
            <div style={{fontWeight: 600, fontSize: 28, color: 'rgba(43,36,51,.55)'}}>Dec 7, 2013</div>
          </div>
        </div>
        <div style={{display: 'flex', gap: 18, marginTop: 28, alignItems: 'flex-start', minHeight: 230}}>
          <Avatar size={64} letter="M" color="#E58FA8" />
          <div style={{background: 'rgba(43,36,51,.07)', borderRadius: '8px 30px 30px 30px', padding: '18px 26px', flex: 1}}>
            <div style={{fontWeight: 800, fontSize: 32}}>Mom 💛</div>
            <div style={{fontWeight: 600, fontSize: 40, lineHeight: 1.25}}>{ktyped}</div>
          </div>
        </div>
      </Card>
      <div style={{position: 'absolute', left: 0, right: 0, top: 1110, textAlign: 'center', opacity: tw(t, W(29, 0) - 0.05, 0.3), fontFamily: T.mono, fontSize: 64, color: T.accent2, textShadow: T.shadow}}>
        sent to {fmt(sent)} {sent === 1 ? 'person' : 'people'}
      </div>
    </Night>
  );
};

/** Last chorus: her timeline is re-sorted into a wall of everyone's identical moments; the grid keeps growing */
const Wall: React.FC<{t: number}> = ({t}) => {
  const b = barAt(t);
  const n = b < 53 ? 2 : b < 54 ? 3 : b < 55 ? 5 : 8;
  const gap = 8, size = (1080 - gap * (n + 1)) / n;
  const rows = Math.ceil(1920 / (size + gap)) + 1;
  const mid = Math.floor(n / 2), midRow = Math.floor(rows / 2);
  const count = Math.floor(ramp(t, bar(52), bar(56), 1, 1_000_000_000, Easing.in(Easing.exp)));
  const beat = pulse(t, 3);
  return (
    <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
      {Array.from({length: rows * n}).map((_, i) => {
        const c = i % n, r = Math.floor(i / n);
        const isYou = c === mid && r === midRow;
        const seed = `${n}-${i}`;
        const name = isYou ? null : random(`w${seed}`) < 0.18 ? DANA_IMGS[Math.floor(random(`d${seed}`) * DANA_IMGS.length)] : null;
        const tl = TILES[Math.floor(random(`t${seed}`) * TILES.length)];
        const y = gap + r * (size + gap) - ((rows * (size + gap) - 1920) / 2);
        return (
          <div key={i} style={{position: 'absolute', left: gap + c * (size + gap), top: y, width: size, height: size, borderRadius: Math.max(6, size * 0.06), overflow: 'hidden',
            outline: isYou ? `${Math.max(4, size * 0.03)}px solid ${T.accent}` : undefined, boxShadow: isYou ? `0 0 ${40 + 40 * beat}px rgba(242,165,65,.8)` : undefined, zIndex: isYou ? 2 : 1}}>
            <Img src={isYou ? img('beach_r1') : name ? img(name) : tile(tl)} style={{...cover, objectPosition: '50% 30%'}} />
          </div>
        );
      })}
      <AbsoluteFill style={{background: 'radial-gradient(70% 45% at 50% 50%, rgba(14,12,22,0) 30%, rgba(14,12,22,.75) 100%)', zIndex: 4}} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,12,22,.7) 0%, rgba(14,12,22,0) 20%, rgba(14,12,22,0) 55%, rgba(14,12,22,.92) 82%)', pointerEvents: 'none', zIndex: 5}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 240, textAlign: 'center', zIndex: 6}}>
        <span style={{fontFamily: T.mono, fontSize: 60, color: T.cream, background: 'rgba(14,12,22,.85)', borderRadius: 40, padding: '10px 30px', display: 'inline-block'}}>memories learned: <span style={{color: T.accent}}>{count.toLocaleString('en-US')}</span></span>
      </div>
    </AbsoluteFill>
  );
};

/** "You and a billion more": the camera pulls out until her memory is one tile among a billion */
const ZoomOut: React.FC<{t: number}> = ({t}) => {
  const ta = bar(58), tb = bar(60);
  const cell = ramp(t, ta, tb - 0.3, 860, 26, Easing.inOut(Easing.exp));   // the size of one memory on screen
  const ring = Math.max(4, cell * 0.04);
  const lbl = tw(t, ta + 0.2, 0.4);
  const big = tw(t, W(35, 3) - 0.05, 0.35);
  const ms = cell * 7, mh = cell * 5;     // mosaic.jpg is 7 x 5 tiles
  const cx = 540 - cell / 2, cy = 860 - cell / 2;
  return (
    <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
      <AbsoluteFill style={{backgroundImage: `url(${img('mosaic')})`, backgroundSize: `${ms}px ${mh}px`, backgroundPosition: `${cx}px ${cy}px`, filter: `saturate(${0.6 + 0.4 * (cell / 860)})`}} />
      <div style={{position: 'absolute', left: cx, top: cy, width: cell, height: cell, overflow: 'hidden', outline: `${ring}px solid ${T.accent}`, boxShadow: `0 0 ${30 + cell * 0.1}px rgba(242,165,65,.9)`}}>
        <Img src={img('beach_r1')} style={{...cover, objectPosition: '50% 30%'}} />
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, top: Math.max(cy - 150, 330), textAlign: 'center', opacity: lbl}}>
        <span style={{background: 'rgba(14,12,22,.85)', border: `3px solid ${T.accent}`, borderRadius: 50, padding: '14px 34px', fontFamily: T.text, fontWeight: 800, fontSize: 46, color: T.cream}}>
          on this day: <span style={{color: T.accent}}>you</span> <span style={{color: T.accent2}}>(98% confident)</span>
        </span>
      </div>
<AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,12,22,.7) 0%, rgba(14,12,22,0) 20%, rgba(14,12,22,0) 55%, rgba(14,12,22,.92) 82%)', pointerEvents: 'none', zIndex: 5}} />
      <div style={{position: 'absolute', left: 0, right: 0, top: 1080, textAlign: 'center', opacity: big, transform: `scale(${0.85 + 0.15 * big})`}}>
        <span style={{fontFamily: T.mono, fontSize: 70, color: T.cream, background: 'rgba(14,12,22,.85)', borderRadius: 40, padding: '10px 30px', display: 'inline-block'}}>1 of 1,000,000,000+</span>
      </div>
    </AbsoluteFill>
  );
};

/** Outro: "Goodnight, Dan— Donna— Diana— / Goodnight, user." It tries her name, and settles. */
const Goodnight: React.FC<{t: number}> = ({t}) => {
  const tries: [string, number][] = [['Dan—', W(36, 1)], ['Donna—', W(36, 2)], ['Diana—', W(36, 3)]];
  const settle = tw(t, W(37, 0) - 0.15, 0.5);
  const user = tw(t, W(37, 1) - 0.05, 0.4);
  const k = tw(t, L(36).s - 0.3, 0.6);
  const conf = t < W(36, 1) ? null : t < W(36, 2) ? 41 : t < W(36, 3) ? 37 : t < W(37, 1) ? 22 : 99.9;
  const dim = ramp(t, L(36).s, bar(66), 0.35, 0.12);
  const done = tw(t, L(37).e + 1.2, 0.6);
  return (
    <AbsoluteFill style={{background: T.bg, overflow: 'hidden'}}>
      {/* her memories, small and dim, going to sleep */}
      {DANA_IMGS.concat(DANA_IMGS).slice(0, 16).map((n, i) => (
        <div key={i} style={{position: 'absolute', left: 30 + (i % 4) * 258, top: 160 + Math.floor(i / 4) * 420, width: 246, height: 400, borderRadius: 18, overflow: 'hidden', opacity: dim}}>
          {has(n) ? <Img src={img(n)} style={cover} /> : null}
        </div>
      ))}
      <AbsoluteFill style={{background: 'radial-gradient(80% 50% at 50% 45%, rgba(14,12,22,.55), rgba(14,12,22,.95))'}} />
      <div style={{position: 'absolute', left: 70, right: 70, top: 640, opacity: k, fontFamily: T.display, color: T.cream}}>
        <div style={{fontStyle: 'italic', fontWeight: 600, fontSize: 120}}>Goodnight,</div>
        <div style={{position: 'relative', height: 300}}>
          {/* the misses, struck through as each new guess arrives */}
          <div style={{position: 'absolute', inset: 0, display: 'flex', flexWrap: 'wrap', columnGap: 30, alignItems: 'baseline', opacity: 1 - settle}}>
            {tries.map(([name, ts], i) => {
              const ki = tw(t, ts - 0.05, 0.3);
              const struck = i < tries.length - 1 ? tw(t, tries[i + 1][1] - 0.1, 0.25) : tw(t, L(36).e + 0.4, 0.4);
              return (
                <span key={i} style={{position: 'relative', fontWeight: 700, fontSize: 120, opacity: ki * (1 - 0.6 * struck), color: T.cream}}>
                  {name}
                  <span style={{position: 'absolute', left: 0, top: '55%', height: 8, width: `${struck * 100}%`, background: T.accent, borderRadius: 4}} />
                </span>
              );
            })}
          </div>
          <div style={{position: 'absolute', left: 0, top: 0, fontWeight: 700, fontSize: 170, color: T.accent, opacity: user, transform: `translateY(${(1 - user) * 30}px)`, textShadow: '0 0 50px rgba(242,165,65,.45)'}}>user.</div>
        </div>
        <div style={{fontFamily: T.mono, fontSize: 50, color: T.accent2, marginTop: 10, opacity: conf === null ? 0 : 1}}>name confidence: {conf}%</div>
      </div>
      <div style={{position: 'absolute', left: 0, right: 0, bottom: 300, textAlign: 'center', opacity: done, fontFamily: T.text, fontWeight: 600, fontSize: 40, color: T.dim}}>
        See you tomorrow. <span style={{color: T.accent}}>1 memory</span> ready.
      </div>
    </AbsoluteFill>
  );
};

/** One-off scenes. A shot of kind 'custom' with id 'x' is drawn here. */
export const Custom: React.FC<{sh: Shot; t: number; f: number; fa: number; fb: number; poster?: boolean}> = ({sh, t}) => {
  switch (sh.id) {
    case 'onthisday': return <OnThisDay t={t} />;
    case 'typo_post': return <TypoPost t={t} />;
    case 'nobody_reads': return <NobodyReads t={t} />;
    case 'delete': return <Delete t={t} />;
    case 'strangers': return <Strangers t={t} />;
    case 'mom_comment': return <MomComment t={t} />;
    case 'wall': return <Wall t={t} />;
    case 'zoomout': return <ZoomOut t={t} />;
    case 'goodnight': return <Goodnight t={t} />;
    default: return <Night t={t} />;
  }
};

/* ------------------------------- per-shot memory card ------------------------------- */
/** On every photo: VHS grain (photos only, the UI stays crisp), the orange date stamp, and the memory card:
 *  who posted it, the handwritten caption, likes, and the model's confidence that this is "you". */
export const ShotOverlay: React.FC<{sh: Shot; i: number; t: number; compact?: boolean}> = ({sh, t, compact}) => {
  if (sh.overlay === false || (!sh.user && !sh.cap)) return null;
  const src = sh.src ?? '';
  const stranger = sh.kind === 'insert';
  const stamp = STAMP[src] ?? (stranger ? `'${String(9 + Math.floor(random(src) * 4)).padStart(2, '0')} 12 07` : '');
  const conf = CONF[src];
  const wrong = conf !== undefined ? clamp01((conf - 30) / 70) : 0.9;
  const k = tw(t, bar(sh.a) + 0.05, 0.35);
  return (
    <>
      {/* photo texture: vignette, scanlines, grain, a touch of colour bleed that grows with the wrongness */}
      <AbsoluteFill style={{background: 'radial-gradient(90% 70% at 50% 45%, rgba(0,0,0,0) 55%, rgba(14,12,22,.55) 100%)', pointerEvents: 'none'}} />
      <AbsoluteFill style={{backgroundImage: 'repeating-linear-gradient(0deg, rgba(0,0,0,.12) 0px, rgba(0,0,0,.12) 1px, rgba(0,0,0,0) 3px)', opacity: 0.5 + 0.3 * wrong, pointerEvents: 'none'}} />
      <Grain t={t} amt={0.16 + 0.1 * (1 - wrong)} />
      <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(14,12,22,.55) 0%, rgba(14,12,22,0) 15%, rgba(14,12,22,0) 58%, rgba(14,12,22,.88) 100%)', pointerEvents: 'none'}} />
      {stamp ? <DateStamp text={stamp} bottom={compact ? 60 : 282} /> : null}
      {compact ? null : (
        <div style={{position: 'absolute', left: 44, right: 44, bottom: 64, height: 200, opacity: k, display: 'flex', alignItems: 'center', gap: 22,
          background: 'rgba(251,244,230,.94)', borderRadius: 34, padding: '0 30px', boxShadow: '0 16px 40px rgba(0,0,0,.4)', fontFamily: T.text, color: T.ink}}>
          <Avatar size={78} letter={stranger ? (sh.user ?? '?').replace('@', '').slice(0, 1).toUpperCase() : 'D'} color={stranger ? `hsl(${Math.floor(random(sh.user ?? 'x') * 360)} 45% 60%)` : '#C9A27E'} />
          <div style={{flex: 1, minWidth: 0}}>
            <div style={{fontWeight: 800, fontSize: 32, whiteSpace: 'nowrap'}}>{sh.user} <span style={{fontWeight: 600, color: 'rgba(43,36,51,.5)'}}>· {DATE_LINE(stamp || "'11")}</span></div>
            <div style={{fontFamily: T.hand, fontWeight: 600, fontSize: 56, lineHeight: 1.05, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis'}}>{sh.cap}</div>
          </div>
          <div style={{textAlign: 'right', flex: 'none'}}>
            <div style={{fontWeight: 800, fontSize: 30, color: 'rgba(43,36,51,.6)'}}>♥ {LIKES[src] ?? (stranger ? '4' : '4')}</div>
            <div style={{fontFamily: T.mono, fontSize: 40, color: T.accent2, marginTop: 4}}>{stranger ? `match ${(99 + random(src) * 0.9).toFixed(1)}%` : `you · ${conf ?? 50}%`}</div>
          </div>
        </div>
      )}
    </>
  );
};

/* ------------------------------- fixed layer ------------------------------- */
/** The training bar: which epoch the song is in, and how far through */
const EPOCHS: [string, string][] = [['v1', 'ch1'], ['v2', 'ch2'], ['bridge', 'ch3']];
const epochAt = (t: number): [number, number] => {
  for (let i = EPOCHS.length - 1; i >= 0; i--) {
    const a = section(EPOCHS[i][0])[0], b = section(EPOCHS[i][1])[1];
    if (t >= a) return [i + 1, clamp01((t - a) / (b - a))];
  }
  return [1, 0];
};

/** The Memories header with the epoch bar, from the first memory to the outro */
const Header: React.FC<{t: number; scale?: number}> = ({t}) => {
  const k = inOut(t, bar(5.75) - 0.2, bar(60) - 0.3);
  if (k <= 0) return null;
  const [ep, p] = epochAt(t);
  return (
    <div style={{position: 'absolute', left: 44, right: 44, top: 56, opacity: k, background: 'rgba(14,12,22,.72)', border: '2px solid rgba(255,255,255,.12)', borderRadius: 30, padding: '16px 28px 18px'}}>
      <div style={{display: 'flex', justifyContent: 'space-between', alignItems: 'baseline'}}>
        <div style={{fontFamily: T.text, fontWeight: 800, fontSize: 38, color: T.cream}}><span style={{color: T.accent}}>◐</span> Memories <span style={{fontWeight: 600, fontSize: 30, color: T.dim}}>· On this day</span></div>
        <div style={{fontFamily: T.mono, fontSize: 38, color: T.accent2}}>training · epoch {ep} of 3</div>
      </div>
      <div style={{height: 8, borderRadius: 4, background: 'rgba(255,255,255,.14)', marginTop: 12, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${p * 100}%`, background: `linear-gradient(90deg, ${T.accent2}, ${T.accent})`}} />
      </div>
    </div>
  );
};

/** Fixed over the 1080x1920 frame. */
export const Overlay: React.FC<{t: number; f: number}> = ({t}) => {
  const [v2a] = section('v2');
  // gag 3 seam: crop marks while "somebody cropped out at the edge", then the restore chip on "painted"
  const crop = inOut(t, W(16, 1) - 0.1, W(16, 5) + 0.4);
  const restored = inOut(t, W(17, 1) - 0.05, bar(33) - 0.15);
  return (
    <>
      <Header t={t} />
      {crop > 0 && t > v2a ? (
        <div style={{position: 'absolute', left: 40, top: 230, width: 1000 - 170 * tw(t, W(16, 1) + 0.1, 0.7), height: 1180, border: `4px dashed ${T.cream}`, opacity: crop, borderRadius: 6, boxShadow: '0 0 0 4000px rgba(14,12,22,.35)'}}>
          <div style={{position: 'absolute', right: -6, top: '45%', width: 16, height: 120, background: T.cream, borderRadius: 8}} />
        </div>
      ) : null}
      <Chip y={240} k={restored} color={T.accent2} size={40}>✦ Restored 1 person · 76% confident</Chip>
    </>
  );
};

/** 16:9 only: the header across the top in every layout */
export const WideOverlay: React.FC<{t: number; f: number; mode: string}> = ({t}) => {
  const k = inOut(t, bar(5.75) - 0.2, bar(60) - 0.3);
  if (k <= 0) return null;
  const [ep, p] = epochAt(t);
  return (
    <div style={{position: 'absolute', left: 660, right: 660, top: 20, opacity: k * 0.95, textAlign: 'center'}}>
      <div style={{fontFamily: T.mono, fontSize: 30, color: T.accent2, textShadow: T.shadow}}>training · epoch {ep} of 3</div>
      <div style={{height: 6, borderRadius: 3, background: 'rgba(255,255,255,.18)', marginTop: 6, overflow: 'hidden'}}>
        <div style={{height: '100%', width: `${p * 100}%`, background: `linear-gradient(90deg, ${T.accent2}, ${T.accent})`}} />
      </div>
    </div>
  );
};

/* ------------------------------- storms ------------------------------- */
const ENHANCE = ['✨ 3 memories enhanced', 'We improved your photo', 'Upscaled with AI ✦', 'Your memory is ready', 'New: restyle your past', 'Added 2 fingers for clarity', 'Sky replaced'];
const MERGE = ['Merged with 4,812 similar moments', 'Face averaged ✦', 'Your birthday was shared with 2,019 users', 'Matched: golden retriever', 'Suns: 3 (improved)', 'Crush identified: you'];
const ECHO = ['definatly!', 'it\'s definatly worth it 😊', 'I definatly agree!', 'that\'s definatly a great question!', 'definatly life changing lol'];
export const Storms: React.FC<{t: number; w?: number; y0?: number; lanes?: number}> = ({t, w, y0 = 250, lanes}) => {
  const [c1a] = section('ch1'), [c2a, c2b] = section('ch2');
  return (
    <>
      {/* strangers' assistants echoing her typo, right after "with an A" */}
      <Storm t={t} a={W(4, 5) + 0.6} b={bar(13) - 0.3} n={9} seed="echo" w={w} y0={y0} lanes={lanes ?? 3} texts={ECHO} />
      <Storm t={t} a={c1a + 0.8} b={bar(24) - 0.5} n={9} seed="enh" w={w} y0={y0} lanes={lanes ?? 2} texts={ENHANCE} />
      <Storm t={t} a={c2a + 0.8} b={c2b - 0.5} n={9} seed="mrg" w={w} y0={y0} lanes={lanes ?? 2} texts={MERGE} />
    </>
  );
};
