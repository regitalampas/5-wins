import React, { useLayoutEffect, useRef, useState } from 'react';
import { BackArrow, IconButton } from './icons';
import { FW } from '../fivewins';
import type { currentStreak } from '../domain/streak';
import { rankLabel, type Level } from '../domain/xp';
import type { WinId } from '../domain/types';
import { Emblem, Laurel } from './emblems';
import { XpNumber } from './XpNumber';

export interface StatusBarProps {
  streak: ReturnType<typeof currentStreak>;
  /** The level on screen, which can trail the true level while a gain flies. */
  level: Level;
  /** The bar sits full, holding a level-up until the climb that earned it ends. */
  full: boolean;
  yesterday: WinId[];
  onOpenHistory(): void;
  /** Short date, such as "Sat 19". */
  date: string;
  /** When set (editing a past day), a back control replaces the day mark. */
  onBack?(): void;
  /** Editing a past day: bar and number update at once. */
  instant?: boolean;
}

const above = (a: Level, b: Level) =>
  a.prestige > b.prestige || (a.prestige === b.prestige && a.index > b.index);

export function StatusBar(props: StatusBarProps) {
  const { streak, level, full } = props;
  const into = full ? level.size : level.into;

  // The bar fills over 480ms on a rise, but drops at once (undo, a level-up resetting with
  // the overflow): no draining backwards.
  // The flag sticks until the bar moves again, so a re-render in the same frame (the emblem
  // cut) can't bring the transition back before the browser has applied the jump.
  const shownBar = useRef<{ level: Level; into: number; drop: boolean } | null>(null);
  const last = shownBar.current;
  const moved = !!last && (last.level.prestige !== level.prestige || last.level.index !== level.index || into !== last.into);
  const drop = !last ? false : !moved ? last.drop
    : last.level.prestige !== level.prestige || last.level.index !== level.index || into < last.into;
  const noMotion = drop || !!props.instant;
  useLayoutEffect(() => { shownBar.current = { level, into, drop }; });

  // Rank-up: cut the new emblem in when the level rises since the last render.
  // The first render (app load, coming back from another screen) never animates.
  const prev = useRef<Level | null>(null);
  const [cuts, setCuts] = useState(0);
  useLayoutEffect(() => {
    if (prev.current && above(level, prev.current)) setCuts((n) => n + 1);
    prev.current = level;
  }, [level]);

  const label = rankLabel(level);
  const streakLabel = `Streak ${streak.count}` + (
    streak.status === 'onTheLine' ? ', on the line'
      : streak.status === 'recharging' ? `, recharging ${streak.recharge} of 3`
        : '');

  return (
    <header className="status">
      <div className="status-top">
        <time className="heading">{props.date}</time>
        <div className="status-right">
          <span className={'streak streak-' + streak.status} role="img" aria-label={streakLabel}>
            <span className="streak-n heading" aria-hidden>{streak.count}</span>
            {streak.status === 'recharging' ? (
              <span className="pips" aria-hidden>
                {[0, 1, 2].map((i) => (
                  <i key={i} className={i < streak.recharge ? 'is-on' : undefined} />
                ))}
              </span>
            ) : null}
          </span>
          {props.onBack ? (
            <IconButton label="Back" onClick={props.onBack}><BackArrow /></IconButton>
          ) : (
            <button type="button" className="fw-iconbtn" aria-label="History" onClick={props.onOpenHistory}>
              <FW.DayMark order={props.yesterday} size={32} />
            </button>
          )}
        </div>
      </div>
      <div className="status-rank">
        <span key={cuts} className={cuts ? 'rank-emblem is-cut' : 'rank-emblem'}>
          <Emblem rank={level.rank} size={24} />
        </span>
        <span className="rank-name">
          <span className="small">{label}</span>
          <Laurel count={level.prestige} />
        </span>
        <span
          className="xp"
          role="progressbar"
          aria-label="Progress to the next division"
          aria-valuemin={0}
          aria-valuemax={level.size}
          aria-valuenow={into}
        >
          <span className={noMotion ? 'xp-fill is-drop' : 'xp-fill'} style={{ transform: `scaleX(${into / level.size})` }} />
        </span>
        <XpNumber key={`${level.prestige}-${level.index}`} value={into} size={level.size} instant={props.instant} />
      </div>
    </header>
  );
}
