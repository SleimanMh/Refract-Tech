// What the laptops' screens show, drawn at 1440 × 900 and pinned into the real screens.
// NewTab: the address being typed. Site: the page loading, then building itself in step with the voice:
// a wireframe on "designed", code on "built", the live site on "launched", then the finished page shines.
import React from 'react';
import { ITALIC, LED, SANS, SERIF } from './fonts';
import { C, clamp, ease, prog } from './lib';

export const PW = 1440, PH = 900;
const INK = '#1d1c1a', PAPER = '#faf8f3', GOLD = '#a07a3c';
const URL = 'your-business.com';

const Dots = () => <>{['#ff5f57', '#febc2e', '#28c840'].map((c) => <i key={c} style={{ width: 16, height: 16, borderRadius: 8, background: c, display: 'block' }} />)}</>;
const Caret: React.FC<{ t: number; h: number }> = ({ t, h }) => (
  <span style={{ display: 'inline-block', width: Math.max(3, h / 16), height: h, marginLeft: 4, background: '#2a6df4', verticalAlign: 'middle', opacity: Math.floor(t * 2.4) % 2 ? 0.15 : 1 }} />
);

/** The address, typed one letter at a time across C.type. */
export const typed = (t: number) => URL.slice(0, Math.round(URL.length * clamp((t - C.type[0]) / (C.type[1] - C.type[0]))));

export const NewTab: React.FC<{ t: number }> = ({ t }) => {
  const s = typed(t);
  return (
    <div style={{ width: PW, height: PH, background: '#f3f1ec', position: 'relative', overflow: 'hidden' }}>
      <div style={{ height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', background: '#e4e1db' }}>
        <Dots />
        <div style={{ marginLeft: 30, width: 900, height: 40, borderRadius: 20, background: '#fff', boxShadow: '0 0 0 3px #2a6df4', display: 'flex', alignItems: 'center', paddingLeft: 24, fontFamily: SANS, fontWeight: 600, fontSize: 22, color: INK }}>
          {s}<Caret t={t} h={24} />
        </div>
      </div>
      <div style={{ position: 'absolute', left: 110, top: 250, fontFamily: SANS, fontWeight: 700, fontSize: 30, letterSpacing: '0.04em', color: '#8b877e' }}>Search or type a web address</div>
      <div style={{ position: 'absolute', left: 90, top: 310, width: 980, height: 150, borderRadius: 75, background: '#fff', boxShadow: '0 12px 40px rgba(0,0,0,.12)', display: 'flex', alignItems: 'center', paddingLeft: 60, fontFamily: SANS, fontWeight: 700, fontSize: 70, color: INK }}>
        {s}<Caret t={t} h={74} />
      </div>
    </div>
  );
};

// ---- the site, and how each part of it comes in
type Part = { k: string; x: number; y: number; w: number; h: number; label: string; body: React.ReactNode };
const PARTS: Part[] = [
  { k: 'logo', x: 70, y: 98, w: 300, h: 50, label: 'LOGO', body: <span style={{ fontFamily: SERIF, fontSize: 40, fontWeight: 700 }}>Your Business</span> },
  { k: 'nav', x: 800, y: 104, w: 340, h: 38, label: 'NAV', body: <div style={{ display: 'flex', gap: 44, fontFamily: SANS, fontWeight: 600, fontSize: 22, opacity: 0.8 }}><span>About</span><span>Services</span><span>Contact</span></div> },
  { k: 'kicker', x: 470, y: 214, w: 500, h: 40, label: 'TEXT', body: <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 24, letterSpacing: '0.4em', color: GOLD, textAlign: 'center', width: '100%' }}>THIS COULD BE YOU</div> },
  { k: 'h1', x: 280, y: 262, w: 880, h: 150, label: 'HEADLINE', body: <div style={{ fontFamily: SERIF, fontSize: 128, lineHeight: 1.1, textAlign: 'center', width: '100%', whiteSpace: 'nowrap' }}>Your business,</div> },
  { k: 'h2', x: 500, y: 410, w: 440, h: 150, label: 'HEADLINE', body: <div style={{ fontFamily: ITALIC, fontStyle: 'italic', fontSize: 140, lineHeight: 1, color: GOLD, textAlign: 'center', width: '100%' }}>online.</div> },
  { k: 'cta', x: 600, y: 590, w: 240, h: 66, label: 'BUTTON', body: <div style={{ width: '100%', height: '100%', borderRadius: 33, background: INK, color: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 700, fontSize: 24 }}>Get started →</div> },
  ...['Designed', 'Built', 'Launched'].map((name, i): Part => ({
    k: name, x: 260 + i * 320, y: 706, w: 280, h: 150, label: 'CARD',
    body: <div style={{ width: '100%', height: '100%', borderRadius: 18, background: '#f0ebe1', padding: '26px 28px', boxSizing: 'border-box' }}>
      <div style={{ width: 44, height: 44, borderRadius: 22, background: GOLD, color: PAPER, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: SANS, fontWeight: 800, fontSize: 22 }}>{i + 1}</div>
      <div style={{ fontFamily: SERIF, fontSize: 34, marginTop: 18 }}>{name}</div>
    </div>,
  })),
];

const CODE: [string, string][][] = [
  [['<', 't'], ['header', 't'], ['>', 't']],
  [['  <a ', 't'], ['class', 'a'], ['="logo">', 't'], ['Your Business', 'x'], ['</a>', 't']],
  [['  <nav>', 't'], ['About · Services · Contact', 'x'], ['</nav>', 't']],
  [['</header>', 't']],
  [['<main ', 't'], ['class', 'a'], ['="hero">', 't']],
  [['  <p ', 't'], ['class', 'a'], ['="kicker">', 't'], ['This could be you', 'x'], ['</p>', 't']],
  [['  <h1>', 't'], ['Your business,', 'x']],
  [['    <em>', 't'], ['online.', 'x'], ['</em></h1>', 't']],
  [['  <a ', 't'], ['class', 'a'], ['="btn">', 't'], ['Get started →', 'x'], ['</a>', 't']],
  [['</main>', 't']],
  [['<section ', 't'], ['class', 'a'], ['="cards">', 't']],
  [['  ', 'x'], ['Designed · Built · Launched', 'x']],
  [['</section>', 't']],
];
const TONE: Record<string, string> = { t: '#e7c98f', a: '#9cc3ff', x: '#ece9e2' };
const CODE_LEN = CODE.reduce((n, l) => n + l.reduce((m, [s]) => m + s.length, 0), 0);

const Code: React.FC<{ chars: number }> = ({ chars }) => {
  let left = chars;
  return (
    <div style={{ fontFamily: LED, fontSize: 25, lineHeight: '40px', whiteSpace: 'pre' }}>
      {CODE.map((line, i) => {
        if (left <= 0) return <div key={i}>&nbsp;</div>;
        const spans = line.map(([s, c], j) => { const v = s.slice(0, Math.max(0, left)); left -= s.length; return <span key={j} style={{ color: TONE[c] }}>{v}</span>; });
        return <div key={i}><span style={{ color: '#5d5a54', marginRight: 22 }}>{String(i + 1).padStart(2, ' ')}</span>{spans}</div>;
      })}
    </div>
  );
};

export const Site: React.FC<{ t: number }> = ({ t }) => {
  const [D, B, L, F] = C.flips;
  const load = prog(t, C.load[0], C.load[1]);
  const grid = ease.out(prog(t, C.load[1] - 0.2, C.load[1] + 0.4)) * (1 - ease.inOut(prog(t, L - 0.1, L + 0.3)));
  const code = ease.inOut(prog(t, B - 0.1, B + 0.25)) * (1 - ease.inOut(prog(t, L - 0.2, L + 0.15)));
  const flash = Math.sin(Math.PI * prog(t, L - 0.05, L + 0.4));
  const live = ease.outBack(prog(t, L, L + 0.35));
  const shine = prog(t, F + 0.5, F + 1.6);
  const sparks = Array.from({ length: 26 }, (_, i) => {
    const r = (n: number) => { const x = Math.sin(i * 91.7 + n * 47.3) * 43758.5453; return x - Math.floor(x); };
    const a = r(1) * Math.PI * 2, v = 260 + r(2) * 420, p = prog(t, L + r(3) * 0.15, L + 1.1 + r(4) * 0.4);
    return { x: 720 + Math.cos(a) * v * ease.out(p), y: 470 + Math.sin(a) * v * ease.out(p) + 160 * p * p, o: p > 0 && p < 1 ? 1 - p : 0, s: 6 + r(5) * 8, c: r(6) < 0.5 ? '#e7c98f' : '#fff3d6' };
  });
  return (
    <div style={{ width: PW, height: PH, background: PAPER, position: 'relative', overflow: 'hidden', color: INK }}>
      {/* the browser bar, and the load */}
      <div style={{ height: 64, display: 'flex', alignItems: 'center', gap: 14, padding: '0 26px', background: '#eceae6', position: 'relative' }}>
        <Dots />
        <div style={{ marginLeft: 30, flex: 1, height: 38, borderRadius: 19, background: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 16, fontFamily: SANS, fontWeight: 600, fontSize: 22, color: '#6a675f' }}>
          🔒 {URL}
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '4px 14px', borderRadius: 14, background: '#e3f4e6', color: '#1f8a3b', fontWeight: 800, fontSize: 17, letterSpacing: '0.08em', scale: `${live}`, opacity: clamp(live) }}>
            <i style={{ width: 9, height: 9, borderRadius: 5, background: '#28c840', display: 'block' }} />LIVE</span>
        </div>
        <div style={{ position: 'absolute', left: 0, bottom: 0, height: 4, width: `${ease.out(load) * 100}%`, background: GOLD, opacity: 1 - prog(t, C.load[1], C.load[1] + 0.25) }} />
      </div>
      {/* the designer's grid */}
      <div style={{ position: 'absolute', left: 60, right: 60, top: 64, bottom: 0, opacity: grid * 0.9,
        backgroundImage: 'repeating-linear-gradient(90deg, rgba(160,122,60,.09) 0 82px, transparent 82px 110px)' }} />
      {/* each part: a dashed wire, drawn on "designed", then the real thing on "built" */}
      {PARTS.map((p, i) => {
        const w = ease.out(prog(t, D - 0.1 + i * 0.06, D + 0.3 + i * 0.06));
        const f = ease.out(prog(t, B + 0.1 + i * 0.07, B + 0.4 + i * 0.07));
        return (
          <React.Fragment key={p.k}>
            <div style={{ position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, border: '2px dashed #b39a72', borderRadius: 8, background: 'rgba(179,154,114,.08)',
              clipPath: `inset(0 ${(1 - w) * 100}% 0 0)`, opacity: 1 - f }}>
              <span style={{ position: 'absolute', left: 10, top: 6, fontFamily: LED, fontSize: 16, letterSpacing: '0.12em', color: '#9b8461' }}>{p.label}</span>
            </div>
            <div style={{ position: 'absolute', left: p.x, top: p.y, width: p.w, height: p.h, display: 'flex', alignItems: 'center', opacity: f, translate: `0 ${(1 - f) * 18}px` }}>{p.body}</div>
          </React.Fragment>
        );
      })}
      {/* the code, written on "built" */}
      <div style={{ position: 'absolute', left: 700, top: 64, width: 740, bottom: 0, background: 'rgba(20,20,23,.96)', padding: '36px 40px', boxSizing: 'border-box',
        translate: `${(1 - code) * 760}px 0`, boxShadow: '-20px 0 60px rgba(0,0,0,.25)' }}>
        <div style={{ fontFamily: LED, fontSize: 18, letterSpacing: '0.2em', color: '#7d786f', marginBottom: 20 }}>index.html</div>
        <Code chars={CODE_LEN * ease.inOut(prog(t, B, L - 0.15))} />
      </div>
      {/* and live on "launched" */}
      <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(closest-side, #fffdf6, rgba(255,250,235,0))', opacity: flash * 0.85 }} />
      {sparks.map((s, i) => <div key={i} style={{ position: 'absolute', left: s.x, top: s.y, width: s.s, height: s.s, borderRadius: s.s, background: s.c, opacity: s.o, boxShadow: `0 0 ${s.s * 2}px ${s.c}` }} />)}
      <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${shine * 140 - 40}%, rgba(255,255,255,.75) ${shine * 140 - 25}%, transparent ${shine * 140 - 10}%)` }} />
    </div>
  );
};
