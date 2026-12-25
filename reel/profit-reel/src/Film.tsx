import React from 'react';
import { AbsoluteFill, Img, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions, HITS } from './Captions';
import shutter from './shutter.json';
import { Flow, I, Icon, Money, Order, PH, PW, Products, Store } from './ui';
import { BOOKS, C, GRAD, SANS, SHOP, V, clamp, ease, go, keys, mix, prog, quad, shopTime, usd } from './lib';

/* ------------------------------------------------------------------ when things happen (all from the voice) */
const T = {
  lift: V.today.start + 0.42, money: V.track.start - 0.5, products: V.products.start - 0.25, flow: V.strategy.start - 0.25, known: V.strategy.start + 0.75, decide: V.strategy.start + 1.35,
  guess: V.guess.start, refract: V.refract.start - 0.25, open: V.notjust.start - 0.05, thrive: V.help.start - 0.25, close: V.contact.start - 0.3, dm: V.dm.start,
};
const PX = (1080 - PW) / 2, PY = 250;                                         // where the screens sit

/* ------------------------------------------------------------------ the night sky of refract-tech.com */
const STARS = Array.from({ length: 90 }, (_, i) => ({ x: random('x' + i) * 1080, y: random('y' + i) * 1920, r: 1 + random('r' + i) * 2.2, p: random('p' + i) * 6 }));
const Sky: React.FC<{ t: number }> = ({ t }) => {
  const warm = keys(t, [[V.why.start, 0.25], [V.why.end - 0.2, 0.05], [T.lift, 0.75], [T.money, 0.6], [T.refract, 0.7], [T.thrive, 1], [T.close, 0.8]]), d = Math.sin(t * 0.35);
  return (
    <AbsoluteFill style={{ background: `linear-gradient(180deg, #0E0E27, ${C.navy} 45%, #17163A)` }}>
      <div style={{ position: 'absolute', left: -300 + d * 90, top: 80, width: 1200, height: 1000, background: 'radial-gradient(closest-side, rgba(124,72,245,.8), rgba(113,61,232,0))', opacity: 0.5 + warm * 0.5 }} />
      <div style={{ position: 'absolute', left: 280 - d * 120, top: 780, width: 1200, height: 1050, background: 'radial-gradient(closest-side, rgba(255,144,107,.5), rgba(182,108,250,.24) 55%, rgba(182,108,250,0))', opacity: warm }} />
      <svg width={1080} height={1920} style={{ position: 'absolute' }}>{STARS.map((s, i) => <circle key={i} cx={s.x} cy={(s.y - t * 7 * s.r + 1920) % 1920} r={s.r} fill="#E9E2FF" opacity={0.25 + 0.3 * Math.sin(t * 1.4 + s.p)} />)}</svg>
    </AbsoluteFill>
  );
};
const three = (dir: string, i: number) => staticFile(`3d/${dir}/${String(i).padStart(4, '0')}.webp`);
const chip: React.CSSProperties = { position: 'absolute', display: 'flex', alignItems: 'center', gap: 16, background: 'rgba(27,26,64,.9)', border: '2px solid rgba(182,108,250,.45)', borderRadius: 99, padding: '16px 30px', fontFamily: SANS, color: C.cloud, fontWeight: 700, fontSize: 34, boxShadow: '0 24px 50px -16px rgba(4,3,24,.8)', whiteSpace: 'nowrap' };

/* ------------------------------------------------------------------ 0 to 12 s: the shop */
const Shop: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const out = go(t, T.lift + 0.25, 0.75, ease.inOut);
  if (out >= 1) return null;
  const Q: [string, number, number, number][] = [['Stock?', 150, 1100, V.lira.start + 0.1], ['Rent?', 700, 1170, V.lira.start + 0.42], ['Ads?', 408, 1168, V.lira.start + 0.74]];
  return (
    <AbsoluteFill style={{ opacity: 1 - prog(out, 0.35, 1), scale: String(1 + out * 0.25), filter: out > 0 ? `blur(${out * 14}px)` : undefined }}>
      <Img src={three('story', clamp(f, 0, 371))} style={{ position: 'absolute', width: 1080, height: 1920 }} />
      {t < 3.5 && (
        <div style={{ ...chip, left: 690, top: 676, opacity: 1 - prog(t, 3.0, 3.3) }}><i style={{ width: 18, height: 18, borderRadius: 9, background: C.coral }} />Sales today</div>
      )}
      {t < 3.5 && (() => { const k = (d: number) => go(t, 0.35 + d, 0.45, ease.back), dot = (l: number, y: number, r: number, d: number) => <i style={{ position: 'absolute', left: l, top: y, width: r, height: r, borderRadius: r, background: '#fff', scale: String(k(d)) }} />; return (
        <div style={{ position: 'absolute', inset: 0, opacity: 1 - prog(t, 3.0, 3.3), translate: `0 ${Math.sin(t * 2) * 7}px` }}>
          {dot(262, 598, 24, 0)}{dot(224, 548, 36, 0.1)}
          <div style={{ ...chip, left: 84, top: 424, background: '#fff', border: 'none', color: C.navy, fontSize: 44, padding: '22px 38px', transformOrigin: '30% 100%', scale: String(k(0.2)) }}>Where did the money go?</div>
        </div>); })()}
      {Q.map(([w, x, y, a]) => t > a && t < V.why.start + 0.2 && (
        <div key={w} style={{ ...chip, left: x, top: y - 26 * (t - a), fontSize: 42, borderColor: 'rgba(255,144,107,.7)', opacity: go(t, a, 0.3) * (1 - prog(t, V.why.start - 0.25, V.why.start + 0.1)), scale: String(0.7 + 0.3 * go(t, a, 0.45, ease.back)) }}>{w}</div>
      ))}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the shutter becomes the website; orders come in day and night */
const ORDERS = [
  { item: 'coffee', name: 'Coffee × 2', price: '$18', city: 'Beirut', time: '9:12 AM', m: 552 }, { item: 'soap', name: 'Soap × 3', price: '$18', city: 'Tripoli', time: '2:40 PM', m: 880 },
  { item: 'candle', name: 'Candle', price: '$14', city: 'Zahle', time: '9:05 PM', m: 1265 }, { item: 'oil', name: 'Olive oil × 4', price: '$48', city: 'Saida', time: '3:12 AM', m: 1632 },
];
const OT = [V.online.start + 0.55, V.website.start + 0.1, V.website.start + 0.75, V.website.start + 1.4];
const Site: React.FC<{ t: number; f: number }> = ({ t, f }) => {
  const a = T.lift, end = T.money + 0.62;
  if (t < a || t > end) return null;
  const sh = shutter[Math.min(379, f)], k = go(t, a, 0.95, ease.inOut), cut = mix(0.148, 0.105, prog(f / 30, 10.84, 12));
  const lerp = (p: number[], q: number[], x: number) => [mix(p[0], q[0], x), mix(p[1], q[1], x)];
  const from = [lerp(sh[0], sh[3], cut), lerp(sh[1], sh[2], cut), sh[2], sh[3]];
  const sw = 14 * Math.sin((t - a) * 1.1) * k, to = [[PX, PY + 92 + sw], [PX + PW, PY + 92 - sw], [PX + PW - sw * 0.5, PY + PH + sw * 0.6], [PX + sw * 0.5, PY + PH - sw * 0.6]];
  const q = from.map((p, i) => lerp(p, to[i], k)), h = PW * ((q[3][1] - q[0][1] + q[2][1] - q[1][1]) / (q[1][0] - q[0][0] + q[2][0] - q[3][0]));
  const x = go(t, T.money, 0.6, ease.inOut), press = OT.reduce((m, o) => m + Math.exp(-(((t - o + 0.05) / 0.09) ** 2)), 0);
  const min = keys(t, [[OT[0] - 0.2, 552], [OT[1], 880], [OT[2], 1265], [OT[3], 1632]]) % 1440, hh = Math.floor(min / 60), mm = String(Math.floor(min % 60)).padStart(2, '0'), night = hh >= 19 || hh < 6;
  const n = OT.filter((o) => t > o).length;
  return (
    <AbsoluteFill style={{ perspective: 1800 }}>
      <AbsoluteFill style={{ transformStyle: 'preserve-3d', transform: `translateY(${-x * 1750}px) translateZ(${x * 160}px) rotateX(${-x * 24}deg)` }}>
        <div style={{ position: 'absolute', transformOrigin: '0 0', transform: quad(PW, h, q), opacity: go(t, a, 0.2, ease.out), filter: 'drop-shadow(0 60px 70px rgba(4,3,24,.6))' }}>
          <Store h={h} cart={n} press={clamp(press)} scroll={keys(t, [[V.online.start + 0.75, 0], [V.website.start + 0.2, 330], [V.website.end - 0.4, 610]])} />
        </div>
        {ORDERS.map((o, i) => {
          const b = OT[i], g = go(t, b, 0.55, ease.back); if (t < b) return null;
          const back = OT.reduce((s, c, j) => (j > i ? s + go(t, c, 0.5) : s), 0);
          return <div key={i} style={{ position: 'absolute', left: 140, top: 1040 - back * 118, transform: `translateY(${(1 - g) * 70}px) scale(${(0.86 + 0.14 * g) * (1 - back * 0.055)})`, opacity: clamp(g * 1.5) * (1 - clamp(back - 2)), zIndex: 10 + i }}><Order {...o} /></div>;
        })}
        <div style={{ ...chip, left: 540, top: 236, fontSize: 48, padding: '18px 38px', translate: '-50% 0', scale: String(go(t, OT[0] - 0.1, 0.5, ease.back)), fontVariantNumeric: 'tabular-nums', background: night ? 'rgba(20,19,52,.96)' : 'rgba(113,61,232,.96)' }}>
          {night ? <Icon d={I.moon} s={42} c="#FFD9A0" /> : <i style={{ width: 32, height: 32, borderRadius: 99, background: '#FFD27A', boxShadow: '0 0 24px #FFD27A' }} />}{((hh + 11) % 12) + 1}:{mm} {hh < 12 ? 'AM' : 'PM'}<span style={{ color: '#FFB59B' }}>Open 24/7</span>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ screens arrive from depth and leave past the camera */
const Shot: React.FC<{ t: number; a: number; b: number; from?: number; children: React.ReactNode }> = ({ t, a, b, from = 1, children }) => {
  if (t < a || t > b + 0.45) return null;
  const i = go(t, a, 0.75), o = go(t, b, 0.45, ease.in), w = Math.sin((t - a) * 1.2);
  return (
    <AbsoluteFill style={{ perspective: 1700, perspectiveOrigin: '50% 40%' }}>
      <div style={{ position: 'absolute', left: PX, top: PY, width: PW, height: PH, transformStyle: 'preserve-3d', opacity: prog(i, 0, 0.5) * (1 - prog(o, 0.3, 1)),
        transform: `translate3d(${(1 - i) * 420 * from - o * 380 * from}px, ${(1 - i) * 140}px, ${(1 - i) * -900 + o * 420}px) rotateY(${(1 - i) * -34 * from + w * 3.2 * from + o * 26 * from}deg) rotateX(${3.5 - (t - a) * 1.4}deg)`, filter: o > 0 ? `blur(${o * 10}px)` : undefined }}>{children}</div>
    </AbsoluteFill>
  );
};
/** Question marks crowd in on "guesswork" and are swept away. */
const Guess: React.FC<{ t: number }> = ({ t }) => {
  const a = T.guess - 0.12, s = T.guess + 0.42; if (t < a || t > s + 0.8) return null;
  const Q: [number, number, number][] = [[160, 420, 190], [800, 330, 230], [430, 620, 300], [130, 860, 230], [790, 850, 210], [480, 1010, 170]], sw = ease.inOut(prog(t, s, s + 0.5));
  return (
    <AbsoluteFill style={{ perspective: 1400 }}>
      <AbsoluteFill style={{ background: 'rgba(14,14,39,.62)', opacity: go(t, a, 0.25) * (1 - sw) }} />
      {Q.map(([x, y, z], i) => { const g = go(t, a + i * 0.045, 0.4, ease.back), hit = go(t, s + ((x + 100) / 1080) * 0.4, 0.42, ease.out); return (
        <div key={i} style={{ position: 'absolute', left: x, top: y, width: z, height: z, marginLeft: -40, borderRadius: '50%', display: 'grid', placeItems: 'center', fontFamily: SANS, fontWeight: 800, fontSize: z * 0.62, color: '#fff', background: 'radial-gradient(circle at 32% 26%, #FFC3AC, #FF906B 42%, #B8568F)', boxShadow: '0 40px 60px -18px rgba(4,3,24,.75), inset 0 3px 0 rgba(255,255,255,.4)', opacity: clamp(g) * (1 - hit), filter: `blur(${hit * 14}px)`, transform: `translate(${hit * 460}px, ${Math.sin(t * 3 + i) * 12 - hit * 90}px) rotateY(${Math.sin(t * 4 + i * 2) * 28 + hit * 130}deg) scale(${g})` }}>?</div>); })}
      <div style={{ position: 'absolute', top: 120, height: 1220, width: 26, left: mix(-160, 1240, sw), background: 'linear-gradient(180deg, transparent, #fff 20%, #fff 80%, transparent)', filter: 'blur(5px)', boxShadow: `0 0 120px 60px ${C.purple}`, opacity: sw > 0 && sw < 1 ? 0.95 : 0 }} />
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ Refract: the website opens up into everything behind it */
const Word: React.FC<{ s: number }> = ({ s }) => <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: s, letterSpacing: '-.035em', color: '#fff', whiteSpace: 'nowrap' }}>Refract <span style={{ color: C.coral }}>Tech</span></span>;
const Layers: React.FC<{ t: number }> = ({ t }) => {
  const a = T.refract, b = T.thrive; if (t < a || t > b + 0.4) return null;
  const i = go(t, a, 0.8), op = go(t, T.open, 1.0, ease.inOut), o = go(t, b - 0.05, 0.42, ease.in), full = 90;
  const L: [string, React.ReactNode][] = [['Your store', <Store key="s" />], ['Your sales', <Money key="m" t={full} a={0} />], ['Your stock', <Products key="p" t={full} a={0} />], ['Your money', <Flow key="f" t={full} a={0} known={0} decide={0} />]];
  return (
    <AbsoluteFill style={{ opacity: 1 - o, scale: String(1 + o * 0.3), filter: o > 0 ? `blur(${o * 12}px)` : undefined }}>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 236, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 28, opacity: go(t, a + 0.12, 0.4), translate: `0 ${(1 - go(t, a + 0.12, 0.6)) * -50}px` }}><Img src={staticFile('brand/r-mark.png')} style={{ height: 100 }} /><Word s={82} /></div>
      <AbsoluteFill style={{ perspective: 2600, perspectiveOrigin: '50% 40%' }}>
        <div style={{ position: 'absolute', left: mix(540, 400, op) - PW / 2, top: 830 - PH / 2, width: PW, height: PH, transformStyle: 'preserve-3d', transform: `translateZ(${(1 - i) * -1200}px) scale(${mix(0.74, 0.5, op)}) rotateX(${mix(14, 58, op)}deg) rotateZ(${mix(0, -34, op) + (t - a) * -1.2}deg)`, opacity: i }}>
          {L.map(([n, el], j) => <div key={n} style={{ position: 'absolute', inset: 0, transform: `translateZ(${op * (1.5 - j) * 400 - j * 2}px)`, opacity: j ? prog(op, 0.02, 0.2) : 1, boxShadow: `0 0 ${60 * op}px rgba(182,108,250,.45)`, borderRadius: 42 }}>{el}</div>)}
        </div>
      </AbsoluteFill>
      {L.map(([n], j) => { const k = go(t, T.open + 0.35 + j * 0.1, 0.5, ease.back); return k > 0 && (
        <div key={n} style={{ ...chip, right: 78, top: 520 + j * 176, fontSize: 38, opacity: clamp(k), translate: `${(1 - k) * 90}px 0` }}><i style={{ width: 20, height: 20, borderRadius: 9, background: GRAD }} />{n}</div>); })}
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ the same shop, doing well */
const Thrive: React.FC<{ t: number }> = ({ t }) => {
  const a = T.thrive - 0.1, b = T.close; if (t < a || t > b + 0.5) return null;
  const i = go(t, a, 0.7), o = go(t, b, 0.5, ease.inOut), n = Math.round((shopTime(t) - SHOP.help.start + 0.35) * 30), p = V.profit.start - 0.1, k = go(t, p, 0.6, ease.back), c = ease.out(prog(t, p + 0.05, p + 1.05));
  return (
    <AbsoluteFill style={{ opacity: prog(i, 0, 0.4) * (1 - o), scale: String(mix(0.86, 1, i) + o * 0.1), filter: o > 0 ? `blur(${o * 12}px)` : undefined }}>
      <Img src={three('thrive', clamp(n, 0, 125))} style={{ position: 'absolute', width: 1080, height: 1920 }} />
      <div style={{ position: 'absolute', left: 250, top: 236, width: 580, height: 186, borderRadius: 42, background: `linear-gradient(120deg, ${C.violet}, #9A5AF3 52%, #F58D7E)`, border: '2px solid rgba(255,255,255,.4)', boxShadow: '0 50px 80px -30px rgba(4,3,24,.9)', padding: '24px 38px', fontFamily: SANS, color: '#fff', opacity: clamp(k), translate: `0 ${(1 - k) * 90}px`, display: k > 0 ? 'block' : 'none' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 31, fontWeight: 600 }}><span>Net profit</span><span style={{ fontSize: 24, opacity: 0.85 }}>Sample data</span></div>
        <div style={{ fontSize: 88, fontWeight: 800, letterSpacing: '-.04em', lineHeight: 1.1, fontVariantNumeric: 'tabular-nums' }}>{usd(BOOKS.profit * c)}</div>
      </div>
    </AbsoluteFill>
  );
};

/* ------------------------------------------------------------------ logo and call to action */
const Close: React.FC<{ t: number }> = ({ t }) => {
  const a = T.close + 0.1; if (t < a) return null;
  const k = go(t, a, 1.0), url = 'refract-tech.com', typed = url.slice(0, Math.round(prog(t, a + 0.55, V.contact.end - 0.3) * url.length)), bar = go(t, a + 0.35, 0.6, ease.back), dm = go(t, T.dm - 0.05, 0.6, ease.back), ring = (d: number) => go(t, a + d, 1.5, ease.out);
  const shine = prog(t, a + 0.75, a + 1.5), shine2 = prog(t, V.dm.end + 0.3, V.dm.end + 1.1), tap = Math.exp(-(((t - V.dm.start - 0.95) / 0.1) ** 2)), pulse = 0.5 + 0.5 * Math.sin((t - T.dm) * 4.2), rise = Math.min(0, -8 * Math.sin(t * 1.1));
  const sheen = (x: number) => ({ WebkitMaskImage: `url(${staticFile('brand/r-mark.png')})`, WebkitMaskSize: '100% 100%', background: `linear-gradient(105deg, transparent ${x * 160 - 45}%, rgba(255,255,255,.95) ${x * 160 - 30}%, transparent ${x * 160 - 15}%)` });
  return (
    <AbsoluteFill>
      {[0, 0.16, 0.32].map((d) => <div key={d} style={{ position: 'absolute', left: 540, top: 470, width: 1500 * ring(d), height: 1500 * ring(d), translate: '-50% -50%', borderRadius: '50%', border: `${3 + 22 * (1 - ring(d))}px solid ${d === 0.16 ? C.coral : C.purple}`, opacity: 0.55 * (1 - ring(d)) }} />)}
      <div style={{ position: 'absolute', left: 540, top: 470, width: 1100, height: 1100, translate: '-50% -50%', background: 'radial-gradient(closest-side, rgba(182,108,250,.55), rgba(255,144,107,.14) 55%, transparent)', opacity: k * (0.8 + 0.2 * Math.sin(t * 2)), scale: String(0.6 + 0.4 * k) }} />
      <AbsoluteFill style={{ perspective: 1300 }}>
        <div style={{ position: 'absolute', left: 540 - 193, top: 300 + rise, width: 386, height: 333, transform: `translateZ(${(1 - k) * 700}px) rotateY(${(1 - k) * -150 + Math.sin(t * 0.9) * 7}deg)`, opacity: prog(k, 0, 0.35), filter: `drop-shadow(0 40px 50px rgba(4,3,24,.6)) blur(${(1 - k) * 12}px)` }}>
          <Img src={staticFile('brand/r-mark.png')} style={{ width: '100%', height: '100%' }} />{[shine, shine2].map((x, i) => x > 0 && x < 1 && <div key={i} style={{ position: 'absolute', inset: 0, ...sheen(x) }} />)}
        </div>
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, top: 672, textAlign: 'center', opacity: go(t, a + 0.3, 0.5), letterSpacing: `${(1 - go(t, a + 0.3, 0.9)) * 0.12}em` }}><Word s={128} /></div>
      <div style={{ position: 'absolute', left: 150, top: 892, width: 780, height: 136, borderRadius: 99, background: '#fff', color: C.navy, fontFamily: SANS, fontWeight: 700, fontSize: 62, letterSpacing: '-.02em', display: 'flex', alignItems: 'center', gap: 24, padding: '0 22px 0 40px', boxShadow: '0 40px 70px -24px rgba(4,3,24,.85)', opacity: clamp(bar), scale: String(0.8 + 0.2 * bar) }}>
        <Icon d={I.globe} s={56} c={C.violet} /><span style={{ flex: 1 }}>{typed}{t < V.contact.end && <i style={{ display: 'inline-block', width: 5, height: 60, background: C.violet, marginLeft: 6, verticalAlign: '-10px', opacity: Math.sin(t * 14) > -0.2 ? 1 : 0 }} />}</span>
        <span style={{ width: 94, height: 94, borderRadius: 99, background: GRAD, display: 'grid', placeItems: 'center', scale: String(go(t, V.contact.end - 0.3, 0.4, ease.back)) }}><Icon d={I.arrow} s={50} c="#fff" w={2.8} /></span>
      </div>
      {t > T.dm - 0.05 && <div style={{ position: 'absolute', left: 230, top: 1066, width: 620, height: 136, borderRadius: 99, background: GRAD, color: '#fff', fontFamily: SANS, fontWeight: 700, fontSize: 56, letterSpacing: '-.02em', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24, boxShadow: `0 40px 70px -24px rgba(4,3,24,.85), 0 0 0 ${10 + pulse * 14}px rgba(182,108,250,${0.28 * (1 - pulse)})`, opacity: clamp(dm), scale: String((0.75 + 0.25 * dm) * (1 - 0.06 * tap)) }}><Icon d={I.chat} s={62} c="#fff" w={2.3} />Send us a DM</div>}
    </AbsoluteFill>
  );
};

export const Film: React.FC = () => {
  const f = useCurrentFrame(), { fps } = useVideoConfig(), t = f / fps, s = shopTime(t), sf = Math.round(s * 30);
  const hit = HITS.reduce((m, h) => m + (t > h - 0.06 ? go(t, h - 0.06, 0.1, ease.out) * Math.exp(-Math.max(0, t - h - 0.04) * 5) : 0), 0);                     // a small push on every stressed word
  return (
    <AbsoluteFill style={{ background: C.navy, overflow: 'hidden' }}>
      <Sky t={t} />
      <AbsoluteFill style={{ scale: String(1 + 0.022 * clamp(hit)), transformOrigin: '50% 40%' }}>
      <Shop t={t} f={sf} />
      <Shot t={t} a={T.money + 0.05} b={T.products - 0.1}><Money t={t} a={T.money + 0.1} /></Shot>
      <Shot t={t} a={T.products} b={T.flow - 0.1} from={-1}><Products t={t} a={T.products + 0.2} /></Shot>
      <Shot t={t} a={T.flow} b={T.refract - 0.32}><Flow t={t} a={T.flow + 0.15} known={T.known} decide={T.decide} /></Shot>
      <Site t={t} f={sf} />
      <Guess t={t} />
      <Layers t={t} />
      <Thrive t={t} />
      <Close t={t} />
      </AbsoluteFill>
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 690, background: 'linear-gradient(180deg, rgba(14,14,39,0), rgba(14,14,39,.72) 38%, rgba(14,14,39,.72))', opacity: t < T.lift ? 0.9 : 0.55 }} />
      {s > 10.9 && s < 12.9 && <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 700, background: 'linear-gradient(180deg, rgba(14,14,39,0), rgba(14,14,39,.9) 11%, rgba(14,14,39,.9) 40%, rgba(14,14,39,.55))', opacity: go(s, 10.95, 0.35, ease.out) * (1 - prog(s, 12.2, 12.8)) }} />}
      <Captions t={t} />
    </AbsoluteFill>
  );
};
