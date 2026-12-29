---

description: "Tasks for 012-status-verlauf-aufraeumen"
---

# Tasks: Status und Verlauf aufräumen

**Input**: Design documents from `/specs/012-status-verlauf-aufraeumen/`

**Prerequisites**: plan.md, spec.md

**Tests**: MANDATORY (constitution VIII). Unit tests for the catalog
formatters; Playwright for dates across pages and for focus and announcement.

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: User Story 1 - Jedes Datum sieht gleich aus (Priority: P1)

**Goal**: Every date the app formats reads like "1. Dez. 2026", with time "14. Jan. 2027, 10:30"; letter and input fields unchanged.

**Independent Test**: one journey over Paket, Verlauf, Vorbereitung, Start, lead list (cards and table) and the upload pages.

- [x] T001 [US1] src/ui/i18n/index.test.ts: formatter tests for `format.date` ("2026-12-01" → "1. Dez. 2026", "2026-09-30" → "30. Sept. 2026"), `format.dateTime` ("2027-01-14T10:05" → "14. Jan. 2027, 10:05"), `format.timestamp` and `format.day` (local zone); letter `Datum` and `Geburtsdatum` unchanged (FR-001, FR-002, FR-005)
- [x] T002 [US1] src/ui/i18n/de.ts, src/ui/i18n/index.tsx: one short-month style in `format` (`date`, `day`, `dateTime`, `timestamp`); remove `format.shortDate`, `leads.activityDate`, `leads.nextShort`; letter formatters `letter.date`, `letter.birthDate` used by `letterFormatter` (FR-001, FR-002, FR-005, plan R1)
- [x] T003 [US1] src/ui/lead/PackageStep.tsx, src/ui/project/LeadList.tsx: callers use `format.date`, `format.day`, `format.dateTime`; the lead list shows the same appointment text in every layout (FR-001–FR-003)
- [x] T004 [US1] e2e/012-status-verlauf.spec.ts: a sent date, an interview and a comment, then Paket, Verlauf, Vorbereitung, Start, lead list as cards and table, CV upload: every date in the new form, none in "01.12.2026" or "1. Dezember 2026" form; date inputs unchanged (SC-001, FR-004). Update old date text in e2e/006, e2e/007, e2e/c3-lifecycle; the 009 width expectations follow T005
- [x] T005 [US1] Run e2e/007-lead-list-widths.spec.ts (007, 009, 010 tests) and record in docs/STATUS.md (SC-002, FR-003, plan R2); if 009 SC-002 fails, stop and ask the owner. **Asked 2026-12-13**; owner chose A on 2026-12-15 (full table with long names from 1020 px)

## Phase 2: User Story 2 - Nach einer Statusänderung zeigt die Seite den neuen Stand ohne doppelte Karte (Priority: P2)

**Goal**: No "Aktueller Stand" card; the next interview below the heading; focus on the `h1` after a change, notice and chip in view, announced.

**Independent Test**: keyboard status change at 360 and 1280 px.

- [x] T006 [US2] e2e/012-status-verlauf.spec.ts: at 360 and 1280 px, scroll to "Versendet", activate it by keyboard: the `h1` "Status und Verlauf" is focused, the `role="status"` region has "Status geändert: Versendet.", notice, status chip and `h1` are in the viewport; same after "Einladung eintragen"; no "Aktueller Stand" and no "Aktuell:"; "Nächste Einladung" directly after the `h1` (SC-003, FR-006–FR-009). Record that it fails on `origin/main` (`41fd5c3`)
- [x] T007 [US2] src/ui/lead/HistoryView.tsx, src/ui/i18n/de.ts: remove the card and its strings; next interview paragraph below the `h1`; `h1` ref with `tabIndex={-1}`, focus with `preventScroll`, then scroll `main`'s top into view only when it is above the window (FR-006–FR-009, plan R3)
- [x] T008 [US2] e2e/c2-a11y.spec.ts: the focus expectation names the `h1`; measure "Status ändern" at 360 px before and after (SC-004) and record in docs/STATUS.md

---

## Phase 3: Polish & Acceptance (C3)

- [x] T011 [US1] UX review S1: src/ui/i18n/de.ts `format.freeDate` shows deadline and start in the app's form only when the whole text is one valid date ("TT.MM.JJJJ", "T. Monat JJJJ"); used in src/ui/lead/LeadSections.tsx (Prüfen, Vorbereitung) and src/ui/lead/PackageStep.tsx; unit edge cases in src/ui/i18n/index.test.ts; e2e Paket with both forms, free text and an invalid date in e2e/012-status-verlauf.spec.ts (FR-005)
- [x] T012 [US2] Owner 2026-12-15: src/ui/style.css excludes radios from the text-input rule, so "Vor Ort"/"Online" are normal circles with the label beside them; e2e/012-status-verlauf.spec.ts measures radio and label at 360 and 1280 px and fails on the old rule (FR-011)
- [x] T009 Run `pnpm verify`; capture the affected states at 360 and 1280 px; start a preview portal; send URL, gate page and captures to the coordinator thread for the UX review and fold in blocker and should-fix findings
- [x] T010 [GATE] C3 checkpoint: same procedure as AGENTS.md "Checkpoints and handoff" (run `pnpm verify`; local review with speckit-reviewer instructions; check the preview URL; update docs/STATUS.md and the spec in the same commit; write specs/012-status-verlauf-aufraeumen/review/C3.md from docs/templates/gate-review.md, ≤3 steps; commit); request explicit acceptance. **STOP**; never mark accepted without a recorded human decision. Ship mode `auto-merge` (AGENTS.md owner rule); before shipping rebase on `origin/main` (Feature 011) and rerun `pnpm verify`.

---

## Phase 4: Fix after acceptance (bug within the spec)

- [x] T013 [US1] Coordinator 2026-12-29 (owner: "Alles wie empfohlen"): `main` `ff9ca7b` failed 009 SC-003 on 28 Dec 2026 (314 px > 300): the activity date "28. Dez. 2026" took 2 px from "Stelle", which wrapped to three lines. e2e/007-lead-list-widths.spec.ts runs every test on a fixed clock at the widest date "30. Sept. 2028" and checks SC-003 on that day and on 28 Dec 2026; src/ui/style.css drops the outer padding of the full table (not the compact one) so "Stelle" gains 16 px and the tested switch points stay (009 SC-001–SC-003, 012 FR-003, SC-002). Record that the SC-003 tests and the 850/1020 px boundaries fail on `ff9ca7b` with that clock

---

## Dependencies & Execution Order

T001 → T002 → T003 → T004 → T005 (US1, one commit) → T006 → T007 → T008
(US2, one commit) → T009 → T010. Both stories edit `de.ts` and
`HistoryView.tsx`, so they run one after the other. No `[ROUTINE]` tasks:
the catalog change is cross-cutting and the rest is small.

## Coverage

| Requirement | Tasks |
| --- | --- |
| FR-001, FR-002 | T001, T002, T003, T004 |
| FR-003 | T003, T005 |
| FR-004 | T004 |
| FR-005 | T001, T002, T011 |
| FR-006, FR-007 | T006, T007 |
| FR-008, FR-009 | T006, T007, T008 |
| FR-011 | T012 |
| FR-010 | T005, T009 (existing 360 px and axe tests) |
| SC-001 | T004 |
| SC-002 | T005, T013 |
| SC-003 | T006 |
| SC-004 | T008 |
| SC-005 | T009, T010 |
