// How to enter, on a phone in a real hand. The elevator shot becomes the picture at the top of a post: the
// camera pulls back out of it to reveal a phone held in a woman's hand (real footage, keyed and steadied by
// scripts/hand.py). Under the picture the four steps are listed, each with its button, and her other hand
// presses each one as it is said. The step ticks off and the button does its thing: the like, the share to
// three people, the follow, the comment with the three tags. Then the camera dives back into the picture.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { Doors } from './Doors';
import { ITALIC, SANS, SERIF } from './fonts';
import hand from './hand.json';
import { C, L, camera, clamp, ease, keys, prog } from './lib';

// the screen, in the scene's coordinates (at rest the scene is the frame)
const SW = hand.sw, SH = hand.sh;
const SX = 540 - SW / 2, SY = 430;
const [QX, QY] = hand.screen, [CW, CH] = hand.canvas;
// the post's picture, in screen coordinates
const MY = 112, MH = 450;
const MEDIA = { x: SX + SW / 2, y: SY + MY + MH / 2 };
const ZIN = 1920 / MH;                                        // the camera scale at which the picture fills the frame
/** How far the elevator shot is pushed in when it is exactly the post's picture filling the frame. */
export const ZIN_DOORS = ZIN * SW / 1080;

const BLUE = '#2f6df6', INK = '#141414', GREY = '#8a8a8f', RED = '#ff3040', GOLD = '#b8893a';
const COMMENT = '@sara @karim.cafe @nour.studio';
const PEOPLE = [{ l: 'S', c: ['#f6a5c0', '#c2477a'] }, { l: 'K', c: ['#f7c873', '#b86b1f'] }, { l: 'N', c: ['#9fd8c8', '#2c7f6e'] }];

// the four steps, one row each; the finger presses each row's button
const ROW_Y = [688, 800, 912, 1024], ROW_H = 102;
const CHIP = { x: 336, w: SW - 336 - 22, h: 58 };
// the frame of the clip in which the fingertip sits on a row (the pad of the finger is just below the nail)
const PAD = 10;
const frameFor = (y: number) => {
  let best = 0, d = 1e9;
  hand.tips.forEach((p, i) => { if (p && i >= 34 && i <= 66 && Math.abs(p[1] + PAD - y) < d) { d = Math.abs(p[1] + PAD - y); best = i; } });
  return best;
};
const TAPS = [C.like, C.share, C.follow, C.comment].map((t, i) => {
  const f = frameFor(ROW_Y[i]); const p = hand.tips[f]!;
  return { t, f, x: p[0], y: p[1] + PAD };
});
const IN = 0.55, HOLD = 0.1, OUT = 0.5;
/** Which frame of the clip to show: at rest the hand waits out of shot; for each press the reach plays
 *  forward to the frame where the fingertip is on the button, holds, and plays back. */
function clipFrame(t: number) {
  for (const p of TAPS) {
    if (t >= p.t - IN && t < p.t) return p.f * (1 - Math.pow(1 - prog(t, p.t - IN, p.t), 2));
    if (t >= p.t && t < p.t + HOLD) return p.f;
    if (t >= p.t + HOLD && t < p.t + HOLD + OUT) return p.f * (1 - Math.pow(prog(t, p.t + HOLD, p.t + HOLD + OUT), 2));
  }
  return 0;
}
// how close the finger is to the glass, for its shadow
const near = (t: number) => Math.max(0, ...TAPS.map((p) => 1 - clamp(Math.abs(t - p.t) / 0.3)));

const Avatar: React.FC<{ c: string[]; size: number; label?: string; ring?: boolean; style?: React.CSSProperties }> = ({ c, size, label, ring, style }) => (
  <div style={{ width: size, height: size, borderRadius: size, padding: ring ? 3 : 0, background: ring ? 'conic-gradient(#f6c453,#e8455a,#a03ee0,#f6c453)' : 'none', flex: 'none', ...style }}>
    <div style={{ width: '100%', height: '100%', borderRadius: size, border: `${ring ? 3 : 2}px solid #fff`, background: `linear-gradient(135deg, ${c[0]}, ${c[1]})`,
      display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: size * 0.4, color: '#fff' }}>{label}</div>
  </div>
);
const HEART = 'M12 20.3s-7.6-4.6-9.3-9.3C1.5 7.6 3.6 4.3 7 4.3c2.1 0 3.6 1.2 5 3 1.4-1.8 2.9-3 5-3 3.4 0 5.5 3.3 4.3 6.7-1.7 4.7-9.3 9.3-9.3 9.3z';
const Heart: React.FC<{ s: number; fill: string; stroke?: string }> = ({ s, fill, stroke = 'none' }) => (
  <svg viewBox="0 0 24 24" width={s} height={s} style={{ overflow: 'visible', flex: 'none' }}><path d={HEART} fill={fill} stroke={stroke} strokeWidth={2} /></svg>
);

const Row: React.FC<{ t: number; i: number; title: string; sub: React.ReactNode; chip: React.ReactNode; chipBg: string; chipFg: string; chipBorder?: string; done: number }> = ({ t, i, title, sub, chip, chipBg, chipFg, chipBorder, done }) => {
  const tap = TAPS[i];
  const press = 1 - 0.07 * Math.sin(Math.PI * prog(t, tap.t - 0.06, tap.t + 0.22));
  const lit = t >= tap.t - 1.2 && t < tap.t + 1.6 ? ease.out(prog(t, tap.t - 1.2, tap.t - 0.8)) : 0;
  const tick = ease.outBack(prog(t, done, done + 0.35));
  const top = ROW_Y[i] - ROW_H / 2;
  return (
    <div style={{ position: 'absolute', left: 14, right: 14, top, height: ROW_H, borderRadius: 22, background: '#f6f3ef', boxShadow: `0 0 0 ${2.5 * lit}px rgba(184,137,58,${lit})` }}>
      <div style={{ position: 'absolute', left: 16, top: ROW_H / 2 - 22, width: 44, height: 44, borderRadius: 22, border: `2.5px solid ${done <= t ? GOLD : '#cfc8bf'}`, background: done <= t ? GOLD : '#fff',
        display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 20, color: '#8a8178' }}>
        <span style={{ opacity: 1 - Math.min(1, tick * 2), position: 'absolute' }}>{i + 1}</span>
        <span style={{ color: '#fff', fontSize: 24, scale: `${tick}` }}>✓</span>
      </div>
      <div style={{ position: 'absolute', left: 74, width: CHIP.x - 14 - 74 - 10, top: 0, height: ROW_H, display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
        <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 23, color: INK, whiteSpace: 'nowrap' }}>{title}</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 16.5, color: GREY, lineHeight: 1.25, marginTop: 3 }}>{sub}</div>
      </div>
      <div style={{ position: 'absolute', left: CHIP.x - 14, top: ROW_H / 2 - CHIP.h / 2, width: CHIP.w, height: CHIP.h, borderRadius: CHIP.h / 2, background: chipBg, color: chipFg,
        border: chipBorder ? `2.5px solid ${chipBorder}` : 'none', boxSizing: 'border-box', scale: `${press}`,
        display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 10, fontFamily: SANS, fontWeight: 800, fontSize: 22, whiteSpace: 'nowrap' }}>{chip}</div>
    </div>
  );
};

const Screen: React.FC<{ t: number }> = ({ t }) => {
  const liked = t >= C.like;
  const burst = prog(t, C.like, C.like + 0.9);
  const sent = t >= C.send;
  const following = t >= C.follow;
  const posted = t >= C.post;
  const n = t < C.typing[0] ? 0 : Math.min(COMMENT.length, Math.floor(prog(t, C.typing[0], C.typing[1]) * (COMMENT.length - 1)) + 1);
  const typed = COMMENT.slice(0, n);
  const doneCount = [C.like, C.send, C.follow, C.post].filter((d) => t >= d).length;
  const tapNow = TAPS.filter((p) => t >= p.t && t < p.t + 0.5);
  const shadow = near(t);
  const cur = TAPS.reduce((a, p) => (Math.abs(t - p.t) < Math.abs(t - a.t) ? p : a), TAPS[0]);
  return (
    <div style={{ position: 'absolute', inset: 0, background: '#fff', overflow: 'hidden' }}>
      {/* status bar and the post's header */}
      <div style={{ position: 'absolute', left: 30, top: 12, fontFamily: SANS, fontWeight: 700, fontSize: 19, color: INK }}>9:31</div>
      <div style={{ position: 'absolute', right: 26, top: 16, display: 'flex', gap: 6, alignItems: 'flex-end' }}>
        {[6, 9, 12, 15].map((h) => <i key={h} style={{ display: 'block', width: 4, height: h, borderRadius: 2, background: INK }} />)}
        <i style={{ display: 'block', marginLeft: 6, width: 30, height: 15, borderRadius: 5, border: `2px solid ${INK}`, padding: 1.5 }}><b style={{ display: 'block', width: '78%', height: '100%', borderRadius: 2, background: INK }} /></i>
      </div>
      <div style={{ position: 'absolute', left: 16, top: 50, display: 'flex', alignItems: 'center', gap: 12 }}>
        <Avatar c={['#2b2b2b', '#6b5a43']} size={50} label="R" ring />
        <div>
          <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 20, color: INK }}>refract.tech</div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 15, color: GREY }}>Christmas giveaway 🎄</div>
        </div>
      </div>
      <div style={{ position: 'absolute', right: 18, top: 62, fontFamily: SANS, fontWeight: 800, fontSize: 26, color: INK, letterSpacing: 2 }}>···</div>
      {/* the picture: the film itself */}
      <div style={{ position: 'absolute', left: 0, top: MY, width: SW, height: MH, overflow: 'hidden', background: '#000' }}>
        <div style={{ position: 'absolute', left: 0, top: (MH - 1920 * SW / 1080) / 2, width: 1080, height: 1920, transformOrigin: '0 0', scale: `${SW / 1080}` }}>
          <Doors t={t} titles={false} />
        </div>
        <div style={{ position: 'absolute', left: SW / 2 - 110, top: MH / 2 - 110, opacity: burst > 0 && burst < 1 ? Math.min(1, (1 - burst) * 2.2) : 0,
          scale: `${ease.outBack(Math.min(1, burst * 3.2)) * (1 + burst * 0.1)}`, filter: 'drop-shadow(0 10px 30px rgba(0,0,0,.35))' }}><Heart s={220} fill="#fff" /></div>
      </div>
      {/* how to enter */}
      <div style={{ position: 'absolute', left: 22, right: 22, top: MY + MH + 14, display: 'flex', alignItems: 'baseline', justifyContent: 'space-between' }}>
        <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 16, letterSpacing: '0.22em', color: GOLD }}>HOW TO ENTER</span>
        <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 16, color: GREY }}>{doneCount}/4 done</span>
      </div>
      <div style={{ position: 'absolute', left: 22, right: 22, top: MY + MH + 44, height: 5, borderRadius: 3, background: '#eee8e0' }}>
        <div style={{ height: '100%', borderRadius: 3, background: GOLD, width: `${keys(t, [[C.like, 0], [C.like + 0.4, 25], [C.send, 25], [C.send + 0.4, 50], [C.follow, 50], [C.follow + 0.4, 75], [C.post, 75], [C.post + 0.4, 100]], ease.out)}%` }} />
      </div>
      <Row t={t} i={0} title="Like this video" sub="Tap the heart" done={C.like}
        chip={<><Heart s={26} fill={liked ? '#fff' : 'none'} stroke={liked ? '#fff' : RED} /><span>{liked ? 'Liked' : 'Like'}</span></>}
        chipBg={liked ? RED : '#fff'} chipFg={liked ? '#fff' : RED} chipBorder={liked ? undefined : RED} />
      <Row t={t} i={1} title="Share it" sub="with friends & business owners" done={C.send}
        chip={t < C.share ? <span>Share</span> : <>
          <span style={{ display: 'flex' }}>{PEOPLE.map((p, k) => { const a = ease.outBack(prog(t, C.contacts[k], C.contacts[k] + 0.3)); return <Avatar key={p.l} c={p.c} size={34} label={p.l} style={{ marginLeft: k ? -10 : 0, scale: `${a}`, opacity: a > 0 ? 1 : 0 }} />; })}</span>
          <span>{sent ? 'Sent ✓' : 'Sending'}</span></>}
        chipBg={sent ? '#e9f0ff' : BLUE} chipFg={sent ? BLUE : '#fff'} />
      <Row t={t} i={2} title="Follow our page" sub="@refract.tech" done={C.follow}
        chip={<span>{following ? 'Following' : 'Follow'}</span>} chipBg={following ? '#efefef' : BLUE} chipFg={following ? INK : '#fff'} />
      <Row t={t} i={3} title="Tag 3 of them" done={C.post}
        sub={n > 0 ? <span style={{ color: BLUE }}>{typed}{!posted && <i style={{ display: 'inline-block', width: 2, height: 16, background: BLUE, marginLeft: 2, verticalAlign: -2, opacity: Math.floor(t * 3) % 2 ? 1 : 0.2 }} />}</span> : 'in the comments'}
        chip={<span>{posted ? 'Posted ✓' : t >= C.comment ? 'Typing…' : 'Comment'}</span>} chipBg={posted ? '#e7f6ec' : INK} chipFg={posted ? '#1d8a4a' : '#fff'} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: ROW_Y[3] + ROW_H / 2 + 22, textAlign: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 16, letterSpacing: '0.16em', color: GREY }}>WINNER ANNOUNCED · 31.12</div>
      {/* the finger's shadow on the glass, and its ripple */}
      <div style={{ position: 'absolute', left: cur.x - 40 + 26 * (1 - shadow), top: cur.y - 30 + 40 * (1 - shadow), width: 110, height: 140, borderRadius: '50%', rotate: '-35deg',
        background: 'radial-gradient(closest-side, rgba(40,25,15,.35), transparent)', opacity: shadow * 0.8, filter: `blur(${6 + 10 * (1 - shadow)}px)` }} />
      {tapNow.map((p) => { const k = prog(t, p.t, p.t + 0.5); return <i key={p.t} style={{ position: 'absolute', left: p.x - 20 - 55 * k, top: p.y - 20 - 55 * k, width: 40 + 110 * k, height: 40 + 110 * k, borderRadius: '50%', border: `3px solid rgba(184,137,58,${0.7 * (1 - k)})`, display: 'block' }} />; })}
    </div>
  );
};

// The step being done, large, above the phone.
const STEPS = [
  { text: 'Like this video', line: L.s1 },
  { text: 'Share with friends & business owners', line: L.s2 },
  { text: 'Follow our page', line: L.s3 },
  { text: 'Tag 3 of them in the comments', line: L.s4 },
];
const Heading: React.FC<{ t: number; out: number }> = ({ t, out }) => {
  const head = ease.out(prog(t, L.how.start - 0.15, L.how.start + 0.4));
  const bg = ease.inOut(prog(t, C.phoneIn + 0.25, C.phoneIn + 0.9));
  return (
    <div style={{ position: 'absolute', inset: 0, opacity: 1 - out }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 470, opacity: bg, background: 'linear-gradient(180deg, rgba(14,9,6,.9), rgba(14,9,6,.6) 60%, transparent)' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 180, textAlign: 'center', opacity: head, translate: `0 ${(1 - head) * 20}px` }}>
        <span style={{ fontFamily: SERIF, fontSize: 64, color: '#fbf5ea' }}>How to </span>
        <span style={{ fontFamily: ITALIC, fontStyle: 'italic', fontWeight: 500, fontSize: 74, color: '#f1d9a8' }}>enter</span>
      </div>
      {STEPS.map((s, i) => {
        const next = STEPS[i + 1]?.line.start ?? C.phoneOut;
        const a = ease.out(prog(t, s.line.start - 0.2, s.line.start + 0.2)) * (1 - ease.in(prog(t, next - 0.35, next - 0.1)));
        return (
          <div key={s.text} style={{ position: 'absolute', left: 0, right: 0, top: 284, textAlign: 'center', opacity: a, translate: `0 ${(1 - a) * 16}px`, whiteSpace: 'nowrap' }}>
            <span style={{ fontFamily: SANS, fontWeight: 800, fontSize: 30, color: '#e7c98f', letterSpacing: '0.08em', marginRight: 16 }}>{i + 1}/4</span>
            <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: '#fbf5ea' }}>{s.text}</span>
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
  // the camera: out of the picture to the phone in her hand, a slow drift, back into the picture
  const fy = keys(t, [[a, MEDIA.y], [a + 0.9, 960], [b - 0.55, 975], [b, MEDIA.y]], ease.inOutQuint);
  const s = keys(t, [[a, ZIN], [a + 0.9, 1], [b - 0.55, 1.03], [b, ZIN]], (x) => (t < a + 1 ? ease.out(x) : ease.in(x)));
  // she holds it in her hand: a little float, settling still for the cuts
  const calm = prog(t, a, a + 1.2) * (1 - prog(t, b - 0.7, b - 0.25));
  const dx = Math.sin(t * 0.9) * 5 * calm, dy = Math.sin(t * 0.7 + 1) * 7 * calm, rot = Math.sin(t * 0.6) * 0.5 * calm;
  const f = Math.round(clipFrame(t));
  const out = ease.in(prog(t, b - 0.5, b - 0.2));
  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: '#0b0806' }}>
      <Bokeh t={t} />
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...camera(MEDIA.x, fy, s) }}>
        <div style={{ position: 'absolute', inset: 0, translate: `${dx}px ${dy}px`, rotate: `${rot}deg`, transformOrigin: `${MEDIA.x}px ${MEDIA.y}px` }}>
          <div style={{ position: 'absolute', left: SX - 2, top: SY - 2, width: SW + 4, height: SH + 4, overflow: 'hidden', background: '#fff' }}>
            <div style={{ position: 'absolute', left: 2, top: 2, width: SW, height: SH }}><Screen t={t} /></div>
          </div>
          <Img src={staticFile(`hand/${String(f).padStart(3, '0')}.png`)} style={{ position: 'absolute', left: SX - QX, top: SY - QY, width: CW, height: CH }} />
        </div>
      </div>
      <Heading t={t} out={out} />
    </AbsoluteFill>
  );
};
