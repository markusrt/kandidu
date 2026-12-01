# Implementation Plan: Kandidu – PDF generation in the browser (spike)

**Branch**: `003-pdf-generation` | **Date**: 2026-11-30 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-pdf-generation/spec.md`

**Delivery Mode**: **Spike (C1)** — the central question (can an in-browser
DOCX→PDF engine render the owner's own Word templates faithfully, fast enough,
without foreign requests, under Kandidu's CSP and on GitHub Pages?) has an open
outcome. The spike covers US1 only and ends at a C1 GATE with a go/no-go result.
**After the go (2026-12-01): Light (C3)** for US2 (release without upload) and
US3 (upload as fallback). Reason: the engine is proven and shipped; US2/US3
change the existing gate and package flow along decided rules (spec
Clarifications 2026-12-01) without a new open question, so one C3 gate
suffices. See "US2/US3 design" below.

## Summary

Add an optional, lazily loaded PDF converter: LibreOffice compiled to
WebAssembly, running in a dedicated Web Worker on Kandidu's own origin. The
existing `renderTemplate` fills the DOCX (with today's date as `{Datum}`, now
also in the CV); the converter turns the bytes into a PDF. The spike adds two
entry points without changing the existing flow: "Als PDF herunterladen" next
to both DOCX downloads, and on the package step an option to build the package
with freshly generated cover letter and CV PDFs dated today. Uploads, gate and
stored data stay as they are (FR-010, FR-011).

The spike measures fidelity against Word PDFs of synthetic templates (owner
provides the Word exports), engine size, first-load and conversion time, and
proves zero foreign requests. Licensing of the engine artifacts is part of the
go/no-go (see research R1).

## Technical Context

**Language/Version**: TypeScript 5.9 strict, React 19 (unchanged)

**Primary Dependencies**: existing stack (ADR 001, ADR 009). New, proposed in
[ADR 012](../../docs/adr/012-in-browser-pdf-engine.md):
- LibreOffice 26.8.3 WebAssembly build (MPL-2.0) from
  `Skitionek/serverless-office-converter`, pinned to commit `510d93b` and the
  SHA-256 of each artifact, fetched at build time into `public/office/`
  (git-ignored), never at run time. Its JS glue has no license and is **not**
  reused; Kandidu writes its own worker.
- No `zetajs`: the build's own Embind UNO API (`Module.uno`) is enough; the
  bridge is `public/office/uno.js` (research R2, decided in the spike).
- `coi-serviceworker` (MIT) pattern for cross-origin isolation on GitHub Pages
  (own copy, ~40 lines, research R3).

**Storage**: unchanged; generated PDFs are not stored in the spike (FR-010)

**Testing**: Vitest (CV `{Datum}`, converter error mapping, isolation check);
Playwright Chromium with the real engine (conversion, page count, network
guard, CSP, first-visit isolation reload); existing tests unchanged

**Target Platform**: current desktop Chrome, Edge, Firefox, Safari (FR-013);
phones get a message and keep the upload path. Automated runs: Chromium only.

**Project Type**: single-page web app (Vite), static hosting on GitHub Pages

**Performance Goals**: SC-002 (≤ 30 s first load, ≤ 5 s per document);
SC-004 (initial JS bundle unchanged ± 2 KB except the isolation registration)

**Constraints**: no foreign requests at run time (FR-004, 001 FR-039); CSP
gains only `'wasm-unsafe-eval'` in `script-src` and `worker-src 'self'`;
COOP/COEP headers via service worker because Pages cannot set headers;
GitHub Pages file limit 100 MB (decompressed `soffice.wasm` is 94.5 MB, research
R4); engine reserves ~1 GB wasm memory

**Scale/Scope**: one new `src/files/officePdf.ts` adapter + worker, one service
worker, ~4 UI touch points, one fetch script, CSP and CI changes

## Constitution Check

| Principle | Check | Result |
| --- | --- | --- |
| I Learn before building | Spike settles the riskiest assumption (fidelity, size, isolation) before reshaping the gate | Pass |
| II Do not invent the domain | Fallback, fidelity judgment, devices confirmed (Clarifications 2026-11-30); FR-026 revision is the owner's brief | Pass |
| III Local first | Conversion fully local; engine served from own origin | Pass |
| IV Boundaries | Converter in `src/files` (format adapter, ADR 009 layout); domain change limited to `{Datum}` in CV data; UI imports it lazily | Pass |
| V Usable | Progress, keyboard, error messages from catalog, unsupported-device message (FR-006, FR-007, FR-013) | Pass |
| VI Stack | New engine + service worker departs from ADR 009 → ADR 012 (proposed, owner decides at C1) | Pass (ADR) |
| VII People | No real data committed; synthetic templates only; MPL-2.0, no paid service; license risk of upstream artifacts flagged for the owner | Pass with open risk |
| VIII Tests | Unit + real-engine e2e; failure paths (engine error, no isolation) tested | Pass |
| IX One truth | Spec, plan, tasks, STATUS updated together | Pass |
| X Slices | Spike = one story commit after planning | Pass |
| XI Human control | C1 stop; owner judges fidelity with own templates | Pass |
| XII Language | New strings in `de` catalog; English plan | Pass |

Post-design re-check: unchanged.

## Design approach

1. **Engine assets** — `scripts/fetch-office-engine.mjs` downloads the four
   xz parts and `manifest.json` of the pinned commit, checks SHA-256, and
   decompresses them into `public/office/` (git-ignored). `pnpm build` runs it
   first (cached when hashes match). CI does the same. Whether Kandidu serves
   decompressed files (simple, 146 MB, wasm 94.5 MB under the 100 MB Pages
   limit) or xz parts decompressed in the service worker is measured in the
   spike (R4); start with decompressed files.
2. **Isolation** — `public/coi-sw.js` adds `Cross-Origin-Opener-Policy:
   same-origin` and `Cross-Origin-Embedder-Policy: require-corp` to same-origin
   responses. `src/ui/isolation.ts` registers it only when the person first
   asks for a PDF; if the page is not yet `crossOriginIsolated`, the UI explains
   the one-time reload, reloads, and resumes nothing automatically. Vite dev
   and preview send the headers directly so local runs match.
3. **Converter port** — `src/files/officePdf.ts` exposes
   `convertDocxToPdf(bytes, onProgress)` (contract:
   [contracts/pdf-converter.md](contracts/pdf-converter.md)); it owns one
   lazily started classic worker `public/office/worker.js` (with `thread.js`
   and `uno.js`, because Emscripten's `soffice.js` is a classic script), a
   queue of one job, a timeout, and typed `FileError` codes (`pdf-engine-unsupported`,
   `pdf-engine-load`, `pdf-convert-failed`, `pdf-convert-timeout`).
4. **Date** — `buildCvData(profile, fmt, today)` adds `Datum`; placeholder
   catalog marks `Datum` valid for CV templates; contract
   `specs/001-bewerbungs-mvp/contracts/placeholders.md` gets a note pointing to
   003. One `today` value is taken once per package build (FR-002, edge case
   midnight).
5. **UI (spike entry points)** — "Als PDF herunterladen" next to the cover
   letter DOCX download (`CoverLetterStep`) and the CV DOCX download (setup);
   on `PackageStep` a checkbox "Anschreiben und Lebenslauf neu erzeugen (Datum
   heute)" that, when ticked, swaps the stored cover letter/CV PDFs for freshly
   generated ones in that ZIP only. Missing-value checks (001 FR-025) run first
   as for DOCX downloads. Progress and errors are `role="status"`/`alert`.
6. **Fidelity evidence** — `scripts/make-fidelity-templates.mjs` writes three
   synthetic DOCX templates (Calibri letter, Aptos CV with table and photo,
   Arial two-page CV with header/footer). The owner exports them in Word; the
   spike renders both PDFs to PNG (pdf.js in Playwright) and puts side-by-side
   pages, page counts and break positions on the gate page.

## US2/US3 design (Light, after the go)

Rules from spec Clarifications 2026-12-01 and FR-014–FR-021; data in
[data-model.md](data-model.md) "US2/US3".

1. **Domain gate** (`src/domain/lifecycle.ts`) — `GateInput` becomes
   `{ coverTemplateReady, cvPresent, confirmed, templateHashes }`:
   `coverTemplateReady` = own cover letter template, no missing placeholder
   for this lead, engine not `unsupported` (computed in the UI, FR-014/FR-020);
   `cvPresent` = CV PDF **or** own CV template (FR-015). `gateMissing` reports
   `coverLetter` (no PDF and not template-ready), `cv`, `confirmation`.
   `confirmGate` stores `releasedTemplates` for each kind generated later
   (no upload for it, hash given); `backToReview` drops it together with
   `coverLetterPdf` (FR-016). New `clearCoverLetterPdf(lead, now)` in
   `src/domain/lead.ts`, review only (FR-019). Pure; hashes come from the UI.
2. **Hash** — new `src/files/hash.ts` with `sha256Hex(bytes)` (Web Crypto)
   for the UI. The UI may not import `src/storage/backup.ts`
   (`ui-uses-storage-port`), and storage may import only `zip`/`errors` from
   files (`storage-uses-only-zip-from-files`), so backup keeps its own
   five-line `sha256Hex` instead of loosening a boundary rule.
3. **Package** (`src/ui/lead/PackageStep.tsx`) — the spike checkbox goes away.
   Each package item `cv`/`coverLetter` resolves: uploaded PDF → used as is
   (date fixed, FR-018); else own template → generated with one `today` for
   the whole build (FR-017, FR-002); else blocked with the existing CV warning.
   Missing-placeholder check and "Trotzdem ZIP herunterladen" stay. File names
   are re-dated when anything was generated. When generation is needed and
   `pdfAvailability()` is `needs-reload`, show `PdfEnable`; when
   `unsupported`, explain that an upload is needed and disable the download
   (FR-020). Template-hash mismatch against `lead.releasedTemplates` → a
   warning per kind (FR-017).
4. **Gate** (`src/ui/lead/GateStep.tsx`) — shows "Anschreiben wird beim Paket
   aus deiner Vorlage erzeugt" when template-ready, the upload as optional
   ("eigenes PDF hochladen – hat Vorrang, Datum fest"), "erzeugte Fassung
   verwenden" when an upload and own template exist (FR-019), missing
   placeholders as release blocker with a link to the cover letter step, CV
   status from PDF or template. Released view repeats the source per document
   and the mismatch warning.
5. **CV setup** (`src/ui/setup/CvStep.tsx`) — the CV PDF becomes optional:
   copy says it overrides the template; removing it says the package then
   generates from the template. No change to `TemplatesStep.tsx` (owned by
   feature 004 in a parallel thread).
6. **Storage** — `leadSchema` gains optional `releasedTemplates`;
   `SCHEMA_VERSION` stays 2; fixtures of old data and backups must still load
   (FR-021).
7. **Tests** — domain unit tests for the gate matrix and release hashes;
   schema test for old and new records; e2e (desktop Chromium, real engine)
   for SC-008–SC-011 using `page.clock` for the next-day package and
   `pdfText` for the dates; the unsupported path by stubbing as in the spike.

## Project Structure

### Documentation (this feature)

```text
specs/003-pdf-generation/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/pdf-converter.md
├── checklists/requirements.md
├── fixtures/            # synthetic templates + owner's Word PDFs (no real data)
├── review/C1.md         # gate page
└── tasks.md
```

### Source Code (repository root)

```text
scripts/fetch-office-engine.mjs     # NEW pinned download + SHA-256 + xz decode
scripts/make-fidelity-templates.mjs # NEW synthetic templates
scripts/compare-fidelity.mjs        # NEW PDF → PNG side by side (gate evidence)
public/coi-sw.js                    # NEW COOP/COEP service worker
public/office/                      # NEW git-ignored engine files
src/files/officePdf.ts              # NEW converter port (lazy, worker owner)
src/files/officePdf.test.ts         # NEW error mapping, queue, timeout
src/files/pdfSupport.ts             # NEW availability check (no converter load)
public/office/worker.js             # NEW classic worker hosting soffice.js
public/office/thread.js             # NEW pthread entry (no blob: workers)
public/office/uno.js                # NEW UNO load + writer_pdf_Export
src/ui/PdfButton.tsx                # NEW PDF download / enable / progress
src/files/errors.ts                 # new FileError codes
src/domain/letterData.ts            # Datum in CV data
src/domain/placeholders.ts          # Datum allowed for CV
src/ui/isolation.ts                 # NEW register service worker on demand
src/ui/lead/CoverLetterStep.tsx     # PDF download
src/ui/setup/CvStep.tsx             # CV PDF download
src/ui/lead/PackageStep.tsx         # regenerate option
src/ui/i18n/de.ts                   # new strings
vite.config.ts                      # CSP, dev/preview headers
.github/workflows/ci.yml            # fetch engine before build/e2e
e2e/pdf-generation.spec.ts          # NEW real-engine e2e
docs/adr/012-in-browser-pdf-engine.md
```

**Structure Decision**: single web app; the converter is a `src/files` format
adapter like DOCX/PDF/ZIP (ADR 009); dependency-cruiser rules unchanged
except allowing the worker file.

## Complexity Tracking

| Addition | Why needed | Simpler alternative rejected because |
| --- | --- | --- |
| Service worker | SharedArrayBuffer needs COOP/COEP; GitHub Pages cannot send headers | Single-threaded engine build: none available prebuilt; building LibreOffice WASM ourselves is out of the spike's time box |
| Build-time engine fetch | 30 MB xz / 146 MB raw artifacts | Committing binaries bloats every clone; runtime fetch from GitHub violates FR-004 |
