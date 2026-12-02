# Implementation Plan: Lead-Liste bei jeder Breite lesbar

**Branch**: `007-lead-liste-breiten` | **Date**: 2026-12-02 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-lead-liste-breiten/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: presentation-only change
to the proven 001/002 lead list; every risk (word breaks, side scroll, table
roles, delete confirmation, zoom and text spacing) is measurable inside the
slice with Playwright.

## Summary

Today the lead list switches to cards with `@media (max-width: 30rem)`, a
window width. The list's own width differs from it by up to 15rem, because the
step column stands beside the list from 48rem on (U13). Instead, `LeadList`
measures whether its table fits its own box and picks the widest layout that
fits: the whole table, the table without "Letzte Aktivität" (`compact`), or
cards. In both table layouts, cell text wraps only between words, so a table
that does not fit becomes wider than its box. The measurement detects exactly
that. The card styles stay as they are, now keyed on `data-layout="cards"`
instead of the media query. The last activity shows a date without the time
(FR-005). Each filter choice keeps its longest option on one line, or takes a
line of its own (FR-008).

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new (`ResizeObserver`, CSS container queries:
baseline browser features)

**Storage**: none touched

**Testing**: Playwright e2e (new file `e2e/007-lead-list-widths.spec.ts`);
existing `e2e/design.spec.ts` lead list tests unchanged (SC-004)

**Target Platform**: Browser SPA, GitHub Pages

**Project Type**: Single web app

**Performance Goals**: no visible flash of a non-fitting layout: the choice
runs in `useLayoutEffect`, before paint

**Constraints**: table semantics kept in every layout (002 FR-011, FR-004);
all text from `src/ui/i18n`

**Scale/Scope**: `src/ui/project/LeadList.tsx`, the lead list rules in
`src/ui/style.css`, one catalog key in `leads` of `src/ui/i18n/de.ts`, one e2e file

## Research and decisions

- **Measure rather than breakpoint.** A container query on the list cannot
  express "the table does not fit", because the needed width depends on the
  content (company names, status length, font, zoom, WCAG 1.4.12 spacing).
  Fixed container breakpoints would be wrong for other data. So the component
  measures the table's rendered width against the box (`getBoundingClientRect`)
  and remembers, per layout, the width it needed. That avoids flip-flopping
  between layouts. The cache resets when the shown leads, statuses or dates
  change. A `ResizeObserver` on box and table covers window, zoom, font and
  text-spacing changes.
- **Hiding "Letzte Aktivität"** in `compact` uses `display: none` on the fifth
  column. Header and cells disappear together, so the table stays consistent
  for screen readers. Sorting by activity stays in the select (FR-007).
- **Cards inside very narrow boxes** (320 px, 200 % zoom): a container query
  under 20rem stacks label above value, so long single words keep whole
  (FR-002, edge case).
- **Date without time**: `toLocaleDateString("de-DE", { dateStyle: "medium" })`
  in local time, like the previous timestamp (`02.12.2026`).
- Rejected: moving the card media query to a larger fixed window width. It
  fixes 520/600 px but not 800/900 px beside the step column, and it ignores
  zoom and content.

## Constitution Check

- Boundaries: UI only; domain, storage, files untouched. Pass.
- No new dependency, schema or backup change. Pass.
- Text in catalog (XII): the date formatter lives in `de.ts`. Pass.
- Tests mandatory: the e2e sweep proves SC-001/SC-002, axe and roles prove
  SC-003, and the unchanged design tests prove SC-004. Pass.

## Project Structure

```text
specs/007-lead-liste-breiten/
├── spec.md
├── plan.md
├── tasks.md
├── checklists/requirements.md
└── review/C3.md          # at the gate

src/ui/project/LeadList.tsx      # measured layout, wrapper, date
src/ui/style.css                 # lead list rules only
src/ui/i18n/de.ts                # leads.activityDate
e2e/007-lead-list-widths.spec.ts
```

**Structure Decision**: existing layout; no new module. data-model.md and
contracts are omitted: no data or interface change. quickstart = the gate page.

## Coordination

Parallel threads: 005 (ReviewStep.tsx, LeadLinks.tsx, leadForm.ts) and 008
(GateStep.tsx, PackageStep.tsx, CvStep.tsx). 007 changes only the files above;
in shared files only the `leads` catalog section, the lead list rules in
style.css, and its own STATUS section. Coordinator and UX reviewer: thread
T-01a23578-c538-731b-9580-20ee32e62c08.

## Complexity Tracking

None.
