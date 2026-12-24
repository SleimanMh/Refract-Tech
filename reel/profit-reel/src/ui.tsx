// The product screens: the shop's website and the dashboards behind it. Real layouts, sized to be read on a phone.
import React from 'react';
import { Img, staticFile } from 'remotion';
import { AR, BOOKS, C, GRAD, SANS, clamp, ease, go, mix, num, prog, usd } from './lib';

export const PW = 900, PH = 1010;
export const goods = (n: string) => staticFile(`3d/products/${n}.webp`);
const row = (gap = 0, extra: React.CSSProperties = {}): React.CSSProperties => ({ display: 'flex', alignItems: 'center', gap, ...extra });
const glass: React.CSSProperties = { background: 'linear-gradient(160deg, rgba(62,54,128,.92), rgba(30,27,74,.94))', border: '1.5px solid rgba(182,108,250,.30)', boxShadow: '0 30px 60px -20px rgba(4,3,24,.75), inset 0 1px 0 rgba(255,255,255,.14)' };
export const Icon: React.FC<{ d: string; s?: number; c?: string; w?: number }> = ({ d, s = 36, c = 'currentColor', w = 2.2 }) => (
  <svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" style={{ flex: 'none' }}><path d={d} /></svg>
);
export const I = {
  bag: 'M6 8h12l1 12H5L6 8zM9 8V6a3 3 0 0 1 6 0v2', coin: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM14.8 9.2c-.5-1-1.6-1.4-2.8-1.4-1.500 0-2.700.700-2.700 2s1.100 1.800 2.700 2.100 2.800.900 2.800 2.200-1.300 2.100-2.800 2.100c-1.300 0-2.500-.500-3-1.600M12 6.300v11.400',
  out: 'M5 7h14v12H5zM5 11h14M9 4l3 3 3-3', up: 'M4 17l6-6 4 4 6-8M15 7h5v5', check: 'M5 12.500l4.500 4.500L19 7.500', lock: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z', arrow: 'M5 12h14M13 6l6 6-6 6', globe: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18zM3 12h18M12 3c3 3 3 15 0 18M12 3c-3 3-3 15 0 18', chat: 'M21 12a8 8 0 0 1-11.600 7.100L4 20l1-4.600A8 8 0 1 1 21 12z', box: 'M4 8l8-4 8 4v8l-8 4-8-4zM4 8l8 4 8-4M12 12v8', moon: 'M20 14A8 8 0 1 1 10 4a6.500 6.500 0 0 0 10 10z',
};

/* ---------------------------------------------------------------- the shop's website */
const ITEMS: [string, string, string][] = [['coffee', 'قهوة محمّصة', '$9'], ['soap', 'صابون بلدي', '$6'], ['mug', 'فنجان سيراميك', '$11'], ['jar', 'زعتر', '$7'], ['candle', 'شمعة', '$14'], ['oil', 'زيت زيتون', '$12']];
export const Store: React.FC<{ h?: number; scroll?: number; cart?: number; press?: number }> = ({ h = PH, scroll = 0, cart = 0, press = 0 }) => (
  <div style={{ width: PW, height: h, borderRadius: 40, overflow: 'hidden', background: C.cloud, color: C.navy, fontFamily: `${SANS}, ${AR}`, position: 'relative' }}>
    <div style={{ translate: `0 ${-scroll}px` }}>
      <div style={{ height: 150 }} />
      <div style={{ position: 'relative', margin: '0 28px', height: 430, borderRadius: 34, background: `linear-gradient(120deg, ${C.violet}, #8E55F0 45%, #F08A86)`, overflow: 'hidden' }}>
        <div style={{ position: 'absolute', width: 420, height: 420, borderRadius: '50%', background: 'rgba(255,255,255,.16)', left: 20, top: 20 }} />
        <Img src={goods('oil')} style={{ position: 'absolute', left: 45, top: 25, height: 385 }} />
        <div dir="rtl" style={{ position: 'absolute', right: 48, top: 62, color: '#fff', fontFamily: AR }}>
          <div style={{ fontSize: 30, fontWeight: 600, opacity: 0.9 }}>الأكثر مبيعاً</div>
          <div style={{ fontSize: 76, fontWeight: 700, lineHeight: 1.15, marginTop: 4 }}>زيت زيتون<br />بلدي</div>
        </div>
        <div style={{ position: 'absolute', right: 48, bottom: 42, ...row(20) }}>
          <span style={{ fontSize: 50, fontWeight: 800, color: '#fff' }}>$12</span>
          <span style={{ background: '#fff', color: C.violet, borderRadius: 99, padding: '18px 34px', fontSize: 30, fontWeight: 800, scale: String(1 - 0.08 * press) }}>Add to cart</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, padding: 28 }}>
        {ITEMS.map(([k, n, p], i) => (
          <div key={k} style={{ background: '#fff', borderRadius: 30, padding: '10px 26px 26px', boxShadow: '0 14px 34px -18px rgba(60,40,140,.35)' }}>
            <div style={{ borderRadius: 24, margin: '16px -10px 14px', height: 236, background: ['#EFE8FF', '#FFE9E1', '#E9F3EC', '#FFF3DC', '#EFE8FF', '#FFE9E1'][i], display: 'grid', placeItems: 'center', overflow: 'hidden' }}><Img src={goods(k)} style={{ height: 206 }} /></div>
            <div style={row(0, { justifyContent: 'space-between' })}><span style={{ fontSize: 36, fontWeight: 800 }}>{p}</span><span dir="rtl" style={{ fontSize: 32, fontWeight: 600, fontFamily: AR }}>{n}</span></div>
          </div>
        ))}
      </div>
    </div>
    <div style={{ position: 'absolute', inset: '0 0 auto 0', height: 132, background: 'rgba(247,245,255,.96)', ...row(0, { justifyContent: 'space-between', padding: '0 44px' }) }}>
      <span style={{ fontSize: 50, fontWeight: 800, letterSpacing: '-.02em' }}>SHOP</span>
      <span style={row(12, { background: '#E9E3FA', borderRadius: 99, padding: '14px 28px', fontSize: 27, fontWeight: 600, color: '#5A5383' })}><Icon d={I.lock} s={25} w={2.6} />your website</span>
      <span style={{ position: 'relative' }}><Icon d={I.bag} s={54} /><b style={{ position: 'absolute', right: -14, top: -12, minWidth: 38, height: 38, borderRadius: 99, background: C.coral, color: '#fff', fontSize: 24, display: 'grid', placeItems: 'center', padding: '0 6px', scale: String(1 + 0.35 * press) }}>{cart}</b></span>
    </div>
  </div>
);

export const Order: React.FC<{ item: string; name: string; price: string; city: string; time: string; w?: number }> = ({ item, name, price, city, time, w = 800 }) => (
  <div style={{ width: w, height: 156, borderRadius: 38, background: 'rgba(255,255,255,.97)', boxShadow: '0 40px 70px -24px rgba(6,4,30,.8)', ...row(24, { padding: '0 34px 0 18px' }), fontFamily: SANS, color: C.navy }}>
    <div style={{ width: 120, height: 120, borderRadius: 28, background: '#EFE8FF', overflow: 'hidden', display: 'grid', placeItems: 'center', flex: 'none' }}><Img src={goods(item)} style={{ height: 100 }} /></div>
    <div style={{ flex: 1 }}>
      <div style={{ fontSize: 38, fontWeight: 800, letterSpacing: '-.01em' }}>New order</div>
      <div style={{ fontSize: 29, fontWeight: 600, color: '#6B6594', marginTop: 4 }}>{name} · {city}</div>
    </div>
    <div style={{ textAlign: 'right' }}><div style={{ fontSize: 46, fontWeight: 800, color: '#159A65' }}>{price}</div><div style={{ fontSize: 28, fontWeight: 700, color: C.violet, marginTop: 2 }}>{time}</div></div>
  </div>
);

/* ---------------------------------------------------------------- panels behind the website */
export const Panel: React.FC<{ title: string; note?: string; children: React.ReactNode; h?: number }> = ({ title, note = 'Sample data', children, h = PH }) => (
  <div style={{ width: PW, height: h, borderRadius: 44, background: 'linear-gradient(165deg, rgba(40,34,96,.97), rgba(21,19,54,.98))', border: '2px solid rgba(182,108,250,.38)', boxShadow: '0 70px 120px -40px rgba(3,2,20,.9), inset 0 2px 0 rgba(255,255,255,.12)', padding: 34, fontFamily: SANS, color: C.cloud, position: 'relative' }}>
    <div style={row(0, { justifyContent: 'space-between', height: 62, padding: '0 8px 14px' })}>
      <span style={{ fontSize: 42, fontWeight: 700, letterSpacing: '-.02em' }}>{title}</span><span style={{ fontSize: 24, fontWeight: 600, color: C.ink3 }}>{note}</span>
    </div>
    {children}
  </div>
);
const Kpi: React.FC<{ t: number; a: number; label: string; v: string; d: string; icon: string; c: string; hero?: boolean }> = ({ t, a, label, v, d, icon, c, hero }) => {
  const k = go(t, a, 0.7);
  return (
    <div style={{ ...glass, borderRadius: 34, padding: '26px 30px', height: 214, ...(hero ? { background: `linear-gradient(130deg, ${C.violet}, #9A5AF3 55%, #F0898A)`, border: '1.500px solid rgba(255,255,255,.35)' } : {}), opacity: clamp(k * 1.6), transform: `translateZ(${(1 - k) * 420}px) translateY(${(1 - k) * 60}px)` }}>
      <div style={row(14, { fontSize: 31, fontWeight: 600, color: hero ? '#fff' : C.ink2 })}><span style={{ width: 52, height: 52, borderRadius: 17, background: hero ? 'rgba(255,255,255,.22)' : 'rgba(182,108,250,.18)', color: hero ? '#fff' : c, display: 'grid', placeItems: 'center' }}><Icon d={icon} s={32} w={2.5} /></span>{label}</div>
      <div style={{ fontSize: 74, fontWeight: 800, letterSpacing: '-.035em', lineHeight: 1.12, marginTop: 10, fontVariantNumeric: 'tabular-nums' }}>{v}</div>
      <div style={{ fontSize: 26, fontWeight: 600, color: hero ? '#FFE9E1' : C.ink3 }}>{d}</div>
    </div>
  );
};
const REV = [31, 34, 32, 37, 39, 38, 43, 41, 45, 48.25], EXP = [27.5, 29, 28, 30.5, 32, 31, 34, 33, 35.5, 36.9];
const path = (v: number[], w: number, h: number, lo: number, hi: number) => v.map((y, i) => [(i / (v.length - 1)) * w, h - ((y - lo) / (hi - lo)) * h]).reduce((d, [x, y], i, a) => d + (i ? ` C${(a[i - 1][0] + x) / 2} ${a[i - 1][1]} ${(a[i - 1][0] + x) / 2} ${y} ${x} ${y}` : `M${x} ${y}`), '');
export const Money: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const c = (i: number, d = 0.95) => ease.out(prog(t, a + 0.12 + i * 0.12, a + 0.12 + i * 0.12 + d)), w = 770, h = 210, g = ease.inOut(prog(t, a + 0.45, a + 1.65)), gr = c(4);
  const r = path(REV, w, h, 24, 50), e = path(EXP, w, h, 24, 50);
  return (
    <Panel title="This month">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 22, transformStyle: 'preserve-3d', perspective: 1400 }}>
        <Kpi t={t} a={a} label="Total sales" v={num(BOOKS.orders * c(0))} d="orders" icon={I.bag} c={C.purple} />
        <Kpi t={t} a={a + 0.12} label="Revenue" v={usd(BOOKS.revenue * c(1))} d="money in" icon={I.coin} c={C.green} />
        <Kpi t={t} a={a + 0.24} label="Expenses" v={usd(BOOKS.expenses * c(2))} d="money out" icon={I.out} c={C.coral} />
        <Kpi t={t} a={a + 0.36} label="Net profit" v={usd(BOOKS.profit * c(3))} d="what you keep" icon={I.up} c="#fff" hero />
      </div>
      <div style={{ ...glass, borderRadius: 34, marginTop: 22, padding: '24px 30px', height: 398, opacity: go(t, a + 0.4, 0.5) }}>
        <div style={row(0, { justifyContent: 'space-between' })}>
          <span style={{ fontSize: 31, fontWeight: 600, color: C.ink2 }}>Sales growth</span>
          <span style={row(10, { fontSize: 50, fontWeight: 800, color: C.green })}><Icon d={I.up} s={42} w={2.8} />+{Math.round(BOOKS.growth * gr)}%</span>
        </div>
        <svg width={w} height={h + 14} viewBox={`0 -8 ${w} ${h + 14}`} style={{ marginTop: 16, overflow: 'visible' }}>
          <defs><linearGradient id="ar" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.purple} stopOpacity=".55" /><stop offset="1" stopColor={C.violet} stopOpacity="0" /></linearGradient><linearGradient id="ln" x1="0" x2="1"><stop offset="0" stopColor={C.violet} /><stop offset=".6" stopColor={C.purple} /><stop offset="1" stopColor={C.coral} /></linearGradient><clipPath id="cp"><rect x="-10" y="-20" width={(w + 20) * g} height={h + 40} /></clipPath></defs>
          {[0, 1, 2, 3].map((i) => <line key={i} x1="0" x2={w} y1={(i / 3) * h} y2={(i / 3) * h} stroke="rgba(255,255,255,.08)" strokeWidth="2" />)}
          <g clipPath="url(#cp)"><path d={`${r} L${w} ${h} L0 ${h}Z`} fill="url(#ar)" /><path d={r} fill="none" stroke="url(#ln)" strokeWidth="8" strokeLinecap="round" /><path d={e} fill="none" stroke="#8E86BE" strokeWidth="5" strokeDasharray="4 13" strokeLinecap="round" /></g>
          <circle cx={w} cy={h - ((48.25 - 24) / 26) * h} r={13 * go(t, a + 1.5, 0.4, ease.back)} fill={C.coral} stroke="#fff" strokeWidth="5" />
        </svg>
        <div style={row(34, { fontSize: 25, fontWeight: 600, color: C.ink2, marginTop: 16 })}><span style={row(12)}><i style={{ width: 34, height: 8, borderRadius: 9, background: GRAD }} />Revenue</span><span style={row(12)}><i style={{ width: 34, borderTop: '6px dotted #8E86BE' }} />Expenses</span></div>
      </div>
    </Panel>
  );
};

/* best sellers: olive oil overtakes coffee as the month's orders are counted */
const SELL: { k: string; n: string; from: number; to: number; left: number; low?: boolean }[] = [{ k: 'coffee', n: 'Coffee', from: 96, to: 248, left: 86 }, { k: 'oil', n: 'Olive oil', from: 58, to: 312, left: 14, low: true }, { k: 'soap', n: 'Soap', from: 71, to: 173, left: 120 }];
const TREND = [18, 22, 26, 31, 58, 74, 40];
export const Products: React.FC<{ t: number; a: number }> = ({ t, a }) => {
  const g = ease.inOut(prog(t, a + 0.35, a + 1.55)), sold = SELL.map((s) => mix(s.from, s.to, g)), swap = (i: number, j: number) => ease.inOut(clamp((sold[j] - sold[i]) / 26 + 0.5));
  return (
    <Panel title="Best sellers">
      <div style={{ position: 'relative', height: 636 }}>
        {SELL.map((s, i) => {
          const rank = SELL.reduce((n, _, j) => (j === i ? n : n + swap(i, j)), 0), k = go(t, a + 0.08 * i, 0.6), top = rank < 0.5;
          return (
            <div key={s.k} style={{ position: 'absolute', left: 0, right: 0, top: rank * 214, height: 196, borderRadius: 34, ...glass, ...(top ? { border: '2.5px solid rgba(255,144,107,.75)' } : {}), ...row(26, { padding: '0 32px 0 18px' }), opacity: k, translate: `${(1 - k) * 160}px 0`, zIndex: top ? 3 : 1, scale: String(1 + 0.02 * (1 - clamp(rank))) }}>
              <div style={{ width: 160, height: 160, borderRadius: 28, background: 'linear-gradient(150deg,#F1EAFF,#DCCFFB)', display: 'grid', placeItems: 'center', overflow: 'hidden', flex: 'none' }}><Img src={goods(s.k)} style={{ height: 136 }} /></div>
              <div style={{ flex: 1 }}>
                <div style={row(0, { justifyContent: 'space-between' })}><span style={{ fontSize: 42, fontWeight: 700 }}>{s.n}</span><span style={{ fontSize: 48, fontWeight: 800, fontVariantNumeric: 'tabular-nums' }}>{num(sold[i])}<span style={{ fontSize: 26, fontWeight: 600, color: C.ink3 }}> sold</span></span></div>
                <div style={{ height: 20, borderRadius: 20, background: 'rgba(255,255,255,.1)', margin: '12px 0 14px', overflow: 'hidden' }}><div style={{ width: `${(sold[i] / 330) * 100}%`, height: '100%', borderRadius: 20, background: top ? GRAD : 'linear-gradient(90deg,#5B49B8,#8C78E0)' }} /></div>
                <span style={{ fontSize: 26, fontWeight: 700, padding: '7px 18px', borderRadius: 99, background: s.low ? 'rgba(255,144,107,.2)' : 'rgba(95,224,168,.14)', color: s.low ? '#FFB59B' : C.green }}>{s.low ? 'Low stock' : 'In stock'} · {s.left} left</span>
              </div>
            </div>
          );
        })}
      </div>
      <div style={{ ...glass, borderRadius: 34, padding: '22px 30px', height: 242, opacity: go(t, a + 0.35, 0.5), ...row(30) }}>
        <div style={{ width: 268 }}><div style={{ fontSize: 28, fontWeight: 600, color: C.ink2 }}>Busiest time</div><div style={{ fontSize: 50, fontWeight: 800, lineHeight: 1.1, marginTop: 8 }}>Saturday<br /><span style={{ color: C.coral }}>8 PM</span></div></div>
        <div style={row(14, { flex: 1, alignItems: 'flex-end', height: 190 })}>{TREND.map((v, i) => <div key={i} style={{ flex: 1, textAlign: 'center' }}><div style={{ height: v * 1.95 * go(t, a + 0.5 + i * 0.06, 0.6, ease.back), borderRadius: 14, background: i === 5 ? GRAD : 'rgba(182,108,250,.34)' }} /><div style={{ fontSize: 23, fontWeight: 700, color: i === 5 ? '#fff' : C.ink3, marginTop: 8 }}>{'MTWTFSS'[i]}</div></div>)}</div>
      </div>
    </Panel>
  );
};

/* where the money goes: the question marks of the opening, answered */
const FLOW: [string, number, string][] = [['Stock', BOOKS.stock, '#8C78E0'], ['Rent & bills', BOOKS.rent, '#A886EC'], ['Delivery', BOOKS.delivery, '#C58CE6'], ['Ads', BOOKS.ads, '#E58FB4'], ['Net profit', BOOKS.profit, C.coral]];
export const Flow: React.FC<{ t: number; a: number; known: number; decide: number }> = ({ t, a, known, decide }) => {
  const H = 566, gap = 20, unit = (H - gap * 4) / BOOKS.revenue; let y0 = 0, y1 = 0;
  return (
    <Panel title="Where your money goes">
      <div style={{ position: 'relative', height: H, margin: '6px 8px 0' }}>
        <svg width={816} height={H} style={{ position: 'absolute', inset: 0, overflow: 'visible' }}>
          <defs><linearGradient id="rv" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={C.violet} /><stop offset="1" stopColor={C.coral} /></linearGradient>{FLOW.map(([n, , c], i) => <linearGradient key={n} id={`f${i}`} x1="0" x2="1"><stop offset="0" stopColor={C.violet} stopOpacity=".75" /><stop offset="1" stopColor={c} stopOpacity=".85" /></linearGradient>)}<clipPath id="fc"><rect x="0" y="-10" width={820 * go(t, a + 0.1, 0.95, ease.inOut)} height={H + 20} /></clipPath></defs>
          <rect x="0" y="0" width="26" height={H} rx="13" fill="url(#rv)" />
          <g clipPath="url(#fc)">{FLOW.map(([n, v, c], i) => { const h = v * unit, a0 = 40 + (H - 80) * (y0 / BOOKS.revenue), a1 = 40 + (H - 80) * ((y0 + v) / BOOKS.revenue), b0 = y1, b1 = y1 + h; y0 += v; y1 += h + gap; return <g key={n}><path d={`M26 ${a0} C230 ${a0} 230 ${b0} 430 ${b0} L430 ${b1} C230 ${b1} 230 ${a1} 26 ${a1}Z`} fill={`url(#f${i})`} /><rect x="430" y={b0} width="14" height={h} rx="7" fill={c} /></g>; })}</g>
        </svg>
        <div style={{ position: 'absolute', left: 48, top: H / 2 - 62, opacity: go(t, a, 0.4) }}><div style={{ fontSize: 28, fontWeight: 600, color: '#E9E2FF' }}>Revenue</div><div style={{ fontSize: 54, fontWeight: 800, letterSpacing: '-.03em', textShadow: '0 3px 18px rgba(20,10,60,.7)' }}>{usd(BOOKS.revenue)}</div></div>
        {(() => { let y = 0; const min = [0, 0, 0, 0, 0]; const cs = FLOW.map(([, v]) => { const m = y + (v * unit) / 2; y += v * unit + gap; return m; }); min.forEach((_, i) => { if (i && cs[i] - cs[i - 1] < 78) cs[i] = cs[i - 1] + 78; });
          return FLOW.map(([n, v, c], i) => { const k = go(t, known + i * 0.07, 0.45, ease.back), on = t > known + i * 0.07 + 0.08; return (
            <div key={n} style={{ position: 'absolute', left: 468, right: 0, top: cs[i] - 36, height: 72, ...row(0, { justifyContent: 'space-between' }), opacity: go(t, a + 0.35 + i * 0.06, 0.4) }}>
              <span style={{ fontSize: 32, fontWeight: 700, color: i === 4 ? '#FFC2AC' : C.cloud }}>{n}</span>
              <span style={{ fontSize: on ? 42 : 46, fontWeight: 800, letterSpacing: '-.02em', color: on ? (i === 4 ? C.coral : '#fff') : c, transform: `rotateX(${on ? (1 - k) * 90 : 0}deg)` }}>{on ? usd(v) : '?'}</span>
            </div>); }); })()}
      </div>
      <div style={{ position: 'relative', marginTop: 28 }}>
        {[['oil', 'Olive oil is almost out', 'Reorder now'], ['coffee', 'Busiest on Saturday, 8 PM', 'Run the offer then']].map(([im, why, act], i) => { const k = go(t, decide + i * 0.16, 0.55, ease.back), ck = go(t, decide + 0.42 + i * 0.2, 0.35, ease.back); return (
          <div key={im} style={{ ...glass, borderRadius: 30, height: 124, marginBottom: 16, ...row(22, { padding: '0 26px 0 14px' }), opacity: clamp(k), translate: `0 ${(1 - k) * 70}px` }}>
            <div style={{ width: 96, height: 96, borderRadius: 22, background: '#EFE8FF', display: 'grid', placeItems: 'center', overflow: 'hidden', flex: 'none' }}><Img src={goods(im)} style={{ height: 82 }} /></div>
            <div style={{ flex: 1 }}><div style={{ fontSize: 27, fontWeight: 600, color: C.ink2 }}>{why}</div><div style={{ fontSize: 40, fontWeight: 800, letterSpacing: '-.02em' }}>{act}</div></div>
            <span style={{ width: 64, height: 64, borderRadius: 99, background: C.green, color: C.navy, display: 'grid', placeItems: 'center', scale: String(Math.max(0, ck)) }}><Icon d={I.check} s={40} w={3.4} /></span>
          </div>); })}
      </div>
    </Panel>
  );
};
