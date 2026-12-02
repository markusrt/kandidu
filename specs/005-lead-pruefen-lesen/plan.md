# Implementation Plan: Lead prüfen: erst lesen, bei Bedarf bearbeiten

**Branch**: `005-lead-pruefen-lesen` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-lead-pruefen-lesen/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: reshapes the proven 001
review step without new data, storage, schema or dependency; every risk
(per-section saving, focus, unsaved guard, postal address rule, 360 px, axe)
is testable inside the slice.

## Summary

The review step `…/pruefen` becomes a list of sections that show the lead for
reading and open one section (or one link row) at a time for editing. The
read view is a set of section components that render read-only when no edit
context is present, so feature 006 ("Vorbereitung") reuses them without a copy.
Each open section saves only its own fields through the existing `reviseLead`
(per-section save, spec assumption). Markdown texts render with the existing
safe `Markdown` component; the motivation shows its paragraphs. The postal
address appears only when it differs from the company address (new pure
domain rule `sameAddress`); saving the own profile address asks for
confirmation. The prompt asks for a postal address only when it differs.

Baseline (this branch before changes, fixture `valid-review-lead`, Chromium,
same page as the UX review): 6481 px at 1280 px, 7191 px at 360 px. The
coordinator measured 6250 / 6960 px with a lead with fewer filled fields.
SC-001 target: at most 3125 px at 1280 px.

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new (`react-markdown` + `remark-gfm` already used, lazy chunk)

**Storage**: unchanged; saving goes through `commit` → `store.saveLeads`

**Testing**: Vitest for the domain rule; Playwright e2e (desktop Chrome, Pixel 7) with axe

**Target Platform**: Browser SPA on GitHub Pages

**Project Type**: Single web app

**Performance Goals**: review page ≤ 3125 px at 1280 px for the review lead (SC-001)

**Constraints**: no foreign requests; all text from `src/ui/i18n`; no data or
response-format change (FR-017); no change to the lead header, stepper or
notices (feature 006); shared files changed only in 005 sections

**Scale/Scope**: one step view, ~4 UI files, one domain function, one prompt sentence

## Constitution Check

- I/II: no domain invention; both veto-able assumptions go to the gate. Pass.
- III/IV: domain gets one pure function (`sameAddress`); UI composes it; no
  storage change; strict types. Pass.
- V: keyboard, focus return, live announcements, 360 px, axe are acceptance
  criteria (FR-016, SC-006) and tested. Pass.
- VI: no new dependency. Pass.
- VII: synthetic fixture data only. Pass.
- VIII: unit tests for `sameAddress`, e2e per story, existing e2e updated to
  the new interaction. Pass.
- IX/X: STATUS section of its own; one commit per story. Pass.
- XII: all strings in the `review` catalog section and the prompt sentence. Pass.

Re-check after design: unchanged, pass.

## Design

See [research.md](research.md) for the decisions and
[contracts/review-sections.md](contracts/review-sections.md) for the component
contract that 006 reuses. Data: [data-model.md](data-model.md) (no change).

- **Edit context** (`src/ui/lead/reviewEdit.tsx`, new): `ReviewEditProvider`
  supplies `save(patch)` and dirty tracking; `EditableSection` renders heading,
  read view and "Bearbeiten", or its editor with "Speichern"/"Verwerfen". Without
  a provider every section is read-only (006, released lead).
- **Sections** (`src/ui/lead/LeadSections.tsx`, new): Stelle, Unternehmen,
  Ansprechperson, Bewerbungsweg (with the postal address rule), Bewerbungsprozess,
  Recherche, Motivationsteil, Briefanrede. Read views use one `<dl>` style and
  skip empty values.
- **Links** (`src/ui/lead/LeadLinks.tsx`, rewritten): one row per fixed link and
  source, each editable alone; add and remove sources.
- **ReviewStep** (`src/ui/lead/ReviewStep.tsx`): heading, check notice, locked
  notice, provider when in review, sections in today's order.
- **Domain** (`src/domain/letterData.ts`): `sameAddress(a, b)` (street, postal
  code, city; case- and whitespace-insensitive). `letterAddress` stays unchanged
  (SC-007).
- **Prompt** (`src/ui/i18n/de.ts`, `prompt.application` line): postal address
  only when it differs from the company address.
- **Styles** (`src/ui/style.css`): a `/* 005 review sections */` block.

## Project Structure

### Documentation (this feature)

```text
specs/005-lead-pruefen-lesen/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/review-sections.md
├── tasks.md
├── checklists/requirements.md
└── review/C3.md          # at the gate
```

### Source Code (repository root)

```text
src/domain/letterData.ts            # sameAddress
src/domain/letterData.test.ts
src/ui/lead/reviewEdit.tsx          # new: edit context, EditableSection
src/ui/lead/LeadSections.tsx        # new: section components (read + edit)
src/ui/lead/LeadLinks.tsx           # rewritten: link rows
src/ui/lead/ReviewStep.tsx          # composition
src/ui/lead/leadForm.ts             # unchanged API, reused per section
src/ui/i18n/de.ts                   # review section, one prompt sentence
src/ui/style.css                    # 005 block
src/llm/fixtures/valid-review-lead.txt
e2e/005-lead-pruefen-lesen.spec.ts  # new
e2e/c1-lead-journey.spec.ts, c2-a11y, c2-backup, c2-mobile, c3-feedback,
c3-manage, design                   # selectors follow the new interaction
```

**Structure Decision**: existing single-project layout; two new UI modules in
`src/ui/lead/`.

## Coordination

Parallel threads: 007 (lead list: `LeadList.tsx`, `.lead-table` styles) and
008 (home, setup, navigation, prompt-step hint, demo PDFs in `GateStep.tsx`,
`PackageStep.tsx`, `CvStep.tsx`). 005 stays in the review step and its files;
in `de.ts`, `style.css`, `e2e/flows.ts` and `docs/STATUS.md` it touches only its
own sections. 006 starts after 005 and reuses the section components.

## Complexity Tracking

None.
