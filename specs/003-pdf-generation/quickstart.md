# Quickstart: validate the PDF generation spike

Prerequisites: Node 24.21.0, pnpm 10.34.7, `pnpm install --frozen-lockfile`,
Playwright Chromium, network access to github.com for the one-time engine
fetch (build time only).

1. `node scripts/fetch-office-engine.mjs` → `public/office/` holds the engine
   files; every SHA-256 matches the pinned list (re-run prints "up to date").
2. `pnpm build && pnpm preview --host 127.0.0.1 --port 4173`.
3. In the app: set up profile and both templates (synthetic ones from
   `specs/003-pdf-generation/fixtures/`), create a project and a lead.
   - Cover letter step → "Als PDF herunterladen": first time shows the one-time
     reload notice, then progress, then a PDF with today's date.
   - Setup → CV "Als PDF herunterladen": PDF with today's date where the
     template has `{Datum}`.
   - Package step → tick "Anschreiben und Lebenslauf neu erzeugen" → ZIP
     contains a package whose first pages are the generated documents.
4. `pnpm test:e2e e2e/pdf-generation.spec.ts` → real-engine conversion, page
   count, zero foreign requests, unsupported-engine message, existing flow
   unchanged.
5. `node scripts/compare-fidelity.mjs` (needs the owner's Word PDFs in
   `fixtures/word/`) → side-by-side PNGs and a page-break table for the gate.
6. `KANDIDU_E2E_PORT=4191 pnpm verify` exits 0.

Expected numbers to record (SC-002, SC-004): engine transfer size, first load
time, warm conversion time per document, initial bundle size before/after.
