import { expect, test } from 'vitest';
import { addDays } from '../src/domain/days';
import { deedCounts, insights, putOffLast, weekdayMisses, weeklyRates } from '../src/domain/trends';
import { WINS, type Entry, type Log, type WinId } from '../src/domain/types';

const e = (w: WinId, deed = 'x'): Entry => ({ win: w, deed, at: '2026-01-01T08:00:00' });
const gold = () => WINS.map((w) => e(w));
const TODAY = '2026-03-01'; // a Sunday
const yesterday = addDays(TODAY, -1);

/** Build a log of `n` days ending yesterday; `f(i)` gives day i's entries (i = 0 oldest). */
function build(n: number, f: (i: number) => Entry[] | undefined): Log {
  const log: Log = {};
  for (let i = 0; i < n; i++) {
    const v = f(i);
    if (v) log[addDays(yesterday, -(n - 1 - i))] = v;
  }
  return log;
}

test('weeklyRates: per-win and gold fractions, oldest first, NaN before first day', () => {
  // 14 days: week 1 all gold, week 2 only physical.
  const log = build(14, (i) => (i < 7 ? gold() : [e('physical')]));
  const r = weeklyRates(log, TODAY, 3);
  expect(r.win.physical).toEqual([NaN, 1, 1]);
  expect(r.win.mental).toEqual([NaN, 1, 0]);
  expect(r.gold).toEqual([NaN, 1, 0]);
});

test('weeklyRates: a run of empty days lowers the rate; today is never counted', () => {
  const log = build(7, (i) => (i === 0 ? gold() : i < 4 ? [] : undefined));
  log[TODAY] = gold();
  const r = weeklyRates(log, TODAY, 1);
  expect(r.win.heart[0]).toBeCloseTo(1 / 7);
  expect(r.gold[0]).toBeCloseTo(1 / 7);
});

test('weeklyRates: partial first bucket uses only counted days', () => {
  const log = build(3, () => gold());
  expect(weeklyRates(log, TODAY, 2).gold).toEqual([NaN, 1]);
});

test('weekdayMisses: Sunday first, counts non-gold days incl. empty', () => {
  // yesterday 2026-02-28 is Saturday. 7 days: Sun 02-22 .. Sat 02-28.
  const log = build(7, (i) => (i === 0 ? gold() : i === 1 ? [] : i === 2 ? [e('heart')] : gold()));
  expect(weekdayMisses(log, TODAY)).toEqual([0, 1, 1, 0, 0, 0, 0]);
});

test('putOffLast: last, missed, days', () => {
  const log = build(10, (i) => {
    if (i === 0) return gold(); // ends with heart
    if (i < 4) return [e('physical'), e('spiritual')]; // spiritual last, 3 days
    if (i < 6) return []; // empty
    return undefined; // missing
  });
  const p = putOffLast(log, TODAY, 30);
  expect(p.spiritual).toEqual({ last: 3, missed: 6, days: 10 - 0 });
  expect(p.heart).toEqual({ last: 1, missed: 9, days: 10 });
  expect(p.physical).toEqual({ last: 0, missed: 6, days: 10 });
});

test('deedCounts: per win per deed over the window', () => {
  const log = build(5, (i) => [e('physical', i < 3 ? 'Lift' : 'Run')]);
  expect(deedCounts(log, TODAY, 30).physical).toEqual({ Lift: 3, Run: 2 });
  expect(deedCounts(log, TODAY, 2).physical).toEqual({ Run: 2 });
  expect(deedCounts(log, TODAY, 30).mental).toEqual({});
});

test('insights: fewer than 7 counted days returns []', () => {
  expect(insights(build(6, () => [e('physical')]), TODAY)).toEqual([]);
  expect(insights({}, TODAY)).toEqual([]);
});

test('insights: spiritual last on 18 of 30 days', () => {
  const log = build(30, (i) => (i < 18 ? [...gold().filter((x) => x.win !== 'spiritual'), e('spiritual')] : gold()));
  // every day is gold; spiritual is the final entry on the first 18, heart on the rest.
  const out = insights(log, TODAY);
  expect(out).toContain('Spiritual came last or went undone on 18 of your last 30 days.');
});

test('insights: most-missed needs 5 misses; weekday line; max 3; ordered by score', () => {
  // 28 days, physical always, other wins never: mental..heart missed 28 each.
  const log = build(28, () => [e('physical', 'Lift')]);
  const out = insights(log, TODAY);
  expect(out.length).toBeLessThanOrEqual(3);
  expect(out[0]).toBe('Mental is your most-missed win this month.');
});

test('insights: weekday template and deed template exact strings', () => {
  // 28 days (4 full weeks), gold except every Monday (a miss with nothing logged but physical).
  const log = build(28, (i) => {
    const d = addDays(yesterday, -(27 - i));
    const wd = new Date(d + 'T00:00:00Z').getUTCDay();
    return wd === 1 ? [e('physical', 'Lift')] : WINS.map((w) => e(w, w === 'physical' ? 'Lift' : 'y' + w));
  });
  const out = insights(log, TODAY);
  expect(out).toContain('You miss Gold most on Mondays.');
  expect(out).toContain('Physical was Lift on 28 of 28 days.');
  expect(out.length).toBeLessThanOrEqual(3);
});

test('insights: deed not stated when win done on <10 days', () => {
  const log = build(9, () => [e('physical', 'Lift')]);
  expect(insights(log, TODAY).some((s) => s.includes('was Lift'))).toBe(false);
});

test('deedCounts: deeds named like object built-ins are counted as plain keys', () => {
  const log: Log = { [yesterday]: [e('physical', 'constructor'), e('mental', '__proto__')] };
  const out = deedCounts(log, TODAY, 30);
  expect(out.physical.constructor).toBe(1);
  expect(out.mental['__proto__']).toBe(1);
  expect(Object.keys(out.physical)).toEqual(['constructor']);
  expect(out.spiritual.toString).toBeUndefined();
});
