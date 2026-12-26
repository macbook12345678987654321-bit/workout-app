// IndexedDB: nur auf diesem Gerät.
const NAME = 'wechselsatz', STAND = 1;
let db;
const warte = (r) => new Promise((ok, nein) => { r.onsuccess = () => ok(r.result); r.onerror = () => nein(r.error); });
const fertig = (t) => new Promise((ok, nein) => { t.oncomplete = () => ok(); t.onerror = () => nein(t.error); t.onabort = () => nein(t.error ?? new Error('Speichern abgebrochen')); });

export async function oeffnen() {
  const r = indexedDB.open(NAME, STAND);
  r.onupgradeneeded = (e) => { // Neue Stände ergänzen nur. Nie etwas löschen.
    if (e.oldVersion < 1) {
      r.result.createObjectStore('einstellungen');
      for (const n of ['eigeneWorkouts', 'einheiten', 'saetze']) r.result.createObjectStore(n, { keyPath: 'id' });
      r.result.createObjectStore('laufendesWorkout');
    }
  };
  db = await warte(r);
  db.onversionchange = () => db.close();
}
export async function alles() {
  const t = db.transaction(['einstellungen', 'eigeneWorkouts', 'einheiten', 'saetze', 'laufendesWorkout']);
  const [einstellungen, eigeneWorkouts, einheiten, saetze, lauf] = await Promise.all([
    warte(t.objectStore('einstellungen').get('alle')), warte(t.objectStore('eigeneWorkouts').getAll()), warte(t.objectStore('einheiten').getAll()),
    warte(t.objectStore('saetze').getAll()), warte(t.objectStore('laufendesWorkout').get('jetzt'))]);
  return { einstellungen, eigeneWorkouts, einheiten, saetze, lauf };
}
const schreibe = async (stores, f) => { const t = db.transaction(stores, 'readwrite'); f((n) => t.objectStore(n)); await fertig(t); };

export const einstellungenSpeichern = (e) => schreibe(['einstellungen'], (s) => s('einstellungen').put(structuredClone(e), 'alle'));
export const laufSpeichern = (z) => schreibe(['laufendesWorkout'], (s) => (z ? s('laufendesWorkout').put(z, 'jetzt') : s('laufendesWorkout').delete('jetzt')));
/** Einheit, Sätze und „läuft nicht mehr“ in einem Rutsch: ganz oder gar nicht. */
export const einheitSpeichern = (e, saetze) => schreibe(['einheiten', 'saetze', 'laufendesWorkout'], (s) => { s('einheiten').put(e); saetze.forEach((x) => s('saetze').put(x)); s('laufendesWorkout').delete('jetzt'); });
export const einheitAendern = (e) => schreibe(['einheiten'], (s) => s('einheiten').put(e));
export const satzAendern = (x) => schreibe(['saetze'], (s) => s('saetze').put(x));
export const einheitLoeschen = (id, saetze) => schreibe(['einheiten', 'saetze'], (s) => { s('einheiten').delete(id); saetze.forEach((x) => s('saetze').delete(x.id)); });
export const workoutSpeichern = (w) => schreibe(['eigeneWorkouts'], (s) => s('eigeneWorkouts').put(w));
export const workoutLoeschen = (id) => schreibe(['eigeneWorkouts'], (s) => s('eigeneWorkouts').delete(id));
export const ersetzen = (d) => schreibe(['einstellungen', 'eigeneWorkouts', 'einheiten', 'saetze'], (s) => {
  s('einstellungen').put(d.einstellungen, 'alle');
  for (const n of ['eigeneWorkouts', 'einheiten', 'saetze']) { s(n).clear(); d[n].forEach((x) => s(n).put(x)); }
});
