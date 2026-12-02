# Feature Specification: Kandidu – Einstieg und Einrichtung verständlich

**Feature Branch**: `008-einstieg-einrichtung`

**Created**: 2026-12-02

**Status**: Draft

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Gefühlt ist z.B. /einrichtung/vorlagen nicht wirklich aufgeräumt und ich wüsste auch nicht, ob neue Anwender gleich wissen, was Kandidu kann und warum und wie sie es verwenden sollten." und "Lebenslauf PDF steht bei Einrichtung auf 'offen', obwohl ich nicht so recht weiß, was ich da machen soll. Die Frage ist auch, ob Einrichtung von der Startseite verschwindet, wenn man fertig damit ist." (Chat 2026-12-02) sowie die Befunde U15–U20 des [UX-Reviews vom 2026-12-02](../../docs/ux-review/2026-12-02.md).

## Overview

Die Startseite zeigt einer neuen Person eine Liste offener Punkte und ein Feld
„Neues Projekt“. Was Kandidu tut, warum und in welchen Schritten, steht
nirgends. Die Einrichtungsliste passt nicht mehr zur PDF-Erzeugung aus 003:
„Lebenslauf-PDF“ gilt nur mit hochgeladenem PDF als erledigt, auch wenn Kandidu
den Lebenslauf aus einer eigenen Vorlage selbst erzeugt; „Vorlagen“ gilt von
Anfang an als erledigt, obwohl erst eigene Vorlagen die automatischen PDFs
einschalten. Ist alles erledigt, bleibt die Karte mit „Die Einrichtung ist
vollständig.“ stehen. Die Seite „Vorlagen“ bietet bis zu vier gleich gewichtete
Schaltflächen je Dokument ohne erkennbare Reihenfolge.

Dieses Feature erklärt Kandidu beim ersten Besuch, macht die Einrichtungsliste
wahr und handlungsleitend und räumt die Einrichtungsseiten auf. Was Kandidu
kann, bleibt gleich.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - In einer Minute verstehen, was Kandidu tut (Priority: P1)

Eine Person öffnet Kandidu zum ersten Mal. Sie liest in wenigen Sätzen, wofür
es da ist, sieht den Ablauf in vier Schritten und weiß, womit sie anfängt.

**Why this priority**: Ohne dieses Verständnis bleiben „Projekt“, „Lead“,
„Sprachmodell“ und „Platzhalter“ Fachwörter (U15); alle weiteren Schritte
bauen darauf auf.

**Independent Test**: Kandidu ohne Daten öffnen; eine Person, die Kandidu nicht
kennt, nennt nach einer Minute Zweck, Ablauf und ersten Schritt.

**Acceptance Scenarios**:

1. **Given** Kandidu ohne Daten, **When** die Startseite erscheint, **Then**
   steht dort in höchstens drei Sätzen, was Kandidu tut und was es der Person
   abnimmt.
2. **Given** die Startseite ohne Daten, **When** die Person weiterliest,
   **Then** sieht sie den Ablauf in vier Schritten (einrichten, Stellen
   recherchieren lassen, prüfen und Anschreiben erzeugen, Paket versenden und
   verfolgen) und genau eine hervorgehobene erste Handlung.
3. **Given** die Einführung, **When** die Person sie liest, **Then** erklärt
   sie „Projekt“, „Lead“ und „Sprachmodell“ je in einem Satz und sagt, dass
   keine persönlichen Daten in den Prompt gehen.
4. **Given** eine Person mit Projekten, **When** sie die Startseite öffnet,
   **Then** stehen ihre Projekte oben; die Einführung ist nicht mehr im Weg,
   bleibt aber über einen Link erreichbar.

---

### User Story 2 - Die Einrichtungsliste stimmt und sagt, was zu tun ist (Priority: P1)

Jeder Punkt der Einrichtung sagt, wozu er dient und was genau zu tun ist. Er
gilt als erledigt, wenn Kandidu damit arbeiten kann. Ist alles erledigt,
verschwindet die Einrichtung von der Startseite.

**Why this priority**: Ein Punkt, der „offen“ bleibt, ohne dass die Person
weiß, was sie tun soll, blockiert den Einstieg (U16, U17).

**Independent Test**: Die Liste in vier Lagen prüfen: nichts eingerichtet; nur
Profil; eigene Lebenslauf-Vorlage ohne PDF; Demo-Vorlage mit hochgeladenem
Lebenslauf-PDF.

**Acceptance Scenarios**:

1. **Given** ein offener Punkt, **When** die Person ihn liest, **Then** steht
   dabei in einem Satz, was zu tun ist und wozu, und ein Klick führt genau zu
   dieser Stelle der Einrichtung.
2. **Given** eine eigene Lebenslauf-Vorlage in einem Browser, der PDFs erzeugen
   kann, **When** die Person die Liste ansieht, **Then** gilt der Lebenslauf
   als erledigt, auch ohne hochgeladenes PDF.
3. **Given** nur die Demo-Vorlage für den Lebenslauf und kein hochgeladenes
   PDF, **When** die Person den Punkt liest, **Then** nennt er beide Wege:
   eigene Vorlage hochladen (Kandidu erzeugt das PDF) oder fertiges PDF
   hochladen.
4. **Given** nur Demo-Vorlagen, **When** die Person die Liste ansieht, **Then**
   gilt „Vorlagen“ nicht als erledigt, sondern als „Demo aktiv, eigene Vorlage
   empfohlen“, und blockiert nichts.
5. **Given** alle nötigen Punkte sind erledigt, **When** die Person die
   Startseite öffnet, **Then** erscheint die Einrichtung dort nicht mehr; sie
   bleibt über die Navigation erreichbar.
6. **Given** eine abgeschlossene Einrichtung, **When** ein nötiger Punkt wieder
   offen wird (z. B. das einzige Lebenslauf-PDF wird gelöscht), **Then**
   erscheint die Einrichtung mit diesem Punkt wieder auf der Startseite.

---

### User Story 3 - Vorlagen aufgeräumt (Priority: P2)

Je Dokument (Lebenslauf, Anschreiben) sieht die Person auf einen Blick, welche
Vorlage aktiv ist, was eine eigene Vorlage bringt und was der nächste Schritt
ist. Seltene Aktionen treten zurück.

**Why this priority**: Die Seite ist der aufwendigste Teil der Einrichtung
(U18); sie entscheidet, ob jemand den automatischen PDF-Weg erreicht.

**Independent Test**: Seite mit Demo-Vorlagen und mit einer eigenen Vorlage
öffnen; je Zustand ist genau eine Handlung hervorgehoben.

**Acceptance Scenarios**:

1. **Given** nur die Demo-Vorlage, **When** die Person die Karte ansieht,
   **Then** führt sie in drei nummerierten Schritten (Demo herunterladen, in
   Word oder LibreOffice anpassen, hochladen) und hebt den nächsten hervor.
2. **Given** die Seite, **When** die Person sie liest, **Then** steht dort, was
   eine eigene Vorlage bringt: das eigene Aussehen und PDFs, die Kandidu mit
   dem Datum des Tages selbst erzeugt.
3. **Given** eine eigene Vorlage, **When** die Person die Karte ansieht,
   **Then** steht der Stand oben („Eigene Vorlage aktiv: Name, Datum“);
   Ersetzen ist die erste Aktion, Herunterladen und Entfernen treten zurück.
4. **Given** eine eigene Vorlage, **When** die Person die verwendeten
   Platzhalter sehen will, **Then** klappt sie sie auf; sie stehen nicht
   ständig offen.
5. **Given** die Hilfe zu Platzhaltern, **When** die Person sie braucht,
   **Then** erreicht sie sie von der Vorlagen-Seite; in der Hauptnavigation
   steht sie nicht mehr als eigener Punkt, ihre Adresse bleibt gültig.

---

### User Story 4 - Persönliche Daten und Lebenslauf-Schritt ohne Stolpern (Priority: P3)

Die Felder der persönlichen Daten stehen in der gewohnten Reihenfolge, jede
Einrichtungsseite hat eine klare Hauptaktion, und der Lebenslauf-Schritt heißt
so, wie er für die Person gilt.

**Why this priority**: Feinschliff (U19); kleiner Aufwand, runder Einstieg.

**Independent Test**: Einrichtung von Anfang bis Ende nur mit der jeweils
hervorgehobenen Schaltfläche durchlaufen.

**Acceptance Scenarios**:

1. **Given** die persönlichen Daten, **When** die Person die Adresse eingibt,
   **Then** stehen PLZ und Ort nebeneinander, getrennt von Telefon und E-Mail.
2. **Given** eine Einrichtungsseite mit Formular, **When** die Person fertig
   ist, **Then** gibt es eine Hauptaktion, die speichert und zum nächsten
   Schritt führt; ungespeicherte Eingaben gehen nicht still verloren.
3. **Given** eine eigene Lebenslauf-Vorlage, **When** die Person den
   Lebenslauf-Schritt öffnet, **Then** sagt schon die Überschrift, dass ein
   hochgeladenes PDF optional ist.
4. **Given** der Prompt-Schritt eines Projekts, **When** die Person den Prompt
   kopiert hat, **Then** steht dort in einem Satz, was sie jetzt im
   Sprachmodell tut und was sie zurückbringt.

### Edge Cases

- Browser, der keine PDFs erzeugen kann (z. B. Handy): Der Lebenslauf gilt nur
  mit hochgeladenem PDF als erledigt; der Punkt sagt warum.
- Sicherung aus einer älteren Version importiert: Die Liste zeigt den Stand
  nach denselben Regeln, ohne Umstellung von Daten.
- Alle Daten zurückgesetzt: Die Einführung erscheint wieder.
- Person mit Projekten, aber unvollständiger Einrichtung: Projekte stehen
  oben, die offenen Punkte bleiben sichtbar.
- Eigene Vorlage wird abgelehnt (fehlerhafte Platzhalter): Die Karte bleibt im
  vorherigen Zustand und zeigt die Gründe wie bisher.
- Lange Dateinamen der eigenen Vorlage umbrechen ohne seitliches Scrollen.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001** (US1): Ohne Projekte MUST die Startseite in höchstens drei Sätzen
  erklären, was Kandidu tut, den Ablauf in vier Schritten zeigen und genau
  eine erste Handlung hervorheben.
- **FR-002** (US1): Die Einführung MUST „Projekt“, „Lead“ und „Sprachmodell“
  erklären und sagen, welche Daten Kandidu nie in den Prompt übernimmt.
- **FR-003** (US1): Mit mindestens einem Projekt MUST die Startseite die
  Projekte vor allem anderen zeigen; die Einführung bleibt über einen Link
  erreichbar.
- **FR-004** (US2): Jeder Einrichtungspunkt MUST seinen Zweck und die nächste
  Handlung in einem Satz nennen und direkt zu ihr führen.
- **FR-005** (US2): Der Lebenslauf MUST als erledigt gelten, wenn ein
  Lebenslauf-PDF hochgeladen ist oder eine eigene Lebenslauf-Vorlage aktiv ist
  und dieser Browser PDFs erzeugen kann (003 FR-015).
- **FR-006** (US2): „Vorlagen“ MUST zwischen „Demo aktiv“ und „eigene Vorlage
  aktiv“ unterscheiden; Demo-Vorlagen gelten als Empfehlung offen, nicht als
  Hindernis.
- **FR-007** (US2): Sind alle nötigen Punkte erledigt, MUST die Einrichtung von
  der Startseite verschwinden und wieder erscheinen, sobald ein nötiger Punkt
  offen ist.
- **FR-008** (US3): Jede Vorlagenkarte MUST den aktiven Stand zuerst nennen und
  genau eine nächste Handlung hervorheben; übrige Aktionen sind sichtbar
  nachrangig.
- **FR-009** (US3): Die Vorlagen-Seite MUST den Nutzen einer eigenen Vorlage
  nennen, einschließlich der selbst erzeugten PDFs.
- **FR-010** (US3): Die verwendeten Platzhalter einer eigenen Vorlage MUST auf
  Wunsch einsehbar sein, ohne ständig Platz einzunehmen.
- **FR-011** (US3): Die Platzhalter-Hilfe MUST von der Vorlagen-Seite
  erreichbar sein; sie ist kein eigener Punkt der Hauptnavigation mehr, ihre
  Adresse bleibt gültig.
- **FR-012** (US4): In den persönlichen Daten MUST PLZ und Ort nebeneinander
  stehen; jede Einrichtungsseite mit Formular hat eine Hauptaktion, die
  speichert und weiterführt.
- **FR-013** (US4): Der Lebenslauf-Schritt MUST in Name und Einleitung zum Weg
  der Person passen (eigene Vorlage: PDF optional; sonst: PDF nötig).
- **FR-014** (US4): Der Prompt-Schritt MUST nach dem Kopieren in einem Satz
  sagen, was im Sprachmodell zu tun ist und was zurückkommt.
- **FR-015**: Alle Funktionen der Einrichtung (Vorlagen herunterladen,
  hochladen, entfernen, PDF hochladen, löschen) MUST erhalten bleiben;
  gespeicherte Daten und Sicherungen bleiben unverändert lesbar.
- **FR-016**: Neue und geänderte Seiten MUST per Tastatur bedienbar sein, bei
  360 px ohne seitliches Scrollen auskommen und ihren Stand nicht nur durch
  Farbe zeigen.

### Key Entities

Keine neuen Daten zu Bewerbungen. Ob die Einführung gezeigt wird und welche
Punkte erledigt sind, ergibt sich aus dem vorhandenen Stand (Profil, Vorlagen,
Lebenslauf-PDF, Projekte).

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Drei von drei Personen, die Kandidu nicht kennen, nennen nach
  einer Minute auf der Startseite Zweck, Ablauf und ersten Schritt richtig.
- **SC-002**: In keiner der vier Lagen aus US2 bleibt ein Punkt offen, den die
  Person nicht erledigen muss, und keiner gilt als erledigt, bei dem Kandidu
  noch etwas fehlt.
- **SC-003**: Mit abgeschlossener Einrichtung steht auf der Startseite kein
  Einrichtungsblock.
- **SC-004**: Auf jeder Einrichtungsseite und Vorlagenkarte ist in jedem
  Zustand genau eine Schaltfläche als Hauptaktion hervorgehoben.
- **SC-005**: Eine neue Person kommt von der Startseite bis zum ersten
  angelegten Projekt nur mit den jeweils hervorgehobenen Handlungen.
- **SC-006**: Die automatische Barrierefreiheitsprüfung findet auf Startseite
  und Einrichtung in allen genannten Zuständen keinen Befund.

## Assumptions

- Nötig für eine abgeschlossene Einrichtung sind persönliche Daten und ein
  Lebenslauf nach FR-005. Eigene Vorlagen sind empfohlen, nicht nötig.
- Demo-Vorlagen erzeugen weiterhin keine PDFs (003 FR-014, FR-015); die
  Einrichtung erklärt das, statt es zu ändern.
  [NEEDS CLARIFICATION: Sollen auch Demo-Vorlagen PDFs erzeugen, damit ein
  erster Durchlauf ohne Word oder LibreOffice möglich ist? Das würde 003
  FR-014 und FR-015 ändern und die Einführung deutlich vereinfachen.]
- SC-001 prüft der Owner mit Testpersonen am Gate; automatisch prüfbar sind
  SC-002 bis SC-006.
- Die Einführung braucht keinen eigenen gespeicherten Zustand; sie richtet sich
  danach, ob es Projekte gibt.
- Texte bleiben deutsch und in der Du-Form.

## Out of Scope

- Geführte Tour mit Überlagerungen, Videos, Beispielprojekt mit Demo-Daten.
- Vorlagen-Editor im Browser, Vorschau der Vorlage.
- Nachweise, Daten und Speicher (außer Verlinkung).
- Der Projektschritt „Links“ (Befund U21).
