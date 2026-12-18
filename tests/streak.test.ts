import { expect, test } from 'vitest';
import { addDays, undoWin } from '../src/domain/days';
import { currentStreak, streakTimeline } from '../src/domain/streak';
import { WINS, type Entry, type Log, type WinId } from '../src/domain/types';

const e = (w: WinId): Entry => ({ win: w, deed: 'x', at: '2026-01-01T08:00:00' });
const START = '2026-01-01';

/** G = Gold day, S = four-win day, - = no entries, 0 = day mapped to [] (e.g. after undo). */
function days(pattern: string, start = START): Log {
  const log: Log = {};
  [...pattern.replace(/[^GS\-0]/g, '')].forEach((c, i) => {
    const key = addDays(start, i);
    if (c === 'G') log[key] = WINS.map(e);
    else if (c === 'S') log[key] = WINS.slice(0, 4).map(e);
    else if (c === '0') log[key] = [];
  });
  return log;
}
/** The day after the last pattern char, so every pattern day is in the past. */
const after = (pattern: string, start = START) =>
  addDays(start, pattern.replace(/[^GS\-0]/g, '').length);

const counts = (p: string) => streakTimeline(days(p), after(p)).map((x) => x.count);

test('spec example 1: buffer, recharge to 3, then double skip resets', () => {
  const p = 'G'.repeat(10) + 'S' + 'GGG' + 'SS';
  const tl = streakTimeline(days(p), after(p));
  expect(tl.map((x) => x.count).slice(9)).toEqual([10, 10, 10, 11, 12, 12, 0]);
  expect(tl[10].status).toBe('onTheLine');
  expect(tl[11]).toMatchObject({ status: 'recharging', recharge: 1 });
  expect(tl[13]).toMatchObject({ status: 'normal', recharge: 3 });
  expect(tl[14].status).toBe('onTheLine');
  expect(tl[15]).toMatchObject({ count: 0, status: 'normal', recharge: 3 });
});

test('spec example 2: skip during recharge counts as the second skip', () => {
  const p = 'G'.repeat(10) + 'SGS';
  expect(currentStreak(days(p), after(p)).count).toBe(0);
});

test('an empty day is a skip', () => {
  expect(currentStreak(days('GGG--'), after('GGG--')).count).toBe(0);
  expect(currentStreak(days('GGG-G'), after('GGG-G'))).toEqual({ count: 3, status: 'recharging', recharge: 1 });
});

test('a day mapped to [] (after undo) is a skip and does not start the timeline', () => {
  const p = '0GG-G';
  const tl = streakTimeline(days(p), after(p));
  expect(tl[0].key).toBe(addDays(START, 1));
  expect(tl).toHaveLength(4);
  expect(currentStreak(days(p), after(p))).toEqual({ count: 2, status: 'recharging', recharge: 1 });
  expect(counts('GG0G')).toEqual([1, 2, 2, 2]);
  // undo leaves [] behind: the day becomes a skip
  const undone = WINS.reduce((l, w) => undoWin(l, addDays(START, 2), w), days('GGG'));
  expect(undone[addDays(START, 2)]).toEqual([]);
  expect(currentStreak(undone, after('GGG')).status).toBe('onTheLine');
});

test('today not Gold yet is not counted and gets no point', () => {
  const log = days('GGG');
  const today = addDays(START, 3);
  log[today] = [e('physical'), e('mental')];
  const tl = streakTimeline(log, today);
  expect(tl).toHaveLength(3);
  expect(currentStreak(log, today)).toEqual({ count: 3, status: 'normal', recharge: 3 });
});

test('today Gold counts', () => {
  const log = days('GGG');
  const today = addDays(START, 3);
  log[today] = WINS.map(e);
  expect(streakTimeline(log, today)).toHaveLength(4);
  expect(currentStreak(log, today).count).toBe(4);
});

test('retroactive edit: filling a skipped day to Gold saves the streak', () => {
  // today = the day after the last pattern char, so the final G (yesterday) is included
  const p = 'GGG-SG';
  expect(currentStreak(days(p), after(p))).toEqual({ count: 1, status: 'normal', recharge: 3 });
  const fixed = 'GGGGSG';
  expect(currentStreak(days(fixed), after(fixed))).toEqual({ count: 4, status: 'recharging', recharge: 1 });
});

test('empty log has no points and a zero streak', () => {
  expect(streakTimeline({}, START)).toEqual([]);
  expect(currentStreak({}, START)).toEqual({ count: 0, status: 'normal', recharge: 3 });
});
