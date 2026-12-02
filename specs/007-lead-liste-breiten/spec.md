# Feature Specification: Kandidu – Lead-Liste bei jeder Breite lesbar

**Feature Branch**: `007-lead-liste-breiten`

**Created**: 2026-12-02

**Status**: Accepted (C3, 2026-12-02)

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Seite …/leads: Mobil hat sie eine Kachel-Darstellung anstelle einer Tabelle, aber die könnte ggf. schon früher greifen. Ab ca. 700px Breite wird die Tabelle nicht gut lesbar. Ggf. könnte man noch die Spalte 'Letzte Aktivität' weglassen, dann ging es wahrscheinlich noch ein Stück schmaler. Die Mobile-Ansicht greift ab ca. 480 Pixeln am Desktop." (Chat 2026-12-02) sowie die Befunde U13 und U14 des [UX-Reviews vom 2026-12-02](../../docs/ux-review/2026-12-02.md).

## Overview

Die Lead-Liste eines Projekts (`…/leads`) erscheint als Tabelle und bis 480 px
Fensterbreite als Kartenliste (002 FR-011). Dazwischen gibt es zwei
Breitenbereiche, in denen die Tabelle Wörter mitten im Wort umbricht: bei 520
und 600 px sowie bei 800 und 900 px, wo die Schrittleiste als Spalte neben der
Liste steht. Bei 800 px scrollt die Seite 23 px seitlich. Entscheidend ist
nicht die Fensterbreite, sondern der Platz, den die Liste tatsächlich hat.

Dieses Feature lässt die Liste nach ihrem verfügbaren Platz zwischen Tabelle
und Karten wechseln und macht die Tabelle schmaler.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Die Liste passt sich ihrem Platz an (Priority: P1)

Die Person öffnet die Lead-Liste in einem schmalen Fenster, auf einem Tablet
oder neben anderen Fenstern. Reicht der Platz nicht für eine lesbare Tabelle,
sieht sie Karten.

**Why this priority**: Behebt den sichtbaren Fehler (U13).

**Independent Test**: Projekt mit drei Leads; Fensterbreite in Schritten von
320 bis 1600 px ändern; bei jeder Breite ist die Liste lesbar und die Seite
scrollt nicht seitlich.

**Acceptance Scenarios**:

1. **Given** ein Projekt mit Leads, **When** der Platz der Liste nicht für alle
   Spalten ohne Umbruch mitten im Wort reicht, **Then** erscheint jeder Lead als
   Karte mit Beschriftung je Angabe.
2. **Given** die Schrittleiste steht als Spalte neben der Liste, **When** das
   Fenster 800 oder 900 px breit ist, **Then** erscheint die Liste als Karten
   oder als Tabelle ohne Umbruch mitten im Wort.
3. **Given** ein Screenreader, **When** die Liste als Karten erscheint, **Then**
   bleibt sie eine Tabelle mit denselben Spaltenköpfen.
4. **Given** irgendeine Breite von 320 bis 1600 px, **When** die Liste
   angezeigt wird, **Then** scrollt die Seite nicht seitlich.

---

### User Story 2 - Schlankere Tabelle (Priority: P2)

In der Tabelle steht das Datum der letzten Aktivität in einer Zeile ohne
Uhrzeit. Wird der Platz knapp, entfällt die Spalte, bevor die Liste zu Karten
wird.

**Why this priority**: Verschiebt die Grenze, ab der Karten nötig sind, und gibt
der Stelle mehr Platz (U14).

**Independent Test**: Liste bei breitem und bei knappem Platz ansehen; Datum
einzeilig; Spalte entfällt bei knappem Platz; Sortierung nach letzter Aktivität
funktioniert weiter.

**Acceptance Scenarios**:

1. **Given** die Tabelle, **When** die Person die letzte Aktivität liest,
   **Then** steht dort das Datum in einer Zeile.
2. **Given** knapper Platz, **When** die Tabelle noch passt, aber nicht mit
   allen Spalten, **Then** entfällt die Spalte „Letzte Aktivität“; „Sortieren
   nach letzter Aktivität“ bleibt verfügbar.
3. **Given** die Kartenansicht, **When** die Person eine Karte liest, **Then**
   steht die letzte Aktivität darin.
4. **Given** die Auswahlen „Status anzeigen“ und „Sortieren nach“, **When** der
   Platz knapp ist, **Then** stehen sie untereinander und ihr gewählter Wert ist
   vollständig lesbar.

### Edge Cases

- Ein einzelnes Wort ist länger als die Karte breit ist (sehr langer
  Firmenname ohne Leerzeichen): Es darf umbrechen; die Seite scrollt trotzdem
  nicht seitlich.
- 200 % Browser-Zoom und vergrößerte Textabstände (WCAG 1.4.12): Die Liste
  wechselt entsprechend früher zu Karten.
- Die Rückfrage vor dem Löschen eines Leads bleibt in Tabelle und Karten
  vollständig sichtbar und bedienbar.
- Leere Liste und gefilterte Liste ohne Treffer bleiben unverändert.
- Ein Lead mit nächstem Termin und langem Status („Einladung zum Gespräch“).

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1): Die Lead-Liste MUST als Karten erscheinen, sobald ihr
  verfügbarer Platz nicht für eine Tabelle ohne Umbruch mitten im Wort reicht,
  unabhängig davon, ob die Schrittleiste über oder neben der Liste steht.
- **FR-002** (US1): Firmenname, Stelle, Status und Datum MUST nur an
  Leerzeichen und Bindestrichen umbrechen, außer ein einzelnes Wort ist länger
  als der verfügbare Platz.
- **FR-003** (US1): Die Seite MUST bei keiner Breite von 320 bis 1600 px
  seitlich scrollen.
- **FR-004** (US1): Die Tabellen-Semantik (Tabelle, Spaltenköpfe, Zellen) MUST
  in beiden Darstellungen erhalten bleiben (002 FR-011).
- **FR-005** (US2): Die letzte Aktivität MUST in der Tabelle als Datum in einer
  Zeile stehen. Der nächste Termin MUST in der Tabelle in der Kurzform
  „14.01.2027, 10:30“ in einer Zeile stehen; die Karten behalten die lange
  Form „14. Januar 2027 um 10:30“ (UX-Review C3, S1; Entscheidung des Owners
  am Gate).
- **FR-006** (US2): Bei knappem Platz MUST die Spalte „Letzte Aktivität“
  entfallen, bevor die Liste zu Karten wird; in den Karten MUST die Angabe
  stehen.
- **FR-007** (US2): Filtern und Sortieren MUST unverändert funktionieren, auch
  nach letzter Aktivität, wenn die Spalte nicht sichtbar ist.
- **FR-008** (US2): Der gewählte Wert der Auswahlen „Status anzeigen“ und
  „Sortieren nach“ MUST bei jeder Breite vollständig lesbar sein.
- **FR-009**: Reihenfolge, Texte, Verknüpfungen und Aktionen der Liste MUST
  unverändert bleiben, außer der Schreibweise der Daten nach FR-005.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Mit den drei Leads des UX-Reviews bricht bei keiner
  Fensterbreite von 320 bis 1600 px (geprüft in Schritten von 20 px) ein Wort
  mitten im Wort um.
- **SC-002**: Bei denselben Breiten ist die Seite nie breiter als das Fenster.
- **SC-003**: Die automatische Barrierefreiheitsprüfung findet in Tabelle und
  Karten keinen Befund; ein Test bestätigt die Tabellenrollen in beiden
  Darstellungen.
- **SC-004**: Alle bestehenden Tests der Lead-Liste laufen ohne inhaltliche
  Änderung weiter.

## Assumptions

- Die Uhrzeit der letzten Aktivität ist in der Liste entbehrlich; sie steht
  weiter im Verlauf des Leads.
- Nur die Gestaltung ändert sich; Daten, Abläufe und gespeicherte Stände
  bleiben gleich.
- Die Karten sehen aus wie die heutige Kartenansicht bis 480 px.

## Out of Scope

- Andere Aktionen je Zeile oder ein anderes Gewicht für „Löschen“.
- Die Platzhalter-Tabelle und andere Tabellen.
- Neue Filter, Sortierungen oder Spalten.
