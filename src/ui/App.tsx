import React, { useEffect, useRef, useState } from 'react';
import { dayKey, isGold, logWin, setDeed, undoWin } from '../domain/days';
import type { DayKey, Entry, Log, Settings, WinId } from '../domain/types';
import { FW } from '../fivewins';
import { loadGoldShown, loadState, requestPersist, saveDay, saveGoldShown } from '../storage/db';
import { GrainFilter } from './figure/Figure';
import { HistoryScreen, type HistoryTab } from './HistoryScreen';
import { SettingsScreen } from './SettingsScreen';
import { TodayScreen } from './TodayScreen';

export type Screen = 'today' | 'history' | 'settings' | { edit: DayKey };

interface State {
  log: Log;
  settings: Settings;
  screen: Screen;
  tab: HistoryTab;
  /** The day the Gold pop-up was last shown for, kept on this device only. */
  goldShown: DayKey | null;
}

/** Milliseconds from `now` until just past the next day boundary. */
function untilNextDay(now: Date, dayStartHour: number): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), dayStartHour, 0, 1);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.getTime() - now.getTime();
}

/** The app, with the grain filter rendered once for every figure. */
export function App() {
  return (
    <>
      <GrainFilter />
      <Screens />
    </>
  );
}

function Screens() {
  const [state, setState] = useState<State | null>(null);
  const [loadFailed, setLoadFailed] = useState(false);
  const [saveFailed, setSaveFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [today, setToday] = useState<DayKey>(() => dayKey(new Date(), 3));
  // Latest log, so two quick changes never build on a stale copy.
  const logRef = useRef<Log>({});
  // Days whose last write failed; each is written again on the next change.
  const failedDays = useRef(new Set<DayKey>());

  useEffect(() => {
    // Ask the browser to keep this data once per app start.
    void requestPersist();
    setLoadFailed(false);
    // A marker that can't be read only risks showing the pop-up again.
    const marker = loadGoldShown().catch((err) => { console.error('Could not read the pop-up marker', err); return null; });
    Promise.all([loadState(), marker]).then(([{ log, settings }, goldShown]) => {
      logRef.current = log;
      setToday(dayKey(new Date(), settings.dayStartHour));
      setState({ log, settings, screen: 'today', tab: 'hall', goldShown });
    }, (err) => {
      console.error('Could not load the log', err);
      setLoadFailed(true);
    });
  }, [attempt]);

  // The day can turn over while the app sits in the background or stays open.
  const dayStartHour = state?.settings.dayStartHour;
  useEffect(() => {
    if (dayStartHour === undefined) return;
    const refresh = () => setToday(dayKey(new Date(), dayStartHour));
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    let timer = 0;
    const arm = () => {
      timer = window.setTimeout(() => { refresh(); arm(); }, untilNextDay(new Date(), dayStartHour));
    };
    arm();
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('focus', refresh);
      document.removeEventListener('visibilitychange', onVisible);
    };
  }, [dayStartHour]);

  const shownKey = state && typeof state.screen === 'object' ? state.screen.edit : today;
  const theme = state && (state.screen === 'today' || typeof state.screen === 'object')
    && isGold(state.log[shownKey]) ? 'gold' : 'climb';

  // The page around the screen (laptop margins, iOS overscroll) follows the screen's theme.
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  if (!state) {
    if (!loadFailed) return <div className="app" />;
    return (
      <div className="app">
        <div className="load-error" role="status">
          <p className="body">Could not open your log.</p>
          <FW.Button onClick={() => setAttempt((n) => n + 1)}>Try again</FW.Button>
        </div>
      </div>
    );
  }

  // A day that failed to save is written again with the next change, from the in-memory log.
  function change(key: DayKey, next: Log) {
    if (next === logRef.current) return;
    logRef.current = next;
    setState((s) => s && { ...s, log: next });
    const days = new Set([key, ...failedDays.current]);
    void Promise.all([...days].map((k) => saveDay(k, logRef.current[k] ?? []).then(
      () => { failedDays.current.delete(k); },
      (err) => { console.error('Could not save', k, err); failedDays.current.add(k); },
    ))).then(() => setSaveFailed(failedDays.current.size > 0));
  }

  const go = (screen: Screen) => setState((s) => s && { ...s, screen });
  const { log, settings, screen, tab } = state;

  if (screen === 'history') {
    return (
      <div className="app">
        <HistoryScreen
          log={log}
          today={today}
          tab={tab}
          onTab={(t) => setState((s) => s && { ...s, tab: t })}
          onEditDay={(k) => go(k < today ? { edit: k } : 'today')}
          onBack={() => go('today')}
          onSettings={() => go('settings')}
        />
      </div>
    );
  }

  if (screen === 'settings') {
    return (
      <div className="app">
        <SettingsScreen
          settings={settings}
          today={today}
          onSaved={(next) => {
            setState((s) => s && { ...s, settings: next });
            setToday(dayKey(new Date(), next.dayStartHour));
          }}
          onImported={({ log: l, settings: next }) => {
            logRef.current = l;
            failedDays.current.clear();
            setSaveFailed(false);
            setState((s) => s && { ...s, log: l, settings: next });
            setToday(dayKey(new Date(), next.dayStartHour));
          }}
          onBack={() => go('history')}
        />
      </div>
    );
  }

  const editing = typeof screen === 'object';
  const key = editing ? screen.edit : today;
  // Today's wins go to the day it is now, even if the screen was left open past the boundary.
  const target = () => {
    if (editing) return key;
    const now = dayKey(new Date(), settings.dayStartHour);
    if (now !== today) setToday(now);
    return now;
  };
  return (
    <div className="app">
      <TodayScreen
        key={key}
        dayKey={key}
        today={today}
        entries={log[key] ?? []}
        settings={settings}
        log={log}
        editing={editing}
        saveFailed={saveFailed}
        goldShown={state.goldShown}
        onGoldShown={(k) => {
          setState((s) => s && { ...s, goldShown: k });
          saveGoldShown(k).catch((err) => console.error('Could not save the pop-up marker', err));
        }}
        onLog={(e: Entry) => {
          const k = target();
          // A win already logged that day takes the new deed in place.
          const had = (logRef.current[k] ?? []).some((x) => x.win === e.win);
          change(k, had ? setDeed(logRef.current, k, e.win, e.deed, !!e.edited) : logWin(logRef.current, k, e));
        }}
        onUndo={(w: WinId) => { const k = target(); change(k, undoWin(logRef.current, k, w)); }}
        onOpenHistory={() => setState((s) => s && { ...s, screen: 'history', tab: 'hall' })}
        onBack={() => go('history')}
      />
    </div>
  );
}
