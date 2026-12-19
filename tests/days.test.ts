import { expect, test } from 'vitest';
import { addDays, dayKey, daysBetween, isGold, localIso, logWin, orderOf, setDeed, undoWin, weekday, weekKeys } from '../src/domain/days';
import { WINS, type Entry, type Log, type WinId } from '../src/domain/types';

const e = (w: WinId): Entry => ({ win: w, deed: 'x', at: '2026-12-19T08:00:00' });

test('02:59 belongs to yesterday, 03:00 to today', () => {
  expect(dayKey(new Date(2026, 11, 19, 2, 59), 3)).toBe('2026-12-18');
  expect(dayKey(new Date(2026, 11, 19, 3, 0), 3)).toBe('2026-12-19');
});
test('boundary holds across a DST change night', () => {
  // run with TZ=America/New_York; 2026-03-08 is spring-forward (02:00 -> 03:00, so 02:xx does not exist)
  expect(dayKey(new Date(2026, 2, 8, 1, 59), 3)).toBe('2026-03-07');
  expect(dayKey(new Date(2026, 2, 8, 2, 30), 3)).toBe('2026-03-08'); // normalizes to 03:30 EDT
  expect(dayKey(new Date(2026, 2, 8, 3, 0), 3)).toBe('2026-03-08');
  expect(dayKey(new Date(2026, 2, 8, 3, 30), 3)).toBe('2026-03-08');
});
test('boundary holds across the fall-back night', () => {
  expect(dayKey(new Date(2026, 10, 1, 2, 59), 3)).toBe('2026-10-31');
  expect(dayKey(new Date(2026, 10, 1, 3, 0), 3)).toBe('2026-11-01');
});
test('addDays and daysBetween cross month/year', () => {
  expect(addDays('2026-12-31', 1)).toBe('2027-01-01');
  expect(addDays('2027-01-01', -1)).toBe('2026-12-31');
  expect(daysBetween('2026-02-27', '2026-03-01')).toEqual(['2026-02-27', '2026-02-28', '2026-03-01']);
});
test('weekday is Sunday-based', () => {
  expect(weekday('2026-12-19')).toBe(6);
  expect(weekday('2026-12-20')).toBe(0);
});
test('logWin keeps order and refuses a duplicate win', () => {
  let log = logWin({}, 'd', e('mental')); log = logWin(log, 'd', e('physical')); log = logWin(log, 'd', e('mental'));
  expect(orderOf(log.d)).toEqual(['mental', 'physical']);
});
test('logWin and undoWin do not mutate their input', () => {
  const log: Log = { d: [e('mental')] };
  logWin(log, 'd', e('heart'));
  undoWin(log, 'd', 'mental');
  expect(orderOf(log.d)).toEqual(['mental']);
});
test('undoWin removes only that win, order kept', () => {
  const log = (['heart', 'mental', 'physical'] as WinId[]).reduce<Log>((l, w) => logWin(l, 'd', e(w)), {});
  expect(orderOf(undoWin(log, 'd', 'mental').d)).toEqual(['heart', 'physical']);
});
test('setDeed swaps the deed in place: order, time and other wins kept', () => {
  const log: Log = { d: [{ ...e('heart'), deed: 'a', at: 't1' }, e('mental')] };
  const next = setDeed(log, 'd', 'heart', 'b');
  expect(next.d).toEqual([{ ...e('heart'), deed: 'b', at: 't1' }, e('mental')]);
  expect(log.d[0].deed).toBe('a');
});
test('setDeed marks an edit, and leaves the log alone when nothing changes', () => {
  const log: Log = { d: [{ ...e('heart'), deed: 'a' }] };
  expect(setDeed(log, 'd', 'heart', 'b', true).d[0].edited).toBe(true);
  expect(setDeed(log, 'd', 'heart', 'a')).toBe(log);
  expect(setDeed(log, 'd', 'mental', 'b')).toBe(log);
  expect(setDeed(log, 'x', 'heart', 'b')).toBe(log);
});
test('isGold needs all five distinct wins', () => {
  expect(isGold(WINS.slice(0, 4).map(e))).toBe(false);
  expect(isGold(WINS.map(e))).toBe(true);
  expect(isGold(undefined)).toBe(false);
  expect(isGold([e('mental'), e('mental'), e('mental'), e('mental'), e('mental')])).toBe(false);
});
test('localIso is local wall time without a zone', () => {
  expect(localIso(new Date(2026, 11, 19, 7, 40, 5))).toBe('2026-12-19T07:40:05');
  expect(localIso(new Date(2027, 0, 2, 0, 0, 0))).toBe('2027-01-02T00:00:00');
});

test('weekKeys runs from that week\'s Sunday to Saturday', () => {
  const w = weekKeys('2026-12-19');
  expect(w).toHaveLength(7);
  expect(w[0]).toBe('2026-12-13');
  expect(w[6]).toBe('2026-12-19');
  expect(weekKeys('2026-12-13')[0]).toBe('2026-12-13');
  expect(weekKeys('2027-01-01')).toEqual(['2026-12-27', '2026-12-28', '2026-12-29', '2026-12-30', '2026-12-31', '2027-01-01', '2027-01-02']);
});
