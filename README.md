# HTML Studio

Eine lokal ausführbare, offline-fähige Grundlage für einen visuellen Website-Editor. Das Repository startet bewusst mit einer dependency-freien Web-App. Sie kann direkt im Browser geöffnet und später in einen Desktop-Container (z. B. Tauri) eingebettet werden.

## Aktueller Stand

**Bereits implementiert**
- Editor-Oberfläche mit Bibliothek, Arbeitsfläche, Eigenschaften und Ebenen
- Basis-Elemente: Überschrift, Text, Button, Eingabefeld, Container, Bild-Platzhalter, Trennlinie und Karte
- Elemente hinzufügen, auswählen, verschieben und skalieren
- Eigenschaften bearbeiten (Position, Größe, Text, Farben, Schriftgröße, Deckkraft, Ecken, Drehung)
- Ebenen auswählen und sperren
- Raster und Zoom
- Rückgängig/Wiederholen für dokumentierte Projektänderungen
- Projekt als JSON-basierte `.htmlstudio.json` speichern und öffnen
- einfacher HTML-Export
- erste Slash-Commands für ausgewählte Elemente

**Noch nicht fertig**
- vollständige CSS-/JavaScript-Codebearbeitung und bidirektionale Synchronisation
- robuste Bild-/Schrift-Assetverwaltung
- Multi-Page-Editor, Gruppierung, Mehrfachauswahl und Animationstimeline
- Tauri-Konfiguration und native Desktop-Pakete
- Kamera-/Mikrofon-/Scanner- und Geräteschnittstellen
- KI-Zentrale, Automatisierungssystem und Erweiterungs-API

## Start

1. Repository herunterladen oder klonen.
2. `index.html` lokal im Browser öffnen.
3. Elemente links anklicken und auf der Arbeitsfläche bearbeiten.
4. Über **Speichern** ein Projekt sichern; über **Öffnen** wieder laden.
5. Über **Exportieren** eine eigenständige HTML-Datei erzeugen.

Es werden keine externen Dienste und keine kostenpflichtigen Abhängigkeiten benötigt.

## Struktur

- `index.html` – App-Shell
- `styles.css` – Oberfläche und Layout
- `src/state.js` – Projektmodell und Undo/Redo-Zustand
- `src/render.js` – Canvas, Ebenen, Eigenschaften und Codeansicht
- `src/commands.js` – Slash-Command-Ausführung
- `src/main.js` – Ereignisse und Anwendungssteuerung

## Projektformat

Das Projekt wird als JSON gespeichert. Kernfelder: `name`, `version`, `activePageId`, `pages[]`, `elements[]`. Elemente besitzen eine stabile ID sowie Typ, Position, Größe und Darstellungswerte.

## Desktop-Ausbau

Tauri ist für die spätere native Verpackung vorgesehen. Die Web-App selbst benötigt dafür keine Cloud. Native Dateidialoge, Dateisystemzugriff und Installer werden in einem späteren Schritt ergänzt.