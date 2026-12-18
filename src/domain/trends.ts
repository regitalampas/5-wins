import { addDays, daysBetween, isGold, weekday } from './days';
import { WINS, type DayKey, type Log, type WinId } from './types';

const WEEKDAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

const perWin = <T>(make: () => T): Record<WinId, T> =>
  Object.fromEntries(WINS.map((w) => [w, make()])) as Record<WinId, T>;

/** First day with at least one entry, or undefined for an empty log. */
function firstLoggedDay(log: Log): DayKey | undefined {
  let first: DayKey | undefined;
  for (const [key, entries] of Object.entries(log)) {
    if (entries.length > 0 && (first === undefined || key < first)) first = key;
  }
  return first;
}

/** Days in [from, to] that are on or after the first logged day. Today is never passed in. */
function counted(log: Log, from: DayKey, to: DayKey): DayKey[] {
  const first = firstLoggedDay(log);
  if (first === undefined) return [];
  return daysBetween(from < first ? first : from, to);
}

/** Counted days in the `days`-day window ending yesterday. */
function windowDays(log: Log, today: DayKey, days: number): DayKey[] {
  const yesterday = addDays(today, -1);
  return counted(log, addDays(yesterday, -(days - 1)), yesterday);
}

export function weeklyRates(
  log: Log,
  today: DayKey,
  weeks = 12,
): { win: Record<WinId, number[]>; gold: number[] } {
  const yesterday = addDays(today, -1);
  const win = perWin<number[]>(() => []);
  const gold: number[] = [];
  for (let i = 0; i < weeks; i++) {
    const end = addDays(yesterday, -7 * (weeks - 1 - i));
    const keys = counted(log, addDays(end, -6), end);
    for (const w of WINS) {
      const hit = keys.filter((k) => log[k]?.some((x) => x.win === w)).length;
      win[w].push(keys.length ? hit / keys.length : NaN);
    }
    gold.push(keys.length ? keys.filter((k) => isGold(log[k])).length / keys.length : NaN);
  }
  return { win, gold };
}

/** Count of non-Gold days per weekday, Sunday first. */
export function weekdayMisses(log: Log, today: DayKey, days = 84): number[] {
  const out = [0, 0, 0, 0, 0, 0, 0];
  for (const k of windowDays(log, today, days)) if (!isGold(log[k])) out[weekday(k)]++;
  return out;
}

export function putOffLast(
  log: Log,
  today: DayKey,
  days = 30,
): Record<WinId, { last: number; missed: number; days: number }> {
  const keys = windowDays(log, today, days);
  const out = perWin(() => ({ last: 0, missed: 0, days: keys.length }));
  for (const k of keys) {
    const entries = log[k] ?? [];
    const final = entries.at(-1)?.win;
    for (const w of WINS) {
      if (!entries.some((x) => x.win === w)) out[w].missed++;
      else if (final === w) out[w].last++;
    }
  }
  return out;
}

export function deedCounts(log: Log, today: DayKey, days = 30): Record<WinId, Record<string, number>> {
  // No prototype, so a deed named "constructor" or "__proto__" is just a key.
  const out = perWin<Record<string, number>>(() => Object.create(null));
  for (const k of windowDays(log, today, days)) {
    for (const x of log[k] ?? []) out[x.win][x.deed] = (out[x.win][x.deed] ?? 0) + 1;
  }
  return out;
}

const cap = (w: WinId) => w[0].toUpperCase() + w.slice(1);

/** `rankNames` is accepted for the caller's signature; no insight uses it yet. */
export function insights(log: Log, today: DayKey, _rankNames?: string[]): string[] {
  const WINDOW = 30;
  const keys = windowDays(log, today, WINDOW);
  const d = keys.length;
  if (d < 7) return [];

  const off = putOffLast(log, today, WINDOW);
  const deeds = deedCounts(log, today, WINDOW);
  const candidates: { score: number; text: string }[] = [];
  const best = <T>(items: { score: number; value: T }[]) =>
    items.reduce((a, b) => (b.score > a.score ? b : a)); // first wins ties

  // 1. most-missed win
  const missed = best(WINS.map((w) => ({ score: off[w].missed / d, value: w })));
  if (off[missed.value].missed >= 5) {
    candidates.push({ score: missed.score, text: `${cap(missed.value)} is your most-missed win this month.` });
  }

  // 2. came last
  const last = best(WINS.map((w) => ({ score: (off[w].last + off[w].missed) / d, value: w })));
  if (last.score >= 0.4) {
    const n = off[last.value].last + off[last.value].missed;
    candidates.push({ score: last.score, text: `${cap(last.value)} came last on ${n} of your last ${d} days.` });
  }

  // 3. weekday
  const misses = [0, 0, 0, 0, 0, 0, 0];
  const seen = [0, 0, 0, 0, 0, 0, 0];
  for (const k of keys) {
    seen[weekday(k)]++;
    if (!isGold(log[k])) misses[weekday(k)]++;
  }
  const mean = misses.reduce((a, b) => a + b, 0) / 7;
  const top = best(misses.map((m, i) => ({ score: m / (seen[i] || 1), value: i })));
  const topMisses = misses[top.value];
  if (topMisses >= 3 && topMisses >= 1.5 * mean) {
    candidates.push({ score: top.score, text: `You miss Gold most on ${WEEKDAY_NAMES[top.value]}s.` });
  }

  // 4. deed dominance
  const deedItems: { score: number; value: { win: WinId; deed: string; n: number; m: number } }[] = [];
  for (const w of WINS) {
    const m = Object.values(deeds[w]).reduce((a, b) => a + b, 0);
    if (m < 10) continue;
    const [deed, n] = Object.entries(deeds[w]).reduce((a, b) => (b[1] > a[1] ? b : a));
    if (n / m >= 0.8) deedItems.push({ score: n / m, value: { win: w, deed, n, m } });
  }
  if (deedItems.length) {
    const { score, value } = best(deedItems);
    candidates.push({ score, text: `${cap(value.win)} was ${value.deed} on ${value.n} of ${value.m} days.` });
  }

  return candidates
    .map((c, i) => ({ ...c, i }))
    .sort((a, b) => b.score - a.score || a.i - b.i)
    .slice(0, 3)
    .map((c) => c.text);
}
