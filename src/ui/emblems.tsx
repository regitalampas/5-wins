import React from 'react';

// Placeholder until Task 9 draws the ten rank emblems: every rank shows the same stone.
// Solid silhouette on the 48px grid with a cut-out crack, filled with the text color.
const STONE =
  'M11 13 21 6.5 34.5 8 42 17.5 41 33.5 31.5 42 15 41.5 6.5 31 7.5 19ZM22.5 12 20 18.5 24.5 25 21 33.5 23.2 34.4 27.2 25 22.8 18.5 24.8 12.8Z';
const LEAF = 'M24 3C34.5 11.5 36 29 24 45C12 29 13.5 11.5 24 3ZM23 13V39H25V13Z';

export function Emblem(props: { rank: number; size?: number }) {
  const s = props.size ?? 24;
  return (
    <svg className="emblem" data-rank={props.rank} width={s} height={s} viewBox="0 0 48 48" aria-hidden>
      <path fill="currentColor" fillRule="evenodd" d={STONE} />
    </svg>
  );
}

/** One leaf per prestige. */
export function Laurel(props: { count: number }) {
  if (props.count <= 0) return null;
  return (
    <span className="laurel" role="img" aria-label={`Prestige ${props.count}`}>
      {Array.from({ length: props.count }, (_, i) => (
        <svg key={i} width={24} height={24} viewBox="0 0 48 48" aria-hidden>
          <path fill="currentColor" fillRule="evenodd" d={LEAF} />
        </svg>
      ))}
    </span>
  );
}
