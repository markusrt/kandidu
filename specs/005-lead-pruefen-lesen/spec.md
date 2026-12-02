# Feature Specification: Kandidu – Lead prüfen: erst lesen, bei Bedarf bearbeiten

**Feature Branch**: `005-lead-pruefen-lesen`

**Created**: 2026-12-02

**Status**: Draft

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Seite …/pruefen: Links sollten einfach klickbar und bei Bedarf editierbar sein, die dreizeilige Darstellung ist zu groß und zu luftig. Quellen der Recherche: eine Zeile pro Quelle mit einem klickbaren editierbaren Link genügt. Postanschrift für die Bewerbung (falls abweichend): hat die Tester oft verwirrt, sie haben nochmal ihre Adresse eingetragen; braucht man nur im Einzelfall. Markdown (Bewerbungsprozess, Recherche, Motivationsteil): als Markdown gerendert und erst auf Klick editierbar." (Chat 2026-12-02) sowie die Befunde U01–U06 und U09 des [UX-Reviews vom 2026-12-02](../../docs/ux-review/2026-12-02.md).

## Overview

Im Schritt „Prüfen“ (`…/pruefen`) kontrolliert die Person, was das Sprachmodell
zu einer Stelle gefunden hat. Sie liest vor allem und korrigiert einzelne
Angaben. Heute ist die Seite ein einziges Eingabeformular: bei 1280 px Breite
6250 px hoch, jeder Link drei Zeilen, Markdown als Rohtext, eine
Speichern-Schaltfläche ganz unten. Nach der Freigabe lässt sich die Vorschau der
Markdown-Texte gar nicht mehr einschalten.

Dieses Feature dreht die Seite um: Sie zeigt die Angaben zum Lesen und macht
jeden Abschnitt auf Wunsch bearbeitbar. Welche Angaben es gibt, was gespeichert
wird und was ins Anschreiben fließt, bleibt gleich (001 FR-049 bis FR-051).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Links und Quellen in einer Zeile öffnen und ändern (Priority: P1)

Die Person sieht alle Links eines Leads als kompakte Liste: je Zeile ein Link,
dessen Text die Bezeichnung ist (bei Quellen der Titel), dahinter gedämpft der
Host der Adresse. Ein Klick öffnet den Link in einem neuen Tab. Stimmt ein Link
nicht, bearbeitet sie genau diese Zeile über das Stift-Symbol am Link.

**Why this priority**: Die Links zu prüfen ist die erste Handlung im Review und
heute der sperrigste Teil der Seite (U02).

**Independent Test**: Lead mit vier festen Links und vier Quellen öffnen; jeden
Link per Klick und per Tastatur öffnen; einen Link und einen Quellentitel
ändern, eine Quelle hinzufügen und eine entfernen; Seite neu laden.

**Acceptance Scenarios**:

1. **Given** ein Lead mit eingegebenem Link, Original-Ausschreibung,
   Bewerbungsportal und Website, **When** die Person „Prüfen“ öffnet, **Then**
   steht jeder dieser Links in einer Zeile: die Bezeichnung selbst ist der Link
   (z. B. „Bewerbungsportal“), dahinter gedämpft der Host; die rohe Adresse
   steht nicht als Text daneben. Ein Klick öffnet ihn in einem neuen Tab.
2. **Given** ein Lead mit vier Quellen, **When** die Person die Quellen ansieht,
   **Then** steht jede Quelle in einer Zeile: ihr Titel als Link mit dem Host
   dahinter, ohne Titel die (gekürzte) Adresse selbst als Link.
3. **Given** eine Zeile, **When** die Person das Stift-Symbol dieser Zeile wählt,
   **Then** werden nur deren Angaben zu Eingabefeldern, und sie kann die
   Änderung speichern oder verwerfen.
4. **Given** ein fester Link ohne Wert, **When** die Person die Liste ansieht,
   **Then** steht dort die Bezeichnung als Text mit „nicht angegeben“ und dem
   Stift-Symbol statt eines leeren Feldes.
5. **Given** eine geänderte Zeile, **When** die Person speichert und die Seite
   neu lädt, **Then** zeigt die Zeile den neuen Wert.

---

### User Story 2 - Texte gerendert lesen, per Klick bearbeiten (Priority: P1)

„Bewerbungsprozess“ und „Recherche“ erscheinen formatiert: Überschriften,
Listen, Hervorhebungen und klickbare Links. Der „Motivationsteil“ erscheint als
Absätze, so wie er ins Anschreiben kommt. Erst „Bearbeiten“ zeigt das Textfeld.

**Why this priority**: Die Recherche ist der Inhalt, den die Person beurteilt.
Rohes Markdown liest sich schlecht, und die Links darin sind nicht klickbar
(U03).

**Independent Test**: Lead mit Markdown in beiden Feldern öffnen; ohne weitere
Handlung erscheinen Überschriften, Listen und Links formatiert; einen Text
bearbeiten, speichern, verwerfen.

**Acceptance Scenarios**:

1. **Given** ein Lead mit Markdown in „Recherche“, **When** die Person „Prüfen“
   öffnet, **Then** ist der Text ohne weitere Handlung formatiert, und Links
   darin öffnen sich in einem neuen Tab.
2. **Given** ein formatierter Text, **When** die Person „Bearbeiten“ wählt,
   **Then** erscheint der Rohtext im Textfeld mit dem Hinweis auf die
   Markdown-Schreibweise.
3. **Given** ein geänderter Text, **When** die Person speichert, **Then**
   erscheint er sofort wieder formatiert; verwirft sie, steht der alte Text da.
4. **Given** der Motivationsteil, **When** die Person ihn liest, **Then** sieht
   sie die Absätze und deren Anzahl; mehr als zwei Absätze werden wie bisher
   als Warnung gemeldet.
5. **Given** ein leerer Text, **When** die Person die Seite ansieht, **Then**
   steht dort „noch kein Text“ mit „hinzufügen“.

---

### User Story 3 - Abweichende Postanschrift nur im Einzelfall (Priority: P2)

Die Person sieht, an welche Anschrift das Anschreiben adressiert ist. Eine
abweichende Postanschrift erscheint nur, wenn es wirklich eine gibt; sonst
bietet die Seite an, eine hinzuzufügen, und sagt, wofür sie gedacht ist.

**Why this priority**: Tester haben hier ihre eigene Adresse eingetragen. Eine
gefüllte Postanschrift ersetzt im Anschreiben die Firmenanschrift (U05); der
Fehler landet also im Brief.

**Independent Test**: Lead ohne Postanschrift, Lead mit Postanschrift gleich der
Firmenanschrift und Lead mit anderer Postanschrift öffnen; jeweils prüfen, was
die Seite als Empfänger zeigt und was im Anschreiben steht.

**Acceptance Scenarios**:

1. **Given** ein Lead ohne Postanschrift, **When** die Person den Bewerbungsweg
   ansieht, **Then** gibt es keine Adressfelder, sondern „Abweichende
   Postanschrift hinzufügen“ mit der Erklärung: Empfängeranschrift, nur wenn die
   Bewerbung an eine andere Adresse geht als die Firmenanschrift; nicht die
   eigene Adresse.
2. **Given** ein Lead, dessen gespeicherte Postanschrift der Firmenanschrift
   gleicht, **When** die Person die Seite ansieht, **Then** wird die Anschrift
   nicht als abweichend gezeigt.
3. **Given** ein Lead mit anderer Postanschrift, **When** die Person die Seite
   ansieht, **Then** steht sie beim Bewerbungsweg mit dem Hinweis, dass das
   Anschreiben an diese Anschrift geht.
4. **Given** ein neu erzeugter Prompt, **When** die Person ihn liest, **Then**
   verlangt er die Postanschrift nur, wenn sie von der Firmenanschrift abweicht.
5. **Given** eine Postanschrift, die der Anschrift aus dem Profil gleicht,
   **When** die Person sie speichern will, **Then** warnt Kandidu, dass dies die
   eigene Adresse ist, und speichert erst nach Bestätigung.

---

### User Story 4 - Übrige Angaben kompakt lesen und abschnittsweise ändern (Priority: P2)

Stelle, Unternehmen, Ansprechperson, Bewerbungsweg und Briefanrede erscheinen
als kurze Übersicht mit den vorhandenen Werten. Jeder Abschnitt hat
„Bearbeiten“; erst dann erscheinen seine Felder, auch die leeren.

**Why this priority**: Senkt die Seitenhöhe am stärksten (U01, U06), ist aber
weniger fehleranfällig als US1–US3.

**Independent Test**: Lead mit teils leeren Angaben öffnen; die Übersicht zeigt
nur gefüllte Werte; einen Abschnitt bearbeiten, ein Pflichtfeld leeren,
speichern.

**Acceptance Scenarios**:

1. **Given** ein Lead, **When** die Person „Prüfen“ öffnet, **Then** zeigt jeder
   Abschnitt seine gefüllten Angaben als Text; leere optionale Angaben nehmen
   keinen Platz ein.
2. **Given** ein Abschnitt, **When** die Person „Bearbeiten“ wählt, **Then**
   erscheinen alle Felder dieses Abschnitts mit Speichern und Verwerfen.
3. **Given** ein geleertes Pflichtfeld (Stellenbezeichnung, Firmenname),
   **When** die Person speichert, **Then** bleibt der Abschnitt offen und nennt
   das fehlende Feld.
4. **Given** ein offener Abschnitt mit ungespeicherter Änderung, **When** die
   Person die Seite verlassen will, **Then** warnt Kandidu wie bisher.

---

### User Story 5 - Freigegebenen Lead lesen (Priority: P3)

Nach der Freigabe zeigt dieselbe Ansicht den Lead ohne Bearbeiten: Links
klickbar, Texte formatiert, mit dem Hinweis, wie man zum Ändern in den Review
zurückkommt.

**Why this priority**: Behebt U04; folgt fast von selbst aus US1–US4.

**Independent Test**: Lead freigeben, „Prüfen“ öffnen: alles lesbar und
klickbar, keine Bearbeiten-Schaltfläche, kein Rohtext.

**Acceptance Scenarios**:

1. **Given** ein freigegebener Lead, **When** die Person die Ansicht öffnet,
   **Then** sind Markdown-Texte formatiert und alle Links klickbar.
2. **Given** ein freigegebener Lead, **When** die Person die Ansicht öffnet,
   **Then** gibt es keine Bearbeiten-Schaltflächen und keine Felder, die
   bearbeitbar aussehen; der Hinweis auf „Zurück in den Review“ bleibt.

### Edge Cases

- Ein Wert ist kein gültiger Web-Link: Er steht als Text mit Fehlerhinweis in
  der Zeile, ist nicht klickbar und lässt sich bearbeiten.
- Sehr lange Adressen: Die Zeile bleibt eine Zeile oder bricht innerhalb der
  Karte um, ohne seitliches Scrollen; die vollständige Adresse ist erreichbar.
- 20 Quellen (Höchstzahl): „Quelle hinzufügen“ ist nicht mehr verfügbar und
  sagt warum.
- Markdown mit HTML oder Skripten wird nicht ausgeführt (wie die heutige
  Vorschau).
- Mehrere Abschnitte sind gleichzeitig offen: Jeder speichert für sich; die
  Warnung vor ungespeicherten Änderungen gilt, solange einer offen und geändert
  ist.
- Speichern schlägt fehl: Der Abschnitt bleibt offen, die Eingabe bleibt
  erhalten, die Fehlermeldung erscheint wie bisher.
- Tastatur: „Bearbeiten“ ist per Tab erreichbar; nach Speichern oder Verwerfen
  liegt der Fokus wieder auf „Bearbeiten“ desselben Abschnitts.
- Postanschrift, die nur in Groß-/Kleinschreibung oder Leerzeichen von der
  Firmenanschrift abweicht, gilt als gleich.

## Clarifications

### Session 2026-12-02 (C3 gate)

- Q: Wie sollen die Links im Lesezustand aussehen? → A (Owner): „diese Links
  direkt als Links unter dem jeweiligem Label anzuzeigen und nicht das Label
  neben dem Plaintext http-Link“. Umgesetzt in der Lesart des Koordinators:
  die Bezeichnung ist der Link; der gedämpfte Host dahinter ist eine
  Empfehlung aus dem UX-Review. Vom Owner bestätigt: „Ja das passt so“
  (2026-12-02).
- Q: Wie wird eine Link-Zeile bearbeitet? → A (Owner): „ein "Stift-Icon"
  direkt am Link […] weniger Textlastig als zig "Bearbeiten" Links“. Die
  „Bearbeiten“-Schaltflächen der Abschnitte bleiben.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1–US4): „Prüfen“ MUST alle Angaben eines Leads zuerst zum Lesen
  zeigen; Eingabefelder erscheinen erst, wenn die Person einen Abschnitt oder
  eine Zeile zum Bearbeiten öffnet.
- **FR-002** (US1): Jeder feste Link und jede Quelle MUST in genau einer Zeile
  stehen (auf schmalen Bildschirmen und bei großer Schrift darf der Host unter
  die Bezeichnung rücken und eine Bezeichnung umbrechen; abgeschnitten wird sie
  nicht) und sich mit einem Klick oder per Tastatur in einem neuen Tab öffnen.
  Der Link-Text ist die Bezeichnung (feste Links) oder der Titel (Quellen, ohne
  Titel die Adresse); dahinter steht gedämpft der Host, die volle Adresse im
  Tooltip und im Bearbeiten-Feld (C3-Rückmeldung).
- **FR-003** (US1): Jede Link-Zeile MUST einzeln über ein Stift-Symbol direkt
  hinter dem Link (und seinem Host) bearbeitbar sein, auf schmalen Bildschirmen
  am rechten Zeilenrand, mit einem zugänglichen Namen je Zeile; Quellen
  lassen sich hinzufügen und entfernen. Die Regeln für gültige Links und die
  Höchstzahl von 20 Quellen gelten unverändert (001 FR-050).
- **FR-004** (US2): „Bewerbungsprozess“ und „Recherche“ MUST ohne weitere
  Handlung formatiert erscheinen; „Motivationsteil“ MUST als Absätze erscheinen.
- **FR-005** (US2): Jeder dieser Texte MUST einzeln bearbeitbar sein; beim
  Bearbeiten erscheint der Rohtext, nach dem Speichern wieder die formatierte
  Fassung.
- **FR-006** (US1, US2, US4): Jeder geöffnete Abschnitt MUST „Speichern“ und
  „Verwerfen“ anbieten; Speichern betrifft nur diesen Abschnitt.
- **FR-007** (US3): Adressfelder für eine abweichende Postanschrift MUST nur
  erscheinen, wenn eine abweichende Postanschrift gespeichert ist oder die
  Person sie hinzufügt.
- **FR-008** (US3): Eine gespeicherte Postanschrift, die der Firmenanschrift
  gleicht, MUST in der Ansicht als nicht abweichend gelten. Gespeicherte Daten
  werden dabei nicht verändert.
- **FR-009** (US3): Die Ansicht MUST zeigen, welche Anschrift im Anschreiben als
  Empfänger steht. Fehlt sie, MUST die Ansicht „Anschrift fehlt“ zeigen und
  sagen, wo sie ergänzt wird (UX-Review 005 C3, S4); FR-012 gilt für alle
  anderen leeren Angaben.
- **FR-010** (US3): Der Prompt MUST die Postanschrift nur verlangen, wenn sie
  von der Firmenanschrift abweicht. Antworten auf frühere Prompts bleiben
  einlesbar.
- **FR-011** (US3): Gleicht die eingegebene Postanschrift der Anschrift aus dem
  Profil, MUST Kandidu vor dem Speichern warnen und eine Bestätigung verlangen.
- **FR-012** (US4): Leere optionale Angaben MUST in der Lese-Ansicht keinen
  Platz einnehmen; beim Bearbeiten erscheinen alle Felder des Abschnitts.
- **FR-013** (US4): Pflichtangaben (Stellenbezeichnung, Firmenname) und alle
  bestehenden Längen- und Formatregeln MUST unverändert gelten.
- **FR-014** (US5): Für einen Lead außerhalb des Reviews MUST dieselbe
  Lese-Ansicht ohne Bearbeiten erscheinen, mit formatierten Texten und
  klickbaren Links.
- **FR-015**: Die Warnung vor ungespeicherten Änderungen MUST gelten, solange
  ein Abschnitt geöffnet und geändert ist.
- **FR-016**: Die Ansicht MUST vollständig per Tastatur bedienbar sein, den
  Fokus nach Speichern und Verwerfen nachvollziehbar setzen und Änderungen für
  Screenreader ansagen.
- **FR-017**: Gespeicherte Leads, Sicherungen und das Antwortformat des
  Sprachmodells MUST unverändert lesbar bleiben; es gibt keine neuen Angaben.

### Key Entities

Keine neuen oder geänderten Daten. Die abweichende Postanschrift bleibt die
bestehende Angabe des Bewerbungswegs; geändert wird, wann und wie sie
erscheint.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Für den Lead des UX-Reviews (vier feste Links, vier Quellen,
  Markdown in zwei Texten) ist „Prüfen“ bei 1280 px höchstens halb so hoch wie
  heute (heute 6250 px).
- **SC-002**: Jeder Link des Leads lässt sich mit einem Klick öffnen; die
  Recherche ist ohne Klick formatiert zu lesen.
- **SC-003**: Eine einzelne Angabe (z. B. ein Link) lässt sich mit höchstens
  drei Handlungen ändern: Bearbeiten, Eingabe, Speichern.
- **SC-004**: Bei einem Lead ohne abweichende Postanschrift zeigt die Seite
  keine Adressfelder zur Postanschrift.
- **SC-005**: Ein freigegebener Lead zeigt keinen Rohtext mit
  Markdown-Zeichen und kein Feld, das bearbeitbar aussieht.
- **SC-006**: Die automatische Barrierefreiheitsprüfung findet in Lese- und
  Bearbeitungszustand keinen Befund; bei 360 px scrollt nichts seitlich.
- **SC-007**: Ein Lead, der vor dem Update gespeichert wurde, zeigt nach dem
  Update dieselben Werte und erzeugt dasselbe Anschreiben.

## Assumptions

- Bearbeitet und gespeichert wird je Abschnitt (Links je Zeile), nicht mehr mit
  einer Schaltfläche für die ganze Seite. Das folgt aus „erst auf Klick
  editierbar“.
- Der Motivationsteil bleibt reiner Text mit höchstens zwei Absätzen (001); er
  wird als Absätze gezeigt, nicht als Markdown ausgewertet.
- Gleichheit von Post- und Firmenanschrift wird an Straße, PLZ und Ort
  gemessen, ohne Groß-/Kleinschreibung und Leerzeichen.
- Der geänderte Prompt gilt für neu kopierte Prompts; bestehende Leads ändern
  sich nicht.
- Der Hinweis „Prüfe vom Sprachmodell gefundene Links und Angaben …“ bleibt
  oben auf der Seite.

## Out of Scope

- Schrittleiste, Status und Kopfbereich des Leads (Feature 006).
- Neue Angaben, geändertes Antwortformat, Umstellung gespeicherter Daten.
- Ein Editor mit Formatierungsleiste für Markdown.
- Löschen gespeicherter Postanschriften, die der Firmenanschrift gleichen.
