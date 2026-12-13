---

description: "Tasks for 011-bestaetigungen-hinweise"
---

# Tasks: Bestätigungen und Hinweise zuverlässig

**Input**: Design documents from `/specs/011-bestaetigungen-hinweise/`

**Prerequisites**: plan.md, spec.md

**Tests**: MANDATORY (constitution VIII). The behavior is scrolling, focus and
the accessibility tree in a real browser, so Playwright proves it; no domain
code changes, so no unit test. Each confirmation and each notice region gets
a test that fails on `41fd5c3` without retries before the fix (owner brief).

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: User Story 1 - Jede Bestätigung ist beim Öffnen ganz zu sehen (Priority: P1)

**Goal**: Every inline confirmation opens fully in view; focus targets unchanged.

**Independent Test**: per confirmation, a window that would cut the focused button (or the box) in half; open; the box is fully in the viewport.

- [ ] T001 [US1] e2e/011-bestaetigungen-hinweise.spec.ts: helper `expectOpensInView` (plan R2) and one test per confirmation of plan R3 except the lead list (13 tests), at 360 and 1280 px, desktop project: the box is fully in the viewport after opening, the focus is on the same element as before the change, cancelling returns focus as today (SC-001, FR-001, FR-002, US1 AS1–AS3). Run them without retries on `41fd5c3` and record each result in docs/STATUS.md
- [ ] T002 [US1] src/ui/focus.ts: `revealOnMount` ref callback (box `scrollIntoView({ block: "nearest" })`, then the focused element inside it); put it on every confirmation box of plan R3; src/ui/project/LeadList.tsx drops `scrollIntoViewOnMount` for it; src/ui/style.css: `.confirm { scroll-margin-block: var(--space-4) }` replaces the `.lead-list .confirm` rule (FR-001–FR-005)
- [ ] T003 [US1] e2e: a box taller than the window keeps its focused button in view (FR-003, US1 AS4); a box already in view does not scroll the page (FR-004)
- [ ] T004 [US1] Rerun T001/T003 10 times without retries and the 010 test in e2e/007-lead-list-widths.spec.ts (SC-002); record in docs/STATUS.md

## Phase 2: User Story 2 - Der Lösch-Text für Leads sagt alles, was verloren geht (Priority: P2)

**Goal**: The lead delete prompt names the preparation note and still opens fully in view.

- [ ] T005 [US2] src/ui/i18n/de.ts `leads.deletePrompt`: add „seine Notiz zur Vorbereitung“ (plan, FR-006); e2e: the 010 test checks the text and passes at 1280×720 and 360 px in cards, compact and table (SC-003, US2 AS1–AS2); record in docs/STATUS.md

## Phase 3: User Story 3 - Screenreader lesen jeden Hinweis vor (Priority: P2)

**Goal**: The status and alert regions are in the accessibility tree while empty, take no space, and receive their text in place.

- [ ] T006 [US3] e2e/011-bestaetigungen-hinweise.spec.ts: on a fresh page one empty status and one empty alert region exist by role and are 0 px high; saving shows "Gespeichert." in the same element; an error notice appears in the alert region; h1 top of home, a lead page and setup equals the value measured on `41fd5c3` (SC-004, SC-005, FR-007, FR-008). Run on `41fd5c3` and record
- [ ] T007 [US3] src/ui/style.css: empty `.live`/`.live-alert` lose padding and margins instead of `display: none` (plan (c))
- [ ] T008 [US3] Narrow alert locators and alert counts in existing e2e tests that now also see the empty region (plan R4); assertions unchanged

---

## Phase 4: Polish & Acceptance (C3)

- [ ] T009 Run `pnpm verify`; capture the affected states at 360 and 1280 px; send the preview URL, gate page and screenshots to the coordinator thread for the UX review and fold in blocker and should-fix findings
- [ ] T010 [GATE] C3 checkpoint: same procedure as the C1 GATE of the template (run `pnpm verify`; local review with speckit-reviewer instructions; start the preview and confirm the URL responds; update docs/STATUS.md and the spec in the same commit; write specs/011-bestaetigungen-hinweise/review/C3.md from docs/templates/gate-review.md, ≤3 steps; commit); ship mode `auto-merge` (owner rule in AGENTS.md); request explicit acceptance. **STOP**; never mark accepted without a recorded human decision. Before shipping: rebase onto `origin/main` (012), rerun `pnpm verify` (plan R5).

---

## Dependencies & Execution Order

T001 → T002 → T003 → T004 (US1, one commit) → T005 (US2, one commit; needs
US1) → T006 → T007 → T008 (US3, one commit) → T009 → T010.

No `[ROUTINE]` tasks: each test must fail first, and the fix is one shared
helper across 13 components.

## Coverage

| Requirement | Tasks |
| --- | --- |
| FR-001, FR-002, FR-005 | T001, T002, T004 |
| FR-003, FR-004 | T002, T003 |
| FR-006 | T005 |
| FR-007, FR-008 | T006, T007, T008 |
| SC-001, SC-002 | T001, T004 |
| SC-003 | T005 |
| SC-004, SC-005 | T006 |
| SC-006 | T008, T009, T010 |
