import { orderOf, weekday } from '../domain/days';
import { WINS, type DayKey, type Log, type WinId } from '../domain/types';

/** 'YYYY-MM' */
export type MonthKey = string;

const NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December',
];
const pad = (n: number) => String(n).padStart(2, '0');

export const monthOf = (key: DayKey): MonthKey => key.slice(0, 7);

export function shiftMonth(m: MonthKey, n: number): MonthKey {
  const [y, mo] = m.split('-').map(Number);
  const i = y * 12 + (mo - 1) + n;
  return `${Math.floor(i / 12)}-${pad((i % 12) + 1)}`;
}

export function monthLength(m: MonthKey): number {
  const [y, mo] = m.split('-').map(Number);
  return new Date(Date.UTC(y, mo, 0)).getUTCDate();
}

/** Blank cells before the 1st, week starting Sunday. */
export const monthOffset = (m: MonthKey): number => weekday(`${m}-01`);

/** "December". */
export const monthName = (m: MonthKey): string => NAMES[Number(m.slice(5)) - 1];

/** "2026". */
export const monthYear = (m: MonthKey): string => m.slice(0, 4);

/** Earliest month with a logged win; the current month when nothing is logged. */
export function firstMonth(log: Log, today: DayKey): MonthKey {
  let first = monthOf(today);
  for (const [k, day] of Object.entries(log)) {
    if (day.length > 0 && k <= today && monthOf(k) < first) first = monthOf(k);
  }
  return first;
}

/** The day keys of a month up to and including today. */
export function shownDays(m: MonthKey, today: DayKey): DayKey[] {
  const out: DayKey[] = [];
  for (let d = 1; d <= monthLength(m); d++) {
    const k = `${m}-${pad(d)}`;
    if (k > today) break;
    out.push(k);
  }
  return out;
}

/** Win order per day so far; days after today are left out so they show as dots. */
export function monthDays(log: Log, m: MonthKey, today: DayKey): WinId[][] {
  return shownDays(m, today).map((k) => orderOf(log[k] ?? []));
}

/** The first day with a logged win, up to today. */
function firstLoggedDay(log: Log, today: DayKey): DayKey | undefined {
  let first: DayKey | undefined;
  for (const [k, day] of Object.entries(log)) {
    if (day.length > 0 && k <= today && (!first || k < first)) first = k;
  }
  return first;
}

/** Days of the month before the first logged day; 0 when nothing is logged or the first log is before the month. */
export function daysBeforeFirst(log: Log, m: MonthKey, today: DayKey): number {
  const first = firstLoggedDay(log, today);
  if (!first || monthOf(first) !== m) return 0;
  return Number(first.slice(8)) - 1;
}

/** How many days in the month, counted from the first logged day, had each win. */
export function monthCounts(log: Log, m: MonthKey, today: DayKey): { counts: Record<WinId, number>; days: number } {
  const counts = Object.fromEntries(WINS.map((w) => [w, 0])) as Record<WinId, number>;
  const keys = shownDays(m, today).slice(daysBeforeFirst(log, m, today));
  for (const k of keys) for (const w of new Set(orderOf(log[k] ?? []))) counts[w]++;
  return { counts, days: keys.length };
}
