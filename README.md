# HTML Studio

HTML Studio ist ein lokal ausführbarer, offline-fähiger visueller Website-Editor. Die Oberfläche basiert auf HTML, CSS und JavaScript; Tauri 2 verpackt sie als Desktop-Anwendung für Windows, Linux und macOS.

## Schnellstart auf dem Laptop

Voraussetzungen:
- Node.js 22 oder neuer
- Rust stable (rustup)
- Für Linux zusätzlich die Tauri-Systembibliotheken (siehe Tauri-Voraussetzungen für Linux)

Im Repository-Ordner:

```bash
npm install
npm run dev
```

Danach die lokale Adresse aus dem Terminal im Browser öffnen.

## Desktop-Anwendung starten

```bash
npm install
npm run desktop:dev
```

## Desktop-Paket bauen

```bash
npm run desktop:build
```

Die erzeugten Installationspakete liegen anschließend unter `src-tauri/target/release/bundle/`. Die konkreten Formate hängen vom Betriebssystem ab (z. B. MSI/EXE unter Windows, DMG unter macOS und DEB/AppImage unter Linux).

## Builds über GitHub

Unter **Actions → HTML Studio Desktop Builds → Run workflow** kann ein Build für Windows, Linux und macOS gestartet werden. Die drei Ergebnisse werden als Actions-Artefakte bereitgestellt. Alternativ startet ein Git-Tag mit dem Muster `v*` den Build automatisch. Artefakte bleiben 14 Tage verfügbar.


## Drei Nutzungswege

HTML Studio soll in drei Varianten verfügbar sein:

1. **Webseite:** Die Web-Version wird über GitHub Pages veröffentlicht. Nach erfolgreicher Aktivierung und Bereitstellung ist sie unter [https://xxfajuxx-lang.github.io/Html-builder/](https://xxfajuxx-lang.github.io/Html-builder/) erreichbar.
2. **Android-App (APK):** Unter **Actions → HTML Studio · Android APK → Run workflow** kann ein Android-APK-Build gestartet werden. Das aktuelle CI-Artefakt ist eine Debug-APK zum Testen und Installieren; sie ist noch kein signiertes Release für den Play Store.
3. **Windows-App:** Der bestehende Workflow **HTML Studio · Windows Build** erstellt MSI- und EXE-Installer für Windows x64.

Die Weboberfläche wurde um ein mobiles Layout ergänzt: Werkzeugleisten umbrechen, Bibliothek und Eigenschaften werden untereinander angeordnet und die Gestaltungsfläche bleibt horizontal verschiebbar. Auf kleinen Displays kann die Arbeitsfläche dadurch weiterhin breiter als der Bildschirm sein, damit präzises Gestalten möglich bleibt.

### Builds und Downloads

- Web: GitHub Pages veröffentlicht die Website nach einem erfolgreichen Web-Workflow.
- Android: Das APK liegt nach erfolgreichem Android-Workflow unter **Actions → HTML Studio · Android APK → Artifacts**.
- Windows: MSI/EXE liegen nach erfolgreichem Windows-Workflow unter **Actions → HTML Studio · Windows Build → Artifacts**.

Android-Builds benötigen Java, Android SDK/NDK und Rust-Android-Toolchain. Die APK wird automatisiert als Debug-Build erstellt. Ein eigener Release-Signaturprozess wird später ergänzt.

## Aktueller Funktionsstand

**Implementiert**
- Editor-Oberfläche mit Elementbibliothek, Arbeitsfläche, Eigenschaften und Ebenen
- Basis-Elemente: Überschrift, Text, Button, Eingabefeld, Container, Bild-Platzhalter, Trennlinie und Karte
- Elemente hinzufügen, auswählen, verschieben und skalieren
- Eigenschaften wie Text, Position, Größe, Farbe, Hintergrund, Schriftgröße, Deckkraft, Ecken und Drehung bearbeiten
- Ebenen auswählen und sperren
- Raster und Zoom
- Rückgängig/Wiederholen für gespeicherte Editor-Aktionen
- Projektdateien im JSON-basierten Format `.htmlstudio.json` speichern und öffnen
- HTML-Export mit eingefügten Bildern, Hintergrundbild und gespeicherten Button-Aktionen
- Bilddateien direkt in Bildelemente einsetzen
- Webviewer-Element mit URL-Eingabe, eingebetteter Entwurfsansicht und sandboxed iframe im HTML-Export
- Lokale Studio-Einstellungen: hell/dunkel, Arbeitsflächengröße, Raster, einfacher Modus, automatisches Speichern und Raster-Einrasten
- Medien-Studio mit Kamera-Vorschau, Kamerawechsel, Fotoaufnahme, Videoaufnahme, Bildschirmaufnahme und Mikrofonaufnahme
- Sprache-zu-Text und QR-/Barcode-Erkennung, sofern Browser und Gerät die jeweiligen APIs unterstützen
- Hintergrundbild für die gesamte Arbeitsfläche mit Anpassung der Bildgröße
- eigener Commands-Bereich bei Buttons mit Code- und Link-Aktion
- erste Slash-Commands
- Tauri-Desktop-Konfiguration
- Linux-Build-Workflow für DEB und AppImage
- automatisierte Node-Projekttests und Frontend-Build-Prüfung

**Hinweise zu Gerätefunktionen**
- Kamera, Mikrofon und Bildschirmfreigabe benötigen eine ausdrückliche Geräteberechtigung.
- QR-/Barcode-Erkennung nutzt die Browser-API `BarcodeDetector`; sie ist nicht in allen Browsern verfügbar.
- Sprache-zu-Text nutzt die jeweilige Browser-Spracherkennung und kann je nach Browser eine Internetverbindung benötigen.
- Aufnahmen werden lokal als WebM bzw. Fotos als PNG gespeichert.

**Noch in Entwicklung**
- vollständige, bidirektionale HTML-/CSS-/JavaScript-Codebearbeitung
- zuverlässige Live-Vorschau-Synchronisierung
- mehrere Seiten und Navigation
- Mehrfachauswahl, Gruppierung, Ausrichtung und erweiterte Ebenen
- zentraler Asset-Manager mit Bild- und Schriftimport
- Responsive-Layouts und Animations-Zeitleiste
- erweiterte Medienbearbeitung wie Video-/Audio-Schnitt, Filter, OCR und vollständige Scanner-Verläufe
- Automatisierungen, Datenverwaltung, KI-Zentrale und Erweiterungssystem
- native Dateidialoge und ausgereifte Desktop-Integration

## Projektstruktur

- `index.html` – App-Shell
- `styles.css` – Oberfläche und Layout
- `src/state.js` – Projektmodell und Undo/Redo-Zustand
- `src/render.js` – Arbeitsfläche, Ebenen, Eigenschaften und Codeansicht
- `src/commands.js` – Slash-Command-Ausführung
- `src/main.js` – Ereignisse und Anwendungssteuerung
- `src-tauri/` – Tauri-Desktop-Anwendung
- `.github/workflows/desktop-build.yml` – automatisierte Desktop-Builds

## Projektformat

Das Projekt wird als JSON gespeichert. Kernfelder sind `name`, `version`, `activePageId`, `pages[]` und `elements[]`. Elemente besitzen eine stabile ID sowie Typ, Position, Größe und Darstellungswerte.

## Technische Hinweise

- Es werden keine Cloud-Dienste oder kostenpflichtigen Laufzeitdienste benötigt.
- Für die Entwicklung und das Erstellen nativer Pakete werden Node.js, Rust und die jeweiligen Betriebssystem-Buildwerkzeuge benötigt.
- Linux-Build und CI-Workflows sind eingerichtet. Ein erfolgreicher Paket-Build ist erst bestätigt, wenn GitHub Actions grün abgeschlossen ist und die Artefakte erzeugt wurden.
- Die Weboberfläche ist nicht durch bloßes Öffnen der HTML-Datei per `file://` zuverlässig startbar, da sie JavaScript-Module verwendet. Nutze `npm run dev` oder Tauri.


## Windows-Unterstützung

Für Windows-Geräte mit Intel- oder AMD-64-Bit-Prozessoren gibt es einen eigenen Workflow. Er erstellt einen MSI-Installer und einen EXE-Installer (NSIS).

1. GitHub öffnen und zu **Actions** wechseln.
2. **HTML Studio · Windows Build** auswählen.
3. **Run workflow** starten.
4. Nach erfolgreichem Abschluss das Artefakt `html-studio-windows-x86_64` herunterladen und entpacken.

Der Workflow prüft vorher mit `npm test` und `npm run build`, ob Tests und Frontend-Build erfolgreich sind. Windows-ARM-Geräte benötigen einen eigenen ARM64-Build und sind mit diesem x64-Paket nicht abgedeckt.
