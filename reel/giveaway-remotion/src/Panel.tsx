// Scene 1 · the call panel. The display reads GIVEAWAY; the four buttons are the four steps to enter, each
// lit gold as the voice says it, while the floor counter climbs towards 31 (the day the winner is announced).
import React from 'react';
import { AbsoluteFill } from 'remotion';
import { LED, SANS, SERIF, ITALIC } from './fonts';
import { L, camera, clamp, ease, keys, prog, said } from './lib';
import { Steel } from './Steel';

const PX = 160, PY = 250, PW = 760, PH = 1130;              // the panel, in scene pixels
const ROW0 = 545, ROW = 150, BX = 140;                       // button rows, relative to the panel
export const STEPS = [
  { k: 's1' as const, title: 'LIKE', sub: 'this video', icon: 'heart' },
  { k: 's2' as const, title: 'SHARE', sub: 'with friends & business owners', icon: 'share' },
  { k: 's3' as const, title: 'FOLLOW', sub: 'our page', icon: 'follow' },
  { k: 's4' as const, title: 'TAG 3', sub: 'friends or business owners', icon: 'at' },
];
export const press = (i: number) => L[STEPS[i].k].start + 0.3;
export const DING = L.s4.end + 0.45;

const Icon: React.FC<{ kind: string; lit: number }> = ({ kind, lit }) => {
  const c = lit > 0.5 ? '#7a4d0c' : '#55585d';
  const p = { fill: 'none', stroke: c, strokeWidth: 3.2, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const };
  return (
    <svg width="44" height="44" viewBox="0 0 24 24" style={{ filter: 'drop-shadow(0 1px 0 rgba(255,255,255,.55))' }}>
      {kind === 'heart' && <path {...p} d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z" />}
      {kind === 'share' && <path {...p} d="M5 12v7h14v-7M12 3v12M7.5 7.5 12 3l4.5 4.5" />}
      {kind === 'follow' && <path {...p} d="M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7zM3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M19 8v6M16 11h6" />}
      {kind === 'at' && <path {...p} d="M16 12a4 4 0 1 1-1.2-2.8M16 8v5.5a2.5 2.5 0 0 0 5 0V12a9 9 0 1 0-3.6 7.2" />}
    </svg>
  );
};

/** What the display says, and from when. */
const DISPLAY = (): { at: number; big: string; small: string; italic?: boolean }[] => [
  { at: -1, big: 'GIVEAWAY', small: '' },
  { at: said('offer', 'free') - 0.1, big: 'GIVEAWAY', small: 'A  FREE  WEBSITE' },
  { at: L.how.start - 0.1, big: 'HOW TO ENTER', small: 'FOUR  STEPS' },
  ...STEPS.map((s, i) => ({ at: L[s.k].start - 0.05, big: ['Like.', 'Share.', 'Follow.', 'Tag 3.'][i], small: `STEP  0${i + 1}  OF  04`, italic: true })),
  { at: DING, big: '31', small: 'YOUR  WEBSITE  AWAITS' },
];

export const Panel: React.FC<{ t: number }> = ({ t }) => {
  // the camera: close on the display, back to the panel, button by button, back for the ding
  const focus: [number, number, number][] = [[-1, PY + 330, 1.58], [0.0, PY + 330, 1.58], [1.5, PY + 330, 1.5], [said('offer', 'free') + 0.5, PY + PH / 2, 1.08], [L.how.end, PY + PH / 2, 1.08]];
  STEPS.forEach((_, i) => { const y = PY + ROW0 + i * ROW; focus.push([press(i) - 0.55, y - 120, 1.42], [press(i) + 0.55, y - 110, 1.46]); });
  focus.push([press(3) + 1.0, PY + PH / 2 - 40, 1.04], [DING + 0.5, PY + PH / 2 - 120, 1.12]);
  const fy = keys(t, focus.map(([a, y]) => [a, y]), ease.inOutQuint);
  const s = keys(t, focus.map(([a, , z]) => [a, z]), ease.inOutQuint);
  const drift = Math.sin(t * 0.9) * 6;
  // the floor counter: 01, then a run of floors on each press, 31 on the ding
  const floors = [1, 8, 15, 22, 27];
  let floor = floors[0];
  STEPS.forEach((_, i) => { floor = Math.round(floor + (floors[i + 1] - floor) * ease.out(prog(t, press(i), press(i) + 0.6))); });
  floor = Math.round(floor + (31 - floor) * ease.inOut(prog(t, press(3) + 0.9, DING)));
  const moving = STEPS.some((_, i) => t > press(i) && t < press(i) + 0.6) || (t > press(3) + 0.9 && t < DING);
  const ding = prog(t, DING, DING + 0.12) * (1 - prog(t, DING + 0.3, DING + 0.9));
  // the display lights up with a flicker on the first frames
  const flick = t < 0.36 ? [1, 0.45, 1, 0.6, 1, 0.85][Math.floor(t / 0.06)] ?? 1 : 1;
  const shows = DISPLAY();
  const cur = shows.filter((d) => t >= d.at).pop()!;
  const since = t - cur.at;

  return (
    <AbsoluteFill style={{ background: '#2a2c2f', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', left: 0, top: 0, width: 1080, height: 1920, ...camera(540 + drift, fy, s) }}>
        {/* the wall */}
        <Steel style={{ left: -700, top: -800, width: 2480, height: 3500 }} tone={['#5e6166', '#9a9ea3', '#4f5256']} bands={[16, 31, 49, 63, 78]} shift={Math.sin(t * 0.3) * 0.6} seed={2} />
        {/* the panel */}
        <div style={{ position: 'absolute', left: PX - 14, top: PY - 14, width: PW + 28, height: PH + 28, borderRadius: 54, background: 'linear-gradient(180deg,#2c2e31,#17181a)', boxShadow: '0 50px 90px rgba(0,0,0,.55)' }} />
        <Steel style={{ left: PX, top: PY, width: PW, height: PH, borderRadius: 42, boxShadow: 'inset 0 3px 0 rgba(255,255,255,.55), inset 0 -4px 10px rgba(0,0,0,.35)' }} tone={['#9da1a6', '#dfe2e5', '#a3a7ab']} bands={[12, 40, 71]} shift={(fy - 900) / 60}>
          {[[34, 34], [PW - 34, 34], [34, PH - 34], [PW - 34, PH - 34]].map(([x, y], i) => (
            <div key={i} style={{ position: 'absolute', left: x - 11, top: y - 11, width: 22, height: 22, borderRadius: 11, background: 'radial-gradient(circle at 35% 30%,#f4f5f6,#8a8e93 70%)', boxShadow: '0 1px 2px rgba(0,0,0,.5)' }}>
              <div style={{ position: 'absolute', left: 4, right: 4, top: 10, height: 2, background: '#5a5d61', rotate: `${30 + i * 40}deg` }} />
            </div>
          ))}
          {/* floor counter */}
          <div style={{ position: 'absolute', left: PW / 2 - 150, top: 50, width: 300, height: 88, borderRadius: 16, background: 'linear-gradient(180deg,#0b0b0c,#1a1a1c)', boxShadow: 'inset 0 2px 8px rgba(0,0,0,.9), 0 1px 0 rgba(255,255,255,.6)', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 22 }}>
            <span style={{ fontFamily: LED, fontSize: 40, color: '#ffb547', opacity: moving ? 0.5 + 0.5 * Math.sin(t * 20) : 0.18, textShadow: '0 0 12px #ff9d1f' }}>▲</span>
            <span style={{ fontFamily: LED, fontSize: 68, letterSpacing: 6, color: '#ffb547', textShadow: `0 0 ${14 + ding * 30}px #ff9d1f` }}>{String(floor).padStart(2, '0')}</span>
          </div>
          {/* the display */}
          <div style={{ position: 'absolute', left: 50, top: 175, width: PW - 100, height: 270, borderRadius: 20, overflow: 'hidden', opacity: flick,
            background: 'radial-gradient(120% 140% at 50% 40%, #fffdf8, #efe8dc 70%, #e2d9ca)', boxShadow: `inset 0 0 0 3px rgba(60,55,45,.35), inset 0 6px 18px rgba(0,0,0,.25), 0 0 ${40 + ding * 120}px rgba(255,236,200,${0.35 + ding * 0.5})` }}>
            <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10,
              opacity: ease.out(prog(since, 0, 0.25)), filter: `blur(${(1 - ease.out(prog(since, 0, 0.25))) * 8}px)`, translate: `0 ${(1 - ease.out(prog(since, 0, 0.3))) * 18}px` }}>
              <div style={{ fontFamily: cur.italic ? ITALIC : SERIF, fontStyle: cur.italic ? 'italic' : 'normal', fontSize: cur.big === '31' ? 150 : cur.italic ? 118 : cur.big.length > 9 ? 66 : 104, fontWeight: 500, letterSpacing: cur.italic ? 0 : cur.big.length > 9 ? '0.05em' : '0.08em', color: '#26241f', lineHeight: 1, whiteSpace: 'nowrap' }}>{cur.big}</div>
              {cur.small && <div style={{ fontFamily: SANS, fontSize: 24, fontWeight: 700, letterSpacing: '0.32em', color: '#6d6556', whiteSpace: 'pre' }}>{cur.small}</div>}
            </div>
          </div>
          {/* the four buttons */}
          {STEPS.map((st, i) => {
            const p = press(i), y = ROW0 + i * ROW;
            const lit = ease.out(prog(t, p + 0.04, p + 0.3));
            const dip = Math.sin(Math.PI * prog(t, p - 0.05, p + 0.22));
            const near = 1 - clamp(Math.abs(t - p) / 1.2);
            return (
              <React.Fragment key={st.k}>
                <div style={{ position: 'absolute', left: BX - 66, top: y - 66, width: 132, height: 132, borderRadius: 66,
                  background: 'conic-gradient(from 20deg,#8b8f94,#eef0f2,#80848a,#d9dce0,#8b8f94,#f3f4f5,#7d8186,#8b8f94)',
                  boxShadow: `0 2px 0 rgba(255,255,255,.7), 0 6px 12px rgba(0,0,0,.35), 0 0 0 ${lit * 5}px rgba(255,201,110,${lit}), 0 0 ${lit * 60}px ${lit * 14}px rgba(255,180,70,${lit * 0.75})` }}>
                  <div style={{ position: 'absolute', left: 16, top: 16, width: 100, height: 100, borderRadius: 50, scale: `${1 - dip * 0.07}`,
                    background: lit > 0.02 ? `radial-gradient(circle at 42% 36%, #fff8e6, rgba(240,196,110,${0.5 + lit * 0.5}) 62%, #c98f2c)` : 'radial-gradient(circle at 42% 36%, #f6f7f8, #b3b7bb 62%, #868a8f)',
                    boxShadow: `inset 0 ${-2 + dip * 8}px ${6 + dip * 10}px rgba(0,0,0,${0.25 + dip * 0.3}), inset 0 2px 1px rgba(255,255,255,.8)`, display: 'grid', placeItems: 'center' }}>
                    <Icon kind={st.icon} lit={lit} />
                  </div>
                </div>
                <div style={{ position: 'absolute', left: 250, top: y - 52, width: PW - 280 }}>
                  <div style={{ fontFamily: SANS, fontWeight: 800, fontSize: 52, letterSpacing: '0.14em', lineHeight: 1.05,
                    color: lit > 0.02 ? `rgb(${46 + 90 * lit},${44 + 50 * lit},${40 - 10 * lit})` : '#2e3033', textShadow: `0 1px 0 rgba(255,255,255,.6), 0 0 ${lit * 18}px rgba(255,190,90,${lit * 0.6})` }}>{st.title}</div>
                  <div style={{ fontFamily: SANS, fontWeight: 600, fontSize: 27, color: '#43464b', marginTop: 8, letterSpacing: '0.02em', textShadow: '0 1px 0 rgba(255,255,255,.5)', opacity: 0.55 + 0.45 * Math.max(lit, near) }}>{st.sub}</div>
                </div>
              </React.Fragment>
            );
          })}
        </Steel>
      </div>
    </AbsoluteFill>
  );
};
