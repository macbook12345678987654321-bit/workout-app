// Selbst gezeichnete Strichfiguren. Nur Hände, Schultern, Hüfte und Füße sind gesetzt, Ellbogen und Knie werden berechnet.
// Maßstab: 95 Einheiten = 175 cm. Boden bei y = 100. Stange hoch bei y = 25, niedrig bei y = 50.
const B = 100, HOCH = 25, TIEF = 50;
// s Schulter, h Hüfte, hd Hand, f Fuß; ea Ellbogen-Seite, ka Knie-Seite (1 oder −1); f2 zweites Bein; k Kopfrichtung
const P = {
  klimmzug: [HOCH, { s: [60, 53], h: [58, 83], hd: [60, 25], f: [40, 94], ka: -1, k: [3, -9] }, { s: [57, 37], h: [56, 67], hd: [60, 25], f: [38, 78], ka: -1, ea: 1, k: [6, -14] }],
  rudern_stange: [TIEF, { s: [60, 78], h: [89, 87], hd: [60, 50], f: [128, 98], ka: -1, k: [-10, -3] }, { s: [60, 62], h: [88, 77], hd: [60, 50], f: [124, 98], ka: -1, ea: 1, k: [-10, -5] }],
  kb_rudern: [null, { s: [78, 52], h: [50, 60], hd: [78, 80], f: [56, B], kb: 1, stuhl: [92, 72], hd2: [94, 72] }, { s: [78, 52], h: [50, 60], hd: [68, 66], ea: 1, f: [56, B], kb: 1, stuhl: [92, 72], hd2: [94, 72] }],
  liegestuetz: [null, { s: [88, 73], h: [60, 84], hd: [90, B], f: [22, 98], ka: -1, k: [10, -3] }, { s: [90, 87], h: [61, 92], hd: [92, B], f: [22, 98], ka: -1, ea: -1, k: [10, -1] }],
  liegestuetz_eng: [null, { s: [88, 73], h: [60, 84], hd: [84, B], f: [22, 98], ka: -1, k: [10, -3] }, { s: [90, 87], h: [61, 92], hd: [82, B], f: [22, 98], ka: -1, ea: -1, k: [10, -1] }],
  kb_druecken: [null, { s: [58, 32], h: [58, 62], hd: [68, 34], f: [58, B], kb: 1, ea: -1 }, { s: [58, 32], h: [58, 62], hd: [60, 4], f: [58, B], kb: -1 }],
  clean_press: [null, { s: [74, 50], h: [46, 62], hd: [66, 76], f: [56, B], kb: 1 }, { s: [58, 32], h: [58, 62], hd: [60, 4], f: [58, B], kb: -1 }],
  goblet: [null, { s: [58, 32], h: [58, 62], hd: [70, 40], f: [58, B], kb: 1, ea: -1 }, { s: [62, 58], h: [46, 84], hd: [74, 64], f: [58, B], kb: 1, ea: -1 }],
  goblet_stuhl: [null, { s: [58, 32], h: [58, 62], hd: [70, 40], f: [58, B], kb: 1, ea: -1, stuhl: [26, 78] }, { s: [56, 49], h: [36, 74], hd: [68, 55], f: [58, B], kb: 1, ea: -1, stuhl: [26, 78] }],
  ausfallschritt: [null, { s: [60, 32], h: [60, 62], hd: [62, 58], f: [60, B] }, { s: [56, 47], h: [55, 77], hd: [58, 73], f: [76, B], f2: [30, 98], k2: 1 }],
  ausfallschritt_kb: [null, { s: [60, 32], h: [60, 62], hd: [72, 40], f: [60, B], kb: 1, ea: -1 }, { s: [56, 47], h: [55, 77], hd: [68, 55], f: [76, B], f2: [30, 98], k2: 1, kb: 1, ea: -1 }],
  swing: [null, { s: [72, 48], h: [45, 62], hd: [50, 73], f: [58, B], kb: 1, ea: 1 }, { s: [58, 32], h: [58, 62], hd: [86, 38], f: [58, B], kb: 1 }],
  kreuzheben: [null, { s: [58, 32], h: [58, 62], hd: [64, 59], f: [58, B], kb: 1 }, { s: [73, 52], h: [44, 62], hd: [70, 80], f: [58, B], kb: 1 }],
  kreuzheben_schritt: [null, { s: [58, 32], h: [58, 62], hd: [64, 59], f: [62, B], f2: [48, 98], kb: 1 }, { s: [73, 52], h: [44, 62], hd: [71, 80], f: [62, B], f2: [40, 98], kb: 1 }],
  glute_bridge: [null, { s: [30, 95], h: [60, 95], hd: [57, 98], f: [82, B], ka: 1, k: [-10, 1] }, { s: [30, 95], h: [58, 82], hd: [57, 98], f: [82, B], ka: 1, k: [-10, 1] }],
  hollow: [null, { s: [54, 96], h: [84, 96], hd: [27, 97], f: [123, 97], ka: 1, k: [-9, -1] }, { s: [54, 90], h: [83, 96], hd: [28, 80], f: [121, 85], ka: 1, k: [-8, -6] }],
  seitstuetz: [null, { s: [44, 77], h: [70, 92], hd: [56, 98], f: [109, 98], ka: 1, ea: -1, k: [-8, -7] }, { s: [44, 76], h: [73, 84], hd: [56, 98], f: [112, 96], ka: 1, ea: -1, k: [-9, -5] }],
  knieheben: [HOCH, { s: [60, 53], h: [58, 83], hd: [60, 25], f: [40, 94], ka: -1, k: [3, -9] }, { s: [60, 53], h: [55, 82], hd: [60, 25], f: [74, 88], ka: 1, k: [3, -9] }],
};
Object.assign(P, {
  rudern_hoch: [HOCH, { s: [80, 45], h: [98, 69], hd: [60, 25], f: [126, B], ka: -1, k: [-4, -11] }, { s: [66, 36], h: [89, 62], hd: [60, 25], f: [118, B], ka: -1, ea: 1, k: [-6, -10] }],
  front_lever: [HOCH, { s: [60, 53], h: [58, 83], hd: [60, 25], f: [40, 94], ka: -1, k: [3, -9] }, { s: [54, 52], h: [84, 54], hd: [60, 25], f: [82, 41], ka: 1, k: [-10, -2] }],
  pike: [null, { s: [84, 74], h: [62, 54], hd: [100, 97], f: [36, B], ka: 1, k: [5, 9] }, { s: [94, 86], h: [66, 62], hd: [100, 98], f: [38, B], ka: 1, ea: -1, k: [10, 5] }],
  dips_stuhl: [null, { s: [44, 48], h: [50, 76], hd: [36, 75], f: [84, B], ka: 1, ea: 1, k: [2, -11], stuhl: [30, 76] }, { s: [46, 63], h: [54, 92], hd: [36, 75], f: [86, B], ka: 1, ea: 1, k: [2, -11], stuhl: [30, 76] }],
  kniebeuge: [null, { s: [58, 32], h: [58, 62], hd: [62, 58], f: [58, B] }, { s: [62, 58], h: [46, 84], hd: [88, 60], f: [58, B] }],
  kniebeuge_stuhl: [null, { s: [58, 32], h: [58, 62], hd: [62, 58], f: [58, B], stuhl: [26, 78] }, { s: [56, 49], h: [36, 74], hd: [83, 50], f: [58, B], stuhl: [26, 78] }],
  stepup: [null, { s: [58, 20], h: [58, 50], hd: [60, 47], f: [60, 88], f2: [46, 88], k2: 1, stufe: [52, 90] }, { s: [56, 32], h: [52, 62], hd: [58, 58], f: [60, 88], f2: [40, 100], k2: 1, stufe: [52, 90] }],
  wandsitz: [null, { s: [30, 32], h: [32, 62], hd: [33, 59], f: [46, B], wand: 20 }, { s: [28, 50], h: [30, 80], hd: [38, 74], f: [50, B], wand: 20 }],
  bridge_einbeinig: [null, { s: [30, 95], h: [60, 95], hd: [57, 98], f: [82, B], ka: 1, k: [-10, 1], f2: [98, 84], k2: 1 }, { s: [30, 95], h: [58, 82], hd: [57, 98], f: [82, B], ka: 1, k: [-10, 1], f2: [93, 65], k2: 1 }],
  superman: [null, { s: [78, 96], h: [48, 96], hd: [106, 97], f: [8, 97], ka: 1, k: [10, -2] }, { s: [77, 87], h: [48, 95], hd: [104, 79], f: [10, 83], ka: 1, k: [9, -5] }],
  plank: [null, { s: [92, 76], h: [64, 87], hd: [106, 98], f: [26, 98], ka: -1, ea: -1, k: [10, -4] }, { s: [92, 76], h: [64, 85], hd: [106, 98], f: [25, 97], ka: -1, ea: -1, k: [10, -4] }],
  bergsteiger: [null, { s: [88, 73], h: [60, 84], hd: [90, B], f: [22, 98], ka: -1, k: [10, -3] }, { s: [88, 73], h: [60, 82], hd: [90, B], f: [62, 95], ka: 1, k: [10, -3], f2: [21, 98], k2: -1 }],
  beinheben: [HOCH, { s: [60, 53], h: [58, 83], hd: [60, 25], f: [94, 99], ka: 1, k: [-3, -9] }, { s: [60, 53], h: [57, 82], hd: [60, 25], f: [96, 76], ka: 1, k: [-3, -9] }],
});
P.chinup = P.klimmzug;
P.negativ = [P.klimmzug[0], P.klimmzug[2], P.klimmzug[1]];

function gelenk(a, b, l1, l2, seite) {
  const dx = b[0] - a[0], dy = b[1] - a[1], d = Math.min(Math.hypot(dx, dy) || 1, l1 + l2 - 0.01);
  const x = (l1 * l1 - l2 * l2 + d * d) / (2 * d), y = Math.sqrt(Math.max(0, l1 * l1 - x * x)) * seite;
  return [a[0] + (dx * x + dy * y) / d, a[1] + (dy * x - dx * y) / d];
}
const linie = (...p) => `<polyline points="${p.map((q) => q.map((n) => n.toFixed(1)).join()).join(' ')}"/>`;
function pose(stange, p, x0, titel) {
  const kopf = [p.s[0] + (p.k?.[0] ?? (p.s[0] - p.h[0]) * 0.36), p.s[1] + (p.k?.[1] ?? (p.s[1] - p.h[1]) * 0.36)];
  const ell = gelenk(p.s, p.hd, 14, 14, p.ea ?? 1), knie = gelenk(p.h, p.f, 20, 20, p.ka ?? 1);
  return `<g transform="translate(${x0} 0)"><text x="70" y="124">${titel}</text><line class="g-boden" x1="8" y1="102" x2="136" y2="102"/>
  ${p.stuhl ? `<path class="g-ding" d="M${p.stuhl[0] - 10} ${p.stuhl[1]}h22M${p.stuhl[0] - 8} ${p.stuhl[1]}V101M${p.stuhl[0] + 10} ${p.stuhl[1]}V101"/>` : ''}
  ${p.wand ? `<line class="g-ding" x1="${p.wand}" x2="${p.wand}" y1="10" y2="102"/>` : ''}${p.stufe ? `<rect class="g-ding" x="${p.stufe[0]}" y="${p.stufe[1]}" width="34" height="11"/>` : ''}
  <g class="g-hinten">${p.f2 ? linie(p.h, gelenk(p.h, p.f2, 20, 20, p.k2 ?? 1), p.f2) : ''}${p.hd2 ? linie(p.s, p.hd2) : ''}</g>
  <g class="g-koerper">${linie(p.s, p.h, knie, p.f)}${linie(p.s, ell, p.hd)}<circle cx="${kopf[0].toFixed(1)}" cy="${kopf[1].toFixed(1)}" r="6"/></g>
  ${stange ? `<circle class="g-stange" cx="60" cy="${stange}" r="3.5"/><line class="g-ding" x1="60" y1="${stange + 4}" x2="60" y2="101" stroke-dasharray="2 5"/>` : ''}
  ${p.kb ? (p.kb < 0 ? `<circle class="g-kugel" cx="${p.hd[0]}" cy="${p.hd[1] - 9}" r="6"/>` : `<path class="g-kb" d="M${p.hd[0] - 4} ${p.hd[1] + 4}a4 5 0 1 1 8 0"/><circle class="g-kugel" cx="${p.hd[0]}" cy="${p.hd[1] + 9}" r="6"/>`) : ''}</g>`;
}
export function grafik(id, name) {
  const g = P[id]; if (!g) return '';
  return `<svg class="grafik" viewBox="0 -14 290 142" role="img" aria-label="${name}: Start und Ende">${pose(g[0], g[1], 0, 'Start')}${pose(g[0], g[2], 146, 'Ende')}</svg>`;
}
