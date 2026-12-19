import React, { useEffect, useMemo, useRef, useState } from 'react';
import { FW } from '../fivewins';
import { addDays, localIso, orderOf, weekday } from '../domain/days';
import { currentStreak } from '../domain/streak';
import { levelFromXp, totalXp } from '../domain/xp';
import { WINS, type DayKey, type Entry, type Log, type Settings, type WinId } from '../domain/types';
import { StatusBar } from './StatusBar';
import { Ascent } from './Ascent';
import { WinDock } from './WinDock';
import { DeedSheet } from './DeedSheet';

export interface TodayScreenProps {
  /** The day on screen. */
  dayKey: DayKey;
  /** The real today, which streak and XP describe. */
  today: DayKey;
  entries: Entry[];
  settings: Settings;
  log: Log;
  editing?: boolean;
  /** True while the last save to this device failed. */
  saveFailed?: boolean;
  onLog(e: Entry): void;
  onUndo(w: WinId): void;
  onOpenHistory(): void;
  onBack?(): void;
}

const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

/** "Sat 19" */
export function shortDate(key: DayKey): string {
  return `${WEEKDAYS[weekday(key)]} ${Number(key.slice(8))}`;
}

export function TodayScreen(props: TodayScreenProps) {
  const { entries, settings, log } = props;
  const order = orderOf(entries);
  const gold = order.length === 5;
  const [open, setOpen] = useState<WinId | null>(null);
  const root = useRef<HTMLDivElement>(null);
  const was = useRef<WinId | null>(null);

  // Streak and XP always describe the real today, also while a past day is open.
  const { today } = props;
  const streak = useMemo(() => currentStreak(log, today), [log, today]);
  const level = useMemo(() => levelFromXp(totalXp(log, today)), [log, today]);
  const yesterday = orderOf(log[addDays(today, -1)] ?? []);

  // Focus the first deed when a sheet opens; give focus back to its slab when it closes.
  useEffect(() => {
    const el = root.current;
    if (!el) return;
    if (open) {
      was.current = open;
      el.querySelector<HTMLElement>('.fw-deed')?.focus({ preventScroll: true });
    } else if (was.current) {
      const slab = el.querySelectorAll<HTMLElement>('.fw-slabbtn')[WINS.indexOf(was.current)];
      was.current = null;
      slab?.focus({ preventScroll: true });
    }
  }, [open]);

  const logged = open ? entries.find((x) => x.win === open) : undefined;

  function log1(win: WinId, deed: string) {
    // A win already logged that day is ignored by logWin. Checking `entries` here
    // would test the day on screen, which may be stale just after the boundary.
    props.onLog({ win, deed, at: localIso(new Date()), ...(props.editing ? { edited: true } : {}) });
    setOpen(null);
  }

  function undo(win: WinId) {
    props.onUndo(win);
    setOpen(null);
  }

  return (
    <div ref={root} className="today" data-theme={gold ? 'gold' : 'climb'}>
      <StatusBar
        date={shortDate(props.dayKey)}
        streak={streak}
        level={level}
        yesterday={yesterday}
        onOpenHistory={props.onOpenHistory}
        onBack={props.editing ? props.onBack : undefined}
      />
      <Ascent order={order} rank={level.rank} />
      <WinDock done={order} onPress={setOpen} />
      <p className="sr-only" aria-live="polite">
        {gold ? 'Five wins. Gold day.' : `${order.length} of 5 wins`}
      </p>
      {props.saveFailed ? (
        <p className="body save-error" role="status">Could not save this win.</p>
      ) : null}
      {open ? (
        <div
          className="fw-scrim"
          onClick={(e) => { if (e.target === e.currentTarget) setOpen(null); }}
          onKeyDown={(e) => { if (e.key === 'Escape') setOpen(null); }}
        >
          <DeedSheet
            key={open}
            win={open}
            deeds={settings.deeds[open]}
            logged={logged ? logged.deed : null}
            onLog={log1}
            onUndo={undo}
          />
        </div>
      ) : null}
    </div>
  );
}
