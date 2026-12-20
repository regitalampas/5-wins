import React from 'react';
import { figureMarkup } from './looks';
import { pose, type Pose, type V3 } from './rig';
import { restProjection } from './camera';

type Prj = (v: V3) => [number, number];
const RANKS = 10;
/** The grain's noise frequency at the stair's normal scale. */
export const GRAIN_FREQ = 1.1;

/** Worn grain, ported from the figure-ranks mockup. Render once in App. */
export function GrainFilter() {
  return (
    <svg width="0" height="0" style={{ position: 'absolute' }} aria-hidden="true" focusable="false">
      <filter id="fw-grain" x="-10%" y="-10%" width="120%" height="120%">
        <feTurbulence type="fractalNoise" baseFrequency={GRAIN_FREQ} numOctaves="2" seed="7" result="n" />
        <feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 22 -14.9" result="m" />
        <feComposite in="SourceGraphic" in2="m" operator="out" />
      </filter>
    </svg>
  );
}

const clampRank = (rank: number) => Math.min(RANKS - 1, Math.max(0, Math.round(rank) || 0));

/**
 * Draw the figure into `g`, which must be an outer <g> whose first child is the
 * <g filter="url(#fw-grain)"> grain group (a plain group when grain is off).
 * The outer group is translated to the hip, so the grain moves with the figure.
 */
export function drawFigure(
  g: SVGGElement,
  p: Pose,
  prj: Prj,
  w: number,
  rank: number,
  opts: { tex: boolean; flat?: boolean },
): void {
  const anchor = prj(p.hip);
  g.setAttribute('transform', `translate(${anchor[0].toFixed(2)} ${anchor[1].toFixed(2)})`);
  const inner = g.firstElementChild;
  if (!inner) return;
  const rel: Prj = (v) => {
    const q = prj(v);
    return [q[0] - anchor[0], q[1] - anchor[1]];
  };
  inner.innerHTML = figureMarkup(p, rel, w, clampRank(rank), opts);
}

/** A static Ready-pose figure. Earned: textured, grained, ink. Not earned: flat coal. */
export function FigureLook({ rank, width, height, scale, earned }: {
  rank: number; width: number; height: number; scale: number; earned: boolean;
}) {
  const p = pose(0);
  const markup = figureMarkup(p, restProjection(scale, width, height), scale, clampRank(rank),
    earned ? { tex: true } : { tex: false, flat: true });
  return (
    <svg
      viewBox={`0 0 ${width} ${height}`}
      width={width}
      height={height}
      aria-hidden="true"
      focusable="false"
      // Not earned: point --ink at coal so the fill and the limb strokes all go coal.
      style={(earned ? { fill: 'var(--ink)' } : { '--ink': 'var(--coal)', fill: 'var(--coal)' }) as React.CSSProperties}
    >
      <g
        filter={earned ? 'url(#fw-grain)' : undefined}
        dangerouslySetInnerHTML={{ __html: markup }}
      />
    </svg>
  );
}
