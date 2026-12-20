// The Gold pop-up: once a day, when the figure reaches the top after the fifth win.
import React, { useEffect, useId, useMemo, useRef } from 'react';
import { FW } from '../fivewins';
import { daysToRank, nextRank } from '../domain/progress';
import type { DayKey, Log } from '../domain/types';
import { RANK_NAMES, type Level } from '../domain/xp';
import { Emblem } from './emblems';
import { goldStreakLabel, popupWeek, projectionText, rankLineText } from './popup';

export interface GoldPopupProps {
  /** Gold days in a row, today included. */
  streak: number;
  today: DayKey;
  log: Log;
  /** The true level now. */
  level: Level;
  /** The rank or prestige today's wins reached, if any. */
  reached: Level | null;
  onClose(): void;
}

export function GoldPopup({ streak, today, log, level, reached, onClose }: GoldPopupProps) {
  const panel = useRef<HTMLElement>(null);
  const id = useId();
  const week = useMemo(() => popupWeek(log, today), [log, today]);
  const next = nextRank(level);
  const days = useMemo(() => daysToRank(log, today, next), [log, today, next.rank, next.prestige]);

  // Focus goes to Close at open, the only control.
  useEffect(() => {
    panel.current?.querySelector<HTMLElement>('.fw-btn')?.focus({ preventScroll: true });
  }, []);

  return (
    <div
      className="gp-scrim"
      onClick={(e) => { if (e.target === e.currentTarget) onClose(); }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
        // Close is the only control: keep focus in the dialog.
        else if (e.key === 'Tab') e.preventDefault();
      }}
    >
      <section
        ref={panel}
        className="gp"
        data-theme="climb"
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={`${id}n ${id}l`}
      >
        <div className="gp-head">
          <p id={`${id}n`} className="gp-count">{streak}</p>
          <p id={`${id}l`} className="heading">{goldStreakLabel(streak)}</p>
        </div>
        <div className="gp-week">
          {week.map((d) => (
            <FW.DayMark key={d.key} order={d.order} future={d.future} size={32} title={d.title} />
          ))}
          {week.map((d) => (
            <span key={d.key + 'l'} className={'small gp-day' + (d.today ? ' is-today' : '')} aria-hidden="true">
              {d.letter}
            </span>
          ))}
        </div>
        <hr className="gp-rule" />
        {reached && (
          <div className="gp-proj">
            <Emblem rank={reached.rank} size={32} />
            <p className="body">{rankLineText(reached)}</p>
          </div>
        )}
        <div className="gp-proj">
          <Emblem rank={next.rank} size={32} />
          <p className="body">{projectionText(RANK_NAMES[next.rank], days)}</p>
        </div>
        <FW.Button onClick={onClose}>Close</FW.Button>
      </section>
    </div>
  );
}
