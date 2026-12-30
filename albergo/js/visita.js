// La visita a piedi: un pupazzetto che cammina sull'isola, entra negli alberghi e guarda le stanze.
import * as THREE from 'three';
import { MONDI, tavola } from './dati.js';
import { crea } from './kit.js';
import * as M from './modelli.js';
import { animale } from './animali.js';
import { FONTANA, PASSO } from './tavola.js';
import { piazzaDi, DIREZIONE_ALA } from './modelli.js';
import { pianta as misure } from './piante.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), stringi = THREE.MathUtils.clamp;
const giro = (d) => { d = (d + Math.PI) % (Math.PI * 2); return (d < 0 ? d + Math.PI * 2 : d) - Math.PI; };
const RAGGIO = 0.15, VELOCE = 1.75, CELLA = 0.3;
const LONTANO = V(0, 0, 300); // le stanze stanno fuori dall'isola, dove non si vedono
export const TASTI = { ArrowUp: 'su', KeyW: 'su', ArrowDown: 'giu', KeyS: 'giu', ArrowLeft: 'sx', KeyA: 'sx', ArrowRight: 'dx', KeyD: 'dx' };
const OSPITI = { parigi: 'barboncino', lapponia: 'husky', maldive: 'tartaruga', cina: 'pandaseduto', egitto: 'mau', sicilia: 'cirneco', massa: 'pecora', venezia: 'gatto', genova: 'gattorosso', rovaniemi: 'lepre', grecia: 'gattobianco', giappone: 'macaco', marrakech: 'gattobruno', fiabe: 'draghetto', londra: 'corgi', hawaii: 'nene', newyork: 'procione', finlandia: 'lepre', sicilia2: 'cirneco', cina2: 'pandaseduto', australia: 'koala', ancona: 'riccio', venezia2: 'gatto', maldive2: 'tartaruga' };

// pupazzo con braccia e gambe che si muovono
function camminatore() {
  const g = new THREE.Group(), bay = tavola.nome === 'bay', c = bay ? '#a55be0' : '#ff8a1f', pelle = '#f2c29b';
  g.add(crea((k) => { bay ? k.cono(c, 0, 0.1, 0, 0.17, 0.33) : k.cil(c, 0, 0.13, 0, 0.12, 0.24, { su: 0.75 }); k.sfera(pelle, 0, 0.49, 0, 0.145); k.sfera('#6b3f1f', 0, 0.53, -0.03, 0.15, { sy: 0.9 }); for (const s of [-1, 1]) { k.sfera('#20202a', s * 0.05, 0.49, 0.135, 0.018, { lati: 6 }); k.sfera('#f0a08a', s * 0.085, 0.45, 0.115, 0.022, { lati: 6, sz: 0.5 }); if (bay) k.sfera('#6b3f1f', s * 0.16, 0.47, -0.06, 0.06, { sy: 1.5 }); } k.cil('#ead08c', 0, 0.6, 0, 0.22, 0.022); k.cil('#ead08c', 0, 0.61, 0, 0.12, 0.08, { su: 0.85 }); k.cil(c, 0, 0.615, 0, 0.123, 0.025); k.box('#2f7ab8', 0, 0.2, -0.13, 0.17, 0.18, 0.09); }));
  const arto = (x, y, f) => { const p = new THREE.Group(); p.position.set(x, y, 0); p.add(crea(f)); g.add(p); return p; };
  g.userData = { gambe: [-1, 1].map((s) => arto(s * 0.06, 0.17, (k) => { k.cil('#2c3a5c', 0, -0.15, 0, 0.043, 0.16); k.sfera('#d42a35', 0, -0.145, 0.025, 0.05, { sy: 0.6, sz: 1.4, lati: 8 }); })), braccia: [-1, 1].map((s) => arto(s * 0.11, 0.34, (k) => { k.cil(c, s * 0.03, -0.15, 0, 0.033, 0.16, { rz: s * 0.25 }); k.sfera(pelle, s * 0.05, -0.155, 0, 0.036, { lati: 8 }); })) };
  return g;
}

export class Visita {
  constructor(scena) { this.s = scena; this.tasti = new Set(); this.dist = 2.5; this.alto = 0.3; this.yaw = 0; this.passi = 0; this.fase = 0; this.via = []; this.stanza = null; this.volo = false; this.salto = 0; }
  inizia(dove) {
    this.o = camminatore(); this.s.s.add(this.o); this.muri = this.pareti(); this.banchi = Object.values(this.s.ingressi); this.mare = this.s.costa(0.9); this.acque = [...new Set(Object.values(this.s.vasche))]; this.griglia = null; this.vai(dove);
  }
  finisci() { if (this.stanza) this.chiudi(); this.s.togli(this.o); this.s.ombra(); }

  // ---------- dove si può camminare
  pareti() { // la pianta di ogni edificio, presa dalle sue pareti sotto l'altezza della porta
    const l = [], v = V(0, 0, 0);
    const pianta = (o, dati) => { let a = 1e9, b = -1e9, c = 1e9, d = -1e9, h = 0; for (const m of o.children) { if (!m.isMesh || m.userData.vetro) continue; const p = m.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); if (v.y > h) h = v.y; if (v.y < 0.7) { a = Math.min(a, v.x); b = Math.max(b, v.x); c = Math.min(c, v.z); d = Math.max(d, v.z); } } } const s = o.scale.x; l.push({ x: o.position.x, z: o.position.z, co: Math.cos(o.rotation.y), si: Math.sin(o.rotation.y), a: a * s, b: b * s, c: c * s, d: d * s, h: h * s, ...dati }); };
    for (const id in this.s.pezzi) for (const o of this.s.pezzi[id]) if (!o.userData.segno) { const i = o.userData.edificio ?? 'parco', q = i === 'parco' ? null : piazzaDi(id, i); if (q?.t !== 'b') { pianta(o, { id, i }); continue; } // palazzo ad angolo: il corpo con la porta e le due ali
      const p = misure(q), c = p.cubito * PASSO, L = p.ala * PASSO, H = p.largo * PASSO; l.push({ x: o.position.x, z: o.position.z, co: Math.cos(p.g), si: Math.sin(p.g), a: -0.9, b: 0.9, c: -c, d: c + (id === 'maldive' ? 0.25 : 0), h: 2, id, i }); for (const a of DIREZIONE_ALA) { const g = p.g + a, r = L / 2 + c * 0.3256; l.push({ x: o.position.x + Math.cos(g) * r, z: o.position.z - Math.sin(g) * r, co: Math.cos(g), si: Math.sin(g), a: -L / 2, b: L / 2, c: -H / 2, d: H / 2, h: 1.8, id, i }); } }
    pianta(this.s.com, { id: 'comune' }); pianta(this.s.ban, { id: 'banca' }); return l;
  }
  // distanza da una pianta (negativa = dentro), con il punto portato nel suo sistema
  dalMuro(m, x, z) { const dx = x - m.x, dz = z - m.z, u = dx * m.co - dz * m.si, w = dx * m.si + dz * m.co, p = Math.max(m.a - u, u - m.b), q = Math.max(m.c - w, w - m.d); return p > 0 && q > 0 ? Math.hypot(p, q) : Math.max(p, q); }
  sulPonte(x, z) { for (const o of this.s.ponti) { const dx = x - o.position.x, dz = z - o.position.z, c = Math.cos(o.rotation.y), s = Math.sin(o.rotation.y), u = dx * c - dz * s, w = dx * s + dz * c; if (Math.abs(u) < 0.3 && Math.abs(w) < 0.95) return 0.55 - (w / 0.24) ** 2 * 0.03; } return null; }
  libero(x, z) {
    if (this.stanza) return Math.abs(x) < 2.8 && z > -1.95 && z < 2.15 && this.stanza.mobili.every(([a, b, c, d]) => x < a - RAGGIO || x > b + RAGGIO || z < c - RAGGIO || z > d + RAGGIO);
    const p = { x, z }; if (this.banchi.some((o) => Math.hypot(o.position.x - x, o.position.z - z) < 0.5)) return false; if (this.muri.some((m) => this.dalMuro(m, x, z) < RAGGIO) || this.s.ostacoli.some((o) => !o.casa && Math.hypot(o.x - x, o.z - z) < o.r * (o.r > 1 ? 1 : 0.6) + RAGGIO)) return false;
    if (this.s.vicino(p).d < 1.6 || this.sulPonte(x, z) !== null) return true;
    return this.s.dentro(p, this.mare) && !this.acque.some((a) => this.s.dentro(p, a));
  }
  quota(x, z) { if (this.stanza) return 0.05; const b = this.sulPonte(x, z); if (b !== null) return Math.max(0.15, b); const d = this.s.vicino({ x, z }).d; return d < 1.2 ? 0.18 : d < 1.58 ? 0.21 : 0.14; }
  vicinoLibero(p) { for (let k = 0; k < 260; k++) { const a = k * 2.4, r = 0.13 * Math.sqrt(k), x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; if (this.libero(x, z)) return V(x, 0, z); } return p; }
  // strada più corta fino al punto toccato, girando attorno a case e acqua
  percorso(a, b) {
    if (this.dritto(a, b)) return Object.assign([b], { sicura: true }); if (this.stanza) return [b];
    const W = 170, H = 160, X = -25.5, Z = -24, n = (p) => stringi(Math.round((p.x - X) / CELLA), 0, W - 1) + W * stringi(Math.round((p.z - Z) / CELLA), 0, H - 1), punto = (i) => V(X + (i % W) * CELLA, 0, Z + Math.floor(i / W) * CELLA);
    this.griglia ||= new Int8Array(W * H).fill(-1); const g = this.griglia, ok = (i) => { if (g[i] < 0) { const p = punto(i); g[i] = this.libero(p.x, p.z) ? 1 : 0; } return g[i]; };
    const vicina = (p) => { const i = n(p); if (ok(i)) return i; for (let r = 1; r < 4; r++) for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { const j = i + x + y * W; if (j >= 0 && j < W * H && ok(j)) return j; } return -1; };
    const da = vicina(a), fine = vicina(b); if (da < 0 || fine < 0) return [b];
    // A* con le celle ordinate per costo
    const costo = new Float32Array(W * H).fill(1e9), prima = new Int32Array(W * H).fill(-1), pile = [], fx = fine % W, fz = Math.floor(fine / W), stima = (i) => Math.hypot((i % W) - fx, Math.floor(i / W) - fz); const metti = (i, c) => { const q = Math.floor((c + stima(i)) * 2); (pile[q] ||= []).push(i); }; costo[da] = 0; metti(da, 0);
    for (let q = 0; q < pile.length; q++) while (pile[q]?.length) { const i = pile[q].pop(); if (i === fine) { q = 1e9; break; } const x = i % W, z = Math.floor(i / W); for (let dz = -1; dz <= 1; dz++) for (let dx = -1; dx <= 1; dx++) { const u = x + dx, w = z + dz, j = u + w * W; if ((!dx && !dz) || u < 0 || w < 0 || u >= W || w >= H || !ok(j) || (dx && dz && !(ok(x + dx + z * W) && ok(x + w * W)))) continue; const c = costo[i] + (dx && dz ? 1.414 : 1); if (c < costo[j] - 1e-4) { costo[j] = c; prima[j] = i; const k = Math.max(q, Math.floor((c + stima(j)) * 2)); (pile[k] ||= []).push(j); } } }
    if (prima[fine] < 0) return [b]; const l = []; for (let i = fine; i >= 0; i = prima[i]) l.push(punto(i)); l.reverse(); if (this.libero(b.x, b.z)) l.push(b);
    const via = []; let io = a, k = 0; while (k < l.length) { let m = k; for (let j = Math.min(l.length - 1, k + 40); j > k; j--) if (this.dritto(io, l[j])) { m = j; break; } via.push(l[m]); io = l[m]; k = m + 1; } via.sicura = true; return via; // già controllata: seguendola non serve riguardare ogni passo
  }
  dritto(a, b) { const n = Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.1); for (let i = 1; i <= n; i++) if (!this.libero(a.x + ((b.x - a.x) * i) / n, a.z + ((b.z - a.z) * i) / n)) return false; return true; }

  // ---------- spostarsi
  centro(id, i = 0) { const p = misure(piazzaDi(id, i)); return this.s.luogo([p.x, p.y]); }
  porta(id, i = 0) { const m = this.muri.find((q) => q.id === id && q.i === i); const q = piazzaDi(id, i), p = misure(q); return this.s.davanti(q, 0, m ? m.d + 0.4 - (p.d * PASSO) / 2 : 0.3); }
  vai(dove) {
    if (this.stanza) this.chiudi(); this.volo = false; this.salto++; let p, verso;
    if (MONDI[dove]) { p = this.porta(dove); const c = this.centro(dove), q = V(p.x - c.x, 0, p.z - c.z).normalize(); p.addScaledVector(q, 0.9); verso = c; }
    else { const o = { comune: this.s.com, banca: this.s.ban }[dove]; verso = o ? o.position.clone() : this.s.luogo(FONTANA); p = o ? V(o.position.x + Math.sin(o.rotation.y) * 2.1, 0, o.position.z + Math.cos(o.rotation.y) * 2.1) : V(verso.x, 0, verso.z + 2.6 * this.s.S); }
    p = this.vicinoLibero(p); this.o.position.set(p.x, this.quota(p.x, p.z), p.z); this.yaw = this.o.rotation.y = Math.atan2(verso.x - p.x, verso.z - p.z); this.alto = 0.26; this.via = []; this.s.ombra();
  }
  tocca(raggio) {
    const y = this.stanza ? 0.05 : 0.15, d = raggio.ray.direction; let p = null;
    if (!this.stanza) { const case_ = Object.values(this.s.pezzi).flat(), h = raggio.intersectObjects(case_, true)[0]; const o = h && case_.find((q) => { let u = h.object; while (u && u !== q) u = u.parent; return u; }); const id = o && Object.keys(this.s.pezzi).find((q) => this.s.pezzi[q].includes(o)); if (id && o.userData.edificio !== undefined) p = this.porta(id, o.userData.edificio); }
    if (!p) { if (d.y > -0.02) return; const t = (y - raggio.ray.origin.y) / d.y; if (t > 45) return; p = raggio.ray.at(t, V(0, 0, 0)); if (this.stanza) p.sub(LONTANO); }
    p.y = 0; const q = this.qui(); this.via = this.percorso(q, this.libero(p.x, p.z) ? p : this.vicinoLibero(p)); this.fermo = this.prove = 0;
  }
  qui() { const p = this.o.position; return this.stanza ? V(p.x, 0, p.z - LONTANO.z) : V(p.x, 0, p.z); }
  gira(dx, dy) { this.yaw -= dx * 0.006; this.alto = stringi(this.alto + dy * 0.004, -0.12, 1.1); this.amano = 1.6; }
  zoom(f) { this.dist = stringi(this.dist * f, 1.1, 5); }

  passo(dt) {
    const p = this.qui(), T = this.tasti; let ax = (T.has('dx') ? 1 : 0) - (T.has('sx') ? 1 : 0), az = (T.has('su') ? 1 : 0) - (T.has('giu') ? 1 : 0), dir = null;
    if (ax || az) { this.via = []; dir = this.yaw + Math.atan2(-ax, az); }
    else if (this.via.length) { const m = this.via[0], l = Math.hypot(m.x - p.x, m.z - p.z); if (l < 0.08) this.via.shift(); else dir = Math.atan2(m.x - p.x, m.z - p.z); }
    let va = 0;
    if (dir !== null) {
      const l = Math.min(VELOCE * dt, this.via.length ? Math.hypot(this.via[0].x - p.x, this.via[0].z - p.z) : 9), x = p.x + Math.sin(dir) * l, z = p.z + Math.cos(dir) * l, prima = p.clone();
      if (this.via.sicura || this.libero(x, z) || !this.libero(p.x, p.z)) { p.x = x; p.z = z; } else if (this.libero(x, p.z)) p.x = x; else if (this.libero(p.x, z)) p.z = z;
      va = Math.hypot(p.x - prima.x, p.z - prima.z) > l * 0.2 ? 1 : 0; if (va) this.fermo = 0; else if ((this.fermo = (this.fermo || 0) + dt) > 0.25) { // incastrato in un angolo: si sposta un po' e rifà la strada
        const fine = this.via.at(-1); this.fermo = 0; this.via = []; if (fine && (this.prove = (this.prove || 0) + 1) < 8) { for (let k = 0; k < 12; k++) { const g = k * 2.4, q = V(p.x + Math.sin(g) * 0.22, 0, p.z + Math.cos(g) * 0.22); if (this.dritto(p, q)) { const via = this.percorso(q, fine); if (via.length > 1 || this.dritto(q, fine)) { this.via = Object.assign([q, ...via], { sicura: via.sicura }); break; } } } } }
      this.o.rotation.y += giro(dir - this.o.rotation.y) * Math.min(1, dt * 11); this.amano = Math.max(0, (this.amano || 0) - dt);
      // la telecamera si rimette piano alle spalle
      if (!this.amano && !this.stanza) { const g = giro(dir - this.yaw); if (Math.abs(g) < 2.6) this.yaw += g * Math.min(1, dt * (this.via.length ? 1.6 : ax ? 0.9 : 0)); }
      if (va) this.s.ombra();
    }
    this.passi += (va - this.passi) * Math.min(1, dt * 10); this.fase += dt * 11 * this.passi; const u = this.o.userData, q = Math.sin(this.fase) * 0.75 * this.passi; u.gambe[0].rotation.x = q; u.gambe[1].rotation.x = -q; u.braccia[0].rotation.x = -q; u.braccia[1].rotation.x = q;
    const y = this.quota(p.x, p.z); this.o.position.x = p.x; this.o.position.z = p.z + (this.stanza ? LONTANO.z : 0); this.o.position.y += (y - this.o.position.y) * Math.min(1, dt * 14); u.gambe[0].parent.children[0].position.y = Math.abs(Math.sin(this.fase)) * 0.025 * this.passi;
    this.avvisa(p);
  }
  // che cosa c'è qui vicino, per la targhetta e il pulsante della porta
  avvisa(p) {
    let id = null, i = null, entra = false; if (this.stanza) ({ id, i } = this.stanza);
    else { let m = 1.5; for (const q of this.muri) { const d = this.dalMuro(q, p.x, p.z); if (d < m) { m = d; id = q.id; i = q.i; } } if (typeof i === 'number') { const s = this.porta(id, i); entra = Math.hypot(s.x - p.x, s.z - p.z) < 1.15; } if (!id) id = Object.keys(MONDI).find((q) => this.s.dentro(p, this.s.confini[q])) || null; }
    const c = [id, i, entra, !!this.stanza].join(); if (c !== this.ultimo) { this.ultimo = c; this.s.suVisita?.({ id, i, entra, stanza: !!this.stanza }); }
  }
  camera() {
    const t = this.o.position, q = V(t.x, t.y + (this.stanza ? 0.82 : 0.55), t.z), d = this.stanza ? Math.max(2.6, this.dist * 1.35) : this.dist, e = this.stanza ? stringi(this.alto - 0.02, 0.1, 1.1) : this.alto, yaw = this.stanza ? Math.PI + stringi(giro(this.yaw - Math.PI), -0.8, 0.8) : this.yaw; if (this.stanza) this.yaw = yaw;
    const dir = V(-Math.sin(yaw) * Math.cos(e), Math.sin(e), -Math.cos(yaw) * Math.cos(e)); let l = d;
    if (!this.stanza) for (let r = 0.3; r <= d; r += 0.1) { const x = q.x + dir.x * r, y = q.y + dir.y * r, z = q.z + dir.z * r; if (this.muri.some((m) => y < m.h + 0.2 && this.dalMuro(m, x, z) < 0.14) || (y < 1.5 && this.banchi.some((o) => Math.hypot(o.position.x - x, o.position.z - z) < 0.62)) || this.s.ostacoli.some((o) => o.r > 1 && !o.casa && y < 2 && Math.hypot(o.x - x, o.z - z) < o.r * (1 - y * 0.25))) { l = Math.max(0.45, r - 0.12); break; } }
    this.l = l < (this.l ?? l) ? l : (this.l ?? l) + (l - (this.l ?? l)) * 0.08; const p = q.clone().addScaledVector(dir, this.l); p.y = Math.max(p.y, 0.32); if (this.stanza) p.x = stringi(p.x, -2.7, 2.7); this.o.visible = this.l > 0.7; return { p, q, fov: 52, chiave: (this.stanza ? 'stanza' : 'piedi') + this.salto };
  }

  // ---------- dentro l'albergo
  entra(id, i) {
    if (this.stanza) return; this.fuori = this.o.position.clone(); this.via = []; const g = new THREE.Group(), m = MONDI[id], mobili = [], camera = i > 0; g.position.copy(LONTANO);
    const c = new THREE.Color(m.colore), tinta = (t, b = '#fffaf0') => '#' + new THREE.Color(b).lerp(c, t).getHexString(), muro = tinta(0.24), scuro = tinta(0.8, '#3a2418');
    const pezzo = (a, b, d, e) => mobili.push([a, b, d, e]);
    g.add(crea((k) => {
      k.box('#c99b62', 0, -0.15, 0, 6.2, 0.2, 4.7); for (let q = 0; q < 14; q++) k.box('#a8743f', -3 + q * 0.46, 0.046, 0, 0.012, 0.006, 4.5);
      k.box(muro, 0, 0, -2.25, 6.2, 2.1, 0.12); for (const s of [-1, 1]) k.box(muro, s * 3.05, 0, 0, 0.12, 2.1, 4.5); k.box('#fff8ea', 0, 0, -2.18, 6, 0.16, 0.05); k.box('#fff8ea', 0, 2.04, -2.2, 6.2, 0.1, 0.2); for (const s of [-1, 1]) { k.box('#fff8ea', s * 2.98, 0, 0, 0.05, 0.16, 4.5); k.box('#fff8ea', s * 3.02, 2.04, 0, 0.2, 0.1, 4.6); }
      const finestra = (x) => { k.box('#fff8ea', x, 0.65, -2.18, 0.86, 1.0, 0.06); k.box('#bfe6ff', x, 0.71, -2.15, 0.74, 0.88, 0.03, { mat: 'lampada' }); k.box('#fff8ea', x, 0.71, -2.13, 0.04, 0.88, 0.03); k.box('#fff8ea', x, 1.12, -2.13, 0.74, 0.04, 0.03); for (const s of [-1, 1]) for (let j = 0; j < 3; j++) k.cil(m.colore, x + s * (0.44 + j * 0.06), 0.5, -2.09, 0.04, 1.26, { lati: 8 }); k.box(scuro, x, 1.75, -2.09, 1.35, 0.05, 0.05); };
      const pianta = (x, z) => { k.cil('#c8643c', x, 0.05, z, 0.13, 0.24, { su: 1.25 }); k.foglie('#4f9a45', x, 0.52, z, 0.24, 50, 0.09); pezzo(x - 0.14, x + 0.14, z - 0.14, z + 0.14); };
      const lume = (x, y, z) => { k.cil('#e6b84a', x, y, z, 0.05, 0.02); k.cil('#e6b84a', x, y, z, 0.012, 0.2, { lati: 6 }); k.cil('#ffe2a0', x, y + 0.17, z, 0.1, 0.14, { su: 0.65, mat: 'lampada' }); };
      if (camera) {
        finestra(-1.9); finestra(1.2);
        k.box(scuro, -0.35, 0.05, -2.05, 1.3, 0.85, 0.1); k.box('#a8743f', -0.35, 0.05, -1.25, 1.2, 0.2, 1.6); k.box('#ffffff', -0.35, 0.25, -1.25, 1.14, 0.16, 1.55); k.box(m.colore, -0.35, 0.3, -0.98, 1.2, 0.15, 1.08); k.box(tinta(0.35), -0.35, 0.31, -1.5, 1.21, 0.15, 0.16); for (const s of [-1, 1]) k.sfera('#ffffff', -0.35 + s * 0.29, 0.47, -1.8, 0.2, { sx: 1.15, sy: 0.45, sz: 0.75 }); pezzo(-1, 0.3, -2.2, -0.42);
        for (const x of [-1.25, 0.55]) { k.box(scuro, x, 0.05, -1.9, 0.34, 0.34, 0.34); lume(x, 0.39, -1.9); pezzo(x - 0.18, x + 0.18, -2.2, -1.72); }
        k.box(scuro, 2.6, 0.05, -1.55, 0.6, 1.5, 1.0); k.box(tinta(0.45), 2.29, 0.15, -1.8, 0.03, 1.3, 0.44); k.box(tinta(0.45), 2.29, 0.15, -1.31, 0.03, 1.3, 0.44); for (const z of [-1.63, -1.48]) k.sfera('#e6b84a', 2.26, 0.8, z, 0.03); pezzo(2.28, 3, -2.1, -1.02);
        // vasca con la schiuma
        k.sfera('#ffffff', 2.2, 0.3, 0.55, 0.36, { sx: 1.75, sy: 0.75 }); k.cil('#ffffff', 2.2, 0.3, 0.55, 0.36, 0.12, { sx: 1 }); for (const s of [-1, 1]) for (const z of [0.35, 0.75]) k.sfera('#e6b84a', 2.2 + s * 0.35, 0.1, z, 0.05); for (let j = 0; j < 16; j++) k.sfera(j % 4 ? '#ffffff' : '#d8f0ff', 2.2 + Math.cos(j * 2.4) * 0.12 * Math.sqrt(j), 0.54 + (j % 3) * 0.04, 0.55 + Math.sin(j * 2.4) * 0.07 * Math.sqrt(j), 0.1, { lati: 8 }); k.sfera('#ffd23a', 2.42, 0.68, 0.62, 0.07); k.sfera('#ffd23a', 2.46, 0.77, 0.64, 0.045); k.cono('#ff8a1f', 2.5, 0.745, 0.66, 0.02, 0.05, { rx: 1.4, lati: 6 }); pezzo(1.6, 2.8, 0.2, 0.9);
        k.box(scuro, -2.6, 0.45, 0.1, 0.55, 0.06, 1.1); for (const z of [-0.35, 0.55]) k.box(scuro, -2.6, 0.05, z, 0.45, 0.42, 0.06); lume(-2.7, 0.51, -0.25); k.box('#ffffff', -2.5, 0.51, 0.15, 0.22, 0.01, 0.3); k.box('#d42a35', -2.62, 0.51, 0.48, 0.16, 0.05, 0.22); pezzo(-2.95, -2.3, -0.5, 0.68); pianta(-2.6, -1.8); k.cil(tinta(0.6), 0.1, 0.045, 0.75, 1.0, 0.012, { lati: 32 }); k.cil('#fffaf0', 0.1, 0.05, 0.75, 0.8, 0.012, { lati: 32 }); k.cil(tinta(0.45), 0.1, 0.055, 0.75, 0.55, 0.012, { lati: 32 });
      } else {
        finestra(1.0); finestra(2.35); k.box(m.colore, 0, 0.045, 0.9, 1.1, 0.015, 2.6); k.box('#e6b84a', 0, 0.044, 0.9, 1.22, 0.013, 2.62);
        // banco, chiavi e campanello
        k.box(scuro, -1.75, 0.05, -1.05, 1.9, 0.5, 0.4); k.box('#fff8ea', -1.75, 0.55, -1.05, 2.0, 0.05, 0.5); for (let j = 0; j < 5; j++) k.box('#e6b84a', -2.5 + j * 0.375, 0.15, -0.845, 0.26, 0.3, 0.015); k.cupola('#ffd23a', -1.3, 0.6, -0.95, 0.06); k.sfera('#ffd23a', -1.3, 0.67, -0.95, 0.013, { lati: 6 }); k.box('#ffffff', -1.9, 0.6, -1.0, 0.3, 0.02, 0.2); lume(-2.5, 0.6, -1.05); pezzo(-3, -0.72, -1.33, -0.8); pezzo(-3, -0.9, -2.2, -1.33);
        k.box(scuro, -1.75, 0.8, -2.16, 1.5, 0.62, 0.05); for (let r = 0; r < 3; r++) for (let j = 0; j < 7; j++) { k.sfera('#e6b84a', -2.35 + j * 0.2, 1.3 - r * 0.19, -2.12, 0.018, { lati: 6 }); if ((j + r) % 3) k.box('#ffd23a', -2.35 + j * 0.2, 1.18 - r * 0.19, -2.11, 0.03, 0.1, 0.015); }
        // salotto
        k.box(m.colore, 2.55, 0.12, 0.3, 0.6, 0.24, 1.6); k.box(m.colore, 2.82, 0.12, 0.3, 0.18, 0.62, 1.6); for (const z of [-0.5, 1.1]) k.box(m.colore, 2.55, 0.12, z, 0.66, 0.38, 0.17); for (const [z, q] of [[-0.12, '#fffaf0'], [0.7, '#ffd23a']]) k.sfera(q, 2.62, 0.48, z, 0.18, { sx: 0.45 }); pezzo(2.2, 3, -0.6, 1.2); k.cil('#fff8ea', 1.75, 0.32, 0.3, 0.32, 0.04, { lati: 24 }); k.cil(scuro, 1.75, 0.05, 0.3, 0.05, 0.28); k.cil('#ffffff', 1.68, 0.36, 0.22, 0.04, 0.06); k.cil('#ff8fb0', 1.84, 0.36, 0.38, 0.09, 0.05); pezzo(1.45, 2.05, 0, 0.6);
        // il plastico del luogo, su un tavolo
        k.cil(scuro, 1.3, 0.05, -1.3, 0.6, 0.32, { lati: 28 }); k.cil('#8fc06a', 1.3, 0.37, -1.3, 0.62, 0.03, { lati: 28 }); pezzo(0.7, 1.9, -1.9, -0.7);
        pianta(-0.42, -1.95); pianta(2.7, -1.85); pianta(-2.7, 1.5); k.cil('#e6b84a', 0, 1.72, 0.2, 0.012, 0.5, { lati: 6 }); k.toro('#e6b84a', 0, 1.7, 0.2, 0.36, { rx: Math.PI / 2, sp: 0.05 }); for (let j = 0; j < 8; j++) k.sfera('#ffe9b0', Math.cos(j * 0.785) * 0.36, 1.76, 0.2 + Math.sin(j * 0.785) * 0.36, 0.055, { mat: 'lampada', lati: 8 });
      }
      k.box('#8a5a34', 0, 0.04, 2.28, 1.0, 0.03, 0.2);
    }));
    const metti = (o, x, y, z, ry = 0, s = 1) => { o.position.set(x, y, z); o.rotation.y = ry; o.scale.setScalar(s); g.add(o); return o; };
    if (camera) metti(M.omino({ corpo: '#3f8fe0', gonna: true, capelli: '#c98a2a' }), -1.6, 0.05, 0.9, 1.9);
    else { metti(M.omino({ corpo: m.colore, cappello: 'fattorino' }), -1.75, 0.05, -1.62); metti(M.omino({ corpo: '#57a05a', cappello: 'paglia', valigia: '#8a5a34' }), -1.2, 0.05, -0.35, Math.PI + 0.3); metti(M.paesaggio(id), 1.3, 0.4, -1.3, 0, 0.2); }
    const a = animale(OSPITI[id]); a.userData.tocca = OSPITI[id]; metti(a, camera ? 0.95 : 0.95, 0.05, camera ? -0.1 : 1.15, -0.7, 0.62); pezzo(0.7, 1.25, camera ? -0.4 : 0.85, camera ? 0.25 : 1.45);
    // insegna sulla parete
    const t = document.createElement('canvas'); t.width = 1024; t.height = 160; const x = t.getContext('2d'); x.fillStyle = scuro; x.textAlign = 'center'; x.textBaseline = 'middle'; const nome = camera ? m.pezzi[i] : m.albergo; let f = 120; do x.font = `400 ${f}px 'Grand Hotel', cursive`; while (x.measureText(nome).width > 980 && (f -= 6) > 40); x.fillText(nome, 512, 84); const tex = new THREE.CanvasTexture(t); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
    const ins = new THREE.Mesh(new THREE.PlaneGeometry(2.6, 0.406), new THREE.MeshBasicMaterial({ map: tex, transparent: true })); if (camera) ins.scale.setScalar(0.72); ins.position.set(camera ? -0.35 : -0.6, camera ? 1.45 : 1.72, -2.17); if (!camera) ins.position.x = -1.35; g.add(ins);
    this.s.s.add(g); this.stanza = { id, i, g, mobili, tex }; this.o.position.copy(LONTANO).add(V(0, 0.05, 1.85)); this.yaw = this.o.rotation.y = Math.PI; this.alto = 0.32; this.salto++; this.l = undefined; this.sole(LONTANO); this.s.ombra();
  }
  sole(c) { const l = this.s.sole, S = c.z ? 1 : this.s.S; l.position.set(-20 * S + c.x, 34 + c.y, 20 * S + c.z); l.target.position.copy(c); l.target.updateMatrixWorld(); }
  chiudi() { this.s.togli(this.stanza.g); this.stanza.tex.dispose(); this.stanza = null; this.sole(V(0, 0, 0)); }
  esci() { if (!this.stanza) return; const { id, i } = this.stanza; this.chiudi(); const c = this.centro(id, i), v = V(this.fuori.x - c.x, 0, this.fuori.z - c.z).normalize(), p = this.vicinoLibero(this.fuori.clone().addScaledVector(v, 0.7)); this.o.position.set(p.x, this.quota(p.x, p.z), p.z); this.yaw = Math.atan2(-v.x, -v.z); this.o.rotation.y = this.yaw + Math.PI; this.alto = 0.26; this.salto++; this.via = []; this.l = undefined; this.s.ombra(); }
}
