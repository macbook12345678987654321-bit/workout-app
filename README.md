# Wechselsatz

Private Workout-App für eine Kettlebell (16 kg), eine freistehende Stange und das eigene Körpergewicht. Ein Satz, sofort die nächste Übung: Die anderen Übungen sind die Pause.

**App:** https://macbook12345678987654321-bit.github.io/workout-app/
(einmal einschalten: Settings → Pages → Branch `main`, Ordner `/ (root)`)

**Aufs iPhone:** Link in Safari öffnen → Teilen → „Zum Home-Bildschirm“. Danach nur noch über das Symbol starten. Safari und die installierte App haben getrennte Daten.

## Was sie kann

- 42 fertige Workouts mit 4 bis 33 Minuten, dazu eigene Workouts im Baukasten
- Sieben Arten: Max-Runde, Sätze im Wechsel, EMOM, Zirkel, AMRAP, Leiter, Tabata
- 33 Übungen mit Zeichnung, Ablauf, häufigem Fehler, leichterer und schwererer Variante
- Vorgaben aus den eigenen Bestwerten, Vorschläge für +1 und −1
- Verlauf, Rekorde, Kurven, harte Sätze pro Woche
- Übung tauschen, auch im Workout. Schalter „Knie schonen“ und „Stange bleibt auf hoch“
- Läuft offline. Daten bleiben auf dem Gerät, Sicherung als Datei unter „Mehr“

## Aufbau

Nur HTML, CSS und JavaScript, ohne Build und ohne fremde Bibliotheken.

| Ort | Inhalt |
|---|---|
| `js/daten/` | Übungen und Workouts als reine Daten |
| `js/kern/` | Regeln, Timer und Sicherungsformat, ohne Bezug zur Oberfläche |
| `js/` | Oberfläche, Ton, Speicher, Zeichnungen |
| `sw.js` | Offline-Betrieb und Updates |

**Bei jeder Änderung** die Nummer in `js/version.js` **und** `sw.js` erhöhen. Neue Dateien in die Liste in `sw.js` eintragen.

## Tests

```
npm test
```

`npm run test:kern` prüft die Regeln und spielt jedes Workout mit künstlicher Zeit durch. `npm run test:browser` klickt die ganze App in Chromium durch und legt Bilder in `tests/bilder` ab. Dafür muss Playwright installiert sein. Zum Ansehen: `npm start`.

Alle Testdaten sind erfunden.

## Woher die Inhalte kommen

- Die Quellen zur Technik stehen bei jeder Übung in `js/daten/uebungen.js` und in der App unter „Mehr“ → Übung. Was keine Quelle hat, ist dort als ungeprüft markiert.
- Texte, Zeichnungen und die Zusammenstellung der Ganzkörper-Workouts sind selbst gemacht. Kein Trainer oder Arzt hat sie geprüft.
- Hintergrund und Marktvergleich: [RECHERCHE.md](RECHERCHE.md). Regeln: [AUFTRAG.md](AUFTRAG.md). Prompts für Änderungen: [STARTPROMPTS.md](STARTPROMPTS.md).

Die App ersetzt keinen ärztlichen Rat. Bei Schmerzen aufhören.
