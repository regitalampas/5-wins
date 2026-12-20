import { describe, expect, it } from 'vitest';
import { isEarned, monthShort, nowProjection, rankCaption } from '../src/ui/hall';
import { levelFromXp, type Level } from '../src/domain/xp';

const lv = (rank: number, division: 1 | 2 | 3, prestige = 0): Level =>
  ({ prestige, index: rank * 3 + division - 1, rank, division, into: 0, size: 500 });

describe('isEarned', () => {
  it('earns up to the current rank, and everything at prestige', () => {
    expect(isEarned(lv(2, 1), 2)).toBe(true);
    expect(isEarned(lv(2, 1), 3)).toBe(false);
    expect(isEarned(lv(0, 1, 1), 9)).toBe(true);
  });
});

describe('nowProjection', () => {
  it('names the next rank without "in"', () => {
    expect(nowProjection(1, 9)).toBe('Initiate about 9 days');
    expect(nowProjection(0, 40)).toBe('Mortal about 6 weeks');
  });
  it('keeps logging without a pace', () => {
    expect(nowProjection(1, null)).toBe('Keep logging to see your next rank');
    expect(nowProjection(1, 0)).toBe('Keep logging to see your next rank');
  });
});

describe('rankCaption', () => {
  it('the current rank', () => {
    expect(rankCaption({ level: lv(0, 2), rank: 0, reached: '2026-12-01', days: 0, today: '2026-12-31' })).toBe('Now, Mortal II');
  });
  it('day one for Mortal at prestige 0', () => {
    expect(rankCaption({ level: lv(2, 1), rank: 0, reached: '2026-12-01', days: 0, today: '2026-12-31' })).toBe('Day one, 1 Dec');
  });
  it('reached for other earned ranks, and Mortal at prestige', () => {
    expect(rankCaption({ level: lv(2, 1), rank: 1, reached: '2027-01-14', days: 0, today: '2027-12-31' })).toBe('Reached 14 Jan');
    expect(rankCaption({ level: lv(2, 1, 1), rank: 0, reached: '2027-06-03', days: 0, today: '2027-12-31' })).toBe('Reached 3 Jun');
    expect(rankCaption({ level: lv(2, 1, 1), rank: 7, reached: '2027-04-09', days: 0, today: '2027-12-31' })).toBe('Reached 9 Apr');
  });
  it('an estimate for a future rank, or nothing', () => {
    expect(rankCaption({ level: lv(0, 2), rank: 3, reached: null, days: 40, today: '2026-12-20' })).toBe('about 6 weeks at your pace');
    expect(rankCaption({ level: lv(0, 2), rank: 3, reached: null, days: 9, today: '2026-12-20' })).toBe('about 9 days at your pace');
    expect(rankCaption({ level: lv(0, 2), rank: 3, reached: null, days: null, today: '2026-12-20' })).toBeNull();
  });
  it('nothing for an earned rank without a date', () => {
    expect(rankCaption({ level: lv(2, 1), rank: 1, reached: null, days: 0, today: '2026-12-20' })).toBeNull();
  });
  it('works with a real level', () => {
    expect(rankCaption({ level: levelFromXp(0), rank: 0, reached: null, days: null, today: '2026-12-20' })).toBe('Now, Mortal I');
  });
});

describe('years', () => {
  it('rankCaption adds the year when it is not this year', () => {
    expect(rankCaption({ level: lv(2, 1), rank: 1, reached: '2026-12-30', days: 0, today: '2027-01-02' })).toBe('Reached 30 Dec 2026');
    expect(rankCaption({ level: lv(2, 1), rank: 0, reached: '2025-12-01', days: 0, today: '2026-12-20' })).toBe('Day one, 1 Dec 2025');
  });
  it('monthShort adds the year when it is not this year', () => {
    expect(monthShort('2025-11', '2026-12-20')).toBe('Nov 2025');
    expect(monthShort('2026-03', '2026-12-20')).toBe('Mar');
    expect(monthShort(null, '2026-12-20')).toBe('None');
  });
});

describe('monthShort', () => {
  it('three letters, or None', () => {
    expect(monthShort('2027-03', '2027-12-31')).toBe('Mar');
    expect(monthShort('2026-12', '2026-12-31')).toBe('Dec');
    expect(monthShort(null, '2026-12-20')).toBe('None');
  });
});
