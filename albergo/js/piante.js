// La pianta del gioco: posizione, misura e numero di ogni piazzola. È la stessa del cartellone da stampare.
// Unità = "passi" della mappa (y verso chi guarda). Cambiando un numero qui si spostano piazzola, palazzo e percorsi a piedi.
import { STRADA } from './tavola.js';
import { tavola } from './dati.js';
const r = (x, y, w, h, a = 0) => ({ t: 'r', x, y, w, h, a }); // rettangolo, girato di a gradi in senso orario
const esa = (x, y) => ({ t: 'e', x, y, w: 148, h: 128, a: 0 }); // esagono
export const PIAZZE = { // la prima è quella dell'edificio principale
  parigi:   [r(1120, 262, 105, 105, 14), r(958, 112, 105, 105, 40), r(1300, 300, 105, 105, 16), r(1478, 430, 105, 105, 42)],
  lapponia: [r(190, 960, 100, 162, 0), r(212, 1160, 127, 100, -14), r(395, 1310, 127, 100, 8)],
  maldive:  [{ t: 'b', x: 126, y: 205, w: 150, h: 77, a: 0 }], // due ali ad angolo: x, y è l'angolo interno
  cina:     [esa(378, 364), esa(262, 432), esa(496, 432)],
  egitto:   [r(860, 955, 108, 108, 20), r(790, 1125, 86, 86, 0), r(945, 1125, 86, 86, 10)],
  sicilia:  [r(1185, 775, 124, 89, 0), r(1055, 728, 124, 89, 0), r(1052, 634, 124, 89, 0), r(1262, 685, 124, 89, 0)],
  massa:    [r(500, 797, 150, 114, 0), r(500, 898, 118, 80, 0), r(612, 692, 118, 80, 0), r(640, 606, 118, 80, 0), r(815, 650, 118, 80, 0)],
  venezia:  [r(1051, 1021, 84, 160, 16), r(1163, 1052, 84, 160, 5), r(1280, 1044, 84, 160, -18), r(1401, 978, 84, 160, -42), r(1493, 872, 84, 160, -66)],
};
// le partite cominciate prima del 29/12/2026 hanno tre edifici anche alle Maldive
export const PIAZZE_PRIMA = { maldive: [PIAZZE.maldive[0], r(-55, 368, 70, 70), r(275, 5, 70, 70)] };
export const PARCHI = { parigi: [1130, 70], lapponia: [40, 1085], maldive: [395, 62], cina: [322, 562], egitto: [712, 1262], sicilia: [1040, 537], massa: [762, 372], venezia: [1375, 1278] };
export const PW = 135, PH = 103; // misure di un parco giochi
export const PAESI = { parigi: [1320, 75], lapponia: [40, 1290], maldive: [165, 0], cina: [450, 590, 0.62], egitto: [880, 1300], sicilia: [1200, 587, 0.7], massa: [0, 0, 0.0001], venezia: [1150, 1310] };
export const BANCA = r(640, 62, 168, 100), COMUNE = r(492, 1020, 104, 118);
export const piazzaParco = (posto) => r(...PARCHI[posto], PW, PH);
const R = (a) => (a * Math.PI) / 180;
export function poligono(p) {
  const giro = (l, a) => l.map(([x, y]) => [p.x + x * Math.cos(R(a)) - y * Math.sin(R(a)), p.y + x * Math.sin(R(a)) + y * Math.cos(R(a))]);
  if (p.t === 'e') return giro([0, 1, 2, 3, 4, 5].map((i) => [Math.cos(R(i * 60)) * 74, Math.sin(R(i * 60)) * 74]), 0);
  if (p.t === 'b') { // piantina a boomerang: due ali con l'angolo interno verso la strada
    const d1 = [Math.cos(R(-26)), Math.sin(R(-26))], d2 = [Math.cos(R(116)), Math.sin(R(116))], n1 = [d1[1], -d1[0]], n2 = [-d2[1], d2[0]], L = p.w, H = p.h, m = [n1[0] + n2[0], n1[1] + n2[1]], k = H / ((m[0] ** 2 + m[1] ** 2) / 2);
    return [[p.x, p.y], [p.x + d1[0] * L, p.y + d1[1] * L], [p.x + d1[0] * L + n1[0] * H, p.y + d1[1] * L + n1[1] * H], [p.x + m[0] * k, p.y + m[1] * k], [p.x + d2[0] * L + n2[0] * H, p.y + d2[1] * L + n2[1] * H], [p.x + d2[0] * L, p.y + d2[1] * L]];
  }
  return giro([[-p.w / 2, -p.h / 2], [p.w / 2, -p.h / 2], [p.w / 2, p.h / 2], [-p.w / 2, p.h / 2]], p.a);
}
export const dentro = (x, y, l) => { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i][1] > y !== l[j][1] > y && x < ((l[j][0] - l[i][0]) * (y - l[i][1])) / (l[j][1] - l[i][1]) + l[i][0]) c = !c; return c; };
export const tuttePiazze = () => [...Object.entries(PIAZZE).flatMap(([id, l]) => l.map((p, i) => [id + (i + 1), poligono(p)])), ...Object.keys(PARCHI).map((id) => [id + 'P', poligono(piazzaParco(id))]), ['banca', poligono(BANCA)], ['comune', poligono(COMUNE)]];
// distanza da un poligono, negativa dentro
export function distanza(x, y, l) { let m = 1e9; for (let i = 0; i < l.length; i++) { const a = l[i], b = l[(i + 1) % l.length], u = b[0] - a[0], v = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * u + (y - a[1]) * v) / (u * u + v * v))); m = Math.min(m, Math.hypot(x - a[0] - t * u, y - a[1] - t * v)); } return dentro(x, y, l) ? -m : m; }

// Il centro del palazzo, e da che parte guarda: verso la strada, se davanti alla porta c'è posto.
// g = giro in radianti (0 = verso chi guarda la mappa), w e d = larghezza della facciata e profondità.
const CUBITO = 77 / Math.sin(R(71)) / 2;
// Nel tabellone visto dal lato opposto (tavola.gira) le porte preferiscono l'altro verso.
let ingombri = null;
export function pianta(p) {
  const chiave = tavola.gira ? 'pianta2' : 'pianta', S = tavola.gira ? -1 : 1; if (p[chiave]) return p[chiave];
  if (p.t === 'b') return (p[chiave] = { x: p.x - CUBITO * Math.SQRT1_2, y: p.y - CUBITO * Math.SQRT1_2, g: Math.PI / 4, w: 2 * CUBITO, d: 2 * CUBITO, cubito: CUBITO, ala: p.w, largo: p.h });
  ingombri ||= tuttePiazze().map(([, l]) => l); let meglio = null;
  let vx = 0, vy = 0, m = 1e9; for (const [x, y] of STRADA) { const d = Math.hypot(x - p.x, y - p.y); if (d < m) { m = d; vx = (x - p.x) / d; vy = (y - p.y) / d; } }
  const n = p.t === 'e' ? 6 : 4, mio = poligono(p); for (let k = 0; k < n; k++) {
    const g = -R(p.a) + (k * 2 * Math.PI) / n, x = Math.sin(g), y = Math.cos(g), w = p.t === 'e' ? 148 : k % 2 ? p.h : p.w, d = p.t === 'e' ? 128 : k % 2 ? p.w : p.h;
    let chiuso = 0; for (const s of [14, 26]) if (ingombri.some((l) => l[0][0] !== mio[0][0] && distanza(p.x + x * (d / 2 + s), p.y + y * (d / 2 + s), l) < 11)) chiuso++;
    const voto = x * vx + y * vy + 0.35 * S * y - chiuso * 3; if (!meglio || voto > meglio.voto) meglio = { voto, x: p.x, y: p.y, g, w, d };
  }
  return (p[chiave] = meglio);
}
