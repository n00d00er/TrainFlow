# TrainFlow – Wissenschaftliche Datenbank (`data/`)

Diese beiden ES-Module bilden die evidenzbasierte Logik-Schicht für den **Plan-Assistenten**, die **Übungserkennung beim Excel-Import** und den Reiter **Verbesserungsvorschläge**.

## Dateien
- `data/science-rules.js` – Regelwerk (`SCIENCE_RULES`) inkl. fraktionaler Satzzählung (1,0 / 0,5), Volumen-Landmarks (MV / MEV / MAV / MRV) nach Level, Ziel-Profile (Hypertrophie, Kraft, Athletik, Zeiteffizient), Split-Schablonen, Reihenfolge-Scoring, Balance-Quoten, Sport-Integration, Progressionslogik und Quellenverzeichnis.
- `data/exercises.js` – 84 kuratierte Übungen über 21 Bewegungsmuster und 14 anatomische Muskeln inkl. Alias-Matching, Equipment-Tags (`studio`, `maschinen`, `hanteln`, `home`), Gelenkschonungs-Flags (`shoulder`, `knee`, `lowerBack`), Dehnungs-Fokus (`lengthenedBias`), Alternativ-Verknüpfungen und Ausführungs-Cues.

## Integration in TrainFlow
Beide Dateien sind reine ES-Module (`export const ...`, `export function ...`) ohne externe Pakete und können direkt im Ordner `data/` auf GitHub Pages abgelegt und über `sw.js` offline gecacht werden.
