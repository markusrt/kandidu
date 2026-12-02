# UI Contract: 008-einstieg-einrichtung

What each affected screen shows per state. Text is final only in
`src/ui/i18n/de.ts`; wording here is indicative. "Primary" = the one button
styled as the main action (default `button` / `.button`); all other actions
use `secondary`.

## Release (`…/freigabe`, US5)

Open (status review):

| Cover letter source | Shown |
| --- | --- |
| upload | file line; "Erzeugte Fassung verwenden …" if the browser can generate |
| own / demo, no gaps | "Anschreiben: wird beim Paket aus deiner Vorlage / aus der Demo-Vorlage erzeugt, mit dem Datum des Erstellungstags." |
| own / demo, gaps | gap list with `{Name}` codes and link "Zum Anschreiben" |
| none | "Dieser Browser kann keine PDFs erzeugen. Lade das Anschreiben als PDF hoch." |

| CV source | Shown |
| --- | --- |
| upload | file line (+ "hat Vorrang vor der Vorlage" if the browser can generate) |
| own | "Lebenslauf: wird beim Paket aus deiner Vorlage erzeugt …" |
| demo | "Lebenslauf: wird beim Paket aus der Demo-Vorlage erzeugt …" plus warning: example text, replace before a real application, link "Zu den Vorlagen" |
| none | warning "kann keine PDFs erzeugen", link to the CV step |

Release succeeds when cover letter source is upload or a template without
gaps, CV source is not `none`, and the box is ticked. Missing items are listed
as today. Released view: the same source lines, the demo CV warning, and the
drift warning.

## Package (`…/paket`, US5)

- "Aus deiner Vorlage erzeugt, mit heutigem Datum: …" for `own` kinds and
  "Aus der Demo-Vorlage erzeugt, mit heutigem Datum: …" for `demo` kinds.
- Demo CV warning with link to the templates step when the CV is used.
- Drift warning when a recorded hash differs (also demo ↔ own).
- No "fehlt" block for missing templates (unreachable, research R2);
  no-engine and enable-engine paths unchanged.

## CV step (`#/einrichtung/lebenslauf`, US5 texts, US4 heading)

- Without upload: says the package generates the CV from the own template, or
  from the demo template with example text.
- Delete prompt: says what the package uses afterwards (own template, demo
  template with example text, or nothing in a browser that cannot generate).
- US4: heading "Lebenslauf (PDF optional)" with an own template that can
  generate, else "Lebenslauf-PDF"; stepper label "Lebenslauf".

## Start page (`#/`, US1, US2)

- Order and primary action per data-model "Start page mode".
- Intro: ≤3 sentences; ordered list of four steps (einrichten; Stellen
  recherchieren lassen; prüfen und Anschreiben erzeugen; Paket versenden und
  verfolgen); terms Projekt, Lead, Sprachmodell (one sentence each); what
  never goes into the prompt.
- Intro link with projects: "So funktioniert Kandidu" → `#/so-funktionierts`.
- Setup list: one entry per SetupItem with name, state as text badge
  (erledigt / offen / empfohlen), one sentence (purpose and next action, by
  source), and a link to the exact setup step. Hidden when required items are
  done.

## Templates (`#/einrichtung/vorlagen`, US3)

- Intro names the benefit: own look, PDFs Kandidu generates with the day's date.
- Demo card: "Aktiv: Demo-Vorlage"; numbered steps 1 download demo, 2 adapt in
  Word or LibreOffice, 3 upload; step 1 is primary until the demo was
  downloaded in this visit, then the upload.
- Own card: "Eigene Vorlage aktiv: Name, Datum" first; primary "Vorlage
  ersetzen" (file picker); download and remove secondary; used placeholders in
  a closed `<details>`.
- "Platzhalter" leaves the main navigation; `#/platzhalter` stays.

## Profile, prompt (US4)

- Profile: street on its own row; PLZ and Ort side by side; phone and e-mail
  side by side. One primary "Speichern und weiter" (saves, then templates
  step); unsaved guard unchanged.
- Prompt step after copying: one sentence what to do in the model and what to
  bring back, then the existing link to the response step.
