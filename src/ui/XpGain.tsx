// The "+10" that lifts off the tapped slab and flies into the XP bar.
import React, { useLayoutEffect, useRef } from 'react';

export interface XpGainProps {
  amount: number;
  /** The tapped slab. */
  from: DOMRect;
  /** The end of the bar's fill, in viewport coordinates. */
  to: { x: number; y: number };
  onLand(): void;
}

export function XpGain({ amount, from, to, onLand }: XpGainProps) {
  const el = useRef<HTMLSpanElement>(null);
  const land = useRef(onLand);
  land.current = onLand;

  useLayoutEffect(() => {
    const g = el.current;
    if (!g) return;
    const w = g.offsetWidth, h = g.offsetHeight;
    const x0 = from.left + from.width / 2 - w / 2, y0 = from.top - h - 6;
    const x1 = to.x - w / 2, y1 = to.y - h / 2;
    const at = (x: number, y: number, k: number) => `translate(${x}px, ${y}px) scale(${k})`;
    const anim = g.animate([
      { transform: at(x0, y0 + 14, 1), opacity: 0 },
      { transform: at(x0, y0, 1), opacity: 1, offset: 0.18 },
      { transform: at(x0, y0 - 10, 1), opacity: 1, offset: 0.34 },
      { transform: at(x1, y1, 0.55), opacity: 0.9, offset: 0.92 },
      { transform: at(x1, y1, 0.4), opacity: 0 },
    ], { duration: 1100, delay: 300, easing: 'cubic-bezier(.45,0,.2,1)', fill: 'both' });
    anim.onfinish = () => land.current();
    return () => { anim.onfinish = null; anim.cancel(); };
    // A flight is set once, when it mounts.
  }, []);

  return <span ref={el} className="xp-gain" aria-hidden="true">+{amount}</span>;
}
