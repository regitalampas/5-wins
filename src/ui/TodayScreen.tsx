import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FW } from '../fivewins';
import { addDays, localIso, orderOf, weekday } from '../domain/days';
import { currentStreak } from '../domain/streak';
import { levelFromXp, totalXp } from '../domain/xp';
import { WINS, type DayKey, type Entry, type Log, type Settings, type WinId } from '../domain/types';
import { StatusBar } from './StatusBar';
import { Ascent } from './Ascent';
import { WinDock } from './WinDock';
import { DeedSheet } from './DeedSheet';
import { XpGain } from './XpGain';
import { shownClimbEnd, shownInit, shownLand, shownLog, shownReset } from './shown';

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

interface Flight {
  from: DOMRect;
  to: { x: number; y: number };
}

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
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
  const total = useMemo(() => totalXp(log, today), [log, today]);
  const level = useMemo(() => levelFromXp(total), [total]);
  const yesterday = orderOf(log[addDays(today, -1)] ?? []);

  // What the status bar and figure show trails the saved log: each gain flies to the bar
  // first, and a level-up holds until the climb that earned it ends.
  const [shown, setShown] = useState(() => shownInit(level));
  const flights = useRef(new Map<number, Flight>());
  const nextId = useRef(0);
  /** Set by a log of today, read when the new log arrives. */
  const logging = useRef<{ win: WinId; before: number } | null>(null);
  const seen = useRef({ log, today });

  useLayoutEffect(() => {
    if (seen.current.log === log && seen.current.today === today) return;
    seen.current = { log, today };
    const p = logging.current;
    logging.current = null;
    const todays = orderOf(log[today] ?? []);
    const flight = p && todays.includes(p.win) && total > p.before && !prefersReducedMotion()
      ? measure(p.win) : null;
    if (p && flight) {
      const id = ++nextId.current;
      flights.current.set(id, flight);
      setShown((s) => shownLog(s, level, total - p.before, todays.length, id));
    } else {
      // Undo, an edit, Reduce Motion or a change from elsewhere: the true state at once.
      flights.current.clear();
      setShown(shownReset(level));
    }
  }, [log, today, total, level]);

  // Measured once the sheet has closed, so the slab and bar are where the flight will be seen.
  function measure(win: WinId): Flight | null {
    const el = root.current;
    const slab = el?.querySelectorAll<HTMLElement>('.fw-slabbtn')[WINS.indexOf(win)];
    const fill = el?.querySelector<HTMLElement>('.xp-fill');
    if (!slab || !fill) return null;
    const f = fill.getBoundingClientRect();
    return { from: slab.getBoundingClientRect(), to: { x: f.right, y: f.top + f.height / 2 } };
  }

  function land(id: number) {
    flights.current.delete(id);
    setShown((s) => shownLand(s, id));
  }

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
    // A win already in today leaves the log unchanged, so no new log would consume the mark.
    const fresh = !orderOf(log[today] ?? []).includes(win);
    logging.current = !props.editing && fresh ? { win, before: total } : null;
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
        level={shown.level}
        full={shown.full}
        yesterday={yesterday}
        onOpenHistory={props.onOpenHistory}
        onBack={props.editing ? props.onBack : undefined}
      />
      <Ascent
        order={order}
        rank={shown.level.rank}
        onClimbEnd={(step) => setShown((s) => shownClimbEnd(s, step))}
      />
      <WinDock done={order} onPress={setOpen} />
      {shown.gains.map((g) => {
        const f = flights.current.get(g.id);
        return f ? <XpGain key={g.id} amount={g.amount} from={f.from} to={f.to} onLand={() => land(g.id)} /> : null;
      })}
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
