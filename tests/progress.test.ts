import { describe, expect, test } from 'vitest';
import { addDays } from '../src/domain/days';
import {
  daysToRank, estimateText, levelStartXp, nextRank, rankReachedDates, rankReachedToday, records, shortDay,
} from '../src/domain/progress';
import { WINS, type Entry, type Log } from '../src/domain/types';
import { levelFromXp, totalXp, xpByDay } from '../src/domain/xp';

const e = (w: (typeof WINS)[number]): Entry => ({ win: w, deed: 'x', at: '2026-01-01T08:00:00' });
const goldDay = WINS.map(e);
const TODAY = '2026-06-30';

/** n consecutive Gold days ending on `end`. */
function goldRun(n: number, end = TODAY): Log {
  const log: Log = {};
  for (let i = 0; i < n; i++) log[addDays(end, -i)] = goldDay;
  return log;
}

test('levelStartXp', () => {
  expect(levelStartXp(3, 0)).toBe(500 + 535 + 570);
  let cycle = 0;
  for (let n = 0; n < 30; n++) cycle += 500 + 35 * n;
  expect(levelStartXp(0, 1)).toBe(cycle);
  expect(levelStartXp(3, 1)).toBe(cycle + 1605);
});

test('nextRank', () => {
  expect(nextRank(levelFromXp(1605))).toEqual({ rank: 2, prestige: 0 });
  const rank9 = levelFromXp(levelStartXp(27, 0));
  expect(rank9.rank).toBe(9);
  expect(nextRank(rank9)).toEqual({ rank: 0, prestige: 1 });
});

test('fewer than 7 days', () => {
  const target = { rank: 1, prestige: 0 };
  expect(daysToRank(goldRun(6), TODAY, target)).toBeNull();
  const log = goldRun(7);
  const got = daysToRank(log, TODAY, target);
  const xp = xpByDay(log, TODAY);
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += xp.get(addDays(TODAY, -i)) ?? 0;
  const expected = Math.ceil((levelStartXp(3, 0) - totalXp(log, TODAY)) / (sum / 7));
  expect(got).toBe(expected);
  expect(Number.isInteger(got) && got! > 0).toBe(true);
  expect(daysToRank({}, TODAY, target)).toBeNull();
});

test('averages over the days since the first log when fewer than 14', () => {
  const threeWins = WINS.slice(0, 3).map(e);
  const log: Log = {};
  for (let i = 0; i < 7; i++) log[addDays(TODAY, -i)] = threeWins;
  const xp = xpByDay(log, TODAY);
  let sum = 0;
  for (let i = 0; i < 7; i++) sum += xp.get(addDays(TODAY, -i)) ?? 0;
  expect(sum / 7).toBe(30);
  const target = { rank: 1, prestige: 0 };
  expect(daysToRank(log, TODAY, target)).toBe(
    Math.ceil((levelStartXp(3, 0) - totalXp(log, TODAY)) / 30),
  );
});

test('still averages over 14 days with a longer log', () => {
  const threeWins = WINS.slice(0, 3).map(e);
  const log: Log = {};
  for (let i = 0; i < 20; i++) if (i < 7) log[addDays(TODAY, -i)] = threeWins;
  log[addDays(TODAY, -19)] = [e(WINS[0])];
  const xp = xpByDay(log, TODAY);
  let sum = 0;
  for (let i = 0; i < 14; i++) sum += xp.get(addDays(TODAY, -i)) ?? 0;
  expect(sum / 14).toBe(15);
  expect(daysToRank(log, TODAY, { rank: 1, prestige: 0 })).toBe(
    Math.ceil((levelStartXp(3, 0) - totalXp(log, TODAY)) / 15),
  );
});

test('null under 7 days of history', () => {
  expect(daysToRank({ [TODAY]: goldDay }, TODAY, { rank: 1, prestige: 0 })).toBeNull();
});

test('already reached gives 0', () => {
  expect(daysToRank(goldRun(30), TODAY, { rank: 0, prestige: 0 })).toBe(0);
});

test('zero average', () => {
  const log: Log = { [addDays(TODAY, -30)]: goldDay };
  expect(daysToRank(log, TODAY, { rank: 1, prestige: 0 })).toBeNull();
});

test('estimateText', () => {
  expect(estimateText(1)).toBe('about 1 day');
  expect(estimateText(21)).toBe('about 21 days');
  expect(estimateText(22)).toBe('about 3 weeks');
  expect(estimateText(91)).toBe('about 13 weeks');
  expect(estimateText(92)).toBe('about 3 months');
});

test('rankReachedDates', () => {
  expect(rankReachedDates({}, TODAY)).toEqual(Array(10).fill(null));
  const log = goldRun(40);
  const dates = rankReachedDates(log, TODAY);
  expect(dates).toHaveLength(10);
  expect(dates[0]).toBe(addDays(TODAY, -39));
  const xp = xpByDay(log, TODAY);
  let cum = 0;
  let crossed: string | null = null;
  for (const [k, v] of xp) {
    cum += v;
    if (crossed === null && cum >= levelStartXp(3, 0)) crossed = k;
  }
  expect(dates[1]).toBe(crossed);
  expect(dates[1]).not.toBeNull();
  expect(dates[9]).toBeNull();
});

test('prestige dates', () => {
  // ~100 XP a Gold day at the cap; a full cycle is far larger than 40 days.
  const log = goldRun(400);
  const total = totalXp(log, TODAY);
  const level = levelFromXp(total);
  expect(level.prestige).toBeGreaterThanOrEqual(1);
  const dates = rankReachedDates(log, TODAY);
  // Rank 1 was re-reached in the second cycle: its date is after the first cycle's.
  const xp = xpByDay(log, TODAY);
  let cum = 0;
  const firstCross: Record<number, string> = {};
  const lastCross: Record<number, string> = {};
  let prev = 0;
  for (const [k, v] of xp) {
    cum += v;
    const abs = levelFromXp(cum).prestige * 10 + levelFromXp(cum).rank;
    for (let a = prev + 1; a <= abs; a++) {
      const r = a % 10;
      firstCross[r] ??= k;
      lastCross[r] = k;
    }
    prev = abs;
  }
  expect(dates[1]).toBe(lastCross[1]);
  expect(lastCross[1]).not.toBe(firstCross[1]);
  // A rank the second cycle hasn't reached keeps its first-cycle date.
  expect(level.prestige * 10 + level.rank).toBeLessThan(19);
  expect(firstCross[9]).toBeDefined();
  expect(dates[9]).toBe(firstCross[9]);
});

test('records', () => {
  expect(records({}, TODAY)).toEqual({ longestStreak: 0, goldDays: 0, bestMonth: null });
  const log: Log = {};
  // March: 2 Gold days. April: 2 Gold days (tie, later wins). Break in between.
  for (const k of ['2026-03-10', '2026-03-11', '2026-04-20', '2026-04-21']) log[k] = goldDay;
  // A run of 4 in May then a long gap.
  for (const k of ['2026-05-01', '2026-05-02', '2026-05-03', '2026-05-04']) log[k] = goldDay;
  const r = records(log, '2026-06-30');
  expect(r.goldDays).toBe(8);
  expect(r.longestStreak).toBe(4);
  expect(r.bestMonth).toBe('2026-05');
  const tie: Log = { '2026-03-10': goldDay, '2026-03-11': goldDay, '2026-04-20': goldDay, '2026-04-21': goldDay };
  expect(records(tie, '2026-06-30').bestMonth).toBe('2026-04');
  // Future days don't count.
  expect(records({ '2026-07-01': goldDay }, '2026-06-30').goldDays).toBe(0);
});

test('shortDay', () => {
  expect(shortDay('2026-01-14')).toBe('14 Jan');
  expect(shortDay('2026-12-01')).toBe('1 Dec');
  expect(shortDay('2025-11-19', '2026-12-20')).toBe('19 Nov 2025');
  expect(shortDay('2026-11-19', '2026-12-20')).toBe('19 Nov');
  expect(shortDay('2026-11-19')).toBe('19 Nov');
});

describe('rankReachedToday', () => {
  /** The first run of Gold days ending today whose last day changes the level in the way `when` says. */
  function crossing(when: (before: ReturnType<typeof levelFromXp>, now: ReturnType<typeof levelFromXp>) => boolean) {
    for (let n = 1; n < 400; n++) {
      const log = goldRun(n);
      const before = { ...log };
      delete before[TODAY];
      if (when(levelFromXp(totalXp(before, TODAY)), levelFromXp(totalXp(log, TODAY)))) return log;
    }
    throw new Error('no crossing found');
  }

  test('today takes you into a new rank', () => {
    const log = crossing((a, b) => a.rank === 0 && b.rank === 1);
    expect(rankReachedToday(log, TODAY)).toMatchObject({ rank: 1, prestige: 0 });
  });

  test('already in the rank before today: null', () => {
    const log = crossing((a, b) => a.rank === 1 && b.rank === 1 && a.index !== b.index);
    expect(rankReachedToday(log, TODAY)).toBeNull();
  });

  test('only a new division today: null', () => {
    const log = crossing((a, b) => a.rank === 0 && b.rank === 0 && a.index !== b.index);
    expect(rankReachedToday(log, TODAY)).toBeNull();
  });

  test('today takes you into the next prestige', () => {
    const log = crossing((a, b) => a.prestige === 0 && b.prestige === 1);
    expect(rankReachedToday(log, TODAY)).toMatchObject({ prestige: 1, rank: 0 });
  });

  test('nothing today: null', () => {
    const log = goldRun(10, addDays(TODAY, -1));
    expect(rankReachedToday(log, TODAY)).toBeNull();
    expect(rankReachedToday({}, TODAY)).toBeNull();
  });
});
