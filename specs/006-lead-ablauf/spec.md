# Feature Specification: Kandidu – Ablauf im Lead: echter Stand, Vorbereitung, Verlauf

**Feature Branch**: `006-lead-ablauf`

**Created**: 2026-12-02

**Status**: C1 implemented, gate pending

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Nach der Freigabe ändert sich die Darstellung unter Prüfen auf Read-only. Das macht Sinn, aber ich habe das heute erst zufällig gesehen, weil man ja normal nicht zurück geht. Sollte nach Paket nicht noch sowas wie 'Vorbereitung' kommen. Weiterhin ist 'Verlauf' nicht wirklich ein 'Step' im Prozess, oder sehe ich das falsch." (Chat 2026-12-02) sowie die Befunde U07–U12 des [UX-Reviews vom 2026-12-02](../../docs/ux-review/2026-12-02.md).

## Overview

Ein Lead hat heute fünf Schritte: Prüfen, Anschreiben, Freigabe, Paket,
Verlauf. Die Leiste markiert Schritte nach ihrer Position als erledigt, nicht
nach dem Stand des Leads. „Verlauf“ ist kein Arbeitsschritt, sondern die
Nachverfolgung nach dem Versand; dort liegt auch der Wechsel auf „Versendet“.
Nach dem ZIP-Download sagt nichts, wohin die Bewerbung geht und wie es
weitergeht. Wer zu einem Gespräch eingeladen wird, muss sich Unternehmen,
Termin und Ort aus mehreren Seiten zusammensuchen. Die Lese-Ansicht des
freigegebenen Leads findet nur, wer zu Schritt 1 zurückgeht.

Dieses Feature ordnet den Ablauf: Die Schritte zeigen den echten Stand, das
Paket führt zu „Versendet“, danach folgt die Vorbereitung auf das
Vorstellungsgespräch, und Status mit Verlauf ist ein eigener Bereich des Leads.
Zustände und erlaubte Wechsel des Lebenszyklus (001 US6) bleiben gleich. Neu
gespeichert wird nur eine Notiz zur Vorbereitung je Lead.

## Clarifications

### Session 2026-12-02

- Q: Was ist mit „Vorbereitung“ nach „Paket“ gemeint: ein Schritt zum Versenden oder die Vorbereitung auf ein Gespräch? → A: Die Vorbereitung auf ein Vorstellungsgespräch: „die wesentlichen Infos zum Unternehmen aus der ‚Prüfen‘ Phase, Adresse für das Gespräch, ggf. eigene Notizen“ (Owner, Chat 2026-12-02). Ein eigener Schritt „Versenden“ entfällt; wohin die Bewerbung geht und „Als versendet markieren“ stehen im Schritt „Paket“ (US6, Vorschlag aus dem Review).

### Session 2026-12-09

- Q: Soll die Schrittleiste „als Nächstes“ statt „aktuell“ sagen? Im Review bleibt der Ring auf „Prüfen“, auch wenn man auf „Freigabe“ steht (Empfehlung: annehmen und den Ring so lassen). → A: „Ja annehmen und so lassen“ (Owner, Chat 2026-12-09, über den Koordinator). Die Leiste nennt den Stand jedes Schritts „erledigt“, „als Nächstes“ oder „offen“; „aktuell“ meint nur noch die geöffnete Seite.
- Q: Ship-Modus für 006? → A: „auto-merge“ (Owner, Chat 2026-12-09); 006 shippt nach dem Merge von 008 C2.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Die Schrittleiste zeigt den echten Stand (Priority: P1)

Die Person sieht an der Schrittleiste, was für diesen Lead wirklich erledigt
ist, was als Nächstes ansteht und was noch nicht geht.

**Why this priority**: Die Leiste ist die Orientierung im Lead. Heute zeigt sie
vor der Freigabe „Freigabe“ als erledigt, sobald man „Paket“ öffnet (U07).

**Independent Test**: Neuen Lead öffnen und jeden Schritt aufrufen, ohne etwas
zu tun; dann freigeben, Paket laden, als versendet markieren und die Leiste
nach jedem Schritt prüfen.

**Acceptance Scenarios**:

1. **Given** ein Lead im Review, **When** die Person „Paket“ öffnet, **Then**
   ist „Freigabe“ nicht als erledigt markiert.
2. **Given** ein freigegebener Lead, **When** die Person die Leiste ansieht,
   **Then** ist „Freigabe“ erledigt und der nächste offene Schritt als nächster
   erkennbar.
3. **Given** ein Schritt, der noch nicht möglich ist, **When** die Person ihn
   öffnet, **Then** nennt die Seite den Grund und führt mit einer klar
   platzierten Schaltfläche zum fehlenden Schritt.
4. **Given** ein Lead, der in den Review zurückgeholt wurde, **When** die
   Person die Leiste ansieht, **Then** gilt „Freigabe“ wieder als offen.
5. **Given** ein Screenreader, **When** die Leiste gelesen wird, **Then** ist
   der Stand jedes Schritts (erledigt, als Nächstes, offen) als Text erkennbar, nicht
   nur an der Farbe.

---

### User Story 2 - Vorbereitung auf das Vorstellungsgespräch (Priority: P1)

Nach „Paket“ folgt „Vorbereitung“. Dort findet die Person vor einem Gespräch
alles auf einer Seite: das Wesentliche zum Unternehmen aus dem Schritt
„Prüfen“, den Termin mit Ort oder Link und ihre eigenen Notizen.

**Why this priority**: Wunsch des Owners (Clarification 2026-12-02). Heute
stehen diese Angaben verteilt im Formular von „Prüfen“ (nach der Freigabe als
Rohtext) und im Verlauf; für Notizen zum Gespräch gibt es keinen Ort.

**Independent Test**: Lead versenden, eine Einladung mit Termin vor Ort
eintragen, „Vorbereitung“ öffnen: Unternehmen, Stelle, Ansprechperson,
Recherche und Bewerbungsprozess sind lesbar, der Termin steht mit Ort oben;
eine Notiz schreiben, Seite neu laden.

**Acceptance Scenarios**:

1. **Given** ein Lead, **When** die Person „Vorbereitung“ öffnet, **Then**
   sieht sie Firma, Stelle, Ansprechperson mit Kontaktdaten, Website und
   Original-Ausschreibung als Links sowie „Recherche“ und „Bewerbungsprozess“
   formatiert zum Lesen.
2. **Given** eine Einladung mit Termin vor Ort, **When** die Person die Seite
   öffnet, **Then** stehen Datum, Uhrzeit und der eingetragene Ort oben; ist
   kein Ort eingetragen, steht dort die Firmenanschrift, als solche bezeichnet.
3. **Given** eine Einladung zu einem Online-Gespräch, **When** die Person die
   Seite öffnet, **Then** stehen Datum, Uhrzeit und der Link zum Anklicken
   oben.
4. **Given** mehrere Einladungen, **When** die Person die Seite öffnet,
   **Then** steht der nächste kommende Termin oben; vergangene Termine stehen
   im Verlauf.
5. **Given** kein Termin, **When** die Person die Seite öffnet, **Then** sagt
   die Seite das und führt zum Eintragen einer Einladung, sobald der Stand des
   Leads sie erlaubt.
6. **Given** die Seite, **When** die Person eine Notiz schreibt und speichert,
   **Then** steht die Notiz nach dem Neuladen und nach dem Wiederherstellen
   einer Sicherung wieder da.
7. **Given** ein Lead, der noch nicht versendet ist, **When** die Person
   „Vorbereitung“ öffnet, **Then** kann sie die Angaben lesen und Notizen
   schreiben; die Seite sagt, dass ein Termin erst nach dem Versand
   eingetragen wird.

---

### User Story 3 - Status und Verlauf als eigener Bereich (Priority: P2)

Status ändern, Verlauf und Kommentare sind von jedem Schritt des Leads aus
erreichbar und zählen nicht mehr als Schritt. Die Leiste endet mit der
Vorbereitung.

**Why this priority**: Macht die Leiste ehrlich (nur Arbeitsschritte) und
Kommentare schon im Review nutzbar. Baut auf US1 und US2 auf.

**Independent Test**: In jedem Schritt Status und Verlauf öffnen; Kommentar im
Review hinzufügen; nach dem Versand „Einladung zum Gespräch“ setzen und den
letzten Wechsel rückgängig machen.

**Acceptance Scenarios**:

1. **Given** irgendein Schritt eines Leads, **When** die Person „Status und
   Verlauf“ wählt, **Then** erreicht sie Statuswechsel, Verlauf und Kommentare.
2. **Given** die Schrittleiste, **When** die Person sie liest, **Then** enthält
   sie nur Arbeitsschritte; „Verlauf“ ist kein nummerierter Schritt mehr.
3. **Given** ein gespeichertes Lesezeichen auf die bisherige Verlaufsseite,
   **When** die Person es öffnet, **Then** landet sie bei Status und Verlauf.
4. **Given** der Bereich, **When** die Person Status oder Kommentare ändert,
   **Then** gelten dieselben Regeln wie heute (erlaubte Wechsel, Datum,
   Rückgängig).

---

### User Story 4 - Ein Lead öffnet sich dort, wo es weitergeht (Priority: P2)

Öffnet die Person einen Lead aus der Liste, landet sie beim nächsten sinnvollen
Schritt für seinen Stand, nicht immer bei „Prüfen“. Die Angaben des Leads zum
Nachlesen sind von dort mit einem Klick erreichbar.

**Why this priority**: Die Lese-Ansicht wird sonst nur zufällig gefunden (U09).

**Independent Test**: Je einen Lead im Review, freigegeben, versendet und
abgeschlossen aus der Liste öffnen und die Zielseite prüfen.

**Acceptance Scenarios**:

1. **Given** ein Lead im Review, **When** die Person ihn aus der Liste öffnet,
   **Then** landet sie bei „Prüfen“.
2. **Given** ein freigegebener, noch nicht versendeter Lead, **When** die
   Person ihn öffnet, **Then** landet sie beim Paket.
3. **Given** ein versendeter Lead oder einer mit Einladung, **When** die Person
   ihn öffnet, **Then** landet sie bei „Vorbereitung“.
4. **Given** ein abgeschlossener Lead (Zusage, Absage, Zurückgezogen,
   Fehlgeschlagen), **When** die Person ihn öffnet, **Then** landet sie bei
   Status und Verlauf.
5. **Given** ein Lead außerhalb des Reviews, **When** die Person seine Angaben
   nachlesen will, **Then** erreicht sie die Lese-Ansicht mit einem Klick unter
   einem Namen, der zum Lesen passt.

---

### User Story 5 - Ruhiger Kopfbereich, Meldungen zur richtigen Zeit (Priority: P3)

Projekt, Firma, Rücksprung und Status stehen kompakt über dem Inhalt, der
Status als Plakette. Eine Erfolgsmeldung verschwindet, wenn die Person die
Seite wechselt.

**Why this priority**: Feinschliff mit spürbarer Wirkung auf dem Handy (U10)
und gegen irreführende Meldungen (U11).

**Independent Test**: Lead bei 360 px öffnen und die Höhe bis zur Überschrift
messen; etwas speichern, zu einer anderen Seite wechseln, Meldung ist weg.

**Acceptance Scenarios**:

1. **Given** eine Erfolgsmeldung, **When** die Person zu einer anderen Seite
   wechselt, **Then** ist die Meldung dort nicht mehr sichtbar.
2. **Given** eine Fehlermeldung zu einem fehlgeschlagenen Speichern, **When**
   die Person die Seite wechselt, **Then** gelten die bisherigen Regeln für
   Fehler unverändert.
3. **Given** ein Lead bei 360 px, **When** die Person ihn öffnet, **Then**
   beginnt die Überschrift des Schritts deutlich weiter oben als heute.
4. **Given** der Kopfbereich, **When** die Person den Status sucht, **Then**
   steht er als Plakette mit dem Statuswort neben Firma und Projekt.

---

### User Story 6 - Vom Paket zu „Versendet“ (Priority: P2)

Im Schritt „Paket“ sieht die Person, wohin die Bewerbung geht (Portal-Link,
E-Mail-Adresse oder Anschrift, Frist, Hinweise), und markiert den Lead dort mit
Datum als versendet.

**Why this priority**: Heute endet der Arbeitsfluss mit einem Download; der
entscheidende Wechsel auf „Versendet“ liegt im Verlauf (U08). Vorschlag aus dem
Review, nicht aus dem Brief des Owners.

**Independent Test**: Lead freigeben, Paket laden: Bewerbungsweg mit klickbarem
Ziel sichtbar; mit Datum als versendet markieren; Status und Verlauf zeigen den
Wechsel.

**Acceptance Scenarios**:

1. **Given** ein freigegebener Lead mit Bewerbungsweg „Online-Portal“, **When**
   die Person „Paket“ öffnet, **Then** sieht sie den Portal-Link zum Anklicken,
   die Frist und die Hinweise.
2. **Given** Bewerbungsweg „E-Mail“ oder „Post“, **When** die Person „Paket“
   öffnet, **Then** sieht sie die E-Mail-Adresse bzw. die Anschrift, an die
   auch das Anschreiben adressiert ist.
3. **Given** ein freigegebener Lead, **When** die Person im Paket „Als
   versendet markieren“ mit einem Datum wählt, **Then** wechselt der Lead auf
   „Versendet“, der Wechsel steht im Verlauf, und die Seite führt zur
   Vorbereitung.
4. **Given** ein versendeter Lead, **When** die Person „Paket“ öffnet, **Then**
   zeigt die Seite das Versanddatum; das Paket bleibt herunterladbar.

### Edge Cases

- Lead „Zurückgezogen“ oder „Fehlgeschlagen“ aus dem Review heraus: Die Leiste
  zeigt keinen nächsten Schritt; Status und Verlauf erklären den Stand.
- „Letzten Statuswechsel rückgängig machen“ von „Versendet“ auf „Bereit zum
  Versenden“: Die Leiste zeigt „Paket“ wieder als Nächstes; die Notiz zur
  Vorbereitung bleibt erhalten.
- Bewerbungsweg „Sonstiges“ oder ohne Ziel (kein Link, keine Adresse): Das
  Paket sagt, dass kein Ziel hinterlegt ist, und verweist auf die Angaben des
  Leads.
- Das Paket wurde nie heruntergeladen: „Als versendet markieren“ bleibt möglich
  (Versand kann außerhalb von Kandidu erfolgt sein).
- Termin vor Ort ohne Ort und Lead ohne Firmenanschrift: Die Vorbereitung sagt,
  dass kein Ort bekannt ist.
- Leere Recherche oder leerer Bewerbungsprozess: Der Abschnitt entfällt in der
  Vorbereitung, statt leer zu stehen.
- Notiz mit ungespeicherter Änderung: Beim Verlassen der Seite warnt Kandidu
  wie bei anderen ungespeicherten Eingaben.
- Meldung, die durch einen Seitenwechsel selbst entsteht (z. B. „Lead
  freigegeben“ mit Wechsel der Ansicht), bleibt auf der Zielseite sichtbar.
- Sehr lange Projekt- und Firmennamen im Kopfbereich umbrechen, ohne seitliches
  Scrollen.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1): Die Schrittleiste MUST jeden Schritt nach dem Stand des
  Leads als erledigt, als Nächstes oder offen zeigen, nicht nach der Position der
  geöffneten Seite.
- **FR-002** (US1): Der Stand jedes Schritts MUST als Text für Screenreader
  verfügbar sein und sichtbar nicht nur durch Farbe unterscheidbar sein.
- **FR-003** (US1): Ein Schritt, dessen Voraussetzung fehlt, MUST den Grund
  nennen und zum fehlenden Schritt führen.
- **FR-004** (US2): Nach „Paket“ MUST „Vorbereitung“ folgen. Die Seite zeigt
  zum Lesen: Firma, Stelle, Ansprechperson mit Kontaktdaten, Website und
  Original-Ausschreibung als klickbare Links sowie „Recherche“ und
  „Bewerbungsprozess“ formatiert.
- **FR-005** (US2): „Vorbereitung“ MUST den nächsten kommenden Gesprächstermin
  mit Datum, Uhrzeit und Ort bzw. Link zuoberst zeigen; fehlt bei einem Termin
  vor Ort der Ort, zeigt sie die Firmenanschrift und bezeichnet sie so. Ohne
  Termin führt sie zum Eintragen einer Einladung.
- **FR-006** (US2): Die Person MUST je Lead eine Notiz zur Vorbereitung
  schreiben, ändern und leeren können, in jedem Stand des Leads.
- **FR-007** (US3): Status ändern, Verlauf und Kommentare MUST von jedem
  Schritt des Leads erreichbar sein und nicht als nummerierter Schritt
  erscheinen.
- **FR-008** (US3): Die bisherige Adresse der Verlaufsseite MUST weiter
  funktionieren.
- **FR-009** (US3): Zustände, erlaubte Wechsel, Datierung, Rückgängig und
  Kommentare MUST unverändert gelten (001 US6).
- **FR-010** (US4): Ein Lead, der aus der Lead-Liste geöffnet wird, MUST beim
  nächsten sinnvollen Schritt für seinen Stand erscheinen.
- **FR-011** (US4): Für einen Lead außerhalb des Reviews MUST die Lese-Ansicht
  seiner Angaben mit einem Klick erreichbar sein und einen Namen tragen, der
  nicht „bearbeiten“ enthält.
- **FR-012** (US5): Erfolgsmeldungen MUST beim Wechsel auf eine andere Seite
  verschwinden; Meldungen, die mit dem Wechsel entstehen, erscheinen auf der
  Zielseite.
- **FR-013** (US5): Der Kopfbereich eines Leads MUST Projekt, Firma, Rücksprung
  zur Lead-Liste und Status kompakt zeigen; der Status steht als Plakette mit
  dem Statuswort.
- **FR-014**: Alle neuen und geänderten Bereiche MUST per Tastatur bedienbar
  sein und bei 360 px ohne seitliches Scrollen auskommen.
- **FR-015** (US6): „Paket“ MUST für einen freigegebenen Lead Bewerbungsweg,
  Ziel (Portal-Link, E-Mail-Adresse oder Anschrift), Frist und Hinweise des
  Leads zeigen; Links sind klickbar.
- **FR-016** (US6): In „Paket“ MUST die Person den Lead mit Datum als versendet
  markieren können; es gilt derselbe Statuswechsel wie im Verlauf.
- **FR-017** (US2): Die Notiz zur Vorbereitung MUST in der Sicherung enthalten
  sein, mit dem Lead gelöscht werden und nie in einen Prompt gelangen. Leads
  und Sicherungen ohne Notiz bleiben unverändert gültig.

### Key Entities

- **Notiz zur Vorbereitung** (neu): freier Text je Lead, optional, von der
  Person geschrieben. Gehört zum Lead wie Kommentare, ist aber ein fortlaufend
  bearbeiteter Text ohne Datum.
- „Erledigt“ je Schritt wird aus dem vorhandenen Stand des Leads abgeleitet
  (Status, vorhandene Unterlagen), nicht zusätzlich gespeichert. Der Termin in
  der Vorbereitung ist die bestehende Einladung aus dem Verlauf.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Für jeden der acht Zustände eines Leads zeigt die Schrittleiste
  auf jeder Seite denselben Stand der Schritte.
- **SC-002**: Nach dem Paket-Download markiert die Person den Lead mit
  höchstens zwei Handlungen als versendet, ohne die Seite zu verlassen.
- **SC-003**: Vor einem Gespräch stehen Termin, Ort oder Link, die Angaben zum
  Unternehmen und die eigenen Notizen auf einer Seite; nach dem Öffnen von
  „Vorbereitung“ ist dafür kein weiterer Klick nötig.
- **SC-004**: Bei 360 px beginnt die Überschrift des Lead-Schritts höchstens
  320 px unter dem oberen Seitenrand (heute rund 510 px).
- **SC-005**: Nach einem Seitenwechsel ist keine Erfolgsmeldung der vorherigen
  Seite sichtbar.
- **SC-006**: Die automatische Barrierefreiheitsprüfung findet auf allen
  Lead-Seiten keinen Befund.
- **SC-007**: Ein Lead und eine Sicherung aus der Zeit vor dem Update lassen
  sich unverändert öffnen bzw. importieren.

## Assumptions

- Die Schrittleiste lautet: Prüfen, Anschreiben, Freigabe, Paket,
  Vorbereitung.
- „Erledigt“ bedeutet: „Prüfen“, „Anschreiben“ und „Freigabe“ mit der Freigabe;
  „Paket“ ab Status „Versendet“ (ob das Paket heruntergeladen wurde, speichert
  Kandidu nicht). „Vorbereitung“ ist ab „Versendet“ als Nächstes dran und
  gilt mit Zusage oder Absage als erledigt.
- Alle Schritte bleiben anklickbar; ein noch nicht möglicher Schritt erklärt
  sich, statt gesperrt zu sein.
- Es gibt eine Notiz je Lead, nicht je Termin. Sie wird wie „Recherche“ als
  Markdown geschrieben und formatiert gezeigt und ist höchstens 5 000 Zeichen
  lang.
- „Vorbereitung“ zeigt die Angaben aus „Prüfen“ nur zum Lesen; geändert werden
  sie weiter im Review. Die Darstellung übernimmt sie von der Lese-Ansicht aus
  Feature 005; dieses Feature setzt 005 voraus.
- Eine Einladung wird weiter über den Statuswechsel „Einladung zum Gespräch“
  eingetragen; „Vorbereitung“ führt dorthin.
- Die Schrittleisten von Einrichtung und Projekt bleiben unverändert.

## Out of Scope

- Versand durch Kandidu (E-Mail, Portal), Erinnerungen an Fristen oder Termine,
  Kalender-Export, Routenplanung.
- Vom Sprachmodell erzeugte Gesprächsfragen oder Checklisten.
- Neue Zustände oder Wechsel im Lebenszyklus.
- Der Projektschritt „Links“ (Befund U21) und die Seite „Daten“ (U22).
