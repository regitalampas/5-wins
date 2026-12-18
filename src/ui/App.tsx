import React, { useEffect, useRef, useState } from 'react';
import { dayKey, isGold, logWin, undoWin } from '../domain/days';
import type { DayKey, Entry, Log, Settings, WinId } from '../domain/types';
import { loadState, saveDay } from '../storage/db';
import { TodayScreen } from './TodayScreen';

export type Screen = 'today' | 'history' | 'settings' | { edit: DayKey };

interface State {
  log: Log;
  settings: Settings;
  screen: Screen;
}

export function App() {
  const [state, setState] = useState<State | null>(null);
  const [today, setToday] = useState<DayKey>(() => dayKey(new Date(), 3));
  // Latest log, so two quick changes never build on a stale copy.
  const logRef = useRef<Log>({});

  useEffect(() => {
    loadState().then(({ log, settings }) => {
      logRef.current = log;
      setToday(dayKey(new Date(), settings.dayStartHour));
      setState({ log, settings, screen: 'today' });
    }, (err) => console.error('Could not load the log', err));
  }, []);

  // The day can turn over while the app sits in the background.
  const dayStartHour = state?.settings.dayStartHour;
  useEffect(() => {
    if (dayStartHour === undefined) return;
    const refresh = () => setToday(dayKey(new Date(), dayStartHour));
    const onVisible = () => { if (document.visibilityState === 'visible') refresh(); };
    window.addEventListener('focus', refresh);
    document.addEventListener('visibilitychange', onVisible);
    return () => {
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
  const { log, settings, screen } = state;

  if (screen === 'history' || screen === 'settings') {
    // Placeholder until History (Task 8) and Settings (Task 10) exist.
    return (
      <div className="app">
        <div className="placeholder" data-theme="climb">
          <button type="button" className="back label" onClick={() => go('today')}>Back</button>
        </div>
      </div>
    );
  }

  const editing = typeof screen === 'object';
  const key = editing ? screen.edit : today;
  return (
    <div className="app">
      <TodayScreen
        key={key}
        dayKey={key}
        entries={log[key] ?? []}
        settings={settings}
        log={log}
        editing={editing}
        onLog={(e: Entry) => change(key, logWin(logRef.current, key, e))}
        onUndo={(w: WinId) => change(key, undoWin(logRef.current, key, w))}
        onOpenHistory={() => go('history')}
        onBack={() => go('history')}
      />
    </div>
  );
}
