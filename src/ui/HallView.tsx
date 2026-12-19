import React from 'react';
import type { DayKey, Log } from '../domain/types';
import { RANK_NAMES, levelFromXp, rankLabel, totalXp } from '../domain/xp';
import { Emblem, Laurel } from './emblems';

export interface HallViewProps {
  log: Log;
  today: DayKey;
}

/** Every rank emblem in order: earned ones in ink, the rest as coal silhouettes. */
export function HallView({ log, today }: HallViewProps) {
  const level = levelFromXp(totalXp(log, today));
  const earned = (rank: number) => level.prestige > 0 || rank <= level.rank;

  return (
    <div className="hall">
      {level.prestige > 0 ? (
        <p className="hall-prestige">
          <span className="label" aria-hidden>Prestige</span>
          <Laurel count={level.prestige} />
        </p>
      ) : null}
      <ol className="hall-ranks" aria-label="Ranks">
        {RANK_NAMES.map((name, rank) => {
          const has = earned(rank);
          const current = rank === level.rank;
          return (
            <li key={rank} className={has ? 'is-earned' : undefined}>
              <Emblem rank={rank} size={48} />
              <span className="label">{current ? rankLabel(level) : name}</span>
              {has ? null : <span className="sr-only">, not yet earned</span>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
