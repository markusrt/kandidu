# Feature Specification: Kandidu – Eigene Vorlagen wieder herunterladen

**Feature Branch**: `004-template-download`

**Created**: 2026-12-01

**Status**: Accepted at C3 on 2026-12-01 (GATE T005), ship mode auto-merge

**Spec Language**: de-DE

**UI Default Locale**: de-DE (unverändert)

**Input**: User description: "Könntest du parallel einen Entwicklung starten für ein kleines Feature um eigene Vorlagen unter #/einrichtung/vorlagen wieder herunterzuladen?" (Chat 2026-12-01)

## Overview

Unter „Einrichtung → Vorlagen“ (`#/einrichtung/vorlagen`) kann man heute die
Demo-Vorlagen herunterladen und eigene Word-Vorlagen (DOCX) für Lebenslauf und
Anschreiben hochladen (001, FR-005, FR-007, FR-008). Die hochgeladene Datei
bleibt in Kandidu gespeichert, lässt sich dort aber nicht wieder herunterladen.
Wer die Originaldatei nicht mehr hat (anderes Gerät, gelöschte Datei, Wiederherstellung
aus einem Backup), kann die aktive Vorlage deshalb nicht weiter bearbeiten.

Dieses Feature ergänzt je Vorlagenkarte einen Download der aktiven eigenen
Vorlage.

## User Scenarios & Testing *(mandatory)*

### User Story 1 - Aktive eigene Vorlage herunterladen (Priority: P1)

Eine Person hat eine eigene Vorlage für Lebenslauf oder Anschreiben hochgeladen.
Sie öffnet „Einrichtung → Vorlagen“ und lädt genau diese Datei wieder herunter,
um sie in Word oder LibreOffice weiter anzupassen und erneut hochzuladen.

**Why this priority**: Das ist das ganze Feature.

**Independent Test**: Eigene Vorlage hochladen, Seite neu laden, auf der
Vorlagenkarte „Eigene Vorlage herunterladen“ wählen; die heruntergeladene Datei
ist Byte für Byte die hochgeladene Datei und trägt deren Dateinamen.

**Acceptance Scenarios**:

1. **Given** für den Lebenslauf ist eine eigene Vorlage aktiv, **When** die
   Person auf der Karte „Lebenslauf“ „Eigene Vorlage herunterladen“ wählt,
   **Then** erhält sie die gespeicherte Datei unverändert unter ihrem
   ursprünglichen Dateinamen.
2. **Given** für das Anschreiben ist eine eigene Vorlage aktiv, für den
   Lebenslauf nicht, **When** die Person die Seite ansieht, **Then** bietet nur
   die Karte „Anschreiben“ den Download der eigenen Vorlage an; die Karte
   „Lebenslauf“ bietet wie bisher nur die Demo-Vorlage an.
3. **Given** eine eigene Vorlage ist aktiv, **When** die Person die Seite neu
   lädt oder die Daten aus einem Backup wiederherstellt, **Then** ist der
   Download weiterhin verfügbar und liefert dieselbe Datei.
4. **Given** die gespeicherte Datei kann nicht gelesen werden, **When** die
   Person den Download wählt, **Then** zeigt Kandidu eine verständliche
   Fehlermeldung, startet keinen Download und lässt die Vorlage aktiv.

### Edge Cases

- Nach „Eigene Vorlage entfernen“ verschwindet der Download; nur die
  Demo-Vorlage bleibt.
- Eine abgelehnte neue Vorlage (FR-008 aus 001) ändert nichts: der Download
  liefert weiterhin die bisher aktive eigene Vorlage.
- Bedienung nur mit Tastatur und auf schmalen Bildschirmen (360 px) wie die
  übrigen Knöpfe der Karte.

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: Für jede Vorlagenart (Lebenslauf, Anschreiben) mit aktiver
  eigener Vorlage MUSS die Vorlagenkarte eine Aktion „Eigene Vorlage
  herunterladen“ anbieten.
- **FR-002**: Der Download MUSS die gespeicherte Datei unverändert (Byte für
  Byte) als Word-Dokument (DOCX) unter dem gespeicherten ursprünglichen
  Dateinamen liefern.
- **FR-003**: Ohne aktive eigene Vorlage DARF die Aktion NICHT angezeigt werden;
  der Download der Demo-Vorlage bleibt unverändert.
- **FR-004**: Kann die gespeicherte Datei nicht gelesen werden, MUSS Kandidu
  eine verständliche Fehlermeldung zeigen und DARF keinen Download starten;
  gespeicherte Daten bleiben unverändert.
- **FR-005**: Der Download DARF keine Daten verändern und keine Anfragen an
  fremde Server senden.
- **FR-006**: Alle neuen Texte MÜSSEN aus dem Nachrichtenkatalog kommen
  (Standard-Locale de-DE); die Aktion MUSS mit Tastatur bedienbar sein und die
  Barrierefreiheitsprüfungen der Seite bestehen.

### Key Entities

- **Vorlage (bestehend, 001)**: Art, ursprünglicher Dateiname, gespeicherte
  Datei, Hochladezeitpunkt, verwendete Platzhalter. Dieses Feature liest sie
  nur.

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: Die heruntergeladene Datei ist für beide Vorlagenarten
  bytegleich mit der hochgeladenen, auch nach einem Neuladen der Seite.
- **SC-002**: Eine Person erreicht den Download von der Vorlagenseite aus mit
  einer Aktion.
- **SC-003**: Kein bestehender Ablauf ändert sich: alle bisherigen
  automatisierten Prüfungen bestehen unverändert.

## Assumptions

- Der ursprüngliche Dateiname wird beim Hochladen bereits gespeichert (auf 200
  Zeichen gekürzt); er wird unverändert als Download-Name genutzt.
- Keine Änderung an Speicherformat, Backup oder Prüfung von Vorlagen.
- Die Demo-Vorlage bleibt wie bisher immer herunterladbar, auch wenn eine
  eigene Vorlage aktiv ist.
- Läuft parallel zu Feature 003 (PDF-Erzeugung, PR #9); dieses Feature berührt
  dessen Dateien nicht.
