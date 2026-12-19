import { expect, test } from 'vitest';
import { CLIMB_SECONDS, pose, type V3 } from '../src/ui/figure/rig';
import { STAIR, figureScale, restProjection, stepProjection } from '../src/ui/figure/camera';

const dist = (a: V3, b: V3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

test('pose(0) is Ready', () => {
  expect(pose(0).hip).toEqual([-112, 50, 0]);
});

test('pose clamps past the end', () => {
  expect(pose(CLIMB_SECONDS)).toEqual(pose(9));
  expect(pose(-3)).toEqual(pose(0));
});

test('limb segments keep their length', () => {
  for (let i = 0; i <= 28; i++) {
    const p = pose(i * 0.1);
    for (const [limb, L] of [[p.legR, 26], [p.legL, 26], [p.armR, 20], [p.armL, 20]] as const) {
      expect(limb).toHaveLength(3);
      expect(Math.abs(dist(limb[0], limb[1]) - L)).toBeLessThan(0.01);
      expect(Math.abs(dist(limb[1], limb[2]) - L)).toBeLessThan(0.01);
    }
  }
});

test('no NaN in any pose', () => {
  for (let i = 0; i <= 28; i++) {
    const p = pose(i * 0.1);
    const all = [p.hip, p.sh, p.u, p.back, p.head, ...p.legR, ...p.legL, ...p.armR, ...p.armL].flat();
    expect(all.every(Number.isFinite)).toBe(true);
  }
});

test('stepProjection centres on x 180', () => {
  expect(stepProjection(0)([0, 0, 0])[0]).toBeCloseTo(180, 6);
});

test('further along the stair is higher on screen', () => {
  for (let i = 0; i < STAIR.HT.length; i++) {
    const prj = stepProjection(i);
    expect(prj([150, 0, 0])[1]).toBeLessThan(prj([0, 0, 0])[1]);
  }
});

test('figureScale is positive and restProjection centres', () => {
  const w = figureScale(stepProjection(0), -112);
  expect(w).toBeGreaterThan(0);
  expect(restProjection(2, 100, 200)([0, 0, 0])[0]).toBe(50);
});
