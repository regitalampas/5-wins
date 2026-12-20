import { expect, test } from 'vitest';
import {
  daysBeforeFirst, firstMonth, monthCounts, monthDays, monthLength, monthName, monthOffset, monthYear, shiftMonth,
} from '../src/ui/monthView';
import { WINS, type Entry, type Log, type WinId } from '../src/domain/types';

const day = (...ws: WinId[]): Entry[] => ws.map((win) => ({ win, deed: 'x', at: '2026-12-01T08:00:00' }));

test('months shift across years', () => {
  expect(shiftMonth('2026-01', -1)).toBe('2025-12');
  expect(shiftMonth('2025-12', 1)).toBe('2026-01');
  expect(shiftMonth('2026-12', -13)).toBe('2025-11');
});

test('length and Sunday-start offset', () => {
  expect(monthLength('2026-02')).toBe(28);
  expect(monthLength('2028-02')).toBe(29);
  expect(monthLength('2026-12')).toBe(31);
  expect(monthOffset('2026-12')).toBe(2); // 1 Dec 2026 is a Tuesday
  expect(monthOffset('2026-11')).toBe(0); // 1 Nov 2026 is a Sunday
});

test('name is the month alone; the year is its own line', () => {
  expect(monthName('2025-11')).toBe('November');
  expect(monthYear('2025-11')).toBe('2025');
});

test('first month is the earliest with a logged win', () => {
  expect(firstMonth({}, '2026-12-19')).toBe('2026-12');
  const log: Log = { '2026-10-30': [], '2026-11-02': day('heart'), '2026-12-01': day('mental') };
  expect(firstMonth(log, '2026-12-19')).toBe('2026-11');
});

test('days run to today; a past month is whole', () => {
  const log: Log = { '2026-12-02': day('mental', 'physical'), '2026-12-20': day('heart') };
  const days = monthDays(log, '2026-12', '2026-12-19');
  expect(days).toHaveLength(19);
  expect(days[1]).toEqual(['mental', 'physical']);
  expect(days[0]).toEqual([]);
  expect(monthDays(log, '2026-11', '2026-12-19')).toHaveLength(30);
});

test('pillar counts cover the shown month so far', () => {
  const log: Log = {
    '2026-11-01': day('heart'),
    '2026-11-30': day(...WINS),
    '2026-12-01': day(...WINS),
    '2026-12-05': day('heart', 'mental'),
    '2026-12-25': day('heart'),
  };
  expect(monthCounts(log, '2026-12', '2026-12-19')).toEqual({
    counts: { physical: 1, mental: 2, spiritual: 1, financial: 1, heart: 2 },
    days: 19,
  });
  expect(monthCounts(log, '2026-11', '2026-12-19').days).toBe(30);
});

test('days before the first log are counted within the shown month', () => {
  const log: Log = { '2026-12-10': day('heart'), '2026-12-11': day('mental') };
  expect(daysBeforeFirst(log, '2026-12', '2026-12-20')).toBe(9);
  expect(daysBeforeFirst(log, '2027-01', '2027-01-05')).toBe(0);
  expect(daysBeforeFirst(log, '2026-11', '2026-12-20')).toBe(0);
  expect(daysBeforeFirst({}, '2026-12', '2026-12-20')).toBe(0);
});

test('pillar days count from the first logged day', () => {
  const log: Log = { '2026-12-10': day('heart'), '2026-12-11': day('mental') };
  expect(monthCounts(log, '2026-12', '2026-12-20').days).toBe(11);
  expect(monthCounts({}, '2026-12', '2026-12-20').days).toBe(20);
});
