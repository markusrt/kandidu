# Implementation Plan: Status und Verlauf aufräumen

**Branch**: `012-status-verlauf-aufraeumen` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/012-status-verlauf-aufraeumen/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: wording of dates and one
card on a proven page; no new workflow, no stored data, every risk (table
width, focus, announcement) is testable in Playwright inside the slice. Set by
the coordinator's brief (2026-12-13).

## Summary

All date text comes from `src/ui/i18n/de.ts`. Today it has six
`Intl.DateTimeFormat`s: `format.date` (long month, also the letter's
`Datum`), `format.shortDate` (`01.12.2026`, also the letter's
`Geburtsdatum`), `format.timestamp` (`dateStyle: "medium"` = `13.12.2026,
10:30`), `format.dateTime` (`14. Januar 2027 um 10:30`), and in `leads`
`activityDate` (`13.12.2026`) and `nextShort` (`14.01.2027, 10:30`).

- **US1 (dates).** The `format` group gets one style, `day: "numeric",
  month: "short", year: "numeric"` (+ `hour`/`minute` for times):
  `format.date` (UTC day, `1. Dez. 2026`), `format.dateTime` (local value,
  `14. Jan. 2027, 10:30`), `format.timestamp` (instant in the device's zone,
  `13. Dez. 2026, 10:30`). `format.shortDate`, `leads.activityDate` and
  `leads.nextShort` go away; their callers use `format.*` (activity date:
  a local-zone date formatter, `format.day(iso)`). The letter keeps its
  wording through two own formatters in the `letter` group
  (`letter.date`, `letter.birthDate`), used by `letterFormatter` (FR-005).
  `LeadList.tsx` drops the cards/table branch for the next appointment.
- **US2 (card).** `HistoryView.tsx` removes the "Aktueller Stand" section;
  the "Nächste Einladung" paragraph moves directly below the `h1`. The `h1`
  gets a ref and `tabIndex={-1}` and is the focus target after a saved
  status change or interview (FR-008). Focus uses `preventScroll`, and the
  page then scrolls up only if the top of `main` (where the live region and
  the status chip are) is above the window (FR-009); at 1280 px nothing
  moves. Catalog: `history.currentHeading` and `history.current` go away.

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new

**Storage**: none touched

**Testing**: Vitest for the catalog formatters (`src/ui/i18n/index.test.ts`:
asymmetric dates such as 1 Dec, 30 Sep, 14 Jan 10:05, and the letter forms
unchanged). Playwright: new `e2e/012-status-verlauf.spec.ts` (date journey
across pages; focus and announcement at 360 and 1280 px). Existing e2e
expectations with old date text are updated; the 009 width expectations
move only as the owner decides (spec Clarifications, T005).

**Target Platform**: Browser SPA, GitHub Pages

**Project Type**: Single web app

**Constraints**: lead list layout rules (007, 009, 010) unchanged; their
measured widths shift with the longer date (owner decision, T005); Feature
011 changes live regions in parallel, so the announcement is asserted on the
`role="status"` region's text, and the branch rebases on `origin/main` and
reruns `pnpm verify` before shipping.

**Scale/Scope**: `src/ui/i18n/de.ts`, `src/ui/i18n/index.tsx`,
`src/ui/lead/HistoryView.tsx`, `src/ui/lead/PackageStep.tsx`,
`src/ui/project/LeadList.tsx`, tests.

## Research and decisions

- **R1 Form.** `month: "short"` in de-DE gives `Jan.`, `Feb.`, `März`,
  `Apr.`, `Mai`, `Juni`, `Juli`, `Aug.`, `Sept.`, `Okt.`, `Nov.`, `Dez.`
  (Node 24 ICU, checked). With time: `14. Jan. 2027, 10:30`. Chromium uses
  the same CLDR data; the e2e tests assert the rendered text.
- **R2 Table width.** The table cells for dates are `nowrap` (007). The new
  form is up to 4 characters longer per cell. The layout is measured (010),
  so the list may become compact a little earlier; 009 SC-002 (full table
  at 1000 px with long names) and the 007/010 tests decide. If they fail,
  stop and ask the owner (spec Assumptions).
- **R3 Scroll after focus.** Today the focused `h2` sits at the top edge, the
  notice above it out of view at 360 px (captured before the change). Focus
  on the `h1` alone would do the same. Scrolling `main`'s top into view
  when it is above the window shows notice, chip and `h1` together.

## Constitution Check

- XII: every string and date format stays in the catalog; `Intl` formats.
- V: focus target, visible notice, live region, 360 px.
- VIII: unit + e2e; SC-003 test fails on the old build.
- No schema, storage, dependency or architecture change; no ADR needed.

## Project Structure

No new source files; one new e2e file.
