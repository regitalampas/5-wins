import { addDays, daysBetween, isGold } from './days';
import { streakTimeline } from './streak';
import type { DayKey, Log } from './types';
import { CYCLE_XP, levelFromXp, levelSize, totalXp, xpByDay, type Level } from './xp';

const RANKS = 10;

/** Total XP at which level `index` (0..29) of `prestige` starts. */
export function levelStartXp(index: number, prestige: number): number {
  let xp = prestige * CYCLE_XP;
  for (let n = 0; n < index; n++) xp += levelSize(n);
  return xp;
}

export function nextRank(level: Level): { rank: number; prestige: number } {
  return level.rank >= RANKS - 1
    ? { rank: 0, prestige: level.prestige + 1 }
    : { rank: level.rank + 1, prestige: level.prestige };
}

const firstLogged = (log: Log, today: DayKey): DayKey | undefined =>
  Object.keys(log)
    .filter((k) => k <= today && log[k].length > 0)
    .sort()[0];

/**
 * Days until total XP reaches the start of `target`'s division I, at the pace of
 * the last 14 days, or of the days since the first log when that's fewer
 * (empty days count 0). Null when there's too little history
 * (first logged day under 7 days back) or the pace is 0. 0 if already reached.
 */
export function daysToRank(
  log: Log,
  today: DayKey,
  target: { rank: number; prestige: number },
): number | null {
  const first = firstLogged(log, today);
  if (!first) return null;
  if (daysBetween(first, today).length < 7) return null;
  const xp = xpByDay(log, today);
  const window = Math.min(14, daysBetween(first, today).length);
  let recent = 0;
  for (let i = 0; i < window; i++) recent += xp.get(addDays(today, -i)) ?? 0;
  const avg = recent / window;
  const remaining = levelStartXp(target.rank * 3, target.prestige) - totalXp(log, today);
  if (remaining <= 0) return 0;
  if (!(avg > 0)) return null;
  return Math.ceil(remaining / avg);
}

/**
 * The level now, when today's XP took total XP into a new rank or prestige (a new division
 * alone doesn't count); otherwise null.
 */
export function rankReachedToday(log: Log, today: DayKey): Level | null {
  const byDay = xpByDay(log, today);
  const now = levelFromXp(totalXp(log, today));
  const before = levelFromXp(totalXp(log, today) - (byDay.get(today) ?? 0));
  return now.rank !== before.rank || now.prestige !== before.prestige ? now : null;
}

export function estimateText(days: number): string {
  if (days <= 21) return `about ${days} ${days === 1 ? 'day' : 'days'}`;
  if (days <= 91) return `about ${Math.round(days / 7)} weeks`;
  return `about ${Math.round(days / 30)} months`;
}

/** Per rank, the latest day total XP first entered it (any prestige cycle). Rank 0 starts as the first logged day. */
export function rankReachedDates(log: Log, today: DayKey): (DayKey | null)[] {
  const out: (DayKey | null)[] = Array(RANKS).fill(null);
  const first = firstLogged(log, today);
  if (!first) return out;
  out[0] = first;
  let cum = 0;
  let prev = 0; // absolute rank: prestige * 10 + rank
  for (const [key, xp] of xpByDay(log, today)) {
    cum += xp;
    const lv = levelFromXp(cum);
    const abs = lv.prestige * RANKS + lv.rank;
    for (let a = prev + 1; a <= abs; a++) out[a % RANKS] = key;
    prev = Math.max(prev, abs);
  }
  return out;
}

export function records(
  log: Log,
  today: DayKey,
): { longestStreak: number; goldDays: number; bestMonth: string | null } {
  const longestStreak = streakTimeline(log, today).reduce((m, p) => Math.max(m, p.count), 0);
  const perMonth = new Map<string, number>();
  let goldDays = 0;
  for (const key of Object.keys(log).sort()) {
    if (key > today || !isGold(log[key])) continue;
    goldDays += 1;
    const month = key.slice(0, 7);
    perMonth.set(month, (perMonth.get(month) ?? 0) + 1);
  }
  let bestMonth: string | null = null;
  let best = 0;
  for (const [month, n] of [...perMonth].sort(([a], [b]) => (a < b ? -1 : 1))) {
    if (n >= best) {
      best = n;
      bestMonth = month;
    }
  }
  return { longestStreak, goldDays, bestMonth };
}

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

/** '2026-01-14' -> '14 Jan'; with `today`, a different year adds it: '14 Jan 2025'. */
export function shortDay(key: DayKey, today?: DayKey): string {
  const [y, m, d] = key.split('-').map(Number);
  const year = today && Number(today.slice(0, 4)) !== y ? ` ${y}` : '';
  return `${d} ${MONTHS[m - 1]}${year}`;
}
