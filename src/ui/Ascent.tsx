// The stair, ported from design-system/components/bundle.js (Ascent), with Regi's climb rig
// drawing the figure and the beam breathing.
import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';
import type { WinId } from '../domain/types';
import { CX, LIGHT, STEPS, TOP, starsOn } from './stair';
import { climbFrame, climbInit, climbTarget, climbTick, type ClimbState } from './climb';
import { CLIMB_SECONDS, pose } from './figure/rig';
import { figureScale, stepProjection } from './figure/camera';
import { drawFigure } from './figure/Figure';

export interface AscentProps {
  order: WinId[];
  rank: number;
  /** Called when the figure reaches a step (1-based). */
  onClimbEnd?(step: number): void;
  /** Defaults to the system setting. */
  reduceMotion?: boolean;
}

const nameOf = (w: WinId) => w.charAt(0).toUpperCase() + w.slice(1);
const fill = (w: WinId) => ({ '--w': `var(--win-${w})` }) as React.CSSProperties;
const BAND_DELAYS = ['0s', '-1.067s', '-2.133s'];

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function Ascent(props: AscentProps) {
  const order = props.order.slice(0, 5);
  const n = order.length;
  const gid = 'fw' + useId().replace(/:/g, '');

  const g = useRef<SVGGElement>(null);
  const state = useRef<ClimbState>(climbInit(n));
  const raf = useRef(0);
  const rank = useRef(props.rank);
  const onEnd = useRef(props.onClimbEnd);
  rank.current = props.rank;
  onEnd.current = props.onClimbEnd;

  function draw(now: number) {
    const el = g.current;
    if (!el) return;
    const s = state.current;
    const f = climbFrame(s, now);
    const p = f ? pose(f.t) : pose(s.rest >= 1 ? CLIMB_SECONDS : 0);
    const prj = stepProjection(f ? f.step - 1 : Math.max(0, s.rest - 1));
    drawFigure(el, p, prj, figureScale(prj, p.hip[0]), rank.current, { tex: true });
  }

  function frame(now: number) {
    const { state: next, ended } = climbTick(state.current, now);
    state.current = next;
    draw(now);
    raf.current = next.active ? requestAnimationFrame(frame) : 0;
    ended.forEach((step) => onEnd.current?.(step));
  }

  // A new count: jump down at once, or climb (queued) up to it.
  useLayoutEffect(() => {
    const now = performance.now();
    const s = state.current;
    if (props.reduceMotion ?? prefersReducedMotion()) {
      const from = s.active ? s.active.step - 1 : s.rest;
      state.current = climbInit(n);
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
      draw(now);
      for (let k = from + 1; k <= n; k++) onEnd.current?.(k);
      return;
    }
    state.current = climbTarget(s, n, now);
    if (state.current.active && !raf.current) raf.current = requestAnimationFrame(frame);
    if (!state.current.active && raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }
    draw(now);
  }, [n]);

  // A new rank: redraw at once.
  useLayoutEffect(() => {
    draw(performance.now());
  }, [props.rank]);

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = 0;
  }, []);

  return (
    <svg
      className={'fw-ascent' + (n === 5 ? ' is-gold' : '')}
      viewBox="0 0 360 580"
      preserveAspectRatio="xMidYMax meet"
      tabIndex={-1}
      role="img"
      aria-label={`${n} of 5 wins` + (n ? ': ' + order.map(nameOf).join(', ') : '')}
    >
      <defs>
        <linearGradient id={gid + 's'} x1={0} y1={0} x2={0} y2={1}>
          <stop className="fw-stop-a" offset={0} />
          <stop className="fw-stop-b" offset={1} />
        </linearGradient>
        <linearGradient id={gid + 'h'} x1={0} y1={0} x2={1} y2={0}>
          <stop className="fw-halo-0" offset={0} />
          <stop className="fw-halo-1" offset={0.5} />
          <stop className="fw-halo-0" offset={1} />
        </linearGradient>
        <linearGradient id={gid + 'v'} gradientUnits="userSpaceOnUse" x1={0} y1={TOP - 150} x2={0} y2={TOP}>
          <stop offset={0} stopColor="#fff" />
          <stop offset={1} stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <linearGradient id={gid + 'b'} x1={0} y1={0} x2={0} y2={1}>
          <stop offset={0} stopColor="#fff" stopOpacity={0} />
          <stop offset={0.5} stopColor="#fff" stopOpacity={0.85} />
          <stop offset={1} stopColor="#fff" stopOpacity={0} />
        </linearGradient>
        <mask id={gid + 'm'} maskUnits="userSpaceOnUse" x={CX - 150} y={-3000} width={300} height={TOP + 3000}>
          <rect x={CX - 150} y={-3000} width={300} height={TOP + 3000} fill={`url(#${gid}v)`} />
        </mask>
      </defs>
      <g className="fw-slab" style={{ transform: `scaleX(${LIGHT[n] / 98})` }}>
        <rect className="fw-slab-glow" x={CX - 150} y={-3000} width={300} height={TOP + 3000} fill={`url(#${gid}h)`} mask={`url(#${gid}m)`} />
        <rect className="fw-slab-core" x={CX - 49} y={-3000} width={98} height={TOP + 3000} />
        <g className="fw-bands" aria-hidden="true">
          {BAND_DELAYS.map((d) => (
            <rect key={d} className="fw-band" x={CX - 49} y={TOP - 75} width={98} height={150} fill={`url(#${gid}b)`} style={{ animationDelay: d }} />
          ))}
        </g>
      </g>
      {STEPS.map((s, k) => {
        const lit = k < n;
        const l = CX - s.w / 2, r = CX + s.w / 2, bl = CX - s.nw / 2, br = CX + s.nw / 2;
        const tread = `M${l} ${s.y}L${bl} ${s.back}H${br}L${r} ${s.y}Z`;
        return (
          <g key={k} className={'fw-step' + (lit ? ' is-lit' : '')} style={lit ? fill(order[k]) : undefined}>
            <path className="fw-tread" d={tread} />
            <rect className="fw-riser" x={l} y={s.y} width={s.w} height={s.h} />
            <rect className="fw-rise" x={l} y={s.y} width={s.w} height={s.h} />
            <rect className="fw-shade" x={l} y={s.y} width={s.w} height={s.h} fill={`url(#${gid}s)`} />
            <g className="fw-stars">
              {starsOn(s, k).map((st) =>
                'd' in st
                  ? <path key={st.key} className="fw-star" d={st.d} />
                  : <circle key={st.key} className="fw-star" cx={st.cx} cy={st.cy} r={st.r} />,
              )}
            </g>
            <path className="fw-tread-lit" d={tread} />
            <path className="fw-tread-sheen" d={tread} />
          </g>
        );
      })}
      <g className="climber" ref={g}>
        <g filter="url(#fw-grain)" />
      </g>
    </svg>
  );
}
