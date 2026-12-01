# ADR 012: In-browser DOCX→PDF engine

Status: accepted for now by the owner at the 003 C1 gate on 2026-12-01
("Ja wir machen erstmal so weiter"); the upstream artifacts are to be
replaced by a self-built LibreOffice WASM checked into the repository.
Besides `soffice.wasm` and `soffice.data`, `soffice.js` (Emscripten loader)
also comes from the upstream build; only the glue in `public/office/` is
our own. Revises 001 FR-026 ("no DOCX→PDF") at the owner's
request of 2026-11-30.

## Context

Kandidu fills Word templates, but the person converts them to PDF in Word or
LibreOffice and uploads the PDFs. The date inside the PDFs is then the day of
conversion, not the day of the application (001 backlog R6). The owner wants
Kandidu to create both PDFs itself with the current date. Constraints: no
server, no foreign requests at run time (001 FR-039), no paid libraries,
static hosting on GitHub Pages.

## Decision (proposed)

- Engine: LibreOffice 26.8.3 compiled to WebAssembly (MPL-2.0), prebuilt
  artifacts from `Skitionek/serverless-office-converter` commit `510d93b`,
  pinned by SHA-256, fetched at build time into `public/office/` and served
  from Kandidu's origin. The repository's unlicensed JS glue is not reused.
- Bridge: the build's own Embind UNO API in `public/office/uno.js` (no
  zetajs; decided in the spike).
- Runs in a dedicated Web Worker, loaded only on the first PDF request.
- Cross-origin isolation through an own service worker adding COOP/COEP,
  registered on demand (one reload).
- CSP: `script-src 'self' 'wasm-unsafe-eval'`, `worker-src 'self'`.
- New `src/files/officePdf.ts` adapter with typed `FileError` codes; the manual
  PDF upload stays as fallback.

## Consequences

- First PDF costs about 45 MB transfer with gzip (146 MB raw; GitHub Pages
  gzips wasm) and a few seconds to start (3.3 s locally, ~20 s through the
  Amp portal including download);
  later uses are cached by the browser.
- A service worker now controls the app's pages; a bug there can affect every
  page, so it only adds headers and never caches app files.
- The build needs network access to github.com once per engine version; CI
  caches the files.
- Fidelity depends on fonts in the build: Calibri/Cambria are substituted
  metric-compatibly, Aptos and custom fonts are not.
- License risk: the artifact repository has no license file. If the owner does
  not accept redistributing these binaries, the go path is a self-built
  LibreOffice WASM (same engine, clean provenance, long CI build) by amending
  this ADR.
- Smartphones may refuse the ~1 GB memory reservation; they get a message and
  the upload path.
