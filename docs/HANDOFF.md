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

**Round 1 UI brainstorm in progress:** read `docs/superpowers/specs/2026-12-19-ui-iteration-notes.md` for Regi's comments, the standing design-system rule, what's decided (climb, figure per rank, beam pulse, panel colours, XP gain, Gold pop-up, History top, Month tab fill, Hall as a profile tab, Settings, each with a reference mockup in `docs/superpowers/mockups/`) and the open questions in order. All 14 items are settled. Next: lay out the build approaches (bundle edit vs. app-side), Regi picks, then the design doc with builder check, then README updates and the plan.
