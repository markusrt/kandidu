---

description: "Tasks for 007-lead-liste-breiten"
---

# Tasks: Lead-Liste bei jeder Breite lesbar

**Input**: Design documents from `/specs/007-lead-liste-breiten/`

**Prerequisites**: plan.md, spec.md

**Tests**: MANDATORY (constitution VIII). The behavior is layout in a real
browser, so Playwright proves it; no domain code changes, so no unit test.

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: User Story 1 - Die Liste passt sich ihrem Platz an (Priority: P1)

**Goal**: The list shows the table only when it fits its own box, else cards.

**Independent Test**: three leads; window from 320 to 1600 px; no word split, no side scroll.

- [ ] T001 [US1] In src/ui/project/LeadList.tsx wrap filters and table in `.lead-list` with `data-layout`; measure table width against the box in `useLayoutEffect` plus a `ResizeObserver`, remember the needed width per layout, reset on content change (FR-001, FR-003)
- [ ] T002 [US1] In src/ui/style.css key the lead card rules on `.lead-list[data-layout="cards"]` instead of `@media (max-width: 30rem)`; table cells wrap only between words; cards under 20rem stack label over value; chip wraps only in cards (FR-001, FR-002, FR-004)
- [ ] T003 [US1] e2e/007-lead-list-widths.spec.ts: sweep 320–1600 px in 20 px steps with valid-three-leads: no split word in cells and headers, `scrollWidth` ≤ window, 800 and 900 px not a wrapping table (SC-001, SC-002, US1 AS2); roles and axe in table and cards (FR-004, SC-003); delete confirmation visible and usable in cards and table (edge case); WCAG 1.4.12 text spacing and a long unbroken company name still give no side scroll (edge cases)

## Phase 2: User Story 2 - Schlankere Tabelle (Priority: P2)

**Goal**: one-line activity date; the column drops before cards; filters readable.

- [ ] T004 [US2] Add `leads.activityDate` (date without time) to src/ui/i18n/de.ts and use it in LeadList (FR-005)
- [ ] T005 [US2] `compact` layout hides the fifth column (header and cells) in src/ui/style.css; filter fields keep their longest option on one line (`flex-basis: max-content`) (FR-006, FR-008)
- [ ] T006 [US2] Extend e2e/007-lead-list-widths.spec.ts: a width with `compact` hides "Letzte Aktivität" while sorting by activity still orders the leads (FR-006, FR-007); cards show "Letzte Aktivität"; date on one line without time (FR-005); selected option text fully visible at every swept width (FR-008)

---

## Phase 3: Polish & Acceptance (C3)

- [ ] T007 Run `pnpm verify` (SC-004, FR-009: existing lead list, filter, sort and delete tests in e2e/design.spec.ts and c3-*.spec.ts unchanged) and capture the list at 360, 480, 600, 800, 900 and 1280 px; send them with branch and preview URL to the coordinator thread and fold in its blocker and should-fix findings
- [ ] T008 [GATE] C3 checkpoint: run `pnpm verify`; local review (speckit-reviewer instructions); start the preview and confirm the URL responds; update docs/STATUS.md and the spec in the same commit; write specs/007-lead-liste-breiten/review/C3.md from docs/templates/gate-review.md (≤3 steps); commit; request explicit acceptance. **STOP**; never mark accepted without a recorded human decision.

---

## Dependencies & Execution Order

T001 → T002 → T003 (US1 commit) → T004 → T005 → T006 (US2 commit) → T007 → T008.
