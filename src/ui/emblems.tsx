import React from 'react';

// Rank emblems, after the sigils: solid silhouettes on the 48px grid with details
// cut out of them, filled with the text color. Each emblem is a few shapes; every
// shape is drawn even-odd, so a subpath inside another is a cut.

const r1 = (n: number) => Math.round(n * 10) / 10;
const at = (cx: number, cy: number, r: number, deg: number) => {
  const a = (deg * Math.PI) / 180;
  return `${r1(cx + r * Math.cos(a))} ${r1(cy + r * Math.sin(a))}`;
};
const circle = (cx: number, cy: number, r: number) =>
  `M${cx - r} ${cy}A${r} ${r} 0 1 0 ${cx + r} ${cy}A${r} ${r} 0 1 0 ${cx - r} ${cy}Z`;

/** A pointed leaf centered on (cx, cy), `len` long and `wide` across, pointing at `deg`. */
function leaf(cx: number, cy: number, deg: number, len: number, wide: number): string {
  const tip = at(cx, cy, len / 2, deg);
  const tail = at(cx, cy, len / 2, deg + 180);
  return `M${tail}Q${at(cx, cy, wide, deg + 90)} ${tip}Q${at(cx, cy, wide, deg - 90)} ${tail}Z`;
}

/** An arc band between radii `ri` and `ro`, from `a0` to `a1` degrees (clockwise). */
function band(cx: number, cy: number, ri: number, ro: number, a0: number, a1: number): string {
  const large = a1 - a0 > 180 ? 1 : 0;
  return `M${at(cx, cy, ro, a0)}A${ro} ${ro} 0 ${large} 1 ${at(cx, cy, ro, a1)}`
    + `L${at(cx, cy, ri, a1)}A${ri} ${ri} 0 ${large} 0 ${at(cx, cy, ri, a0)}Z`;
}

// Mortal: a stone with a crack through it.
const STONE = [
  'M11 13 21 6.5 34.5 8 42 17.5 41 33.5 31.5 42 15 41.5 6.5 31 7.5 19Z'
  + 'M22.5 12 20 18.5 24.5 25 21 33.5 23.2 34.4 27.2 25 22.8 18.5 24.8 12.8Z',
];

// Initiate: an oil lamp, flame at the spout, a ring handle, the fill hole cut out.
const LAMP = [
  'M9 27C9 23 15 21 23 21C30 21 36 22.5 40 24.5L46 23.5L43.5 29.5C39.5 33 32 35 23 35C15 35 9 32 9 27Z'
  + `${circle(22, 26.5, 2.4)}`,
  `${circle(6.5, 27, 4.5)}${circle(6.5, 27, 2)}`,
  'M17 34.5H30L32 40H15Z',
  'M43.5 6C47 11.5 47.5 15.5 45.8 18.6C44.8 20.4 42.6 20.6 41.5 18.8C39.8 16 40.6 11.5 43.5 6Z',
];

// Hoplite: a round shield with a cut rim and a lambda.
const SHIELD = [
  `${circle(24, 24, 21)}${circle(24, 24, 17.5)}${circle(24, 24, 15.5)}`
  + 'M24 13.5 32.5 33.5H28.6L24 22.4 19.4 33.5H15.5Z',
];

// Champion: a spear corner to corner, leaf blade with a cut midrib.
const SPEAR = [
  'M24 -7C30 0 31.4 7 27.8 12H20.2C16.6 7 18 0 24 -7ZM23.1 -2V8.5H24.9V-2Z',
  'M20.2 12.8H27.8V15.8H20.2Z',
  'M22.2 15.8H25.8V49H22.2Z',
  'M21.2 49.6H26.8L24 55Z',
].map((d) => ({ d, transform: 'rotate(45 24 24)' }));

// Hero: a crested helm in profile, facing left, with a cut eye and a cut seam
// where the cheek guard meets the bowl.
const HELM = [
  'M3.5 12.5C9 3.5 29 0 45 9L42.5 12.5C29 6 13 7.5 7.5 14.5Z',
  'M22.5 8.5H26V14H22.5Z',
  'M6 27C6 18.5 13.5 13.5 24 13.5C34 13.5 40 19.5 40 28V35L43.5 42H29.5V34.5L23 32.5L16 42H8.5L6 34Z'
  + 'M9.5 24C12.5 21.6 17.5 21.4 21.5 23.6C17.5 26.2 12.5 26.3 9.5 24Z'
  + 'M26.4 17C30.8 20 32.6 25.6 31.4 32.2H29.4C30.4 26.2 29 21.4 25.4 18.6Z',
];

// Legend: a winged sandal, toe to the right, straps cut through the upper.
const SANDAL = [
  'M5 38.5C5 35.8 7 34.5 10.5 34.5H36C41 34.5 45 35.8 45 38.5C45 40.6 43 41.5 39.5 41.5H9.5C6.5 41.5 5 40.4 5 38.5Z',
  'M11.5 34.5C11.5 28 13 22 15.5 17.5H23C23 23.5 29 28.5 37 30.5C40 31.3 41.5 32.8 41.5 34.5Z'
  + 'M17 26.5 31 31.2 30.4 32.8 16.4 28.1ZM16 21 23.5 24.5 22.9 26 15.5 22.6Z',
  'M15 20C9 19 4.5 14.5 3 7.5C6.5 10.5 9.5 11.5 12 11.5C8.8 9 7.8 6 8 2.5C11.5 7 15 9.5 19.5 10.5'
  + 'C18 8 17.8 5.5 18.5 3C21 7.5 23 11 22.5 16.5L19 19Z',
];

// Demigod: a lightning bolt with a cut seam down its length.
const BOLT = [
  'M30 1.5 11.5 26.5H22L15.5 46.5 37.5 18.5H26.5L34.5 1.5Z'
  + 'M30.4 6 19.2 22.2H21.4L32.2 6Z',
];

// Titan: an Ionic column, volutes and flutes cut out.
const PILLAR = [
  'M5 4H43V8H5Z',
  `M8.5 9H39.5C43 9 45.5 11 45.5 13.8C45.5 16.8 43 18.6 40 17.6L38.5 17H9.5L8 17.6C5 18.6 2.5 16.8 2.5 13.8C2.5 11 5 9 8.5 9Z${circle(7.4, 13.6, 1.8)}${circle(40.6, 13.6, 1.8)}`,
  'M12 18.8H36V38.2H12ZM15.6 21V36H17.6V21ZM20.2 21V36H22.2V21ZM25.8 21V36H27.8V21ZM30.4 21V36H32.4V21Z',
  'M9 39.5H39V42.5H9Z',
  'M5.5 43.5H42.5V46.5H5.5Z',
];

// Ascendant: the sun rising over a line of earth, rays around it, a cut ring.
const SUN = [
  `M10 36A14 14 0 0 1 38 36Z${band(24, 36, 8.5, 10.2, 180, 360)}`,
  'M3 38H45V41.5H3Z',
  'M10 43.5H38V46.5H10Z',
  ...[1, 2, 3, 4, 5, 6, 7].map((i) => {
    const a = 180 + i * 22.5;
    return `M${at(24, 36, 16.5, a - 5.5)}L${at(24, 36, i % 2 ? 22 : 24.5, a)}L${at(24, 36, 16.5, a + 5.5)}Z`;
  }),
];

// Olympian: a laurel crown, open at the top, tied at the bottom.
const CROWN = (() => {
  const shapes: string[] = [];
  const cx = 24;
  const cy = 24;
  shapes.push(band(cx, cy, 15.2, 17, 98, 236));
  shapes.push(band(cx, cy, 15.2, 17, 304, 442));
  for (let i = 0; i < 6; i++) {
    const a = 108 + i * 23; // left branch, bottom to top
    const b = 72 - i * 23; // right branch
    // Leaves sit outside and inside the stem, pointing up along it.
    shapes.push(leaf(...xy(cx, cy, 20.2, a + 4), a + 90 + 30, 8.5, 4));
    shapes.push(leaf(...xy(cx, cy, 11.8, a + 10), a + 90 - 25, 7, 3.4));
    shapes.push(leaf(...xy(cx, cy, 20.2, b - 4), b - 90 - 30, 8.5, 4));
    shapes.push(leaf(...xy(cx, cy, 11.8, b - 10), b - 90 + 25, 7, 3.4));
  }
  // The tie: two tails below the knot.
  shapes.push('M21.5 39.5H26.5V43H21.5Z');
  shapes.push('M22 42.5 17 47.5 15.5 45.5 20.5 41.5Z');
  shapes.push('M26 42.5 31 47.5 32.5 45.5 27.5 41.5Z');
  return shapes;
})();

function xy(cx: number, cy: number, r: number, deg: number): [number, number] {
  const a = (deg * Math.PI) / 180;
  return [r1(cx + r * Math.cos(a)), r1(cy + r * Math.sin(a))];
}

type Shape = string | { d: string; transform: string };

/** Rank 0..9: stone, lamp, shield, spear, helm, sandal, bolt, pillar, sun, crown. */
const EMBLEMS: Shape[][] = [STONE, LAMP, SHIELD, SPEAR, HELM, SANDAL, BOLT, PILLAR, SUN, CROWN];

const LEAF = 'M24 3C34.5 11.5 36 29 24 45C12 29 13.5 11.5 24 3ZM23 13V39H25V13Z';

export function Emblem(props: { rank: number; size?: number }) {
  const s = props.size ?? 24;
  const shapes = EMBLEMS[Math.min(EMBLEMS.length - 1, Math.max(0, props.rank))];
  return (
    <svg className="emblem" data-rank={props.rank} width={s} height={s} viewBox="0 0 48 48" aria-hidden>
      {shapes.map((x, i) =>
        typeof x === 'string'
          ? <path key={i} fill="currentColor" fillRule="evenodd" d={x} />
          : <path key={i} fill="currentColor" fillRule="evenodd" d={x.d} transform={x.transform} />,
      )}
    </svg>
  );
}

const MAX_LEAVES = 3;

/** One leaf per prestige; past three, one leaf and the number. */
export function Laurel(props: { count: number }) {
  if (props.count <= 0) return null;
  const many = props.count > MAX_LEAVES;
  return (
    <span className="laurel" role="img" aria-label={`Prestige ${props.count}`}>
      {Array.from({ length: many ? 1 : props.count }, (_, i) => (
        <svg key={i} width={24} height={24} viewBox="0 0 48 48" aria-hidden>
          <path fill="currentColor" fillRule="evenodd" d={LEAF} />
        </svg>
      ))}
      {many ? <span className="small" aria-hidden>{props.count}</span> : null}
    </span>
  );
}
