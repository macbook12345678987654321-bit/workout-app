# Auftrag: Workout-App „Wechselsatz“ (Fassung 4)

Baue mir eine Workout-App für zuhause, nur für mich privat.

**Geräte:** eine Kettlebell 16 kg, eine BaseBar Pro (freistehende Stange), eigenes Körpergewicht.

**Kernidee:** Ich mache einen Satz mit möglichst vielen sauberen Wiederholungen und wechsle sofort zur nächsten Übung. Die anderen Übungen sind die Pause.

**Wenn sich Ziele widersprechen, gilt diese Reihenfolge:**

1. Sicherheit
2. Keine Daten verlieren
3. Das Workout läuft ohne Störung durch
4. Möglichst wenig Tippen
5. Aussehen
6. Zusatzfunktionen

**Stand:** Version 1.0.0 ist komplett gebaut. Dieser Auftrag beschreibt, wie die App sich verhalten soll. Neue Wünsche zuerst hier eintragen, dann bauen.

---

## 1. Was die App können soll

### Sieben Trainingsarten

| Art | Ablauf | Weiter geht es | Was wird eingetragen? |
|---|---|---|---|
| **Max-Runde** (Hauptfunktion) | Pro Übung ein Max-Satz, dann Wechsel | Knopf „Fertig“ | Wert pro Satz, während des Wechsels |
| **Sätze im Wechsel** | Feste Wiederholungen, etwa 2 vor dem Maximum aufhören, dann Wechsel. Kein Warten zwischen den Sätzen | Knopf „Fertig“ | Wert pro Satz, während des Wechsels |
| **EMOM** | Jede Minute startet die nächste Übung | Automatisch | Vorgabe gilt als geschafft. Ein Tipp auf „Weniger geschafft“ ändert den Wert |
| **Zirkel** | Feste Arbeits- und Wechselzeit | Automatisch | Wert pro Satz, während des Wechsels |
| **AMRAP** | So viele Runden wie möglich in fester Zeit | Knopf „Runde fertig“ | Volle Runden, am Ende die Wiederholungen der angefangenen Runde |
| **Leiter** | Wiederholungen steigen je Stufe, Zeit läuft hoch | Knopf „Stufe fertig“ | Nichts, die Stufen zählen. Am Ende änderbar |
| **Tabata** | 20 s Arbeit, 10 s Pause, 8 Intervalle, zwei Übungen im Wechsel | Automatisch | Nur am Ende, freiwillig. 10 s sind zu kurz zum Tippen |

### Ablauf der Max-Runde

1. Großer Bildschirm: Übung, Runde, letzter Wert, Bestwert.
2. Ich mache den Satz und tippe auf „Fertig“.
3. Die Wechselzeit startet sofort (Standard 30 s, einstellbar von 0 bis 90 s). Die nächste Übung steht groß da.
4. Währenddessen trage ich die Wiederholungen des letzten Satzes ein:
   - Große Knöpfe − und + und ein Knopf „Stimmt“.
   - Der Vorschlag kommt aus **derselben Übung, demselben Workout und derselben Runde** beim letzten Mal. Gibt es das nicht, gilt der letzte Wert der Übung.
   - Ein Vorschlag ist blass und trägt das Wort „Vorschlag“. Er zählt erst, wenn ich − oder + oder „Stimmt“ tippe.
5. Am Ende der Wechselzeit kommt ein Ton. Der nächste Satz beginnt, die Zeit läuft hoch.
6. Habe ich nichts bestätigt, ist der Satz „offen“. Er bleibt während des nächsten Satzes klein antippbar und kann am Ende nachgetragen werden. **Offene Sätze zählen nie für Bestwerte oder Vorgaben.**
7. Knöpfe „+15 s“ und „Jetzt starten“ während der Wechselzeit.
8. Bei 0 s Wechselzeit startet der nächste Satz sofort, ohne 3-2-1. Eintragen geht dann im laufenden Satz.
9. Klein anzeigen: „Seit dem letzten Satz dieser Übung: 5:10 min“.

**Halteübungen** zählen in Sekunden. Die App schlägt die gemessene Satzzeit vor.

**Einseitige Übungen:**

- Mit „Fertig“-Knopf: erst links, dann „Seite wechseln“, dann rechts, dann „Fertig“. Werte getrennt eintragen.
- Mit fester Zeit: Seitenwechsel nach der Hälfte der Arbeitszeit, mit eigenem Ton.

### Weitere Funktionen

- **Mein Standard:** Steht immer oben auf dem Start. 5 min Aufwärmen, dann 2 Runden: Klimmzüge → Liegestütze → Ausfallschritt nach hinten → Rudern → Dips am Stuhl → Wandsitz. Zum Abschluss einmal Hollow Hold, Pike-Liegestütze und Seitstütz. Jede Übung ist tauschbar, zum Beispiel Wandsitz gegen Poliquin-Step-ups.
- **Knie schonen:** Schalter, am Anfang an. Kniebeugen gehen dann nur bis zum Stuhl. Eigene Workouts und „Mein Standard“ bleiben unverändert.
- **Harte Sätze pro Woche:** Pro Bewegungsmuster, Richtwert 10. EMOM und AMRAP zählen nicht mit.
- **Startseite:** Ganz oben „Mein Standard“ als große Karte mit Figur und einem Knopf. Darunter die Woche von Montag bis Sonntag mit Haken an Trainingstagen und das zuletzt gemachte Workout. Danach zwei Fragen: Wie viel Zeit (10, 20, 30 min)? Womit (Stange, Kettlebell, beides)? Dazu drei verschiedene Vorschläge, der Rest auf Tipp.
- **Eigene Workouts:** Vorlage kopieren, Übungen tauschen, Reihenfolge, Runden und Zeiten ändern.
- **Übung tauschen:** Auch während des Workouts. Nur gegen Übungen mit gleichem Bewegungsmuster **und passender Stangenhöhe**. Danach fragen: „Nur heute“ oder „Immer“.
- **Verlauf:** Datum, Workout, Werte, Dauer, Notiz. Jeder Eintrag ist nachträglich änderbar und löschbar (mit Nachfrage).
- **Fortschritt:** Bestwert und Verlauf pro Übung. Rekorde mit Wort und Zeichen markieren.
- **Vorgaben passen sich an:** Siehe Abschnitt 4.

### Das brauche ich nicht

Anmeldung, Server, Strava-Anbindung, Kalorien, Videos, soziale Funktionen, KI-Trainer, Kamera-Zählung, Abzeichen.

---

## 2. Die Geräte

Zwei Höhen: 92 cm und 138 cm. Der Umbau ist mühsam. **Die Stange bleibt deshalb normalerweise immer auf 138 cm.** Ein Schalter „Stange bleibt auf hoch“ (am Anfang an) ersetzt Rudern unter der Stange in fertigen Workouts durch Rudern an der hohen Stange. Das ist weniger steil und geht ohne Umbau.

- **Hohe Stellung:** Klimmzüge, Chin-ups, Knieheben, Beinheben, Rudern an der hohen Stange. Beim Hängen sind die Beine angewinkelt.
- **Niedrige Stellung:** Rudern unter der Stange, Front Lever gehockt.

**Regeln:**

- **Pro Workout nur eine Höhe.** Der Baukasten warnt bei gemischten Höhen.
- Vor dem Start: „Stange auf hoch stellen“ oder „Stange auf niedrig stellen“.
- Keine Dips, keine Muscle-ups, keine schwungvollen Klimmzüge an dieser Stange. Das ist meine Entscheidung. Dips gehen am festen Stuhl, nicht tiefer als bis die Schultern auf Ellbogenhöhe sind.
- Vor jedem Workout mit Stange: „Steht sie fest? Sind alle Bolzen eingerastet?“
- Bei Swings: genug Abstand zur Stange und nach vorne.
- Die Hinweise stehen zusammen auf **einem** Bildschirm mit **einem** Knopf, nicht als Kette von Fenstern.

---

## 3. Übungen

| Übung | Muster | Gerät | Zählung | Griff stark belastet |
|---|---|---|---|---|
| Klimmzüge | Ziehen | Stange hoch | Wdh. | ja |
| Chin-ups | Ziehen | Stange hoch | Wdh. | ja |
| Negative Klimmzüge | Ziehen | Stange hoch | Wdh. | ja |
| Rudern unter der Stange | Ziehen | Stange niedrig | Wdh. | ja |
| Kettlebell-Rudern | Ziehen | Kettlebell | Wdh. je Seite | ja |
| Liegestütze | Drücken | keins | Wdh. | nein |
| Enge Liegestütze | Drücken | keins | Wdh. | nein |
| Kettlebell-Drücken | Drücken | Kettlebell | Wdh. je Seite | nein |
| Clean and Press | Drücken | Kettlebell | Wdh. je Seite | ja |
| Goblet Squat | Beine | Kettlebell | Wdh. | nein |
| Ausfallschritt nach hinten | Beine | keins oder Kettlebell | Wdh. je Seite | nein |
| Swing beidhändig | Hüfte | Kettlebell | Wdh. | ja |
| Rumänisches Kreuzheben | Hüfte | Kettlebell | Wdh. | ja |
| Glute Bridge | Hüfte | keins | Wdh. | nein |
| Hollow Hold | Rumpf | keins | Sekunden | nein |
| Seitstütz | Rumpf | keins | Sekunden je Seite | nein |
| Knieheben im Hang | Rumpf | Stange hoch | Wdh. | ja |

Dazu kommen: Rudern an der hohen Stange, Pike-Liegestütze, Dips am Stuhl, Kniebeugen und Goblet Squat zum Stuhl, Poliquin-Step-ups, Wandsitz, Kreuzheben im Schrittstand, einbeinige Glute Bridge, Superman, Unterarmstütz, langsame Bergsteiger, Beinheben, Front Lever gehockt. Alle Angaben stehen in `js/daten/uebungen.js`.

Keine Sprünge. Das ist leiser in der Wohnung.

Ausfallschritte mit und ohne Kettlebell haben getrennte Bestwerte.

Pro Übung: Ablauf in höchstens 3 Sätzen, ein häufiger Fehler, eine leichtere und eine schwerere Variante, eine bewegte 3D-Figur mit rot markierten Muskeln. Die Figuren sind selbst gemacht, vorab berechnet und laufen offline. Ist „Bewegung reduzieren“ an, steht das Bild still. Auch die Aufwärmübungen haben eine Figur. Die Technikhilfe ist am Anfang an und abschaltbar.

**Reihenfolge-Regeln (auch für den Baukasten):**

- Nie zweimal das gleiche Muster hintereinander, auch nicht beim Rundenwechsel.
- Möglichst nie zwei Übungen mit starker Griffbelastung hintereinander.
- Geht das nicht anders (drei Übungen, Leiter): Die Griffübung kommt **nach** dem Klimmzug, nie direkt davor.
- Bei Verstoß im Baukasten: Hinweis zeigen, nicht verbieten.

**Swings bis zum Maximum:** Mit 16 kg kann ein Satz sehr lang werden, und müde Swings sind riskant. Deshalb endet der Max-Satz bei Swings spätestens bei 30 Wiederholungen (einstellbar). Die App zeigt: „Höchstens 30. Hör auf, sobald der Schwung nachlässt.“ Ein Wert an der Grenze gilt als „Grenze erreicht“, nicht als Rekord.

---

## 4. Fertige Workouts

Es gibt 42: die 12 Klassiker unten, 15 Ganzkörper-Workouts (10, 20, 30 min), 10 ohne Kettlebell und 5 nur mit Kettlebell. Alle setzen auf Übungen für viele Muskeln zugleich. Die Liste steht in `js/daten/workouts.js`.

Dauer der Max-Runden schätzen: 45 s pro Satz, doppelt bei einseitigen Übungen, plus Wechselzeit. Nach dem letzten Satz kommt kein Wechsel mehr. **Dauern immer berechnen, nie eintragen.** Ab der dritten Einheit eines Workouts nimmt die App meine echten Zeiten.

### Max-Runden

1. **Klassik** (3 Runden, ca. 18 min, Stange hoch): Klimmzüge → Goblet Squat → Liegestütze → Swings → Hollow Hold
2. **Kurz und voll** (3 Runden, ca. 11 min, Stange hoch): Klimmzüge → Swings → Liegestütze
3. **Oberkörper plus** (3 Runden, ca. 25 min, Stange hoch): Chin-ups → Kettlebell-Drücken → Ausfallschritt nach hinten → Enge Liegestütze → Seitstütz

### EMOM

4. **EMOM 12** (4 Runden, Stange hoch): Klimmzüge 50 % → 15 Swings → Liegestütze 50 %
5. **EMOM 20** (4 Runden, Stange hoch): Klimmzüge 40 % → 12 Goblet Squats → Liegestütze 50 % → 15 Swings → 30 s Hollow Hold
6. **EMOM 16 nur Kettlebell** (4 Runden): 6 Clean and Press links → 12 Goblet Squats → 6 Clean and Press rechts → 30 s Hollow Hold

### Zirkel

7. **Zirkel 40/20** (4 Runden, 20 min, Stange hoch): Klimmzüge → Ausfallschritt nach hinten → Liegestütze → Swings → Hollow Hold
8. **Zirkel 30/30** (3 Runden, 18 min, Stange niedrig): Rudern unter der Stange → Goblet Squat → Liegestütze → Rumänisches Kreuzheben → Seitstütz → Glute Bridge

Im Zirkel darf ich früher aufhören. Der Rest der Arbeitszeit ist dann Pause.

### AMRAP

9. **AMRAP 10** (Stange hoch): Klimmzüge 40 % → 12 Swings → Liegestütze 40 %
10. **AMRAP 15** (Stange niedrig): 8 Rudern unter der Stange → 10 Goblet Squats → 5 Kettlebell-Drücken je Seite → 10 Glute Bridges

### Leiter und Tabata

11. **Leiter** (Stange hoch): Stufen mit 1, 2, 3, 4, 5 Klimmzügen, nach jeder Stufe 10 Swings. Höchste Stufe: 50 % des Maximums, aber nie mehr als 5. Danach beginnt ein neuer Durchgang bei 1, bis die Klimmzüge zusammen mindestens das 1,5-Fache des Maximums ergeben. Höchstens 4 Durchgänge.
12. **Tabata zum Abschluss** (4 min): Swings und Hollow Hold im Wechsel

### Woher die Prozentwerte kommen

- Beim ersten Start fragt die App nach den maximalen Klimmzügen und Liegestützen. „Weiß ich nicht“ ist erlaubt. Dann gelten 3 Klimmzüge und 10 Liegestütze als vorsichtiger Startwert.
- Prozent vom besten bestätigten Max-Satz der letzten 6 Wochen. Werte aus EMOM, AMRAP und Leiter zählen dafür nicht, sonst würden die Vorgaben immer kleiner. Abrunden, mindestens 1.
- Ohne Wert in dieser Zeit gilt der **letzte bekannte** Bestwert, egal wie alt. Die App zeigt dann: „Wert ist älter als 6 Wochen“. Nur wenn es gar keinen gibt, gilt die Angabe vom ersten Start.
- **0 Klimmzüge:** Die App ersetzt Klimmzüge in Vorgaben durch 3 Negative Klimmzüge und sagt das.
- Getauschte Übung ohne eigenen Wert: einmal nach dem Maximum fragen.
- Vorgaben sind immer von Hand änderbar.
- **Nach EMOM:** Alles geschafft: „Nächstes Mal +1?“ vorschlagen. Zweimal weniger geschafft: „Nächstes Mal −1?“. Nie von selbst ändern.

### Hinweise

- **Aufwärmen:** Vor jedem Workout 5 min anbieten (einstellbar), überspringbar: Armkreisen, Hüftbeugen ohne Gewicht, Kniebeugen, leichte Liegestütze, Schulterblätter ziehen.
- **Bei Max-Sätzen:** „Hör auf, wenn du die nächste Wiederholung nicht mehr sauber schaffst.“
- **Erholung:** Lag der letzte Max-Satz im gleichen Muster weniger als 48 Stunden zurück, zeigt der Start einen kurzen Hinweis. Kein Verbot.

---

## 5. Bedienung während des Workouts

- Die wichtigste Zahl ist aus 2 m lesbar: mindestens 25 % der Bildschirmbreite hoch.
- „Fertig“ ist der größte Knopf und liegt im unteren Drittel. Er reagiert 1 s lang nicht noch einmal, damit ein Doppeltipp nichts überspringt.
- Immer sichtbar: aktuelle Übung, Zeit, Runde, nächste Übung.
- Arbeit, Wechsel und Pause unterscheiden sich durch Wort, Zeichen und Farbe.
- Töne: 3-2-1 vor jedem Wechsel, ein anderer Ton zum Start, ein eigener zum Ende.
- Ansage der nächsten Übung per Sprache: zuschaltbar, am Anfang aus.
- Pause, Zurück und Überspringen sind möglich. Zurück löscht keine Werte. Beenden fragt nach und bietet „Speichern“ und „Verwerfen“.

**App verlassen oder abgestürzt:**

- Jede Änderung sofort speichern, nicht erst am Ende.
- Kurz weg (die App lebt noch): Die Uhr läuft nach echter Zeit weiter. Verpasste Intervalle werden als „offen“ markiert, nie als geschafft.
- App war beendet: „Workout fortsetzen?“ Es geht **pausiert** am Anfang des letzten Intervalls weiter.

---

## 6. Technik

- Web-App (PWA), Installation über Safari „Zum Home-Bildschirm“.
- Nur HTML, CSS und JavaScript. Kein Build-Schritt, kein Server, keine fremden Bibliotheken in der App. Testwerkzeuge dürfen npm nutzen.
- `index.html` im Hauptverzeichnis, nur relative Pfade, läuft auf GitHub Pages in einem Unterordner.
- Komplett offline. Alles liegt im Projekt.
- **Updates:** Meldung „Neue Version ist da“ mit Knopf „Jetzt laden“. Nie während eines laufenden Workouts. Die neue Version übernimmt erst nach dem Tippen. Die Versionsnummer steht unter „Mehr“.
- **Daten** nur auf dem Gerät (IndexedDB). Export und Import als JSON-Datei mit Formatnummer. Vor dem Import zeigen, was in der Datei steckt, und „Zusammenführen“ oder „Ersetzen“ anbieten. Eine kaputte Datei darf nichts verändern.
- Updates löschen nie Daten. Alte Sicherungen bleiben ladbar.
- Keine Passwörter, API-Keys oder persönlichen Daten im Code. Das Repository ist öffentlich. Testdaten sind erfunden und so benannt.

### Bekannte Stolperfallen auf dem iPhone (Stand Dezember 2026)

- **Timer:** Restzeit immer aus Zeitstempeln berechnen, nie Sekunden herunterzählen. Bei Rückkehr sofort neu berechnen.
- **Bildschirm:** Screen Wake Lock nutzen. In installierten Web-Apps geht das seit iOS 18.4. Nach jeder Rückkehr neu anfordern. Es gibt einen eigenen WebKit-Fehler dazu (Bug 255363). Schlägt es fehl, einen Hinweis zeigen.
- **Hintergrund:** Bei gesperrtem Bildschirm sind keine Töne zu erwarten. Das ehrlich in der App sagen.
- **Ton nach Rückkehr:** Web Audio kann in installierten Apps stumm bleiben, obwohl der Status „running“ lautet (Bug 291892). Verlass dich deshalb nicht auf den Status. Ton erst nach einem Tippen starten, nach Rückkehr beim nächsten Tippen neu aufbauen, Audiodateien als Ersatzweg, Knopf „Ton testen“.
- **Stummschalter:** Web Audio schweigt, wenn das iPhone stumm ist. `navigator.audioSession.type = "playback"` hilft, kann aber laufende Musik anhalten. Biete einen Schalter „Ton auch bei Stummschaltung (kann Musik stoppen)“ an, am Anfang aus. `transient` nicht nutzen, dafür sind Fehler gemeldet.
- **Speicher:** Safari und die installierte App haben getrennte Daten. Deshalb im Browser zuerst zur Installation auffordern, bevor ich etwas eingebe. Bei jedem Start `navigator.storage.persist()` anfragen. Nach 10 neuen Einheiten ohne Sicherung daran erinnern, nie während des Workouts.
- **Vibration:** Nicht einplanen.

### Aufbau

- Übungen und Workouts sind reine Daten in eigenen Dateien. Jede Übung und jedes Workout hat eine feste Kennung, die sich nie ändert.
- Ein Timer-Kern für alle sieben Arten, ohne Bezug zur Oberfläche. Er bekommt die Uhr von außen, damit er mit künstlicher Zeit testbar ist.
- Speicher: `einstellungen`, `eigeneWorkouts`, `einheiten`, `saetze`, `laufendesWorkout`.
- Jeder Satz speichert: Übung, Wert, Einheit, Seite, Runde, Zeitpunkt, Dauer, Zusatzgewicht, Vorgabe und Zustand (bestätigt, offen, übersprungen).
- Jede Einheit speichert eine Kopie des Workouts, wie es an dem Tag war. Spätere Änderungen verfälschen den Verlauf nicht.

---

## 7. Oberfläche

- Deutsch, einfache und kurze Texte.
- Touch-Flächen mindestens 48 px, im Workout mindestens 64 px. Safe Areas, Dark Mode, auch auf 320 px Breite.
- Farben nie allein verwenden, immer mit Wort oder Zeichen. Kontrast mindestens 4,5:1.
- Sicherheitshinweise sind immer an.
- Vier Bereiche: **Start**, **Workouts**, **Verlauf**, **Mehr**. Während des Workouts ist die Leiste weg. Auf allen vier Bereichen steht sie an genau derselben Stelle, auch wenn eine Seite kurz ist.
- Vom Öffnen der App bis zum ersten Satz des letzten Workouts: höchstens 3 Tipper (Aufwärmen übersprungen).

---

## 8. So arbeitest du

`RECHERCHE.md` enthält Marktvergleich und Quellen. Recherchiere nur nach, was du für Entscheidungen brauchst.

Die App ist auf einmal gebaut worden. Jetzt trainiere ich zweimal damit. Meine Rückmeldung geht vor jedem Plan. Bei Änderungen: zuerst alle Tests starten, dann ändern, dann alle Tests wieder starten.

Bei jeder Veröffentlichung die Versionsnummer in `js/version.js` und `sw.js` erhöhen. Sonst bekommt das iPhone die neue Fassung nicht.

Frag mich nur, wenn du etwas wirklich nicht selbst entscheiden kannst. Sonst nimm die beste Lösung und sag mir, welche.

**Zwei Testebenen, beide im Repo und mit einem Befehl startbar:**

- **Kern:** Jede Trainingsart einmal komplett mit künstlicher Zeit. Prozentwerte (auch für 0, 1, 3 und 10), Reihenfolge-Regeln, Import alter Formate.
- **Browser (Playwright):** alle Seiten und Knöpfe, hell und dunkel, 320 px und iPhone-Format, Touch, mitten im Workout schließen und fortsetzen, offline starten, Sicherung und Import, Update von alter auf neue Version ohne Datenverlust. Wenn WebKit verfügbar ist, dort zusätzlich testen.

`tests/daten/sicherung-format1.json` enthält erfundene Daten. Diese Datei nie ändern. Sie muss in jeder späteren Version laden.

Schau dir Screenshots selbst an und behebe, was unschön oder unlesbar ist. Meldet ein Test einen Fehler, finde die Ursache. Schalte keinen Test ab.

**Veröffentlichen:** Wenn alles läuft, darfst du nach `main` pushen. GitHub Pages schalte ich einmal selbst ein: Settings → Pages → Branch `main`, Ordner `/ (root)`. Prüfe danach, ob die Live-Seite die neue Versionsnummer zeigt. Kommst du nicht auf die Seite, sag es und nenne mir die Nummer, die ich sehen muss.

Pflege eine README: was die App kann, wie sie aufgebaut ist, woher die Inhalte kommen. Prüfe Technikhinweise gegen verlässliche Quellen und nenne sie. Sag mir, was du selbst geschrieben hast und was ungeprüft ist.

---

## 9. Fertig ist es, wenn

- ich „Klassik“ starten und ohne Umwege durchziehen kann,
- jeder Satz im Verlauf steht, auch nach einem Absturz mittendrin,
- ein unbestätigter Vorschlag nirgends als Leistung zählt,
- der EMOM nach 12 Minuten im Test höchstens 0,2 s abweicht, auch nach einer Unterbrechung,
- alles im Flugmodus läuft,
- alle Workouts laufen durch,
- eine alte Sicherung lädt.

## 10. Dein Bericht an mich

- Kurz, in einfacher Sprache, mit Screenshots.
- Was ist neu, wo finde ich es, was muss ich tun?
- Welche Entscheidungen hast du selbst getroffen?
- Sag ehrlich, was du nicht testen konntest.
- Eine Prüfliste für mein iPhone, höchstens 5 Minuten: Ton, Ton nach Rückkehr in die App, Stummschalter, Ton neben Musik, Bildschirm bleibt an, Flugmodus.
