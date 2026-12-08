# UI contract: lead steps and Vorbereitung (006)

## Routes

| Route | Page | Change |
| --- | --- | --- |
| `#/projekte/:p/leads/:l/pruefen` | Prüfen (read view outside review) | unchanged in C1 |
| `…/anschreiben`, `…/freigabe`, `…/paket` | work steps | unchanged words |
| `…/vorbereitung` | Vorbereitung | new |
| `…/verlauf` | Status und Verlauf | same URL, no longer a numbered step |
| `#/projekte/:p/leads/:l` | Prüfen | unchanged (list links change in C2) |

## Stepper (`src/ui/Stepper.tsx`)

- `Step.state?: "done" | "current" | "open"`. With states, the `li` class is
  `done` / `next` / none by state, the number circle shows a check mark for
  done steps, and each link ends with visually hidden text
  " (erledigt)", " (als Nächstes)", " (offen)". Without states (setup,
  project) the position rule stays.
- Steps with a state add the class `stepper-states`: below 30rem the
  progress line is hidden and the items are compact (two rows at 360 px).
- The progress line shows only when the current key is a step.
- "Status und Verlauf" is not part of the stepper: it is a link in the lead's
  status line, `aria-current="page"` on its own page.
- `top` and the `.stepper:not(.stepper-top)` rules are unchanged.

## Lead navigation (used by e2e)

- `navigation` "Schritte des Leads" with five links whose names start with
  Prüfen, Anschreiben, Freigabe, Paket, Vorbereitung, followed by the state
  word in parentheses. The link "Status und Verlauf" sits in the status line
  (`openStatusAndHistory(page)` in `e2e/flows.ts`).
- `gotoLeadStep(page, name)` in `e2e/flows.ts` is unchanged: Playwright
  matches link names by substring, so "Paket" finds "Paket (offen)".

## Vorbereitung (`src/ui/lead/PreparationStep.tsx`)

- `h1` "Vorbereitung auf das Gespräch".
- Region "Nächster Termin": date and time; onsite place or company address
  labeled "Firmenanschrift" or "Kein Ort bekannt"; online link (new tab);
  without appointment the hint by status (research R5).
- Region "Deine Notizen": formatted note or "Noch keine Notizen."; button
  "Notiz schreiben" (empty) or "Bearbeiten: Deine Notizen"; editor with
  label "Deine Notizen", count "n von 5.000 Zeichen", "Speichern",
  "Verwerfen"; success "Notiz gespeichert." / "Notiz gelöscht.".
- Then the 005 sections read-only (contract
  `specs/005-lead-pruefen-lesen/contracts/review-sections.md`), process and
  research only when not empty.
