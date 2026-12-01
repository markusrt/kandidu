# Data model: 003-pdf-generation

No stored data changes in the spike (FR-010). IndexedDB schema, backup format
and existing records stay as they are; generated PDFs live only in memory
until downloaded or zipped.

## Template data

- **CV template data** (`buildCvData`): gains `Datum` (long German date, same
  formatter as the cover letter, `LetterFormatter.longDate`).
- **Package build**: takes one `today` (ISO date) at the start and uses it for
  `{Datum}` in both documents and for the file names (FR-002).

## Placeholder catalog

- `Datum` is listed for both template kinds (`cv`, `coverLetter`); its help
  text says it is the date of creation. Existing CV templates without
  `{Datum}` stay valid.

## US2/US3 (Light, after the C1 go)

Decided with the owner on 2026-12-01 (spec Clarifications, FR-014–FR-021).

- **Lead** gains one optional field
  `releasedTemplates?: { coverLetter?: Sha256Hex; cv?: Sha256Hex }`
  (`Sha256Hex` = 64 lowercase hex characters). Set by `confirmGate` for each
  kind that will be generated (no uploaded PDF for that kind at release, own
  template present); removed by `backToReview` (FR-016). No generated PDF is
  stored.
- **Choice generated vs uploaded** is not stored: an uploaded PDF
  (`lead.coverLetterPdf`, global CV document) wins; without one, the package
  generates from the current own template (FR-017, FR-018). "Erzeugte Fassung
  verwenden" removes the uploaded PDF (FR-019).
- **Schema**: `leadSchema` (strict) adds `releasedTemplates` as optional;
  `SCHEMA_VERSION` stays 2 because every stored record and backup without the
  field stays valid (FR-021). No migration step.
- **Backup**: unchanged format; the field travels inside the lead record.
