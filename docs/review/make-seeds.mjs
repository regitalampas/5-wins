// Makes two sample backups for a reviewer, each ending yesterday, with today left empty.
//   node docs/review/make-seeds.mjs
// Writes docs/review/seed-3-weeks.json and docs/review/seed-veteran.json.
// Import one from Settings → Import backup. Import REPLACES the log on that browser.
import { writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const WINS = ['physical', 'mental', 'spiritual', 'financial', 'heart'];
const DEEDS = {
  physical: ['Lift', 'Run', 'Boxing', '10k steps'],
  mental: ['Read', 'Language lesson', 'Take a class'],
  spiritual: ['Pray', 'Journal'],
  financial: ['Build a skill', 'Work on the business', 'Side hustle'],
  heart: ['Call grandma', 'Time with a friend', 'Talk to a stranger', 'Give a compliment'],
};
const settings = { deeds: DEEDS, dayStartHour: 3 };

// Deterministic PRNG so the seeds are the same every run.
function rng(seed) {
  return () => {
    seed |= 0; seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const pad = (n) => String(n).padStart(2, '0');
const key = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;

// The app's "today" starts at 3am local.
function appToday() {
  const now = new Date();
  if (now.getHours() < 3) now.setDate(now.getDate() - 1);
  now.setHours(12, 0, 0, 0);
  return now;
}

/**
 * plan(i, date, r) returns 'gold' | 'skip' | 'empty' for day i (0 = oldest).
 * Skips log 2–4 wins. Financial tends to come last, Read dominates Mental.
 */
function build(days, seed, plan) {
  const r = rng(seed);
  const log = {};
  const today = appToday();
  for (let i = 0; i < days; i++) {
    const d = new Date(today);
    d.setDate(today.getDate() - (days - i));
    const kind = plan(i, d, r);
    if (kind === 'empty') continue;
    let order = [...WINS].sort(() => r() - 0.5);
    // Financial last more often than not.
    if (r() < 0.6) order = [...order.filter((w) => w !== 'financial'), 'financial'];
    if (kind === 'skip') order = order.slice(0, 2 + Math.floor(r() * 3));
    let minutes = 6 * 60 + 30 + Math.floor(r() * 120);
    log[key(d)] = order.map((win) => {
      const list = DEEDS[win];
      const deed = win === 'mental' && r() < 0.85 ? 'Read' : list[Math.floor(r() * list.length)];
      minutes += 40 + Math.floor(r() * 150);
      const at = new Date(d);
      at.setHours(0, minutes, 0, 0);
      const iso = `${key(at)}T${pad(at.getHours())}:${pad(at.getMinutes())}:00`;
      return { win, deed, at: iso };
    });
  }
  return { app: '5-wins', version: 1, exportedAt: new Date().toISOString(), log, settings };
}

// 3 weeks: mostly Gold, a skip two days ago and a restoring Gold day yesterday, so the streak shows recharge pips.
const threeWeeks = build(21, 7, (i) => (i === 19 ? 'skip' : 'gold'));

// Veteran: about 14 months. Shaky first month, then ~85% Gold, Sundays weakest,
// one double-skip reset, a long clean run at the end.
const veteran = build(430, 42, (i, d, r) => {
  if (i < 30) return r() < 0.55 ? 'gold' : r() < 0.5 ? 'skip' : 'empty';
  if (i === 200 || i === 201) return 'empty'; // two skips in a row: streak resets
  if (i > 400) return 'gold';
  if (d.getDay() === 0) return r() < 0.6 ? 'gold' : 'skip';
  return r() < 0.93 ? 'gold' : 'skip';
});

writeFileSync(join(here, 'seed-3-weeks.json'), JSON.stringify(threeWeeks, null, 2));
writeFileSync(join(here, 'seed-veteran.json'), JSON.stringify(veteran, null, 2));
console.log('Wrote seed-3-weeks.json and seed-veteran.json (ending yesterday).');
