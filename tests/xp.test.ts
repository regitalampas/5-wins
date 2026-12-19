import { expect, test } from 'vitest';
import { RANK_NAMES, dayXp, levelFromXp, rankLabel, totalXp } from '../src/domain/xp';
import { DEFAULT_SETTINGS, WINS, type Entry, type Log, type WinId } from '../src/domain/types';

const e = (w: WinId): Entry => ({ win: w, deed: 'x', at: '2026-01-01T08:00:00' });
const gold = WINS.map(e);
const threeWins = WINS.slice(0, 3).map(e);

test('dayXp: 10 per win, none for empty days', () => {
  expect(dayXp(threeWins, 0)).toBe(30);
  expect(dayXp(undefined, 5)).toBe(0);
  expect(dayXp([], 5)).toBe(0);
});

test('dayXp: counts distinct wins only', () => {
  expect(dayXp([e('physical'), e('physical'), e('mental')], 0)).toBe(20);
});

test('dayXp: Gold bonus scales with streak and caps at 2x', () => {
  expect(dayXp(gold, 1)).toBe(50 + 20 * 1.05);
  expect(dayXp(gold, 40)).toBe(50 + 40);
  expect(dayXp(gold, 20)).toBe(50 + 40);
  expect(dayXp(WINS.slice(0, 4).map(e), 10)).toBe(40);
});

test('levelFromXp: first levels and boundaries', () => {
  expect(levelFromXp(0)).toMatchObject({ prestige: 0, index: 0, rank: 0, division: 1, into: 0, size: 500 });
  expect(levelFromXp(499)).toMatchObject({ index: 0, into: 499 });
  expect(levelFromXp(500)).toMatchObject({ index: 1, division: 2, size: 535, into: 0 });
  expect(levelFromXp(1500 + 105)).toMatchObject({ index: 3, rank: 1, division: 1 });
});

test('levelFromXp: fractional XP', () => {
  const l = levelFromXp(500.5);
  expect(l.index).toBe(1);
  expect(l.into).toBeCloseTo(0.5);
});

test('levelFromXp: prestige after level 29', () => {
  const sizes = Array.from({ length: 30 }, (_, n) => 500 + 35 * n);
  const full = sizes.reduce((a, b) => a + b);
  expect(levelFromXp(full - 1)).toMatchObject({ prestige: 0, index: 29, rank: 9, division: 3 });
  expect(levelFromXp(full)).toMatchObject({ prestige: 1, index: 0, rank: 0, division: 1, into: 0, size: 500 });
  expect(levelFromXp(2 * full + 500)).toMatchObject({ prestige: 2, index: 1 });
});

test('rankLabel', () => {
  expect(rankLabel(levelFromXp(0))).toBe('Mortal I');
  expect(rankLabel(levelFromXp(500))).toBe('Mortal II');
  expect(rankLabel(levelFromXp(500 * 3 + 35 * 3))).toBe('Initiate I');
  expect(rankLabel(levelFromXp(500 + 535 + 570 + 605))).toBe('Initiate II');
  expect(rankLabel(levelFromXp(500 + 535 + 570 + 605 + 640 + 675))).toBe('Hoplite I');
});

test('RANK_NAMES are fixed', () => {
  expect(RANK_NAMES).toEqual(['Mortal', 'Initiate', 'Hoplite', 'Champion', 'Hero', 'Legend', 'Demigod', 'Titan', 'Ascendant', 'Olympian']);
});

test('totalXp: consecutive Gold days use each day\'s streak count', () => {
  const log: Log = { '2026-01-01': gold, '2026-01-02': gold };
  expect(totalXp(log, '2026-01-03')).toBe(50 + 20 * Math.min(2, 1 + 0.05 * 1) + 50 + 20 * Math.min(2, 1 + 0.05 * 2));
});

test('totalXp: today non-Gold wins count immediately', () => {
  expect(totalXp({ '2026-01-01': threeWins }, '2026-01-01')).toBe(30);
});

test('totalXp: today Gold gets its bonus', () => {
  expect(totalXp({ '2026-01-01': gold }, '2026-01-01')).toBe(50 + 20 * Math.min(2, 1 + 0.05 * 1));
});

test('totalXp: skips add nothing, days after today are ignored', () => {
  const log: Log = { '2026-01-01': gold, '2026-01-05': threeWins, '2026-01-09': gold };
  expect(totalXp(log, '2026-01-06')).toBe(50 + 21 + 30);
});

test('totalXp: empty log is 0', () => {
  expect(totalXp({}, '2026-01-01')).toBe(0);
});
