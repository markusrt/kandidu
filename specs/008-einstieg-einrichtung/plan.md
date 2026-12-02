# Implementation Plan: Einstieg und Einrichtung verständlich

**Branch**: `008-einstieg-einrichtung` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-einstieg-einrichtung/spec.md`

**Delivery Mode**: **Full** (C1 → C2 → C3). Reason: US5 changes the release
and package rules of 003 (FR-014, FR-015, FR-017) and must reach `main` on its
own before feature 006 starts, so it needs its own gate; the start page and
setup list (US1, US2) form the useful workflow; the templates page and polish
(US3, US4) close the feature. Light would ship US5 only with everything else.

| Gate | Stories | Why this cut |
| --- | --- | --- |
| C1 | US5 | Riskiest change: rules of a proven workflow (release, package, drift); 006 waits for it. |
| C2 | US1, US2 | Start page and setup list, built on US5's rule of where each document comes from. |
| C3 | US3, US4 | Templates page, profile layout, CV step name, prompt hint; acceptance incl. SC-001 with test persons. |

## Summary

One pure rule decides where each document of a package comes from: uploaded
PDF, own template, demo template, or nothing (only when this browser cannot
generate PDFs). Release, package, the CV step, and the setup list on the start
page all read that rule, so they cannot disagree again (U16). The demo
template becomes a full source for release and package (US5): the release
stores the SHA-256 of the demo bytes like an own template, which needs
deterministic demo DOCX bytes (fixed ZIP timestamps). A demo CV is marked as
containing example text wherever it is used.

The start page explains Kandidu without projects and moves the intro behind a
link once projects exist (US1). The setup list shows profile, CV, and cover
letter with purpose, source, next action, and a direct link, and disappears
when the required items are done (US2). The templates page leads with the
active state and one highlighted action per card (US3); profile, CV step, and
prompt step get the small fixes of US4.

## Technical Context

**Language/Version**: TypeScript 5.9, React 19.3 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new (PizZip already builds the demo DOCX)

**Storage**: IndexedDB store port (ADR 008); no schema, backup, or file change

**Testing**: Vitest for domain rules (`src/domain/*.test.ts`) and the demo
bytes; Playwright e2e for journeys on desktop Chrome and Pixel 7

**Target Platform**: Browser SPA on GitHub Pages; PDF generation per ADR 012

**Project Type**: Single web app

**Performance Goals**: start page renders without loading the DOCX or PDF
libraries; the demo bytes are built only when release or package needs them

**Constraints**: all text in `src/ui/i18n/de.ts` (XII); no foreign requests;
360 px without horizontal scroll; state never by color alone (FR-016)

**Scale/Scope**: about 10 UI files, 2 domain files, 1 files module, catalog
sections, e2e updates where 003 behavior changes on purpose

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

- I Learn before building: the riskiest change (US5, rules other features
  build on) comes first and gets its own gate. Pass.
- II Do not invent the domain: the two spec assumptions the owner may veto
  (demo CV not counted as done; "Platzhalter" leaves the main navigation) are
  listed as gate decisions, not settled by the agent. Pass.
- III/VII Local first, people: no new data leaves the browser; no real data in
  fixtures. Pass.
- IV Boundaries: the source rule and the setup rule are pure domain functions;
  the UI reads them. No storage change. Pass.
- V Usable: keyboard, focus, 360 px, and axe checks in every story. Pass.
- VI Stack: no new dependency, no ADR needed. Pass.
- VIII Tests: domain unit tests for both rules and the demo bytes; e2e per
  story; 003 e2e tests whose behavior US5 changes on purpose are rewritten,
  not deleted. Pass.
- IX One truth: 003's FR-014/015/017 are changed by 008 FR-017; the 003 spec
  gets a note pointing to 008 in the US5 commit. Pass.
- XII Language: plan and code English, UI and spec German. Pass.

Re-check after Phase 1: unchanged, Pass.

## Project Structure

### Documentation (this feature)

```text
specs/008-einstieg-einrichtung/
├── spec.md
├── plan.md               # this file
├── research.md           # decisions R1–R8
├── data-model.md         # derived states, no stored data
├── contracts/ui.md       # what each screen shows per state
├── quickstart.md         # validation scenarios
├── tasks.md
├── checklists/requirements.md
└── review/C1.md, C2.md, C3.md   # at the gates
```

### Source Code (repository root)

```text
src/domain/documents.ts        # documentSource(): upload > own > demo > none (US5)
src/domain/setup.ts            # setupItems(): items, states, required-done (US2, new)
src/files/ooxml.ts             # fixed ZIP date: deterministic demo bytes (US5)
src/ui/lead/letterSources.ts   # hashes and drift for the active template (US5)
src/ui/lead/GateStep.tsx       # release with demo templates, demo CV notice (US5)
src/ui/lead/PackageStep.tsx    # generate from demo, notices (US5)
src/ui/setup/CvStep.tsx        # texts per source (US5), heading (US4)
src/ui/Home.tsx                # intro, setup list, order (US1, US2)
src/ui/Intro.tsx               # intro content, shared by home and its route (US1, new)
src/ui/router.tsx, App.tsx     # intro route; nav without "Platzhalter" (US1, US3)
src/ui/setup/SetupView.tsx     # step label "Lebenslauf" (US4)
src/ui/setup/TemplatesStep.tsx # cards: state first, one primary action (US3)
src/ui/setup/ProfileStep.tsx   # PLZ/Ort row, "Speichern und weiter" (US4)
src/ui/project/PromptStep.tsx  # sentence after copying (US4)
src/ui/i18n/de.ts              # sections home, intro, setup, templates, cv, gate, package, prompt.afterCopy, nav
src/ui/style.css               # 008 block at the end of the file
e2e/008-*.spec.ts              # one file per gate
e2e/flows.ts                   # only helpers 008 needs
```

**Structure Decision**: existing single-project layout. Two small new files:
`src/domain/setup.ts` (a rule with four consumers' worth of cases and its own
tests) and `src/ui/Intro.tsx` (shown on the start page and on its own route).

## Coordination

Parallel threads: 007 (lead list: `LeadList.tsx`, `.lead-table` styles) and
005 (review step: `ReviewStep.tsx`, `LeadLinks.tsx`, `leadForm.ts`, the
postal-address sentence in `prompt.build`). 006 (stepper, lead header,
messages) starts after 005 and after this feature's US5 is on `main`, and also
changes `PackageStep.tsx`. In shared files (`de.ts`, `style.css`,
`e2e/flows.ts`, `docs/STATUS.md`) 008 edits only its own sections; STATUS gets
its own section at the top. The coordinator thread
T-01a23578-c538-731b-9580-20ee32e62c08 reviews UX before each gate and is told
when US5 is on `main`.

## Complexity Tracking

None.
