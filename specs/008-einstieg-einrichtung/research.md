# Research: 008-einstieg-einrichtung

Checked on 2026-12-02 against `main` `97145d4`. No open technical question
blocks the plan; R7 and R8 restate the two spec assumptions the owner may
veto at a gate.

## R1. One rule for where a document comes from (FR-005, FR-017, FR-018)

- **Decision**: a pure `documentSource({ uploaded, ownTemplate, canGenerate })`
  in `src/domain/documents.ts` returns `"upload" | "own" | "demo" | "none"`.
  Upload wins; otherwise the own template, otherwise the demo template; a
  template only counts where this browser can generate PDFs
  (`pdfAvailability() !== "unsupported"`, as 003 does today). `"none"` occurs
  only without an upload in a browser that cannot generate.
- **Rationale**: today `GateStep.tsx`, `PackageStep.tsx`, `CvStep.tsx`, and
  `Home.tsx` each decide this themselves; the start page disagrees with the CV
  step (U16). One rule with unit tests keeps them aligned.
- **Alternatives**: keep per-component booleans (the cause of U16); put the
  rule in the UI layer (not testable without React, and it is a domain rule).

## R2. Demo templates at release and in the package (US5)

- **Decision**: the active template (own, else demo) is what 003 calls "own
  template" for release and package. The release records the SHA-256 of the
  bytes it would generate from, also for the demo; the package generates every
  document without an upload. `GateInput` and `confirmGate` keep their shape;
  only their contract text changes ("active template").
- **Rationale**: no schema change (FR-015); leads released before the update
  keep their stored hashes and behave as before (US5 scenario 6). Drift
  detection (003 FR-017) then also covers demo → own and own → demo (FR-020).
- **Consequence**: "Neither an upload nor an own template" can no longer
  happen in a browser that generates PDFs. The package's "Lebenslauf-PDF
  fehlt" / "Anschreiben fehlt" blocks and the release's "weder PDF noch
  Vorlage" notice become unreachable and are removed; the no-engine path
  (003 FR-020) remains. 003 e2e tests that assert the removed blocks are
  rewritten to the new rule.
- **Old releases**: a lead released with an uploaded CV PDF stores no CV hash.
  If that PDF is deleted later, the package now generates the CV from the
  active template (demo with its notice) instead of blocking. This follows
  FR-017 ("die aktive Vorlage genügt im Paket") and is listed on the gate page.

## R3. Deterministic demo bytes (FR-020)

- **Decision**: `buildDocx` in `src/files/ooxml.ts` passes a fixed local date
  (`new Date(2026, 0, 1)`) to every `zip.file(...)`.
- **Rationale**: PizZip writes each entry's modification time as local DOS
  time; with the default `new Date()` the demo bytes, and so their SHA-256,
  change every two seconds. A local-time constructor gives the same DOS fields
  in every time zone. The hash then changes only when a new app version
  changes the demo text, which is a real template change and warns correctly.
- **Alternatives**: a sentinel such as `"demo"` instead of a hash (breaks the
  SHA-256 validation in `confirmGate` and the storage schema, FR-015); hashing
  the catalog paragraphs instead of the bytes (a second definition of "the
  template" next to the bytes actually rendered).

## R4. Placeholder gaps of the demo cover letter at release (US5 scenario 1)

- **Decision**: the release computes the gaps from the active template's tags:
  an own template's stored `tags`, for the demo the tags `inspectTemplate`
  reports for the demo bytes (lazy, as the package step already does).
- **Rationale**: one inspection path for both; the demo's `{#Motivation}`
  block and optional tags are handled exactly like an own template's.

## R5. Demo CV notice (FR-019)

- **Decision**: wherever the CV comes from the demo (release open and
  released, package), a warning says it contains example text that must be
  replaced before a real application, with a link to the templates step.
  Release and package stay possible.
- **Rationale**: the demo CV contains "Beispieltext – bitte ersetzen" in
  three sections (`demo.cv` in `de.ts`); the demo cover letter is only
  placeholders and needs no notice.

## R6. Setup list (US2, FR-004–FR-007)

- **Decision**: a pure `setupItems(...)` in `src/domain/setup.ts` returns
  three items: profile (done with a saved profile), CV (done with an uploaded
  PDF, or an own template in a browser that can generate), cover letter (done
  with an own template, else "recommended" with the demo active; never
  blocking). Evidence is optional and not listed. "Required done" = profile
  and CV. The start page hides the list when required items are done and
  shows it again when one opens (FR-007).
- **Rationale**: the spec's assumption ("nötig: persönliche Daten und
  Lebenslauf nach FR-005"); the cover letter state is shown as text and badge,
  not color alone (FR-016).

## R7. Intro on the start page (US1)

- **Decision**: without projects the start page leads with the intro: at most
  three sentences, the four steps as an ordered list, the terms Projekt, Lead,
  Sprachmodell, and what never goes into the prompt. Exactly one primary
  action: "Einrichtung starten" while required setup is open, else "Erstes
  Projekt anlegen". With projects, projects come first and the intro is a
  link to its own route `#/so-funktionierts` (FR-003). No stored flag; it
  depends on whether projects exist (spec Key Entities).
- **Alternatives**: a dismissible banner with a stored flag (new state, not
  needed per spec); `<details>` on the start page (spec asks for a link, and a
  route is linkable from the footer later).

## R8. Placeholder help leaves the main navigation (US3, FR-011)

- **Decision**: the nav loses "Platzhalter"; the route `#/platzhalter` stays;
  the templates page links to it (already does) and each own-template card's
  collapsed placeholder list links to it too. Gate decision for the owner
  (spec assumption).
