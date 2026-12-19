import { isGold } from './days';
import { streakTimeline } from './streak';
import type { DayKey, Entry, Log } from './types';

const XP_PER_WIN = 10;
export const LEVELS_PER_PRESTIGE = 30;
const DIVISIONS = 3;
const DIVISION_LABELS = ['I', 'II', 'III'] as const;

/** XP for one day. `streakAfter` is the streak count after that day (only used on Gold days). */
export function dayXp(entries: Entry[] | undefined, streakAfter: number): number {
  if (!entries || entries.length === 0) return 0;
  const wins = new Set(entries.map((x) => x.win)).size;
  const bonus = isGold(entries) ? 20 * Math.min(2, 1 + 0.05 * streakAfter) : 0;
  return wins * XP_PER_WIN + bonus;
}

/** XP for every non-empty day through today, keyed by day. Always recomputed from the log. */
export function xpByDay(log: Log, today: DayKey): Map<DayKey, number> {
  const counts = new Map(streakTimeline(log, today).map((p) => [p.key, p.count]));
  const out = new Map<DayKey, number>();
  for (const key of Object.keys(log).sort()) {
    if (key > today) continue;
    const xp = dayXp(log[key], counts.get(key) ?? 0);
    if (xp > 0) out.set(key, xp);
  }
  return out;
}

/** Sum of dayXp over every non-empty day through today. */
export function totalXp(log: Log, today: DayKey): number {
  let total = 0;
  for (const xp of xpByDay(log, today).values()) total += xp;
  return total;
}

export interface Level {
  prestige: number;
  /** 0..29 within the current prestige. */
  index: number;
  /** 0..9 */
  rank: number;
  division: 1 | 2 | 3;
  /** XP earned into the current level. */
  into: number;
  /** XP needed to complete the current level. */
  size: number;
}

export const levelSize = (n: number) => 500 + 35 * n;
export const CYCLE_XP = Array.from({ length: LEVELS_PER_PRESTIGE }, (_, n) => levelSize(n)).reduce((a, b) => a + b);

export function levelFromXp(xp: number): Level {
  const total = Math.max(0, xp);
  const prestige = Math.floor(total / CYCLE_XP);
  let rest = total - prestige * CYCLE_XP;
  let index = 0;
  while (index < LEVELS_PER_PRESTIGE - 1 && rest >= levelSize(index)) {
    rest -= levelSize(index);
    index += 1;
  }
  return {
    prestige,
    index,
    rank: Math.floor(index / DIVISIONS),
    division: ((index % DIVISIONS) + 1) as 1 | 2 | 3,
    into: rest,
    size: levelSize(index),
  };
}

export const RANK_NAMES: readonly string[] = [
  'Mortal', 'Initiate', 'Hoplite', 'Champion', 'Hero',
  'Legend', 'Demigod', 'Titan', 'Ascendant', 'Olympian',
];

export function rankLabel(level: Level): string {
  return `${RANK_NAMES[level.rank]} ${DIVISION_LABELS[level.division - 1]}`;
}
