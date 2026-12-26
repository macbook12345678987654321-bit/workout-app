// Reine Daten. Kennungen ändern sich nie.
// Übung im Workout: { u: Kennung } plus Vorgabe: p = Prozent vom Bestwert, w = Wiederholungen, s = Sekunden.
// seite: 'links' | 'rechts' = nur diese Seite. Bei Max-Sätzen gibt es keine Vorgabe.
export const ARTEN = {
  max: { name: 'Max-Runde', kurz: 'Ein Satz bis ans saubere Maximum, dann sofort zur nächsten Übung.' },
  saetze: { name: 'Sätze im Wechsel', kurz: 'Feste Sätze. Zwei Übungen wechseln sich ab, bis alle Sätze fertig sind.' },
  emom: { name: 'EMOM', kurz: 'Jede Minute startet die nächste Übung. Der Rest der Minute ist Pause.' },
  zirkel: { name: 'Zirkel', kurz: 'Feste Arbeits- und Wechselzeit. Alles läuft von selbst.' },
  amrap: { name: 'AMRAP', kurz: 'So viele Runden wie möglich in fester Zeit.' },
  leiter: { name: 'Leiter', kurz: 'Mit jeder Stufe eine Wiederholung mehr.' },
  tabata: { name: 'Tabata', kurz: '20 s Arbeit, 10 s Pause, zwei Übungen im Wechsel.' },
};

// einmal: true = nur einmal nach der letzten Runde (Abschluss).
// fest: true = genau so gewollt, „Knie schonen“ tauscht hier nichts aus.
export const WORKOUTS = [
  { id: 'standard', name: 'Mein Standard', art: 'max', gruppe: 'cali', fest: true, runden: 2, uebungen: [{ u: 'klimmzug' }, { u: 'liegestuetz' }, { u: 'ausfallschritt' }, { u: 'rudern_hoch' }, { u: 'dips_stuhl' }, { u: 'wandsitz' },
    { u: 'hollow', einmal: true }, { u: 'pike', einmal: true }, { u: 'seitstuetz', einmal: true }] },
  // Calisthenics: Stange und Körpergewicht
  { id: 'cali_max_20', name: 'Calisthenics Max', art: 'max', gruppe: 'cali', runden: 2, uebungen: [{ u: 'klimmzug' }, { u: 'kniebeuge_stuhl' }, { u: 'pike' }, { u: 'bridge_einbeinig' }, { u: 'rudern_hoch' }, { u: 'dips_stuhl' }, { u: 'plank' }] },
  { id: 'cali_saetze_25', name: 'Calisthenics Sätze', art: 'saetze', gruppe: 'cali', runden: 3, pause: 45, uebungen: [{ u: 'klimmzug', p: 60 }, { u: 'kniebeuge_stuhl', w: 12 }, { u: 'pike', p: 70 }, { u: 'rudern_hoch', w: 10 }, { u: 'dips_stuhl', w: 10 }, { u: 'beinheben', w: 5 }] },
  { id: 'cali_emom_20', name: 'Calisthenics EMOM 20', art: 'emom', gruppe: 'cali', runden: 4, uebungen: [{ u: 'chinup', p: 40 }, { u: 'kniebeuge_stuhl', w: 12 }, { u: 'liegestuetz', p: 50 }, { u: 'bridge_einbeinig', w: 8 }, { u: 'plank', s: 40 }] },
  { id: 'cali_zirkel_20', name: 'Calisthenics Zirkel 20', art: 'zirkel', gruppe: 'cali', runden: 4, arbeit: 40, pause: 20, uebungen: [{ u: 'klimmzug' }, { u: 'superman' }, { u: 'pike' }, { u: 'kniebeuge_stuhl' }, { u: 'bergsteiger' }] },
  { id: 'cali_amrap_15', name: 'Calisthenics AMRAP 15', art: 'amrap', gruppe: 'cali', minuten: 15, uebungen: [{ u: 'rudern_hoch', w: 8 }, { u: 'liegestuetz', p: 40 }, { u: 'kniebeuge_stuhl', w: 12 }, { u: 'plank', s: 20 }] },
  { id: 'cali_leiter', name: 'Klimmzug-Leiter', art: 'leiter', gruppe: 'cali', stufen: 5, uebungen: [{ u: 'klimmzug', p: 50 }, { u: 'liegestuetz', w: 6 }] },

  // Die 12 festen Workouts aus dem Auftrag
  { id: 'klassik', name: 'Klassik', art: 'max', gruppe: 'fest', runden: 3, uebungen: [{ u: 'klimmzug' }, { u: 'goblet' }, { u: 'liegestuetz' }, { u: 'swing' }, { u: 'hollow' }] },
  { id: 'kurz', name: 'Kurz und voll', art: 'max', gruppe: 'fest', runden: 3, uebungen: [{ u: 'klimmzug' }, { u: 'swing' }, { u: 'liegestuetz' }] },
  { id: 'oberkoerper', name: 'Oberkörper plus', art: 'max', gruppe: 'fest', runden: 3, uebungen: [{ u: 'chinup' }, { u: 'kb_druecken' }, { u: 'ausfallschritt' }, { u: 'liegestuetz_eng' }, { u: 'seitstuetz' }] },
  { id: 'emom12', name: 'EMOM 12', art: 'emom', gruppe: 'fest', runden: 4, uebungen: [{ u: 'klimmzug', p: 50 }, { u: 'swing', w: 15 }, { u: 'liegestuetz', p: 50 }] },
  { id: 'emom20', name: 'EMOM 20', art: 'emom', gruppe: 'fest', runden: 4, uebungen: [{ u: 'klimmzug', p: 40 }, { u: 'goblet', w: 12 }, { u: 'liegestuetz', p: 50 }, { u: 'swing', w: 15 }, { u: 'hollow', s: 30 }] },
  { id: 'emom16kb', name: 'EMOM 16 nur Kettlebell', art: 'emom', gruppe: 'fest', runden: 4, uebungen: [{ u: 'clean_press', w: 6, seite: 'links' }, { u: 'goblet', w: 12 }, { u: 'clean_press', w: 6, seite: 'rechts' }, { u: 'hollow', s: 30 }] },
  { id: 'zirkel4020', name: 'Zirkel 40/20', art: 'zirkel', gruppe: 'fest', runden: 4, arbeit: 40, pause: 20, uebungen: [{ u: 'klimmzug' }, { u: 'ausfallschritt' }, { u: 'liegestuetz' }, { u: 'swing' }, { u: 'hollow' }] },
  { id: 'zirkel3030', name: 'Zirkel 30/30', art: 'zirkel', gruppe: 'fest', runden: 3, arbeit: 30, pause: 30, uebungen: [{ u: 'rudern_stange' }, { u: 'goblet' }, { u: 'liegestuetz' }, { u: 'kreuzheben' }, { u: 'seitstuetz' }, { u: 'glute_bridge' }] },
  { id: 'amrap10', name: 'AMRAP 10', art: 'amrap', gruppe: 'fest', minuten: 10, uebungen: [{ u: 'klimmzug', p: 40 }, { u: 'swing', w: 12 }, { u: 'liegestuetz', p: 40 }] },
  { id: 'amrap15', name: 'AMRAP 15', art: 'amrap', gruppe: 'fest', minuten: 15, uebungen: [{ u: 'rudern_stange', w: 8 }, { u: 'goblet', w: 10 }, { u: 'kb_druecken', w: 5 }, { u: 'glute_bridge', w: 10 }] },
  { id: 'leiter', name: 'Leiter', art: 'leiter', gruppe: 'fest', stufen: 5, uebungen: [{ u: 'klimmzug', p: 50 }, { u: 'swing', w: 10 }] },
  { id: 'tabata', name: 'Tabata zum Abschluss', art: 'tabata', gruppe: 'fest', runden: 4, arbeit: 20, pause: 10, uebungen: [{ u: 'swing' }, { u: 'hollow' }] },

  // Ganzkörper: vor allem mehrgelenkige Übungen, von Haus aus kniefreundlich
  { id: 'gk_max_10', name: 'Ganzkörper Max kurz', art: 'max', gruppe: 'ganz', runden: 2, uebungen: [{ u: 'klimmzug' }, { u: 'goblet_stuhl' }, { u: 'swing' }, { u: 'liegestuetz' }] },
  { id: 'gk_max_20', name: 'Ganzkörper Max mittel', art: 'max', gruppe: 'ganz', runden: 3, uebungen: [{ u: 'chinup' }, { u: 'kb_druecken' }, { u: 'swing' }, { u: 'goblet_stuhl' }, { u: 'hollow' }] },
  { id: 'gk_max_30', name: 'Ganzkörper Max lang', art: 'max', gruppe: 'ganz', runden: 4, uebungen: [{ u: 'klimmzug' }, { u: 'goblet_stuhl' }, { u: 'clean_press' }, { u: 'hollow' }, { u: 'kreuzheben' }, { u: 'liegestuetz_eng' }] },
  { id: 'gk_saetze_10', name: 'Ganzkörper Sätze kurz', art: 'saetze', gruppe: 'ganz', runden: 2, pause: 30, uebungen: [{ u: 'klimmzug', p: 60 }, { u: 'goblet_stuhl', w: 10 }, { u: 'liegestuetz', p: 60 }, { u: 'swing', w: 15 }] },
  { id: 'gk_saetze_20', name: 'Ganzkörper Sätze mittel', art: 'saetze', gruppe: 'ganz', runden: 3, pause: 35, uebungen: [{ u: 'klimmzug', p: 60 }, { u: 'goblet_stuhl', w: 10 }, { u: 'liegestuetz', p: 60 }, { u: 'kreuzheben', w: 12 }, { u: 'hollow', s: 30 }] },
  { id: 'gk_saetze_30', name: 'Ganzkörper Sätze lang', art: 'saetze', gruppe: 'ganz', runden: 3, pause: 45, uebungen: [{ u: 'chinup', p: 60 }, { u: 'goblet_stuhl', w: 10 }, { u: 'kreuzheben', w: 12 }, { u: 'kb_druecken', w: 5 }, { u: 'kb_rudern', w: 8 }, { u: 'hollow', s: 30 }] },
  { id: 'gk_emom_10', name: 'Ganzkörper EMOM 10', art: 'emom', gruppe: 'ganz', runden: 2, uebungen: [{ u: 'klimmzug', p: 50 }, { u: 'goblet_stuhl', w: 10 }, { u: 'swing', w: 15 }, { u: 'liegestuetz', p: 50 }, { u: 'hollow', s: 30 }] },
  { id: 'gk_emom_20', name: 'Ganzkörper EMOM 20', art: 'emom', gruppe: 'ganz', runden: 4, uebungen: [{ u: 'chinup', p: 40 }, { u: 'goblet_stuhl', w: 10 }, { u: 'kreuzheben', w: 10 }, { u: 'kb_druecken', w: 4 }, { u: 'hollow', s: 30 }] },
  { id: 'gk_emom_30', name: 'Ganzkörper EMOM 30', art: 'emom', gruppe: 'ganz', runden: 5, uebungen: [{ u: 'klimmzug', p: 40 }, { u: 'goblet_stuhl', w: 10 }, { u: 'clean_press', w: 3 }, { u: 'hollow', s: 30 }, { u: 'swing', w: 15 }, { u: 'liegestuetz', p: 40 }] },
  { id: 'gk_zirkel_10', name: 'Ganzkörper Zirkel 10', art: 'zirkel', gruppe: 'ganz', runden: 2, arbeit: 40, pause: 20, uebungen: [{ u: 'klimmzug' }, { u: 'goblet_stuhl' }, { u: 'swing' }, { u: 'liegestuetz' }, { u: 'hollow' }] },
  { id: 'gk_zirkel_20', name: 'Ganzkörper Zirkel 20', art: 'zirkel', gruppe: 'ganz', runden: 4, arbeit: 40, pause: 20, uebungen: [{ u: 'chinup' }, { u: 'goblet_stuhl' }, { u: 'kreuzheben' }, { u: 'liegestuetz' }, { u: 'hollow' }] },
  { id: 'gk_zirkel_30', name: 'Ganzkörper Zirkel 30', art: 'zirkel', gruppe: 'ganz', runden: 5, arbeit: 40, pause: 20, uebungen: [{ u: 'klimmzug' }, { u: 'goblet_stuhl' }, { u: 'clean_press' }, { u: 'hollow' }, { u: 'swing' }, { u: 'liegestuetz' }] },
  { id: 'gk_amrap_10', name: 'Ganzkörper AMRAP 10', art: 'amrap', gruppe: 'ganz', minuten: 10, uebungen: [{ u: 'klimmzug', p: 30 }, { u: 'goblet_stuhl', w: 8 }, { u: 'swing', w: 12 }, { u: 'liegestuetz', p: 40 }, { u: 'hollow', s: 20 }] },
  { id: 'gk_amrap_20', name: 'Ganzkörper AMRAP 20', art: 'amrap', gruppe: 'ganz', minuten: 20, uebungen: [{ u: 'klimmzug', p: 40 }, { u: 'goblet_stuhl', w: 8 }, { u: 'clean_press', w: 3 }, { u: 'hollow', s: 20 }, { u: 'kreuzheben', w: 10 }, { u: 'liegestuetz', p: 40 }] },
  { id: 'gk_amrap_30', name: 'Ganzkörper AMRAP 30', art: 'amrap', gruppe: 'ganz', minuten: 30, uebungen: [{ u: 'chinup', p: 30 }, { u: 'kb_druecken', w: 4 }, { u: 'swing', w: 15 }, { u: 'goblet_stuhl', w: 10 }, { u: 'hollow', s: 20 }] },

  // Nur ein Gerät
  { id: 'kb_saetze_25', name: 'Nur Kettlebell Sätze', art: 'saetze', gruppe: 'kb', runden: 3, pause: 35, uebungen: [{ u: 'kb_rudern', w: 8 }, { u: 'goblet_stuhl', w: 12 }, { u: 'kb_druecken', w: 5 }, { u: 'swing', w: 15 }, { u: 'hollow', s: 30 }] },
  { id: 'kb_zirkel_20', name: 'Nur Kettlebell Zirkel', art: 'zirkel', gruppe: 'kb', runden: 4, arbeit: 40, pause: 20, uebungen: [{ u: 'kb_rudern' }, { u: 'goblet_stuhl' }, { u: 'kb_druecken' }, { u: 'swing' }, { u: 'hollow' }] },
  { id: 'kb_max_20', name: 'Nur Kettlebell Max', art: 'max', gruppe: 'kb', runden: 3, uebungen: [{ u: 'kb_rudern' }, { u: 'goblet_stuhl' }, { u: 'kb_druecken' }, { u: 'swing' }, { u: 'hollow' }] },
  { id: 'kb_amrap_10', name: 'Nur Kettlebell AMRAP', art: 'amrap', gruppe: 'kb', minuten: 10, uebungen: [{ u: 'kb_rudern', w: 6 }, { u: 'goblet_stuhl', w: 8 }, { u: 'swing', w: 12 }, { u: 'liegestuetz', p: 40 }, { u: 'hollow', s: 20 }] },
  { id: 'kb_emom_30', name: 'Nur Kettlebell EMOM 30', art: 'emom', gruppe: 'kb', runden: 5, uebungen: [{ u: 'kb_rudern', w: 6 }, { u: 'liegestuetz', p: 40 }, { u: 'kreuzheben', w: 10 }, { u: 'goblet_stuhl', w: 10 }, { u: 'swing', w: 15 }, { u: 'hollow', s: 30 }] },
  { id: 'st_max_10', name: 'Nur Stange Max kurz', art: 'max', gruppe: 'cali', runden: 2, uebungen: [{ u: 'klimmzug' }, { u: 'glute_bridge' }, { u: 'liegestuetz' }, { u: 'hollow' }] },
  { id: 'st_max_20', name: 'Nur Stange Max', art: 'max', gruppe: 'cali', runden: 4, uebungen: [{ u: 'klimmzug' }, { u: 'glute_bridge' }, { u: 'liegestuetz' }, { u: 'hollow' }] },
  { id: 'st_zirkel_30', name: 'Nur Stange Zirkel 30', art: 'zirkel', gruppe: 'cali', runden: 5, arbeit: 40, pause: 20, uebungen: [{ u: 'klimmzug' }, { u: 'glute_bridge' }, { u: 'liegestuetz_eng' }, { u: 'knieheben' }, { u: 'liegestuetz' }, { u: 'seitstuetz' }] },
];

export const AUFWAERMEN = [
  ['Armkreisen', 'Große Kreise, erst vorwärts, dann rückwärts.', 'w_armkreisen'],
  ['Hüftbeugen ohne Gewicht', 'Hüfte zurückschieben, Rücken bleibt gerade.', 'w_hueftbeugen'],
  ['Kniebeugen', 'Langsam, nur so tief wie angenehm.', 'kniebeuge'],
  ['Handgelenke kreisen', 'In beide Richtungen, danach sanft dehnen.', 'w_handgelenke'],
  ['Marschieren auf der Stelle', 'Knie locker anheben, Arme mitnehmen.', 'w_marsch'],
  ['Katze und Kuh', 'Vierfüßlerstand oder Hände auf einem Tisch. Rücken rund, dann lang.', 'w_katze'],
  ['Glute Bridge', 'Hüfte langsam heben und senken.', 'glute_bridge'],
  ['Leichte Liegestütze', 'Hände erhöht auf einem festen Tisch.', 'w_liegestuetz'],
  ['Schulterblätter ziehen', 'Schultern nach hinten und unten ziehen, kurz halten.', 'w_schultern'],
  ['Lockerer Hang', 'Füße am Boden, nur einen Teil des Gewichts an die Stange. Ohne Stange: Arme lang nach oben strecken.', 'w_hang'],
];
