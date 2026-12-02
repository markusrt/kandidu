---

description: "Tasks for 005-lead-pruefen-lesen"
---

# Tasks: Lead prüfen: erst lesen, bei Bedarf bearbeiten

**Input**: Design documents from `/specs/005-lead-pruefen-lesen/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/review-sections.md

**Tests**: MANDATORY (constitution VIII). Unit tests for the new domain rule
(`sameAddress`); Playwright journeys per story on desktop Chrome and Pixel 7,
with axe in read and edit state; existing journeys follow the new interaction.

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: Foundational

- [x] T001 Add fixture `src/llm/fixtures/valid-review-lead.txt` (four fixed links, four sources, Markdown in process and research, postal address equal to the company address) and record the baseline height in plan.md (SC-001)
- [x] T002 Create `src/ui/lead/reviewEdit.tsx`: optional `ReviewEditContext` (`save(patch)`, dirty registry feeding `useUnsavedGuard`), `EditableSection` (h2, read view, "Bearbeiten: <name>", editor with "Speichern"/"Verwerfen", focus return, alert for errors); read-only without provider (FR-001, FR-006, FR-014, FR-015, FR-016)

---

## Phase 2: User Story 1 - Links und Quellen in einer Zeile (P1)

- [x] T003 [US1] Rewrite `src/ui/lead/LeadLinks.tsx`: one row per fixed link (label + link in a new tab, "hinzufügen" when empty, invalid value as text with error) and per source (title as link, else the URL); per-row edit/save/discard; add and remove sources; 20-source limit with reason (FR-002, FR-003)
- [x] T004 [US1] Catalog keys in the `review.links` section of `src/ui/i18n/de.ts`; styles in a 005 block of `src/ui/style.css` (one line, wrap inside the card)
- [x] T005 [US1] e2e: links open in a new tab by click and keyboard, a source title edit that survives removing another source, duplicate source message (`e2e/005-lead-pruefen-lesen.spec.ts`); edit a link, add and remove a source, reload, invalid link error (`e2e/c3-feedback.spec.ts`); update `e2e/c2-a11y.spec.ts`, `e2e/c2-mobile.spec.ts` to the row interaction

---

## Phase 3: User Story 2 - Texte gerendert lesen (P1)

- [x] T006 [US2] `MarkdownSection` (process, research) and `MotivationSection` in `src/ui/lead/LeadSections.tsx`: formatted read view, raw text with Markdown hint in edit, paragraph count and warning (FR-004, FR-005)
- [x] T007 [US2] e2e: formatted research with links in a new tab without a click; edit, save, discard; empty text "noch kein Text"; update `e2e/c1-lead-journey.spec.ts`

---

## Phase 4: User Story 3 - Abweichende Postanschrift (P2)

- [x] T008 [US3] `sameAddress` in `src/domain/letterData.ts` with tests in `src/domain/letterData.test.ts` (case, whitespace, missing parts, country ignored) (FR-008)
- [x] T009 [US3] `ApplicationSection`: recipient of the letter, postal fields only when differing or added, explanation, profile-address confirmation, remove (FR-007, FR-009, FR-011)
- [x] T010 [US3] Prompt sentence in `src/ui/i18n/de.ts` (`application` line): postal address only when it differs (FR-010); test in `src/ui/prompt.test.ts`
- [x] T011 [US3] e2e: no postal fields for equal address; differing address shown with letter hint and in the DOCX; own address warns before saving

---

## Phase 5: User Story 4 - Übrige Angaben abschnittsweise (P2)

- [x] T012 [US4] `PositionSection`, `CompanySection`, `ContactSection`, `SalutationSection`; ReviewStep composes all sections; required-field messages (FR-012, FR-013)
- [x] T013 [US4] e2e: empty optional values take no space; edit a section, clear a required field, message names it; unsaved guard with an open section; SC-001 height; update `e2e/c3-feedback.spec.ts` (Stelle), `e2e/c2-backup.spec.ts`, `e2e/design.spec.ts` (`e2e/c3-manage.spec.ts` needed no change: heading unchanged)

---

## Phase 6: User Story 5 - Freigegebenen Lead lesen (P3)

- [x] T014 [US5] Released lead: no provider, heading for reading, locked notice; e2e: formatted, clickable, no buttons or fields (FR-014, SC-005)

---

## Phase 7: Polish & Acceptance (C3)

- [x] T015 Accessibility and 360 px: keyboard-only edit of a link and a text, focus return, axe in read and edit state, no horizontal scroll (FR-016, SC-006)
- [x] T016 Run quickstart.md validation; record limits in docs/STATUS.md
### C3 feedback (2026-12-02, `feedback/C3.md`)

- [x] T018 [US1] Fixed link rows: the label is the link (new tab, full address as `title`), the host follows muted; empty → label text, "nicht angegeben", pencil; invalid → label text with error; source rows: title (else shortened address) as link, host after a titled source; a pencil icon button replaces the row "Bearbeiten" text button (accessible name per row, ≥ 24 px target, 44 px on coarse pointers, visible focus, focus returns to it); drop the 43.5rem stacking rule in `src/ui/style.css` (FR-002, FR-003)
- [x] T019 [US1] e2e: link names are labels/titles, host shown, no raw address as text, pencil opens the row and gets focus back, empty fixed link shows "nicht angegeben", one line and no horizontal scroll at 1280/800/560/360 px and with 200 % text; update `e2e/c3-feedback.spec.ts` link-name selectors (FR-002, FR-003, SC-006)

- [ ] T017 [GATE] C3 checkpoint: run `pnpm verify`; start the preview and confirm the URL responds; update docs/STATUS.md (checkpoint, spec IDs, commands and outcomes, URL and who can reach it, questions, next action) and the spec in the same commit; write the human gate page specs/005-lead-pruefen-lesen/review/C3.md from docs/templates/gate-review.md (≤3 review steps); commit; request explicit acceptance. **STOP**; never mark accepted without a recorded human decision.

---

## Dependencies & Execution Order

T001–T002 → US1 → US2 → US3 → US4 → US5 → Polish → GATE. One story at a time,
one commit per story.
