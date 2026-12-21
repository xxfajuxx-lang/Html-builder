# Architektur

## Leitlinien

HTML Studio ist eine lokale Desktop-Anwendung. Die Benutzeroberfläche wird mit HTML, CSS und JavaScript gebaut und über Tauri 2 als Desktop-App verpackt.

- **Frontend:** Vite, ES-Module, HTML/CSS/JavaScript
- **Desktop-Schicht:** Tauri 2 und Rust
- **Projektpersistenz:** lokales JSON-Projektformat; Browser-LocalStorage dient aktuell nur der Wiederherstellung im Editor
- **Build:** GitHub Actions für Linux sowie plattformübergreifende Desktop-Builds

## Module

| Pfad | Verantwortung |
|---|---|
| `index.html` | App-Shell und Bereiche |
| `styles.css` | Layout und visuelles Design |
| `src/state.js` | Projektzustand, Elemente und Verlauf |
| `src/render.js` | Arbeitsfläche, Ebenen, Eigenschaften und Codeansicht |
| `src/commands.js` | Slash-Command-Auswertung |
| `src/main.js` | UI-Ereignisse und Anwendungssteuerung |
| `src-tauri/` | Native Desktop-Hülle |
| `.github/workflows/` | Build- und Qualitätsprüfungen |

## Geplante Architekturgrenzen

Weitere Funktionen sollen in eigenständige Module wandern: Canvas-Interaktion, Seitenverwaltung, Asset-Manager, Code-Editor, Vorschau, Export-Pipeline, Medienadapter, Automatisierungen und KI-Dateiaustausch.

Geräte-APIs müssen Fähigkeiten zur Laufzeit prüfen und bei fehlenden Berechtigungen oder Browser-Unterstützung verständliche Meldungen anzeigen.

## Sicherheitsmodell

Projekte bleiben lokal. Externe KI-Dienste oder andere Programme erhalten keinen automatischen Zugriff auf lokale Dateien. Ein späterer Austausch muss auf explizit ausgewählten Dateien beruhen. Code in Vorschauen sollte isoliert ausgeführt werden.
