// The elevator, on real footage. First a close-up of the call button: her hand (the same hand as on the phone)
// reaches in and presses it, and it lights. Then the lobby: real stainless doors slide open, and through the
// doorway (a keyed green screen) is the film's warm cabin, where a laptop opens and powers on, flipping through
// websites until it lands on "your-business.com". The camera keeps pushing in, and comes back at the end for
// the last word: WIN a free website.
// `zoom` is an extra push about the frame's centre, used for the match cut into and out of the phone.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import el from './elevator.json';
import { ITALIC, SANS, SERIF } from './fonts';
import { C, L, T, camera, clamp, ease, keys, prog, said } from './lib';
import { Laptop } from './Laptop';

const pad = (n: number) => String(n).padStart(3, '0');

// ---- the lobby footage, placed in the world so the doorway is centred and the frame is filled
const [LW, LH] = el.lobby.size;
const [D0, D1, DB] = el.lobby.doorway;                       // doorway, in footage px: left, right, bottom
const FS = 2.72, LX = 540 - ((D0 + D1 + 1) / 2) * FS, LY = -19;
const OX = LX + D0 * FS, OY = LY, OW = (D1 + 1 - D0) * FS, OH = (DB + 1) * FS;
const PLX = 540, PLY = 1330;                                 // laptop base sits here

/** Which footage frame to show: the doors open in step with the cue, then the shot holds (and rocks back
 *  and forth on the open doors, never reaching the part where they close again). */
const lobbyFrame = (t: number) => {
  const u = t - C.doors[0], speed = 3.5 / (C.doors[1] - C.doors[0]);
  let s = u < 0 ? 0.32 + u : 0.32 + Math.min(u, 1.5) * speed + Math.max(0, u - 1.5);
  if (s > 7.9) { const p = (s - 7.9) % 7.8; s = p < 3.9 ? 7.9 - p : 4 + (p - 3.9); }
  return Math.round(clamp(s * el.lobby.fps, 0, el.lobby.frames - 1));
};

export const Doors: React.FC<{ t: number; zoom?: number }> = ({ t, zoom = 1 }) => {
  const f = lobbyFrame(t), d = el.lobby.door[f];
  const open = d ? clamp((D1 - d[0]) / (D1 - D0 - 1)) : 0;
  const lid = ease.inOut(prog(t, C.lid[0], C.lid[1]));
  const on = prog(t, C.wake - 0.05, C.wake + 0.3);
  const w = L.who, e = L.end;
  const fx = 540, fy = keys(t, [[C.cut, 945], [w.end, 1150], [e.start, 1165], [T.duration, 1175]], ease.inOut);
  const s = keys(t, [[C.cut, 1.0], [w.end, 1.72], [e.start, 1.78], [T.duration, 1.86]], ease.inOut);
  const end = ease.out(prog(t, e.start - 0.25, e.start + 0.5));
  const dust = Array.from({ length: 26 }, (_, i) => {
    const r = (n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
    return { x: 120 + r(1) * (OW - 240), y: 300 + ((r(2) * 1200 - t * (8 + r(3) * 14)) % 1200 + 1200) % 1200, s: 2 + r(4) * 4, a: 0.25 + r(5) * 0.5 };
  });

  return (
    <AbsoluteFill style={{ background: '#121314', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 960px', scale: `${zoom}` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...camera(fx, fy, s) }}>
        {/* the cabin, behind the doorway */}
        <div style={{ position: 'absolute', left: OX - 12, top: OY, width: OW + 24, height: OH + 12, overflow: 'hidden', background: '#000' }}>
          <div style={{ position: 'absolute', left: 12, top: 0, width: OW, height: OH }}>
            <div style={{ position: 'absolute', inset: -12, background: 'radial-gradient(90% 55% at 50% 42%, #8d7155, #4a3a2c 55%, #1c1611)' }} />
            <div style={{ position: 'absolute', left: -12, top: 0, bottom: 0, width: 160, background: 'linear-gradient(90deg,#120e0b,#3a2e24)', clipPath: 'polygon(0 0,100% 4%,100% 84%,0 100%)' }} />
            <div style={{ position: 'absolute', right: -12, top: 0, bottom: 0, width: 160, background: 'linear-gradient(270deg,#120e0b,#3a2e24)', clipPath: 'polygon(0 4%,100% 0,100% 100%,0 84%)' }} />
            {/* the ceiling light, just above the lintel, and its pool */}
            <div style={{ position: 'absolute', left: 120, right: 120, top: -60, height: 90, borderRadius: 30, background: '#fff3dc', boxShadow: '0 0 90px 40px rgba(255,226,170,.75)' }} />
            <div style={{ position: 'absolute', left: 150, right: 150, top: 0, height: 1500, background: 'linear-gradient(180deg, rgba(255,232,190,.38), transparent 85%)', clipPath: 'polygon(18% 0,82% 0,100% 100%,0 100%)', mixBlendMode: 'screen' }} />
            {/* handrail and floor */}
            <div style={{ position: 'absolute', left: 160, right: 160, top: 1069, height: 10, borderRadius: 5, background: 'linear-gradient(90deg,#6d5a44,#d8b98a,#6d5a44)', opacity: 0.8 }} />
            <div style={{ position: 'absolute', left: -12, right: -12, top: 1600, bottom: -12, background: 'linear-gradient(180deg,#2c231b,#0f0c09)', clipPath: 'polygon(16% 0,84% 0,100% 100%,0 100%)' }} />
            {/* plinth */}
            <div style={{ position: 'absolute', left: PLX - OX - 270, top: PLY - OY - 6, width: 540, height: 40, borderRadius: '50%', background: 'linear-gradient(180deg,#6b625a,#3a342f)' }} />
            <div style={{ position: 'absolute', left: PLX - OX - 270, top: PLY - OY + 14, width: 540, height: 1790 - (PLY - OY + 14), background: 'linear-gradient(90deg,#17140f,#3b342c 40%,#2a241e 60%,#120f0b)' }} />
            <div style={{ position: 'absolute', left: PLX - OX - 300, top: 1770, width: 600, height: 60, borderRadius: '50%', background: 'rgba(0,0,0,.55)', filter: 'blur(12px)' }} />
            {dust.map((p, i) => <div key={i} style={{ position: 'absolute', left: p.x, top: p.y, width: p.s, height: p.s, borderRadius: p.s, background: '#ffe9c4', opacity: p.a * open, filter: 'blur(1px)' }} />)}
            <Laptop t={t} open={lid} on={on} flips={C.flips} x={PLX - OX} y={PLY - OY} />
          </div>
        </div>
        {/* the real lobby and doors, keyed */}
        <Img src={staticFile(`lobby/${pad(f)}.png`)} style={{ position: 'absolute', left: LX, top: LY, width: LW * FS, height: LH * FS }} />
        {/* warm light from the cabin falling on the door frame and the lobby floor as the doors open */}
        <div style={{ position: 'absolute', left: OX - 260, top: OY + 200, width: OW + 520, height: OH - 100, background: 'radial-gradient(closest-side, rgba(255,214,160,.32), transparent)', opacity: open, mixBlendMode: 'screen' }} />
        <div style={{ position: 'absolute', left: OX - 40, top: OY + OH - 40, width: OW + 80, height: 140, background: 'radial-gradient(closest-side, rgba(255,214,160,.7), transparent)', opacity: open, mixBlendMode: 'screen' }} />
      </div>
      </div>
      {/* the last word, over the dollied-in shot */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 210, textAlign: 'center', opacity: end, translate: `0 ${(1 - end) * 30}px`, filter: `blur(${(1 - end) * 10}px)` }}>
        <div style={{ fontFamily: SERIF, fontSize: 230, letterSpacing: '0.12em', color: '#fbf5ea', lineHeight: 1, textShadow: '0 10px 50px rgba(0,0,0,.55)', marginLeft: '0.12em' }}>WIN</div>
        <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontSize: 92, color: '#f1d9a8', marginTop: 4, textShadow: '0 6px 30px rgba(0,0,0,.6)' }}>a free website</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1290, textAlign: 'center', opacity: ease.out(prog(t, said('end', 'december') - 0.2, said('end', 'december') + 0.4)) }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: '0.34em', color: '#fbf5ea', textShadow: '0 2px 16px rgba(0,0,0,.8)' }}>WINNER ANNOUNCED · 31.12</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: '0.12em', color: '#e7c98f', marginTop: 16, textShadow: '0 2px 16px rgba(0,0,0,.8)', opacity: ease.out(prog(t, said('end', 'thirty') - 0.1, said('end', 'thirty') + 0.5)) }}>refract-tech.com</div>
      </div>
    </AbsoluteFill>
  );
};

// ---- the call button, close up, and her hand pressing it
const [BW, BH] = el.button.size;
const [BUX, BUY] = el.button.at;                             // the upper button's centre, in plate px
const P = el.press, [PW, PH] = [P.box[2], P.box[3]];
const PF = 56, HS = 0.5, ROT = 0, TILT = 24 + ROT;                         // the press frame; the hand's size and tilt on the plate
const pressFrame = (t: number) => {
  const a = 0.05, b = C.press, h = b + 0.14;
  if (t < a) return 30;
  if (t < b) { const p = prog(t, a, b); return 30 + (PF - 30) * (1 - (1 - p) * (1 - p)); }
  if (t < h) return PF;
  return PF - 14 * ease.inOut(prog(t, h, C.cut));
};

export const Press: React.FC<{ t: number }> = ({ t }) => {
  const k = keys(t, [[0, 2.75], [C.cut, 3.0]], ease.inOut);  // a slow push on the button
  const fr = Math.round(pressFrame(t));
  const btn = staticFile(`button/${pad(Math.min(el.button.frames - 1, Math.floor(t * el.button.fps)))}.jpg`);
  const [ex, ey] = P.ends[PF];
  // the hand comes in from the lower right along its own finger, presses, gives a little, and eases back
  const slide = 1 - ease.out(prog(t, 0.02, C.press));
  const back = ease.inOut(prog(t, C.press + 0.14, C.cut));
  const push = Math.sin(Math.PI * prog(t, C.press - 0.02, C.press + 0.14));
  const ax = Math.cos((TILT * Math.PI) / 180), ay = Math.sin((TILT * Math.PI) / 180);
  const dist = slide * 330 + back * 30 - push * 1.5;
  const lit = ease.out(prog(t, C.press - 0.01, C.press + 0.08));
  const sway = Math.sin(t * 2.1) * 2;
  return (
    <AbsoluteFill style={{ background: '#d9d7d2', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: BW, height: BH, transformOrigin: '0 0',
        transform: `translate(${560 + sway - BUX * k}px, ${885 - BUY * k}px) scale(${k})` }}>
        {/* the clip is narrow: past its right edge the soft wall carries on, mirrored, to leave the hand room */}
        <Img src={btn} style={{ position: 'absolute', left: BW, top: 0, width: BW, height: BH, scale: '-1 1' }} />
        <Img src={btn} style={{ position: 'absolute', left: 0, top: 0, width: BW, height: BH }} />
        {/* the button lights: a warm ring, and its glow on the steel */}
        <div style={{ position: 'absolute', left: BUX - 9, top: BUY - 42, width: 18, height: 84, borderRadius: '50%', opacity: lit,
          boxShadow: '0 0 0 1.5px rgba(255,236,200,.95), 0 0 5px 2px rgba(255,200,120,.9), 0 0 16px 6px rgba(255,170,80,.45)', mixBlendMode: 'screen' }} />
        <div style={{ position: 'absolute', left: BUX - 40, top: BUY - 90, width: 80, height: 180, borderRadius: '50%', opacity: lit * 0.6,
          background: 'radial-gradient(closest-side, rgba(255,190,110,.55), transparent)', mixBlendMode: 'screen' }} />
        {/* her hand: the fingertip is the pivot, set on the button's face */}
        <div style={{ position: 'absolute', left: BUX + 7 + ax * dist, top: BUY + ay * dist, rotate: `${ROT}deg`, transformOrigin: '0 0' }}>
          <Img src={staticFile(`press/${pad(fr)}.png`)} style={{ position: 'absolute', left: -ex * HS, top: -ey * HS, width: PW * HS, height: PH * HS,
            filter: 'saturate(.88) brightness(.97) drop-shadow(-10px 6px 10px rgba(0,0,0,.28))' }} />
        </div>
      </div>
    </AbsoluteFill>
  );
};

// The opening words, set low over both shots: "This New Year / a free website", then
// "Designed · Built · Launched / for one lucky business", each word as it is said.
export const Titles: React.FC<{ t: number }> = ({ t }) => {
  const inn = (a: number, d = 0.45) => ease.out(prog(t, a, a + d));
  const g1 = inn(said('offer', 'new year') - 0.15) * (1 - ease.inOut(prog(t, L.who.start - 0.25, L.who.start + 0.1)));
  const g2 = inn(L.who.start - 0.05) * (1 - ease.inOut(prog(t, C.phoneIn - 0.45, C.phoneIn - 0.1)));
  const free = inn(said('offer', 'free') - 0.1, 0.5);
  const words = [['Designed', 'designed'], ['Built', 'built'], ['Launched', 'launched']] as const;
  const lucky = inn(said('who', 'for one') - 0.1, 0.5);
  const shade = { textShadow: '0 4px 30px rgba(0,0,0,.85), 0 2px 8px rgba(0,0,0,.5)' };
  return (
    <>
      {/* a shade under the words, while the bright button shot is on */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, height: 740, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.72))', opacity: 1 - prog(t, C.cut, C.cut + 0.6) }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', opacity: g1 }}>
        <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontWeight: 500, fontSize: 66, color: '#f1d9a8', translate: `0 ${(1 - g1) * 20}px`, ...shade }}>This New Year</div>
        <div style={{ fontFamily: SERIF, fontSize: 92, letterSpacing: '0.08em', color: '#fbf5ea', marginTop: 6, whiteSpace: 'nowrap', opacity: free,
          translate: `0 ${(1 - free) * 26}px`, filter: `blur(${(1 - free) * 8}px)`, ...shade }}>A FREE WEBSITE</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1420, textAlign: 'center', opacity: g2 }}>
        <div style={{ display: 'flex', justifyContent: 'center', gap: 26, fontFamily: SANS, fontWeight: 700, fontSize: 36, letterSpacing: '0.26em', color: '#fbf5ea', ...shade }}>
          {words.map(([w, k], i) => {
            const a = inn(said('who', k) - 0.08, 0.3);
            return <React.Fragment key={w}>{i > 0 && <span style={{ color: '#e7c98f', opacity: a }}>·</span>}<span style={{ opacity: 0.15 + 0.85 * a, translate: `0 ${(1 - a) * 12}px` }}>{w.toUpperCase()}</span></React.Fragment>;
          })}
        </div>
        <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontWeight: 500, fontSize: 70, color: '#f1d9a8', marginTop: 18, opacity: lucky, translate: `0 ${(1 - lucky) * 20}px`, ...shade }}>for one lucky business</div>
      </div>
    </>
  );
};
