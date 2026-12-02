# Research: 005 Lead prüfen

No `NEEDS CLARIFICATION` in the spec. Decisions on the open design points:

## R1 Read-only by absence of an edit context

- **Decision**: Section components read an optional React context. With a
  provider (lead in review) they show "Bearbeiten"; without one they are
  read-only. ReviewStep provides it only for `status === "review"`.
- **Rationale**: one set of components for review, released lead (FR-014) and
  006 "Vorbereitung" without props threaded through every section.
- **Alternatives**: an `editable` prop on each section (more plumbing, 006
  would have to pass `false` everywhere); a separate read-only view (copy,
  rejected by the brief).

## R2 Saving per section

- **Decision**: A section edits a copy of the `LeadForm` keys it owns. Saving
  merges those keys into `formFromLead(current lead)` and runs the existing
  `reviseLead`; the write re-applies the patch to the lead in the snapshot the
  queued write sees, so two quick saves do not overwrite each other.
- **Rationale**: keeps all validation in the domain (FR-013) and leaves other
  open sections untouched (FR-006).
- **Alternatives**: one page form with per-section toggles (save would include
  other sections' unsaved edits).

## R3 Validation messages per section

- **Decision**: Required fields are checked in the section and named
  ("Stellenbezeichnung fehlt."); link problems come from `leadLinkIssues` for
  the edited row; any other `LeadError` shows the existing generic message.
- **Rationale**: FR-013 rules unchanged, US4 scenario 3 names the field.

## R4 Postal address equality

- **Decision**: `sameAddress(a, b)` in `src/domain/letterData.ts` compares
  street, postal code and city after lower-casing and removing all whitespace;
  country is ignored. A postal address is "differing" when it has content and
  is not `sameAddress` with the company address. The same rule compares it
  with the profile address (FR-011). `letterAddress` is unchanged, so the
  letter of an existing lead stays byte-identical (SC-007).
- **Alternatives**: changing `letterAddress` to ignore an equal postal address
  (changes letters of existing leads when only spelling differs; rejected).

## R5 Editing a stored but equal postal address

- **Decision**: In "Bewerbungsweg" edit, the postal fields appear only for a
  differing address or after "Abweichende Postanschrift hinzufügen"; they then
  show the stored values. Saving with hidden fields keeps the stored value
  (FR-008, nothing is deleted). "Postanschrift entfernen" clears it.

## R6 Markdown in the read view

- **Decision**: Reuse `LazyMarkdown` (safe: no HTML, no images, links in a new
  tab). The chunk now loads with the review step; it was already split out.
- **Motivation**: rendered as `<p>` per paragraph from `splitParagraphs`, with
  the count and the existing warning.

## R7 Focus and announcements

- **Decision**: Opening focuses the first field; save and discard return focus
  to the section's "Bearbeiten" (or, after removing a source, to "Quelle
  hinzufügen" or the sources heading). Successful saves use the existing
  `commit` status message "Gespeichert."; errors use `role="alert"`.

## R8 Heading

- **Decision**: the h1 stays "Lead prüfen und bearbeiten" in 005. Naming the
  read-only view and the step (U09) belongs to 006, which renames steps and
  reuses these sections on "Vorbereitung"; changing the heading here would
  collide with that work. Raised as a gate question.
