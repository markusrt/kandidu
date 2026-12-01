# ADR 012: In-browser DOCX→PDF engine

Status: accepted. Accepted for now by the owner at the 003 C1 gate on
2026-12-01 ("Ja wir machen erstmal so weiter") with upstream artifacts;
amended on 2026-12-01 to a self-built engine checked into the repository
(owner: "Normales Git, bau die Engine ein"). Revises 001 FR-026 ("no
DOCX→PDF") at the owner's request of 2026-11-30.

## Context

Kandidu fills Word templates, but the person converts them to PDF in Word or
LibreOffice and uploads the PDFs. The date inside the PDFs is then the day of
conversion, not the day of the application (001 backlog R6). The owner wants
Kandidu to create both PDFs itself with the current date. Constraints: no
server, no foreign requests at run time (001 FR-039), no paid libraries,
static hosting on GitHub Pages.

## Decision

- Engine: LibreOffice 26.8.3.1 (tag `libreoffice-26.8.3.1`, commit
  `861effc`) compiled to WebAssembly with Emscripten 4.0.10, headless and
  Writer-only, MPL-2.0. Built from official sources by
  `vendor/libreoffice-wasm/build/build.sh` (Dockerfile and README beside it).
  The only change to LibreOffice is `fonts-only-kandidu.patch`, which limits
  the fonts in `soffice.data` to Liberation Sans/Serif/Mono, Carlito,
  Caladea, DejaVu Sans/Serif/Sans Mono and OpenSymbol.
- Storage: the xz-compressed files live in `vendor/libreoffice-wasm/parts/`
  in plain Git (no LFS; every part is below GitHub's 100 MB file limit, the
  largest is 26 MB, together 33.7 MB). `scripts/unpack-office-engine.mjs`
  checks each part and each unpacked file against a pinned SHA-256 and
  unpacks them into `public/office/lo/` during `pnpm build`, together with
  LibreOffice's LICENSE and NOTICE.
- Bridge: the build's own Embind UNO API in `public/office/uno.js` (no
  zetajs). All JavaScript glue in `public/office/` is our own; `soffice.js`
  is the Emscripten loader from our build.
- Runs in a dedicated Web Worker, loaded only on the first PDF request.
- Cross-origin isolation through an own service worker adding COOP/COEP,
  registered on demand (one reload).
- CSP: `script-src 'self' 'wasm-unsafe-eval'`, `worker-src 'self'`.
- `src/files/officePdf.ts` adapter with typed `FileError` codes; the manual
  PDF upload stays as fallback.

## Consequences

- First PDF costs about 52 MB transfer with gzip (165 MB raw: wasm 122.6 MB,
  data 41.4 MB); later uses are cached by the browser.
- The repository grows by 33.7 MB per engine version; replacing the engine
  adds another such commit to the history.
- Building the engine takes about 5 hours cold on 4 cores and is not part of
  CI; CI and local builds only unpack (about 2 s, needs `xz`, no network).
- A service worker now controls the app's pages; a bug there can affect every
  page, so it only adds headers and never caches app files.
- Fidelity depends on the bundled fonts: Arial, Times New Roman, Courier New,
  Calibri and Cambria are substituted metric-compatibly; Aptos, Century
  Gothic and other fonts fall back. Scripts outside Latin, Greek and
  Cyrillic (for example Hebrew or Arabic) have no bundled font.
- The PDF producer reads "LibreOfficeDev 26.8.3.1" (build from Git without
  release branding).
- Smartphones may refuse the ~1 GB memory reservation; they get a message and
  the upload path.
