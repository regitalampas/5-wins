import React, { useMemo, useState } from 'react';
import type { DayKey, Log } from '../domain/types';
import { RANK_NAMES, levelFromXp, rankLabel, totalXp } from '../domain/xp';
import { daysToRank, nextRank, rankReachedDates, records } from '../domain/progress';
import { Emblem, Laurel } from './emblems';
import { FigureLook } from './figure/Figure';
import { XpNumber } from './XpNumber';
import { isEarned, monthShort, nowProjection, rankCaption } from './hall';

export interface HallViewProps {
  log: Log;
  today: DayKey;
}

/** The profile: you now, all ten rank looks, and records. */
export function HallView({ log, today }: HallViewProps) {
  const level = levelFromXp(totalXp(log, today));
  const next = nextRank(level);
  const nextDays = useMemo(() => daysToRank(log, today, next), [log, today, next.rank, next.prestige]);
  const dates = useMemo(() => rankReachedDates(log, today), [log, today]);
  const rec = useMemo(() => records(log, today), [log, today]);
  const [sel, setSel] = useState(next.rank);

  // Arrow keys move through the ten looks (five a row) and pick the one reached.
  function onLooksKey(e: React.KeyboardEvent<HTMLOListElement>) {
    const n = RANK_NAMES.length;
    const btns = [...e.currentTarget.querySelectorAll<HTMLElement>('button')];
    const at = btns.indexOf(document.activeElement as HTMLElement);
    const moves: Record<string, number> = {
      ArrowRight: (at + 1) % n, ArrowLeft: (at - 1 + n) % n,
      ArrowDown: at + 5, ArrowUp: at - 5, Home: 0, End: n - 1,
    };
    if (at < 0 || !(e.key in moves)) return;
    e.preventDefault();
    const to = moves[e.key];
    if (to < 0 || to >= n) return;
    setSel(to);
    btns[to].focus();
  }

  const selEarned = isEarned(level, sel);
  const caption = rankCaption({
    level,
    rank: sel,
    reached: dates[sel],
    days: selEarned ? null : daysToRank(log, today, { rank: sel, prestige: level.prestige }),
    today,
  });

  return (
    <div className="hall">
      <section className="hall-now" aria-label="You now">
        <FigureLook rank={level.rank} width={150} height={172} scale={1.1} earned />
        <div className="hall-now-rank">
          <Emblem rank={level.rank} size={32} />
          <span className="heading">{rankLabel(level)}</span>
          <Laurel count={level.prestige} />
        </div>
        <div
          className="hall-bar"
          role="progressbar"
          aria-label="Progress to the next division"
          aria-valuemin={0}
          aria-valuemax={level.size}
          aria-valuenow={level.into}
        >
          <i style={{ width: `${(level.into / level.size) * 100}%` }} />
        </div>
        <div className="hall-bar-row">
          <XpNumber value={level.into} size={level.size} />
          <span className="small">{nowProjection(next.rank, nextDays)}</span>
        </div>
      </section>

      <section className="hall-sec" aria-labelledby="hall-ranks">
        <h3 id="hall-ranks" className="label">Ranks</h3>
        <ol className="hall-looks" onKeyDown={onLooksKey}>
          {RANK_NAMES.map((name, rank) => {
            const earned = isEarned(level, rank);
            return (
              <li key={rank}>
                <button
                  type="button"
                  aria-pressed={rank === sel}
                  aria-label={earned ? name : `${name}, not yet earned`}
                  onClick={() => setSel(rank)}
                >
                  <FigureLook rank={rank} width={120} height={160} scale={1} earned={earned} />
                </button>
              </li>
            );
          })}
        </ol>
        <div className={caption ? 'hall-pick has-caption' : 'hall-pick'} aria-live="polite">
          <span className={selEarned ? 'hall-pick-emblem' : 'hall-pick-emblem is-off'}>
            <Emblem rank={sel} size={32} />
          </span>
          <span className="label">{RANK_NAMES[sel]}</span>
          {caption ? <span className="small">{caption}</span> : null}
        </div>
        <p className="small hall-rule">10 XP a win. A Gold day adds a bonus that grows with your streak.</p>
      </section>

      <section className="hall-sec" aria-labelledby="hall-records">
        <h3 id="hall-records" className="label">Records</h3>
        <div className="hall-records">
          <div><span className="hall-n">{rec.longestStreak}</span><span className="small">Longest streak</span></div>
          <div><span className="hall-n">{rec.goldDays}</span><span className="small">Gold days</span></div>
          <div><span className="hall-n">{monthShort(rec.bestMonth, today)}</span><span className="small">Best month</span></div>
        </div>
      </section>
    </div>
  );
}
