// A woman's hand, drawn in SVG: index finger out with a nude nail and two gold rings, the other fingers
// curled, the thumb tucked. The fingertip is at (150, 10) in its own units; the film places that point
// on whatever it taps.
import React from 'react';

export const TIP = { x: 150, y: 10 };
export const HAND_W = 560, HAND_H = 1000;

export const Hand: React.FC<{ x: number; y: number; lift: number; size?: number; angle?: number }> = ({ x, y, lift, size = 1.35, angle = -26 }) => {
  // lifted: the hand rises a little towards the camera and its shadow spreads
  const sc = size * (1 + lift * 0.07);
  return (
    <svg viewBox={`0 0 ${HAND_W} ${HAND_H}`} width={HAND_W * sc} height={HAND_H * sc}
      style={{ position: 'absolute', left: x - TIP.x * sc, top: y - TIP.y * sc, transformOrigin: `${TIP.x * sc}px ${TIP.y * sc}px`, rotate: `${angle}deg`,
        translate: `${lift * 26}px ${lift * 30}px`, filter: `drop-shadow(${-14 - lift * 24}px ${22 + lift * 40}px ${16 + lift * 26}px rgba(20,10,5,${0.42 - lift * 0.12}))`, overflow: 'visible' }}>
      <defs>
        <linearGradient id="fing" x1="0" x2="1">
          <stop offset="0" stopColor="#cf9576" /><stop offset=".42" stopColor="#f4d3bc" /><stop offset=".7" stopColor="#e8b899" /><stop offset="1" stopColor="#c88d6e" />
        </linearGradient>
        <linearGradient id="arm" x1="0" x2="1">
          <stop offset="0" stopColor="#c98e70" /><stop offset=".45" stopColor="#efc8ae" /><stop offset="1" stopColor="#c4896b" />
        </linearGradient>
        <radialGradient id="back" cx=".42" cy=".38" r=".75">
          <stop offset="0" stopColor="#f3d0b7" /><stop offset=".7" stopColor="#e2ad8e" /><stop offset="1" stopColor="#cc9172" />
        </radialGradient>
        <linearGradient id="knk" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f2cdb3" /><stop offset=".6" stopColor="#e0a98a" /><stop offset="1" stopColor="#c4876a" />
        </linearGradient>
        <linearGradient id="nail" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f3c4bb" /><stop offset="1" stopColor="#d9918a" />
        </linearGradient>
        <linearGradient id="gold" x1="0" x2="1">
          <stop offset="0" stopColor="#8e6420" /><stop offset=".3" stopColor="#f6dfa0" /><stop offset=".55" stopColor="#c9973a" /><stop offset=".8" stopColor="#f2d48a" /><stop offset="1" stopColor="#7d561a" />
        </linearGradient>
      </defs>
      {/* forearm */}
      <path d="M176 620 C 168 760, 178 900, 196 1000 L 430 1000 C 418 890, 404 770, 386 640 Z" fill="url(#arm)" />
      {/* a fine gold chain at the wrist */}
      <path d="M170 700 C 240 730, 330 726, 396 690" fill="none" stroke="url(#gold)" strokeWidth="6" strokeLinecap="round" />
      {/* back of the hand */}
      <path d="M112 330 C 98 420, 108 520, 150 620 C 192 690, 332 702, 388 642 C 424 592, 424 500, 398 432 C 376 382, 300 352, 186 330 Z" fill="url(#back)" />
      {/* curled middle, ring and little fingers */}
      <rect x="182" y="326" width="80" height="150" rx="40" fill="url(#knk)" stroke="#c48a6c" strokeOpacity=".35" strokeWidth="2" />
      <rect x="252" y="350" width="74" height="138" rx="37" fill="url(#knk)" stroke="#c48a6c" strokeOpacity=".35" strokeWidth="2" />
      <rect x="318" y="386" width="64" height="118" rx="32" fill="url(#knk)" stroke="#c48a6c" strokeOpacity=".35" strokeWidth="2" />
      {[[222, 372], [289, 394], [350, 426]].map(([cx, cy]) => <ellipse key={cx} cx={cx} cy={cy} rx="18" ry="9" fill="#fbe3d2" opacity=".55" />)}
      {/* tendons */}
      <path d="M220 470 C 230 540, 250 600, 270 650 M285 480 C 292 545, 300 600, 312 650" stroke="#c98f72" strokeOpacity=".28" strokeWidth="5" fill="none" strokeLinecap="round" />
      {/* the index finger */}
      <path d="M114 350 L 119 72 Q 120 12 150 10 Q 180 12 182 72 L 192 350 Z" fill="url(#fing)" />
      <path d="M128 150 Q 150 160 174 150 M126 258 Q 150 270 178 258" stroke="#bd8466" strokeOpacity=".45" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      {/* nail */}
      <path d="M130 74 Q 128 26 150 24 Q 172 26 170 74 Q 150 82 130 74 Z" fill="url(#nail)" stroke="#c9827b" strokeOpacity=".5" strokeWidth="1.5" />
      <ellipse cx="143" cy="46" rx="5" ry="15" fill="#fff" opacity=".55" />
      {/* two stacked gold rings */}
      <rect x="114" y="268" width="76" height="13" rx="6" fill="url(#gold)" />
      <rect x="113" y="288" width="79" height="22" rx="9" fill="url(#gold)" />
      <rect x="120" y="292" width="60" height="4" rx="2" fill="#fff6d8" opacity=".6" />
      {/* the thumb, tucked along the side */}
      <g transform="rotate(26 80 495)">
        <rect x="40" y="384" width="80" height="236" rx="40" fill="url(#fing)" />
        <path d="M58 420 Q 56 394 80 392 Q 104 394 102 420 Q 80 428 58 420 Z" fill="url(#nail)" />
        <path d="M52 500 Q 80 510 108 500" stroke="#bd8466" strokeOpacity=".4" strokeWidth="2.5" fill="none" />
      </g>
    </svg>
  );
};
