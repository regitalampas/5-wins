import { addDays, daysBetween, isGold } from './days';
import type { DayKey, Log } from './types';

export type StreakStatus = 'normal' | 'onTheLine' | 'recharging';
export type Recharge = 0 | 1 | 2 | 3;

export interface StreakPoint {
  key: DayKey;
  gold: boolean;
  /** Streak count after this day. */
  count: number;
  status: StreakStatus;
  recharge: Recharge;
}

/**
 * One point per day from the first day with entries through yesterday,
 * plus today only if today is already Gold. Days with no entries (missing
 * or an empty array) are skips. Always recomputed from the full log.
 */
export function streakTimeline(log: Log, today: DayKey): StreakPoint[] {
  const first = Object.keys(log)
    .filter((k) => log[k].length > 0)
    .sort()[0];
  if (!first) return [];

  const yesterday = addDays(today, -1);
  const keys = daysBetween(first, yesterday);
  if (isGold(log[today])) keys.push(today);

  let count = 0;
  let recharge: Recharge = 3;
  let pending = false;
  return keys.map((key) => {
    const gold = isGold(log[key]);
    if (gold) {
      if (pending) {
        pending = false;
        recharge = 1;
      } else {
        count += 1;
        recharge = Math.min(3, recharge + 1) as Recharge;
      }
    } else if (pending) {
      count = 0;
      pending = false;
      recharge = 3;
    } else if (count > 0) {
      if (recharge === 3) {
        pending = true;
        recharge = 0;
      } else {
        count = 0;
        recharge = 3;
      }
    }
    const status: StreakStatus = pending ? 'onTheLine' : recharge < 3 ? 'recharging' : 'normal';
    return { key, gold, count, status, recharge };
  });
}

export function currentStreak(
  log: Log,
  today: DayKey,
): { count: number; status: StreakStatus; recharge: Recharge } {
  const last = streakTimeline(log, today).at(-1);
  return last
    ? { count: last.count, status: last.status, recharge: last.recharge }
    : { count: 0, status: 'normal', recharge: 3 };
}
