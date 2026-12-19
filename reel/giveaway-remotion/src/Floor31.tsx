// "Floor 31" — the free-website giveaway as a short film. The elevator from the first frame: her finger on the
// call button, the ding, the doors, the laptop. Then the shot turns out to be a post on a phone, where a hand does each step
// of the giveaway. Then back into the picture for the last word.
import React from 'react';
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from 'remotion';
import { Doors, Press, Titles } from './Doors';
import { C, ease, keys } from './lib';
import { Phone, ZIN_DOORS } from './Phone';

const Grain: React.FC<{ frame: number }> = ({ frame }) => (
  <div style={{ position: 'absolute', inset: 0, opacity: 0.07, mixBlendMode: 'overlay', pointerEvents: 'none',
    backgroundImage: `url("data:image/svg+xml;utf8,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='540' height='960'><filter id='g'><feTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='2' seed='${frame % 12}'/></filter><rect width='100%' height='100%' filter='url(#g)'/></svg>`)}")`, backgroundSize: '1080px 1920px' }} />
);

export const Floor31: React.FC = () => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const cutF = Math.round(C.cut * fps), inF = Math.round(C.phoneIn * fps), outF = Math.round(C.phoneOut * fps);
  // the match cuts: the elevator pushes in until it is exactly the post's picture at the camera's closest, and back
  const zIn = keys(t, [[C.phoneIn - 0.55, 1], [inF / fps, ZIN_DOORS]], ease.in);
  const zOut = keys(t, [[outF / fps, ZIN_DOORS], [C.phoneOut + 0.6, 1]], ease.out);
  return (
    <AbsoluteFill style={{ background: '#000' }}>
      <Sequence name="Button" durationInFrames={cutF} layout="absolute-fill"><Press t={t} /></Sequence>
      <Sequence name="Elevator" from={cutF} durationInFrames={inF - cutF} layout="absolute-fill"><Doors t={t} zoom={zIn} /></Sequence>
      <Sequence name="How to enter" from={inF} durationInFrames={outF - inF} layout="absolute-fill"><Phone t={t} /></Sequence>
      <Sequence name="Win" from={outF} layout="absolute-fill"><Doors t={t} zoom={zOut} /></Sequence>
      {frame < inF && <Titles t={t} />}
      <AbsoluteFill style={{ background: 'radial-gradient(120% 80% at 50% 45%, transparent 55%, rgba(0,0,0,.55))', pointerEvents: 'none' }} />
      <Grain frame={frame} />
    </AbsoluteFill>
  );
};
