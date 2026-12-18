// A laptop drawn in CSS: the lid opens on its hinge, the screen powers on and flips through the websites.
import React from 'react';
import { Bakery, Gym, Studio, Yours } from './Sites';
import { ease, prog } from './lib';

export const LW = 470, LH = 300;                              // the lid
const BZ = 13, SW = LW - BZ * 2, SH = LH - BZ * 2;

export const Laptop: React.FC<{ t: number; open: number; on: number; flips: number[]; x: number; y: number }> = ({ t, open, on, flips, x, y }) => {
  const sites = [<Bakery key="b" />, <Studio key="s" />, <Gym key="g" />, <Yours key="y" shine={prog(t, flips[3] + 0.5, flips[3] + 1.6)} />];
  return (
    <div style={{ position: 'absolute', left: x - LW / 2, top: y - LH, width: LW, height: LH + 30, perspective: 1400, perspectiveOrigin: '50% 120%' }}>
      {/* shadow on the plinth */}
      <div style={{ position: 'absolute', left: -40, right: -40, top: LH + 6, height: 40, borderRadius: '50%', background: 'radial-gradient(closest-side, rgba(0,0,0,.6), transparent)' }} />
      {/* the lid */}
      <div style={{ position: 'absolute', left: 0, top: 0, width: LW, height: LH, transformOrigin: '50% 100%', rotate: `x ${(-90 + 90 * open) * 0.98}deg`,
        borderRadius: 18, background: 'linear-gradient(180deg,#c9ccd0,#8d9095)', padding: 3, boxShadow: '0 30px 60px rgba(0,0,0,.45)' }}>
        <div style={{ width: '100%', height: '100%', borderRadius: 15, background: '#0b0b0c', padding: BZ - 3, position: 'relative' }}>
          <div style={{ position: 'absolute', left: '50%', top: 4, width: 6, height: 6, marginLeft: -3, borderRadius: 3, background: '#2b2d30' }} />
          <div style={{ width: SW, height: SH, borderRadius: 4, overflow: 'hidden', position: 'relative', background: '#050506' }}>
            {sites.map((s, i) => {
              const k = ease.inOutQuint(prog(t, flips[i] - 0.35, flips[i]));
              const gone = i < 3 ? ease.inOutQuint(prog(t, flips[i + 1] - 0.35, flips[i + 1])) : 0;
              if (k <= 0 || gone >= 1) return null;
              return (
                <div key={i} style={{ position: 'absolute', left: 0, top: 0, width: 1440, height: 900, transformOrigin: '0 0', scale: `${SW / 1440}`,
                  translate: `0 ${(1 - k) * SH * 1.02}px`, opacity: on }}>
                  <div style={{ translate: `0 ${-gone * 260}px`, filter: `brightness(${1 - gone * 0.5})` }}>{s}</div>
                </div>
              );
            })}
            {/* power-on flash and glass */}
            <div style={{ position: 'absolute', inset: 0, background: '#fff', opacity: Math.sin(Math.PI * prog(on, 0, 1)) * 0.5 }} />
            <div style={{ position: 'absolute', inset: 0, background: 'linear-gradient(125deg, rgba(255,255,255,.14), transparent 40%)' }} />
          </div>
        </div>
      </div>
      {/* the base */}
      <div style={{ position: 'absolute', left: -28, right: -28, top: LH - 2, height: 20, borderRadius: '3px 3px 14px 14px', background: 'linear-gradient(180deg,#e6e8ea,#a8abb0 55%,#6f7277)', boxShadow: '0 8px 16px rgba(0,0,0,.45)' }}>
        <div style={{ position: 'absolute', left: '50%', top: 0, width: 90, height: 7, marginLeft: -45, borderRadius: '0 0 8px 8px', background: 'linear-gradient(180deg,#8a8d92,#b7babe)' }} />
      </div>
      {/* the screen's glow on the world */}
      <div style={{ position: 'absolute', left: -120, right: -120, top: -80, bottom: -60, background: 'radial-gradient(closest-side, rgba(255,244,220,.28), transparent)', opacity: on * open, mixBlendMode: 'screen', pointerEvents: 'none' }} />
    </div>
  );
};
