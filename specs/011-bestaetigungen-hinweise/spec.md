# Feature Specification: Kandidu – Bestätigungen und Hinweise zuverlässig

**Feature Branch**: `011-bestaetigungen-hinweise`

**Created**: 2026-12-13

**Status**: Accepted (C3, 2026-12-15)

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: Auftrag des Koordinators (Chat 2026-12-13), Feature 011 „Bestätigungen und Hinweise zuverlässig“, aus drei Backlog-Punkten. Owner-Entscheidung (wörtlich): „Alles wie empfohlen, 1 und 2 parallel starten“. (1) Abgeschnittene Bestätigungen in der ganzen App: alle Bestätigungen mit dem Fokus-Muster aus 010 (c) finden, den Fehler je Bestätigung mit einem Test belegen, der ohne den Fix scheitert, und einheitlich beheben. (2) Der Text beim Löschen eines Leads nennt die Vorbereitungsnotiz (006 C1 N3). (3) Leere Hinweis-Bereiche stehen im Barrierefreiheitsbaum, bevor ihr Text kommt, ohne leer Platz zu belegen.

## Overview

Drei kleine Fehler, die die ganze App betreffen, am Stand `41fd5c3`
nachgeprüft:

- **(a) Bestätigungen sind unten abgeschnitten.** Die App fragt an 14 Stellen
  in einer Box auf der Seite nach, bevor sie etwas löscht, ersetzt oder
  zurücknimmt. Bei 12 dieser Boxen springt der Fokus beim Öffnen auf einen
  Button der Box. Liegt der Button dabei nur halb im Fenster, schiebt der
  Browser nur ihn ins Bild, und der untere Rand der Box bleibt abgeschnitten.
  Feature 010 hat das nur für das Löschen eines Leads behoben. Zwei weitere
  Boxen bewegen den Fokus gar nicht; sie können ganz oder teilweise unter dem
  Fensterrand erscheinen.
- **(b) Der Lösch-Text für Leads verschweigt die Vorbereitungsnotiz.** Wer
  einen Lead löscht, löscht auch dessen Notiz zur Vorbereitung (Feature 006).
  Der Text sagte das kurz, wurde aber zurückgenommen, weil er (a) häufiger
  machte.
- **(c) Screenreader können Hinweise verpassen.** Die zwei Hinweis-Bereiche der
  App (Erfolg, etwa „Gespeichert.“, und Fehler) sind leer ganz ausgeblendet.
  Manche Screenreader beobachten einen Bereich nur, wenn er schon da ist,
  bevor sein Text kommt, und lesen den ersten Hinweis dann nicht vor.

Was die App fragt, speichert und anzeigt, bleibt gleich; nur (b) ändert einen
Text.

## Clarifications

Keine offenen Fragen. Der Auftrag legt Umfang und Text fest; Annahmen unten.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Jede Bestätigung ist beim Öffnen ganz zu sehen (Priority: P1)

Die Person öffnet eine Bestätigung, etwa „Vorlage entfernen“ oder „Projekt
löschen“, und sieht die ganze Box mit Text und beiden Buttons, egal wo die
Box auf der Seite liegt. Der Fokus bleibt dort, wo er heute hinspringt.

**Why this priority**: Eine abgeschnittene Bestätigung vor dem Löschen wirkt
kaputt und versteckt, was verloren geht. Die anderen beiden Punkte hängen
davon ab oder sind kleiner.

**Independent Test**: Für jede Bestätigung das Fenster so wählen, dass ihr
Fokus-Button (oder ihr unterer Rand) beim Öffnen halb außerhalb läge, öffnen
und prüfen, dass die Box ganz im Fenster steht und der Fokus wie bisher sitzt.

**Acceptance Scenarios**:

1. **Given** eine Seite mit einer Bestätigung, deren Fokus-Button beim Öffnen
   nur halb im Fenster läge, **When** die Person die Bestätigung öffnet,
   **Then** steht die ganze Box im Fenster, mit etwas Abstand zum Rand, und
   der Fokus liegt auf demselben Button wie heute.
2. **Given** eine Bestätigung, die den Fokus nicht bewegt („Antwort trotzdem
   einfügen“, „Sicherung ersetzen“), **When** sie unter dem Fensterrand
   erscheinen würde, **Then** rollt die Seite so weit, dass die ganze Box zu
   sehen ist, und der Fokus bleibt, wo er war.
3. **Given** eine geöffnete Bestätigung, **When** die Person „Abbrechen“
   wählt, **Then** geht der Fokus wie heute zurück.
4. **Given** eine Box, die höher ist als das Fenster, **When** sie sich öffnet,
   **Then** bleibt der Button mit dem Fokus sichtbar.

---

### User Story 2 - Der Lösch-Text für Leads sagt alles, was verloren geht (Priority: P2)

Die Person löscht einen Lead und liest in der Bestätigung, dass auch seine
Notiz zur Vorbereitung gelöscht wird.

**Why this priority**: Eine Lösch-Bestätigung muss vollständig sagen, was
verschwindet. Erst US1 macht den längeren Text ohne Abschneiden möglich.

**Independent Test**: Bestätigung zum Löschen eines Leads öffnen, Text lesen;
in jeder Darstellung der Lead-Liste steht die Box ganz im Fenster.

**Acceptance Scenarios**:

1. **Given** ein Lead, **When** die Person „Löschen“ wählt, **Then** nennt der
   Text Verlauf, Kommentare, die Notiz zur Vorbereitung, die Pakete und, wenn
   vorhanden, das hochgeladene Anschreiben-PDF.
2. **Given** der längere Text, **When** die Bestätigung des letzten Leads in
   Karten, kompakter oder voller Tabelle öffnet, **Then** steht sie ganz im
   Fenster.

---

### User Story 3 - Screenreader lesen jeden Hinweis vor (Priority: P2)

Die Person nutzt einen Screenreader, speichert etwas und hört „Gespeichert.“,
auch beim ersten Hinweis nach dem Laden der Seite. Ein Fehlerhinweis wird
ebenso vorgelesen.

**Why this priority**: Ohne vorgelesenen Hinweis weiß die Person nicht, ob das
Speichern geklappt hat (Konstitution V, zugängliche Rückmeldung).

**Independent Test**: Seite laden; die beiden Hinweis-Bereiche stehen leer im
Barrierefreiheitsbaum und sind 0 px hoch; nach dem Speichern trägt derselbe
Bereich den Text.

**Acceptance Scenarios**:

1. **Given** eine frisch geladene Seite ohne Hinweis, **When** ein Werkzeug
   den Barrierefreiheitsbaum liest, **Then** enthält er den leeren
   Erfolgs-Bereich (Status) und den leeren Fehler-Bereich (Alert).
2. **Given** die leeren Bereiche, **When** die Seite angezeigt wird, **Then**
   belegen sie keinen Platz: Überschrift und Inhalt stehen an derselben Stelle
   wie heute.
3. **Given** ein leerer Erfolgs-Bereich, **When** die Person speichert,
   **Then** erscheint „Gespeichert.“ in genau diesem Bereich, wie heute
   gestaltet.

### Edge Cases

- Bestätigung in einer seitlich scrollenden Box (Lead-Liste): auch die Box
  rollt so, dass die Bestätigung ganz zu sehen ist.
- Bestätigung, die schon ganz zu sehen ist: Die Seite rollt nicht.
- Fenster mit 360 px Breite und 200 % Text: Box höher als das Fenster → der
  Fokus-Button bleibt sichtbar (US1 AS4).
- Erfolgs-Hinweis einer anderen Seite (006 FR-012): Der Bereich bleibt leer
  und belegt keinen Platz.
- Neuer Hinweis, während ein alter steht: wie heute ersetzt.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Jede Bestätigungsbox der App (Liste in plan.md) MUSS beim
  Öffnen ganz im Fenster stehen, mit mindestens 1 rem Abstand zum Fensterrand,
  wenn die Box in das Fenster passt.
- **FR-002**: Der Fokus beim Öffnen und beim Abbrechen MUSS derselbe bleiben
  wie heute; Bestätigungen ohne Fokuswechsel bewegen den Fokus weiterhin
  nicht.
- **FR-003**: Ist eine Box höher als das Fenster, MUSS der Button mit dem
  Fokus nach dem Öffnen sichtbar sein.
- **FR-004**: Steht die Box schon mit dem Abstand aus FR-001 im Fenster, DARF
  die Seite nicht rollen.
- **FR-005**: Alle Bestätigungen MÜSSEN dieselbe Lösung nutzen; die
  Sonderlösung der Lead-Liste aus 010 geht darin auf.
- **FR-006**: Der Lösch-Text eines Leads MUSS die Notiz zur Vorbereitung
  nennen (Wortlaut in plan.md), auch wenn der Lead keine Notiz hat.
- **FR-007**: Die beiden Hinweis-Bereiche der App MÜSSEN leer im
  Barrierefreiheitsbaum stehen (Rolle Status bzw. Alert) und DÜRFEN leer
  keinen Platz belegen.
- **FR-008**: Ein Hinweis MUSS im schon vorhandenen Bereich erscheinen, ohne
  dass der Bereich neu entsteht, und genauso aussehen wie heute.

### Key Entities

Keine neuen Daten. Gespeichert wird nichts anderes als heute.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Für jede der 13 Bestätigungen außer der Lead-Liste gibt es einen
  Test, der am Stand `41fd5c3` scheitert (Box abgeschnitten oder außerhalb)
  und mit der Änderung besteht; für jede steht das Ergebnis in
  `docs/STATUS.md`. Die Lead-Liste ist seit 010 behoben; ihr Test besteht
  weiter mit der gemeinsamen Lösung.
- **SC-002**: Diese Tests bestehen zehnmal hintereinander ohne Wiederholung.
- **SC-003**: Die Lösch-Bestätigung des letzten Leads steht mit dem neuen Text
  in Karten, kompakter und voller Tabelle ganz im Fenster (bei 1280×720 und
  360 px Breite).
- **SC-004**: Auf einer frisch geladenen Seite findet ein Test genau einen
  leeren Status- und einen leeren Alert-Bereich, beide 0 px hoch; am Stand
  `41fd5c3` findet er keinen.
- **SC-005**: Die Überschrift der Startseite, eines Leads und der
  Einrichtung steht mit leeren Bereichen pixelgleich zum Stand `41fd5c3`.
- **SC-006**: Alle bestehenden Tests bestehen (`pnpm verify`); geänderte
  Tests suchen gezielter, prüfen aber dasselbe.

## Assumptions

- Gemeint sind die Bestätigungsboxen auf der Seite (Klasse `confirm`). Die
  Box „Kopieren hat nicht geklappt“ im Prompt-Schritt ist keine Bestätigung,
  sondern ein Hinweis mit Ausweg, und bleibt unverändert. Die Browser-Frage
  beim Verlassen ungesicherter Änderungen ist ein Dialog des Browsers.
- Der Lösch-Text nennt die Notiz immer, wie die übrigen Teile des Textes, die
  ebenfalls unabhängig von ihrer Anzahl genannt werden.
- Der Lösch-Text für Projekte auf der Startseite nennt die Notizen der Leads
  ebenfalls nicht. Das ist nicht beauftragt und geht als Frage an den
  Koordinator.
- Geprüft wird in Chromium (Desktop und Pixel 7), wie bisher. Ob ein echter
  Screenreader den ersten Hinweis jetzt vorliest, prüft dieses Feature nicht
  an einem Gerät; es stellt die bekannte Voraussetzung her.

## Out of Scope

- Andere Rückmeldungen, die mit ihrem Text erscheinen (Fehler an Feldern,
  Upload-Fehler, Banner); sie entstehen mit Text und sind nicht leer
  ausgeblendet.
- Datumsformate und die Seite „Status und Verlauf“ (Feature 012).
