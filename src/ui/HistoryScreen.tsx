import React, { useLayoutEffect, useRef, useState } from 'react';
import { FW } from '../fivewins';
import { Month } from './Month';
import { BackArrow, Cog, IconButton } from './icons';
import type { DayKey, Log } from '../domain/types';
import {
  daysBeforeFirst, firstMonth, monthCounts, monthDays, monthLength, monthName, monthOf, monthOffset, monthYear, shiftMonth,
  type MonthKey,
} from './monthView';
import { TrendsView } from './TrendsView';
import { HallView } from './HallView';

export type HistoryTab = 'hall' | 'month' | 'trends';

export interface HistoryScreenProps {
  log: Log;
  today: DayKey;
  tab: HistoryTab;
  onTab(t: HistoryTab): void;
  onEditDay(k: DayKey): void;
  onBack(): void;
  onSettings(): void;
}

const TABS: { id: HistoryTab; name: string }[] = [
  { id: 'hall', name: 'Hall' },
  { id: 'month', name: 'Month' },
  { id: 'trends', name: 'Trends' },
];

// The month on show survives a trip into a past day and back, and resets when
// history is left for Today.
let remembered: MonthKey | null = null;

const pad = (n: number) => String(n).padStart(2, '0');

export function HistoryScreen(props: HistoryScreenProps) {
  const { log, today, tab } = props;
  const current = monthOf(today);
  const first = firstMonth(log, today);
  const [picked, setPicked] = useState<MonthKey>(() => remembered ?? current);
  const shown = picked > current ? current : picked < first ? first : picked;
  const tabs = useRef<HTMLDivElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  // The tabs share one scrolling panel: each tab opens at its top, not where the last one was left.
  // iOS keeps the old offset even when the new tab is too short to scroll, stranding it.
  useLayoutEffect(() => {
    if (panelRef.current) panelRef.current.scrollTop = 0;
  }, [tab]);
  const touch = useRef<{ x: number; y: number } | null>(null);

  const canPrev = shown > first;
  const canNext = shown < current;
  const show = (m: MonthKey) => { remembered = m; setPicked(m); };
  const back = () => { remembered = null; props.onBack(); };

  function openDay(n: number) {
    const k = `${shown}-${pad(n)}`;
    if (k > today) return;
    if (k === today) back();
    else { remembered = shown; props.onEditDay(k); }
  }

  function onTabKey(e: React.KeyboardEvent) {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    if (!step) return;
    e.preventDefault();
    const i = (TABS.findIndex((t) => t.id === tab) + step + TABS.length) % TABS.length;
    props.onTab(TABS[i].id);
    tabs.current?.querySelectorAll<HTMLElement>('[role="tab"]')[i]?.focus();
  }

  // A sideways swipe over the month or the pillars moves a month.
  const swipe = {
    onTouchStart(e: React.TouchEvent) {
      const t = e.touches[0];
      touch.current = { x: t.clientX, y: t.clientY };
    },
    onTouchEnd(e: React.TouchEvent) {
      const s = touch.current;
      touch.current = null;
      if (!s) return;
      const t = e.changedTouches[0];
      const dx = t.clientX - s.x;
      if (Math.abs(dx) < 60 || Math.abs(dx) < 2 * Math.abs(t.clientY - s.y)) return;
      if (dx > 0 && canPrev) show(shiftMonth(shown, -1));
      if (dx < 0 && canNext) show(shiftMonth(shown, 1));
    },
  };

  const name = monthName(shown);
  const nav = (
    <nav className="month-nav" aria-label="Months">
      {canPrev ? (
        <button
          type="button"
          className="back label"
          aria-label={`Previous month, ${monthName(shiftMonth(shown, -1))}`}
          onClick={() => show(shiftMonth(shown, -1))}
        >
          <BackArrow size={20} />{monthName(shiftMonth(shown, -1))}
        </button>
      ) : <span />}
      {canNext ? (
        <button
          type="button"
          className="back label"
          aria-label={`Next month, ${monthName(shiftMonth(shown, 1))}`}
          onClick={() => show(shiftMonth(shown, 1))}
        >
          {monthName(shiftMonth(shown, 1))}<BackArrow size={20} flip />
        </button>
      ) : <span />}
    </nav>
  );

  let panel: React.ReactNode = null;
  if (tab === 'month') {
    const { counts, days } = monthCounts(log, shown, today);
    panel = (
      <div className="history-month" {...swipe}>
        <Month
          name={name}
          year={monthYear(shown)}
          length={monthLength(shown)}
          offset={monthOffset(shown)}
          today={shown === current ? Number(today.slice(8)) : undefined}
          days={monthDays(log, shown, today)}
          before={daysBeforeFirst(log, shown, today)}
          onDay={openDay}
        />
        <FW.Pillars counts={counts} days={days} label={`Wins in ${name}, out of ${days} days`} />
        {nav}
      </div>
    );
  } else if (tab === 'trends') {
    panel = <TrendsView log={log} today={today} />;
  } else {
    panel = <HallView log={log} today={today} />;
  }

  return (
    <div className="history" data-theme="climb">
      <header className="history-top">
        <IconButton label="Back" onClick={back}><BackArrow /></IconButton>
        <IconButton label="Settings" onClick={props.onSettings}><Cog /></IconButton>
      </header>
      <div ref={tabs} className="tabs" role="tablist" aria-label="History" onKeyDown={onTabKey}>
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            role="tab"
            id={`tab-${t.id}`}
            className="tab label"
            aria-selected={t.id === tab}
            aria-controls="history-panel"
            tabIndex={t.id === tab ? 0 : -1}
            onClick={() => props.onTab(t.id)}
          >
            {t.name}
          </button>
        ))}
      </div>
      <div ref={panelRef} id="history-panel" className="history-panel" role="tabpanel" aria-labelledby={`tab-${tab}`}>
        {panel}
      </div>
    </div>
  );
}
