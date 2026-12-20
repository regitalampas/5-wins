import React from 'react';
import { FW } from '../fivewins';
import type { MonthProps } from '../../design-system/components/index';

/** Typed port of the bundle's Month, with the year on its own line under the name. */
export function Month(p: MonthProps & { year: string; before: number }) {
  const days = p.days;
  const gold = days.filter((d) => d.length >= 5).length;
  const cells: React.ReactNode[] = [];
  for (let b = 0; b < p.offset; b++) cells.push(<span key={'b' + b} />);
  for (let d = 1; d <= p.length; d++) {
    const o = days[d - 1];
    const fut = !o;
    const label = `${d} ${p.name}${fut ? '' : `, ${o.length} of 5`}`;
    cells.push(
      <button
        key={d}
        type="button"
        disabled={fut}
        className={'fw-day' + (d === p.today ? ' is-today' : '')}
        aria-label={label}
        aria-current={d === p.today ? 'date' : undefined}
        onClick={() => p.onDay?.(d)}
      >
        <FW.DayMark order={o ?? []} future={fut || d <= p.before} />
        <span className="small fw-daynum" aria-hidden="true">{d}</span>
      </button>,
    );
  }
  return (
    <section className="fw-month">
      <header>
        <div>
          <h2 className="title">{p.name}</h2>
          <p className="month-year">{p.year}</p>
        </div>
        <p className="fw-goldcount" aria-label={`${gold} gold days`}>
          <FW.DayMark order={['physical', 'mental', 'spiritual', 'financial', 'heart']} size={28} />
          <span className="title" aria-hidden="true">{gold}</span>
        </p>
      </header>
      <div className="fw-days">{cells}</div>
    </section>
  );
}
