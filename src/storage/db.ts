import { clear, createStore, del, get, set } from 'idb-keyval';
import {
  DEFAULT_SETTINGS, WINS, type DayKey, type Entry, type Log, type Settings, type WinId,
} from '../domain/types';

const store = createStore('5-wins', 'kv');
const DAY_PREFIX = 'day:';
const SETTINGS_KEY = 'settings';
/** The day the Gold pop-up was last shown for. Device only: not in the log or exports. */
const GOLD_SHOWN_KEY = 'goldShown';
const APP = '5-wins';
const VERSION = 1;
const MAX_DEEDS = 5;
const KEY_RE = /^\d{4}-\d{2}-\d{2}$/;

const isObject = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && !Array.isArray(v);

function validDayKey(key: string): boolean {
  if (!KEY_RE.test(key)) return false;
  const [y, m, d] = key.split('-').map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d;
}

/** Fill missing or invalid settings fields from defaults. Returns null if the shape is unusable. */
function normalizeSettings(raw: unknown): Settings | null {
  if (raw === undefined || raw === null) return structuredClone(DEFAULT_SETTINGS);
  if (!isObject(raw)) return null;
  const d = DEFAULT_SETTINGS;

  if (raw.deeds !== undefined && !isObject(raw.deeds)) return null;
  const rawDeeds = (raw.deeds ?? {}) as Record<string, unknown>;
  const deeds = {} as Record<WinId, string[]>;
  for (const win of WINS) {
    const list = rawDeeds[win];
    const clean = Array.isArray(list)
      ? list.filter((x): x is string => typeof x === 'string' && x.trim() !== '')
          .map((x) => x.trim()).slice(0, MAX_DEEDS)
      : [];
    deeds[win] = clean.length > 0 ? clean : [...d.deeds[win]];
  }

  const h = raw.dayStartHour;
  const dayStartHour = typeof h === 'number' && Number.isInteger(h) && h >= 0 && h <= 6
    ? h
    : d.dayStartHour;

  return { deeds, dayStartHour };
}

function checkEntries(key: string, entries: unknown): string | null {
  if (!Array.isArray(entries)) return `Entries for ${key} are not a list.`;
  const seen = new Set<string>();
  for (const e of entries) {
    if (!isObject(e)) return `An entry on ${key} is not an object.`;
    if (typeof e.win !== 'string' || !WINS.includes(e.win as WinId)) return `An entry on ${key} has an unknown win.`;
    if (typeof e.deed !== 'string') return `An entry on ${key} has no deed text.`;
    if (typeof e.at !== 'string') return `An entry on ${key} has no time.`;
    if (e.edited !== undefined && e.edited !== true) return `An entry on ${key} has an invalid edited flag.`;
    if (seen.has(e.win)) return `${key} logs the ${e.win} win more than once.`;
    seen.add(e.win);
  }
  return null;
}

export async function loadState(): Promise<{ log: Log; settings: Settings }> {
  // Single read transaction so the log is a consistent snapshot.
  const rows = await store('readonly', (s) => {
    const req = s.openCursor();
    return new Promise<[IDBValidKey, unknown][]>((resolve, reject) => {
      const out: [IDBValidKey, unknown][] = [];
      req.onerror = () => reject(req.error);
      req.onsuccess = () => {
        const c = req.result;
        if (!c) return resolve(out);
        out.push([c.key, c.value]);
        c.continue();
      };
    });
  });
  const log: Log = {};
  let rawSettings: unknown;
  for (const [k, v] of rows) {
    if (typeof k !== 'string') continue;
    if (k === SETTINGS_KEY) rawSettings = v;
    else if (k.startsWith(DAY_PREFIX)) log[k.slice(DAY_PREFIX.length)] = v as Entry[];
  }
  return { log, settings: normalizeSettings(rawSettings) ?? structuredClone(DEFAULT_SETTINGS) };
}

export async function saveDay(key: DayKey, entries: Entry[]): Promise<void> {
  if (entries.length === 0) await del(DAY_PREFIX + key, store);
  else await set(DAY_PREFIX + key, entries, store);
}

export async function saveSettings(s: Settings): Promise<void> {
  await set(SETTINGS_KEY, s, store);
}

export async function loadGoldShown(): Promise<DayKey | null> {
  const v = await get(GOLD_SHOWN_KEY, store);
  return typeof v === 'string' && validDayKey(v) ? v : null;
}

export async function saveGoldShown(k: DayKey): Promise<void> {
  await set(GOLD_SHOWN_KEY, k, store);
}

export async function exportJson(): Promise<string> {
  const { log, settings } = await loadState();
  return JSON.stringify({ app: APP, version: VERSION, exportedAt: new Date().toISOString(), log, settings }, null, 2);
}

export async function importJson(text: string): Promise<{ ok: true } | { ok: false; reason: string }> {
  const fail = (reason: string) => ({ ok: false as const, reason });
  let data: unknown;
  try { data = JSON.parse(text); } catch { return fail('The file is not valid JSON.'); }
  if (!isObject(data) || data.app !== APP) return fail('This is not a 5 wins export.');
  if (data.version !== VERSION) return fail('This export version is not supported.');
  if (!isObject(data.log)) return fail('The file has no log.');

  const log: Log = {};
  for (const [key, entries] of Object.entries(data.log)) {
    if (!validDayKey(key)) return fail(`"${key}" is not a valid day.`);
    const problem = checkEntries(key, entries);
    if (problem) return fail(problem);
    if ((entries as Entry[]).length > 0) log[key] = entries as Entry[];
  }
  const settings = normalizeSettings(data.settings);
  if (!settings) return fail('The settings in the file are not valid.');

  // One transaction: all deletes and writes commit together or not at all.
  await store('readwrite', (s) => {
    const keysReq = s.getAllKeys();
    return new Promise<void>((resolve, reject) => {
      const tx = s.transaction;
      tx.oncomplete = () => resolve();
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
      keysReq.onsuccess = () => {
        for (const k of keysReq.result) {
          if (typeof k === 'string' && k.startsWith(DAY_PREFIX)) s.delete(k);
        }
        for (const [key, entries] of Object.entries(log)) s.put(entries, DAY_PREFIX + key);
        s.put(settings, SETTINGS_KEY);
      };
    });
  });
  return { ok: true };
}

export async function requestPersist(): Promise<boolean> {
  try {
    return (await navigator.storage?.persist?.()) ?? false;
  } catch {
    return false;
  }
}

/** Remove everything. Used by tests; not wired to any UI. */
export async function clearStore(): Promise<void> {
  await clear(store);
}

