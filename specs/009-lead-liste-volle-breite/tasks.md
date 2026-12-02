---

description: "Tasks for 009-lead-liste-volle-breite"
---

# Tasks: Lead-Liste über die volle Breite

**Input**: Design documents from `/specs/009-lead-liste-volle-breite/`

**Prerequisites**: plan.md, spec.md

**Tests**: MANDATORY (constitution VIII). The behavior is layout in a real
browser, so Playwright proves it; no domain code changes, so no unit test.

**Delivery Mode**: Light (one C3 gate)

## Format: `[ID] [P?] [Story] [ROUTINE?] Description`

---

## Phase 1: User Story 1 - Die Lead-Liste nutzt die ganze Seitenbreite (Priority: P1)

**Goal**: On "Leads" the step bar stands on top at every width; the list gets the full content width.

**Independent Test**: three leads (one with an interview), 700–1600 px in 20 px steps with a reload at each width; the same with long names.

- [x] T001 [US1] `Stepper` in src/ui/Stepper.tsx takes `top?: boolean` and adds the class `stepper-top`; src/ui/project/ProjectView.tsx sets it for `step === "leads"` only (FR-001, FR-005)
- [x] T002 [US1] In src/ui/style.css scope the wide-screen column rules (float, content margin, table width, column list, connector lines) to `.stepper:not(.stepper-top)` and apply the narrow link rules to `.stepper-top` at every width; `main` keeps `--content-width-wide` (FR-001, FR-002, FR-006)
- [x] T003 [US1] e2e/007-lead-list-widths.spec.ts, block "009 lead list full width": bar above the heading and list as wide as the content at 1280 px, also without leads (US1 AS1, AS5); layout after reload at the SC-001/SC-002 widths for valid-three-leads and valid-long-titles with one interview; height ≤ 300 px at 900 px (SC-003); no side scroll 320–1600 px (SC-004, FR-006) and axe on "Leads" (SC-006) through the existing 007 sweep and axe tests in the same file, which now run with the bar on top; the sweep also asserts that a wider window never gets a narrower layout (SC-001). Adjust the 007 expectations in the same file where plan.md says why (FR-003)

## Phase 2: User Story 2 - Die Schrittleiste bleibt die Navigation des Projekts (Priority: P2)

**Goal**: Same steps, order, labels and current mark; other steps keep the left column.

- [x] T004 [US2] Extend that block: same four links, "Schritt 4 von 4", `aria-current` on "Leads"; switching to "Antwort" at 1280 px shows the bar left again; Tab reaches the step links before filter and list (FR-004, FR-005, US2 AS1–AS3)

---

## Phase 3: Polish & Acceptance (C3)

- [x] T005 Run `pnpm verify` (SC-005: existing design and stepper tests unchanged); compare "Links", "Prompt", "Antwort" at 1280 and 360 px with `main` (SC-005); capture "Leads" at 1280, 900, 800 and 360 px with usual and long names; measure the layout boundaries 700–1600 px; send them to the coordinator thread for a UX review and fold in its blocker and should-fix findings
- [x] T006 [GATE] C3 checkpoint: run `pnpm verify`; local review (speckit-reviewer instructions); start the preview and confirm the URL responds; update docs/STATUS.md and the spec in the same commit; write specs/009-lead-liste-volle-breite/review/C3.md from docs/templates/gate-review.md (≤3 steps); commit; request explicit acceptance. **STOP**; never mark accepted without a recorded human decision.

---

## Dependencies & Execution Order

T001 → T002 → T003 → T004 (one commit for US1 and US2, see STATUS) → T005 → T006.
No `[ROUTINE]` tasks: each one is small and shapes the shared step bar.
