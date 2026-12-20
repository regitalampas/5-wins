import 'fake-indexeddb/auto';
import { readFileSync } from 'node:fs';
import { beforeEach, describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS, type Entry } from '../src/domain/types';
import {
  clearStore, exportJson, importJson, loadGoldShown, loadState, requestPersist, saveDay,
  saveGoldShown, saveSettings,
} from '../src/storage/db';

const e = (win: Entry['win'], deed = 'x'): Entry => ({ win, deed, at: '2026-01-02T10:00:00' });
const file = (over: Record<string, unknown> = {}) =>
  JSON.stringify({ app: '5-wins', version: 1, exportedAt: 'now', log: {}, ...over });

beforeEach(async () => { await clearStore(); });

describe('storage', () => {
  it('loads defaults on an empty store, as copies', async () => {
    const a = await loadState();
    expect(a.log).toEqual({});
    expect(a.settings).toEqual(DEFAULT_SETTINGS);
    a.settings.deeds.physical.push('mutated');
    expect(DEFAULT_SETTINGS.deeds.physical).not.toContain('mutated');
  });

  it('round-trips days and settings; empty array deletes the key', async () => {
    await saveDay('2026-01-02', [e('physical'), e('mental')]);
    await saveDay('2026-01-03', [e('heart')]);
    const s = { ...structuredClone(DEFAULT_SETTINGS), dayStartHour: 5 };
    await saveSettings(s);
    let st = await loadState();
    expect(st.log['2026-01-02']).toEqual([e('physical'), e('mental')]);
    expect(st.settings.dayStartHour).toBe(5);
    await saveDay('2026-01-03', []);
    st = await loadState();
    expect(Object.keys(st.log)).toEqual(['2026-01-02']);
  });

  it('fills missing and invalid settings fields from defaults', async () => {
    await saveSettings({
      deeds: { physical: ['Swim'] }, dayStartHour: 12,
    } as never);
    const { settings } = await loadState();
    expect(settings.deeds.physical).toEqual(['Swim']);
    expect(settings.deeds.heart).toEqual(DEFAULT_SETTINGS.deeds.heart);
    expect(settings.dayStartHour).toBe(3);
  });

  it('ignores saved rankNames', async () => {
    await saveSettings({
      deeds: { physical: ['Swim'] }, dayStartHour: 12, rankNames: ['A', '', 'C'],
    } as never);
    const { settings } = await loadState();
    expect('rankNames' in settings).toBe(false);
    expect(await importJson(file({ settings: { rankNames: 'oops' } }))).toEqual({ ok: true });
    expect('rankNames' in (await loadState()).settings).toBe(false);
  });
});

describe('export and import', () => {
  it('export then import on a cleared store restores everything', async () => {
    await saveDay('2026-01-02', [e('physical'), { ...e('mental'), edited: true }]);
    await saveSettings({ ...structuredClone(DEFAULT_SETTINGS), dayStartHour: 4 });
    const before = await loadState();
    const text = await exportJson();
    const parsed = JSON.parse(text);
    expect(parsed.app).toBe('5-wins');
    expect(parsed.version).toBe(1);
    expect(typeof parsed.exportedAt).toBe('string');
    await clearStore();
    expect(await importJson(text)).toEqual({ ok: true });
    expect(await loadState()).toEqual(before);
  });

  it('import replaces all existing days and settings', async () => {
    await saveDay('2026-01-01', [e('heart')]);
    await saveSettings({ ...structuredClone(DEFAULT_SETTINGS), dayStartHour: 6 });
    const r = await importJson(file({ log: { '2026-02-02': [e('physical')] } }));
    expect(r).toEqual({ ok: true });
    const st = await loadState();
    expect(Object.keys(st.log)).toEqual(['2026-02-02']);
    expect(st.settings).toEqual(DEFAULT_SETTINGS);
  });

  it('normalizes partial settings in the file', async () => {
    await importJson(file({ settings: { dayStartHour: 2 } }));
    const { settings } = await loadState();
    expect(settings.dayStartHour).toBe(2);
  });

  const bad: [string, string][] = [
    ['empty object', '{}'],
    ['invalid JSON', '{nope'],
    ['non-object JSON', '[]'],
    ['null', 'null'],
    ['foreign app', file({ app: 'other' })],
    ['wrong version', file({ version: 2 })],
    ['array log', file({ log: [] })],
    ['missing log', JSON.stringify({ app: '5-wins', version: 1 })],
    ['bad day key', file({ log: { '2026-1-2': [e('physical')] } })],
    ['impossible date', file({ log: { '2026-02-31': [e('physical')] } })],
    ['gold win', file({ log: { '2026-01-02': [{ ...e('physical'), win: 'gold' }] } })],
    ['non-string deed', file({ log: { '2026-01-02': [{ ...e('physical'), deed: 5 }] } })],
    ['non-string at', file({ log: { '2026-01-02': [{ ...e('physical'), at: 5 }] } })],
    ['edited false', file({ log: { '2026-01-02': [{ ...e('physical'), edited: false }] } })],
    ['non-array day', file({ log: { '2026-01-02': {} } })],
    ['duplicate win', file({ log: { '2026-01-02': [e('physical'), e('physical')] } })],
    ['settings not an object', file({ settings: 'x' })],
    ['settings deeds not an object', file({ settings: { deeds: 5 } })],
  ];
  it.each(bad)('rejects %s and leaves the log untouched', async (_n, text) => {
    await saveDay('2026-01-01', [e('heart')]);
    const before = await loadState();
    const r = await importJson(text);
    expect(r.ok).toBe(false);
    if (!r.ok) {
      expect(r.reason.length).toBeGreaterThan(0);
      expect(r.reason).not.toMatch(/!/);
    }
    expect(await loadState()).toEqual(before);
  });
});

describe('deed normalizing', () => {
  const imported = async (deeds: unknown) => {
    await importJson(file({ settings: { deeds } }));
    return (await loadState()).settings.deeds;
  };

  it('drops non-string and blank deeds, trims, and caps at five', async () => {
    const d = await imported({
      physical: [' Lift ', '', '   ', 5, null, 'Run', 'Swim', 'Walk', 'Yoga', 'Row'],
    });
    expect(d.physical).toEqual(['Lift', 'Run', 'Swim', 'Walk', 'Yoga']);
  });

  it('falls back to the default deeds when a win ends up empty', async () => {
    const d = await imported({ mental: ['', 7], spiritual: [], heart: 'x' });
    expect(d.mental).toEqual(DEFAULT_SETTINGS.deeds.mental);
    expect(d.spiritual).toEqual(DEFAULT_SETTINGS.deeds.spiritual);
    expect(d.heart).toEqual(DEFAULT_SETTINGS.deeds.heart);
  });

  it('normalizes stored settings on load too', async () => {
    await saveSettings({ ...structuredClone(DEFAULT_SETTINGS), deeds: { ...DEFAULT_SETTINGS.deeds, financial: [' ', 'Save '] } });
    expect((await loadState()).settings.deeds.financial).toEqual(['Save']);
  });
});

describe('requestPersist', () => {
  it('returns false when the storage API is unavailable', async () => {
    expect(await requestPersist()).toBe(false);
  });
});

describe('Gold pop-up marker', () => {
  it('is null on an empty store and round-trips', async () => {
    expect(await loadGoldShown()).toBeNull();
    await saveGoldShown('2026-12-19');
    expect(await loadGoldShown()).toBe('2026-12-19');
  });

  it('stays out of the export and the loaded log', async () => {
    await saveDay('2026-12-19', [e('physical')]);
    await saveGoldShown('2026-12-19');
    const text = await exportJson();
    expect(text).not.toContain('goldShown');
    expect(Object.keys(JSON.parse(text).log)).toEqual(['2026-12-19']);
  });

  it('a backup from before the Gold moment imports and loads', async () => {
    const text = readFileSync('docs/review/seed-veteran.json', 'utf8');
    const days = Object.keys(JSON.parse(text).log).length;
    expect(await importJson(text)).toEqual({ ok: true });
    const state = await loadState();
    expect(Object.keys(state.log).length).toBe(days);
  });
});
