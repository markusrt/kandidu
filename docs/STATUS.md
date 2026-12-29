# Current handoff

## 013-loesch-texte (done and shipped 2026-12-29)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08 (chat
  2026-12-28), from two 011 review items (STATUS 011: project delete text
  without the leads' preparation notes; nit N1 lead delete text names parts
  that do not exist). Owner decision (chat 2026-12-15, verbatim, on the
  recommendation to build both as one small Light feature): "Okay". Amp
  thread T-01a2bccd-1d1e-712e-bfa5-0d6b32c875f5.
- Branch: **`013-loesch-texte`** (local, from `origin/main` `ff9ca7b`, 011
  and 012 shipped).
- **Delivery Mode: Light** (one C3 gate), set by the brief. Reason: wording
  of two existing confirmations; no workflow, data, or deletion change.
- Ship mode: **`auto-merge`** (AGENTS.md owner rule). Before shipping:
  rebase on `origin/main`, rerun `pnpm verify`.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked against
  nodejs.org SHASUMS256), pnpm 10.34.7 via corepack. Model routing: Amp
  session; `pnpm models:check` not applicable; no `[ROUTINE]` tasks.
- Findings before any change (`ff9ca7b`, code reading): the lead prompt
  always lists comments (also "0 Kommentare"), the note and the packages;
  the project prompt omits the leads' preparation notes and always lists
  links, answers and leads, though a new project has no links (domain
  `createProject` starts with `links: []`). Deletion itself
  (`deleteLead`/`deleteProject` in storage) removes the lead record with
  history, comments, note, packages and the cover PDF file.
- Spec decisions (no marker, for the coordinator's UX review): exact texts
  in spec FR-002/FR-004; packages counted like comments ("1 Paket"); links
  counted ("das Projekt mit 2 Links", or "das Projekt" without links).
- Analyze (by hand, 2026-12-28): FR-001–FR-006 and SC-001–SC-004 covered by
  T001–T008 (table in tasks.md); no constitution conflict; no dependency,
  schema or backup change. No gaps.
- Spec examples changed while writing tests: the full lead has 2 packages
  (not 1), so both "Paket" forms are covered across the examples.
- US1 done 2026-12-28 (T001–T003). `leads.deletePrompt(company, { comments,
  note, packages, coverPdf })`; parts joined by `Intl.ListFormat` de-DE,
  "Entfernt wird"/"Entfernt werden" by count. `expectOpensInView` and
  `confirmation` moved unchanged from the 011 file to `e2e/flows.ts` so 013
  reuses the same in-window check. Evidence, Chromium without retries:
  - Unit (hand-written texts: no parts, 1 comment, full lead, 1.000
    comments + 1 package) failed on the old catalog ("NaN Kommentare, seine
    Notiz zur Vorbereitung, seine Pakete"), pass now (i18n 52 passed).
  - New `e2e/013-loesch-texte.spec.ts` US1 tests (fresh lead text; full lead
    with 2 comments, note, 2 saved packages, cover PDF; Probe KG in the same
    project without parts; full prompt in view at 1280 and 360 px with
    > 15 px room, focus on "Abbrechen"): on `ff9ca7b` (scratch worktree
    build) 2 of 2 failed ("Entfernt werden: der Lead mit seinem Verlauf, 0
    Kommentare, seine Notiz zur Vorbereitung, seine Pakete."; "seine Pakete"
    instead of "2 Pakete"); with the change 2 passed.
  - `e2e/007-lead-list-widths.spec.ts` (010/011 test now expects the empty
    lead text) and the 011 file: 36 passed, 31 skipped, **1 failed: 009
    "at 900 px three usual leads take at most 300 px (SC-003)"**, 314 px.
    Not 013: the coordinator reported it failing on `main` `ff9ca7b` too
    (2026-12-28; since 012 "Letzte Aktivität" shows today's date, and on
    days with wide digits the title wraps to three lines). Owner decides
    the fix; 013 ships only after `main` is green again (coordinator).
  - Lint 22 warnings, 2 infos (untouched `style.css`), typecheck clean.
- US2 done 2026-12-28 (T004–T006). `home.deletePrompt(project, { links,
  responses, leads, comments, notes, packages, coverPdfs })`, lead parts
  summed in `Home.tsx`; dative forms in the leads' "mit …" list. Evidence,
  Chromium without retries:
  - Unit (empty project; 1 link + 1 answer + 1 lead; full example of US2
    AS2; no links with plural notes and cover PDFs) failed on the old
    catalog, pass now (i18n 53 passed).
  - New US2 e2e tests (new project; full project with 2 links, 1 answer,
    3 leads, 2 comments, 1 note, 2 packages, 1 cover PDF, in view at 1280
    and 360 px with > 15 px room): on `ff9ca7b` 2 of 2 failed ("das
    Projekt mit seinen Links, 0 gespeicherte Antworten und 0 Leads …";
    full: no notes, no counts); with the change the 013 file, the 011 file
    and `c3-manage`: 36 passed, 18 skipped (mobile). `c3-manage` unchanged:
    its "1 Lead" and "1 gespeicherte Antwort" still hold.
  - Lint 22 warnings, 2 infos (untouched `style.css`), typecheck clean.
- `KANDIDU_E2E_PORT=4196 pnpm verify` on `3032691` (2026-12-28): exit 1
  from one e2e test only. Lint 22 warnings, 2 infos (untouched
  `style.css`), typecheck, architecture, unit 35 files / 457 tests +
  script tests, build; e2e 304 passed / 47 skipped / **1 failed: 009
  SC-003 "at 900 px three usual leads take at most 300 px"** (the `main`
  failure above, not 013).
- Local review (Amp subagent with `.claude/agents/speckit-reviewer.md`,
  fresh context, read-only, on `3032691`): 0 blocker, 2 should-fix, 4 nits.
  Confirmed: wording matches FR-002/FR-004; verb agreement, plural and
  dative forms right for every combination; counts match what
  `deleteLead`/`deleteProject` remove; a stored note is never empty
  (domain trims, schema `.min(1)`); no text outside the catalog. Fixed: S1
  gate page cited captures not yet in `review/img/` → added; S2 plan said
  the 007 test was unchanged → reworded; N3 T001 named 1 package → 2; N4
  SC-001 coverage: unit case "note + cover PDF only" added (i18n 53
  passed). Left: N5 "das Projekt mit 1 Link, 1 gespeicherte Antwort …"
  could read as if "mit" also governed the answer; grammatical and as in
  FR-004, for the coordinator's UX review. N6 the local `sum` in
  `Home.tsx` (one prompt, four uses) is fine.
- T007 (2026-12-28): captures at 360 and 1280 px (2x, Chromium) in
  `.amp/in/artifacts/013/` (not committed; four copied to
  `specs/013-loesch-texte/review/img/`, 1x, 64 colors): lead empty (Probe
  KG) and full (Muster AG), project empty ("Neues Projekt") and full
  ("Ausbildung 2027"). Inspected: text word for word, both buttons in
  view, no side scroll; room below the box 43–349 px. A first capture
  right after a reload showed the empty-lead box at 360 px only about 4 px
  above the edge: the web font arrived after the box scrolled into view
  (010's late-font case). With the font loaded, the same box has 16.5 px
  room (measured in a scratch test), and the 013/011 tests (> 15 px) pass.
  Not changed by 013: its texts are shorter than or as long as before for
  that lead.
- Preview: orb service `kandidu-013-preview` (vite preview of a copy of
  `dist` in `/tmp/kandidu-013-dist`), portal
  <https://t-03hi0zhprs5q9tmvm9izs73lh-p20449.onamp.dev/> (Amp sign-in,
  only while this orb runs), HTTP 200.
- Gate page `specs/013-loesch-texte/review/C3.md` written; sent with portal
  and captures to the coordinator for the UX review before the owner sees
  it.
- Coordinator UX review (2026-12-28, the 8 captures and the portal,
  Chromium de-DE, empty lead at 360×740 and 1280×720): 0 blocker, 1
  should-fix. Holds: empty lead text live, focus on "Abbrechen", box at
  233–499 px at 360 px, box ends before the edge at 1280 px as in 011, no
  side scroll. Answers: packages counted, yes; links counted (only "das
  Projekt" without links), yes. S1 (was review nit N5): the full project
  text mixed nominative and dative ("das Projekt mit 2 Links, 1
  gespeicherte Antwort und 3 Leads mit Verlauf, 2 Kommentaren, …") → two
  nominative sentences: "Entfernt werden: das Projekt, 2 Links, 1
  gespeicherte Antwort und 3 Leads mit ihrem Verlauf. Mit ihnen werden auch
  2 Kommentare, 1 Notiz zur Vorbereitung, 2 Pakete und 1 Anschreiben-PDF
  gelöscht."; the second sentence only when the leads have such parts; 1
  lead: "1 Lead mit seinem Verlauf. Mit ihm …"; "wird" when the leads have
  exactly one such part. Lead text unchanged. Spec US2, FR-003, FR-004,
  clarifications, plan and gate page updated. Evidence: unit (now 6
  project cases, also 1 lead + 1 comment, links + answer without leads)
  failed on the old text, pass now (i18n 53 passed); 013, 011 and
  `c3-manage` e2e 36 passed, 18 skipped (mobile); new captures: full
  project text in view at 360 px (room 349 px) and 1280 px (136 px), 013
  e2e asserts > 15 px. Portal restarted on the new build (bundle has the
  new text), HTTP 200.
- `KANDIDU_E2E_PORT=4196 pnpm verify` after S1 (2026-12-28): exit 1 from
  the 009 SC-003 test only (the `main` failure, allowed by the
  coordinator); lint 22 warnings, 2 infos, typecheck, architecture, unit
  35 files / 457 tests, build, e2e 304 passed / 47 skipped / 1 failed.
- Coordinator confirmed S1 (2026-12-28): two clear sentences, box and
  buttons fully in view at 360 px, gate page fits; nothing left open from
  the UX review. Gate presented to the owner.
- **C3 decision (owner, chat 2026-12-29, relayed verbatim by the
  coordinator):** "Alles wie empfohlen". The coordinator's recommendations
  it refers to: (1) accept C3, ship `auto-merge`, but only once `main` is
  green again; (2) the 009 SC-003 failure on `main` is fixed by a separate
  fix thread, not by 013. No feedback file. GATE T008 ticked; spec status
  Accepted (C3, 2026-12-29).
- Before shipping (coordinator): wait for the coordinator's message with
  the merge commit of the SC-003 fix on `main`; then rebase onto
  `origin/main`, `pnpm verify` must pass completely, `pnpm ship --mode
  auto-merge`; report PR, merge commit, main run, live URL and open items
  to the coordinator.
- Rebased 2026-12-29 onto `origin/main` `1e1c9bc` (SC-003 fix `0cd7eb5`,
  PR #31) without conflict. `KANDIDU_E2E_PORT=4196 pnpm verify`: exit 0;
  lint 22 warnings, 2 infos (untouched `style.css`), typecheck,
  architecture, unit 35 files / 457 tests, build, e2e 306 passed / 48
  skipped, 0 failed.
- Ship result (2026-12-29, `pnpm ship --mode auto-merge`, exit 0, no
  retries): PR <https://github.com/markusrt/kandidu/pull/32>, both PR
  verify runs (52524646597, 52524657891) success; merged by rebase, `main`
  `2d188ca` (013 commits `d3b6e9e`..`2d188ca` on top of `1e1c9bc`); main
  run <https://github.com/markusrt/kandidu/actions/runs/52526103474>,
  attempt 1: verify, pages-check and deploy success. Live
  <https://markusrt.github.io/kandidu/> HTTP 200; bundle
  `assets/index-k0z5gY8-.js` contains `Mit ${r?"ihm":"ihnen"}
  ${c?"wird":"werden"} auch … gelöscht.` and "Entfernt wird"/"Entfernt
  werden". The script commented the deploy on PR #32; remote branch
  deleted.
- Exact next action: 013 is live on `main`: both delete prompts name only
  what exists (lead list and home page). This ship record (013 thread commit
  `a31294d`) reaches `main` with the coordinator's docs PR #30. No open
  013 items. Next
  on `main`: the coordinator's docs PR #30.

## 012-status-verlauf-aufraeumen (parallel feature, started 2026-12-13)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08 (chat
  2026-12-13). Owner decision, verbatim: "Alles wie empfohlen, 1 und 2
  parallel starten" (one date format for the app; drop the "Aktueller
  Stand" card with a new focus target). Amp thread
  T-01a2710a-5600-7686-8db1-92f4395c79d5.
- Branch: **`012-status-verlauf-aufraeumen`** (local, from `origin/main`
  `41fd5c3`). Number 012 set explicitly: 011 runs in parallel and is not on
  `main` yet.
- **Delivery Mode: Light** (one C3 gate), set by the brief. Reason: dates
  and one card on a proven page; no workflow or data change.
- Ship mode: **`auto-merge`** (AGENTS.md owner rule). Before shipping:
  rebase on `origin/main` (011 changes live regions and confirmations),
  rerun `pnpm verify`.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked), pnpm
  10.34.7 via corepack, Playwright Chromium. Model routing: Amp session;
  `pnpm models:check` not applicable; no `[ROUTINE]` tasks.
- Spec decision (no marker): date form "1. Dez. 2026", with time "14. Jan.
  2027, 10:30" (reasons in the spec overview). Not asked: the brief asked
  for a clarify question only if readability or room at 360 px argued
  against it. Open risk: the lead-list table may turn compact earlier;
  009 SC-002 decides (T005); if it fails, the owner gets the question.
- Before the change (`41fd5c3`, Chromium, 360×780): after "Versendet" the
  page scrolls to "Aktueller Stand" (scrollY 172); the notice "Status
  geändert" is above the window.
- Analyze (by hand, 2026-12-13): FR-001–FR-010 and SC-001–SC-005 covered by
  T001–T010 (table in tasks.md); no constitution conflict; no dependency,
  schema or backup change. No gaps.
- US1 (T001–T004) done 2026-12-13. `de.ts` has one short-month style for
  `format.date` (UTC day), `format.day` (local day of an instant),
  `format.dateTime`, `format.timestamp`; `format.shortDate`,
  `leads.activityDate`, `leads.nextShort` removed; the letter keeps "18.
  Oktober 2026" / "30.04.2001" through `letter.date`/`letter.birthDate`.
  The lead list shows one appointment text in every layout. Evidence:
  unit formatter tests failed on the old catalog ("1. Dezember 2026", "14.
  Januar 2027 um 10:05"), pass now (453 unit tests); new
  `e2e/012-status-verlauf.spec.ts` US1 test passes (Paket, Verlauf,
  Vorbereitung, Start, lead list cards and table, CV page). Updated date
  text in e2e 006, 007, c3-lifecycle, and the 009 widths in e2e/007 to
  option A (T005, pending).
- **T005 open: owner question (sent to the coordinator 2026-12-13).**
  Sweep (Chromium, reload every 10 px, 680–1100 px, one appointment):
  three leads cards→compact 740 (was 720), →table 850 (was 820); long
  titles 920 (was 900), **1020 (was 1000, 009 SC-002)**. Recommendation A:
  one form, 009 SC-002 becomes 1020 px; B: table keeps the numeric forms.
  The 009 expectations in e2e/007 are set to A (marked pending); the whole
  007 file then passes (17 passed, Chromium). Spec `## Clarifications`
  holds the question.
- Run of e2e 007/006/c3-lifecycle/c3-manage with 4 workers while a sweep
  ran: besides the date expectations, two failures from load and
  infrastructure: 010 "without the font … after the wait" 1283 ms > 1200 ms
  (010 nit N5, load sensitive) and a missing trace file on mobile 006
  SC-006. Alone ×3 with 1 worker: 12/12 passed.
- US2 (T006–T008) done 2026-12-13. `HistoryView`: no "Aktueller Stand"
  card (`history.currentHeading`/`current` removed); "Nächste Einladung"
  is the paragraph right after the `h1`; the `h1` (`tabIndex=-1`) takes
  focus after a saved status change or interview, with `preventScroll`,
  in a layout effect of the commit that shows the saved lead (and the
  notice, same batch); the page scrolls up only if `main`'s top is above
  the window, then keeps the `h1` in view on very short windows. Scrolling
  right after the save failed at 360 px: the notice rendered later and
  scroll anchoring pushed it above the window (captured in the first run);
  a later frame fixed that but raced React's commit (review N1). Evidence, Chromium without retries:
  - New US2 tests at 360 and 1280 px (keyboard "Versendet", then
    "Einladung eintragen"; `h1` focused, `role="status"` text, notice,
    chip and `h1` fully in view, next interview after the `h1`): on
    `41fd5c3` both fail (card present; with the card checks removed in a
    scratch copy: `h1` not focused); with the change 012 file + c2-a11y
    keyboard test ×3: 15 passed (9 mobile skips).
  - SC-004, 360×780, fresh page without interview: "Status ändern" starts
    at 302 px (page) vs 419 px on `41fd5c3`, 117 px higher; `h1` at 253 px
    in both.
  - c2-a11y keyboard test now expects the `h1` as focus target.
  - Lint 22 warnings, 2 infos (all in untouched `style.css`), typecheck,
    unit 453 passed.
- `KANDIDU_E2E_PORT=4196 pnpm verify` on `6d385ad` (2026-12-13): exit 0;
  lint 22 warnings, 2 infos (untouched `style.css`), typecheck,
  architecture, unit 35 files / 453 tests, build, e2e 277 passed / 27
  skipped.
- Local review (Amp subagent with `.claude/agents/speckit-reviewer.md`,
  fresh context, read-only, on `6d385ad`): 0 blocker, 1 should-fix, 2 nits,
  all fixed. S1 spec SC-002, plan, T004 and STATUS said only date text
  changed in the 007/009 tests, but the 009 widths moved too (pending
  T005) → reworded. N1 focus and scroll in a `requestAnimationFrame` after
  the save could run before React commits the notice → layout effect on
  the saved lead. N2 on very short windows the scroll could leave the
  focused `h1` below the window → `scrollIntoView({ block: "nearest" })`
  when needed. After the fix: 012 file, c2-a11y keyboard test and
  c3-lifecycle ×3 with 2 workers: 57 passed, 9 skipped (mobile).
- Preview: orb service `kandidu-012-preview` (vite preview of `dist`),
  portal <https://t-03heu18nvdtxp10uaz7qad4gl-p26034.onamp.dev/> (Amp
  sign-in, only while this orb runs), HTTP 200.
- T009 (2026-12-13): captures at 360 and 1280 px in
  `.amp/in/artifacts/012/` (not committed; four copied to
  `specs/012-status-verlauf-aufraeumen/review/img/`): Paket sent date,
  Verlauf opened, after an interview by keyboard, history list, lead list.
  Inspected: notice, badge and `h1` in view at both widths; no old date
  form; table dates on one line. The `h1` focus has no ring (`h1:focus {
  outline: none }`, like route focus; the old `h2` had none either).
  Found on `41fd5c3` too, not 012: at 1280 px the "Vor Ort"/"Online" radio
  inputs are 702 px wide and their labels 12 px (measured on both builds)
  → backlog proposal to the coordinator.
- Gate page `specs/012-status-verlauf-aufraeumen/review/C3.md` written;
  sent with portal and captures to the coordinator for the UX review
  before the owner sees it.
- Coordinator UX review (2026-12-13, portal, Chromium de-DE, 360×740 and
  1280×800): 0 blocker, 1 should-fix, 1 nit. Holds: focus on the `h1`
  after "Zusage", `role=status` text, notice and `h1` fully in view, no
  side scroll, "13. Dez. 2026" in Verlauf, lead list, CV; no focus ring on
  the `h1` accepted. S1: Paket showed "Frist 31.01.2027" next to
  "Versendet am 13. Dez. 2026.", "Beginn 01.09.2027" on Prüfen and
  Vorbereitung → fixed (T011): `format.freeDate` shows deadline and start
  in the app's form only when the whole text is one valid date
  (`TT.MM.JJJJ`, `T. Monat JJJJ`); other text and invalid dates stay
  verbatim; stored text and the input unchanged; spec FR-005, edge cases,
  assumptions and gate page updated. Evidence: unit tests for both forms,
  leap day, "31.02.2027", "31. Juni 2027", "Ende Januar 2027", trailing
  text (455 unit tests pass); new e2e "012 UX S1" sets the stored deadline
  to `31.01.2027`, `30. April 2027`, `Ende Januar`, `31.02.2027` and reads
  Paket's Frist (`31. Jan. 2027`, `30. Apr. 2027`, verbatim, verbatim);
  e2e 005 and 006 expectations follow. N1 (two divider lines below the
  status buttons): the borders of two `fieldset`s, unchanged by 012 and
  visible on `41fd5c3` (capture at 1280 px, lines at 676/701) → left as is.
  The radio layout defect is with the owner (coordinator: do not touch).
- **Owner decision on the 011 and 012 gates (chat 2026-12-15, relayed
  verbatim by the coordinator):** "Alles wie empfohlen aber prüfe bitte
  diesen Hinweis bevor etwas neues gepusht wird: Deploy job keeps failing
  on kandidu main In GitHub Actions, the Verify run on main (8c999c9)
  ended with a failed deploy job on attempt 3 last night at 20:31 UTC,
  after attempts 1 and 2 also failed; verify and pages-check passed."
  Coordinator: the deploy note is settled (`8c999c9` a GitHub-side failure;
  `d8c35ee` deployed green on attempt 1 at 21:07 UTC, live 200; `pnpm
  ship` now retries it). Meaning for 012, per the recommendations: (1) C3
  accepted, ship `auto-merge`, but only after 011 is on `main`; (2) T005 =
  **A**: the lead-list table shows the same form, 009 SC-002 becomes "all
  columns from 1020 px" (spec Clarifications, FR-003, SC-002); (3) fix the
  "Vor Ort"/"Online" radios in 012 (FR-011, T012).
- T012 (2026-12-15): the rule `input:not([type=checkbox]):not([type=file])`
  gave radios `width: 100%`, padding and border; radios are now excluded
  too (`style.css`), so `.check-field input` sizes them. Only these two
  radios exist in the app. New e2e test at 360 and 1280 px (radio ≤ 32 px,
  label beside it, one line, > 30 px wide, clicking the label checks it):
  before the fix 0/2 (radio 294 px at 360, 702 px at 1280); after it 2/2.
  Measured after: radio 21×21, label 53×26 ("Vor Ort") and 49×26
  ("Online"), 15 px gap, both widths. Captures
  `.amp/in/artifacts/012/auswahl-vor-ort-online-{360,1280}.png`.
- `KANDIDU_E2E_PORT=4196 pnpm verify` with T012 (2026-12-15): exit 0; lint
  22 warnings, 2 infos (= before), typecheck, architecture, unit 455, build,
  e2e 281 passed / 29 skipped. Portal serves this build.
- Coordinator check of T012 on the portal (2026-12-15): circle 21×21 at
  360 and 1280 px, labels on one line, click on "Online" selects, no side
  scroll, Paket still "Frist 31. Jan. 2027". No open review points.
- Rebase (2026-12-15) onto `origin/main` `0f5c24c` (011 merged, live): one
  conflict, both features added a section at the top of this file; kept
  both. No code conflicts. 011 keeps empty notice regions in the tree;
  012's tests read the announcement through the single `role="status"`
  region and use no page-wide `getByRole("alert")`, so `alerts(page)` is
  not needed. 012 file + c2-a11y + 011 file: 35 passed, 19 skipped.
  `KANDIDU_E2E_PORT=4196 pnpm verify` on the rebased branch: exit 0; lint 22
  warnings, 2 infos; typecheck, architecture, unit 455, build, e2e 301
  passed / 43 skipped.
- **C3 GATE T010 done** (owner decision above). Spec IDs delivered:
  US1, US2, FR-001–FR-011, SC-001–SC-005.
- Ship: `pnpm ship --mode auto-merge` (rebase merge) after this commit;
  PR, merge commit, run and live URL go into the next branch's first commit.
- **Ship result (2026-12-15, `pnpm ship --mode auto-merge`, exit 0, no
  retries):** PR <https://github.com/markusrt/kandidu/pull/29>, PR checks
  green (Verify runs 49476499724 and 49476507732), rebase-merged; `main` =
  `ff9ca7b`. Main run
  <https://github.com/markusrt/kandidu/actions/runs/49477591134>: verify,
  pages-check and deploy green on the first attempt. Live
  <https://markusrt.github.io/kandidu/> answers 200; bundle
  `index-CrieGTmO.js` has "Nächste Einladung", no "Aktueller Stand", the
  month list of `freeDate`; `index-x_96dKI4.css` has
  `not([type=radio])`.
- Next action: none for 012; the feature is complete and live. This record
  (012 thread commit `b964dfb`) reaches `main` with the coordinator's docs
  branch.

### Fix T013: lead table at 900 px depends on the date (2026-12-29)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08, owner
  decision (chat 2026-12-29, verbatim): "Alles wie empfohlen" (a small fix
  thread; the table gets real room at 900 px; the test no longer depends on
  the date; the coordinator checks 900 px before the merge). Triage: bug
  within the accepted spec → fix task T013 in 012 (009 SC-003). Amp thread
  T-01a2c1ab-378c-70d9-ba16-fb61448872ee. Branch `012-lead-table-900-fix`
  from `ff9ca7b`. Ship mode `auto-merge` (owner rule). Feature 013 and the
  coordinator's docs PR #30 wait for this merge; their files are untouched.
- Cause (`ff9ca7b`, Chromium, 900 px, three usual leads + appointment):
  every column except "Stelle" is at its minimum (header "Unternehmen" 104
  px, nowrap status chip 200, appointment 142, activity date, "Löschen" 96),
  so "Stelle" gets the rest. It needs about 186 px for two lines. With
  "15. Dez. 2026" it got 186.2 (table 247 px), with "28. Dez. 2026" 184.4
  and with "30. Sept. 2028" 181 → three lines, rows 84 px, table 314 px.
  Widest date in the table font (all days 2026–2035, rendered width):
  "30. Sept. 2028" and other September days with digits 0/2/4/8, 94 px;
  "28. Dez. 2026" 87 px; narrowest "1. Juli 2031" 71 px.
- The switch points depend on the date too (table min-content + 64 px
  gutters): full table for usual leads from 829 px ("1. Mai 2027") to
  about 851 px (Sept.), for long names 1003 to about 1025 px. So on `ff9ca7b` 009 SC-001/
  SC-002 fail on September days: with the clock at 30 Sept 2028 the 009
  reload test shows "compact" at 850 and at 1020 px.
- Fix (`style.css`): the full table (only `data-layout="table"`, not the
  compact one, not the delete confirmation row) drops the left padding of
  its first and the right padding of its last column, so text lines up with
  heading and filters and "Stelle" gains 16 px. The compact table keeps its
  padding, so its switch points (741/915 px) do not move. The full table's
  switch points move 16 px earlier: usual leads 813 to about 835 px, long
  names 987 to about 1009 px, i.e. at the widest date still compact at 830/980 px and
  full at 850/1020 px, now for every date.
- Measured with the fix, 900 px, "30. Sept. 2028": table 247 px (header 61,
  rows 62), columns 99 / 195 / 200 / 142 / 112 / 88 px; "Stelle" wraps to
  three lines below about 891 px (9 px room; before: none). With "28. Dez.
  2026": columns 99 / 198.5 / 200 / 142 / 108 / 88, wraps below 886 px.
  More room would need the full table to appear earlier than the 830/850
  px grid (owner question, not done).
- Tests (`e2e/007-lead-list-widths.spec.ts`): every test runs on a fixed
  clock at 30 Sept 2028 (`page.clock.setFixedTime`); SC-003 runs on that
  day and on 28 Dec 2026 and also checks the layout and the shown date.
  On `ff9ca7b` (`style.css` stashed, rebuilt): both SC-003 tests fail with
  314 px; the whole file 4 failed (both SC-003, 009 reload at 850 and 1020
  px) / 14 passed. With the fix: whole file 18 passed (Chromium).
- Captures (not committed): `.amp/in/artifacts/lead-list-900-before.png`,
  `lead-list-900-after.png`, `lead-list-1280-after.png`,
  `lead-list-1280-confirm-after.png`.
- Preview: orb service `kandidu-preview`, portal
  <https://t-03hi8ddel6vdtsbkfc4rp327i-p26974.onamp.dev/> (Amp sign-in,
  only while this orb runs).
- Coordinator check and OK (2026-12-29, portal, Chromium de-DE, real date
  29 Dec, one lead): full table at 880, 890 and 900 px, rows 62 px, no side
  scroll; first column flush with the `h1` (32 px at 900, 144 px at 1280);
  delete confirmation at 1280 px as before; measurement with
  "30. Sept. 2028" accepted. Verbatim: "Grenzen bitte nicht verschieben.
  9 px für das breiteste mögliche Datum reichen, solange der Test es
  bewacht, und die Grenzen sind vom Owner angenommen." Then: "OK von mir,
  bitte shippen".
- `origin/main` still `ff9ca7b`: no rebase needed.
- `KANDIDU_E2E_PORT=4300 pnpm verify` on `1059567` (2026-12-29, Node
  24.21.0, pnpm 10.34.7): exit 0; lint 22 warnings, 2 infos (= before),
  typecheck, architecture, unit 35 files / 455 tests, build, e2e 302 passed
  / 44 skipped. Model routing: Amp session, `pnpm models:check` not
  applicable; nothing delegated.
- Ship result (2026-12-29, `pnpm ship --mode auto-merge`, exit 0, no
  retries): PR <https://github.com/markusrt/kandidu/pull/31>, PR checks
  green (verify ×2), rebase-merged as `0cd7eb5` (fix) and `1e1c9bc` (docs)
  on `main`. Main run
  <https://github.com/markusrt/kandidu/actions/runs/52521425493>: verify
  7m12s, pages-check, deploy 51s, all success on attempt 1. Live
  <https://markusrt.github.io/kandidu/> serves the new rule (checked in
  the deployed CSS). Preview service `kandidu-preview` stopped.
- Next action: none for T013; `main` is green again, Feature 013 and docs
  PR #30 can merge. This record (fix thread commit `dd61792`) reaches
  `main` with the coordinator's docs branch.

## 011-bestaetigungen-hinweise (parallel feature, started 2026-12-13)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08 (chat
  2026-12-13). Owner decision, verbatim: "Alles wie empfohlen, 1 und 2
  parallel starten" (1 = this feature from three backlog items: confirmations
  cut off app-wide, 006 C1 N3 lead delete text, empty live regions hidden
  with `display: none`). Amp thread T-01a2710a-4a77-7427-98ff-81906b459113.
- Branch: **`011-bestaetigungen-hinweise`** (local, from `origin/main`
  `41fd5c3`).
- **Delivery Mode: Light** (one C3 gate). Reason: app-wide defects in proven
  pages, no new workflow or data, every risk reproducible in Playwright.
- Ship mode: **`auto-merge`** (owner rule in AGENTS.md, 2026-12-10).
- Parallel: 012 "Status und Verlauf aufräumen" (date formats, removes the
  "Aktueller Stand" card and its focus target). 011 touches `HistoryView.tsx`
  only on its two confirmation boxes. Before shipping: rebase onto
  `origin/main`, rerun `pnpm verify` (plan R5).
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked against
  nodejs.org SHASUMS256), pnpm 10.34.7 via corepack, Playwright Chromium
  installed. Model routing: Amp session; `pnpm models:check` not applicable;
  no `[ROUTINE]` tasks. Context size: not exposed in this Amp session.
- Findings before any change (`41fd5c3`, code reading): 14 inline
  confirmations ask before an action; 11 focus a button through
  `focusOnMount`, `LeadLinks` focuses in an effect, `ResponseStep`
  (duplicate answer) and `BackupImport` (replace) move no focus. Only the
  lead list scrolls its box (010). The two notice regions in `App.tsx`
  (`.live` status, `.live-alert` alert) are `display: none` while empty.
- Analyze (by hand, 2026-12-13): FR-001–FR-008 and SC-001–SC-006 covered by
  T001–T010 (table in tasks.md); no constitution conflict; no dependency,
  schema or backup change; no open marker. Open question for the
  coordinator (not blocking): the project delete text on the home page also
  omits the leads' preparation notes (not in the brief).
- US1 done 2026-12-13 (T001–T004). `revealOnMount` in `src/ui/focus.ts`
  (box `scrollIntoView({ block: "nearest" })`) on all 14 confirmation boxes;
  the lead list's own helper and the `.lead-list .confirm` rule are gone,
  `.confirm` has `scroll-margin-block: var(--space-4)`. Evidence, Chromium
  without retries, new file `e2e/011-bestaetigungen-hinweise.spec.ts`:
  - T001 on `41fd5c3` (built from the unchanged `src`, new test file):
    13 of 13 failed, each at 1280 and 360 px (box not fully in view; room
    below the box 1280/360 px, negative = cut off): project delete −29/−29,
    back to review −13/−13, status undo −13/−13, comment delete −29/−29,
    switch to generated cover −29/−29, recovery reset −13/−13, Daten reset
    −13/−13, backup replace −104/−194 (half the box below the edge), CV
    delete −29/−29, evidence delete −29/−29, template remove −13/−5, source
    remove −13/−13, duplicate answer −84/−136 (half the box). Focus
    assertions passed on `41fd5c3` (focus targets unchanged, FR-002).
  - With the change: the 13 tests and the whole
    `e2e/007-lead-list-widths.spec.ts` (010 confirmation test included)
    30 passed; the 011 file with the FR-003/FR-004 guard 14 passed. The
    guard (box in view does not scroll; box taller than the window keeps
    "Abbrechen" in view) also passes on `41fd5c3` (scratch worktree), as
    intended: it protects behavior, it does not prove the defect.
  - T004 (SC-002): the 011 file ×10 (`--repeat-each 10`, 2 workers on 4
    cores): 140/140 passed; the 010 tests "the last lead's delete
    confirmation opens fully in view" and "delete still asks" ×10: 20/20.
- US2 done 2026-12-13 (T005). `leads.deletePrompt` names "seine Notiz zur
  Vorbereitung" again (006 C1 N3). The 010 test "the last lead's delete
  confirmation opens fully in view" now checks the text and runs at 360 px
  too (cards, cards, compact, table at 360/480/640/1280). Evidence,
  Chromium without retries: whole `e2e/007-lead-list-widths.spec.ts` 17
  passed; that test and "delete still asks" ×10: 20/20.
- US3 done 2026-12-13 (T006–T008). Empty `.live`/`.live-alert` lose padding
  and margin instead of `display: none`: they stay in the accessibility
  tree, have 0 px height, and their margins collapse through them. Evidence,
  Chromium without retries, block "011 notice regions" (both projects):
  - T006 on `41fd5c3` (scratch worktree, new test file): 4 of 4 failed
    (desktop and Pixel 7): no status region found on a fresh page
    (expected 1, received 0).
  - With the change both pass: one empty status and one empty alert region
    by role on home, setup and a lead page, 0 px high; the h1 stands at
    the same position as with the old `display: none` rule (SC-005,
    measured in the same page by toggling that rule); "Gespeichert." appears
    in the element that existed before the save, with its old padding.
  - T008: the first full e2e run with the change had 22 failures (11 tests
    × 2 projects), all page-wide `getByRole("alert")` that now also found
    the empty region (strict mode, or one alert too many in counts). New
    helper `alerts(page)` in `e2e/flows.ts` (alerts with text) replaces
    those 21 calls in 8 files; assertions unchanged. The 9 affected files:
    104 passed, 32 skipped.
- T009 (2026-12-13): first `KANDIDU_E2E_PORT=4196 pnpm verify` after US3:
  lint (warnings = `main`: same 24 diagnostics as `41fd5c3`), typecheck,
  architecture, unit 451 passed, build, e2e 290 passed / 38 skipped /
  2 failed. Both failures (`005 review S1` long host, `006 SC-006` axe on
  lead pages) were `browserContext.close: ENOENT` on trace files, not
  assertions: my screenshot run of Playwright ran at the same time (as
  in 006 C1). Rerun below, alone.
- Captures (2x, Chromium, before = `41fd5c3` scratch worktree on port 4290,
  after = preview): template remove, project delete, lead delete, duplicate
  answer at 1280 and 360 px with "Abbrechen" (or the box) half in view;
  "Gespeichert." after a profile save at 1280/360 px is pixel-identical
  before and after (PIL difference bbox `None`). Five are on the gate page
  (`review/img/`, downscaled to 1x, 64 colors).
- Preview: orb service `kandidu-011-preview` (vite preview of a copy of
  `dist` in `/tmp/kandidu-011-dist`), portal
  <https://t-03heu18betiy2lstgkqqqjklv-p21008.onamp.dev/> (Amp sign-in,
  only while this orb runs); HTTP 200.
- Local review (Amp subagent with `.claude/agents/speckit-reviewer.md`,
  fresh context, read-only): 0 blocker, 1 should-fix, 3 nits. Confirmed:
  no missed confirmation box (15 `.confirm`, 14 with `revealOnMount`, the
  15th is the copy-failed notice excluded by plan R3), no missed page-wide
  alert locator, counts in STATUS and the gate page match the code. Fixed:
  S1 T006 claimed an error-notice check that did not exist → new test
  "an error notice appears in the alert region that was already there"
  (download of a template whose stored file is gone; the text lands in the
  element that was there before). It also passes on `41fd5c3` (the element
  existed there, only hidden), so it is a guard, marked as such; the
  failing-first proof of US3 stays the empty-regions test. With the
  change the three notice tests ×5 in both projects: 30/30. N2 tasks T002
  described a second scroll that the code does not do → reworded. N3
  `revealOnMount` comment: lower-edge alignment only when a button took
  focus first → reworded. N4 gate page said "Aufnahmen pixelgleich"
  without US3 images → now names the saved notice and the heading test.
- `KANDIDU_E2E_PORT=4196 pnpm verify` after the review fixes, alone
  (2026-12-13): exit 0; lint 22 warnings, 2 infos (the same 24 diagnostics
  as `41fd5c3`), typecheck, architecture, unit 35 files / 451 passed,
  build, e2e 294 passed / 38 skipped.
- Model routing: no `[ROUTINE]` tasks, nothing delegated for
  implementation; the review ran as an Amp subagent; `pnpm models:check`
  not applicable (Amp session).
- **C3 GATE T010 pending** (2026-12-13). Gate page
  `specs/011-bestaetigungen-hinweise/review/C3.md`. Spec IDs delivered:
  US1–US3, FR-001–FR-008, SC-001–SC-006. Worktree: branch
  `011-bestaetigungen-hinweise`, local only, not pushed; clean after the
  gate commit. UX review requested from the coordinator thread first; the
  owner's answer is relayed by it and quoted here verbatim. Ship mode
  `auto-merge` (owner rule). Open question (not blocking): the project
  delete text on the home page also omits the leads' preparation notes.
  Limits: Chromium only, no real screen reader or device, Firefox and
  Safari not checked.
- Coordinator UX review (2026-12-13, portal and the 8 captures, Chromium
  de-DE): 0 blocker, 0 should-fix, 1 nit. Lead delete with "Löschen" at
  the lower edge: 360×740 card 208–500 in view; 800×700 and 1280×720 the
  box ends near 703 px (about 1 rem room); focus on "Abbrechen", back to
  "Löschen" after cancel; no horizontal scroll. Notice regions: status
  (polite) and alert empty, `display: block`, visible, 0 px; "Gespeichert."
  lands in role=status on `#/einrichtung/vorlagen`. Nit N1: "0 Kommentare"
  reads awkwardly and the note is named even without one → backlog.
  Coordinator recommends 011 ships before 012 (`alerts(page)` and the
  always-present alert region affect 012's tests).
- **C3 decision (owner, chat 2026-12-15, relayed verbatim by the
  coordinator):** "Alles wie empfohlen aber prüfe bitte diesen Hinweis
  bevor etwas neues gepusht wird: Deploy job keeps failing on kandidu main
  In GitHub Actions, the Verify run on main (8c999c9) ended with a failed
  deploy job on attempt 3 last night at 20:31 UTC, after attempts 1 and 2
  also failed; verify and pages-check passed." Coordinator's reading: C3
  accepted, ship `auto-merge` first, before 012; the project delete text
  (leads' notes) and N1 go to the backlog, not into 011. No feedback file.
  GATE T010 ticked.
- Deploy hint checked before pushing (2026-12-15): run 49158875748
  (`8c999c9`) attempt 3 had verify and pages-check success, deploy failure
  (GitHub side, "Deployment failed, try again later." per coordinator);
  the next main run 49163080742 (`d8c35ee`, ship retry fix, PR #27) has
  verify, pages-check and deploy success; https://markusrt.github.io/kandidu/
  returns 200. No main run since. Nothing blocks the push.
- Rebased 2026-12-15 onto `origin/main` `d8c35ee` without conflict (main
  changed only the ship script, its test, README, ADR 007 and STATUS since
  `41fd5c3`; 012 not merged yet). `KANDIDU_E2E_PORT=4196 pnpm verify`:
  exit 0; lint 22 warnings, 2 infos, typecheck, architecture, unit 451
  passed, build, e2e 294 passed / 38 skipped.
- **Shipped 2026-12-15** with `pnpm ship --mode auto-merge` (exit 0, no
  retry needed): PR https://github.com/markusrt/kandidu/pull/28, PR checks
  green (runs 49472724005, 49472733942), rebase-merged at 05:47 UTC,
  `main` head `0f5c24c`. Main run 49473817781, attempt 1: `verify`,
  `pages-check` and `deploy` success. Live https://markusrt.github.io/kandidu/
  returns 200 and serves `index-CgBR7goz.js` with the new lead delete text
  and the `.confirm` scroll margin. This record (011 thread commit
  `a812b81`) reaches `main` with the coordinator's docs branch.
- Next action: none for 011; the feature is complete. 012 rebases onto that
  `main` and uses `alerts(page)` for page-wide alert lookups. Backlog
  (coordinator): project delete text without the leads' preparation notes;
  N1 lead delete text names only parts that exist.

## 010-lead-liste-layout (parallel feature, started 2026-12-09)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08 (chat
  2026-12-09). Owner decision, verbatim: "5. Ja" to "Werden die Fehler der
  Lead-Liste ein eigenes Feature?" (rules unchanged, prove each defect with a
  test that fails without retries). Amp thread
  T-01a25ce5-5586-73b0-bf1f-87ce6459e6f5.
- Branch: **`010-lead-liste-layout`** (local, from `origin/main` `be5a901`).
- **Delivery Mode: Light** (one C3 gate). Reason: three defects in the proven
  lead list; no new workflow or data; all risks reproducible in Playwright.
- Ship mode for 010: **`auto-merge`** (owner, C3 decision below).
- Parallel: 006 C2 changes only the lead link target in `LeadList.tsx`; 008
  C3 navigation and setup. The second to merge rebases.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked), pnpm
  10.34.7 via corepack, Playwright Chromium installed. Model routing: Amp
  session; `pnpm models:check` not applicable; no `[ROUTINE]` tasks.
- Findings before any change (built `be5a901`, Chromium, no retries; probes
  outside the repo, instrumented copy in a separate worktree):
  - (a) 007 "text spacing" test: 40/40 alone and 110/110 for the whole 007
    file ×10 with 4 workers passed; 200 runs with 8 workers on 4 cores of an
    instrumented copy: 6 stuck at 320 px (`compact`, box 288, table 937,
    page 633 px wider). Every log: font `loadingdone` → deferred
    `setLayout("table")`; in the same frame the `ResizeObserver` updater gets
    `current = table` while the DOM shows `compact`, files 937 under
    `table`, returns `compact`, React bails out, nothing measures again. Not
    "measured before the fonts": attribution of a measurement to the wrong
    layout (plan R1).
  - (b) Fonts are requested only when text uses them; `document.fonts.ready`
    resolves after ~25 ms, before they load. Reload at 9 widths × 2 fixtures:
    no switch without delay; with the font files 300 ms late, 12 of 36
    reloads switch after the first paint (e.g. three leads 700–800 px
    compact → table ~20 frames later); with 150 ms on every request, 12 of 36
    without preload, 0 of 36 with a font preload in `index.html` (plan R3).
  - (c) Separate defect, no layout switch on opening. "Abbrechen" takes
    focus; when it is half visible Chrome aligns only the button, so the box
    ends below the window: 1280×720 with today's text 27 px; with the longer
    006 N3 text at 1280×900 1.5 px when Muster AG is the last row (lead order
    with equal activity time is random, hence 2 of 3 in the 006 thread).
- Spec `specs/010-lead-liste-layout/spec.md` (de-DE): US1 = (a), US2 = (b),
  US3 = (c). One marker: FR-005, the longest wait for the font. Sent to the
  coordinator 2026-12-09 with the recommendation 1 s; open. Coordinator UX
  notes for US2 (2026-12-09): try a font preload and measure it; keep the
  list's space while it waits, no spinner or text below 1 s. Other
  confirmations of the app (same focus pattern) go to the coordinator's
  backlog, not 010.
- Analyze (by hand, 2026-12-09): FR-001–FR-008 and SC-001–SC-007 covered by
  T001–T013 (table in tasks.md); no constitution conflict; no dependency,
  schema or backup change. Gap: FR-005 open, so US2 (T008–T011) waits.
- US1 done 2026-12-09 (T001–T004). `useFittingLayout`: the observer and the
  font handler measure the layout in `data-layout`, choose outside a state
  updater and apply it with `flushSync`; the font handler no longer leaves a
  deferred `setLayout("table")`. Evidence, all Chromium without retries:
  - T001 test "a font that loads while the box narrows …" (block "010 lead
    list measuring"): built `be5a901` 0/20 passed (`compact` instead of
    `cards`); with the change 20/20.
  - T002 007 "text spacing" ×200, 8 workers on 4 cores: `be5a901` 193
    passed, 7 failed (320 px, page 633 px wider); with the change 200/200.
  - T004 whole `e2e/007-lead-list-widths.spec.ts` (without the US3 test,
    which lands with its fix): 12 passed, 12 skipped (mobile).
- US3 done 2026-12-09 (T005–T007). The confirmation box scrolls itself into
  view (`block: "nearest"`) after "Abbrechen" took focus; `.lead-list
  .confirm` has `scroll-margin-block` (without it the table layout ended
  0.1 px outside: whole-pixel scrolling; 1rem after the UX review below). Evidence, Chromium
  without retries: test "the last lead's delete confirmation opens fully in
  view" on `be5a901` 0/10 (fails at compact; with soft checks 3/3 fail at
  compact and table, cards pass); with the change 10/10, "delete still
  asks" 10/10. With the longer 006 N3 prompt applied in a scratch worktree
  both pass 10/10, so N3 can return with a later lead-list change. Whole
  007 file: 13 passed, 13 skipped (mobile). Lint count unchanged (20
  warnings, 2 infos, as on `main`).
- **FR-005 decision (owner, chat 2026-12-09, relayed verbatim by the
  coordinator):** "Alles ok so wie du vorschlägst", answering "Wie lange
  darf die Lead-Liste höchstens unsichtbar bleiben?" (recommendation 1 s;
  alternatives 3 s or no wait). 1 s applies; spec `## Clarifications`
  Session 2026-12-09, marker removed.
- US2 done 2026-12-09 (T008–T011). `index.html` preloads the
  400/700 woff2 files (Vite points them at the hashed files the CSS uses;
  one request each, no console warning). `useFittingLayout` hides the table
  (`visibility: hidden`, space kept) until `document.fonts.load()` of both
  weights resolves or fails, at most `FONT_WAIT_MS` = 1000 (the
  recommended value), and re-measures in the commit that shows it; no wait
  when `document.fonts.check()` is true. Tests (block "010 …"): late font
  ×2 fixtures, stalled font ≤ 1.2 s, font already loaded. On `be5a901`
  (scratch worktree with the new test file): late font 0/4 passed (exactly
  the 6 switches: three leads 700/720/800 compact → table; long titles
  800/820 cards → compact, 900 compact → table); "already loaded" passes
  there too (guard for FR-006). With the change all 010 tests pass. Wait
  measured, 5 reloads each: font cached 0 ms, 300 ms late ~220 ms, aborted
  ≤ 17 ms, stalled ~983 ms. T011: the four US2 tests ×10 without retries,
  40/40 passed.
- `KANDIDU_E2E_PORT=4196 pnpm verify` with US1–US3 (before the UX nit)
  2026-12-09: exit 0; lint 20 warnings, 2 infos (= `main`),
  typecheck, architecture, unit 35 files / 451 tests, build, e2e 238 passed
  / 24 skipped.
- Preview: orb service `kandidu-010-preview` (vite preview of `dist`),
  portal <https://t-03hdzgw75yu2mxtsuszg6dm2d-p28721.onamp.dev/> (Amp
  sign-in, only while this orb runs); sent to the coordinator for the UX
  review with before/after screenshots (`.amp/in/artifacts/010/`, not
  committed).
- Coordinator UX review (2026-12-09, portal, Chromium, three leads, 3
  reloads at 320/360/480/700/760/800/1000/1280 px with per-frame
  `data-layout` and visibility): 0 blocker, 0 should-fix, 1 nit. Once
  visible the list never switched; 4 of 24 reloads waited hidden 13–378 ms,
  e.g. 700 px `compact` while hidden, shown directly as `table`; delete
  confirmation fully in view at 1280×720, 900×620, 360×640. Nit: the box
  ended 12 px above the window edge → `scroll-margin-block` raised from
  `--space-3` to `--space-4` (fixup into the US3 commit, now `9f9376a`);
  measured with "Abbrechen" half in view: 16 px at 900×620, 1280×720 and
  360×640; US3 test and "delete still asks" 10/10. Not checked by the
  reviewer: a real slow connection, Firefox, Safari, screen readers, real
  devices.
- T012 (2026-12-10): `e2e/007-lead-list-widths.spec.ts` ×10 on Chromium
  without retries: 170/170 passed (SC-007). Captures for the gate page in
  `specs/010-lead-liste-layout/review/img/` (confirmation before/after at
  1280 px, waiting state with a stalled font).
- Local review (Amp subagent with `.claude/agents/speckit-reviewer.md`,
  fresh context, read-only): 0 blocker, 2 should-fix, 3 nits. Fixed: S1 the
  010 block comment claimed every test failed on `be5a901`; the FR-005 and
  FR-006 tests are guards, now said so. S2 spec Out of Scope excluded
  "früheres Laden" of the font, which the preload does; Out of Scope now
  excludes only a page-wide display strategy, Assumptions name the preload.
  Open nits: N3 in `pnpm dev` the preload path (`/node_modules/...`) may not
  match the CSS's resolved `.pnpm` path (possible double fetch and console
  warning in dev only; the build rewrites both to the same hashed file);
  N4 the confirmation scrolls in a ref before the layout effect, so a layout
  switch in the same commit could move it again (no trigger found); N5 the
  late-font test assumes 300 ms + startup < the 1 s cap (40/40 runs, load
  sensitive in theory).
- `KANDIDU_E2E_PORT=4196 pnpm verify` after the review fixes (US1–US3,
  UX nit, 2026-12-10): exit 0; lint 20 warnings, 2 infos (= `main`),
  typecheck, architecture, unit 451 passed, build, e2e 238 passed / 24
  skipped.
- Model routing: no `[ROUTINE]` tasks, nothing delegated for implementation;
  the review ran as an Amp subagent; `pnpm models:check` not applicable.
- **C3 GATE T013 pending** (2026-12-10). Gate page
  `specs/010-lead-liste-layout/review/C3.md`. Spec IDs delivered: US1–US3,
  FR-001–FR-008, SC-001–SC-007. Preview: orb service `kandidu-010-preview`,
  portal above (Amp sign-in, only while this orb runs). Worktree: branch
  `010-lead-liste-layout`, local only, not pushed; clean after the gate
  commit. Owner questions: (1) accept C3; (2) ship mode for 010
  (recommended `auto-merge`). Order (coordinator 2026-12-09): 006 C2 merges
  first; before shipping rebase onto that `main` (006 changes the lead link
  target in `LeadList.tsx`) and rerun `pnpm verify`. Limits: Chromium only,
  slow connection only simulated, no real device or screen reader; other
  confirmations of the app unchanged (coordinator backlog).
- **C3 decision (owner, chat 2026-12-10, relayed verbatim by the
  coordinator):** "1. Ja 2. Ja 3. Vorerst immer auto-merge es sei denn ich
  sage was anderes". Questions: (1) 006 C3 (not 010); (2) "010 annehmen?";
  (3) "Ship-Modus für 010: auto-merge oder expert-review?". For 010: C3
  accepted, ship mode **`auto-merge`**; point 3 is also the owner's default
  for all features until he says otherwise. No feedback file. GATE T013
  ticked. 010 ships before 006 C3.
- Rebased 2026-12-10 onto `origin/main` `4fa30ff` (006 C2 merged) without
  conflict; 006 changed the lead link target to `landingStep(lead)`, 010's
  hunks in `LeadList.tsx` are separate. `KANDIDU_E2E_PORT=4196 pnpm
  verify` on the rebased branch: exit 0; lint 20 warnings, 2 infos,
  typecheck, architecture, unit 451 passed, build, e2e 248 passed / 24
  skipped (the 10 more than before are 006 C2's).
- **Shipped 2026-12-10** with `pnpm ship --mode auto-merge` (exit 0): PR
  https://github.com/markusrt/kandidu/pull/22, PR checks green (runs
  48478607335, 48478616138), rebase-merged, `main` head `7aac78f`. Main
  run 48479522808: `verify`, `pages-check` and `deploy` success, no Pages
  artifact retry needed. Live https://markusrt.github.io/kandidu/ returns
  200, preloads both font files (200 under `/kandidu/assets/`) and serves
  `index-DU2FSecg.js` with the 010 code. This record is the first commit of
  branch `010-lead-liste-layout-shipped` (local, from `7aac78f`); it
  reaches `main` with the next PR.
- Next action: none for 010; the feature is complete. 006 C3 rebases onto
  `7aac78f`. Open follow-ups for the coordinator's backlog: the other
  confirmations of the app (same focus pattern), the 006 N3 prompt text,
  review nits N3–N5 above.

## 006-lead-ablauf (parallel feature, started 2026-12-08)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08. Amp
  thread T-01a25450-1387-766e-a2a7-90ed5f2196f8. Spec on `main`, no open
  marker. Owner decisions beyond the spec: "Vorbereitung" = interview
  preparation; US6 and the stored preparation note (FR-006, FR-017) are in
  scope ("Alle anderen gezeigten Punkte passen so"). Ship mode for 006 not
  yet given: ask at the first gate (earlier features: `auto-merge`).
- Branch: **`006-lead-ablauf`** (local, from `origin/main` `1f07aa2`).
- **Delivery Mode: Full** (C1 → C2 → C3). Reason: new step and a new stored
  field in the backup, plus new navigation on every lead page. C1 = US1–US3,
  C2 = US4 + US6, C3 = US5 + polish (plan.md).
- Parallel: 008 C2 (thread T-01a235d7-6436-7430-b23f-2f6e0da68feb) on home,
  setup checklist, main navigation. 006 touches `de.ts`, `style.css`,
  `e2e/flows.ts` and this file only in its own parts; second to ship rebases.
  US5 (`state.tsx`, `App.tsx`) is announced to the coordinator before editing.
- Not in scope: lead list layout rule (two known bugs wait for an owner
  decision); `Stepper top` and `.stepper:not(.stepper-top)` stay unchanged.
- Analyze (by hand, 2026-12-08): FR-001–FR-017 and SC-001–SC-007 covered by
  T001–T033 (coverage table in tasks.md); no constitution conflict; no new
  dependency; one optional lead field, `SCHEMA_VERSION` stays 2.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked), pnpm
  10.34.7 via corepack, Playwright Chromium installed.
- Model routing: Amp session; `pnpm models:check` not applicable.
- Phase 1 and US2 done 2026-12-08 (T001–T008): `leadStepStates`,
  `landingStep` (`src/domain/leadSteps.ts`), `setPreparationNote`, optional
  `preparationNote` in the schema, route `vorbereitung`, new
  `PreparationStep.tsx`. Checks: unit `src/domain src/storage
  src/ui/router.test.ts` 17 files / 265 passed; typecheck, lint (no errors),
  build; `e2e/006-lead-ablauf.spec.ts` 6 passed (desktop + Pixel 7).
  Interim: the stepper lists six steps until US1; `design.spec.ts` (five
  lead steps) is updated with US1.
- US1 done 2026-12-08 (T009–T013): `Stepper` takes an optional `state` per
  step (class `done`/`next`, check mark, hidden state word) and an `extra`
  link; lead steps Prüfen–Vorbereitung by `leadStepStates`, "Status und
  Verlauf" as unnumbered link; Paket in review shows the reason and a button
  to the gate. Setup and project steppers unchanged (no `state`).
  Checks: `e2e/006-lead-ablauf.spec.ts` 10 passed, `e2e/design.spec.ts`
  passed (both projects). Lint: one new `noDescendingSpecificity` warning in
  the 006 block, on purpose (the open step's style must win over the next
  step's ring).
- US3 done 2026-12-08 (T014–T015): page heading "Status und Verlauf";
  rules unchanged. Checks: `e2e/006-lead-ablauf.spec.ts` +
  `e2e/c3-lifecycle.spec.ts` 26 passed.
- `KANDIDU_E2E_PORT=4196 pnpm verify` on `14670fd` (2026-12-08): exit 0 —
  lint (warnings only), typecheck, architecture, unit 34 files / 441 tests,
  build, e2e 220 passed / 18 skipped. A first run had 2 failures
  (`007-lead-list-widths` reload layout, `008-demo-pdf` release to ZIP) with
  `ENOENT` on trace files because a screenshot run of mine used Playwright at
  the same time; both passed alone and in the clean rerun.
- Local review (Amp subagent with `.claude/agents/speckit-reviewer.md`,
  fresh context): no blocker, 3 should-fix, 4 nits. Fixed: S1 T012 text and
  contract said `gotoLeadStep` changed (it did not); "als Nächstes" instead
  of the spec's "aktuell" is now a recorded gate question. S2 forced colors
  hid the next step's ring → outline in forced-colors mode. S3 an open note
  draft could be saved into another lead after browser Back →
  `PreparationStep` keyed by lead. N1 saving an unchanged note announced
  success → closes silently (e2e). N2 the note write no longer re-creates a
  lead deleted by an earlier queued write. N3 the lead delete prompt named
  the preparation note (reverted after the rebase onto 008, see below). Open: N4 `noteTooLong` is unreachable behind
  `maxLength` (defensive). Accepted risk (reviewer agreed): an old bundle
  that re-reads a lead with a note reports "beschädigt" instead of "neuere
  Version", because `SCHEMA_VERSION` stays 2.
  Checks after fixes: unit 441 passed; `e2e/006-lead-ablauf.spec.ts` 12
  passed; `e2e/c3-manage.spec.ts` passed.
- Preview: orb service `kandidu-006-preview` (vite preview, port 4185),
  portal <https://t-03hdmg2epv1d65j9x45st9z3s-p25086.onamp.dev/> (Amp
  sign-in, only while this orb runs). Restart locally: `pnpm build && pnpm
  preview --host 127.0.0.1 --port 4173`.
- Gate questions for the owner (C1): state word "als Nächstes" instead of
  "aktuell"; ship mode for 006 (earlier features `auto-merge`).
- Coordinator UX review C1 (2026-12-08, portal, Chromium 1280/360 px): no
  blocker, 1 should-fix, 4 nits. S1 the lead stepper at 360 px was 219 px
  (main 114 px), h1 at 599–624 px with a notice (main 494 px) → T034:
  "Status und Verlauf" moved into the status line; below 30rem the lead
  stepper hides "Schritt n von 5" and uses compact items. Measured at 360 px
  without a notice (review/Paket, released/Paket, sent/Vorbereitung): stepper
  72 px (was 219 px), h1 top 374/399/374 px (was 533 px); with a notice about
  66 px more, i.e. 440–465 px < main's 494 px. Step names stay visible
  (002 C3 T026, WCAG 2.5.3) instead of the suggested circles-only row; owner
  may still choose that. N2 → T035 "Zum Paket" before sending. N1 ("als
  Nächstes" in review stays on Prüfen) goes to the owner with question 1.
  N3 (status shown twice on Status und Verlauf; mixed date formats in the
  history) predates 006, left as is. N4 success notice stays across lead
  pages: US5 (C3), named on the gate page. An axe `link-in-text-block`
  finding of the first S1 version (current-page link without underline) was
  fixed before commit. Checks: `006-lead-ablauf`, `c2-a11y`, `design` 44
  passed; with `c3-manage`, `c3-lifecycle`, `c2-mobile` all passed.
- `KANDIDU_E2E_PORT=4196 pnpm verify` on `2ebf2f3` (2026-12-08): exit 0 —
  lint (warnings only), typecheck, architecture, unit 34 files / 441 tests,
  build, e2e 222 passed / 18 skipped.
- Coordinator re-check of S1 (2026-12-08, 360 px with a notice): stepper
  72 px, h1 at 439 px (review/Paket) and 490 px (released/Paket), both above
  main's 494 px, no horizontal scroll; N2 done. UX review C1 closed. Names
  on phones stay visible per 002 C3 T026; not an open owner question.
- **C1 GATE T017 pending** (2026-12-08). Gate page:
  `specs/006-lead-ablauf/review/C1.md`. Spec IDs delivered: US1–US3,
  FR-001–FR-009, FR-014 (lead pages so far), FR-017, SC-001, SC-003, SC-007.
  Evidence: `pnpm verify` on `2ebf2f3` exit 0 (above). Preview: orb service
  `kandidu-006-preview`, portal above (Amp sign-in, only while this orb
  runs). Worktree: branch `006-lead-ablauf`, local only, not pushed; clean
  after the gate commit. Owner questions: (1) "als Nächstes" instead of
  "aktuell" (with UX N1: in review the ring stays on Prüfen); (2) ship mode
  for 006. Open limits: Chromium only, no real device or screen reader;
  success notices persist across pages until US5 (C3).
- Owner answers before the gate (chat 2026-12-09, relayed by the
  coordinator, verbatim): "1. Ja auto-merge 2. Ja passt so 3. Ja annehmen
  und so lassen 4. auto-merge 5. Ja". For 006 points 3 and 4 apply: (3)
  "als Nächstes" instead of "aktuell", ring stays on Prüfen in review →
  spec (US1 scenario 5, FR-001, edge case, assumptions) and
  `## Clarifications` Session 2026-12-09 updated; (4) **ship mode
  `auto-merge`**, after 008 C2 is merged: rebase onto that `main` (watch
  `de.ts`, `style.css`), rerun `pnpm verify`, then ship. C1 itself is not
  yet accepted.
- Rebased 2026-12-09 onto `origin/main` `e58a347` (008 C2 merged, PR #19,
  main run 48407782100 green per coordinator). One conflict: `style.css`,
  the 008 block and the 006 block both appended at the end; kept both, 008
  first. `de.ts` and `STATUS.md` merged without conflict. After the rebase
  `pnpm verify` had 1 failure in `007-lead-list-widths` ("delete still
  asks", table layout at 1280×900): the confirmation box ended a few px
  below the viewport because local-review N3 had lengthened the lead delete
  prompt; fails 2/3 with the longer text, passes 3/3 without it. The list
  brings the box into view only through the focused "Abbrechen" button, and
  006 does not touch the lead list, so the N3 text change is reverted (the
  note is still deleted with the lead; the prompt does not name it). N3 is
  open again for a later lead-list change. Then `KANDIDU_E2E_PORT=4196
  pnpm verify`: exit 0; unit 451 passed; e2e 232 passed, 18 skipped.
- **C1 decision (owner, chat 2026-12-09, relayed verbatim by the
  coordinator):** "Ja", answering "Nimmst du 006 C1 an?" after the gate page
  `review/C1.md` and the rebase report (8c37df1, verify exit 0, longer
  delete prompt reverted). No feedback file. GATE T017 ticked; ship mode
  `auto-merge`. `main` still at `e58a347`, so no further rebase; since the
  green verify only docs changed.
- C1 shipped 2026-12-09 with `pnpm ship --mode auto-merge`: PR
  https://github.com/markusrt/kandidu/pull/20, PR checks green (runs
  48416066617, 48416080478), rebase-merged at 22:10 UTC, `main` head
  `be5a901`. `ship` exited 1: in main run 48417209107 `verify` and
  `pages-check` passed, but `deploy` failed with "No artifacts named
  github-pages" (the same Pages artifact race as 008). Fix: deleted the
  run's `github-pages` artifact via the API, `gh run rerun --failed`;
  `deploy` then passed (run 48417209107 green). Live
  https://markusrt.github.io/kandidu/ returns 200 and serves
  `index-DtzSGobm.js`, which contains "Status und Verlauf", "Vorbereitung"
  and "als Nächstes".
- Branch: **`006-lead-ablauf-c2`** (local, from `origin/main` `be5a901`).
- Parallel since 2026-12-09: feature 010 (thread
  T-01a25ce5-5586-73b0-bf1f-87ce6459e6f5) makes the layout choice in
  `LeadList.tsx` stable. 006 changes there only the link target (one line
  and an import); whoever merges second rebases.
- C2 implemented 2026-12-09 (T018–T024), US4 and US6 in one commit because
  both touch the same `de.ts` block and e2e file:
  - US4: the lead list links each lead to `landingStep(lead)` (FR-010).
    Outside review step 1 is titled "Angaben zum Lead" (R8, FR-011);
    Vorbereitung links it ("Alle Angaben zum Lead"), Paket links it from
    the target section ("Angaben zum Lead").
  - US6: Paket shows "Wohin die Bewerbung geht" at the top: channel; target
    as portal link (new tab), mailto link, or the letter recipient
    (`letterAddress`); deadline; notes. No target for portal/e-mail/post →
    "Für diesen Weg ist kein Ziel eingetragen." (FR-015). "Versand" at the
    end: date (today by default) and "Als versendet markieren" through
    `applyTransition`, then Vorbereitung with its heading focused; a sent
    lead shows "Versendet am …" and keeps the download (FR-016, SC-002).
  - T024: note write failure keeps the text and retries
    (`c2-recovery.spec.ts`); a too long stored note fails the schema
    (`schema.test.ts`) and so takes the existing recovery path; mark sent by
    keyboard (`activate`); 360 px no sideways scroll on all six lead pages,
    released and sent.
  - Changed expectation: `c2-backup` "full C1 state" opened a released lead
    from the list and read Prüfen; it now goes to Prüfen first (FR-010).
  - Checks: unit 451 passed; first `pnpm verify` 240 passed, 2 failed (the
    `c2-backup` test above, both projects); after the fix the 006 US6/FR-014
    tests and `c2-backup` 8/8 passed.
- Local review C2 (Amp subagent, read-only, on 8950e70):
  - B1, fixed: "Als versendet markieren" navigates by code, which bypasses
    the link guard of `useUnsavedGuard`, so unsaved package changes were
    lost without a question. It now asks the same question first (e2e:
    "cancel" stays on Paket, status unchanged).
  - S1, fixed: the spec edge case says "Sonstiges" also says no target is
    stored; the code had hidden it. Now shown, test flipped.
  - N1, fixed: a portal value that is not a link shows as text instead of
    "kein Ziel". N2, fixed: recipient lines keyed by index (lines may
    repeat).
  - Open nits: the post test does not tell `letterAddress` from the company
    address (the fixture has no separate postal address); "Versendet am" is
    checked only right after sending (the lookup was reviewed for
    interview, withdrawn after sent, and undo then resend).
- C2 screenshots (1280 and 360 px, `.amp/in/artifacts/006-c2/`, not
  committed) showed at 360 px a squeezed value column in "Wohin die
  Bewerbung geht" (no sideways scroll, so the scroll check missed it). The
  card now uses the `review-section` container rule that stacks facts below
  30rem; the FR-014 e2e asserts the value starts under its label.
- `KANDIDU_E2E_PORT=4196 pnpm verify` on `61ad236`: exit 0; unit 451
  passed; e2e 242 passed, 18 skipped.
- Coordinator UX review C2 (2026-12-09, on aa5273b, Chromium de-DE, 1280
  and 360 px): no blocker, 1 should-fix, 3 nits. All folded in (1027dd3):
  - S1: at 360 px "Versand" started at 2130 of 2625 px, though it is the
    main action once sent → "Schon versendet? Zum Versand" in "Wohin die
    Bewerbung geht" centers and focuses the date field; page order kept
    (e2e: focused and in viewport).
  - N1: the unsaved question was the browser's "leave the page" dialog →
    no question; marking sent saves the package changes first, then marks
    (e2e: no dialog, "Paket-PDF 2" kept after sending). This replaces the
    local-review B1 fix.
  - N2: Vorbereitung says "Das Wichtigste aus den Angaben zum Lead:".
  - N3: Paket shows "Versendet am 01.12.2026." like the deadline; the
    deadline is free text from the lead, the history keeps the long date
    (limit on the gate page, same theme as C1 N3).
  - Coordinator note: "12/09/2026" in the date field of the screenshots is
    the English browser UI of the capture, not the app.
  - Screenshots: `.amp/in/artifacts/006-c2/` incl. `s1-sprung-360.png`.
  - `KANDIDU_E2E_PORT=4196 pnpm verify` on `1027dd3`: exit 0; unit 451
    passed; e2e 242 passed, 18 skipped. Preview restarted on that build.
  - Worktree: branch `006-lead-ablauf-c2`, local only, not pushed; clean
    after the gate commit.
- Gate page: `specs/006-lead-ablauf/review/C2.md`. Owner questions: (1)
  "Angaben zum Lead" as the read view's name (coordinator recommends it);
  (2) C2 acceptance, ship mode `auto-merge`.
- **C2 decision (owner, chat 2026-12-09, relayed verbatim by the
  coordinator):** "Alles ok so wie du vorschlägst", answering "006 C2
  annehmen?" (recommended: yes, `auto-merge`) and "Passt ‚Angaben zum Lead'
  als Name der Lese-Ansicht nach der Freigabe?" (recommended: yes); a third
  question concerned 010. No feedback file. GATE T026 ticked; ship mode
  `auto-merge`; "Angaben zum Lead" stays, the step stays "Prüfen". `main`
  still at `be5a901` (010 not merged, 006 ships first), so no rebase; only
  docs changed since the green verify on `1027dd3`.
- C2 shipped 2026-12-09 with `pnpm ship --mode auto-merge`, exit 0: PR
  https://github.com/markusrt/kandidu/pull/21, PR checks green (runs
  48434140263, 48434150106), rebase-merged at 23:55 UTC, `main` head
  `4fa30ff`. Main run 48435014689 green (verify, pages-check, deploy; no
  Pages artifact retry needed). Live https://markusrt.github.io/kandidu/
  returns 200 and serves `index-Bwt5yeDh.js`, which contains "Wohin die
  Bewerbung geht", "Zum Versand", "Als versendet markieren" and "Angaben
  zum Lead".
- Branch: **`006-lead-ablauf-c3`** (local, from `origin/main` `4fa30ff`).
- C3 approval to edit (coordinator, 2026-12-10): `state.tsx`, `App.tsx`
  (notice display only, navigation is 008's) and `Home.tsx` (only the
  "Projekt angelegt" spot). 008 C3 also changes `App.tsx` navigation and
  `fillProfile` in `e2e/flows.ts`; whoever merges second rebases there.
- US5 implemented 2026-12-10 (T027–T029):
  - FR-012: `Notice` records the page (hash) it belongs to; `commit`
    takes the hash when the action starts. `App.tsx` shows a success only
    on that page and clears it on a route change, so it does not return
    either. Errors and the write-failure banner are unchanged. Changes that
    move the page ("Als versendet markieren", "Projekt anlegen") announce
    after `navigate()`, so the text is inserted into the live region on the
    new page. Reset and backup import already did so.
  - FR-013: lead head = one line "← Projekt · Firma" (the project is the
    link back, its accessible name stays "Zurück zu den Leads von „…“"),
    then the status badge (`status-chip`, word visible, "Status:" read
    before it) and "Status und Verlauf" in the same row. Because the
    badge reads "Status: …", the existing e2e text checks stay unchanged
    (T029 needed no rewrite; no change in `e2e/flows.ts`).
  - SC-004: h1 top at 360 px = 294 px (C1: 439); with a success notice on
    the same page 360 px (C1: 490), as after an action or after "Als
    versendet markieren" on Vorbereitung. At 1280 px 139 px.
  - e2e: notices per page incl. "Projekt angelegt" and "Versendet" on the
    new page; head height, badge text and row, back link.
  - `KANDIDU_E2E_PORT=4196 pnpm verify`: exit 0; unit 451 passed; e2e 246
    passed, 18 skipped.
- Local review C3 (Amp subagent, read-only, on 0771ff1): no blocker.
  - S1, fixed: a success arriving after the person left its page came back
    on return. `commit` now shows a success only if its page is still
    open.
  - S2, fixed: notices compared the raw hash while App clears per route
    key (`…/l` vs `…/l/pruefen`, `""` vs `#/`), and render read
    `location.hash` one frame ahead of the route. The page is now the route
    key (`currentPage()` in `state.tsx`), compared with App's `key`.
  - Follow-up tried and reverted: empty live regions are `display: none`
    (since C1), which some screen readers miss when text arrives with the
    display. Keeping them rendered (zero padding and margin) failed 10+ e2e
    tests across 002–008 within the first half of the run (likely the empty
    `status`/`alert` regions now matching role locators; run stopped, cause
    not traced). Reverted; left as a limit for a later app-wide change.
  - Open: no e2e for "navigate while a save runs" (needs a slowed store);
    voice-control nit: the back link's name starts with "Zurück zu den
    Leads von", not the visible project title (label-in-name holds).
- Polish: T030 axe on all six lead pages in review, released, sent and
  closed, both projects: no serious or critical finding (new e2e; keyboard
  and focus are covered by the note, mark-sent and jump tests). T031
  quickstart extended for US4–US6; its unit (99) and 006 e2e (28) runs pass.
- `KANDIDU_E2E_PORT=4196 pnpm verify` after the review fixes and polish:
  exit 0; unit 451 passed; e2e 248 passed, 18 skipped.
- Coordinator UX review C3 (2026-12-10, on 3634338, Chromium de-DE): no
  blocker, no should-fix. Confirmed notices per page (profile, project,
  import, release, sent; none returns on going back; all in role=status),
  the head (back link name, badge read "Status: …", link in the same row)
  and h1 294 px / 360 px with a notice / 139 px at 1280, no sideways
  scroll. Nit N1: "Aktueller Stand" on Status und Verlauf repeats the
  badge → kept as a limit: the card also shows the next invitation and
  takes the focus after every status change (asserted in `c2-a11y`), so
  removing it is a larger change. The coordinator takes the hidden live
  regions to the backlog.
- Gate page: `specs/006-lead-ablauf/review/C3.md`. Owner question: accept
  C3 and close 006, ship `auto-merge`.
- Worktree: branch `006-lead-ablauf-c3`, local only, not pushed; clean
  after the gate commit. Preview serves 3634338's build.
- **C3 decision (owner, chat 2026-12-10, relayed verbatim by the
  coordinator):** "1. Ja 2. Ja 3. Vorerst immer auto-merge es sei denn ich
  sage was anderes". Point 1 answers "006 C3 annehmen und 006 damit
  abschließen, Ship per auto-merge?"; points 2 and 3 concern 010, point 3
  is the owner's standing rule: `auto-merge` until he says otherwise. No
  feedback file. GATE T033 ticked; 006 is accepted and complete; the
  "Aktueller Stand" card stays as a limit.
- Rebased 2026-12-10 onto `origin/main` `7aac78f` (010 merged, PR #22, main
  run 48479522808 green per coordinator) without conflicts; the link target
  in `LeadList.tsx` survived 010's measuring change. `KANDIDU_E2E_PORT=4196
  pnpm verify`: exit 0; unit 451 passed; e2e 254 passed, 24 skipped.
- First C3 ship (PR #23, head `5b90092`): CI run 48481698067 failed on e2e
  `c2-recovery.spec.ts` "006 recovery: a failed note save keeps the text and
  can be retried" (mobile failed, chromium flaky). Cause: the test reloaded
  before the retried write finished. Fix: wait for the "Notiz gespeichert."
  status before reloading; the test passed 10/10 locally with
  `--repeat-each=5` on both projects.
- **C3 ship result (2026-12-10, `auto-merge`)**, reported by the 006 thread
  and checked by the coordinator: PR
  https://github.com/markusrt/kandidu/pull/23 rebase-merged, `main` at
  `5f5fbfc` (with the test fix `f114f45`). `main` run
  https://github.com/markusrt/kandidu/actions/runs/48484030009: verify,
  pages-check and deploy success. Live https://markusrt.github.io/kandidu/
  answered 200 and serves `index-CqdTqjQ0.js` with "Zurück zu den Leads
  von". `pnpm ship` ended with exit 1 after an HTTP 401 from `gh` during
  `gh run watch`; run, deploy and live URL were checked by hand. Branch
  `006-lead-ablauf-c3` deleted by the merge. Recorded by the coordinator
  on branch `ship-records-2026-12` before the finished threads were
  archived.
- Next action: none for 006; the feature is complete and live on `main` and
  GitHub Pages. Backlog (coordinator): longer lead delete prompt
  naming the preparation note (C1 N3, fits after 010); hidden live regions;
  mixed date formats; repeated "Aktueller Stand" card.
  Model routing: no delegated `[ROUTINE]` tasks; the review ran as an Amp
  subagent; `pnpm models:check` not applicable (Amp session).

## 005-lead-pruefen-lesen (parallel feature, started 2026-12-02)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08 (UX review
  2026-12-02, U01–U06, U09). Spec written there, no open questions. Amp thread
  T-01a235d7-5cb9-71cc-9aed-e2a66f6062d7.
- Branch: **`005-lead-pruefen-lesen`** (local, from `origin/main` `97145d4`).
  Scope: review step only (`ReviewStep.tsx`, `LeadLinks.tsx`, `leadForm.ts`,
  new `reviewEdit.tsx`, `LeadSections.tsx`, one prompt sentence). Parallel: 007
  (lead list), 008 (home/setup/navigation, GateStep/PackageStep/CvStep). 006
  starts after 005 and reuses the section components.
- **Delivery Mode: Light** (one C3 gate). Reason: reshapes the proven review
  step without data, schema or dependency change; risks testable in the slice.
- Baseline (fixture `valid-review-lead`, Chromium, before changes): review page
  6481 px at 1280 px, 7191 px at 360 px. SC-001 target ≤ 3125 px.
- Analyze (by hand, 2026-12-02): every task cites FR/SC IDs; FR-001–FR-017 and
  SC-001–SC-007 covered by T001–T016; no constitution conflict; no new
  dependency, schema or backup change.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked), pnpm 10.34.7
  via corepack, Playwright Chromium installed.
- Model routing: Amp session; `pnpm models:check` not applicable.
- Gate questions (owner may veto spec assumptions): saving per section instead
  of one page button; a stored postal address equal to the company address
  counts as not differing, nothing is deleted.
- **US1–US5 implemented 2026-12-02** (T001–T014 ticked). Departure from "one
  commit per story": all stories share the new `reviewEdit.tsx` /
  `LeadSections.tsx` modules and were built and checked together, so they land
  in one commit. Files: `src/ui/lead/reviewEdit.tsx` (optional edit context,
  `useEditor`, `EditableSection`; read-only without provider),
  `LeadSections.tsx`, `LeadLinks.tsx` (row per link), `ReviewStep.tsx`,
  `sameAddress`/`hasDifferingPostalAddress` in `src/domain/letterData.ts`
  (`letterAddress` unchanged, SC-007), prompt sentence for `postalAddress`,
  005 block in `style.css`, `editReviewSection`/`saveReviewSection` in
  `e2e/flows.ts`. Existing e2e (c1-lead-journey, c2-a11y, c2-backup,
  c2-mobile, c3-feedback, design) moved to the read/edit interaction.
- SC-001: review page 2923 px at 1280 px (baseline 6481, −55 %), 4425 px at
  360 px (baseline 7191); asserted ≤ 3240 px in e2e.
- Checks (Node 24.21.0): `KANDIDU_E2E_PORT=4191 pnpm verify`: lint,
  typecheck, architecture, unit 32 files / 409 tests, build passed; e2e 158
  passed / 6 skipped / 2 failed (design forced-colors test expected inputs on
  the read view). Fixed by opening a section first; `design.spec.ts` rerun:
  22 passed. New `e2e/005-lead-pruefen-lesen.spec.ts`: 5 tests × 2 projects.
- Heading stays "Lead prüfen und bearbeiten" (research R8): naming belongs to
  006; gate question.
- Local review (Amp subagent, `.claude/agents/speckit-reviewer.md`
  instructions, fresh context): 1 blocker, 4 should-fix, 7 nits. Fixed:
  B1 source rows were keyed by position, so an open source editor wrote onto
  the wrong source after another row was removed (now keyed by URL and
  occurrence, index read at save time; new e2e fails with the old key); S1
  "Entfernen" and N4 "Verwerfen" disabled while a write is pending; S2 e2e
  proves saving Bewerbungsweg keeps a hidden equal postal address (FR-008);
  S3 e2e for "Trotzdem speichern" (FR-011); S4 T005/T013 text corrected; N1
  duplicate source shows its own message (e2e); N3 fixed-link rows described
  by their label; N6 SC-001 asserted at 3125 px. Open nits: N2 an open,
  unchanged Bewerbungsweg editor can count as changed when the company
  address is saved meanwhile; N5 a save of a lead missing from the snapshot
  would announce "Gespeichert." (not reachable while busy); N7 the confirm
  button sits inside the described error.
- SC-001 (gate screenshot run): 2879 px at 1280 px.
- Preview: orb service `kandidu-005-preview` (vite preview, port 4185), portal
  <https://t-03hcc7mszw2u25qcywn524wd3-p21970.onamp.dev/> (Amp sign-in, only
  while this orb runs). Restart locally: `pnpm build && pnpm preview --host
  127.0.0.1 --port 4173`.
- Screenshots: `specs/005-lead-pruefen-lesen/review/img/{lesen,bearbeiten,freigegeben}-{1280,360}.png`
  (1x, 64 colors; 2x originals only in the orb).
- Gate page: `specs/005-lead-pruefen-lesen/review/C3.md`. **GATE T017
  pending**: first the coordinator's UX review (thread
  T-01a23578-c538-731b-9580-20ee32e62c08), then the owner.
- Checks after the review fixes: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 —
  lint, typecheck, architecture, unit 32 files / 409 tests, build, e2e 164
  passed / 6 skipped.
- Coordinator UX review (thread T-01a23578-c538-731b-9580-20ee32e62c08,
  2026-12-02): 1 blocker, 5 should-fix, 6 nits; it agreed the heading stays
  for 006 (U09). Fixed: B1 links wrapped into 4–9 short lines at 500–600 and
  780–860 px → the Links section is a size container; below 38rem the label
  sits above the link. S1 links stay on one line (ellipsis, full address as
  `title` and in the editor), label column as wide as the longest label,
  row "Bearbeiten" as a frameless text button. S2 Markdown headings shift
  two levels (## → h4) and are smaller than the section title. S3 focus after
  adding/removing the postal address. S4 "Anschrift fehlt" at "Anschreiben
  an" (FR-009 extended in spec.md). S5 removing a source asks first ("Ja,
  entfernen" / "Abbrechen", focus back to "Entfernen"). Nits: N1 while the
  own-address warning applies the save button reads "Trotzdem speichern";
  N2 adding a postal address starts with empty fields, and empty fields keep
  a stored equal address (FR-008); N4 Escape closes an unchanged editor; N5
  duplicate textarea label hidden visually, spacing above "Postanschrift
  entfernen"; N6 "Stelle im Anschreiben". Open nit: N3 "Gespeichert."
  only at the top of the page; the warning of N1 still sits at the bottom of
  the section. New e2e: one-line links at 1280/834/800/560/360 px, missing
  address, heading levels, Escape, remove confirmation, focus on postal
  add/remove, kept hidden address proven by moving the company.
- Checks after the UX fixes: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 —
  unit 32 files / 409 tests, e2e 176 passed / 6 skipped. SC-001: 2861 px at
  1280 px. Preview restarted (same portal, it had stopped with the orb).
- Coordinator second round (2026-12-02): blocker fixed and confirmed on the
  portal (320–1400 px, 200 % text). S6: at windows 720–760 and 880–1040 px the
  side-by-side link kept only ~195 px (“https://karriere.example.o…” twice).
  The rows now stay stacked until the section has its full width: threshold
  43.5rem (the full section is 702 px = 43.9rem, so the suggested 44rem would
  stack at every desktop width; 1040 px window = 686 px section). e2e checks
  stacked below a 1060 px window at 1280/960/834/800/740/560/360 px.
  Coordinator: gate may be handed over without another round; N3 and the
  rest of N1 are listed as limits on the gate page.
- C3 handoff checks: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — lint,
  typecheck, architecture, unit 32 files / 409 tests, build, e2e 180 passed /
  6 skipped. Preview `kandidu-005-preview` serves this build (200).
- Rebased on `origin/main` 44bf0c1 (UX review docs, 006 spec); STATUS
  conflict resolved with main's section kept below this one. `pnpm verify`
  exit 0 (unit 409, e2e 180 passed / 6 skipped).
- **C3 feedback (owner, relayed verbatim by the coordinator, 2026-12-02;
  file `specs/005-lead-pruefen-lesen/feedback/C3.md`):** „Nur eine Anmerkung
  zu "005 Prüfen zum Lesen" Wäre es nicht besser diese Links direkt als Links
  unter dem jeweiligem Label anzuzeigen und nicht das Label neben dem
  Plaintext http-Link (siehe Screenshot) Zum bearbeiten von Links (bei Links
  und bei Quellen) fände ich ein "Stift-Icon" direkt am Link passender und
  weniger Textlastig als zig "Bearbeiten" Links. Alle anderen gezeigten
  Punkte passen so und können koordiniert gemerged werden. Beim mergen
  sollten die einzelnen Threads auf mögliche Konflikte und Regressionen
  achten.“
- Decided (coordinator's reading of it): saving per section and per link row
  stays; a postal address equal to the company address counts as not
  differing; ship mode **`auto-merge`**. C3 **not accepted yet**: two changes
  (handoff step 8, "with changes"). Triage: item 1 "links under their label"
  → behavior other than specified, spec FR-002/US1 changed (coordinator's
  reading, not yet confirmed by the owner: the fixed link's label is the
  link, no raw address beside it); item 2 "pencil icon" → spec FR-003/US1
  changed, section "Bearbeiten" buttons stay; item 3 "merge with care" → rebase
  on the then current `origin/main` before shipping, watch `de.ts`,
  `style.css`, `e2e/flows.ts`, STATUS, lead list and release.
- Owner confirmation of the coordinator's reading (relayed verbatim,
  2026-12-02): „Ja das passt so“ — the label is the link, no raw address
  beside it, a pencil replaces "Bearbeiten" for the four fixed links and the
  sources (section buttons stay), the host follows the label muted.
- Spec changed (FR-002, FR-003, US1 scenarios 1–4, Clarifications session
  "C3 gate"); tasks T018–T019 added. Analyze (by hand): T018/T019 cover the
  changed FR-002/FR-003; no other FR, SC or data affected.
- **T018–T019 implemented 2026-12-02.** `LeadLinks.tsx`: label/title is the
  link (full address as `title`), muted host after it, empty fixed link
  "nicht angegeben", `PencilButton` (SVG, accessible name "Bearbeiten: <row>" /
  "Hinzufügen: <row>", 32 px target, 44 px on coarse pointers, focus returns
  to it). `style.css`: the 43.5rem stacking rule is gone; the host gives way
  first and a label is cut only when it alone is wider than the row; below
  24rem section width (phones, 200 % text) the host sits under the label
  and labels wrap. Found on the way: the fact lists (Stelle, Unternehmen …)
  overflowed with 200 % text because they stacked by window width; they now
  stack by section width (container query). e2e: link names, host, no raw
  address, pencil focus and size, empty fixed link, rows at 1400–320 px and
  with 200 % text (labels never cut, no horizontal scroll).
- Checks: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — lint, typecheck,
  architecture, unit 32 files / 409 tests, build, e2e 184 passed / 6
  skipped. SC-001: 2829 px at 1280 px. Gate page and screenshots updated
  (`review/img/zeile-bearbeiten-*.png` replaces `bearbeiten-*.png`).
- Coordinator review of the link rows (2026-12-02, `18f42bc`): no blocker,
  one should-fix. S1 the host was cut at 780–820 and 460–560 px and for long
  hosts at every width → the host is never cut: it moves under the label
  when it does not fit beside it and breaks there if still too long; e2e
  checks "host never cut" at 1400–320 px and with a ~90-character host (both
  fail on the previous CSS). Open with the owner, not changed: pencil
  right-aligned (now) or directly after the host. Limits on the gate page:
  punycode hosts, `www.` kept. `pnpm verify` exit 0 — unit 409, e2e 190
  passed / 6 skipped.
- Pencil position (owner, relayed verbatim by the coordinator, 2026-12-02,
  answer to "Ich empfehle ihn am Link und nur auf dem Handy rechts."): „Ja
  empfehlung passt.“ → the pencil sits right after the link and its host;
  below 24rem section width (phones) it stays at the right edge. FR-003
  updated. e2e: pencil 12–14 px after the text in wide sections, at the
  row's right edge below 24rem section width (required at 360/320 px).
  Coordinator re-check 320–1400 px and 200 % text: nothing open.
- Rebase (2026-12-02) on `origin/main` `83eb292` (007, 008 C1, 009): only
  conflict this STATUS file (sections kept side by side); `style.css`,
  `de.ts`, `e2e/flows.ts` merged cleanly. `KANDIDU_E2E_PORT=4191 pnpm verify`
  exit 0 — unit 33 files / 414 tests, e2e 208 passed / 18 skipped. By hand
  on the preview: lead list table at 1280 px, cards at 360 px, no side
  scroll; release with demo templates (after filling the profile, 008 rule);
  released lead's review step at 1280/360 px with 0 pencils, 0 fields.
- **C3 decision (owner, relayed verbatim by the coordinator, 2026-12-02,
  answer to „Darf 005 jetzt per `auto-merge` nach `main`?“):** „Ja sieht
  gut aus“ → C3 accepted, ship mode for 005: **`auto-merge`**. GATE T017
  ticked.
- Next action (state after the merge): 005 is live on `main` and GitHub
  Pages; the coordinator starts 006, which reuses `LeadSections.tsx` and
  `reviewEdit.tsx` read-only (contract in
  `specs/005-lead-pruefen-lesen/contracts/review-sections.md`).
- Shipped 2026-12-08 with `pnpm ship --mode auto-merge`: PR
  https://github.com/markusrt/kandidu/pull/18 (rebase merge), `main` at
  `1f07aa2`. PR checks: both `verify` runs green. `main` run
  https://github.com/markusrt/kandidu/actions/runs/48000355180: verify,
  pages-check and deploy green; live https://markusrt.github.io/kandidu/
  answers 200 (also commented on the PR). Note: the first `pnpm ship`
  stopped with exit 1 because `gh pr checks --watch` got HTTP 401 (token
  hiccup, not a failing check); the PR was unchanged and green, the second
  run merged and deployed with exit 0. Recorded on local branch
  `005-lead-pruefen-lesen-shipped` (from `1f07aa2`); it reaches `main` with
  the next PR.

## 009-lead-liste-volle-breite (parallel feature, started 2026-12-02)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08; spec
  and checklist written there (owner: "Ja mach das."), copied unchanged.
  Amp thread T-01a23749-c8c0-7216-8739-2c52e38ef714.
- Branch: **`009-lead-liste-volle-breite`** (local, from `origin/main`
  `b2c189a`, which contains 007). Parallel: 008 and 005; 009 touches only
  `Stepper.tsx`, `ProjectView.tsx`, the stepper rules in `style.css`,
  `e2e/007-lead-list-widths.spec.ts` (new block "009 lead list full width";
  `e2e/flows.ts` and `de.ts` stay untouched) and this section.
- **Delivery Mode: Light** (one C3 gate). Reason: presentation-only change
  to the step bar of one proven page; all risks are measurable in Playwright.
- Analyze (by hand, 2026-12-02): FR-001–FR-006 and SC-001–SC-006 covered by
  T001–T005; no gaps; no constitution conflict; no dependency, schema or
  backup change.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked), pnpm
  10.34.7 via corepack, Playwright Chromium installed.
- Model routing: Amp session; `pnpm models:check` does not apply; no
  `[ROUTINE]` tasks.
- Ship mode for 009: **`auto-merge`** (owner, C3 decision below).
- **US1 and US2 (T001–T004) implemented 2026-12-02, one commit**: US2 adds
  only tests for the bar that US1 moves (no own code), so it is no separate
  working slice; deviation from "one commit per story" recorded here.
  - `Stepper.tsx`: option `top` → class `stepper-top`; `ProjectView.tsx`
    sets it for the step "leads" only (also without leads).
  - `style.css`: the wide-screen column rules (float, content margin, table
    width, column list, connector lines) apply to
    `.stepper:not(.stepper-top)`; `.stepper.stepper-top a` gets the narrow link rules
    at every width; `main` keeps `--content-width-wide`.
  - 007 expectations moved (reasons in plan.md): long titles now reach all
    three layouts in the sweep; the cards/delete test uses 480 px instead of
    800 px; the 800/900 px test lost "beside the step column" in its name.
  - Measurement (built app, Chromium, 700–1600 px in 20 px steps, reload at
    each width, one interview): three usual leads: cards 700, compact
    720–800, table from 820 (= SC-001). Long titles: cards to 880, compact
    900–980, table from **1000** (SC-002 sketch: 980; one step later).
    900 px, usual leads: list 247 px high (SC-003 ≤ 300). No side scroll.
  - Negative probe: with `top={false}` all five 009 tests and the 007
    long-title sweep fail.
  - `pnpm exec playwright test e2e/007-lead-list-widths.spec.ts
    e2e/design.spec.ts`: 33 passed, 11 skipped (mobile skips).
- T005 (2026-12-02): `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0: lint (13
  warnings, 2 infos; one warning new, see below), typecheck, architecture, unit
  404/404, build, e2e 161 passed / 17 skipped. Afterwards the new rule
  `.stepper-top a` raised one `noDescendingSpecificity` warning; now
  `.stepper.stepper-top a` (lint count = `main`'s, 14); 007/design e2e rerun:
  33 passed, 11 skipped. SC-005: screenshots of
  "Links", "Prompt", "Antwort" at 1280 and 360 px against a build of `main`
  `b2c189a`: Links and Prompt pixel-identical; Antwort differs only in the
  import timestamp (15:26 vs 15:27). "Leads" captured at 1280/900/800/360 px
  with usual and long names; preview service `kandidu-009` (port 4300, Amp
  portal, sign-in required). UX review requested from the coordinator thread.
- Local review (speckit-reviewer instructions, Amp subagent, fresh context,
  2026-12-02): 0 blocker, 2 should-fix, 4 nits. Fixed: the sweep now asserts
  that a wider window never gets a narrower layout (negative probe with
  `top={false}`: fails at "780 px narrower than a smaller width"); T003 says
  that SC-004 and SC-006 come from the existing 007 sweep and axe tests;
  the STATUS selector wording. Open nits: spec SC-002 still says 980 px
  (measured 1000; for the owner at the gate); the Tab-order test guards
  against regressions but would pass without 009 (DOM order unchanged); no
  direct test for a very long project title or the bar wrapping at
  768–900 px (overflow is covered by the sweep). 007 e2e file rerun: 11/11
  passed.
- Coordinator UX review (thread T-01a23578-c538-731b-9580-20ee32e62c08,
  2026-12-02, portal in Chromium at pixel ratio 2, 320–1600 px with reload,
  200 % text): 0 blocker, 1 should-fix, 3 nits. Confirmed: bar on top at
  every width (also without leads, empty filter, 90-character title, 200 %
  text), list as wide as the content, usual names cards to 710, compact
  720–800, table from 810 (10 px steps), other pages keep the column, step
  links, `aria-current`, Tab order and delete confirmation.
  - S1 (layout still switches 230–420 ms after load, so a read right after
    loading can flake): the tests now read `data-layout` only after
    `document.fonts.ready` and 800 ms without a change (`settledLayout`),
    in the 009 reload checks and the sweep's reload step. 007 e2e file with
    `--repeat-each 10` on Chromium: 109 passed, 1 failed; every 009 test and
    both sweeps passed 10/10. The failure was the 007 test "text spacing and
    a long unbroken company name": at 320 px after 1280 px the list stays
    `compact` (box 288 px, table 937 px, page 633 px wider) and never
    switches to cards, also after 800 ms. Same test on `main` `b2c189a`: 1
    of 20 runs fails the same way; on this branch 1 of 20 and 2 of 30. A
    rare stuck state in 007's `LeadList.tsx` (not a test race, not caused by
    009); not changed without the owner, reported to the coordinator for the
    backlog. CI retries once (`retries: 1`).
  - N1 (all columns with long names from 980 px at pixel ratio 2, 1000 at
    ratio 1): SC-002 now says 1000 px; the test checks 960 compact and 1000
    table, not the ratio-dependent 980.
  - N2 (brief switch on load, 007 code) and N3 (bar moves 240 px left and
    98 px down between "Antwort" and "Leads" at 1280 px): limits and
    decisions on the gate page; no code change.
- Gate page `specs/009-lead-liste-volle-breite/review/C3.md` (images in
  `review/img/`). The coordinator showed the owner the preview with
  screenshots and three decisions with recommendations: (1) accept 009 and
  ship with `auto-merge` (recommended: yes); (2) all columns with long names
  from 1000 instead of 980 px (recommended: write "ab 1000 px" into the
  spec); (3) the bar moving between "Antwort" and "Leads" (both steps side by
  side); plus the brief switch on load as a limit ("ich würde es ins Backlog
  nehmen").
- **C3 decision (owner, relayed verbatim by the coordinator thread,
  2026-12-02):** „Ja empfehlung passt.“ For 009: C3 accepted, ship mode
  `auto-merge`, SC-002 "ab 1000 px" (spec updated), the bar's move accepted,
  the switch on load goes to the coordinator's backlog and is not changed
  in 009. No feedback file. GATE T006 ticked. Order: 009 ships before 005.
- Rebased onto `origin/main` `b38faea` (008 C1, 2026-12-02): one conflict,
  this file (009 and 008 sections both at the top; both kept, 009 first);
  `style.css` merged without conflict (008 changed no stepper or lead list
  rules). `KANDIDU_E2E_PORT=4191 pnpm verify` on the rebased branch: exit 0;
  lint 12 warnings, 2 infos (= `main`), typecheck, architecture, unit
  408/408, build, e2e 168 passed / 18 skipped (including
  `e2e/008-demo-pdf.spec.ts`). 008 regression by hand (Playwright probe,
  1280 px): home page, release with demo templates, package; lead step bar
  still a left column; screenshots checked.
- Next action (state after the merge): 009 is live on `main` and GitHub
  Pages; the feature is complete. The ship result goes into STATUS as the
  first commit of the next branch.
- **Ship result (2026-12-02, `auto-merge`)**: PR
  https://github.com/markusrt/kandidu/pull/17, PR checks green (push run
  46922543336, pull_request run 46922894992), rebase-merged as `83eb292` on
  `main`. `pnpm ship` exited 1 with "Timed out waiting for the main workflow
  run": its `head_sha`+`branch` query returned nothing for 5 minutes,
  although run 46923767607 (push, `main`, `83eb292`) had started at 16:14
  UTC. The remaining steps ran by hand: `gh run watch` exit 0; jobs verify,
  pages-check and deploy success; https://markusrt.github.io/kandidu/
  responds 200 and its CSS contains `stepper-top`; deploy comment on the PR.
  This entry is the first commit of the local branch `009-ship-result`; it
  reaches `main` with the next PR. Backlog (coordinator): the brief layout
  switch on load and the rare stuck `compact` layout in 007's
  `LeadList.tsx`; `ship.mjs` could fall back to the unfiltered run list.

## 008-einstieg-einrichtung (parallel feature, started 2026-12-02)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08 (UX review
  2026-12-02, findings U15–U20). Owner decision (chat 2026-12-02, verbatim
  "Q2: Ja"): demo templates also generate PDFs; 008 US5 changes 003 FR-014,
  FR-015, FR-017. Spec language de-DE.
- Branch: **`008-einstieg-einrichtung`** (local, from `origin/main`
  `97145d4`). Amp thread T-01a235d7-6436-7430-b23f-2f6e0da68feb.
  `.specify/feature.json` is untracked and points to 008 here.
- **Delivery Mode: Full** (C1 → C2 → C3). Reason: US5 changes the release and
  package rules of 003 and must reach `main` before feature 006 starts, so it
  gets its own gate (C1 = US5, C2 = US1 + US2, C3 = US3 + US4).
- Coordination: 008 owns start page, setup, navigation, the prompt-step hint,
  and the demo PDF path (`GateStep.tsx`, `PackageStep.tsx`, `CvStep.tsx`,
  release rules in `src/domain`). 005 (`ReviewStep.tsx`, `LeadLinks.tsx`,
  `leadForm.ts`, postal-address prompt sentence) and 007 (`LeadList.tsx`,
  `.lead-table`) run in parallel; 006 starts after 005 and after 008 US5 is
  on `main` and also changes `PackageStep.tsx`. In `de.ts`, `style.css`,
  `e2e/flows.ts` and this file 008 edits only its own sections. The
  coordinator reviews UX before each gate and is told when US5 is on `main`.
- Analyze (by hand, 2026-12-02): every task cites its story and FR/SC IDs;
  FR-001–FR-020 and SC-002–SC-007 are covered by T001–T035; SC-001 is checked
  by the owner with test persons at C3. FR-005/FR-006 are covered through
  `setupItems` (T019–T022). No constitution conflict, no new dependency, no
  schema or backup change. Deliberate behavior changes of 003 (research R2):
  the package's "Lebenslauf-PDF fehlt"/"Anschreiben fehlt" blocks and the
  release's "weder PDF noch Vorlage" notice become unreachable and are
  removed; affected 001/003 e2e tests are rewritten (T005).
- Gate decisions to put to the owner: (1) the demo CV does not count as done
  in the setup list, release and package warn about its example text but stay
  possible; (2) "Platzhalter" leaves the main navigation, `#/platzhalter`
  stays; (3) SC-001 with three test persons.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked against
  SHASUMS256.txt), first on `PATH`; pnpm 10.34.7 via corepack.
- Model routing: Amp session, `pnpm models:check` does not apply; no task is
  `[ROUTINE]`.
- **US5 (T001–T013) implemented 2026-12-02.** `documentSource` in
  `src/domain/documents.ts` (upload > own > demo > none); fixed ZIP date in
  `buildDocx` so demo bytes and their SHA-256 are stable (unit test fails
  without it); `letterSources.ts` hashes and compares the active template and
  reads the demo's tags; `GateStep.tsx`, `PackageStep.tsx`, `CvStep.tsx` use
  the rule and show the demo CV warning; catalog sections `gate`, `package`,
  `cv`; 003 spec carries a note on FR-014/015/017. Rewritten on purpose (old
  003 behavior): `c1-lead-journey` (missing CV blocked release),
  `c2-evidence` (deleted CV blocked the ZIP), `c3-lifecycle` and
  `pdf-generation` (deleted template "fehlt" → demo takes over and drift is
  reported), `c1-package-size` (CV step text). New `e2e/008-demo-pdf.spec.ts`.
- Checks so far: unit 33 files / 407 tests; the affected e2e files plus the
  new one 53 passed / 7 skipped (chromium and mobile). Full verify follows at
  the gate.
- Found while implementing (for the gate): the demo cover letter uses
  `{Referenznummer}` and `{Ansprechpartner}`; per US5 scenario 1 every demo
  placeholder must be filled, so a lead without a Kennziffer cannot be
  released from the demo until the person fills it in the review step.
- `KANDIDU_E2E_PORT=4191 pnpm verify` on `3fad04c`: exit 0 (lint warnings
  pre-existing only, typecheck, architecture, unit 33 files / 407 tests,
  build, e2e 155 passed / 7 skipped).
- Local review (speckit-reviewer instructions, Amp subagent): 0 blocker,
  3 should-fix, 3 nits. Fixed: (1) release refused while the demo cover
  letter tags load or after a failed load; `release()` now loads them inside
  `run` (also removes the e2e race of finding 2); (3) package without an
  engine claimed "Aus der Demo-Vorlage erzeugt" next to the no-engine notice;
  `documentSource` now gets the real availability, with an e2e check that
  fails without the fix; nit: released view without an engine now names the
  CV too. Open nits: the cover letter line switches from "wird erzeugt" to
  the gap warning once the tags load (not announced); a PizZip/pako bump that
  changes DEFLATE output would show "Vorlage geändert" on demo releases.
  After the fixes: unit 407 passed; the six affected e2e files 53 passed / 7
  skipped.
- Coordinator UX review (2026-12-02): 1 blocker, 4 should-fix, 5 nits, all
  blocker/should-fix fixed as recommended: B1 demo cover letter without
  `{Referenznummer}` and `{Ansprechpartner}` (a lead without them was not
  releasable from the demo; gate decision); S1 gap list names data in plain
  words and links "Lead bearbeiten" / "Persönliche Daten ergänzen" by
  placeholder source; S2 clearer missing-cover message; S3 drift says
  "eigene Vorlage entfernt" / "eigene Vorlage aktiv" instead of
  "Vorlage geändert" for source switches (hashes cannot tell a removed own
  template from a demo text change by an app update); S4 "Enthält den
  Demo-Lebenslauf mit Beispieltext." above "ZIP herunterladen"; nit N1
  upload labelled "(optional)" where Kandidu can generate. Open nits as
  limits on the gate page: N2/N3 wording inherited from 003, N4 empty
  optional lines in the demo CV, N5 start page list (US2, C2). No second
  review needed (B1 done as recommended).
- `KANDIDU_E2E_PORT=4191 pnpm verify` after all fixes: exit 0 (lint warnings
  pre-existing only, typecheck, architecture, unit 33 files / 407 tests,
  build, e2e 157 passed / 7 skipped).
- Preview: Amp orb service `kandidu-008-preview` (vite preview, port 30999),
  portal <https://t-03hcc7n1333ilri5d9tiydgq3-p27317.onamp.dev/> (Amp
  sign-in, only while this orb runs). Screenshots under
  `.amp/in/artifacts/008/` (not committed).
- Gate page: `specs/008-einstieg-einrichtung/review/C1.md`.
- **C1 decision (owner, relayed by the coordinator thread
  T-01a23578-c538-731b-9580-20ee32e62c08, 2026-12-02, verbatim; the omitted
  first part concerns 005 only):** „Alle anderen gezeigten Punkte passen so
  und können koordiniert gemerged werden. Beim mergen sollten die einzelnen
  Threads auf mögliche Konflikte und Regressionen achten.“ The points shown,
  each with the coordinator's recommendation "ja": accept C1 and ship with
  `auto-merge`; keep the demo cover letter without Kennziffer and contact
  person; a missing CV PDF or a deleted own template no longer blocks, the
  demo takes over with a notice (changes 003); the demo CV does not count as
  done in the setup list (C2); "Platzhalter" leaves the main navigation
  (C3); limits accepted (old setup list until C2, empty lines in the demo
  CV). No feedback file. GATE T015 ticked. Ship mode for 008:
  **`auto-merge`**. Merge order set by the coordinator: 007 first, then 008
  C1, 005 later; rebase onto `main` after 007 and check its lead list for
  regressions.
- Rebased after the C1 acceptance onto `origin/main` `b2c189a` (007 shipped,
  PR #15): only `docs/STATUS.md` conflicted (007 and 008 sections both
  kept); `de.ts` and `style.css` merged cleanly.
- On the rebased tree: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 (unit 408,
  e2e 163 passed / 13 skipped); 007 lead list (`valid-long-titles`) checked
  at 1280, 800 and 360 px: no horizontal scroll, no mid-word breaks, cards
  at 360 px.
- **C1 ship result (2026-12-02):** PR #16 merged with rebase by
  `pnpm ship --mode auto-merge`; `main` at `b38faea`; `main` run
  46912831249 (verify, pages-check, deploy) success; live
  <https://markusrt.github.io/kandidu/> answers 200. PR CI on `ca7204a`
  green. Coordinator told that 006 may start.
- C2 (US1, US2, T016–T024) on branch `008-einstieg-einrichtung-c2` from
  `main` `b38faea`; this ship record is its first commit.
- Rebased C2 onto `origin/main` `1f07aa2` (005 shipped, PR #18) without
  conflicts. C2 touches neither `state.tsx`, `Stepper.tsx` nor lead pages
  (006's area); only `Home.tsx`, `Intro.tsx`, `router.tsx`/`App.tsx` (one
  route) and, for US2, `src/domain/setup.ts`.
- **US1 (T016–T018) implemented 2026-12-02.** `src/ui/Intro.tsx` (summary in
  three sentences, four steps, terms Projekt/Lead/Sprachmodell, privacy
  sentence), catalog section `intro`, route `#/so-funktionierts`. Start page:
  without projects the intro leads; exactly one primary action (\"Einrichtung
  starten\" while setup is open, else \"Projekt anlegen\"); with projects
  they come first and the intro is a link. `.button.secondary` in the 008
  block of `style.css`. New `e2e/008-start.spec.ts` (6 passed on chromium
  and mobile); home-related suites (design, c2-a11y, c3-manage, c2-mobile,
  c3-l10n, c1-lead-journey) 58 passed; unit 417.
- **US2 (T019–T022) implemented 2026-12-02.** `src/domain/setup.ts`
  `setupItems` (profile and CV required; CV done with an uploaded PDF or an
  own template the browser can generate from, never with the demo; cover
  letter \"empfohlen\" with the demo, never blocking) with 6 unit tests.
  Start page list: label, state as text badge (erledigt/offen/empfohlen),
  one sentence per source, a link to the exact setup step; hidden once
  profile and CV are done, back when one opens. Old keys `setupDone`,
  `setupItem*` removed. `e2e/008-start.spec.ts` covers the four US2 states,
  the CV PDF deletion bringing the list back, projects first with open
  setup at 360 px: 10 passed (twice). Unit 423.
- `KANDIDU_E2E_PORT=4191 pnpm verify` on `c4a6974`: exit 0 (e2e 218 passed /
  18 skipped, incl. 005/006 tests on main).
- Local review (speckit-reviewer instructions, Amp subagent): 0 blocker,
  3 should-fix, 5 nits. Fixed: \"Projekt anlegen\" stays enabled with an
  empty title (the field error already exists), so a main action is always
  visible; the cover letter item has no templates link where the browser
  cannot generate; T018 reworded (the intro's return is tested by deleting
  the last project, not by a data reset). Nits fixed with the UX review:
  \"Zur Einrichtung\" always went to the profile; axe in all start states.
  Open nits: unreachable `coverLetter.upload` text, optional `source` type.
- Coordinator UX review (2026-12-02): 0 blocker, 3 should-fix, 3 nits, all
  should-fix fixed as recommended. S1: one main action at the end of the
  setup list that names and opens the first open required item
  (\"Einrichtung starten\" / \"Weiter mit: Lebenslauf\"); \"Zur
  Einrichtung\" and the intro button removed. S2: the terms moved to
  `#/so-funktionierts` (link \"Begriffe und mehr\"); the setup list now
  starts at 1209 px at 360 px (was 1608 px). S3: with setup done and no
  project, the project form comes first (title field at 323 px, was
  1673 px) and the intro follows. N1 \"brauchst du\". Open: N2 (list below
  the projects when it returns) on the gate page; N3 success messages after
  navigation belong to 006 US5.
- After the fixes: unit 424; `e2e/008-start.spec.ts` plus design, c2-a11y,
  c3-manage, c2-mobile, c2-recovery 74 passed.
- Coordinator re-check of `dd154ac` at 360 px (2026-12-02): S1–S3 and N1
  hold; UX review for C2 done. Its last nit is fixed: an empty title now
  moves focus to the title field (e2e asserts it).
- `KANDIDU_E2E_PORT=4191 pnpm verify` on the final C2 tree: exit 0 (lint
  warnings pre-existing only, typecheck, architecture, unit 424, build, e2e
  218 passed / 18 skipped). Branch based on `origin/main` `1f07aa2`, still
  current.
- Preview: orb service `kandidu-008-preview`, portal
  <https://t-03hcc7n1333ilri5d9tiydgq3-p27317.onamp.dev/> (Amp sign-in, only
  while this orb runs). Gate page: `specs/008-einstieg-einrichtung/review/C2.md`.
  Ship mode `auto-merge` (recorded at C1).
- Worktree: branch `008-einstieg-einrichtung-c2`, local, not pushed.
- **C2 decision (owner, chat 2026-12-09, relayed verbatim by the
  coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08):** "1. Ja
  auto-merge 2. Ja passt so 3. Ja annehmen und so lassen 4. auto-merge 5. Ja".
  Points 1 and 2 concern 008: question 1 "008 C2 annehmen und per auto-merge
  shippen?", question 2 "Zählt der Demo-Lebenslauf weiter nicht als
  ‚erledigt'?"; points 3–5 concern 006 and 010. No feedback file. GATE T024
  ticked; ship mode `auto-merge`; 008 C2 ships before 006.
- **C2 shipped (2026-12-09):** `pnpm verify` exit 0 before ship (unit 424,
  e2e 218 passed / 18 skipped). PR https://github.com/markusrt/kandidu/pull/19,
  PR CI green, rebase-merged; `main` at `e58a347`. Main run
  https://github.com/markusrt/kandidu/actions/runs/48407782100: verify and
  pages-check green; deploy failed twice on GitHub's side (attempt 1 "Fetching
  artifact metadata failed / No artifacts named github-pages", attempt 2
  "Multiple artifacts named github-pages … count is 2", because every attempt
  uploads its own artifact). Fix: delete the run's `github-pages` artifacts,
  then `gh run rerun <id> --failed`; attempt 3 deployed. `ship` exited 1 on
  attempt 1 only. Live https://markusrt.github.io/kandidu/ returns 200 and
  shows the new intro ("So funktioniert Kandidu"); the bundle contains
  `so-funktionierts` and "Einrichtung starten".
- **C3 in progress** on `008-einstieg-einrichtung-c3`, rebased onto `main`
  `eac21bf` (owner, chat 2026-12-10: "Erst 008 C3 abschließen, dann das
  Backlog").
- **US3 done (T025–T027, FR-008–FR-011, FR-015, FR-016, SC-004):** template
  cards name the state first ("Aktiv: Demo-Vorlage" / "Eigene Vorlage aktiv:
  Name, hochgeladen am …"). Demo: three numbered steps; the download is the
  main action until it ran in this session, then the upload
  (`aria-current="step"`). Own: "Vorlage für … ersetzen" is the main action
  (`FileField primary`, filled picker button); download own, download demo,
  and remove are secondary; used placeholders sit in `<details>`. The page
  names the benefit (own look, PDFs dated by Kandidu). The page "Weiter" is
  secondary so each card keeps one main action. "Platzhalter" left the main
  navigation; `#/platzhalter` stays and links back to the templates. The
  remove confirmation is unchanged (its open-position issue is backlog, per
  the coordinator). Checks: lint (22 warnings, all pre-existing), typecheck,
  unit 451 passed; e2e `008-setup`, `004-template-download`,
  `c1-lead-journey`, `pdf-generation` 33 passed / 5 skipped; `design`,
  `c2-a11y`, `c3-manage`, `008-start`, `008-demo-pdf` passed (chromium).
  Existing tests now use the "ersetzen" label, the folded placeholders, and
  "Eigene Vorlage aktiv:".
- **US4 done (T028–T031, FR-012–FR-014, SC-005):** profile: PLZ and Ort
  share a row (also at 360 px), phone and e-mail follow; one main action
  "Speichern und weiter" saves, opens the templates step, and announces
  "Gespeichert." after `navigate()` (006 FR-012 pattern); the separate
  "Weiter" link is gone; a retried failed save also leads on. CV step: with
  an own template that the browser can generate from, heading "Lebenslauf
  (PDF optional)" and stepper label "Lebenslauf"; otherwise "Lebenslauf-PDF".
  Prompt step `afterCopy`: what to do in the model and what comes back.
  `fillProfile` in `e2e/flows.ts` clicks "Speichern und weiter" and expects
  the templates page; `c1-lead-journey` and `c2-recovery` return to the
  profile before checking persisted values. SC-005 e2e follows the highlighted
  actions from the empty start page via the start page's setup list
  ("Weiter mit: Lebenslauf"), because the templates page keeps one main
  action per card and its "Weiter" is secondary (open question for the
  coordinator's review). `pnpm verify` on the pre-fix tree: all green except
  `c1-lead-journey` (now fixed; targeted rerun 24 passed).
- **Polish done (T032, T033):** axe scans in `e2e/008-setup.spec.ts`
  (templates demo and own, profile) and the existing `design`/`c2-a11y`
  scans have no serious findings; placeholders `<details>` and the demo steps
  work by keyboard; all new text is in the catalog. Profile row gaps measured
  in the DOM: 16 px between every field row. Quickstart gained the US4
  scenario; its checks pass (unit 12, e2e `008-*` 31 passed / 1 skipped).
  `pnpm verify` on the final C3 tree: exit 0 (unit 451, e2e 268 passed / 24
  skipped; lint 22 warnings, all pre-existing).
- **Coordinator UX review C3 (T034, 2026-12-13):** no blocker, 2
  should-fix, 1 nit; all three fixed.
  - S1: a file that is not a Word file was announced only in the page banner,
    out of view at 360 px. Now `FileField` takes an `error` slot: the message
    (or the rejected-template issue list) sits right below the picker in
    `role="alert"`, the input gets `aria-invalid` and `aria-describedby`; the
    banner no longer shows it. Storage errors still use the banner.
  - S2: with own templates on both cards nothing is open: "Vorlage ersetzen"
    becomes secondary and the page link "Weiter zum Lebenslauf" is the one
    filled action; while a card uses the demo, every card keeps one main
    action and "Weiter" stays secondary. Spec FR-008 and SC-004 reworded,
    clarification "Session 2026-12-13" added; named on the gate page.
  - N1: card head "Eigene Vorlage aktiv:" bold, file name below in normal
    weight with `overflow-wrap: anywhere`, date muted.
  - Follow-up asked by the coordinator after the re-check (S1, S2, N1
    confirmed at 360 px): the CV step's PDF upload uses the same inline
    pattern (`FileField error`, below the picker, `role="alert"`,
    `aria-invalid`); a valid PDF clears it; loading the PDF module and saving
    stay with the banner. Gate page limit removed. e2e: inline error in view
    at 360 px, one copy only, cleared by a valid upload.
  - Coordinator edge case (picker tapped at the bottom edge, message below
    the fold): `FileField` scrolls a new error into view
    (`scrollIntoView({ block: "nearest" })`, `scroll-margin-block` 1rem),
    focus stays on the picker. Measured at 360 × 740 px with the picker's
    bottom at 736 px: CV PDF message 695–724 px, CV template message
    644–724 px (innerHeight 740). Both e2e tests now start from that
    position; without the scroll they fail (control run).
  - New e2e in `008-setup`: inline error in view at 360 px with
    `aria-invalid` and one copy only; both-own state with one main action.
- **Local review C3 (subagent, read-only, on `git diff eac21bf`):** no
  blocker. Fixed: "Vorlage wird geprüft …" stayed in the status after a
  rejected file (now cleared; e2e checks it); focus fell to `<body>` when the
  first own upload replaced the demo steps (now on the card heading; e2e);
  "Speichern und weiter" could pull a person back who left the page while
  saving (now only navigates when still on the profile). Nits fixed: stale
  upload error after remove cleared; the inline catch covers only reading and
  inspecting the file (a failed module load stays with the banner); unused
  `common.next` removed; the SC-005 test reaches each main action with Tab
  (`activate`); the current demo step's number is larger and in the accent
  color. Not changed: none.
- `pnpm verify` on the final C3 tree after both reviews and the CV-step
  follow-up and the scroll-into-view fix: exit 0 (unit 451, e2e 274 passed
  / 24 skipped; lint 22 warnings, all pre-existing).
- GATE T035 prepared: gate page `specs/008-einstieg-einrichtung/review/C3.md`.
  `pnpm models:check`: not applicable (Amp session, no Claude Code
  transcripts); no tasks delegated besides the read-only review.
- Coordinator re-check after the edge-case fix: no open points.
- **C3 decision (owner, chat 2026-12-13, relayed verbatim by the coordinator
  thread T-01a23578-c538-731b-9580-20ee32e62c08):** "Alles annehmen wie
  empfohlen, SC-001 noch nicht getestet". The recommendations it refers to:
  (1) accept C3, ship `auto-merge`; (2) accept the changed highlight
  (SC-004/FR-008: with own templates on both cards only "Weiter zum
  Lebenslauf" is filled); (3) the demo CV does not count as done (assumption
  confirmed); (4) "Platzhalter" stays out of the main navigation (assumption
  confirmed); (5) SC-001 not tested yet. No feedback file. GATE T035 ticked.
- **Open with the owner: SC-001** (three test persons understand the start
  page in a minute) is not tested; it does not block the ship.
- **C3 shipped (2026-12-13):** PR https://github.com/markusrt/kandidu/pull/25,
  both PR `verify` runs green, rebase-merged; `main` at `41fd5c3`. Main run
  https://github.com/markusrt/kandidu/actions/runs/49151431788: verify,
  pages-check, and deploy green on the first attempt; `ship` exit 0. Live
  https://markusrt.github.io/kandidu/ returns 200; the bundle contains
  "Weiter zum Lebenslauf", "Speichern und weiter", and "Lebenslauf (PDF
  optional)", and the navigation shows Start, Einrichtung, Daten.
- Next action: feature 008 (US1–US5) is done and live; only SC-001 with test
  persons remains open with the owner. The coordinator decides the backlog
  next (owner, 2026-12-10: "Erst 008 C3 abschließen, dann das Backlog"). This
  record (008 thread commit `3868828`) reaches `main` with the
  coordinator's docs branch.

## 007-lead-liste-breiten (parallel feature, started 2026-12-02)

- Brief: coordinator thread T-01a23578-c538-731b-9580-20ee32e62c08 (UX
  review 2026-12-02, findings U13/U14); spec written there, copied unchanged
  to this branch. Amp thread T-01a235d7-52d8-70a1-813f-fbd1a24c5fa5.
- Branch: **`007-lead-liste-breiten`** (local, from `origin/main` `97145d4`,
  rebased onto `44bf0c1` on 2026-12-02; main brought docs only).
  Parallel: 005 (ReviewStep, LeadLinks, leadForm) and 008 (Gate, Package,
  CvStep); 007 touches only LeadList.tsx, the lead list rules in style.css,
  `leads` in de.ts, `e2e/007-lead-list-widths.spec.ts` and this section.
- **Delivery Mode: Light** (one C3 gate). Reason: presentation-only change to
  the proven lead list; all risks are measurable in Playwright.
- Analyze (by hand, 2026-12-02): FR-001–FR-009 and SC-001–SC-004 covered by
  T001–T007; no gaps; no constitution conflict; no dependency, schema or
  backup change.
- Environment: Node 24.21.0 in `~/.local/node` (SHA-256 checked), pnpm
  10.34.7 via corepack, Playwright Chromium installed.
- Model routing: Amp session; `pnpm models:check` does not apply; no
  `[ROUTINE]` tasks.
- **US1 and US2 (T001–T006) implemented 2026-12-02, one commit**: both
  stories share the layout measurement in `LeadList.tsx` (the `compact`
  layout is a step of the same choice), so they could not be split into two
  working slices; deviation from "one commit per story" recorded here.
  - `LeadList.tsx`: `useFittingLayout` measures the table against its
    `.lead-list` box in `useLayoutEffect` (before paint) and in a
    `ResizeObserver` callback with `flushSync`. It remembers the width each
    table layout needed, resets that on new leads, statuses or dates and on
    `document.fonts` `loadingdone`, and returns to a wider layout only with
    24 px to spare, so a classic page scrollbar cannot make it flip.
  - `style.css`: card rules keyed on `data-layout="cards"` instead of
    `@media (max-width: 30rem)`; table cells wrap only between words;
    `compact` hides column 5; cards under 20rem stack label over value;
    `.filter-bar .field` is `flex: 1 1 max-content`.
  - `de.ts`: `leads.activityDate` (date without time).
  - `e2e/007-lead-list-widths.spec.ts`: a sweep from 320 to 1600 to 320 px
    in 20 px steps checks for split words, side scroll and clipped selects;
    plus 800/900 px, roles, date, all axe findings in all three layouts,
    delete confirmation in all three layouts, compact without the column
    while sorting stays, and text spacing with an over-long company name.
  - Negative probe: with the layout fixed to "table", the sweep fails (page
    340 px wider at 320 px) and so does the 800/900 px test.
- Local review (speckit-reviewer instructions, Amp subagent, fresh context):
  0 blocker, 6 should-fix, 7 nits. Fixed: scrollbar flip-flop (return
  margin), stale widths after the webfont loads, delete confirmation in table
  and compact, retrying layout assertions, full axe instead of serious only,
  this process note, the date formatter as a module-level `Intl` format, and
  one frame of overflow on resize (`flushSync`, which also showed up as a
  135 px overflow at 780 px in the sweep). Open nits: the FR-007 check shows
  the order is unchanged but cannot show the activity sort working, because
  the three fixture leads share one date (the sort itself is covered by
  `src/domain/overview.test.ts`; 007 does not touch `queryLeads`); the long-name case edits the DOM instead of using a
  fixture; the content key ignores `nextInterview` drifting over time (only
  a stale cache, fixed by the next resize). Not reproduced: the scrollbar
  flip-flop (headless Chromium hides scrollbars); the margin prevents it by
  construction.
- Coordinator UX review (thread T-01a23578-c538-731b-9580-20ee32e62c08,
  2026-12-02): 0 blocker, 2 should-fix, 4 nits. Folded in:
  - S1 (appointment wraps over 3–4 lines): tables show `leads.nextShort`
    ("14.01.2027, 10:30", `nowrap`, counted as one piece by the measurement);
    cards keep `format.dateTime`. FR-005 extended and FR-009 excepted in the
    spec; the owner decides at the gate.
  - S2 (long words split inside in cards up to 380 px): cards stack label over
    value below 25rem list width (was 20rem). New fixture
    `src/llm/fixtures/valid-long-titles.txt` (Stadtwerke … mbH,
    Verwaltungsfachangestellte Kommunalverwaltung, Sozialversicherungs-
    fachangestellte) runs the same sweep. Deviation: `hyphens: auto` as a
    fallback was tried and dropped, because Chromium then hyphenated words
    that fit (the sweep counted them as split); without it no word splits.
  - N1: the return margin is now the page scrollbar width (0 with overlay
    scrollbars) instead of 24 px; the sweep also reloads at every width that
    differs by direction and expects the narrower layout. On the gate page.
  - N2: with `valid-long-titles` the list is cards at every width up to
    1600 px: the compact table needs 889 px, the content column has 752 px
    (one 34-letter title alone needs 240 px). With `valid-three-leads` plus
    an interview: cards to 700, compact 720–760, cards 780–960 beside the
    step column, compact 980–1040, whole table from 1060 px. On the gate
    page as a limit.
  - N3: a chip in cards has `--radius` instead of the pill radius.
  - N4: out of scope, taken to the coordinator's backlog.
- Checks after the review fixes (Node 24.21.0): `KANDIDU_E2E_PORT=4191 pnpm
  verify`: lint (pre-existing warnings only), typecheck, architecture, unit
  404/404, build, e2e 155 passed / 12 skipped / 1 failed. The failure was
  `pdf-generation.spec.ts` "review to ZIP" timing out at 90 s (LibreOffice
  WASM under the parallel load); rerun alone it passed in 10 s. It does not
  touch the lead list. 007 spec alone: 6/6 passed.
- Gate C3 handed to the owner through the coordinator thread (gate page
  `specs/007-lead-liste-breiten/review/C3.md`, with screenshots).
- **C3 decision (owner, relayed verbatim by the coordinator thread
  T-01a23578-c538-731b-9580-20ee32e62c08, 2026-12-02; its first part
  concerns 005 only and is left out there):** "Alle anderen gezeigten Punkte
  passen so und können koordiniert gemerged werden. Beim mergen sollten die
  einzelnen Threads auf mögliche Konflikte und Regressionen achten." For
  007 this accepts C3, the short appointment form in tables (FR-005, FR-009
  exception) and the limits on the gate page. GATE T008 ticked. Ship mode
  for 007: **`auto-merge`**. Merge order set by the coordinator: 007 first,
  then 008 C1, then 005. No feedback file.
- **Ship result (2026-12-02):** `pnpm ship --mode auto-merge` exit 0. PR
  <https://github.com/markusrt/kandidu/pull/15>, rebase-merged; `main` at
  `b2c189a`. PR checks: Verify run 46907603795 success (verify 4m1s) and run
  46907624487 success. `main` run
  <https://github.com/markusrt/kandidu/actions/runs/46908694917>: verify
  4m50s, pages-check, deploy 48s, all green. Live
  <https://markusrt.github.io/kandidu/> answered 200; its bundle contains the
  new `.lead-list`. Local `pnpm verify` on the branch rebased onto `44bf0c1`
  before shipping: exit 0 (unit 404/404, e2e 156 passed / 12 skipped).
  Rebase onto `44bf0c1`: only a `docs/STATUS.md` conflict (both sections
  kept); main brought no `src`/`e2e` change.
- Next action (state after the merge): 007 is live on `main` and GitHub
  Pages; the feature is complete. The ship result goes into STATUS as the
  first commit of the next branch. Feature 009 (step bar on top for
  "Leads", full-width list) changes the same page in its own thread; this
  thread does no further work on the lead list.

## UX review 2026-12-02 and features 005–009 (specified; coordination)

- Owner brief (chat 2026-12-02, shortened): a further UX review of the whole
  app in the role of a UX designer, with the owner's own points on
  `…/pruefen` (links, sources, postal address, Markdown), `…/leads` (cards
  earlier, drop "Letzte Aktivität"), the lead flow (read-only view after the
  release, "Vorbereitung" after "Paket", "Verlauf" is not a step) and
  onboarding/setup; "betrachte alles nochmal kritisch und schreibe
  entsprechende Features". Added mid-session: "Lebenslauf-PDF" stays "offen"
  without saying what to do; should the setup card leave the home page when
  done.
- Branch: **`ux-review-2026-12`** (from `origin/main` `97145d4`), docs only.
  Amp thread T-01a23578-c538-731b-9580-20ee32e62c08. Shipped with
  `pnpm ship --mode auto-merge` on the owner's word (chat 2026-12-02, asked
  "Soll der Review-Branch (Review-Dokument, Screenshots, Spec 006) per
  auto-merge nach `main`?", answered "2. Ja"). It carries the review
  document, its screenshots, this section and `specs/006-lead-ablauf`. The
  specs 005, 007 and 008 were written on this branch (`5514695`) and removed
  again before shipping: each ships with its feature branch, which holds the
  current copy with plan, tasks and gate page.
- Review: `docs/ux-review/2026-12-02.md` (German, addressed to the owner; 22
  findings U01–U22 with severity and screenshots in `docs/ux-review/img/`).
  Basis: build of `97145d4` under `pnpm preview`, synthetic data seeded through
  the UI, 32 states captured in Chromium at 1280 px and 360 px, the lead list
  also at 1024/900/800/700/600/520/480 px. Not checked: real phones and touch,
  screen readers, Firefox/Safari, test persons, the own-template PDF path (code
  read only).
- Measured facts behind the specs: `…/pruefen` is 6250 px high at 1280 px and
  6960 px at 360 px; the lead table breaks inside words at 520, 600, 800 and
  900 px and the page scrolls 23 px sideways at 800 px (cards only up to
  30rem window width, step column from 48rem); the released lead disables
  "Vorschau anzeigen" (raw Markdown only); the stepper marks steps done by
  position (`Stepper.tsx`, `i < index`); success notices survive route changes
  (`state.tsx` `notice`); the home checklist uses `done: Boolean(cv)` for the
  CV although an own CV template generates the PDF (003 FR-015); a filled
  `application.postalAddress` replaces the company address in the letter
  (`letterAddress`) and the prompt asks for it without "only if different".
- Specs (spec.md and checklists/requirements.md each, spec language de-DE,
  status Draft; plan, tasks and delivery mode come from the feature threads):
  - `specs/005-lead-pruefen-lesen` (U01–U06, U09): read-first review page,
    one-line links and sources, rendered Markdown, postal address only when
    it differs, read view after the release. Checklist complete.
  - `specs/006-lead-ablauf` (U07–U12): stepper by real state, interview
    preparation after "Paket", status and history outside the stepper, lead
    opens where work continues, notices cleared on route change, marking as
    sent in the package step. Checklist complete.
  - `specs/007-lead-liste-breiten` (U13, U14): cards by available width, date
    without time, column dropped when tight. Checklist complete.
  - `specs/008-einstieg-einrichtung` (U15–U20): introduction on the home page,
    truthful setup checklist that leaves the home page when done, tidy
    templates page, first run with the demo templates. Checklist complete.
  - U21 and U22 have no feature (backlog in the review document).
- Assumptions made without asking (owner may veto): saving per section in 005
  instead of one button for the page; a stored postal address equal to the
  company address counts as not differing, nothing is deleted; "Platzhalter"
  leaves the main navigation in 008 (address stays valid); the review document
  lives in `docs/ux-review/` in German.
- **Owner answers (chat 2026-12-02, verbatim):** "Q1: Ich meinte
  \"Vorbereitung für ein Vorstellungespräch\". D.h. die wesentlichen Infos zum
  Unternehmen aus der \"Prüfen\" phase, Adresse für das Gespräch, ggf. eigene
  Notizen. Q2: Ja. Q3: Empfohlene Reihenfolge aber gerne in mehren Amp-Threads
  wenn möglich. Für die Threads würde ich dann aber das Model OPUS 5.5 Medium
  nehmen, alternativ auch mit subagenten. Dieser Thread bleibt Koordinator und
  UX-Reviewer". Recorded in `## Clarifications` of 006 and 008; no marker
  remains in any of the four specs.
  - Q1 → 006 US2 is now "Vorbereitung auf das Vorstellungsgespräch" (company
    essentials from the review step, next appointment with place or link, own
    notes; FR-004–FR-006, FR-017). The assumed step "Versenden" is gone;
    where the application goes and "Als versendet markieren" moved into the
    package step as US6 (a review proposal, not an owner request). New stored
    data: one optional note per lead.
  - Q2 → 008 US5: demo templates generate PDFs at release and in the package
    (FR-017–FR-020, changes 003 FR-014/FR-015/FR-017). Design call for the
    owner to veto: the demo CV carries example text, so it does not count as
    done in the setup checklist and release/package warn about it.
  - Q3 → parallel Amp threads on `anthropic/claude-opus-5-5`, effort medium;
    this thread coordinates and reviews UX.
- Coordination (this thread is the coordinator):
  - Each feature thread works on its own branch from `origin/main` and takes
    only its own `specs/NNN-*` directory from this thread's changes
    (`amp.download_thread_changes`); that directory then ships with the
    feature.
  - `main` holds `docs/ux-review/`, this section and
    `specs/006-lead-ablauf/` from this branch. A feature branch that ships
    after it rebases onto `main` and keeps its own section of this file.
  - 007, 005 and 008 run in parallel: 007 owns the lead list
    (`LeadList.tsx`, `.lead-table` styles); 005 owns the review step
    (`ReviewStep.tsx`, `LeadLinks.tsx`, `leadForm.ts`, the prompt sentence
    on the postal address); 008 owns home, setup, navigation, the prompt-step
    hint and the demo-PDF path through `GateStep.tsx`, `PackageStep.tsx`,
    `CvStep.tsx` and the gate domain. Shared files (`de.ts`, `style.css`,
    `e2e/flows.ts`, this file) are edited in the feature's own sections;
    whoever ships second rebases.
  - 006 starts after 005 is on `main` (it reuses the read view) and after
    008's demo-PDF story, because both touch `PackageStep.tsx`.
  - Before each gate handoff the feature thread asks this thread for a UX
    review of the running preview.
  - Threads started 2026-12-02 (orb, `anthropic/claude-opus-5-5`, effort
    medium): 007 T-01a235d7-52d8-70a1-813f-fbd1a24c5fa5, 005
    T-01a235d7-5cb9-71cc-9aed-e2a66f6062d7, 008
    T-01a235d7-6436-7430-b23f-2f6e0da68feb. 006 not started.
- UX reviews of feature previews:
  - 008 C1 (US5, branch `008-einstieg-einrichtung` at `3fad04c`, delivery mode
    Full: C1 = US5, C2 = US1+US2, C3 = US3+US4), 2026-12-02: 1 blocker, 4
    should-fix, 5 nits sent to the 008 thread. Checked on its portal in
    Chromium at 1280 px plus its six screenshots (1280/360 px): release and
    package from demo templates work (ZIP after about 30 s; PDF with cover
    letter and demo CV, both dated 2 December 2026). Blocker: a lead without
    reference number or contact person cannot be released from the demo cover
    letter (`valid-minimal` lists five missing placeholders); recommended to
    drop `{Referenznummer}` and the `{Ansprechpartner}` line from the demo
    cover letter, as an owner decision on the gate page. Should-fix: gap list
    in plain words with direct links; clearer release error; own wording when
    an own template was removed after the release (falls back to demo); demo
    CV note next to the ZIP download. Not checked: browsers without the PDF
    engine, keyboard, screen readers.
    The thread's own code review fixes (`7d35b31`: release rejected while
    demo placeholders loaded, a flaky e2e, a contradictory package line without
    the PDF engine) crossed with this review; they do not touch its findings.
  - 007 C3 (branch `007-lead-liste-breiten` at `1ce445f`, delivery mode Light),
    2026-12-02: no blocker, 2 should-fix, 4 nits sent to the 007 thread.
    Checked on its portal in Chromium with two data sets, each swept from 320
    to 1600 px in 20 px steps in both directions: (a) its fixture plus one
    on-site interview, (b) a long company name, a 26-letter job title and the
    same interview. Confirmed: no sideways scroll at any width; the three
    displays switch by available room; the delete question works in all three;
    the filtered-empty state is unchanged; a doubled root font size gives cards
    without overflow.
    Should-fix: the next appointment wraps over three to four lines in the
    table ("14. / Januar / 2027 um / 10:30", row 107 px high at 1280 px with
    data set b), recommended short form "14.01.2027, 10:30" that does not break;
    in cards at 380 px and narrower a long compound breaks inside the word
    ("Verwaltungsfachangestell|te" at 360 px) because the label column takes
    half the card, recommended label above value on narrow cards.
    Nits: the display at the same width depends on the resize direction (1040
    px with b; 680, 760, 920, 1000 and 1020 px with a); with data set b the
    full table never appears up to 1600 px because the content column ends at
    752 px, so "Letzte Aktivität" is visible only in cards, to be named as a
    limit on the gate page; a wrapped status pill looks like a blob; cards
    beside the stepper (780–1040 px) need 245 px per lead against 53–107 px
    per table row (backlog, outside 007).
    Not checked: sorting by activity with the column hidden (all leads share
    one date, as the thread said), keyboard order, screen readers, Firefox,
    Safari, real phones, the code.
    Follow-up (`53625a1`, reported by the thread, its screenshots seen, not
    retested): the table shows the appointment as "14.01.2027, 10:30"; cards
    put the label above the value below 25rem list width; `hyphens: auto` was
    left out because Chromium then hyphenated words that fit, which is
    accepted. Its new measurement: with a 34-letter job title the list stays
    cards at every width up to 1600 px, because the compact table needs 889
    px and the content column has 752 px. That limit is on its gate page.
  - 008 C1 follow-up (`3c02411`, reported by the thread, its four screenshots
    seen, not retested): B1 solved as recommended (`{Referenznummer}` and
    `{Ansprechpartner}` left the demo cover letter), S1–S4 and N1 worked in,
    N2–N5 named as limits on its gate page. No second review. C1 waits for
    the owner.
  - 005 C3 (branch `005-lead-pruefen-lesen` at `7c5422b`, delivery mode Light),
    2026-12-02: 1 blocker, 5 should-fix, 6 nits sent to the 005 thread. Its
    portal did not respond ("Portal on port 21970 isn't responding"), so the
    check ran on a local build of `97145d4` plus its changes capture, in
    Chromium, with its fixture `valid-review-lead` and `valid-minimal`.
    Confirmed: 2879 px page height at 1280 px (SC-001) and 4366 px at 360 px;
    no sideways scroll from 320 to 1400 px; links open in a new tab; Enter
    saves a link row, an invalid link keeps the input with an inline error;
    focus returns to "Bearbeiten" after save and discard; an equal postal
    address stays hidden; the own-address warning fires despite different case
    and a trailing space; a differing address shows "Anschreiben an
    (abweichende Postanschrift)"; leaving with an open change asks first; the
    released lead has no button and no field.
    Blocker: between 500 and 600 px and between 780 and 860 px (iPad portrait)
    the link column shrinks to about 50 px and a link breaks into four to nine
    lines of a few letters (page 3727 px at 780 px against 3016 px at 760 px);
    with a doubled default font size it is one letter per line (17 918 px).
    The row stacks by window width (480 px), not by its own room.
    Should-fix: two of four fixed links take two lines at 1280 px although
    FR-002 asks for one; Markdown headings render as h2 beside the section
    headings ("Unternehmen" twice on one level); "Abweichende Postanschrift
    hinzufügen" and "Postanschrift entfernen" drop the keyboard focus to the
    page start; a missing company address is invisible ("Anschreiben an:
    Muster AG") although the hint asks to check it; "Entfernen" deletes and
    saves a source at once without question or undo.
    Not checked: its portal, 20 sources, a failing save, Markdown with HTML,
    screen readers, Firefox, Safari, real devices, the code.
    Second round (`fcae9b3`), checked on its portal, which runs again: the
    blocker is gone. Every link stays on one line from 320 to 1400 px (20 px
    steps) and with a doubled root font size, no sideways scroll, the full
    address is in `title`; Markdown headings are h4 at 16 px against 18 px
    section titles; focus after adding and removing the postal address is
    right, the added fields are empty; removing a source asks first and
    "Abbrechen" returns the focus to "Entfernen"; a missing company address
    reads "Anschrift fehlt. Ergänze sie unter „Unternehmen“ …". One small
    should-fix sent back: while label and link stand side by side below the
    full column width (window 720–760 and 880–1040 px) the link has about 195
    px and "Original-Ausschreibung" and "Bewerbungsportal" both read
    "https://karriere.example.o…"; recommended to stack until the section is
    44rem wide. Open nits: "Gespeichert." only at the page top; the
    own-address warning stays far below the address fields. No third round
    needed; the thread hands C3 to the owner after that change.
    Follow-up (`408047a`, reported by the thread, not retested): the row
    stacks below 43.5rem section width instead of 44rem, because the section
    is 702 px (43.9rem) at full width and 44rem would have stacked it on every
    desktop; side by side from a 1060 px window. The open nits and the
    link-like "Bearbeiten" button are named as limits on its gate page. C3
    waits for the owner.
  - 005 C3, link rows after the owner's feedback (`18f42bc`, on `44bf0c1`,
    not pushed), 2026-12-02: no blocker, 1 should-fix, 1 question for the
    owner. Checked on its portal in Chromium with `valid-review-lead` and
    `valid-minimal`, 320 to 1400 px in 20 px steps with a reload at each
    width, plus a doubled root font size.
    Confirmed: the label is the link (new tab, `noopener noreferrer`, full
    address in `title`); no label is cut at any width, only the untitled
    source shortens its address; no sideways scroll; the host is right for
    `https://example.org@evil.example.net/login` (`evil.example.net`) and
    keeps a port; the pencil is 32 × 32 px with a name per row, a tooltip, a
    3 px focus ring and a hover area; tab order link, pencil, next link;
    Enter opens the field, Escape, save and discard return the focus to the
    pencil; an empty fixed link shows its label as text, "nicht angegeben"
    and a pencil named "Hinzufügen: …".
    Should-fix: the host is cut at its end ("karriere.exa…" at 780–820 and
    460–560 px; a host of about 90 characters at every width, also below the
    label at 360 px), although its end names the domain and phones have no
    tooltip; recommended to move the host below the label when it does not
    fit and to let it wrap there.
    Question for the owner: he asked for the pencil "direkt am Link", the
    thread put it at the right edge of the row (up to 519 px from the link at
    1280 px). Both variants were shown to him (the second as a style
    override); the thread waits for his answer.
    Follow-up (`f549797`, rechecked on its portal with the same sweep): no
    host is cut at any width from 320 to 1400 px; it moves below the label
    when it does not fit (780–840 and 460–580 px for "Original-Ausschreibung
    des Unternehmens") and the 90-character host wraps over three lines at
    360 px. Nothing from this review is open; the pencil question is.
    Pencil at the link (`bc02694`, after the owner's "Ja empfehlung passt.";
    rechecked on its portal with the same sweep): the pencil sits 12 px
    behind the text in all eight rows at 1280 px; below 24rem section width
    (window 440 px and narrower) it is at the right edge; where the host
    moves below the label it is at the right edge too, as agreed. No label
    or host cut, no sideways scroll, keyboard and focus unchanged. Its
    `pnpm verify`: exit 0, 409 unit tests, e2e 190 passed and 6 skipped
    (reported). Nothing from this review is open; the owner's word on the
    merge is.
    Named as limits: an umlaut host appears as Punycode; `www.` stays.
    Not checked: the 44 px touch target (only the `pointer: coarse` rule
    read), the released lead on the portal (the thread's screenshot instead),
    screen readers, Firefox, Safari, real devices.
  - 009 C3 (branch `009-lead-liste-volle-breite`, from `b2c189a`, local;
    delivery mode Light; the thread rewrote its commits to `e70cfd5` during
    the check), 2026-12-02: no blocker, 1 should-fix, 3 nits sent to the 009
    thread. Checked on its portal in Chromium (device pixel ratio 2) with
    `valid-three-leads` and `valid-long-titles`, one interview each, 320 to
    1600 px with a reload at each width, plus a doubled root font size.
    Confirmed: on "Leads" the step bar is above the heading at every width,
    also without leads, with a filter without hits and with a 90-character
    project title (one row from 480 px, two below); the list is as wide as
    the page content at every width; no sideways scroll; usual names in 10 px
    steps, three loads each: cards to 710, compact 720–800, full table from
    810, no fallback; the other project steps, the lead pages and the setup
    keep the bar on the left; `aria-current="step"` on "Leads", tab order
    bar, filter, sort, list; the delete question works in the table at 900
    px.
    Should-fix: the list does not settle at once (2 of 10 loads at 780 px
    still `cards` 300 ms after the heading appeared, `compact` after 1.5 s;
    at 900 px and at 1280 px with long names `data-layout` changed once more
    230–420 ms after its first value, partly after the first paint), so a
    width test that reads right after loading can fail by chance; the
    thread's tests must wait for a stable value.
    Nits: with long names the full table appears from 980 px here and from
    1000 px in the thread's measurement, so SC-002 becomes "ab 1000 px"; the
    brief switch of the display while loading comes from `LeadList.tsx` of
    007, is named as a limit and not changed without the owner's word;
    between "Antwort" and "Leads" the heading moves 240 px left and 98 px
    down at 1280 px, which the spec names as intended and the gate page shows
    side by side.
    The first sweep of this check read "cards" at 780 px once; ten further
    loads settled on `compact`, so that was the early reading, not a fallback.
    Not checked: the code, its tests, Firefox, Safari, real devices, screen
    readers.
  - 008 C2 (branch `008-einstieg-einrichtung-c2`, on `1f07aa2`, local; US1
    home page, US2 setup list), 2026-12-08: no blocker, 3 should-fix, 3 nits
    sent to the 008 thread. Checked on its portal in Chromium at 1280, 360
    and 320 px through empty → profile → CV PDF → project → CV PDF deleted.
    Confirmed: "Lebenslauf: offen" says what is missing and links there; the
    list leaves when profile and CV are done and returns after the CV PDF is
    deleted; with a project the intro is gone and "So funktioniert Kandidu"
    leads to `#/so-funktionierts`; no sideways scroll; heading order clean.
    Should-fix: one main action that fits the state (four ways into
    setup when empty; "Einrichtung starten" stays and points to the done
    profile), drop "Zur Einrichtung" and end the list with one button to the
    first open required item; the intro puts the setup list 1608 px down at
    360 px, move "Begriffe" to `#/so-funktionierts`; "setup done, no project"
    has no visible main action (only the disabled "Projekt anlegen", title
    field 1673 px down at 360 px), show the project card first or turn the
    sentence into a button that focuses the field.
    Nits: "fehlt noch" above a list that includes done items; the returning
    list sits below "Projekte" (acceptable, name it); notices follow onto the
    home page (006 US5, not 008).
    Not checked: an own CV template without PDF engine, Firefox, Safari,
    screen readers, real devices, the code.
    Re-check of the fixes (`dd154ac`), 2026-12-08, Chromium at 360 px: all
    three should-fix items hold. The one main button reads "Einrichtung
    starten" → profile when empty and "Weiter mit: Lebenslauf" → CV page
    once the profile is done, also when the list returns below a project;
    setup starts at 1260 px (was 1608); with setup done and no project
    "Projekte" starts at 317 px; no sideways scroll. Nit left: after
    "Projekt anlegen" with an empty title the error shows, but focus does not
    move to the title field. Fixed in `84db831`: checked here, focus lands in
    the title field with `aria-invalid="true"`. 008 C2 gate page
    `specs/008-einstieg-einrichtung/review/C2.md` presented to the owner.
  - 006 C1 (branch `006-lead-ablauf`, local; US1 step bar, US2
    preparation, US3 status and history), 2026-12-08: no blocker, 1
    should-fix, 4 nits sent to the 006 thread. Checked on its portal in
    Chromium at 1280 and 360 px (new lead, every step in review, release with
    and without the checkbox, package, preparation, history) and the same
    flow on the live site (`1f07aa2`) for comparison. Confirmed: the bar
    shows state, not position; "Paket" in review explains and links "Zur
    Freigabe"; after release "Weiter zum Paket"; read-out "(erledigt / als
    Nächstes / offen)", aria-current step/page; no sideways scroll.
    Should-fix: at 360 px the bar is 219 px high (main 114 px) and the h1
    starts at 599–624 px (main 494 px); keep the five steps in one row with
    only the open step's name, move "Status und Verlauf" into the status line.
    Nits: in review the ring stays on "Prüfen" even on "Freigabe" (owner
    question 1); "Vorbereitung" before sending names no way to mark as sent;
    history shows the status twice and mixes date formats; notices persist
    (US5).
    Re-check (`86b6c9f`/`2ebf2f3`), 360 px: S1 done differently and
    accepted here. Step names stay visible (owner decision 002 C3 T026, WCAG
    2.5.3); "Status und Verlauf" moved into the status line; bar 72 px; h1 at
    439 px (review/Paket) and 490 px (released/Paket), both with the notice,
    below main's 494 px; no sideways scroll. N2 done ("Zum Paket"), N3 left
    (predates 006), N4 named on the gate page.
- Checks: none of `pnpm verify` ran; the branch changes documents only.
  `pnpm install --frozen-lockfile` and `pnpm build` ran on Node 24.21.0 for the
  preview. Model routing: Amp session, `pnpm models:check` does not apply.
  Context size not measured.
- Spec 009 (2026-12-02): the narrow content column of the lead list (review
  nit N4 of 007) becomes a feature of its own. The owner asked for a closer
  explanation ("1. Kannst du mir das nochmal genauer erklären?"), got the
  alternatives (do nothing; step bar on top on all four project steps; a wider
  page) and the proposal to specify the step bar on top on "Leads" only as a
  small feature, and answered verbatim: "Ja mach das. Und bringe bitte alle Entscheidungen und die
  aktuellen Screenshots der laufenden Threads nochmal hier zusammen damit ich
  das mit dir diskutieren kann."
  - `specs/009-lead-liste-volle-breite` (spec.md and
    checklists/requirements.md, de-DE, Draft, checklist complete, no marker):
    on a project's "Leads" page the step bar stays on top at every width and
    the list uses the full content width; the 007 rules for cards, compact
    table and full table stay; nothing else moves. Depends on 007 on `main`
    (same files: `LeadList.tsx`, `.lead-table` and `.stepper` styles). Plan,
    tasks and delivery mode come from its thread.
  - Measured basis: local build of `44bf0c1` plus the 007 changes capture,
    Chromium, 700–1600 px in 20 px steps, reload at each width; "sketch" is a
    style override that keeps the step bar on top, not an implementation.
    Three usual leads, one with an interview: today cards at 700, compact
    table 720–760, cards 780–960, compact 980–1040, full table from 1060;
    sketch cards at 700, compact 720–800, full table from 820. Long titles
    (`valid-long-titles` plus one interview): today cards at every width up to
    1600; sketch cards to 880, compact from 900, full table from 980. Long
    titles without interview, today: cards to 1020, compact from 1040. No
    sideways scroll in any run. List size at 900 px (usual leads): 596 px wide
    and 772 px high today, 836 px and 247 px in the sketch; at 1280 px with
    long titles 752 px/772 px today, 992 px/270 px in the sketch.
  - These numbers replace the estimates given to the owner in chat before the
    sweep ("ab etwa 720 px durchgehend Tabelle", "lange Titel ab etwa 940 px").
  - No 009 thread is started.
- Pending owner decisions, collected for the owner in this thread on
  2026-12-02 with screenshots of local builds of each thread's changes
  (`44bf0c1` plus capture, Chromium, synthetic data; images in the
  git-ignored `.amp/in/artifacts/gates/`). None is answered:
  - 007 C3: accept and ship mode; appointment in the table as
    "14.01.2027, 10:30" (changes 007 FR-009 for that cell).
  - 008 C1: accept and ship; demo cover letter without reference number and
    contact person; a missing CV PDF or a deleted own template no longer
    blocks (changes 003), the demo steps in with a notice.
  - 005 C3: accept and ship mode; saving per section and per link row; a
    stored postal address equal to the company address counts as not
    differing.
  - Proposals of this thread the owner may veto: marking as sent inside
    "Paket" and the stored preparation note (006 US6, FR-006, FR-017);
    "Platzhalter" leaves the main navigation (008); the demo CV does not count
    as done in the setup checklist (008).
  - Whether the 009 thread starts once 007 is on `main`.
- **Owner answer to the collected decisions (chat 2026-12-02, verbatim):**
  "Nur eine Anmerkung zu \"005 Prüfen zum Lesen\" Wäre es nicht besser diese
  Links direkt als Links unter dem jeweiligem Label anzuzeigen und nicht das
  Label neben dem Plaintext http-Link (siehe Screenshot) Zum bearbeiten von
  Links (bei Links und bei Quellen) fände ich ein \"Stift-Icon\" direkt am
  Link passender und weniger Textlastig als zig \"Bearbeiten\" Links. Alle
  anderen gezeigten Punkte passen so und können koordiniert gemerged werden.
  Beim mergen sollten die einzelnen Threads auf mögliche Konflikte und
  Regressionen achten." The screenshot he mentions did not arrive in this
  thread.
  - Triage: 007 C3 accepted, ship mode `auto-merge`, short appointment form
    accepted. 008 C1 accepted, ship mode `auto-merge`, demo cover letter and
    the no-longer-blocking demo fallback accepted. The proposals of this
    thread (006 US6 and the preparation note, "Platzhalter" out of the main
    navigation, demo CV not counted as done) are accepted. 005: saving per
    section and row and the equal-address rule accepted, ship mode
    `auto-merge`; C3 not accepted yet, two changes (behaviour other than
    specified → spec edit in the 005 thread, then back to its gate): the fixed
    links appear as links under their label instead of label beside the raw
    address; a pencil icon at the link replaces the "Bearbeiten" text links
    for links and sources.
  - Reading of the first change, not confirmed by the owner: the label is
    the link text, as the sources already show their title. The other reading
    (label above, address as link below) was put to him as a question.
    Coordinator recommendation added for the 005 gate, his to veto: show the
    host in muted text behind the label so the target can be checked without
    a click.
  - Read as covered by "Alle anderen gezeigten Punkte passen so", his to
    veto: the 009 thread starts once 007 is on `main`.
  - Both readings and the host recommendation were put to the owner in chat
    (label is the link text and the raw address goes; pencil for the four
    fixed links and the sources, the section buttons stay; host in muted text
    behind the label; the 006 and 008 proposals count as accepted; the 009
    thread starts once 007 is on `main`). His answer, verbatim: "Ja das passt
    so". They are confirmed; the 005 thread was told.
  - Passed on verbatim to the three threads (2026-12-02). Merge order: 007
    first, then 008 C1 on this thread's message, 005 after its changes and the
    owner's word. Each thread rebases onto the then current `origin/main`,
    runs `pnpm verify` on the rebased state and reports PR, commit and check
    results here.
- 007 shipped (2026-12-02, reported by its thread; `origin/main` and the live
  URL checked from here): PR
  [#15](https://github.com/markusrt/kandidu/pull/15) merged by rebase, `main`
  at `b2c189a`, `main` run
  [46908694917](https://github.com/markusrt/kandidu/actions/runs/46908694917)
  green (verify, pages-check, deploy), https://markusrt.github.io/kandidu/
  answered 200. Its local `pnpm verify` on the rebased state: exit 0, 404 unit
  tests, e2e 156 passed and 12 skipped. Rebase conflict only in this file. Its
  ship record sits on the local branch `007-lead-liste-breiten-shipped`
  (`e8ac343`, not pushed).
  - The 008 thread was told to rebase onto `b2c189a` and ship C1, with the
    007 changes in the shared files named (`style.css` card rules now under
    `.lead-list[data-layout="cards"]`, `.filter-bar .field`; `de.ts`
    `leads.activityDate` and `leads.nextShort`).
  - 009 thread started: T-01a23749-c8c0-7216-8739-2c52e38ef714 (orb,
    `anthropic/claude-opus-5-5`, effort medium), branch
    `009-lead-liste-volle-breite` from `b2c189a`; it takes the spec from this
    thread's changes and asks here for a UX review before its gate. The owner
    has given no word on shipping 009.
- 008 C1 shipped (2026-12-02, reported by its thread; `origin/main` and the
  live URL checked from here): PR
  [#16](https://github.com/markusrt/kandidu/pull/16) merged by rebase, `main`
  at `b38faea`, `main` run
  [46912831249](https://github.com/markusrt/kandidu/actions/runs/46912831249)
  green, live URL answered 200. Its local `pnpm verify` on the state rebased
  onto `b2c189a`: exit 0, 408 unit tests, e2e 163 passed and 13 skipped.
  Rebase conflict only in this file. It checked the 007 lead list after the
  rebase at 1280, 800 and 360 px with `valid-long-titles` and found no
  regression; it noted that the long company name wraps over four lines in
  the table at 1280 px, which is 007's behaviour on `main` (009 widens that
  list). It continues with C2 on `008-einstieg-einrichtung-c2` and asks here
  for a UX review before its gate. The 005 thread was told that `main` is at
  `b38faea`.
- **Owner answer on 009 C3 and the 005 pencil (chat 2026-12-02, verbatim):**
  "Ja empfehlung passt." It answers a message that showed the 009 preview
  with three points and a recommendation each (accept 009 and ship per
  `auto-merge`; full table with long names "ab 1000 px" in the spec; the
  step bar changing its place between "Antwort" and "Leads", shown side by
  side), recommended the backlog for the brief switch of the display while
  loading, and recommended the 005 pencil "am Link und nur auf dem Handy
  rechts".
  - Triage: 009 C3 accepted, ship mode `auto-merge`, SC-002 "ab 1000 px",
    the place change accepted. Backlog (no feature yet): the lead list shows
    a narrower display for a moment while loading (`LeadList.tsx`, 007).
    005: the pencil goes directly behind the host, on phones it stays at the
    right edge.
  - Left open by the owner, asked again: whether 005 may merge after this
    change without a further look. This thread's question two messages
    earlier asked for it; the message he answered did not repeat it. 005
    does not ship before he says so.
  - Passed on verbatim to the 009 and 005 threads. Order changed: 009 ships
    first (accepted and nearly ready), 005 after it and after the owner's
    word.
- 009 shipped (2026-12-02, reported by its thread; `origin/main`, the live
  URL and `stepper-top` in the delivered stylesheet checked from here): PR
  [#17](https://github.com/markusrt/kandidu/pull/17) merged by rebase, `main`
  at `83eb292`, `main` run
  [46923767607](https://github.com/markusrt/kandidu/actions/runs/46923767607)
  green. Its local `pnpm verify` on the state rebased onto `b38faea`: exit 0,
  408 unit tests, e2e 168 passed and 18 skipped. Rebase conflict only in this
  file. The should-fix of the UX review is done (width tests read
  `data-layout` once it is unchanged for 800 ms; 10 of 10 runs passed);
  SC-002 reads "ab 1000 px". Its ship record sits on the local branch
  `009-ship-result` (`828fcc6`, not pushed).
  - `pnpm ship` ended with exit 1 there ("Timed out waiting for the main
    workflow run") although the run was running and went green; the thread
    finished the wait, the live check and the PR comment by hand. Not
    examined here; the 005 thread was warned.
  - Backlog, reported by the 009 thread and not reproduced here: the 007
    test "text spacing and a long unbroken company name" fails about once in
    20 runs, on `main` too; at 320 px the list then stays `compact` (box 288
    px, table 937 px) and never switches to cards. The thread reads it as a
    rare real state in `LeadList.tsx`, not a flaky test; CI passes through
    `retries: 1`. Together with the brief switch of the display while
    loading this makes two open points in the 007 layout choice; no feature
    covers them.
  - The 005 thread was told that `main` is at `83eb292` and may rebase and
    verify, but not push.
  - 005 rebased (reported by its thread, one of its four screenshots seen,
    not retested): branch `005-lead-pruefen-lesen` at `5313044` on
    `83eb292`, not pushed. `pnpm verify` on the rebased state: exit 0, 414
    unit tests, e2e 208 passed and 18 skipped. Conflict only in this file.
    Checked by hand on its preview: lead list as table at 1280 px and as
    cards at 360 px; release from the demo templates works once the profile
    is filled; the released lead shows no pencil, no button and no field at
    1280 and 360 px. It waits for the owner's word on the merge.
- **Owner answer on the 005 merge (chat 2026-12-02, verbatim):** "Ja sieht
  gut aus". It answers the question "Darf 005 jetzt per `auto-merge` nach
  `main`?", asked with the summary of the rebase report above. Before it he
  had seen the pencil at the link with images, including the exception that
  the pencil stands at the right edge where the host moves below the label.
  - Triage: 005 C3 accepted, ship mode `auto-merge`. Passed on verbatim to
    the 005 thread, which ships now; `origin/main` was still at `83eb292`
    when the word went out.
  - Left open by the owner, not inferred: whether the two open points in the
    007 layout choice (list can stay a table at 320 px; brief switch of the
    display while loading) become a feature. One of the suggested replies
    offered it; he did not take it up.
- 005 shipped (reported by its thread; `origin/main` and the live URL
  checked from here): PR [#18](https://github.com/markusrt/kandidu/pull/18)
  merged by rebase, `main` at `1f07aa2`, `main` run
  [48000355180](https://github.com/markusrt/kandidu/actions/runs/48000355180)
  green, live URL answered 200. No new rebase was needed. The first
  `pnpm ship` ended with exit 1 after an HTTP 401 from `gh` during
  `gh pr checks --watch`; the thread checked the PR and ran ship again (exit
  0). Its ship record sits on the local branch `005-lead-pruefen-lesen-shipped`
  (`63019b7`, not pushed).
- 006 thread started: T-01a25450-1387-766e-a2a7-90ed5f2196f8 (orb,
  `anthropic/claude-opus-5-5`, effort medium), branch `006-lead-ablauf` from
  `1f07aa2`, spec from `main`. Told: US6 and the preparation note are in
  scope (accepted by the owner); reuse the 005 read view
  (`LeadSections.tsx`, `ReviewEditProvider`); keep `Stepper` `top` from 009;
  leave the layout rule of `LeadList.tsx` alone; ask for the ship mode at
  its first gate; ask here before changing files that also touch home or
  setup. The 008 thread was told that 006 runs in parallel and that `main` is
  at `1f07aa2`.
- Open with the owner since 2026-12-02: whether the two open points in the
  007 layout choice become a small feature (he asked what they were and got
  an explanation; no answer yet).
- Ship result of this thread's review branch (2026-12-02): PR
  [#14](https://github.com/markusrt/kandidu/pull/14) merged by rebase, `main`
  at `44bf0c1`. PR checks: `verify` passed twice (push and pull request run).
  `main` run
  [46882735755](https://github.com/markusrt/kandidu/actions/runs/46882735755):
  `verify`, `pages-check` and `deploy` succeeded; the live URL
  https://markusrt.github.io/kandidu/ answered 200. The remote branch
  `ux-review-2026-12` was deleted by the merge. The feature threads 005, 007
  and 008 were told that `main` moved.
- **Owner answers to the collected decisions (chat 2026-12-09, verbatim):**
  "1. Ja auto-merge 2. Ja passt so 3. Ja annehmen und so lassen 4.
  auto-merge 5. Ja". Asked, each with context and a recommendation:
  1. 008 C2 accept and ship by `auto-merge`? (recommended: yes)
  2. The demo CV still does not count as done? (recommended: yes)
  3. 006 step bar says "als Nächstes" instead of "aktuell", ring stays on
     "Prüfen" in review even on "Freigabe"? (recommended: accept, leave the
     ring)
  4. 006 ship mode? (recommended: `auto-merge`, after 008)
  5. The two lead-list layout bugs become feature 010? (recommended: yes,
     started after 006 is merged)
  - Triage: 008 C2 accepted, `auto-merge`, ships first; demo CV rule
    unchanged. 006: "als Nächstes" accepted with today's ring behavior, spec
    wording to follow; ship mode `auto-merge`; C1 itself still awaits the
    owner at its gate. 010: approved; specify and start its thread once 006
    is on `main`. Answers passed on verbatim to the 008 and 006 threads.
  - Step names on phones stay visible (owner decision 002 C3 T026); not
    asked as a decision.
- 006 C1 gate page `specs/006-lead-ablauf/review/C1.md` (`9d47beb`, local)
  presented to the owner on 2026-12-09; the spec now says "als Nächstes"
  throughout. At that time `origin/main` was still at `1f07aa2` (008 C2 not
  yet merged) and the 006 preview answered.
- 008 C2 shipped (reported by its thread; checked from here): PR
  [#19](https://github.com/markusrt/kandidu/pull/19) merged by rebase,
  `origin/main` at `e58a347`; `main` run
  [48407782100](https://github.com/markusrt/kandidu/actions/runs/48407782100)
  success (verify, pages-check, deploy) on `e58a347`; the live URL answered
  200 and its bundle contains `so-funktionierts` and "Einrichtung starten".
  The deploy failed twice on GitHub's side ("No artifacts named
  github-pages", then "Multiple artifacts named github-pages" after a rerun);
  the thread deleted the run's github-pages artifacts and reran the deploy,
  so `pnpm ship` ended with exit 1 although the merge was fine. Its ship
  record is on local branch `008-einstieg-einrichtung-c3` (`4da3e65`). The
  006 thread was told to rebase onto `e58a347` and still to wait for the
  owner's C1 answer before shipping.
- 006 rebased onto `e58a347` (reported by its thread, `8c37df1`, local):
  `pnpm verify` exit 0 (unit 451, e2e 232 passed, 18 skipped); conflict only
  in `style.css`, both blocks kept, 008 first. It reverted its longer lead
  delete text (nit N3) because in the 007 table at 1280×900 the confirmation
  moved a few pixels out of view and "delete still asks" failed in 2 of 3
  runs. Candidate for 010: the delete confirmation in the table view sits so
  close to the viewport edge that a longer text hides it. Not checked here.
- **Owner answer on 006 C1 (chat 2026-12-09, verbatim):** "Ja". It answers
  "Nimmst du 006 C1 an?", asked with the gate page, the rebase report
  (`8c37df1`) and the reverted delete text. Triage: 006 C1 accepted, ship
  mode `auto-merge` (decided earlier the same day). Passed on verbatim to the
  006 thread, which ships next and then continues with C2 (US4, US6).
- 006 C1 shipped (reported by its thread; checked from here): PR
  [#20](https://github.com/markusrt/kandidu/pull/20) merged by rebase,
  `origin/main` at `be5a901`; `main` run
  [48417209107](https://github.com/markusrt/kandidu/actions/runs/48417209107)
  success (verify, pages-check, deploy) on `be5a901` after the known
  github-pages artifact failure and a deploy rerun (`pnpm ship` exit 1);
  the live URL answered 200 and its bundle contains "Status und Verlauf"
  and "als Nächstes". Ship record on local branch `006-lead-ablauf-c2`
  (`708d1ec`); C2 (US4, US6) next, touching only the link target in
  `LeadList.tsx`.
- 010 thread started 2026-12-09: T-01a25ce5-5586-73b0-bf1f-87ce6459e6f5
  (orb, `anthropic/claude-opus-5-5`, effort medium), from `be5a901`. It
  specifies 010 itself (not pre-specified here) with observations (a) table
  stays at 320 px (009 thread, not reproduced), (b) layout switches after
  load (measured here), (c) delete confirmation in the table view (006
  thread, not checked); cause first, failing test without retries, display
  rules unchanged; ship mode asked at its first gate; UX review and gate
  pages through this thread. 006 was told about the shared `LeadList.tsx`.
- 010 findings (reported by its thread, branch `010-lead-liste-layout`,
  local, from `be5a901`; not checked here): (a) reproduced 6 of 200 runs at
  320 px under load; cause: on the font's `loadingdone` the list resets its
  state to `table` without rendering, a resize in the same frame measures
  the visible `compact` table but books it on `table`, and it never checks
  again. (b) only with slow fonts (300 ms delay): first paint fits the
  fallback font, switch ~20 frames later, 6 of 18 width × data cases;
  `document.fonts.ready` resolves too early. (c) confirmed, own cause: the
  delete confirmation opens with "Abbrechen" half in view, Chrome scrolls
  only the button, the box bottom stays out (27 px at 1280×720); becomes
  US3. Owner question FR-005 (how long the list may stay hidden until
  measured with the app font: 1 s recommended, 3 s, or no wait) presented
  to the owner. Sent the thread two hints: try preloading the font, keep
  the list's space while it waits. Backlog without owner decision: other
  confirmations probably share the edge bug; 010 changes only the lead list.
- 006 C2 UX review (branch `006-lead-ablauf-c2`, `aa5273b`, local; US4 open
  at next step, US6 mark as sent in "Paket"), 2026-12-09: no blocker, 1
  should-fix, 3 nits sent to the 006 thread. Checked on its portal in
  Chromium de-DE at 1280 and 360 px: list opens review at "Prüfen" and
  released at "Paket" with focus on the h1; portal target opens in a new
  tab; send date defaults to today; unsaved changes ask first; no sideways
  scroll. Should-fix: at 360 px "Versand" starts at 2130 px of 2625 px, add
  a jump link from "Wohin die Bewerbung geht". Nits: the unsaved-changes
  prompt is the browser's "Seite trotzdem verlassen?" (better: save, then
  mark); "Vorbereitung" names both "Prüfen" and "Angaben zum Lead"; date
  formats mixed. Not checked: e-mail and post live, "Sonstiges", closed
  leads, other browsers, screen readers, devices, code.
  Re-check of the fixes (`1027dd3`), Chromium: at 360 px "Zum Versand"
  focuses the send date and "Als versendet markieren" is in view; with an
  unsaved file name, marking as sent shows no dialog and lands on
  "Vorbereitung". N2 and N3 done as reported (verified only from its
  images). Gate page `specs/006-lead-ablauf/review/C2.md` (`3a81ef0`,
  local) presented to the owner with questions: accept C2 (`auto-merge`),
  and "Angaben zum Lead" as the read view's name (recommended: yes).
- 010 UX review (branch `010-lead-liste-layout`, US1 `79c97c5`, US3
  `7e29ff4` committed, US2 with 1 s local and uncommitted until the owner
  answers FR-005), 2026-12-09: no blocker, no should-fix, 1 nit sent to the
  010 thread. Checked on its portal in Chromium de-DE with three leads,
  three reloads each at 320, 360, 480, 700, 760, 800, 1000 and 1280 px,
  logging `data-layout` and visibility per frame: once visible the list
  never switched; cards at 320 and 360 px; no sideways scroll; 4 of 24
  loads waited hidden for 13–378 ms, then appeared once (at 700 px
  `compact` while hidden, `table` when shown). Delete confirmation of the
  last lead at 1280×720 and 900×620 (table) and 360×640 (cards): whole box
  in view, focus on "Abbrechen". Nit: 12 px below the box at 900×620. Not
  checked: real slow network, other browsers, screen readers, devices,
  code.
- **Owner answer (chat 2026-12-09, verbatim):** "Alles ok so wie du
  vorschlägst". It answers three questions, each with a recommendation:
  1. 006 C2 accept, ship by `auto-merge`? (recommended: yes)
  2. 006 "Angaben zum Lead" as the read view's name? (recommended: yes)
  3. 010 FR-005: how long may the lead list stay hidden? (recommended: 1 s)
  - Triage: 006 C2 accepted, `auto-merge`, ships before 010; "Angaben zum
    Lead" stays, the step keeps "Prüfen". 010 FR-005 = 1 s; it commits US2
    and writes its gate page, ship mode asked there. Passed on verbatim to
    the 006 and 010 threads.
- 006 C2 shipped (reported by its thread; checked from here): PR
  [#21](https://github.com/markusrt/kandidu/pull/21) merged by rebase,
  `origin/main` at `4fa30ff`; `main` run
  [48435014689](https://github.com/markusrt/kandidu/actions/runs/48435014689)
  success (verify, pages-check, deploy), `pnpm ship` exit 0 this time; the
  live URL answered 200 and its bundle contains "Wohin die Bewerbung geht",
  "Zum Versand", "Als versendet markieren" and "Angaben zum Lead". Ship
  record on local branch `006-lead-ablauf-c3` (`9dde33f`).
- Shared files for 006 C3 (US5 notices, T028 compact lead header), agreed
  here: 006 may change `state.tsx` (008 C3 does not touch it), `App.tsx`
  (notice display only; 008 C3 changes the navigation there), `Home.tsx`
  (only "Projekt angelegt" after navigation; nothing planned in 008 C3) and
  the "Status: …" e2e checks incl. `e2e/flows.ts` (008 C3 changes
  `fillProfile` there). The later merge rebases and checks these spots. 008
  was told that a notice from its new "Speichern und weiter" must arise on
  the target page. UX hints to 006: notices on the target page stay
  announced; keep "Status und Verlauf" visible next to the badge and the
  status as text; measure the h1 at 360 px again.
- 010 C3 gate page `specs/010-lead-liste-layout/review/C3.md` (`b5a2af8`,
  local) presented to the owner on 2026-12-10 with questions: accept C3
  (recommended: yes) and ship mode (recommended: `auto-merge`). Reported by
  its thread: `pnpm verify` exit 0 (unit 451, e2e 238 passed, 24 skipped);
  the 007/009 file 10× without retries, 170/170; my nit done (16 px below
  the confirmation); local review without blocker, two doc should-fix
  fixed, three nits left in its STATUS. Preview answered; `origin/main` at
  `4fa30ff` (after 006 C2), so its rebase precondition holds.
- 006 C3 UX review (branch `006-lead-ablauf-c3`, `3634338`, local; US5
  notices per page, compact lead header), 2026-12-10: no blocker, no
  should-fix, 1 nit sent to the 006 thread. Checked on its portal in
  Chromium de-DE: each success notice stays on the page where its action
  ran and does not come back on return ("Gespeichert." gone after "Start";
  "Projekt angelegt." on the links page; "Status geändert: Versendet." on
  "Vorbereitung", gone on "Status und Verlauf" and after going back); all
  in role=status. Header: back link keeps "Zurück zu den Leads von …",
  badge reads "Status: …" with the status word visible, "Status und
  Verlauf" in the same line; h1 at 360 px 294 px (360 px with a notice),
  1280 px 139 px; no sideways scroll. Nit: the "Aktueller Stand" card on
  "Status und Verlauf" now repeats the badge. Backlog (app-wide): empty
  notice regions are display:none, so some screen readers may miss later
  notices; not checked with a screen reader.
  Gate page `specs/006-lead-ablauf/review/C3.md` (local, preview still
  `3634338`) presented to the owner on 2026-12-10: accept C3 and close 006,
  ship by `auto-merge`? The nit stays as a limit, accepted here: the
  "Aktueller Stand" card also shows the next interview and is the focus
  target after each status change, so removing it needs a new focus target.
  `origin/main` still at `4fa30ff`. 010 C3 waits for the owner too; whichever
  ships second rebases onto the other.
- **Owner answer on 006 C3 and 010 C3 (chat 2026-12-10, verbatim):** "1. Ja
  2. Ja 3. Vorerst immer auto-merge es sei denn ich sage was anderes". It
  answers: 1. accept 006 C3 and close 006, ship by `auto-merge`? 2. accept
  010 C3? 3. ship mode for 010? Triage: 006 C3 accepted, 006 done; 010 C3
  accepted, `auto-merge`; point 3 is a standing rule, now in AGENTS.md
  "Project working rules". Order: 010 ships first (`LeadList.tsx` layout
  logic), then 006 C3 rebases onto it. Passed on verbatim to both threads.
- 010 shipped (reported by its thread; checked from here): PR
  [#22](https://github.com/markusrt/kandidu/pull/22) merged by rebase,
  `origin/main` at `7aac78f`; `main` run
  [48479522808](https://github.com/markusrt/kandidu/actions/runs/48479522808)
  success (verify, pages-check, deploy) on the first try, `pnpm ship` exit 0;
  the live URL answered 200 with `index-DU2FSecg.js` and both preloaded font
  files. Ship record on local branch `010-lead-liste-layout-shipped`
  (`75bada7`). 006 was told to rebase C3 onto `7aac78f` and ship.
- Backlog from 006 and 010 (no owner decision yet): other confirmations in
  the app with the same focus pattern (edge bug); the longer lead delete
  text naming the preparation note (006 C1 N3, fits now); empty notice
  regions are display:none (app-wide, screen readers); mixed date formats;
  the "Aktueller Stand" card repeats the status badge; 010 review nits
  N3–N5 in its STATUS.
- 006 C3 shipped (reported by its thread; checked from here): PR
  [#23](https://github.com/markusrt/kandidu/pull/23), `origin/main` at
  `5f5fbfc`; `main` run
  [48484030009](https://github.com/markusrt/kandidu/actions/runs/48484030009)
  success (verify, pages-check, deploy); the live URL answered 200 and
  `index-CqdTqjQ0.js` contains "Zurück zu den Leads von". 006 is complete.
- Finished threads archived 2026-12-10 at the owner's request ("Kümmerst
  du dich um die archivierung der Threads die fertig sind?"): 005, 006,
  007, 009, 010. Before that, their ship records, which lived only on local
  branches in their orbs (`005-lead-pruefen-lesen-shipped`,
  `007-lead-liste-breiten-shipped`, `009-ship-result`,
  `010-lead-liste-layout-shipped`), were copied from their `docs/STATUS.md`
  and, with the 006 C3 ship result, committed here on local branch
  `ship-records-2026-12` (`7668a7b`, from `5f5fbfc`, not pushed). 006 had
  no unpushed work (HEAD on `main`, STATUS equal to `origin/main`). The
  002, 003 and 004 threads were already archived; 008 stays open (C3).
- **Owner answer on the docs PR (chat 2026-12-10, verbatim):** "Ja". It
  answers "Soll ich beide jetzt als Doku-PR per `auto-merge` auf `main`
  bringen? Dann hängt nichts mehr an diesem Orb." (both = this section from
  `ux-review-2026-12-b` and the ship records from `ship-records-2026-12`).
  Shipped as branch `ux-review-2026-12-c` from `main` `5f5fbfc`: ship
  records, this section in place of the older copy on `main` (which no one
  else had changed), and the auto-merge rule in AGENTS.md. The 009 spec on
  the old branch was dropped; `main` already has it.
- Docs PR shipped 2026-12-10: `pnpm ship --mode auto-merge` exit 0. PR
  [#24](https://github.com/markusrt/kandidu/pull/24), both `verify` checks
  green, rebase-merged, `main` at `eac21bf`. `main` run
  [48490108204](https://github.com/markusrt/kandidu/actions/runs/48490108204):
  verify, pages-check and deploy success; live URL answered 200. This
  record is the first commit of local branch `ux-review-2026-12-d` (from
  `eac21bf`); it reaches `main` with the next PR of this thread.
- **Owner answer on the order (chat 2026-12-10, verbatim):** "Erst 008 C3
  abschließen, dann das Backlog". The 008 thread had not started C3 (branch
  `008-einstieg-einrichtung-c3` on `4fa30ff`, idle, no open question). It was
  told to rebase onto `eac21bf` (010, 006 C3 and the docs PR are on `main`),
  to start US3, to raise any success notice of "Speichern und weiter" after
  navigation (006 US5), not to rework the templates confirmation (backlog),
  and to send its preview before GATE T035.
- 008 C3 UX review (branch `008-einstieg-einrichtung-c3`, rebased on
  `eac21bf`, local; US3 templates page, US4 profile/CV/prompt), 2026-12-13:
  no blocker, 2 should-fix, 1 nit sent to the 008 thread. Checked its 15
  images and its portal in Chromium de-DE at 360 px: nav is Start,
  Einrichtung, Daten; PLZ and Ort in one row; "Speichern und weiter" opens
  the templates page with focus on the h1 and "Gespeichert." in role=status;
  `#/platzhalter` still works. Should-fix: a rejected template upload shows
  its error at the top of the page (92 px) while the page stands at scrollY
  688, so it is out of view; show it at the field. On its question about
  "Weiter": once both cards have an own template, make "Ersetzen" secondary
  and "Weiter zum Lebenslauf" the filled action, reword SC-004 to "one main
  action per open card", name it on the gate page. Nit: long file name in
  bold breaks mid-word. Not checked: a valid own template live, no PDF
  engine, other browsers, screen readers, devices, code.
  Re-check (`a8cc676`), 360 px: the rejected-upload error now shows in the
  card below the field and in view (scrollY 553, error at 972 px, window
  740 px), role=alert, once; S2 and N1 match its images. The thread asked
  whether a wrong CV PDF, still reported in the top banner, belongs in C3:
  told yes (same defect as S1, CV step is US4), then verify and drop the
  limit from the gate page; gate page goes to the owner after that.
  Re-check (`14920f6`): the wrong CV PDF error shows under the field,
  role=alert, once, aria-invalid and aria-describedby set, no banner. But
  with the file button at the bottom edge (736 of 740 px) both upload
  errors fell below the window (PDF 767-796 px, template 767-847 px); sent
  back as should-fix: scroll the error into view, test that position.
  Re-check (`0c626ac`), same position: PDF error at 695-724 px, template
  error at 644-724 px, window 740 px; the earlier review script still holds
  (nav, PLZ/Ort row, save focus, Weiter link, `#/platzhalter`). No open
  findings; gate page presented to the owner.
- **Owner answer on the 008 C3 gate (chat 2026-12-13, verbatim):** "Alles
  annehmen wie empfohlen, SC-001 noch nicht getestet". The recommendations
  it accepts: accept C3 (auto-merge); accept the changed emphasis (SC-004,
  FR-008); confirm that the demo CV does not count as done and that
  "Platzhalter" is not in the nav. SC-001 (three-person test) stays open
  with the owner and does not block the ship. Passed on verbatim to the
  008 thread with the request to ship and report back.
- 008 C3 ship verified by the coordinator (2026-12-13): PR #25 merged,
  `main` at `41fd5c3`, main run 49151431788 success (verify, pages-check,
  deploy); live https://markusrt.github.io/kandidu/ returns 200 and its
  bundle has "Weiter zum Lebenslauf", "Speichern und weiter" and
  "Lebenslauf (PDF optional)". Feature 008 is complete; its ship record is
  carried on this branch, and the 008 thread is archived (owner's standing
  request to archive finished threads).
- Backlog presented to the owner 2026-12-13, one recommendation per item:
  (1) feature "Bestätigungen und Hinweise zuverlässig": the other
  confirmations share the lead list's cut-off bug fixed in 010 (c), the
  longer lead delete text naming the preparation note (006 C1 N3), and
  empty notice regions hidden with display:none (later notices may not be
  announced); Light mode. (2) feature "Status und Verlauf aufräumen": one
  date format app-wide, and drop the "Aktueller Stand" card that repeats
  the status badge, with a new focus target after a status change; Light
  mode. (3) `scripts/ship.mjs`: retry transient failures (HTTP 401,
  timeouts, Pages artifact) instead of exiting 1; tooling fix without a
  spec. (4) 010 nits N3–N5: leave as is (dev-only or theoretical).
  (5) ship this docs branch by auto-merge now.
- **Owner answer on the backlog (chat 2026-12-13, verbatim):** "Alles wie
  empfohlen, 1 und 2 parallel starten". So: (1) becomes feature 011 and
  (2) feature 012, each in its own thread (Opus 5.5, effort medium), in
  parallel, Light mode, ship mode auto-merge; (3) runs as a tooling fix in
  a third thread; (4) stays open as accepted nits; (5) this branch ships
  now.
- Threads started 2026-12-13 (orb, `anthropic/claude-opus-5-5`, effort
  medium): 011 T-01a2710a-4a77-7427-98ff-81906b459113, 012
  T-01a2710a-5600-7686-8db1-92f4395c79d5, ship-script fix
  T-01a2710a-7cdb-72d9-9dc7-00755183ab4f. 011 and 012 send their preview
  and gate page here before the owner sees them; the ship-script thread
  reports its ship.
- Docs PR shipped 2026-12-13: PR
  [#26](https://github.com/markusrt/kandidu/pull/26), both `verify` checks
  green, rebase-merged, `main` at `8c999c9`. `main` run
  [49158875748](https://github.com/markusrt/kandidu/actions/runs/49158875748):
  verify and pages-check success, but `deploy` failed in three attempts
  with "Deployment failed, try again later." (error_count 10); the
  `github-pages` artifact was deleted before each rerun, and githubstatus
  showed Pages operational. `pnpm ship` exit 1. The PR changes only
  `docs/STATUS.md`, so the live site (still `41fd5c3`'s build, 200) serves
  the same app. The next merge deploys again; the case went to the
  ship-script thread. This record is the first commit of local branch
  `ux-review-2026-12-e` (from `8c999c9`).
- Ship-script fix shipped 2026-12-13 (thread
  T-01a2710a-7cdb-72d9-9dc7-00755183ab4f, tooling only, no spec): PR
  [#27](https://github.com/markusrt/kandidu/pull/27), rebase-merged, `main`
  at `d8c35ee`. `main` run
  [49163080742](https://github.com/markusrt/kandidu/actions/runs/49163080742):
  verify, pages-check and deploy success on attempt 1 (so the Pages
  failure of the docs PR did not repeat); live URL 200. `pnpm ship` now
  retries at most 3 times per step, logged as `ship: retry n/3 (<step>)`:
  `gh` HTTP 401/408/429/5xx and network errors, watch commands that stop
  while checks or runs are still going (GitHub's state decides), expired
  waits, and the Pages deploy errors "No/Multiple artifacts named
  github-pages" and "Deployment failed, try again later." (deletes the
  run's `github-pages` artifacts, then `gh run rerun --failed`; exit 1 with
  a hint after 3 reruns). Red or cancelled checks, merge conflicts and
  other failures still exit 1 at once. `pnpm test` now also runs
  `scripts/*.test.mjs`. Not tested against real GitHub failures: the retry
  paths are covered by unit tests on real log lines and a fake-`gh`
  simulation (8 scenarios). Thread archived.
- 012 asked (2026-12-13) whether the lead list table also uses the new
  date form "1. Dez. 2026": that moves the full-table threshold for long
  names from 1000 px to 1020 px (009 SC-002). Recommended A (one form
  app-wide, SC-002 becomes 1020 px); asked the owner, 012 continues with A
  meanwhile.
- 012 UX review (branch `012-status-verlauf-aufraeumen`, `6e28a82`, local),
  2026-12-13: its 8 images and its portal in Chromium de-DE at 360×740 and
  1280×800. Holds: after "Zusage" by keyboard focus is on h1 "Status und
  Verlauf", "Status geändert: Zusage." in role=status, notice and h1 fully
  in view (360: 84-126 / 318-352; 1280: 24-66 / 145-188), no sideways
  scroll; history, lead list and CV page show "13. Dez. 2026". Should-fix
  S1: "Paket" now shows "Frist 31.01.2027" next to "Versendet am 13. Dez.
  2026." (before 012 both were numeric), "Beginn 01.09.2027" on Prüfen and
  Vorbereitung; format free-text deadline/start for display only when the
  whole text is a valid date. Nit N1: two dividers with a 25 px gap under
  the status buttons. Pre-existing, reported by 012: "Vor Ort"/"Online"
  radios 702×44 px with a 12 px label at 1280 px (measured here too); put
  to the owner with the recommendation to fix it in 012.
  Re-check (`1e5a889`): deadline and start show "31. Jan. 2027" and
  "1. Sept. 2027" on Paket, Prüfen and Vorbereitung, next to "Versendet am
  13. Dez. 2026."; N1 is pre-existing (two fieldset borders, same on
  `41fd5c3`), left as is. No open findings.
- 011 UX review (branch `011-bestaetigungen-hinweise`, gate commit
  `0988188`, local), 2026-12-13: its 8 images and its portal in Chromium
  de-DE. Lead delete opened with "Löschen" at the bottom edge: 360×740 card
  208-500 px; 800×700 and 1280×720 the dashed confirmation ends near
  703 px (the table row reaches 705/725, the box does not); focus on
  "Abbrechen", back on "Löschen" after cancel; no sideways scroll. Empty
  status and alert regions are display:block, visible, 0 px high;
  "Gespeichert." appears in role=status after saving the profile. No
  blocker or should-fix; optional nit: the delete text says "0 Kommentare"
  and names the preparation note even when there is none.
- Both gates presented to the owner together, with the recommended ship
  order 011 then 012 (011's `alerts(page)` helper and empty alert region
  affect 012's tests).
- **Owner answer on the 011 and 012 gates (chat 2026-12-15, verbatim):**
  "Alles wie empfohlen aber prüfe bitte diesen Hinweis bevor etwas neues
  gepusht wird: Deploy job keeps failing on kandidu main In GitHub
  Actions, the Verify run on main (8c999c9) ended with a failed deploy job
  on attempt 3 last night at 20:31 UTC, after attempts 1 and 2 also
  failed; verify and pages-check passed." Accepted recommendations: 011
  C3 and 012 C3 accepted (auto-merge, 011 first); 012 keeps option A (lead
  table uses the new date form, 009 SC-002 becomes 1020 px) and also fixes
  the "Vor Ort"/"Online" radios; project delete text and the "0
  Kommentare" nit go to the backlog.
- The deploy notice checked 2026-12-15 before any push: it is the docs
  PR's run 49158875748 on `8c999c9` (recorded above). The next merge
  `d8c35ee` deployed on attempt 1 (run 49163080742, Pages deployment
  success at 21:07 UTC); no `main` run since; live URL 200. Nothing to
  fix; re-running the old run would deploy an older commit, so it stays
  red in the history.
- Answers passed on verbatim. 011 ships now; 012 builds the radio fix,
  sends images, and ships after 011 is on `main`.
- 012 radio fix (`998c753`, local; radios excluded from the text-input
  rule like checkboxes, FR-011/T012) re-checked on its portal: radio
  21×21 px at 360 and 1280 px, labels "Vor Ort" 54×26 and "Online" 49×26
  in one line, clicking the label selects, no sideways scroll. No open
  findings. 011 PR #28 open, `main` still `d8c35ee`; 012 waits for 011.
- 011 ship verified by the coordinator (2026-12-15): PR #28 merged 05:47
  UTC, `main` at `0f5c24c`, main run 49473817781 attempt 1 success
  (verify, pages-check, deploy), live URL 200 serving `index-CgBR7goz.js`
  with "seine Notiz zur Vorbereitung". Feature 011 is complete; its ship
  record is carried on this branch and the 011 thread is archived.
  Backlog from 011: project delete text without the leads' preparation
  notes; lead delete text names only parts that exist ("0 Kommentare").
- 012 told to rebase onto `0f5c24c`, use `alerts(page)` for page-wide
  alert lookups, verify and ship.
- 012 ship verified by the coordinator (2026-12-15): PR #29 merged 06:14
  UTC, `main` at `ff9ca7b`, main run 49477591134 attempt 1 success
  (verify, pages-check, deploy), no ship retries; live URL 200, bundle
  `index-CrieGTmO.js` has "Nächste Einladung" and no "Aktueller Stand",
  `index-x_96dKI4.css` has `not([type=radio])`. Feature 012 is complete;
  its ship record is carried on this branch and the 012 thread is
  archived. All backlog features from 2026-12-13 (011, 012, ship-script
  fix) are live.
- Open backlog presented to the owner 2026-12-15: (a) the project delete
  text does not name the leads' preparation notes; (b) the lead delete
  text names parts that do not exist ("0 Kommentare", the note without a
  note). Recommended: one small Light feature for both delete texts.
  Also open with the owner: SC-001 of 008 (three test persons).
- **Owner answer on the delete-text feature and the docs branch (chat
  2026-12-28, verbatim):** "Okay" to the recommendation of one small Light
  feature 013 for both delete texts (own thread, Opus 5.5 medium,
  auto-merge), and "Okay" to shipping this docs branch by auto-merge now.
- 013 thread started 2026-12-28: T-01a2bccd-1d1e-712e-bfa5-0d6b32c875f5
  (orb, `anthropic/claude-opus-5-5`, effort medium), from `ff9ca7b`. It
  sends its preview, gate page and images of both confirmations (empty and
  full, 360 and 1280 px) here before the owner sees them.
- Docs PR [#30](https://github.com/markusrt/kandidu/pull/30) (this branch)
  2026-12-28: `pnpm ship` exit 1, PR `verify` red on
  `e2e/007-lead-list-widths.spec.ts` "at 900 px three usual leads take at
  most 300 px (SC-003)": 314 px, also on retry. The PR changes only
  `docs/STATUS.md`, so `main` `ff9ca7b` has the same failure. Cause,
  reproduced with a fixed clock (Playwright `clock.setFixedTime`): since
  012 the "Letzte Aktivität" cell shows today's date as "28. Dez. 2026";
  with proportional digits it is 2 px wider than "15. Dez. 2026", so
  "Stelle" shrinks from 186 to 184 px and the title wraps to three lines
  (rows 84 instead of 62 px). 2026-12-15 passes, 2026-12-28 fails;
  `tabular-nums` makes it worse (fails on 8./15./28.12. and 20.01.). The
  layout has only about 2 px of slack at 900 px, and the test depends on
  the real date. PR #30 stays open, not merged. 013 was told not to fix it
  and not to ship until `main` is green.
- Asked the owner 2026-12-28 how to fix it (recommended: a small fix
  thread, auto-merge after a coordinator UX check); no answer yet.
- 013 UX review (branch `013-loesch-texte`, gate commit `2f78006`, local),
  2026-12-28: its 8 images and its portal in Chromium de-DE. Empty lead
  text live "Entfernt wird: der Lead mit seinem Verlauf." (no "0
  Kommentare"), focus on "Abbrechen", box 233-499 px at 360×740, no
  sideways scroll. Its questions: counting packages and links accepted.
  Should-fix S1 (its nit N5): the full project text mixes a nominative and
  a dative list ("das Projekt mit 2 Links, 1 gespeicherte Antwort und 3
  Leads mit Verlauf, 2 Kommentaren, …"); split into two nominative
  sentences. Gate goes to the owner after S1.
  Re-check (`338e41b`): full project text now "Entfernt werden: das
  Projekt, 2 Links, 1 gespeicherte Antwort und 3 Leads mit ihrem Verlauf.
  Mit ihnen werden auch 2 Kommentare, 1 Notiz zur Vorbereitung, 2 Pakete
  und 1 Anschreiben-PDF gelöscht."; second sentence only when present,
  singular forms for 1 lead / 1 part (FR-004). Box fully in view at 360 px
  on its image (it reports 349 px margin at 360, 136 px at 1280). No open
  findings; gate presented to the owner together with the SC-003 question.
- **Owner answer on the 013 gate and the SC-003 fix (chat 2026-12-29,
  verbatim):** "Alles wie empfohlen". So: 013 C3 accepted (auto-merge once
  `main` is green); the SC-003 regression gets its own fix thread
  (recorded as a fix task in 009/012, no new feature), coordinator UX check
  at 900 px before its auto-merge. Passed on verbatim to 013, which records
  it and waits. 013 reported gate step 8 done (`763739a`, local: answer
  verbatim in STATUS, T007/T008 ticked, spec Accepted C3 2026-12-29); it
  ships only after the fix's merge commit and a fully green verify.
- Fix thread started 2026-12-29: T-01a2c1ab-378c-70d9-ba16-fb61448872ee
  (orb, `anthropic/claude-opus-5-5`, effort medium), from `ff9ca7b`. Brief:
  real slack at 900 px for any date, same date form in the table (owner's
  choice A), thresholds unchanged unless asked, date-independent test with
  a fixed clock and the widest date.
- Fix UX check (branch `012-lead-table-900-fix`, `1059567`, local),
  2026-12-29. Its finding: the widest date is "30. Sept. 2028" (94 px);
  on `ff9ca7b` September dates also break 009 SC-001/SC-002 (only compact
  table at 850 and 1020 px). Fix: the full table drops the outer padding of
  its first and last column ("Stelle" +16 px, text flush with heading and
  filters); compact table unchanged, tested 830/850/980/1020 px grid holds
  for any date. With "30. Sept. 2028" and three leads at 900 px: table
  247 px, title wraps to three lines only below about 891 px (9 px slack).
  All e2e/007 tests run with a fixed clock; on `ff9ca7b` 4 fail, with the
  fix 18 pass. Checked here: its 4 images, and its portal (real date
  29.12., one lead) at 880/890/900/1280 px: full table, rows 62 px, first
  column text at the h1's left edge (32/144 px), no sideways scroll.
  Thresholds stay (no shift for more slack). OK given to ship.
- Fix ship verified by the coordinator (2026-12-29): PR #31 merged 12:33
  UTC, `main` at `1e1c9bc` (fix `0cd7eb5`), main run 52521425493 attempt
  1 success (verify, pages-check, deploy), no ship retries, live URL 200.
  `main` is green again. Its ship record is carried on this branch and the
  fix thread is archived. 013 told to rebase onto `1e1c9bc`, verify and
  ship first; this docs branch (PR #30) follows.
- 013 ship verified by the coordinator (2026-12-29): PR #32 merged 13:01
  UTC, `main` at `2d188ca`, main run 52526103474 attempt 1 success
  (verify, pages-check, deploy), no ship retries; live URL 200, bundle
  `index-k0z5gY8-.js` has "Entfernt wird"/"Entfernt werden". Feature 013
  is complete; its ship record is carried on this branch and the 013
  thread is archived. No feature thread is running. Open with the owner:
  008 SC-001 (three test persons).
- Next action: this docs branch ships as PR #30 by auto-merge (owner
  "Okay", 2026-12-28); record its ship on the next docs branch.

## 004-template-download (parallel feature, started 2026-12-01)

- Owner brief (chat 2026-12-01, verbatim): "Könntest du parallel einen
  Entwicklung starten für ein kleines Feature um eigene Vorlagen unter
  #/einrichtung/vorlagen wieder herunterzuladen? Koordiniere das bitte mit dem
  anderen Thread. Es sollte keine großen Überschneidungen geben."
- Branch: **`004-template-download`** (local, from `origin/main` `b1c7231`,
  after the 003 C1 merge). Amp thread T-01a2302e-6074-716f-a318-b37a0878a81b.
  `.specify/feature.json` is untracked and per worktree; it points to 004 here.
- Coordination with the 003 thread (T-01a22dd8-9fbe-727a-8615-3db6f5252d1f):
  004 touches only `src/ui/setup/TemplatesStep.tsx`, the `templates` section
  of `src/ui/i18n/de.ts`, `e2e/004-template-download.spec.ts`,
  `specs/004-template-download/` and this STATUS section. 003 US2/US3 confirmed
  they stay out of `TemplatesStep.tsx` and the `templates` catalog section.
- **Delivery Mode: Light** (one C3 gate). Reason: one read-only action on the
  proven 001 templates workflow; all risks testable inside the slice.
- Analyze (by hand, 2026-12-01): FR-001–FR-006 and SC-001–SC-003 covered by
  T001–T005; no gaps; no constitution conflict; no new dependency, schema or
  backup change.
- Environment: the orb ships Node 26; Node 24.21.0 installed to
  `~/.local/node` (SHA-256 checked against SHASUMS256.txt) and put first on
  `PATH`; pnpm 10.34.7 via corepack; Playwright Chromium installed.
- Model routing: Amp session, no Claude Code transcripts; `pnpm
  models:check` does not apply. No task was tagged `[ROUTINE]`; everything
  ran in the main session; the review ran as an Amp subagent with the
  instructions of `.claude/agents/speckit-reviewer.md`.
- **US1 (T001–T004) implemented and verified 2026-12-01; GATE T005 (C3)
  awaiting the owner.** Files: `src/ui/setup/TemplatesStep.tsx` (button shown
  only with an own template; `store.readFile` → `downloadBytes` with the stored
  file name and DOCX MIME type; errors via `useTask().run`/`fail`),
  `src/ui/i18n/de.ts` (`templates.downloadOwn`),
  `e2e/004-template-download.spec.ts`. No change to domain, storage, files,
  schema or backup.
- Checks (Node 24.21.0, pnpm 10.34.7): `KANDIDU_E2E_PORT=4191 pnpm verify`
  exit 0: lint (warnings pre-existing only), typecheck, architecture, unit
  31 files / 392 tests, build, e2e 143 passed / 5 skipped. The new spec runs
  on chromium and mobile: 4 passed. It covers no button with demos only; own
  CV after a reload, where only the CV card offers it; a rejected new upload
  that leaves it active; a keyboard download whose name and bytes equal the
  upload; the unchanged demo download; axe; removal; no foreign requests;
  and a cleared `files` store that shows "Eine benötigte Datei fehlt im
  Speicher." and starts no download. Negative probe: dropping one byte in the
  handler fails the byte comparison.
- Screenshots: `specs/004-template-download/review/img/card-{desktop,360}.png`
  (1280 px and 360 px @2x). Both buttons are aligned on desktop and stack
  cleanly at 360 px.
- Local review (speckit-reviewer instructions, Amp subagent, fresh context):
  0 blocker, 0 should-fix, 2 nits. Fixed: the e2e covers a rejected upload
  before the download. Open: acceptance 3 (download after a backup restore)
  has no e2e of its own, because backup restore of template files is covered
  in `src/storage/backup.test.ts`; the "no download" check runs right after
  the alert, which is sound because the read rejects before any download.
- Preview: Amp orb service `kandidu-004-preview` (vite preview of the current
  build, port 32717) answered 200 locally; portal
  <https://t-03hc3mgpu6mvpnhgemlnvucyj-p27128.onamp.dev/> (Amp sign-in; only
  while this orb runs). Restart locally: `pnpm build && pnpm preview --host
  127.0.0.1 --port 4173`.
- Gate page: `specs/004-template-download/review/C3.md`.
- Worktree: branch `004-template-download`, 3 commits on `origin/main`
  `b1c7231`, not pushed. Ship mode for 004 not recorded yet (001–003:
  `auto-merge`); asked on the gate page. If 003 US2/US3 merges first, rebase
  (expected conflicts only in this file).
- **C3 decision (owner, chat 2026-12-01, verbatim):** "Ja das passt. Ship mit
  auto-merge". No feedback file. GATE T005 ticked; 004 accepted. Ship mode
  for 004: **`auto-merge`**.
- Next action (state after the merge): 004 is live on `main` and GitHub
  Pages; the feature is complete. The ship result goes into STATUS as the
  first commit of the next branch.

## 003-pdf-generation (active feature, started 2026-11-30)

- Branch: **`003-pdf-generation`** (local, from local `main` = `origin/main`
  `861fb47`). Pushed and merged with the C1 spike (2026-12-01, PR #9);
  US2/US3 continue on `003-pdf-generation-c3`. Spec language de-DE.
- Owner brief (chat 2026-11-30, verbatim): "Kannst du mal recherchieren ob wir
  die PDF generierung verbessern können. D.h. das Kandidu selbsttändig die Word
  Dokumente als PDF aktualisiert ohne extra Upload. Das Datum sollte dann auch
  überall, d.h. Lebenslauf und Anschreiben aktuell sein." After the research
  answer: "Leg den Spike als Feature 003 an und plane ihn mit Spec Kit".
  This revises the 001 owner decision FR-026 (no DOCX→PDF) and picks up
  001-Backlog R6.
- Research (2026-11-30): in-browser DOCX→PDF via LibreOffice compiled to
  WebAssembly. Candidate `serverless-office-converter` (MPL-2.0, LibreOffice
  26.8, Web Worker, ~30 MB xz download, ~10 s first start, 0.1–2 s per
  conversion, needs cross-origin isolation via a service worker on GitHub
  Pages, ~1 GB wasm memory, fonts Carlito/Caladea/Liberation/DejaVu).
  Rejected: `@matbee/libreoffice-converter` (~240 MB), ZetaOffice CDN
  (foreign requests, FR-039), Nutrient/Apryse (paid). Not yet verified in
  this repo.
- Owner answers (chat 2026-11-30, verbatim): "Q1: A, Q2: A, Q3: A" → upload
  stays as fallback (FR-011); owner judges fidelity with own templates at the
  gate, synthetic comparisons need equal page count and breaks (FR-012);
  desktop browsers, phones get a message (FR-013). Recorded in spec
  `## Clarifications`.
- Planning findings (2026-11-30): the npm package `serverless-office-converter`
  is **not published** (npm 404) and its GitHub repository has **no license
  file**. Plan: fetch only the LibreOffice WASM artifacts (MPL-2.0) of commit
  `510d93b` at build time, pinned by SHA-256, and write our own worker glue;
  `zetajs` 1.2.0 (MIT) as UNO bridge if compatible. License risk is an owner
  decision at C1 ([ADR 012](adr/012-in-browser-pdf-engine.md), proposed);
  fallback is a self-built LibreOffice WASM.
- **Delivery Mode: Spike (C1)**. Reason: whether the in-browser engine renders
  real Word templates faithfully, fast enough and without foreign requests on
  GitHub Pages is open. tasks.md holds the spike (T001–T014, GATE T014);
  US2/US3 follow after a go.
- Analyze (by hand, 2026-11-30): every task cites FR/SC IDs; FR-001–FR-013 and
  SC-001–SC-007 covered; gaps by design: US2, US3. No constitution conflict;
  departure from ADR 009 covered by ADR 012.
- Owner input needed during the spike: Word PDFs of the synthetic fixtures
  A–C (after T002); does not block the gate page.
- Implementation session (2026-11-30, same Amp thread as planning, because a
  new orb would not have the two unpushed planning commits; context small).
  Owner: "Starte die Umsetzung ab T001". Node 24.21.0 installed to
  `~/.local/node` (SHA-256 checked), Playwright Chromium installed.
- **C1 spike (US1) implemented and verified 2026-11-30; GATE T014 awaiting
  the owner.** T001–T013 ticked. Fail-fast at T004 passed: a DOCX converts in
  Chromium under the production CSP, also on a header-less server after one
  deliberate service-worker reload. Files: `scripts/fetch-office-engine.mjs`
  (pinned commit `510d93b`, SHA-256 per file, xz → `public/office/lo/`,
  git-ignored; runs in `pnpm build` and CI with `actions/cache`),
  `public/office/{worker,thread,uno}.js` (own glue, no upstream JS, no zetajs),
  `public/coi-sw.js` (adds COOP/COEP, caches nothing, no `clients.claim`),
  `src/files/officePdf.ts` (lazy chunk 1.5 KB; queue, timeouts, error codes),
  `src/files/pdfSupport.ts`, `src/ui/isolation.ts`, `src/ui/PdfButton.tsx`,
  CoverLetterStep/CvStep/PackageStep, `{Datum}` for CV, CSP
  `'wasm-unsafe-eval'` + `worker-src 'self'`, second header-less preview in
  `playwright.config.ts`, dev dependency `pdfjs-dist` 6.5.438 (Apache-2.0,
  test-only). Fixtures A–C: `scripts/make-fidelity-templates.mjs`;
  comparison `scripts/compare-fidelity.mjs` → `review/fidelity.md`, `review/img/`.
- Measurements: first PDF 3.3 s, warm 0.16 s (e2e, local); through the Amp
  portal with real download ~20 s. Engine raw 146 MB (wasm 94.5, data 51.0),
  gzip ≈ 45 MB; GitHub Pages gzips `application/wasm` (checked on another
  Pages site), Kandidu's own Pages transfer not measured yet. Initial JS bundle
  unchanged (index 88.44 kB; main chunk 511 → 516 kB from the new UI). Zero
  foreign requests in e2e and through both portals. Pixel 7 memory refusal not
  reproducible in emulation (desktop Chromium has the memory); the
  unsupported path is tested by stubbing.
- Fidelity: Kandidu PDFs of A (1 page), B (1), C (3) rendered; Word PDFs
  pending from the owner, so SC-001 is open. Aptos falls back (B).
- Local review (Amp subagent, speckit-reviewer instructions): 1 blocker
  (regenerate used demo templates when none was uploaded; e2e asserted it),
  4 should-fix (no missing-value check; `clients.claim` made other tabs
  "unsupported"; error codes for memory refusal, crash after ready, blocked
  service worker; inner PDF names kept the old date), nits. All fixed: option
  only for kinds with an own template, warning + "Trotzdem ZIP
  herunterladen", inner names re-dated, codes per contract, UNO start
  failures reported, worker creation errors mapped. Open nits: progress %
  covers only `soffice.data`; fetch script trusts its stamp; `xz` needed for
  the build; `uno.js` passes Short properties as Long; non-root base path
  only code-read.
- Checks (after the review fixes): `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 —
  lint, typecheck, architecture, unit 31 files / 392 tests, build, e2e 139
  passed / 5 skipped (main: 131 / 1; the 4 new skips are real-engine
  journeys skipped on the mobile project). `e2e/pdf-generation.spec.ts`: 6
  passed in desktop Chromium.
- Model routing: Amp session; `pnpm models:check` not applicable.
- Preview: orb services `kandidu-preview` (4182, headers) and `kandidu-pages`
  (4183, `KANDIDU_NO_COI_HEADERS=1`), portals
  <https://t-03hc02x78hg4k9i7qivw0wn4v-p27689.onamp.dev/> and
  <https://t-03hc02x78hg4k9i7qivw0wn4v-p22676.onamp.dev/>, both converted a CV
  through the portal; reachable via Amp only while this orb runs.
- Gate page: `specs/003-pdf-generation/review/C1.md`. Questions: go/no-go;
  accept ADR 012 artifact provenance (no license file upstream) or self-build.
- Owner test with his own CV template (chat 2026-12-01, verbatim): "Ich habe
  zwei PDFs mit meiner Vorlage erzeugt. Bis auf die Schrift scheint es zu
  passen aber es fällt kaum auf." Agent comparison of the two PDFs (files
  kept in /tmp only, real personal data, not committed): both 1 page A4,
  same first and last text, same line wraps and section positions. Fonts
  per text run: Arial → Liberation Sans (metric-compatible; all labels,
  values and the heading), Segoe UI Symbol → DejaVu Sans (the 14 skill dots
  ⬤). Century Gothic is embedded in the Word PDF only for the space
  character (FirstChar = LastChar = 32), so no visible text uses it. Small
  spacing differences in tab gaps and skill dots. FR-012 evidence: owner's own
  template passes; synthetic Word comparison (SC-001) still without Word PDFs.
- **C1 decision (owner, chat 2026-12-01, verbatim):** "Ja wir machen erstmal
  so weiter. Ich würde dann später das Libreoffice selbst bauen und wieder
  Binär einchecken. Könntest du das parallel in einem Thread auf meinem
  "mini-runner" anstoßen?" (answer to the proposal "Go with the existing
  files for US2/US3, own build as a later task"). Go/no-go result: **Go**,
  continue as **Light** (US2, US3). ADR 012 accepted for now with the
  upstream artifacts; to be replaced by a self-built LibreOffice WASM whose
  binaries are checked into the repository. The build runs in a separate
  Amp thread on runner `mini-runner`. Word PDFs of fixtures A–C no longer
  needed: the owner's own template answered FR-012 and replaces the
  synthetic Word comparison for SC-001. GATE T014 ticked.
- Ship (2026-12-01): owner, chat, verbatim: "Ja mach weiter mit US2 und 3.
  Ich wollte heute morgen noch eine Testversion bereitstellen." The C1 spike
  ships with the recorded ship mode `auto-merge` (`pnpm ship --mode
  auto-merge`), so the PDF buttons and the regenerate option are live on
  GitHub Pages with the upstream engine artifacts (ADR 012). Git LFS for the
  later checked-in engine binaries: suggested by the owner, to be decided in
  ADR 012 when the mini-runner build reports.
- **C1 ship result (2026-12-01):** PR
  <https://github.com/markusrt/kandidu/pull/9> merged after green CI
  (rebase); `main` at `b1c7231`; Pages run
  <https://github.com/markusrt/kandidu/actions/runs/46587034529> succeeded;
  live <https://markusrt.github.io/kandidu/>. Live check (Playwright, desktop
  Chromium): not isolated on first load, isolated after the one deliberate
  reload, demo CV PDF in 20.2 s, zero foreign requests; engine files under
  `/kandidu/office/lo/` answer 200, gzip transfer 45.2 MB (wasm 35.6 MB,
  data 9.4 MB). This closes the "base path only code-read" nit.
- Branch for US2/US3: **`003-pdf-generation-c3`** (from `origin/main`
  `b1c7231`), shipped with the C3 PR (auto-merge, 2026-12-01).
- Parallel work: feature **004-template-download** in Amp thread
  T-01a2302e-6074-716f-a318-b37a0878a81b (branch `004-template-download`)
  owns `src/ui/setup/TemplatesStep.tsx` and the `templates` section of
  `de.ts`; 003 does not touch them. Expected conflict only in STATUS.md.
- US2/US3 planning (2026-12-01): owner answers to five questions, chat,
  verbatim: "1. A, also die Freigabe wird formal in den Daten festgehalten
  aber nicht im PDF, ggf. könntest du den SHA der Vorlage mit speichern und
  eine Warnung ausgeben wenn die Vorlage nicht dem Freigabestand entspricht
  2. A, siehe auch 1 3. Ja 4. Ja 5. Ja". Recorded in spec Clarifications
  (session "US2/US3 planning"), FR-014–FR-021, SC-008–SC-011; plan "US2/US3
  design"; data-model "US2/US3" (optional `Lead.releasedTemplates`,
  `SCHEMA_VERSION` stays 2). **Delivery Mode: Light (C3)**. Tasks T015–T031
  (GATE T031). The spike's package checkbox is replaced: an uploaded PDF
  wins, otherwise the package generates from the own template.
- Analyze (by hand, 2026-12-01): every new task cites FR/SC IDs; FR-014–FR-021
  and SC-008–SC-011 covered; no constitution conflict; no boundary rule change
  (UI gets `src/files/hash.ts`, backup keeps its own `sha256Hex`).
- Git LFS (owner suggestion, 2026-12-01) for the later checked-in engine:
  decide in ADR 012 when the mini-runner thread reports.
- Owner, chat 2026-12-01, verbatim: "Kannst du US2 und 3 auch schon vor dem
  mini-runner build machen?" → yes; US2/US3 use only `convertDocxToPdf`, the
  engine files are swapped later behind it.
- **US2 implemented and verified 2026-12-01** (T015–T023 ticked).
  Domain: `GateInput { coverTemplateReady, cvPresent, confirmed,
  templateHashes }`, `confirmGate` stores `Lead.releasedTemplates` (only for
  kinds without upload; malformed hash → `gate-incomplete`), `backToReview`
  drops it. Schema: optional strict `releasedTemplates`, `SCHEMA_VERSION` 2.
  `src/files/hash.ts` for the UI. New `src/ui/lead/letterSources.ts`
  (`ownTemplateHashes`, `useTemplateDrift`) shared by GateStep and
  PackageStep. GateStep: source per document, missing placeholders as
  blocker with link, optional upload "hat Vorrang, Datum fest", drift
  warning when released. PackageStep: spike checkbox removed; upload wins,
  else own template with one `today`, else blocked; `needs-reload` →
  `PdfEnable`, `unsupported` → explanation and disabled download. CvStep copy
  for own template. Departure from T023: no selector change in
  `e2e/c1-lead-journey.spec.ts`/`e2e/flows.ts` was needed (their texts apply
  only without own templates).
- Checks: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — unit 32 files / 402
  tests, e2e 141 passed / 5 skipped. New e2e: no-upload journey (gap blocks
  release, release, package one day later via `page.clock.setFixedTime` with
  that date in both PDFs and names, drift warning + missing-value check after
  a template change, back to review), uploads win (FR-018), unsupported
  browser (FR-020, also on the mobile project). Rendered gate (gap, ready)
  and package (drift) inspected by screenshot.
- **US3 implemented and verified 2026-12-01** (T024–T026 ticked; owner:
  "Mach weiter mit US3"). `clearCoverLetterPdf` in `src/domain/lead.ts`
  (review only); GateStep shows "Erzeugte Fassung verwenden …" with a
  confirm step when an uploaded cover letter and an own template exist;
  after removal focus moves to the cover letter source line (the opener is
  gone). Storage needed no change: `putLeads` already deletes the old file
  when `coverLetterPdf` goes away (existing indexeddb test). e2e: upload →
  cancel returns focus → remove → generated; upload again → package has the
  upload (500 pt) plus generated CV; back to review → package fully
  generated with today's date.
- Checks: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — unit 32 files / 403
  tests, e2e 142 passed / 6 skipped (the new real-engine test is skipped on
  mobile). Confirm box and state after removal inspected by screenshot.
- **Polish done 2026-12-01** (T027–T030 ticked; owner: "Mach weiter mit dem
  Abschluss und dem C3-Gate"). T027: keyboard-only e2e (remove upload,
  cancel returns focus, release, focus on heading, tab to package download,
  axe) in `e2e/pdf-generation.spec.ts`; `tabTo`/`activate` moved from
  `e2e/c2-a11y.spec.ts` to `e2e/flows.ts` unchanged. T028: no new
  user-facing string outside `de.ts`; gate and CV step at 360 px without
  horizontal overflow (screenshots inspected). T029/T030: quickstart for
  US2/US3, README paragraph on generated PDFs, limits below.
- **C3 local review** (Amp subagent with `.claude/agents/speckit-reviewer.md`
  instructions): 0 blocker, 3 should-fix, nits. Fixed: (1) a template
  deleted after release showed "changed" and "wird erzeugt" →
  `useTemplateDrift` only reports kinds still generated (own template, no
  upload), the released gate shows `releasedCoverGone`, the package hint
  names "Zurück in den Review"; new e2e for this case. (2) Unsupported
  engine: template copy, optional-upload hint and "Erzeugte Fassung
  verwenden" only when the browser can convert; CvStep uses the old copy
  then; the missing list says "das Anschreiben-PDF". (3) Records: T024
  text corrected to `not-in-review`; STATUS updated here. Nit fixed: a
  failed drift check clears the warning. Open nits: keyboard e2e stops at
  the download button; after release, a conversion error does not point to
  "Zurück in den Review"; back-to-review prompt with upload + template
  keeps the old text; T015 covers representative gate cases, not the full
  matrix.
- Checks (after the fixes): `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 —
  lint, typecheck, architecture, unit 32 files / 403 tests, build, e2e 146
  passed / 6 skipped. Portal smoke (header-less portal, Playwright): one
  reload enables isolation, CV PDF in 21.1 s, zero foreign requests (the
  console CSP message comes from Amp's injected review widget).
- Preview: orb services `kandidu-preview` (4182) and `kandidu-pages` (4183,
  `KANDIDU_NO_COI_HEADERS=1`) restarted on the current build; portals
  <https://t-03hc02x78hg4k9i7qivw0wn4v-p27689.onamp.dev/> and
  <https://t-03hc02x78hg4k9i7qivw0wn4v-p22676.onamp.dev/>, reachable via Amp
  only while this orb runs.
- Model routing: Amp session; `pnpm models:check` not applicable (no
  delegated `[ROUTINE]` tasks; review ran as an Amp subagent).
- Gate page: `specs/003-pdf-generation/review/C3.md`. Questions: accept C3
  (ship mode `auto-merge`); keep the byte-level drift warning.
- **C3 decision (owner, chat 2026-12-01, verbatim):** "Ja passt liefere es
  per auto-merge aus." → C3 accepted, ship mode `auto-merge`, GATE T031
  ticked. The drift-warning question (byte-level SHA-256) was not answered
  explicitly; behavior stays as built and the question stays open.
- **C3 ship result (2026-12-01):** PR
  <https://github.com/markusrt/kandidu/pull/11> merged after green CI
  (rebase); `main` at `e2156ad`; Pages run
  <https://github.com/markusrt/kandidu/actions/runs/46631417326> succeeded;
  live <https://markusrt.github.io/kandidu/> serves the US2/US3 strings
  (checked in the live bundle). Recorded on local branch
  `003-pdf-generation-engine` (from `origin/main` `e2156ad`), which also
  takes the engine swap.
- Self-built engine (mini-runner thread T-01a23026-ee96-7390-ac14-1dc5e650f793,
  2026-12-01, reported, not yet verified here): LibreOffice 26.8.3.1
  (`861effc`), Emscripten 4.0.10, Writer-only, no patches; works with our
  unchanged glue (ready 3.6 s, PDF 0.8 s); 205.5 MB raw (wasm 122.6 MB,
  data 82.0 MB with LibreOffice's full font set), 41.7 MB xz in four parts
  under 100 MB, LICENSE/NOTICE included. Recommendation given: plain Git
  without LFS. Owner, chat, verbatim: "Es eilt nicht, lass uns die Schriften
  jetzt entfernen. Ggf. geht der Build ja gecached auch schneller." → the
  build thread trims soffice.data to Liberation, Carlito, Caladea, DejaVu
  and OpenSymbol and reports back. LFS vs plain Git not yet decided.
- Font trim reported by the mini-runner thread (2026-12-01, not yet verified
  here): patch `fonts-only-kandidu.patch` filters the Emscripten file list
  in `static/CustomTarget_emscripten_fs_image.mk` (data only, no code);
  soffice.data 82.0 → 41.4 MB raw, 15.5 → 7.5 MB xz; wasm/js unchanged;
  total 164.9 MB raw, 33.7 MB xz (largest part 26 MB). 34 font files
  (Liberation, Carlito, Caladea, DejaVu, OpenSymbol). Proof with unchanged
  glue: ready 2.8 s, one-page A4 PDF, all five Word fonts mapped, ⬤ via
  DejaVu Sans, bullets via OpenSymbol (bullet glyphs not extractable as
  text, visible). Rebuild took 11 min on the existing tree. Waiting for the
  owner's LFS vs plain Git decision before integrating.
- **Self-built engine integrated 2026-12-01** (owner, chat, verbatim:
  "Normales Git, bau die Engine ein"). Files copied from the mini-runner
  thread with `download_thread_file`; every part and unpacked file matched
  SHA256SUMS / SHA256SUMS.raw. `vendor/libreoffice-wasm/parts/` (four xz
  parts, 33.7 MB, plain Git, `.gitattributes` marks them binary),
  `vendor/libreoffice-wasm/{LICENSE,NOTICE}`, build recipe in
  `vendor/libreoffice-wasm/build/` (build.sh, Dockerfile, README,
  fonts-only-kandidu.patch; header comment of build.sh corrected to name the
  patch). `scripts/fetch-office-engine.mjs` → `scripts/unpack-office-engine.mjs`:
  no network; checks each part and each unpacked file by SHA-256, keeps
  matching files (closes the "trusts its stamp" nit), copies LICENSE.txt and
  NOTICE.txt next to the binaries; about 2 s cold, 0.2 s warm. Negative
  probes: a modified unpacked file is re-unpacked; a modified part fails with
  its SHA-256. CI: `actions/cache` steps for the engine removed (nothing to
  fetch). ADR 012 amended (accepted, self-built, plain Git). Transfer
  estimate gzip -6: 52.2 MB (wasm 40.4, data 11.6) vs 45 MB before.
- Checks: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — unit 403, e2e 150
  passed / 6 skipped (real engine). `scripts/compare-fidelity.mjs` on the
  new build: fixtures A–C same page counts and same first words per page as
  with the upstream engine (`review/fidelity.md` unchanged; the page images
  in `review/img/*-kandidu.png` regenerated, the C1 ones were near-empty
  1.4 KB files). Both portals: header-less reload then CV PDF in ~23 s,
  zero foreign requests. Not done: the owner's own CV template (only his
  PDFs exist here, not the DOCX).
- Engine ship (owner, chat 2026-12-02, verbatim): "Okay aber ich denke es
  passt gerade so. Du kannst den aktuellen Stand mit auto-merge freigeben
  wenn nichts mehr offen ist." Shipped with `pnpm ship --mode auto-merge`
  from `003-pdf-generation-engine`. Discussed, not decided (possible
  follow-up feature): hosting on Cloudflare Workers/Pages with a `_headers`
  file for COOP/COEP (no reload needed) is blocked by the 25 MiB per-asset
  limit unless the engine is served in parts; targeted background preload of
  the engine on the gate/package step. Still open: byte-level drift warning
  question (behavior stays); owner's own CV template not re-tested with the
  self-built engine (only fixtures A–C and the demo CV).
- **Engine ship result (2026-12-02):** PR
  <https://github.com/markusrt/kandidu/pull/12> merged after green CI;
  `main` at `2949294`; Pages run
  <https://github.com/markusrt/kandidu/actions/runs/46816733586> succeeded.
  Live check: Pages serves the 122.6 MB `soffice.wasm` (gzip transfer
  40.8 MB) and `soffice.data` (11.8 MB), LICENSE.txt and NOTICE.txt answer
  200; desktop Chromium: one reload, CV PDF in 5.5 s, zero foreign requests.
  Recorded on local branch `003-pdf-generation-done`.
- Owner feedback after the engine ship (chat 2026-12-02, verbatim): "Ja
  Vorlage geändert kann auf jede änderung Reagieren, Lebenslauf PDF
  funktioniert. Ein kleiner Fehler ist mir, nur bei GitHub, aufgefallen. Der
  war aber schon seit US1 drin. Der Ladebalken für PDF geht über 100%".
  Byte-level drift warning: decided, stays. Own CV template: confirmed.
- **Fix: PDF load progress over 100 % on GitHub Pages (bug within FR-006).**
  Cause: Emscripten counts decoded bytes of `soffice.data` but takes the
  total from `Content-Length`, which is the gzip size on Pages (41.4 MB /
  11.7 MB ≈ 354 %; owner saw 351 %). `public/office/worker.js` now uses
  `remote_package_size` from `soffice.data.js.metadata` as the total and
  caps at 100. Evidence: a scratch server that gzips with `Content-Length`
  like Pages; old worker max 354 %, new worker rises monotonically to 100 %.
  `KANDIDU_E2E_PORT=4191 pnpm verify`: exit 0 (unit tests pass; e2e 150 passed, 6 skipped).
- **Fix ship result (2026-12-02):** owner, chat, verbatim: "Ja, per
  auto-merge ausliefern". PR <https://github.com/markusrt/kandidu/pull/13>
  merged after green CI; `main` at `cc8c805`; Pages run
  <https://github.com/markusrt/kandidu/actions/runs/46824204087> succeeded.
  Live check (desktop Chromium, CV PDF on the setup page): visible load
  progress 2 → 22 → 62 → 87 → 100 %, monotonic, never above 100.
  Recorded on local branch `003-pdf-generation-fix-done`.
- **Exact next action (state after the merge):** Feature 003 is done and
  live on <https://markusrt.github.io/kandidu/> with the self-built engine.
  Record this PR's ship result as the first commit of the next branch from
  `main`. No further 003 work is planned. Node 24.21.0: put
  `~/.local/node/bin` first on `PATH`.

## 002-visual-design (done and shipped 2026-11-27)

- Branch: **`002-visual-design`** (local, from local `main` at `0a90efd`,
  which equals `origin/main` after the fetch of 2026-11-27). Not pushed.
- Spec: `specs/002-visual-design/` (spec, plan, research, data-model,
  contracts/design-tokens.md, quickstart, tasks). `.specify/feature.json`
  points to it. Spec language de-DE.
- **Delivery Mode: Spike (C1), then Light (C3)**. Reason: which direction
  fits ("Ruhig" or "Geführt") is open and decided by the owner from
  screenshots; afterwards the rollout extends a proven workflow without
  behavior change. Matches the owner's brief. tasks.md holds the spike only;
  US2, US3 and the C3 gate follow after the C1 decision.
- Owner decisions (chat 2026-11-27, recorded in spec `## Clarifications`):
  directions "Ruhig" and "Geführt"; goal "Ruhiger und Moderner"; "Ich würde
  hier gerne ein paar Vorschläge sehen bevor ich entscheide. Gerne mit
  Webfonts" → four rendered font/palette packages, owner answer "Paket D"
  (Atkinson Hyperlegible Next, palette Waldgrün); lead table as cards on
  narrow widths: "Ja nur per CSS".
- Assumption (not asked): the webfont is self-hosted (ADR 011, proposed),
  because Kandidu sends no foreign requests and the E2E network guard
  enforces it. To be confirmed at C1.
- Analyze (2026-11-27, by hand): every spike task cites FR/SC IDs. Coverage
  gaps by design (later Light phase): FR-011 and US3 (lead list cards), US2
  (all other screens), FR-014 only for the two spike screens. No
  constitution conflict; one new dependency covered by ADR 011.
- Environment: the orb ships Node 26; Node 24.21.0 was installed under
  `~/.local/node` and put first on `PATH` for all checks.
- Model routing: this session runs in Amp, not Claude Code; `pnpm
  models:check` reads Claude Code transcripts and does not apply. All tasks
  run in the main session; `design-critic` runs as an Amp subagent with the
  instructions of `.claude/agents/design-critic.md`.
- **C1 spike (US1) implemented and verified 2026-11-27 (GATE T011 approved, below).**
  T001–T010 ticked. Files: `src/ui/tokens.css` (all color literals),
  `src/ui/style.css` ("Ruhig", tokens only), `src/ui/direction-guided.css`
  (spike layer), `src/main.tsx` (font import, `?design=guided` switch),
  `src/ui/tokens.test.ts`, `e2e/design.spec.ts`,
  `scripts/capture-design.mjs`, `@fontsource/atkinson-hyperlegible-next`
  5.3.0 (exact). Build bundles only the latin 400/700 WOFF2/WOFF files from
  `/assets/` (12.1 + 12.7 KB WOFF2); no foreign URL in the CSS.
- Checks (Node 24.21.0, pnpm 10.34.7): `KANDIDU_E2E_PORT=4191 pnpm verify`
  exit 0 — lint, typecheck, architecture, unit 29 files / 371 tests, build,
  e2e 117 passed / 1 skipped (as on main). `e2e/design.spec.ts`: 8 passed
  (calm/guided × default/360 px × chromium/mobile; axe zero violations of
  any impact, scrollWidth ≤ innerWidth, focus outline ≥ 2 px and ≥ 3:1).
  Negative probes: a color literal in a non-token CSS file fails
  `tokens.test.ts`; `--focus: #f0d0c0` fails the focus check (ratio 1.36).
  An earlier run found an axe `scrollable-region-focusable` regression on
  `/#/platzhalter` (mobile) caused by a global `th { overflow-wrap: normal }`;
  fixed by scoping it to `.lead-table th`.
- SC-001/SC-002: `git diff main -- src/domain src/storage src/ui/i18n
  src/llm src/files e2e/c1-* e2e/c2-* e2e/c3-* e2e/fixtures.ts e2e/flows.ts`
  is empty.
- design-critic (Amp subagent, instructions of
  `.claude/agents/design-critic.md`): round 1 → 0 blocker, 4 should-fix
  (checklist pill jumping sides at 360 px, secondary vs disabled button
  look-alike, Geführt header misaligned with content, top space above
  "Links"), 5 nits; all should-fix and 3 nits fixed. Round 2 → 0 blocker,
  0 should-fix (SC-008 met). Gap above "Neues Projekt" fixed after round 2.
  Open nits on the gate page: dangling colon after checklist labels (text
  unchanged on purpose), footer rule wider than text (pre-existing on main),
  Geführt home differs from Ruhig only by the header.
- Gate page: `specs/002-visual-design/review/C1.md` with 18 screenshots in
  `review/img/` (before from `main` `0a90efd`, after both directions,
  desktop 1280 px and 360 px @2x, lead review cropped, PNG8).
- Preview: Amp orb service `kandidu-preview` (vite preview of the current
  build, port 4182, `__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS=.onamp.dev`),
  portal <https://t-03hb8ajt4bi1nwl4wvcn69zwf-p27112.onamp.dev/> answered
  200; reachable for the owner via Amp only while this orb runs. Restart
  locally: `pnpm build && pnpm preview --host 127.0.0.1 --port 4173`.
- Limits: forced-colors and reduced-motion rules only reviewed in CSS, not
  rendered; screenshots and e2e Chromium only; other screens (US2) and lead
  list cards (US3) untouched beyond shared styles.
- **C1 decision (owner, chat 2026-11-27, verbatim):** "1. Go für "Geführt"
  aber bitte passe die Farben für die Status-Chips (z.B. "offen",
  "erledigt") ensprechend dem neuen Farbdesign an. Das scheinen mir gerade
  keine komplementären Farben zu sein. 2. Ja 3. Ja wenn das mit Github Pages
  auch geht." No feedback file. GATE T011 ticked. Go/no-go result: **Go,
  direction "Geführt"**, continue as **Light**.
- Feedback triage: (1) direction → FR-004 (T012); chip colors → new FR-015
  via spec Clarifications (T013, T021); (2) Light → tasks Phases 4–7, gate
  T025; (3) ADR 011 accepted after a GitHub Pages check: `pnpm exec vite
  build --base /kandidu/` (CI command) emits `url(/kandidu/assets/…woff2)`;
  served from `/kandidu/` with the built CSP, both WOFF2 files load with 200
  and `document.fonts` reports Atkinson Hyperlegible Next 400 and 700 loaded.
- Analyze (by hand, 2026-11-27): every new task cites FR/SC IDs; FR-001–FR-015
  and SC-001–SC-008 are covered (FR-007/SC-001/SC-002 at the gate T025);
  no constitution conflict. SC-009 met at C1.
- Light phase session (Amp thread T-01a21bc5-615f-7052-bc09-4f8eb706d6fb,
  2026-11-27): the branch's three commits were copied object by object from
  the planning thread (same SHAs). Node 24.21.0 in `~/.local/node/bin`
  (checksum verified), first on `PATH`. Playwright Chromium installed with
  `pnpm exec playwright install chromium`.
- **Phase 4 (T012–T014) done, plus T015.** "Geführt" is the default style in
  `src/ui/style.css`; `direction-guided.css` and the `?design=` switch are
  gone; `e2e/design.spec.ts` and `scripts/capture-design.mjs` cover the one
  direction. Status chips (FR-015) use `--status-open*`/`--status-done*`,
  variant "Moos" (open #5a5f1c on #eff0dc 5.88:1, done #2a6a4c on #e5f0ea
  5.51:1, 1 px inset rings); pairs in `tokens.test.ts`. Alternatives "Erde"
  and "Salbei" go on the C3 gate page. T015 (every main screen in
  `e2e/design.spec.ts`) landed here because it caught a T012 regression: the
  lead table on the Leads step overflowed by 96 px at 1280 px (table width
  100% plus the step-column margin); fixed with `width: calc(100% - 15rem)`.
- design-critic Phase 4 (home, lead review, Leads step): round 1 → 0 blocker,
  2 should-fix (no rule above "Stelle"; doubled gaps in `.field-grid`), 2 nits
  (success message close to h1; footer narrower than stepper pages), all
  fixed. Round 2 → 1 should-fix (gap above "Stelle" 24+24 px), 1 nit
  (uneven section ends), both fixed. Round 3 → 0 blocker, 0 should-fix
  (SC-008 met). Open nits: inner padding of the "Motivationsteil"
  `.field-group` (to US2 T018); Leads step content not in a card (US2/US3);
  open vs done chips differ only by hue and word (outline variant for the
  owner); C1 nits (colon after checklist labels, footer rule wider than text).
- Checks Phase 4: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — unit 29 files /
  373 tests, e2e 117 passed / 1 skipped (design spec: 8, home + lead review
  and every main screen, default width and 360 px, chromium and mobile).
  SC-001/SC-002 diff against `main` (domain, storage, i18n, llm, files,
  existing e2e files) empty.
- Preview: Amp orb service `kandidu-preview` (port 4182), portal
  <https://t-03hb8nlytmwblc3uq27hhvcor-p27647.onamp.dev/> answered 200;
  reachable via Amp only while this orb runs.
- **US2 (T016–T019) done.** `scripts/capture-design.mjs` seeds profile, CV
  PDF, a released lead and a second project with a pending answer, and
  captures all 18 screens (desktop 1280 px, 360 px @2x). Before shots from a
  `main` worktree (`/tmp/main-wt`, `0a90efd`) served as orb service
  `kandidu-main` on port 4183. Changes in `style.css`: file picker button
  styled as a secondary button; card and field-group children lose their
  outer margins; legend sections followed by other content close with a
  rule; `.inline-form` drops its rule when it opens a card or follows its
  heading; the 30rem full-width `.actions` button rule is removed (natural
  widths); tag input spacing; Platzhalter table: whole words on desktop and
  one card per placeholder at ≤ 47.99rem. Markup: `PlaceholderHelp.tsx`
  gets class `placeholder-table` and `data-label` on its three td cells with
  the existing catalog column names (no new text, roles unchanged); CSS alone
  could not label the cards, and a scrolling wrapper fails axe
  `scrollable-region-focusable`.
- design-critic US2, two screen groups: setup + info pages round 1 → 0
  blocker, 2 should-fix (Platzhalter table unreadable at 360 px, already so on
  `main`; card bottom spacing) + 1 borderline (tag spacing), all fixed; round 2
  → 0/0. Project + lead steps round 1 → 0 blocker, 3 should-fix (nested
  sections lost their closing edge on "Lead prüfen" and "Verlauf"; stray
  `.inline-form` rules; inconsistent full-width buttons at 360 px), all fixed;
  round 2 → 0/0 (SC-008 met). Open nits: h1 inside a card on "Nicht
  gefunden"; home project rows unequal; Lebenslauf code chips indented at
  360 px; hint-to-textarea gap in "Bewerbungsprozess"/"Recherche"; card labels
  from `::before` may be read twice (same as the lead table on `main`).
- **US3 (T020–T022) done.** `e2e/design.spec.ts` checks the lead list with
  three leads at default width and 360 px: table, six column headers (names
  unchanged), 4 rows, 18 cells, axe zero, no horizontal scroll, focus; on
  desktop no column header or button word spans two lines (probe: injected
  `overflow-wrap: anywhere` makes the detector report the split words). At
  ≤ 30rem each lead is a card: company as title, values under their
  `data-label`, "Löschen" in a footer row, the delete question as its own
  card. Markup: the status text in `LeadList.tsx` is wrapped in
  `<span class="status-chip">` (neutral chip, tokens `--status-neutral*`,
  pair in `tokens.test.ts`; forced-colors border like `.badge`).
- design-critic US3 round 1 → 0 blocker, 0 should-fix (SC-008 met), 5 nits;
  fixed: neutral chip tokens and `--text-sm`, forced-colors border, spacing
  in the delete question card. Open nits for the gate page: at 360 px the
  labels "Unternehmen" and "Aktionen" are no longer shown (company is the
  title, button in the footer; thead still read); chip rings (≈ 1.2–1.7:1)
  are decorative, the word carries the state; columns shift slightly when the
  delete question opens on desktop.
- **Polish (T023–T024) done.** `e2e/design.spec.ts` renders the edge cases on
  home and "Lead prüfen": forced colors (field borders, chip borders and
  focus outlines visible), reduced motion (no element with an animation or a
  non-zero transition; the app has none today, so this guards regressions),
  640 px window as 200 % zoom plus WCAG 1.4.12 text spacing (no horizontal
  scroll, no clipped button/label/heading/chip), webfont files blocked
  (`document.fonts.check` false, system font, axe/width/focus still pass).
  quickstart, README (capture command, tokens) and the token contract
  updated. `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — unit 374, e2e 129
  passed / 1 skipped.
- **C3 GATE T025 (Light, US1–US3) prepared 2026-11-27; awaiting the owner.**
  Not ticked.
  - Local review (`speckit-reviewer` instructions as Amp subagent, diff
    `main...b2f4b9c`): 0 blocker, 4 should-fix. Fixed: (1) card labels from
    `td::before` were part of the cells' accessible names (Platzhalter new,
    lead table already on `main`) → `content: attr(data-label) / ""` on both;
    aria snapshot at 360 px now shows the cell names of `main` (e.g. `cell
    "Dein Vorname"`); (4) the webfont check now waits for
    `document.fonts.ready`. Nits fixed: forced-colors check also on the lead
    list, `label` dropped from the clipping check, the always-true
    `system-ui` assertion removed. The extended lead-list edge check found a
    US3 regression: the `nowrap` status chip made the table 672 px wide in a
    640 px window with WCAG 1.4.12 spacing (`main`: 640); the chip now wraps
    below 48rem. Open as owner decisions on the gate page: (2) compact
    stepper hides the other steps' visible names on phones (WCAG 2.5.3 for
    speech input; owner's C1 choice); (3) FR-008 "Zustandsmarken ≥ 3:1" vs
    decorative chip rings (word carries the state at ≥ 4.5:1) — spec text
    unchanged until the owner decides. Nits not fixed: `tokens.test.ts`
    ignores named colors and subfolders; reduced-motion check guards only
    future animations.
  - Gate checks: `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — lint,
    typecheck, architecture, unit 29 files / 374 tests, build, e2e 129 passed
    / 1 skipped (as on main plus the design spec).
  - `pnpm models:check`: not applicable (Amp thread, no Claude Code
    transcripts); all tasks ran in the main session, critics and reviewer as
    Amp subagents.
  - SC-001/SC-002: `git diff main -- src/domain src/storage src/ui/i18n
    src/llm src/files e2e/c1-* e2e/c2-* e2e/c3-* e2e/fixtures.ts
    e2e/flows.ts` empty. Markup changes (no text, roles unchanged):
    `PlaceholderHelp.tsx` (class, `data-label`), `LeadList.tsx` (status
    `span`).
  - Gate page `specs/002-visual-design/review/C3.md`: chip variants A/B/C and
    before/after of 20 views, desktop 1280 px and 360 px (1x), PNG8, cropped
    at 2200/2400 px, in `review/img/c3/` (before from `main` `0a90efd`). The
    page exceeds 30 lines only by the screen table the owner asked for.
  - Preview: orb service `kandidu-preview` (build of the gate commit's
    code), portal <https://t-03hb8nlytmwblc3uq27hhvcor-p27647.onamp.dev/>
    answered 200 with title "Kandidu"; reachable via Amp only while this
    orb runs. `kandidu-main` (port 4183, `/tmp/main-wt`) serves `main` for
    before shots. Restart: `pnpm build && pnpm preview --host 127.0.0.1
    --port 4173 --strictPort`.
  - Branch `002-visual-design` local only, not pushed; ship mode for this
    feature not yet recorded (asked on the gate page).
- **C3 decision (owner, chat 2026-11-27, verbatim):** "1. Ok mit auto-merge
  2. A 3. Empfehlung folgen 4. Okay". No feedback file. Mapping to the
  gate page's questions: (1) C3 accepted, ship mode **auto-merge**; (2)
  status chip variant A "Moos" (as implemented); (3) FR-008 reworded to
  non-text state marks (spec edit, Clarifications); (4) "Okay" to the
  recommendation "Namen am Handy wieder zeigen" (agent's reading of a terse
  answer, stated to the owner) → new task T026.
- Feedback triage: (1) → GATE T025 ticked, ship per ADR 007; (2) → FR-015
  done, no change; (3) → spec FR-008 + Clarifications session "C3 gate";
  (4) → spec Clarifications + FR-006/FR-010 scope, task T026 (show every
  step name on narrow screens, wrapped).
- **T026 done:** at ≤ 47.99rem the stepper is a wrapped row and every step
  shows its name (the visually hidden names are gone). New e2e check: at
  360 px every project and lead step link shows its name with a real width;
  it fails on the old CSS ("Anschreiben visible width" 1 px) and passes
  now. Spec: Clarifications session "C3 gate", FR-008 (non-text state marks
  ≥ 3:1, chip rings decorative), FR-010 (stepper names visible).
- Rebased onto `origin/main` `08daa7e` (issue #4 fix, CI Node 24 actions)
  without conflicts; `KANDIDU_E2E_PORT=4191 pnpm verify` exit 0 — unit 29
  files / 376 tests, e2e 131 passed / 1 skipped. SC-001/SC-002 diff against
  `origin/main` empty. Shipped with `pnpm ship --mode auto-merge` (PR,
  green CI, rebase merge, Pages deploy); the PR number and run follow in the
  first commit of the next branch.
- **Ship result (2026-11-27):** CI on PR #7 first failed in the new T026
  check (it counted the lead stepper's links before the navigation rendered,
  0 instead of 5); fixed with a waiting assertion in `6c1d059` (20 local
  repetitions green). Second CI run green; PR #7 merged by rebase as
  `74182df`; Pages run 45965871524 deployed to
  https://markusrt.github.io/kandidu/. The live CSS contains the status chip
  tokens, the placeholder cards and the status chip; the live home renders
  the green header and the "Moos" chips. Remote branch deleted by the merge.
  002-visual-design is done.
- Wrap-up (2026-11-27, owner request "aktualisiere noch den Status und
  stoppe die Vorschau"): orb services `kandidu-preview` and `kandidu-main`
  stopped, the portal URLs above no longer answer; the `main` worktree
  `/tmp/main-wt` removed. Local `main` fast-forwarded to `origin/main`
  `74182df`; local branch `002-visual-design` deleted (merged). The live site
  https://markusrt.github.io/kandidu/ is the review URL from now on.
- Open follow-ups (not scheduled, owner decides): design nits from
  `specs/002-visual-design/review/C3.md` (footer rule wider than text, "Nicht
  gefunden" inside a card, home project rows, Lebenslauf code chips at
  360 px, hint gap in "Bewerbungsprozess", Leads step without a card on
  desktop, column shift when the delete question opens); test nits
  (`tokens.test.ts` ignores named colors and subfolders).
- **Exact next action:** this ship record is on branch
  `002-visual-design-ship` (from `origin/main` `74182df`), pushed as its own
  PR at the owner's request (2026-11-27, "Mache bitte einen PR, der den
  Status aktualisiert"); it reaches `main` once that PR is merged. Wait for the owner's next feature. Node
  24.21.0: put `~/.local/node/bin` first on `PATH`.

## Checkpoint and authorization

- Updated: 2026-10-19.
- Product: **Kandidu** (Bewerbungs-Assistent), repository `markusrt/kandidu`.
- Branch: **`main`** (local, ahead of `origin/main` at `b1f4523`, not
  pushed). The C3 ship record `f3da0fb` was fast-forwarded from the local
  branch `001-bewerbungs-mvp-c3-ship` (deleted) onto `main` on 2026-10-19 at
  the owner's request; the delivery-modes amendment followed as one commit on
  `main`, also at the owner's explicit instruction. Spec Kit finds the
  feature through `.specify/feature.json`, not the branch name. The C2 and C3
  branches were deleted locally and on GitHub by their merges.
- Process change 2026-10-19 (owner decision): constitution v2.2.0 adds
  "Delivery modes" (Full C1–C3, Light one C3 gate, Spike one C1 gate; the
  agent chooses in `/speckit-plan`), [ADR 010](adr/010-delivery-modes.md);
  the tasks override, AGENTS.md, BOOTSTRAP-PROMPT.md and ADR 003 follow it;
  README has prompt templates for later features. Applied by hand from
  mvp-starter (same text, its ADR 008), not through `/speckit-constitution`.
  The MVP feature 001-bewerbungs-mvp is unaffected (it ran as Full).
- Process change 2026-10-19 (owner request, from the kandidu retro in
  mvp-starter): AGENTS.md now has "Working rules", "Context budget" (fresh
  session per gate and after planning; about 250k restart at a story
  boundary; targeted reads), and "Project working rules" (the owner rules,
  formerly "Owner working rules"), plus rules for the planning commit, FR IDs
  on tasks, analyze after feedback, chat in German after subagent reports,
  resume after interruptions, STATUS claims checked against git, the
  post-merge next action, and where the ship record goes. Handoff steps 6–8:
  the human gate page `specs/NNN-*/review/C<n>.md` and the feedback file
  `specs/NNN-*/feedback/C<n>.md`, from `docs/templates/`. The tasks override
  names the gate page in the GATE task. README: "At a gate and while the agent
  works". Template code fixes (E2E port, e2e build, models:check path) were
  not ported; kandidu already has `KANDIDU_E2E_PORT`.
- Bug fix 2026-11-27, issue #4 (some LLMs escape characters such as `:` in
  links, so `JSON.parse` failed): local branch `fix-4-json-escaping`. The
  prompt (`de.ts`) now asks for only the escapes JSON requires, and
  `repairVariants` in `src/llm/extract.ts` also tries a variant without
  invalid backslash escapes inside strings (FR-018/FR-019, research R5). New
  fixture `valid-invalid-escapes.txt`; without the repair it fails. `pnpm
  verify` passed on Node 24.21.0 (354 unit, 109 e2e). Owner authorized push,
  PR, and auto-merge after green CI on 2026-11-27 ("Ja"); shipped with
  `pnpm ship --mode auto-merge`, so once merged the fix is live on GitHub
  Pages. Next work starts on a new branch from the updated `main`.
  Ship result: PR #5 merged by rebase as `cd7e0e2` after green CI; issue #4
  closed; Pages run 45959095932 deployed to https://markusrt.github.io/kandidu/
  and the live bundle contains the new prompt rule. The remote branch was
  already deleted by the merge.
- CI maintenance 2026-11-27 (owner request after the issue #4 ship, which
  showed GitHub's Node 20 deprecation warning): `ci.yml` pins
  actions/checkout v7.0.1, pnpm/action-setup v6.1.1, actions/setup-node
  v7.1.0, and actions/upload-artifact v7.0.2, all `runs.using: node24`. Release
  notes checked: no breaking change applies (cache stays explicit `cache:
  pnpm`; pnpm comes from `packageManager`). The Pages actions were already
  current. Shipped together with the issue #4 ship record on branch
  `ci-node24-actions` via `pnpm ship --mode auto-merge`; the PR's CI run is
  the proof. Next work starts on a new branch from the updated `main`.
- Footer version 2026-11-27 (owner request): local branch `footer-version`.
  The footer shows "Version 1.0.<yyMM>.<ddHH>", the date-based scheme of
  markusrt/NRZMyk (`VersionPrefix` there): UTC build time, each part a
  number, so leading zeros drop (5 Nov 2025 07:00 UTC -> `1.0.2511.507`).
  `vite.config.ts` computes it into `__APP_VERSION__`; text in `de.ts`
  (`common.version`). Kept clear of `style.css` because the parallel
  `002-visual-design` branch restyles it. New e2e check in
  `c1-lead-journey.spec.ts`. Not pushed; shipping needs the owner's go.
- Active feature: `specs/001-bewerbungs-mvp/` (spec, plan, research, data-model,
  contracts, quickstart, tasks). Spec language de-DE, UI default locale de-DE.
- Checkpoint: **C1 – Risky core: accepted by the owner on 2026-10-18** ("Okay ich
  gebe C1 frei mit auto-merge") and **shipped** (see "C1 ship result"). GATE task
  T038 done. **C2 – Useful and recoverable: approved by the owner on
  2026-10-19 with follow-ups** (`specs/001-bewerbungs-mvp/feedback/C2.md`;
  on `main` as `16b34bb`) and **shipped** (see "C2 ship result"). GATE task
  T057 done. **C3 – Agreed acceptance: accepted by the owner on 2026-10-19**
  ("C3 ist abgenommen mit auto-merge"), GATE T070 done: C3 Phase A (R1–R4),
  US6, US7, Polish T066–T069, and **shipped** (see "C3 ship result"). The
  MVP feature 001-bewerbungs-mvp is complete; all tasks are ticked.
- Approval state: C1 approved without change requests. C2 approved with
  follow-ups R1–R6 (R1–R4 built in C3, R5–R6 in the spec backlog). **C3
  accepted without change requests.** There is no `feedback/C3.md`; the
  decision was given in the chat of 2026-10-19. The owner did not object to
  the review-page proposal on the entered link (question 4), so it stays as
  built. Owner review page: `specs/001-bewerbungs-mvp/review/C3.md`.
- Ship mode: **`auto-merge`** (owner decision 2026-10-18, confirmed in the C2
  feedback). This authorizes push, PR, merge after green CI, and the GitHub
  Pages deployment for this product, after each approved gate. C3 work stays
  local until the C3 gate is approved.
- Owner instructions (2026-10-18, still valid): `.gitattributes` with
  `*.sh text eol=lf`; Spec Kit init committed separately (`54fa373 chore:
  initialize Spec Kit` after the rebase merge).
- Owner instructions (2026-10-19): local C2 branch; record the C1 ship result;
  working rules in AGENTS.md "Owner working rules" (edit files with the edit
  tool; commit after each finished user story); add the gaps FR-012 (edit links
  in the UI) and FR-028 (delete the CV PDF) as tasks and list FR IDs on the open
  tasks; CV download: empty optional placeholders only give a notice, the
  "download anyway" confirmation is only for empty required placeholders
  (answers question 1 below); then `/speckit-implement` up to the C2 gate.
- Owner instructions (2026-10-19, later): stop working across stories; one
  story after another, each finished, green and committed; delegate only tasks
  of the current story and do not touch files their checks use meanwhile.
  US2 plus the started US3/US5 work go into one commit, then hand over.
- Owner instructions (2026-10-19, C2 gate): commit the feedback file
  unchanged; record the approval and tick T057; ship with `auto-merge`
  (dry run first, check that a new PR is created, check the live URL); then a
  new local branch for C3; fold R1–R4 into spec and tasks for C3 via
  `/speckit-clarify` (questions batched with recommendations, including the
  migration of stored data and the backup format), R5–R6 into a backlog
  section of the spec; record feedback ID → FR/task here; then
  `/speckit-implement` up to the C3 gate T070, one story at a time. Merge the
  delegated tasks of all C3 sessions here by hand (`pnpm models:check` sees
  only the current session). At the C3 gate also write the review steps to
  `specs/001-bewerbungs-mvp/review/C3.md` (German, ≤ 30 lines).

## C3 scope: C2 follow-ups (feedback ID → FR / task)

Source: `specs/001-bewerbungs-mvp/feedback/C2.md`. Clarified with the owner on
2026-10-19 via `/speckit-clarify` (4 questions, all answered with the
recommended option; spec `## Clarifications` Session 2026-10-19). State per
slice below; nothing of C3 is human-accepted.

### C3 progress (evidence per slice)

- **Slice A, storage v2 (T074, T075): implemented and verified.**
  `SCHEMA_VERSION = 2`; upgrade step in `openKandiduDb` (meta version +
  revision only, no record rewrite; a failed step aborts the version-change
  transaction, unhandled `done` rejection silenced); a broadcast after an
  upgrade so an old-version tab shows its reload banner; IndexedDB
  `VersionError` (database from a newer Kandidu) now maps to
  `unsupported-version` instead of `read-failed`. Backup import already
  accepted every data version ≤ current; now proven with the synthetic v1
  fixture `src/storage/fixtures/backup-v1.json`. Tests: `indexeddb.test.ts`
  new "migration 1 → 2" (9 tests: unchanged v1 data, new fields afterwards,
  empty v1 database, damaged v1 record not rewritten, failed upgrade leaves
  version 1, broadcast after upgrade only, newer database refused),
  `schema.test.ts` (v2 field limits), `backup.test.ts` "backup versions" (4
  tests). `KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0 (Biome 118 files,
  dependency-cruiser 111 modules / 389 dependencies, Vitest 26 files / 259
  tests, Playwright 59 passed, 1 skipped). Browser proof of a seeded v1
  database follows in T080.
- **Slice B, "Stelle" (T076, T077): implemented and verified.** Domain:
  `setProjectPosition` (`position-too-long`), `reviseLead(lead, draft,
  { salutationOverride, letterPosition }, now)`, `letterPosition(lead,
  project)` used by `buildCoverLetterData(profile, project, lead, …)`; blank
  values fall through. UI: card "Stelle im Anschreiben (optional)" on the
  links step (unsaved guard), field "Stelle im Anschreiben ({Stelle})" in the
  lead review with the inherited value in its description, help text for
  `{Stelle}`. Tests: `project.test.ts`, `lead.test.ts`, `letterData.test.ts`
  (all fallbacks, blanks, 200/201 chars, locked after release); e2e
  `C3 feedback: Stelle from the project, overridden per lead (R4)` (both
  DOCX, reload). `KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0 (Vitest 263
  tests, Playwright 61 passed, 1 skipped). Observation: lead pages have no
  link back to their project's steps (only "Start"); the e2e navigates by URL.
  Candidate for US7 (overview/management), not changed here.
- **Slice C, prompt and response (T078): implemented and verified.** Prompt
  rules for `sourceUrl` (entered link unchanged), `originalPostingUrl` (only
  when certain; prefer its details such as pay), researched address and
  website (no invented address) and `sources` (≤ 20, incl. the address page).
  Schema: two optional fields, so older answers stay valid. Parser: sources
  never reject an entry (bare URL accepted, duplicates once, non-http or
  missing URL → `url-dropped`, > 20 → `sources-truncated`, not a list →
  `sources-invalid`, titles cut to 200). `createLeadsFromDrafts` takes the
  project links and fills a missing `sourceUrl` when there is exactly one.
  `validateLeadDraft` now requires http(s) for every link field (before:
  length only), so the generic review error also names the links until T079
  adds field errors. Tests: 2 new corpus files (20 in total), `parse.test.ts`
  (+3), `schema.test.ts` (+1), `prompt.test.ts` (+2, incl. project Stelle not
  in the prompt), `lead.test.ts` (+4). `KANDIDU_E2E_PORT=4174 pnpm verify`:
  exit 0 (Vitest 275 tests, Playwright 61 passed, 1 skipped).
- **Slice D, links block (T079 main session, T080 delegated): implemented
  and verified.** `src/ui/lead/LeadLinks.tsx` as the first group of the
  review form: entered link, original posting, portal, company website
  (moved out of their old groups) and an editable sources list (title + URL,
  add/remove, ≤ 20; focus goes to the new URL field, after removal to "Quelle
  hinzufügen"); every valid link also as "Öffnen" (`target="_blank"`,
  `rel="noopener noreferrer"`, name "Öffnen: Feldname (neuer Tab)"); notice to
  check LLM-found links and data; after release a read-only list of links.
  Field errors come from the new pure `leadLinkIssues(draft)` (also used by
  `validateLeadDraft`) after a save attempt, with `aria-invalid` and
  `aria-describedby`. `reviseLead` now also replaces `originalPostingUrl` and
  `sources`. Tests: `lead.test.ts` (+2), `leadForm.test.ts` (+2); e2e
  `C3 a11y: the links block …, also with errors`, `C3 mobile: the links
  block fits 360 px with a long URL`, and 6 delegated `C3 feedback: …` tests
  (prompt rules, block contents and open links, edit/add/remove + reload,
  invalid link not saved, released lead read-only, seeded v1 database
  upgraded to v2). Delegated T080 reviewed: the v1 seed in an init script is
  ordered by the IndexedDB connection queue (seed opens first; the app's
  upgrade waits for the seed connection to close), confirmed with
  `--repeat-each 5` (10 passed). `KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0
  (dependency-cruiser 112 modules / 399 dependencies, Vitest 279 tests,
  Playwright 77 passed, 1 skipped). **C3 Phase A (R1–R4) complete.**
- **US6, lifecycle and comments (T058, T059 main session; T060, T061
  delegated): implemented and verified.** Domain (`lifecycle.ts`):
  `allowedTransitions` exactly per data-model.md, `applyTransition` (dated
  entries `YYYY-MM-DD`; interview `YYYY-MM-DDTHH:mm`, onsite place or online
  http(s) link), `undoableEntry`/`undoLast` (also from terminal states; the
  initial review never; undoing "ready" = "Zurück in den Review" without the
  cover letter PDF), `nextInterview` (for the US7 overview). `lead.ts`:
  `addComment`/`editComment`/`deleteComment` (1–2 000 chars, valid date; new
  codes `comment-invalid`, `comment-not-found`). UI: lead step "Verlauf"
  (`…/verlauf`, `HistoryView.tsx`) with current state and next interview,
  only the allowed transitions, interview form, undo with confirmation
  (focus to the history heading), chronological history with undone entries
  struck through plus text, comment CRUD with inline confirmation and focus
  return. Delegated work reviewed in the main session; no changes needed.
  Tests: `lifecycle.test.ts` (+30: every allowed and 8 forbidden
  transitions, validation, undo cases, next interview), `lead.test.ts` (+2
  comments); e2e `c3-lifecycle.spec.ts` (7 tests: main path, undo incl.
  cover letter PDF, withdrawn, forbidden not offered, comments, invalid
  online link, 360 px), `…/verlauf` added to the axe and 360 px loops.
  `KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0 (Biome 122 files,
  dependency-cruiser 113 modules / 410 dependencies, Vitest 309 tests,
  Playwright 91 passed, 1 skipped).
- **US7, overview, management and deletion (T062–T064 main session, T065
  delegated): implemented and verified.** T062: the cascades existed since
  C1; now proven in `indexeddb.test.ts` (+3: lead delete removes only its
  record and cover letter file, project delete removes responses, leads and
  files but keeps profile/CV, a failing second delete inside the transaction
  leaves everything as before). T063: pure `src/domain/overview.ts`
  (`statusCounts`, `nextDate`, `queryLeads` filter + sort by last activity or
  next interview; 5 tests); Home shows per project the counts per status, the
  next interview and "Antwort ausstehend"; the lead list has a status filter,
  two sort orders, columns "Nächster Termin" and "Letzte Aktivität", and turns
  into one card per lead below 30 rem; lead pages link back to their
  project's lead list (the observation from slice B). T064: delete lead (lead
  list) and project (Home) with confirmations naming what is removed and what
  stays; focus goes to "Abbrechen" when a confirmation opens, back to the
  opening button after cancelling, and to the list heading after deleting;
  the same focus handling for evidence delete and own template removal
  (closes part of the C2 review item "focus falls to body"). A stable
  `focusOnMount` ref callback avoids refocusing on every re-render. The
  delegated T065 found a real defect (cancel did not return focus on Home and
  the lead list: the focus call ran before the re-render); fixed in the main
  session with an effect after the render, then all 12 runs passed. e2e
  `c3-manage.spec.ts` (6 tests: counts/filter/sort, lead delete + IndexedDB
  check, project delete + IndexedDB check, back link, focus after evidence and
  template deletion, 360 px). `KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0
  (Biome 126 files, dependency-cruiser 116 modules / 426 dependencies, Vitest
  27 files / 317 tests, Playwright 103 passed, 1 skipped).
- **T066 accessibility pass (main session): implemented and verified.**
  Closes the C2 review item "focus falls to `<body>`" everywhere it applied:
  removing a tag (→ tag input), a link (→ link input), a package item (→ "PDF
  auswählen"), a package (→ "Weiteres Paket-PDF"), cancelling the backup
  import (→ file picker; `FileField` got an `inputRef`), and every inline
  confirmation that replaces its button (undo and comment delete in
  Verlauf, which the delegated T060 had missed; "Zurück in den Review";
  CV delete; both reset dialogs): focus moves to "Abbrechen" on open and
  back to the opener on cancel, via the new `useReturnFocus` hook and the
  stable `focusOnMount` ref in `src/ui/focus.ts`. New e2e `C3 keyboard:
  Verlauf, comments and every removal keep the focus` (status change,
  comment and undo by keyboard with announcements, then each removal and
  cancel above, axe scan). `KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0
  (dependency-cruiser 116 modules / 432 dependencies, Vitest 317 tests,
  Playwright 105 passed, 1 skipped).
- **T067 localization pass (delegated, reviewed): implemented and
  verified.** Audit: no user-facing text outside `src/ui/i18n/`; domain,
  storage, files and llm only use typed codes. Numbers in catalog texts now
  go through `Intl.NumberFormat("de-DE")` (`plural`, small byte sizes, step
  counter, status counts, partial import, lead count, JSON position, name
  hint). New guard `src/ui/i18n/catalog-usage.test.ts` (fails on JSX text
  or literal `aria-label`/`placeholder`/`title`/`alt` with letters in any
  component; self-check included). New e2e `C3 l10n: views tolerate 40 %
  longer text at 360 px` (13 views with widened letter and word spacing): no
  overflow, no CSS change needed. `KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0
  (Biome 128 files, dependency-cruiser 117 modules / 433 dependencies,
  Vitest 28 files / 352 tests, Playwright 107 passed, 1 skipped).

| Feedback | Timing | Spec | Tasks |
| --- | --- | --- | --- |
| R1 links on top of "Lead prüfen", clickable and editable | next checkpoint (C3) | FR-050 (FR-022, FR-029), US1 scenario 14 | T079, T080 |
| R2 prompt finds the original advertisement; all links stored | C3 | FR-051, FR-013, US1 scenarios 15–16; contracts/llm-response.md | T078, T080 |
| R3 prompt researches address and website | C3 | FR-052, FR-013, US1 scenario 15 | T078, T080 |
| R4 `{Stelle}` on project level (open question answered: default per project, overridable per lead) | C3 | FR-049 (FR-006, FR-022), US1 scenario 17; contracts/placeholders.md | T076, T077 |
| Migration of stored data (owner question, from R1/R2/R4) | C3 | FR-053, US1 scenario 18; data-model.md "Migrations" | T074 |
| Backup format (owner question) | C3 | FR-054, US1 scenario 18; contracts/backup-format.md | T075 |
| R5 cover letter template per project | later | spec "Backlog" | none |
| R6 date in the PDF stays fixed (spike) | later | spec "Backlog" | none |

Assumption (no question, low impact): R3's researched address and website use
the existing editable fields; the links block tells the person to check
LLM-found data before sending (FR-050, FR-052). The project "Stelle" is not
put into the prompt (FR-014 unchanged).

### C3 local review (speckit-reviewer, opus, fresh context)

Verdict before fixes: **not ready, 0 blockers, 4 should-fix, 6 nits**. Fixed in
"fix: address the C3 review findings", then the full `pnpm verify` was rerun
(exit 0, Vitest 28 files / 352 tests, Playwright 109 passed, 1 skipped).

1. **S1** focus fell to `<body>` after a status change in Verlauf, a release
   and a confirmed "Zurück in den Review" (reproduced in a browser). Now
   "Aktueller Stand" or the step's `<h1>`; the C3 keyboard e2e asserts it.
2. **S2** "Ungespeicherte Änderungen" stayed after saving a lead with added or
   removed sources (reproduced). Dirty state compares the normalized content
   (`formSignature`); the e2e checks the hint is gone after saving.
3. **S3** spec edge case vs code for a wrong `sourceUrl`: implemented the
   spec (one project link → it is the entered link) and keep the LLM's other
   link as a source, so no link is lost. **Owner-visible choice**, see
   question 4.
4. **S4** new link fields from storage/backups are now required to be
   http(s) (`originalPostingUrl`, `sources`, interview link); the C1/C2 link
   fields stay length-only so existing data cannot fail to load; the
   interview link renders only if http(s).

Nits fixed: focus after removing the 20th source; no "next interview" for
finished leads; confirmations announced (`role="alert"`); `importedLeadIds`
of deleted leads documented as intended (FR-021 guard). Nits accepted: the
l10n guard is a heuristic (it misses `aria-label={"…"}` and text with
parentheses); STATUS wording fixed below.

### C3 model routing (merged by hand across sessions)

`pnpm models:check` only sees the current session's transcripts, so every C3
session appends its table and delegated task IDs here. C3 so far ran in one
session.

Session 1 (`c8201844…`, 2026-10-19: C2 ship, C3 planning, all of C3, gate).
Routing probe before the first task (`pnpm models:check --require-agent`:
exit 0). At the gate `pnpm models:check`: exit 0, "Routing OK".

| Agent | Models (responses) | Expected | Work |
| --- | --- | --- | --- |
| main session | claude-opus-5-5 (929) | opus | everything not listed below |
| speckit-implementer `afdb02…` | claude-sonnet-5-5 (2) | sonnet | routing probe |
| speckit-implementer `a8b2a5…` | claude-sonnet-5-5 (17) | sonnet | T080 |
| speckit-implementer `a65cde…` | claude-sonnet-5-5 (48) | sonnet | T060, T061 |
| speckit-implementer `a72844…` | claude-sonnet-5-5 (36) | sonnet | T065 |
| speckit-implementer `a66e5b…` | claude-sonnet-5-5 (58) | sonnet | T067 |
| speckit-reviewer `ac2c89…` | claude-opus-5-5 (92) | opus | C3 gate review |

Delegated `[ROUTINE]` tasks in C3 (all sessions): **T060, T061, T065, T067,
T080**. All reviewed in the main session; corrections there: T065's test
exposed a focus defect in main-session code (fixed); T060 missed focus on
undo/comment-delete confirmations (fixed in T066).

## C3 ship result (2026-10-19)

- `pnpm ship --mode auto-merge --dry-run` first: no open PR for branch
  `001-bewerbungs-mvp-c3`, so it planned `gh pr create` (title and body
  file passed, body written from this file).
- PR [#3](https://github.com/markusrt/kandidu/pull/3) "feat: deliver C3 –
  lifecycle, overview and C2 follow-ups". PR check run
  [39235612783](https://github.com/markusrt/kandidu/actions/runs/39235612783):
  `verify` **pass** (2m55s; `pages-check` and `deploy` skipped on PRs by
  design). **Merged** 2026-10-19 10:14:19 UTC (rebase, branch deleted;
  `main` head `b1f4523`). Green on the first attempt, no CI fix needed.
- `main` run: [39236008495](https://github.com/markusrt/kandidu/actions/runs/39236008495),
  jobs `verify`, `pages-check`, `deploy`: all success. PR comment: "Deployed
  b1f4523 to `https://markusrt.github.io/kandidu/`".
- Live URL **<https://markusrt.github.io/kandidu/>** checked 2026-10-19 with
  `curl`: HTTP 200, `lang="de"`, `<title>Kandidu</title>`; the served
  `assets/index-CiEr1xlx.js` contains the C3 texts "Stelle im Anschreiben",
  "Quelle hinzufügen" and "Verlauf", so the C3 build is live.
- The PR body was later amended with the missing "Generated with Claude
  Code" footer (`gh api` PATCH; `gh pr edit` fails on the deprecated
  Projects classic field).
- CI notes (not failures): same as C2 (Node 20 actions forced onto Node 24;
  `ubuntu-latest` moves to Ubuntu 26 from 2026-10-19).

## C2 ship result (2026-10-19)

- `pnpm ship --mode auto-merge --dry-run` first: no open PR for the branch
  (PR #1 with the same branch name is merged), so it planned `gh pr create`.
- Attempt 1: pushed, created PR [#2](https://github.com/markusrt/kandidu/pull/2)
  "feat: deliver C2 – useful and recoverable application workflow". PR check
  run [39208732654](https://github.com/markusrt/kandidu/actions/runs/39208732654):
  **`verify` failed** (`C2 mobile …`, 380 px on `#/einrichtung/vorlagen` on
  the Linux runner), nothing merged, exit 1. Fixed on the same branch (commit
  "fix: keep file pickers inside 360 px on every platform", see C2 "Checks").
- Attempt 2 (dry run: reuses PR #2): PR check run
  [39209264854](https://github.com/markusrt/kandidu/actions/runs/39209264854)
  `verify` **pass** (2m4s); PR #2 **merged** 2026-10-19 06:21:56 UTC (rebase,
  branch deleted; `main` head `c3cc9b0`).
- `main` run: [39209488407](https://github.com/markusrt/kandidu/actions/runs/39209488407),
  jobs `verify`, `pages-check`, `deploy`: all success. PR comment: "Deployed
  c3cc9b0 to `https://markusrt.github.io/kandidu/`".
- Live URL **<https://markusrt.github.io/kandidu/>** checked 2026-10-19 with
  `curl`: HTTP 200, `lang="de"`, `<title>Kandidu</title>`; the served
  `assets/index-esQwCr54.css` contains the fix (`grid-template-columns:
  minmax(0,1fr)`), so the C2 build is live.
- CI notes (not failures): GitHub warns that Node 20 actions are forced onto
  Node 24, and that `ubuntu-latest` moves to Ubuntu 26 from 2026-10-19.

## C1 ship result (2026-10-18, verified 2026-10-19)

- `pnpm ship --mode auto-merge` after GitHub Pages was switched to GitHub
  Actions (`gh api repos/markusrt/kandidu/pages` → `build_type: workflow`).
- PR: [#1](https://github.com/markusrt/kandidu/pull/1) "feat: deliver C1 – one
  application lead end to end in the browser", **merged** 2026-10-18 15:34 UTC
  (rebase; `main` head `b8af643`). PR check run `39141008188`: success.
- `main` run: [39141108997](https://github.com/markusrt/kandidu/actions/runs/39141108997),
  jobs `verify`, `pages-check`, `deploy`: all success. PR comment: "Deployed
  b8af643 to `https://markusrt.github.io/kandidu/`".
- Live URL: **<https://markusrt.github.io/kandidu/>**, rechecked 2026-10-19 with
  `curl`: HTTP 200, `lang="de"`, `<title>Kandidu</title>`. Public (GitHub Pages);
  all data stays in the visitor's browser.

## C2 scope and evidence (GATE T057 approved with follow-ups, 2026-10-19)

All C2 tasks T039–T056, T071–T073 and the GATE T057 are ticked. Every story
below is implemented and verified by tests and **approved by the owner at the
C2 gate** (review steps 1–2 tried, no defects; follow-ups R1–R6 in
`feedback/C2.md`). Commits per story (owner rule "one story at a time") on the
local C2 branch: `c715960` (T071), `f5739c0` (US2 + started US3/US5),
`ace67cc` (US3), `e7fba0e` (US4), `5ac1c78` (US5), `d3b184a` (C2 review
fixes), `9c213bf` (gate handoff), `16fc817` (owner feedback). The rebase
merge gives them new hashes on `main`.

### US2 and C1 feedback (ticked in tasks.md)

| Task | Spec IDs | Evidence |
| --- | --- | --- |
| T071 CV download: notice for empty optional placeholders, "Trotzdem herunterladen" only for empty required ones (own commit `c715960`) | FR-024, FR-025 | `placeholders.test.ts`; e2e `C1 CV download …` + journey |
| T039 tags domain (`src/domain/tags.ts`) | FR-010 | `tags.test.ts` |
| T040 `deleteDocument` tests (adapter existed from C1) | FR-009, FR-028, FR-038 | `indexeddb.test.ts`: evidence delete with affected leads, CV delete keeps `cv` items, refused delete changes nothing, no orphaned files |
| T073 delete the global CV PDF (CvStep, confirmation, releases stay) | FR-028, FR-029 | e2e `C2 evidence: deleting the CV PDF …` |
| T041 evidence step `#/einrichtung/nachweise` (upload, tags with suggestions, filter, rename/retag, delete with usage list) | FR-009–FR-011, FR-038, FR-042 | e2e `C2 evidence: upload, tags …` |
| T042 evidence in packages (`PackageEditor`: add by tag filter, remove item, missing-document guard) | FR-030, FR-011 | e2e `C2 evidence: use in a package …` (merged PDF 8 pages) |
| T043 e2e `e2e/c2-evidence.spec.ts` | FR-009–FR-011, FR-030, FR-038 | 6 passed (desktop + mobile) |

US2 (Nachweise) is complete: implemented and verified, not yet human-accepted.

US3 (Mehrere Links und Leads, flexible Pakete), reviewed and finished in the
main session on 2026-10-19, own commit "feat: deliver multi-link projects,
partial import and multiple packages (US3)":

| Task | Spec IDs | Evidence |
| --- | --- | --- |
| T072 edit links (inline edit, field errors, Escape, focus return) | FR-012, FR-013 | `project.test.ts` (`updateLink`); e2e `C2 multi: three links, edit, remove and re-add …` |
| T044 prompt context (≤ 2 000, counter, LLM notice, "Prompt geändert" after copy) | FR-013–FR-015 | `prompt.test.ts`, `project.test.ts` (fingerprint); same e2e |
| T045 partial import + duplicate guard | FR-019–FR-021 | `project.test.ts` (`partialImport`, `findImportedResponse`, new: partly imported response is found again; the guard lives in `project.ts`, not `lead.ts` as the task text said); e2e `C2 multi: partial import …` |
| T046 multiple packages (presets with FR-031 names, add/remove, unique names, saved) | FR-030–FR-033 | `packages.test.ts`; e2e `C2 multi: two package PDFs …` |
| T047 e2e `e2e/c2-multi.spec.ts` | FR-012, FR-013, FR-021, FR-030, FR-031, FR-033 | 8 passed (desktop + mobile) |

Review fixes in US3: the package step lost added/removed/renamed packages
silently when leaving without saving; it now shows "Ungespeicherte Änderungen"
and asks before leaving (same guard as profile, review, links). The e2e now
also checks the FR-031 name suggestions, removing a package and that the ZIP
download saves the definitions.

US4 (Pausieren, Fortsetzen und Fehler überstehen), main session, own commit
"feat: survive pauses, failed writes, full storage and other tabs (US4)":

| Task | Spec IDs | Evidence |
| --- | --- | --- |
| T048 resume after browser restart (`promptState` routing, "Antwort ausstehend", draft kept) | FR-017, FR-046, SC-006 | e2e `C2 resume: … survive a browser restart` (new context from `storageState({ indexedDB: true })`) |
| T049 failed writes: "Nicht gespeichert …" alert with "Erneut versuchen" (repeats the person's own action on the current state) and "Schließen", input kept, focus stays on the triggering control; damaged data → recovery view, never overwritten, confirmed reset (design changed after the C2 review, see "C2 local review") | FR-040, FR-041, SC-006 | e2e `C2 recovery: a failed save …`, `… a full storage …`, `… with full storage, backup export and deleting files still work`, `… a retried response import keeps its response …` (injected `put` failures on data stores: UnknownError, QuotaExceededError), `… damaged stored data …` |
| T050 `#/daten`: local-only notice, usage with 80 % warning, persistence state/request/denial, confirmed reset; upload warning in every file field | FR-042, FR-045 | `quota.test.ts` (threshold, clamping, unusable estimates); e2e `C2 storage: …` (2 tests, faked `StorageManager`) |
| T051 two tabs: banner after a broadcast or a `conflict` write, stale write refused, input kept | FR-044 | `indexeddb.test.ts` (conflict; new: broadcast only after commit, unsubscribe); e2e `C2 multi-tab: …` |
| T052 keyboard-only US1 path (Tab reachability + visible focus checked per element) and axe scans of 16 views + parse-error state | FR-046, FR-047, SC-009 | e2e `C2 keyboard: …`, `C2 a11y: …` (0 critical/serious, WCAG 2.1 A/AA tags) |
| T053 360 px: no horizontal scrolling | SC-010 | e2e `C2 mobile: …` (14 views) |

Findings fixed in US4: axe `label-content-name-mismatch` on the link remove
button (visible "Löschen", name "Link entfernen: …"; now "Entfernen"); lead
review overflowed at 360 px (`fieldset` min-content width); after a reset the
old route showed "Nicht gefunden" (reset now returns to Home). New dev
dependency `@axe-core/playwright` 4.14.0 (exact pin; `pnpm audit`: no known
vulnerabilities).

US5 (Sicherung exportieren und importieren), own commit "feat: export and
import a full backup (US5)":

| Task | Spec IDs | Evidence |
| --- | --- | --- |
| T054 backup storage (manifest, SHA-256, LIESMICH from the catalog, validate first, one replacing transaction, works after a failed load) + `persistenceState()` | FR-043, SC-007 | `backup.test.ts` (15 tests); `indexeddb.test.ts` new: `persistenceState` granted/denied/unsupported/throwing, never prompts |
| T055 backup UI on `#/daten` and in the recovery view | FR-041, FR-043, FR-045 | e2e `C2 backup: export is named by date …` (name `JJJJ-MM-TT_Kandidu_Sicherung.zip`, notice, LIESMICH), `… import asks before replacing, and invalid or newer backups change nothing`, `… the recovery view imports a backup over damaged data` |
| T056 e2e journey (delegated, reviewed) | FR-043, SC-007 | e2e `C2 backup: a full C1 state survives export and import into a fresh browser` (profile, lead, status, ZIP entry names and page counts identical; empty target imports without asking) |

Review fixes on the delegated T056 test: removed a constant snapshot field
that proved nothing; the package page count is now also checked absolutely
(3 = cover letter 1 + CV 2), not only before vs. after.

T054 was started before US3 (storage part, `backup.test.ts` 15 tests: round
trip bit-identical, replace, recovery import, 11 damage cases, stale-tab
conflict); its open points (UI, `persistenceState()` test, backup-specific
"newer version" text) were closed in US5.

### Notes

- "ZIP hang" in the C1 journey (reported by a delegated implementer): not
  reproducible on the finished tree; all C1 journeys passed (11 passed, 1
  skipped by design) and the full `pnpm verify` is green. Most likely that run
  built while `PackageStep.tsx` was being rewritten.
- Process lesson: work ran across US2, US3 and US5 at the same time, so their
  files overlap (`de.ts`, `packages.ts`, `PackageStep.tsx`) and could not be
  committed per story. From now on: one story at a time.
- On this machine port 4173 is taken: run e2e and verify with
  `KANDIDU_E2E_PORT=4174`.

### Checks (2026-10-19, Node 24.21.0, pnpm 10.34.7)

- **First C2 ship attempt failed in CI** (PR #2, run 39208732654, job
  `verify`): `C2 mobile …` found 380 px width on `#/einrichtung/vorlagen` on
  the Linux runner (desktop and Pixel 7); nothing was merged. Cause: `.field`
  is a grid whose column grew to the file picker's minimum width, which
  depends on the platform's fonts (narrower on Windows, so the local gate run
  passed). Fix: `.field` column `minmax(0, 1fr)` and `max-width: 100%` on file
  inputs; the mobile e2e now widens the file picker text itself, so it fails
  without the fix on Windows too (checked: 2 failed without, passed with).
  Then **`KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0** (Vitest 26 files / 245
  tests; Playwright 59 passed, 1 skipped). Ship rerun on the same open PR.

- **Gate run, after the C2 review fixes: `KANDIDU_E2E_PORT=4174 pnpm verify`:
  exit 0.** Biome 117 files; `tsc -b` ok; dependency-cruiser 111 modules /
  388 dependencies, no violations; Vitest **26 files / 245 tests**; build ok;
  Playwright **59 passed, 1 skipped** (the size test runs on the chromium
  project only, by design). Specs: `c1-lead-journey`, `c1-package-size`,
  `c2-evidence`, `c2-multi`, `c2-recovery`, `c2-a11y`, `c2-mobile`,
  `c2-backup`, each on Desktop Chrome and Pixel 7 with the network guard.
- `pnpm audit` after adding `@axe-core/playwright`: no known vulnerabilities.
- `pnpm models:check`: exit 0, "Routing OK" (table under "C2 model routing").

- After US5: **`KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0.** Biome 117 files;
  `tsc -b` ok; dependency-cruiser 111 modules / 388 dependencies, no
  violations; Vitest 26 files / **245 tests**; build ok; Playwright **53
  passed, 1 skipped**.
- After US4: **`KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0.** Biome 115 files;
  `tsc -b` ok; dependency-cruiser 110 modules / 377 dependencies, no
  violations; Vitest 26 files / **244 tests**; build ok; Playwright **45
  passed, 1 skipped**.
- After US3: **`KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0.** Biome 108 files;
  `tsc -b` ok; dependency-cruiser 106 modules / 361 dependencies, no
  violations; Vitest 25 files / **238 tests**; build ok; Playwright **25
  passed, 1 skipped**. Note: `pnpm test:e2e` alone serves the existing `dist`
  through `vite preview`, so run `pnpm build` first (a stale build made a
  single e2e run fail once during US3).

Earlier run (US2 commit):

- **`KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0.** Biome 108 files; `tsc -b` ok;
  dependency-cruiser 106 modules / 360 dependencies, no violations; Vitest
  **25 files / 237 tests** passed; `vite build` ok; Playwright **25 passed, 1
  skipped** (C1 journeys, `c2-evidence`, draft `c2-multi`).
- `pnpm models:check`: exit 0, "Routing OK".

| Agent | Models (responses) | Expected |
| --- | --- | --- |
| main session | claude-opus-5-5 (381) | opus |
| speckit-implementer (probe) | claude-sonnet-5-5 (2) | sonnet |
| speckit-implementer T039 | claude-sonnet-5-5 (18) | sonnet |
| speckit-implementer T041 | claude-sonnet-5-5 (46) | sonnet |
| speckit-implementer T043 + T047 (stopped by the main session) | claude-sonnet-5-5 (40) | sonnet |

Delegated: T039, T041, T043 (+ T047 draft). Reviewed in the main session; fixes
there: `suggestTags` no longer throws on over-long input, evidence list layout
class, two e2e locator races in `c2-evidence.spec.ts` (identical status text;
edit-mode heading).

### C2 model routing (session of US3–US5 and the gate)

`pnpm models:check`: exit 0, "Routing OK".

| Agent | Models (responses) | Expected |
| --- | --- | --- |
| main session | claude-opus-5-5 (452) | opus |
| speckit-implementer T056 | claude-sonnet-5-5 (26) | sonnet |
| speckit-reviewer (C2 gate review) | claude-opus-5-5 (66) | opus |

Delegated `[ROUTINE]` tasks in C2: **T039, T041, T043, T047 (draft), T056**.
All other C2 tasks were done in the main session (US3 review, all of US4,
T054/T055 and the review fixes).

### C2 local review (speckit-reviewer, opus, fresh context)

Verdict before fixes: **not ready, 1 blocker, 4 should-fix**. All fixed in the
commit "fix: address the C2 review findings", then the full `pnpm verify` was
rerun (see Checks).

1. **Blocker B1**: during the first retry design, a failed write held the
   write queue open; a draft autosave built from the older project could run
   after the retried response import and drop the stored response (FR-020),
   which also disabled the FR-021 duplicate guard. Fix: a failed write no
   longer holds anything. "Erneut versuchen" repeats the person's own action
   (clicks the triggering button again or re-submits its form), so it always
   runs on the current state; `commit()` hands the latest saved snapshot to the
   write when it runs, and the draft autosave builds its project from it.
   Background autosaves get no retry button (they retry on the next change)
   and never hide an open retry. New e2e `C2 recovery: a retried response
   import keeps its response, so pasting it again asks first`.
2. **S1** full storage had no in-app way out while the failure was open. Now
   nothing is blocked; backup export depends only on its own task. New e2e
   `C2 recovery: with full storage, backup export and deleting files still
   work`.
3. **S2** failure alert lost focus. Focus now stays on (or returns to) the
   control that started the write; the alert closes on navigation. The e2e
   checks focus; axe scans now also cover the failure alert, the recovery view
   and the backup confirmation.
4. **S3** a tag typed without Enter was dropped on upload/save. Now it is
   taken over on save, with a hint below the field. New e2e `C2 evidence: a tag
   typed without Enter is kept on upload and on save`.
5. **S4** STATUS claims: backup test count (15, not 17), outdated limits, C1
   rows that read as pending, missing T056 routing entry. Corrected here.

Nits fixed: `suggestTags` could still throw during render for inputs whose
lower case is longer ("İ" × 21; unit test added); backup replace confirmation
announced (`role="alert"`); restore returns to Home like reset; `busy` is
derived from pending writes and the reset/restore lock; retry is idempotent;
read errors of the picked backup file are shown; tag list sentence moved into
the catalog; `exportBackup` no longer uses `this`; no "storage almost full"
upload warning on the backup import field.

Remaining (not fixed, for C3 or later):
- Focus after removing an element (tag, link, package, evidence edit/delete,
  closing the backup confirmation) falls to `<body>`.
- No size cap before reading a backup file into memory.
- T073: the gate step's "CV missing" state is not asserted in e2e (the
  package step's is).
- No unit tests for `commit()` itself (proved through e2e only) and none for
  `importBackup` aborting on a full disk mid-transaction.
- Accepted from C1: permission-restricted PDF merge checks page count only;
  `response.issue()` composes field + verb in one catalog function.

## Clarifications recorded (2026-10-18, spec `## Clarifications`)

1. CV PDF: uploaded once, global for all leads, no per-lead override.
2. Lifecycle: main path review → ready → sent → interview (repeatable) →
   accepted | rejected; plus withdrawn and failed; last change undoable.
3. Prompt: optional user-written context per project, off by default, shown in
   the prompt with a notice; never profile data.
4. Limits: 20 MB per PDF, 10 MB per DOCX; quota warning at 80 %; request
   persistent storage with explanation.

## C1 scope and spec IDs (history: state at C1 acceptance)

Rows that say "US3/US4/US5 (C2)" are done now; see "C2 scope and evidence".

| Item | State |
| --- | --- |
| US1 (P1) one lead end to end | implemented, verified (unit + e2e), **not yet human-accepted** |
| FR-001–FR-008 profile, templates, placeholder checks | implemented, verified |
| FR-012–FR-014, FR-016 project, links, prompt, copy (+ manual fallback) | implemented, verified |
| FR-017 resume after pause | partly: response draft autosaved and project reopens at the step matching its prompt state; full resume proof is US4 (C2) |
| FR-018–FR-020 tolerant parsing, field-level errors, paste never lost | implemented, verified |
| FR-021 | re-pasting an already imported answer asks first (UI + e2e); partial import is US3 (C2) |
| FR-022–FR-029 review/edit, salutation, DOCX download, missing-value check, no DOCX→PDF, file names, CV/cover PDFs, gate | implemented, verified |
| FR-030–FR-032 one package PDF, names, in-browser merge + ZIP | implemented, verified (multi-package is US3/C2) |
| FR-033 package definition stored | implemented for the single C1 package |
| FR-039 no network / CSP | implemented, e2e network guard on every test |
| FR-040, FR-041 saved-after-commit, validated load, recovery view | implemented; storage adapter unit-verified (abort, quota mapping, corrupt data, blocked writes); UI path only by e2e happy path — UI failure injection is US4 (C2) |
| FR-042 size limits | limits enforced; usage display/quota warning/persistence request are US4 (C2) |
| FR-044 multi-tab | adapter conflict detection + reload banner implemented; e2e proof is US4 (C2) |
| FR-046–FR-048 stepper, keyboard baseline, de-DE catalog | implemented; full keyboard/axe proof is C2 |
| SC-002 | automated: split-run templates fill correctly, DOCX re-opens; **Word/LibreOffice "no repair prompt" not checked** (neither installed on the agent machine) |
| SC-003, SC-004, SC-005, SC-008 | verified (see evidence) |

Riskiest assumptions (constitution I):
1. docxtemplater fills user-edited templates and explains placeholder errors —
   **supported**: tags split across 2–4 formatted runs with `w:proofErr`/bookmarks
   render correctly; every docxtemplater error id we rely on maps to a German
   explanation with tag/context; unknown names get suggestions (`{Vornahme}` →
   „Meinten Sie {Vorname}?“). Open: real Word/LibreOffice round trip (review step 2).
2. Arbitrary LLM JSON is parsed robustly — **supported**: 18-file synthetic corpus
   (fences, prose, single object, root array, trailing commas, typographic
   quotes, two blocks, nulls/empty strings, numbers, unknown channel) all handled;
   invalid answers create no leads and keep the paste.
3. Storing/merging PDFs and ZIP in the browser at realistic size — **supported**:
   2 × 13.5 MB / 30 pages uploaded through the UI, merged to 60 pages and zipped in
   **0.6–0.7 s** in desktop Chromium (target < 30 s); merge order verified per page.

## Commands and actual evidence (2026-10-18, Node 24.21.0, pnpm 10.34.7)

- `pnpm add` of the ADR 009 libraries; `pnpm audit`: **no known vulnerabilities**.
- **`KANDIDU_E2E_PORT=4174 pnpm verify`: exit 0** (final run after review fixes).
  Biome 98 files; `tsc -b` ok; dependency-cruiser 98 modules / 312 dependencies,
  no violations; Vitest **22 files / 196 tests** passed; `vite build` ok;
  Playwright **9 passed, 1 skipped** (the size test runs on the chromium project
  only, by design). Port override: on the owner's machine VS Code listens on
  127.0.0.1:4173 after a reboot, so `playwright.config.ts` now reads
  `KANDIDU_E2E_PORT` (default 4173, CI unchanged). Plain `pnpm verify` fails here
  only because of that port (`http://127.0.0.1:4173 is already used`).
- Playwright journeys: `e2e/c1-lead-journey.spec.ts` (full US1 journey, missing-CV
  gate, keyboard smoke) and `e2e/c1-package-size.spec.ts` (SC-005, 21 MB
  rejection), each on Desktop Chrome and Pixel 7, with a network guard that fails
  on any request outside the preview origin (SC-008).
- `pnpm dev --host 127.0.0.1 --port 5173 --strictPort`: `http://127.0.0.1:5173/`
  returned HTTP 200 with `lang="de"` and title „Kandidu“. Loopback only: reachable
  on the machine running the server, not from other devices.
- Bundle (production): start chunk 128 KB gzip; DOCX (64 KB), PDF (246 KB),
  Markdown (48 KB) load on demand.

## Model routing (ADR 006)

`pnpm models:check` (exit 0, "Routing OK"):

| Agent | Models (responses) | Expected |
| --- | --- | --- |
| main session | claude-opus-5-5 (533) | opus |
| speckit-reviewer (run 1, interrupted by the crash) | claude-opus-5-5 (18) | opus |
| speckit-reviewer (run 2, complete) | claude-opus-5-5 (97) | opus |
| speckit-implementer (probe) | claude-sonnet-5-5 (2) | sonnet |
| speckit-implementer T001, T010 | claude-sonnet-5-5 (13) | sonnet |
| speckit-implementer T019, T024 | claude-sonnet-5-5 (17) | sonnet |
| speckit-implementer T021, T023, T031, T032 | claude-sonnet-5-5 (44) | sonnet |
| speckit-implementer T035 | claude-sonnet-5-5 (26) | sonnet |

Delegated `[ROUTINE]` tasks: **T001, T010, T019, T024, T021, T023, T031, T032,
T035**. All diffs reviewed in the main session; corrections made there:
`addResponse` kept clearing the paste draft on failed parses (FR-020) → fixed;
review long-text fields used `aria-label` only → visible labels; Markdown loaded
eagerly → lazy. All other tasks were done in the main session.

## Local review (speckit-reviewer, opus, fresh context)

Verdict: **no blockers.** Fixed in this slice (should-fix 1–6):

1. Response draft could be lost when leaving within 800 ms or when a write was
   running (`commit()` silently refused concurrent writes). Now `commit()` queues
   writes; the draft is flushed on blur, unmount and `pagehide`; failed saves retry.
   Side effect found by e2e: blur-save disabled the submit button mid-click; the
   button now depends only on its own submit state.
2. Unsaved edits in profile and lead review were dropped on navigation. Now an
   „Ungespeicherte Änderungen“ hint plus a confirm before leaving (in-app links,
   tab close).
3. Merge order was untested. Unit test and e2e now check page order per source
   (distinct page widths), including reordering in the UI and persistence of the
   order (FR-033).
4. FR-021 duplicate guard was not wired. Re-pasting an imported answer now asks
   first (domain `findImportedResponse`, UI confirm, e2e).
5. Gate failure feedback was vague. It now lists what is missing, in a
   `role="alert"` linked to the checkbox.
6. STATUS/ADR claims corrected (this section, FR-021/FR-040 rows, SC-005 timing,
   ADR 008 quota sentence).

Nits fixed: oversized paste no longer silently truncated (limit message instead);
package file name shown as sanitized; hardcoded „Anschreiben.pdf“ and „ · “ moved
to the catalog; domain file-name fallback is neutral; malformed URL hash shows
„Nicht gefunden“ instead of a blank app; download URL revoked after 60 s (Firefox);
review required-field errors linked via `aria-invalid`/`aria-describedby`;
adapter resets `loaded` before each load; CV upload with empty file name.

Remaining (accepted for C1, noted for C2):
- Permission-restricted PDF merge test checks page count, not decrypted content.
- `response.issue()` composes field + verb inside one catalog function (fine for
  de; revisit if a second locale is added).
- Copying the prompt again after „answered“ resets the state to „copied“ (as
  designed in data-model.md: a new round), so reopening the project lands on
  „Antwort“, not „Leads“.

## Decisions, deviations, findings during C1

- ADR 008: IndexedDB `kandidu:data` behind the async store port (owner decision).
- ADR 009: library choices; `@cantoo/pdf-lib` instead of unmaintained `pdf-lib`;
  docxtemplater's bundled InspectModule needs undeclared `lodash`, so a 12-line
  tag collector on the public module hook replaces it.
- PDFs that only restrict permissions (empty open password) are accepted and
  merged; PDFs that need a password to open are rejected (`pdf-encrypted`).
- Demo templates contain a core placeholder set, not every redundant variant
  (contract updated); the full list is on the help page.
- New storage error codes `store-blocked`, `record-invalid` (contract updated).

## Limits and known gaps (honest)

- Data lives only in this browser profile (IndexedDB). It is not encrypted and
  can be evicted or cleared; the backup ZIP (US5) is the only safeguard and is
  itself unencrypted personal data. Persistent storage is requested only on
  the person's click; browsers may refuse it.
- No Word/LibreOffice on the agent machine: "opens without repair prompt" is
  unverified by automation (SC-002).
- Browser coverage: automated tests run in Chromium (Desktop Chrome, Pixel 7
  emulation) only; Firefox/Safari are not tested. Quota and persistence are
  faked in e2e (`StorageManager`), write failures are injected; a real full
  disk was not produced.
- The app cannot check what the LLM researched: the original posting,
  researched address, website and sources are only as good as the LLM's web
  access; the links block asks the person to check them (FR-050–FR-052).
  The prompt asks for them but a model without web access will leave them
  empty.
- Dates: with own templates (003 US2) the package generates cover letter
  and CV with the package day's date. Uploaded PDFs keep the date they were
  created with (fallback, FR-018); demo templates never generate.
- In-browser PDF engine (003): desktop browsers only; first use downloads
  about 45 MB (gzip) after one deliberate reload for cross-origin isolation;
  phones and browsers without `SharedArrayBuffer` need uploaded PDFs.
  Template fonts that are not bundled are substituted (Arial → Liberation
  Sans, Segoe UI Symbol → DejaVu Sans). The engine artifacts come from an
  upstream build without a license file (ADR 012); a self-built LibreOffice
  WASM is pending (mini-runner thread). The build needs `xz` and one-time
  network access to github.com. Real-engine e2e runs in desktop Chromium
  only.
- Template drift (003 FR-017) is detected by SHA-256 of the whole DOCX: any
  re-upload with different bytes warns, even when only metadata changed.
- Data migration: stored data and backups of version 1 are upgraded
  automatically (FR-053, FR-054); a C2 tab that stays open during the
  upgrade can no longer save and shows its reload banner. There is no
  downgrade: after opening C3 once, a C1/C2 build cannot open the database
  any more and shows its recovery view as a read error (the mapping to
  "newer version" exists only from C3 on); do not use "zurücksetzen" there.
  Only relevant for local builds; Pages always serves the latest build.
- SC-001 (≤ 15 minutes for a first-time person) and SC-002's Word/
  LibreOffice round trip need a person; they are not measured by automation.
- On narrow screens the lead table is shown as one card per lead with CSS
  `display` changes; some screen readers (older Safari) may then announce it
  less as a table. The header labels are repeated per cell, so content stays
  understandable.

### Restart and resume (T069)

- Use the app: open <https://markusrt.github.io/kandidu/> (public build of
  `main`) or a local server. Everything is stored in the browser profile
  that was used; reopening the same browser resumes where the person left
  (projects open at the step of their prompt state, FR-017).
- Local server after a session ended: `pnpm install --frozen-lockfile`, then
  `pnpm dev --host 127.0.0.1 --port 5173 --strictPort`, open
  `http://127.0.0.1:5173/` on the same machine (loopback only). Port taken →
  pick another `--port`; the data is per origin, so a different port starts
  with empty data (export a backup on the old origin and import it).
- Checks: `KANDIDU_E2E_PORT=4174 pnpm verify` on this machine (VS Code holds
  4173); `pnpm test:e2e` alone needs `pnpm build` first.
- Lost browser data or a new device: "Daten" → "Sicherung importieren" with
  the latest `JJJJ-MM-TT_Kandidu_Sicherung.zip`.
- Agent environment: drive C: was 100 % full during part of this session (tests
  ran with TMP/TEMP on D:), and the owner's PC crashed (bluescreen) before the
  first feature commit. After the crash: `git fsck` clean, no empty/NUL files,
  full `pnpm verify` green. The temporary safety ref `refs/backup/c1-wip` no
  longer exists (`git for-each-ref refs/backup` empty, 2026-10-19). Not
  product issues.

## Questions for the owner

C1 decision and ship mode: answered 2026-10-18 (approve, `auto-merge`).

1. ~~CV download shows „Trotzdem herunterladen“ whenever optional profile fields
   are empty. Keep or warn only for required fields?~~ **Answered 2026-10-19**:
   empty optional placeholders only give a notice; the confirmation stays for
   empty required ones (spec `## Clarifications` Session 2026-10-19, FR-025,
   task T071).
2. Trademark search (DPMA/EUIPO/WIPO) before any public launch (open item from the
   brief; the 2026-10-18 web/domain check is not a clearance). Nonblocking.
3. ~~C2 decision: approve C2, or request changes.~~ **Answered 2026-10-19**:
   approved with follow-ups R1–R6, ship mode `auto-merge`
   (`specs/001-bewerbungs-mvp/feedback/C2.md`).
4. Entered link (review S3): with exactly one project link, Kandidu now
   uses it as the lead's "eingegebener Link" even if the LLM answers with
   another link; that other link is kept as a source. Keep this, or keep
   the LLM's link? Recommendation: keep (the entered link is known for
   sure). Nonblocking for acceptance unless you want it changed.
   **Answered 2026-10-19 implicitly**: C3 accepted without change requests, so
   the behavior stays (the owner may still reverse it as a follow-up).
5. ~~C3 decision.~~ **Answered 2026-10-19**: C3 accepted, ship mode
   `auto-merge`. Open and nonblocking: whether to plan R5/R6 from the backlog
   as a next feature.

## Review steps for the owner at C3 (≤ 3)

The owner-facing page (German) is `specs/001-bewerbungs-mvp/review/C3.md`.
Review URL: **<http://127.0.0.1:5173/>**, checked 2026-10-19 with `curl`:
HTTP 200, `lang="de"`, title "Kandidu"; it serves the current C3 tree
(`/src/storage/schema.ts` has `SCHEMA_VERSION = 2`, `leadForm.ts` has
`formSignature`). That Vite dev server was already running (PID 16808,
started 2026-10-19 06:15 from this repository, not by this session); it
reads the working tree, so it shows the checked-out branch. Loopback only;
it may not survive. Restart: `pnpm install --frozen-lockfile`, then
`pnpm dev --host 127.0.0.1 --port 5173 --strictPort`. Data stored on that
origin during the C2 review is upgraded to version 2 on first open (FR-053).

## Review steps for the owner at C2 (≤ 3, done: steps 1–2 tried, approved)

The dev server was started with `pnpm dev --host 127.0.0.1 --port 5173
--strictPort` and answered on **<http://127.0.0.1:5173/>** (HTTP 200,
`lang="de"`, title "Kandidu"). Loopback only: reachable on this machine, not
from other devices; it runs only while the agent session's process lives. If
it is gone: `pnpm install --frozen-lockfile`, then the same command.

1. Open `http://127.0.0.1:5173/` and try US2 + US3 with synthetic data
   (setup as in quickstart.md "Manual C1 walkthrough"): "Nachweise" (upload two PDFs, tags with and without
   Enter, filter, rename, delete), a project with three links (edit one), paste
   `src/llm/fixtures/valid-three-leads.txt`, release one lead, "Paket" with two
   package PDFs → ZIP.
2. Try US4 + US5: copy a prompt, close the browser, reopen → "Antwort
   ausstehend"; "Daten" → "Sicherung herunterladen", then in a private window
   "Sicherung importieren" and compare; optionally open two tabs and change
   something in one; and keyboard only / phone width (DevTools 360 px).
3. Decide: approve C2 (ship via `auto-merge`) or name the changes you want.

## Review steps for the owner at C1 (≤ 3, done)

1. Start: `pnpm install --frozen-lockfile` then
   `pnpm dev --host 127.0.0.1 --port 5173 --strictPort`, open
   `http://127.0.0.1:5173/` on this machine.
2. Try US1 with synthetic data (quickstart.md "Manual C1 walkthrough"): profile →
   Vorlagen (download the cover-letter demo, edit it in Word/LibreOffice, add
   `{Vornahme}`, upload → see the explanation, fix, upload) → Lebenslauf-PDF →
   new project with one link → copy prompt → paste
   `src/llm/fixtures/valid-fenced.txt` (or a real LLM answer) → edit lead →
   download Anschreiben, open in Word/LibreOffice (no repair prompt?), save as PDF
   → Freigabe → Paket → ZIP.
3. Decide: approve C1 or request changes, and choose the ship mode
   (`local-only`, `expert-review`, or `auto-merge`).

## Worktree and next action

- Worktree: C1, C2 and C3 are merged into `main` (head `b1f4523`, PR #3)
  and live. The C3 commits got new hashes in the rebase merge (local
  `b20edb7` gate handoff → `b4700e4`, `6555159` acceptance → `b1f4523`).
  The ship record `f3da0fb` and the delivery-modes commit are local commits
  on `main`, not pushed; unless the owner pushes them, they reach
  `origin/main` with the next feature PR (branch from local `main`). Clean
  after it. No stash, no `refs/backup/*`.
- **Exact next action:** C3 is on `main` and live at
  <https://markusrt.github.io/kandidu/>; the MVP (001-bewerbungs-mvp) is
  complete. For a follow-up feature, use a README "Prompt templates for later
  features" prompt: branch from local `main`, `/speckit-specify` for R5
  (cover letter template per project) or R6 (date in the PDF stays fixed),
  from the spec's "Backlog", and choose the delivery mode in `/speckit-plan`.
  Nothing of it is started.

## Subsequent handoff schema

Keep this file current in the same behavior-changing change: date; branch and
existing commit/reference; actual worktree state; active feature
(`specs/NNN-*`); checkpoint/scope/approval; spec IDs (US, `FR-`, `SC-`) with
planned/implemented/verified/accepted states; exact commands and outcomes
(including not run); preview reachability and restart commands;
assumptions/limits/questions; one next action. Never inherit test evidence or
acceptance into a copied product without rechecking it.
