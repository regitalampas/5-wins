# UI iteration: brainstorm notes

Date: 2026-12-19 · Status: round 1 looks and build approach locked; design doc next (nothing built yet). Locked so far: climb, figure per rank, beam pulse, panel colours, XP gain, Gold pop-up, History top (year, icons, tabs), Month tab fill, Hall, Settings.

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

- **XP now:** 10 XP per win. A Gold day adds 20 × (1 + 0.05 × streak), capped at 40, so a Gold day is 70–90 XP. Level sizes are 500 + 35n XP, so Mortal I takes about 7 Gold days. One win moves the bar about 2%; the bar is 80×4px (`space-6 + space-3` by `space-1`), so that is ≈1.5px: that's why gain is invisible. (`src/domain/xp.ts`)
- **Previous months already exist:** ← → buttons and a sideways swipe in Month and Pillars, but they only show once there are wins in an earlier month. The year shows only outside the current year. (`src/ui/HistoryScreen.tsx`, `src/ui/monthView.ts`)
- **A gold counter partly exists:** the number top-right on Today is the Gold-day streak, and the Month header counts Gold days this month. Neither is labelled. Item 7 should build on these, not duplicate them.
- **Bundle-owned pieces:** the figure, its climb transition, the beam/slab light, the dock slabs and the deed sheet are drawn by the vendored bundle (`design-system/components/bundle.js`, plain readable JS, 15 KB). Items 1, 3, 4 and 5 need either a bundle change or an app-side replacement. The handoff says to flag bundle changes. Regi has seen this and allowed the features; the how (edit the bundle vs. render app-side) is still to be chosen per item.
- README rules that round 1 overrides: figure timing 800ms and "no gestures" (item 1, 3), "motion answers a tap and then stops" (item 4), "the turn to gold is the entire celebration / no pop-ups" (item 7), "rank emblems are the only badges" (item 11, achievements), "no pop-ups", "use a word only where a picture can't do the job" and "nothing else crosses the axis" (item 2, XP gain).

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

### Figure per rank (item 3)
- **Locked by Regi.** Working reference: `docs/superpowers/mockups/figure-ranks.html` (needs the preview server on :4173). It holds the per-rank shapes (`RANKS`, `TEX`), the cloak frame and the drawing code, on top of the climb rig.
- Regi's own sheet of "warrior, then god" silhouettes is the target. He asked for bolder this time; don't tone it down.
- README overrides Regi approved: armor is allowed (pauldrons, crown); the halo may overlap the light beam on the centre axis; worn grain on the figure (only the figure: the stair, slabs and ground stay flat).
- Rank names stay (Mortal … Olympian); the sheet's roman numerals are not part of the design. No points on the head for Initiate–Hero.
- Ranks: Mortal plain cape · Initiate V-yoke and diamond · Hoplite strap · Champion + spear · Hero fur collar, brooch, split flared cape, spear · Legend spiked crown, layered shoulders, strap · Demigod crown + first feathered hem (Regi's call: not on his sheet) · Titan halo with three stars, wing-layered cloak · Ascendant pauldrons, full-length cloak, star-ringed halo, big star above · Olympian huge flared cloak, double halo with crown inside, more stars.
- The point that hung below the feet on the sheet's top three ranks is dropped; the cloak's centre tip ends at the ankles so nothing hits the steps.
- Texture: fold, lining and feather-layer cuts per rank, plus worn grain: an SVG turbulence speckle cut out of the figure (`feTurbulence` fractalNoise, baseFrequency 1.1, 2 octaves; alpha `22a − 14.9`), ≈5.5% coverage, which is Regi's "20% less" than the 7.0% first shown.
- Same body size at every rank; cloak and halo grow. Everything in `ink` with cuts to the ground; no win colours, no gold. Cuts never thinner than 0.9px.
- The cloak hangs from the shoulders, halfway between the torso's line and straight down, so it trails in the leap and drapes in the pull-up.
- For the build: the grain must move with the figure (in the mockup the noise is fixed to the screen, so it swims during the climb).

### Beam pulse (item 4)
- **Locked by Regi.** Working reference: `docs/superpowers/mockups/beam.html` (needs the preview server on :4173).
- Always on, never stops (README override Regi approved: "motion answers a tap and then stops" gets an exception for the beam). Reduce Motion turns it off.
- Two layers. **Rising bands:** soft-edged bands the exact width of the beam's core (98 units, inside the slab group so they widen with the light), 150 tall, a vertical gradient 0 → 0.85 → 0 opacity in a colour a touch paler than the beam (`#fff` over `--light`). Each rises 560 units from the top step in 3.2s, fading in over the first 20% and out after 60%; three in flight, evenly staggered. **Breath:** the whole beam, 3s per breath, ease-in-out: the glow goes 0.72 → 1 opacity and widens to 1.1×, the core 0.93 → 1 and widens to 1.03×.
- Rejected on the way: circular pulses, the warmer band colour, a heartbeat, the faint 4s glow-only breath ("I don't see it").
- Gold: same motion; the bands sit on gold's lighter beam and are near invisible there. Not raised by Regi; flag only if it bothers him on the phone.

### Panel colours (item 5)
- **Locked by Regi.** Working reference: `docs/superpowers/mockups/panels.html` (CSS overrides `.da` and `.sb` in it).
- **Dock:** an unlit slab stays `coal`, but its symbol takes its win colour (the reverse of a done slab). Done slabs unchanged. README override: "Unlit, the symbol is stone on coal" changes; coal still means not done.
- **Deed sheet, inverted:** the sheet's background is the win colour; title, symbol, deeds, field and Undo in `on-win`; dividers and the field underline are `on-win` at reduced strength; the chosen (or pressed) deed flips to `coal` with win-colour text. README override: sheets were `ground-deep` with "no lighter surface". Spiritual (near-white) and Financial (silver) sheets become bright; Regi accepted the trade for a "mainly blue" Mental sheet.
- Rejected: tinted coal with a lit top edge on the dock; a dark win-tinted sheet.
- For the build: check focus rings on the inverted sheet (`focus` is `ink`, which is light) and contrast of `on-win` at reduced strength on each colour; the gold-day sheet becomes oxblood with gold text.

### XP gain (item 2)
- **Locked by Regi** (option D of four). Working reference: `docs/superpowers/mockups/xp-gain.html` (needs the preview server on :4173; tap a slab to log).
- Pacing and XP maths unchanged (Regi: "a year to Olympian is appropriate").
- **Rising gain:** after the slab fills, a "+10" in `ink`, Commissioner Flare 22px semibold, lifts ~10 units off the tapped slab, then flies to the end of the bar's current fill, shrinking to ~0.5× and fading as it lands. In the mockup: 300ms delay, 1100ms flight, `cubic-bezier(.45,0,.2,1)`. The fifth win shows one number, 10 plus the Gold bonus (e.g. "+36" at streak 6).
- **Number:** "340 / 535" (XP into the level / level size) sits under the bar, always shown: the current value in `ink` semibold, " / size" in `ink-muted`, 13px, tabular figures. It counts up over 480ms (ease-out) as the +10 lands, while the bar fills (existing 480ms transition). It goes under the bar, not beside it, because beside it the rank row would cross the centre axis. The emblem spans the three rows (name, bar, number).
- Bar size unchanged (80×4px).
- README overrides Regi approved by choosing D: the flying "+10" is allowed despite "no pop-ups", and may cross the centre axis in flight; the XP number is a word that earns its place ("use a word only where a picture can't do the job").
- Rejected: a "+10" alone (shows the gain, not where you stand), numbers alone (a ticking number is easy to miss), a full-width bar on top of the dock (still ~7px a win, splits the bar from its rank, crosses the axis).
- For the build: Reduce Motion skips the flight and the count; the number and bar land at once. Undo: the number and bar drop back at once, no flight. A second win during a flight: each gain flies on its own and the number counts to the latest total. A level-up mid-gain (the bar would pass 100%): open; proposal: the +10 lands, the bar fills to the end, then resets to the new level with the overflow, and the emblem cut plays as now. The number needs a screen-reader label (the progressbar already carries `aria-valuenow`); the flying +10 is `aria-hidden`.

### Gold pop-up (item 7)
- **Locked by Regi** (centred, option B; his reference was his calorie app's streak pop-up). Working reference: `docs/superpowers/mockups/gold-popup.html` (needs the preview server on :4173).
- **When:** once a day, after the fifth win, once the 1200ms turn to gold has finished (and after the XP "+36" has landed). Not again that day after an undo and re-log; never when editing a past day to Gold. (My calls, not raised by Regi.)
- **Look:** a centred panel over a light scrim (`rgba(16,7,8,.3)`), `space-4` from the screen edges, square corners. The panel carries `data-theme="climb"` so it is the climb `ground-deep` with marble text inside the gold screen; that is what lets the gold day marks read. Enters over 320ms: rises 24px and fades in; the scrim fades in.
- **Content, top to bottom:** the streak count, huge (Commissioner Flare 600, 104px) in `gold`; "Gold days in a row" (`heading`); this week Sunday to Saturday as `DayMark`s (32px) with day letters under them (Su M Tu W Th F Sa; Regi chose Sunday to match the Month grid, `small`, `ink-muted`; today in `ink` semibold), future days as the dot; a `line` divider; the next rank's emblem (32px) and "Initiate in about 9 days" (`body`); a full-width `Button` "Close".
- Regi removed "5 Gold days this week" (the marks already say it) and the "at your pace" note under the projection (clutter).
- **Projection:** the next rank, not the next division. Days = XP still needed to reach the rank ÷ average XP per day over the last 14 days, rounded up; "about N days", and "about N weeks" past 3 weeks (my call). With under 7 days of history it says "Keep logging to see your next rank" (my call). At Olympian III it names the next prestige. Plain numbers, no warning.
- README overrides Regi approved: the pop-up itself ("the turn to gold is the entire celebration: no confetti, badges or pop-ups"; the spec's "no pep talk" holds: the panel has no praise words); a raised panel over the ground ("no lighter surface / no cards").
- Button says "Close", not his reference's "Super job!" (README: buttons say what happens, no exclamation marks). Regi kept it.
- Rejected: a bottom sheet rising from the dock.
- For the build: focus moves to Close when it opens and back to the stair when it closes; Escape and a scrim tap close it; `role="dialog"` with a label; the week marks need screen-reader text (e.g. "Monday, Gold"). Reduce Motion: appears at once. Its relation to the unlabelled streak number top-right is untouched.

### History top: year, back arrow, gear, tabs (items 6, 8, 9)
- **Locked by Regi** (option B). Working reference: `docs/superpowers/mockups/history-top.html` (needs the preview server on :4173; the locked one is the right-hand phone).
- **Year (6):** always shown, on its own line under the month name: Commissioner 600, 17px, `ink-muted`, `space-1` below the name. Beside the name it won't fit for long months next to the Gold count. Applies to Month and Pillars. `FW.Month` renders the name itself, so the build needs a bundle change or an app-side line (the mockup fakes it with `::after`); `monthName` drops the year inside the current year, so the label logic changes too.
- **Earlier months (6):** unchanged. ← and → already exist (and swipe) and show only when there are wins in an earlier/later month; Regi hadn't seen them because his log starts in December.
- **Back and Settings (8):** icon buttons, 28px icons in `ink` in a `target-min` button, no underline, `aria-label` "Back" / "Settings". Back is a plain solid block arrow pointing left (48 grid: `M4 24 21 9V18.5H44V29.5H21V39Z`). Settings is a solid 8-tooth cog with its centre cut out (outer r 21, root r 16.5, hole r 7). The month nav uses the same arrow at 20px before "November" (mirrored for →). Should Today's "Back" (editing a past day) use the same arrow: my call, yes.
- **Tabs (9):** names centred in their quarter (`text-align: center`); nothing else changes. Order is settled under item 11.
- README overrides Regi approved: icons beyond the five symbols (arrow and gear only); centred tab names (README: "left-align text").
- Rejected: a spearhead arrow in Champion's style.

### Month tab fill (item 10)
- **Locked by Regi** (option A: "much cleaner"). Working reference: `docs/superpowers/mockups/month-fill.html` (needs the preview server on :4173; the left phone).
- The month's `Pillars` sit under the day grid on the Month tab, then the ← / → month nav. The Pillars tab is removed: History has Month, Trends, Hall (order settled under item 11). Swipe and arrows move both together.
- Pillar height in the mockup is 130px; for the build, size them to the space left on a 390×844 screen so Month never scrolls there (my call), keeping the existing clamp idea.
- **Scale stays "days so far":** in the current month each pillar is out of the days up to today (a full pillar = that win every day so far; the coal cap is the misses); past months use their full length. Regi first assumed full month; after the explanation he kept days so far. No "Out of N days" text (Regi: clutter).
- Fits the README ("History is the month and the pillars"); no override.
- Rejected: the chosen day's deeds under the month (changes what a tap does); a bigger month.

### Hall as a profile tab (item 11)
- **Locked by Regi** ("this is good"). Working reference: `docs/superpowers/mockups/hall.html` (needs the preview server on :4173; two phones: Mortal II three weeks in, Legend I about five months on; tap a figure in Ranks).
- **Tabs:** Hall, Month, Trends. Hall is first and opens by default (my call: it's the first tab); Trends last.
- **Avatars: only seen, never chosen** (Regi). The figure on Today always wears the current rank's look. No setting, nothing stored.
- **1. You now:** the figure in its current rank look in the Ready pose, back view, with texture and worn grain (150 wide, scale 1.1), centred. Under it the rank emblem (32px) and "Mortal II" (`heading`); laurels beside the name at prestige. The XP bar at full content width (4px tall, `line` track, `ink` fill), then one row: "340 / 535" on the left (the locked XP number style) and "Initiate about 9 days" on the right (`small`, `ink-muted`), using the Gold pop-up's projection.
- **2. Ranks:** a `label` heading in `ink-muted`; all ten figure looks in two rows of five (Ready pose, same drawing as Today). Earned looks in `ink` with texture and grain; not yet earned are flat `coal` silhouettes (no cuts). Each look is a button; the chosen one gets a 3px `ink` underline (like the tabs). Under the grid one line for the chosen look: its emblem (32px, `coal` if not earned), its name (`label`), and under the name (`small`, `ink-muted`): "Now, Mortal II" for the current rank, "Reached 14 Jan" for an earned one (the first rank says "Day one, 1 Dec"), "about 6 weeks at your pace" for a future one. Opens on the next rank. Then a `line` divider and one `small` `ink-muted` line: "10 XP a win. A Gold day adds a bonus that grows with your streak."
- **Time to a rank (my calls):** the Gold pop-up's projection (XP still needed ÷ average XP a day over the last 14 days, rounded up): "about N days" up to 21 days, "about N weeks" up to 13 weeks, "about N months" beyond. Under 7 days of history: "Keep logging to see your next rank" in the You now row, and no estimate on future looks.
- **3. Records:** a `label` heading; three columns, each a big number (Commissioner Flare 600, 40px, tabular) over a `small` `ink-muted` label: longest streak (Gold days in a row, ever), Gold days (all time), best month (short month name with the most Gold days; the latest wins a tie, my call). Records count wins only.
- Fits the README: records are numbers, not badges, so "rank emblems are the only badges" holds. Figures in the Hall are the locked per-rank looks; no new override.
- Research behind it: Web search done (sources: EA player profiles and leagues; MTG Arena profile on draftsim.com; League of Legends summoner profile; RoyaleAPI achievement badges; blog.duolingo.com/achievement-badges; a Contra post on habit-app gamification; psychologyofgames.com on the overjustification effect; Frontiers in Psychology 2024 on gamified fitness apps; MIT Technology Review "Toy psychology"). Takeaways: rank and progress to the next rank lead the screen; achievements are either all shown (earned and upcoming) or a few pinned; Duolingo moved badges out of being "buried in the profile" and added personal records (longest streak, most XP in a day); wearable looks get their own area apart from stats; detail stats sit a tap away; game elements should sit on top of real progress; evidence that badges harm motivation is weak, the risk is rewarding anything other than the real behaviour, so achievements count wins only.
- For the build: the "Reached" date needs the day each rank was first reached, recomputed from the log like XP (no new stored data). Screen readers: each look is a button labelled with its name and ", not yet earned"; the figures are `aria-hidden`; the bar keeps its progressbar role. Grain must not be fixed to the screen. At 375×667 the Hall scrolls; that's fine (it isn't Month).
- Rejected: choosing which earned look the figure wears on Today.

### Settings (items 12, 13, 14)
- **Locked by Regi** (option B, then trimmed). Working reference: `docs/superpowers/mockups/settings.html` (needs the preview server on :4173; tap a symbol to switch wins). Earlier rounds: A (fields on the ground, underlines in the win colour) rejected for B.
- **Order:** back arrow (locked icon), "Settings" (`title`), Deeds, Day starts at, Backup. No Rank names section, no Save button.
- **Deeds in tabs (12) with their colours (13):** a `heading` "Deeds", then five slabs in dock order (Physical, Mental, Spiritual, Financial, Heart), 64px tall, `seam` apart, sigils 32px. A closed tab is an unlit dock slab: `coal` with its symbol in the win colour. The open tab is a done slab: the win colour, symbol in `on-win`, 8px taller (72px) so it runs straight into the panel below. The panel is the win colour edge to edge (the deed sheet, opened): the win's name (`heading`, `on-win`), then five fields, `on-win` text, underlines `on-win` at 35%, placeholder "Add a deed" at 55%, focused underline full `on-win`; inputs 44px tall. Opens on Physical (my call). Tabs are a `tablist` with each tab labelled with the win's name. Spiritual and Financial panels are bright (as with the deed sheet; Regi accepted).
- **Accent colours (13):** win colours go in the deeds area only (Regi: "primarily in the deeds area"). No other colour added to Settings.
- **Clutter removed (Regi):** no "Up to five"; the field labels ("Heart deed 1…5") are hidden on screen and kept for screen readers.
- **Saves as you type (Regi).** Deeds save on each change, the day start on tap. My calls: no "Saved" message; a blank field isn't a deed; if every field of a win is blank when you leave Settings, its last saved deeds come back (a win always keeps one deed); a failed save shows "Could not save your settings." in Settings (closes the known open items "Settings save failures aren't shown" and "unsaved edits lost on Back"). Writes should be debounced (builder's call).
- **Backup:** Export backup and Import backup take the solid `Button` style (Regi: "I really like it"), stacked full width, `space-2` apart. The import confirm ("Replace log" / "Cancel") is unchanged.
- **Rank names locked (14):** the section goes; ranks always use the default names (Mortal … Olympian). Names already saved in settings are ignored (builder decides whether to drop the field from storage; import must still accept old backups that carry it). Fixes the known "long custom rank names hide the division numeral".
- Fits the README: a tab in a win colour stands for that win, like a dock slab. No override.

### Build approach
- **Locked by Regi: C, bring the four bundle components into the app.** Port `Ascent`, `WinDock`, `DeedSheet` and `Month` from `design-system/components/bundle.js` into `src/ui/` as typed components (starting from the bundle's code), and build the round 1 changes there with tests: the climb rig and per-rank figure (from `mockups/climb-rig.html` and `mockups/figure-ranks.html`), the beam pulse, the dock and sheet colours, the year under the month name. `Sigil`, `DayMark`, `Pillars`, `Button` and `Field` stay in the bundle. `bundle.js`/`bundle.css` themselves are not edited.
- Considered: A, edit the vendored bundle (untyped, untested, overwritten if the bundle is re-exported); B, layer on top of the untouched bundle as the mockups do (`figure={false}`, injected SVG, CSS overrides of `.fw-*`; breaks quietly on any bundle change).
- Consequence: the bundle no longer shows how those four look. The README stays the written guide and gets the round 1 rules.

## Open questions, in order

Today:
4. ~~XP bar clarity (item 2)~~: decided, see "XP gain" above. The written explanation of what XP and ranks mean is left for the Hall/profile tab (item 11).
5. ~~Gold message and counter (item 7)~~: decided, see "Gold pop-up" above.

History: ~~6, 8, 9~~ (decided, see "History top"), ~~10~~ (decided, see "Month tab fill"), ~~11~~ (decided, see "Hall as a profile tab").

Settings: ~~12, 13, 14~~ (decided, see "Settings").

All round 1 comments are settled and the build approach is chosen (C, see "Build approach"). **Next, in a fresh session:** write the full design doc from these notes, run the builder check, bring Regi any questions only he can answer, get his approval, then write the README updates and invoke writing-plans. Nothing is built before Regi approves the design doc.

After the brainstorm: Regi picks approaches, then a design doc (this round is a project: full written design with builder check), README updates, then the writing-plans skill.

## How we've been working

- Visual questions go to the brainstorming visual companion (browser mockups); mockups load the real bundle from the running preview server (`http://localhost:4173/5-wins/design-system/...`) so they show the real stair, sigils and tokens.
- Screenshots: headless Chrome via `playwright-core` with `executablePath` set to Google Chrome (the cached Playwright browsers don't match the npx version).
