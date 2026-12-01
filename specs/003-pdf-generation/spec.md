# Feature Specification: Kandidu – PDF-Erzeugung im Browser (Spike)

**Feature Branch**: `003-pdf-generation`

**Created**: 2026-11-30

**Status**: Spike US1 accepted 2026-12-01 with Go (GATE T014); US2/US3 follow as Light

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Kannst du mal recherchieren ob wir die PDF generierung verbessern können. D.h. das Kandidu selbsttändig die Word Dokumente als PDF aktualisiert ohne extra Upload. Das Datum sollte dann auch überall, d.h. Lebenslauf und Anschreiben aktuell sein." Nach der Recherche (Chat 2026-11-30): "Leg den Spike als Feature 003 an und plane ihn mit Spec Kit".

## Overview

Heute füllt Kandidu die Word-Vorlagen (DOCX) für Lebenslauf und Anschreiben aus.
Die Person wandelt sie selbst in Word oder LibreOffice in PDF um und lädt die PDFs
wieder hoch: den Lebenslauf einmal global, das Anschreiben je Lead (001, FR-026,
FR-028, FR-029). Dadurch steht in beiden PDFs das Datum des Tages, an dem sie
erzeugt wurden, nicht das Datum der Bewerbung (001-Backlog R6).

Dieses Feature lässt Kandidu die beiden PDFs selbst aus den Vorlagen erzeugen,
vollständig im Browser und ohne dass eine Datei das Gerät verlässt. Das Datum in
Lebenslauf und Anschreiben ist dann das Datum, an dem das Paket entsteht.

Die zentrale Frage ist offen: Ob eine Umwandlung im Browser Vorlagen
originalgetreu genug, schnell genug und ohne Anfragen an fremde Server in PDF
verwandelt, lässt sich nur mit echten Vorlagen klären. Deshalb beginnt das
Feature mit einem zeitlich begrenzten Spike (US1), der mit einem Go/No-go endet.
US2 und US3 werden erst nach einem Go geplant.

Dieses Feature ändert die Owner-Entscheidung „Kein DOCX→PDF im Browser“ (001,
FR-026, Out of Scope) auf Wunsch des Owners vom 2026-11-30.

## Clarifications

### Session 2026-11-30

- Q: Bleibt der manuelle Upload neben der erzeugten PDF bestehen? → A: Ja, als Ausweichweg (US3), falls eine Vorlage oder ein Gerät die Umwandlung nicht schafft.
- Q: Woran wird „originalgetreu genug“ gemessen? → A: Der Owner entscheidet am Gate mit seinen eigenen Vorlagen in der laufenden App; dazu kommen automatische Vergleiche mit synthetischen Vorlagen, bei denen Seitenzahl und Umbrüche gleich sein müssen.
- Q: Welche Geräte müssen umwandeln können? → A: Desktop-Browser. Auf dem Smartphone erscheint eine verständliche Meldung, der Upload-Weg bleibt.

### Session 2026-12-01 (C1 gate)

- Q: Go oder No-go? → A: Go („Ja wir machen erstmal so weiter“), weiter als Light mit US2 und US3.
- Q: Originaltreu genug? → A: Ja, mit der eigenen Lebenslauf-Vorlage des Owners: „Bis auf die Schrift scheint es zu passen aber es fällt kaum auf.“ Der Vergleich mit Word-PDFs der synthetischen Vorlagen entfällt.
- Q: Herkunft der LibreOffice-Dateien? → A: Vorerst die vorhandenen Dateien; später wird LibreOffice selbst gebaut und die Binärdateien werden eingecheckt.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Kandidu erzeugt Lebenslauf- und Anschreiben-PDF selbst (Priority: P1)

Eine Person hat ihre Lebenslauf- und Anschreiben-Vorlage hochgeladen und einen
Lead geprüft. Im Paket-Schritt lässt sie Kandidu die beiden PDFs aus den
Vorlagen erzeugen, ohne Word oder LibreOffice zu öffnen. Beide PDFs tragen das
heutige Datum. Sie sehen aus wie das PDF, das Word aus derselben Datei erzeugt.

**Why this priority**: Das ist die riskanteste Annahme: dass die Umwandlung im
Browser Layout, Schriften und Umbrüche einer selbst gestalteten Word-Vorlage gut
genug trifft und das Laden für die Person zumutbar bleibt. Scheitert sie, sind
US2 und US3 hinfällig.

**Independent Test**: Synthetische Vorlagen mit typischen Schriften (z. B.
Calibri, Aptos, Arial) und Layouts (Tabellen, Kopfzeile, Bild) in Kandidu
umwandeln lassen, mit dem Word-PDF derselben Datei vergleichen, Ladezeit und
Download-Größe messen, Netzwerkanfragen prüfen. Der Owner probiert zusätzlich
seine eigenen Vorlagen in der laufenden App.

**Acceptance Scenarios**:

1. **Given** eine Anschreiben-Vorlage und ein geprüfter Lead, **When** die
   Person das Anschreiben-PDF erzeugen lässt, **Then** erhält sie ein PDF mit
   allen Platzhaltern ersetzt und dem heutigen Datum als `{Datum}`.
2. **Given** eine Lebenslauf-Vorlage mit `{Datum}`, **When** die Person das
   Lebenslauf-PDF erzeugen lässt, **Then** steht darin das heutige Datum.
3. **Given** dieselbe Vorlage einmal von Word und einmal von Kandidu in PDF
   umgewandelt, **When** beide nebeneinander betrachtet werden, **Then** stimmen
   Seitenzahl, Seitenumbrüche und Zeilenumbrüche überein, und Schriften,
   Abstände und Bilder weichen nicht sichtbar störend ab.
4. **Given** die erste Umwandlung in einem Browser, **When** die Person sie
   startet, **Then** sieht sie einen Fortschritt und die Seite bleibt bedienbar;
   **When** sie später erneut umwandelt, **Then** wird die Umwandlungstechnik
   nicht noch einmal vollständig geladen.
5. **Given** eine Vorlage, die nicht umgewandelt werden kann (z. B. beschädigt
   oder Speicher reicht nicht), **When** die Person die Umwandlung startet,
   **Then** erhält sie eine verständliche Meldung und kann weiter wie bisher
   das DOCX herunterladen und ein selbst erzeugtes PDF hochladen.
6. **Given** die App mit Umwandlung, **When** sie geladen wird und umwandelt,
   **Then** gibt es keine Anfrage an fremde Server.

---

### User Story 2 - Freigabe ohne PDF-Upload (Priority: P2)

Nach einem Go ersetzt die erzeugte PDF den Upload: Die Person prüft im
Freigabe-Schritt das von Kandidu erzeugte Anschreiben und gibt den Lead frei,
ohne ein PDF hochzuladen. Das Lebenslauf-PDF entsteht ebenfalls aus der Vorlage
und muss nicht mehr einmal global hochgeladen werden.

**Why this priority**: Erst damit entfällt der zusätzliche Upload, den der Owner
loswerden will. Sie baut auf dem Ergebnis von US1 auf.

**Independent Test**: Einen Lead vom Review bis zum ZIP ohne PDF-Upload
durchlaufen; Freigabe-Bedingungen, Schreibschutz nach Freigabe und „Zurück in
den Review“ prüfen.

**Acceptance Scenarios**:

1. **Given** ein geprüfter Lead und beide Vorlagen, **When** die Person den
   Freigabe-Schritt öffnet, **Then** kann sie das erzeugte Anschreiben ansehen
   und den Lead ohne Upload freigeben.
2. **Given** ein freigegebener Lead, **When** die Person ein Paket an einem
   späteren Tag erstellt, **Then** tragen Lebenslauf und Anschreiben im Paket
   das Datum dieses Tages.

---

### User Story 3 - Manueller Upload als Ausweichweg (Priority: P3)

Wenn die Umwandlung für eine Vorlage nicht gut genug ist oder im Browser nicht
läuft, kann die Person wie bisher ein selbst erzeugtes PDF hochladen; Kandidu
verwendet dann dieses.

**Why this priority**: Schützt Personen, deren Vorlage oder Gerät die
Umwandlung nicht schafft. Hängt von der Antwort auf die offene Frage zum
Fallback ab.

**Independent Test**: Für einen Lead ein eigenes Anschreiben-PDF hochladen und
prüfen, dass das Paket es statt der erzeugten Fassung enthält; Rückkehr zur
erzeugten Fassung prüfen.

**Acceptance Scenarios**:

1. **Given** ein hochgeladenes eigenes Anschreiben-PDF, **When** die Person ein
   Paket erstellt, **Then** enthält es das hochgeladene PDF, und die App zeigt,
   dass dessen Datum fest ist.

---

### Edge Cases

- Vorlage nutzt eine Schrift, die der Umwandlung nicht zur Verfügung steht
  (z. B. Aptos oder eine gekaufte Schrift): Ersatzschrift mit möglicherweise
  anderem Umbruch; die App muss das erkennbar machen oder der Spike dokumentiert
  es als Grenze.
- Erster Aufruf ohne Netz nach dem Laden der App: Umwandlungstechnik noch nicht
  geladen; verständliche Meldung, Upload-Weg bleibt.
- Gerät mit wenig Speicher (z. B. Smartphone): Umwandlung startet nicht oder
  bricht ab; verständliche Meldung, Upload-Weg bleibt.
- Browser ohne die nötigen Sicherheitsvoraussetzungen (z. B. privater Modus, der
  Hintergrunddienste blockiert): gleiche Behandlung.
- Mehrere Tabs: Umwandlung in einem Tab darf den anderen nicht stören.
- Lebenslauf-Vorlage ohne `{Datum}`: Umwandlung funktioniert, das Datum im PDF
  ist dann das, was fest in der Vorlage steht.
- Vorlage mit Platzhalterfehlern: wie heute vor dem Download gemeldet (001,
  FR-025), keine Umwandlung.
- Paket wird kurz vor Mitternacht begonnen und danach fertig: es gilt ein Datum
  für alle Dokumente eines Pakets.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Das System MUST aus der gefüllten Anschreiben-Vorlage eines Leads
  und aus der gefüllten Lebenslauf-Vorlage ein PDF erzeugen können, vollständig
  im Browser; keine Datei verlässt das Gerät.
- **FR-002**: Das System MUST beim Erzeugen der PDFs für ein Paket für beide
  Dokumente dasselbe Datum einsetzen: das Datum, an dem das Paket erstellt wird.
- **FR-003**: Der Platzhalter `{Datum}` MUST auch in der Lebenslauf-Vorlage
  erlaubt sein und dort wie im Anschreiben das lange deutsche Datum liefern.
- **FR-004**: Die Umwandlung MUST ohne Anfrage an fremde Server auskommen; alles,
  was sie braucht, wird mit der App vom selben Ursprung ausgeliefert.
- **FR-005**: Die Umwandlungstechnik MUST erst geladen werden, wenn die Person
  sie braucht; der erste Seitenaufbau der App MUST nicht auf sie warten.
- **FR-006**: Während Laden und Umwandlung MUST die App einen Fortschritt zeigen
  und bedienbar bleiben; die Meldungen kommen aus dem Meldungskatalog.
- **FR-007**: Scheitert die Umwandlung, MUST die App einen verständlichen Grund
  nennen, und der bisherige Weg (DOCX herunterladen, PDF hochladen) MUST weiter
  funktionieren.
- **FR-008**: Der Spike MUST für mindestens drei synthetische Vorlagen das
  erzeugte PDF dem Word-PDF derselben Datei gegenüberstellen (Seitenbilder) und
  Seitenzahl sowie Abweichungen dokumentieren.
- **FR-009**: Der Spike MUST Download-Größe, Ladezeit beim ersten und bei einem
  späteren Aufruf sowie die Dauer einer Umwandlung messen und dokumentieren.
- **FR-010**: Bestehende gespeicherte Daten und Sicherungsdateien MUST weiter
  lesbar bleiben; der Spike ändert das Datenformat nicht.
- **FR-011**: Der manuelle Upload eines selbst erzeugten PDFs MUST als
  Ausweichweg bestehen bleiben, auch nach einem Go (US3, Clarification
  2026-11-30).
- **FR-012**: Ob die Umwandlung originalgetreu genug ist, MUST der Owner am
  Spike-Gate mit seinen eigenen Vorlagen in der laufenden App entscheiden; die
  automatischen Vergleiche (FR-008, SC-001) liefern ihm die Grundlage und gelten
  nur bei gleicher Seitenzahl und gleichen Seitenumbrüchen als bestanden.
- **FR-013**: Die Umwandlung MUST in aktuellen Desktop-Browsern laufen. Auf
  Geräten, auf denen sie nicht starten kann (z. B. Smartphones mit zu wenig
  Speicher), MUST eine verständliche Meldung erscheinen, und der Upload-Weg
  MUST bleiben.

### Key Entities

- **Erzeugtes PDF**: PDF aus einer gefüllten Vorlage mit Erzeugungsdatum; Art
  (Lebenslauf oder Anschreiben); gehört beim Anschreiben zu einem Lead. Ob und wie
  es gespeichert wird, entscheidet die Planung nach dem Spike.
- **Hochgeladenes PDF**: wie in 001 (Anschreiben je Lead, Lebenslauf global);
  bleibt im Spike unverändert.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Für jede synthetische Testvorlage hat das erzeugte PDF dieselbe
  Seitenzahl und dieselben Seitenumbrüche wie das Word-PDF; Abweichungen in
  Schrift oder Abstand sind dokumentiert.
- **SC-002**: Eine Umwandlung dauert nach dem ersten Laden höchstens 5 Sekunden
  je Dokument; das erste Laden dauert auf einem üblichen Desktop höchstens
  30 Sekunden.
- **SC-003**: Beim Laden der App und während der Umwandlung gibt es keine
  einzige Anfrage an fremde Server.
- **SC-004**: Der erste Seitenaufbau der App wird nicht langsamer als heute
  (gemessen an der Größe des beim Start geladenen Codes).
- **SC-005**: Beide PDFs eines Pakets tragen das Datum des Erstellungstags.
- **SC-006**: Alle bestehenden Unit- und E2E-Tests bleiben grün.
- **SC-007**: Der Owner entscheidet am Spike-Gate Go oder No-go anhand der
  Vergleiche, Messwerte und eines eigenen Versuchs.

## Assumptions

- Die Umwandlung läuft mit einer quelloffenen, kostenlosen Technik; kostenpflichtige
  Bibliotheken bleiben ausgeschlossen (001, Out of Scope).
- Ein einmaliger Download von etwa 45 MB (gemessen komprimiert; ursprünglich mit 30 MB angenommen) beim ersten Erzeugen ist zumutbar, wenn
  er erst bei Bedarf geschieht und danach im Browser zwischengespeichert ist.
- Echte Vorlagen und Daten des Owners werden nie ins Repository übernommen; der
  Spike nutzt synthetische Vorlagen, der Owner testet seine eigenen im Browser.
- Der Spike verändert den bestehenden Ablauf (Upload, Freigabe, Paket) nicht;
  er fügt die Erzeugung nur hinzu. Die Umstellung ist US2/US3 nach einem Go.
- Word-PDFs für den Vergleich erzeugt der Owner oder sie stammen aus einer
  dokumentierten Quelle; auf der Agentenmaschine gibt es kein Word.

## Out of Scope

- Ein Editor für Vorlagen im Browser.
- Umwandlung anderer Formate als DOCX (z. B. `.doc`, `.odt`).
- PDF/A oder digitale Signaturen.
- Versand der Bewerbung durch die App.
