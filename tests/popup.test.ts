import { describe, expect, it } from 'vitest';
import { POPUP_RANK_WAIT_MS, goldStreakLabel, popupStep, popupWeek, projectionText, rankLineText, shouldOpenPopup } from '../src/ui/popup';
import { levelFromXp } from '../src/domain/xp';
import { levelStartXp } from '../src/domain/progress';
import type { Entry, Log, WinId } from '../src/domain/types';
import { WINS } from '../src/domain/types';

const e = (w: WinId): Entry => ({ win: w, deed: 'x', at: '2026-12-19T08:00:00' });
const T = '2026-12-19';

describe('shouldOpenPopup', () => {
  const base = { today: T, dayOnScreen: T, gold: true, shownFor: null };
  it('opens on a Gold today not yet shown', () => {
    expect(shouldOpenPopup(base)).toBe(true);
    expect(shouldOpenPopup({ ...base, shownFor: '2026-12-18' })).toBe(true);
  });
  it('never for an edited past day', () => {
    expect(shouldOpenPopup({ ...base, dayOnScreen: '2026-12-18' })).toBe(false);
  });
  it('at most once a day', () => {
    expect(shouldOpenPopup({ ...base, shownFor: T })).toBe(false);
  });
  it('not when today is not Gold', () => {
    expect(shouldOpenPopup({ ...base, gold: false })).toBe(false);
  });
  it('after a day boundary, a pending pop-up for yesterday does not open for the new day', () => {
    // The new today is not Gold yet; yesterday's pop-up is gone.
    expect(shouldOpenPopup({ today: '2026-12-20', dayOnScreen: '2026-12-20', gold: false, shownFor: null })).toBe(false);
  });
});

describe('projectionText', () => {
  it('names the rank and the estimate', () => {
    expect(projectionText('Initiate', 9)).toBe('Initiate in about 9 days');
    expect(projectionText('Hoplite', 40)).toBe('Hoplite in about 6 weeks');
  });
  it('asks to keep logging without a pace', () => {
    expect(projectionText('Initiate', null)).toBe('Keep logging to see your next rank');
    expect(projectionText('Initiate', 0)).toBe('Keep logging to see your next rank');
  });
});

describe('popupWeek', () => {
  const log: Log = {
    '2026-12-13': WINS.map(e),
    '2026-12-16': [e('physical'), e('mental'), e('heart')],
    [T]: WINS.map(e),
  };
  it('runs Sunday to Saturday with letters and screen-reader titles', () => {
    const w = popupWeek(log, '2026-12-17');
    expect(w.map((d) => d.letter)).toEqual(['Su', 'M', 'Tu', 'W', 'Th', 'F', 'Sa']);
    expect(w[0].title).toBe('Sunday, Gold');
    expect(w[1].title).toBe('Monday, 0 of 5');
    expect(w[3].title).toBe('Wednesday, 3 of 5');
    expect(w[3].order).toEqual(['physical', 'mental', 'heart']);
    expect(w[4]).toMatchObject({ today: true, future: false });
    expect(w[5]).toMatchObject({ title: 'Friday, not yet', future: true, today: false });
    expect(w[6].future).toBe(true);
  });
});

describe('popupStep (pending pop-up on Today)', () => {
  const fifth = { type: 'log', editing: false, fresh: true, countBefore: 4 } as const;
  const run = (events: Parameters<typeof popupStep>[1][]) => {
    let pending = false;
    const opened: boolean[] = [];
    for (const ev of events) {
      const r = popupStep(pending, ev);
      pending = r.pending;
      opened.push(r.open);
    }
    return { pending, opened };
  };

  it('the fifth win opens it when its climb ends', () => {
    const r = run([fifth, { type: 'climbEnd', step: 4, due: true, rankUp: false }, { type: 'climbEnd', step: 5, due: true, rankUp: false }]);
    expect(r.opened).toEqual([false, false, true]);
    expect(r.pending).toBe(false);
  });

  it('only the fifth win of today sets it', () => {
    expect(popupStep(false, { ...fifth, countBefore: 3 }).pending).toBe(false);
    expect(popupStep(false, { ...fifth, editing: true }).pending).toBe(false);
    expect(popupStep(false, { ...fifth, fresh: false }).pending).toBe(false);
  });

  it('undo clears a pending pop-up', () => {
    const r = run([fifth, { type: 'undo' }, { type: 'climbEnd', step: 5, due: true, rankUp: false }]);
    expect(r.opened).toEqual([false, false, false]);
  });

  it('log, undo, log again: the next climb end to 5 opens it once', () => {
    let pending = popupStep(false, fifth).pending;
    expect(pending).toBe(true);
    pending = popupStep(pending, { type: 'undo' }).pending;
    expect(pending).toBe(false);
    pending = popupStep(pending, fifth).pending;
    expect(pending).toBe(true);
    const first = popupStep(pending, { type: 'climbEnd', step: 5, due: true, rankUp: false });
    expect(first).toEqual({ pending: false, open: true, wait: 0 });
    expect(popupStep(first.pending, { type: 'climbEnd', step: 5, due: true, rankUp: false }).open).toBe(false);
  });

  it('a rank-up released at the climb end makes the pop-up wait for the emblem cut', () => {
    expect(POPUP_RANK_WAIT_MS).toBe(1200);
    expect(popupStep(true, { type: 'climbEnd', step: 5, due: true, rankUp: true }))
      .toEqual({ pending: false, open: true, wait: 1200 });
    expect(popupStep(true, { type: 'climbEnd', step: 5, due: true, rankUp: false }))
      .toEqual({ pending: false, open: true, wait: 0 });
    expect(popupStep(true, { type: 'climbEnd', step: 5, due: false, rankUp: true }))
      .toEqual({ pending: false, open: false, wait: 0 });
  });

  it('a climb end with nothing pending never opens it', () => {
    expect(popupStep(false, { type: 'climbEnd', step: 5, due: true, rankUp: false }).open).toBe(false);
  });

  it('already shown today: the climb end clears it without opening', () => {
    expect(popupStep(true, { type: 'climbEnd', step: 5, due: false, rankUp: false })).toEqual({ pending: false, open: false, wait: 0 });
  });

  it('leave and return: the mount opens it when due, at most once a day', () => {
    expect(popupStep(false, { type: 'mount', due: true }).open).toBe(true);
    // Once shown, the marker makes it not due on the next return.
    const due = shouldOpenPopup({ today: T, dayOnScreen: T, gold: true, shownFor: T });
    expect(popupStep(false, { type: 'mount', due }).open).toBe(false);
  });
});

it('goldStreakLabel', () => {
  expect(goldStreakLabel(1)).toBe('Gold day in a row');
  expect(goldStreakLabel(2)).toBe('Gold days in a row');
  expect(goldStreakLabel(0)).toBe('Gold days in a row');
});

describe('rankLineText', () => {
  it('names the rank reached', () => {
    expect(rankLineText(levelFromXp(levelStartXp(3, 0)))).toBe('Now Initiate I');
  });
});
