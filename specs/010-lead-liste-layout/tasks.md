---

description: "Tasks for 010-lead-liste-layout"
---

# Tasks: Lead-Liste wählt ihre Darstellung zuverlässig

**Input**: Design documents from `/specs/010-lead-liste-layout/`

**Prerequisites**: plan.md, spec.md

**Tests**: MANDATORY (constitution VIII). The behavior is measuring and
painting in a real browser, so Playwright proves it; no domain code changes,
so no unit test. Each defect gets a test that fails on `be5a901` without
retries before the fix, and passes repeatedly after it (owner brief).

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: User Story 1 - Die Liste passt nach jeder Größenänderung ins Fenster (Priority: P1)

**Goal**: After any change of width, zoom, text spacing or loaded font, the list shows a layout that fits its box from the next painted frame on.

**Independent Test**: a font load and a narrower box in the same frame → cards; the 007 text-spacing test 200 times under load.

- [x] T001 [US1] e2e/007-lead-list-widths.spec.ts, new block "010 lead list measuring": at 640 px (compact), dispatch `loadingdone` on `document.fonts` and narrow `.lead-list` to 288 px inside one `requestAnimationFrame`; two frames later the list is `cards` and its table is no wider than its box (SC-001, FR-001, FR-002, plan R4). Run it 20 times without retries on `be5a901` and record the result in docs/STATUS.md
- [x] T002 [US1] Stress series on `be5a901` without retries: the 007 test "text spacing and a long unbroken company name" 200 times with 8 workers; record failures in docs/STATUS.md (SC-002 baseline, measurement only)
- [x] T003 [US1] src/ui/project/LeadList.tsx: the `ResizeObserver` callback and the `loadingdone` handler measure the layout on screen (`data-layout` of the box), compute `choose()` outside a state updater and apply it with `flushSync`; the font handler clears the measured widths and re-chooses at once instead of a deferred `setLayout("table")` (FR-001, FR-002, FR-003, plan R1)
- [x] T004 [US1] Rerun T001 20 times and T002's series 200 times with the change; run the whole 007/009 file (SC-001, SC-002, SC-006); record in docs/STATUS.md

## Phase 2: User Story 3 - Die Lösch-Bestätigung ist ganz zu sehen (Priority: P3)

**Goal**: Opening a lead's delete confirmation brings the whole box into view; "Abbrechen" keeps the focus.

**Independent Test**: last row, window sized so "Abbrechen" would be half visible, in cards, compact and table.

- [x] T005 [US3] Extend the 010 block: for cards (480 px), compact (640 px) and table (1280 px) open the last row's confirmation once to measure, cancel, set the window height so "Abbrechen" would be half visible, open again: the confirmation is fully in the viewport, "Abbrechen" is focused, cancel returns focus to the row's button (SC-005, FR-007, US3 AS1, AS2, plan R5). Record the result on `be5a901` in docs/STATUS.md
- [x] T006 [US3] src/ui/project/LeadList.tsx: a stable ref callback on the confirmation box calls `scrollIntoView({ block: "nearest" })` after "Abbrechen" took focus; src/ui/style.css gives `.lead-list .confirm` a `scroll-margin-block` so whole-pixel scrolling cannot leave its edge a fraction of a pixel outside (FR-007)
- [x] T007 [US3] Rerun T005 10 times and the 007 test "delete still asks"; record in docs/STATUS.md

## Phase 3: User Story 2 - Nach dem Laden springt die Liste nicht (Priority: P2)

**Goal**: From the first visible frame after a load the list keeps one layout; no wait when the font is already there.

**Independent Test**: fonts 300 ms late, reload at 9 widths with usual and long names, every visible layout recorded.

**Blocked**: needs the owner's answer to FR-005 (longest wait; recommended 1 s).

- [ ] T008 [US2] Extend the 010 block: with both font files 300 ms late, reload at 320, 480, 700, 720, 800, 820, 900, 1000 and 1280 px (valid-three-leads and valid-long-titles); from the first frame in which the table is visible, `data-layout` stays the same for 1.5 s (SC-003, FR-004). With the font files failing, the table is visible within the FR-005 wait plus 0.2 s (US2 AS2). Switching from "Antwort" to "Leads" shows the table in the first frame that has the list (FR-006, SC-004). Record the result on `be5a901` in docs/STATUS.md
- [ ] T009 [P] [US2] index.html: preload the 400 and 700 woff2 files of the app font with `<link rel="preload" as="font" type="font/woff2" crossorigin>` (plan R3); check that the build points them at the same hashed files the CSS loads and that no file is fetched twice
- [ ] T010 [US2] src/ui/project/LeadList.tsx: while the app font (400, 700) is not loaded, the table is `visibility: hidden` and keeps its space; when `document.fonts.load()` resolves, fails, or the FR-005 wait ends, re-measure and show the table in one synchronous commit (FR-004, FR-005, FR-006, plan R2)
- [ ] T011 [US2] Rerun T008 10 times; record in docs/STATUS.md

---

## Phase 4: Polish & Acceptance (C3)

- [ ] T012 Run `pnpm verify`; run e2e/007-lead-list-widths.spec.ts 10 times on Chromium without retries (SC-007); capture "Leads" after a reload with late fonts and the open confirmation at 1280×720 and 360 px; send a preview URL to the coordinator thread for a UX review and fold in its blocker and should-fix findings
- [ ] T013 [GATE] C3 checkpoint: same procedure as the C1 GATE of the template (run `pnpm verify`; local review with speckit-reviewer instructions; start the preview and confirm the URL responds; update docs/STATUS.md and the spec in the same commit; write specs/010-lead-liste-layout/review/C3.md from docs/templates/gate-review.md, ≤3 steps; commit); ask the ship mode; request explicit acceptance. **STOP**; never mark accepted without a recorded human decision.

---

## Dependencies & Execution Order

T001 → T002 → T003 → T004 (US1, one commit) → T005 → T006 → T007 (US3, one
commit) → T008 → T009/T010 → T011 (US2, one commit, after the owner's answer
to FR-005) → T012 → T013.

US3 runs before US2 only because US2 waits for an owner decision; the stories
are independent. US1 and US2 both edit `useFittingLayout`, so they are not
parallel. No `[ROUTINE]` tasks: each one shapes the shared measuring code or
is a small test that must fail first.

## Coverage

| Requirement | Tasks |
| --- | --- |
| FR-001, FR-002 | T001, T003, T004 |
| FR-003 | T003, T004 (007/009 tests unchanged) |
| FR-004, FR-005, FR-006 | T008, T010, T011 |
| FR-007 | T005, T006, T007 |
| FR-008 | T004, T012 (007 sweep, axe) |
| SC-001 | T001, T004 |
| SC-002 | T002, T004 |
| SC-003, SC-004 | T008, T011 |
| SC-005 | T005, T007 |
| SC-006 | T004, T012 |
| SC-007 | T012 |
