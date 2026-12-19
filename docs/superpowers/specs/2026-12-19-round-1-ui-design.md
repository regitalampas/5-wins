# 5 wins: round 1 UI, design

Date: 2026-12-19 · Owner: Regi · Status: draft for approval

Source: `docs/superpowers/specs/2026-12-19-ui-iteration-notes.md` (Regi's 14 comments and every locked decision). Each section below names its working mockup in `docs/superpowers/mockups/`. The mockups are the reference for exact shapes, paths, numbers and timing; where this doc and a mockup disagree, this doc wins, and the notes win over both. The mockups load the real bundle from the preview server, so run `npm run build && npx vite preview --host --port 4173` before opening them.

Items marked **(builder's default)** are calls made during the brainstorm, not by Regi. Build them as written; they are the first things to revisit if Regi disagrees on the phone.

## Intent and the why

Regi used the built app on his iPhone for the first time and left 14 comments. Their common thread: the app works, but its game layer doesn't land. The climb looks clunky, XP gain is invisible (one win moves the bar about 1.5px), the figure never changes as you improve, the Gold moment passes without acknowledging the streak, the Hall is bare, and History and Settings have layout friction (no year, text buttons, misaligned tabs, a half-empty Month tab, too much scrolling in Settings).

Round 1 makes progress visible and felt: a real climb, a figure that grows with your rank, a beam that's alive, wins that carry their colour, XP you can watch go up, a Gold pop-up that shows the streak, and a Hall that reads like a game profile. All of it stays lean. Regi will ask for bolder later if he wants it. The one exception is the per-rank figure, where he asked for bolder this time.

## Goals

- Every round 1 comment (1 to 14) built as locked in the notes.
- The game layer reads at a glance on the phone: you see XP go up, you see where you stand, you see the figure change as you rank up.
- `npm test` keeps passing, with new tests for the new logic.
- Every screen checked at 390×844 and 375×667.
- Two of the known open items close: Settings save failures get shown, and unsaved Settings edits aren't lost on Back (saving as you type fixes both). A third, long custom rank names hiding the division numeral, closes because rank names are locked.

## Non-goals

- No change to XP maths, level sizes, streak rules or the day boundary. Regi: "a year to Olympian is appropriate."
- No choosing avatars. The figure always wears the current rank's look.
- No new stored data for the game layer. Rank dates and records are worked out from the log, the same way XP is. The one exception is a small marker for "Gold pop-up shown today" (see Gold pop-up).
- No edits to `design-system/components/bundle.js` or `bundle.css`.
- Not fixing the other known open items unless they fall out naturally: the day-start hint, the Android maskable icon.

## Anti-goals

- Pep talk or praise words anywhere, including the Gold pop-up. No exclamation marks.
- A win colour used for anything but its win; gold used for anything but a Gold day.
- Motion that blocks logging. A tap always logs at once; animation catches up.
- Grain that swims: the figure's texture must move with the figure.
- Breaking Reduce Motion: every new motion lands at its end state at once when it's on.

## Constraints

- All UI follows `design-system/README.md`, with the round 1 overrides listed under "README overrides". Update the README before building (handoff step 4).
- Stack unchanged: Vite + TypeScript, React 18 from the bundle (`react` aliased to `src/react.ts`), IndexedDB via idb-keyval.
- `Sigil`, `DayMark`, `Pillars`, `Button` and `Field` keep coming from `window.FiveWins`.
- Never copy anything from `assets/Mood`.
- Old backups must still import, including ones that carry `rankNames`.

## Approaches (build approach)

The figure, climb, beam, dock slabs, deed sheet and month grid are all drawn by the vendored bundle. Three ways were weighed:

| | Approach | Trade-off |
|---|---|---|
| A | Edit the vendored `bundle.js` | Fewest moving parts, but untyped and untested, and a re-export of the bundle overwrites it. |
| B | Layer on top of the untouched bundle, as the mockups do (`figure={false}`, injected SVG, CSS overrides of `.fw-*`) | No port, but it breaks quietly on any bundle change and spreads one component across two places. |
| **C (chosen by Regi)** | Port `Ascent`, `WinDock`, `DeedSheet` and `Month` into `src/ui/` as typed components, starting from the bundle's code, and build round 1 there with tests | More work up front; the app owns these four from now on, and the bundle no longer shows how they look. The README stays the written guide. |

## The design, by part

### 1. The ported components (approach C)

- New typed components in `src/ui/`: `Ascent`, `WinDock`, `DeedSheet`, `Month`. Start from `bundle.js` (lines ~48–160) and keep their current markup, class names and behaviour unless a section below changes it, so `app.css` and the existing focus handling in `TodayScreen` keep working.
- Their CSS moves from `bundle.css` into `app.css` (or a sibling file) along with them. The bundle's own copies stay unused.
- `src/fivewins.ts` keeps typing the rest of `window.FiveWins`. The four ported names stop being used from the bundle.
- Pure logic goes in plain modules and gets unit tests in `tests/`: the climb rig (pose interpolation, IK, projection), the per-rank figure parameters, the time-to-rank projection, rank-reached dates, records, the month label. Whether to add component render tests (they would need jsdom) is the builder's call.

### 2. Climb (item 1) — mockup `climb-rig.html`

- Port Regi's climb rig unchanged from the mockup: ten key poses (Ready, Drive, Coil, Leap, Catch, Hang, Pull, Press, Leg over, Rise), monotone cubic interpolation, two-bone limb IK, 2.8s per step.
- Project it onto the Ascent's 360×580 viewBox with the mockup's perspective camera, measured to the stair.
- Drawn in the app's look: robe and head, no blade. Limbs are thick round-capped strokes in `ink`. The cloak shape comes from the figure per rank (part 3).
- At rest after n wins the figure stands where the climb ended. At zero wins it stands in the Ready pose in front of step 1.
- The step lights the moment the win is tapped; the figure climbs into the light. Logging never waits on the animation. A second log during a climb queues the next climb.
- Undo: the figure jumps back to its rest spot for the new count, no animation. **(builder's default)**
- Reduce Motion: the figure appears at its end pose at once.
- Replaces the README's "800ms to reach the next step".

### 3. Figure per rank (item 3) — mockup `figure-ranks.html`

- One look per rank, from Regi's "warrior, then god" sheet. Bolder was asked for; don't tone it down.
  - Mortal: plain cape
  - Initiate: V-yoke and diamond
  - Hoplite: strap
  - Champion: strap and spear
  - Hero: fur collar, brooch, split flared cape, spear
  - Legend: spiked crown, layered shoulders, strap
  - Demigod: crown, first feathered hem
  - Titan: halo with three stars, wing-layered cloak
  - Ascendant: pauldrons, full-length cloak, star-ringed halo, big star above
  - Olympian: huge flared cloak, double halo with a crown inside, more stars
- Shapes, cuts and texture as in the mockup's `RANKS` and `TEX`. Same body size at every rank; the cloak and halo grow. Everything in `ink`, with cuts showing the ground behind; no win colours, no gold. Cuts never thinner than 0.9px. No points on the head for Initiate to Hero. The cloak's centre tip ends at the ankles.
- The cloak hangs from the shoulders, halfway between the torso's line and straight down, so it trails in the leap and drapes in the pull-up.
- Worn grain: an `feTurbulence` fractalNoise speckle (baseFrequency 1.1, 2 octaves, alpha `22a − 14.9`, ≈5.5% coverage) cut out of the figure only. It must move with the figure: define the noise in the figure's own coordinates (for example on a group that moves with the figure), not fixed to the screen as in the mockup.
- The figure on Today always wears the current rank's look. The same drawing (Ready pose, back view) is reused in the Hall.
- Rank-up: the new look swaps in when the new emblem cuts in (the existing 1200ms emblem cut in `StatusBar`), at the end of the climb that earned it. No extra effect. **(builder's default)** This closes the spec's "figure gains a small detail" and the known open item about it.

### 4. Beam pulse (item 4) — mockup `beam.html`

- Always on, never stops. Reduce Motion turns it off.
- **Rising bands:** soft-edged bands exactly the beam core's width (98 units, inside the slab group so they widen with the light), 150 tall, vertical gradient 0 → 0.85 → 0 opacity in `#fff` over `--light`. Each rises 560 units from the top step in 3.2s, fades in over the first 20% and out after 60%. Three in flight, evenly staggered.
- **Breath:** the whole beam, 3s per breath, ease-in-out. The glow goes 0.72 → 1 opacity and widens to 1.1×; the core goes 0.93 → 1 and widens to 1.03×.
- Gold: same motion. The bands are near invisible on gold's lighter beam; leave it.

### 5. Dock and deed sheet colours (item 5) — mockup `panels.html`

- **Dock:** an unlit slab stays `coal`, and its symbol takes its win colour. Done slabs are unchanged (win colour fill, symbol in `on-win`).
- **Deed sheet, inverted:** the sheet's background is the win colour. Title, symbol, deeds, field and Undo are `on-win`. Dividers and the field underline are `on-win` at reduced strength. The chosen (or pressed) deed flips to `coal` with win-colour text. Spiritual and Financial sheets come out bright; Regi accepted that.
- On a Gold day the sheet becomes oxblood with gold text.
- Focus inside the sheet: `focus` is `ink` (light) and won't show on bright sheets. Use `on-win` for focus rings inside the sheet, 3px, 3px clear. **(builder's default)**
- Check contrast of reduced-strength `on-win` on all five colours and on gold. Dividers are decoration; the field underline must stay visible (at least 3:1). Raise the strength where it falls short.

### 6. XP gain (item 2) — mockup `xp-gain.html`

- **Rising gain:** after the slab fills, a "+10" in `ink`, Commissioner Flare 22px semibold, lifts ~10 units off the tapped slab, then flies to the end of the bar's current fill, shrinking to ~0.5× and fading as it lands. 300ms delay, 1100ms flight, `cubic-bezier(.45,0,.2,1)`. The fifth win shows one number: 10 plus the Gold bonus (for example "+36" at streak 6), from `dayXp`.
- **Number:** "340 / 535" (XP into the level / level size) under the bar, always shown. Current value in `ink` semibold, " / size" in `ink-muted`, 13px, tabular figures. It counts up over 480ms ease-out as the gain lands, while the bar fills (existing 480ms transition).
- Layout: the emblem spans three rows (name, bar, number). Bar size unchanged (80×4px). Nothing in the rank row crosses the centre axis; only the flying number does.
- Several wins in quick succession: each gain flies on its own; the number counts to the latest total.
- Undo: the number and bar drop back at once, no flight.
- Level-up mid-gain: the gain lands and the bar fills to the end. It holds there until the climb that earned it ends, then resets to the new level with the overflow, together with the rank-up beat (see "Timing after a tap" below). **(builder's default)**

#### Timing after a tap (builder's default)

The saved log changes at the tap, as now. The screen shows three things that run behind it:

- **At the tap:** the step and slab light, the theme turns to gold on the fifth win (1200ms), and the climb starts or queues.
- **On its own clock:** each gain flies 300ms after its own tap and the number counts to the latest total.
- **When the climb that earned it ends:** the rank-up beat (bar resets with the overflow, emblem cut, new figure look, all together), and on the fifth win the Gold pop-up. With queued climbs this can be several seconds after the tap; that's accepted.

So the figure's look, the emblem and the pop-up follow the figure, never get ahead of it. Undo or leaving Today cancels anything still pending and shows the end state at once; a pending pop-up still opens next time Today shows that Gold day, if it hasn't been shown. Reduce Motion: everything lands at the tap.
- Reduce Motion: no flight, no count; number and bar land at once.
- Editing a past day: no flying gain (the bar describes today, not the day on screen); the number and bar update at once. **(builder's default)**
- Screen readers: the flying number is `aria-hidden`; the progressbar keeps `aria-valuenow`; the number gets a label such as "340 of 535 XP".

### 7. Gold pop-up (item 7) — mockup `gold-popup.html`

- **When:** once a day, after the fifth win, once the turn to gold has finished, the gold gain has landed and the figure has reached the top (see "Timing after a tap"). Not again that day after an undo and re-log. Never when editing a past day to Gold.
- To survive a reload, store the day key it was last shown for on the device (one small key next to the log; not exported). **(builder's default)**
- **Look:** a centred panel over a scrim `rgba(16,7,8,.3)`, `space-4` from the screen edges, square corners. The panel carries `data-theme="climb"`: climb `ground-deep` with marble text, inside the gold screen. Enters over 320ms: rises 24px and fades in; the scrim fades in.
- **Content, top to bottom:**
  1. The streak count (after today), Commissioner Flare 600, 104px, in `gold`.
  2. "Gold days in a row" (`heading`).
  3. This week, Sunday to Saturday, as `DayMark`s at 32px with day letters under them (Su M Tu W Th F Sa, `small`, `ink-muted`; today's letter in `ink` semibold). Future days show the empty-day dot.
  4. A `line` divider.
  5. The next rank's emblem (32px) and "Initiate in about 9 days" (`body`), from the time-to-rank projection (part 11).
  6. A full-width `Button` "Close".
- No praise words, no "N Gold days this week", no "at your pace" note.
- Behaviour: `role="dialog"` with a label; focus moves to Close when it opens and back to the stair when it closes; Escape and a scrim tap close it; each day mark has screen-reader text such as "Monday, Gold". Reduce Motion: appears at once.
- The unlabelled streak number at the top right of Today stays as it is.

### 8. History top: year, icons, tabs (items 6, 8, 9) — mockup `history-top.html` (right-hand phone)

- **Year:** always shown, on its own line under the month name: Commissioner 600, 17px, `ink-muted`, `space-1` below the name. It's part of the ported `Month`'s header. `monthName` stops adding the year (it currently adds it only outside the current year); the year line carries it.
- **Earlier months:** unchanged. ← and → (and swipe) show only when there are wins in an earlier or later month.
- **Back and Settings:** icon buttons, 28px icons in `ink` in a `target-min` button, no underline, `aria-label` "Back" and "Settings". Back is a solid block arrow pointing left (48 grid: `M4 24 21 9V18.5H44V29.5H21V39Z`). Settings is a solid 8-tooth cog with its centre cut out (outer r 21, root r 16.5, hole r 7).
- The month nav uses the same arrow at 20px before the previous month's name, and mirrored after the next month's name.
- Today's "Back" (editing a past day) and Settings' back use the same arrow icon. **(builder's default)**
- **Tabs:** names centred in equal widths (`text-align: center`). Nothing else about the tabs changes.

### 9. Month tab fill (item 10) — mockup `month-fill.html` (left phone)

- History has three tabs: **Hall, Month, Trends**. The Pillars tab goes away.
- The Month tab shows the month grid, then that month's `Pillars` under it, then the ← / → nav. Swipe and arrows move both together.
- Pillar height: fit the space left on a 390×844 screen so Month never scrolls there, keeping the existing clamp idea (the mockup uses 130px). **(builder's default)** At 375×667 it may scroll.
- Scale stays "days so far": in the current month each pillar is out of the days up to today; past months use their full length. No "Out of N days" text.

### 10. Hall as a profile tab (item 11) — mockup `hall.html`

- **Tabs order:** Hall, Month, Trends. Hall is the first tab and opens by default when History opens. **(builder's default)** Coming back from editing a past day returns to the tab you left, as now.
- **1. You now:** the figure in its current rank's look, Ready pose, back view, with texture and grain (150 wide, scale 1.1), centred. Under it the rank emblem (32px) and "Mortal II" (`heading`); laurels beside the name at prestige. The XP bar at full content width (4px tall, `line` track, `ink` fill). Then one row: "340 / 535" on the left (the locked XP number style) and "Initiate about 9 days" on the right (`small`, `ink-muted`).
- **2. Ranks:** a `label` heading "Ranks" in `ink-muted`. All ten looks in two rows of five (Ready pose, same drawing as Today). Earned looks in `ink` with texture and grain; not yet earned are flat `coal` silhouettes with no cuts. Each look is a button; the chosen one gets a 3px `ink` underline, like the tabs. Under the grid, one line for the chosen look: its emblem (32px, `coal` if not earned), its name (`label`), and under the name (`small`, `ink-muted`) one of:
  - "Now, Mortal II" for the current rank
  - "Reached 14 Jan" for an earned rank ("Day one, 1 Dec" for Mortal, the date of the first logged day)
  - "about 6 weeks at your pace" for a future rank (time-to-rank projection, part 11)
  The grid opens on the next rank. Then a `line` divider and one `small` `ink-muted` line: "10 XP a win. A Gold day adds a bonus that grows with your streak."
- **3. Records:** a `label` heading "Records". Three columns, each a big number (Commissioner Flare 600, 40px, tabular) over a `small` `ink-muted` label: longest streak (Gold days in a row, ever), Gold days (all time), best month (short month name with the most Gold days; the latest wins a tie). Records count wins only.
- At prestige: every look counts as earned. "Reached" shows the most recent date that rank was reached, in any cycle, so a rank not yet reached this cycle shows its date from the last one. **(builder's default)**
- Screen readers: each look is a button labelled with its name, plus ", not yet earned" when it isn't; the figures are `aria-hidden`; the bar keeps its progressbar role.
- At 375×667 the Hall scrolls; that's fine.
- Replaces `HallView.tsx`.

### 11. Shared logic: time to a rank, rank dates, records

- **Time to a rank:** XP still needed to reach that rank's division I ÷ average XP a day over the last 14 days (today included, empty days count as 0), rounded up. Shown as "about N days" up to 21 days, "about N weeks" up to 13 weeks, "about N months" beyond. With under 7 days since the first logged day, the You now row and the Gold pop-up say "Keep logging to see your next rank", and future looks get no estimate. With an average of 0, the same text. At Olympian III the next rank is the next prestige's Mortal. **(builder's default:** the 14-day window, empty days as 0, average 0 handling, weeks and months thresholds)
- **Rank reached dates:** the most recent day each rank was reached (first day in its latest cycle), recomputed from the log with the same day-by-day XP as `totalXp`. Lives in `src/domain/`.
- **Records:** longest streak from `streakTimeline`'s highest count; Gold days counted from the log; best month by Gold-day count.
- One function each, used by both the Hall and the Gold pop-up, with unit tests.

### 12. Settings (items 12, 13, 14) — mockup `settings.html`

- **Order:** back arrow, "Settings" (`title`), Deeds, Day starts at, Backup. No Rank names section, no Save button.
- **Deeds in tabs:** a `heading` "Deeds", then five slabs in dock order, 64px tall, `seam` apart, sigils 32px. A closed tab is an unlit dock slab (`coal`, symbol in the win colour). The open tab is a done slab (win colour, symbol in `on-win`), 8px taller (72px) so it runs into the panel below. The panel is the win colour edge to edge: the win's name (`heading`, `on-win`), then five fields with `on-win` text, underlines `on-win` at 35%, placeholder "Add a deed" at 55%, focused underline full `on-win`, inputs 44px tall. Opens on Physical. **(builder's default)** The tabs are a `tablist`, each tab labelled with the win's name. Field labels ("Heart deed 1" to 5) are hidden on screen and kept for screen readers. No "Up to five".
- **Accent colours:** win colours appear in the deeds area only. Nothing else in Settings gains a colour.
- **Saves as you type:** deeds save on change (debounced; the delay is the builder's call), the day start on tap. No "Saved" message. A blank field isn't a deed. If every field of a win is blank when you leave Settings, its last saved deeds come back, so a win always keeps at least one deed. A failed save shows "Could not save your settings." in Settings. **(builder's default:** all of this paragraph except "saves as you type", which is Regi's)
- **Backup:** Export backup and Import backup use the solid `Button`, stacked full width, `space-2` apart. The import confirm ("Replace log" / "Cancel") is unchanged. An import that fails to save shows its error in Settings.
- **Rank names locked:** ranks always use the default names (Mortal to Olympian). Names saved in settings are ignored. Drop `rankNames` from `Settings` and pass fixed names everywhere (`StatusBar`, Trends, Hall); `normalizeSettings` and import keep accepting old data and backups that carry the field. **(builder's default:** dropping it from the type)

## README overrides

Write these into `design-system/README.md` before building (handoff step 4), so the README says what actually gets built:

- **The figure:** may wear armour and gestures by rank (pauldrons, crowns, spear, halo); its look changes with rank; worn grain on the figure only (stair, slabs and ground stay flat); the halo may overlap the beam on the centre axis. "Never larger than a fifth of the stair" still applies to the body; cloak and halo may exceed it at high ranks. **(builder's default** for this last sentence)
- **Motion:** the climb takes 2.8s per step (replaces 800ms). The beam pulse is the one motion that never stops (Reduce Motion turns it off). The XP gain flies to the bar.
- **Pop-ups:** the Gold pop-up is the one pop-up: centred, once a day, no praise words. It is a raised panel (`ground-deep` over a scrim), the one exception to "no lighter surface, no cards".
- **Words:** the XP number ("340 / 535") earns its place.
- **Centre axis:** the flying XP gain may cross it.
- **Symbols:** unlit, a dock slab's symbol is its win colour on `coal` (replaces "stone on coal"). Two icons join the set: the back arrow and the settings cog.
- **Sheets:** the deed sheet and the Settings deed panel take their win colour as background, with `on-win` content.
- **Type:** tab names centre in their tab.
- **Ranks:** names are fixed. Emblems also appear in the rank row's three-row layout, the Gold pop-up and the Hall.
- **History:** Hall, Month (with pillars under the grid), Trends.

## Checks

- `npm test` passes, with new tests for the rig, the projection, rank dates, records and the month label.
- Each changed screen checked at 390×844 and 375×667 with a screenshot: Today at 0, 3 and 5 wins, the deed sheet for every win and on Gold, the Gold pop-up, History (Hall, Month, Trends), Settings (one bright and one dark deed tab).
- Reduce Motion on: no climb, flight, count, pulse or pop-up entrance.
- Keyboard and VoiceOver: the deed sheet, the Gold pop-up, the Hall rank looks, Settings deed tabs.

## Left to the builder

- How the ported components are split into files, and whether to add component render tests.
- The debounce delay for deed saves.
- How the climb queue is held, and how the grain filter follows the figure.
- The pillar clamp formula.
- Exact contrast fixes for reduced-strength `on-win`, within "visible and lean".
- Refining the robe shape (the notes call it a first pass).
