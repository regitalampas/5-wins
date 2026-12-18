import React, { useEffect, useRef, useState } from 'react';
import { dayKey, isGold, logWin, undoWin } from '../domain/days';
import type { DayKey, Entry, Log, Settings, WinId } from '../domain/types';
import { loadState, requestPersist, saveDay } from '../storage/db';
import { HistoryScreen, type HistoryTab } from './HistoryScreen';
import { SettingsScreen } from './SettingsScreen';
import { TodayScreen } from './TodayScreen';

export type Screen = 'today' | 'history' | 'settings' | { edit: DayKey };

interface State {
  log: Log;
  settings: Settings;
  screen: Screen;
  tab: HistoryTab;
}

/** Milliseconds from `now` until just past the next day boundary. */
function untilNextDay(now: Date, dayStartHour: number): number {
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate(), dayStartHour, 0, 1);
  if (next <= now) next.setDate(next.getDate() + 1);
  return next.getTime() - now.getTime();
}

export function App() {
  const [state, setState] = useState<State | null>(null);
  const [today, setToday] = useState<DayKey>(() => dayKey(new Date(), 3));
  // Latest log, so two quick changes never build on a stale copy.
  const logRef = useRef<Log>({});

  useEffect(() => {
    // Ask the browser to keep this data once per app start.
    void requestPersist();
    loadState().then(({ log, settings }) => {
      logRef.current = log;
      setToday(dayKey(new Date(), settings.dayStartHour));
      setState({ log, settings, screen: 'today', tab: 'month' });
    }, (err) => console.error('Could not load the log', err));
  }, []);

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

  if (!state) return <div className="app" />;

  function change(key: DayKey, next: Log) {
    if (next === logRef.current) return;
    logRef.current = next;
    setState((s) => s && { ...s, log: next });
    saveDay(key, next[key] ?? []).catch((err) => console.error('Could not save', key, err));
  }

  const go = (screen: Screen) => setState((s) => s && { ...s, screen });
  const { log, settings, screen, tab } = state;

  if (screen === 'history') {
    return (
      <div className="app">
        <HistoryScreen
          log={log}
          today={today}
          settings={settings}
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
        onLog={(e: Entry) => { const k = target(); change(k, logWin(logRef.current, k, e)); }}
        onUndo={(w: WinId) => { const k = target(); change(k, undoWin(logRef.current, k, w)); }}
        onOpenHistory={() => setState((s) => s && { ...s, screen: 'history', tab: 'month' })}
        onBack={() => go('history')}
      />
    </div>
  );
}
