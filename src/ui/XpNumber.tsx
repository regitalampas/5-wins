// "340 / 535" under the XP bar. Counts up when XP rises; drops at once when it falls.
import React, { useEffect, useRef, useState } from 'react';

export interface XpNumberProps {
  value: number;
  size: number;
  /** Show the value at once, with no count-up (editing a past day). */
  instant?: boolean;
}

const COUNT_MS = 480;

function prefersReducedMotion(): boolean {
  return typeof window !== 'undefined' && !!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
}

export function XpNumber({ value, size, instant }: XpNumberProps) {
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    const a = from.current, b = value;
    if (a === b) return;
    if (b < a || instant || prefersReducedMotion()) {
      from.current = b;
      setShown(b);
      return;
    }
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / COUNT_MS);
      const v = a + (b - a) * (1 - Math.pow(1 - k, 3));
      from.current = v;
      setShown(v);
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [value, instant]);

  return (
    <span className="xp-n" role="img" aria-label={`${value} of ${size} XP`}>
      <b>{Math.round(shown)}</b> / {size}
    </span>
  );
}
