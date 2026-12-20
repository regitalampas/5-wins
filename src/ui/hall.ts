// The Hall's words, kept apart from React.
import { estimateText, shortDay } from '../domain/progress';
import type { DayKey } from '../domain/types';
import { RANK_NAMES, rankLabel, type Level } from '../domain/xp';
import { KEEP_LOGGING } from './popup';

/** At prestige every rank counts as earned. */
export function isEarned(level: Level, rank: number): boolean {
  return level.prestige > 0 || rank <= level.rank;
}

/** The You now row's right-hand line: "Initiate about 9 days", or the keep-logging line. */
export function nowProjection(next: number, days: number | null): string {
  return days ? `${RANK_NAMES[next]} ${estimateText(days)}` : KEEP_LOGGING;
}

/**
 * The line under the chosen look: "Now, Mortal II", "Day one, 1 Dec", "Reached 14 Jan",
 * "about 6 weeks at your pace", or null when there's nothing to say.
 */
export function rankCaption(args: {
  level: Level;
  rank: number;
  /** The day this rank was last reached (rankReachedDates). */
  reached: DayKey | null;
  /** daysToRank for this rank in the current cycle. */
  days: number | null;
  today: DayKey;
}): string | null {
  const { level, rank, reached, days, today } = args;
  if (rank === level.rank) return `Now, ${rankLabel(level)}`;
  if (isEarned(level, rank)) {
    if (!reached) return null;
    return rank === 0 && level.prestige === 0 ? `Day one, ${shortDay(reached, today)}` : `Reached ${shortDay(reached, today)}`;
  }
  return days ? `${estimateText(days)} at your pace` : null;
}

/** '2026-03' -> 'Mar'; another year -> 'Nov 2025'; null -> 'None'. */
export function monthShort(month: string | null, today: DayKey): string {
  return month ? shortDay(`${month}-01`, today).split(' ').slice(1).join(' ') : 'None';
}
