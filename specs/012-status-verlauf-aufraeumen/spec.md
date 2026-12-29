# Feature Specification: Kandidu – Status und Verlauf aufräumen

**Feature Branch**: `012-status-verlauf-aufraeumen`

**Created**: 2026-12-13

**Status**: Accepted (C3, 2026-12-15)

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: Auftrag des Koordinators (Chat 2026-12-13): „Status und Verlauf aufräumen“, aus zwei Backlog-Punkten. Owner-Entscheidung (wörtlich): „Alles wie empfohlen, 1 und 2 parallel starten“. (1) Ein Datumsformat für die ganze App; heute stehen „01.12.2026“ und „1. Dezember 2026“ nebeneinander, Beispiel des Koordinators an den Owner: „1. Dez. 2026“. Uhrzeiten bleiben, wo sie heute stehen; ein Datum in einem Eingabefeld bleibt bei der Browser-Darstellung. (2) Die Karte „Aktueller Stand“ auf „Status und Verlauf“ fällt weg, weil sie nur das Status-Abzeichen darüber wiederholt (006, local-review N3). Sie ist heute das Fokusziel nach einer Statusänderung; die Spec braucht ein neues Fokusziel, die Änderung wird weiter angesagt, ein e2e-Test belegt Fokus und Ansage.

## Clarifications

### Session 2026-12-13

- Q: Soll auch die Tabelle der Lead-Liste die neue Form zeigen? Gemessen
  kostet sie dort etwa 20 px: Mit langen Namen erscheinen alle Spalten erst
  ab 1020 statt 1000 px (009 SC-002), bei drei üblichen Leads ab 850 statt
  820 px. (Empfehlung A: ja, eine Form in der ganzen App, 009 SC-002 heißt
  dann „ab 1020 px“; B: die Tabelle behält „14.01.2027, 10:30“ und
  „13.12.2026“ wie 007 FR-005) → A (Owner, Chat 2026-12-15, über den
  Koordinator, wörtlich): „Alles wie empfohlen“. Die Tabelle zeigt dieselbe
  Form; 009 SC-002 heißt jetzt „alle Spalten ab 1020 px“ (FR-003).

### Session 2026-12-15

- Q: Werden die Auswahlpunkte „Vor Ort“/„Online“ auf „Status und Verlauf“
  (am Desktop 702 px breit, Beschriftung 12 px, schon vor 012) in 012
  mitbehoben? (Empfehlung des Koordinators: ja, dieselbe Seite) → A (Owner,
  wörtlich): „Alles wie empfohlen“ (FR-011).

## Overview

Die App zeigt Daten heute in drei Schreibweisen: „01.12.2026“ (Versanddatum im
Paket, letzte Aktivität in der Lead-Liste, Hochladezeitpunkte), „1. Dezember
2026“ (Verlauf, Kommentare, Einladungen) und „14.01.2027, 10:30“ (nächster
Termin in der Tabelle der Lead-Liste). Auf einer Seite stehen so „Versendet am
01.12.2026.“ und im Verlauf „1. Dezember 2026“ für denselben Tag.

Dieses Feature wählt **eine** Schreibweise: Tag, abgekürzter Monat, Jahr,
also „1. Dez. 2026“, mit Uhrzeit „14. Jan. 2027, 10:30“. Begründung:

- Der Monatsname ist eindeutig und schneller gelesen als eine Monatszahl;
  „01.12.“ und „12.01.“ verwechselt man leicht.
- Die Form ist kaum länger als die Zahlenform (12 statt 10 Zeichen bei
  „1. Dez. 2026“, höchstens 14 bei „30. Sept. 2026“) und viel kürzer als die
  lange Form (bis 18 Zeichen bei „30. September 2026“, mit Uhrzeit bis 28).
  Bei 360 px passt sie in jede Zeile, in der heute ein Datum steht.
- Sie ist die deutsche Standard-Kurzform von `Intl` („medium“ mit
  Monatsnamen), also ohne eigene Regeln übersetzbar (Konstitution XII).
- Gängige Screenreader lesen „Dez.“ als „Dezember“.

Zweitens fällt auf „Status und Verlauf“ die Karte „Aktueller Stand“ weg. Ihr
Satz „Aktuell: Versendet“ wiederholt das Status-Abzeichen, das auf jeder
Lead-Seite direkt über der Schrittleiste steht. Die Karte zeigt aber auch die
nächste Einladung; dieser Satz bleibt, ohne Karte, direkt unter der
Überschrift. Nach einer Statusänderung bekommt die Seitenüberschrift „Status
und Verlauf“ den Fokus, die Seite zeigt Meldung und neues Abzeichen, und die
Meldung wird wie bisher angesagt.

Gespeichert wird nichts Neues; gespeicherte Daten bleiben unverändert.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Jedes Datum sieht gleich aus (Priority: P1)

Die Person liest überall in der App dieselbe Schreibweise für ein Datum,
etwa „1. Dez. 2026“: im Paket („Versendet am 1. Dez. 2026.“), im Verlauf, bei
Kommentaren, Einladungen, in der Lead-Liste, auf der Startseite und bei
hochgeladenen Dateien.

**Why this priority**: Zwei Schreibweisen für denselben Tag auf benachbarten
Seiten wirken wie zwei verschiedene Tage und kosten Vertrauen in die Angaben.

**Independent Test**: Einen Lead als versendet am 1. 12. 2026 markieren, eine
Einladung und einen Kommentar eintragen, dann Paket, Verlauf, Vorbereitung,
Lead-Liste (Karten und Tabelle) und Startseite öffnen und jede Datumsangabe
mit der Schreibweise „1. Dez. 2026“ bzw. „14. Jan. 2027, 10:30“ vergleichen.

**Acceptance Scenarios**:

1. **Given** ein Lead, versendet am 1. 12. 2026, **When** die Person „Paket“
   und dann „Status und Verlauf“ öffnet, **Then** steht an beiden Stellen
   „1. Dez. 2026“.
2. **Given** eine Einladung am 14. 1. 2027 um 10:30, **When** die Person
   Verlauf, Vorbereitung, Startseite und Lead-Liste (Karten und Tabelle)
   öffnet, **Then** steht überall „14. Jan. 2027, 10:30“.
3. **Given** eine hochgeladene Datei (Lebenslauf, Nachweis, Vorlage) oder eine
   eingelesene Antwort, **When** die Person ihren Hochladezeitpunkt liest,
   **Then** steht dort das Datum in derselben Schreibweise und die Uhrzeit wie
   bisher.
4. **Given** ein Datumsfeld (Datum des Statuswechsels, Versanddatum,
   Kommentar-Datum, Datum und Uhrzeit der Einladung), **When** die Person es
   ausfüllt, **Then** zeigt es das Datum wie bisher so, wie der Browser es
   darstellt.

---

### User Story 2 - Nach einer Statusänderung zeigt die Seite den neuen Stand ohne doppelte Karte (Priority: P2)

Die Person öffnet „Status und Verlauf“ und sieht unter der Überschrift gleich
„Status ändern“, ohne eine Karte, die nur den Status aus dem Abzeichen
wiederholt. Nach einer Statusänderung steht der Fokus auf der Überschrift,
Meldung und neues Abzeichen sind zu sehen, und ein Screenreader sagt die
Änderung an.

**Why this priority**: Die doppelte Karte schiebt die eigentliche Aufgabe der
Seite, den Status zu ändern, auf dem Handy um eine Bildschirmhöhe nach unten.
Ohne neues Fokusziel verlöre die Tastatur nach der Änderung den Fokus, weil
der gedrückte Button verschwindet.

**Independent Test**: Auf „Status und Verlauf“ per Tastatur „Versendet“
wählen und prüfen, dass die Überschrift „Status und Verlauf“ den Fokus hat,
die Statusmeldung „Status geändert: Versendet.“ im Meldungsbereich steht und
Meldung und Abzeichen bei 360 px und 1280 px im sichtbaren Bereich liegen.

**Acceptance Scenarios**:

1. **Given** die Seite „Status und Verlauf“, **When** sie öffnet, **Then**
   gibt es keine Karte „Aktueller Stand“ und keinen Satz „Aktuell: …“; das
   Abzeichen nennt den Status.
2. **Given** eine künftige Einladung, **When** die Seite öffnet, **Then** steht
   „Nächste Einladung: …“ mit Zeitpunkt und Ort direkt unter der Überschrift.
3. **Given** ein Statuswechsel per Tastatur oder Maus, **When** er gespeichert
   ist, **Then** hat die Überschrift „Status und Verlauf“ den Fokus, das
   Abzeichen zeigt den neuen Status, und die Meldung „Status geändert: …“
   steht im Meldungsbereich, der sie ansagt.
4. **Given** ein Statuswechsel bei 360 px, nachdem die Person zu den Buttons
   gescrollt hat, **When** er gespeichert ist, **Then** liegen Meldung,
   Abzeichen und Überschrift im sichtbaren Bereich.
5. **Given** eine eingetragene Einladung, **When** sie gespeichert ist,
   **Then** gilt dasselbe wie in Szenario 3 und 4.
6. **Given** ein fehlgeschlagener Statuswechsel (Speichern scheitert),
   **When** die Fehlermeldung erscheint, **Then** bleibt der Fokus wie heute
   und der Status unverändert.

### Edge Cases

- Datum am Monatsanfang und -ende, einstellige Tage: „1. Dez. 2026“, ohne
  führende Null.
- Monate ohne Abkürzung (März, Mai, Juni, Juli) stehen ausgeschrieben, wie
  von `Intl` vorgegeben; „Sept.“ hat vier Buchstaben.
- Die Breite des Datums wechselt mit dem Tag: „30. Sept. 2028“ ist in der
  Tabellenschrift 94 px breit, „28. Dez. 2026“ 87 px, „1. Juli 2031“ 71 px.
  Lead-Liste und Breitengrenzen (009 SC-001 bis SC-003) gelten für jedes
  Datum (Fix 2026-12-29, T013).
- Ein Datum ohne Tageszeitzone (Statuswechsel, Kommentar, Versand) zeigt den
  gespeicherten Tag, in jeder Zeitzone des Geräts (wie heute).
- Frist und Beginn sind Freitext aus der Antwort des Sprachmodells. Ist der
  ganze Text ein gültiges Datum („31.12.2026“, „30. April 2027“), zeigt die
  App es in ihrer Form („31. Dez. 2026“, „30. Apr. 2027“). Alles andere
  („ab sofort“, „Ende Januar“, „31.02.2027“) bleibt, wie es geschrieben
  wurde. Gespeichert wird weiter der Originaltext, das Eingabefeld zeigt ihn
  unverändert.
- Text auf 200 % vergrößert: Datumsangaben umbrechen nicht mitten in einer
  Zahl.
- Eine Statusänderung, die rückgängig gemacht wird: Der Fokus geht wie heute
  auf die Überschrift des Verlaufs.
- Eine Statusänderung auf einer anderen Seite (Freigabe, Paket): Fokus und
  Meldung wie heute auf der Zielseite.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1): Jedes Datum, das die App anzeigt, MUST in der Form „Tag.
  abgekürzter Monat Jahr“ stehen, etwa „1. Dez. 2026“ (deutsche Kurzform
  mit Monatsnamen, ohne führende Null).
- **FR-002** (US1): Ein Datum mit Uhrzeit MUST als „14. Jan. 2027, 10:30“
  stehen. Uhrzeiten MUST genau dort stehen, wo sie heute stehen (Einladungen,
  Hochladezeitpunkte, Einträge ohne Datum, „rückgängig gemacht am“); keine
  kommt hinzu, keine entfällt.
- **FR-003** (US1): Die Regel gilt auch für die Lead-Liste: letzte
  Aktivität und nächster Termin in Tabelle und Karten. Die Angabe MUST in der
  Tabelle in einer Zeile stehen (007 FR-005), und Karten, kompakte und volle
  Tabelle MUST weiter nach den Regeln aus 007, 009 und 010 erscheinen. Die
  längere Form verschiebt die gemessenen Grenzen um 20 bis 30 px; mit
  langen Namen erscheinen alle Spalten ab 1020 px (009 SC-002, Owner
  2026-12-15, siehe Clarifications).
- **FR-004** (US1): Datumsfelder zur Eingabe MUST unverändert bleiben
  (Browser-Darstellung).
- **FR-005** (US1): Daten in erzeugten Dokumenten (Platzhalter „Datum“ und
  „Geburtsdatum“ im Anschreiben) MUST unverändert bleiben. Frist und Beginn
  aus der Antwort des Sprachmodells MUST in der Anzeige in der Form aus
  FR-001 stehen, wenn der ganze Text ein gültiges Datum der Form „TT.MM.JJJJ“
  oder „T. Monat JJJJ“ ist; jeder andere Text MUST wörtlich stehen bleiben.
  Gespeicherter Text und Eingabefeld bleiben unverändert (UX-Review C3, S1).
- **FR-006** (US2): „Status und Verlauf“ MUST ohne die Karte „Aktueller
  Stand“ und ohne den Satz „Aktuell: …“ erscheinen.
- **FR-007** (US2): Gibt es eine künftige Einladung, MUST der Satz „Nächste
  Einladung: …“ mit Zeitpunkt und Ort direkt unter der Seitenüberschrift
  stehen.
- **FR-008** (US2): Nach einem gespeicherten Statuswechsel oder einer
  gespeicherten Einladung auf „Status und Verlauf“ MUST die Seitenüberschrift
  „Status und Verlauf“ den Fokus bekommen.
- **FR-009** (US2): Die Meldung „Status geändert: …“ MUST nach dem Wechsel im
  ansagenden Meldungsbereich stehen, und Meldung, Status-Abzeichen und
  Überschrift MUST bei 360 px und 1280 px im sichtbaren Bereich liegen.
- **FR-011** (US2): Die Auswahlpunkte „Vor Ort“ und „Online“ MUST bei 360
  und 1280 px als Kreis in normaler Größe erscheinen, die Beschriftung
  daneben in einer Zeile (Owner 2026-12-15).
- **FR-010**: Alle Lead-Seiten und die Lead-Liste MUST bei 360 px ohne
  seitliches Scrollen auskommen, per Tastatur bedienbar bleiben und die
  automatische Barrierefreiheitsprüfung ohne Befund bestehen.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** (US1): In einem Ablauf über Paket, Verlauf, Vorbereitung,
  Startseite, Lead-Liste (Karten und Tabelle) und die Hochlade-Seiten steht
  jede Datumsangabe in der Form aus FR-001/FR-002; keine Angabe in der Form
  „01.12.2026“ oder „1. Dezember 2026“ bleibt.
- **SC-002** (US1): Die Tests aus 007, 009 und 010 zu Breiten und Darstellung
  der Lead-Liste bestehen mit der neuen Schreibweise. Geändert sind nur die
  Datumstexte und, nach der Entscheidung des Owners (Clarifications), die
  Breitengrenzen aus 009 SC-001/SC-002 (alle Spalten ab 850 bzw. 1020 px).
  Die Tests laufen mit fester Uhr am Tag mit dem breitesten Datum („30.
  Sept. 2028“), damit ihr Ergebnis nicht vom echten Datum abhängt (Fix
  2026-12-29, T013).
- **SC-003** (US2): Ein e2e-Test belegt nach einem Statuswechsel per Tastatur
  bei 360 px und 1280 px: Fokus auf der Überschrift, Meldung im
  Meldungsbereich, Meldung und Abzeichen im sichtbaren Bereich. Er scheitert
  auf dem Stand vor diesem Feature.
- **SC-004** (US2): Auf „Status und Verlauf“ beginnt „Status ändern“ bei
  360 px ohne Einladung mindestens 80 px weiter oben als heute.
- **SC-005**: `pnpm verify` besteht.

## Assumptions

- „Das Datum“ meint Daten, die die App selbst formatiert, und Frist oder
  Beginn, wenn sie nur aus einem Datum bestehen (FR-005).
- Das Anschreiben folgt der Briefnorm (DIN 5008) und behält „18. Oktober
  2026“ und „30.04.2001“; es ist ein Dokument, keine Ansicht der App.
- Die Lead-Liste misst ihre Darstellung (007, 009, 010) und hat keine festen
  Schwellen in Pixeln. Die etwas längere Datumsform kann die Tabelle früher
  kompakt werden lassen; 009 SC-002 (volle Tabelle ab 1000 px mit langen
  Namen) ist der Prüfstein. Hält er nicht, legt der Agent dem Owner die Frage
  mit Empfehlung vor, statt die Regel zu ändern.
- Wie die Meldung technisch angesagt wird (Meldungsbereich, Ausblenden leerer
  Bereiche), ändert Feature 011, das parallel läuft. Dieses Feature nutzt den
  bestehenden Meldungsbereich und prüft nach dem Rebase auf 011 erneut.
- Belegt wird in Chromium; ob jeder Screenreader die Meldung ansagt, prüft
  der Test über den Meldungsbereich, nicht mit einem echten Screenreader.

## Out of Scope

- Datumsfelder zur Eingabe und ihre Browser-Darstellung.
- Daten im Anschreiben und in anderen erzeugten Dateien (Dateinamen).
- Frist und Beginn, wenn sie mehr als ein Datum enthalten, und andere
  Freitexte aus der Antwort des Sprachmodells.
- Weitere Sprachen als de-DE.
- Die Live-Regionen der App und Bestätigungen (Feature 011).
- Weitere Änderungen an „Status und Verlauf“ (Reihenfolge der Bereiche,
  Texte von Verlauf und Kommentaren).
