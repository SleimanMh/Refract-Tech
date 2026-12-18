// How to enter, on a phone. The elevator shot becomes a post on a phone: the camera pulls back out of the
// picture to reveal it. A hand does each step on the post as it is said: likes it, shares it with three
// people, follows the page, tags them in a comment. The steps are listed above the phone and tick off as
// they are done. At the end the camera dives back into the picture and the film is the elevator again.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { Doors } from './Doors';
import { ITALIC, SANS, SERIF } from './fonts';
import { Hand } from './Hand';
import { C, L, camera, clamp, ease, keys, prog } from './lib';

// the phone, in the scene's coordinates
const PW = 620, PH = 1300, BZ = 20, SW = PW - BZ * 2, SH = PH - BZ * 2;
const PX = 540 - PW / 2, PY = 640;
const SX = PX + BZ, SY = PY + BZ;                             // the screen's top-left
// the post's picture, in screen coordinates
const MY = 212, MH = 724;
const MEDIA = { x: SX + SW / 2, y: SY + MY + MH / 2 };
const ZIN = 1920 / MH;                                        // the camera scale at which the picture fills the frame
/** How far the elevator shot is pushed in when it is exactly the post's picture filling the frame. */
export const ZIN_DOORS = ZIN * SW / 1080;

const BLUE = '#2f6df6', INK = '#141414', GREY = '#8a8a8f', RED = '#ff3040';
const KEYS = ['qwertyuiop', 'asdfghjkl', 'zxcvbnm'];
const KB = SH - 420;                                          // keyboard top
const COMMENT = '@sara @karim.cafe @nour.studio';
const PEOPLE = [
  { n: 'Sara', h: 'sara', c: ['#f6a5c0', '#c2477a'] },
  { n: "Karim's Café", h: 'karim.cafe', c: ['#f7c873', '#b86b1f'] },
  { n: 'Nour Studio', h: 'nour.studio', c: ['#9fd8c8', '#2c7f6e'] },
  { n: 'Maya', h: 'maya', c: ['#b9b2f7', '#5b4bc4'] },
  { n: 'Rami Gym', h: 'rami.gym', c: ['#a6d1f7', '#2d6fb0'] },
  { n: 'Lea Bakes', h: 'lea.bakes', c: ['#f3b49b', '#b2512f'] },
];
const cell = (i: number) => ({ x: 98 + (i % 3) * 192, y: 560 + Math.floor(i / 3) * 190 });

// where each key sits, in screen coordinates
function keyAt(ch: string) {
  for (let r = 0; r < 3; r++) {
    const i = KEYS[r].indexOf(ch);
    if (i >= 0) return { x: 29 + r * 29 + (r === 2 ? 58 : 0) + i * 58, y: KB + 50 + r * 92 };
  }
  if (ch === '@') return { x: 132, y: KB + 326 };
  if (ch === '.') return { x: 448, y: KB + 326 };
  return { x: 290, y: KB + 326 };                             // space
}
// the comment types one character at a time; the finger lands on every fourth one
const T0 = C.typing[0], T1 = C.typing[1];
const charAt = (j: number) => T0 + (T1 - T0) * j / (COMMENT.length - 1);
const typed = (t: number) => COMMENT.slice(0, t < T0 ? 0 : Math.min(COMMENT.length, Math.floor((t - T0) / ((T1 - T0) / (COMMENT.length - 1))) + 1));

type Tap = { t: number; x: number; y: number };
const TAPS: Tap[] = [
  { t: C.like, x: 46, y: 978 },
  { t: C.share, x: 186, y: 978 },
  ...C.contacts.map((t, i) => ({ t, ...cell(i) })),
  { t: C.send, x: SW / 2, y: SH - 74 },
  { t: C.follow, x: 492, y: 166 },
  { t: C.comment, x: 250, y: SH - 46 },
  ...[0, 4, 8, 12, 16, 20, 24, 28].map((j) => ({ t: charAt(j), ...keyAt(COMMENT[j]) })),
  { t: C.post, x: 522, y: KB - 38 },
];
const ENTER = { t: C.phoneIn + 1.1, x: 760, y: 1500 };        // off the bottom right, in screen coordinates
const EXIT = { t: C.phoneOut - 0.35, x: 820, y: 1700 };

function hand(t: number) {
  const path = [ENTER, ...TAPS, EXIT];
  let x = path[0].x, y = path[0].y;
  for (let i = 1; i < path.length; i++) {
    const a = path[i - 1], b = path[i];
    const go = i === 1 ? a.t : a.t + 0.08, at = i === path.length - 1 ? b.t : b.t - 0.06;
    if (t >= a.t) { const k = ease.inOut(prog(t, go, Math.max(go + 0.05, at))); x = a.x + (b.x - a.x) * k; y = a.y + (b.y - a.y) * k; }
  }
  const press = Math.max(0, ...TAPS.map((p) => 1 - clamp(Math.abs(t - p.t) / 0.15)));
  return { x: SX + x, y: SY + y, lift: 1 - press };
}

const Icon: React.FC<{ d: string; x: number; y: number; s?: number; fill?: string; stroke?: string; scale?: number }> = ({ d, x, y, s = 46, fill = 'none', stroke = INK, scale = 1 }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} style={{ position: 'absolute', left: x - s / 2, top: y - s / 2, scale: `${scale}`, overflow: 'visible' }}>
    <path d={d} fill={fill} stroke={stroke} strokeWidth={1.7} strokeLinejoin="round" strokeLinecap="round" />
  </svg>
);
const HEART = 'M12 20.3s-7.6-4.6-9.3-9.3C1.5 7.6 3.6 4.3 7 4.3c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.5 3.3 4.3 6.7-1.7 4.7-9.3 9.3-9.3 9.3z';
const BUBBLE = 'M20.5 11.6a8.4 8.4 0 0 1-12.2 7.5L3.5 20.5l1.4-4.6A8.4 8.4 0 1 1 20.5 11.6z';
const PLANE = 'M21.5 3.2 10.4 13.6M21.5 3.2 14.6 20.8l-4.2-7.2-7.6-3.6z';
const SAVE = 'M19 21 12 16 5 21V4.5A1.5 1.5 0 0 1 6.5 3h11A1.5 1.5 0 0 1 19 4.5z';

const Avatar: React.FC<{ c: string[]; size: number; label?: string; ring?: boolean }> = ({ c, size, label, ring }) => (
  <div style={{ width: size, height: size, borderRadius: size, padding: ring ? 3 : 0, background: ring ? 'conic-gradient(#f6c453,#e8455a,#a03ee0,#f6c453)' : 'none' }}>
    <div style={{ width: '100%', height: '100%', borderRadius: size, border: ring ? '3px solid #fff' : 'none', background: `linear-gradient(135deg, ${c[0]}, ${c[1]})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: size * 0.38, color: '#fff' }}>{label}</div>
  </div>
);

const Screen: React.FC<{ t: number }> = ({ t }) => {
  const liked = t >= C.like;
  const pop = liked ? ease.outBack(prog(t, C.like, C.like + 0.3)) : 1;
  const burst = prog(t, C.like, C.like + 0.9);
  const sheet = ease.out(prog(t, C.share + 0.06, C.share + 0.42)) * (1 - ease.inOut(prog(t, C.send + 0.18, C.send + 0.5)));
  const picked = C.contacts.map((c) => t >= c);
  const sendBtn = ease.outBack(prog(t, C.contacts[0], C.contacts[0] + 0.3));
  const toast = ease.out(prog(t, C.send + 0.4, C.send + 0.65)) * (1 - ease.out(prog(t, C.send + 1.6, C.send + 1.9)));
  const following = t >= C.follow;
  const kb = ease.out(prog(t, C.comment + 0.05, C.comment + 0.35)) * (1 - ease.inOut(prog(t, C.post + 0.12, C.post + 0.42)));
  const posted = ease.out(prog(t, C.post + 0.1, C.post + 0.45));
  const text = t >= C.post ? '' : typed(t);
  const ripples = TAPS.filter((p) => t >= p.t && t < p.t + 0.45);
  const row = (y: number, children: React.ReactNode, style: React.CSSProperties = {}) => <div style={{ position: 'absolute', left: 22, right: 22, top: y, fontFamily: SANS, fontSize: 21, color: INK, whiteSpace: 'nowrap', ...style }}>{children}</div>;

  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden' }}>
      {/* status bar and the app's top bar */}
      <div style={{ position: 'absolute', left: 40, top: 18, fontFamily: SANS, fontWeight: 700, fontSize: 22, color: INK }}>9:31</div>
      <div style={{ position: 'absolute', right: 36, top: 22, display: 'flex', gap: 8, alignItems: 'flex-end' }}>
        {[8, 12, 16, 20].map((h) => <i key={h} style={{ display: 'block', width: 5, height: h, borderRadius: 2, background: INK }} />)}
        <i style={{ display: 'block', marginLeft: 8, width: 38, height: 19, borderRadius: 6, border: `2px solid ${INK}`, padding: 2 }}><b style={{ display: 'block', width: '78%', height: '100%', borderRadius: 3, background: INK }} /></i>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 62, height: 60, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 25, color: INK, borderBottom: '1px solid #efefef' }}>
        <span style={{ position: 'absolute', left: 26, fontSize: 40, fontWeight: 400, top: 2 }}>‹</span>Posts
      </div>
      {/* post header */}
      <div style={{ position: 'absolute', left: 18, top: 134 }}><Avatar c={['#2b2b2b', '#6b5a43']} size={64} label="R" ring /></div>
      {row(140, <b style={{ fontWeight: 800, fontSize: 23 }}>refract.tech</b>, { left: 96 })}
      {row(170, 'Christmas giveaway 🎄', { left: 96, color: GREY, fontSize: 19 })}
      <div style={{ position: 'absolute', left: 432, top: 146, width: 122, height: 42, borderRadius: 10, background: following ? '#efefef' : BLUE, color: following ? INK : '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 20, scale: `${following ? 0.94 + 0.06 * ease.outBack(prog(t, C.follow, C.follow + 0.3)) : 1}` }}>{following ? 'Following' : 'Follow'}</div>
      {/* the picture: the film itself */}
      <div style={{ position: 'absolute', left: 0, top: MY, width: SW, height: MH, overflow: 'hidden', background: '#000' }}>
        <div style={{ position: 'absolute', left: 0, top: (MH - 1920 * SW / 1080) / 2, width: 1080, height: 1920, transformOrigin: '0 0', scale: `${SW / 1080}` }}>
          <Doors t={t} titles={false} />
        </div>
        <svg viewBox="0 0 24 24" width={260} height={260} style={{ position: 'absolute', left: SW / 2 - 130, top: MH / 2 - 130, opacity: burst > 0 && burst < 1 ? Math.min(1, (1 - burst) * 2.2) : 0,
          scale: `${ease.outBack(Math.min(1, burst * 3.2)) * (1 + burst * 0.1)}`, filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.35))' }}>
          <path d={HEART} fill="#fff" />
        </svg>
      </div>
      {/* actions */}
      <Icon d={HEART} x={46} y={978} fill={liked ? RED : 'none'} stroke={liked ? RED : INK} scale={pop} />
      <Icon d={BUBBLE} x={116} y={978} />
      <Icon d={PLANE} x={186} y={978} />
      <Icon d={SAVE} x={SW - 42} y={978} />
      {row(1018, <>Liked by <b>sara</b> and <b>{liked ? '2,482' : '2,481'} others</b></>)}
      {row(1052, <><b style={{ fontWeight: 800 }}>refract.tech</b> We’re giving away a free website 🎄</>)}
      {row(1086, 'View all 312 comments', { color: GREY })}
      <div style={{ position: 'absolute', left: 22, right: 22, top: 1122, opacity: posted, translate: `0 ${(1 - posted) * 14}px`, fontFamily: SANS, fontSize: 21, color: INK, whiteSpace: 'nowrap',
        background: `rgba(47,109,246,${0.1 * (1 - prog(t, C.post + 0.8, C.post + 1.6))})`, borderRadius: 8, padding: '4px 6px', marginLeft: -6 }}>
        <b style={{ fontWeight: 800 }}>you</b> {COMMENT.split(' ').map((w) => <span key={w} style={{ color: BLUE }}>{w} </span>)}
      </div>
      {/* the comment bar: at the foot of the post, then riding on the keyboard */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: SH - 80 - kb * 420, height: 80, background: '#fff', borderTop: '1px solid #efefef', display: 'flex', alignItems: 'center', gap: 14, padding: '0 18px' }}>
        <Avatar c={['#f3c6a5', '#b0735a']} size={44} label="" />
        <div style={{ flex: 1, height: 50, borderRadius: 25, border: '1.5px solid #dbdbdb', display: 'flex', alignItems: 'center', padding: '0 20px', fontFamily: SANS, fontSize: 21, whiteSpace: 'nowrap', overflow: 'hidden' }}>
          {text ? text.split(/(\s)/).map((w, i) => <span key={i} style={{ color: w.startsWith('@') ? BLUE : INK, whiteSpace: 'pre' }}>{w}</span>) : <span style={{ color: GREY }}>Add a comment…</span>}
          {kb > 0.5 && t < C.post && <i style={{ display: 'block', width: 2, height: 26, background: BLUE, marginLeft: 2, opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }} />}
        </div>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 21, color: BLUE, opacity: kb * (text ? 1 : 0.4) }}>Post</div>
      </div>
      {/* keyboard */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: KB + (1 - kb) * 440, height: 420, background: '#d3d6dc' }}>
        {KEYS.map((r, ri) => r.split('').map((ch) => { const k = keyAt(ch); return <Key key={ch} ch={ch} x={k.x} y={k.y - KB} w={52} t={t} />; }))}
        <Key ch="123" x={50} y={326} w={88} t={t} dark />
        <Key ch="@" x={132} y={326} w={60} t={t} />
        <Key ch="space" x={290} y={326} w={236} t={t} />
        <Key ch="." x={448} y={326} w={60} t={t} />
        <Key ch="return" x={526} y={326} w={88} t={t} dark />
      </div>
      {/* the share sheet */}
      <div style={{ position: 'absolute', inset: 0, background: `rgba(0,0,0,${0.35 * sheet})`, opacity: sheet > 0.001 ? 1 : 0 }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 410 + (1 - sheet) * (SH - 400), height: SH - 410, borderRadius: '30px 30px 0 0', background: '#fff', boxShadow: '0 -10px 40px rgba(0,0,0,.18)' }}>
        <i style={{ position: 'absolute', left: SW / 2 - 30, top: 12, width: 60, height: 6, borderRadius: 3, background: '#d6d6d6', display: 'block' }} />
        <div style={{ position: 'absolute', left: 22, right: 22, top: 40, height: 50, borderRadius: 14, background: '#efeff1', fontFamily: SANS, fontSize: 21, color: GREY, display: 'flex', alignItems: 'center', padding: '0 18px' }}>🔍 Search</div>
        {PEOPLE.map((p, i) => {
          const c = cell(i), on = picked[i] ?? false;
          const k = on ? ease.outBack(prog(t, C.contacts[i], C.contacts[i] + 0.28)) : 0;
          return (
            <div key={p.h} style={{ position: 'absolute', left: c.x - 80, top: c.y - 410 - 56, width: 160, textAlign: 'center' }}>
              <div style={{ margin: '0 auto', width: 112, scale: `${1 - 0.06 * Math.sin(Math.PI * k)}` }}><Avatar c={p.c} size={112} label={p.n[0]} /></div>
              <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 19, color: INK, marginTop: 10, whiteSpace: 'nowrap' }}>{p.n}</div>
              <div style={{ position: 'absolute', left: 106, top: 78, width: 36, height: 36, borderRadius: 18, background: BLUE, border: '3px solid #fff', scale: `${k}`,
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 20 }}>✓</div>
            </div>
          );
        })}
        <div style={{ position: 'absolute', left: 22, right: 22, top: SH - 410 - 110, height: 72, borderRadius: 14, background: BLUE, color: '#fff', fontFamily: SANS, fontWeight: 800, fontSize: 24,
          display: 'flex', alignItems: 'center', justifyContent: 'center', scale: `${sendBtn}`, opacity: sendBtn > 0 ? 1 : 0 }}>Send{picked.filter(Boolean).length > 1 ? ` to ${picked.filter(Boolean).length}` : ''}</div>
      </div>
      {/* "sent" */}
      <div style={{ position: 'absolute', left: SW / 2 - 140, top: 868, width: 280, height: 60, borderRadius: 30, background: 'rgba(20,20,20,.86)', color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 21,
        display: 'flex', alignItems: 'center', justifyContent: 'center', opacity: toast, translate: `0 ${(1 - toast) * 20}px` }}>✓  Sent to 3 people</div>
      {/* the finger's ripples */}
      {ripples.map((p) => { const k = prog(t, p.t, p.t + 0.45); return <i key={p.t} style={{ position: 'absolute', left: p.x - 20 - 50 * k, top: p.y - 20 - 50 * k, width: 40 + 100 * k, height: 40 + 100 * k, borderRadius: '50%', background: 'rgba(120,120,130,.35)', opacity: 1 - k, display: 'block' }} />; })}
    </div>
  );
};

const Key: React.FC<{ ch: string; x: number; y: number; w: number; t: number; dark?: boolean }> = ({ ch, x, y, w, t, dark }) => {
  const hit = TAPS.some((p) => p.t >= T0 - 0.01 && p.t <= T1 + 0.01 && Math.abs(p.x - x) < 2 && Math.abs(p.y - KB - y) < 2 && t >= p.t && t < p.t + 0.12);
  return (
    <div style={{ position: 'absolute', left: x - w / 2, top: y - 40, width: w, height: 80, borderRadius: 9, background: hit ? '#b9bcc2' : dark ? '#abb0ba' : '#fff', boxShadow: '0 2px 0 #8d9097',
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 500, fontSize: ch.length > 1 ? 19 : 32, color: INK }}>{ch}</div>
  );
};

// The four steps, listed above the phone. Each one lights while it is being done and takes a tick when it is.
const STEPS = [
  { text: 'Like this video', line: L.s1, done: C.like },
  { text: 'Share it with friends & business owners', line: L.s2, done: C.send },
  { text: 'Follow our page', line: L.s3, done: C.follow },
  { text: 'Tag 3 of them in the comments', line: L.s4, done: C.post },
];
const Steps: React.FC<{ t: number; out: number }> = ({ t, out }) => {
  const head = ease.out(prog(t, L.how.start - 0.15, L.how.start + 0.4));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 0, opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 720, opacity: ease.inOut(prog(t, C.phoneIn + 0.25, C.phoneIn + 0.9)), background: 'linear-gradient(180deg, rgba(14,9,6,.97) 0%, rgba(14,9,6,.95) 650px, transparent 790px)', height: 800 }} />
      <div style={{ position: 'absolute', left: 92, top: 214, opacity: head, translate: `0 ${(1 - head) * 20}px` }}>
        <span style={{ fontFamily: SERIF, fontSize: 70, color: '#fbf5ea', letterSpacing: '0.02em' }}>How to </span>
        <span style={{ fontFamily: ITALIC, fontStyle: 'italic', fontWeight: 500, fontSize: 80, color: '#f1d9a8' }}>enter</span>
      </div>
      {STEPS.map((s, i) => {
        const show = ease.out(prog(t, L.how.start + 0.15 + i * 0.16, L.how.start + 0.55 + i * 0.16));
        const active = t >= s.line.start - 0.15 && t < s.done + 0.5 ? ease.out(prog(t, s.line.start - 0.15, s.line.start + 0.2)) : 0;
        const done = ease.outBack(prog(t, s.done, s.done + 0.35));
        const lit = Math.max(active, 0.55 * done);
        return (
          <div key={s.text} style={{ position: 'absolute', left: 92, top: 336 + i * 78, display: 'flex', alignItems: 'center', gap: 24, opacity: show * (0.42 + 0.58 * Math.max(lit, done > 0 ? 0.75 : 0)), translate: `${(1 - show) * -30 + active * 10}px 0` }}>
            <div style={{ position: 'relative', width: 50, height: 50, borderRadius: 25, border: `2.5px solid ${done > 0 || active > 0.5 ? '#e7c98f' : 'rgba(251,245,234,.6)'}`, display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontFamily: SANS, fontWeight: 700, fontSize: 22, color: '#fbf5ea', background: done > 0 ? '#e7c98f' : 'transparent' }}>
              <span style={{ opacity: 1 - Math.min(1, done * 2) }}>{i + 1}</span>
              <span style={{ position: 'absolute', color: '#1a120b', fontSize: 28, fontWeight: 800, scale: `${done}` }}>✓</span>
            </div>
            <span style={{ fontFamily: SANS, fontWeight: active > 0.5 ? 700 : 600, fontSize: 38, color: '#fbf5ea', whiteSpace: 'nowrap' }}>{s.text}</span>
          </div>
        );
      })}
    </div>
  );
};

// Warm out-of-focus lights behind the phone.
const Bokeh: React.FC<{ t: number }> = ({ t }) => (
  <AbsoluteFill style={{ background: 'radial-gradient(80% 60% at 50% 60%, #4a3322, #1c130d 60%, #0b0806)' }}>
    {Array.from({ length: 22 }, (_, i) => {
      const r = (n: number) => { const x = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return x - Math.floor(x); };
      const size = 80 + r(1) * 220, hue = r(5) < 0.18 ? '255,90,70' : r(5) < 0.3 ? '160,210,150' : '255,200,120';
      return <div key={i} style={{ position: 'absolute', left: r(2) * 1180 - 50 - size / 2 + Math.sin(t * 0.4 + i) * 20, top: r(3) * 2000 - size / 2 - t * (6 + r(6) * 10), width: size, height: size, borderRadius: '50%',
        background: `radial-gradient(circle, rgba(${hue},${0.22 + r(4) * 0.25}) 0%, rgba(${hue},${0.12 + r(4) * 0.12}) 60%, transparent 72%)`, filter: 'blur(4px)' }} />;
    })}
  </AbsoluteFill>
);

export const Phone: React.FC<{ t: number }> = ({ t }) => {
  const a = C.phoneIn, b = C.phoneOut;
  // the camera: out of the picture, down to the action row, up to Follow, down to the comment, back into the picture
  const fy = keys(t, [[a, MEDIA.y], [a + 0.9, 920], [C.like - 0.75, 920], [C.like - 0.2, 1350], [C.send + 0.35, 1350], [C.follow - 0.35, 1000], [C.follow + 0.4, 1000], [C.comment - 0.1, 1290], [b - 0.55, 1290], [b, MEDIA.y]], ease.inOutQuint);
  const s = keys(t, [[a, ZIN], [a + 0.9, 1], [b - 0.55, 1], [b, ZIN]], (x) => (t < a + 1 ? ease.out(x) : ease.in(x)));
  const tilt = keys(t, [[a + 0.3, 0], [a + 1.2, -2.5], [b - 0.7, -2.5], [b - 0.2, 0]]);
  const h = hand(t);
  const out = ease.in(prog(t, b - 0.5, b - 0.2));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0b0806' }}>
      <Bokeh t={t} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...camera(MEDIA.x, fy, s) }}>
        <div style={{ position: 'absolute', inset: 0, rotate: `${tilt}deg`, transformOrigin: `${MEDIA.x}px ${MEDIA.y}px` }}>
          {/* the phone */}
          <div style={{ position: 'absolute', left: PX - 40, top: PY + 60, width: PW + 80, height: PH, borderRadius: 120, background: 'rgba(0,0,0,.55)', filter: 'blur(50px)' }} />
          <div style={{ position: 'absolute', left: PX - 4, top: PY + 190, width: 8, height: 120, borderRadius: 4, background: '#3a3a3d' }} />
          <div style={{ position: 'absolute', left: PX + PW - 4, top: PY + 260, width: 8, height: 170, borderRadius: 4, background: '#3a3a3d' }} />
          <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, borderRadius: 92, background: 'linear-gradient(135deg,#5b5d62,#1f2023 30%,#2c2d31 70%,#6a6c71)', padding: 5 }}>
            <div style={{ width: '100%', height: '100%', borderRadius: 88, background: '#050505', padding: BZ - 5 }}>
              <div style={{ position: 'relative', width: SW, height: SH, borderRadius: 74, overflow: 'hidden' }}>
                <Screen t={t} />
                <div style={{ position: 'absolute', left: SW / 2 - 66, top: 14, width: 132, height: 38, borderRadius: 19, background: '#000' }} />
                <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(120deg, rgba(255,255,255,.12), transparent 35%)', pointerEvents: 'none' }} />
              </div>
            </div>
          </div>
          <Hand x={h.x} y={h.y} lift={h.lift} />
        </div>
      </div>
      <Steps t={t} out={out} />
    </AbsoluteFill>
  );
};
