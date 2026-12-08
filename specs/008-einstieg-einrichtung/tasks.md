---

description: "Tasks for 008-einstieg-einrichtung"
---

# Tasks: Einstieg und Einrichtung verständlich

**Input**: Design documents from `/specs/008-einstieg-einrichtung/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/ui.md, quickstart.md

**Tests**: MANDATORY (constitution VIII). Every story phase includes unit tests for
domain behavior and failure paths, plus Playwright coverage for the user journey.

**Delivery Mode**: Full (C1 = US5, C2 = US1 + US2, C3 = US3 + US4; plan.md)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

- **[P]**: Can run in parallel (different files, no dependencies)
- **[Story]**: Which user story this task belongs to
- **[ROUTINE]**: Fully specified; may be delegated (AGENTS.md, Model routing)

No setup or foundational phase: the stack, catalog, and test harness exist.

---

## Phase 1: User Story 5 - Erster Durchlauf nur mit den Demo-Vorlagen (Priority: P1) 🎯 C1 Risky core

**Goal**: release and package work with the demo templates; upload > own > demo.

**Riskiest assumption tested**: the demo templates are a full source for
release, package, and drift without a schema change, and leads released
before the update behave as before.

**Independent Test**: quickstart scenarios 1–3.

### Tests for User Story 5

- [x] T001 [P] [US5] Unit tests for `documentSource` (all rows of data-model "DocumentSource", FR-018) in src/domain/documents.test.ts
- [x] T002 [P] [US5] Unit test: two demo builds a few seconds apart give identical bytes; a changed paragraph gives different bytes (research R3) in src/files/demoTemplates.test.ts
- [x] T003 [US5] Unit tests in src/domain/lifecycle.test.ts: release with a demo-template hash for the cover letter and CV succeeds; still needs confirmation, a valid hash, and no gaps (FR-017). Done: the domain gate is source-agnostic; the existing test "releases without any upload and records the template hashes" covers it, no duplicate added
- [x] T004 [US5] e2e/008-demo-pdf.spec.ts: demo-only journey to ZIP with today's date on every page and the demo CV warning on release and package (SC-007, FR-017–FR-019); demo → own switch warns as drift (FR-020); no-engine browser needs uploads (US5 scenario 5); axe on release and package; 360 px without horizontal scroll
- [x] T005 [US5] Rewrite the 003/001 e2e tests whose asserted behavior US5 changes on purpose (missing CV blocks release; package "Lebenslauf-PDF fehlt"; "Noch kein Anschreiben-PDF"; deleted template "fehlt"; "Aus deiner Vorlage erzeugt" wording) in e2e/c1-lead-journey.spec.ts, e2e/c2-evidence.spec.ts, e2e/c3-lifecycle.spec.ts, e2e/pdf-generation.spec.ts, keeping what each test proves where it still applies

### Implementation for User Story 5

- [x] T006 [US5] Add `documentSource` to src/domain/documents.ts; update the `GateInput`/`confirmGate` contract comments in src/domain/lifecycle.ts to "active template" (FR-017, FR-018)
- [x] T007 [US5] Fixed local ZIP date in `buildDocx`, src/files/ooxml.ts (research R3)
- [x] T008 [US5] src/ui/lead/letterSources.ts: hash the active template (own or demo) for release; drift compares the active template for every recorded kind without upload (FR-020); a hook for the active template's tags (research R4)
- [x] T009 [US5] src/ui/lead/GateStep.tsx: sources via `documentSource`; demo cover gaps; demo CV warning with link to templates (open and released view); "Erzeugte Fassung verwenden" wherever the browser can generate; remove the unreachable "weder PDF noch Vorlage" branch (contracts/ui.md "Release")
- [x] T010 [US5] src/ui/lead/PackageStep.tsx: generate every kind without upload; own/demo notices; demo CV warning; remove the unreachable "fehlt" blocks (contracts/ui.md "Package")
- [x] T011 [US5] src/ui/setup/CvStep.tsx: no-upload and delete texts per source (contracts/ui.md "CV step")
- [x] T012 [US5] Catalog: sections gate, package, cv in src/ui/i18n/de.ts; remove keys that became unreachable
- [x] T013 [US5] Note in specs/003-pdf-generation/spec.md that 008 FR-017 changes FR-014, FR-015, FR-017

### C1 GATE

- [x] T014 UX review by the coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08: send branch, portal URL, screenshots of release and package with demo templates at 1280 px and 360 px; fold in its blocker and should-fix findings
- [x] T015 [GATE] C1 checkpoint: run `pnpm verify`; start `pnpm dev --host 127.0.0.1 --port 5173 --strictPort` and confirm the URL responds; update docs/STATUS.md (checkpoint, spec IDs, commands and outcomes, URL and who can reach it, questions, next action) and the spec in the same commit; write the human gate page specs/008-einstieg-einrichtung/review/C1.md from docs/templates/gate-review.md (≤3 review steps); commit; then **STOP** and wait for an explicit human decision. Do not start later phases until docs/STATUS.md records approval.

---

## Phase 2: User Story 1 - In einer Minute verstehen, was Kandidu tut (Priority: P1) C2

**Goal**: the start page explains Kandidu and has exactly one first action.

**Independent Test**: empty browser; intro, four steps, terms, privacy sentence, one primary action.

- [x] T016 [US1] src/ui/Intro.tsx with catalog section `intro` in src/ui/i18n/de.ts (FR-001, FR-002); route `#/so-funktionierts` in src/ui/router.tsx and src/ui/App.tsx
- [x] T017 [US1] src/ui/Home.tsx: order and primary action per data-model "Start page mode" (FR-001, FR-003)
- [x] T018 [US1] e2e/008-start.spec.ts: intro without projects (≤3 sentences, 4 steps, terms), exactly one primary action, projects first with the intro link, deleting the last project shows the intro again (same rule as a data reset, which is not tested separately); axe; 360 px

## Phase 3: User Story 2 - Die Einrichtungsliste stimmt und sagt, was zu tun ist (Priority: P1) C2

**Goal**: setup items are true, explain the next action, and disappear when done.

**Independent Test**: the four states of US2.

- [x] T019 [P] [US2] Unit tests for `setupItems` (four US2 states, no-engine CV, recommended cover letter never blocks) in src/domain/setup.test.ts
- [x] T020 [US2] src/domain/setup.ts `setupItems` (FR-004–FR-007, data-model "SetupItem")
- [x] T021 [US2] src/ui/Home.tsx setup list: badge as text, one sentence per item and source, link to the step; hidden when required done (FR-004–FR-007); catalog `home`; styles in the 008 block of src/ui/style.css
- [x] T022 [US2] e2e/008-start.spec.ts: the four US2 states, delete the CV PDF brings the block back (FR-007), SC-002, SC-003

### C2 GATE

- [x] T023 UX review by the coordinator thread: start page without data, with open and with completed setup (1280 px and 360 px); fold in blocker and should-fix findings
- [ ] T024 [GATE] C2 checkpoint: same procedure as T015 for US1–US2; **STOP** for an explicit human decision.

---

## Phase 4: User Story 3 - Vorlagen aufgeräumt (Priority: P2) C3

- [ ] T025 [US3] src/ui/setup/TemplatesStep.tsx: benefit intro, state first, numbered demo steps with the next one primary, own card with "Vorlage ersetzen" primary, secondary download/remove, placeholders in `<details>` (FR-008–FR-010); catalog `templates`; styles
- [ ] T026 [US3] Remove "Platzhalter" from the nav in src/ui/App.tsx; keep `#/platzhalter` (FR-011)
- [ ] T027 [US3] e2e/008-setup.spec.ts: demo card and own card states, one primary per card (SC-004), placeholders collapsed, rejected upload keeps state, long file name at 360 px, `#/platzhalter` still works; existing template e2e tests adjusted (FR-015, FR-016)

## Phase 5: User Story 4 - Persönliche Daten und Lebenslauf-Schritt ohne Stolpern (Priority: P3) C3

- [ ] T028 [P] [US4] src/ui/setup/ProfileStep.tsx: PLZ/Ort row, one primary "Speichern und weiter" (FR-012)
- [ ] T029 [P] [US4] src/ui/setup/CvStep.tsx and src/ui/setup/SetupView.tsx: heading and stepper label per source (FR-013)
- [ ] T030 [P] [US4] src/ui/project/PromptStep.tsx and `prompt.afterCopy`: what to do in the model and what to bring back (FR-014)
- [ ] T031 [US4] e2e/008-setup.spec.ts: setup start to first project with only primary actions (SC-005), keyboard; flows.ts helpers adjusted where the profile button changed

## Phase 6: Polish & Acceptance (C3)

- [ ] T032 Accessibility and localization pass over all changed screens (FR-016, SC-006)
- [ ] T033 Run quickstart.md validation
- [ ] T034 UX review by the coordinator thread: templates page (demo and own), full start page set, release and package (1280 px and 360 px); fold in blocker and should-fix findings
- [ ] T035 [GATE] C3 checkpoint: same procedure as T015; request explicit acceptance, including SC-001 with test persons and the two spec assumptions to veto. **STOP**; never mark accepted without a recorded human decision.

---

## Dependencies & Execution Order

- Phase 1 (US5) → C1 GATE → ship (006 may start) → Phases 2–3 → C2 GATE → Phases 4–6 → C3 GATE.
- US2's list reads `documentSource` from US5. US1 and US2 share Home.tsx: one at a time, US1 first.
- Within a story: domain tests and code before UI, e2e last.
- Never parallelize across a GATE.

## Notes

- No task is tagged [ROUTINE]: every task changes a rule or a shared screen.
- Commit each finished story as one slice.
