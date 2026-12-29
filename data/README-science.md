# TrainFlow – Wissenschaftliche Datenbank (`data/`, v1.1.0)

Diese beiden ES-Module bilden die evidenzbasierte, nutzerpersonalisierte Logik-Schicht für den **Plan-Assistenten**, die **Übungserkennung beim Excel-Import**, die **Grafiken** und den Reiter **Verbesserungsvorschläge**.

## Dateien
- `data/science-rules.js` – Regelwerk (`SCIENCE_RULES`) inkl. fraktionaler Satzzählung (1,0 / 0,5), nutzerpersonalisierter Volumen-Landmarks (Alter, Schlaf/Stress, Fokus), Pausen- & Progressions-Anpassungen (inkl. weiblich/männlich/neutral), Körpergewichts-Faktoren, Hebel-Hinweisen nach Körpergröße, Balance-Quoten, Sport-Integration und 10 Studien-Referenzen.
- `data/exercises.js` – 84 kuratierte Übungen über 21 Bewegungsmuster und 14 anatomische Muskeln inkl. Alias-Matching, Equipment-Tags, Gelenkschonungs-Flags (`shoulder`, `knee`, `lowerBack`), Dehnungs-Fokus, Alternativen, Körpergewichts-Faktor und Ausführungs-Cues.
