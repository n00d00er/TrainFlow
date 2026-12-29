# TrainFlow v2.0 – Offline Trainingsplan (PWA)

TrainFlow ist eine vollständig offline-fähige Trainingsplan-PWA für Smartphone und Desktop – ohne Login, ohne Server und ohne externe Abhängigkeiten, jetzt mit modularer wissenschaftlicher Trainings- und Übungsdatenbank.

## Dateistruktur (komplettes Release)
- `index.html` – App-Oberfläche & PWA-Einstiegspunkt
- `app.js` – Hauptanwendung (Live-Training, Offline-Excel-/CSV-Import, Grafiken, Backups)
- `core/science-engine.js` – Evidenzbasierter Plan-Assistent, Sport-Scheduler, fraktionale Analyse & Tipps-Engine
- `data/science-rules.js` – Wissenschaftliche Regel- & Volumen-Datenbank (MEV/MAV/MRV, RIR, Pausen, Balance, Quellen)
- `data/exercises.js` – 84 kuratierte Übungen über 21 Bewegungsmuster & 14 anatomische Muskeln inkl. Alternativen & Cues
- `sw.js` – Service Worker (`trainflow-pwa-v2`) für komplettes Offline-Caching aller Module
- `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon.svg`, `.nojekyll`

## Auf GitHub Pages aktualisieren / bereitstellen
1. `trainflow-pwa-v2.zip` vollständig entpacken.
2. Alle Dateien und die beiden Ordner (`core`, `data`) gemeinsam ins Hauptverzeichnis deines GitHub-Repositorys hochladen (**Add file → Upload files** → alles markieren & hineinziehen → **Commit changes** auf `main`).
3. Bestehende lokale Pläne und Trainingslogs auf Handys bleiben automatisch erhalten; der neue Service Worker (`v2`) zeigt oben das Update-Banner an.
