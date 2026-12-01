# Tasks: Kandidu – PDF generation in the browser (spike)

**Input**: Design documents from `/specs/003-pdf-generation/`

**Prerequisites**: plan.md, spec.md, research.md, data-model.md, contracts/pdf-converter.md

**Tests**: MANDATORY (constitution VIII). Existing tests stay green (SC-006);
new behavior gets unit tests and a real-engine Playwright journey.

**Delivery Mode**: Spike (C1). US2 and US3 are added by `/speckit-tasks` after
the owner's go/no-go.

**Implementation notes (2026-11-30)**: the fail-fast check at T004 passed.
Departures from the task text, recorded in plan.md and STATUS: the worker is
plain JavaScript in `public/office/` (`worker.js`, `thread.js`, `uno.js`)
because Emscripten's `soffice.js` is a classic script loaded with
`importScripts`; no `zetajs` (the LibreOffice Embind API is enough);
`src/files/pdfSupport.ts` holds the availability check so the converter
stays a lazy chunk; `pdfjs-dist` 6.5.438 (Apache-2.0) is a dev dependency
for PDF text checks in e2e and page rendering in compare-fidelity. T012's
Word comparison is pending the owner's Word PDFs. T004/T009 text below is
the plan as written; the progress shows as a visible hint plus one announced
start (no "isolating" phase). After the local review: the package option
appears only for kinds with an own template (never the demo), runs the
missing-value check first ("Trotzdem ZIP herunterladen"), and re-dates the
inner PDF names.

**Time box**: one agent session for Phases 1–3. Fail fast: if T004 cannot
convert a DOCX in Chromium under the built CSP with cross-origin isolation,
stop, skip to T014 and record **No-go** with the evidence.

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: Setup

- [x] T001 Write scripts/fetch-office-engine.mjs: download `web/office-converter/lo/{manifest.json, *.xz.000}` of `Skitionek/serverless-office-converter` commit `510d93b`, check a pinned SHA-256 per file, decompress with `xz` into `public/office/` (git-ignored), skip when hashes match; run it before `vite build` in package.json `build` and in .github/workflows/ci.yml (incl. the Pages deploy job) with an actions cache keyed on the pinned hashes (FR-004, ADR 012)
- [x] T002 [P] [ROUTINE] Write scripts/make-fidelity-templates.mjs that writes three synthetic DOCX templates to specs/003-pdf-generation/fixtures/ (A: one-page cover letter in Calibri 11 with `{Datum}`, address block, motivation loop; B: CV in Aptos with a two-column table, a generated placeholder photo, `{Datum}`; C: two-page CV in Arial with header/footer and a forced page break), all with synthetic data only, following the DOCX generation pattern of src/files/testing/docxFixture.ts (FR-008)
- [x] T003 Update vite.config.ts: CSP `script-src 'self' 'wasm-unsafe-eval'` and `worker-src 'self'`; dev and preview send COOP `same-origin` and COEP `require-corp` unless `KANDIDU_NO_COI_HEADERS=1` (to emulate GitHub Pages) (FR-004, research R5)

---

## Phase 2: Foundational (fail-fast core)

- [x] T004 Implement src/files/officePdf.worker.ts and src/files/officePdf.ts per contracts/pdf-converter.md: lazily start one module worker that loads `office/soffice.js`, bridges to UNO via `zetajs` 1.2.0 (exact, MIT) or a minimal own bridge if the build's Embind allowlist rejects zetajs (research R2), converts DOCX bytes with `writer_pdf_Export`, one job at a time, 60 s timeout discards the worker; map failures to new `FileError` codes `pdf-engine-unsupported`, `pdf-engine-load`, `pdf-convert-failed`, `pdf-convert-timeout` in src/files/errors.ts; allow the worker in .dependency-cruiser.cjs if needed. Smoke proof: fixture A converts in Chromium on `pnpm preview` and the PDF loads with `inspectPdf` (FR-001, FR-004, FR-007)
- [x] T005 [P] Unit tests src/files/officePdf.test.ts with a fake worker: error code mapping for each failure, queue order, timeout discards and restarts the worker, `pdfEngineSupport()` for no `SharedArrayBuffer` / not isolated / ready (FR-007, FR-013)
- [x] T006 Add public/coi-sw.js (adds COOP/COEP to same-origin responses, no caching of app files) and src/ui/isolation.ts (register on demand; if not `crossOriginIsolated`, report `needs-isolation`; reload once after the person confirms; `unsupported` when service workers are unavailable). Prove with `KANDIDU_NO_COI_HEADERS=1` preview that the first request reloads once and then converts (FR-004, FR-013, research R3)

**Checkpoint**: a DOCX converts in Chromium under the production CSP on a header-less static server. Otherwise → No-go path (see time box).

---

## Phase 3: User Story 1 - Kandidu erzeugt Lebenslauf- und Anschreiben-PDF selbst (Priority: P1) 🎯 C1 Spike

**Goal**: both PDFs generated in the app with today's date; existing flow unchanged.

**Riskiest assumption tested**: an in-browser LibreOffice renders Word templates faithfully, fast enough, without foreign requests, under Kandidu's CSP on static hosting.

**Independent Test**: e2e T011 plus the fidelity comparison T012 and the owner's own templates at the gate.

### Tests for User Story 1

- [x] T007 [P] [US1] Extend src/domain/letterData.test.ts: `buildCvData` sets `Datum` to the long German date of the given day; a CV template using `{Datum}` has no missing value; extend the placeholder tests so `Datum` is valid for `cv` (FR-002, FR-003)

### Implementation for User Story 1

- [x] T008 [US1] Add `Datum` to `buildCvData` in src/domain/letterData.ts (new `today` parameter, callers pass `todayIso()`), allow it for CV in src/domain/placeholders.ts, update the `placeholderHelp` text in src/ui/i18n/de.ts and add a note in specs/001-bewerbungs-mvp/contracts/placeholders.md (FR-003)
- [x] T009 [US1] "Als PDF herunterladen" next to the DOCX downloads in src/ui/lead/CoverLetterStep.tsx and src/ui/setup/CvStep.tsx: same missing-value check as the DOCX path, then render + `convertDocxToPdf` (lazy import), progress in a `role="status"` region (isolating / loading % / converting), errors as `role="alert"` naming the upload path; file names as the DOCX names with `.pdf`; all strings in src/ui/i18n/de.ts (FR-001, FR-005–FR-007, FR-013)
- [x] T010 [US1] Package option in src/ui/lead/PackageStep.tsx: checkbox "Anschreiben und Lebenslauf neu erzeugen (Datum heute)"; when ticked, take one `today`, render and convert both templates, and use these PDFs instead of the stored cover letter/CV PDFs for this ZIP only; nothing is stored (FR-002, FR-010, FR-011)
- [x] T011 [US1] e2e/pdf-generation.spec.ts (Chromium, real engine, built app): cover letter PDF download is a valid PDF with ≥ 1 page; CV PDF likewise; package with the option ticked has the generated pages first and today's date in the ZIP/PDF name; no foreign request (existing guard); header-less mode reloads once then converts; forced `pdf-engine-unsupported` (stub `SharedArrayBuffer` away) shows the message and the existing upload still works; existing flow without the option unchanged. Record first-load time, warm conversion time, transfer size (FR-001, FR-002, FR-004, FR-006, FR-007, FR-009, SC-002, SC-003, SC-005)
- [x] T012 [US1] scripts/compare-fidelity.mjs: render Kandidu's PDFs of fixtures A–C and the owner's Word PDFs in specs/003-pdf-generation/fixtures/word/ to PNG with pdf.js in Playwright; output page counts, first words per page, and side-by-side images to specs/003-pdf-generation/review/img/. Until the owner sends the Word PDFs, record the comparison as pending (FR-008, FR-012, SC-001)
- [x] T013 [US1] Measure and record in docs/STATUS.md: engine transfer size from a static server with and without gzip (research R4), initial JS bundle size before/after (SC-004), memory failure behavior in the Pixel 7 project (FR-013)

### C1 GATE

- [x] T014 [GATE] C1 checkpoint (Spike, US1): run `pnpm verify`; start the preview (`pnpm build && pnpm preview --host 127.0.0.1 --port 4173`, plus `KANDIDU_NO_COI_HEADERS=1` variant) and confirm the URL responds; update docs/STATUS.md (checkpoint, spec IDs, commands and outcomes, measurements, URL and who can reach it, questions incl. ADR 012 license risk, next action) and the spec in the same commit; write the human gate page specs/003-pdf-generation/review/C1.md from docs/templates/gate-review.md (≤3 review steps: try own templates, compare with Word, decide go/no-go and ADR 012); record the go/no-go result and evidence; commit; then **STOP** and wait for an explicit human decision. Do not start later phases until docs/STATUS.md records approval.

---

## Dependencies

- T001 → T004 → T006 → T009–T011; T003 before T004's smoke proof.
- T002, T005, T007 can run in parallel with T004.
- T008 before T009/T010. T012 needs T002 and the owner's Word PDFs (not blocking the gate page; pending is recorded).

## Owner input needed during the spike

- Word PDFs of fixtures A–C (export each `.docx` in Word as PDF and send them in the chat). Requested once T002 is done.
