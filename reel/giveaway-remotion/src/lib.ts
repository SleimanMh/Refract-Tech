// Small timing helpers. Every moment in the film is a function of t (seconds), read from src/times.json.
import times from './times.json';

export const T = times;
export const L = times.lines;
/** The film's cues, worked out from the voice in scripts/vo.py. */
export const C = times.cues;
export const clamp = (x: number, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const prog = (t: number, a: number, b: number) => clamp((t - a) / (b - a));
export const ease = {
  inOut: (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2),
  out: (x: number) => 1 - Math.pow(1 - x, 3),
  in: (x: number) => x * x * x,
  outExpo: (x: number) => (x >= 1 ? 1 : 1 - Math.pow(2, -10 * x)),
  inOutQuint: (x: number) => (x < 0.5 ? 16 * Math.pow(x, 5) : 1 - Math.pow(-2 * x + 2, 5) / 2),
  outBack: (x: number) => 1 + 2.2 * Math.pow(x - 1, 3) + 1.2 * Math.pow(x - 1, 2),
};
/** Piecewise keyframes: [[time, value], ...], eased between each pair. */
export function keys(t: number, pts: [number, number][], e = ease.inOut) {
  if (t <= pts[0][0]) return pts[0][1];
  for (let i = 1; i < pts.length; i++) {
    const [t1, v1] = pts[i];
    if (t <= t1) { const [t0, v0] = pts[i - 1]; return v0 + (v1 - v0) * e(prog(t, t0, t1)); }
  }
  return pts[pts.length - 1][1];
}
/** Where in a spoken line a word falls (the voice keeps an even pace). */
export const said = (k: keyof typeof times.lines, w: string) => {
  const l = times.lines[k]; return l.start + (l.end - l.start) * l.text.toLowerCase().indexOf(w.toLowerCase()) / l.text.length;
};
/** A camera: puts world point (fx, fy) at the centre of the 1080 × 1920 frame, at scale s. */
export const camera = (fx: number, fy: number, s: number) => ({
  transformOrigin: '0 0',
  transform: `translate(${540 - fx * s}px, ${960 - fy * s}px) scale(${s})`,
});
/** A CSS transform that lays a w × h element onto a screen's four corners (clockwise from top left), as a
 *  projective map, so a flat page sits in a real screen with its perspective. Use with transformOrigin 0 0. */
export function quad(w: number, h: number, q: number[][]) {
  const [[x0, y0], [x1, y1], [x2, y2], [x3, y3]] = q;
  const dx1 = x1 - x2, dx2 = x3 - x2, dy1 = y1 - y2, dy2 = y3 - y2, sx = x0 - x1 + x2 - x3, sy = y0 - y1 + y2 - y3;
  const den = dx1 * dy2 - dx2 * dy1, g = (sx * dy2 - dx2 * sy) / den, k = (dx1 * sy - sx * dy1) / den;
  const a = x1 - x0 + g * x1, b = x3 - x0 + k * x3, d = y1 - y0 + g * y1, e = y3 - y0 + k * y3;
  return `matrix3d(${a / w},${d / w},0,${g / w},${b / h},${e / h},0,${k / h},0,0,1,0,${x0},${y0},0,1)`;
}
