# UI contract: review sections (for 005 and 006)

Module `src/ui/lead/LeadSections.tsx` and `src/ui/lead/LeadLinks.tsx` export
one component per section. Each takes `{ lead: Lead }` and renders a
`<section>` with an `h2` and a read view. Without `ReviewEditProvider`
(`src/ui/lead/reviewEdit.tsx`) above it, a section is read-only: no buttons, no
fields. 006 "Vorbereitung" renders the ones it needs without a provider.

| Component | Heading | Read view |
| --- | --- | --- |
| `LeadLinks` | Links | one row per fixed link and source: label, link (new tab) |
| `PositionSection` | Stelle | title, reference, location, start, type; text in the letter |
| `CompanySection` | Unternehmen | name, address lines |
| `ContactSection` | Ansprechperson | name line, role, e-mail, phone |
| `ApplicationSection` | Bewerbungsweg | channel, e-mail, recipient of the letter, differing postal address, deadline, notes |
| `MarkdownSection` (`field: "process" \| "research"`) | Bewerbungsprozess / Recherche | formatted Markdown |
| `MotivationSection` | Motivationsteil | paragraphs, count, warning |
| `SalutationSection` | Briefanrede | suggestion or own salutation |

Rules:
- Empty optional values are not rendered (FR-012); an empty section says so in
  one line.
- With the provider: "Bearbeiten: <section>" opens the editor; "Speichern"
  saves only the section's keys; "Verwerfen" restores the read view; focus
  returns to "Bearbeiten" (FR-016).
- Visible labels and roles (used by e2e): section `region` named by its
  heading; buttons "Bearbeiten" with accessible name "Bearbeiten: <Name>";
  link rows: links open in a new tab and are named by their visible text.
