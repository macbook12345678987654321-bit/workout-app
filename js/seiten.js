// Alle Seiten außerhalb des Workouts. Jede Funktion liefert nur Text (HTML).
import { UEBUNGEN, uebung, MUSTER, STANGE, KETTLEBELL_KG } from './daten/uebungen.js';
import { WORKOUTS, ARTEN } from './daten/workouts.js';
import * as R from './kern/regeln.js';
import * as T from './kern/timer.js';
import { VERSION } from './version.js';
import { esc, uhr, minuten, datum, icon, knopf, wahl, schalter, zaehler, hinweis, technik, saetzeListe, satzName, einheitWort } from './teile.js';
import { mini, film, muskelnVon, MUSKELN } from './grafiken.js';
import { eintragBlock, mitVorgabe } from './training.js';

const kopf = (titel, zurueck) => `<header class="kopf">${zurueck ? knopf('seite', '', { x: zurueck, i: 'zurueck', label: 'Zurück', k: 'rund' }) : ''}<h1>${esc(titel)}</h1></header>`;
const geraete = (w) => { const h = R.hoehen(w); return [h.length ? `Stange ${h.map((x) => STANGE[x].name).join(' und ')}` : '', R.brauchtKb(w) ? 'Kettlebell' : ''].filter(Boolean).join(' + ') || 'Ohne Gerät'; };

const zeitVon = (S, w, ctx) => { const e = R.echteDauer(w, S.einheiten); return `${e ? '' : 'ca. '}${minuten(e ?? R.dauer(w, ctx))}`; };
/** Kurze Fakten mit Zeichen und Wort. */
const fakten = (l) => `<span class="fakten">${l.map(([i, t]) => `<span>${icon(i)}${t}</span>`).join('')}</span>`;
const anzahl = (w) => `${new Set(w.uebungen.map((e) => e.u)).size} Übungen`;

/** Jedes Workout zeigt eine andere seiner Übungen, damit die Karten sich unterscheiden. */
const titelbild = (w) => w.uebungen[[...w.id].reduce((s, z) => s * 31 + z.charCodeAt(0) & 0xffff, 7) % w.uebungen.length].u;

function karte(S, w0) {
  const ctx = S.ctx(w0), { workout: w } = R.anpassen(w0, ctx), n = [...new Set(w.uebungen.map((e) => uebung(e.u).name))];
  return `<li><button type="button" class="karte mit-bild" data-a="vorbereiten" data-x="${esc(w0.id)}">${mini(titelbild(w))}<span class="ka-inhalt"><b class="ka-name">${esc(w0.name)}</b>
    ${fakten([['zeit', zeitVon(S, w, ctx)], ['geraet', esc(geraete(w))]])}<span class="ka-folge">${n.slice(0, 3).map(esc).join(', ')}${n.length > 3 ? ` und ${n.length - 3} mehr` : ''}</span></span>${icon('weiter')}</button></li>`;
}

/** Montag bis Sonntag: An welchen Tagen wurde trainiert? */
function wochenleiste(S) {
  const heute = new Date(); heute.setHours(0, 0, 0, 0);
  const tage = Array.from({ length: 7 }, (_, i) => { const d = new Date(heute); d.setDate(d.getDate() - ((heute.getDay() + 6) % 7) + i); return d; });
  const am = (d) => S.einheiten.filter((e) => new Date(e.zeit).toDateString() === d.toDateString()).length, n = tage.reduce((s, d) => s + am(d), 0);
  return `<section class="kasten wochenleiste"><div class="wl-kopf"><h2>Diese Woche</h2><span>${n === 0 ? 'Noch kein Training' : n === 1 ? '1 Training' : `${n} Trainings`}</span></div>
  <ol>${tage.map((d) => { const da = am(d) > 0, jetzt = +d === +heute; return `<li class="${da ? 'da' : ''} ${jetzt ? 'heute' : ''}" aria-label="${d.toLocaleDateString('de-DE', { weekday: 'long' })}${jetzt ? ', heute' : ''}${da ? ', trainiert' : ''}"><small aria-hidden="true">${d.toLocaleDateString('de-DE', { weekday: 'short' })}</small><i>${da ? icon('ok') : d.getDate()}</i></li>`; }).join('')}</ol></section>`;
}

export function start(S) {
  const f = S.filter;
  const passt = (w0) => {
    const { workout: w } = R.anpassen(w0, S.ctx(w0));
    const min = R.dauer(w, S.ctx(w0)) / 60, ziel = +f.zeit;
    return w.id !== 'tabata' && w.id !== 'standard' && Math.abs(min - ziel) <= (ziel === 30 ? 7 : ziel === 20 ? 5 : 3)
      && (f.geraet === 'beides' || (f.geraet === 'stange' ? !R.brauchtKb(w) : !R.hoehen(w).length));
  };
  const alle = [...S.eigene, ...WORKOUTS.filter((w) => w.gruppe === 'ganz'), ...WORKOUTS.filter((w) => w.gruppe !== 'ganz')].filter(passt);
  // Zuerst von jeder Art ein Workout, damit die drei Vorschläge verschieden sind.
  const erste = alle.filter((w, i) => alle.findIndex((x) => x.art === w.art) === i), treffer = [...erste, ...alle.filter((w) => !erste.includes(w))];
  const standard = S.workout('standard'), sctx = S.ctx(standard), sw = R.anpassen(standard, sctx).workout;
  const letzte = [...S.einheiten].sort((a, b) => b.zeit - a.zeit)[0];
  const lw = letzte && S.workout(letzte.workoutId);
  return `<header class="kopf gruss"><div><p>${new Date().toLocaleDateString('de-DE', { weekday: 'long', day: 'numeric', month: 'long' })}</p><h1>Bereit fürs Training?</h1></div></header>
  ${S.lauf ? `<section class="kasten wichtig"><h2>Workout fortsetzen?</h2><p>${esc(S.lauf.workout.name)}, ${uhr(T.gesamt(S.lauf, Date.now()) / 1000)} min trainiert.</p>${knopf('fortsetzen', 'Fortsetzen', { k: 'haupt', i: 'arbeit' })}${knopf('lauf-beenden', 'Beenden und eintragen')}</section>` : ''}
  ${S.installieren ? `<section class="kasten"><h2>Zuerst installieren</h2><p>Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Browser und installierte App haben getrennte Daten.</p>${knopf('install-weg', 'Hier trotzdem weiter')}</section>` : ''}
  ${S.sicherungFaellig() ? `<section class="kasten"><h2>Zeit für eine Sicherung</h2><p>${S.einheiten.length - S.einst.gesichertBei} Einheiten liegen nur auf diesem Gerät.</p>${knopf('export', 'Jetzt sichern')}</section>` : ''}
  ${S.lauf ? '' : `<section class="held"><div class="held-text"><h2>Mein Standard</h2>${fakten([['zeit', zeitVon(S, sw, sctx)], ['liste', anzahl(sw)], ['runden', `${sw.runden} Runden`]])}</div>${film('klimmzug', 'Klimmzüge')}
    ${knopf('vorbereiten', 'Los geht’s', { x: 'standard', k: 'hell-gross', i: 'arbeit', label: 'Los geht’s: Mein Standard' })}</section>`}
  ${wochenleiste(S)}
  ${!S.lauf && lw && lw.id !== 'standard' ? `<section><h2>Zuletzt gemacht</h2><ul class="karten">${karte(S, lw)}</ul></section>` : ''}
  <section><h2>Oder etwas anderes</h2>
    <h3 class="feld">Wie viel Zeit hast du?</h3>${wahl('f-zeit', [[10, '10 min'], [20, '20 min'], [30, '30 min']], f.zeit, 'Zeit')}
    <h3 class="feld">Womit?</h3>${wahl('f-geraet', [['beides', 'Beides'], ['stange', 'Stange'], ['kettlebell', 'Kettlebell']], f.geraet, 'Gerät')}
    <ul class="karten treffer">${(f.alle ? treffer : treffer.slice(0, 3)).map((w) => karte(S, w)).join('')}</ul>
    ${treffer.length ? '' : hinweis('Dafür gibt es noch kein Workout. Wähle eine andere Zeit.')}${!f.alle && treffer.length > 3 ? knopf('f-alle', `Alle ${treffer.length} zeigen`) : ''}</section>`;
}

const GRUPPEN = [['ganz', 'Ganzkörper', 'Kettlebell und Stange gemischt. Viele Muskeln arbeiten zusammen.'], ['cali', 'Stange', 'Nur Stange und Körpergewicht.'], ['kb', 'Kettlebell', 'Nur Kettlebell und Körpergewicht. Keine Stange.'], ['fest', 'Klassiker', 'Die zwölf Klassiker.'], ['eigen', 'Eigene', 'Kopiere eine Vorlage oder fang neu an.'], ['uebungen', 'Übungen', 'Tippe auf eine Übung und sieh dir die Bewegung an.']];
export function workouts(S) {
  const liste = (l) => `<ul class="karten">${l.map((w) => karte(S, w)).join('')}</ul>`;
  const block = (g) => Object.keys(ARTEN).map((a) => [a, WORKOUTS.filter((w) => w.gruppe === g && w.art === a)]).filter(([, l]) => l.length)
    .map(([a, l]) => `<section class="art"><h2>${ARTEN[a].name}</h2><p class="klein">${ARTEN[a].kurz}</p>${liste(l)}</section>`).join('');
  const eigen = () => `${knopf('w-neu', 'Neues Workout', { k: 'haupt' })}${S.eigene.length ? liste(S.eigene) : hinweis('Du hast noch keine eigenen Workouts. Öffne ein Workout und tippe auf „Kopieren und ändern“.')}`;
  const bibliothek = () => `${wahl('f-muster', [['alle', 'Alle'], ...Object.entries(MUSTER)], S.muster, 'Muster')}<ul class="gitter-u">${UEBUNGEN.filter((u) => S.muster === 'alle' || u.muster === S.muster).map((u) => `<li><button type="button" class="u-karte" data-a="technik" data-x="${u.id}">${mini(u.id)}<b>${esc(u.name)}</b><small>${muskelnVon(u.id).haupt.map((m) => MUSKELN[m]).join(', ')}</small></button></li>`).join('')}</ul>`;
  return `${kopf('Workouts')}<div class="reiter" role="group" aria-label="Gruppe">${GRUPPEN.map(([g, t]) => `<button type="button" data-a="w-gruppe" data-x="${g}" aria-pressed="${g === S.gruppe}">${t}</button>`).join('')}</div>
  <p class="klein einleitung">${GRUPPEN.find(([g]) => g === S.gruppe)[2]}</p>${S.gruppe === 'eigen' ? eigen() : S.gruppe === 'uebungen' ? bibliothek() : block(S.gruppe)}`;
}

export function vorbereitung(S, w0) {
  const ctx = S.ctx(w0), { workout: w, hinweise } = R.anpassen(w0, ctx);
  const h = R.hoehen(w), swing = w.uebungen.some((e) => e.u === 'swing');
  const schlecht = R.reihenfolge(w), muede = R.erholung(w, S.saetze);
  const altBasis = w.uebungen.filter((e) => e.p && ctx.basis(e.u).quelle === 'alt').map((e) => uebung(e.u).name);
  const lp = w.art === 'leiter' ? R.plan(w, ctx) : null;
  const umfang = w.art === 'amrap' ? `${w.minuten} Minuten, so viele Runden wie möglich` : lp ? `${lp.length} Stufen, bis ${Math.max(...lp.map((x) => x.stufe))} Wiederholungen` : w.art === 'saetze' ? `${w.runden} Sätze je Übung, ${R.pauseVon(w, ctx)} s Wechsel`
    : w.art === 'emom' ? `${w.runden} Runden, jede Übung 1 Minute` : `${w.runden} Runden, ${w.art === 'max' ? '' : `${w.arbeit} s Arbeit, `}${R.pauseVon(w, ctx)} s ${w.art === 'tabata' ? 'Pause' : 'Wechsel'}`;
  const sicher = [];
  if (h.length) sicher.push(...h.map((x) => `<b>Stange auf ${STANGE[x].name} stellen (${STANGE[x].cm} cm)</b>`), 'Steht sie fest? Sind alle Bolzen eingerastet?', 'Kein Schwung an der Stange.');
  if (swing) sicher.push('Genug Abstand zur Stange und nach vorne für die Swings?');
  if (w.uebungen.some((e) => ['goblet_stuhl', 'kniebeuge_stuhl', 'dips_stuhl'].includes(e.u))) sicher.push('Steht ein fester Stuhl bereit, der nicht wegrutscht?');
  if (w.uebungen.some((e) => e.u === 'dips_stuhl')) sicher.push('Dips: nicht tiefer als bis die Schultern auf Ellbogenhöhe sind.');
  if (S.einst.knie) sicher.push('Knie: nur so tief, wie es ohne Schmerz geht. Tut es weh, hör auf oder tausch die Übung.');
  return `${kopf(w0.name, S.zurueckZu)}${fakten([['zeit', zeitVon(S, w, ctx)], ['geraet', esc(geraete(w))], ['runden', umfang]])}<p class="klein"><b>${ARTEN[w.art].name}:</b> ${ARTEN[w.art].kurz}</p>
  <section class="kasten sicher"><h2>Vor dem Start</h2><ul>${sicher.map((x) => `<li>${x}</li>`).join('') || '<li>Genug Platz um dich herum?</li>'}</ul></section>
  ${hinweise.length ? hinweis(`Angepasst: ${esc(hinweise.join(', '))}.`) : ''}
  ${muede.length ? hinweis(`${muede.map((m) => MUSTER[m]).join(' und ')}: Dein letzter Max-Satz ist weniger als 48 Stunden her. Mehr Erholung kann guttun.`, 'warn') : ''}
  ${altBasis.length ? hinweis(`Dein Bestwert für ${esc(altBasis.join(' und '))} ist älter als 6 Wochen.`) : ''}
  ${schlecht.map((x) => hinweis(esc(x.text), 'warn')).join('')}
  <section><h2>Ablauf</h2>${S.einst.technik ? '<p class="klein">Tippe auf ein Bild, um die Bewegung zu sehen.</p>' : ''}<ol class="ablauf">${w.uebungen.map((e, i) => {
    const v = w.art === 'leiter' && i === 0 ? null : R.vorgabe(e, ctx), u = uebung(e.u);
    return `<li>${e.einmal && !w.uebungen[i - 1]?.einmal ? '<h3>Zum Abschluss, einmal</h3>' : ''}<div class="a-zeile">${S.einst.technik ? `<button type="button" class="a-bild" data-a="technik" data-x="${e.u}" aria-label="So geht’s: ${esc(u.name)}">${mini(e.u)}</button>` : ''}<div class="a-text">${v === null ? `<span class="a-name">${esc(u.name)}<small>${w.art === 'leiter' ? `1 bis ${Math.max(...lp.map((x) => x.stufe))}` : w.art === 'max' ? (u.grenze ? `Maximum, höchstens ${S.einst.grenze}` : u.einheit === 'sek' ? 'so lange wie sauber möglich' : 'sauberes Maximum') : 'in deinem Tempo'}${u.einseitig ? ', je Seite' : ''}</small></span>`
      : zaehler('vorgabe', `${w0.id}|${e.u}`, v, { label: u.name, einheit: einheitWort(e.u), klein: [e.seite ?? (u.einseitig ? 'je Seite' : ''), e.p ? `${e.p} % von ${ctx.basis(e.u).wert}` : ''].filter(Boolean).join(', ') })}</div></div></li>`;
  }).join('')}</ol>${w.uebungen.some((e) => R.vorgabe(e, ctx) !== null) ? '<p class="klein">Änderungen an den Vorgaben merkt sich die App für dieses Workout.</p>' : ''}</section>
  <div class="paar">${knopf(w0.eigen ? 'w-bearbeiten' : 'w-kopieren', w0.eigen ? 'Bearbeiten' : 'Kopieren und ändern', { x: w0.id })}${w0.eigen ? knopf('blatt', 'Löschen', { x: `w-loeschen|${w0.id}` }) : ''}</div>
  <div class="startleiste fest">${S.lauf ? hinweis('Es läuft noch ein Workout. Beende es zuerst auf der Startseite.', 'warn') : `${w.id !== 'tabata' ? knopf('los', `Start<small>mit ${S.einst.aufwaermen} min Aufwärmen</small>`, { x: `${w0.id}|1`, k: 'haupt', i: 'arbeit' }) : ''}${knopf('los', 'Ohne Aufwärmen', { x: `${w0.id}|0`, ...(w.id === 'tabata' ? { k: 'haupt' } : {}) })}`}</div>`;
}

export function baukasten(S, w) {
  const ctx = S.ctx(w), hin = R.reihenfolge(w);
  const feld = (f, label, wert, einheit) => zaehler('b-feld', f, wert, { label, einheit });
  const felder = [];
  if (w.art === 'amrap') felder.push(feld('minuten', 'Dauer', w.minuten, 'min'));
  else if (w.art === 'leiter') felder.push(feld('stufen', 'Höchste Stufe', w.stufen, ''));
  else felder.push(feld('runden', w.art === 'saetze' ? 'Sätze je Übung' : 'Runden', w.runden, ''));
  if (w.art === 'zirkel' || w.art === 'tabata') felder.push(feld('arbeit', 'Arbeit', w.arbeit, 's'));
  if (['max', 'saetze', 'zirkel', 'tabata'].includes(w.art)) felder.push(feld('pause', w.art === 'tabata' ? 'Pause' : 'Wechselzeit', R.pauseVon(w, ctx), 's'));
  return `${kopf(S.eigene.some((x) => x.id === w.id) ? 'Workout ändern' : 'Neues Workout', 'workouts')}
  <label class="text">Name<input id="b-name" type="text" maxlength="60" value="${esc(w.name)}" autocomplete="off"></label>
  <h2>Art</h2>${wahl('b-art', Object.entries(ARTEN).map(([k, a]) => [k, a.name]), w.art, 'Art')}<p class="klein">${ARTEN[w.art].kurz}</p>
  <section class="felder">${felder.join('')}</section>
  <h2>Übungen</h2><ol class="b-liste">${w.uebungen.map((e, i) => { const u = uebung(e.u); return `<li><div class="b-kopf"><b>${i + 1}. ${esc(u.name)}</b><small>${MUSTER[u.muster]}${u.stange ? `, Stange ${STANGE[u.stange].name}` : ''}${u.griff ? ', Griff' : ''}</small></div>
    ${['emom', 'saetze', 'amrap'].includes(w.art) || (w.art === 'leiter' && i > 0) ? zaehler('b-soll', i, e.p ?? e.w ?? e.s, { label: e.p ? 'Vom Bestwert' : 'Vorgabe', einheit: e.p ? '%' : e.s ? 's' : 'Wdh.', klein: e.seite ?? (u.einseitig ? 'je Seite' : '') }) : ''}
    ${['amrap', 'leiter'].includes(w.art) ? '' : `<button type="button" class="schalter" role="switch" aria-checked="${!!e.einmal}" data-a="b-einmal" data-x="${i}"><span class="s-text">Nur einmal am Ende</span><span class="s-stand">${e.einmal ? 'An' : 'Aus'}</span><i></i></button>`}
    <div class="b-knoepfe">${knopf('b-hoch', '', { x: i, i: 'hoch', label: `${u.name} nach oben`, aus: i === 0 })}${knopf('b-runter', '', { x: i, i: 'runter', label: `${u.name} nach unten`, aus: i === w.uebungen.length - 1 })}${knopf('blatt', 'Tauschen', { x: `b-tausch|${i}`, i: 'tausch' })}${knopf('b-weg', '', { x: i, i: 'zu', label: `${u.name} entfernen`, aus: w.uebungen.length === 1 })}</div></li>`; }).join('')}</ol>
  ${knopf('blatt', 'Übung dazu', { x: 'b-dazu', aus: w.uebungen.length >= 12 })}
  <section>${hin.length ? hin.map((x) => hinweis(esc(x.text), 'warn')).join('') : `<p class="gut">${icon('ok')} Die Reihenfolge passt.</p>`}
  ${S.einst.knie && w.uebungen.some((e) => uebung(e.u).knieErsatz) ? hinweis('„Knie schonen“ ist an. In eigenen Workouts ändert die App deine Übungen nicht.') : ''}</section>
  <div class="startleiste"><p class="klein">Dauer ca. ${minuten(R.dauer(w, ctx))}</p>${knopf('b-speichern', 'Speichern', { k: 'haupt' })}</div>`;
}

export function verlauf(S) {
  const l = [...S.einheiten].sort((a, b) => b.zeit - a.zeit), rek = R.rekorde(S.saetze, S.einst.grenze);
  const mitRekord = new Map(); for (const s of S.saetze) if (rek.has(s.id)) mitRekord.set(s.einheit, (mitRekord.get(s.einheit) ?? 0) + 1);
  const tabs = wahl('v-teil', [['einheiten', 'Einheiten'], ['fortschritt', 'Fortschritt']], S.vTeil, 'Ansicht');
  if (S.vTeil === 'fortschritt') return `${kopf('Verlauf')}${tabs}${fortschritt(S, rek)}`;
  return `${kopf('Verlauf')}${tabs}${l.length ? `<ul class="karten">${l.map((e) => { const o = S.saetze.filter((s) => s.einheit === e.id && s.zustand === 'offen').length; return `<li><button type="button" class="karte" data-a="seite" data-x="einheit|${esc(e.id)}"><span class="ka-kopf"><b>${esc(e.workout.name)}</b><span class="ka-zeit">${uhr(e.dauer)}</span></span><span class="ka-text">${datum(e.zeit)}${e.runden !== undefined ? ` · ${e.runden} Runden${e.zusatz ? ` + ${e.zusatz}` : ''}` : ''}${e.komplett ? '' : ' · früher beendet'}</span>
    ${mitRekord.has(e.id) || o || e.notiz ? `<span class="ka-folge">${mitRekord.has(e.id) ? `<b class="rekord">${icon('rekord')}${mitRekord.get(e.id) === 1 ? '1 Rekord' : `${mitRekord.get(e.id)} Rekorde`}</b> ` : ''}${mitRekord.has(e.id) && (o || e.notiz) ? '· ' : ''}${o ? `<b class="offen-w">${o} offen</b> ${e.notiz ? '· ' : ''}` : ''}${esc(e.notiz)}</span>` : ''}</button></li>`; }).join('')}</ul>` : `<section class="leer">${film('swing', 'Swings')}<h2>Noch keine Einheiten</h2><p>Nach deinem ersten Workout stehen hier deine Werte und Rekorde.</p>${knopf('vorbereiten', 'Erstes Workout ansehen', { x: 'standard', k: 'haupt' })}</section>`}`;
}

function woche(S) {
  const w = R.wochenSaetze(S.saetze, S.einheiten);
  return `<section class="kasten"><h2>Letzte 7 Tage</h2><p class="klein">Harte Sätze je Muster. Für Muskelaufbau sind etwa 10 pro Woche ein guter Richtwert.</p>${Object.entries(w).map(([m, n]) => `<div class="woche"><span>${MUSTER[m]}</span><div class="balken"><i style="width:${Math.min(100, n * 10)}%"></i></div><b>${n}<small> von 10${n >= 10 ? ` ${icon('ok')}` : ''}</small></b></div>`).join('')}<p class="klein">Es zählen Max-Runden, Zirkel und Sätze im Wechsel. EMOM und AMRAP bleiben meist weiter vom Maximum weg.</p></section>`;
}
function fortschritt(S, rek) {
  const ids = UEBUNGEN.map((u) => u.id).filter((id) => S.saetze.some((s) => s.uebung === id && s.zustand === 'bestaetigt'));
  if (!ids.length) return `<section class="leer">${film('goblet', 'Goblet Squat')}<h2>Noch keine Bestwerte</h2><p>Trag einen Satz ein. Dann siehst du hier deine Kurven und deine Sätze pro Woche.</p></section>`;
  const id = ids.includes(S.fUebung) ? S.fUebung : ids[0], u = uebung(id);
  const saetze = S.saetze.filter((s) => s.uebung === id && s.zustand === 'bestaetigt');
  const punkte = [...S.einheiten].sort((a, b) => a.zeit - b.zeit).flatMap((e) => { const l = saetze.filter((s) => s.einheit === e.id); return l.length ? [{ zeit: e.zeit, wert: Math.max(...l.map((s) => s.wert)), rekord: l.some((s) => rek.has(s.id)) }] : []; });
  const best = Math.max(...saetze.map((s) => s.wert)), wann = saetze.filter((s) => s.wert === best).sort((a, b) => a.zeit - b.zeit)[0], bas = S.ctx({ id: '' }).basis(id);
  return `${woche(S)}<label class="text">Übung<select id="f-uebung">${ids.map((x) => `<option value="${x}"${x === id ? ' selected' : ''}>${esc(uebung(x).name)}</option>`).join('')}</select></label>
  <section class="kasten best"><span>Bestwert${u.einseitig ? ' je Seite' : ''}</span><b>${best}<small>${u.einheit === 'sek' ? 'Sekunden' : 'Wiederholungen'}</small></b><span>${datum(wann.zeit)}</span></section>
  <p class="klein">Grundlage für Prozente: ${bas.wert}${bas.quelle === 'alt' ? ' (älter als 6 Wochen)' : bas.quelle === 'standard' ? ' (Startwert der App)' : ''}</p>
  ${best > 30 && u.einheit === 'wdh' && !u.grenze && u.technik ? hinweis(`Mehr als 30 Wiederholungen: Für Muskelaufbau lohnt jetzt eine schwerere Variante, zum Beispiel: ${esc(u.technik.schwerer)}.`) : ''}
  ${punkte.length > 1 ? kurve(punkte, u, S.fPunkt) : hinweis('Ab der zweiten Einheit erscheint hier eine Kurve.')}
  <h2>Alle Werte</h2><table><thead><tr><th>Datum</th><th>Bester Satz</th><th></th></tr></thead><tbody>${[...punkte].reverse().map((p) => `<tr><td>${datum(p.zeit)}</td><td>${p.wert} ${einheitWort(id)}</td><td>${p.rekord ? `<b class="rekord">${icon('rekord')}Rekord</b>` : ''}</td></tr>`).join('')}</tbody></table>`;
}
function kurve(p, u, gewaehlt) {
  const B = 340, H = 190, l = 34, r = 14, o = 26, un = 26;
  const max = Math.max(...p.map((x) => x.wert)), schritt = [1, 2, 5, 10, 20, 50, 100, 200].find((s) => max / s <= 4) ?? 500, oben = Math.ceil((max + 0.01) / schritt) * schritt;
  const t0 = p[0].zeit, t1 = p.at(-1).zeit, x = (t) => l + ((t - t0) / (t1 - t0 || 1)) * (B - l - r), y = (w) => H - un - (w / oben) * (H - o - un);
  const g = p[gewaehlt] ? +gewaehlt : p.length - 1, kurzD = (t) => new Date(t).toLocaleDateString('de-DE', { day: 'numeric', month: 'short' });
  const tx = Math.min(Math.max(x(p[g].zeit), l + 48), B - 52);
  return `<figure><figcaption>Bester Satz pro Einheit, ${u.einheit === 'sek' ? 'Sekunden' : 'Wiederholungen'}</figcaption><svg class="kurve" viewBox="0 0 ${B} ${H}" role="group" aria-label="Verlauf ${esc(u.name)}">
  ${Array.from({ length: oben / schritt + 1 }, (_, i) => i * schritt).map((w) => `<line class="gitter" x1="${l}" x2="${B - r}" y1="${y(w)}" y2="${y(w)}"/><text x="${l - 6}" y="${y(w) + 4}" text-anchor="end">${w}</text>`).join('')}
  <text x="${l}" y="${H - 6}">${kurzD(t0)}</text><text x="${B - r}" y="${H - 6}" text-anchor="end">${kurzD(t1)}</text>
  <line class="zeiger" x1="${x(p[g].zeit)}" x2="${x(p[g].zeit)}" y1="${o - 6}" y2="${H - un}"/><polyline class="reihe" points="${p.map((q) => `${x(q.zeit).toFixed(1)},${y(q.wert).toFixed(1)}`).join(' ')}"/>
  ${p.map((q, i) => `<g class="punkt" data-a="f-punkt" data-x="${i}" tabindex="0" role="button" aria-label="${datum(q.zeit)}: ${q.wert}"><circle class="treffer" cx="${x(q.zeit)}" cy="${y(q.wert)}" r="16"/><circle class="${i === g ? 'an' : ''}" cx="${x(q.zeit)}" cy="${y(q.wert)}" r="${i === g ? 6 : 4}"/></g>`).join('')}
  <text class="tipp" x="${tx}" y="14" text-anchor="middle">${p[g].wert} am ${kurzD(p[g].zeit)}</text></svg></figure>`;
}

export function einheit(S, id) {
  const e = S.einheiten.find((x) => x.id === id);
  if (!e) return `${kopf('Nicht gefunden', 'verlauf')}`;
  const l = S.saetze.filter((s) => s.einheit === id), rek = R.rekorde(S.saetze, S.einst.grenze), meine = l.filter((s) => rek.has(s.id));
  const vor = S.frisch === id ? R.anpassungen(e, S.saetze, S.einheiten).filter((a) => !S.erledigt.has(`${id}${a.uebung}`)) : [];
  return `${kopf(e.workout.name, 'verlauf')}<p class="unter">${datum(e.zeit)} · ${uhr(e.dauer)} min${e.komplett ? '' : ' · früher beendet'}</p>
  ${meine.length ? `<section class="kasten wichtig"><h2>${icon('rekord')} ${meine.length === 1 ? 'Neuer Rekord' : 'Neue Rekorde'}</h2><p>${[...new Set(meine.map((s) => s.uebung))].map((u) => `${esc(uebung(u).name)}: ${Math.max(...meine.filter((s) => s.uebung === u).map((s) => s.wert))} ${einheitWort(u)}`).join('<br>')}</p></section>` : ''}
  ${vor.length ? `<section class="kasten"><h2>Nächstes Mal ändern?</h2>${vor.map((a) => `<div class="zeile"><span>${esc(uebung(a.uebung).name)}: ${a.um > 0 ? 'alles geschafft' : 'zweimal weniger geschafft'}</span>${knopf('anpassen', a.um > 0 ? '+1' : '−1', { x: `${id}|${a.uebung}|${a.um}`, label: `${uebung(a.uebung).name} nächstes Mal ${a.um > 0 ? 'eine mehr' : 'eine weniger'}` })}</div>`).join('')}</section>` : ''}
  ${e.runden !== undefined ? `<section class="kasten best"><span>Geschafft</span><b>${e.runden}<small>Runden${e.zusatz ? ` und ${e.zusatz} Wdh.` : ''}</small></b></section>` : ''}
  ${e.runden !== undefined ? `<details><summary>Einzelne Sätze</summary>${saetzeListe(l, rek)}</details>` : saetzeListe(l, rek)}
  <label class="text">Notiz<textarea id="notiz" data-id="${esc(id)}" rows="3" maxlength="2000">${esc(e.notiz)}</textarea></label>
  <p class="klein">Tippe auf einen Wert, um ihn zu ändern.</p>${knopf('blatt', 'Einheit löschen', { x: `e-loeschen|${id}` })}`;
}

export function abschluss(S) {
  const z = S.lauf, offen = z.saetze.filter((s) => s.zustand === 'offen');
  return `<header class="kopf"><h1>${z.komplett ? 'Geschafft' : 'Beendet'}</h1></header><p class="unter">${esc(z.workout.name)} · ${uhr(T.gesamt(z, 0) / 1000)} min</p>
  ${z.workout.art === 'amrap' ? `<section class="felder">${zaehler('z-runden', '', z.runden, { label: 'Volle Runden' })}${zaehler('z-zusatz', '', z.zusatz, { label: 'Wiederholungen danach', klein: 'aus der angefangenen Runde' })}</section>` : ''}
  ${offen.length ? `<section class="kasten"><h2>${offen.length === 1 ? 'Ein Satz ist offen' : `${offen.length} Sätze sind offen`}</h2><p>Offene Sätze zählen nicht. Tippe sie an oder übernimm alle Vorschläge.</p>${knopf('alle-stimmen', 'Alle Vorschläge übernehmen')}</section>` : ''}
  ${z.workout.art === 'tabata' ? '<p class="klein">Beim Tabata musst du nichts eintragen. Wenn du magst, tippe auf einen Satz.</p>' : ''}
  ${z.workout.art === 'amrap' ? '' : z.saetze.length ? saetzeListe(z.saetze) : hinweis('Es wurde noch kein Satz gemacht.')}
  <label class="text">Notiz<textarea id="notiz" data-id="lauf" rows="3" maxlength="2000">${esc(z.notiz)}</textarea></label>
  <div class="startleiste">${knopf('speichern', 'Speichern', { k: 'haupt', aus: !z.saetze.length && !z.zusatz })}${knopf('blatt', 'Verwerfen', { x: 'verwerfen' })}</div>`;
}

export function mehr(S) {
  const e = S.einst;
  return `${kopf('Mehr')}
  ${knopf('uebungen', 'Alle Übungen ansehen', { i: 'uebungen' })}
  <section class="kasten"><h2>Training</h2>${zaehler('e-zahl', 'aufwaermen', e.aufwaermen, { label: 'Aufwärmen', einheit: 'min' })}${zaehler('e-zahl', 'wechselzeit', e.wechselzeit, { label: 'Wechselzeit', einheit: 's', klein: 'für fertige Max-Runden' })}${zaehler('e-zahl', 'grenze', e.grenze, { label: 'Swings höchstens', einheit: 'Wdh.', klein: 'in Max-Sätzen' })}
  ${schalter('knie', e.knie, 'Knie schonen', 'Goblet Squat zum Stuhl statt tiefer Kniebeugen und Ausfallschritte.')}${schalter('stangeHoch', e.stangeHoch, 'Stange bleibt auf hoch', 'Rudern an der hohen Stange statt darunter. Kein Umbau.')}${schalter('technik', e.technik, 'Technikhilfe', 'Zeigt die Bewegung zu jeder Übung.')}</section>
  <section class="kasten"><h2>Dein Maximum</h2><p class="klein">Gilt, bis ein Max-Satz einen neueren Wert liefert.</p>${['klimmzug', 'liegestuetz'].map((id) => zaehler('startwert', id, e.startwerte[id]?.wert ?? uebung(id).standard, { label: uebung(id).name, einheit: 'Wdh.' })).join('')}</section>
  <section class="kasten"><h2>Ton</h2>${knopf('ton-test', 'Ton testen', { k: 'haupt' })}<p class="klein">Nichts zu hören? Prüfe den Stummschalter und die Lautstärke. Bei gesperrtem Bildschirm oder in einer anderen App kommen keine Töne.</p>
  ${schalter('tonVorrang', e.tonVorrang, 'Ton trotz Stummschalter', 'Kann laufende Musik stoppen.')}${schalter('tonErsatz', e.tonErsatz, 'Ersatzweg für Töne', 'Einschalten, wenn Töne ausbleiben. Nutzt Audiodateien.')}${schalter('ansage', e.ansage, 'Übung ansagen', 'Spricht die nächste Übung. Braucht eine deutsche Stimme auf dem Gerät.')}</section>
  <section class="kasten"><h2>Bildschirm</h2><p class="klein">${S.wachbar ? 'Der Bildschirm bleibt im Workout an.' : 'Dein Gerät kann den Bildschirm hier nicht anlassen. Stell die automatische Sperre in den iPhone-Einstellungen höher.'}</p></section>
  <section class="kasten"><h2>Sicherung</h2><p class="klein">Deine Daten liegen nur auf diesem Gerät. Zuletzt gesichert: ${e.gesichertAm ? datum(e.gesichertAm) : 'noch nie'}.</p>${knopf('export', 'Sicherung speichern', { k: 'haupt' })}<label class="k datei"><span>Sicherung laden</span><input id="import" type="file" accept=".json,application/json"></label></section>
  <section class="kasten"><h2>Über</h2><p class="klein">Version ${VERSION}. Kettlebell ${KETTLEBELL_KG} kg, Stange ${STANGE.niedrig.cm} oder ${STANGE.hoch.cm} cm. Die App ersetzt keinen ärztlichen Rat. Bei Schmerzen aufhören und abklären lassen.</p></section>`;
}

export function einrichten(S) {
  const f = S.fragen;
  const frage = (id, text) => `<section class="kasten"><h2>${text}</h2>${f[id] === null ? `<p>Wir starten vorsichtig mit ${uebung(id).standard}.</p>${knopf('frage-an', 'Wert eingeben', { x: id })}` : `${zaehler('frage', id, f[id], { label: uebung(id).name, einheit: 'Wdh.' })}${knopf('frage-aus', 'Weiß ich nicht', { x: id })}`}</section>`;
  return `<header class="kopf"><h1>Willkommen</h1></header><div class="buehne">${film('klimmzug', 'Klimmzüge')}</div>${S.installieren ? '<section class="kasten wichtig"><h2>Zuerst installieren</h2><p>Tippe in Safari auf „Teilen“ und dann auf „Zum Home-Bildschirm“. Öffne die App danach von dort. Browser und installierte App haben getrennte Daten.</p></section>' : ''}
  <p>Zwei Fragen, dann geht es los. Daraus rechnet die App deine Vorgaben.</p>${frage('klimmzug', 'Wie viele Klimmzüge schaffst du am Stück?')}${frage('liegestuetz', 'Wie viele Liegestütze schaffst du am Stück?')}
  <section>${schalter('knie', S.einst.knie, 'Knie schonen', 'Goblet Squat zum Stuhl statt tiefer Kniebeugen und Ausfallschritte.')}${schalter('stangeHoch', S.einst.stangeHoch, 'Stange bleibt auf hoch', 'Du musst nie umbauen.')}</section>
  <div class="startleiste">${knopf('eingerichtet', 'Los geht’s', { k: 'haupt' })}</div>`;
}

export function blatt(S) {
  const [art, x] = S.blatt.split('|'), z = S.lauf;
  const huelle = (titel, inhalt) => `<div class="schleier" data-a="blatt-zu"></div><div class="blatt" role="dialog" aria-modal="true" aria-label="${esc(titel)}"><header><h2>${esc(titel)}</h2>${knopf('blatt-zu', '', { i: 'zu', label: 'Schließen', k: 'rund' })}</header>${inhalt}</div>`;
  const uebungsListe = (l, a) => `<ul class="einfach">${l.map((u) => `<li>${knopf(a, `${mini(u.id)}<span>${esc(u.name)}<small>${MUSTER[u.muster]}${u.stange ? `, Stange ${STANGE[u.stange].name}` : ''}${u.kb ? ', Kettlebell' : ''}${u.kniefreundlich ? ', kniefreundlich' : ''}</small></span>`, { x: `${x ?? ''}|${u.id}`, k: 'leise' })}</li>`).join('')}</ul>`;
  if (art === 'beenden') return huelle('Workout beenden?', `<p>Du kannst speichern, was du bisher geschafft hast.</p>${knopf('blatt-zu', 'Weiter trainieren', { k: 'haupt' })}${knopf('beenden', 'Beenden und speichern')}${knopf('blatt', 'Verwerfen', { x: 'verwerfen' })}`);
  if (art === 'verwerfen') return huelle('Wirklich verwerfen?', `<p>Alle Werte aus diesem Workout gehen verloren.</p>${knopf('verwerfen', 'Verwerfen', { k: 'gefahr' })}${knopf('blatt-zu', 'Behalten')}`);
  if (art === 'eintrag') return huelle('Letzter Satz', eintragBlock(z));
  if (art === 'satz') {
    const s = S.satz(x); if (!s) return '';
    return huelle(`${uebung(s.uebung).name}, ${satzName(s)}`, `${zaehler('satz-wert', s.id, s.zustand === 'bestaetigt' ? s.wert : s.vorschlag ?? 0, { label: s.zustand === 'bestaetigt' ? 'Eingetragen' : 'Vorschlag', einheit: einheitWort(s.uebung) })}${knopf('satz-stimmt', s.zustand === 'bestaetigt' ? 'Fertig' : 'Stimmt', { x: s.id, k: 'haupt' })}`);
  }
  if (art === 'technik' || art === 'technik-id') {
    const a = z && art === 'technik' ? (T.jetziger(z).typ === 'arbeit' || T.jetziger(z).typ === 'amrap' ? T.jetziger(z) : T.naechster(z)) : null;
    const ids = art === 'technik-id' ? [x] : a.teile ? a.teile.map((t) => t.uebung) : [a.uebung];
    return huelle(ids.length === 1 ? uebung(ids[0]).name : 'So geht’s', ids.map((id) => `${ids.length > 1 ? `<h3>${esc(uebung(id).name)}</h3>` : ''}${technik(id)}`).join(''));
  }
  if (art === 'tausch') {
    const a = T.jetziger(z).typ === 'arbeit' || T.jetziger(z).typ === 'amrap' ? T.jetziger(z) : T.naechster(z);
    if (x === undefined && a.teile) return huelle('Was tauschen?', `<ul class="einfach">${a.teile.map((t) => `<li>${knopf('blatt', `${mini(t.uebung)}<span>${esc(uebung(t.uebung).name)}</span>`, { x: `tausch|${t.i}`, k: 'leise' })}</li>`).join('')}</ul>`);
    const i = x ?? a.i, alt = z.workout.uebungen[i];
    return huelle(`${uebung(alt.u).name} tauschen`, `<p class="klein">Gleiches Muster, kein Umbau der Stange. Gilt für den Rest des Workouts.</p><ul class="einfach">${R.tauschbar(alt.u, z.workout).filter((u) => u.einheit === uebung(alt.u).einheit || !alt.w).map((u) => `<li>${knopf('blatt', `${mini(u.id)}<span>${esc(u.name)}<small>${u.kniefreundlich ? 'kniefreundlich' : u.stange ? `Stange ${STANGE[u.stange].name}` : u.kb ? 'Kettlebell' : 'ohne Gerät'}</small></span>`, { x: `tausch2|${i}:${u.id}`, k: 'leise' })}</li>`).join('')}</ul>`);
  }
  if (art === 'tausch2') return huelle(`${uebung(x.split(':')[1]).name}: wie lange?`, `${knopf('tauschen', 'Nur heute', { x: `${x}|heute`, k: 'haupt' })}${knopf('tauschen', 'Immer', { x: `${x}|immer` })}<p class="klein">„Immer“ speichert ${S.workout(z.workoutId)?.eigen ? 'dein Workout mit der neuen Übung' : 'eine eigene Kopie des Workouts'}.</p>`);
  if (art === 'b-tausch') return huelle('Übung tauschen', uebungsListe(R.tauschbar(S.bau.uebungen[x].u, { uebungen: [{ u: 'klimmzug' }, { u: 'rudern_stange' }] }), 'b-tauschen'));
  if (art === 'b-dazu') return huelle('Übung dazu', uebungsListe(UEBUNGEN, 'b-dazu'));
  if (art === 'w-loeschen') return huelle('Workout löschen?', `<p>Dein Verlauf bleibt erhalten.</p>${knopf('w-loeschen', 'Löschen', { x, k: 'gefahr' })}${knopf('blatt-zu', 'Behalten')}`);
  if (art === 'e-loeschen') return huelle('Einheit löschen?', `<p>Die Einheit und alle ihre Sätze gehen verloren.</p>${knopf('e-loeschen', 'Löschen', { x, k: 'gefahr' })}${knopf('blatt-zu', 'Behalten')}`);
  if (art === 'import') { const d = S.import; return huelle('Sicherung laden', `<p>In der Datei: <b>${d.einheiten.length} Einheiten</b>, ${d.saetze.length} Sätze, ${d.eigeneWorkouts.length} eigene Workouts. Erstellt am ${datum(Date.parse(d.erstellt) || 0)}.</p>${knopf('import-dazu', 'Zusammenführen', { k: 'haupt' })}<p class="klein">Behält alles auf dem Gerät und ergänzt, was fehlt.</p>${knopf('import-ersetzen', 'Ersetzen', { k: 'gefahr' })}<p class="klein">Löscht zuerst die ${S.einheiten.length} Einheiten auf diesem Gerät.</p>`); }
  return '';
}
export const pausenSchirm = (z) => `<div class="pausenschirm" role="dialog" aria-modal="true" aria-label="Pause"><div class="t-phase">${icon('pause')}<span>Angehalten</span></div><p>${esc(z.workout.name)}</p>${knopf('weiterlaufen', 'Weiter', { k: 'gross', i: 'arbeit' })}${knopf('blatt', 'Beenden', { x: 'beenden' })}</div>`;
export { mitVorgabe };
