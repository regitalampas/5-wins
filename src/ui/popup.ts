// The Gold pop-up's rules and content, kept apart from React.
import { isGold, orderOf, weekKeys } from '../domain/days';
import { estimateText } from '../domain/progress';
import type { DayKey, Log, WinId } from '../domain/types';
import { rankLabel, type Level } from '../domain/xp';

/** Once a day, on today's own screen, when today is Gold. Never for an edited past day. */
export function shouldOpenPopup(args: {
  today: DayKey;
  dayOnScreen: DayKey;
  gold: boolean;
  shownFor: DayKey | null;
}): boolean {
  return args.dayOnScreen === args.today && args.gold && args.shownFor !== args.today;
}

export const KEEP_LOGGING = 'Keep logging to see your next rank';

/** "Initiate in about 9 days", or the keep-logging line without a pace. */
export function projectionText(name: string, days: number | null): string {
  return days ? `${name} in ${estimateText(days)}` : KEEP_LOGGING;
}

/** The pop-up heading under the streak number. */
export function goldStreakLabel(n: number): string {
  return n === 1 ? 'Gold day in a row' : 'Gold days in a row';
}

/** The rank row, when today's wins reached a new rank. */
export function rankLineText(level: Level): string {
  return `Now ${rankLabel(level)}`;
}

const LETTERS = ['Su', 'M', 'Tu', 'W', 'Th', 'F', 'Sa'];
const NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

export interface WeekDay {
  key: DayKey;
  letter: string;
  /** Screen-reader text for the day mark. */
  title: string;
  order: WinId[];
  future: boolean;
  today: boolean;
}

/** This week, Sunday to Saturday. */
export function popupWeek(log: Log, today: DayKey): WeekDay[] {
  return weekKeys(today).map((key, i) => {
    const future = key > today;
    const order = future ? [] : orderOf(log[key] ?? []);
    const title = `${NAMES[i]}, ${future ? 'not yet' : isGold(log[key]) ? 'Gold' : `${order.length} of 5`}`;
    return { key, letter: LETTERS[i], title, order, future, today: key === today };
  });
}

export type PopupEvent =
  /** A tap logging a win; `countBefore` is today's win count before it. */
  | { type: 'log'; editing: boolean; fresh: boolean; countBefore: number }
  | { type: 'undo' }
  /**
   * `due` is shouldOpenPopup(...) at that moment; `rankUp` is true when this climb end
   * releases a new rank or prestige (releasesRankUp).
   */
  | { type: 'climbEnd'; step: number; due: boolean; rankUp: boolean }
  /** Today shows (again); no climb is pending at mount. */
  | { type: 'mount'; due: boolean };

/** How long the pop-up waits after a rank-up release: the status bar's emblem cut. */
export const POPUP_RANK_WAIT_MS = 1200;

/**
 * The pending pop-up on Today: the fifth win of today sets it, undo clears it, and the
 * climb to step 5 opens it if still due. A mount opens it at once if due, which covers
 * leaving mid-climb and a reload. When that climb end releases a new rank or prestige,
 * the pop-up opens `wait` ms later, so the new look shows on the stair first.
 */
export function popupStep(
  pending: boolean,
  ev: PopupEvent,
): { pending: boolean; open: boolean; wait: number } {
  switch (ev.type) {
    case 'log':
      return { pending: pending || (!ev.editing && ev.fresh && ev.countBefore === 4), open: false, wait: 0 };
    case 'undo':
      return { pending: false, open: false, wait: 0 };
    case 'climbEnd':
      if (ev.step !== 5 || !pending) return { pending, open: false, wait: 0 };
      return { pending: false, open: ev.due, wait: ev.due && ev.rankUp ? POPUP_RANK_WAIT_MS : 0 };
    case 'mount':
      return { pending: false, open: ev.due, wait: 0 };
  }
}
