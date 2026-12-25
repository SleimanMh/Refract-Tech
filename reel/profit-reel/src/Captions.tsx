// Lebanese Arabic and English subtitles. Each word lights up as it is said (its start in the recording, carried through
// the pacing in times.json); keywords take the brand gradient. They follow what is spoken, word for word.
import React from 'react';
import { AR, C, SANS, V, ease, go, prog } from './lib';

type K = keyof typeof V;
type Line = { from?: number; parts: [K, [string, number, 1?][]][]; en: React.ReactNode };
const hi = (s: string) => <b style={{ color: '#FFB59B', fontWeight: 700 }}>{s}</b>;
const LINES: Line[] = [
  { parts: [['shop', [['إذا', 1.89], ['إنت', 2.06], ['عندك', 2.3], ['Shop', 2.62, 1]]]], en: <>If you own a {hi('shop')}</> },
  { parts: [['sales', [['وحابب', 3.25], ['تزيد', 3.55], ['مبيعاتك،', 3.85, 1]]]], en: <>and want to {hi('increase your sales')},</> },
  { parts: [['grow', [['تكبّر', 4.94], ['الـBusiness', 5.3, 1], ['تبعك،', 5.75]]]], en: <>grow your {hi('business')},</> },
  { parts: [['lira', [['وتعرف', 6.45], ['كل', 6.8, 1], ['ليرة', 7.0, 1], ['وين', 7.25], ['عم', 7.45], ['بتروح،', 7.58]]]], en: <>and know where {hi('every lira')} goes,</> },
  { parts: [['why', [['ليش', 8.36], ['بعدك', 8.58], ['معتمد', 8.9], ['بس', 9.38], ['عالمبيعات', 9.6], ['من', 10.2], ['المحل؟', 10.32, 1]]]], en: <>why still rely only on {hi('in-store')} sales?</> },
  { parts: [['today', [['اليوم،', 11.38]]], ['online', [['الشغل', 12.23], ['Online', 12.58, 1], ['عم', 12.95], ['بيزيد.', 13.08]]]], en: <>Today, {hi('online')} business keeps growing.</> },
  { parts: [['website', [['مع', 13.6], ['Website', 13.76, 1], ['فيك', 14.4], ['تبيع', 14.68], ['24/7،', 14.95, 1]]]], en: <>With a website, you can {hi('sell 24/7')},</> },
  { parts: [['track', [['تتابع', 16.28], ['مبيعاتك،', 16.55, 1]]]], en: <>{hi('track')} your sales,</> },
  { parts: [['products', [['تعرف', 17.6], ['شو', 17.88], ['أكتر', 18.02], ['Products', 18.28, 1], ['عم', 18.6], ['تنباع،', 18.84]]]], en: <>see which {hi('products')} sell the most,</> },
  { parts: [['strategy', [['وتبني', 19.68], ['Strategy', 20.02, 1], ['مبنيّة', 20.45], ['عالـData،', 20.94, 1]]]], en: <>and build a {hi('strategy')} based on {hi('data')},</> },
  { parts: [['guess', [['مش', 21.77], ['عالتخمين.', 21.95, 1]]]], en: <>not on {hi('guesswork')}.</> },
  { parts: [['refract', [['مع', 23.13], ['Refract،', 23.32, 1]]]], en: <>With {hi('Refract')},</> },
  { parts: [['notjust', [['ما', 24.14], ['منبني', 24.27], ['بس', 24.54], ['Website،', 24.76, 1]]]], en: <>we don’t just build a {hi('website')}.</> },
  { parts: [['help', [['منساعدك', 25.45], ['تطوّر', 25.98, 1], ['البزنس', 26.42, 1], ['تبعك', 26.85]]]], en: <>We help you {hi('develop your business')}</> },
  { parts: [['profit', [['وتزيد', 27.63], ['الـProfit.', 28.02, 1]]]], en: <>and increase your {hi('profit')}.</> },
  { parts: [['contact', [['تواصل', 29.28], ['معنا', 29.7], ['عبر', 29.95], ['الـWebsite', 30.1, 1]]]], en: <>Reach us through our {hi('website')}</> },
  { parts: [['dm', [['أو', 30.92], ['ابعتلنا', 31.02], ['Direct Message،', 31.46, 1]]]], en: <>or send us a {hi('direct message')},</> },
  { from: 32.1, parts: [['dm', [['وخلّينا', 32.1], ['نبلّش', 32.6, 1], ['سوا!', 33.0, 1]]]], en: <>and {hi('let’s start together!')}</> },
];
const at = (k: K, raw: number) => { const p = V[k]; return Math.max(p.start, p.start + (raw - p.src[0]) * p.rate); };
const begin = (l: Line) => (l.from ? at(l.parts[0][0], l.from) : V[l.parts[0][0]].start) - 0.08;
/** When each highlighted word is said. */
export const HITS = LINES.flatMap((l) => l.parts.flatMap(([k, ws]) => ws.filter((w) => w[2]).map((w) => at(k, w[1]))));

export const Captions: React.FC<{ t: number }> = ({ t }) => (
  <>
    {LINES.map((l, i) => {
      const a = begin(l), nx = LINES[i + 1], e = V[l.parts[l.parts.length - 1][0]].end;
      const b = Math.min(nx ? begin(nx) : 99, e + 0.75);
      if (t < a || t >= b) return null;
      const words = l.parts.flatMap(([k, ws]) => ws.map(([w, raw, h]) => ({ w, s: at(k, raw), h })));
      return (
        <div key={i} style={{ position: 'absolute', left: 100, right: 120, top: 1296, textAlign: 'center', opacity: go(t, a, 0.22, ease.out) * (1 - prog(t, b - 0.14, b)), translate: `0 ${(1 - go(t, a, 0.4)) * 22}px` }}>
          <div dir="rtl" style={{ fontFamily: `${AR}, ${SANS}`, fontWeight: 700, fontSize: l.parts[0][0] === 'products' || l.parts[0][0] === 'why' ? 58 : 64, lineHeight: 1.32, textWrap: 'balance', textShadow: '0 3px 22px rgba(8,8,30,.85)' }}>
            {words.map((x, j) => {
              const on = go(t, x.s - 0.05, 0.2, ease.out);
              return (
                <React.Fragment key={j}>
                  <span style={{ display: 'inline-block', whiteSpace: 'nowrap', padding: '0 .04em', opacity: 0.6 + 0.4 * on, scale: String(1 + (x.h ? 0.09 : 0.03) * Math.sin(Math.PI * prog(t, x.s - 0.05, x.s + 0.3))),
                    ...(x.h && on > 0.05 ? { backgroundImage: `linear-gradient(95deg, #C79BFF, #FF9F7E)`, WebkitBackgroundClip: 'text', color: 'transparent', textShadow: 'none', filter: 'drop-shadow(0 3px 14px rgba(8,8,30,.8))' } : { color: C.cloud }) }}>{x.w}</span>{' '}
                </React.Fragment>
              );
            })}
          </div>
          <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 38, lineHeight: 1.25, color: '#E4DFF7', marginTop: 8, textShadow: '0 2px 16px rgba(8,8,30,.95)' }}>{l.en}</div>
        </div>
      );
    })}
  </>
);
