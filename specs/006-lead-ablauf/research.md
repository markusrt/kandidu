# Research: 006 Ablauf im Lead

## R1 Step state rule

- Decision: one pure function `leadStepStates(lead)` in `src/domain/leadSteps.ts`.
  Work steps: `pruefen, anschreiben, freigabe, paket, vorbereitung`.
  - `review`: `pruefen` current, all others open (the first three are done only
    with the release, spec assumption).
  - `ready`: first three done, `paket` current, `vorbereitung` open.
  - `sent`, `interview`: first four done, `vorbereitung` current.
  - `accepted`, `rejected`: all five done.
  - `withdrawn`, `failed`: the state the lead had before (last active history
    entry that is not terminal) decides what is done; no step is current
    (edge case "keine nächste Schritt").
- Rationale: FR-001 and SC-001 (same state on every page) need a rule that
  depends only on the lead; Kandidu does not store downloads, so nothing else
  is available (spec Key Entities).
- Alternatives: storing "done" per step (rejected by the spec); marking the
  opened page's predecessors as done (today's bug U07).

## R2 Opened page vs. lead state

- Decision: the opened page keeps `aria-current="step"` and its frame; the lead
  state is a class and a visually hidden suffix per step: "erledigt",
  "als Nächstes", "offen". Visible shape besides color: a done step shows a
  check mark instead of its number; the next step has a thick accent ring.
- Rationale: FR-002 (text and not only color). "aktuell" from the spec would
  collide with the screen reader's "aktueller Schritt" for the opened page, so
  the suffix says "als Nächstes". This departs from the wording of US1
  scenario 5 ("erledigt, aktuell, offen"); the owner accepted it on
  2026-12-09 with the ring staying on Prüfen in review, and the spec now says
  "als Nächstes".
- Alternatives: visible words next to each step (too long for the 360 px row).

## R3 "Status und Verlauf" route and placement

- Decision: keep the route word `verlauf`; the page is named "Status und
  Verlauf". It is a link in the status line above the stepper ("Status: … ·
  Status und Verlauf"), `aria-current="page"` on its own page. On that page no
  step is current and the progress line ("Schritt n von 5") is hidden.
- Changed after the C1 UX review (S1): a first version put the link below the
  step list; on phones it added a row and a rule, and the stepper grew from
  114 to 219 px. The status line costs no extra row.

## R3b Lead stepper on phones (UX review S1)

- Decision: below 30rem the lead stepper (steps with a state) hides the
  progress line and uses compact items (36 px targets, small text), so the
  five steps fit in two rows with their names: 72 px instead of 219 px at
  360 px.
- Rejected: circles only with the name of the open step (coordinator's
  suggestion). It would reverse the 002 C3 decision T026 (every step shows
  its name at 360 px, WCAG 2.5.3) that `design.spec.ts` encodes; the owner
  can still choose it.
- Rationale: FR-007/FR-008 with no redirect logic; old bookmarks are the same
  URL.
- Alternatives: a new route `status` with `verlauf` redirecting (more code, no
  user benefit); a link in the header (US5 changes the header later; the
  stepper column is where people look for navigation).

## R4 Preparation note storage

- Decision: optional `Lead.preparationNote: string` (trimmed; empty removes the
  field), ≤ 5 000 characters, set with `setPreparationNote(lead, text, now)` in
  every status. Zod schema gets the optional field; `SCHEMA_VERSION` stays 2,
  as 003 did for `releasedTemplates`: old records and backups stay valid
  (SC-007), a backup with a note is a valid v2 backup. It lives in the lead
  record, so backup export, import and lead deletion include it without new
  code (FR-017). `src/ui/prompt.ts` reads no lead data, so the note never
  enters a prompt; a unit test pins that.
- Rationale: smallest change that satisfies FR-006 and FR-017.
- Alternatives: separate store for notes (needs backup and delete code);
  schema version 3 (would make backups with notes unreadable for an older open
  tab, which the strict schema already rejects as invalid; no migration needed
  either way).

## R5 Vorbereitung content

- Decision: order on the page: interview card ("Nächster Termin"), note
  ("Deine Notizen"), then the 005 read-only sections `CompanySection`,
  `PositionSection`, `ContactSection`, `LeadLinks`, `MarkdownSection`
  process and research (each only when the text is not empty), all without
  `ReviewEditProvider`.
  - Interview: `nextInterview(lead, localNow())`; onsite shows the entered
    place, else the company address labeled "Firmenanschrift", else "Kein Ort
    bekannt"; online shows the link (new tab) or "Kein Link eingetragen".
  - No interview: in `sent`/`interview` a link "Einladung eintragen" to Status
    und Verlauf; in `review`/`ready` the sentence that an appointment is
    entered after sending; in terminal states "Kein kommender Termin".
- Rationale: SC-003 (everything on one page, no further click) and the owner's
  words (company info from "Prüfen", address, own notes).

## R6 Note editor

- Decision: own small section in `PreparationStep.tsx` with the 005 classes
  (`review-section`, `section-head`, `section-editor`): read view formatted
  with `LazyMarkdown`, "Bearbeiten"/"Notiz schreiben" opens a textarea with a
  character count, "Speichern"/"Verwerfen", Escape closes when unchanged,
  focus returns to the opener, `useUnsavedGuard` while changed. Saving an empty
  text clears the note.
- Rationale: `EditableSection` shows its button only inside
  `ReviewEditProvider` (review-only by design, 005); generalizing it for one
  field would change the 005 contract.

## R7 Missing prerequisite (FR-003)

- Decision: in C1 the only step that is not possible is "Paket" in review; it
  names the reason and shows "Zur Freigabe" as a button link right below it.
  "Vorbereitung" is always usable (US2 scenario 7). Freigabe and Anschreiben
  keep their behavior after release.

## R8 Read view naming (US4, C2)

- Decision (planned for C2): outside review the step 1 page is titled "Angaben
  zum Lead" without "bearbeiten"; the step label "Prüfen" stays so the stepper
  keeps one vocabulary. Final wording at the C2 gate.
