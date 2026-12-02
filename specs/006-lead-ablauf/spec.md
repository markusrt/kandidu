# Feature Specification: Kandidu – Ablauf im Lead: echter Stand, Versenden, Verlauf

**Feature Branch**: `006-lead-ablauf`

**Created**: 2026-12-02

**Status**: Draft

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Nach der Freigabe ändert sich die Darstellung unter Prüfen auf Read-only. Das macht Sinn, aber ich habe das heute erst zufällig gesehen, weil man ja normal nicht zurück geht. Sollte nach Paket nicht noch sowas wie 'Vorbereitung' kommen. Weiterhin ist 'Verlauf' nicht wirklich ein 'Step' im Prozess, oder sehe ich das falsch." (Chat 2026-12-02) sowie die Befunde U07–U12 des [UX-Reviews vom 2026-12-02](../../docs/ux-review/2026-12-02.md).

## Overview

Ein Lead hat heute fünf Schritte: Prüfen, Anschreiben, Freigabe, Paket,
Verlauf. Die Leiste markiert Schritte nach ihrer Position als erledigt, nicht
nach dem Stand des Leads. „Verlauf“ ist kein Arbeitsschritt, sondern die
Nachverfolgung nach dem Versand; dort liegt auch der Wechsel auf „Versendet“.
Nach dem ZIP-Download sagt nichts, wohin die Bewerbung geht und wie es
weitergeht. Die Lese-Ansicht des freigegebenen Leads findet nur, wer zu
Schritt 1 zurückgeht.

Dieses Feature ordnet den Ablauf: Die Schritte zeigen den echten Stand, nach
dem Paket folgt das Versenden, und Status mit Verlauf ist ein eigener Bereich
des Leads. Zustände, erlaubte Wechsel und gespeicherte Daten des Lebenszyklus
(001 US6) bleiben gleich.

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
   der Stand jedes Schritts (erledigt, aktuell, offen) als Text erkennbar, nicht
   nur an der Farbe.

---

### User Story 2 - Nach dem Paket: Versenden (Priority: P1)

Nach dem Paket folgt ein Schritt, der zeigt, wohin die Bewerbung geht: Portal,
E-Mail oder Post, mit Link, Adresse, Frist und Hinweisen aus dem Lead. Dort
lädt die Person das Paket erneut und markiert den Lead mit Datum als versendet.

[NEEDS CLARIFICATION: Ist mit „Vorbereitung“ dieser Schritt zum Versenden
gemeint, oder eine Seite zur Vorbereitung auf ein Gespräch nach dem Versand,
oder beides? Diese Spezifikation nimmt „Versenden“ an.]

**Why this priority**: Heute endet der Arbeitsfluss mit einem Download. Der
entscheidende Wechsel auf „Versendet“ liegt versteckt im Verlauf (U08).

**Independent Test**: Lead freigeben, Paket laden, den folgenden Schritt
öffnen: Bewerbungsweg mit klickbarem Ziel sichtbar; mit Datum als versendet
markieren; Status und Verlauf zeigen den Wechsel.

**Acceptance Scenarios**:

1. **Given** ein freigegebener Lead mit Bewerbungsweg „Online-Portal“, **When**
   die Person den Schritt öffnet, **Then** sieht sie den Portal-Link zum
   Anklicken, die Frist und die Hinweise.
2. **Given** Bewerbungsweg „E-Mail“ oder „Post“, **When** die Person den
   Schritt öffnet, **Then** sieht sie die E-Mail-Adresse bzw. die Anschrift, an
   die auch das Anschreiben adressiert ist.
3. **Given** der Schritt, **When** die Person „Als versendet markieren“ mit
   einem Datum wählt, **Then** wechselt der Lead auf „Versendet“ und der Wechsel
   steht im Verlauf.
4. **Given** der Schritt vor der Freigabe, **When** die Person ihn öffnet,
   **Then** erklärt er, dass zuerst die Freigabe nötig ist.
5. **Given** ein versendeter Lead, **When** die Person den Schritt öffnet,
   **Then** zeigt er das Versanddatum und verweist auf Status und Verlauf.

---

### User Story 3 - Status und Verlauf als eigener Bereich (Priority: P2)

Status ändern, Verlauf und Kommentare sind von jedem Schritt des Leads aus
erreichbar und zählen nicht mehr als Schritt. Die Leiste endet mit dem
Versenden.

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

**Independent Test**: Je einen Lead im Review, freigegeben und versendet aus
der Liste öffnen und die Zielseite prüfen.

**Acceptance Scenarios**:

1. **Given** ein Lead im Review, **When** die Person ihn aus der Liste öffnet,
   **Then** landet sie bei „Prüfen“.
2. **Given** ein freigegebener, noch nicht versendeter Lead, **When** die
   Person ihn öffnet, **Then** landet sie beim Paket oder beim Versenden, je
   nachdem, was offen ist.
3. **Given** ein versendeter oder abgeschlossener Lead, **When** die Person ihn
   öffnet, **Then** landet sie bei Status und Verlauf.
4. **Given** ein Lead außerhalb des Reviews, **When** die Person seine Angaben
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

### Edge Cases

- Lead „Zurückgezogen“ oder „Fehlgeschlagen“ aus dem Review heraus: Die Leiste
  zeigt keinen nächsten Schritt; Status und Verlauf erklären den Stand.
- „Letzten Statuswechsel rückgängig machen“ von „Versendet“ auf „Bereit zum
  Versenden“: Die Leiste zeigt „Versenden“ wieder als offen.
- Bewerbungsweg „Sonstiges“ oder ohne Ziel (kein Link, keine Adresse): Der
  Schritt sagt, dass kein Ziel hinterlegt ist, und verweist auf die Angaben des
  Leads.
- Das Paket wurde nie heruntergeladen: „Als versendet markieren“ bleibt möglich
  (Versand kann außerhalb von Kandidu erfolgt sein).
- Meldung, die durch einen Seitenwechsel selbst entsteht (z. B. „Lead
  freigegeben“ mit Wechsel der Ansicht), bleibt auf der Zielseite sichtbar.
- Sehr lange Projekt- und Firmennamen im Kopfbereich umbrechen, ohne seitliches
  Scrollen.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1): Die Schrittleiste MUST jeden Schritt nach dem Stand des
  Leads als erledigt, aktuell oder offen zeigen, nicht nach der Position der
  geöffneten Seite.
- **FR-002** (US1): Der Stand jedes Schritts MUST als Text für Screenreader
  verfügbar sein und sichtbar nicht nur durch Farbe unterscheidbar sein.
- **FR-003** (US1): Ein Schritt, dessen Voraussetzung fehlt, MUST den Grund
  nennen und zum fehlenden Schritt führen.
- **FR-004** (US2): Nach „Paket“ MUST ein Schritt folgen, der Bewerbungsweg,
  Ziel (Portal-Link, E-Mail-Adresse oder Anschrift), Frist und Hinweise des
  Leads zeigt; Links sind klickbar.
- **FR-005** (US2): In diesem Schritt MUST die Person den Lead mit Datum als
  versendet markieren können; es gilt derselbe Statuswechsel wie heute im
  Verlauf.
- **FR-006** (US2): In diesem Schritt MUST der Paket-Download erneut erreichbar
  sein.
- **FR-007** (US3): Status ändern, Verlauf und Kommentare MUST von jedem
  Schritt des Leads erreichbar sein und nicht als nummerierter Schritt
  erscheinen.
- **FR-008** (US3): Die bisherige Adresse der Verlaufsseite MUST weiter
  funktionieren.
- **FR-009** (US3): Zustände, erlaubte Wechsel, Datierung, Rückgängig und
  Kommentare MUST unverändert gelten (001 US6); gespeicherte Daten und
  Sicherungen bleiben lesbar.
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

### Key Entities

Keine neuen oder geänderten Daten. „Erledigt“ je Schritt wird aus dem
vorhandenen Stand des Leads abgeleitet (Status, vorhandene Unterlagen), nicht
zusätzlich gespeichert.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Für jeden der acht Zustände eines Leads zeigt die Schrittleiste
  auf jeder Seite denselben Stand der Schritte.
- **SC-002**: Vom Paket-Download bis „Versendet“ braucht die Person höchstens
  drei Handlungen, ohne die Schrittleiste rückwärts zu benutzen.
- **SC-003**: Das Ziel der Bewerbung (Portal-Link, E-Mail oder Anschrift) ist
  nach der Freigabe mit einem Klick vom Paket aus zu sehen.
- **SC-004**: Bei 360 px beginnt die Überschrift des Lead-Schritts höchstens
  320 px unter dem oberen Seitenrand (heute rund 510 px).
- **SC-005**: Nach einem Seitenwechsel ist keine Erfolgsmeldung der vorherigen
  Seite sichtbar.
- **SC-006**: Die automatische Barrierefreiheitsprüfung findet auf allen
  Lead-Seiten keinen Befund.

## Assumptions

- Der Schritt nach dem Paket heißt „Versenden“ (siehe offene Frage).
- „Erledigt“ bedeutet: „Prüfen“, „Anschreiben“ und „Freigabe“ mit der Freigabe;
  „Paket“, sobald der Lead freigegeben ist und das Paket erzeugt werden kann;
  „Versenden“ ab Status „Versendet“. Ob das Paket heruntergeladen wurde,
  speichert Kandidu nicht.
- Alle Schritte bleiben anklickbar; ein noch nicht möglicher Schritt erklärt
  sich, statt gesperrt zu sein.
- Die Lese-Ansicht selbst gestaltet Feature 005; dieses Feature macht sie
  auffindbar. Ohne 005 verweist FR-011 auf die heutige Nur-Lesen-Ansicht.
- Die Schrittleisten von Einrichtung und Projekt bleiben unverändert.

## Out of Scope

- Versand durch Kandidu (E-Mail, Portal), Erinnerungen an Fristen.
- Neue Zustände oder Wechsel im Lebenszyklus.
- Eine Seite zur Gesprächsvorbereitung (siehe offene Frage).
- Der Projektschritt „Links“ (Befund U21) und die Seite „Daten“ (U22).
