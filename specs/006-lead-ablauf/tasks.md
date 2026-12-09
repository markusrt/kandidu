---

description: "Tasks for 006-lead-ablauf"
---

# Tasks: Ablauf im Lead: echter Stand, Vorbereitung, Verlauf

**Input**: Design documents from `/specs/006-lead-ablauf/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/lead-steps.md

**Tests**: MANDATORY (constitution VIII). Unit tests for the step state rule,
the note rule, schema and backup; Playwright journeys per story on desktop
Chrome and Pixel 7 with axe; existing journeys that used "Verlauf" as a step
follow the new navigation.

**Delivery Mode**: Full (C1 → C2 → C3); C1 = US1–US3 (plan.md)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

Execution order inside C1: US2 before US1, because the stepper of US1 links
to the new step page; US3 last, as the spec says it builds on US1 and US2.

---

## Phase 1: Foundational

- [x] T001 Domain step rule `leadStepStates(lead)` and `landingStep(lead)` in `src/domain/leadSteps.ts` with tests in `src/domain/leadSteps.test.ts`: all eight states, withdrawn/failed from review and from sent (no current step), undo of "sent" makes "paket" current again, back to review makes "freigabe" open (research R1, data-model) (FR-001, SC-001)
- [x] T002 Note rule: `LEAD_LIMITS.preparationNote = 5000`, optional `Lead.preparationNote`, `setPreparationNote(lead, text, now)` in `src/domain/lead.ts` ("trimmed, 1–5 000 characters when present; absent = no note"; empty text removes the field; above the limit `LeadError("lead-invalid")`; any status) with tests in `src/domain/lead.test.ts`; undo and `backToReview` keep the note (test in `src/domain/lifecycle.test.ts`) (FR-006)
- [x] T003 Storage: `preparationNote: z.string().min(1).max(5000).optional()` in `leadSchema` (`src/storage/schema.ts`), `SCHEMA_VERSION` stays 2; tests: record without note valid, with note valid, 5 001 characters invalid (`src/storage/schema.test.ts`); backup round trip keeps the note and the v1 fixture still imports (`src/storage/backup.test.ts`) (FR-017, SC-007)
- [x] T004 Router: `LeadStep` gains `vorbereitung` (`src/ui/router.tsx`, test in `src/ui/router.test.ts`); `verlauf` keeps parsing (FR-008)

---

## Phase 2: User Story 2 - Vorbereitung auf das Vorstellungsgespräch (P1) C1

**Goal**: one page with the next appointment, own notes and the company facts.

**Independent Test**: spec US2.

- [x] T005 [US2] `src/ui/lead/PreparationStep.tsx`: h1, region "Nächster Termin" (onsite place, else company address labeled "Firmenanschrift", else "Kein Ort bekannt"; online link in a new tab; no appointment: hint by status with link to "Status und Verlauf" when an invitation is allowed), region "Deine Notizen" (formatted read view, editor with count, save, discard, Escape, focus return, unsaved guard, clear by saving empty), then read-only 005 sections without provider, process/research only when not empty (contracts/lead-steps.md, research R5, R6) (FR-004, FR-005, FR-006)
- [x] T006 [US2] `LeadView.tsx` renders the step; catalog section `preparation` in `src/ui/i18n/de.ts`; styles in a `/* 006 lead flow */` block of `src/ui/style.css` (not needed: the page uses the 005 `card`, `facts`, `section-head` and `section-editor` classes)
- [x] T007 [US2] Unit test that the prompt never contains the note (`src/ui/prompt.test.ts`) (FR-017). Done by type instead: `buildPrompt(project, m)` receives no lead, so no test was added.
- [x] T008 [US2] e2e in `e2e/006-lead-ablauf.spec.ts`: facts and links readable; onsite invitation without place shows company address; online shows link; two invitations, the next one on top; review lead says appointment after sending; note survives reload and backup export/import; empty research section absent; axe (FR-004–FR-006, FR-017, SC-003)

---

## Phase 3: User Story 1 - Die Schrittleiste zeigt den echten Stand (P1) C1

**Goal**: the stepper shows the lead's state on every page.

**Independent Test**: spec US1.

- [x] T009 [US1] `src/ui/Stepper.tsx`: optional `state` per step (class, check mark for done, visually hidden state word) and optional `extra` link; progress line only when the current key is a step; `top` and the `.stepper:not(.stepper-top)` rules unchanged (contracts/lead-steps.md, research R2, R3) (FR-001, FR-002)
- [x] T010 [US1] `LeadView.tsx`: steps Prüfen, Anschreiben, Freigabe, Paket, Vorbereitung with `leadStepStates`, "Status und Verlauf" as `extra`; catalog keys in `lead` (FR-001, FR-007)
- [x] T011 [US1] `PackageStep.tsx` in review: reason plus a button link "Zur Freigabe" right below it (FR-003)
- [x] T012 [US1] e2e in `e2e/006-lead-ablauf.spec.ts`: review lead opening Paket keeps Freigabe open; released lead marks the first three done and Paket next; back to review reopens Freigabe; same states on every page (SC-001); state words in the accessible names (FR-001–FR-003, SC-001)
- [x] T013 [US1] [ROUTINE] Update e2e that count five steps or open "Verlauf" as a step: `e2e/design.spec.ts`, `e2e/c2-a11y.spec.ts`, `e2e/c3-manage.spec.ts`, `e2e/c3-lifecycle.spec.ts` (link "Status und Verlauf"). Only `design.spec.ts` needed a change: Playwright matches link names by substring, so "Verlauf" finds "Status und Verlauf" and "Paket" finds "Paket (offen)"; `gotoLeadStep` stays unchanged. Done in the main session, not delegated.

---

## Phase 4: User Story 3 - Status und Verlauf als eigener Bereich (P2) C1

**Goal**: status, history and comments from every step, not a numbered step.

**Independent Test**: spec US3.

- [x] T014 [US3] `HistoryView.tsx` heading "Status und Verlauf"; rules unchanged (FR-007, FR-009)
- [x] T015 [US3] e2e: the link is on every step page and in review; a comment in review; old URL `…/verlauf` opens the page with no step current; invitation and undo as before (FR-007–FR-009)

### C1 GATE

- [x] T034 [US1] UX review C1 S1: the lead stepper at 360 px grew from 114 to 219 px → "Status und Verlauf" moves into the status line (`openStatusAndHistory` in `e2e/flows.ts`, callers in `c2-a11y`, `c3-manage`, `c3-lifecycle`), compact two-row stepper below 30rem with step names kept (research R3b); e2e asserts ≤ 80 px at 360 px (FR-007, FR-014)
- [x] T035 [US2] UX review C1 N2: before sending, "Vorbereitung" links "Zum Paket" (FR-005)
- [x] T016 Ask the coordinator (thread T-01a23578-c538-731b-9580-20ee32e62c08) for a UX review with screenshots at 1280 and 360 px (review, released, sent, invitation, closed) and the `pnpm verify` result; fold in its findings
- [x] T017 [GATE] C1 checkpoint: run `pnpm verify`; start the preview and confirm the URL responds; update docs/STATUS.md (checkpoint, spec IDs, commands and outcomes, URL and who can reach it, questions, next action) and the spec in the same commit; write the human gate page specs/006-lead-ablauf/review/C1.md from docs/templates/gate-review.md (≤3 review steps); commit; then **STOP** and wait for an explicit human decision. Do not start later phases until docs/STATUS.md records approval.

---

## Phase 5: User Story 4 - Ein Lead öffnet sich dort, wo es weitergeht (P2) C2

- [ ] T018 [US4] `src/ui/project/LeadList.tsx`: only the link target uses `landingStep(lead)` (layout rule untouched) (FR-010)
- [ ] T019 [US4] Outside review the step 1 page heading is a reading name without "bearbeiten" and Vorbereitung/Paket link to it (research R8) (FR-011)
- [ ] T020 [US4] e2e: list opens review → Prüfen, ready → Paket, sent/interview → Vorbereitung, terminal → Status und Verlauf; read view one click away (FR-010, FR-011)

---

## Phase 6: User Story 6 - Vom Paket zu „Versendet“ (P2) C2

- [ ] T021 [US6] `PackageStep.tsx`: application target per channel (portal link, e-mail, letter address via `letterAddress`), deadline, notes; no target → says so and links to the lead facts (FR-015)
- [ ] T022 [US6] "Als versendet markieren" with date through `applyTransition`; after success focus/landing on Vorbereitung; sent lead shows the date and keeps the download (FR-016, SC-002)
- [ ] T023 [US6] e2e: portal, e-mail, post, other; mark sent without download; history shows the change (FR-015, FR-016, SC-002)
- [ ] T024 C2 behavior of what changed: note write failure keeps input and offers retry; invalid stored note (too long) leads to recovery; keyboard-only note and mark-sent; 360 px no horizontal scroll on all lead pages (FR-014)

### C2 GATE

- [ ] T025 UX review request as T016 for US4/US6
- [ ] T026 [GATE] C2 checkpoint: same procedure as T017 for US4 and US6; **STOP** for an explicit human decision.

---

## Phase 7: User Story 5 - Ruhiger Kopfbereich, Meldungen zur richtigen Zeit (P3) C3

- [ ] T027 [US5] Tell the coordinator before editing `src/ui/state.tsx` / `src/ui/App.tsx` (008 C2 coordination); then success notices clear on route change, notices raised by the change itself stay, error rules unchanged (FR-012, SC-005)
- [ ] T028 [US5] Compact lead header with status badge in `LeadView.tsx`; heading ≤ 320 px from the top at 360 px; long names wrap (FR-013, SC-004)
- [ ] T029 [US5] e2e for notices and header height; update `Status: …` text checks in e2e to the badge

---

## Phase 8: Polish & Acceptance (C3)

- [ ] T030 Accessibility pass on all lead pages: keyboard, focus, axe (SC-006)
- [ ] T031 Run quickstart.md validation; record limits and restart steps in docs/STATUS.md
- [ ] T032 UX review request as T016
- [ ] T033 [GATE] C3 checkpoint: same procedure as T017; request explicit acceptance. **STOP**; never mark accepted without a recorded human decision.

---

## Coverage (analyze, 2026-12-08)

FR-001 T001 T009 T010 T012 · FR-002 T009 T012 · FR-003 T011 · FR-004/005
T005 T008 · FR-006 T002 T005 T008 · FR-007 T010 T014 T015 · FR-008 T004 T015
· FR-009 T014 T015 · FR-010 T018 T020 · FR-011 T019 T020 · FR-012 T027 ·
FR-013 T028 · FR-014 T024 T030 · FR-015 T021 T023 · FR-016 T022 T023 ·
FR-017 T003 T007 T008 · SC-001 T012 · SC-002 T022 · SC-003 T008 · SC-004 T028
· SC-005 T027 · SC-006 T008 T030 · SC-007 T003. No gaps. Noted: US3 (P2) sits
in C1 because the stepper without "Verlauf" needs it (plan.md).

## Dependencies & Execution Order

- Phase 1 blocks all stories. In C1: US2 → US1 → US3, then T016–T017.
- GATE tasks block every later task until docs/STATUS.md records a decision.
- [P]: none marked; the stories share `LeadView.tsx`, `de.ts` and `style.css`.
- Commit after each finished story (AGENTS.md project working rules).

## Implementation Strategy

Full mode: Foundational + US2 + US1 + US3 → C1 GATE, **STOP**; after approval
US4 + US6 → C2 GATE, **STOP**; then US5 + polish → C3 GATE, **STOP**.
