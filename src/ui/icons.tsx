import React from 'react';

const ARROW = 'M4 24 21 9V18.5H44V29.5H21V39Z';

// Eight teeth round a ring, with a round hole (even-odd), on a 48px grid.
function gear(): string {
  const n = 8, ro = 21, ri = 16.5;
  const pts: string[] = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2;
    const w = (Math.PI / n) * 0.55;
    ([[ri, a - w * 1.25], [ro, a - w * 0.75], [ro, a + w * 0.75], [ri, a + w * 1.25]] as const).forEach(([r, t]) =>
      pts.push(`${(24 + r * Math.cos(t)).toFixed(1)} ${(24 + r * Math.sin(t)).toFixed(1)}`));
  }
  const c = (r: number) => `M${24 - r} 24A${r} ${r} 0 1 0 ${24 + r} 24A${r} ${r} 0 1 0 ${24 - r} 24Z`;
  return 'M' + pts.join('L') + 'Z' + c(7);
}
const COG = gear();

function Icon({ d, size, flip }: { d: string; size: number; flip?: boolean }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 48 48"
      aria-hidden="true"
      fill="currentColor"
      fillRule="evenodd"
      style={flip ? { transform: 'scaleX(-1)' } : undefined}
    >
      <path d={d} />
    </svg>
  );
}

export const BackArrow = ({ size = 28, flip = false }: { size?: number; flip?: boolean }) => (
  <Icon d={ARROW} size={size} flip={flip} />
);

export const Cog = ({ size = 28 }: { size?: number }) => <Icon d={COG} size={size} />;

export function IconButton(props: { label: string; onClick(): void; children: React.ReactNode }) {
  return (
    <button type="button" className="icon-btn" aria-label={props.label} onClick={props.onClick}>
      {props.children}
    </button>
  );
}
