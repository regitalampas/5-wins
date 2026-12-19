# UI iteration: brainstorm notes

Date: 2026-12-19 · Status: brainstorm in progress (nothing built yet)

Running record of Regi's UI comments after first using the app on the iPhone, and what's been decided. A fresh session should read this, then continue the brainstorm from "Open questions".

## Standing rules from Regi

- **The design system evolves.** When a request clashes with `design-system/README.md`, first say what the conflict is (e.g. it moves away from the original leanness, or it misuses a win color). Regi decides. Then update the README so it records the new rule. The README stays the foundation and working guide for how the app feels.
- **All of round 1's comments are allowed** (list below), even where they clash. But each addition stays lean and essential in look and feel; Regi will ask for bolder in a later comment if wanted.
- README updates are written once each part's design is settled, so the rule says what actually gets built. None written yet.

## Round 1 comments (Regi, verbatim intent)

**Today**
1. The climb animation is clunky: the figure just slides up. → **Decided**, see below.
2. The rank and XP bar aren't understandable, and you can't see XP go up. Re-explain the XP logic.
3. The figure could reflect the rank: brainstorm how it looks at every rank to show improvement.
4. A subtle pulsing animation on the beam.
5. Dock slabs and the deed sheet should show more of their win color than just the icon and the selected highlight ("maybe invert it?"). Mental's sheet should feel mainly blue, Heart's mainly pink.

**History**
6. Add a year indicator; allow viewing previous months.
7. When I go gold, show on Today an on-theme congratulatory message and a counter of how long I've gone gold.
8. "Back" becomes an on-theme arrow icon; "Settings" becomes a gear.
9. The tab row (Month, Pillars, Trends, Hall) looks misaligned: would centering be better?
10. Month tab: the bottom half is empty. Brainstorm what could fill it.
11. Hall is plain and bare. Make it a profile tab: unlocked avatars (figure looks), what the ranks mean, some achievements, maybe the XP bar. Make it the first tab; Trends goes last. Do a web search on how games handle profile tabs; keep only what's lean and motivating for a self-improvement habit app.

**Settings**
12. Too much scrolling: put the deeds in tabs or similar.
13. Few accent colors: find where they're useful.
14. Remove rank-name editing; lock the names in.

## Findings so far

- **XP now:** 10 XP per win. A Gold day adds 20 × (1 + 0.05 × streak), capped at 40, so a Gold day is 70–90 XP. Level sizes are 500 + 35n XP, so Mortal I takes about 7 Gold days. One win moves the 160px bar about 2% (≈3px): that's why gain is invisible. (`src/domain/xp.ts`)
- **Previous months already exist:** ← → buttons and a sideways swipe in Month and Pillars, but they only show once there are wins in an earlier month. The year shows only outside the current year. (`src/ui/HistoryScreen.tsx`, `src/ui/monthView.ts`)
- **A gold counter partly exists:** the number top-right on Today is the Gold-day streak, and the Month header counts Gold days this month. Neither is labelled. Item 7 should build on these, not duplicate them.
- **Bundle-owned pieces:** the figure, its climb transition, the beam/slab light, the dock slabs and the deed sheet are drawn by the vendored bundle (`design-system/components/bundle.js`, plain readable JS, 15 KB). Items 1, 3, 4 and 5 need either a bundle change or an app-side replacement. The handoff says to flag bundle changes. Regi has seen this and allowed the features; the how (edit the bundle vs. render app-side) is still to be chosen per item.
- README rules that round 1 overrides: figure timing 800ms and "no gestures" (item 1, 3), "motion answers a tap and then stops" (item 4), "the turn to gold is the entire celebration / no pop-ups" (item 7), "rank emblems are the only badges" (item 11, achievements).

## Decided

### Climb (item 1)
- Use **Regi's climb rig** from the artifact "Ziggurat climb key frames" (https://claude.ai/artifact/JZebEGwNufp9qN2WwsnPiQ): ten key poses (Ready, Drive, Coil, Leap, Catch, Hang, Pull, Press, Leg over, Rise), monotone cubic interpolation, two-bone limb IK, 2.8s per step. Port it unchanged.
- Projected onto the app's Ascent (viewBox 360×580) with the artifact's perspective method, re-measured to the stair. The steps are ~1.37× the figure's height, matching the rig's 1.43×.
- The figure keeps the app's look: robe and head, no blade. The robe hangs from the shoulders, its hem follows the knees; arms and legs are thick round-capped strokes in `ink`. Robe shape is a first pass and can be refined.
- At rest after n wins the figure stands where the climb ended; at zero wins it stands in the Ready pose in front of step 1.
- The step lights the moment the win is tapped; the figure climbs into the light. Logging never waits on the animation (a second log during a climb queues).
- Reduce Motion: the figure appears at its end pose at once.
- Approved by Regi: "this looks way better."
- Working reference: `docs/superpowers/mockups/climb-rig.html` (needs the preview server on :4173 for the bundle; open it from any local static server). It contains the ported rig, the camera and the figure drawing.
- Still open for the build: bundle edit vs. app-side overlay (the mockup hides the bundle's figure with `figure={false}` and draws its own into the Ascent's SVG), and what happens on undo (proposal: jump back without animating).

## Open questions, in order

Today:
1. **Figure per rank (item 3):** how the figure changes across the 10 ranks. Constraint now relaxed: armor and gestures allowed if Regi wants, still lean. Should be shown visually.
2. **Beam pulse (item 4):** how subtle, always on or only after a win, gold state.
3. **Panel colors (item 5):** dock slabs and deed sheet carrying more of their win color; "invert" option. Show visually.
4. **XP bar clarity (item 2):** make rank/XP readable and gain visible (e.g. "+10" moment, numbers, bigger bar). Ties into the XP explanation above and possibly item 11.
5. **Gold message and counter (item 7):** wording and placement, building on the existing streak number.

History: 6, 8, 9, 10, 11 (needs the web search on game profile tabs). Settings: 12, 13, 14.

After the brainstorm: Regi picks approaches, then a design doc (this round is a project: full written design with builder check), README updates, then the writing-plans skill.

## How we've been working

- Visual questions go to the brainstorming visual companion (browser mockups); mockups load the real bundle from the running preview server (`http://localhost:4173/5-wins/design-system/...`) so they show the real stair, sigils and tokens.
- Screenshots: headless Chrome via `playwright-core` with `executablePath` set to Google Chrome (the cached Playwright browsers don't match the npx version).
