import React, { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { FW } from '../fivewins';
import { addDays, isGold, localIso, orderOf, weekday } from '../domain/days';
import { currentStreak } from '../domain/streak';
import { rankReachedToday } from '../domain/progress';
import { levelFromXp, totalXp } from '../domain/xp';
import { WINS, type DayKey, type Entry, type Log, type Settings, type WinId } from '../domain/types';
import { StatusBar } from './StatusBar';
import { Ascent } from './Ascent';
import { WinDock } from './WinDock';
import { DeedSheet } from './DeedSheet';
import { XpGain } from './XpGain';
import { GoldPopup } from './GoldPopup';
import { popupStep, shouldOpenPopup, type PopupEvent } from './popup';
import { releasesRankUp, shownClimbEnd, shownInit, shownLand, shownLog, shownReset } from './shown';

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
  /** The day the Gold pop-up was last shown for. */
  goldShown: DayKey | null;
  /** The Gold pop-up opened for `k`: remember it on the device. */
  onGoldShown(k: DayKey): void;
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
  const reached = useMemo(() => rankReachedToday(log, today), [log, today]);
  const yesterday = orderOf(log[addDays(today, -1)] ?? []);

  // What the status bar and figure show trails the saved log: each gain flies to the bar
  // first, and a level-up holds until the climb that earned it ends.
  const [shown, setShown] = useState(() => shownInit(level));
  const shownRef = useRef(shown);
  shownRef.current = shown;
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

  // The Gold pop-up opens when the climb the fifth win earned ends, once a day. Leaving Today
  // mid-climb (or a reload) drops `pendingPopup`; the mount check below opens it then.
  const [popup, setPopup] = useState(false);
  const pendingPopup = useRef(false);
  const latest = useRef(props);
  latest.current = props;

  function popupDue(): boolean {
    const p = latest.current;
    return shouldOpenPopup({
      today: p.today, dayOnScreen: p.dayKey, gold: isGold(p.log[p.today]), shownFor: p.goldShown,
    });
  }

  // After a rank-up release the pop-up waits for the emblem cut. Undo, leaving Today and a
  // day change cancel the wait; the pop-up then stays due and the mount rule opens it.
  const popupWait = useRef<number | null>(null);
  function cancelPopupWait() {
    if (popupWait.current !== null) window.clearTimeout(popupWait.current);
    popupWait.current = null;
  }
  useEffect(() => cancelPopupWait, [props.today, props.dayKey]);

  function openPopup() {
    const p = latest.current;
    setOpen(null);
    setPopup(true);
    p.onGoldShown(p.today);
  }

  function popupEvent(ev: PopupEvent) {
    const r = popupStep(pendingPopup.current, ev);
    pendingPopup.current = r.pending;
    if (!r.open) return;
    if (!r.wait) return openPopup();
    cancelPopupWait();
    popupWait.current = window.setTimeout(() => {
      popupWait.current = null;
      if (popupDue()) openPopup();
    }, r.wait);
  }

  function climbEnd(step: number) {
    // Read before the release; Reduce Motion lands everything at the tap, so no wait.
    const rankUp = !prefersReducedMotion() && releasesRankUp(shownRef.current, step);
    setShown((s) => shownClimbEnd(s, step));
    popupEvent({ type: 'climbEnd', step, due: step === 5 && popupDue(), rankUp });
  }

  // On mount no climb is pending: a Gold today not yet shown opens at once.
  useEffect(() => { popupEvent({ type: 'mount', due: popupDue() }); }, []);

  function closePopup() {
    setPopup(false);
    root.current?.querySelector<SVGElement>('.fw-ascent')?.focus({ preventScroll: true });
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
      // The Gold pop-up closed the sheet and holds focus on its Close.
      if (!popup) slab?.focus({ preventScroll: true });
    }
  }, [open]);

  const logged = open ? entries.find((x) => x.win === open) : undefined;

  function log1(win: WinId, deed: string) {
    // A win already in today only changes its deed, so no new log would consume the mark.
    const fresh = !orderOf(log[today] ?? []).includes(win);
    logging.current = !props.editing && fresh ? { win, before: total } : null;
    // The fifth win of today: the pop-up waits for its climb. Set before the log arrives, as
    // under Reduce Motion the climb ends inside that render.
    popupEvent({ type: 'log', editing: !!props.editing, fresh, countBefore: orderOf(log[today] ?? []).length });
    // A win already logged that day only takes the new deed (App). Checking `entries` here
    // would test the day on screen, which may be stale just after the boundary.
    props.onLog({ win, deed, at: localIso(new Date()), ...(props.editing ? { edited: true } : {}) });
    setOpen(null);
  }

  function undo(win: WinId) {
    cancelPopupWait();
    popupEvent({ type: 'undo' });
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
        instant={!!props.editing}
      />
      <Ascent
        order={order}
        rank={shown.level.rank}
        onClimbEnd={climbEnd}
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
          onKeyDown={(e) => {
            if (e.key === 'Escape') { setOpen(null); return; }
            if (e.key !== 'Tab') return;
            // A modal sheet: Tab wraps inside it.
            const f = [...e.currentTarget.querySelectorAll<HTMLElement>('button, input')];
            const at = f.indexOf(document.activeElement as HTMLElement);
            const to = e.shiftKey ? (at <= 0 ? f.length - 1 : -1) : (at === -1 || at === f.length - 1 ? 0 : -1);
            if (to >= 0) { e.preventDefault(); f[to]?.focus(); }
          }}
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
      {popup ? (
        <GoldPopup streak={streak.count} today={today} log={log} level={level} reached={reached} onClose={closePopup} />
      ) : null}
    </div>
  );
}
