import { WINS, type DayKey, type Entry, type Log, type WinId } from './types';

const pad = (n: number) => String(n).padStart(2, '0');
const fmt = (d: Date) => `${d.getUTCFullYear()}-${pad(d.getUTCMonth() + 1)}-${pad(d.getUTCDate())}`;
const parse = (key: DayKey) => {
  const [y, m, d] = key.split('-').map(Number);
  return Date.UTC(y, m - 1, d);
};

/** Day a local time belongs to; times before `dayStartHour` belong to the previous day. */
export function dayKey(at: Date, dayStartHour: number): DayKey {
  const date = new Date(Date.UTC(at.getFullYear(), at.getMonth(), at.getDate()));
  if (at.getHours() < dayStartHour) date.setUTCDate(date.getUTCDate() - 1);
  return fmt(date);
}

/** Local wall time as `YYYY-MM-DDTHH:MM:SS`, no zone. */
export function localIso(at: Date): string {
  const date = `${at.getFullYear()}-${pad(at.getMonth() + 1)}-${pad(at.getDate())}`;
  return `${date}T${pad(at.getHours())}:${pad(at.getMinutes())}:${pad(at.getSeconds())}`;
}

export function addDays(key: DayKey, n: number): DayKey {
  return fmt(new Date(parse(key) + n * 86_400_000));
}

/** Inclusive range of day keys. */
export function daysBetween(a: DayKey, b: DayKey): DayKey[] {
  const out: DayKey[] = [];
  for (let k = a; k <= b; k = addDays(k, 1)) out.push(k);
  return out;
}

/** 0 = Sunday */
export function weekday(key: DayKey): 0 | 1 | 2 | 3 | 4 | 5 | 6 {
  return new Date(parse(key)).getUTCDay() as 0 | 1 | 2 | 3 | 4 | 5 | 6;
}

export function orderOf(entries: Entry[]): WinId[] {
  return entries.map((x) => x.win);
}

export function isGold(entries: Entry[] | undefined): boolean {
  if (!entries) return false;
  const seen = new Set(orderOf(entries));
  return WINS.every((w) => seen.has(w));
}

/** Adds an entry; a win already logged that day is ignored. */
export function logWin(log: Log, key: DayKey, entry: Entry): Log {
  const day = log[key] ?? [];
  if (day.some((x) => x.win === entry.win)) return log;
  return { ...log, [key]: [...day, entry] };
}

export function undoWin(log: Log, key: DayKey, win: WinId): Log {
  const day = log[key];
  if (!day) return log;
  return { ...log, [key]: day.filter((x) => x.win !== win) };
}

/** Swaps the deed of a win already logged that day, keeping its place and time. */
export function setDeed(log: Log, key: DayKey, win: WinId, deed: string, edited = false): Log {
  const day = log[key];
  const at = day ? day.findIndex((x) => x.win === win) : -1;
  if (!day || at < 0 || day[at].deed === deed) return log;
  const next = day.slice();
  next[at] = { ...day[at], deed, ...(edited ? { edited: true as const } : {}) };
  return { ...log, [key]: next };
}

/** The 7 keys of the week holding `today`, Sunday to Saturday. */
export function weekKeys(today: DayKey): DayKey[] {
  const sunday = addDays(today, -weekday(today));
  return Array.from({ length: 7 }, (_, i) => addDays(sunday, i));
}
