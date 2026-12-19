// The opening, on real footage (scripts/desk.py). Hands type "your-business.com" on a laptop; close on her finger
// as it comes down by the return key; then a laptop on a desk, where the page loads and builds itself as the
// voice says designed, built, launched. The desk is also the post's video on the phone, and the last shot:
// WIN a free website. `zoom` is an extra push about the frame's centre, for the match cuts into and out of the phone.
import React from 'react';
import { AbsoluteFill, Img, staticFile } from 'remotion';
import { NewTab, PH, PW, Site } from './Build';
import dk from './desk.json';
import { ITALIC, SANS, SERIF } from './fonts';
import { C, L, T, camera, clamp, ease, keys, prog, quad, said } from './lib';

const pad = (n: number) => String(n).padStart(3, '0');
const FS = 1920 / 720;                                        // footage px → frame px, filling the frame's height

/** A real screen, with its picture pinned to its corners (pushed out a hair to cover the green's edge). */
const Screen: React.FC<{ q: number[][]; fs?: number; top?: number; children: React.ReactNode }> = ({ q, fs = FS, top = 0, children }) => {
  const cx = q.reduce((s, p) => s + p[0], 0) / 4, cy = q.reduce((s, p) => s + p[1], 0) / 4;
  const out = q.map(([x, y]) => { const d = Math.hypot(x - cx, y - cy); return [(x + ((x - cx) / d) * 1.0) * fs, (y + ((y - cy) / d) * 1.0) * fs + top]; });
  return (
    <div style={{ position: 'absolute', left: 0, top: 0, width: PW, height: PH, transformOrigin: '0 0', transform: quad(PW, PH, out), overflow: 'hidden', borderRadius: 4 }}>
      <div style={{ filter: 'contrast(.94) brightness(.97) saturate(.95)' }}>{children}</div>
      {/* the glass */}
      <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(115deg, rgba(255,255,255,.1), transparent 35%, transparent 70%, rgba(255,255,255,.05))' }} />
    </div>
  );
};

// ---- 1 · typing
export const TypeShot: React.FC<{ t: number }> = ({ t }) => {
  const f = clamp(Math.round(t * dk.type.fps), 0, dk.type.frames - 1);
  const [w, h] = dk.type.size;
  const s = keys(t, [[0, 1.0], [C.cut, 1.07]], ease.inOut);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...camera((w * FS) / 2 - 40, 960, s) }}>
        <Img src={staticFile(`type/${pad(f)}.jpg`)} style={{ position: 'absolute', left: 0, top: 0, width: w * FS, height: h * FS }} />
        <Screen q={dk.type.quads[f]}><NewTab t={t} /></Screen>
        {/* the screen's light on the hands and keys */}
        <div style={{ position: 'absolute', left: -200, top: 900, width: 1100, height: 1000, background: 'radial-gradient(closest-side, rgba(235,240,255,.16), transparent)', mixBlendMode: 'screen' }} />
      </div>
    </AbsoluteFill>
  );
};

// ---- 2 · enter
export const EnterShot: React.FC<{ t: number }> = ({ t }) => {
  const e = dk.enter, f = clamp(Math.round(e.press - (C.enter - t) * e.fps), 0, e.frames - 1);
  const s = keys(t, [[C.cut, 1.0], [C.desk, 1.06]], ease.out);
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <Img src={staticFile(`enter/${pad(f)}.jpg`)} style={{ position: 'absolute', left: 540 - (e.size[0] * 1920) / e.size[1] / 2, top: 0, width: (e.size[0] * 1920) / e.size[1], height: 1920, scale: `${s}` }} />
    </AbsoluteFill>
  );
};

// ---- 3 · the desk. Shown whole: the clip is wide, so above and below it the wall and the desk carry on,
// mirrored, softened and falling off into shadow.
const FD = 1.6, TOP = 860 - 349 * FD;                         // the screen's centre sits at y 860
const deskFrame = (t: number) => clamp(Math.round((t - C.desk) * dk.desk.fps * 0.95), 0, dk.desk.frames - 1);

export const Desk: React.FC<{ t: number; zoom?: number }> = ({ t, zoom = 1 }) => {
  const f = deskFrame(t), [w, h] = dk.desk.size, H = h * FD;
  const q = dk.desk.quads[f];
  const W = L.who, E = L.end, out = C.phoneOut;
  const fx = (w * FD) / 2;
  const fy = keys(t, [[C.desk, 960], [W.end, 870], [out, 870], [out + 0.9, 930]], ease.inOut);
  const s = keys(t, [[C.desk, 1.0], [W.end, 1.22], [out, 1.25], [out + 0.9, 1.0], [T.duration, 1.04]], ease.inOut);
  const end = ease.out(prog(t, E.start - 0.25, E.start + 0.5));
  const lit = 0.75 + 0.25 * prog(t, C.flips[2] - 0.1, C.flips[2] + 0.3);
  const src = staticFile(`desk/${pad(f)}.jpg`);
  const img = { position: 'absolute', left: 0, width: w * FD, height: H } as const;
  return (
    <AbsoluteFill style={{ background: '#000', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', inset: 0, transformOrigin: '540px 960px', scale: `${zoom}` }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...camera(fx, fy, s) }}>
        {/* only the wall above, and only the desk below, are mirrored */}
        <Img src={src} style={{ ...img, top: TOP - H, scale: '1 -1', filter: 'blur(3px)', clipPath: `inset(0 0 ${H - 140 * FD}px 0)` }} />
        <Img src={src} style={{ ...img, top: TOP + H, scale: '1 -1', filter: 'blur(3px)', clipPath: `inset(${H - 50 * FD}px 0 0 0)` }} />
        <Img src={src} style={{ ...img, top: TOP }} />
        <div style={{ position: 'absolute', left: -200, width: w * FD + 400, top: TOP - H, height: H + 60, background: `linear-gradient(180deg, #000 ${((H - 150 * FD) / (H + 60)) * 100}%, rgba(0,0,0,.5) ${((H - 40 * FD) / (H + 60)) * 100}%, transparent)` }} />
        <div style={{ position: 'absolute', left: -200, width: w * FD + 400, top: TOP + H - 60, height: H, background: `linear-gradient(180deg, transparent, rgba(0,0,0,.55) ${(60 / H) * 100 + 4}%, #000 ${((60 + 50 * FD) / H) * 100}%)` }} />
        <Screen q={q} fs={FD} top={TOP}><Site t={t} /></Screen>
        {/* the screen's light on the keys and the desk */}
        <div style={{ position: 'absolute', left: q[3][0] * FD - 100, top: q[3][1] * FD + TOP - 30, width: (q[2][0] - q[3][0]) * FD + 200, height: 330,
          background: 'radial-gradient(60% 50% at 50% 0%, rgba(255,246,228,.3), transparent)', opacity: lit, mixBlendMode: 'screen' }} />
      </div>
      </div>
      {/* the last word */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: 620, background: 'linear-gradient(180deg, rgba(0,0,0,.6), transparent)', opacity: end }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 520, background: 'linear-gradient(0deg, rgba(0,0,0,.7), transparent)', opacity: end }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 96, textAlign: 'center', opacity: end, translate: `0 ${(1 - end) * 30}px`, filter: `blur(${(1 - end) * 10}px)` }}>
        <div style={{ fontFamily: SERIF, fontSize: 230, letterSpacing: '0.12em', color: '#fbf5ea', lineHeight: 1, textShadow: '0 10px 50px rgba(0,0,0,.55)', marginLeft: '0.12em' }}>WIN</div>
        <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontSize: 92, color: '#f1d9a8', marginTop: 0, textShadow: '0 6px 30px rgba(0,0,0,.6)' }}>a free website</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1700, textAlign: 'center', opacity: ease.out(prog(t, said('end', 'december') - 0.2, said('end', 'december') + 0.4)) }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 32, letterSpacing: '0.34em', color: '#fbf5ea', textShadow: '0 2px 16px rgba(0,0,0,.8)' }}>WINNER ANNOUNCED · 31.12</div>
        <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 28, letterSpacing: '0.12em', color: '#e7c98f', marginTop: 16, textShadow: '0 2px 16px rgba(0,0,0,.8)', opacity: ease.out(prog(t, said('end', 'thirty') - 0.1, said('end', 'thirty') + 0.5)) }}>refract-tech.com</div>
      </div>
    </AbsoluteFill>
  );
};

// The opening words, set low over the first shots: "This New Year / a free website", then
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
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1180, height: 740, background: 'linear-gradient(180deg, transparent, rgba(0,0,0,.66))', opacity: 1 - prog(t, C.phoneIn - 0.45, C.phoneIn - 0.1) }} />
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1480, textAlign: 'center', opacity: g1 }}>
        <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontWeight: 500, fontSize: 66, color: '#f1d9a8', translate: `0 ${(1 - g1) * 20}px`, ...shade }}>This New Year</div>
        <div style={{ fontFamily: SERIF, fontSize: 92, letterSpacing: '0.08em', color: '#fbf5ea', marginTop: 6, whiteSpace: 'nowrap', opacity: free,
          translate: `0 ${(1 - free) * 26}px`, filter: `blur(${(1 - free) * 8}px)`, ...shade }}>A FREE WEBSITE</div>
      </div>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 1500, textAlign: 'center', opacity: g2 }}>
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
