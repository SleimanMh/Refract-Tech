import React from 'react';

// Brushed stainless steel: fine vertical streaks from fractal noise stretched one way, over broad reflections.
const streaks = (seed: number, alpha: number) =>
  `url("data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns='http://www.w3.org/2000/svg' width='900' height='900'><filter id='n'><feTurbulence type='fractalNoise' baseFrequency='0.9 0.0035' numOctaves='3' seed='${seed}'/><feColorMatrix values='0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 0 0.5 0 0 0 ${alpha} 0'/></filter><rect width='100%' height='100%' filter='url(#n)'/></svg>`,
  )}")`;

export const BRUSH = streaks(4, 0.9);
export const BRUSH2 = streaks(9, 0.9);

/** A steel surface. `bands` are soft horizontal reflections (positions in %), `tone` the base lightness. */
export const Steel: React.FC<{ style?: React.CSSProperties; tone?: [string, string, string]; bands?: number[]; shift?: number; seed?: 1 | 2; smooth?: boolean; children?: React.ReactNode }> = ({
  style, tone = ['#6f7378', '#c4c8cc', '#5d6166'], bands = [], shift = 0, seed = 1, smooth = false, children,
}) => (
  <div style={{ position: 'absolute', overflow: 'hidden', ...style }}>
    <div style={{ position: 'absolute', inset: 0, background: smooth ? `linear-gradient(90deg, ${tone[2]}, ${tone[1]} 45%, ${tone[0]})` : `linear-gradient(90deg, ${tone[0]}, ${tone[1]} 28%, ${tone[2]} 52%, ${tone[1]} 76%, ${tone[0]})` }} />
    {bands.map((b, i) => (
      <div key={i} style={{ position: 'absolute', left: 0, right: 0, top: `${b + shift}%`, height: smooth ? '16%' : '9%', marginTop: smooth ? '-8%' : '-4.5%', opacity: smooth ? 0.7 : 1,
        background: 'linear-gradient(180deg, transparent, rgba(255,255,255,.34) 45%, rgba(255,255,255,.4) 50%, rgba(255,255,255,.3) 55%, transparent)', filter: smooth ? 'blur(18px)' : 'blur(6px)' }} />
    ))}
    <div style={{ position: 'absolute', inset: 0, backgroundImage: seed === 1 ? BRUSH : BRUSH2, backgroundSize: '900px 900px', mixBlendMode: 'overlay', opacity: 0.75 }} />
    {children}
  </div>
);
