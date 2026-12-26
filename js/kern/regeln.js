// Regeln ohne Oberfläche: Bestwerte, Vorgaben, Ablaufplan, Dauer, Reihenfolge.
import { uebung, UEBUNGEN, MUSTER } from '../daten/uebungen.js';
import { AUFWAERMEN } from '../daten/workouts.js';

export const TAG = 86400000;
export const FENSTER = 42 * TAG;
export const SATZ_SEKUNDEN = 45;
const maximum = (l) => l.reduce((a, b) => Math.max(a, b), 0);

/** Bestwert als Grundlage für Prozente. Nur Max-Sätze zählen, damit EMOM-Sätze den Wert nie nach unten ziehen. */
export function basis(id, saetze, startwerte = {}, jetzt = Date.now()) {
  const alle = [], neu = [];
  const s0 = startwerte[id];
  if (s0) { alle.push(s0.wert); if (jetzt - s0.zeit <= FENSTER) neu.push(s0.wert); }
  let hoechster = 0;
  for (const s of saetze) {
    if (s.uebung !== id || s.zustand !== 'bestaetigt') continue;
    const frisch = jetzt - s.zeit <= FENSTER;
    if (s.maximal) { alle.push(s.wert); if (frisch) neu.push(s.wert); }
    if (frisch) hoechster = Math.max(hoechster, s.wert);
  }
  if (neu.length) return { wert: Math.max(maximum(neu), hoechster), quelle: 'frisch' };
  if (alle.length) return { wert: Math.max(maximum(alle), hoechster), quelle: 'alt' };
  const u = uebung(id);
  if (u.basisVon) {
    const b = basis(u.basisVon.id, saetze, startwerte, jetzt);
    if (b.quelle !== 'standard') return { wert: Math.floor(b.wert * u.basisVon.faktor), quelle: b.quelle };
  }
  return { wert: Math.max(u.standard, hoechster), quelle: 'standard' };
}

export const prozent = (wert, p) => Math.max(1, Math.floor((wert * p) / 100));

/** Setzt „Knie schonen“, „Stange bleibt hoch“ und „0 Klimmzüge“ um. Eigene Workouts bleiben bei den ersten beiden unverändert. */
export function anpassen(w, ctx) {
  const hinweise = [];
  const frei = w.eigen || w.fest, mitKb = brauchtKb({ uebungen: w.uebungen.filter((e) => !uebung(e.u).knieErsatz) });
  const uebungen = w.uebungen.map((e0) => {
    let e = e0, u = uebung(e.u);
    if (ctx.stangeHoch && !w.eigen && u.hochErsatz) {
      hinweise.push(`${uebung(u.hochErsatz).name} statt ${u.name}`);
      e = { ...e, u: u.hochErsatz }; u = uebung(e.u);
    }
    if (ctx.knie && !frei && u.knieErsatz) {
      const ersatz = u.kb || mitKb ? u.knieErsatz : 'kniebeuge_stuhl';
      hinweise.push(`${uebung(ersatz).name} statt ${u.name}`);
      const neu = { ...e, u: ersatz }; delete neu.seite; return neu;
    }
    if ((e.u === 'klimmzug' || e.u === 'chinup') && ctx.basis(e.u).wert === 0) {
      hinweise.push(`Negative Klimmzüge statt ${u.name}`);
      const neu = { ...e, u: 'negativ' };
      if (e.p) { delete neu.p; neu.w = 3; }
      return neu;
    }
    return { ...e };
  });
  return { workout: { ...w, uebungen }, hinweise: [...new Set(hinweise)] };
}

/** Vorgabe einer Übung oder null bei Max-Sätzen. ctx.delta = gemerkte Änderungen je Übung. */
export function vorgabe(e, ctx) {
  const d = ctx.delta?.[e.u] ?? 0;
  if (e.s) return Math.max(5, e.s + d);
  if (e.p) return Math.max(1, prozent(ctx.basis(e.u).wert, e.p) + d);
  if (e.w) return Math.max(1, e.w + d);
  return null;
}

/** Leiter: so viele Durchgänge, bis die Wiederholungen das 1,5-Fache des Maximums ergeben, höchstens 4. */
export function leiterPlan(max, stufen = 5, p = 50) {
  const hoch = Math.min(stufen, prozent(max, p));
  const summe = (hoch * (hoch + 1)) / 2;
  let durch = 1;
  while (durch < 4 && durch * summe < 1.5 * max) durch++;
  return { hoch, durch };
}

/** Paare für „Sätze im Wechsel“. Bei ungerader Zahl bilden die letzten drei eine Gruppe. */
export function gruppen(n) {
  const g = [];
  for (let i = 0; i < n;) { const k = n - i === 3 ? 3 : Math.min(2, n - i); g.push([i, i + k]); i += k; }
  return g;
}

export const pauseVon = (w, ctx) => w.pause ?? ctx?.wechselzeit ?? 30;

/** Übersetzt ein Workout in eine flache Liste von Abschnitten. Das ist alles, was der Timer kennt. */
export function plan(w, ctx) {
  const ab = [];
  const pause = pauseVon(w, ctx);
  const maximal = w.art === 'max';
  const arbeit = (e, i, runde, dauer, mehr = {}) => {
    const u = uebung(e.u);
    const soll = vorgabe(e, ctx);
    const seiten = e.seite ? [e.seite] : u.einseitig ? ['links', 'rechts'] : [null];
    const eins = (seite, d) => ab.push({ typ: 'arbeit', uebung: e.u, i, runde, seite, dauer: d, soll, maximal,
      vorschlag: ctx.vorschlag?.(e.u, runde, seite) ?? soll ?? ctx.basis(e.u).wert, ...mehr });
    // Im EMOM gehören beide Seiten in eine Minute.
    if (w.art === 'emom' && seiten.length === 2) return eins('beide', dauer);
    seiten.forEach((s) => eins(s, dauer === null ? null : dauer / seiten.length));
  };
  const wechsel = (d) => { if (d > 0) ab.push({ typ: 'wechsel', dauer: d }); };

  const runde = (r, e, i, schluss) => {
    arbeit(e, i, schluss ? 1 : r, w.art === 'max' || w.art === 'saetze' ? null : w.art === 'emom' ? 60 : w.arbeit, schluss ? { schluss: true } : {});
    if (w.art !== 'emom') wechsel(pause);
  };
  const alle = w.uebungen.map((e, i) => [e, i]), haupt = alle.filter(([e]) => !e.einmal), schluss = alle.filter(([e]) => e.einmal);
  if (w.art === 'max' || w.art === 'zirkel' || w.art === 'tabata' || w.art === 'emom') {
    for (let r = 1; r <= w.runden; r++) haupt.forEach(([e, i]) => runde(r, e, i));
    schluss.forEach(([e, i]) => runde(1, e, i, true));
  } else if (w.art === 'saetze') {
    for (const [a, b] of gruppen(haupt.length)) for (let r = 1; r <= w.runden; r++)
      for (const [e, i] of haupt.slice(a, b)) runde(r, e, i);
    schluss.forEach(([e, i]) => runde(1, e, i, true));
  } else if (w.art === 'amrap') {
    ab.push({ typ: 'amrap', runde: 1, dauer: w.minuten * 60, teile: w.uebungen.map((e, i) => teil(e, i, vorgabe(e, ctx))) });
  } else if (w.art === 'leiter') {
    const [erste, ...rest] = w.uebungen;
    const d = ctx.delta?.[erste.u] ?? 0;
    const lp = leiterPlan(ctx.basis(erste.u).wert, w.stufen, erste.p ?? 50);
    const hoch = Math.max(1, Math.min(w.stufen, lp.hoch + d));
    let nr = 1;
    for (let k = 0; k < lp.durch; k++) for (let s = 1; s <= hoch; s++)
      ab.push({ typ: 'arbeit', runde: nr++, stufe: s, durchgang: k + 1, dauer: null, teile: [teil(erste, 0, s), ...rest.map((e, i) => teil(e, i + 1, vorgabe(e, ctx)))] });
  }
  // Nach dem letzten Satz kommt nur beim Zirkel und Tabata noch die Pause (feste Gesamtzeit).
  if (ab.at(-1)?.typ === 'wechsel' && w.art !== 'zirkel' && w.art !== 'tabata') ab.pop();
  return ab;
}
const teil = (e, i, soll) => ({ uebung: e.u, i, soll, seite: e.seite ?? (uebung(e.u).einseitig ? 'beide' : null) });

export const vorlauf = (minuten = 0) => [
  ...(minuten > 0 ? AUFWAERMEN.map(([name, text, bild]) => ({ typ: 'aufwaermen', name, text, bild, dauer: (minuten * 60) / AUFWAERMEN.length })) : []),
  { typ: 'bereit', dauer: 10 },
];

/** Geschätzte Dauer in Sekunden, immer aus den Daten. */
export function dauer(w, ctx) {
  return plan(w, ctx).reduce((s, a) => s + (a.dauer ?? (a.teile
    ? a.teile.reduce((t, x) => t + (x.soll ?? 10) * (uebung(x.uebung).einheit === 'sek' ? 1 : 2.5) * (x.seite === 'beide' ? 2 : 1), 10)
    : SATZ_SEKUNDEN)), 0);
}

/** Ab der dritten Einheit mit gleichem Aufbau gelten die echten Zeiten (Mittel der letzten drei). */
export function echteDauer(w, einheiten) {
  const gleich = einheiten.filter((e) => e.workoutId === w.id && e.komplett && gleicherAufbau(e.workout, w)).sort((a, b) => b.zeit - a.zeit).slice(0, 3);
  return gleich.length === 3 ? Math.round(gleich.reduce((s, e) => s + e.dauer, 0) / 3) : null;
}
const aufbau = (w) => JSON.stringify([w.art, w.runden, w.arbeit, w.pause, w.minuten, w.stufen, w.uebungen.map((e) => [e.u, !!e.einmal])]);
const gleicherAufbau = (a, b) => aufbau(a) === aufbau(b);

export const hoehen = (w) => [...new Set(w.uebungen.map((e) => uebung(e.u).stange).filter(Boolean))];
export const brauchtKb = (w) => w.uebungen.some((e) => uebung(e.u).kb);
export const musterVon = (w) => new Set(w.uebungen.map((e) => uebung(e.u).muster));

/** Hinweise zur Reihenfolge, auch über den Rundenwechsel hinweg. Verbietet nie etwas. */
export function reihenfolge(w) {
  const ctx = { basis: (id) => ({ wert: uebung(id).standard }) };
  const kurz = w.uebungen.length <= 3 || w.art === 'leiter' || w.art === 'tabata';
  let folge;
  if (w.art === 'amrap' || w.art === 'leiter') folge = [...w.uebungen, ...w.uebungen].map((e, k) => ({ id: e.u, i: k % w.uebungen.length }));
  else folge = plan(w, ctx).filter((a) => a.typ === 'arbeit').map((a) => ({ id: a.uebung, i: a.i }));
  folge = folge.filter((x, k) => !k || x.i !== folge[k - 1].i || w.uebungen.length === 1);
  const raus = new Map();
  for (let k = 1; k < folge.length; k++) {
    const a = uebung(folge[k - 1].id), b = uebung(folge[k].id);
    const key = (t) => `${t}:${a.id}>${b.id}`;
    if (a.muster === b.muster) raus.set(key('m'), { art: 'muster', text: `${a.name} und ${b.name} sind beide „${MUSTER[a.muster] ?? a.muster}“ und folgen direkt aufeinander.` });
    else if (a.griff && b.griff) {
      const vorZug = b.stange === 'hoch' && b.muster === 'ziehen';
      if (!kurz) raus.set(key('g'), { art: 'griff', text: `${a.name} und ${b.name} fordern beide stark den Griff und folgen direkt aufeinander.` });
      else if (vorZug && w.art !== 'leiter') raus.set(key('g'), { art: 'griff', text: `${a.name} direkt vor ${b.name} ermüdet die Hand. Tausch die Reihenfolge.` });
    }
  }
  const h = hoehen(w);
  if (h.length > 1) raus.set('h', { art: 'hoehe', text: 'Beide Stangenhöhen sind gemischt. Du müsstest mitten im Workout umbauen.' });
  return [...raus.values()];
}

/** Tausch: gleiches Muster und passende Stangenhöhe. */
export function tauschbar(id, w) {
  const alt = uebung(id);
  const h = hoehen(w);
  return UEBUNGEN.filter((u) => u.id !== id && u.muster === alt.muster && (!u.stange || h.includes(u.stange)));
}
export function getauscht(e, neu) {
  const a = uebung(e.u), b = uebung(neu);
  const n = { u: neu, ...(e.einmal ? { einmal: true } : {}) };
  if (e.seite && b.einseitig) n.seite = e.seite;
  const hatVorgabe = e.p || e.w || e.s;
  if (hatVorgabe) {
    if (b.einheit === 'sek') n.s = e.s ?? 30;
    else if (e.p) n.p = e.p;
    else if (e.w && a.einheit === b.einheit && !b.stange) n.w = Math.max(1, Math.round(e.w * (b.einseitig && !a.einseitig ? 0.5 : 1)));
    else n.p = 50;
  }
  return n;
}

/** Vorschlag beim Eintragen: gleiche Übung, gleiches Workout, gleiche Runde. Sonst letzter Wert der Übung. */
export function vorschlagAus(saetze, einheiten, workoutId) {
  const ids = new Set(einheiten.filter((e) => e.workoutId === workoutId).map((e) => e.id));
  const sortiert = saetze.filter((s) => s.zustand === 'bestaetigt').sort((a, b) => b.zeit - a.zeit);
  return (id, runde, seite) => {
    const passt = (s) => s.uebung === id && (!seite || seite === 'beide' || !s.seite || s.seite === seite);
    return (sortiert.find((s) => passt(s) && s.runde === runde && ids.has(s.einheit)) ?? sortiert.find((s) => passt(s) && s.maximal) ?? sortiert.find(passt))?.wert;
  };
}

/** Rekorde: bestätigt, höher als alles davor, und nicht an der Swing-Grenze gekappt. */
export function rekorde(saetze, grenze = 30) {
  const best = new Map(), raus = new Set();
  for (const s of [...saetze].filter((x) => x.zustand === 'bestaetigt').sort((a, b) => a.zeit - b.zeit)) {
    const alt = best.get(s.uebung);
    const gekappt = uebung(s.uebung).grenze && s.maximal && s.wert >= grenze;
    if (alt !== undefined && s.wert > alt && !gekappt) raus.add(s.id);
    if (alt === undefined || s.wert > alt) best.set(s.uebung, s.wert);
  }
  return raus;
}

/** Nach EMOM und Sätzen: +1 nach vollem Erfolg, −1 erst nach zweimal weniger. Nur Vorschläge. */
export function anpassungen(einheit, saetze, einheiten) {
  if (!['emom', 'saetze'].includes(einheit.workout.art)) return [];
  const vor = einheiten.filter((e) => e.workoutId === einheit.workoutId && e.id !== einheit.id && e.zeit < einheit.zeit).sort((a, b) => b.zeit - a.zeit)[0];
  const lage = (eid, u) => {
    const l = saetze.filter((s) => s.einheit === eid && s.uebung === u && s.vorgabe);
    if (!l.length || l.some((s) => s.zustand === 'offen')) return null;
    return l.every((s) => s.zustand === 'bestaetigt' && s.wert >= s.vorgabe) ? 'voll' : 'weniger';
  };
  return [...new Set(einheit.workout.uebungen.map((e) => e.u))].filter((u) => uebung(u).einheit === 'wdh').flatMap((u) => {
    const l = lage(einheit.id, u);
    if (l === 'voll') return [{ uebung: u, um: 1 }];
    if (l === 'weniger' && vor && lage(vor.id, u) === 'weniger') return [{ uebung: u, um: -1 }];
    return [];
  });
}

/** Harte Sätze je Muster in den letzten 7 Tagen: Max-Sätze, Zirkel und feste Sätze. Links und rechts zählen zusammen als einer. */
export function wochenSaetze(saetze, einheiten, jetzt = Date.now()) {
  const art = new Map(einheiten.map((e) => [e.id, e.workout.art])), raus = Object.fromEntries(Object.keys(MUSTER).map((m) => [m, 0])), gesehen = new Set();
  for (const s of saetze) {
    if (s.zustand !== 'bestaetigt' || !s.wert || jetzt - s.zeit > 7 * TAG || !['max', 'zirkel', 'saetze'].includes(art.get(s.einheit))) continue;
    const k = `${s.einheit}|${s.uebung}|${s.i}|${s.runde}`, m = uebung(s.uebung).muster;
    if (!gesehen.has(k) && m in raus) { gesehen.add(k); raus[m]++; }
  }
  return raus;
}

/** Muster, die vor weniger als 48 Stunden schon bis ans Maximum gingen. */
export function erholung(w, saetze, jetzt = Date.now()) {
  if (w.art !== 'max') return [];
  const m = musterVon(w);
  return [...new Set(saetze.filter((s) => s.maximal && s.zustand === 'bestaetigt' && jetzt - s.zeit < 2 * TAG).map((s) => uebung(s.uebung).muster).filter((x) => m.has(x)))];
}
