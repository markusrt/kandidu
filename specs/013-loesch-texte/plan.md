# Implementation Plan: Lösch-Texte nennen, was wirklich gelöscht wird

**Branch**: `013-loesch-texte` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/013-loesch-texte/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: wording of two existing
confirmations on proven pages; no workflow, data, or deletion change; every
risk (text per data combination, box in view) is testable inside the slice.
Set by the coordinator's brief (2026-12-28).

## Summary

Both prompts live in `src/ui/i18n/de.ts`: `leads.deletePrompt(company,
comments, coverPdf)` and `home.deletePrompt(project, leads, responses)`. They
always list every part. The callers are `LeadList.tsx` (one lead) and
`Home.tsx` (one project and its leads, already filtered there).

- **US1 (lead).** `leads.deletePrompt(company, parts)` takes `{ comments,
  note, packages, coverPdf }` and builds the list from the parts present.
  `LeadList.tsx` passes the lead's counts.
- **US2 (project).** `home.deletePrompt(project, parts)` takes `{ links,
  responses, leads, comments, notes, packages, coverPdfs }`, the lead counts
  summed in `Home.tsx` over the project's leads.
- Both join their parts with one catalog helper: `Intl.ListFormat("de-DE",
  { type: "conjunction" })` ("A, B und C"), and choose "Entfernt wird" /
  "Entfernt werden" by the number of parts. Counts use the existing
  `plural` helper (`Intl.NumberFormat`). The project prompt names the
  leads' parts in a second nominative sentence ("Mit ihnen werden auch …
  gelöscht."), only when there are some (FR-004, UX review S1).

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new (`Intl.ListFormat` is in every supported
browser and in Node 24)

**Storage**: none touched; deletion unchanged (FR-006)

**Testing**: Vitest in `src/ui/i18n/index.test.ts`: exact texts for empty,
single, partial and full parts of both prompts, expected strings written by
hand from the spec (no `0 `, singular and plural, dative forms, thousands
separator). Playwright, new `e2e/013-loesch-texte.spec.ts`: the four spec
texts in the running app (SC-003), the full prompts fully in view at 360 and
1280 px (SC-004) with the same two-step window technique as 011. Existing
expectations: `e2e/007-lead-list-widths.spec.ts` (010/011 test that checked
"seine Notiz zur Vorbereitung, seine Pakete" on leads without them) now
expects the empty-lead text; `e2e/c3-manage.spec.ts` (project text counts)
still holds unchanged; the 011 file runs unchanged.

**Target Platform**: Browser SPA, GitHub Pages

**Project Type**: Single web app

**Constraints**: box behavior of 011 (`revealOnMount`, focus) unchanged; all
text in the catalog (constitution XII); no sentence fragments outside the
catalog.

**Scale/Scope**: `src/ui/i18n/de.ts`, `src/ui/project/LeadList.tsx`,
`src/ui/Home.tsx`, tests.

## Research and decisions

- **R1 List join.** `new Intl.ListFormat("de-DE", { type: "conjunction"
  }).format(["A", "B", "C"])` gives "A, B und C", two items "A und B", one
  "A" (Node 24 ICU, checked). The nested lead list of the project prompt is
  joined the same way.
- **R2 Where the counts come from.** The catalog receives counts and flags,
  not domain objects, so it stays a pure text table; summing over leads
  happens in `Home.tsx`, the only caller (no new shared helper, one caller).
- **R3 Room.** The longest realistic project prompt (US2 scenario 2) is
  about 40 characters longer than today's text; 011's `revealOnMount`
  scrolls the box into view whatever its height. SC-004 measures it at 360
  and 1280 px.

## Constitution Check

- XII: all words and plural forms in `de.ts`; numbers via
  `Intl.NumberFormat`, lists via `Intl.ListFormat`. Pass.
- VIII: unit tests for every rule, e2e for the running app and the
  in-window guarantee. Pass.
- IV: domain and storage untouched; architecture rules unchanged. Pass.
- No ADR needed: no stack, process, or architecture change.

## Risks

- A test elsewhere asserts the old wording → found by grep (`007`,
  `c3-manage`) and updated where the wording changed (007).
