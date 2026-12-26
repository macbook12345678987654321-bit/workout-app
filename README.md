# Wechselsatz

Private Workout-App für eine Kettlebell (16 kg), eine freistehende Stange und das eigene Körpergewicht. Ein Satz, sofort die nächste Übung: Die anderen Übungen sind die Pause.

**App:** https://macbook12345678987654321-bit.github.io/workout-app/
(einmal einschalten: Settings → Pages → Branch `main`, Ordner `/ (root)`)

**Aufs iPhone:** Link in Safari öffnen → Teilen → „Zum Home-Bildschirm“. Danach nur noch über das Symbol starten. Safari und die installierte App haben getrennte Daten.

## Was sie kann

- 42 fertige Workouts mit 4 bis 33 Minuten, dazu eigene Workouts im Baukasten
- Sieben Arten: Max-Runde, Sätze im Wechsel, EMOM, Zirkel, AMRAP, Leiter, Tabata
- 33 Übungen und 8 Aufwärmübungen als bewegte 3D-Figur, die arbeitenden Muskeln sind rot
- Zu jeder Übung Ablauf, häufiger Fehler, leichtere und schwerere Variante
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
| `js/` | Oberfläche, Ton, Speicher, Abspielen der Figuren |
| `bilder/` | Fertig berechnete Figuren, je Übung ein Bogen mit 20 Bildern und ein kleines Bild |
| `werkzeug/figuren/` | Damit werden die Figuren berechnet. Die App selbst braucht es nicht |
| `sw.js` | Offline-Betrieb und Updates |

**Bei jeder Änderung** die Nummer in `js/version.js` **und** `sw.js` erhöhen. Neue Dateien in die Liste in `sw.js` eintragen.

**Figuren ändern:** Haltungen stehen in `werkzeug/figuren/posen.py`. `python3 werkzeug/figuren/figuren.py --vorschau test.png klimmzug` zeigt eine schnelle Vorschau, ohne `--vorschau` entstehen die Bilder in voller Güte. Braucht Python mit numpy und Pillow sowie `g++`. Danach in `sw.js` die Nummer bei `wechselsatz-bilder-` erhöhen und denselben Namen in `tests/browser.mjs` anpassen. Sonst behält das iPhone die alten Bilder.

## Tests

```
npm test
```

`npm run test:kern` prüft die Regeln und spielt jedes Workout mit künstlicher Zeit durch. `npm run test:browser` klickt die ganze App in Chromium durch und legt Bilder in `tests/bilder` ab. Dafür muss Playwright installiert sein. Zum Ansehen: `npm start`.

Alle Testdaten sind erfunden.

## Woher die Inhalte kommen

- Die Quellen zur Technik stehen bei jeder Übung in `js/daten/uebungen.js` und in der App unter „Workouts“ → „Übungen“. Was keine Quelle hat, ist dort als ungeprüft markiert.
- Texte, Figuren, Muskel-Angaben und die Zusammenstellung der Ganzkörper-Workouts sind selbst gemacht. Kein Trainer oder Arzt hat sie geprüft.
- Hintergrund und Marktvergleich: [RECHERCHE.md](RECHERCHE.md). Regeln: [AUFTRAG.md](AUFTRAG.md). Prompts für Änderungen: [STARTPROMPTS.md](STARTPROMPTS.md).

Die App ersetzt keinen ärztlichen Rat. Bei Schmerzen aufhören.
