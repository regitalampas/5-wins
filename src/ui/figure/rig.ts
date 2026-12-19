// Regi's climb rig, ported from docs/superpowers/mockups/figure-ranks.html.
export type V3 = [number, number, number];

export interface Pose {
  hip: V3;
  sh: V3;
  u: V3;
  back: V3;
  head: V3;
  legR: V3[];
  legL: V3[];
  armR: V3[];
  armL: V3[];
}

interface Key {
  t: number;
  h: [number, number];
  l: number;
  A: V3;
  B: V3;
  P: V3;
  Q: V3;
  k: number;
  g: number;
}

const K: Key[] = [
  { t: 0, h: [-112, 50], l: 4, A: [-120, 0, 6], B: [-104, 0, -6], P: [-104, 46, 14], Q: [-115, 46, -14], k: 0.2, g: 0 },
  { t: 0.34, h: [-92, 44], l: 30, A: [-120, 0, 5], B: [-72, 14, -6], P: [-54, 74, 10], Q: [-104, 56, -15], k: 0.2, g: 0 },
  { t: 0.5, h: [-66, 46], l: 24, A: [-82, 18, 5], B: [-50, 0, -6], P: [-74, 60, 14], Q: [-32, 70, -11], k: 0.2, g: 0 },
  { t: 0.7, h: [-42, 30], l: 38, A: [-34, 0, 8], B: [-50, 0, -8], P: [-54, 40, 19], Q: [-52, 44, -19], k: 0.5, g: 0 },
  { t: 0.86, h: [-26, 76], l: 8, A: [-36, 25, 5], B: [-46, 30, -7], P: [-5, 142, 13], Q: [-3, 137, -13], k: 0.2, g: 0 },
  { t: 1, h: [-24, 90], l: 14, A: [-20, 42, 6], B: [-34, 41, -5], P: [4, 151, 16], Q: [4, 151, -16], k: 0.3, g: 1 },
  { t: 1.22, h: [-27, 86], l: 26, A: [-6, 56, 11], B: [-6, 43, -9], P: [4, 151, 16], Q: [4, 151, -16], k: 0.8, g: 1 },
  { t: 1.52, h: [-22, 114], l: 12, A: [-6, 84, 13], B: [-6, 67, -9], P: [4, 151, 16], Q: [4, 151, -16], k: 0.8, g: 1 },
  { t: 1.8, h: [-6, 159], l: 25, A: [-12, 110, 7], B: [-16, 108, -6], P: [10, 151, 15], Q: [10, 151, -15], k: 0.2, g: 1 },
  { t: 2.06, h: [2, 166], l: 45, A: [30, 150, 17], B: [-14, 122, -7], P: [12, 151, 11], Q: [12, 151, -15], k: 0.8, g: 1 },
  { t: 2.32, h: [20, 183], l: 34, A: [30, 150, 10], B: [12, 160, -6], P: [46, 184, 14], Q: [12, 184, -16], k: 0.3, g: 0 },
  { t: 2.66, h: [38, 200], l: 4, A: [30, 150, 6], B: [46, 150, -6], P: [46, 196, 14], Q: [35, 196, -14], k: 0.2, g: 0 },
];

export const CLIMB_SECONDS = 2.8;

const flat = (k: Key): number[] => [...k.h, k.l, ...k.A, ...k.B, ...k.P, ...k.Q, k.k, k.g];
const F = K.map(flat);
const N = K.length;
const D = F.map((f, i) =>
  f.map((v, j) => {
    if (!i || i === N - 1) return 0;
    const a = (v - F[i - 1][j]) / (K[i].t - K[i - 1].t);
    const b = (F[i + 1][j] - v) / (K[i + 1].t - K[i].t);
    return a * b <= 0 ? 0 : (2 * a * b) / (a + b);
  }),
);

const sub = (a: number[], b: number[]) => a.map((v, i) => v - b[i]);
const add = (a: number[], b: number[], s = 1) => a.map((v, i) => v + b[i] * s);
const dot = (a: number[], b: number[]) => a.reduce((s, v, i) => s + v * b[i], 0);
const len = (a: number[]) => Math.sqrt(dot(a, a));

// Two-bone limb: returns [start, joint, end]; the end is pulled in if out of reach.
function limb(a: number[], b: number[], L: number, pole: number[]): V3[] {
  const d = sub(b, a);
  let n = len(d) || 1e-6;
  const u = d.map((v) => v / n);
  n = Math.min(n, 2 * L - 0.05);
  let p = add(pole, u, -dot(pole, u));
  const m = len(p) || 1;
  p = p.map((v) => v / m);
  return [
    a as V3,
    add(add(a, u, n / 2), p, Math.sqrt(L * L - (n * n) / 4)) as V3,
    add(a, u, n) as V3,
  ];
}

export function pose(t: number): Pose {
  t = Math.max(0, Math.min(K[N - 1].t, t));
  let i = 0;
  while (i < N - 2 && t > K[i + 1].t) i++;
  const H = K[i + 1].t - K[i].t;
  const s = (t - K[i].t) / H;
  const s2 = s * s;
  const s3 = s2 * s;
  const v = F[i].map(
    (a, j) =>
      (2 * s3 - 3 * s2 + 1) * a +
      (s3 - 2 * s2 + s) * H * D[i][j] +
      (3 * s2 - 2 * s3) * F[i + 1][j] +
      (s3 - s2) * H * D[i + 1][j],
  );
  const r = (v[2] * Math.PI) / 180;
  const u: V3 = [Math.sin(r), Math.cos(r), 0];
  const back: V3 = [-u[1], u[0], 0];
  let hip: number[] = [v[0], v[1], 0];
  let sh = add(hip, u, 32);
  const P = v.slice(9, 12);
  const Q = v.slice(12, 15);
  const k = v[15];
  for (const [h, zz] of [[P, 8], [Q, -8]] as const) {
    const d = sub(h, add(sh, [0, 0, zz]));
    const e = len(d) - 39.8;
    if (e > 0 && v[16] > 0.5) {
      const m = d.map((q, j) => (j < 2 ? (q * e) / len(d) : 0));
      hip = add(hip, m);
      sh = add(sh, m);
    }
  }
  const z = (p: number[], q: number) => add(p, [0, 0, q]);
  const q = r * 0.55;
  return {
    hip: hip as V3,
    sh: sh as V3,
    u,
    back,
    head: add(sh, [Math.sin(q) * 17, Math.cos(q) * 17, 0]) as V3,
    legR: limb(z(hip, 4), v.slice(3, 6), 26, [1, 0.5, k]),
    legL: limb(z(hip, -4), v.slice(6, 9), 26, [1, 0.5, -k]),
    armR: limb(z(sh, 8), P, 20, [-1, -0.4, 0.7]),
    armL: limb(z(sh, -8), Q, 20, [-1, -0.4, -0.7]),
  };
}
