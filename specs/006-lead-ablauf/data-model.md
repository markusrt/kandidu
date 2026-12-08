# Data model: 006 Ablauf im Lead

## Lead (changed)

| Field | Type | Rule |
| --- | --- | --- |
| preparationNote | `string?` | new, optional. Markdown text of the person, trimmed, 1–5 000 characters when present; absent = no note. Writable in every status (FR-006). Not used by prompts (FR-017). |

- Domain: `LEAD_LIMITS.preparationNote = 5000`;
  `setPreparationNote(lead, text, now)` trims, removes the field for an empty
  text, throws `LeadError("lead-invalid")` above the limit, sets `updatedAt`.
- Storage: `leadSchema` gets `preparationNote: z.string().min(1).max(5000).optional()`.
  `SCHEMA_VERSION` stays 2: every existing record and backup stays valid
  (SC-007); a backup with a note validates as v2 (research R4).
- Backup, import, lead deletion: unchanged code; the field travels inside the
  lead record.
- Undo, "Zurück in den Review", status changes: keep the note (edge case).

## Derived, not stored

- Step state per work step: `leadStepStates(lead)` (research R1).
- Landing step for the lead list: `landingStep(lead)` (US4, C2):
  `review` → `pruefen`; `ready` → `paket`; `sent`, `interview` →
  `vorbereitung`; terminal → `verlauf`.
- Appointment on "Vorbereitung": the existing interview entries
  (`nextInterview`).
