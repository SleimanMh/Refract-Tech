// "Floor 31" — the free-website giveaway as a short film: the call panel, the ding, the doors, the laptop.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Captions } from './Captions';
import { Doors } from './Doors';
import { Panel, DING } from './Panel';

export const CUT = DING + 0.5;

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none',
    backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='540' height='960'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 12}'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`)}")`, backgroundSize: '1080px 1920px' }} />
);

export const Floor31: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cut = Math.round(CUT * fps);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Sequence name="Panel" durationInFrames={cut} layout="absolute-fill"><Panel t={t} /></Sequence>
      <Sequence name="Doors" from={cut} layout="absolute-fill"><Doors t={t} t0={CUT} /></Sequence>
      <AbsoluteFill style={{ background: 'radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(0,0,0,.55))', pointerEvents: 'none' }} />
      <Grain frame={frame} />
      <Captions t={t} />
    </AbsoluteFill>
  );
};
