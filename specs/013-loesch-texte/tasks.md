---

description: "Tasks for 013-loesch-texte"
---

# Tasks: Lösch-Texte nennen, was wirklich gelöscht wird

**Input**: Design documents from `/specs/013-loesch-texte/`

**Prerequisites**: plan.md, spec.md

**Tests**: MANDATORY (constitution VIII). Unit tests for both catalog
prompts; Playwright for the texts in the running app and the box in view.

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: User Story 1 - Lead löschen nennt nur, was der Lead hat (Priority: P1)

**Goal**: The lead delete prompt lists only the parts the lead has, with correct counts.

**Independent Test**: empty and full lead in the lead list; compare with FR-002; cancel.

- [x] T001 [US1] src/ui/i18n/index.test.ts: exact `leads.deletePrompt` texts for no parts, 1 comment only, 2 comments + note + 2 packages + cover PDF, note + cover PDF only, 1.000 comments + 1 package (FR-001, FR-002, FR-005, SC-001); see them fail on the old signature/text
- [x] T002 [US1] src/ui/i18n/de.ts, src/ui/project/LeadList.tsx: `leads.deletePrompt(company, { comments, note, packages, coverPdf })`, parts joined with `Intl.ListFormat`, "Entfernt wird"/"Entfernt werden" by count (FR-001, FR-002, FR-005, plan R1)
- [x] T003 [US1] e2e/013-loesch-texte.spec.ts: lead list texts for a fresh lead (US1 AS1) and a lead with 2 comments, a note, saved packages and the cover PDF (US1 AS2), box in view at 360 and 1280 px, focus on "Abbrechen" (SC-003, SC-004, FR-006); e2e/007-lead-list-widths.spec.ts expects the empty-lead text

## Phase 2: User Story 2 - Projekt löschen nennt alles, was mit den Leads verschwindet (Priority: P2)

**Goal**: The project delete prompt lists links, answers, leads and the leads' parts (notes included) only when present.

**Independent Test**: empty and full project on the home page; compare with FR-004; in view at 360 and 1280 px.

- [x] T004 [US2] src/ui/i18n/index.test.ts: exact `home.deletePrompt` texts for an empty project, 1 link + 1 answer + 1 lead, and the full example of US2 AS2 (FR-003, FR-004, SC-002); see them fail first
- [x] T005 [US2] src/ui/i18n/de.ts, src/ui/Home.tsx: `home.deletePrompt(project, { links, responses, leads, comments, notes, packages, coverPdfs })`, lead counts summed in Home over the project's leads (FR-003–FR-005, plan R2)
- [x] T006 [US2] e2e/013-loesch-texte.spec.ts: empty project text (US2 AS1) and the full project text (US2 AS2 shape) on the home page, box in view at 360 and 1280 px with > 15 px room, focus on "Abbrechen" (SC-003, SC-004, FR-006); e2e/c3-manage.spec.ts ("1 Lead", "1 gespeicherte Antwort" still hold, unchanged) green; e2e/011-bestaetigungen-hinweise.spec.ts unchanged and green

---

## Phase 3: Polish & Acceptance (C3)

- [x] T007 Run `pnpm verify`; capture both confirmations empty and full at 360 and 1280 px; start a preview portal; send URL, gate page and captures to the coordinator thread for the UX review and fold in blocker and should-fix findings
- [x] T008 [GATE] C3 checkpoint: same procedure as AGENTS.md "Checkpoints and handoff" (run `pnpm verify`; local review with speckit-reviewer instructions; check the preview URL; update docs/STATUS.md and the spec in the same commit; write specs/013-loesch-texte/review/C3.md from docs/templates/gate-review.md, ≤3 steps; commit); request explicit acceptance. **STOP**; never mark accepted without a recorded human decision. Ship mode `auto-merge` (AGENTS.md owner rule); before shipping rebase on `origin/main` and rerun `pnpm verify`.

---

## Dependencies & Execution Order

T001 → T002 → T003 (US1, one commit) → T004 → T005 → T006 (US2, one
commit) → T007 → T008. Both stories edit `de.ts`, `index.test.ts` and the
new e2e file, so they run one after the other. No `[ROUTINE]` tasks: the
change is small and wording-sensitive.

## Coverage

| Requirement | Tasks |
| --- | --- |
| FR-001, FR-002 | T001, T002, T003 |
| FR-003, FR-004 | T004, T005, T006 |
| FR-005 | T001, T002, T004, T005 |
| FR-006 | T003, T006 (and the unchanged 011 tests) |
| SC-001 | T001 |
| SC-002 | T004 |
| SC-003 | T003, T006 |
| SC-004 | T003, T006, T007 |
