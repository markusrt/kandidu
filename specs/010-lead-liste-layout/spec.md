# Feature Specification: Kandidu – Lead-Liste wählt ihre Darstellung zuverlässig

**Feature Branch**: `010-lead-liste-layout`

**Created**: 2026-12-09

**Status**: Implemented, C3 pending (2026-12-10)

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: Auftrag des Koordinators (Chat 2026-12-09): „Die Lead-Liste soll ihre Darstellung zuverlässig und ohne Springen wählen.“ Owner-Entscheidung (wörtlich): „5. Ja“ auf die Frage „Werden die Fehler der Lead-Liste ein eigenes Feature?“, mit der Empfehlung, die Darstellungsregeln unverändert zu lassen und jeden Fehler mit einem Test zu belegen, der ohne Wiederholung scheitert. Die Darstellungsregeln stehen fest: Kacheln auf dem Handy (Feature 007), volle Tabelle ab 1000 px mit langen Namen (Feature 009, SC-002). Dieses Feature ändert nur, wann und wie zuverlässig die Liste misst.

## Clarifications

### Session 2026-12-09

- Q: Wie lange darf die Lead-Liste höchstens unsichtbar bleiben, während sie
  auf die Schrift der App wartet? (Empfehlung 1 s; Alternativen 3 s oder gar
  nicht warten; in den Messungen des Koordinators nie über 0,4 s) → A
  (Owner, über den Koordinator, wörtlich): „Alles ok so wie du vorschlägst“.
  Damit gilt 1 s (FR-005).

## Overview

Die Lead-Liste eines Projekts zeigt Karten, eine kompakte Tabelle (ohne
„Letzte Aktivität“) oder die volle Tabelle, je nachdem, wie viel Platz sie hat
(Features 007 und 009). Drei Beobachtungen aus anderen Features, hier am Stand
`be5a901` nachgeprüft:

- **(a) Die Liste bleibt zu breit.** Bei 320 px bleibt die Liste manchmal eine
  kompakte Tabelle von rund 937 px in einer 288 px breiten Box und wechselt nie
  zu Karten; die Seite scrollt dann 633 px seitlich. Nachgestellt: 7 von 200
  Läufen des 007-Tests zu Textabständen, unter Last. Ursache: Lädt eine Schrift
  im selben Moment fertig, in dem sich die Breite ändert, misst die Liste die
  gerade sichtbare Darstellung, ordnet das Ergebnis aber einer anderen zu und
  prüft danach nicht mehr nach.
- **(b) Die Liste springt nach dem Laden.** Kommt die Schrift später als die
  Daten, zeigt die Liste zuerst eine Darstellung, die für die Ersatzschrift
  passt, und wechselt etwa 0,3 s später, wenn die Schrift da ist. Nachgestellt
  mit 300 ms verzögerter Schrift: bei drei üblichen Leads zwischen 700 und
  800 px erst kompakte, dann volle Tabelle; mit langen Namen bei 800 bis 900 px
  erst Karten, dann kompakte Tabelle oder erst kompakte, dann volle Tabelle.
- **(c) Die Lösch-Bestätigung ist unten abgeschnitten.** Öffnet die Person die
  Bestätigung zum Löschen eines Leads und liegt der Button „Abbrechen“ dabei
  nur halb im Fenster, schiebt der Browser nur diesen Button ins Bild. Der
  untere Rand der Bestätigung bleibt außerhalb, bei 1280×720 um 27 px. Das ist
  ein eigener Fehler, keine Folge von (a) oder (b): Die Darstellung wechselt
  dabei nicht. Ein längerer Text in der Bestätigung macht ihn häufiger.

Was die Liste zeigt und ab welcher Breite, bleibt gleich. Gespeichert wird
nichts Neues.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Die Liste passt nach jeder Größenänderung ins Fenster (Priority: P1)

Die Person verkleinert das Fenster, dreht ihr Tablet oder vergrößert den Text,
und die Lead-Liste wählt sofort eine Darstellung, die in ihre Box passt. Die
Seite scrollt nie seitlich, auch wenn im selben Moment eine Schrift
fertig lädt.

**Why this priority**: Eine Tabelle, die dreimal so breit ist wie das Fenster,
macht die Liste auf dem Handy unbenutzbar, und nichts außer Neuladen hilft.

**Independent Test**: Liste bei 1280 px öffnen, eine fertig geladene Schrift
und eine Verkleinerung auf 320 px im selben Moment auslösen und prüfen, dass
die Liste im nächsten Bild Karten zeigt. Dazu die Messreihe aus (a): 200 Läufe
des 007-Tests zu Textabständen unter Last.

**Acceptance Scenarios**:

1. **Given** die Liste als volle oder kompakte Tabelle, **When** eine Schrift
   fertig lädt und im selben Moment das Fenster schmaler wird, **Then** zeigt
   die Liste im nächsten Bild eine Darstellung, die in ihre Box passt.
2. **Given** die Liste bei 1280 px mit vergrößerten Text- und Wortabständen
   und einem sehr langen Firmennamen, **When** das Fenster auf 320 px schrumpft,
   **Then** zeigt die Liste Karten und die Seite scrollt nicht seitlich.
3. **Given** die Liste als Karten, **When** das Fenster wieder breit genug für
   eine Tabelle wird, **Then** wechselt sie wie bisher zur Tabelle (Regeln aus
   007 und 009).

---

### User Story 2 - Nach dem Laden springt die Liste nicht (Priority: P2)

Die Person öffnet oder lädt die Seite „Leads“ neu. Die Liste erscheint gleich
in der Darstellung, die sie behält, auch wenn die Schrift der App etwas später
ankommt als die Daten.

**Why this priority**: Ein Wechsel von kompakter zu voller Tabelle oder von
Karten zu Tabelle verschiebt alles darunter. Wer gerade auf einen Lead tippen
will, trifft den falschen.

**Independent Test**: Schriftdateien um 300 ms verzögern, die Seite „Leads“ bei
Fensterbreiten von 320 bis 1280 px neu laden und jede sichtbare Darstellung
der Liste mit Zeitpunkt aufzeichnen.

**Acceptance Scenarios**:

1. **Given** eine Schrift, die 300 ms nach den Daten ankommt, **When** die
   Person „Leads“ neu lädt, **Then** zeigt die Liste vom ersten sichtbaren Bild
   an dieselbe Darstellung.
2. **Given** eine Schrift, die nicht innerhalb der Wartezeit aus FR-005 ankommt
   oder gar nicht lädt, **When** die Person „Leads“ öffnet, **Then** erscheint
   die Liste spätestens nach dieser Wartezeit mit der Ersatzschrift und
   wechselt höchstens einmal, wenn die Schrift doch noch kommt.
3. **Given** eine Schrift, die schon geladen ist (übliches Neuladen, Wechsel
   zwischen den Schritten), **When** die Person „Leads“ öffnet, **Then**
   erscheint die Liste ohne Wartezeit.

---

### User Story 3 - Die Lösch-Bestätigung ist ganz zu sehen (Priority: P3)

Die Person tippt bei einem Lead auf „Löschen“ und sieht die ganze Bestätigung,
mit Text, beiden Buttons und Rahmen, in jeder Darstellung der Liste.

**Why this priority**: Die Bestätigung ist bedienbar, auch wenn ihr Rand fehlt;
ein abgeschnittener Kasten wirkt aber kaputt und verdeckt bei längerem Text
den Hinweis darauf, was mitgelöscht wird.

**Independent Test**: Das Fenster so einstellen, dass „Abbrechen“ beim Öffnen
der Bestätigung des letzten Leads nur halb sichtbar wäre, dann „Löschen“
wählen und prüfen, ob die Bestätigung ganz im Fenster steht; in allen drei
Darstellungen.

**Acceptance Scenarios**:

1. **Given** der letzte Lead der Liste steht am unteren Fensterrand, **When**
   die Person „Löschen“ wählt, **Then** steht die ganze Bestätigung im Fenster
   und „Abbrechen“ hat den Fokus.
2. **Given** die Bestätigung, **When** die Person „Abbrechen“ wählt, **Then**
   geht der Fokus wie bisher zurück auf den Button „Löschen“ des Leads.

### Edge Cases

- Mehrere Schriften laden nacheinander fertig (normal und fett): Die Liste
  prüft nach jeder, springt aber nicht zwischen zwei Darstellungen hin und her.
- Die Schrift lädt gar nicht (offline, blockiert): Die Liste erscheint nach der
  Wartezeit aus FR-005 mit der Ersatzschrift und bleibt bedienbar.
- Filter ohne Treffer und zurück: Die Liste misst die Tabelle danach neu, wie
  heute.
- Ein Lead wird gelöscht oder sein Status ändert sich: Die Liste misst neu,
  wie heute.
- Breite genau an einer Grenze zwischen zwei Darstellungen: Es gilt das
  Verhalten aus 007 (nach dem Neuladen die schmalere).
- Text auf 200 % vergrößert oder mit vergrößerten Abständen (WCAG 1.4.12): Die
  Liste wählt weiter eine passende Darstellung.
- Ein Fenster, das niedriger ist als die Lösch-Bestätigung: Sie kann nicht
  ganz zu sehen sein; „Abbrechen“ hat den Fokus, der Rest ist per Scrollen
  erreichbar.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1): Nach jeder Änderung von Fensterbreite, Zoom, Textabständen
  oder geladener Schrift MUST die Liste spätestens im nächsten gezeichneten
  Bild eine Darstellung zeigen, die in ihre Box passt (Karten passen immer).
- **FR-002** (US1): Die Liste MUST die gerade gezeigte Darstellung messen und
  ihr Ergebnis dieser Darstellung zuordnen, auch wenn im selben Moment mehrere
  Änderungen zusammenkommen.
- **FR-003** (US1, US2): Welche Darstellung bei welcher Breite erscheint, MUST
  den Regeln aus 007 und 009 folgen; Schwellen und Reihenfolge bleiben gleich.
- **FR-004** (US2): Ist die Schrift der App noch nicht geladen, wenn die Liste
  erscheint, MUST die Liste erst sichtbar werden, wenn ihre Darstellung mit
  dieser Schrift gemessen ist, höchstens aber nach der Wartezeit aus FR-005.
  Überschrift, Schrittleiste und der Rest der Seite erscheinen wie bisher.
- **FR-005** (US2): Die Wartezeit auf die Schrift MUST höchstens
  1 s betragen (Owner, 2026-12-09, siehe Clarifications).
- **FR-006** (US2): Ist die Schrift schon geladen, MUST die Liste ohne
  Wartezeit erscheinen.
- **FR-007** (US3): Beim Öffnen der Lösch-Bestätigung eines Leads MUST die
  ganze Bestätigung ins Fenster rücken, soweit sie hineinpasst; „Abbrechen“
  bekommt wie bisher den Fokus.
- **FR-008**: Die Seite „Leads“ MUST von 320 px bis 1600 px ohne seitliches
  Scrollen auskommen, per Tastatur bedienbar bleiben und die automatische
  Barrierefreiheitsprüfung ohne Befund bestehen.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001** (a): Eine Schrift, die im selben Bild fertig lädt, in dem die
  Liste als kompakte Tabelle auf 288 px Breite schrumpft, lässt sie in 20 von
  20 Läufen ohne Wiederholung spätestens zwei Bilder später auf Karten
  wechseln (heute: 0 von 20).
- **SC-002** (a): Der 007-Test zu Textabständen besteht 200 von 200 Läufen
  ohne Wiederholung unter derselben Last, unter der er heute in 7 von 200
  Läufen hängen bleibt.
- **SC-003** (b): Mit 300 ms verzögerter Schrift zeigt die Liste nach dem
  Neuladen bei 320, 480, 700, 720, 800, 820, 900, 1000 und 1280 px, mit
  üblichen und mit langen Namen, ab dem ersten sichtbaren Bild nur eine
  Darstellung (heute: Wechsel bei 6 der 18 Fälle).
- **SC-004** (b): Ohne Verzögerung erscheint die Liste nicht später als heute
  (gleiches Bild nach dem Laden, gemessen in derselben Aufzeichnung).
- **SC-005** (c): Die Lösch-Bestätigung des letzten Leads steht in Karten,
  kompakter und voller Tabelle ganz im Fenster, wenn „Abbrechen“ beim Öffnen
  halb sichtbar wäre (heute in kompakter und voller Tabelle unten
  abgeschnitten, bei 1280×720 um 27 px; Karten sind nicht betroffen).
- **SC-006**: Die bestehenden Tests aus 007 und 009 (Breiten 320 bis 1600 px,
  Werte nach dem Neuladen, Bestätigung, Barrierefreiheit) bestehen unverändert.
- **SC-007**: Die Tests der Lead-Liste bestehen zehnmal hintereinander ohne
  Wiederholung.

## Assumptions

- „Schrift der App“ meint die mitgelieferte Schrift in normal und fett. Die
  Liste nutzt keine andere. Die App fordert beide Schnitte gleich beim Laden
  der Seite an, nicht erst beim ersten Text; so muss die Liste selten warten
  (UX-Hinweis des Koordinators, gemessen in der Planung).
- Die Ersatzschrift während der Wartezeit ist die der übrigen Seite; dass der
  Rest der Seite beim Eintreffen der Schrift neu umbricht, bleibt wie heute.
- Die Zahlen in Overview und SC stammen aus Messungen in Chromium (lokaler
  Build, Pixelverhältnis 1). Die Last für SC-002 sind acht parallele
  Testläufe auf vier Kernen.
- Die zufällige Reihenfolge von Leads mit gleicher Aktivitätszeit (Testdaten)
  bleibt; die Tests wählen den Lead nach Position, nicht nach Namen.
- Andere Bestätigungen der App (Projekte, Links, Lebenslauf, Nachweise,
  Vorlagen, Paket) öffnen nach demselben Muster und haben vermutlich denselben
  Randfehler. Geprüft ist nur die Lead-Liste.

## Out of Scope

- Neue Schwellen, Spalten oder Darstellungen der Lead-Liste.
- Der Text der Lösch-Bestätigung (006 hält ihn gleich; ein längerer Text ist
  nach diesem Feature möglich, aber nicht Teil davon).
- Andere Bestätigungen der App (siehe Assumptions).
- Eine andere Anzeige-Strategie der Schrift für die ganze Seite (etwa die
  Seite erst mit der Schrift zeigen). Dass die App ihre Schrift früher
  anfordert, damit die Liste selten warten muss, gehört dazu (siehe
  Assumptions).
- Die eine Wiederholung in CI für alle Tests (`retries`).
