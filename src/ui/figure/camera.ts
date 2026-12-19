// Camera onto the Ascent, ported from docs/superpowers/mockups/figure-ranks.html.
import type { V3 } from './rig';

export const STAIR = { HT: [86, 65, 50, 38, 29], TD: [20, 15, 11, 9, 7], BASE: 520 };

const { HT, TD } = STAIR;
const top: number[] = [];
const bot: number[] = [];
let BACK = STAIR.BASE;
for (let i = 0, y = STAIR.BASE; i < 5; i++) {
  bot.push(y);
  top.push(y - HT[i]);
  y = y - HT[i] - TD[i];
  BACK = y;
}

const pl = (i: number) => (i < 0 ? 0.61 : i > 4 ? (HT[4] / 150) * 0.757 : HT[i] / 150);

export function stepProjection(step: number): (p: V3) => [number, number] {
  const i = step;
  return ([x, y, z]) => {
    const lo = x <= 0;
    const s0 = pl(lo ? i - 1 : i);
    const s1 = pl(lo ? i : i + 1);
    const f = lo ? -x / 150 : 1 - x / 150;
    const s = s1 * (s0 / s1) ** f;
    const yf = lo ? (i ? top[i - 1] : 574) : top[i];
    const yb = lo ? bot[i] : i < 4 ? bot[i + 1] : BACK;
    return [180 + z * s, yb + ((yf - yb) * (s - s1)) / (s0 - s1) - (lo ? y : y - 150) * s - 4.2 * s];
  };
}

export function figureScale(prj: (p: V3) => [number, number], hipX: number): number {
  const a = prj([hipX, 0, 0]);
  const b = prj([hipX, 0, 10]);
  return (b[0] - a[0]) / 10;
}

export function restProjection(w: number, W: number, H: number): (p: V3) => [number, number] {
  const base = H - 8;
  return ([x, y, z]) => [W / 2 + z * w, base - y * w + (x + 112) * 0.1 * w];
}
