// Sicherung: Format mit Nummer, strenge Prüfung vor jeder Änderung.
import { gibtEs } from '../daten/uebungen.js';
import { ARTEN } from '../daten/workouts.js';

export const FORMAT = 1;
const ZUSTAENDE = ['bestaetigt', 'offen', 'uebersprungen', 'ohne'];

export const sicherung = (d, jetzt = Date.now()) => ({ app: 'wechselsatz', format: FORMAT, erstellt: new Date(jetzt).toISOString(),
  einstellungen: d.einstellungen, eigeneWorkouts: d.eigeneWorkouts, einheiten: d.einheiten, saetze: d.saetze });

// Für spätere Formate: Eintrag n hebt eine Sicherung von Format n auf n + 1.
const SCHRITTE = {};

const istText = (x) => typeof x === 'string' && x.length > 0 && x.length < 300;
const istZahl = (x, a = -1e15, b = 1e15) => typeof x === 'number' && Number.isFinite(x) && x >= a && x <= b;
const objekt = (x) => x !== null && typeof x === 'object' && !Array.isArray(x);
const oder = (x, f) => x === undefined || x === null || f(x);

export function workoutGueltig(w) {
  return objekt(w) && istText(w.id) && istText(w.name) && w.art in ARTEN && Array.isArray(w.uebungen) && w.uebungen.length > 0 && w.uebungen.length <= 20
    && w.uebungen.every((e) => objekt(e) && istText(e.u) && oder(e.p, (x) => istZahl(x, 1, 200)) && oder(e.w, (x) => istZahl(x, 1, 999)) && oder(e.s, (x) => istZahl(x, 1, 999)) && oder(e.seite, (x) => ['links', 'rechts'].includes(x)) && oder(e.einmal, (x) => typeof x === 'boolean'))
    && (w.art === 'amrap' ? istZahl(w.minuten, 1, 120) : w.art === 'leiter' ? istZahl(w.stufen, 1, 20) : istZahl(w.runden, 1, 30))
    && (!['zirkel', 'tabata'].includes(w.art) || istZahl(w.arbeit, 5, 600)) && oder(w.pause, (x) => istZahl(x, 0, 600));
}
const einheitGueltig = (e) => objekt(e) && istText(e.id) && istText(e.workoutId) && istZahl(e.zeit, 0) && istZahl(e.dauer, 0) && workoutGueltig(e.workout) && oder(e.notiz, (x) => typeof x === 'string' && x.length <= 5000)
  && oder(e.runden, (x) => istZahl(x, 0, 999)) && oder(e.zusatz, (x) => istZahl(x, 0, 999));
const satzGueltig = (s) => objekt(s) && istText(s.id) && istText(s.einheit) && istText(s.uebung) && istZahl(s.zeit, 0) && istZahl(s.runde, 0, 999) && ZUSTAENDE.includes(s.zustand)
  && (s.zustand === 'bestaetigt' ? istZahl(s.wert, 0, 999) : oder(s.wert, (x) => istZahl(x, 0, 999))) && oder(s.vorschlag, (x) => istZahl(x, 0, 999)) && oder(s.vorgabe, (x) => istZahl(x, 0, 999)) && oder(s.seite, (x) => ['links', 'rechts'].includes(x));

/** Nur bekannte Einstellungen mit richtigem Typ übernehmen. */
export function einstellungenSaeubern(roh, standard) {
  const raus = structuredClone(standard);
  if (!objekt(roh)) return raus;
  for (const [k, v] of Object.entries(roh)) {
    if (!(k in standard)) continue;
    if (typeof standard[k] === 'number' && istZahl(v, 0)) raus[k] = v;
    else if (typeof standard[k] === 'boolean' && typeof v === 'boolean') raus[k] = v;
    else if (typeof standard[k] === 'string' && typeof v === 'string' && v.length < 300) raus[k] = v;
  }
  if (raus.wechselzeit > 90) raus.wechselzeit = 90;
  if (objekt(roh.startwerte)) for (const [k, v] of Object.entries(roh.startwerte)) if (gibtEs(k) && objekt(v) && istZahl(v.wert, 0, 999) && istZahl(v.zeit, 0)) raus.startwerte[k] = { wert: v.wert, zeit: v.zeit };
  if (objekt(roh.anpassung)) for (const [w, m] of Object.entries(roh.anpassung)) if (objekt(m) && w !== '__proto__') {
    raus.anpassung[w] = Object.fromEntries(Object.entries(m).filter(([k, v]) => gibtEs(k) && istZahl(v, -999, 999)));
  }
  return raus;
}

/** Liest eine Sicherung. Wirft einen verständlichen Fehler und ändert nie etwas. */
export function lesen(text) {
  let d;
  try { d = JSON.parse(text); } catch { throw new Error('Die Datei ist keine lesbare Sicherung.'); }
  if (!objekt(d) || d.app !== 'wechselsatz') throw new Error('Diese Datei gehört nicht zu Wechselsatz.');
  if (!Number.isInteger(d.format) || d.format < 1) throw new Error('Die Formatnummer fehlt.');
  if (d.format > FORMAT) throw new Error('Die Sicherung ist neuer als diese App. Lade zuerst die neue Version.');
  for (let f = d.format; f < FORMAT; f++) d = SCHRITTE[f](d);
  for (const [k, pruefe, name] of [['eigeneWorkouts', workoutGueltig, 'Workout'], ['einheiten', einheitGueltig, 'Einheit'], ['saetze', satzGueltig, 'Satz']]) {
    if (!Array.isArray(d[k])) throw new Error(`Der Teil „${k}“ fehlt.`);
    const n = d[k].findIndex((x) => !pruefe(x));
    if (n >= 0) throw new Error(`${name} Nummer ${n + 1} ist beschädigt. Es wurde nichts geändert.`);
  }
  const ids = new Set(d.einheiten.map((e) => e.id));
  if (d.saetze.some((s) => !ids.has(s.einheit))) throw new Error('Einige Sätze gehören zu keiner Einheit. Es wurde nichts geändert.');
  return d;
}

/** Zusammenführen: Vorhandenes auf dem Gerät bleibt, Fehlendes kommt dazu. */
export function zusammen(hier, neu) {
  const mische = (a, b) => { const ids = new Set(a.map((x) => x.id)); return [...a, ...b.filter((x) => !ids.has(x.id))]; };
  const vorhanden = new Set(hier.einheiten.map((e) => e.id));
  return { einstellungen: hier.einstellungen, eigeneWorkouts: mische(hier.eigeneWorkouts, neu.eigeneWorkouts), einheiten: mische(hier.einheiten, neu.einheiten),
    saetze: [...hier.saetze, ...neu.saetze.filter((s) => !vorhanden.has(s.einheit))] };
}
