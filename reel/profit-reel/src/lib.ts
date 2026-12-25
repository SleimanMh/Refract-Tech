// Timing helpers. Everything on screen is a function of t (seconds); the phrases come from src/times.json,
// which scripts/voice.py writes from the recording, so the picture always follows the voice.
import shop from './shop-times.json';
import times from './times.json';

export const V = times.phrases;
export const END = Math.round((times.voiceEnd + 3) * 10) / 10;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
export const ease = {
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  in: (x: number) => x * x * x,
  expo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  back: (x: number) => 1 + 2.0 * Math.pow(x - 1, 3) + 1.0 * Math.pow(x - 1, 2),
};
/** Eased 0 → 1 from time a, over d seconds. */
export const go = (t: number, a: number, d = 0.6, e = ease.expo) => e(prog(t, a, a + d));
export function keys(t: number, pts: [number, number][], e = ease.inOut) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) return mix(pts[i - 1][1], pts[i][1], e(prog(t, pts[i - 1][0], pts[i][0])));
  return pts[pts.length - 1][1];
}
export const num = (n: number) => Math.round(n).toLocaleString('en-US');
export const usd = (n: number) => '$' + num(n);
/** Lays a w × h element onto four screen corners (clockwise from top left), in perspective. Use with transformOrigin 0 0. */
export function quad(w: number, h: number, q: number[][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}
/** The demo month shown on every screen. It adds up: revenue − expenses = profit, and the four costs make the expenses. */
export const BOOKS = { orders: 1284, revenue: 48250, expenses: 36900, profit: 11350, growth: 18, stock: 21700, rent: 8400, delivery: 3600, ads: 3200 };
export const C = { navy: '#11112B', navy2: '#1B1A40', violet: '#713DE8', purple: '#B66CFA', coral: '#FF906B', cloud: '#F7F5FF', ink2: '#CFCAE8', ink3: '#9A94BF', green: '#5FE0A8' };
export const GRAD = `linear-gradient(95deg, ${C.violet}, ${C.purple} 50%, ${C.coral})`;
export const SANS = 'Albert Sans', AR = 'IBM Plex Sans Arabic';

/** The 3D shop was rendered to an earlier take (shop-times.json). This gives the moment of that take that matches t now. */
const PIN = (['shop', 'sales', 'grow', 'lira', 'why', 'today', 'online', 'website', 'help', 'profit', 'contact'] as (keyof typeof V)[]).flatMap((k) => [[V[k].start, shop.phrases[k].start], [V[k].end, shop.phrases[k].end]]);
export function shopTime(t: number) {
  let a = [0, 0];
  for (const b of PIN) { if (t <= b[0]) return mix(a[1], b[1], (t - a[0]) / Math.max(0.001, b[0] - a[0])); a = b; }
  return a[1] + t - a[0];
}
export const SHOP = shop.phrases;
