// Erzeugt die Testsicherung im Format 1 aus erfundenen Daten. Nur einmal gelaufen: Die Datei bleibt danach unverändert.
import { writeFileSync } from 'node:fs';
import { WORKOUTS } from '../../js/daten/workouts.js';
import * as R from '../../js/kern/regeln.js';
import * as T from '../../js/kern/timer.js';
import * as F from '../../js/kern/format.js';
const TAG = 86400000, T0 = Date.UTC(2026, 10, 2, 17);
const einheiten = [], saetze = [], startwerte = { klimmzug: { wert: 6, zeit: T0 }, liegestuetz: { wert: 18, zeit: T0 } };
['klassik', 'emom12', 'kurz', 'klassik'].forEach((id, n) => {
  const w = WORKOUTS.find((x) => x.id === id), ctx = { wechselzeit: 30, basis: (u) => R.basis(u, saetze, startwerte, T0 + n * 3 * TAG) };
  let t = T0 + n * 3 * TAG; const z = T.neu({ workout: w, abschnitte: R.plan(w, ctx), jetzt: t, id: `test-${n + 1}` }); z.begonnen = t;
  while (z.fertig === null) { t += 40000; T.tick(z, t); if (z.fertig === null && T.jetziger(z).dauer === null) T.weiter(z, t); else if (z.fertig === null) for (let k = 0; k < 200; k++) T.tick(z, t + k * 100); }
  z.saetze.forEach((s, k) => { if (s.zustand === 'offen' && !(n === 2 && k === 4)) T.eintragen(z, s.id, 6 + n + (k % 5)); });
  einheiten.push({ id: z.id, workoutId: id, workout: w, zeit: z.begonnen, dauer: Math.round(T.gesamt(z, 0) / 1000), komplett: true, notiz: n ? '' : 'Erfundene Testdaten' }); saetze.push(...z.saetze);
});
const einstellungen = { eingerichtet: true, wechselzeit: 25, grenze: 30, knie: true, startwerte, anpassung: { emom12: { klimmzug: 1 } } };
writeFileSync(new URL('./sicherung-format1.json', import.meta.url), JSON.stringify(F.sicherung({ einstellungen, eigeneWorkouts: [{ id: 'eigen-test', name: 'Testworkout', art: 'max', eigen: true, runden: 2, pause: 20, uebungen: [{ u: 'klimmzug' }, { u: 'goblet' }] }], einheiten, saetze }, T0 + 12 * TAG), null, 1));
