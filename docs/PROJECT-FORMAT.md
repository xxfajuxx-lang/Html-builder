# HTML Studio Projektformat

Aktuelles Dateiformat: `.htmlstudio.json`

## Grundstruktur

```json
{
  "name": "Mein Projekt",
  "version": 1,
  "activePageId": "page-home",
  "pages": [
    {
      "id": "page-home",
      "name": "Startseite",
      "elements": []
    }
  ]
}
```

## Elementmodell

Elemente besitzen eine stabile ID, einen Typ, eine Bezeichnung, Position, Größe und Darstellungswerte. Typische Felder sind:

- `id`, `type`, `name`, `text`
- `x`, `y`, `width`, `height`
- `color`, `background`, `fontSize`, `opacity`
- `rotation`, `radius`, `locked`

## Kompatibilität

Das Feld `version` kennzeichnet die Projektformat-Version. Künftige Migrationen sollen vor dem Speichern eine Sicherung ermöglichen. Unbekannte Felder sollen beim Import möglichst erhalten bleiben.

## Hinweis

Das Format ist in Entwicklung. Noch nicht alle geplanten Komponenten, Verbindungen, Animationen und Assets werden aktuell gespeichert.
