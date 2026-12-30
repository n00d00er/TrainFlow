# TrainFlow v3.7 – Offline Trainingsplan (PWA)

TrainFlow ist eine vollständig offline-fähige Trainingsplan-PWA für Smartphone und Desktop – ohne Login, ohne Server, ohne Profilzwang und ohne externe Abhängigkeiten.

## Neuerungen in v3.7 (Usability-Upgrade)
- **Live-Übungssuche & Muskelgruppen-Filter:** Ersetzt die langen 84er-Dropdowns im Plan-Editor und Live-Training durch eine schnelle Live-Suche mit Muskelgruppen-Chips, Gerätefilter und direkter `ⓘ`-Bildvorschau.
- **Eigene Übungen anlegen & verwalten:** Erstelle beliebige eigene Übungen (Name, Muskelgruppe, Gerät, Gewichtsart, Standard-Wdh., Setup/Notiz & Fehlerhinweise). Sie erscheinen sofort in Suche, Katalog, Plan, Live-Training und JSON-Backups – inklusive automatischer Muskelkarte und Volumen-Zählung.
- **Übungskatalog:** Direkt über **📚 Übungen** im Plan-Tab oder im Tab **Mehr** erreichbar.
- **Plan nach dem Erstellen benennen:** Sowohl nach **⚡ Schnell erstellen**, am Ende von **🧭 Ausführlich durchgehen** als auch bei **✏️ Eigenen Plan anlegen** kannst du deinem Plan direkt einen eigenen Namen geben.
- **Kompakterer Plan-Durchgang & schlankerer Assistent:** 3 kompakte Reiter unter dem Bild (**Warum & Muskeln** | **Ausführung** | **Alternativen**) sparen Scrollen am Handy; optionale Feintuning-Optionen im Assistenten sind sauber eingeklappt.
- **Keine Browser-Popups mehr:** Alle `prompt()`- und `confirm()`-Dialoge wurden durch saubere App-Modals ersetzt.

## Auf GitHub Pages aktualisieren / bereitstellen
1. `trainflow-pwa-v3.7.zip` vollständig entpacken.
2. Alle Dateien samt den Ordnern `core` und `data` in deinen lokalen VS-Code-Projektordner kopieren (bestehende Dateien ersetzen) und über **Source Control → Commit → Sync Changes** auf `main` pushen.
