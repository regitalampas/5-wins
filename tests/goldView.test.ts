import { describe, expect, it } from 'vitest';
import {
  GOLD_GROW, GOLD_TREAD_Y, GOLD_VIEW_W, GOLD_ZOOM, easeInOut, goldFrame,
} from '../src/ui/goldView';
import { CX, STEPS } from '../src/ui/stair';

/** Apply `translate(a b) scale(s) translate(c d)` to a point. */
function apply(transform: string, [x, y]: [number, number]): [number, number] {
  const m = transform.match(/translate\(([-\d.]+) ([-\d.]+)\) scale\(([-\d.]+)\) translate\(([-\d.]+) ([-\d.]+)\)/);
  if (!m) throw new Error('unexpected transform: ' + transform);
  const [a, b, s, c, d] = m.slice(1).map(Number);
  return [a + s * (x + c), b + s * (y + d)];
}

const y5 = STEPS[4].y;

describe('goldFrame', () => {
  it('at progress 0 is the plain stair', () => {
    const f = goldFrame(0);
    expect(f.zoom).toBe(1);
    expect(f.grow).toBe(1);
    expect(f.lower).toBe(1);
    expect(f.faceH).toBe(STEPS[4].h);
    const [x, y] = apply(f.transform, [CX, y5]);
    expect(x).toBeCloseTo(CX, 6);
    expect(y).toBeCloseTo(y5, 6);
    // Any other point stays put too.
    const [x2, y2] = apply(f.transform, [10, 500]);
    expect(x2).toBeCloseTo(10, 6);
    expect(y2).toBeCloseTo(500, 6);
  });

  it('at progress 1 is zoomed onto the plinth, its face down to the bottom', () => {
    const f = goldFrame(1);
    expect(f.zoom).toBe(GOLD_ZOOM);
    expect(f.grow).toBe(GOLD_GROW);
    expect(f.lower).toBe(0);
    const [, tread] = apply(f.transform, [CX, y5]);
    expect(tread).toBeCloseTo(GOLD_TREAD_Y, 2);
    const [, bottom] = apply(f.transform, [CX, y5 + f.faceH]);
    expect(Math.abs(bottom - 580)).toBeLessThan(0.01);
  });

  it('puts the plinth at 80–90% of the visible width', () => {
    const share = (STEPS[4].w * GOLD_ZOOM) / GOLD_VIEW_W;
    expect(share).toBeGreaterThanOrEqual(0.8);
    expect(share).toBeLessThanOrEqual(0.9);
  });
});

describe('easeInOut', () => {
  it('runs 0 to 1 through 0.5 at the middle, without turning back', () => {
    expect(easeInOut(0)).toBe(0);
    expect(easeInOut(1)).toBe(1);
    expect(easeInOut(0.5)).toBe(0.5);
    const v = Array.from({ length: 11 }, (_, i) => easeInOut(i / 10));
    for (let i = 1; i < v.length; i++) expect(v[i]).toBeGreaterThanOrEqual(v[i - 1]);
  });

  it('clamps outside 0..1', () => {
    expect(easeInOut(-1)).toBe(0);
    expect(easeInOut(2)).toBe(1);
  });
});
