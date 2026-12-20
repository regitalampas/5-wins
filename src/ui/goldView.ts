// The Gold view: on a five-win day the stair pushes in on its top step, which becomes a plinth,
// and the figure grows. Numbers signed off in docs/superpowers/mockups/gold-zoom.html.
import { CX, STEPS } from './stair';

export const GOLD_PUSH_MS = 1200;
/** How far the stair zooms: the plinth fills about 85% of the visible width. */
export const GOLD_ZOOM = 3.2;
/** Where the plinth's tread lands, in viewBox y. */
export const GOLD_TREAD_Y = 390;
/** How much the figure grows, about its foot. */
export const GOLD_GROW = 2;
/** The beam glow's width in the Gold view (1: not narrowed). */
export const GOLD_GLOW_SCALE = 1;
/** The viewBox width that shows across the iPhone's stair area (390×518 CSS px). */
export const GOLD_VIEW_W = 437;

/** Cubic ease-in-out, clamped to 0..1. */
export function easeInOut(t: number): number {
  const x = Math.min(1, Math.max(0, t));
  return x < 0.5 ? 4 * x * x * x : 1 - (-2 * x + 2) ** 3 / 2;
}

export interface GoldFrame {
  /** For the zoom group: centres the top step's tread and scales about it. */
  transform: string;
  zoom: number;
  /** The figure's growth about its foot. */
  grow: number;
  /** Opacity of steps 1–4. */
  lower: number;
  /** Height of the top step's front face. */
  faceH: number;
}

/** The Gold view at eased progress k (0: the plain stair, 1: zoomed in). */
export function goldFrame(k: number): GoldFrame {
  const y5 = STEPS[4].y;
  const h5 = STEPS[4].h;
  const zoom = 1 + (GOLD_ZOOM - 1) * k;
  const ty = y5 + (GOLD_TREAD_Y - y5) * k;
  const full = (580 - GOLD_TREAD_Y) / GOLD_ZOOM;
  return {
    transform: `translate(${CX} ${ty}) scale(${zoom}) translate(${-CX} ${-y5})`,
    zoom,
    grow: 1 + (GOLD_GROW - 1) * k,
    lower: 1 - k,
    faceH: h5 + (full - h5) * k,
  };
}
