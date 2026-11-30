# Data model: 003-pdf-generation (spike)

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

## After a go (US2/US3, not in the spike)

Expected changes to plan then: a per-lead choice "generated" vs "uploaded"
cover letter, the global CV PDF becoming optional, gate conditions (001
FR-028/FR-029) based on the template instead of an upload, and a schema and
backup migration. Decided in the post-C1 `/speckit-tasks` run.
