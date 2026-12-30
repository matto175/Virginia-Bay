// La scena 3D: isola, strada, mondi, animazioni e telecamera. Non conosce le regole.
import * as THREE from 'three';
import { MONDI, CASELLE, N, LINEA_BANCA, LINEA_COMUNE, TABELLONI, tavola, chiSta } from './dati.js';
import { crea, MAT } from './kit.js';
import * as M from './modelli.js';
import { mongolfiera, canoa } from './modelli2.js';
import './modelli3.js';
import { PASSO, CENTRO, STRADA, COSTA, FUORI, DENTRO, FIUME, FONTANA, CANALE, LAGUNA, DECORI, RONDA } from './tavola.js';
import { PIAZZE, PAESI, BANCA, COMUNE, PW, PH, piazzaParco, poligono, distanza, pianta } from './piante.js';
import { vesti, acquaViva, mareVivo, materialeErba, ORA, T as TIPO } from './materie.js';
import { Branco, stormo, animale } from './animali.js';
import { Visita } from './visita.js';
import { ICONE, TINTE } from './icone.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const lerp = THREE.MathUtils.lerp, stringi = THREE.MathUtils.clamp;
const dolce = (t) => t * t * (3 - 2 * t);
const rimbalzo = (t) => { const c = 1.9; return 1 + (c + 1) * (t - 1) ** 3 + c * (t - 1) ** 2; };
const LARGA = 1.2, MARCIAPIEDE = 0.36; // mezza strada, marciapiede

const TERRA = { parigi: 'erba', lapponia: 'suoloNeve', maldive: 'sabbia', cina: 'erba', egitto: 'sabbia', sicilia: 'erba', massa: 'erba', venezia: 'lastre', genova: 'lastre', grecia: 'lastre', hawaii: 'sabbia', marrakech: 'sabbia', giappone: 'erba', londra: 'erba', fiabe: 'erba', rovaniemi: 'suoloNeve', newyork: 'lastre', finlandia: 'suoloNeve', sicilia2: 'erba', cina2: 'erba', australia: 'sabbia', ancona: 'erba', venezia2: 'lastre', maldive2: 'sabbia' };
const SUOLO = { parigi: '#9dbd68', lapponia: '#f0f6fb', maldive: '#f3ddab', cina: '#8fb95f', egitto: '#e3ba70', sicilia: '#b3b95a', massa: '#7fae4f', venezia: '#d3c5ab', genova: '#d9c4b2', grecia: '#efe6d6', hawaii: '#f2dca8', marrakech: '#dfa275', giappone: '#9cc46e', londra: '#74ad55', fiabe: '#a5d68e', rovaniemi: '#f0f6fb', newyork: '#c6cad2', finlandia: '#f0f6fb', sicilia2: '#b3b95a', cina2: '#8fb95f', australia: '#d98a55', ancona: '#9dbd62', venezia2: '#d3c5ab', maldive2: '#f3ddab' };
// ciuffi d'erba: quanti e di che colore
const ERBA = { parigi: [4200, ['#7fae4a', '#94c05a']], cina: [3000, ['#74a845', '#8fbf58']], massa: [3400, ['#69a03e', '#86b650']], sicilia: [2600, ['#a3a848', '#c4b85a', '#7f9e42']], maldive: [240, ['#8fae5a']], egitto: [300, ['#a59a4a', '#b8a75c']], giappone: [3000, ['#7db04e', '#98c862']], londra: [3600, ['#5c9a3e', '#77b24e']], fiabe: [2800, ['#8fd07a', '#a8dc8c', '#c0a8e6']], hawaii: [700, ['#5fae4e', '#7fc45a']], marrakech: [200, ['#a59a4a']], grecia: [260, ['#a8ae6a']], sicilia2: [2200, ['#a3a848', '#c4b85a', '#7f9e42']], cina2: [3000, ['#74a845', '#8fbf58']], ancona: [2800, ['#7fa84a', '#a3b552']], australia: [420, ['#c9a24a', '#a59a4a']], maldive2: [300, ['#8fae5a']] };
const LARGO = { sicilia: 2, hawaii: 2, giappone: 1.55, fiabe: 1.9, sicilia2: 2 }; // ingombro del paesaggio
const TEMA = { mondi: { cielo: '#a9e2f2', strada: '#3a3d45', bordo: '#ece4d2', vele: ['#ff6f61', '#ffd23a', '#7a5cd6', '#ff8f3a'] }, bay: { cielo: '#cfd8fb', strada: '#4a4560', bordo: '#f1e4f2', vele: ['#a886d9', '#ffd23a', '#ff8fc0', '#59a8f0'] }, mondi3: { cielo: '#b4e4fa', strada: '#38424c', bordo: '#e6efe9', vele: ['#4fb4ee', '#1fbfa6', '#ffd23a', '#9a5be0'] } };
const VULCANO = { mondi: 'sicilia', bay: 'venezia', mondi3: 'maldive' }; // chi ha il vulcano che fuma
const piazze = (id) => MONDI[id].edifici.map((_, i) => M.piazzaDi(id, i)); // una piazzola per edificio, dalla pianta
const parcoDi = (id) => piazzaParco(MONDI[id].posto), paese = (id) => MONDI[id].paese || PAESI[MONDI[id].posto];

function tela(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; f(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

export class Scena {
  constructor(canvas, { ombre = true } = {}) {
    this.r = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.r.setPixelRatio(Math.min(devicePixelRatio || 1, 1.75)); this.r.toneMapping = THREE.NeutralToneMapping; this.r.toneMappingExposure = 0.92;
    this.r.shadowMap.enabled = ombre; this.r.shadowMap.type = THREE.PCFSoftShadowMap; this.r.shadowMap.autoUpdate = false;
    this.s = new THREE.Scene(); this.sopra = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(36, 1, 1, 400);
    this.luci(); this.monta(); this.comandi(canvas);
    this.misura(); addEventListener('resize', () => this.misura());
    this.ombra(); this.orologio = performance.now();
    this.quadro = 0; this.r.setAnimationLoop((t) => { this.sorveglia(t - this.orologio); if (++this.quadro % (this.alta ? 2 : 12) === 0) this.ombra(); return this.passo(Math.max(0, Math.min(0.05, (t - this.orologio) / 1000 || 0)), (this.orologio = t)); });
  }

  // costruisce il tabellone scelto, al posto di quello che c'era
  monta() {
    if (this.vive) { for (const q of [this.s, this.sopra]) { q.traverse((o) => { o.geometry?.dispose(); if (o.isInstancedMesh) o.dispose(); if (o.material?.map) o.material.map.dispose(); }); q.remove(...q.children.filter((o) => !o.isLight)); } for (const c of [...'VPIRF', 'alone'].map((q) => (q.length > 1 ? q : 'ic' + q))) this[c] = null; }
    this.tema = TEMA[tavola.nome]; this.ronda = RONDA[tavola.nome]; this.segui = this.ospite = this.visita = null; this.fuoco = false; this.turno = 0; this.guidaYaw = 0;
    this.anim = new Set(); this.vive = []; this.ora = 0; this.notte = 0; this.velocita = 1; this.pezzi = {}; this.ingressi = {}; this.auto = []; this.evidenti = [];
    this.S = tavola.gira ? -1 : 1; this.base = tavola.gira ? Math.PI : 0; this.sole.position.set(-20 * this.S, 34, 20 * this.S); // il terzo tabellone si guarda dal lato opposto
    this.vista = { a: 0, e: 0.86, d: 47, x: 0, y: 0, z: 0.6 * this.S }; this.meta = { ...this.vista }; this.giro = { a: 0, e: 0, z: 1 };
    this.percorso(); this.mare(); this.isola(); this.strada(); this.mondi(); this.prato(); this.branco = new Branco(this); this.branco.lista.forEach((a) => { for (let k = 0; k < 60 && !(this.libero(a.casa) && this.dentroMondo(a.casa, a.id)) && a.raggio && !a.nota; k++) { const g = k * 2.4, r = 0.16 * Math.sqrt(k) * 2; const p = a.m.position.clone(); p.x += Math.cos(g) * r; p.z += Math.sin(g) * r; if (this.libero(p) && this.dentroMondo(p, a.id)) { a.casa.copy(p); a.m.position.x = p.x; a.m.position.z = p.z; } } }); this.vive.push((t) => { ORA.value = t; this.branco.muovi(t); }, stormo(this)); this.passanti(); this.cielo();
    if (this.alta !== undefined) this.prati.forEach((m) => (m.count = Math.round(m.userData.tutti * (this.alta ? 1 : 0.45))));
    this.ombra();
  }
  // ---------- geometria del percorso
  percorso() {
    this.curva = new THREE.CatmullRomCurve3(STRADA.map((p) => this.luogo(p)), true, 'centripetal'); this.curva.arcLengthDivisions = 1200; this.curva.getLengths();
    this.traccia = Array.from({ length: N * 12 }, (_, i) => this.punto(i / 12));
  }
  luogo([x, y], alto = 0) { return V((x - CENTRO[0]) * PASSO, alto, (y - CENTRO[1]) * PASSO); }
  vicino(p) { let m = 1e9, k = 0; this.traccia.forEach((q, i) => { const d = (q.x - p.x) ** 2 + (q.z - p.z) ** 2; if (d < m) { m = d; k = i; } }); return { d: Math.sqrt(m), s: k / 12, q: this.traccia[k] }; }
  // mette un oggetto sulla mappa con la facciata verso la strada più vicina
  posaIn(o, l, alto = 0.14) { const p = this.luogo(l), { q } = this.vicino(p); o.position.set(p.x, alto, p.z); o.rotation.y = Math.atan2(q.x - p.x, q.z - p.z); return o; }
  // mette un palazzo sulla sua piazzola
  suPiazza(o, q, alto = 0.17) { const p = pianta(q), c = this.luogo([p.x, p.y]); o.position.set(c.x, alto, c.z); o.rotation.y = p.g; return o; }
  // un punto davanti alla porta: x di lato, z in avanti a partire dalla facciata
  davanti(piazza, x, z) { const c = pianta(piazza), p = this.luogo([c.x, c.y]), a = c.g; z += (c.d * PASSO) / 2; return V(p.x + Math.cos(a) * x + Math.sin(a) * z, 0, p.z - Math.sin(a) * x + Math.cos(a) * z); }
  // punto a "s" caselle dalla linea della banca, a distanza d dal centro della strada (positiva = fuori)
  punto(s, d = 0) { const u = (((s / N) % 1) + 1) % 1, p = this.curva.getPointAt(u), t = this.curva.getTangentAt(u); return V(p.x + t.z * d, 0, p.z - t.x * d); }
  rotta(s) { const t = this.curva.getTangentAt((((s / N) % 1) + 1) % 1); return Math.atan2(t.x, t.z); }
  posa(o, s, d, alto = 0.14) { const p = this.punto(s, d); o.position.set(p.x, alto, p.z); o.rotation.y = this.rotta(s) + (d > 0 ? -Math.PI / 2 : Math.PI / 2); return o; }
  casella(c) { return this.punto(c + 0.5); }

  // piazzola: la stessa forma e lo stesso numero del cartellone; quella del parco giochi ha la stella
  piazzola(q, colore, n = 0) {
    const p = pianta(q), c = q.t === 'b' ? [p.x, p.y] : [q.x, q.y], l = poligono(q).map(([x, y]) => [x - c[0], y - c[1]]), R = 2.4, L = Math.ceil(Math.max(...l.flat().map(Math.abs)) + 6), chiara = parseInt(colore.slice(1, 3), 16) * 0.3 + parseInt(colore.slice(3, 5), 16) * 0.59 + parseInt(colore.slice(5, 7), 16) * 0.11 > 150;
    const t = tela(Math.round(L * 2 * R), Math.round(L * 2 * R), (g) => { g.scale(R, R); g.translate(L, L); const via = () => { g.beginPath(); l.forEach(([x, y]) => g.lineTo(x, y)); g.closePath(); }; g.lineJoin = 'round'; via(); g.strokeStyle = '#fff'; g.lineWidth = 9; if (n) g.stroke(); g.fillStyle = '#fffaf0'; g.globalAlpha = n ? 1 : 0.7; g.fill(); g.globalAlpha = 0.24; g.fillStyle = colore; g.fill(); g.globalAlpha = 1; g.strokeStyle = colore; g.lineWidth = n ? 5 : 4; if (!n) g.setLineDash([11, 7]); g.stroke();
      if (q.a) g.rotate((q.a * Math.PI) / 180); g.fillStyle = colore; if (n) { g.beginPath(); g.arc(0, 0, 25, 0, 7); g.fill(); g.fillStyle = chiara ? '#17324a' : '#fff'; g.font = '900 34px Nunito, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.rotate((-(q.a || 0) * Math.PI) / 180 + this.base); g.fillText(n, 0, 2); } else { g.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 11 : 25, a = j * 0.6283 - 1.571; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.fill(); } });
    const m = new THREE.Mesh(new THREE.PlaneGeometry(L * 2 * PASSO, L * 2 * PASSO).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: t, transparent: true, roughness: 0.85, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 })); m.position.copy(this.luogo(c, 0.165)); m.receiveShadow = true; m.userData.vetro = true; return m;
  }

  luci() {
    this.sole = new THREE.DirectionalLight(0xfff1d6, 3); this.sole.position.set(-20, 34, 20); this.sole.castShadow = true;
    const c = this.sole.shadow.camera; c.left = c.bottom = -30; c.right = c.top = 30; c.near = 5; c.far = 90; this.sole.shadow.mapSize.set(2048, 2048); this.sole.shadow.bias = -0.0006; this.sole.shadow.normalBias = 0.03;
    this.diffusa = new THREE.HemisphereLight(0xcfeaff, 0xd9c79a, 1.25); this.s.add(this.sole, this.diffusa);
    this.s.fog = new THREE.Fog(0x9fdcf0, 60, 130);
    const amb = new THREE.Scene(); amb.add(new THREE.Mesh(new THREE.SphereGeometry(10, 16, 12), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: tela(8, 64, (g, w, h) => { const q = g.createLinearGradient(0, 0, 0, h); q.addColorStop(0, '#7fc4ee'); q.addColorStop(0.48, '#ffffff'); q.addColorStop(0.55, '#7fb9a8'); q.addColorStop(1, '#5a6a50'); g.fillStyle = q; g.fillRect(0, 0, w, h); }) })));
    const pm = new THREE.PMREMGenerator(this.r); this.s.environment = pm.fromScene(amb).texture; this.s.environmentIntensity = 0.4;
  }
  mare() {
    // mappa della vicinanza alla riva: bianco sull'isola, sfuma verso il largo
    const L = 90, riva = tela(1024, 1024, (c, w) => { const q = w / L; c.fillStyle = '#000'; c.fillRect(0, 0, w, w); c.lineJoin = 'round'; const via = () => { c.beginPath(); this.costa().forEach((p) => c.lineTo(w / 2 + p.x * q, w / 2 + p.z * q)); c.closePath(); }; const n = 60; for (let i = 0; i < n; i++) { const t = i / (n - 1), v = Math.round(255 * t); c.strokeStyle = c.fillStyle = `rgb(${v},${v},${v})`; c.lineWidth = 2 * (1 - t) ** 1.4 * 11 * q + 1; via(); c.stroke(); } c.fillStyle = '#fff'; via(); c.fill(); }); riva.colorSpace = THREE.NoColorSpace;
    this.acqua = new THREE.Mesh(new THREE.CircleGeometry(150, 64).rotateX(-Math.PI / 2), mareVivo(riva, L)); this.acqua.position.y = -0.55; this.acqua.receiveShadow = true; this.s.add(this.acqua);
  }
  // la costa, rientrata di d
  costa(d = 0) { this.orlo ||= (() => { const c = new THREE.CatmullRomCurve3(COSTA.map((p) => this.luogo(p)), true); return Array.from({ length: 260 }, (_, i) => { const p = c.getPointAt(i / 260), t = c.getTangentAt(i / 260), k = 1 + 0.004 * Math.sin(i * 0.7); return [p.multiplyScalar(k), V(-t.z, 0, t.x)]; }); })(); return this.orlo.map(([p, n]) => p.clone().addScaledVector(n, d)); }
  trattoCosta(da, a, d) { const l = this.costa(d), k = [da, a].map((q) => { const p = this.luogo(q); let m = 1e9, i = 0; l.forEach((o, j) => { const e = o.distanceTo(p); if (e < m) { m = e; i = j; } }); return i; }), r = []; for (let i = k[0]; ; i = (i + 1) % l.length) { r.push(l[i]); if (i === k[1]) break; } return r; }
  nastro(punti, largo, n = 60) { const c = new THREE.CatmullRomCurve3(punti.map((p) => this.luogo(p))), a = [], b = []; for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n), t = c.getTangentAt(i / n), w = largo * (0.5 + 0.06 * Math.sin(i * 0.9)); a.push(V(p.x + t.z * w, 0, p.z - t.x * w)); b.push(V(p.x - t.z * w, 0, p.z + t.x * w)); } return [...a, ...b.reverse()]; }
  forma(punti, alto, colore, y = 0, smusso = 0, tipo = 'marciapiede') {
    const s = new THREE.Shape(punti.map((p) => new THREE.Vector2(p.x, -p.z)));
    const g = new THREE.ExtrudeGeometry(s, { depth: alto, bevelEnabled: smusso > 0, bevelSize: smusso, bevelThickness: smusso, bevelSegments: 2, curveSegments: 1 }).rotateX(-Math.PI / 2);
    const m = new THREE.Mesh(g, vesti(new THREE.MeshStandardMaterial({ color: colore }), TIPO[tipo])); m.position.y = y; m.receiveShadow = true; return m;
  }
  arco(da, a, d, passo = 0.25) { const l = []; for (let s = da; s < a - 1e-6; s += passo) l.push(this.punto(s, d)); l.push(this.punto(a, d)); return l; }
  isola() {
    this.s.add(this.forma(this.costa(0.1), 0.35, '#f2dca6', -0.55, 0.2, 'sabbia'), this.forma(this.costa(0.75), 0.12, '#c9a877', -0.22, 0.08, 'sabbia'));
  }
  strada() {
    const anello = (d0, d1, y, mat, da = 0, a = N) => { const P = [], I = [], n = Math.max(2, Math.round((a - da) * 8)); for (let i = 0; i <= n; i++) { const s = da + ((a - da) * i) / n; for (const d of [d0, d1]) { const p = this.punto(s, d); P.push(p.x, y, p.z); } if (i < n) { const k = i * 2; I.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setIndex(I); g.computeVertexNormals(); const m = new THREE.Mesh(g, mat); m.receiveShadow = true; m.material.side = THREE.DoubleSide; this.s.add(m); return m; };
    const mat = (c, t = 'asfalto') => vesti(new THREE.MeshStandardMaterial({ color: c }), TIPO[t]);
    const chiaro = mat(this.tema.bordo, 'marciapiede'), grigio = mat('#8b8f9b', 'marciapiede');
    for (const lato of [-1, 1]) { const m = [lato * LARGA, lato * (LARGA + MARCIAPIEDE)].sort((a, b) => a - b); anello(...m, 0.2, chiaro); for (const [da, a] of lato > 0 ? [[30, 33], [6, 9]] : [[0, 1], [7, 8], [25, 28]]) anello(...m, 0.205, grigio, da, a); }
    anello(-LARGA, LARGA, 0.17, mat(this.tema.strada)); const riga = mat('#ffffff');
    for (let i = 0; i < N; i++) if (i !== LINEA_BANCA && i !== LINEA_COMUNE) anello(-LARGA, LARGA, 0.178, riga, i - 0.013, i + 0.013);
    anello(-LARGA - 0.4, LARGA + 0.4, 0.215, mat('#d42a35'), LINEA_BANCA - 0.1, LINEA_BANCA + 0.1); anello(-LARGA - 0.4, LARGA + 0.4, 0.215, mat('#ffc928'), LINEA_COMUNE - 0.1, LINEA_COMUNE + 0.1);
    const scritta = (t, s, colore) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 0.54).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ transparent: true, map: tela(256, 66, (c) => { c.fillStyle = colore; c.font = '800 46px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(t, 128, 36); }) })); const p = this.punto(s); m.position.set(p.x, 0.225, p.z); m.rotation.y = this.rotta(s) + (s === LINEA_COMUNE ? Math.PI : 0) + this.base; return m; };
    // le scritte seguono la linea, leggibili dal lato di chi guarda
    this.s.add(scritta('+ 2000', LINEA_BANCA, '#fff'), scritta('COMUNE', LINEA_COMUNE, '#5a3a00'));
    this.dischi = CASELLE.map((c, i) => {
      const m = new THREE.Mesh(new THREE.CircleGeometry(0.95, 36).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ roughness: 0.7, map: this['ic' + c.tipo] ||= tela(256, 256, (g, w) => { g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 128, 0, 7); g.fill(); g.fillStyle = TINTE[c.tipo]; g.beginPath(); g.arc(128, 128, 114, 0, 7); g.fill(); g.translate(128, 128); g.scale(6.6, 6.6); g.translate(-12, -12); g.fillStyle = '#fff'; g.fill(new Path2D(ICONE[c.tipo]), 'evenodd'); }) }));
      const p = this.casella(i); m.position.set(p.x, 0.19, p.z); m.rotation.y = this.base; m.receiveShadow = true; m.userData.casella = i; this.s.add(m); return m;
    });
  }

  mondi() {
    this.confini = {}; this.ponti = []; this.ostacoli = [{ x: 0, z: 0.3, r: 2 }]; this.luci2 = []; this.terre = {}; this.piazzole = {}; this.etichette = {};
    const F = this.luogo(FONTANA); this.ostacoli = [{ x: F.x, z: F.z, r: 2 }]; this.aree = null; const zone = {}, presi = [];
    for (const [id, da, a, c0, c1] of FUORI) zone[chiSta(id) || id] = [...this.arco(da, a, 0), ...this.trattoCosta(c0, c1, 0.95).reverse()];
    for (const [id, tratti, chiusure] of DENTRO) zone[chiSta(id)] = tratti.flatMap(([da, a], i) => [...this.arco(da, a, 0), ...chiusure[i].map((p) => this.luogo(p))]);
    this.vasche = { [chiSta('venezia')]: this.nastro(CANALE, 1.5), ...(tavola.nome === 'mondi3' ? {} : { [chiSta('maldive')]: LAGUNA.map((p) => this.luogo(p)) }) }; const acque = this.nastro(FIUME, 1.75); for (const q of ['cina', 'massa', 'lapponia', 'parigi']) this.vasche[chiSta(q)] = acque;
    for (const id of ['garage', 'banca']) this.s.add(this.forma(zone[id], 0.13, id === 'garage' ? '#c3c6cc' : '#d9cba6', 0, 0, 'lastre'));
    const corte = this.arco(24.9, 27.4, -LARGA); this.s.add(this.forma(corte, 0.02, '#cfd3da', 0.125, 0, 'lastre')); this.corte = corte;
    for (const id in MONDI) {
      const bordo = zone[id], t = this.forma(bordo, 0.13, SUOLO[id], 0, 0, TERRA[id]); this.confini[id] = bordo; t.userData.mondo = id; this.terre[id] = t; this.s.add(t);
      const giu = new THREE.Group();
      this.piazzole[id] = piazze(id).map((q, i) => this.piazzola(q, MONDI[id].colore, i + 1)); this.s.add(this.piazzola(parcoDi(id), MONDI[id].colore));
      this.s.add(...this.piazzole[id]);
      const pa = M.paesaggio(id), gr = paese(id)[2] || 1, cePaese = gr > 0.01; pa.position.copy(this.luogo(paese(id), 0.13)); pa.scale.setScalar(gr); pa.rotation.y = this.base; if (cePaese) { this.gira(pa, id + '_paese'); giu.add(pa); }
      for (const [nome, x0, y0, sc] of DECORI[id]) { const basso = /rose|girasoli|lavanda|lecca|basilico|idrante/.test(nome), posto = this.spazio(x0, y0, id, basso ? 14 : 24, presi); if (!posto) continue; const [x, y] = posto; if (!basso) presi.push(posto); const o = crea((k) => M.decoro(k, nome)); this.posaIn(o, [x, y]); o.scale.setScalar(sc); giu.add(o); if (!/rose|girasoli|lavanda|lecca/.test(nome)) this.ostacoli.push({ x: o.position.x, z: o.position.z, r: 0.3 }); if (/lampione|lanterna|lanternina/.test(nome)) this.chiarore(o.position, 1.5, nome.startsWith('lantern') ? '#ff7a4a' : '#ffc873'); }
      piazze(id).forEach((q, i) => { const p = pianta(q); this.chiarore(this.luogo([p.x, p.y]), q.t === 'b' ? 5 : Math.max(p.w, p.d) * PASSO * 0.9, '#ffb765', id, i); }); if (cePaese) { const p = this.luogo(paese(id)); this.ostacoli.push({ x: p.x, z: p.z, r: (LARGO[id] || 1.5) * (LARGO[id] && gr < 1 ? gr * 1.2 : gr) }); } if (cePaese && ['cina', 'cina2', 'massa', 'londra'].includes(id)) for (const k of [-1.8, 1.8]) this.ostacoli.push({ x: pa.position.x + k * gr, z: pa.position.z, r: gr });
      this.s.add(giu, this.sparsi(id));
    }
    // acqua di Venezia e laguna delle Maldive
    const acqua = (l, c, k, f, alta = 0.68) => { const m = this.forma(l, alta, c, 0.145 - alta); m.material = acquaViva(new THREE.MeshStandardMaterial({ color: c, roughness: 0.08 }), k, f); this.s.add(m); };
    acqua(this.nastro(FIUME, 1.35), '#2a9fa8', 3, 0.12); acqua(this.nastro(CANALE, 1.1), '#1f8f94', 3, 0.12); if (tavola.nome !== 'mondi3') acqua(LAGUNA.map((p) => this.luogo(p)), '#36c3b8', 2.4, 0.12, 0.02);
    const rio = new THREE.CatmullRomCurve3(CANALE.map((p) => this.luogo(p)));
    for (const u of [0.2, 0.62]) { const p = rio.getPointAt(u), t = rio.getTangentAt(u), o = crea((k) => { for (let i = 0; i < 7; i++) k.box(tavola.nome !== 'mondi' ? '#b8854e' : '#fff4e4', 0, 0.32 - (i - 3) ** 2 * 0.03, (i - 3) * 0.24, 0.8, 0.09, 0.26); for (const x of [-0.38, 0.38]) for (let i = 0; i < 7; i++) k.box(tavola.nome !== 'mondi' ? '#8a5a34' : '#e6d3bd', x, 0.38 - (i - 3) ** 2 * 0.03, (i - 3) * 0.24, 0.06, 0.24, 0.25); }); o.position.set(p.x, 0.14, p.z); o.rotation.y = Math.atan2(t.x, t.z) + Math.PI / 2; this.s.add(o); this.ponti.push(o); }
    const legno = tavola.nome !== 'mondi', gon = crea((k) => (legno ? canoa(k) : M.gondola(k, true))); this.s.add(gon); this.vive.push((t) => { const u = 0.24 + 0.16 * (1 - Math.cos(t * 0.15)), p = rio.getPointAt(u), v = rio.getTangentAt(u); gon.position.set(p.x, 0.14 + Math.sin(t * 2) * 0.02, p.z); gon.rotation.y = Math.atan2(v.x, v.z) + (Math.sin(t * 0.15) > 0 ? 0 : Math.PI); });
    if (tavola.nome === 'mondi3') { // a Venezia la gondola passa sul fiume
      const c = new THREE.CatmullRomCurve3(FIUME.slice(4, 9).map((p) => this.luogo(p))), g = crea((k) => M.gondola(k, true)); this.s.add(g); this.vive.push((t) => { const u = 0.5 - 0.3 * Math.cos(t * 0.12), p = c.getPointAt(u), v = c.getTangentAt(u); g.position.set(p.x, 0.14 + Math.sin(t * 2) * 0.02, p.z); g.rotation.y = Math.atan2(v.x, v.z) + (Math.sin(t * 0.12) > 0 ? 0 : Math.PI); });
    }
    // fumo dell'Etna
    const vu = paese(chiSta(VULCANO[tavola.nome])), alt = vu[2] || 1, et = this.luogo(vu), fumo = [0, 1, 2, 3].map(() => { const f = new THREE.Mesh(new THREE.SphereGeometry(0.4, 10, 8), new THREE.MeshStandardMaterial({ color: '#f1ece8', transparent: true, roughness: 1 })); this.s.add(f); return f; });
    this.vive.push((t) => fumo.forEach((f, i) => { const u = (t * 0.13 + i / 4) % 1; f.position.set(et.x + u * 1.4, (tavola.nome === 'mondi3' ? 2.3 * alt : 2) + u * 2.4, et.z - u * 0.3); f.scale.setScalar(0.3 + u * 1.1); f.material.opacity = 0.75 * (1 - u); }));
    // aurora sulla Lapponia
    const la = this.luogo(this.ronda.aurora), tex = tela(128, 128, (c) => { for (let x = 0; x < 128; x++) { const h = 50 + 26 * Math.sin(x * 0.12) + 16 * Math.sin(x * 0.31), q = c.createLinearGradient(0, 128 - h * 1.5, 0, 128); q.addColorStop(0, 'rgba(150,90,255,0)'); q.addColorStop(0.5, 'rgba(70,230,190,.55)'); q.addColorStop(1, 'rgba(90,255,170,0)'); c.globalAlpha = Math.sin((x / 127) * Math.PI) ** 0.6; c.fillStyle = q; c.fillRect(x, 0, 1, 128); } });
    this.aurora = [0, 1, 2].map((i) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(24, 8, 24, 1), new THREE.MeshBasicMaterial({ map: tex, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide, fog: false })); m.position.set(la.x + i * 1.2, 5.6 + i * 0.7, la.z - (1 + i) * this.S); this.s.add(m); return m; });
    this.vive.push((t) => this.aurora.forEach((m, i) => { m.visible = this.notte > 0.02; m.material.opacity = this.notte; const p = m.geometry.attributes.position; for (let j = 0; j < p.count; j++) p.setZ(j, Math.sin(p.getX(j) * 0.8 + t * 0.7 + i * 2) * 0.5); p.needsUpdate = true; }));
    // delfini alle Maldive
    const ma = this.luogo(this.ronda.delfini), df = [0, 1].map(() => { const d = animale('delfino'); d.scale.setScalar(1.25); d.userData.tocca = 'delfino'; this.s.add(d); return d; });
    this.vive.push((t) => df.forEach((d, i) => { const u = (t * 0.28 + i * 0.12) % 1, w = stringi(u / 0.35, 0, 1), an = Math.PI * w; d.visible = u < 0.36; d.position.set(ma.x - 2 + w * 3.4, -0.9 + Math.sin(an) * 1.7, ma.z + i * 0.9); d.rotation.set(0, Math.PI / 2, 0); d.rotateX(-Math.cos(an) * 0.9); d.userData.u.uMoto.value.z = t * 9; }));
    if (this.ronda.manta) { const mt = animale('manta'), mp = this.luogo(this.ronda.manta); mt.userData.tocca = 'manta'; mt.scale.setScalar(1.15); this.s.add(mt); this.delfini = [...df, mt]; this.vive.push((t) => { const g = t * 0.16; mt.position.set(mp.x + Math.cos(g) * 1.6, -0.4 + Math.sin(t * 0.8) * 0.05, mp.z + Math.sin(g) * 0.7); mt.rotation.set(0, Math.atan2(-Math.sin(g) * 1.6, Math.cos(g) * 0.7), 0); mt.userData.u.uAla.value.x = Math.sin(t * 1.9) * 0.4; }); }
    else { // megattera che emerge, soffia e torna giù
      const bl = animale('megattera'), q = this.luogo(this.ronda.balena), spruzzo = crea((k) => { for (let i = 0; i < 14; i++) k.sfera('#ffffff', Math.sin(i * 2.4) * 0.03 * i, i * 0.09, Math.cos(i * 2.4) * 0.03 * i, 0.06 + i * 0.009, { lati: 6 }); }); bl.userData.tocca = 'megattera'; bl.scale.setScalar(1.7); this.s.add(bl, spruzzo); this.delfini = [...df, bl];
      this.vive.push((t) => { const u = (t * 0.07) % 1, su = Math.sin(Math.min(1, u / 0.6) * Math.PI); bl.visible = u < 0.6; bl.position.set(q.x, -1.6 + su * 1.35, q.z + 4 - u * 13); bl.rotation.set(0, Math.PI, 0); bl.rotateX(-Math.cos(Math.min(1, u / 0.6) * Math.PI) * 0.4); bl.userData.u.uMoto.value.z = t * 1.5; bl.userData.u.uAla.value.x = Math.sin(t) * 0.25; const w = (u - 0.24) / 0.16; spruzzo.visible = w > 0 && w < 1; spruzzo.position.set(q.x, 0.05, bl.position.z - 0.9); spruzzo.scale.set(0.6 + w, Math.max(0.01, Math.sin(w * Math.PI)) * 1.3, 0.6 + w); });
    }
    // banca, comune, fontana del mondo
    const com = this.suPiazza(M.comune(), COMUNE, 0.14); com.rotation.y = this.base; const ban = this.suPiazza(M.banca(), BANCA, 0.14); ban.rotation.y = this.base; this.s.add(ban, com); this.com = com; this.ban = ban;
    this.s.add(this.forma(Array.from({ length: 30 }, (_, i) => V(F.x + Math.cos(i * 0.2094) * 1.9, 0, F.z + Math.sin(i * 0.2094) * 1.9)), 0.15, '#efe6d2'));
    const mondo = new THREE.Mesh(new THREE.SphereGeometry(0.8, 28, 18), new THREE.MeshStandardMaterial({ roughness: 0.4, map: tela(256, 128, (c) => { c.fillStyle = '#2f9fd0'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#74bf5a'; for (const [x, y, a, b] of [[50, 42, 26, 18], [66, 84, 13, 25], [132, 40, 18, 14], [138, 74, 18, 26], [186, 40, 36, 20], [214, 90, 15, 10]]) { c.beginPath(); c.ellipse(x, y, a, b, 0.3, 0, 7); c.fill(); } c.fillStyle = '#fff'; c.fillRect(0, 0, 256, 8); c.fillRect(0, 120, 256, 8); }) })); mondo.position.set(F.x, 1.45, F.z); mondo.castShadow = true;
    const base = crea((k) => { k.cil('#fff8ea', 0, 0, 0, 1.45, 0.24, { lati: 28 }); k.cil(0, 0, 0.12, 0, 1.3, 0.15, { lati: 28, mat: 'acqua' }); k.cil('#fff8ea', 0, 0.1, 0, 0.3, 0.6); k.toro('#e6b84a', 0, 1.3, 0, 0.95, { sp: 0.05, rx: 0.3, ry: 0.4 }); }); base.position.set(F.x, 0.15, F.z); this.s.add(mondo, base); this.vive.push((t) => (mondo.rotation.y = t * 0.25));
    for (const id in MONDI) { const e = new THREE.Sprite(new THREE.SpriteMaterial({ depthTest: false, transparent: true, fog: false })); e.renderOrder = 9; const c = pianta(piazze(id)[0]), p = this.luogo([c.x, c.y]); e.position.set(p.x, 0, p.z); this.etichette[id] = e; this.sopra.add(e); this.etichetta(id, null, 0); }
  }
  dentro(p, l) { let c = false; for (let i = 0, j = l.length - 1; i < l.length; j = i++) if (l[i].z > p.z !== l[j].z > p.z && p.x < ((l[j].x - l[i].x) * (p.z - l[i].z)) / (l[j].z - l[i].z) + l[i].x) c = !c; return c; }
  // dentro i confini, fuori dalla strada (a distanza m dal suo centro) e all'asciutto
  nelMondo(p, id, m) { return this.dentro(p, this.confini[id]) && !(this.vasche[id] && this.dentro(p, this.vasche[id])) && this.vicino(p).d > m; }
  dentroMondo(p, id) { for (const [x, z] of [[0.3, 0], [-0.3, 0], [0, 0.3], [0, -0.3]]) if (!this.dentro({ x: p.x + x, z: p.z + z }, this.confini[id])) return false; return this.nelMondo(p, id, 2); }
  // luce calda per terra, di notte
  chiarore(p, r, c, id = null, i = 0) { this.alone ||= tela(128, 128, (g) => { const q = g.createRadialGradient(64, 64, 0, 64, 64, 64); q.addColorStop(0, 'rgba(255,255,255,.8)'); q.addColorStop(0.4, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(0, 0, 128, 128); }); const m = new THREE.Mesh(new THREE.PlaneGeometry(r * 2, r * 2).rotateX(-Math.PI / 2), new THREE.MeshBasicMaterial({ map: this.alone, color: c, transparent: true, opacity: 0, depthWrite: false, blending: THREE.AdditiveBlending })); m.position.set(p.x, 0.24, p.z); m.userData = { id, i, vetro: true }; m.visible = false; this.s.add(m); this.luci2.push(m); }
  // prato vero: migliaia di ciuffi mossi dal vento
  prato() {
    const P = [], C = []; for (let b = 0; b < 6; b++) { const a = b * 1.05, x = Math.cos(a) * 0.035, z = Math.sin(a) * 0.035, l = 0.7 + (b % 3) * 0.25, u = Math.cos(a + 1.3) * 0.013, v = Math.sin(a + 1.3) * 0.013, X = x * 2.6, Z = z * 2.6, H = 0.17 * l; P.push(x - u, 0, z - v, x + u, 0, z + v, X, H, Z); C.push(0.5, 0.5, 0.5, 0.5, 0.5, 0.5, 1.25, 1.25, 1.1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.computeVertexNormals(); const mat = materialeErba(), o = new THREE.Object3D(), c = new THREE.Color(); let q = 0.37; const caso = () => { q = Math.sin(q * 12.9898 + 4.1) * 43758.5453; return (q -= Math.floor(q)); };
    this.prati = []; const terra = this.ostacoli.filter((k) => k.r > 1); for (const id of Object.keys(ERBA).filter((q) => MONDI[q])) { const [n, tinte] = ERBA[id];
      const b = new THREE.Box3().setFromPoints(this.confini[id]), m = new THREE.InstancedMesh(g, mat, n); let k = 0; for (let i = 0; i < n * 6 && k < n; i++) { o.position.set(lerp(b.min.x, b.max.x, caso()), 0.125, lerp(b.min.z, b.max.z, caso())); const p = o.position; if (!this.nelMondo(p, id, 1.62) || this.ingombro(p) < 0.04 || this.dentro(p, this.corte) || terra.some((w) => Math.hypot(w.x - p.x, w.z - p.z) < w.r * 0.8)) continue; const f = Math.sin(p.x * 1.3) + Math.cos(p.z * 1.7 + p.x * 0.6); if (f < -0.7 && caso() > 0.3) continue; o.rotation.y = caso() * 6.28; o.scale.setScalar(0.65 + caso() * 0.75); o.updateMatrix(); m.setMatrixAt(k, o.matrix); m.setColorAt(k++, c.set(tinte[Math.floor(caso() * tinte.length)]).multiplyScalar(0.85 + caso() * 0.35)); }
      m.count = k; m.receiveShadow = true; m.userData = { vetro: true, tutti: k }; m.frustumCulled = false; this.s.add(m); this.prati.push(m); }
  }
  // fiori, sassi, conchiglie: un solo oggetto per mondo, lontano dagli edifici
  sparsi(id) {
    const occupati = [paese(id), FONTANA].map((l) => this.luogo(l)), scatola = new THREE.Box3().setFromPoints(this.confini[id]); let q = id.length * 7.3; const caso = () => { q = Math.sin(q * 12.9898 + 4.1) * 43758.5453; return (q -= Math.floor(q)); };
    return crea((k) => { for (let i = 0, n = 0; i < 900 && n < 60; i++) { const p = V(lerp(scatola.min.x, scatola.max.x, caso()), 0, lerp(scatola.min.z, scatola.max.z, caso())); if (!this.nelMondo(p, id, 2.05) || occupati.some((o) => o.distanceTo(p) < 1.7) || this.ingombro(p) < 0.25) continue; n++; k.dentro(p.x, 0.13, p.z, caso() * 6.28, 0.8 + caso() * 0.7, () => M.sparso(k, id, n)); } });
  }
  // distanza dalla piazzola più vicina (negativa = dentro), in unità della scena
  ingombro(p) { this.aree ||= [...Object.keys(MONDI).flatMap((id) => [...piazze(id), parcoDi(id)]), BANCA, COMUNE].map(poligono); const x = p.x / PASSO + CENTRO[0], y = p.z / PASSO + CENTRO[1]; let m = 1e9; for (const l of this.aree) m = Math.min(m, distanza(x, y, l)); return m * PASSO; }
  // il posto libero più vicino per una pianta o un lampione; null se intorno è tutto occupato
  spazio(x, y, id, m, presi) { for (let k = 0; k < 160; k++) { const a = k * 2.4, r = 9 * Math.sqrt(k), q = [x + Math.cos(a) * r, y + Math.sin(a) * r], p = this.luogo(q); if (this.ingombro(p) > m * PASSO && this.nelMondo(p, id, 1.62 + m * PASSO) && presi.every((o) => Math.hypot(o[0] - q[0], o[1] - q[1]) > 34 || (o[0] === q[0] && o[1] === q[1]))) return q; } return null; }
  libero(p, r = 0.1) { return this.ingombro(p) > r && this.ostacoli.every((o) => Math.hypot(o.x - p.x, o.z - p.z) > o.r + r); }
  // turisti a passeggio sul marciapiede
  passanti() {
    ['#ff6f61', '#2fa7a0', '#7a5cd6', '#ffb02e', '#3f8fe0', '#e85d9c', '#57a05a', '#c8553d'].forEach((c, i) => { const o = M.omino({ corpo: c, gonna: i % 2, capelli: ['#5b3a1e', '#e0b04a', '#2b2b33', '#a8482a'][i % 4], pelle: ['#f2c29b', '#c98a5c', '#8a5a3a', '#f6d2b3'][(i * 3) % 4], cappello: [null, 'paglia', null, 'lana'][i % 4] }); o.traverse((m) => (m.castShadow = false)); this.s.add(o); const lato = i % 2 ? 1 : -1, v = (0.16 + (i % 3) * 0.05) * (i % 4 < 2 ? 1 : -1), s0 = i * 3.9;
      this.vive.push((t) => { const s = s0 + v * t, p = this.punto(s, lato * (LARGA + 0.21)); o.position.set(p.x, 0.2 + Math.abs(Math.sin(t * 6 + i)) * 0.05, p.z); o.rotation.y = this.rotta(s) + (v < 0 ? Math.PI : 0); }); });
  }
  // targhetta: nome, stelle e colore del padrone
  etichetta(id, colore, stelle) {
    const e = this.etichette[id], max = MONDI[id].notte.length, chiave = colore + '|' + stelle; if (e.userData.c === chiave) return; e.userData.c = chiave;
    e.material.map?.dispose();
    e.material.map = tela(512, 160, (g) => { g.font = '800 58px Nunito, sans-serif'; const w = Math.max(g.measureText(MONDI[id].nome).width + 64, colore ? max * 46 + 60 : 0), h = colore ? 138 : 88, x = 256 - w / 2; g.fillStyle = colore || '#fffaf0'; g.beginPath(); g.roundRect(x, 8, w, h, 34); g.fill(); g.lineWidth = 7; g.strokeStyle = '#fff'; g.stroke(); const chiara = !colore || colore === '#f4f6fa' || colore === '#ffc61a' || ['#cfa6f2', '#4fb4ee', '#1fbfa6'].includes(colore), ink = chiara ? '#17324a' : '#fff'; g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(MONDI[id].nome, 256, 54); if (colore) for (let i = 0; i < max; i++) { const cx = 256 + (i - (max - 1) / 2) * 46, cy = 112; g.beginPath(); for (let j = 0; j < 10; j++) { const r = j % 2 ? 8 : 19, a = j * 0.6283 - 1.571; g.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); } g.closePath(); g.globalAlpha = i < stelle ? 1 : 0.28; g.fillStyle = i < stelle ? (chiara ? '#d42a35' : '#ffd93a') : ink; g.fill(); if (i < stelle && !chiara) { g.lineWidth = 3; g.strokeStyle = '#7a4a00'; g.stroke(); } g.globalAlpha = 1; } });
    e.material.needsUpdate = true; e.scale.set(4.6, 1.44, 1);
    const alti = { parigi: 5, lapponia: 4.2, maldive: 4, cina: 5.4, egitto: 4.4, sicilia: 4.5, massa: 4.4, venezia: 4.3, genova: 5, rovaniemi: 5.2, grecia: 4, giappone: 5, marrakech: 4.2, fiabe: 5.6, londra: 5, hawaii: 4.4, newyork: 6.4, finlandia: 4.4, sicilia2: 4.2, cina2: 5.4, australia: 4.2, ancona: 4.6, venezia2: 4.3, maldive2: 4.2 }; e.userData.y = stelle ? alti[id] : 1.9;
  }

  cielo() {
    this.nuvole = Array.from({ length: 9 }, (_, i) => { const n = crea((k) => { for (let j = 0; j < 5; j++) k.sfera('#ffffff', (j - 2) * 1.1, Math.sin(j * 2 + i) * 0.25, Math.cos(j * 3) * 0.4, 1.15 - Math.abs(j - 2) * 0.24, { sy: 0.7 }); }); n.children[0].castShadow = false; const a = (i / 9) * 6.283; n.userData = { a, r: 33 + (i % 3) * 6, y: 2 + (i % 4) * 1.3 }; n.scale.setScalar(1 + (i % 3) * 0.35); this.s.add(n); return n; });
    this.vive.push((t) => this.nuvole.forEach((n) => { const a = n.userData.a + t * 0.008; n.position.set(Math.cos(a) * n.userData.r, n.userData.y, Math.sin(a) * n.userData.r * 0.85 - 2); }));
    const barca = (c) => crea((k) => { k.sfera('#fff', 0, 0.1, 0, 0.35, { sx: 0.8, sy: 0.6, sz: 2 }); k.box('#8a6238', 0, 0.24, 0, 0.4, 0.05, 1); k.cil('#8a6238', 0, 0.2, 0, 0.03, 2); k.estruso(c, [[0.06, 0.45], [0.95, 0.5], [0.06, 2.1]], 0.02, 0, 0, 0, { ry: Math.PI / 2 }); k.estruso('#fff', [[-0.06, 0.45], [-0.7, 0.5], [-0.06, 1.8]], 0.02, 0, 0, 0, { ry: Math.PI / 2 }); });
    this.tema.vele.forEach((c, i) => { const b = barca(c); b.scale.setScalar(1.3); this.s.add(b); this.vive.push((t) => { const a = i * 1.57 + 0.5 + t * 0.018, R = 31 + (i % 2) * 4; b.position.set(Math.cos(a) * R, -0.45 + Math.sin(t * 1.5 + i) * 0.06, Math.sin(a) * R * 0.78); b.rotation.set(Math.sin(t + i) * 0.05, -a, Math.sin(t * 1.2 + i) * 0.07); }); });
    if (tavola.nome === 'bay') [['#c9a0f0', '#fff3c4'], ['#ffd23a', '#ff9fc4'], ['#59a8f0', '#e6d4fb'], ['#ff8fc0', '#fff']].forEach(([c, c2], i) => { const m = mongolfiera(c, c2); m.scale.setScalar(1.25); m.children.forEach((q) => (q.castShadow = false)); this.s.add(m); this.vive.push((t) => { const a = i * 1.57 + 0.9 + t * 0.012; m.position.set(Math.cos(a) * 25, 4.5 + (i % 2) * 2 + Math.sin(t * 0.5 + i) * 0.4, Math.sin(a) * 20 - 1); m.rotation.y = t * 0.1 + i; }); });
    const P = []; for (let i = 0; i < 400; i++) { const a = i * 2.399, h = 0.1 + ((i * 0.618) % 1) * 0.9; P.push(Math.cos(a) * 150, h * 90 - 6, Math.sin(a) * 150); }
    this.stelle = new THREE.Points(new THREE.BufferGeometry().setAttribute('position', new THREE.Float32BufferAttribute(P, 3)), new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, fog: false })); this.s.add(this.stelle);
    this.luce(0);
  }
  luce(n) { // n: 0 giorno, 1 notte
    this.notte = n; const c = new THREE.Color(this.tema.cielo).lerp(new THREE.Color('#0e1c46'), n); this.s.background = c; this.s.fog.color.copy(c);
    this.sole.intensity = lerp(2.9, 0.75, n); this.sole.color.set('#fff0d2').lerp(new THREE.Color('#8fb0ff'), n); this.diffusa.intensity = lerp(1.15, 0.5, n); this.diffusa.color.set('#cfeaff').lerp(new THREE.Color('#5a76d6'), n); this.s.environmentIntensity = lerp(0.4, 0.1, n);
    MAT.luce.emissiveIntensity = n * 1.7; MAT.lampada.emissiveIntensity = 0.12 + n * 1.15; this.stelle.material.opacity = n; this.acqua.material.userData.notte.value = n; if (this.bagliore) this.bagliore.strength = 0.1 + n * 0.42; this.luci2.forEach((m) => { m.visible = n > 0.02 && (m.userData.id === null || (this.pezzi[m.userData.id] || []).some((o) => o.userData.edificio === m.userData.i)); m.material.opacity = n * 0.55; });
  }

  // ---------- pezzi mobili
  togli(o) { if (!o) return; this.s.remove(o); o.traverse((m) => m.geometry?.dispose()); }
  prepara(stato, colori) { // rimette in scena una partita, senza animazioni
    for (const id in this.pezzi) this.pezzi[id].forEach((o) => this.togli(o)); for (const c in this.ingressi) this.togli(this.ingressi[c]); this.auto.forEach((a) => this.togli(a)); this.ospite && this.togli(this.ospite);
    Object.values(this.piazzole).flat().forEach((q) => (q.visible = true)); this.pezzi = {}; this.ingressi = {}; this.auto = []; this.colori = colori; this.evidenzia([]);
    for (const id in stato.mondi) { const m = stato.mondi[id]; for (let i = 0; i < m.edifici; i++) this.mettiEdificio(id, i); if (m.parco) this.mettiParco(id); this.padrone(id, m, stato); }
    for (const c in stato.ingressi) this.mettiIngresso(stato.ingressi[c], +c, colori[stato.mondi[stato.ingressi[c]].di]);
    this.auto = stato.giocatori.map((g, i) => { const a = M.automobile(colori[i]); a.visible = !g.fuori; this.s.add(a); this.piazzaAuto(a, g.casella, i); return a; });
    this.ombra();
  }
  piazzaAuto(a, c, i) { if (c < 0) { const p = this.luogo([-45, 545 + i * 48]); a.position.set(p.x, 0.14, p.z); a.rotation.y = Math.PI / 2; } else { const p = this.casella(c); a.position.set(p.x, 0.19, p.z); a.rotation.y = this.rotta(c + 0.5); } }
  mettiEdificio(id, i) { const o = this.suPiazza(M.edificio(id, i), M.piazzaDi(id, i)); (this.pezzi[id] ||= []).push(o); o.userData.edificio = i; this.s.add(o); return o; }
  mettiParco(id) { const o = this.suPiazza(M.parco(id), parcoDi(id)); if (Math.abs(Math.sin(o.rotation.y)) > 0.7) o.rotation.y = this.base; (this.pezzi[id] ||= []).push(o); this.s.add(o); if (id === 'parigi') this.vive.push(o.userData.v = () => (o.rotation.y += 0.006)); else this.gira(o, id); return o; }
  // le parti che girano: pale del mulino, grande ruota, giostra delle tazze
  gira(o, chi) { if (!M.GIRA[chi]) return; const [asse, y, v, f, z = 0] = M.GIRA[chi], q = crea(f); q.position.set(0, y, z); o.add(q); this.vive.push(o.userData.v = (t) => { q.rotation[asse] = t * v; }); }
  mettiIngresso(id, c, colore) { const fuori = CASELLE[c].fuori === id, o = this.posa(M.ingresso(colore), c + 0.5, (fuori ? 1 : -1) * (LARGA + 0.62), 0.2); this.togli(this.ingressi[c]); this.ingressi[c] = o; o.userData.id = id; this.s.add(o); return o; }
  // bandiera sul terreno comprato, fattorini davanti all'albergo, targhetta
  padrone(id, m, stato) {
    const col = m.di === null ? null : this.colori[m.di]; this.etichetta(id, col, m.edifici + (m.parco ? 1 : 0));
    this.pezzi[id] = (this.pezzi[id] || []).filter((o) => { if (o.userData.segno) this.togli(o); return !o.userData.segno; });
    const casa = piazze(id)[0];
    if (col && !m.edifici) { const b = this.suPiazza(M.bandiera(col), casa, 0.2); b.userData.segno = 1; this.pezzi[id].push(b); this.s.add(b); }
    if (col && m.edifici) [-0.85, 0.85].forEach((k, i) => { const o = this.suPiazza(M.omino({ corpo: col, cappello: 'fattorino', gonna: !!i, capelli: i ? '#c98a2a' : '#3b2a1e' }), casa); const q = this.davanti(casa, k * 0.8, 0.2); o.position.set(q.x, 0.14, q.z); o.userData.segno = 1; this.pezzi[id].push(o); this.s.add(o); });
    if (stato) for (const c in this.ingressi) if (this.ingressi[c].userData.id === id && col) this.mettiIngresso(id, +c, col);
    this.ombra();
  }
  svuota(id) { (this.pezzi[id] || []).forEach((o) => { this.togli(o); if (o.userData.v) this.vive = this.vive.filter((f) => f !== o.userData.v); }); this.pezzi[id] = []; this.piazzole[id].forEach((p) => (p.visible = true)); for (const c in this.ingressi) if (this.ingressi[c].userData.id === id) { this.togli(this.ingressi[c]); delete this.ingressi[c]; } }

  // ---------- animazioni
  tempo(sec, f) { return new Promise((ok) => { const a = { t: 0, sec: sec / this.velocita, f, ok }; this.anim.add(a); f(0); }); }
  ombra() { this.r.shadowMap.needsUpdate = true; }
  async muoviAuto(p, da, via) {
    const a = this.auto[p]; let s = da < 0 ? null : da + 0.5; this.segui = a; this.fuoco = false; this.guidaMano = 0;
    if (s === null) { const i = a.position.clone(), r = a.rotation.y, q = this.casella(0); await this.tempo(0.7, (t) => { const u = dolce(t); a.position.set(lerp(i.x, q.x, u), 0.19, lerp(i.z, q.z, u)); a.rotation.y = lerp(r, this.rotta(0.5) + (this.rotta(0.5) - r > Math.PI ? -2 * Math.PI : 0), u); this.ombra(); }); s = 0.5; via = via.slice(1); }
    if (via.length) { const n = via.length; await this.tempo(0.35 + n * 0.3, (t) => { const u = dolce(t), k = s + n * u, pt = this.punto(k); a.position.set(pt.x, 0.19 + Math.abs(Math.sin(u * n * Math.PI)) * 0.07, pt.z); a.rotation.y = this.rotta(k); this.ombra(); }); }
    this.segui = null;
  }
  async sorgi(o, id) { const p = o.position.clone(); this.guarda(p, 17); this.polvere(p); await this.tempo(0.95, (t) => { const u = t ? rimbalzo(t) : 0.001; o.scale.set(1 + (1 - Math.min(1, t * 1.4)) * 0.2, Math.max(0.001, u), 1 + (1 - Math.min(1, t * 1.4)) * 0.2); this.ombra(); }); o.scale.setScalar(1); this.ombra(); }
  polvere(p) { const g = Array.from({ length: 12 }, (_, i) => { const m = new THREE.Mesh(this.sfg ||= new THREE.SphereGeometry(0.28, 8, 6), this.sfm ||= new THREE.MeshStandardMaterial({ color: '#fff6e2', transparent: true, opacity: 0.8, roughness: 1 })); this.s.add(m); return m; }); this.tempo(0.9, (t) => g.forEach((m, i) => { const a = i * 0.5236, r = 1.2 + t * 1.5; m.position.set(p.x + Math.cos(a) * r, 0.25 + t * 0.7, p.z + Math.sin(a) * r); m.scale.setScalar(Math.max(0.01, 1 - t)); })).then(() => g.forEach((m) => this.s.remove(m))); }
  async crolla(id) { const l = [...(this.pezzi[id] || [])]; if (l.length) { this.guarda(l[0].position, 18); this.polvere(l[0].position); await this.tempo(0.7, (t) => { l.forEach((o) => o.scale.set(1, Math.max(0.001, 1 - t * t), 1)); this.ombra(); }); } this.svuota(id); this.ombra(); }
  coriandoli(p, n = 90) {
    const g = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.16, 0.24), new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), n), o = new THREE.Object3D(), c = new THREE.Color(), d = [];
    for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, r = Math.random() * 3; d.push([Math.cos(a) * r, 5 + Math.random() * 5, Math.sin(a) * r, Math.random() * 6]); g.setColorAt(i, c.set(['#ff4d5a', '#ffd23a', '#2fb4e8', '#57c264', '#b377e6', '#fff'][i % 6])); }
    g.frustumCulled = false; this.s.add(g); return this.tempo(2.4, (t) => { d.forEach(([x, v, z, q], i) => { const s = t * 2.4; o.position.set(p.x + x * (0.4 + t), p.y + 1 + v * s - 3.2 * s * s, p.z + z * (0.4 + t)); o.rotation.set(q + s * 5, q * 2 + s * 3, 0); o.updateMatrix(); g.setMatrixAt(i, o.matrix); }); g.instanceMatrix.needsUpdate = true; }).then(() => this.togli(g));
  }
  // l'ospite scende dall'auto, entra, e passano le notti
  async soggiorno(p, id, notti, dopoNotte) {
    const a = this.auto[p], arrivo = this.davanti(piazze(id)[0], 0, 0.2), c = a.position.clone(); this.guarda(arrivo.clone().lerp(c, 0.35), 18);
    this.ospite = M.omino({ corpo: this.colori[p], valigia: '#8a5a34', cappello: 'paglia' }); this.s.add(this.ospite); const o = this.ospite;
    await this.tempo(1.5, (t) => { o.position.set(lerp(c.x, arrivo.x, t), 0.18 + Math.abs(Math.sin(t * 22)) * 0.12, lerp(c.z, arrivo.z, t)); o.rotation.y = Math.atan2(arrivo.x - c.x, arrivo.z - c.z); this.ombra(); });
    o.visible = false; for (let n = 1; n <= notti; n++) { await this.tempo(0.62, (t) => this.luce(dolce(Math.min(1, t * 1.6)))); dopoNotte(n); await this.tempo(0.5, () => {}); await this.tempo(0.42, (t) => this.luce(1 - dolce(t))); }
    o.visible = true; await this.tempo(0.8, (t) => { o.position.set(lerp(arrivo.x, c.x, t), 0.18 + Math.abs(Math.sin(t * 14)) * 0.12, lerp(arrivo.z, c.z, t)); o.rotation.y = Math.atan2(c.x - arrivo.x, c.z - arrivo.z); this.ombra(); }); this.togli(o); this.ospite = null; this.ombra();
  }

  // ---------- caselle da scegliere
  evidenzia(lista, scelta = null, colore = '#ffe13a') {
    this.evidenti.forEach((o) => this.togli(o)); this.evidenti = lista.map((c) => { const m = new THREE.Mesh(new THREE.TorusGeometry(1.12, 0.11, 8, 32).rotateX(Math.PI / 2), new THREE.MeshBasicMaterial({ color: colore })); const p = this.casella(c); m.position.set(p.x, 0.32, p.z); m.userData.casella = c; this.s.add(m); return m; }); this.scelta = scelta;
  }

  // ---------- telecamera
  guarda(p, d = 20, auto = false) { if (!auto) this.fuoco = true; this.meta.x = p.x; this.meta.z = p.z + (d < 30 ? 0.6 * this.S : 0); this.meta.y = d < 30 ? 1 : 0; this.meta.d = d * (this.stretto ? 1.35 : 1); this.meta.e = d < 30 ? 0.68 : 0.86; }
  tutto() { this.fuoco = false; Object.assign(this.meta, { x: 0, y: 0, z: (this.stretto ? 2.4 : 1.7) * this.S, d: this.lontano, e: this.stretto ? 1.05 : 0.86 }); }
  azzera() { this.giro = { a: 0, e: 0, z: 1 }; }
  misura() { const c = this.r.domElement, w = c.clientWidth || innerWidth, h = c.clientHeight || innerHeight; this.r.setSize(w, h, false); if (this.catena) { this.catena.setPixelRatio(this.r.getPixelRatio()); this.catena.setSize(w, h); } this.cam.aspect = w / h; this.stretto = w / h < 1; this.lontano = stringi(51 * Math.max(1, 1.62 / (w / h)), 49, 114); if (this.chiave === 'tavolo' || !this.chiave) { this.s.fog.near = this.lontano + 14; this.s.fog.far = this.lontano + 95; } this.vetrina ? this.cam.clearViewOffset() : this.cam.setViewOffset(w, h, 0, h * 0.05, w, h); this.cam.updateProjectionMatrix(); if (!this.vetrina && this.meta.d > 30) this.tutto(); }
  // ---------- grafica alta: ombre morbide negli angoli e bagliori. Se il computer fatica si alleggerisce da sola
  async qualita(alta) {
    this.alta = alta; this.r.setPixelRatio(Math.min(devicePixelRatio || 1, alta ? 1.5 : 1.25)); this.prati.forEach((m) => (m.count = Math.round(m.userData.tutti * (alta ? 1 : 0.45))));
    if (alta && !this.catena && !this.senzaEffetti) try {
      const [{ EffectComposer }, { RenderPass }, { GTAOPass }, { UnrealBloomPass }, { OutputPass }] = await Promise.all(['EffectComposer', 'RenderPass', 'GTAOPass', 'UnrealBloomPass', 'OutputPass'].map((n) => import(`three/addons/postprocessing/${n}.js`)));
      const c = new EffectComposer(this.r, new THREE.WebGLRenderTarget(4, 4, { type: THREE.HalfFloatType, samples: 4 })), ao = new GTAOPass(this.s, this.cam, 4, 4), misura = ao.setSize.bind(ao); ao.setSize = (w, h) => misura(Math.ceil(w * 0.7), Math.ceil(h * 0.7)); ao.blendIntensity = 0.85; this.ao = ao; ao.updateGtaoMaterial({ radius: 0.7, distanceExponent: 1.4, thickness: 1, scale: 1.25, samples: 12 }); ao.updatePdMaterial({ radius: 6, samples: 12 });
      ao.overrideVisibility = () => { this.s.traverse((o) => { ao._visibilityCache.set(o, o.visible); if (o.isPoints || o.isLine || o.userData.vetro || o.material?.transparent) o.visible = false; }); };
      this.bagliore = new UnrealBloomPass(new THREE.Vector2(4, 4), 0.1 + this.notte * 0.42, 0.5, 0.92); c.addPass(new RenderPass(this.s, this.cam)); c.addPass(ao); c.addPass(this.bagliore); c.addPass(new OutputPass()); this.catena = c;
    } catch (e) { console.warn('effetti non disponibili', e); this.senzaEffetti = true; }
    this.misura(); this.ombra();
  }
  disegna() { if (this.alta && this.catena) this.catena.render(); else this.r.render(this.s, this.cam); this.r.autoClear = false; this.r.clearDepth(); this.r.render(this.sopra, this.cam); this.r.autoClear = true; }
  sorveglia(ms) { // media dei tempi: oltre 30 ms a fotogramma si passa alla grafica veloce
    if (!this.alta || !this.automatica || document.hidden || ms > 400) return; this.lente = (this.lente ?? 16) * 0.97 + ms * 0.03; this.contati = (this.contati || 0) + 1; if (this.contati > 150 && this.lente > 30) { this.qualita(false); this.suGrafica?.(false); }
  }
  comandi(el) {
    const dita = new Map(); let mosso = 0, dist = 0; el.style.touchAction = 'none';
    el.addEventListener('pointerdown', (e) => { el.setPointerCapture?.(e.pointerId); dita.set(e.pointerId, [e.clientX, e.clientY]); if (dita.size === 1) mosso = 0; dist = 0; });
    el.addEventListener('pointermove', (e) => { const v = dita.get(e.pointerId); if (!v) return; const dx = e.clientX - v[0], dy = e.clientY - v[1]; dita.set(e.pointerId, [e.clientX, e.clientY]); mosso += Math.abs(dx) + Math.abs(dy); if (dita.size === 1) { this.trascina(dx, dy); } else { const [a, b] = [...dita.values()], n = Math.hypot(a[0] - b[0], a[1] - b[1]); if (dist) this.zoom(dist / n); dist = n; mosso = 99; } });
    const via = (e) => { if (!dita.delete(e.pointerId)) return; dist = 0; if (e.type === 'pointerup' && mosso < 9 && !dita.size) this.tocco(e, el); }; el.addEventListener('pointerup', via); el.addEventListener('pointercancel', via);
    el.addEventListener('wheel', (e) => { e.preventDefault(); this.zoom(Math.exp(e.deltaY * 0.001)); }, { passive: false });
  }
  // ---------- viste da terra: a piedi (visita.js) e dalla macchina
  aPiedi() { return this.visita && !this.visita.volo; }
  allaGuida() { return this.daAuto && !this.fuoco && !this.vetrina && !this.visita && !this.evidenti.length && this.auto[this.turno]?.visible; }
  trascina(dx, dy) { if (this.aPiedi()) this.visita.gira(dx, dy); else if (this.allaGuida()) { this.guidaYaw = stringi(this.guidaYaw - dx * 0.006, -3, 3); this.guidaAlto = stringi((this.guidaAlto || 0) + dy * 0.003, -0.12, 0.7); this.guidaMano = 1; } else { this.giro.a -= dx * 0.005; this.giro.e = stringi(this.giro.e + dy * 0.004, -0.65, 0.65); } }
  // dietro la macchina, bassa; da ferma si gira verso l'albergo più vicino
  guida(dt) {
    const a = this.auto[this.turno], p = a.position, h = a.rotation.y; if (this.guidaDi !== a) { this.guidaDi = a; this.guidaH = h; this.guidaYaw = 0; this.guidaMano = 0; }
    const g = (d) => Math.atan2(Math.sin(d), Math.cos(d)); this.guidaH += g(h - this.guidaH) * Math.min(1, dt * 5); let y = 0;
    if (this.segui !== a) { let m = 11; for (const id in this.pezzi) for (const o of this.pezzi[id]) { if (o.userData.edificio === undefined) continue; const d = o.position.distanceTo(p) + (o.userData.edificio ? 2 : 0); if (d < m) { m = d; y = stringi(g(Math.atan2(o.position.x - p.x, o.position.z - p.z) - h), -1.25, 1.25); } } }
    if (!this.guidaMano) { this.guidaYaw += (y - this.guidaYaw) * Math.min(1, dt * 1.8); this.guidaAlto = (this.guidaAlto || 0) * (1 - Math.min(1, dt * 2)); }
    const w = this.guidaH + this.guidaYaw, e = 0.2 + (this.guidaAlto || 0), d = 1.9 * this.giro.z, q = V(p.x + Math.sin(w) * 0.9, 0.95, p.z + Math.cos(w) * 0.9); return { p: V(q.x - Math.sin(w) * Math.cos(e) * (d + 0.9), Math.max(0.4, 0.75 + Math.sin(e) * (d + 0.9)), q.z - Math.cos(w) * Math.cos(e) * (d + 0.9)), q, fov: 50, chiave: 'auto' + this.turno };
  }
  iniziaVisita(dove) { this.prima = { ...this.meta, fuoco: this.fuoco, vetrina: this.vetrina }; this.vetrina = false; this.misura(); this.visita = new Visita(this); this.visita.inizia(dove); }
  finisciVisita() { if (!this.visita) return; this.visita.finisci(); this.visita = null; const { fuoco, vetrina, ...m } = this.prima; this.vetrina = vetrina; this.misura(); Object.assign(this.meta, m); this.fuoco = fuoco; }
  zoom(f) { if (this.aPiedi()) return this.visita.zoom(f); this.giro.z = stringi(this.giro.z * f, 0.4, 1.6); }
  tocco(e, el) {
    const b = el.getBoundingClientRect(), r = new THREE.Raycaster(); r.setFromCamera(new THREE.Vector2(((e.clientX - b.left) / b.width) * 2 - 1, 1 - ((e.clientY - b.top) / b.height) * 2), this.cam);
    if (this.aPiedi()) { const an = this.animaleVicino(e.clientX - b.left, e.clientY - b.top, b, r); return an ? this.suAnimale?.(an) : this.visita.tocca(r); }
    const c = this.evidenti.length && r.intersectObjects([...this.dischi, ...this.evidenti])[0]; if (c && this.evidenti.some((m) => m.userData.casella === c.object.userData.casella)) return this.suCasella?.(c.object.userData.casella);
    const an = this.animaleVicino(e.clientX - b.left, e.clientY - b.top, b, r); if (an) return this.suAnimale?.(an);
    const gruppi = Object.entries(this.pezzi).flatMap(([id, l]) => l.map((o) => [id, o])), t = r.intersectObjects([...Object.values(this.terre), ...gruppi.map(([, o]) => o), ...this.dischi], true)[0]; if (!t) return;
    if (t.object.userData.casella !== undefined) return this.suDisco?.(t.object.userData.casella);
    const id = t.object.userData.mondo || gruppi.find(([, o]) => o === t.object.parent)?.[0]; if (id) this.suMondo?.(id);
  }

  animaleVicino(x, y, b, raggio) { // l'animale più vicino al dito, se non è nascosto da un edificio
    let vic = null, m = 1; const v = new THREE.Vector3(), alto = new THREE.Vector3(); this.s.traverse((o) => { if (!o.userData.tocca || !o.visible) return; const k = o.scale.x; o.getWorldPosition(v); v.y += 0.5 * k; if (v.distanceTo(this.cam.position) > 150) return; alto.copy(v).setY(v.y + 0.75 * k); const dist = v.distanceTo(this.cam.position); v.project(this.cam); alto.project(this.cam); const px = (v.x * 0.5 + 0.5) * b.width, py = (0.5 - v.y * 0.5) * b.height, r = Math.max(17, Math.abs(alto.y - v.y) * 0.5 * b.height), d = Math.hypot(px - x, py - y) / r; if (d < m) { m = d; vic = { nome: o.userData.tocca, dist }; } });
    if (!vic) return null; const muri = Object.values(this.pezzi).flat(), h = raggio.intersectObjects(muri, true)[0]; return h && h.distance < vic.dist - 0.4 ? null : vic.nome;
  }

  // porta la telecamera sulla vista scelta: da una vista all'altra vola, nelle stanze entra di colpo
  inquadra(o, dt) {
    if (this.chiave !== o.chiave) { const taglio = !this.chiave || /stanza/.test(this.chiave + o.chiave); this.volo = taglio ? null : { p: this.cam.position.clone(), q: this.mira.clone(), fov: this.cam.fov, t: 0, alto: Math.min(7, this.cam.position.distanceTo(o.p) * 0.22) * (/tavolo/.test(this.chiave + o.chiave) ? 0 : 1) }; this.chiave = o.chiave; const n = o.chiave === 'tavolo' ? 1 : 0.12; this.vicinoCam = n; this.s.fog.near = n < 1 ? 34 : this.lontano + 14; this.s.fog.far = n < 1 ? 130 : this.lontano + 95; }
    let { p, q, fov } = o; const f = this.volo; if (f) { f.t = Math.min(1, f.t + dt / 1.1); const u = dolce(f.t); p = f.p.clone().lerp(p, u); p.y += Math.sin(u * Math.PI) * f.alto; q = f.q.clone().lerp(q, u); fov = lerp(f.fov, fov, u); if (f.t >= 1) this.volo = null; }
    if (this.stretto && o.chiave !== 'tavolo') fov = Math.min(66, fov * 1.2); const n = this.volo ? Math.min(0.12, this.vicinoCam) : this.vicinoCam; if (Math.abs(this.cam.fov - fov) > 0.01 || this.cam.near !== n) { this.cam.fov = fov; this.cam.near = n; this.cam.updateProjectionMatrix(); if (this.ao) for (const m of [this.ao.gtaoMaterial, this.ao.pdMaterial, this.ao.depthRenderMaterial]) if (m?.uniforms?.cameraNear) m.uniforms.cameraNear.value = n; }
    this.mira = q; this.cam.position.copy(p); this.cam.lookAt(q);
  }
  passo(dt) {
    this.ora += dt;
    for (const a of [...this.anim]) { a.t = Math.min(1, a.t + dt / a.sec); a.f(a.t); if (a.t >= 1) { this.anim.delete(a); a.ok(); } }
    for (const f of this.vive) f(this.ora);
    if (this.segui) this.guarda(this.segui.position, 21, true);
    if (this.vetrina) { this.meta.a = Math.sin(this.ora * 0.1) * 0.5; }
    const v = this.vista, k = 1 - Math.exp(-dt * 3.2); for (const q in v) v[q] += (this.meta[q] - v[q]) * k;
    const e = stringi(v.e + this.giro.e, 0.22, 1.5), a = v.a + this.giro.a + this.base, d = v.d * this.giro.z; this.visita?.passo(dt); const guida = this.allaGuida();
    const o = this.aPiedi() ? this.visita.camera() : guida ? this.guida(dt) : { p: V(v.x + Math.sin(a) * Math.cos(e) * d, v.y + Math.sin(e) * d, v.z + Math.cos(a) * Math.cos(e) * d), q: V(v.x, v.y, v.z), fov: 36, chiave: 'tavolo' };
    this.inquadra(o, dt); const terra = o.chiave !== 'tavolo';
    this.evidenti.forEach((m) => { const s = m.userData.casella === this.scelta; m.scale.setScalar(s ? 1.12 + Math.sin(this.ora * 6) * 0.08 : 0.9); m.material.color.set(s ? '#ff3b4e' : '#ffe13a'); });
    for (const id in this.etichette) { const e2 = this.etichette[id]; e2.position.y += (e2.userData.y - e2.position.y) * k; const q = stringi(this.vista.d / 40, 0.55, 1.5); e2.scale.set(4.6 * q, 1.44 * q, 1); e2.visible = !this.vetrina && !terra; }
    this.disegna();
  }
}
