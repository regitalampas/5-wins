# Handoff: 5 wins, build round 1 UI

Paste this into a fresh Claude Code session in this folder, after `/clear`.

---

We're building round 1 of the UI for **5 wins**, Regi's mobile PWA for logging five daily wins. The design is approved and the plan is written. Your job is to build it with **subagent-driven development**: you are the orchestrator, and fresh subagents implement and review each task.

**Read first, yourself:**
- `CLAUDE.md`
- `design-system/README.md` (already updated with the round 1 rules)
- the approved design `docs/superpowers/specs/2026-12-19-round-1-ui-design.md`
- the plan `docs/superpowers/plans/2026-12-19-round-1-ui.md`

The notes `docs/superpowers/specs/2026-12-19-ui-iteration-notes.md` hold the reasoning behind each decision. Open them only to settle a question the spec doesn't answer; they win over the spec.

**How to run it:**
1. Invoke `superpowers:subagent-driven-development` and follow it task by task, Tasks 1 to 14 in order. Each implementer gets its task text, the plan's Global Constraints and Review Focus, and the spec path. Each task gets a fresh reviewer before the next one starts, and the whole branch gets a final review at the end.
2. Run the tasks one at a time, never in parallel. Tasks 6–9 all touch `TodayScreen.tsx`, and every task commits on the same branch.
3. Tasks with UI need the preview server: `npm run build && npx vite preview --host --port 4173`, then http://localhost:4173/5-wins/. The mockups in `docs/superpowers/mockups/` load the bundle from it. Screenshots use headless Chrome via `playwright-core` with `executablePath` set to the installed Google Chrome (the cached Playwright browsers don't match). Save screenshots to the session scratchpad, not the repo.
4. Keep `npm test` passing after every task. It ran 76 tests before this round.

**Rules from Regi:**
- Work on `feat/5-wins`. Commit each task. Don't push until Regi says so.
- Don't edit `design-system/` files except `README.md`. Flag it if something seems to need a bundle change.
- Never copy anything from `assets/Mood` into the app.
- Don't reopen locked decisions. Where the spec marks something "builder's default", build it as written. If a task turns up a real conflict with the design, stop and ask Regi. Don't guess.
- When a request clashes with the design system README: say what the conflict is, let Regi decide, then update the README (see memory "Design system evolves").

**When all 14 tasks are done:** give Regi the Network URL from `vite preview --host` so he can try it on his iPhone. Then list in a few lines what changed per screen, with the screenshots from Task 14. Name any builder's defaults he should look at on the phone first: the timing after a tap, the pop-up waiting for the climb, the Hall opening first, and Settings saving as you type. Then wait for his comments.

**Known open items still open after round 1** (fair game if Regi brings them up):
- Moving the day start later can hide today's wins until the clock catches up; no hint says so.
- Android maskable icon may clip.
