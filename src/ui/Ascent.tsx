// The stair, ported from design-system/components/bundle.js (Ascent), with Regi's climb rig
// drawing the figure and the beam breathing. On a five-win day it pushes in on the top step (goldView.ts).
import React, { useEffect, useId, useLayoutEffect, useRef } from 'react';
import type { WinId } from '../domain/types';
import { CX, LIGHT, STEPS, TOP, starsOn, type Star, type Step } from './stair';
import { climbFrame, climbInit, climbTarget, climbTick, type ClimbState } from './climb';
import { CLIMB_SECONDS, pose, type V3 } from './figure/rig';
import { figureScale, stepProjection } from './figure/camera';
import { GRAIN_FREQ, drawFigure } from './figure/Figure';
import { GOLD_PUSH_MS, easeInOut, goldFrame } from './goldView';

export interface AscentProps {
  order: WinId[];
  rank: number;
  /** Called when the figure reaches a step (1-based). For step 5, when the Gold push-in ends. */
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

/** The Gold view: off, pushing in since `from`, or in. */
type Gold = null | { from: number } | 'in';

/** The top step's stars at a given face height. */
const plinthStars = (faceH: number): Star[] => starsOn({ ...STEPS[4], h: faceH }, 4);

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

  // The Gold view. A day opened with five wins shows it at once.
  const gold = useRef<Gold>(n === 5 ? 'in' : null);
  const zoom = useRef<SVGGElement>(null);
  const lower = useRef<SVGGElement>(null);
  const face = useRef<(SVGRectElement | null)[]>([]);
  const stars = useRef<SVGGElement>(null);
  const turb = useRef<SVGFETurbulenceElement>(null);

  const pushing = () => gold.current !== null && gold.current !== 'in';
  function goldK(now: number): number {
    const v = gold.current;
    if (v === null) return 0;
    if (v === 'in') return 1;
    return easeInOut((now - v.from) / GOLD_PUSH_MS);
  }

  // The Gold view's per-frame attributes, written straight to the DOM so the push-in doesn't re-render.
  // The last k drawn. Draws at the same k are skipped, so the filter isn't rebuilt every frame below five wins.
  // Every render resets it to NaN (see below): React's own writes may have changed the DOM since.
  const lastK = useRef(NaN);
  function drawGold(k: number) {
    if (k === lastK.current) return;
    lastK.current = k;
    const F = goldFrame(k);
    zoom.current?.setAttribute('transform', F.transform);
    lower.current?.setAttribute('opacity', String(F.lower));
    face.current.forEach((r) => r?.setAttribute('height', String(F.faceH)));
    const kids = stars.current?.children;
    if (kids) {
      plinthStars(F.faceH).forEach((st, i) => {
        const el = kids[i];
        if (!el) return;
        if ('d' in st) el.setAttribute('d', st.d);
        else el.setAttribute('cy', String(st.cy));
      });
    }
    turb.current?.setAttribute('baseFrequency', String(GRAIN_FREQ * F.zoom));
  }

  function draw(now: number) {
    const k = goldK(now);
    drawGold(k);
    const el = g.current;
    if (!el) return;
    const s = state.current;
    const f = climbFrame(s, now);
    const p = f ? pose(f.t) : pose(s.rest >= 1 ? CLIMB_SECONDS : 0);
    const base = stepProjection(f ? f.step - 1 : Math.max(0, s.rest - 1));
    const w = figureScale(base, p.hip[0]);
    const grow = goldFrame(k).grow;
    let prj = base;
    if (grow !== 1) {
      // Grow about the lower foot, so the figure stays standing on the plinth.
      const a = base(p.legR[p.legR.length - 1]);
      const b = base(p.legL[p.legL.length - 1]);
      const foot = a[1] >= b[1] ? a : b;
      prj = (v: V3) => {
        const q = base(v);
        return [foot[0] + (q[0] - foot[0]) * grow, foot[1] + (q[1] - foot[1]) * grow];
      };
    }
    drawFigure(el, p, prj, w * grow, rank.current, { tex: true });
  }

  function frame(now: number) {
    const { state: next, ended } = climbTick(state.current, now);
    state.current = next;
    let fire = ended;
    // Reaching step 5 starts the push-in; step 5 counts as reached when it ends.
    if (ended.includes(5) && gold.current === null) {
      gold.current = { from: now };
      fire = ended.filter((step) => step !== 5);
    }
    let pushed = false;
    const v = gold.current;
    if (v !== null && v !== 'in' && now - v.from >= GOLD_PUSH_MS) {
      gold.current = 'in';
      pushed = true;
    }
    draw(now);
    raf.current = next.active || pushing() ? requestAnimationFrame(frame) : 0;
    fire.forEach((step) => onEnd.current?.(step));
    if (pushed) onEnd.current?.(5);
  }

  // A new count: jump down at once, or climb (queued) up to it.
  useLayoutEffect(() => {
    const now = performance.now();
    const s = state.current;
    // Below five the Gold view snaps back at once, cancelling a push-in.
    if (n < 5) gold.current = null;
    if (props.reduceMotion ?? prefersReducedMotion()) {
      const from = s.active ? s.active.step - 1 : s.rest;
      state.current = climbInit(n);
      if (n === 5) gold.current = 'in';
      if (raf.current) cancelAnimationFrame(raf.current);
      raf.current = 0;
      draw(now);
      for (let k = from + 1; k <= n; k++) onEnd.current?.(k);
      return;
    }
    state.current = climbTarget(s, n, now);
    const busy = !!state.current.active || pushing();
    if (busy && !raf.current) raf.current = requestAnimationFrame(frame);
    if (!busy && raf.current) {
      cancelAnimationFrame(raf.current);
      raf.current = 0;
    }
    draw(now);
  }, [n]);

  // A new rank: redraw at once.
  useLayoutEffect(() => {
    draw(performance.now());
  }, [props.rank]);

  // Any re-render mid push-in: put back the current frame.
  useLayoutEffect(() => {
    if (pushing()) drawGold(goldK(performance.now()));
  });

  useEffect(() => () => {
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = 0;
  }, []);

  // React writes these attributes from this render's frame, which can be stale (undo from Gold),
  // so the cache can't be trusted past a render: the next draw must write.
  lastK.current = NaN;
  const F = goldFrame(goldK(performance.now()));
  // A step. The top one is the plinth: its face, shade and stars take refs for the push-in.
  const stepAt = (s: Step, k: number) => {
    const lit = k < n;
    const top = k === 4;
    const l = CX - s.w / 2, r = CX + s.w / 2, bl = CX - s.nw / 2, br = CX + s.nw / 2;
    const tread = `M${l} ${s.y}L${bl} ${s.back}H${br}L${r} ${s.y}Z`;
    const faceRef = (i: number) => (top ? (el: SVGRectElement | null) => { face.current[i] = el; } : undefined);
    return (
      <g key={k} className={'fw-step' + (lit ? ' is-lit' : '')} style={lit ? fill(order[k]) : undefined}>
        <path className="fw-tread" d={tread} />
        <rect ref={faceRef(0)} className="fw-riser" x={l} y={s.y} width={s.w} height={s.h} />
        <rect ref={faceRef(1)} className="fw-rise" x={l} y={s.y} width={s.w} height={s.h} />
        <rect ref={faceRef(2)} className="fw-shade" x={l} y={s.y} width={s.w} height={s.h} fill={`url(#${gid}s)`} />
        <g className="fw-stars" ref={top ? stars : undefined}>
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
  };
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
        {/* The climber's grain; its frequency follows the zoom so the speckle keeps its size on screen. */}
        <filter id={gid + 'g'} x="-10%" y="-10%" width="120%" height="120%">
          <feTurbulence ref={turb} type="fractalNoise" baseFrequency={GRAIN_FREQ * F.zoom} numOctaves={2} seed={7} result="n" />
          <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 22 -14.9" result="m" />
          <feComposite in="SourceGraphic" in2="m" operator="out" />
        </filter>
      </defs>
      <g className="fw-zoom" ref={zoom} transform={F.transform}>
        <g className="fw-slab" style={{ transform: `scaleX(${LIGHT[n] / 98})` }}>
          <rect className="fw-slab-glow" x={CX - 150} y={-3000} width={300} height={TOP + 3000} fill={`url(#${gid}h)`} mask={`url(#${gid}m)`} />
          <rect className="fw-slab-core" x={CX - 49} y={-3000} width={98} height={TOP + 3000} />
          <g className="fw-bands" aria-hidden="true">
            {BAND_DELAYS.map((d) => (
              <rect key={d} className="fw-band" x={CX - 49} y={TOP - 75} width={98} height={150} fill={`url(#${gid}b)`} style={{ animationDelay: d }} />
            ))}
          </g>
        </g>
        <g className="fw-lower" ref={lower} opacity={F.lower}>
          {STEPS.slice(0, 4).map((s, k) => stepAt(s, k))}
        </g>
        {stepAt({ ...STEPS[4], h: F.faceH }, 4)}
        <g className="climber" ref={g}>
          <g filter={`url(#${gid}g)`} />
        </g>
      </g>
    </svg>
  );
}
