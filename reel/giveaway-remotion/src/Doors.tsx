// The elevator. Frame one: the GIVEAWAY sign lights, the ding, and the doors slide open on a warm cabin
// where a laptop opens and powers on, flipping through websites until it lands on "your-business.com".
// The camera keeps pushing in. It comes back at the end for the last word: WIN a free website.
// `zoom` is an extra push about the frame's centre, used for the match cut into and out of the phone.
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { ITALIC, SANS, SERIF } from './fonts';
import { C, L, T, camera, ease, keys, prog, said } from './lib';
import { Laptop } from './Laptop';
import { Steel } from './Steel';

const FX = 100, FY = 230, FW = 880, FH = 1500;               // door frame
const OX = FX + 30, OY = FY + 30, OW = FW - 60, OH = FH - 40; // the opening
const PLX = 540, PLY = 1330;                                 // laptop base sits here

export const Doors: React.FC<{ t: number; zoom?: number; titles?: boolean }> = ({ t, zoom = 1, titles = true }) => {
  const open = ease.inOutQuint(prog(t, C.doors[0], C.doors[1]));
  const lid = ease.inOut(prog(t, C.lid[0], C.lid[1]));
  const on = prog(t, C.wake - 0.05, C.wake + 0.3);
  const w = L.who, e = L.end;
  const fx = 540, fy = keys(t, [[0, 930], [w.end, 1150], [e.start, 1165], [T.duration, 1175]], ease.inOut);
  const s = keys(t, [[0, 1.0], [w.end, 1.72], [e.start, 1.78], [T.duration, 1.86]], ease.inOut);
  const end = ease.out(prog(t, e.start - 0.25, e.start + 0.5));
  // the sign flickers on in the first frames, as the ding rings
  const sign = t < 0.05 ? 0.25 : t < 0.09 ? 0.85 : t < 0.12 ? 0.4 : 1;
  const dust = Array.from({ length: 26 }, (_, i) => {
    const r = (n: number) => { const x = Math.sin(i * 127.1 + n * 311.7) * 43758.5453; return x - Math.floor(x); };
    return { x: OX + 120 + r(1) * (OW - 240), y: OY + 200 + ((r(2) * 1100 - t * (8 + r(3) * 14)) % 1100 + 1100) % 1100, s: 2 + r(4) * 4, a: 0.25 + r(5) * 0.5 };
  });

  return (
    <AbsoluteFill style={{ background: '#1a1b1d', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 960px', scale: `${zoom}` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...camera(fx, fy, s) }}>
        {/* lobby wall and ceiling lights */}
        <Steel style={{ left: -400, top: -400, width: 1880, height: 2700 }} tone={['#3e4044', '#6f7378', '#36383b']} bands={[22, 40, 58, 76]} seed={2} />
        <div style={{ position: 'absolute', left: -400, top: -400, width: 1880, height: 560, background: 'linear-gradient(180deg,#111214,#1d1e21)' }} />
        {[230, 850].map((x) => (
          <React.Fragment key={x}>
            <div style={{ position: 'absolute', left: x - 50, top: 120, width: 100, height: 26, borderRadius: '50%', background: '#fffaf0', boxShadow: '0 0 30px 10px rgba(255,246,225,.8)' }} />
            <div style={{ position: 'absolute', left: x - 200, top: 140, width: 400, height: 1500, background: 'linear-gradient(180deg, rgba(255,246,225,.22), transparent 70%)', clipPath: 'polygon(42% 0, 58% 0, 100% 100%, 0 100%)', mixBlendMode: 'screen' }} />
          </React.Fragment>
        ))}
        {/* the lit sign above the doors, and its glow on the steel */}
        <div style={{ position: 'absolute', left: 540 - 420, top: 20, width: 840, height: 300, background: 'radial-gradient(closest-side, rgba(255,214,150,.45), transparent)', opacity: sign, mixBlendMode: 'screen' }} />
        <div style={{ position: 'absolute', left: 540 - 230, top: 118, width: 460, height: 92, borderRadius: 6, background: '#0d0a07', border: '2px solid #6a5636',
          boxShadow: `inset 0 0 18px rgba(0,0,0,.9), 0 0 ${40 * sign}px rgba(255,200,120,${0.45 * sign})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <span style={{ fontFamily: SERIF, fontWeight: 500, fontSize: 52, letterSpacing: '0.32em', marginLeft: '0.32em', color: sign > 0.5 ? '#fff4dc' : '#5c4a33',
            textShadow: `0 0 ${18 * sign}px rgba(255,196,110,${sign}), 0 0 ${46 * sign}px rgba(255,170,70,${0.8 * sign})` }}>GIVEAWAY</span>
        </div>
        {/* polished floor */}
        <div style={{ position: 'absolute', left: -400, top: FY + FH - 10, width: 1880, height: 900, background: 'linear-gradient(180deg,#2b2c2f,#0d0d0e 60%)' }} />
        <div style={{ position: 'absolute', left: OX, top: FY + FH - 10, width: OW, height: 500, background: `linear-gradient(180deg, rgba(255,214,150,${0.35 * open}), transparent 70%)`, filter: 'blur(14px)' }} />
        {/* frame */}
        <div style={{ position: 'absolute', left: FX, top: FY, width: FW, height: FH, borderRadius: 8, background: 'linear-gradient(90deg,#2a2c2f,#5b5e62 20%,#25272a 50%,#5b5e62 80%,#2a2c2f)', boxShadow: '0 0 0 2px #0c0c0d, 0 40px 80px rgba(0,0,0,.6)' }} />
        {/* the opening: the cabin behind, the doors in front */}
        <div style={{ position: 'absolute', left: OX, top: OY, width: OW, height: OH, overflow: 'hidden', background: '#000' }}>
          {/* cabin */}
          <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(90% 60% at 50% 38%, #8a6f52, #4a3a2c 55%, #1c1611)' }} />
          <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: 150, background: 'linear-gradient(90deg,#120e0b,#3a2e24)', clipPath: 'polygon(0 0,100% 6%,100% 86%,0 100%)' }} />
          <div style={{ position: 'absolute', right: 0, top: 0, bottom: 0, width: 150, background: 'linear-gradient(270deg,#120e0b,#3a2e24)', clipPath: 'polygon(0 6%,100% 0,100% 100%,0 86%)' }} />
          <div style={{ position: 'absolute', left: 150, right: 150, top: 20, height: 46, borderRadius: 10, background: '#fff3dc', boxShadow: '0 0 60px 20px rgba(255,226,170,.7)' }} />
          <div style={{ position: 'absolute', left: 150, right: 150, top: 60, height: 1100, background: 'linear-gradient(180deg, rgba(255,232,190,.35), transparent 85%)', clipPath: 'polygon(20% 0,80% 0,100% 100%,0 100%)', mixBlendMode: 'screen' }} />
          <div style={{ position: 'absolute', left: 0, right: 0, top: OH - 300, bottom: 0, background: 'linear-gradient(180deg,#2c231b,#0f0c09)', clipPath: 'polygon(14% 0,86% 0,100% 100%,0 100%)' }} />
          <div style={{ position: 'absolute', left: 150, right: 150, top: 820, height: 10, borderRadius: 5, background: 'linear-gradient(90deg,#6d5a44,#d8b98a,#6d5a44)', opacity: 0.8 }} />
          {/* plinth */}
          <div style={{ position: 'absolute', left: PLX - OX - 270, top: PLY - OY - 6, width: 540, height: 40, borderRadius: '50%', background: 'linear-gradient(180deg,#6b625a,#3a342f)' }} />
          <div style={{ position: 'absolute', left: PLX - OX - 270, top: PLY - OY + 14, width: 540, height: OH - (PLY - OY + 14), background: 'linear-gradient(90deg,#17140f,#3b342c 40%,#2a241e 60%,#120f0b)' }} />
          {/* dust in the light */}
          {dust.map((d, i) => <div key={i} style={{ position: 'absolute', left: d.x - OX, top: d.y - OY, width: d.s, height: d.s, borderRadius: d.s, background: '#ffe9c4', opacity: d.a * open, filter: 'blur(1px)' }} />)}
          <Laptop t={t} open={lid} on={on} flips={C.flips} x={PLX - OX} y={PLY - OY} />
          {/* the doors */}
          <Steel style={{ left: -open * (OW / 2 - 6), top: 0, width: OW / 2, height: OH, boxShadow: 'inset -3px 0 4px rgba(0,0,0,.5)' }} tone={['#8f9398', '#c9ccd0', '#74787d']} bands={[24, 58, 83]} smooth />
          <Steel style={{ left: OW / 2 + open * (OW / 2 - 6), top: 0, width: OW / 2, height: OH, boxShadow: 'inset 3px 0 4px rgba(0,0,0,.5)' }} tone={['#74787d', '#c9ccd0', '#8f9398']} bands={[24, 58, 83]} smooth seed={2} />
          {/* light spilling through the gap */}
          <div style={{ position: 'absolute', left: OW / 2 - 40 - open * OW / 2, width: 80 + open * OW, top: 0, bottom: 0, background: 'radial-gradient(closest-side, rgba(255,226,170,.55), transparent)', opacity: Math.sin(Math.PI * Math.min(1, open * 1.4)) * 0.9, mixBlendMode: 'screen' }} />
        </div>
      </div>
      </div>
      {titles && <Titles t={t} />}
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

// The opening words, set low over the dark plinth: "This Christmas / a free website", then
// "Designed · Built · Launched / for one lucky business", each word as it is said.
const Titles: React.FC<{ t: number }> = ({ t }) => {
  const inn = (a: number, d = 0.45) => ease.out(prog(t, a, a + d));
  const g1 = inn(said('offer', 'christmas') - 0.15) * (1 - ease.inOut(prog(t, L.who.start - 0.25, L.who.start + 0.1)));
  const g2 = inn(L.who.start - 0.05) * (1 - ease.inOut(prog(t, C.phoneIn - 0.45, C.phoneIn - 0.1)));
  const free = inn(said('offer', 'free') - 0.1, 0.5);
  const words = [['Designed', 'designed'], ['Built', 'built'], ['Launched', 'launched']] as const;
  const lucky = inn(said('who', 'for one') - 0.1, 0.5);
  const shade = { textShadow: '0 4px 30px rgba(0,0,0,.85)' };
  return (
    <>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1400, textAlign: 'center', opacity: g1 }}>
        <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontWeight: 500, fontSize: 66, color: '#f1d9a8', translate: `0 ${(1 - g1) * 20}px`, ...shade }}>This Christmas</div>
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
