# Feature Specification: Kandidu – Lösch-Texte nennen, was wirklich gelöscht wird

**Feature Branch**: `013-loesch-texte`

**Created**: 2026-12-28

**Status**: Accepted (C3, 2026-12-29)

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: Auftrag des Koordinators (Chat 2026-12-28): „Lösch-Texte nennen, was wirklich gelöscht wird“, aus zwei Punkten des 011-Reviews. Owner-Entscheidung (Chat 2026-12-15, wörtlich, auf die Empfehlung, beide Punkte als ein kleines Feature im leichten Ablauf zu bauen): „Okay“. (1) Der Lösch-Text eines Projekts auf der Startseite sagt nicht, dass die Vorbereitungsnotizen der Leads mit gelöscht werden; er soll dem Muster des Lead-Texts folgen, der seit 011 „seine Notiz zur Vorbereitung“ nennt. (2) Der Lösch-Text eines Leads nennt auch Teile, die es nicht gibt („0 Kommentare“, eine Notiz oder Pakete, die fehlen); er soll nur nennen, was vorhanden ist, und Zahlen richtig beugen („1 Kommentar“, „2 Kommentare“). Was erhalten bleibt, bleibt im Text. Die Bestätigung steht seit 011 beim Öffnen ganz im Fenster; ein längerer Text darf das nicht brechen.

## Overview

Vor dem Löschen fragt Kandidu nach, und der Text der Nachfrage zählt auf,
was verloren geht. Heute stimmen beide Aufzählungen nicht mit den Daten
überein:

- **Lead löschen** (Lead-Liste): „Lead „Muster AG“ endgültig löschen?
  Entfernt werden: der Lead mit seinem Verlauf, 0 Kommentare, seine Notiz zur
  Vorbereitung, seine Pakete. …“ steht auch bei einem Lead, der weder
  Kommentare noch Notiz noch Pakete hat.
- **Projekt löschen** (Startseite): „… Entfernt werden: das Projekt mit
  seinen Links, 0 gespeicherte Antworten und 0 Leads mit Verlauf,
  Kommentaren, Paketen und Anschreiben-PDFs. …“ Die Vorbereitungsnotizen der
  Leads fehlen, obwohl sie mit gelöscht werden, und ein neues Projekt ohne
  Links, Antworten und Leads bekommt dieselbe lange Liste.

Nach diesem Feature nennt jede Nachfrage genau die Teile, die vorhanden sind,
mit richtig gebeugten Zahlen. Was gelöscht wird, ändert sich nicht; nur der
Text sagt es jetzt richtig. Der Satz über das, was erhalten bleibt, bleibt
unverändert.

## Clarifications

Keine offenen Fragen. Die genauen Formulierungen legt diese Spec fest (FR-002,
FR-004). Im UX-Review (Koordinator, 2026-12-28) blieben Pakete und Links
gezählt; der Projekt-Text bekam zwei Sätze im Nominativ statt einer Liste,
die Nominativ und Dativ mischte („das Projekt mit 2 Links, 1 gespeicherte
Antwort … 2 Kommentaren“).

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Lead löschen nennt nur, was der Lead hat (Priority: P1)

Wer einen Lead löscht, liest in der Nachfrage genau die Teile dieses Leads,
die verloren gehen: immer den Lead mit seinem Verlauf, dazu Kommentare, die
Notiz zur Vorbereitung, Pakete und das hochgeladene Anschreiben-PDF nur dann,
wenn es sie gibt. Zahlen stehen in der richtigen Form.

**Why this priority**: Der heutige Text ist bei fast jedem frischen Lead
falsch („0 Kommentare“, eine Notiz, die es nicht gibt). Ein Lösch-Text, der
Dinge aufzählt, die es nicht gibt, macht auch die richtigen Angaben
unglaubwürdig.

**Independent Test**: In der Lead-Liste einen frisch übernommenen Lead und
einen Lead mit Kommentaren, Notiz, Paket und Anschreiben-PDF löschen wollen;
jeweils den Text der Nachfrage mit FR-002 vergleichen, abbrechen.

**Acceptance Scenarios**:

1. **Given** ein frisch übernommener Lead „Muster AG“ ohne Kommentar, Notiz,
   Paket und Anschreiben-PDF, **When** die Person „Löschen“ wählt, **Then**
   lautet die Nachfrage „Lead „Muster AG“ endgültig löschen? Entfernt wird:
   der Lead mit seinem Verlauf. Profil, Vorlagen, Nachweise und das
   Lebenslauf-PDF bleiben erhalten.“
2. **Given** ein Lead mit 2 Kommentaren, einer Notiz zur Vorbereitung,
   2 Paketen und hochgeladenem Anschreiben-PDF, **When** die Person „Löschen“
   wählt, **Then** lautet die Nachfrage „Lead „Muster AG“ endgültig löschen?
   Entfernt werden: der Lead mit seinem Verlauf, 2 Kommentare, seine Notiz zur
   Vorbereitung, 2 Pakete und das hochgeladene Anschreiben-PDF. Profil,
   Vorlagen, Nachweise und das Lebenslauf-PDF bleiben erhalten.“
3. **Given** ein Lead mit genau 1 Kommentar und sonst nichts, **When** die
   Person „Löschen“ wählt, **Then** heißt es „Entfernt werden: der Lead mit
   seinem Verlauf und 1 Kommentar.“
4. **Given** eine offene Nachfrage, **When** sie erscheint, **Then** steht
   sie wie seit 011 ganz im Fenster, der Fokus liegt auf „Abbrechen“, und
   Abbrechen und Löschen verhalten sich wie bisher.

---

### User Story 2 - Projekt löschen nennt alles, was mit den Leads verschwindet (Priority: P2)

Wer ein Projekt löscht, liest in der Nachfrage das Projekt, seine Links, die
gespeicherten Antworten und die Leads mit ihrem Verlauf, dann in einem
zweiten Satz, was an den Leads hängt, einschließlich der Notizen zur
Vorbereitung, jeweils mit Anzahl und nur, wenn vorhanden.

**Why this priority**: Das Projekt-Löschen entfernt am meisten auf einmal;
die Notizen zur Vorbereitung sind eigener Text der Person und fehlen heute in
der Aufzählung. P2, weil es seltener vorkommt als das Löschen eines Leads.

**Independent Test**: Auf der Startseite ein neues, leeres Projekt und ein
Projekt mit Links, Antwort und Leads (mit Kommentar, Notiz, Paket,
Anschreiben-PDF) löschen wollen; jeweils den Text mit FR-004 vergleichen,
abbrechen; bei 360 und 1280 px steht die Nachfrage ganz im Fenster.

**Acceptance Scenarios**:

1. **Given** ein neues Projekt „Ausbildung 2027“ ohne Links, Antworten und
   Leads, **When** die Person „Löschen“ wählt, **Then** lautet die Nachfrage
   „Projekt „Ausbildung 2027“ endgültig löschen? Entfernt wird: das Projekt.
   Profil, Vorlagen, Nachweise und das Lebenslauf-PDF bleiben erhalten.“
2. **Given** ein Projekt mit 2 Links, 1 gespeicherten Antwort und 3 Leads,
   die zusammen 2 Kommentare, 1 Notiz zur Vorbereitung, 2 Pakete und
   1 Anschreiben-PDF haben, **When** die Person „Löschen“ wählt, **Then**
   lautet die Nachfrage „Projekt „Ausbildung 2027“ endgültig löschen?
   Entfernt werden: das Projekt, 2 Links, 1 gespeicherte Antwort und 3 Leads
   mit ihrem Verlauf. Mit ihnen werden auch 2 Kommentare, 1 Notiz zur
   Vorbereitung, 2 Pakete und 1 Anschreiben-PDF gelöscht. Profil, Vorlagen,
   Nachweise und das Lebenslauf-PDF bleiben erhalten.“
3. **Given** ein Projekt mit 1 Link, 1 Antwort und 1 Lead ohne weitere
   Teile, **When** die Person „Löschen“ wählt, **Then** heißt es „Entfernt
   werden: das Projekt, 1 Link, 1 gespeicherte Antwort und 1 Lead mit seinem
   Verlauf.“ ohne zweiten Satz; hat dieser Lead 1 Kommentar, folgt „Mit ihm
   wird auch 1 Kommentar gelöscht.“
4. **Given** die längste dieser Nachfragen, **When** sie bei 360 px oder
   1280 px Breite erscheint, **Then** steht sie ganz im Fenster mit Abstand
   zum unteren Rand (011 FR-001), der Fokus liegt auf „Abbrechen“.

---

### Edge Cases

- Ein Lead hat immer einen Verlauf (beim Übernehmen entsteht der erste
  Eintrag); „der Lead mit seinem Verlauf“ und „mit ihrem/seinem Verlauf“
  stehen daher immer.
- Eine Notiz zur Vorbereitung gilt als vorhanden, wenn sie gespeichert ist;
  ein leeres Feld speichert keine Notiz (006 FR-006).
- Große Zahlen stehen mit deutschem Tausenderpunkt („1.000 Kommentare“), wie
  die übrigen Zahlen der App.
- Projekt- und Firmennamen können lang sein; die Nachfrage bricht um und
  bleibt im Fenster (011).
- Einen Lead löscht man nur in der Lead-Liste, ein Projekt nur auf der
  Startseite; andere Lösch-Nachfragen (Kommentar, Lebenslauf-PDF, Nachweise,
  Vorlagen) ändern sich nicht.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Die Nachfrage zum Löschen eines Leads nennt nur Teile, die der
  Lead hat, in dieser Reihenfolge: der Lead mit seinem Verlauf (immer), die
  Kommentare (ab 1), die Notiz zur Vorbereitung (wenn gespeichert), die
  Pakete (ab 1), das hochgeladene Anschreiben-PDF (wenn vorhanden).
- **FR-002**: Wortlaut der Lead-Nachfrage: „Lead „{Firma}“ endgültig
  löschen? {Verb}: {Liste}. Profil, Vorlagen, Nachweise und das
  Lebenslauf-PDF bleiben erhalten.“ Listenteile: „der Lead mit seinem
  Verlauf“, „1 Kommentar“ / „{n} Kommentare“, „seine Notiz zur Vorbereitung“,
  „1 Paket“ / „{n} Pakete“, „das hochgeladene Anschreiben-PDF“. {Verb} ist
  „Entfernt wird“ bei einem Teil, sonst „Entfernt werden“. Die Teile stehen
  mit Komma, die letzten zwei mit „und“ („A, B und C“).
- **FR-003**: Die Nachfrage zum Löschen eines Projekts nennt nur Teile, die
  vorhanden sind: das Projekt (immer), seine Links (ab 1), die gespeicherten
  Antworten (ab 1), die Leads (ab 1) mit ihrem Verlauf; in einem zweiten
  Satz, zusammengezählt über alle Leads, Kommentare, Notizen zur
  Vorbereitung, Pakete, Anschreiben-PDFs (jeweils ab 1). Ohne diese Teile
  fällt der zweite Satz weg. Beide Sätze stehen im Nominativ (UX-Review S1,
  Koordinator 2026-12-28).
- **FR-004**: Wortlaut der Projekt-Nachfrage: „Projekt „{Titel}“ endgültig
  löschen? {Verb}: {Liste}.[ Mit {ihm|ihnen} {wird|werden} auch {Teile}
  gelöscht.] Profil, Vorlagen, Nachweise und das Lebenslauf-PDF bleiben
  erhalten.“ Listenteile: „das Projekt“, „1 Link“ / „{n} Links“, „1
  gespeicherte Antwort“ / „{n} gespeicherte Antworten“, „1 Lead mit seinem
  Verlauf“ / „{n} Leads mit ihrem Verlauf“. {Teile} der Leads: „1 Kommentar“
  / „{n} Kommentare“, „1 Notiz zur Vorbereitung“ / „{n} Notizen zur
  Vorbereitung“, „1 Paket“ / „{n} Pakete“, „1 Anschreiben-PDF“ / „{n}
  Anschreiben-PDFs“. „Mit ihm“ bei 1 Lead, sonst „Mit ihnen“; „wird“, wenn
  die Leads zusammen genau ein solches Teil haben, sonst „werden“. {Verb}
  und die Verbindung mit Komma und „und“ wie FR-002, für beide Listen.
- **FR-005**: Alle Wörter und Zahlenformen der Nachfragen kommen aus dem
  Nachrichtenkatalog (de-DE); Zahlen mit deutscher Zahlenformatierung, die
  Verbindung der Teile mit der Listenformatierung der Sprache (Konstitution
  XII).
- **FR-006**: Was gelöscht wird, ändert sich nicht; Lösch-Ablauf, Fokus
  („Abbrechen“ beim Öffnen, zurück zum Lösch-Knopf beim Abbrechen), die
  Ansage als Hinweis und die Erfolgsmeldung bleiben wie bisher. Die
  Nachfrage steht beim Öffnen weiter ganz im Fenster (011 FR-001), auch mit
  dem längsten Text aus FR-004, bei 360 und 1280 px Breite.

### Key Entities

- **Lead** (unverändert): Verlauf, Kommentare, Notiz zur Vorbereitung,
  Pakete, hochgeladenes Anschreiben-PDF.
- **Projekt** (unverändert): Links, gespeicherte Antworten, Leads.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Für jede Kombination der fünf Lead-Teile (vorhanden oder
  nicht, Anzahl 1 oder mehr) entspricht der Text der Lead-Nachfrage FR-002;
  kein Text enthält „0 “ oder einen Teil, den der Lead nicht hat.
- **SC-002**: Für ein leeres Projekt, ein Projekt mit je genau einem Teil und
  ein Projekt mit mehreren Teilen entspricht der Text der Projekt-Nachfrage
  FR-004; Notizen zur Vorbereitung erscheinen, sobald ein Lead eine hat.
- **SC-003**: Die vier Texte aus den Akzeptanzszenarien US1 1–2 und US2 1–2
  stehen in der laufenden App wortgleich in der Nachfrage.
- **SC-004**: Die volle Projekt-Nachfrage (US2 Szenario 2) und die volle
  Lead-Nachfrage (US1 Szenario 2) stehen bei 360 und 1280 px Breite beim
  Öffnen ganz im Fenster, mit mehr als 15 px Abstand zum unteren Rand; die
  vorhandenen 011-Tests bleiben grün.

## Assumptions

- Die Zahlenform „1 Paket“ / „2 Pakete“ ersetzt das bisherige „seine
  Pakete“, damit alle gezählten Teile gleich aussehen; die Notiz und das
  Anschreiben-PDF gibt es pro Lead höchstens einmal und behalten ihre Form
  mit „seine“ / „das hochgeladene“.
- Die Links eines Projekts werden mitgezählt, weil ein neues Projekt noch
  keine hat; „das Projekt mit seinen Links“ wäre sonst wieder ein Teil, den
  es nicht gibt (Prinzip aus Punkt 2 des Auftrags). Pakete und Links zählen
  bestätigt der Koordinator im UX-Review (2026-12-28).
- Der Antwort-Entwurf und der Kontext eines Projekts gehören zu „das
  Projekt“ und werden nicht eigens genannt (wie bisher).
- Nur die Sprache de-DE wird ausgeliefert; eine weitere Sprache bräuchte
  eigene Regeln für Fall und Mehrzahl, die der Katalog kapselt.

## Out of Scope

- Andere Lösch-Nachfragen (Kommentar, Lebenslauf-PDF, Nachweise, Vorlagen,
  Daten zurücksetzen, Sicherung ersetzen).
- Was beim Löschen entfernt wird, und der Satz über das, was erhalten
  bleibt.
- Aussehen und Verhalten der Bestätigungen (011).
