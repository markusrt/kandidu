# Contract: In-browser PDF converter

Source of truth in code: `src/files/officePdf.ts`. Imported lazily from the UI
(`import()`), like the other `src/files` adapters (ADR 009).

## API

```ts
type ConvertProgress =
  | { phase: "loading"; percent: number } // engine download and start
  | { phase: "converting" };

function convertDocxToPdf(
  docx: Uint8Array,
  onProgress?: (progress: ConvertProgress) => void,
): Promise<Uint8Array>; // PDF bytes; loads with inspectPdf without error

// src/files/pdfSupport.ts (no converter load needed):
function pdfEngineSupport(): "ready" | "needs-isolation" | "unsupported";
// src/ui/isolation.ts: "needs-reload" when the coi service worker must be
// registered and the page reloaded once; enablePdfEngine() does that.
```

- One engine per tab, started on the first call, reused afterwards.
- Jobs run one at a time in call order.
- Input is a filled DOCX from `renderTemplate`; the converter never sees
  profile or lead data in any other form.
- No network access except same-origin `GET` of `office/*` files.

## Errors (`FileError` codes, mapped to `de` catalog texts)

| Code | When | UI consequence |
| --- | --- | --- |
| `pdf-engine-unsupported` | no `SharedArrayBuffer`/`WebAssembly`, worker or service worker cannot be created, memory reservation refused (abort text matching memory/RangeError) | message + "DOCX herunterladen und PDF hochladen" path (FR-007, FR-013) |
| `pdf-engine-load` | engine files missing or fetch failed (e.g. offline before first load) | message, retry possible |
| `pdf-convert-failed` | LibreOffice could not open or export the document, or the engine crashed after it was ready | message, upload path |
| `pdf-convert-timeout` | no result within 60 s; worker discarded | message, retry starts a fresh worker |
