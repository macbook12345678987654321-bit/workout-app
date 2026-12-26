# Recherche zur App „Wechselsatz“

Stand: 26. Dezember 2026. Grundlage sind Websuchen, also Auszüge aus App-Store-Seiten, Fehlerdatenbanken und Studien. Ich habe keine der Apps selbst benutzt und die Studien nicht im Volltext gelesen. Herstellerseiten waren von der Arbeitsumgebung aus gesperrt.

## 1. Was andere machen

| App | Stark bei | Was für „Wechselsatz“ fehlt oder unklar ist |
|---|---|---|
| [SmartWOD Timer](https://apps.apple.com/us/app/smartwod-timer-wod-clock/id1248966041) | AMRAP, EMOM, For Time, Tabata, Rundenzähler. 4,9 Sterne, rund 54.000 Bewertungen | Kein Beleg für Wiederholungen pro Übung |
| [Seconds Pro](https://apps.apple.com/us/app/seconds-pro-interval-timer-for-hiit-tabata/id363978811) | Freie Intervalle, sagt Übungen an | Ein Nutzer wünscht sich, dass der Timer beim Verlassen der App nicht zurückspringt |
| [Hevy](https://help.hevyapp.com/hc/en-us/articles/35650286563095) | Satz abhaken, springt im Supersatz zur nächsten Übung | Listen- statt Zirkelansicht. [Kritik](https://dr-muscle.com/hevy-workout-app-review/) an Grenzen der Gratisversion |
| [Strong](https://justuseapp.com/en/app/464254577/strong-workout-tracker-gym-log/reviews) | Klassisches Trainingstagebuch | Einzelne Nutzer berichten von nicht gespeicherten Einheiten |
| [XTA](https://xta.one/) | Zeigt die nächste Übung in der Pause, Werte am Ende änderbar | Eintragen während der Pause nicht belegt |
| [Simple Calisthenics](https://www.simple-calisthenics.com/features/workout-player) | Automatische Timer, vorausgefüllte Werte, Tausch mitten im Workout | Eintragen während der Pause nicht belegt |
| [Fitloop](https://apps.apple.com/us/app/fitloop-calisthenics-gym/id1474941254) | Aufwärm-, Supersatz- und Zirkelsätze, Schritt-für-Schritt-Modus | Kommt der Idee am nächsten. Nicht auf Kettlebell und Stange zugeschnitten |
| [KettleQuick](https://kettlequick.com/) | EMOM, AMRAP, Tabata, passt sich nach „zu leicht“ oder „zu schwer“ an | Kettlebell im Mittelpunkt |
| [NextRep](https://apps.apple.com/us/app/nextrep-kettlebell-planner/id6749649900) | Plant die Woche mit Kettlebell und Klimmzugstange, EMOM, AMRAP | Gleiche Geräte, aber kein Beleg für Max-Runden |
| [IronBell](https://github.com/jdmantillaq/IronBell) | Offenes Projekt mit Klimmzugstange, passt den Umfang nach Rückmeldung an | Gleiche Geräte, aber kein Beleg für Max-Runden |

**Ergebnis:** Einzelne Teile gibt es alle schon. Die Verbindung aus Max-Runde, Eintragen während des Wechsels, Vorgaben aus dem eigenen Bestwert und genau diesen Geräten habe ich nirgends belegt gefunden. Das beweist nicht, dass es sie nicht gibt. Fitloop lohnt einen eigenen Blick.

## 2. Was die Trainingsforschung zur Kernidee sagt

- **Wechselnde Übungen sparen Zeit ohne messbaren Nachteil.** [Meta-Analyse 2025](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12011898/), 19 Studien, 313 Personen: ähnliche Wiederholungszahlen, kürzere Einheiten, kein klarer Unterschied bei Kraft und Muskelaufbau. Gegenspieler-Paare schaffen sogar mehr Wiederholungen. Der Preis: Es fühlt sich anstrengender an.
- **Pausenlänge zählt.** Studien mit [Zugübungen](https://digibug.ugr.es/rdf/handle/10481/102915) und eine [Übersicht](https://pubmed.ncbi.nlm.nih.gov/19691365/) zeigen: 3 bis 5 Minuten erhalten mehr Wiederholungen als 1 Minute. Für Klimmzüge selbst fand ich keine Studie.
- **Passt das zu den Workouts?** Eigene Rechnung mit 45 s pro Satz und 30 s Wechsel: Bei „Klassik“ liegen zwischen zwei Klimmzugsätzen 5:30 min, bei „Kurz und voll“ 3:00 min. Beides liegt im guten Bereich.
- **Bis zum Versagen muss es nicht gehen.** Für [Muskelaufbau](https://www.fau.edu/newsdesk/articles/muscle-growth-strength-study) hilft Nähe zum Versagen, für Kraft kaum.
- **Swings enden bei Technikverlust.** So lauten die [Stoppzeichen von StrongFirst](https://www.strongfirst.com/?p=113456). Die Grenze von 30 ist meine eigene Festlegung.
- **48 Stunden Erholung** pro Muskelgruppe sind eine [verbreitete Faustregel](https://www.nsca.com/education/articles/kinetic-select/determination-of-resistance-training-frequency/), kein hartes Gesetz.

## 3. Was am iPhone gilt

- **Bildschirm bleibt an:** in installierten Web-Apps behoben seit [Safari 18.4](https://developer.apple.com/documentation/safari-release-notes/safari-18_4-release-notes.md) ([Bug 254545](https://bugs.webkit.org/show_bug.cgi?id=254545)). Neu anfordern nach Rückkehr: [Bug 255363](https://bugs.webkit.org/show_bug.cgi?id=255363), Stand unklar.
- **Ton nach Rückkehr:** [Bug 291892](https://bugs.webkit.org/show_bug.cgi?id=291892) war im gefundenen Stand noch offen. Normale Audiodateien funktionierten dort weiter. Der Ersatzweg im Auftrag ist also richtig.
- **Stummschalter:** Er lässt sich mit der [Audio Session](https://developer.mozilla.org/docs/Web/API/AudioSession/type) umgehen ([Bug 237322](https://auto-bugs.webkit.org/show_bug.cgi?id=237322)). Das kann Musik unterbrechen. Der Typ „transient“ hat [gemeldete Fehler](https://bugs.webkit.org/show_bug.cgi?id=264473).
- **Speicher:** Die 7-Tage-Löschung soll für installierte Apps nicht gelten, die [Quellen](https://developer.apple.com/forums/thread/710157) sind aber alt und uneinheitlich. [WebKit](https://webkit.org/?p=14403) gewährt dauerhaften Speicher eher, wenn die App installiert ist. Sicherungen bleiben wichtig.

## 4. Die Stange

- Eine [Verkaufsanzeige](https://finn.no/386779027) nennt 92 und 138 cm. Diese Werte sind inzwischen bestätigt und gelten in der App.
- Eine [andere Seite](https://expertbeacon.com/baseblocks-review/) nennt 190 und 240 cm. Das passt nicht zu dieser Bauart.
- Ein [Test](https://www.minusthegym.com/basebar-review-new-portable-pull-up-bar) des Vorgängermodells rät von Schwung ab. Dips hält er in der niedrigen Stellung für möglich. Dein Dip-Verbot ist also strenger als nötig. Ich habe es so gelassen.

## 5. Was sich im Auftrag geändert hat

### Fehler und Lücken

| Vorher | Problem | Jetzt |
|---|---|---|
| „Kurz und voll“ und „AMRAP 10“: Swings direkt vor den Klimmzügen | Die müde Hand bremst genau die wichtigste Übung | Swings nach den Klimmzügen, Liegestütze als Griffpause davor |
| Tausch nur nach Bewegungsmuster | Klimmzüge gegen Rudern unter der Stange wäre erlaubt, braucht aber einen Umbau | Auch die Stangenhöhe muss passen |
| Wert vorausgefüllt und zugleich „offen“ | Unklar, ob ein nie bestätigter Wert zählt | Vorschlag zählt erst nach Antippen |
| Vorschlag aus dem letzten Satz | In Runde 1 stünde der müde Wert aus Runde 3 | Vergleich mit derselben Runde vom letzten Mal |
| Ohne Wert in 6 Wochen gilt die Angabe vom ersten Start | Nach einer Pause fiele man auf einen uralten Wert zurück | Letzter bekannter Bestwert mit Hinweis |
| Mindestens 1 Klimmzug | Bei 0 Klimmzügen unlösbar | Ersatz: Negative Klimmzüge |
| Leiter bis 50 % des Maximums | Bei 5 Klimmzügen wären es nur 1 + 2, dann Schluss | Mehrere Durchgänge |
| EMOM, AMRAP, Tabata: Eintragen nicht beschrieben | Der Verlauf hätte Lücken | Regel für jede Art |
| Einseitige Übungen im Zirkel | Bei 3 Runden wäre eine Seite öfter dran | Seitenwechsel nach halber Zeit |
| Swings bis zum Maximum ohne Grenze | Sehr lange, müde Sätze | Grenze bei 30 |
| 3-2-1 bei 0 s Wechselzeit | Geht nicht | Eigene Regel |
| GitHub Pages vorausgesetzt | Es ist im Repo noch nicht eingeschaltet | Einmaliger Schritt für dich |

### Von anderen übernommen

- „+1“-Vorschlag nach Rückmeldung (KettleQuick, IronBell)
- Ansage der nächsten Übung (Seconds)
- Tausch „nur heute“ oder „immer“ (Streitpunkt in Hevy-Bewertungen)
- Sofort speichern (Beschwerden bei Strong)

### Bewusst weggelassen

KI-Trainer, Kamera-Zählung, Wochenplaner, soziale Funktionen. Das macht die App größer, nicht besser für deinen Zweck.

### Eigene Festlegungen ohne Quelle

Swing-Grenze 30, Leiter-Faktor 1,5, Startwerte 3 Klimmzüge und 10 Liegestütze, Erinnerung nach 10 Einheiten. Alles leicht zu ändern.

## 6. Muskelaufbau, Knie und neue Übungen

| Aussage | Quelle | In der App |
|---|---|---|
| Mehr Sätze pro Woche bringen mehr Muskeln, aber jeder weitere Satz bringt weniger. Ab etwa 10 pro Muskel und Woche wird es günstig. | [Übersicht](https://pmc.ncbi.nlm.nih.gov/articles/PMC5684266), [Übersicht 2022](https://pubmed.ncbi.nlm.nih.gov/35291645/) | Anzeige „Letzte 7 Tage“ mit Richtwert 10. Die App zählt Bewegungsmuster statt einzelner Muskeln, das ist eine Vereinfachung. |
| Muskelaufbau klappt mit etwa 5 bis 30 Wiederholungen, wenn man nah ans Maximum geht. | [Übersicht](https://pmc.ncbi.nlm.nih.gov/articles/PMC7927075/), [Meta-Analyse](https://pubmed.ncbi.nlm.nih.gov/28834797/) | Max-Runden und Sätze im Wechsel. Über 30 Wiederholungen rät die App zur schwereren Variante. |
| Belastete Beinübungen im Stand werden bei Knieproblemen oft auf 0 bis 45 Grad begrenzt, schwere Kniebeugen auf unter 90 Grad. | [NATA](https://pmc.ncbi.nlm.nih.gov/articles/PMC6208300), [Übersicht](https://pmc.ncbi.nlm.nih.gov/articles/PMC9897005) | „Knie schonen“: Kniebeugen nur bis zum Stuhl und nur so tief, wie es ohne Schmerz geht. |
| Hüft- und Knieübungen zusammen helfen besser als Knieübungen allein. | [Leitlinie, Zusammenfassung](https://www.aafp.org/pubs/afp/issues/2020/1001/p442.html) | Mehr Kreuzheben und Glute Bridge. |
| Tiefe Dips können die Schulter stark belasten. | [Studie](https://pmc.ncbi.nlm.nih.gov/articles/PMC9603242/) | Hinweis „nicht tiefer als Ellbogenhöhe“. |

Zu Poliquin-Step-ups fanden sich nur Quellen von Trainern, keine eigene Studie.

### Vergleich mit wissenschaftlich beworbenen Apps

- **RP Hypertrophy** passt die Zahl der Sätze pro Woche an. Übernommen: Sätze pro Woche zählen. Weggelassen: automatische Pläne.
- **Fitbod** erstellt jeden Tag ein neues Workout. Weggelassen, weil feste Workouts vergleichbarer sind.
- **MacroFactor Workouts** fragt auf Wunsch, wie viele Wiederholungen noch gegangen wären. Weggelassen, weil es mehr Tippen bedeutet.

Studien, die diese Apps direkt vergleichen, fanden sich nicht. Der [Vergleichstext](https://mesostrength.com/blog/best-hypertrophy-training-apps) stammt von einem Mitbewerber. Die Aussagen in diesem Abschnitt beruhen auf Suchauszügen, nicht auf vollständig gelesenen Studien.

## 7. Bilder, Startseite und die springende Leiste (Version 1.1.0)

| Frage | Ergebnis | Quelle | In der App |
|---|---|---|---|
| Bewegung oder Standbild? | Animationen halfen beim Lernen mehr als Standbilder, am stärksten bei Bewegungsabläufen (d = 1,06). Eine spätere Arbeit sieht das kritischer. | [Höffler und Leutner 2007](https://www.leibniz-ipn.de/en/research/publications/instructional-animation-versus-static-pictures-a-meta-analysis), [Gegenstimme](https://link.springer.com/article/10.1007/s11251-021-09541-w), [Judo-Studie](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC7730545/) | Jede Übung bewegt sich. |
| Was zeigen andere? | Muscle & Motion zeigt 3D mit farbigen Muskeln, Hevy Animationen, Fitbod Videos. | [Muscle & Motion](https://apps.apple.com/us/app/id1302056349), [Vergleich Hevy](https://loadmuscle.com/blog/load-muscle-vs-hevy), [Fitbod](https://www.techradar.com/health-fitness/fitbod-app-review) | 3D-Figur, Hauptmuskeln kräftig rot, Helfer hell. |
| Wie viel auf die Startseite? | Wenige Auswahlen, ein klarer Hauptknopf. | [Fallstudie](https://uxplanet.org/home-workout-app-case-study-5a421bfcc457), [Leitfaden](https://dataconomy.com/2025/11/11/best-ux-ui-practices-for-fitness-apps-retaining-and-re-engaging-users/) | Ein großer Knopf, zwei Fragen, drei Vorschläge. |
| Warum springt die Leiste? | Installierte Apps bekommen auf iOS auf kurzen Seiten eine um die Statusleiste zu kleine Fläche. Der leere Verlauf ist so eine Seite. | [Fehlerbeschreibung und Lösung](https://github.com/frappe/frappe-ui/pull/1289) | Jede Seite ist mindestens so hoch wie der Bildschirm. |

Die Aussagen zu Animationen, Apps und Startseite stammen aus Suchauszügen, nicht aus ganz gelesenen Arbeiten. Die Lösung für die Leiste wurde dort nur im iPhone-Simulator geprüft, hier nur in Chromium. Welche Muskeln eine Übung trifft, ist eine eigene Zuordnung.
