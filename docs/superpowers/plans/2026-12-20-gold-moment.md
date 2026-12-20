# The Gold moment and review fixes: Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** On a Gold day the stair pushes in on the top step, which becomes a plinth with the figure about 2× bigger, plus faster queued climbs, a rank-up beat before the pop-up, a rank line in it, day numbers in Month, and six small review fixes.

**Architecture:** The zoom is a transform on an inner `<g>` of the stair's SVG, driven by a pure `goldView.ts` (geometry per progress 0..1) and run from `Ascent`'s existing rAF loop. `Ascent` now fires `onClimbEnd(5)` when the push-in ends instead of when the climb ends, so the existing hold and pop-up logic in `TodayScreen` releases after the zoom. Everything else is small, pure, tested changes in `src/domain` and `src/ui/*.ts`.

**Tech Stack:** Vite + TypeScript, React 18 from the design-system bundle, vitest (`npm test`, TZ=America/New_York), idb-keyval.

**Spec:** `docs/superpowers/specs/2026-12-20-gold-moment-design.md`. Read it with this plan.

## Global Constraints

- Branch `feat/gold-moment`. Commit each task. Implementers never push; only the orchestrator pushes, in Task 13, once the branch has passed its final review. A push to `main` redeploys the app Regi uses daily.
- No change to stored data or the export format (`src/storage/db.ts` `exportJson`/`importJson` untouched). `docs/review/seed-veteran.json` must import and every view must work.
- No edits under `design-system/` except `README.md`. No edits to `bundle.js` / `bundle.css`. Never copy from `assets/Mood`.
- No change to XP maths, level sizes, streak rules or the 3am day boundary.
- Every new motion lands at its end state at once under Reduce Motion.
- A tap always logs at once, including during the push-in.
- Gold, and the zoom, never show with fewer than five wins.
- No praise words, no exclamation marks, sentence case.
- `npm test` passes at the end of every task; `npm run build` passes at the end of every task that touches `src/`.
- Builder's defaults are built as written: plinth 80–90% of width, push-in 1.2s ease-in-out, queued climbs 1.0s with a 150ms gap, past-day push-in with no pop-up, wait only on a new rank or prestige, rank line "Now Initiate I" under the divider, "+N" outline 2px in `ground`.
- Preview: `npm run build && npx vite preview --host --port 4173`, then http://localhost:4173/5-wins/. Screenshots via `playwright-core` with `executablePath` set to the installed Google Chrome, saved to the session scratchpad, never the repo. Test iPhone layout by temporarily overriding `--safe-top: 59px; --safe-bottom: 34px` in `src/ui/app.css` (revert before commit).

## Review Focus

1. **Undo during the push-in.** The stair snaps to the full stair at normal size; `onClimbEnd(5)` never fires for the cancelled push, and no pop-up opens over the full stair. (Task 8: manual check + pure `goldView` test that progress 0 is the identity frame.)
2. **Undo during the rank-up wait, then re-log the fifth win the same day.** The first timer is gone; the pop-up opens once, after the new push-in and wait. (Task 9: `popupStep` tests for undo clearing and for `wait`.)
3. **A Gold day opened at once** (reload, back from History, past Gold day from Month, day boundary to a new empty day). Zoomed in with no push-in on Gold; full stair at normal size on the new day. (Task 8: manual check.)
4. **A log whose first day is today, or in a later month than the one on screen.** `daysToRank` stays null under 7 days; Month marks days before the first log as dots and pillars count only from the first log; with nothing logged the month behaves as now. (Tasks 4 and 6 tests.)
5. **Year boundary.** Today `2027-01-02`, reached `2026-12-30` reads "Reached 30 Dec 2026"; a date in the current year has no year. (Task 5 test.)

---

### Task 1: README overrides and the old-backup guard

**Files:**
- Modify: `design-system/README.md`
- Test: `tests/db.test.ts`

**Interfaces:** none.

- [ ] **Step 1:** Write the spec's "README overrides" into `design-system/README.md`, each in its section: *The figure* (2× in the Gold view, fifth-of-stair rule lifted there), *Motion* (push-in 1.2s after the climb to step 5, stays for the day, steps 1–4 fade, plinth face to the bottom; pop-up waits for the 1200ms emblem cut on a fifth-win rank-up; queued climbs about 1s each, first climb 2.8s), *Motion* Gold pop-up bullet (may carry one rank line when today's wins reached a new rank), *Type* (day numbers under Month day marks centre too), *Light and stars* (the flying XP gain may carry a flat 2px outline in `ground`, not a shadow or blur). Same voice as the README: short, plain, no headings added.
- [ ] **Step 2: Write the failing-or-passing guard test** `test('a backup from before the Gold moment imports and loads')` in `tests/db.test.ts`: read `docs/review/seed-veteran.json` with `fs.readFileSync`, `await importJson(text)` → `toEqual({ ok: true })`, then `await loadState()` → `Object.keys(state.log).length` equals the number of days in the file's `log`. (Follow the file's existing fake-indexeddb setup.)
- [ ] **Step 3:** Run `npm test` → PASS (this is a guard; it must stay green through every later task).
- [ ] **Step 4: Commit** `docs: README overrides for the Gold moment; test old backup import`.

---

### Task 2: The mockup gate

**Files:**
- Create: `docs/superpowers/mockups/gold-zoom.html`

**Interfaces:**
- Produces: the signed-off framing numbers, written at the top of the mockup in a comment and copied into Task 8's constants: `GOLD_ZOOM` (start 2.6), `GOLD_TREAD_Y` (viewBox y the plinth's tread lands on; start 390, about the top of the lower third of 580), `GOLD_GROW` (start 2), and whether the beam glow is narrowed in the Gold view (`GOLD_GLOW_SCALE`, start 1).

- [ ] **Step 1:** Build the mockup the way `figure-ranks.html` is built: load `tokens.css`, `bundle.css`, React and `bundle.js` from `http://localhost:4173/5-wins/…`, and copy its verbatim rig and figure-look code and grain filter. Draw the stair from `src/ui/stair.ts`'s numbers (W, H, T, BASE, STEPS, TOP, LIGHT[5], `starsOn`) in a 360×580 viewBox inside a 390-wide stage whose height matches the Today stair area at 390×844 (measure it from the running app).
- [ ] **Step 2:** Show three still panels, `data-theme="gold"`, at full zoom: Mortal (rank 0), Hero (rank 4), Olympian (rank 9). Apply the zoom as `transform="translate(180 ty) scale(z) translate(-180 -197)"` on an inner `<g>` holding beam, steps and figure; steps 1–4 at opacity 0; the top riser's height lengthened so its bottom meets viewBox y 580; figure drawn at the rest pose on step 5 with its projection scaled `GOLD_GROW`× about the lower foot; grain `baseFrequency` = 1.1 × z.
- [ ] **Step 3:** Add a fourth panel that plays the push-in on a button: 1.2s, the cubic ease-in-out from Task 8, lower steps fading and the face lengthening on the same curve, beam breathing throughout. Add sliders for zoom, tread y, grow and glow scale so Regi can tune live.
- [ ] **Step 4:** Screenshot the three stills and a mid-push frame (progress 0.5) at 390 wide; save to the scratchpad.
- [ ] **Step 5: Commit** `docs: gold-zoom mockup`.
- [ ] **Step 6:** Regi asked (2026-12-20) for an autonomous end-to-end run, so there is no stop here. Look at the screenshots, tune the numbers until they meet the spec's framing (plinth 80–90% of width, figure about a quarter of the stair area's height, gold ground visible beside the glow, tread at about the top of the lower third), record the final numbers in the mockup's top comment, and commit. The screenshots go into the final hand-off for Regi to check.

---

### Task 3: Copy fixes (pop-up plural, "came last" insight)

**Files:**
- Modify: `src/ui/popup.ts`, `src/ui/GoldPopup.tsx:53`, `src/domain/trends.ts:109`
- Test: `tests/popup.test.ts`, `tests/trends.test.ts:78`

**Interfaces:**
- Produces: `goldStreakLabel(n: number): string` in `src/ui/popup.ts`.

- [ ] **Step 1: Write the failing tests.**
```ts
test('goldStreakLabel', () => {
  expect(goldStreakLabel(1)).toBe('Gold day in a row');
  expect(goldStreakLabel(2)).toBe('Gold days in a row');
  expect(goldStreakLabel(0)).toBe('Gold days in a row');
});
```
and in `tests/trends.test.ts:78` change the expectation to `'Spiritual came last or went undone on 18 of your last 30 days.'`
- [ ] **Step 2:** `npm test` → both FAIL.
- [ ] **Step 3:** Add `goldStreakLabel`; use it in `GoldPopup` for the heading text. Change the sentence in `trends.ts` to `` `${cap(last.value)} came last or went undone on ${n} of your last ${d} days.` `` Count and threshold unchanged.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** `fix: pop-up plural and came-last-or-undone wording`.

---

### Task 4: Rank estimates average over the days you've had

**Files:**
- Modify: `src/domain/progress.ts:31-47`
- Test: `tests/progress.test.ts`

**Interfaces:** `daysToRank` signature unchanged.

- [ ] **Step 1: Write the failing tests** in `describe('daysToRank')`:
  - `'averages over the days since the first log when fewer than 14'`: a log of 7 consecutive days ending today, 3 wins (30 XP) each, at total XP far from the target → result equals `Math.ceil(remaining / 30)` (today it would be `/15`).
  - `'still averages over 14 days with a longer log'`: 20 days logged, only the last 7 with 30 XP → avg 15.
  - `'null under 7 days of history'`: first log today → `null` (Review Focus 4).
- [ ] **Step 2:** `npm test` → the first FAILS.
- [ ] **Step 3:** In `daysToRank`, `const window = Math.min(14, daysBetween(first, today).length)`; sum the last `window` days and divide by `window`. Under-7 and zero-pace rules stay.
- [ ] **Step 4:** `npm test` → PASS.
- [ ] **Step 5: Commit** `fix: rank estimate averages over the days since the first log`.

---

### Task 5: Years on Hall dates

**Files:**
- Modify: `src/domain/progress.ts:99-103`, `src/ui/hall.ts`, `src/ui/HallView.tsx:42,108`
- Test: `tests/progress.test.ts`, `tests/hall.test.ts`

**Interfaces:**
- Produces: `shortDay(key: DayKey, today?: DayKey): string` (year appended when `today` is given and its year differs), `rankCaption({ level, rank, reached, days, today: DayKey })`, `monthShort(month: string | null, today: DayKey): string`.

- [ ] **Step 1: Write the failing tests.**
```ts
expect(shortDay('2025-11-19', '2026-12-20')).toBe('19 Nov 2025');
expect(shortDay('2026-11-19', '2026-12-20')).toBe('19 Nov');
expect(shortDay('2026-11-19')).toBe('19 Nov');
expect(rankCaption({ level: lv(2, 1), rank: 1, reached: '2026-12-30', days: 0, today: '2027-01-02' })).toBe('Reached 30 Dec 2026');
expect(rankCaption({ level: lv(2, 1), rank: 0, reached: '2025-12-01', days: 0, today: '2026-12-20' })).toBe('Day one, 1 Dec 2025');
expect(monthShort('2025-11', '2026-12-20')).toBe('Nov 2025');
expect(monthShort('2026-03', '2026-12-20')).toBe('Mar');
expect(monthShort(null, '2026-12-20')).toBe('None');
```
Add `today` to the existing `rankCaption` and `monthShort` calls in `tests/hall.test.ts`, with a `today` in the same year as their dates so their expectations hold.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement; pass `today` from `HallView`.
- [ ] **Step 4:** `npm test` and `npm run build` → PASS.
- [ ] **Step 5: Commit** `fix: Hall dates and best month show the year when it isn't this year`.

---

### Task 6: Month before the first log

**Files:**
- Modify: `src/ui/monthView.ts`, `src/ui/Month.tsx`, `src/ui/HistoryScreen.tsx:119-131`
- Test: `tests/monthView.test.ts`

**Interfaces:**
- Produces: `daysBeforeFirst(log: Log, m: MonthKey, today: DayKey): number` (days of `m` before the first logged day; 0 when nothing is logged or the first log is before `m`). `monthCounts` keeps its signature; its `days` now counts from the first logged day. `Month` gains prop `before: number`.

- [ ] **Step 1: Write the failing tests.**
  - `daysBeforeFirst`: first log `2026-12-10`, month `2026-12`, today `2026-12-20` → `9`; month `2027-01` → `0`; empty log → `0`.
  - `monthCounts`: same log (wins on the 10th and 11th only) → `days` is `11` (10th–20th), not `20`; empty log → `days` `20` as now.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement both. In `Month.tsx`, a day `d <= p.before` renders `<FW.DayMark order={[]} future />` but stays an enabled button with the same `aria-label` and `onDay`. Pass `before={daysBeforeFirst(log, shown, today)}` from `HistoryScreen`.
- [ ] **Step 4:** `npm test` and `npm run build` → PASS.
- [ ] **Step 5: Commit** `fix: Month shows days before the first log as dots and counts pillars from it`.

---

### Task 7: Faster queued climbs

**Files:**
- Modify: `src/ui/climb.ts`
- Test: `tests/climb.test.ts`

**Interfaces:**
- Produces: `QUEUE_GAP_MS = 150`, `QUEUED_CLIMB_MS = 1000`. `ClimbState.active` becomes `{ step: number; startedAt: number; ms: number }`. `climbFrame` still returns `{ step, t }` with `t` in rig seconds 0..`CLIMB_SECONDS`: `t = min(CLIMB_SECONDS, (now - startedAt) / ms * CLIMB_SECONDS)`.

- [ ] **Step 1: Write the failing tests** (update the existing `'climb queue'` test to the new numbers):
  - A climb from rest has `ms === CLIMB_SECONDS * 1000` and ends at `D`.
  - The next queued climb starts at `D + 150`, has `ms === 1000`, ends at `D + 150 + 1000`; `climbFrame` at its midpoint gives `t === CLIMB_SECONDS / 2`.
  - `'five quick taps reach step 5 in about 7.4s'`: targets 1..5 set at 0,100,200,300,400 → `ended` includes 5 at `D + 4 * 1150` and not 1ms before.
  - `'a climb in progress keeps its speed'`: raising the target mid-climb doesn't change `active.ms`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement: `climbTarget` from rest uses full length; `climbTick` chains with `startedAt + ms + QUEUE_GAP_MS` and `ms: QUEUED_CLIMB_MS`.
- [ ] **Step 4:** `npm test` and `npm run build` → PASS.
- [ ] **Step 5: Commit** `feat: queued climbs play in about 1s with a 150ms gap`.

---

### Task 8: The Gold view in Ascent

**Files:**
- Create: `src/ui/goldView.ts`
- Modify: `src/ui/Ascent.tsx`, `src/ui/figure/Figure.tsx` (export `GRAIN_FREQ = 1.1`), `src/ui/ported.css` or `src/ui/app.css` (clip only if needed)
- Test: `tests/goldView.test.ts`

**Interfaces:**
- Consumes: Task 2's numbers; `STEPS`, `CX` from `stair.ts`.
- Produces:
  - `GOLD_PUSH_MS = 1200`, `GOLD_ZOOM`, `GOLD_TREAD_Y`, `GOLD_GROW`, `GOLD_GLOW_SCALE` (signed-off values).
  - `easeInOut(t: number): number` — cubic: `t < .5 ? 4t³ : 1 - (-2t + 2)³ / 2`, clamped to 0..1.
  - `goldFrame(k: number): { transform: string; zoom: number; grow: number; lower: number; faceH: number }` for eased progress `k` in 0..1. With `y5 = STEPS[4].y`: `zoom = 1 + (GOLD_ZOOM - 1)k`; `ty = y5 + (GOLD_TREAD_Y - y5)k`; `transform = translate(CX ty) scale(zoom) translate(-CX -y5)`; `grow = 1 + (GOLD_GROW - 1)k`; `lower = 1 - k` (opacity of steps 1–4); `faceH = h5 + (full - h5)k` where `full = (580 - GOLD_TREAD_Y) / GOLD_ZOOM` and `h5 = STEPS[4].h`.
  - `Ascent` contract change: **`onClimbEnd(5)` fires when the push-in ends** (at once under Reduce Motion), never for a push-in cancelled by a lower count. Steps 1–4 unchanged.

- [ ] **Step 1: Write the failing tests** in `tests/goldView.test.ts`:
  - `goldFrame(0)` → `zoom 1, grow 1, lower 1, faceH STEPS[4].h`, and its transform maps (CX, y5) to itself (Review Focus 1: progress 0 is the plain stair).
  - `goldFrame(1)` → `zoom GOLD_ZOOM, grow GOLD_GROW, lower 0`; the face bottom `y5 + faceH` maps to viewBox y 580 (within 0.01).
  - The plinth's width at full zoom, `STEPS[4].w * GOLD_ZOOM`, is between 0.8 and 0.9 of 360.
  - `easeInOut(0) === 0`, `easeInOut(1) === 1`, `easeInOut(0.5) === 0.5`, monotonic over 11 samples.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement `goldView.ts`.
- [ ] **Step 4:** Wire it into `Ascent`:
  - Wrap slab, steps and climber in `<g className="fw-zoom" transform={…}>`; wrap steps 1–4 in a `<g opacity={lower}>`; draw the top step's riser, rise and shade rects with `height={faceH}` and its stars from `starsOn({ ...STEPS[4], h: faceH }, 4)`. Write transform, opacity, heights and the star group per frame through refs during the push (no React re-render per frame); React renders the settled state.
  - Gold state in a ref: `null` (k 0), `{ from: number }` (pushing), `'in'` (k 1). On mount with `n === 5` → `'in'`. When `climbTick` ends step 5 → `{ from: now }`, keep the rAF loop running until `GOLD_PUSH_MS` elapses, then `'in'` and fire `onClimbEnd(5)`. Under Reduce Motion → `'in'` and fire at once. When `n` drops below 5 → `null` at once, cancel.
  - Figure: in `draw`, scale the projection by `grow` about the lower projected foot (`max y` of the last points of `p.legR` and `p.legL`), and pass `w * grow` to `drawFigure`.
  - Grain: give `Ascent` its own copy of the grain filter (id `gid + 'g'`), used by the climber, with `baseFrequency = GRAIN_FREQ * zoom` set per frame, so the speckle stays its current on-screen size.
  - Beam glow: multiply the glow rect's width (about CX) by `1 + (GOLD_GLOW_SCALE - 1)k` only if Task 2 set it below 1.
  - The zoomed stair must not draw over the status bar or the dock; clip to the SVG box in the Gold view if it does.
- [ ] **Step 5:** `npm test` and `npm run build` → PASS.
- [ ] **Step 6: Verify in the preview** (scratchpad screenshots, 390×844 and 375×667, iPhone safe areas on): five quick taps → push-in starts after the climb to 5, figure ends about a quarter of the stair area; reload → zoomed at once; undo during and after the push-in → full stair at once; Reduce Motion emulated → zoomed at once; History → past Gold day opens zoomed; edit a past day to Gold → push-in after its climb; grain looks the same size as on step 1. Revert the safe-area override.
- [ ] **Step 7: Commit** `feat: the Gold view pushes in on the top step`.

---

### Task 9: The Gold sequence (rank-up beat before the pop-up)

**Files:**
- Modify: `src/ui/popup.ts`, `src/ui/shown.ts`, `src/ui/TodayScreen.tsx`
- Test: `tests/popup.test.ts`, `tests/shown.test.ts`

**Interfaces:**
- Consumes: Task 8's `onClimbEnd(5)`-after-push-in contract.
- Produces:
  - `POPUP_RANK_WAIT_MS = 1200` in `popup.ts`.
  - `PopupEvent` `climbEnd` gains `rankUp: boolean`. `popupStep` returns `{ pending: boolean; open: boolean; wait: number }`; `wait` is `POPUP_RANK_WAIT_MS` when it opens and `rankUp`, else 0.
  - `releasesRankUp(s: Shown, step: number): boolean` in `shown.ts`: true when this climb end releases a hold (`holdUntilStep !== null && step >= holdUntilStep`) and `target` differs from `level` in `rank` or `prestige` (a division-up alone is false).

- [ ] **Step 1: Write the failing tests.**
  - `popupStep(true, { type: 'climbEnd', step: 5, due: true, rankUp: true })` → `{ pending: false, open: true, wait: 1200 }`; with `rankUp: false` → `wait: 0`; with `due: false` → `open: false, wait: 0`. Update existing `popupStep` expectations to include `wait: 0`.
  - Review Focus 2: `log` (countBefore 4) → `undo` → `pending false`; `log` again → `pending true`; the next `climbEnd` 5 opens once.
  - `releasesRankUp`: hold at 5 with Mortal III → Initiate I: true at step 5, false at step 4; Mortal I → Mortal II: false; Olympian III → prestige 1 Mortal I: true; no hold: false.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement the pure parts.
- [ ] **Step 4:** In `TodayScreen`: keep the latest `shown` in a ref; in `climbEnd(step)` compute `rankUp = releasesRankUp(shownRef.current, step)` before `setShown`, and pass it in the event. In `popupEvent`, when `r.open && r.wait`, start a timer (ref) that after `r.wait` opens the pop-up only if `popupDue()` still holds, then calls `onGoldShown`; `onGoldShown` is called only when the pop-up actually opens, so a cancelled wait leaves it due for the mount rule. Clear the timer on `undo`, on unmount, and when `props.today` or `props.dayKey` changes.
- [ ] **Step 5:** `npm test` and `npm run build` → PASS.
- [ ] **Step 6: Verify in the preview** with a log one win short of a rank (edit a seed copy in the scratchpad, import it): the fifth tap → climb → push-in → bar resets, emblem cuts, the big figure takes the new look → 1.2s later the pop-up. Undo during the wait → no pop-up, full stair; leave Today during the wait and return → pop-up opens on mount.
- [ ] **Step 7: Commit** `feat: on a fifth-win rank-up the pop-up waits for the new look`.

---

### Task 10: Rank line in the Gold pop-up

**Files:**
- Modify: `src/domain/progress.ts`, `src/ui/popup.ts`, `src/ui/GoldPopup.tsx`, `src/ui/TodayScreen.tsx`, `src/ui/app.css`
- Test: `tests/progress.test.ts`, `tests/popup.test.ts`

**Interfaces:**
- Produces: `rankReachedToday(log: Log, today: DayKey): Level | null` in `progress.ts` (level from `totalXp` minus today's `xpByDay` entry vs level now; returns the level now when `rank` or `prestige` differ, else null). `rankLineText(level: Level): string` in `popup.ts` → `` `Now ${rankLabel(level)}` ``. `GoldPopup` prop `reached: Level | null`.

- [ ] **Step 1: Write the failing tests.**
  - `rankReachedToday`: a log whose total crosses into Initiate only with today's XP → level with `rank 1`; a log already Initiate before today → `null`; a log crossing only Mortal I → II today → `null`; crossing Olympian III → prestige 1 today → level with `prestige 1, rank 0`; empty today → `null`.
  - `rankLineText(levelFromXp(<start of Initiate I>))` → `'Now Initiate I'`.
- [ ] **Step 2:** `npm test` → FAIL.
- [ ] **Step 3:** Implement. In `GoldPopup`, when `reached`, render after `<hr className="gp-rule" />` and before `.gp-proj`: a row with the same class/layout as `.gp-proj` holding `<Emblem rank={reached.rank} size={32} />` and `<p className="body">{rankLineText(reached)}</p>`. `TodayScreen` passes `reached={rankReachedToday(log, today)}` (memoised), so a same-day reopen still shows it.
- [ ] **Step 4:** `npm test` and `npm run build` → PASS.
- [ ] **Step 5:** Screenshot the pop-up with and without the rank line at 390×844 and 375×667.
- [ ] **Step 6: Commit** `feat: the Gold pop-up names a rank reached today`.

---

### Task 11: The "+N" outline

**Files:**
- Modify: `src/ui/app.css:167-180`

**Interfaces:** none.

- [ ] **Step 1:** On `.xp-gain` add `-webkit-text-stroke: 4px var(--ground); paint-order: stroke fill;` (a 2px outline outside the glyph, flat, no blur, following each theme's `ground`).
- [ ] **Step 2:** In the preview, pause a fifth-win flight at mid-path over the stair on Gold (Web Animations `pause()` from the playwright script) and screenshot at 390×844 in both themes. Sample the outline and the stair pixels behind it; the outline against the stair must be ≥ 3:1. If WebKit-specific rendering is in doubt, also check in Safari's responsive mode.
- [ ] **Step 3:** `npm run build` → PASS.
- [ ] **Step 4: Commit** `fix: the flying XP gain carries a ground-colour outline`.

---

### Task 12: Day numbers in Month

**Files:**
- Modify: `src/ui/Month.tsx`, `src/ui/app.css:254-259` (and the `.fw-day` rules it needs)

**Interfaces:** Consumes Task 6's `before` prop.

- [ ] **Step 1:** Under each `DayMark` in `Month.tsx`, add `<span className="small fw-daynum" aria-hidden="true">{d}</span>`; the button lays out as a centred column. CSS: `.fw-daynum { color: var(--ink-muted); font-variant-numeric: tabular-nums; text-align: center; }`, `.fw-day.is-today .fw-daynum { color: var(--ink); font-weight: 600; }`. Future and before-first-log days show their number, muted. `aria-label` unchanged. Keep the today underline below the number.
- [ ] **Step 2:** Re-measure the Month tab's fixed height with numbers in and replace `682px` in `--ph` (and its comment) with the new figure, so the tab fits 390×844 unscrolled with safe areas 59/34; 375×667 may scroll.
- [ ] **Step 3:** `npm run build` → PASS. Screenshot Month at 390×844 and 375×667 for a first month (seed-3-weeks) and a full month (seed-veteran); confirm no scroll at 390×844 with `document.scrollingElement` and the History scroller's `scrollHeight <= clientHeight`.
- [ ] **Step 4: Commit** `feat: day numbers under Month day marks`.

---

### Task 13: Branch check and hand-off

**Files:** none (screenshots in the scratchpad only).

- [ ] **Step 1:** `npm test` and `npm run build` → PASS. Import `docs/review/seed-veteran.json` in the preview and open Today, Hall, Month, Trends and Settings without errors in the console.
- [ ] **Step 2:** Take the spec's full Checks screenshot list at 390×844 and 375×667 with safe areas on, plus Reduce Motion (zoomed at once, no fast climbs).
- [ ] **Step 3:** Final whole-branch review (superpowers:requesting-code-review), fix what it confirms, commit.
- [ ] **Step 4:** Regi cleared the push on 2026-12-20. Fast-forward `main` to `feat/gold-moment`, push `main` and the branch, and watch the Pages workflow until it succeeds (`gh run watch`). If it fails with "no artifact", push a fresh commit rather than re-running it. Confirm the live URL serves the new build.
- [ ] **Step 5:** Give Regi a per-screen summary with screenshots, and the builder's defaults to check on the phone first: framing, push-in timing, queued-climb gap, past-day zoom, rank-line wording, the "+N" outline. Then wait for their comments.
