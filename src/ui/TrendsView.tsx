import React from 'react';
import { FW } from '../fivewins';
import { addDays, daysBetween } from '../domain/days';
import { deedCounts, insights, putOffLast, weekdayMisses, weeklyRates } from '../domain/trends';
import { WINS, type DayKey, type Log, type WinId } from '../domain/types';

export interface TrendsViewProps {
  log: Log;
  today: DayKey;
  rankNames: string[];
}

const WEEKS = 12;
const WEEKDAY_DAYS = 84;
const WINDOW = 30;
const TOP_DEEDS = 3;
const DAY_SHORT = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const DAY_LONG = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const name = (w: WinId) => w[0].toUpperCase() + w.slice(1);

/** Days from the first logged day through yesterday that fall in the last `days` days. */
function countedDays(log: Log, today: DayKey, days = Infinity): number {
  const keys = Object.keys(log).filter((k) => k < today && log[k].length > 0).sort();
  if (!keys.length) return 0;
  const yesterday = addDays(today, -1);
  const from = days === Infinity ? keys[0] : addDays(today, -days);
  return daysBetween(from > keys[0] ? from : keys[0], yesterday).length;
}

// Sparkline drawing box: 12 weeks across, a rate from 0 to 1 up.
const SW = 120;
const SH = 32;
const PAD = 2;
const sx = (i: number) => PAD + (i * (SW - 2 * PAD)) / (WEEKS - 1);
const sy = (v: number) => SH - PAD - v * (SH - 2 * PAD);

/** A line through the weekly rates, broken where a week has no counted days. */
function Sparkline({ values, color }: { values: number[]; color: string }) {
  const runs: number[][] = [];
  values.forEach((v, i) => {
    if (Number.isNaN(v)) return;
    const run = runs.at(-1);
    if (run && run.at(-1) === i - 1) run.push(i);
    else runs.push([i]);
  });
  return (
    <svg className="spark" viewBox={`0 0 ${SW} ${SH}`} preserveAspectRatio="none" aria-hidden>
      <line className="spark-base" x1={0} x2={SW} y1={SH - PAD} y2={SH - PAD} />
      {runs.map((run) =>
        run.length === 1 ? (
          <rect
            key={run[0]}
            x={sx(run[0]) - 1.5}
            y={sy(values[run[0]]) - 1.5}
            width={3}
            height={3}
            fill={color}
          />
        ) : (
          <polyline
            key={run[0]}
            points={run.map((i) => `${sx(i)},${sy(values[i])}`).join(' ')}
            fill="none"
            stroke={color}
            strokeWidth={2}
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
          />
        ),
      )}
    </svg>
  );
}

export function TrendsView({ log, today, rankNames }: TrendsViewProps) {
  if (countedDays(log, today) < 7) {
    return <p className="body trends-empty">Trends start after a week.</p>;
  }

  const lines = insights(log, today, rankNames);
  const rates = weeklyRates(log, today, WEEKS);
  const lastWeekDays = countedDays(log, today, 7);
  const misses = weekdayMisses(log, today, WEEKDAY_DAYS);
  const mostMisses = Math.max(1, ...misses);
  const off = putOffLast(log, today, WINDOW);
  const offRanked = [...WINS].sort(
    (a, b) => off[b].last + off[b].missed - (off[a].last + off[a].missed),
  );
  const deeds = deedCounts(log, today, WINDOW);
  const d = off.physical.days;

  const lastWeek = (rate: number) => `${Math.round(rate * lastWeekDays)} of ${lastWeekDays}`;
  const rows = [
    ...WINS.map((w) => ({
      key: w,
      label: name(w),
      color: `var(--win-${w})`,
      values: rates.win[w],
      mark: <FW.Sigil win={w} size={24} />,
    })),
    {
      key: 'gold',
      label: 'Gold days',
      color: 'var(--gold)',
      values: rates.gold,
      mark: <span className="gold-mark" />,
    },
  ];

  return (
    <div className="trends">
      {lines.length ? (
        <div className="insights">
          {lines.map((t) => <p key={t} className="body">{t}</p>)}
        </div>
      ) : null}

      <section aria-labelledby="t-consistency">
        <h2 id="t-consistency" className="heading">Consistency</h2>
        <p className="small note">Share of days done, week by week, last 12 weeks.</p>
        <ul className="spark-rows">
          {rows.map((r) => (
            <li
              key={r.key}
              className="spark-row"
              role="img"
              aria-label={`${r.label}, last week ${lastWeek(r.values[WEEKS - 1])}`}
            >
              <span className="spark-mark" style={{ color: r.color }} aria-hidden>{r.mark}</span>
              <span className="label" aria-hidden>{r.label}</span>
              <Sparkline values={r.values} color={r.color} />
              <span className="small spark-last" aria-hidden>{lastWeek(r.values[WEEKS - 1])}</span>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="t-weekday">
        <h2 id="t-weekday" className="heading">Dips by weekday</h2>
        <p className="small note">Days without Gold, last 12 weeks.</p>
        <ol
          className="weekdays"
          role="img"
          aria-label={misses.map((m, i) => `${DAY_LONG[i]} ${m}`).join(', ')}
        >
          {misses.map((m, i) => (
            <li key={i} aria-hidden>
              <span className="small">{m}</span>
              <span className="weekday-bar">
                <i style={{ height: `${(m / mostMisses) * 100}%` }} />
              </span>
              <span className="small">{DAY_SHORT[i]}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="t-last">
        <h2 id="t-last" className="heading">Put off last</h2>
        <p className="small note">Days each win came last or not at all, last {d} days.</p>
        <ol className="win-rows">
          {offRanked.map((w) => (
            <li key={w}>
              <span className="spark-mark" style={{ color: `var(--win-${w})` }} aria-hidden>
                <FW.Sigil win={w} size={24} />
              </span>
              <span className="label">{name(w)}</span>
              <span className="small">{off[w].last + off[w].missed} of {d}</span>
            </li>
          ))}
        </ol>
      </section>

      <section aria-labelledby="t-deeds">
        <h2 id="t-deeds" className="heading">Deeds</h2>
        <p className="small note">What each win was made of, last {d} days.</p>
        <ul className="deed-wins">
          {WINS.map((w) => {
            const top = Object.entries(deeds[w])
              .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
              .slice(0, TOP_DEEDS);
            return (
              <li key={w}>
                <span className="spark-mark" style={{ color: `var(--win-${w})` }} aria-hidden>
                  <FW.Sigil win={w} size={24} />
                </span>
                <span className="label">{name(w)}</span>
                {top.length ? (
                  <ul className="deeds">
                    {top.map(([deed, n]) => (
                      <li key={deed} className="small">
                        <span>{deed}</span> <span>{n}</span>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <span className="small deeds">None logged</span>
                )}
              </li>
            );
          })}
        </ul>
      </section>
    </div>
  );
}
