import { expect, test } from 'vitest';
import { figureMarkup } from '../src/ui/figure/looks';
import { pose } from '../src/ui/figure/rig';
import { restProjection } from '../src/ui/figure/camera';

const prj = restProjection(1, 120, 160);
const draw = (rank: number, opts: { tex: boolean; flat?: boolean } = { tex: true }) =>
  figureMarkup(pose(0), prj, 1, rank, opts);
const ranks = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

test('every rank draws markup without NaN', () => {
  for (const r of ranks) {
    for (const o of [{ tex: true }, { tex: false }, { tex: true, flat: true }]) {
      const s = draw(r, o);
      expect(s.length).toBeGreaterThan(0);
      expect(s).not.toContain('NaN');
    }
  }
});

test('cut strokes are at least 0.9 wide', () => {
  for (const r of ranks) {
    const widths = [...draw(r).matchAll(/class="cut"[^>]*stroke-width="([\d.]+)"/g)].map((m) => Number(m[1]));
    expect(widths.length).toBeGreaterThan(0);
    for (const w of widths) expect(w).toBeGreaterThanOrEqual(0.9);
  }
});

test('flat draws no cut or cutf', () => {
  for (const r of ranks) {
    const s = draw(r, { tex: true, flat: true });
    expect(s).not.toContain('class="cut"');
    expect(s).not.toContain('class="cutf"');
  }
});

test('halo is a ring circle: rank 0 has none, rank 7 has one', () => {
  expect(draw(0)).not.toMatch(/<circle[^>]*fill="none"/);
  expect(draw(7)).toMatch(/<circle[^>]*fill="none"/);
});

test('ranks 3 and 4 carry a spear line', () => {
  expect(draw(3)).toContain('<line');
  expect(draw(4)).toContain('<line');
  expect(draw(2)).not.toContain('<line');
});
