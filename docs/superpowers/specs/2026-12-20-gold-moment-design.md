# 5 wins: the Gold moment and review fixes, design

Date: 2026-12-20 · Owner: Regi · Status: draft for approval (builder check done)

Source: an outside review of the live app (Regi pasted it into the session on 2026-12-20) and the conversation that sorted it. Regi kept everything that fixes or strengthens the current app without changing its character. Bigger ideas from the review are deferred (see Non-goals).

Items marked **(builder's default)** are calls made during the brainstorm, not by Regi. Build them as written; they are the first things to revisit if Regi disagrees on the phone.

## Intent and the why

The Gold moment is the reason to open the app every day, and the review found it weakest exactly there:

- Logging five wins in a row means about 16 seconds of queued climbs before Gold.
- On the top step the figure is about 20px tall, so a year of costume upgrades can't be seen on Gold days.
- When the fifth win also ranks you up, the new look swaps in at the same moment the Gold pop-up covers it, and the pop-up never mentions the rank.
- The "+31" Gold gain is dark on dark (about 1.5:1) while it crosses the stair.

Regi's picture for the fix: **on Gold, the camera pushes in on the figure standing on the top step, which reads as a plinth, big and lit, with the beam breathing behind him.** The screen stays that way for the rest of the day. Regi's reference image shows a wide stone plinth with the figure on it at about a quarter of the stair area's height, haloed, against a wide beam with sparks at its edges.

The review also found a handful of plain bugs. They're fixed in the same round because they're small and certain.

## Goals

- Gold reads as an arrival: the figure is big enough that its rank look is the thing you see.
- Five quick taps reach the top in about 7 seconds instead of 16.
- A rank-up earned by the fifth win is visible on the stair before the pop-up opens, and the pop-up names it.
- The group 1 bugs below are fixed.
- `npm test` keeps passing, with new tests for the new logic.
- Each changed screen is checked at 390×844 and 375×667.

## Non-goals

These come from the review and are deferred to a later round:
- an export reminder in Settings
- a streak-rule line in the Hall
- a detail per division on the figure
- notes on wins, a year view, truce days, a 90-day Gold rate, a monthly recap
- dock labels for new users
- changing the History day mark to show today
- choosing an earned look after prestige
- the Trends deed list showing only the top three

Also out of scope:
- **No change to stored data or the export format.** The live log on Regi's phone must keep loading unchanged.
- No change to XP maths, level sizes, streak rules or the day boundary.
- No edits to `design-system/components/bundle.js` or `bundle.css`.

## Anti-goals

- **Motion that blocks logging.** A tap always logs at once, including during the push-in.
- **Pep talk or praise words**, including the new rank line. No exclamation marks.
- **Gold showing without five wins**, or the zoom appearing at fewer than five.
- **Grain that swims, or turns coarse and blotchy when zoomed.**
- **Breaking Reduce Motion:** every new motion lands at its end state at once.

## Constraints

- All UI follows `design-system/README.md`, with the overrides listed under "README overrides". Update the README before building.
- **The stair, the beam and the stars are a flat 2D drawing in a fixed 360×580 viewBox** (`src/ui/stair.ts`, `src/ui/Ascent.tsx`). Only the figure goes through the 3D camera (`src/ui/figure/camera.ts`).
- The top step's geometry today: riser 117 wide and 29 tall. A standing figure on it is about 22 units tall (`pl(5)` in `camera.ts`).
- Stack unchanged: Vite + TypeScript, React 18 from the bundle, IndexedDB via idb-keyval.
- Every push to `main` redeploys the live app Regi uses daily.

## Approaches (how the zoom is built)

| | Approach | Trade-off |
|---|---|---|
| **A (chosen by Regi)** | Zoom the whole frame: at Gold, pan and scale the stair's view onto the top step and the beam above it | One continuous push-in, one place to build it. The only new drawing is the plinth's lengthened front face (part 1). Everything scales together, so grain and stroke widths need compensating. |
| B | A separate Gold scene, cross-faded in | Can match the reference exactly, but it's a cut, not a push-in, and a second scene to keep in step. |
| C | Rebuild the stair in 3D so the camera really moves | True perspective, but by far the most work, and the stair Regi likes gets redrawn for one moment. |

**Figure size (chosen by Regi): zoom, and the figure grows.** With a pure zoom the figure keeps its small size relative to the step, ending about 70px tall, around an eighth of the area. Zooming deeper pushes the plinth past both screen edges. So the camera zooms until the plinth sits just inside the screen, and the figure scales up about 2× during the same push-in, ending at about a quarter of the stair area's height.

**Lower steps (chosen by Regi): they fade out.** At the zoom that makes the plinth fill most of the width, step 4 would still show under it, wider than the screen and out of scale with the grown figure. So steps 1–4 fade out during the push-in, and the plinth's front face runs down to the bottom of the stair area, as in Regi's reference image. The other options were putting the plinth at the very bottom edge (a thin band, smaller than the image) and keeping step 4 in view (the size mismatch shows).

## The design, by part

### 1. The Gold view (zoom and grow)

**Framing.** The view is centred on the axis.
- The top step's riser is the plinth, filling about 80–90% of the width, with a little gold ground showing either side. **(builder's default)**
- The plinth's tread sits at about the top of the lower third of the stair area. Its front face (the top step's riser) runs down from there to the bottom of the stair area, so it reads as one tall slab, as in the reference image. The lengthened face keeps the riser's look: its fill, its shade gradient and a few stars spread over the new height.
- Steps 1–4 are not in the Gold view: they fade out during the push-in (below).
- The beam rises from its back edge, and most of the area above the plinth is beam and ground.
- The figure stands on the plinth at its end-of-climb rest pose, about a quarter of the stair area's height, about 2× its current scale on step 5.
- The status bar and the dock don't move or scale; only the stair area zooms.

**The push-in.**
- **When:** it starts when the climb to step 5 ends (`onClimbEnd(5)`).
- **Motion:** about 1.2s, ease-in-out **(builder's default)**. The view and the figure's growth run on the same curve.
- **The beam:** it keeps breathing, and its rising bands keep rising, through and after the push-in.
- **Lower steps:** steps 1–4 fade to nothing over the push-in, on the same curve, while the plinth's front face lengthens down to the bottom edge. **(builder's default** for running both on the push-in's curve)

**Staying zoomed.** The Gold view holds for the rest of that day.
- Opening Today on a Gold day (reload, coming back from History) shows it at once, with no push-in.
- The push-in plays only when the figure climbs to step 5 on screen.

**Leaving it.**
- An undo that drops below five snaps back to the full stair, steps 1–4 and normal figure size at once, with no animation, matching how undo already moves the figure.
- The day ending (3am boundary) puts the new day's stair back to normal.

**Past days.**
- Editing a past day to Gold plays the push-in after its climb, as on today. There's still no pop-up for a past day. **(builder's default)**
- Opening a past Gold day from Month shows it zoomed in at once.

**Reduce Motion.** The view lands zoomed in, figure grown, lower steps gone, at once.

**What scales, and what's compensated.**
- **Grain:** the figure's worn grain must stay about the same speckle size on screen as today, not grow 5×. Scale the noise frequency by the combined zoom × growth.
- **The plinth's stars:** they scale with the zoom; tune their sizes only if they look clumsy.
- **The beam's glow:** it scales with the zoom. It must not wash the whole screen: gold ground stays visible beside the glow. If the glow is too wide, narrow it in the Gold view only.
- **Strokes:** limb strokes and cut widths scale. Cuts keep their current minimum (0.9px) and stay readable.

**Accessibility.** The stair's label is unchanged ("5 of 5 wins: …"). The zoom is decoration.

**Mockup first.** Before building, make `docs/superpowers/mockups/gold-zoom.html`, loading the real bundle as the other mockups do. It shows the Gold view at 390×844 for Mortal, Hero and Olympian, plus the push-in. Regi signs off on the framing there.

### 2. Faster queued climbs

- The climb that starts from rest plays at full length (2.8s).
- A climb that starts from the queue, behind another climb, plays the same poses over about 1.0s.
- The gap between queued climbs drops from 350ms to about 150ms. **(builder's default)**
- Five quick taps reach step 5 in about 7–8 seconds.
- A climb already in progress when another tap queues behind it keeps its speed.
- Lives in `src/ui/climb.ts` (pure, tested). The rig interpolates by time, so a queued climb plays `pose(t × 2.8)` over its shorter duration.

### 3. The Gold sequence, in order

After the fifth win's tap:

1. The step and slab light at the tap, and the theme turns gold (1200ms), unchanged.
2. Each XP gain flies on its own clock, unchanged.
3. The climb, or queued climbs, reach step 5.
4. The push-in (part 1).
5. **When the push-in ends:**
   - **With a rank-up held** (chosen by Regi): the rank-up beat runs. The bar resets with the overflow, the emblem cuts in (the existing 1200ms cut in `StatusBar`), and the new look swaps onto the big figure. The Gold pop-up waits until the emblem cut finishes, so the new look is seen on the stair first.
   - **With a division-up held, or nothing:** the beat (if any) runs, and the pop-up, if due, opens at once. Only a new rank or prestige makes the pop-up wait. **(builder's default)**
   - The wait is a timer that undo, leaving Today and a day change all cancel. A cancelled wait leaves the pop-up due, so it opens the next time Today shows that Gold day, as the mount rule already does.
6. Before, a rank-up held for step 5 released at the climb's end. On the fifth win it now waits for the push-in. Rank-ups earned by wins one to four still release at their climb's end, unchanged.

Undo or leaving Today cancels anything pending and shows the end state at once, as now. Reduce Motion: everything lands at the tap.

### 4. Rank line in the Gold pop-up

- **When it shows:** when today's wins took you into a new rank or a new prestige.
  - A new division alone doesn't count, because the look only changes per rank.
  - Compare the level from total XP without today's XP with the level now.
- **What it shows:** one row, the new rank's emblem (32px) and "Now Initiate I" (`body`), placed under the divider, above the existing projection row ("Hoplite in about 3 weeks"). **(builder's default** for placement and wording)
- **No praise words.**
- **On a reopen the same day** (the mount case), it still shows if the rank was reached today.

### 5. Plain fixes (group 1)

1. **Pop-up plural:** "1 Gold day in a row" for one; "Gold days in a row" otherwise.
2. **Rank estimates:** `daysToRank` averages over the last 14 days, or over the days since the first logged day (today included) when there are fewer. Today a 7-day log is divided by 14 and the estimate comes out about twice too long. The under-7-days and zero-pace rules stay.
3. **Years on dates:** "Reached 19 Nov" and "Day one, 1 Dec" add the year when it isn't the current year ("Reached 19 Nov 2025"). The Hall's best month does the same ("Nov 2025").
4. **Days before the first log:**
   - In Month, days before the first logged day show as the plain dot that future days use, not as empty coal marks. They stay tappable, so you can still backfill them.
   - The month's pillars count days from the first logged day, so starting mid-month doesn't drag the bars down.
   - With nothing logged at all, the current month behaves as now.
5. **The Gold gain's contrast:** the flying "+N" gets a solid outline in the current `ground` colour, about 2px, no blur, so it reads over the stair in both themes. Check it at 3:1 or better over the stair on Gold. **(builder's default** for the method; see the README overrides)
6. **The "came last" insight:** it counts days a win came last plus days it went undone, so the sentence says so: "Financial came last or went undone on 18 of your last 30 days." The count and the threshold stay.

### 6. Day numbers in Month

- Each day mark gets its date number under it: `small`, centred, `ink-muted`, tabular figures. Today's number is in `ink`, semibold, matching the pop-up's day letters.
- Future days show their number too, still muted.
- The screen-reader label is unchanged.
- The Month tab must still fit 390×844 without scrolling. Shrink the pillar height to make room; 375×667 may scroll, as now.

## README overrides

Write these into `design-system/README.md` before building:

- **Figure:** in the Gold view, the figure may be drawn about 2× its step-5 scale, and the "never larger than a fifth of the stair" rule doesn't apply there.
- **Motion:**
  - On a Gold day the stair pushes in on the top step over about 1.2s, after the climb to step 5, and stays in for the day. Steps 1–4 fade out and the top step's front face runs to the bottom, so it stands as a plinth.
  - On a fifth-win rank-up, the Gold pop-up waits for the emblem cut (1200ms) after the push-in.
  - Queued climbs play in about 1s each; the first climb stays 2.8s.
- **Gold pop-up:** it may carry one rank line when today's wins reached a new rank.
- **Type:** day numbers under day marks in Month centre too (joining pillar numbers and tab names).
- **Light:** the flying XP gain may carry a solid outline in `ground` colour to stay legible over the stair. It's a flat outline, not a shadow or blur.

## Checks

- `npm test` passes, with new tests for:
  - the queued-climb timing
  - the estimate averaging
  - rank reached today
  - the plural
  - date years
  - days before the first log in month data and pillar counts
- Screenshots at 390×844 and 375×667:
  - Today at 5 wins, Gold view, for Mortal, Hero and Olympian looks
  - mid push-in (lower steps half faded)
  - a fifth-win rank-up: new look on the big figure before the pop-up
  - the pop-up with and without the rank line
  - Month with day numbers, in the first month and a full month
  - the "+N" mid-flight over the stair on Gold
- Reduce Motion: zoomed in at once, no push-in, no fast climbs.
- Undo from Gold: snaps back to the full stair.
- Reload on a Gold day: zoomed in, no push-in.
- Undo during the rank-up wait: no pop-up opens over the full stair; it opens on the next Gold view that day if still due.
- Load a backup made before this change: it loads, and every view works.

## Left to the builder

- Whether the zoom animates the viewBox or a transform on an inner group, and how the figure's growth plugs into its projection.
- The exact framing numbers within part 1, settled through the mockup.
- The push-in easing.
- How the grain frequency follows the scale.
- Whether to narrow the beam glow in the Gold view.
- The pillar height formula that keeps Month unscrolled at 390×844.
