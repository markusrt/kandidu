# Implementation Plan: Lead-Liste über die volle Breite

**Branch**: `009-lead-liste-volle-breite` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/009-lead-liste-volle-breite/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: a presentation-only change
to the step bar of one proven page; every risk (layout thresholds, side
scroll, keyboard order, the other steps unchanged) is measurable in
Playwright inside the slice.

## Summary

From 48rem on, the project step bar floats left (13rem) and every following
sibling of `main` gets `margin-left: 15rem`. On the step "Leads" the bar
instead stays on top, as it does under 48rem: `Stepper` gets a `top` option
that adds the class `stepper-top`, `ProjectView` sets it only for
`step === "leads"`, and the wide-screen column rules in `style.css` exclude
`.stepper-top`. `main` keeps `--content-width-wide` (spec: the page width stays
the same), so the list gains the 15rem of the column. `LeadList` and its
measured layout choice from 007 stay untouched (FR-003): the list simply has
more room.

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new

**Storage**: none touched

**Testing**: Playwright e2e: a `009 lead list full width` block in
`e2e/007-lead-list-widths.spec.ts` (it reuses that file's interview, measure
and width helpers, so `e2e/flows.ts`, shared with 005 and 008, stays
untouched); the 007 expectations adjusted where 009 moves its boundaries

**Target Platform**: Browser SPA, GitHub Pages

**Project Type**: Single web app

**Performance Goals**: n/a (CSS only; no new measurement)

**Constraints**: same DOM order (bar before heading, filter and list), so
keyboard and screen reader order do not change (FR-004, US2 AS3)

**Scale/Scope**: `src/ui/Stepper.tsx`, `src/ui/project/ProjectView.tsx`, the
stepper rules in `src/ui/style.css`, one e2e file

## Research and decisions

- **Opt-in class instead of `:has(.lead-list)`.** The list wrapper is absent
  when a project has no leads, but the bar must be on top there too (US1
  AS5). The route knows the step; a class set by `ProjectView` covers every
  state of the page and no other page (FR-005).
- **Look of the bar on top** = today's narrow look (spec assumption): the
  wide-screen column rules (`float`, column `ol`, connector lines, content
  margin) are scoped to `.stepper:not(.stepper-top)`; the two narrow-only
  rules (`padding-right`, `overflow-wrap: normal` on links) also apply to
  `.stepper-top` at every width.
- **Page width** stays `--content-width-wide` for `main`, header and footer
  on "Leads" (`main:has(> .stepper)` still matches), so header and content
  do not jump when switching between "Antwort" and "Leads".
- **Rejected**: bar on top in all four project steps; a wider page (both
  shown to the owner and not chosen, spec assumptions).

## Changes to the 007 e2e expectations (why)

`e2e/007-lead-list-widths.spec.ts` asserted layouts that only held with the
column beside the list:

- `valid-long-titles` in the sweep expected only `cards` (007 review N2: the
  table did not fit 752 px). With the full width it reaches `compact` and
  `table` (SC-002), so the expected set becomes all three layouts.
- "beside the step column at 800 and 900 px …" checked that the list is no
  wrapping table there; the check itself stays valid, only the name changes.
- The cards/delete test forced cards at 800 px; at 800 px the list is now a
  table (SC-001). It uses 480 px, where cards remain.
- The compact test expects `compact` at 760 px; measured with 009 it still
  is (compact 720–800 px), so it stays.

Each change follows from FR-001/FR-002; the 007 rules (FR-003) are unchanged.

## Constitution Check

- Boundaries: UI only; domain, storage, files untouched. Pass.
- No new dependency, schema or backup change. Pass.
- Text in catalog (XII): no new text. Pass.
- Tests mandatory: the 009 e2e block proves SC-001–SC-004 and US2; the
  unchanged design tests and a screenshot comparison prove SC-005; axe proves
  SC-006. Pass.

## Project Structure

```text
specs/009-lead-liste-volle-breite/
├── spec.md
├── plan.md
├── tasks.md
├── checklists/requirements.md
└── review/C3.md          # at the gate

src/ui/Stepper.tsx                 # `top` option → class stepper-top
src/ui/project/ProjectView.tsx     # top on step "leads"
src/ui/style.css                   # stepper rules only
e2e/007-lead-list-widths.spec.ts   # 009 block; 007 expectations moved
```

**Structure Decision**: existing layout; no new module. data-model.md and
contracts are omitted: no data or interface change. quickstart = the gate page.

## Coordination

Parallel threads: 008 (home, setup, navigation, demo templates) and 005
(step "Prüfen") also change `style.css`, `de.ts`, `e2e/flows.ts` and
`docs/STATUS.md`. 009 changes in `style.css` only the stepper rules, nothing
in `de.ts` or `flows.ts`, and its own STATUS section. Coordinator and UX
reviewer: thread T-01a23578-c538-731b-9580-20ee32e62c08.

## Complexity Tracking

None.
