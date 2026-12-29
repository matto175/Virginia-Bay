// I modellini: alberghi, parchi giochi, paesaggi, animali, pupazzi e automobili.
// Ogni funzione disegna in un Kit con la facciata verso +z (la strada).
import { crea } from './kit.js';
import { TABELLONI, tavola } from './dati.js';
import { PASSO } from './tavola.js';
import { PIAZZE, PIAZZE_PRIMA, BANCA, COMUNE, PW, PH, pianta } from './piante.js';

// ---------- pupazzi e animali
export function pupazzo(k, { corpo = '#c8102e', capelli = '#5b3a1e', pelle = '#f2c29b', cappello = null, valigia = null, gonna = false } = {}) {
  k.cil('#2c2c3a', -0.06, 0, 0, 0.045, 0.14); k.cil('#2c2c3a', 0.06, 0, 0, 0.045, 0.14);
  if (gonna) k.cono(corpo, 0, 0.09, 0, 0.17, 0.34); else k.cil(corpo, 0, 0.12, 0, 0.12, 0.24, { su: 0.75 });
  k.cil(corpo, -0.14, 0.18, 0.02, 0.035, 0.17, { rz: -0.4 }); k.cil(corpo, 0.14, 0.18, 0.02, 0.035, 0.17, { rz: 0.4 });
  k.sfera(pelle, 0, 0.49, 0, 0.145); k.sfera(capelli, 0, 0.53, -0.03, 0.15, { sy: 0.9 });
  k.sfera('#20202a', -0.05, 0.49, 0.135, 0.018, { lati: 6 }); k.sfera('#20202a', 0.05, 0.49, 0.135, 0.018, { lati: 6 });
  if (cappello === 'fattorino') { k.cil(corpo, 0, 0.62, 0, 0.1, 0.09); k.toro('#e6b84a', 0, 0.63, 0, 0.1, { rx: Math.PI / 2 }); }
  if (cappello === 'casco') k.sfera(corpo, 0, 0.53, -0.015, 0.165, { sy: 0.95 });
  if (cappello === 'paglia') { k.cil('#ead08c', 0, 0.6, 0, 0.23, 0.025); k.cil('#ead08c', 0, 0.62, 0, 0.12, 0.08); }
  if (cappello === 'lana') { k.cono('#d8364a', 0, 0.58, 0, 0.14, 0.2); k.sfera('#fff', 0, 0.79, 0, 0.045); }
  if (valigia) { k.box(valigia, 0.25, 0.02, 0.02, 0.09, 0.2, 0.26); k.box('#fff3', 0.25, 0.22, 0.02, 0.03, 0.05, 0.1); }
}
function bestia(k, c, { l = 0.6, h = 0.35, g = 0.14, collo = 0.2, testa = 0.12, muso = null, zampe = null } = {}) {
  for (const x of [-g * 0.6, g * 0.6]) for (const z of [-l * 0.33, l * 0.33]) k.cil(zampe || c, x, 0, z, 0.035, h);
  k.sfera(c, 0, h + g * 0.6, 0, g, { sz: l / 2 / g });
  k.cil(c, 0, h + g * 0.7, l * 0.42, 0.055, collo + 0.08, { rx: 0.5 });
  k.sfera(c, 0, h + g + collo, l * 0.5 + collo * 0.4, testa, { sz: 1.35 });
  k.sfera(muso || c, 0, h + g + collo - 0.03, l * 0.5 + collo * 0.4 + testa * 1.1, testa * 0.55);
  for (const s of [-1, 1]) k.sfera('#1d1a1a', s * testa * 0.75, h + g + collo + 0.03, l * 0.5 + collo * 0.4 + testa * 0.75, 0.02, { lati: 6 });
  return [h + g + collo, l * 0.5 + collo * 0.4];
}

// ---------- piante e cose
export const pino = (k, x, z, s = 1, neve = true) => k.dentro(x, 0, z, x * 2 + z, s, () => { k.cil('#6b4a2f', 0, 0, 0, 0.07, 1); for (let i = 0; i < 6; i++) { const r = 0.52 - i * 0.075, y = 0.16 + i * 0.2; k.punte(i % 2 ? '#2a5f45' : '#2f6b4f', 0, y, 0, r, 0.42, { ry: i * 0.7 }); if (neve) k.punte('#f6fbff', 0, y + 0.07, 0, r * 0.8, 0.37, { ry: i * 0.7 + 0.14, tipo: 9 }); } });
export const palma = (k, x, z, s = 1, curva = 0.14) => k.dentro(x, 0, z, x * 3 + z, s, () => {
  for (let i = 0; i < 5; i++) k.cil('#9a734a', curva * i * i * 0.12, i * 0.27, 0, 0.075 - i * 0.006, 0.3, { rz: -curva * i * 0.25, lati: 8 });
  const X = curva * 2.2; for (let i = 0; i < 11; i++) k.fronda(['#3f8f47', '#57a850', '#6fb553'][i % 3], X, 1.36 + (i % 2) * 0.03, 0, i * 0.571, 0.78 + (i % 3) * 0.09, i % 2 ? -0.28 : 0.12);
  for (const a of [0, 2, 4]) k.sfera('#7a4f2a', X + Math.cos(a) * 0.1, 1.28, Math.sin(a) * 0.1, 0.07);
});
export const albero = (k, x, z, s = 1, c = '#5f9e4a', frutti = null) => k.dentro(x, 0, z, x + z, s, () => { k.cil('#7a5636', 0, 0, 0, 0.07, 0.5, { su: 0.7 }); k.cil('#7a5636', 0.08, 0.35, 0.04, 0.035, 0.3, { rz: -0.6 }); k.cil('#7a5636', -0.08, 0.35, -0.03, 0.035, 0.3, { rz: 0.6 }); for (const [a, b, d, r, n] of [[0, 0.8, 0, 0.32, 80], [0.24, 0.66, 0.1, 0.23, 45], [-0.23, 0.68, -0.07, 0.23, 45], [0.02, 0.66, -0.24, 0.21, 40], [-0.04, 0.64, 0.24, 0.2, 40]]) { k.sfera(c, a, b, d, r * 0.93, { tipo: 7, lati: 12 }); k.foglie(c, a, b, d, r, n, 0.075); } if (frutti) for (let i = 0; i < 13; i++) { const a = i * 2.4; k.sfera(frutti, Math.cos(a) * (0.36 + (i % 3) * 0.03), 0.52 + (i % 5) * 0.11, Math.sin(a) * (0.36 + (i % 3) * 0.03), 0.052, { lati: 8, sy: 1.15 }); } });
export const cipresso = (k, x, z, s = 1) => k.dentro(x, 0, z, 0, s, () => { k.cil('#6b4a2f', 0, 0, 0, 0.06, 0.2); k.sfera('#2f5d3a', 0, 0.85, 0, 0.2, { sy: 3.4 }); k.foglie('#3a6b44', 0, 0.85, 0, 0.2, 130, 0.075, 3.45); });
export const lampione = (k, x, z) => { k.cil('#2d3440', x, 0, z, 0.03, 0.75, { lati: 8 }); k.sfera('#ffe2a0', x, 0.82, z, 0.09, { mat: 'lampada' }); };
export const lanterna = (k, x, y, z, s = 1) => { k.sfera('#ff3b28', x, y, z, 0.13 * s, { sy: 0.85, mat: 'lampada' }); k.cil('#e6b84a', x, y + 0.09 * s, z, 0.05 * s, 0.04 * s); k.cil('#e6b84a', x, y - 0.18 * s, z, 0.02 * s, 0.1 * s); };
export const fiori = (k, x, z, c, n = 6) => { for (let i = 0; i < n; i++) { const a = i * 2.4, r = 0.09 * Math.sqrt(i + 0.5); k.sfera('#5f9e4a', x + Math.cos(a) * r, 0.04, z + Math.sin(a) * r, 0.06, { lati: 6 }); k.sfera(c, x + Math.cos(a) * r, 0.11, z + Math.sin(a) * r, 0.045, { lati: 6 }); } };
export const ombrellone = (k, x, z, c) => { k.cil('#fff', x, 0, z, 0.025, 0.7); k.cono(c, x, 0.6, z, 0.42, 0.22, { lati: 8 }); k.box('#fff', x + 0.3, 0.08, z + 0.1, 0.2, 0.04, 0.5); k.box(c, x + 0.3, 0.12, z - 0.12, 0.2, 0.16, 0.04, { rx: -0.6 }); };

// ---------- edifici degli alberghi: [mondo](kit, indice, scala)
export const merli = (k, w, d, y, c, p = 0.36) => { for (let x = -w / 2 + 0.1; x <= w / 2 - 0.05; x += p) for (const z of [-d / 2 + 0.06, d / 2 - 0.06]) k.box(c, x, y, z, 0.18, 0.16, 0.12); for (let z = -d / 2 + 0.3; z <= d / 2 - 0.2; z += p) for (const x of [-w / 2 + 0.06, w / 2 - 0.06]) k.box(c, x, y, z, 0.12, 0.16, 0.18); };
export const EDIFICI = {
  parigi(k, i, W, D) {
    const pr = !i, w = pr ? W - 0.75 : W - 0.35, d = pr ? D - 0.6 : D - 0.35, h = pr ? 2.5 : 1.7, r = pr ? 4 : 3, muro = ['#f3e6cd', '#f0dfc6', '#efe3d2', '#f2dccb'][i], tetto = '#5d6f86';
    k.box('#d8c6a4', 0, 0, 0, w + 0.14, 0.14, d + 0.14); k.box(muro, 0, 0.1, 0, w, h, d); k.finestre(w, d, 0.16, h - 0.1, r, Math.round(w / 0.43), { porta: 1, balcone: '#39424f' }); k.dentro(0, 0.12, 0, 0, 1, () => k.porta('#7a2436', d / 2));
    k.box('#fff8ea', 0, h + 0.08, 0, w + 0.16, 0.09, d + 0.16);
    k.metti(crea.quadro, tetto, 0, h + 0.47, 0, (w + 0.06) / 1.414, 0.62, (d + 0.06) / 1.414, {}); k.box('#46566b', 0, h + 0.77, 0, w * 0.84, 0.06, d * 0.84);
    for (let c = 0; c < (pr ? 4 : 3); c++) { const x = ((c + 0.5) / (pr ? 4 : 3) - 0.5) * w * 0.8; for (const s of [1, -1]) { k.box('#fff8ea', x, h + 0.2, s * d * 0.45, 0.26, 0.34, 0.16); k.box(0, x, h + 0.24, s * (d * 0.45 + 0.075), 0.16, 0.22, 0.03, { mat: 'luce' }); } }
    if (pr) { for (const x of [-w / 2, w / 2]) { k.cil(muro, x, 0.1, d / 2, 0.36, h); k.cono(tetto, x, h + 0.1, d / 2, 0.46, 0.95); k.sfera('#e6b84a', x, h + 1.08, d / 2, 0.06); for (let j = 0; j < 4; j++) k.box(0, x, 0.4 + j * 0.6, d / 2 + 0.35, 0.16, 0.3, 0.03, { mat: 'luce' }); } insegna(k, 0, 0.95, d / 2 + 0.06, 1); }
    for (const x of [-0.5, 0.5]) k.box('#b5563c', x * w * 0.7, h + 0.8, 0, 0.16, 0.24, 0.3);
  },
  lapponia(k, i, W, D) {
    const pr = !i, w = W - 0.55, d = pr ? D - 0.85 : D - 0.6, h = pr ? 1.75 : 1, legno = '#a4683c';
    k.box('#8d8f98', 0, 0, 0, w + 0.1, 0.18, d + 0.1);
    for (let j = 0; j < h / 0.17; j++) for (const s of [-1, 1]) { k.cil(j % 2 ? legno : '#94592f', 0, 0.26 + j * 0.17 - w / 2 - 0.06, s * d / 2, 0.09, w + 0.12, { rz: Math.PI / 2, lati: 8 }); }
    k.box(legno, 0, 0.18, 0, w - 0.04, h, d - 0.02); k.finestre(w, d + 0.16, 0.26, h - 0.05, pr ? 2 : 1, Math.round(w / 0.62), { porta: 1, bordo: '#fff', imposte: '#c8332f' }); k.dentro(0, 0.18, 0, 0, 1, () => k.porta('#2f6b4f', d / 2 + 0.1));
    k.falda('#94592f', 0, h + 0.12, 0, w - 0.02, 1.02, d + 0.02); 
    const pend = Math.atan2(1.05, d / 2 + 0.1), lung = Math.hypot(1.05, d / 2 + 0.36);
    for (const s of [-1, 1]) { k.box('#7a4526', 0, h + 0.55, s * (d / 4 + 0.09), w + 0.5, 0.08, lung, { rx: s * pend }); k.box('#f8fcff', 0, h + 0.64, s * (d / 4 + 0.1), w + 0.42, 0.13, lung - 0.1, { rx: s * pend }); }
    k.box('#8d8f98', w * 0.28, h + 0.5, -0.25, 0.3, 1.05, 0.3); k.box('#f8fcff', w * 0.28, h + 1.55, -0.25, 0.36, 0.08, 0.36);
    if (pr) { k.box('#7a4526', 0, 1.02, d / 2 + 0.32, w * 0.7, 0.07, 0.5); for (let x = -w * 0.33; x <= w * 0.335; x += 0.21) k.box('#c98a55', x, 1.08, d / 2 + 0.54, 0.05, 0.24, 0.05); k.box('#c98a55', 0, 1.3, d / 2 + 0.54, w * 0.7, 0.05, 0.07); insegna(k, 0, 1.62, d / 2 + 0.14, 0.9); }
    for (let x = -w / 2; x <= w / 2; x += 0.3) k.sfera(['#ff5a4a', '#ffd34a', '#59c1ff'][Math.round(x * 3 + 9) % 3], x, h + 0.12, d / 2 + 0.4, 0.045, { mat: 'lampada', lati: 6 });
  },
  maldive(k, i) {
    const pr = !i, r = pr ? 1.15 : 0.8, h = pr ? 0.95 : 0.75, piani = pr ? 2 : 1;
    k.cil('#c99b62', 0, 0.26, 0, r + 0.4, 0.09); for (let a = 0; a < 8; a++) k.cil('#8a6238', Math.cos(a * 0.785) * (r + 0.22), 0, Math.sin(a * 0.785) * (r + 0.22), 0.055, 0.3);
    let y = 0.34; for (let p = 0; p < piani; p++) {
      const q = r - p * 0.3; k.cil('#f4dcae', 0, y, 0, q, h, { lati: 20 });
      for (let a = 0; a < 12; a++) { const t = (a / 12) * 6.283 + 0.26; k.box('#a8743f', Math.sin(t) * q, y, Math.cos(t) * q, 0.05, h, 0.05, { ry: t }); const u = (a / 12) * 6.283; if (a || p) k.box(0, Math.sin(u) * q, y + h * 0.3, Math.cos(u) * q, 0.28, h * 0.42, 0.05, { ry: u, mat: 'luce' }); }
      y += h; k.cono('#c79a4e', 0, y - 0.1, 0, q + 0.5, p === piani - 1 ? 1 : 0.62, { lati: 18 }); k.cono('#dcb566', 0, y + 0.02, 0, q + 0.3, p === piani - 1 ? 0.98 : 0.6, { lati: 18 }); y += 0.3;
    }
    k.dentro(0, 0.34, 0, 0, 1, () => k.porta('#1c8f86', r)); k.sfera('#ff8f7a', 0, y + 0.66, 0, 0.1);
    k.box('#c99b62', 0, 0.26, r + 0.75, 0.55, 0.07, 0.9); if (pr) insegna(k, 0, 1.2, r + 0.1, 0.8);
    for (const x of [-0.5, 0.5]) k.sfera('#ffd98a', x, 0.62, r + 0.36, 0.07, { mat: 'lampada' });
  },
  cina(k, i) { // pagoda a sei lati
    const piani = i ? 2 : 4, r0 = i ? 1.12 : 1.22, H = { lati: 6, ry: Math.PI / 6 }, lati = (f) => { for (let a = 0; a < 6; a++) k.dentro(0, 0, 0, (a * Math.PI) / 3, 1, () => f(a)); }; let y = 0.22;
    k.cil('#d9d2c3', 0, 0, 0, 1.82, 0.1, H); k.cil('#e6dfd0', 0, 0.1, 0, r0 + 0.3, 0.12, H);
    for (let p = 0; p < piani; p++) {
      const r = r0 - p * (i ? 0.3 : 0.22), h = p ? 0.58 : 0.78, ap = r * 0.866, t = r + 0.5;
      k.cil('#c5352b', 0, y, 0, r, h, H);
      lati((a) => { if (!p && !a) return; for (const x of r > 0.9 ? [-0.24, 0.24] : [0]) { k.box('#e6b84a', x, y + 0.17, ap, 0.26, h * 0.5 + 0.07, 0.03); k.box(0, x, y + 0.2, ap + 0.012, 0.19, h * 0.5, 0.03, { mat: 'luce' }); } });
      for (let a = 0; a < 6; a++) { const q = (a * Math.PI) / 3 + Math.PI / 6; k.cil('#8f1f1a', Math.sin(q) * r, y, Math.cos(q) * r, 0.055, h, { lati: 8 }); }
      if (!p) k.dentro(0, y, 0, 0, 1, () => k.porta('#3b1713', ap, 0.4, 0.55));
      y += h; k.cono('#2f6f5e', 0, y, 0, t, 0.42, H); k.cil('#e6b84a', 0, y - 0.03, 0, t - 0.02, 0.045, H);
      for (let a = 0; a < 6; a++) k.dentro(0, 0, 0, (a * Math.PI) / 3 + Math.PI / 6, 1, () => { k.cono('#e6b84a', 0, y - 0.02, t, 0.055, 0.24, { rx: 0.7, lati: 6 }); if (p < 2 && a % 2) lanterna(k, 0, y - 0.16, t * 0.95, 0.7); });
      y += 0.24;
    }
    k.cil('#e6b84a', 0, y, 0, 0.05, 0.6, { lati: 8 }); for (let j = 0; j < 3; j++) k.sfera('#e6b84a', 0, y + 0.12 + j * 0.17, 0, 0.12 - j * 0.03);
    if (!i) insegna(k, 0, 0.86, r0 * 0.866 + 0.08, 0.8);
  },
  egitto(k, i, W, D) {
    const pr = !i, w = W - 0.3, d = pr ? D - 0.55 : D - 0.6, h = pr ? 1.7 : 1.15, s = '#ecc98a', t = '#1f8f9c';
    k.box('#d9b06a', 0, 0, 0, w + 0.2, 0.12, d + 0.2); k.box(s, 0, 0.12, 0, w, h, d); k.finestre(w, d, 0.24, h - 0.2, pr ? 2 : 1, pr ? 5 : 3, { porta: 1, arco: 1, bordo: t, w: 0.2, h: pr ? 0.3 : 0.4 });
    k.box(t, 0, h + 0.02, 0, w + 0.06, 0.08, d + 0.06); k.box('#c8432f', 0, h - 0.07, 0, w + 0.04, 0.05, d + 0.04); merli(k, w, d, h + 0.1, s);
    if (pr) {
      for (const x of [-0.72, 0.72]) { k.metti(crea.quadroAlto, '#e4bd78', x, 1.25, d / 2 + 0.08, 0.62, 2.3, 0.42, {}); k.box(t, x, 2.36, d / 2 + 0.08, 0.76, 0.12, 0.56); k.cil('#8a6238', x, 2.4, d / 2 + 0.1, 0.025, 0.8, { lati: 6 }); k.box('#c8432f', x + 0.17, 2.95, d / 2 + 0.1, 0.32, 0.2, 0.02); k.sfera('#e6b84a', x, 1.75, d / 2 + 0.32, 0.12, { sz: 0.4 }); }
      k.dentro(0, 0.12, 0, 0, 1, () => k.porta('#7a4526', d / 2 + 0.06, 0.55, 0.85)); k.cupola('#e6b84a', 0, h + 0.1, -0.2, 0.62, { sy: 0.9 }); k.cil('#e6b84a', 0, h + 0.6, -0.2, 0.03, 0.35); insegna(k, 0, 1.32, d / 2 + 0.12, 0.66);
    } else { k.dentro(0, 0.12, 0, 0, 1, () => k.porta(t, d / 2)); for (const x of [-w * 0.42, w * 0.42]) { k.cil(s, x, 0.1, d / 2 + 0.25, 0.09, h - 0.05); k.cono('#57a05a', x, h - 0.05, d / 2 + 0.25, 0.17, 0.16, { rx: Math.PI }); } k.box(t, 0, h + 0.04, d / 2 + 0.2, w + 0.08, 0.09, 0.46); if (i === 1) k.cupola(t, 0, h + 0.1, 0, 0.42); }
  },
  sicilia(k, i, W, D) {
    const pr = !i, w = W - 0.3, d = D - 0.6, h = pr ? 1.75 : 1.2, muro = ['#ffd75e', '#ffb68a', '#fbf4e4', '#f7a9a0'][i], tetto = '#d06a43';
    k.box('#e9dcc2', 0, 0, 0, w + 0.14, 0.12, d + 0.14); k.box(muro, 0, 0.1, 0, w, h, d); k.finestre(w, d, 0.18, h - 0.14, pr ? 2 : 1, Math.round(w / 0.52), { porta: 1, arco: pr, h: pr ? 0.42 : 0.55, imposte: pr ? null : '#2f8f7f', balcone: '#fff' });
    k.dentro(0, 0.1, 0, 0, 1, () => k.porta('#2f7f9e', d / 2)); k.box('#fff8ea', 0, h + 0.08, 0, w + 0.14, 0.08, d + 0.14);
    k.metti(crea.piramide, tetto, 0, h + 0.4, 0, (w + 0.2) / 1.414, 0.5, (d + 0.2) / 1.414, {});
    if (pr) { k.cil('#fff8ea', 0, h + 0.2, 0, 0.5, 0.5); k.cupola('#2f9e8f', 0, h + 0.7, 0, 0.52); k.cil('#e6b84a', 0, h + 1.2, 0, 0.03, 0.3); for (const x of [-1, 1]) { k.box(muro, x * w * 0.44, 0.1, d * 0.36, 0.5, h + 0.75, 0.5); k.metti(crea.piramide, tetto, x * w * 0.44, h + 1.02, d * 0.36, 0.43, 0.34, 0.43, {}); k.box(0, x * w * 0.44, h + 0.3, d * 0.36 + 0.25, 0.2, 0.32, 0.03, { mat: 'luce' }); } insegna(k, 0, 0.92, d / 2 + 0.08, 0.9); for (let x = -0.8; x < 0.9; x += 0.32) k.box(x * 10 % 2 > 0 ? '#2f7f9e' : '#fff', x, 0.13, d / 2 + 0.03, 0.2, 0.1, 0.02); }
    for (const x of [-w * 0.4, w * 0.4]) { k.cil('#c8643c', x, 0, d / 2 + 0.25, 0.1, 0.2, { su: 1.2 }); k.sfera('#4f9a45', x, 0.34, d / 2 + 0.25, 0.18); k.sfera('#ffe23a', x + 0.1, 0.36, d / 2 + 0.38, 0.05); k.sfera('#ffe23a', x - 0.08, 0.42, d / 2 + 0.37, 0.05); }
  },
  massa(k, i, W, D, fatto) {
    if (!i && W) return k.dentro(-0.3, 0, 0, 0, 1, () => EDIFICI.massa(k, 0, 0, D - 0.5, W - 1.2));
    const pr = !i, w = fatto || W - 0.35, d = fatto ? D : D - 0.5, h = pr ? 1.7 : 1.15, muro = ['#d6c3a0', '#cbb48d', '#dccbb0', '#d2b58f', '#c7bda6'][i], tetto = '#b9603c';
    k.box(muro, 0, 0, 0, w, h, d);
    for (let j = 0; j < (pr ? 60 : 34); j++) { const a = Math.sin(j * 12.9) * 43758.5, u = a - Math.floor(a), b = Math.sin(j * 78.2) * 9631.3, v = b - Math.floor(b), s = j % 2 ? 1 : -1; k.box(['#bda780', '#e6d7b8', '#a99470'][j % 3], (u - 0.5) * (w - 0.3), 0.05 + v * (h - 0.2), s * d / 2, 0.2, 0.09, 0.025); }
    k.finestre(w, d, 0.08, h - 0.06, pr ? 2 : 1, Math.round(w / 0.55), { porta: 1, imposte: '#5d7f4a', bordo: '#efe4cb', w: 0.19 }); k.porta('#7a4526', d / 2); k.falda(muro, 0, h, 0, w, 0.52, d);
    const pend = Math.atan2(0.52, d / 2), lung = Math.hypot(0.52, d / 2) + 0.22; for (const s of [-1, 1]) for (let q = 0; q < 3; q++) k.box(q % 2 ? '#c66f49' : tetto, 0, h + 0.44 - q * 0.17, s * (0.17 + q * (d / 6 + 0.03)), w + 0.26, 0.075, lung / 3 + 0.07, { rx: s * pend });
    k.box('#c4b08a', -w * 0.3, h + 0.2, -0.2, 0.2, 0.62, 0.2);
    if (pr) { k.box('#cbb48d', w / 2 + 0.25, 0, -0.2, 0.85, 2.9, 0.85); k.box(0, w / 2 + 0.25, 2.2, 0.23, 0.24, 0.4, 0.03, { mat: 'luce' }); k.box('#efe4cb', w / 2 + 0.25, 1.45, 0.23, 0.42, 0.42, 0.03); k.sfera('#fff', w / 2 + 0.25, 1.66, 0.25, 0.17, { sz: 0.15 }); k.box('#222', w / 2 + 0.25, 1.66, 0.28, 0.02, 0.12, 0.01); k.dentro(w / 2 + 0.25, 0, -0.2, 0, 1, () => merli(k, 0.95, 0.95, 2.9, '#cbb48d', 0.37)); insegna(k, -0.02, 0.86, d / 2 + 0.05, 0.8); }
    for (const x of [-w * 0.36, w * 0.3]) { k.cil('#c8643c', x, 0, d / 2 + 0.18, 0.09, 0.15); k.sfera('#e0405a', x, 0.22, d / 2 + 0.18, 0.12); }
  },
  venezia(k, i, W, D) {
    const pr = !i, w = W - 0.4, d = D - 0.85, h = pr ? 2.3 : 1.65, r = 3, muro = ['#eea0a8', '#f2c078', '#e48f6a', '#c9d6b4', '#a9c4d8'][i];
    k.box('#efe7d6', 0, 0, 0, w + 0.14, 0.16, d + 0.14); k.box(muro, 0, 0.14, 0, w, h, d); k.finestre(w, d, 0.2, h - 0.1, r, Math.max(3, Math.round(w / 0.5)), { porta: 1, arco: 1, h: h / r * 0.44, w: 0.19, balcone: '#fff8ee' });
    k.dentro(0, 0.14, 0, 0, 1, () => k.porta('#27506b', d / 2)); k.box('#fff8ee', 0, h + 0.1, 0, w + 0.14, 0.1, d + 0.14);
    for (let x = -w / 2 + 0.12; x < w / 2; x += 0.26) for (const s of [-1, 1]) k.cono('#fff8ee', x, h + 0.2, s * (d / 2 + 0.01), 0.07, 0.24, { lati: 6 });
    k.metti(crea.piramide, '#b9573f', 0, h + 0.38, 0, w / 1.5, 0.4, d / 1.55, {});
    for (const x of pr ? [-0.7, 0.7] : [0.35]) { k.box(muro, x, h + 0.3, 0, 0.17, 0.5, 0.17); k.cono('#fff8ee', x, h + 0.76, 0, 0.2, 0.24, { rx: Math.PI, lati: 8 }); }
    if (pr) { for (const x of [-0.46, -0.24, 0.24, 0.46]) k.cil('#fff8ee', x * w, 0.14, d / 2 + 0.3, 0.06, 0.7, { lati: 8 }); k.box('#fff8ee', 0, 0.84, d / 2 + 0.2, w, 0.1, 0.5); insegna(k, 0, 1.0, d / 2 + 0.1, 0.9); }
    for (const x of [-w / 2 - 0.08, w / 2 + 0.08]) { for (let j = 0; j < 6; j++) k.cil(j % 2 ? '#fff' : '#c8332f', x, j * 0.15, d / 2 + 0.35, 0.045, 0.15, { lati: 8 }); k.sfera('#e6b84a', x, 0.94, d / 2 + 0.35, 0.06); }
  },
};
export const insegna = (k, x, y, z, w) => { k.box('#7a1026', x, y, z, w, 0.22, 0.06); k.box('#ffe2a0', x, y + 0.05, z + 0.035, w * 0.84, 0.12, 0.02, { mat: 'lampada' }); };

// ---------- parchi giochi (la struttura che completa l'albergo)
export const PARCHI = {
  parigi(k) { k.cil('#c8332f', 0, 0, 0, 1, 0.14, { lati: 24 }); k.cil('#e6b84a', 0, 0.14, 0, 0.18, 1.15); k.cono('#fff3d6', 0, 1.24, 0, 1.1, 0.55, { lati: 16 }); for (let a = 0; a < 8; a++) { const t = a * 0.785, x = Math.cos(t), z = Math.sin(t); k.sfera(a % 2 ? '#ff6a5a' : '#ffe07a', x * 1.04, 1.25, z * 1.04, 0.07, { mat: 'lampada' }); k.cil('#e6b84a', x * 0.72, 0.14, z * 0.72, 0.02, 1.15, { lati: 6 }); k.dentro(x * 0.72, 0.16 + (a % 2) * 0.16, z * 0.72, -t, 0.75, () => bestia(k, ['#fff', '#8a5a34', '#f0c9d4', '#9fb7d9'][a % 4], { l: 0.42, h: 0.2, g: 0.1, collo: 0.1, testa: 0.08 })); } },
  lapponia(k) { for (const [x, z, s] of [[-0.75, 0, 0.62], [0.6, -0.25, 0.5], [0.45, 0.65, 0.36]]) { k.cupola('#eef8ff', x, 0, z, s); k.cil('#d6ebf7', x, -0.02 + s * 0.38 - 0.1, z + s, s * 0.38, 0.22, { rx: Math.PI / 2 }); k.sfera('#ffd98a', x, s * 0.26, z + s + 0.09, s * 0.24, { sz: 0.4, mat: 'lampada' }); for (let r = 0; r < 2; r++) k.toro('#cfe4f0', x, s * (0.3 + r * 0.32), z, s * (0.96 - r * 0.17), { rx: Math.PI / 2, sp: 0.03 }); } k.dentro(1.1, 0, 0.4, 0, 1, () => { k.sfera('#fff', 0, 0.2, 0, 0.22); k.sfera('#fff', 0, 0.5, 0, 0.16); k.cono('#ff8a2a', 0, 0.44, 0.2, 0.035, 0.2, { rx: Math.PI / 2 }); k.box('#c8332f', 0, 0.34, 0.02, 0.3, 0.07, 0.3); k.cil('#22222b', 0, 0.62, 0, 0.12, 0.16); }); },
  maldive(k) { k.cil('#fff3d6', 0, 0, 0, 1.05, 0.1, { lati: 24 }); k.cil(0, 0, 0.03, 0, 0.92, 0.1, { lati: 24, mat: 'acqua' }); k.cil('#fff', -0.55, 0, -0.5, 0.05, 1.3); k.cil('#fff', -0.25, 0, -0.5, 0.05, 1.3); k.box('#ff8f3a', -0.4, 1.25, -0.5, 0.5, 0.06, 0.4); for (let i = 0; i < 9; i++) { const a = i * 0.42; k.box(i % 2 ? '#ffd23a' : '#ff6f61', -0.4 + Math.sin(a) * 0.45, 1.2 - i * 0.125, -0.3 + i * 0.1, 0.34, 0.05, 0.26, { ry: 0.3 * Math.cos(a), rx: 0.5 }); } ombrellone(k, 0.95, -0.55, '#ff6f61'); k.toro('#ff6fa0', 0.35, 0.16, 0.25, 0.16, { rx: Math.PI / 2, sp: 0.3 }); },
  cina(k) { k.cil(0, 0, 0.01, 0, 0.95, 0.05, { lati: 20, mat: 'acqua' }); k.toro('#b8b0a0', 0, 0.03, 0, 0.98, { rx: Math.PI / 2, sp: 0.07 }); for (let i = 0; i < 7; i++) { const x = -0.9 + i * 0.3, y = 0.28 - ((i - 3) ** 2) * 0.026; k.box('#c5352b', x, y, 0, 0.32, 0.06, 0.4); k.box('#e6b84a', x, y + 0.05, 0.18, 0.04, 0.2, 0.04); k.box('#e6b84a', x, y + 0.05, -0.18, 0.04, 0.2, 0.04); } for (const [x, z] of [[-0.9, -0.8], [0.9, -0.8], [-0.9, 0.8], [0.9, 0.8]]) { k.cil('#8f1f1a', x, 0, z, 0.04, 1, { lati: 8 }); k.box('#8f1f1a', x, 0.98, z, 0.4, 0.05, 0.05); lanterna(k, x - 0.15, 0.82, z); lanterna(k, x + 0.15, 0.82, z); } },
  egitto(k) { k.cil('#7fbf5a', 0, 0, 0, 1.1, 0.04, { lati: 20 }); k.sfera(0, 0, 0.02, 0, 0.62, { sy: 0.08, sz: 0.7, mat: 'acqua' }); palma(k, -0.75, -0.45, 1.1); palma(k, 0.7, -0.6, 0.95); palma(k, 0.95, 0.2, 0.8); },
  sicilia(k) { for (let r = 0; r < 4; r++) for (let a = 0; a <= 8; a++) { const t = Math.PI + (a / 8) * Math.PI, R = 0.6 + r * 0.2; k.box(r % 2 ? '#f0e4c8' : '#e4d3ae', Math.cos(t) * R, 0, Math.sin(t) * R, 0.22, 0.12 + r * 0.13, R * 0.42, { ry: -t }); } k.box('#c8332f', 0, 0, 0.45, 1.3, 0.16, 0.6); k.box('#2f7f9e', 0, 0.16, 0.72, 1.3, 0.95, 0.06); for (const x of [-0.58, 0.58]) k.box('#ffd23a', x, 0.16, 0.4, 0.12, 1, 0.4); k.box('#ffd23a', 0, 1.1, 0.4, 1.3, 0.16, 0.42); for (const [x, c] of [[-0.25, '#8f9fb8'], [0.25, '#d8a23a']]) k.dentro(x, 0.18, 0.4, Math.PI, 1, () => { pupazzo(k, { corpo: c, gonna: true, capelli: '#e6b84a' }); k.cono('#e03a3a', 0, 0.62, 0, 0.06, 0.24); }); },
  massa(k) { const g = '#cfeeff', L = { mat: 'lampada' }; k.cil('#eef8ff', 0, 0, 0, 1.05, 0.06, { lati: 20 }); for (const x of [-0.5, 0.5]) { k.box(g, x, 0.06, -0.3, 0.09, 0.8, 0.09, L); k.box(g, x, 0.06, 0.3, 0.09, 0.8, 0.09, L); } k.falda(g, 0, 0.84, 0, 1.3, 0.42, 0.95, L); k.sfera('#ffe07a', 0, 1.38, 0.3, 0.12, L); for (const [x, z, c, s] of [[-0.25, 0.02, '#a9d8f5', 1], [0.25, 0.02, '#bfe4fa', 1.1]]) { k.cono(c, x, 0.06, z, 0.15 * s, 0.42 * s, L); k.sfera(c, x, 0.52 * s, z, 0.09, L); } k.box('#e6d7a8', 0, 0.06, 0.16, 0.26, 0.1, 0.17); k.sfera('#fff', 0, 0.2, 0.16, 0.06, L); k.dentro(0.9, 0, -0.3, -1.2, 1.1, () => bestia(k, '#9a9aa5', { l: 0.42, h: 0.2, g: 0.11, collo: 0.1, testa: 0.08 })); },
  venezia(k) { k.box('#c99b62', 0, 0.1, -0.5, 2, 0.08, 0.5); for (const x of [-0.95, -0.32, 0.32, 0.95]) for (let j = 0; j < 7; j++) k.cil(j % 2 ? '#fff' : '#2f6fae', x, j * 0.15, -0.2, 0.045, 0.15, { lati: 8 }); for (const x of [-0.62, 0, 0.62]) k.dentro(x, 0.06, 0.35, 0, 0.9, () => gondola(k)); lampione(k, -1.05, -0.6); lampione(k, 1.05, -0.6); },
};
export const gondola = (k, gondoliere = false) => {
  k.estruso('#22222b', [[-0.8, 0.32], [-0.62, 0.1], [-0.3, 0], [0.3, 0], [0.62, 0.1], [0.85, 0.46], [0.78, 0.46], [0.55, 0.2], [0.3, 0.14], [-0.3, 0.14], [-0.6, 0.2], [-0.74, 0.34]], 0.24, 0, 0, 0, { ry: -Math.PI / 2 });
  k.box('#c8102e', 0, 0.13, -0.05, 0.2, 0.06, 0.4); k.box('#e6b84a', 0, 0.15, -0.28, 0.22, 0.2, 0.05); k.box('#e6b84a', 0, 0.4, 0.8, 0.03, 0.14, 0.05);
  if (gondoliere) { k.dentro(0, 0.14, -0.5, 0, 0.95, () => pupazzo(k, { corpo: '#2f6fae', cappello: 'paglia' })); k.cil('#8a6238', 0.22, 0, -0.45, 0.018, 0.9, { rz: -0.35, lati: 6 }); }
};

// ---------- paesaggi: ci sono sempre, anche prima di costruire. p(s, d) = posto lungo la strada
export const PAESAGGI = {
  parigi(k) { // torre
    const f = '#8a6a4f'; for (const a of [-1, 1]) for (const b of [-1, 1]) { k.box(f, a * 0.62, 0, b * 0.62, 0.3, 0.12, 0.3); for (let j = 0; j < 9; j++) { const t = j / 9, r = 0.62 * (1 - t) ** 1.7 + 0.1; k.box(f, a * r, 0.05 + j * 0.46, b * r, 0.17 - t * 0.08, 0.52, 0.17 - t * 0.08, { rz: a * 0.42 * (1 - t) ** 2, rx: -b * 0.42 * (1 - t) ** 2 }); if (j % 2) { k.box('#a5825f', 0, 0.3 + j * 0.46, b * r, r * 2, 0.05, 0.04); k.box('#a5825f', a * r, 0.3 + j * 0.46, 0, 0.04, 0.05, r * 2); } } }
    for (const [y, w] of [[0.95, 1.15], [2.1, 0.66], [3.9, 0.36]]) { k.box('#a5825f', 0, y, 0, w, 0.12, w); for (const a of [-1, 1]) for (const b of [-1, 0, 1]) { k.sfera('#ffe07a', a * w / 2, y + 0.1, b * w / 2, 0.045, { mat: 'lampada', lati: 6 }); k.sfera('#ffe07a', b * w / 2, y + 0.1, a * w / 2, 0.045, { mat: 'lampada', lati: 6 }); } } k.cono(f, 0, 4, 0, 0.12, 0.95, { lati: 8 }); k.sfera('#ffe07a', 0, 4.95, 0, 0.09, { mat: 'lampada' });
  },
  lapponia(k) { for (const [x, z, s] of [[-1.5, 0, 1.5], [-0.6, -0.6, 1.9], [0.4, 0.1, 1.4], [1.3, -0.5, 1.8], [2, 0.3, 1.2]]) pino(k, x, z, s); },
  sicilia(k) { // Etna
    k.metti(crea.tronco, '#6b5a50', 0, 1.15, 0, 2.6, 2.3, 2.6, {}); k.cil('#f6fbff', 0, 1.72, 0, 1.075, 0.59, { su: 0.52, lati: 28 }); k.cil('#ff6a2a', 0, 2.33, 0, 0.36, 0.05, { mat: 'lampada' });
    const cono = (y) => 2.6 * (1 - 0.8 * (y / 2.3));
    for (const [a, n] of [[0.5, 20], [1.45, 24], [2.5, 17], [-2, 16]]) for (let i = 0; i < n; i++) { const y = 2.3 - i * 0.075, g = a + Math.sin(i * 0.55 + a * 3) * 0.1; k.sfera(i % 4 ? '#ff6a1f' : '#ffb03a', Math.cos(g) * cono(y), y, Math.sin(g) * cono(y), 0.1 - i * 0.0022, { sy: 1.3, lati: 8, mat: 'lampada' }); }
  },
  egitto(k) { for (const [x, z, s] of [[0, 0, 2.5], [2, 0.7, 1.6], [-1.75, 0.7, 1.3]]) { k.metti(crea.piramide, '#e4bd78', x, s * 0.42, z, s * 0.78, s * 0.84, s * 0.78, {}); k.metti(crea.piramide, '#fff0c4', x, s * 0.76, z, s * 0.18, s * 0.2, s * 0.18, {}); } },
  cina(k) { for (let i = 0; i < 6; i++) { const x = (i - 2.5) * 0.85, y = Math.sin(i * 1.1) * 0.12 + 0.2, z = Math.sin(i * 0.9) * 0.35; k.box('#b8a88a', x, 0, z, 0.92, 0.55 + y, 0.36); for (let j = 0; j < 3; j++) for (const s of [-1, 1]) k.box('#a3927a', x + (j - 1) * 0.3, 0.55 + y, z + s * 0.14, 0.15, 0.12, 0.07); if (i % 2) { k.box('#a3927a', x, 0, z, 0.6, 1.15 + y, 0.6); k.metti(crea.piramide, '#2f6f5e', x, 1.28 + y, z, 0.6, 0.28, 0.6, {}); } } },
  massa(k) { // porta del borgo con le mura
    const p = '#c9b48c'; k.box(p, -0.95, 0, 0, 0.8, 1.9, 0.8); k.box(p, 0.95, 0, 0, 0.8, 1.9, 0.8); k.box(p, 0, 1.15, 0, 1.2, 0.6, 0.6); k.toro('#a99470', 0, 0.98, 0.24, 0.52, { sp: 0.16 }); for (const x of [-0.95, 0.95]) k.dentro(x, 0, 0, 0, 1, () => merli(k, 0.9, 0.9, 1.9, p, 0.35)); k.box('#c8332f', 0, 1.3, 0.32, 0.36, 0.42, 0.03); for (const s of [-1, 1]) { k.box('#bda780', s * 2.1, 0, 0, 1.6, 1.05, 0.4); k.dentro(s * 2.1, 0, 0, 0, 1, () => merli(k, 1.6, 0.42, 1.05, p, 0.35)); }
  },
  venezia(k) { // campanile
    k.box('#c4664a', 0, 0, 0, 0.85, 3.3, 0.85); for (const x of [-0.24, 0, 0.24]) k.box('#b0573d', x, 0, 0.43, 0.07, 3.2, 0.03); k.box('#fff8ee', 0, 3.3, 0, 1, 0.1, 1); k.box('#fff8ee', 0, 3.4, 0, 0.8, 0.55, 0.8); for (const s of [-1, 1]) for (const x of [-0.2, 0.2]) { k.box(0, x, 3.46, s * 0.4, 0.2, 0.4, 0.03, { mat: 'luce' }); k.box(0, s * 0.4, 3.46, x, 0.03, 0.4, 0.2, { mat: 'luce' }); } k.box('#c4664a', 0, 3.95, 0, 0.9, 0.3, 0.9); k.metti(crea.piramide, '#4f9a83', 0, 4.75, 0, 0.62, 1, 0.62, {}); k.sfera('#e6b84a', 0, 5.3, 0, 0.09);
  },
  maldive(k) { for (const [x, z, s, c] of [[-1.2, 0.2, 1.3, 0.2], [-0.5, -0.4, 1.6, 0.1], [0.6, 0.1, 1.2, 0.25], [1.3, -0.3, 1.5, 0.12]]) palma(k, x, z, s, c); ombrellone(k, 1.2, 0.8, '#ffd23a'); },
};
// Decorazioni sparse: [mondo] = lista di [cosa, s, d, scala, giro]; s è il numero di casella, d la distanza dalla strada
export const D = { pino: (k) => pino(k, 0, 0), palma: (k) => palma(k, 0, 0), albero: (k) => albero(k, 0, 0), limone: (k) => albero(k, 0, 0, 1, '#4f9a45', '#ffe23a'), arancio: (k) => albero(k, 0, 0, 1, '#4f9a45', '#ff8f2a'), ulivo: (k) => albero(k, 0, 0, 0.9, '#8fa57a'), ciliegio: (k) => albero(k, 0, 0, 1, '#f5a9c0'), cipresso: (k) => cipresso(k, 0, 0), lampione: (k) => lampione(k, 0, 0), rose: (k) => fiori(k, 0, 0, '#e8506e', 9), girasoli: (k) => fiori(k, 0, 0, '#ffc928', 9), bambu: (k) => { for (let i = 0; i < 6; i++) { const x = Math.cos(i * 2.4) * 0.2, z = Math.sin(i * 2.4) * 0.2; k.cil('#7fae4f', x, 0, z, 0.03, 1.3 + (i % 3) * 0.25, { lati: 6 }); for (let j = 0; j < 3; j++) k.foglie('#7fb552', x, 0.8 + j * 0.28 + (i % 3) * 0.2, z, 0.16, 12, 0.11); } }, lanterna: (k) => { k.cil('#8f1f1a', 0, 0, 0, 0.035, 0.9, { lati: 6 }); lanterna(k, 0, 0.95, 0); }, ombrellone: (k) => ombrellone(k, 0, 0, '#ff6f61') };
export const SPARSI = {
  parigi: (k, n) => (n % 4 ? fiori(k, 0, 0, ['#e8506e', '#fff', '#b377e6'][n % 3], 4) : (k.sfera('#4f8f4a', 0, 0.1, 0, 0.21, { sy: 0.8 }), k.foglie('#5b9c50', 0, 0.12, 0, 0.21, 40, 0.07))),
  lapponia: (k, n) => (n % 5 ? k.sfera('#ffffff', 0, 0, 0, 0.3, { sy: 0.45 }) : pino(k, 0, 0, 0.5)),
  maldive: (k, n) => (n % 3 ? k.sfera(['#ff9f8a', '#fff'][n % 2], 0, 0.02, 0, 0.08, { sy: 0.5 }) : (k.cono('#ff8f3a', 0, 0, 0, 0.12, 0.05, { lati: 5 }))),
  cina: (k, n) => (n % 4 ? fiori(k, 0, 0, ['#f5a9c0', '#fff', '#ff6a5a'][n % 3], 4) : k.sfera('#9aa39a', 0, 0.06, 0, 0.18, { sy: 0.6 })),
  egitto: (k, n) => (n % 5 === 0 ? k.sfera('#e3bc70', 0, -0.02, 0, 0.42, { sy: 0.24, sz: 0.6 }) : k.sfera('#b98f55', 0, 0.04, 0, 0.12, { sy: 0.7, lati: 6 })),
  sicilia: (k, n) => { if (n % 4) return fiori(k, 0, 0, ['#ffc928', '#ff6a5a', '#fff'][n % 3], 4); for (const [x, y, r] of [[0, 0.14, 0.15], [0.12, 0.34, 0.11], [-0.11, 0.33, 0.1]]) { k.sfera('#5f9e5a', x, y, 0, r, { sy: 1.25, sz: 0.4 }); k.sfera('#e8405a', x, y + r * 1.2, 0, 0.035, { lati: 6 }); } },
  massa: (k, n) => { if (n % 3 === 0) return fiori(k, 0, 0, ['#e8405a', '#ffd23a'][n % 2], 5); for (let i = 0; i < 4; i++) k.cono('#6f9c42', Math.cos(i * 2) * 0.07, 0, Math.sin(i * 2) * 0.07, 0.03, 0.2, { lati: 4, rz: Math.cos(i) * 0.3 }); },
  venezia: (k, n) => { k.box(['#c9bba2', '#d8ccb4', '#bfb096'][n % 3], 0, 0, 0, 0.42, 0.02, 0.28); },
};
export const GIRA = {}; // parti che girano: [asse, altezza, velocità, disegno, z]
export const sparso = (k, id, n) => SPARSI[id](k, n);
// Ogni palazzo riempie la sua piazzola: si disegna sulle misure della pianta, e gli ultimi centimetri li sistema "adatta"
const POSTO = Object.fromEntries(Object.values(TABELLONI).flatMap((t) => Object.entries(t.mondi).map(([id, m]) => [id, m.posto])));
const scatola = (o, alto = 0.9) => { let a = 0.01, b = 0.01; for (const m of o.children) { const p = m.geometry?.attributes.position; if (p) for (let i = 0; i < p.count; i++) if (p.getY(i) < alto) { a = Math.max(a, Math.abs(p.getX(i))); b = Math.max(b, Math.abs(p.getZ(i))); } } return [a * 2, b * 2]; };
function adatta(o, w, d, { pari = false, max = 1.6, come = o } = {}) { const [a, b] = scatola(come); let x = Math.min(max, w / a), z = Math.min(max, d / b); if (pari) x = z = Math.min(x, z); const y = Math.max(0.85, Math.min(1.25, Math.sqrt(x * z))); for (const m of o.children) m.geometry?.scale(x, y, z); return o; }
export const piazzaDi = (id, i) => ((tavola.edizione === 1 && PIAZZE_PRIMA[POSTO[id]]) || PIAZZE[POSTO[id]])[i];
// senzaTetto = solo i muri, per disegnare le facciate dei palazzi di carta
export function edificio(id, i, { senzaTetto = false } = {}) {
  const q = piazzaDi(id, i), p = pianta(q), W = p.w * PASSO, D = p.d * PASSO;
  if (q.t === 'b') return crea((k) => ANGOLO[id](k, p.cubito * PASSO, p.ala * PASSO, p.largo * PASSO), senzaTetto);
  const f = (k) => EDIFICI[id](k, i, W, D), o = crea(f, senzaTetto);
  return adatta(o, W - 0.14, D - 0.14, { come: senzaTetto ? crea(f) : o });
}
// Palazzi con due ali ad angolo. c = mezzo spessore all'angolo, l = lunghezza dell'ala, h = larghezza dell'ala
export const ANGOLO = {};
// giro delle due ali, con la x lungo l'ala
export const DIREZIONE_ALA = [(-19 * Math.PI) / 180, (199 * Math.PI) / 180];
export const ali = (k, c, l, f) => DIREZIONE_ALA.forEach((a, n) => k.dentro(Math.cos(a) * (l / 2 + c * 0.3256), 0, -Math.sin(a) * (l / 2 + c * 0.3256), a, 1, () => f(n)));
export const parco = (id) => adatta(crea((k) => PARCHI[id](k)), PW * PASSO - 0.3, PH * PASSO - 0.1, { pari: true, max: 1.2 });
export const paesaggio = (id) => crea((k) => PAESAGGI[id](k));
export const decoro = (k, nome) => D[nome](k);
export const omino = (o) => crea((k) => pupazzo(k, o));

export const banca = () => adatta(crea((k) => { k.box('#d8cdb8', 0, 0, 0, 3.4, 0.16, 2); k.box('#efe5d0', 0, 0.16, -0.15, 2.9, 1.3, 1.4); for (let i = 0; i < 6; i++) k.cil('#fff', -1.25 + i * 0.5, 0.16, 0.72, 0.09, 1.2); k.box('#fff', 0, 1.36, 0.1, 3.1, 0.16, 1.7); k.falda('#d8b25a', 0, 1.52, 0.1, 1.7, 0.55, 3.1, { ry: Math.PI / 2 }); k.dentro(0, 0.16, 0, 0, 1, () => k.porta('#7a1026', 0.56, 0.5, 0.75)); k.sfera('#ffd23a', 0, 1.74, 0.98, 0.17, { sz: 0.3, mat: 'lampada' }); k.finestre(2.9, 1.4, 0.4, 0.7, 1, 5, { porta: 1, z: -0.15 }); }), BANCA.w * PASSO - 0.14, BANCA.h * PASSO - 0.14);
export const comune = () => adatta(crea((k) => { k.box('#d8cdb8', 0, 0, 0, 3.2, 0.16, 1.9); k.box('#e7b98c', 0, 0.16, 0, 2.8, 1.5, 1.5); k.finestre(2.8, 1.5, 0.22, 1.4, 2, 5, { porta: 1, balcone: '#fff' }); k.dentro(0, 0.16, 0, 0, 1, () => k.porta('#2f5d3a', 0.75, 0.5, 0.7)); k.metti(crea.piramide, '#b9573f', 0, 1.9, 0, 2.05, 0.5, 1.15, {}); k.box('#e7b98c', 0, 1.6, 0.3, 0.75, 1.5, 0.75); k.sfera('#fffbe8', 0, 2.55, 0.68, 0.25, { sz: 0.15, mat: 'lampada' }); k.box('#222', 0, 2.55, 0.72, 0.03, 0.17, 0.02); k.box('#222', 0.06, 2.53, 0.72, 0.13, 0.03, 0.02); k.metti(crea.piramide, '#4f9a83', 0, 3.4, 0.3, 0.62, 0.65, 0.62, {}); for (const [x, c] of [[-0.12, '#2f9e4f'], [0, '#fff'], [0.12, '#d8332f']]) k.box(c, x, 1.05, 0.85, 0.12, 0.34, 0.02); }), COMUNE.w * PASSO - 0.14, COMUNE.h * PASSO - 0.14);

// Ingresso: tappeto rosso, tendalino del colore del padrone
export const ingresso = (colore) => crea((k) => { k.box('#e6c25a', 0, 0, 0.05, 1.3, 0.09, 1); k.box('#f2d67a', 0, 0.09, -0.05, 1.1, 0.09, 0.75); k.box('#c8102e', 0, 0.01, 0.2, 0.5, 0.185, 1.2); for (const x of [-0.5, 0.5]) { k.cil('#e6b84a', x, 0.1, 0.38, 0.03, 0.95, { lati: 8 }); k.cil('#e6b84a', x, 0.1, -0.3, 0.03, 1.1, { lati: 8 }); } for (let i = 0; i < 5; i++) k.box(i % 2 ? '#fff' : colore, -0.48 + i * 0.24, 1.08, 0.05, 0.24, 0.05, 1, { rx: 0.2 }); k.box(colore, 0, 0.88, 0.54, 1.2, 0.12, 0.03); k.sfera('#ffe2a0', -0.5, 1.1, 0.4, 0.06, { mat: 'lampada' }); k.sfera('#ffe2a0', 0.5, 1.1, 0.4, 0.06, { mat: 'lampada' }); });
export const bandiera = (colore) => crea((k) => { k.cil('#fff', 0, 0, 0, 0.05, 2, { lati: 8 }); k.box(colore, 0.42, 1.35, 0, 0.8, 0.55, 0.04); k.sfera('#e6b84a', 0, 2.05, 0, 0.09); k.box('#c99b62', -0.55, 0, 0.35, 0.07, 0.55, 0.07); k.box('#c99b62', 0.1, 0, 0.35, 0.07, 0.55, 0.07); k.box('#ffd23a', -0.22, 0.35, 0.38, 0.85, 0.3, 0.05); });

// Automobile sportiva scoperta, forma nostra e senza marchi. Muso verso +z
export const automobile = (colore) => crea((k) => { k.tipi = { [colore]: 12, '#bfe0f2': 12, '#d9dde2': 11 };
  const R = { ry: -Math.PI / 2 };
  k.estruso(colore, [[-0.86, 0.16], [-0.88, 0.42], [-0.62, 0.48], [-0.2, 0.44], [0.12, 0.42], [0.5, 0.34], [0.84, 0.22], [0.9, 0.14], [0.86, 0.1], [-0.8, 0.1]], 0.62, 0, 0, 0, { ...R, sm: 0.06 });
  for (const [x, z] of [[-0.36, 0.52], [0.36, 0.52], [-0.38, -0.52], [0.38, -0.52]]) { k.sfera(colore, x * 0.88, 0.26, z, 0.21, { sx: 0.45, sy: 0.95 }); k.cil('#17171c', x, 0.17 - 0.07, z, 0.17, 0.14, { rz: Math.PI / 2 }); k.cil('#d9dde2', x * 1.06, 0.17 - 0.06, z, 0.095, 0.12, { rz: Math.PI / 2, lati: 5 }); }
  k.box('#2a2a33', 0, 0.42, -0.06, 0.5, 0.05, 0.5); k.box('#bfe0f2', 0, 0.42, 0.24, 0.56, 0.17, 0.03, { rx: -0.7 });
  for (const x of [-0.16, 0.16]) k.sfera(colore, x, 0.5, -0.34, 0.09, { sz: 2.2 });
  k.box('#22222b', -0.27, 0.46, -0.8, 0.03, 0.16, 0.06); k.box('#22222b', 0.27, 0.46, -0.8, 0.03, 0.16, 0.06); k.box(colore, 0, 0.61, -0.82, 0.8, 0.035, 0.18);
  for (const x of [-0.24, 0.24]) { k.box('#fff6d0', x, 0.24, 0.8, 0.15, 0.05, 0.12, { rx: 0.4, mat: 'lampada' }); k.cil('#ff3b28', x, 0.3, -0.95, 0.055, 0.03, { rx: Math.PI / 2, mat: 'lampada' }); k.cil('#c9ced6', x * 0.5, 0.12, -0.95, 0.035, 0.08, { rx: Math.PI / 2 }); }
  k.box('#17171c', 0, 0.12, 0.9, 0.44, 0.07, 0.05);
  k.dentro(0, 0.24, -0.08, 0, 0.8, () => pupazzo(k, { corpo: colore, cappello: 'casco' }));
});
