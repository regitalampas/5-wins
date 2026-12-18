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

/** "December", or "December 2025" outside the current year. */
export function monthName(m: MonthKey, today: DayKey): string {
  const name = NAMES[Number(m.slice(5)) - 1];
  return m.slice(0, 4) === today.slice(0, 4) ? name : `${name} ${m.slice(0, 4)}`;
}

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

/** How many days in the month so far had each win. */
export function monthCounts(log: Log, m: MonthKey, today: DayKey): { counts: Record<WinId, number>; days: number } {
  const counts = Object.fromEntries(WINS.map((w) => [w, 0])) as Record<WinId, number>;
  const keys = shownDays(m, today);
  for (const k of keys) for (const w of new Set(orderOf(log[k] ?? []))) counts[w]++;
  return { counts, days: keys.length };
}
