# Handoff: 5 wins — UI review and iteration

Paste this into a fresh Claude Code session in this folder.

---

We're iterating on the UI of **5 wins**, my mobile PWA for logging five daily wins. It's fully built on branch `feat/5-wins`, pushed to https://github.com/regitalampas/5-wins (PR not merged yet; Pages deploys from `main`). I'll look at it on my iPhone and comment on the UI; you make the changes.

**Read first:** `CLAUDE.md`, `design-system/README.md` (all UI must follow it), and the spec `docs/superpowers/specs/2026-12-19-5-wins-design.md`. Skim the code under `src/ui/` as needed; don't re-read the plan.

**Stack:** Vite + TypeScript, React 18 from the design-system bundle (`window.FiveWins`, typed in `src/fivewins.ts`; `react` is aliased to `src/react.ts`). Data in IndexedDB via idb-keyval. Domain logic in `src/domain/`, screens in `src/ui/` (Today, History with Month/Trends/Hall, Settings), styles in `src/ui/app.css`.

**Run it:** `npm run build && npx vite preview --host --port 4173` → http://localhost:4173/5-wins/ (the Network URL works on my iPhone on the same Wi-Fi). `npm test` runs 76 domain/storage tests; keep them passing.

**How we work:**
- Work on `feat/5-wins`. Commit each change I approve with a short message; don't push until I say so.
- For each comment: make the change, check it at iPhone width (390×844, and 375×667 for tight fits) with a screenshot, then tell me what changed in a sentence or two.
- Don't touch `design-system/` vendored files except README.md unless I ask; flag it if a request needs a bundle change.
- Never copy anything from `assets/Mood` into the app.

**Known open items** (fair game if I bring them up):
- Save errors show only on Today; Settings/import save failures aren't shown.
- Unsaved Settings edits are lost on Back.
- Moving the day start later can hide today's wins until the clock catches up; no hint says so.
- Rank-up doesn't add a detail to the figure (it lives in the bundle).
- Long custom rank names get ellipsized and hide the division numeral.
- Android maskable icon may clip.

**Round 1 UI: design settled, design doc next.** `docs/superpowers/specs/2026-12-19-ui-iteration-notes.md` holds Regi's 14 comments, the standing design-system rule, every locked decision (climb, figure per rank, beam pulse, panel colours, XP gain, Gold pop-up, History top, Month tab fill, Hall as a profile tab, Settings), each with a reference mockup in `docs/superpowers/mockups/` (they load the real bundle from the preview server on :4173), and the build approach (C: port `Ascent`, `WinDock`, `DeedSheet` and `Month` into `src/ui/` as typed, tested components; the bundle files stay untouched).

**Next steps, in order:**
1. Use the brainstorming skill's "Written Design": write the full design doc for round 1 at `docs/superpowers/specs/2026-12-19-round-1-ui-design.md`, from the notes (don't reopen locked decisions; the notes' "my call" items go in as the builder's defaults, marked as such).
2. Run the builder check (fresh subagent with the brainstorming skill's `builder-check-prompt.md`). Settle what the notes answer; bring Regi only what he alone can decide, in one message.
3. Regi approves the doc. **Nothing gets built before that.**
4. Update `design-system/README.md` with the round 1 overrides listed in the notes, and commit.
5. Invoke writing-plans, then implement in this repo on `feat/5-wins` (keep `npm test` passing; check each screen at 390×844 and 375×667).
