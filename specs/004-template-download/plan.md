# Implementation Plan: Eigene Vorlagen wieder herunterladen

**Branch**: `004-template-download` | **Date**: 2026-12-01 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-template-download/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: extends the proven 001
templates workflow with one read-only action whose risks (bytes, file name,
read failure, keyboard, 360 px) are testable inside the slice.

## Summary

Add an "Eigene Vorlage herunterladen" button to each template card in
`src/ui/setup/TemplatesStep.tsx` when an own template is active. It reads the
stored bytes with the existing `store.readFile(record.fileId)` and saves them
with the existing `downloadBytes(bytes, record.fileName, DOCX_MIME)`. Errors
surface through the existing `useTask().run` error handling (store error code
`read-failed` and friends, already in the catalog).

## Technical Context

**Language/Version**: TypeScript, React (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new

**Storage**: IndexedDB store port (ADR 008), read only via `readFile`

**Testing**: Vitest (unchanged), Playwright e2e (new spec file)

**Target Platform**: Browser SPA, GitHub Pages

**Project Type**: Single web app

**Performance Goals**: n/a (DOCX ≤ `MAX_DOCX_BYTES`)

**Constraints**: no foreign requests; all text from `src/ui/i18n`

**Scale/Scope**: one component, one catalog key, one e2e file

## Constitution Check

- Boundaries: UI only; domain, storage, files untouched. Pass.
- No new dependency, no schema or backup change. Pass.
- Text in catalog (XII). Pass.
- Tests mandatory: e2e covers upload → reload → download bytes and name,
  absent button without own template, removal. Pass.

## Project Structure

### Documentation (this feature)

```text
specs/004-template-download/
├── spec.md
├── plan.md
├── tasks.md
├── checklists/requirements.md
└── review/C3.md          # at the gate
```

### Source Code (repository root)

```text
src/ui/setup/TemplatesStep.tsx   # new button and handler
src/ui/i18n/de.ts                # templates.downloadOwn
e2e/004-template-download.spec.ts
```

**Structure Decision**: existing single-project layout; no new module.
research.md, data-model.md and contracts are omitted: no open technical
question, no data or interface change.

## Coordination

Runs in parallel with 003-pdf-generation (PR #9, thread
T-01a22dd8-9fbe-727a-8615-3db6f5252d1f). That branch does not touch
`TemplatesStep.tsx`; it changes other sections of `de.ts` and `docs/STATUS.md`.
Whichever merges second rebases; expected conflicts only in STATUS.

## Complexity Tracking

None.
