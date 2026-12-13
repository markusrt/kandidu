# Implementation Plan: Bestätigungen und Hinweise zuverlässig

**Branch**: `011-bestaetigungen-hinweise` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/011-bestaetigungen-hinweise/spec.md`

**Delivery Mode**: **Light** (one C3 gate). Reason: three app-wide defects in
proven pages (inline confirmations, one catalog text, the two notice
regions); no new workflow or stored data, and every risk is reproducible in
Playwright inside the slice. Set by the coordinator's brief (2026-12-13).

## Summary

- **(a) Confirmations cut off (US1).** Twelve inline confirmations focus a
  button when they appear (eleven through `focusOnMount`, the source-link
  row of `LeadLinks.tsx` through an effect). Chrome scrolls a partly visible
  focused button just to the window edge, so the box's lower part stays
  outside. Two more (`ResponseStep` duplicate answer, `BackupImport` replace)
  move no focus and are not scrolled at all. 010 fixed only the lead list
  with a local `scrollIntoViewOnMount`. **Fix**: one stable ref callback
  `revealOnMount` in `src/ui/focus.ts` on every confirmation box: it calls
  `scrollIntoView({ block: "nearest" })` on the box. For a box taller than
  the window whose button already took focus (and so is in view), "nearest"
  aligns the box's lower edge, so the focused button stays visible (FR-003;
  a test guards it). `.confirm` gets
  `scroll-margin-block: var(--space-4)` (the 010 value, now for every box);
  the 010 rule `.lead-list .confirm` and the lead list's own helper go.
- **(b) Lead delete text (US2).** `leads.deletePrompt` in `src/ui/i18n/de.ts`
  names the note again, as in 006 C1 N3: „Entfernt werden: der Lead mit
  seinem Verlauf, n Kommentare, seine Notiz zur Vorbereitung, seine Pakete[
  und das hochgeladene Anschreiben-PDF].“
- **(c) Notice regions (US3).** `App.tsx` renders the status region
  (`.live`, `role="status"`) and the alert region (`.live-alert`,
  `role="alert"`) permanently, but `style.css` hides both with
  `display: none` while empty, which removes them from the accessibility
  tree. **Fix**: while empty they lose padding and margins instead
  (`.live:empty`), so they have no height and margins collapse through
  them: no layout change (SC-005), and the region exists before its text.

## Technical Context

**Language/Version**: TypeScript, React 19 (ADR 001), Node 24.21.0, pnpm 10.34.7

**Primary Dependencies**: none new

**Storage**: none touched

**Testing**: Playwright. New file `e2e/011-bestaetigungen-hinweise.spec.ts`:
one test per confirmation (R2) and the notice-region tests; the 010 test in
`e2e/007-lead-list-widths.spec.ts` covers the lead list and runs with the
new text. Each new confirmation test fails on `41fd5c3` without retries
(recorded in STATUS). Tests that locate "the" alert or count alerts get a
narrower locator (R4).

**Target Platform**: Browser SPA, GitHub Pages

**Project Type**: Single web app

**Constraints**: focus targets unchanged (FR-002); no page moves when a box
is already in view (FR-004); 012 runs in parallel (R5)

**Scale/Scope**: `src/ui/focus.ts`, 13 components with a confirmation box,
`src/ui/style.css`, `src/ui/i18n/de.ts`, e2e

## Research and decisions

- **R1 One ref on the box, not a change to `focusOnMount`.** React attaches
  child refs before the parent's, so the box's ref runs after its button
  took focus (010 relied on this) and its scroll wins. The same ref covers
  boxes that focus in an effect (runs later; the button is then already in
  view, so focusing does not scroll) and boxes without focus. Rejected:
  `focus({ preventScroll: true })` inside `focusOnMount` plus scrolling the
  closest box: misses three boxes and needs a DOM lookup by class.
- **R2 Deterministic test per box.** As in 010 R5: open once and measure the
  focused button (or the box, when focus stays outside) in page
  coordinates, cancel, size the window so that element would be half
  visible, scroll to the top, open again: the box must be fully in the
  viewport and the focus where it was. Widths 360 and 1280 px, desktop
  project; the Pixel 7 project skips (window size is the variable).
- **R3 Confirmations in scope** (all `.confirm` boxes that ask before an
  action): project delete (`Home`), lead delete (`LeadList`, fixed in 010),
  status undo and comment delete (`HistoryView`), back to review and switch
  to the generated cover letter (`GateStep`), reset on the recovery page
  (`App`) and on Daten (`DataView`), CV delete (`CvStep`), evidence delete
  (`EvidenceStep`), template remove (`TemplatesStep`), source link remove
  (`LeadLinks`), duplicate answer (`ResponseStep`), backup replace
  (`BackupImport`, on Daten and on the recovery page; one component, one
  test). Not in scope: the copy-failed box in `PromptStep` (a notice with a
  way out, no question).
- **R4 Tests and the always-present regions.** Playwright's role locators
  skip `display: none` elements but not empty zero-height ones, so
  `getByRole("alert")` now also finds the empty alert region. Tests that
  mean a confirmation or an error locate it by its text or container;
  "no alert" assertions count alerts with text. Assertions stay the same.
- **R5 Coordination with 012.** 012 changes date formats and removes the
  "Aktueller Stand" card and its focus target on Status und Verlauf. 011
  touches `HistoryView.tsx` only on its two confirmation boxes and no
  date text. Before shipping: rebase onto `origin/main`, rerun
  `pnpm verify`, check the notice tests on Status und Verlauf.

## Constitution Check

- Boundaries: UI only; domain, storage and files untouched. Pass.
- No new dependency, schema or backup change. Pass.
- Text in the catalog (XII): one changed catalog string. Pass.
- Accessibility (V): focus targets unchanged, notice regions exposed. Pass.
- Tests mandatory: one failing-first e2e test per confirmation and per
  region, plus `pnpm verify`. Pass.

## Project Structure

```text
specs/011-bestaetigungen-hinweise/
├── spec.md
├── plan.md
├── tasks.md
├── checklists/requirements.md
└── review/C3.md          # at the gate

src/ui/focus.ts                       # revealOnMount
src/ui/**/<13 components>.tsx         # ref on each confirmation box
src/ui/style.css                      # .confirm scroll margin, empty regions
src/ui/i18n/de.ts                     # lead delete text
e2e/011-bestaetigungen-hinweise.spec.ts
e2e/*.spec.ts                         # narrower alert locators (R4)
```

**Structure Decision**: existing layout; no new module. data-model.md and
contracts are omitted: no data or interface change. quickstart = the gate
page.

## Coordination

012 ("Status und Verlauf aufräumen") runs in parallel in another thread; the
second to merge rebases (R5). Coordinator and UX reviewer: thread
T-01a23578-c538-731b-9580-20ee32e62c08.

## Complexity Tracking

None.
