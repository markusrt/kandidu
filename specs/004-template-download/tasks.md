---

description: "Tasks for 004-template-download"
---

# Tasks: Eigene Vorlagen wieder herunterladen

**Input**: Design documents from `/specs/004-template-download/`

**Prerequisites**: plan.md, spec.md

**Tests**: MANDATORY (constitution VIII). The behavior lives entirely in one UI
component over existing store and download helpers, so a Playwright journey
proves it end to end (bytes, file name, reload, removal, read failure,
keyboard, 360 px). No new domain or boundary code, so no new unit test.

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: User Story 1 - Aktive eigene Vorlage herunterladen (Priority: P1)

**Goal**: Each template card with an active own template offers a download of
the stored file.

**Independent Test**: upload own CV template, reload, download; bytes and file
name equal the upload.

- [x] T001 [US1] Add catalog key `templates.downloadOwn` ("Eigene Vorlage herunterladen") to src/ui/i18n/de.ts (FR-001, FR-006)
- [x] T002 [US1] In src/ui/setup/TemplatesStep.tsx render a secondary button "Eigene Vorlage herunterladen" in the card actions only when `record` exists; on click read `store.readFile(record.fileId)` inside `useTask().run` and call `downloadBytes(bytes, record.fileName, DOCX_MIME)`; errors go through `fail` (FR-001–FR-005)
- [x] T003 [US1] e2e/004-template-download.spec.ts: (a) no own-template button with demos only (FR-003); (b) upload own CV template, reload, download via keyboard: same bytes and name, Anschreiben card has no button (FR-001, FR-002, SC-001, SC-002); (c) after removal the button is gone (FR-003); (d) stored file deleted from IndexedDB → error message, no download, template still active (FR-004); no foreign requests (FR-005); axe on the page (FR-006)

---

## Phase 2: Polish & Acceptance (C3)

- [x] T004 Run `pnpm verify` (SC-003) and check the card at 360 px
- [x] T005 [GATE] C3 checkpoint: run `pnpm verify`; start the preview and confirm the URL responds; update docs/STATUS.md (checkpoint, spec IDs, commands and outcomes, URL and who can reach it, questions, next action) and the spec in the same commit; write the human gate page specs/004-template-download/review/C3.md from docs/templates/gate-review.md (≤3 review steps); commit; request explicit acceptance. **STOP**; never mark accepted without a recorded human decision.

---

## Dependencies & Execution Order

T001 → T002 → T003 → T004 → T005. No parallel work; one story.
