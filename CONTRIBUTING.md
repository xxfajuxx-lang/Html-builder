# Mitwirken an HTML Studio

Danke, dass du HTML Studio verbessern möchtest.

## Entwicklungsumgebung

- Node.js 22 oder neuer
- Rust stable für die Tauri-Desktop-App
- Linux: die Systembibliotheken aus der README installieren

## Lokal starten

```bash
npm install
npm run dev
```

Desktop-Modus:

```bash
npm run desktop:dev
```

## Vor einem Commit prüfen

```bash
npm test
npm run build
```

## Regeln

1. Bestehende Funktionen nicht ohne Grund entfernen.
2. Neue Funktionen modular und nachvollziehbar entwickeln.
3. Keine kostenpflichtigen Laufzeitdienste voraussetzen.
4. Keine externen Ressourcen als zwingende Voraussetzung für den Offline-Kern einbauen.
5. Nicht unterstützte Funktionen klar als in Entwicklung kennzeichnen.
6. Bei UI-Änderungen Tastaturbedienung und verständliche Beschriftungen berücksichtigen.
7. Keine Projektdateien stillschweigend überschreiben; Import- und Exportaktionen müssen nachvollziehbar sein.

## Pull Requests

Beschreibe Zweck, sichtbare Änderungen, Tests und bekannte Einschränkungen. Screenshots sind bei größeren UI-Änderungen hilfreich.
