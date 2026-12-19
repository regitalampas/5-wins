// Figure looks for the ten ranks, ported from docs/superpowers/mockups/figure-ranks.html.
import type { Pose, V3 } from './rig';

type Pt = [number, number];
type Line = Pt[];

interface Look {
  len: number;
  out: Line;
  cuts?: Line[];
  gem?: [number, number, number];
  spear?: 1;
  crown?: 1;
  paul?: 1;
  halo?: 1 | 2 | 3;
}

// Cloak outlines: right half as [b, a] (b = rig units sideways, a = 0 at the shoulders .. 1 at the hem), mirrored.
const R: Record<string, Line> = {
  mortal: [[0, -0.03], [9, -0.04], [15, 0.05], [17, 0.35], [19, 1], [0, 1.02]],
  init: [[0, -0.03], [9, -0.04], [16, 0.05], [18, 0.4], [20, 1], [0, 1.02]],
  hop: [[0, -0.03], [10, -0.04], [17, 0.06], [19, 0.4], [21, 1], [0, 1.02]],
  hero: [[0, -0.03], [10, -0.05], [17, 0.03], [20, 0.2], [31, 1], [17, 0.9], [5, 0.66], [0, 0.64]],
  legend: [[0, -0.03], [11, -0.05], [21, 0.06], [23, 0.3], [31, 1], [19, 0.95], [5, 0.72], [0, 0.7]],
  demi: [[0, -0.03], [11, -0.05], [22, 0.06], [26, 0.3], [35, 0.88], [28, 0.8], [30, 1], [20, 0.86], [17, 1], [10, 0.82], [6, 0.95], [0, 0.78]],
  titan: [[0, -0.03], [12, -0.06], [24, 0.04], [30, 0.25], [37, 0.72], [30, 0.68], [33, 0.92], [24, 0.82], [24, 1], [14, 0.86], [10, 1.02], [4, 0.88], [0, 1.04]],
  asc: [[0, -0.03], [12, -0.06], [22, 0], [28, 0.12], [30, 0.4], [34, 1], [24, 0.97], [20, 0.72], [13, 1], [5, 0.86], [0, 1.04]],
  oly: [[0, -0.03], [13, -0.06], [24, 0], [30, 0.15], [34, 0.4], [48, 0.9], [57, 1], [40, 0.96], [30, 0.88], [22, 1], [12, 0.9], [5, 1.02], [0, 0.94]],
};
const yoke: Line = [[-15, 0.06], [0, 0.33], [15, 0.06]];
const strap: Line[] = [[[16, 0.08], [-18, 0.8]], [[18, 0.15], [-16, 0.87]]];
const shoulderArc: Line = [[-22, 0.13], [0, 0.21], [22, 0.13]];
const collar: Line = [[-18, 0.12], [-14, 0.18], [-10, 0.11], [-6, 0.18], [-2, 0.11], [2, 0.18], [6, 0.11], [10, 0.18], [14, 0.11], [18, 0.17]];
const mir = (L: Line): Line => L.map(([b, a]) => [-b, a]);
const feathers = (list: Line[]): Line[] => list.flatMap((l) => [l, mir(l)]);

const RANKS: Look[] = [
  { len: 48, out: R.mortal },
  { len: 52, out: R.init, cuts: [yoke], gem: [0, 0.3, 4] },
  { len: 54, out: R.hop, cuts: strap, gem: [9, 0.2, 3.5] },
  { len: 54, out: R.hop, cuts: strap, gem: [9, 0.2, 3.5], spear: 1 },
  { len: 64, out: R.hero, cuts: [collar], gem: [0, 0.24, 5], spear: 1 },
  { len: 72, out: R.legend, cuts: [shoulderArc, ...strap], crown: 1 },
  { len: 74, out: R.demi, cuts: [shoulderArc, ...feathers([[[7, 0.25], [10, 0.78]], [[15, 0.22], [20, 0.8]], [[21, 0.2], [28, 0.78]]])], gem: [0, 0.15, 4], crown: 1 },
  { len: 76, out: R.titan, cuts: [shoulderArc, ...feathers([[[7, 0.22], [9, 0.82]], [[15, 0.2], [20, 0.8]], [[22, 0.18], [30, 0.66]]])], gem: [0, 0.16, 5], halo: 1 },
  { len: 78, out: R.asc, cuts: feathers([[[9, 0.22], [11, 0.9]], [[18, 0.2], [24, 0.92]]]), gem: [0, 0.17, 6], paul: 1, halo: 2 },
  { len: 80, out: R.oly, cuts: feathers([[[7, 0.2], [10, 0.9]], [[15, 0.2], [26, 0.86]], [[22, 0.24], [40, 0.86]]]), gem: [0, 0.17, 6], paul: 1, halo: 3 },
];

const chev = (a: number, b: number, n: number, dep: number): Line =>
  Array.from({ length: 2 * n + 1 }, (_, i) => [-b + (i * b) / n, a + (i % 2 ? dep : 0)] as Pt);
const fold = (b0: number, a0: number, b1: number, a1: number): Line => [[b0, a0], [b1, a1]];
const TEX: Line[][] = [
  [[[-9, 0.05], [0, 0.1], [9, 0.05]], fold(-6, 0.3, -8, 0.92), fold(7, 0.42, 9, 0.9), fold(1, 0.6, 2, 0.96)],
  [fold(-8, 0.45, -10, 0.94), fold(8, 0.45, 10, 0.94), fold(0, 0.55, 1, 0.96), [[-17, 0.6], [-15, 0.66]], [[17, 0.7], [15, 0.76]]],
  [fold(-10, 0.2, -12, 0.6), fold(10, 0.5, 12, 0.95), fold(-3, 0.86, -4, 0.97), [[-19, 0.92], [-14, 0.99]]],
  [fold(-10, 0.2, -12, 0.6), fold(10, 0.5, 12, 0.95), fold(-3, 0.86, -4, 0.97), [[-19, 0.92], [-14, 0.99]]],
  [chev(0.25, 17, 5, 0.05), fold(18, 0.3, 27, 0.94), fold(-18, 0.3, -27, 0.94), fold(4, 0.7, 14, 0.86), fold(-4, 0.7, -14, 0.86), fold(10, 0.3, 13, 0.6), fold(-10, 0.3, -13, 0.6)],
  [[[-23, 0.26], [0, 0.34], [23, 0.26]], fold(20, 0.36, 28, 0.95), fold(-20, 0.36, -28, 0.95), fold(5, 0.74, 17, 0.92), fold(-5, 0.74, -17, 0.92), fold(10, 0.4, 13, 0.7), fold(-10, 0.4, -13, 0.7)],
  [chev(0.42, 26, 4, 0.1), [[-23, 0.2], [0, 0.27], [23, 0.2]]],
  [chev(0.3, 28, 4, 0.1), chev(0.56, 33, 5, 0.1), fold(30, 0.3, 35, 0.68), fold(-30, 0.3, -35, 0.68)],
  [chev(0.45, 30, 4, 0.09), fold(26, 0.15, 32, 0.97), fold(-26, 0.15, -32, 0.97), fold(4, 0.3, 5, 0.84), fold(-4, 0.3, -5, 0.84), [[-10, 0.02], [0, 0.06], [10, 0.02]]],
  [chev(0.3, 30, 4, 0.09), chev(0.52, 42, 6, 0.09), fold(30, 0.2, 46, 0.88), fold(-30, 0.2, -46, 0.88), fold(4, 0.3, 5, 0.88), fold(-4, 0.3, -5, 0.88), [[-12, 0.02], [0, 0.07], [12, 0.02]]],
];
const PAULTEX: Line[] = [[[10, 0.03], [22, 0.1]], [[6, -0.03], [16, -0.01]]];

const add = (a: number[], b: number[], s = 1): V3 => a.map((v, i) => v + b[i] * s) as V3;
const lerp = (a: number[], b: number[], t: number): number[] => a.map((v, i) => v + (b[i] - v) * t);
const f2 = (v: number) => v.toFixed(2);
const P2 = (a: number[][]) => a.map((p) => p.map(f2).join(',')).join(' ');
const norm = (a: number[]) => {
  const l = Math.hypot(...a) || 1;
  return a.map((v) => v / l);
};

function star(cx: number, cy: number, r: number): string {
  const q = 0.2 * r;
  const s = 0.72 * r;
  return `<polygon points="${P2([[cx, cy - r], [cx + q, cy - q], [cx + s, cy], [cx + q, cy + q], [cx, cy + r], [cx - q, cy + q], [cx - s, cy], [cx - q, cy - q]])}"/>`;
}

function crown(x: number, y: number, w: number): string {
  const b = y - 7.5 * w;
  return (
    `<polygon points="${P2([[x - 7 * w, b + 3 * w], [x - 7.5 * w, b - 4 * w], [x - 4 * w, b - 1 * w], [x - 2.5 * w, b - 8 * w], [x, b - 4 * w], [x, b - 4 * w], [x, b - 14 * w], [x, b - 4 * w], [x + 2.5 * w, b - 8 * w], [x + 4 * w, b - 1 * w], [x + 7.5 * w, b - 4 * w], [x + 7 * w, b + 3 * w]])}" stroke="var(--ink)" stroke-width="${1.2 * w}" stroke-linejoin="round"/>` +
    `<polygon points="${P2([[x - 1.6 * w, b - 4 * w], [x, b - 15 * w], [x + 1.6 * w, b - 4 * w]])}"/>`
  );
}

export function figureMarkup(
  p: Pose,
  prj: (v: V3) => [number, number],
  w: number,
  rank: number,
  opts: { tex: boolean; flat?: boolean },
): string {
  const o = opts;
  const flat = !!o.flat;
  const K = RANKS[rank];
  const cw = Math.max(1.3 * w, 0.9);
  const ln = (a: V3[], q: number) => `<polyline class="limb" points="${P2(a.map(prj))}" stroke-width="${q * w}"/>`;
  // cloak frame: hangs from the shoulders, halfway between the body's line and straight down
  const top = add(p.sh, p.u, 1);
  const dir = norm(lerp(p.u.map((v) => -v), [0, -1, 0], 0.55));
  const hemC = add(top, dir, K.len);
  const CP = ([b, a]: Pt) => prj(add(add(lerp(top, hemC, a), [0, 0, b]), p.back, 5));
  const cut = (pts: Line) => `<polyline class="cut" points="${P2(pts.map(CP))}" stroke-width="${f2(cw)}"/>`;
  let s = ln(p.legL, 7) + ln(p.legR, 7) + ln(p.armL, 6) + ln(p.armR, 6);
  const out = [...K.out, ...mir(K.out).reverse()];
  s += `<polygon points="${P2(out.map(CP))}" stroke="var(--ink)" stroke-width="${2 * w}" stroke-linejoin="round"/>`;
  if (!flat) (K.cuts || []).forEach((c) => (s += cut(c)));
  if (!flat && o.tex) TEX[rank].forEach((c) => (s += cut(c)));
  if (!flat && K.gem) {
    const [b, a, r] = K.gem;
    const d: Line = [[b, a - (r / K.len) * 1.4], [b + r, a], [b, a + (r / K.len) * 1.4], [b - r, a]];
    s += `<polygon class="cut" points="${P2(d.map(CP))}" stroke-width="${f2(cw)}"/>`;
    const c = CP([b, a]);
    s += `<circle class="cutf" cx="${f2(c[0])}" cy="${f2(c[1])}" r="${f2(Math.max(0.8 * w, 0.6))}"/>`;
  }
  if (K.paul) {
    for (const sg of [1, -1]) {
      const pts: Line = ([[3, -0.07], [18, -0.05], [31, 0.1], [22, 0.13], [13, 0.08], [5, 0.04]] as Line).map(([b, a]) => [b * sg, a]);
      s += `<polygon points="${P2(pts.map(CP))}" stroke="var(--ink)" stroke-width="${1.5 * w}" stroke-linejoin="round"/>`;
      if (!flat) {
        s += cut([[8 * sg, 0], [24 * sg, 0.08]]);
        if (o.tex) PAULTEX.forEach((c) => (s += cut(c.map(([b, a]) => [b * sg, a] as Pt))));
      }
    }
  }
  if (K.spear) {
    const a = prj(add(add(add(p.hip, [0, 0, -17]), p.u, -14), p.back, 11));
    const b = prj(add(add(add(p.sh, [0, 0, 17]), p.u, 30), p.back, 11));
    const dx = b[0] - a[0];
    const dy = b[1] - a[1];
    const L = Math.hypot(dx, dy) || 1;
    const ux = dx / L;
    const uy = dy / L;
    const px = -uy;
    const py = ux;
    s += `<line class="limb" x1="${f2(a[0])}" y1="${f2(a[1])}" x2="${f2(b[0])}" y2="${f2(b[1])}" stroke-width="${2.6 * w}"/>`;
    s += `<polygon points="${P2([[b[0] + px * 3 * w, b[1] + py * 3 * w], [b[0] + ux * 13 * w, b[1] + uy * 13 * w], [b[0] - px * 3 * w, b[1] - py * 3 * w], [b[0] - ux * 3 * w, b[1] - uy * 3 * w]])}"/>`;
  }
  const h = prj(p.head);
  const x = h[0];
  const y = h[1];
  const ring = (r: number, sw: number) =>
    `<circle cx="${f2(x)}" cy="${f2(y - 2 * w)}" r="${f2(r * w)}" fill="none" stroke="var(--ink)" stroke-width="${f2(sw * w)}"/>`;
  const corners: Pt[] = [[-1, -1], [1, -1], [-1, 1], [1, 1]];
  if (K.halo === 1) {
    s += ring(15, 1.6) + star(x - 15 * w, y - 2 * w, 4.5 * w) + star(x + 15 * w, y - 2 * w, 4.5 * w) + star(x, y - 20 * w, 8 * w);
  }
  if (K.halo === 2) {
    s += ring(16, 1.8);
    for (const [dx, dy] of corners) s += star(x + dx * 11.3 * w, y - 2 * w + dy * 11.3 * w, 4 * w);
    s += star(x - 16 * w, y - 2 * w, 5 * w) + star(x + 16 * w, y - 2 * w, 5 * w) + star(x, y - 34 * w, 11 * w);
  }
  if (K.halo === 3) {
    s += ring(16, 1.6) + ring(22, 1.6);
    for (const [dx, dy] of corners) s += star(x + dx * 15.6 * w, y - 2 * w + dy * 15.6 * w, 5.5 * w);
    s += star(x - 22 * w, y - 2 * w, 6 * w) + star(x + 22 * w, y - 2 * w, 6 * w) + star(x, y - 40 * w, 13 * w) + crown(x, y - 4 * w, w * 0.8);
  }
  s += `<ellipse cx="${f2(x)}" cy="${f2(y)}" rx="${f2(8 * w)}" ry="${f2(9.5 * w)}"/>`;
  if (K.crown) s += crown(x, y, w);
  return s;
}
