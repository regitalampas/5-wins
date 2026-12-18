# 5-wins — design

Date: 2026-12-19 · Owner: Regi · Status: draft for approval

## Intent

A private, lean habit tracker for one person on one iPhone. Every day Regi logs five wins — physical, mental, spiritual, financial, heart — and builds a streak of **Gold days** (all five done). A slow XP climb through Greek ranks keeps it going over months, and trends show where the days are slipping.

Why it matters: the five wins are the daily minimum Regi considers essential. The app should make keeping them feel like an ascent and make skipping visible without nagging.

## Goals

- Log a win in two taps from the home screen (slab → deed).
- A strict streak of Gold days with Regi's one-skip buffer rule (below).
- XP and ranks that reward every win and make a year of consistency visible.
- Trends that answer: how consistent am I, where do I dip, what am I missing, what do I put off last.
- Works offline, installed on the iPhone home screen, data never leaves the phone.

## Non-goals

- Multiple users, accounts, social features, leaderboards.
- Sync between devices. (The app will open in a laptop browser, but that is a separate, unsynced log.)
- Push notifications or reminders. (If wanted later, an iOS Shortcuts automation can open the app at a set time.)
- Home-screen widgets.
- A native App Store app.

## Anti-goals (would make it a failure even if it works)

- Nagging: streak warnings, guilt copy, pep talk, quotes, exclamation marks.
- Noise: confetti, pop-ups, badges outside the rank emblems.
- Anything that lets a day look Gold without five wins.
- Losing history silently (e.g. deleting the home-screen icon with no backup path).

## Constraints

- **All UI follows the design system** copied into `/design-system` (source: the 5-wins design system artifact, `project/README.md` as its rules). One amendment below (rank emblems).
- iPhone, Safari "Add to Home Screen" web app. Free hosting on GitHub Pages from `regitalampas/5-wins` (repo must be public on a free plan; only code is public, never data).
- React 18, as the design system bundle (`window.FiveWins`) requires.

## Approaches considered

| | Approach | Trade-off |
|---|---|---|
| **A (chosen)** | Home-screen web app (PWA) on GitHub Pages, data in on-device storage, export/import backup | Free, private, offline, reuses the design system's React components directly. No widgets; deleting the icon deletes data, so backups matter. |
| B | Native iPhone app | Widgets and notifications, but free signing expires every 7 days (or $99/yr), and every component must be rebuilt. |
| C | Web app + sync server | Phone and laptop share data, but needs an account, a hosted DB, more failure points, and data leaves the phone. Not needed for phone-only use. |

Regi picked A.

## Decided by Regi

### The five wins
Fixed: physical, mental, spiritual, financial, heart (the design system's `WinId`s, colors and sigils). The deeds under each are Regi's own and editable; the design-system examples are placeholders only.

### Streak (Gold days only)
A day is **Gold** when all five wins are logged. Any other day — including four wins — is a **skip**.

1. Each Gold day adds 1 to the streak.
2. One skip puts the streak **on the line**; it does not break.
3. The next Gold day **restores** it with no gain.
4. Two skips in a row reset the streak to 0.
5. After using the buffer, it **recharges** only after 3 Gold days in a row. A skip before then counts as the second skip → streak to 0.

Worked examples:
- Mon Gold 10 · Tue skip 10 (on the line) · Wed Gold 10 (restored, recharge 1/3) · Thu Gold 11 (2/3) · Fri Gold 12 (3/3, buffer back) · Sat skip 12 (on the line) · Sun skip → 0.
- Mon Gold 10 · Tue skip 10 (on the line) · Wed Gold 10 (restored, 1/3) · Thu skip → 0 (buffer not recharged, counts as the second skip).
- A day with no entries at all is a skip. A double skip resets to 0 and the next streak starts with a fresh buffer.

### Gamification: XP, ranks, prestige (Greek ascent)
- XP rewards every win; the streak is the hard number. A Gold day earns a bonus, multiplied by streak length.
- 10 ranks × divisions I–III = 30 levels. Ranks (names are placeholders Regi may edit): Mortal, Initiate, Hoplite, Champion, Hero, Legend, Demigod, Titan, Ascendant, Olympian.
- Each rank has an emblem drawn in the sigils' black-figure style (solid silhouette, cut-out details, 48px grid).
- After Olympian III: **prestige** — back to Mortal I, keep a permanent laurel leaf per prestige shown beside the rank.
- Rank-up moment: one quiet beat — the new emblem is cut in and the figure gains a small detail. No pop-up, no confetti.
- A **Hall** in history shows every emblem earned.

### Trends
History has four tabs: **Month**, **Pillars** (from the design system), **Trends**, **Hall**. Trends shows:
1. Consistency: weekly completion rate per win over the last 12 weeks, plus Gold-day rate.
2. Dips by weekday: which weekdays miss Gold most.
3. Put off last: per win, how often it was the last done or not done.
4. Up to three plain-sentence insights, picking the strongest patterns. Facts only, no praise or pep talk.
5. Deed variety: which deeds make up each win (needs deeds saved; see Data).

### Fixing past days
Regi logs honestly and should not lose a streak to a forgotten tap. Any past day can be edited: tapping a day in Month opens that day with the dock and deed sheet, where wins can be logged or undone. Streak and XP recompute from the log. Past days get entries with the time the edit was made in `at` plus `"edited": true`, so the record is honest about when it was written.

### Platform
iPhone home-screen web app (approach A). The `regitalampas/5-wins` repo is public on GitHub's free plan; only code is published, never the log.

## My calls (Regi can override)

- **Day boundary is 3:00am**, adjustable in settings: a 12:30am win counts for the day before.
- **The restoring Gold day counts as day 1 of the 3-day recharge.**
- An unfinished *today* never affects the streak until the day ends.
- **XP numbers:** 10 XP per win; Gold-day bonus 20 XP × streak multiplier (1.0 + 0.05 per streak day, capped at 2.0). Division thresholds rise gently so a division takes ~1–2 weeks and Olympian III takes ~a year of mostly-Gold days. Tune in the plan.
- **XP and streak are always recomputed from the full day log** (never stored as running totals), so edits and imports stay consistent.
- **Streak display on Today:** number beside the day mark; dimmed/cracked when on the line; three small pips while the buffer recharges. No text warnings.
- **Today layout:** top bar = date, streak, day mark (opens history); beneath it a thin XP bar with rank name and emblem; then the stair (Ascent) and the dock. The stair stays the one loud thing.
- **Design-system amendment:** README gains a rule allowing rank emblems (black-figure style, Hall and the XP bar only) as the sole exception to "no badges", and a rule for streak/XP display. Recorded in `/design-system/README.md`.
- **Deeds editor:** a small settings screen to edit up to five deeds per win (DeedSheet's limit). "Something else" one-offs are saved on the day but not added to the list.
- **Backup:** settings has Export (saves a JSON file via the iOS share sheet → Files) and Import (replaces the log after a confirm). The app asks the browser for persistent storage.
- **Storage:** IndexedDB on the device.
- **Laptop:** the same URL works in a desktop browser with a centered phone-width layout; its data is separate.

## Data

A day is keyed by its local date (after the 3am shift) and stores wins in the order done:

```json
{ "2026-12-19": [ {"win": "mental", "deed": "Read", "at": "2026-12-19T07:40:00"},
                  {"win": "physical", "deed": "Run", "at": "2026-12-19T12:05:00"} ] }
```

`order = day.map(e => e.win)` feeds the design system components unchanged. Undo removes that win's entry. Settings (deeds per win, day-boundary hour, rank names) live alongside the log and are included in the export.

## Setup tasks from the design-system handoff

- Copy the design system's tokens, fonts, components (bundle.js, bundle.css, index.d.ts, lib/) and sigils into `/design-system`. Generate `tokens.css` from `tokens.json` if absent.
- Build from the `Today` component; tapping the day mark opens history (Month, Pillars, then Trends and Hall).
- Add to `CLAUDE.md`: all UI follows `/design-system/README.md`.

## Left to the builder

- Build tooling (e.g. Vite) and how the `window.FiveWins` bundle is loaded alongside app code.
- Exact XP threshold curve within the targets above.
- Drawing the 10 rank emblems and the laurel in the sigil style.
- Chart drawing for Trends, following the design system's color rules (a `win-*` color only for its win, list in fixed order).
- Service worker / manifest details for offline and home-screen install.
- Deploy workflow to GitHub Pages.
