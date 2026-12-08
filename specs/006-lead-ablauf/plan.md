# Implementation Plan: Ablauf im Lead: echter Stand, Vorbereitung, Verlauf

**Branch**: `006-lead-ablauf` | **Date**: 2026-12-08 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-lead-ablauf/spec.md`

**Delivery Mode**: **Full** (C1 → C2 → C3). Reason: adds a new step
("Vorbereitung") with a new stored field (the preparation note, part of the
backup) and reshapes the navigation of every lead page; the owner should see
the new shape before landing, packaging and header build on it. When in doubt,
more gates (constitution).

Checkpoints (deviation from "C1 = the P1 story" recorded here): C1 = US1, US2
and US3, because a stepper of five work steps without "Verlauf" (US1
assumption) only makes sense together with the separate status area (US3).
C2 = US4 and US6 plus the C2 behavior of what changed (reload, invalid data,
write failure, keyboard, 360 px). C3 = US5 (touches `state.tsx`, coordinated
with 008 before editing) and polish.

## Summary

The lead stepper shows each step by the lead's state (done, next, open) instead
of by the position of the opened page; the state comes from one pure domain
function. "Verlauf" leaves the numbered steps and becomes "Status und Verlauf",
a link that every lead page shows in its status line (same route `…/verlauf`, so
bookmarks keep working). A new step "Vorbereitung" (`…/vorbereitung`) shows the
next interview on top (place or link; company address as fallback), the
preparation note, and the read-only 005 sections (company, position, contact,
links, process, research). The note is a new optional `Lead.preparationNote`
(Markdown, ≤ 5 000 characters), writable in every state, stored with the lead
and therefore in the backup and deleted with the lead. Later gates: the lead
list opens a lead at its next step and the read view gets a reading name (US4),
the package shows where the application goes and marks the lead as sent (US6),
and the header becomes compact with a status badge while success notices clear
on page change (US5).

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new (`react-markdown` via `LazyMarkdown`)

**Storage**: IndexedDB adapter unchanged; one optional lead field in the Zod
schema; `SCHEMA_VERSION` stays 2 (research R4)

**Testing**: Vitest (domain step state, note rule, schema/backup round trip);
Playwright e2e (desktop Chrome, Pixel 7) with axe

**Target Platform**: Browser SPA on GitHub Pages

**Project Type**: Single web app

**Performance Goals**: lead heading ≤ 320 px from the top at 360 px (SC-004, C3)

**Constraints**: all text from `src/ui/i18n`; the note never enters a prompt
(FR-017); setup and project steppers unchanged, including `Stepper top` and
the `.stepper:not(.stepper-top)` column rules (009); lead list layout rule not
touched (owner decision pending); shared files (`de.ts`, `style.css`,
`e2e/flows.ts`, `docs/STATUS.md`) changed only in 006 parts because 008 C2
runs in parallel

**Scale/Scope**: one new step view, stepper state, one domain module, one
optional field; ~10 UI files, e2e updates where "Verlauf" was a step

## Constitution Check

- I/II: no domain invention; spec assumptions (done rules, note per lead,
  5 000 characters) implemented as written; naming choices go to the gate. Pass.
- III/IV: step state and note rule are pure domain functions; storage only
  validates one optional field; UI composes. Pass.
- V: stepper state as text for screen readers and as shape, keyboard and focus
  for the note editor, 360 px, axe on every lead page (FR-002, FR-014, SC-006). Pass.
- VI: no new dependency. Pass.
- VII: synthetic fixtures only; the note stays local and out of prompts. Pass.
- VIII: unit tests for step state (all eight states, undo), note rule, schema
  and backup round trip with and without note; e2e per story. Pass.
- IX/X: own STATUS section; one commit per story. Pass.
- XII: new catalog keys in `lead`, `preparation`, `history`; dates via `Intl`
  formatters already in the catalog. Pass.

Re-check after design: unchanged, pass.

## Design

Decisions in [research.md](research.md); data in [data-model.md](data-model.md);
UI contract in [contracts/lead-steps.md](contracts/lead-steps.md).

- **Domain** (`src/domain/leadSteps.ts`, new): `leadStepStates(lead)` returns
  `done | current | open` for `pruefen, anschreiben, freigabe, paket,
  vorbereitung`; `landingStep(lead)` (US4). `setPreparationNote` in
  `src/domain/lead.ts` with `LEAD_LIMITS.preparationNote = 5000`.
- **Storage** (`src/storage/schema.ts`): `preparationNote` optional, max 5 000.
- **Router** (`src/ui/router.tsx`): `LeadStep` gains `vorbereitung`;
  `verlauf` stays the route of "Status und Verlauf".
- **Stepper** (`src/ui/Stepper.tsx`): optional `state` per step; without
  `state` the position rule stays (setup, project). Progress line hidden when
  the current page is no step; with states, compact two rows on phones.
- **LeadView** (`src/ui/lead/LeadView.tsx`): five work steps with states,
  "Status und Verlauf" as a link in the status line.
- **Vorbereitung** (`src/ui/lead/PreparationStep.tsx`, new): interview card,
  note section, read-only 005 sections without provider.
- **Package in review** (`src/ui/lead/PackageStep.tsx`): reason and a button
  link to the gate (FR-003). US6 adds the application target and "Als versendet
  markieren" (C2).
- **History** (`src/ui/lead/HistoryView.tsx`): heading "Status und Verlauf";
  rules unchanged (FR-009).
- **Styles** (`src/ui/style.css`): a `/* 006 lead flow */` block; the generic
  stepper rules stay.

## Project Structure

### Documentation (this feature)

```text
specs/006-lead-ablauf/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/lead-steps.md
├── tasks.md
├── checklists/requirements.md
└── review/C1.md          # at the gate
```

### Source Code (repository root)

```text
src/domain/leadSteps.ts, leadSteps.test.ts     # new
src/domain/lead.ts, lead.test.ts               # preparationNote
src/storage/schema.ts, schema.test.ts, backup.test.ts
src/ui/router.tsx, router.test.ts
src/ui/Stepper.tsx
src/ui/lead/LeadView.tsx
src/ui/lead/PreparationStep.tsx                # new
src/ui/lead/PackageStep.tsx                    # FR-003 (C1), US6 (C2)
src/ui/lead/HistoryView.tsx
src/ui/project/LeadList.tsx                    # link target only (C2)
src/ui/state.tsx, src/ui/App.tsx               # US5 (C3, coordinated)
src/ui/i18n/de.ts, src/ui/style.css
e2e/006-lead-ablauf.spec.ts                    # new
e2e/* that used "Verlauf" as a step
```

**Structure Decision**: existing single-project layout; one new domain module
and one new step view.

## Coordination

008 C2 (thread T-01a235d7-6436-7430-b23f-2f6e0da68feb) changes home, setup
checklist and main navigation and likely `de.ts`, `style.css`, `e2e/flows.ts`,
`docs/STATUS.md`. 006 edits only its own parts there; whoever ships second
rebases. Before editing `state.tsx`, `App.tsx`, `Home.tsx` or any file that
affects home or setup (US5), 006 tells the coordinator thread
T-01a23578-c538-731b-9580-20ee32e62c08 first.

## Complexity Tracking

None.
