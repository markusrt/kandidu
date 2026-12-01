# Quickstart: validate PDF generation (spike US1, US2, US3)

Prerequisites: Node 24.21.0, pnpm 10.34.7, `pnpm install --frozen-lockfile`,
Playwright Chromium, `xz` (the engine is checked in under
`vendor/libreoffice-wasm/`, ADR 012).

1. `node scripts/unpack-office-engine.mjs` → `public/office/lo/` holds the
   engine files, LICENSE.txt and NOTICE.txt; every SHA-256 matches the pinned
   list (a re-run keeps matching files).
2. `pnpm build && pnpm preview --host 127.0.0.1 --port 4173`.
3. In the app: set up profile and both templates (synthetic ones from
   `specs/003-pdf-generation/fixtures/`), create a project and a lead.
   - Cover letter step → "Als PDF herunterladen": first time shows the one-time
     reload notice, then progress, then a PDF with today's date.
   - Setup → CV "Als PDF herunterladen": PDF with today's date where the
     template has `{Datum}`.
   - US2: Freigabe without any upload → the step says both documents are
     generated at package time; a template placeholder without value blocks
     the release. Package step → "Aus deiner Vorlage erzeugt, mit heutigem
     Datum" → ZIP with both documents dated today. Replace a template →
     warning "Seit der Freigabe wurde die Vorlage geändert".
   - US3: upload a cover letter PDF in review → package uses it ("Datum
     bleibt fest"); "Erzeugte Fassung verwenden …" removes it again.
4. `pnpm test:e2e e2e/pdf-generation.spec.ts` → real-engine conversion, page
   count, zero foreign requests, unsupported-engine message, release without
   upload with a package one day later (`page.clock`), uploads win, switch
   back to the generated letter, keyboard-only journey.
5. `node scripts/compare-fidelity.mjs` (needs the owner's Word PDFs in
   `fixtures/word/`) → side-by-side PNGs and a page-break table for the gate.
6. `KANDIDU_E2E_PORT=4191 pnpm verify` exits 0.

Expected numbers to record (SC-002, SC-004): engine transfer size, first load
time, warm conversion time per document, initial bundle size before/after.
