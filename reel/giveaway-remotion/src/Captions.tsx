// Lebanese Arabic captions of the English voice-over, one per spoken line.
import React from 'react';
import { ARABIC } from './fonts';
import { L, ease, prog } from './lib';

const AR: Record<keyof typeof L, string> = {
  offer: 'بمناسبة الميلاد، رح نهدي موقع إلكتروني ببلاش!',
  how: 'هيك فيك تشارك:',
  s1: 'عمول لايك للفيديو.',
  s2: 'شيرو مع رفقاتك وأصحاب المصالح يلّي بتعرفن.',
  s3: 'عمول فولو لصفحتنا.',
  s4: 'وعمول تاغ لـ 3 منن بالكومنتات.',
  who: 'مصلحة وحدة محظوظة رح تربح موقع جديد… ريفراكت بتصمّمو، بتبنيه وبتطلقو.',
  end: 'منعلن الرابح بـ 31 كانون الأول. بالتوفيق!',
};

export const Captions: React.FC<{ t: number }> = ({ t }) => {
  const lines = (Object.keys(L) as (keyof typeof L)[]).map((k) => ({ ...L[k], ar: AR[k] }));
  const ln = lines.filter((l) => t >= l.start - 0.1 && t <= l.end + 0.5).pop();
  if (!ln) return null;
  const next = lines.find((l) => l.start > ln.end);
  const holds = next && next.start - ln.end < 0.6;
  const a = ease.out(prog(t, ln.start - 0.1, ln.start + 0.15)) * (holds ? 1 : 1 - prog(t, ln.end + 0.3, ln.end + 0.5));
  return (
    <div style={{ position: 'absolute', left: 0, right: 0, top: 1450, height: 240, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <div dir="rtl" style={{ maxWidth: 920, textAlign: 'center', fontFamily: ARABIC, fontWeight: 600, fontSize: 46, lineHeight: 1.5, color: '#fbf5ea', textWrap: 'balance',
        padding: '14px 36px 18px', borderRadius: 30, background: 'rgba(16,16,18,.74)', backdropFilter: 'blur(14px)', boxShadow: '0 20px 40px rgba(0,0,0,.35), inset 0 0 0 1px rgba(255,236,200,.14)',
        opacity: a, translate: `0 ${(1 - a) * 12}px` }}>{ln.ar}</div>
    </div>
  );
};
