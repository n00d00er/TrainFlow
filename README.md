# TrainFlow v3.7.1 – Offline Trainingsplan (PWA)

TrainFlow ist eine vollständig offline-fähige Trainingsplan-PWA für Smartphone und Desktop – ohne Login, ohne Server, ohne Profilzwang und ohne externe Abhängigkeiten.

## Bugfix & Änderungen in v3.7.1
- **Start-Hänger behoben:** Syntaxfehler in `app.js` (ungewollte Zeilenumbrüche in den eigenen Übungen) korrigiert – die App startet wieder sofort.
- **Sauberes Offline-First ohne automatisches Neu-Laden:** `sw.js` arbeitet wieder rein *Cache-First* ohne erzwungenes Nachladen bei jedem Start und ohne automatischen Reload im Hintergrund (saubere Basis für späteres App-Store-Packaging). Ein Update wird nur noch bei aktivem Antippen im Banner oder manuell unter **Mehr** angestoßen.

## Enthaltene v3.7-Funktionen
- Live-Übungssuche & Muskelgruppen-Filter inkl. Gerätefilter & `ⓘ`-Anleitung
- Eigene Übungen anlegen, bearbeiten, im Katalog verwalten und im Backup mitsichern
- Plan-Namen direkt nach dem Erstellen festlegen (Schnell-Modus, Durchgang & leerer Plan)
- 3 kompakte Reiter im ausführlichen Plan-Durchgang & schlankerer Plan-Assistent
- Einheitliche In-App-Dialoge ohne native Browser-Popups
