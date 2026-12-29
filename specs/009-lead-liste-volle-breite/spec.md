# Feature Specification: Kandidu – Lead-Liste über die volle Breite

**Feature Branch**: `009-lead-liste-volle-breite`

**Created**: 2026-12-02

**Status**: Accepted (C3, 2026-12-02)

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Ja mach das." (Chat 2026-12-02) auf den Vorschlag des Koordinators, die Breite der Lead-Liste als eigenes kleines Feature zu spezifizieren: Auf der Seite „Leads“ eines Projekts steht die Schrittleiste oben statt links, die Liste nutzt die ganze Seitenbreite. Anlass ist die Grenze aus dem Gate C3 von Feature 007: Mit langen Firmen- und Stellennamen bleibt die Liste neben der Schrittleiste bei jeder Fensterbreite Karten.

## Overview

Seit Feature 007 wählt die Lead-Liste ihre Darstellung nach dem Platz, den sie
wirklich hat: Karten, kompakte Tabelle (ohne „Letzte Aktivität“) oder volle
Tabelle. Ab 768 px Fensterbreite steht die Schrittleiste des Projekts aber
links neben dem Inhalt und nimmt der Liste rund 240 px. Zwei Folgen, am Stand
von 007 gemessen:

- Drei Leads mit üblichen Namen, einer mit Termin: Bei 720–760 px ist die
  Liste eine kompakte Tabelle, bei 780–960 px wieder Karten, erst ab 980 px
  erneut Tabelle. Wer das Fenster breiter zieht, bekommt die schlechtere
  Darstellung.
- Drei Leads mit langen Namen, einer mit Termin: Die Liste bleibt bis 1600 px
  Fensterbreite Karten. Bei 1280 px ist sie 752 px breit und 772 px hoch.

Dieses Feature gibt der Liste die volle Breite: Auf der Seite „Leads“ steht die
Schrittleiste oben, wie heute schon auf schmalen Fenstern. Die Regeln aus 007,
wann Karten und wann Tabelle erscheinen, bleiben gleich; nur der verfügbare
Platz wächst. Gespeichert wird nichts Neues.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Die Lead-Liste nutzt die ganze Seitenbreite (Priority: P1)

Die Person öffnet in einem Projekt den Schritt „Leads“ und sieht ihre Leads als
Tabelle, sobald das Fenster dafür breit genug ist. Die Schrittleiste steht über
der Überschrift und kostet die Liste keine Breite.

**Why this priority**: Die Liste ist die Übersicht über alle Bewerbungen. Als
Karten zeigt ein Bildschirm drei Leads, als Tabelle zehn und mehr.

**Independent Test**: Projekt mit drei Leads (einer mit Gesprächstermin) öffnen
und das Fenster von 700 px bis 1600 px in Schritten von 20 px durchgehen, bei
jeder Breite neu laden; dasselbe mit langen Firmen- und Stellennamen.

**Acceptance Scenarios**:

1. **Given** ein Projekt mit Leads bei 1280 px Fensterbreite, **When** die
   Person „Leads“ öffnet, **Then** steht die Schrittleiste über der Überschrift
   und die Liste reicht über die ganze Inhaltsbreite.
2. **Given** drei Leads mit üblichen Namen, einer mit Termin, **When** die
   Person das Fenster von 720 px an breiter zieht, **Then** bleibt die Liste
   eine Tabelle und fällt bei keiner Breite auf Karten zurück.
3. **Given** drei Leads mit langen Firmen- und Stellennamen, einer mit Termin,
   **When** das Fenster 1280 px breit ist, **Then** ist die Liste eine Tabelle
   mit allen Spalten.
4. **Given** ein Fenster unter 768 px, **When** die Person „Leads“ öffnet,
   **Then** sieht die Seite aus wie heute.
5. **Given** ein Projekt ohne Leads oder ein Filter ohne Treffer, **When** die
   Person „Leads“ öffnet, **Then** steht die Schrittleiste ebenfalls oben.

---

### User Story 2 - Die Schrittleiste bleibt die Navigation des Projekts (Priority: P2)

Die Person wechselt von „Leads“ zu einem anderen Schritt des Projekts und
zurück, mit Maus, Tastatur oder Screenreader, ohne etwas neu lernen zu müssen.

**Why this priority**: Die Leiste wechselt zwischen Schritt 3 und 4 ihren Platz
(links, oben). Das darf die Bedienung nicht ändern.

**Independent Test**: Bei 1280 px mit der Tabulatortaste durch „Leads“ gehen,
zu „Antwort“ wechseln und zurück; Reihenfolge, Beschriftung und Markierung der
Schritte vergleichen.

**Acceptance Scenarios**:

1. **Given** die Seite „Leads“, **When** die Person die Leiste liest, **Then**
   zeigt sie dieselben vier Schritte in derselben Reihenfolge mit „Schritt 4
   von 4“ und „Leads“ als aktuellem Schritt.
2. **Given** die Seite „Leads“, **When** die Person einen anderen Schritt
   wählt, **Then** öffnet sich dieser Schritt mit der Schrittleiste an ihrem
   bisherigen Platz.
3. **Given** die Tastatur, **When** die Person durch die Seite geht, **Then**
   kommt die Schrittleiste vor Filter und Liste, wie heute.

### Edge Cases

- Sehr lange Projektnamen über der Schrittleiste umbrechen, ohne seitliches
  Scrollen.
- Schrittleiste oben bei 768–900 px: Die vier Schritte stehen in einer Zeile
  oder umbrechen in eine zweite, nie abgeschnitten.
- Fenstergröße ändern an einer Grenze zwischen zwei Darstellungen: Es gilt das
  Verhalten aus 007 (nach dem Neuladen immer dieselbe Darstellung).
- Ein einzelner Lead mit sehr langem Namen ohne Trennstelle: Die Liste darf
  Karten bleiben; seitliches Scrollen entsteht nicht.
- Leisten von Einrichtung und Lead bleiben links, auch wenn ihre Seiten eine
  Tabelle enthalten.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1): Auf der Seite „Leads“ eines Projekts MUST die Schrittleiste
  bei jeder Fensterbreite über dem Inhalt stehen.
- **FR-002** (US1): Filter, Sortierung, Anzahl und Lead-Liste MUST die volle
  Inhaltsbreite der Seite nutzen.
- **FR-003** (US1): Welche Darstellung die Liste wählt (Karten, kompakte
  Tabelle, volle Tabelle), MUST weiter den Regeln aus Feature 007 folgen; neue
  Schwellen kommen nicht dazu.
- **FR-004** (US2): Die Schrittleiste MUST auf „Leads“ dieselben Schritte,
  dieselbe Reihenfolge, dieselben Beschriftungen und dieselbe Markierung des
  aktuellen Schritts zeigen wie auf den anderen Schritten des Projekts.
- **FR-005** (US2): Die Schritte „Links“, „Prompt“ und „Antwort“, die Seiten
  eines Leads und die Einrichtung MUST unverändert bleiben.
- **FR-006**: Die Seite „Leads“ MUST von 320 px bis 1600 px Fensterbreite ohne
  seitliches Scrollen auskommen und per Tastatur bedienbar bleiben.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Mit drei Leads üblicher Namenslänge, einer davon mit Termin, ist
  die Liste bei jeder Fensterbreite von 720 px bis 1600 px (Schritte von 20 px,
  jeweils neu geladen) eine Tabelle; ab 820 px zeigt sie alle Spalten.
- **SC-002**: Mit drei Leads mit langen Firmen- und Stellennamen, einer davon
  mit Termin, ist die Liste ab 900 px eine Tabelle und zeigt ab 1000 px alle
  Spalten (heute: Karten bis 1600 px). Geändert am Gate C3 (Skizze: 980 px;
  gemessen 1000 px bei Pixelverhältnis 1, 980 px bei Pixelverhältnis 2).
- **SC-003**: Bei 900 px Fensterbreite ist die Liste mit drei Leads üblicher
  Namenslänge höchstens 300 px hoch (heute 772 px als Karten), an jedem Tag:
  Seit 012 steht das Datum der letzten Aktivität in der Tabelle. Geprüft mit
  fester Uhr am breitesten Datum „30. Sept. 2028“ (Fix 2026-12-29, siehe
  012 T013).
- **SC-004**: Bei keiner geprüften Breite von 320 px bis 1600 px scrollt die
  Seite seitlich.
- **SC-005**: Die Schritte „Links“, „Prompt“ und „Antwort“ sehen bei 1280 px
  und 360 px aus wie vor dem Update.
- **SC-006**: Die automatische Barrierefreiheitsprüfung findet auf „Leads“
  keinen Befund.

## Assumptions

- Die Werte in SC-001 bis SC-003 stammen aus einer Messung am Stand von 007 mit
  einer Stilüberschreibung, die die Schrittleiste oben hält, nicht aus einer
  fertigen Umsetzung. Weicht die Umsetzung um einen Messschritt (20 px) ab,
  nennt das Gate den gemessenen Wert.
- „Lange Namen“ meint die Testdaten aus 007 (z. B. „Stadtwerke Musterstadt
  Verkehrs- und Versorgungsgesellschaft mbH“, „Ausbildung zur Kauffrau für
  Büromanagement (m/w/d)“).
- Die Leiste oben sieht aus wie heute unter 768 px: Schritte nebeneinander, bei
  Bedarf umbrochen.
- Dass die Leiste zwischen „Antwort“ (links) und „Leads“ (oben) den Platz
  wechselt, ist gewollt. Die Alternative, sie in allen vier Schritten oben zu
  zeigen, wurde dem Owner erklärt und nicht gewählt.
- Die Breite der ganzen Seite bleibt gleich.
- Dieses Feature setzt Feature 007 auf `main` voraus; es ändert dieselbe Seite.

## Out of Scope

- Aufbau und Inhalt der Karten und der Tabelle (Feature 007).
- Position der Schrittleiste auf allen anderen Seiten.
- Breitere Seiten, neue Spalten, Filter oder Sortierungen.
- Silbentrennung in langen Namen.
