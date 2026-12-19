import { expect, test } from 'vitest';
import { QUEUE_GAP_MS, climbFrame, climbInit, climbTarget, climbTick } from '../src/ui/climb';
import { CLIMB_SECONDS } from '../src/ui/figure/rig';

const D = CLIMB_SECONDS * 1000;

test('climb queue', () => {
  expect(QUEUE_GAP_MS).toBe(350);
  let s = climbInit(0);
  s = climbTarget(s, 1, 0);
  s = climbTarget(s, 2, 100);
  s = climbTarget(s, 3, 200);
  expect(climbFrame(s, 1400)).toEqual({ step: 1, t: 1.4 });

  let r = climbTick(s, D - 1);
  expect(r.ended).toEqual([]);
  r = climbTick(r.state, D);
  expect(r.ended).toEqual([1]);
  expect(r.state.rest).toBe(1);
  // In the gap the figure rests on step 1.
  expect(climbFrame(r.state, D + 100)).toBeNull();

  r = climbTick(r.state, D + QUEUE_GAP_MS + D);
  expect(r.ended).toEqual([2]);
  expect(r.state.rest).toBe(2);

  r = climbTick(r.state, 3 * D + 2 * QUEUE_GAP_MS);
  expect(r.ended).toEqual([3]);
  expect(r.state.rest).toBe(3);
  expect(r.state.active).toBeNull();
  expect(climbFrame(r.state, 3 * D + 2 * QUEUE_GAP_MS + 1)).toBeNull();
});

test('a late tick finishes every climb that is due', () => {
  let s = climbTarget(climbInit(0), 2, 0);
  const r = climbTick(s, 10 * D);
  expect(r.ended).toEqual([1, 2]);
  expect(r.state).toEqual({ rest: 2, active: null, target: 2 });
});

test('undo jumps', () => {
  let s = climbTarget(climbInit(0), 1, 0);
  let r = climbTick(s, D);
  s = climbTarget(r.state, 2, D);
  r = climbTick(s, D + QUEUE_GAP_MS + 1000);
  expect(climbFrame(r.state, D + QUEUE_GAP_MS + 1000)?.step).toBe(2);
  s = climbTarget(r.state, 1, D + QUEUE_GAP_MS + 1000);
  expect(s.rest).toBe(1);
  expect(s.active).toBeNull();
  expect(climbTick(s, D + QUEUE_GAP_MS + 1500).ended).toEqual([]);
  expect(climbTick(s, 100 * D).ended).toEqual([]);
});

test('undo of a queued win drops it from the queue', () => {
  let s = climbTarget(climbInit(0), 2, 0);
  s = climbTarget(s, 1, 500);
  expect(s.active?.step).toBe(1);
  expect(climbTick(s, 100 * D).ended).toEqual([1]);
});

test('mount at 4 rests on 4', () => {
  const s = climbInit(4);
  expect(climbFrame(s, 0)).toBeNull();
  expect(s.rest).toBe(4);
});

test('target 5 from rest 5 changes nothing', () => {
  const s = climbInit(5);
  expect(climbTarget(s, 5, 1000)).toEqual(s);
});
