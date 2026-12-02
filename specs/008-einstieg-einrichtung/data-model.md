# Data Model: 008-einstieg-einrichtung

No stored data changes: no new store, field, schema version, or backup
format (FR-015). Everything below is derived from the existing snapshot
(`profile`, `templates`, `documents`, `projects`, `leads`).

## DocumentSource (derived, `src/domain/documents.ts`)

`documentSource({ uploaded, ownTemplate, canGenerate })`:

| uploaded | ownTemplate | canGenerate | result |
| --- | --- | --- | --- |
| yes | any | any | `upload` |
| no | yes | yes | `own` |
| no | no | yes | `demo` |
| no | any | no | `none` |

- `uploaded`: cover letter = `lead.coverLetterPdf`; CV = the global CV
  document (`role: "cv"`).
- `canGenerate`: `pdfAvailability() !== "unsupported"` (003 FR-013, FR-020).

## Release state (existing `Lead.releasedTemplates`, meaning extended)

- At release, for each document whose source is `own` or `demo`, the SHA-256
  of the active template bytes is stored (003 FR-016; now also for `demo`).
- Drift (003 FR-017, 008 FR-020): a kind with a stored hash and no upload
  whose active template hash differs now. Covers own → own, demo → own,
  own → demo. Kinds without a stored hash (old releases with uploads) never
  drift.
- Validation unchanged: 64 lowercase hex characters; "Zurück in den Review"
  removes the hashes.

## SetupItem (derived, `src/domain/setup.ts`)

`setupItems({ profile, cvUploaded, ownCv, ownCover, canGenerate })` returns, in
this order:

| key | state rule | source shown |
| --- | --- | --- |
| `profile` | `done` with a saved profile, else `open` | – |
| `cv` | `done` if source is `upload` or `own`; else `open` | `upload`, `own`, `demo`, or `none` |
| `coverLetter` | `done` with an own template (and canGenerate), else `recommended` | `own`, `demo`, or `none` |

- `requiredDone` = profile and CV are `done` (spec assumption; the owner may
  veto that the demo CV does not count).
- `recommended` never blocks `requiredDone`.

## Start page mode (derived, `Home.tsx`)

| projects | requiredDone | shown, in order |
| --- | --- | --- |
| 0 | no | intro (primary: Einrichtung starten), setup list, new project form (secondary) |
| 0 | yes | intro (primary: Erstes Projekt anlegen), new project form |
| ≥1 | no | projects, setup list, intro link |
| ≥1 | yes | projects, intro link |
