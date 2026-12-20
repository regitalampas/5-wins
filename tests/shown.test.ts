import { describe, expect, it, test } from 'vitest';
import { levelStartXp } from '../src/domain/progress';
import type { Level } from '../src/domain/xp';
import { levelFromXp, levelSize } from '../src/domain/xp';
import { releasesRankUp, shownClimbEnd, shownInit, shownLand, shownLog, shownReset } from '../src/ui/shown';

test('simple gain', () => {
  const before = levelFromXp(340);
  const after = levelFromXp(350);
  let s = shownInit(before);
  s = shownLog(s, after, 10, 1, 1);
  expect(s.level).toEqual(before);
  expect(s.target).toEqual(after);
  expect(s.gains).toEqual([{ id: 1, amount: 10, step: 1, levelUp: false }]);
  s = shownLand(s, 1);
  expect(s.level).toEqual(after);
  expect(s.full).toBe(false);
  expect(s.holdUntilStep).toBeNull();
  expect(s.gains).toEqual([]);
});

test('level-up held', () => {
  const size = levelSize(0);
  const before = levelFromXp(size - 5);
  const after = levelFromXp(size + 5);
  expect(after.index).toBe(before.index + 1);
  let s = shownInit(before);
  s = shownLog(s, after, 10, 3, 7);
  s = shownLand(s, 7);
  expect(s.full).toBe(true);
  expect(s.level).toEqual(before);
  expect(s.holdUntilStep).toBe(3);
  const early = shownClimbEnd(s, 2);
  expect(early.level).toEqual(before);
  expect(early.full).toBe(true);
  expect(early.holdUntilStep).toBe(3);
  s = early;
  s = shownClimbEnd(s, 3);
  expect(s.level).toEqual(after);
  expect(s.full).toBe(false);
  expect(s.holdUntilStep).toBeNull();
});

test('level-up held across a prestige', () => {
  const before = { ...levelFromXp(100), prestige: 0 };
  const after = { ...levelFromXp(10), prestige: 1 };
  let s = shownLand(shownLog(shownInit(before), after, 36, 5, 1), 1);
  expect(s.full).toBe(true);
  expect(s.level).toEqual(before);
  s = shownClimbEnd(s, 5);
  expect(s.level).toEqual(after);
});

test('multiple gains', () => {
  const l = (xp: number) => levelFromXp(xp);
  let s = shownInit(l(340));
  s = shownLog(s, l(350), 10, 1, 1);
  s = shownLog(s, l(360), 10, 2, 2);
  s = shownLog(s, l(370), 10, 3, 3);
  expect(s.gains.map((g) => g.id)).toEqual([1, 2, 3]);
  s = shownLand(s, 1);
  // A land arriving after a newer log still moves to the latest target.
  expect(s.level).toEqual(l(370));
  s = shownLand(s, 2);
  s = shownLand(s, 3);
  expect(s.level).toEqual(l(370));
  expect(s.gains).toEqual([]);
  expect(s.full).toBe(false);
});

test('a level-up earned by a later win waits for that win\'s climb', () => {
  const size = levelSize(0);
  let s = shownInit(levelFromXp(size - 15));
  s = shownLog(s, levelFromXp(size - 5), 10, 1, 1);
  s = shownLog(s, levelFromXp(size + 5), 10, 2, 2);
  s = shownLog(s, levelFromXp(size + 15), 10, 3, 3);
  s = shownLand(s, 1);
  expect(s.full).toBe(true);
  expect(s.holdUntilStep).toBe(2);
  s = shownClimbEnd(s, 1);
  expect(s.full).toBe(true);
  expect(s.level).toEqual(levelFromXp(size - 15));
  s = shownLand(shownLand(s, 2), 3);
  expect(s.holdUntilStep).toBe(2);
  s = shownClimbEnd(s, 2);
  expect(s.level).toEqual(levelFromXp(size + 15));
  expect(s.full).toBe(false);
});

test('a later gain does not push a held level-up later', () => {
  const size = levelSize(0);
  let s = shownInit(levelFromXp(size - 5));
  s = shownLog(s, levelFromXp(size + 5), 10, 1, 1);
  s = shownLog(s, levelFromXp(size + 15), 10, 2, 2);
  s = shownLand(s, 1);
  s = shownLand(s, 2);
  expect(s.holdUntilStep).toBe(1);
  s = shownClimbEnd(s, 1);
  expect(s.level).toEqual(levelFromXp(size + 15));
  expect(s.full).toBe(false);
});

test('a land for an unknown gain changes nothing', () => {
  const s = shownInit(levelFromXp(340));
  expect(shownLand(s, 9)).toEqual(s);
});

test('undo clears pending', () => {
  const size = levelSize(0);
  const L = levelFromXp(size - 5);
  let s = shownInit(L);
  s = shownLog(s, levelFromXp(size + 5), 10, 1, 1);
  s = shownLog(s, levelFromXp(size + 15), 10, 2, 2);
  s = shownLand(s, 1);
  expect(s.full).toBe(true);
  const r = shownReset(L);
  expect(r).toEqual({ level: L, full: false, target: L, holdUntilStep: null, gains: [], climbed: 0 });
  expect(shownInit(L)).toEqual(r);
});

test('no hold when the earning climb ended before the gain landed', () => {
  const size = levelSize(0);
  const before = levelFromXp(size - 5);
  const after = levelFromXp(size + 5);
  let s = shownLog(shownInit(before), after, 10, 2, 1);
  s = shownClimbEnd(s, 1);
  s = shownClimbEnd(s, 2);
  expect(s.climbed).toBe(2);
  s = shownLand(s, 1);
  expect(s.level).toEqual(after);
  expect(s.full).toBe(false);
  expect(s.holdUntilStep).toBeNull();
});

test('a hold still waits when only an earlier climb has ended', () => {
  const size = levelSize(0);
  let s = shownLog(shownInit(levelFromXp(size - 5)), levelFromXp(size + 5), 10, 2, 1);
  s = shownClimbEnd(s, 1);
  s = shownLand(s, 1);
  expect(s.full).toBe(true);
  expect(s.holdUntilStep).toBe(2);
});

test('reset forgets climbed steps', () => {
  const s = shownClimbEnd(shownInit(levelFromXp(0)), 3);
  expect(s.climbed).toBe(3);
  expect(shownReset(levelFromXp(0)).climbed).toBe(0);
});

describe('releasesRankUp', () => {
  // A hold at step 5 from `before` to `after`.
  const held = (before: Level, after: Level) => shownLand(shownLog(shownInit(before), after, 60, 5, 1), 1);
  const at = (index: number, prestige = 0) => ({ ...levelFromXp(levelStartXp(index, 0) + 5), prestige });

  it('a new rank: true at the releasing step only', () => {
    const s = held(at(2), at(3));
    expect(s.holdUntilStep).toBe(5);
    expect(releasesRankUp(s, 5)).toBe(true);
    expect(releasesRankUp(s, 4)).toBe(false);
  });
  it('a division-up alone is false', () => {
    expect(releasesRankUp(held(at(0), at(1)), 5)).toBe(false);
  });
  it('a new prestige is true', () => {
    expect(releasesRankUp(held(at(29), at(0, 1)), 5)).toBe(true);
  });
  it('no hold is false', () => {
    expect(releasesRankUp(shownInit(at(2)), 5)).toBe(false);
  });
});
