// The stair's geometry, ported from design-system/components/bundle.js (Ascent).
// Each step is a riser and a tread; every step is the same stone seen from further away.

export const CX = 180;
const W = [344, 262, 200, 153, 117];
const H = [86, 65, 50, 38, 29];
const T = [20, 15, 11, 9, 7];
const BASE = 520;

export interface Step { y: number; w: number; h: number; t: number; back: number; nw: number }

export const STEPS: Step[] = [];
let y = BASE;
for (let i = 0; i < 5; i++) {
  const top = y - H[i];
  const back = top - T[i];
  STEPS.push({ y: top, w: W[i], h: H[i], t: T[i], back, nw: i < 4 ? W[i + 1] : 98 });
  y = back;
}
/** The back edge of the top step, where the beam starts. */
export const TOP = y;

/** Width of the light (beam core) after n wins; 98 is full. */
export const LIGHT = [3, 9, 20, 36, 58, 98];

const STARS: [number, number, number][] = [
  [0.06, 0.3, 1], [0.13, 0.72, 1.6], [0.21, 0.2, 0.9], [0.29, 0.55, 1], [0.36, 0.84, 0.8], [0.44, 0.28, 2.4],
  [0.52, 0.66, 0.9], [0.6, 0.16, 1.1], [0.68, 0.48, 0.8], [0.75, 0.8, 1.5], [0.83, 0.32, 1], [0.9, 0.62, 2], [0.95, 0.18, 0.8],
];

export type Star = { key: number; d: string } | { key: number; cx: number; cy: number; r: number };

/** The stars on step k's riser: four-point stars for the big ones, dots for the rest. */
export function starsOn(s: Step, k: number): Star[] {
  const out: Star[] = [];
  STARS.forEach((a, i) => {
    if ((i + k) % (k > 2 ? 3 : 2) === 1 && k > 0) return;
    const u = (a[0] + k * 0.37) % 1;
    const x = CX - s.w / 2 + 6 + u * (s.w - 12);
    const yy = s.y + 4 + ((a[1] + k * 0.23) % 1) * (s.h - 8);
    const r = a[2] * (1 - k * 0.12);
    if (r > 1.4) {
      out.push({
        key: i,
        d: 'M' + x + ' ' + (yy - r * 2) + 'L' + (x + r * 0.45) + ' ' + (yy - r * 0.45) + 'L' + (x + r * 2) + ' ' + yy +
          'L' + (x + r * 0.45) + ' ' + (yy + r * 0.45) + 'L' + x + ' ' + (yy + r * 2) + 'L' + (x - r * 0.45) + ' ' + (yy + r * 0.45) +
          'L' + (x - r * 2) + ' ' + yy + 'L' + (x - r * 0.45) + ' ' + (yy - r * 0.45) + 'Z',
      });
    } else {
      out.push({ key: i, cx: x, cy: yy, r: r * 0.8 });
    }
  });
  return out;
}
