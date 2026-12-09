# Implementation Plan: Lead-Liste wählt ihre Darstellung zuverlässig

**Branch**: `010-lead-liste-layout` | **Date**: 2026-12-09 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/010-lead-liste-layout/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: three defects in one
proven page (the lead list of 007/009); no new workflow, no stored data, and
every risk is reproducible and measurable in Playwright inside the slice.

## Summary

`useFittingLayout` in `src/ui/project/LeadList.tsx` keeps the shown layout in
React state and re-chooses it from three places: a layout effect after each
render, a `ResizeObserver` callback (inside `flushSync`), and the font
`loadingdone` handler. Two defects come from that code and one from the
delete confirmation:

- **(a) Stuck too wide (US1).** The font handler clears the measured widths
  and calls `setLayout("table")` without flushing. When the observer fires
  in the same frame, its updater gets the pending `"table"` as `current`
  while the DOM still shows `compact`; `choose()` files the compact width
  under `table`, returns `compact` (its width was just cleared), React bails
  out, and no layout effect runs again. Six of 200 stressed runs logged
  exactly this sequence (`RO-updater cur=table dom=compact box=288
  table=937 -> compact`).
  **Fix**: the observer and the font handler measure the layout that is on
  screen (`data-layout` of the box), compute the choice outside a state
  updater, and apply it with `flushSync`; the font handler no longer leaves
  an unflushed reset behind. The layout effect is unchanged (there the
  rendered state is what is on screen).
- **(b) Jump after load (US2).** Fonts are requested only when text first
  uses them, so on a cold or slow load the list is measured and painted
  with the fallback font, then re-chosen when `loadingdone` arrives (6 of 18
  reloads switched with fonts 300 ms late). **Fix**: while the app font
  (400 and 700) is not loaded, the table stays `visibility: hidden` (it keeps
  its space, so filter, count and footer do not jump); once
  `document.fonts.load()` resolves, fails, or the wait of FR-005 ends, the
  list re-measures and shows the table in the same synchronous commit.
  Already loaded fonts (`document.fonts.check()`) mean no wait (FR-006).
- **(c) Confirmation cut off (US3).** The confirmation is brought into view
  only by focusing "Abbrechen"; Chrome aligns a partly visible button to the
  edge and leaves the box's bottom padding and border outside. **Fix**: a
  stable ref callback on the confirmation box calls
  `scrollIntoView({ block: "nearest" })` after the button took focus, and
  `.lead-list .confirm` gets `scroll-margin-block: var(--space-4)` (1rem):
  the window scrolls in whole pixels, so without room the box ended 0.1 px
  outside in the table layout, and the UX review asked for about 1rem of
  room below it.

Layout rules, thresholds and `choose()`'s decision table stay as they are
(FR-003).

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new

**Storage**: none touched

**Testing**: Playwright e2e in a new block "010 lead list measuring" in
`e2e/007-lead-list-widths.spec.ts` (reuses its helpers; `e2e/flows.ts` stays
untouched). Each new test fails on `be5a901` without retries (recorded in
STATUS) and passes repeatedly with the change.

**Target Platform**: Browser SPA, GitHub Pages

**Project Type**: Single web app

**Performance Goals**: no visible wait when the font is loaded (FR-006); at
most the FR-005 wait otherwise

**Constraints**: no change to which layout appears at which width (007, 009);
the 006 thread edits only the lead link target in `LeadList.tsx`

**Scale/Scope**: `src/ui/project/LeadList.tsx`, `index.html` (font
preload, research R3), one rule in `src/ui/style.css`, one e2e file

## Research and decisions

- **R1 Root cause of (a) is attribution, not timing.** The hypothesis "the
  list measures before the fonts are loaded" does not explain a list that
  stays too wide: any later measurement would fix it. Logs of an
  instrumented build show the measurement of `compact` stored as `table`
  while a font reset was pending, and no measurement afterwards. Rejected
  fix: waiting longer or measuring again on a timer (hides the race, adds
  delay).
- **R2 Wait for the font instead of re-choosing later.** The jump in (b) is
  the correct re-choice once the real font metrics exist; it can only be
  avoided by not showing the fallback-font choice. Hiding only the table
  keeps the heading, steps, filter and count visible and the box's height
  stable (coordinator UX note). Rejected: `font-display: block/optional` for
  the whole app (changes every page, out of scope); a spinner or text
  (coordinator: not needed below 1 s).
- **R3 Preload the two font files** (coordinator UX note): Vite rewrites
  `<link rel="preload" as="font" crossorigin>` in `index.html` to the same
  hashed files the CSS uses. Measured on `be5a901` (reload at 9 widths × 2
  fixtures × 2 rounds): with 150 ms latency on every request the list
  switched after its first paint in 12 of 36 reloads without preload and in
  0 of 36 with it; with only the font files 300 ms late, 12 of 36 either
  way. **Decision**: preload both files, so the wait of R2 rarely starts;
  the wait stays as the guarantee.
- **R4 Synthetic `loadingdone` in the regression test.** A real font load
  cannot be timed into one frame; dispatching `loadingdone` on
  `document.fonts` inside `requestAnimationFrame`, together with narrowing
  the box, puts both changes in the same frame before the observer runs. On
  `be5a901` this fails deterministically (STATUS).
- **R5 Deterministic confirmation test.** Lead order with equal activity
  time is random in the fixtures, so the test picks the last row by position
  and sizes the window so "Abbrechen" would be half visible.

## Constitution Check

- Boundaries: UI only; domain, storage, files untouched. Pass.
- No new dependency, schema or backup change. Pass.
- Text in catalog (XII): no new text (no loading hint, R2). Pass.
- Tests mandatory: one failing-first e2e test per defect, plus the stress
  series of SC-002 and the 007/009 tests unchanged (SC-006). Pass.
- Owner decision FR-005 (longest wait): 1 s, accepted 2026-12-09 (spec
  Clarifications).

## Project Structure

```text
specs/010-lead-liste-layout/
├── spec.md
├── plan.md
├── tasks.md
├── checklists/requirements.md
└── review/C3.md          # at the gate

src/ui/project/LeadList.tsx        # measuring, font wait, confirmation scroll
src/ui/style.css                   # scroll margin of the lead confirmation
index.html                         # font preload (R3)
e2e/007-lead-list-widths.spec.ts   # 010 block
```

**Structure Decision**: existing layout; no new module. data-model.md and
contracts are omitted: no data or interface change. quickstart = the gate
page.

## Coordination

Parallel: 006 C2 changes only the lead link target in `LeadList.tsx`; 008 C3
works on navigation and setup. 010 touches in `LeadList.tsx` only
`useFittingLayout`, `choose`'s callers, the table's visibility and the
confirmation box; the second to merge rebases and reruns the 007 e2e file.
Coordinator and UX reviewer: thread T-01a23578-c538-731b-9580-20ee32e62c08.

## Complexity Tracking

None.
