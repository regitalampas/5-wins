// The climb queue: which step the figure stands on, which it is climbing to, and what is still to climb.
// Pure: the caller passes the clock (ms) and owns the animation loop.
import { CLIMB_SECONDS } from './figure/rig';

export const QUEUE_GAP_MS = 350;
const CLIMB_MS = CLIMB_SECONDS * 1000;

export interface ClimbState {
  /** The step the figure stands on (0 = in front of step 1). */
  rest: number;
  /** The climb in progress (1-based step it climbs to). A start in the future is the gap before a queued climb. */
  active: { step: number; startedAt: number } | null;
  /** The step the figure is headed for. */
  target: number;
}

export function climbInit(n: number): ClimbState {
  return { rest: n, active: null, target: n };
}

/** The step the figure is on, or climbing to. */
const at = (s: ClimbState) => (s.active ? s.active.step : s.rest);

export function climbTarget(s: ClimbState, n: number, now: number): ClimbState {
  if (n < at(s)) return climbInit(n);
  if (n === s.target) return s;
  if (s.active) return { ...s, target: n };
  if (n > s.rest) return { rest: s.rest, active: { step: s.rest + 1, startedAt: now }, target: n };
  return { ...s, target: n };
}

export function climbTick(s: ClimbState, now: number): { state: ClimbState; ended: number[] } {
  const ended: number[] = [];
  let state = s;
  while (state.active && now >= state.active.startedAt + CLIMB_MS) {
    const { step, startedAt } = state.active;
    ended.push(step);
    state = {
      rest: step,
      active: state.target > step ? { step: step + 1, startedAt: startedAt + CLIMB_MS + QUEUE_GAP_MS } : null,
      target: state.target,
    };
  }
  return { state, ended };
}

export function climbFrame(s: ClimbState, now: number): { step: number; t: number } | null {
  if (!s.active || now < s.active.startedAt) return null;
  return { step: s.active.step, t: Math.min(CLIMB_SECONDS, (now - s.active.startedAt) / 1000) };
}
