// What the status bar and the figure show, which runs behind the saved log:
// gains fly before the bar moves, and a level-up waits for the climb that earned it.
import type { Level } from '../domain/xp';

export interface Gain {
  id: number;
  amount: number;
  /** The step that win earned (the day's win count after the log). */
  step: number;
  /** This log raised the level: its climb is the one that earned the level-up. */
  levelUp: boolean;
}

export interface Shown {
  level: Level;
  /** The bar sits full, holding a level-up until its climb ends. */
  full: boolean;
  /** The true level, which the screen moves to. */
  target: Level;
  holdUntilStep: number | null;
  gains: Gain[];
  /** The highest step whose climb has ended since the last reset. */
  climbed: number;
}

const above = (a: Level, b: Level) =>
  a.prestige > b.prestige || (a.prestige === b.prestige && a.index > b.index);

export function shownInit(level: Level): Shown {
  return { level, full: false, target: level, holdUntilStep: null, gains: [], climbed: 0 };
}

/** Used for undo, edits, Reduce Motion and mount: the true state at once. */
export const shownReset = shownInit;

export function shownLog(s: Shown, after: Level, amount: number, step: number, id: number): Shown {
  const levelUp = above(after, s.target);
  return { ...s, target: after, gains: [...s.gains, { id, amount, step, levelUp }] };
}

export function shownLand(s: Shown, id: number): Shown {
  const gain = s.gains.find((g) => g.id === id);
  if (!gain) return s;
  const gains = s.gains.filter((g) => g !== gain);
  if (above(s.target, s.level)) {
    // Hold until the climb of the win that earned the level-up, which may be this gain or a
    // later one already logged; never this gain's own climb if it did not cross. Keep an
    // earlier hold.
    const earned = [gain, ...gains].find((g) => g.levelUp) ?? gain;
    const hold = s.holdUntilStep ?? earned.step;
    // The climb that earned it has already ended: no hold, or nothing would release it.
    if (hold <= s.climbed) return { ...s, gains, level: s.target, full: false, holdUntilStep: null };
    return { ...s, gains, full: true, holdUntilStep: hold };
  }
  return { ...s, gains, level: s.target };
}

export function shownClimbEnd(s: Shown, step: number): Shown {
  const climbed = Math.max(s.climbed, step);
  if (s.holdUntilStep === null || step < s.holdUntilStep) return { ...s, climbed };
  return { ...s, climbed, level: s.target, full: false, holdUntilStep: null };
}

/** This climb end releases a held level-up into a new rank or prestige (not a division alone). */
export function releasesRankUp(s: Shown, step: number): boolean {
  if (s.holdUntilStep === null || step < s.holdUntilStep) return false;
  return s.target.rank !== s.level.rank || s.target.prestige !== s.level.prestige;
}
