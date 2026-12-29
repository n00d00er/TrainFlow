# TrainFlow – Offline Trainingsplan (PWA)

TrainFlow ist eine vollständig offline-fähige Trainingsplan-Web-App (Progressive Web App) für Smartphone und Desktop – ohne Login, ohne Server und ohne externe Abhängigkeiten.

## Enthaltene Dateien
- `index.html` – Komplette App (UI, Offline-Excel-/CSV-Import mit Plausibilitätscheck, Plan-Assistent, Live-Training, Grafiken, Verbesserungsvorschläge)
- `manifest.webmanifest` – PWA-Metadaten für die Installation auf dem Home-Bildschirm
- `sw.js` – Service Worker für echtes Offline-Caching im Gym
- `icon-192.png`, `icon-512.png`, `icon.svg` – App-Icons für Android, iOS und Browser-Tab
- `.nojekyll` – Verhindert unnötige Jekyll-Verarbeitung auf GitHub Pages

## Auf GitHub Pages bereitstellen
1. Auf GitHub ein öffentliches Repository anlegen (z. B. `trainflow`).
2. Alle Dateien aus diesem Paket (**entpackt**, nicht als `.zip`) über **Add file → Upload files** ins Hauptverzeichnis hochladen und mit **Commit changes** speichern.
3. Unter **Settings → Pages** bei **Branch** `main` und `/(root)` wählen und auf **Save** klicken.
4. Nach ca. 1–2 Minuten ist die App unter `https://<dein-name>.github.io/<repo-name>/` erreichbar.

## App-Updates ausspielen
Wenn du später eine aktualisierte `index.html` hochlädst, erhöhe in `sw.js` einfach die Versionsnummer in Zeile 1 (z. B. von `trainflow-pwa-v1` auf `trainflow-pwa-v2`). Lokale Trainingspläne und Logs bleiben im Browser erhalten.
