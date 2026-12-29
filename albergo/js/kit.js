// Attrezzi per costruire i modellini: tanti solidi semplici fusi in un solo oggetto colorato.
import * as THREE from 'three';
import { vesti, acquaViva, tipoDi, T } from './materie.js';

export const MAT = {
  solido: vesti(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.78, metalness: 0 })),
  // Le finestre: vetro di giorno, luce calda di notte (l'intensità la regola la scena)
  luce: new THREE.MeshStandardMaterial({ color: 0x4a6a86, roughness: 0.25, metalness: 0.1, emissive: 0xffc25c, emissiveIntensity: 0.05 }),
  // Lampade, lanterne, neon: hanno il loro colore e si accendono di notte
  lampada: new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.5, emissive: 0xffffff, emissiveIntensity: 0.1 }),
  acqua: acquaViva(new THREE.MeshStandardMaterial({ color: 0x2fa9bd, roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.92 }), 4, 0.1),
};
MAT.lampada.onBeforeCompile = (s) => { // la luce emessa prende il colore dell'oggetto
  s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\n totalEmissiveRadiance *= vColor.rgb;');
};

const cache = {};
const pronta = (chiave, f) => (cache[chiave] ||= f().toNonIndexed());
const box = () => pronta('b', () => new THREE.BoxGeometry(1, 1, 1));
const cil = (a, b, n) => pronta(`c${a}|${b}|${n}`, () => new THREE.CylinderGeometry(a, b, 1, n));
const sfera = (n) => pronta('s' + n, () => new THREE.SphereGeometry(1, n, Math.max(6, n >> 1)));
const cupola = () => pronta('q', () => new THREE.SphereGeometry(1, 18, 8, 0, Math.PI * 2, 0, Math.PI / 2));
const toro = (r) => pronta('t' + r, () => new THREE.TorusGeometry(1, r, 6, 20));
const falda = () => pronta('f', () => { // tetto a due falde: base 1x1, alto 1, colmo lungo x
  const s = new THREE.Shape([[-0.5, 0], [0.5, 0], [0, 1]].map(([x, y]) => new THREE.Vector2(x, y)));
  const g = new THREE.ExtrudeGeometry(s, { depth: 1, bevelEnabled: false }); g.translate(0, 0, -0.5); g.rotateY(Math.PI / 2); return g;
});
const piatta = (P) => { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.computeVertexNormals(); return g; };
const foglia = () => (cache.foglia ||= piatta([0, -0.6, 0, 0.42, 0, 0.12, 0, 0.7, 0, 0, -0.6, 0, 0, 0.7, 0, -0.42, 0, 0.12]));
// cono frastagliato: un palco di rami di abete
const rami = () => (cache.rami ||= (() => { const P = [], n = 22, p = (i, k) => { const a = (i / n) * 6.2832, l = i % 2 ? 0.7 : 1; return [Math.cos(a) * k * l, k ? (i % 2 ? -0.36 : -0.5) + (1 - k) : 0.5, Math.sin(a) * k * l]; }; for (let i = 0; i < n; i++) { P.push(0, 0.5, 0, ...p(i + 1, 1), ...p(i, 1)); P.push(0, -0.3, 0, ...p(i, 1), ...p(i + 1, 1)); } return piatta(P); })());
// foglia di palma lungo +x, arcuata, con le foglioline, visibile dai due lati
const palmata = () => (cache.palmata ||= (() => { const P = [], c = (t) => [t, 0.32 * Math.sin(t * 2.2) - 0.42 * t * t, 0]; for (let i = 0; i < 13; i++) { const t = 0.08 + i * 0.075, a = c(t), b = c(t + 0.045), l = 0.36 * Math.sin(Math.min(1, t * 1.5 + 0.2) * 2.4) + 0.05; for (const s of [-1, 1]) { const e = [a[0] + 0.16, a[1] - l * 0.42, s * l], v = [a, b, e], w = s > 0 ? v : [a, e, b]; P.push(...w[0], ...w[2], ...w[1], ...w[0], ...w[1], ...w[2]); } } return piatta(P); })());
const _c = new THREE.Color(), _n = new THREE.Matrix3(), _v = new THREE.Vector3();

export class Kit {
  constructor() { this.parti = { solido: [], luce: [], lampada: [], acqua: [] }; this.m = new THREE.Matrix4(); this.pila = []; this.tipi = {}; }
  dentro(x, y, z, ry, sc, f) { // disegna f in un sistema spostato
    this.pila.push(this.m.clone());
    this.m.multiply(new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, 0)), new THREE.Vector3(sc, sc, sc)));
    f(this); this.m = this.pila.pop(); return this;
  }
  metti(geo, colore, x, y, z, sx, sy, sz, o = {}) {
    if (this.scoperchiato && ([T.tegole, T.ardesia, T.paglia, T.neve].includes(o.tipo ?? tipoDi(colore)) || (o.rx && Math.abs(o.rx) < 1.3 && sx > 1))) return this; // senza tetto: solo i muri
    const m = new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(o.rx || 0, o.ry || 0, o.rz || 0)), new THREE.Vector3(sx, sy, sz)).premultiply(this.m);
    this.parti[o.mat || 'solido'].push([geo, m, _c.set(colore).clone(), o.tipo ?? this.tipi[colore] ?? tipoDi(colore)]); return this;
  }
  // x,z sono il centro; y è la BASE
  box(c, x, y, z, w, h, d, o) { return this.metti(box(), c, x, y + h / 2, z, w, h, d, o); }
  cil(c, x, y, z, r, h, o = {}) { return this.metti(cil(o.su ?? 1, 1, o.lati || 14), c, x, y + h / 2, z, r, h, r, o); }
  cono(c, x, y, z, r, h, o = {}) { return this.metti(cil(0, 1, o.lati || 14), c, x, y + h / 2, z, r, h, r, o); }
  sfera(c, x, y, z, r, o = {}) { return this.metti(sfera(o.lati || 14), c, x, y, z, r * (o.sx || 1), r * (o.sy || 1), r * (o.sz || 1), o); }
  cupola(c, x, y, z, r, o = {}) { return this.metti(cupola(), c, x, y, z, r, r * (o.sy || 1), r, o); }
  toro(c, x, y, z, r, o = {}) { return this.metti(toro(o.sp || 0.12), c, x, y, z, r, r, r, o); }
  falda(c, x, y, z, w, h, d, o) { return this.metti(falda(), c, x, y, z, w, h, d, o); }
  estruso(c, punti, prof, x, y, z, o = {}) {
    const s = new THREE.Shape(punti.map(([a, b]) => new THREE.Vector2(a, b)));
    const g = new THREE.ExtrudeGeometry(s, { depth: prof, bevelEnabled: !!o.sm, bevelSize: o.sm, bevelThickness: o.sm, bevelSegments: 2 }); g.translate(0, 0, -prof / 2);
    return this.metti(g.index ? g.toNonIndexed() : g, c, x, y, z, 1, 1, 1, o);
  }
  // chioma: tante foglie attorno a una palla
  foglie(c, x, y, z, r, n = 60, g = 0.09, sy = 1) {
    const col = new THREE.Color(c), hsl = {}; col.getHSL(hsl); let q = n * 3.7 + r * 91 + x * 13 + z * 7; const caso = () => { q = Math.sin(q * 12.9898 + 4.1) * 43758.5453; return (q -= Math.floor(q)); };
    for (let i = 0; i < n; i++) { const v = 1 - 2 * (i + 0.5) / n, a = i * 2.39996, h = Math.sqrt(1 - v * v), R = r * (0.9 + caso() * 0.22), w = g * (0.7 + caso() * 0.7); const e = new THREE.Euler().setFromQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 0, 1), new THREE.Vector3(Math.cos(a) * h + caso() * 0.7 - 0.35, v + 0.35, Math.sin(a) * h + caso() * 0.7 - 0.35).normalize()));
      this.metti(foglia(), '#' + _c.setHSL(hsl.h + (caso() - 0.5) * 0.04, hsl.s, Math.min(0.92, hsl.l * (0.8 + caso() * 0.5))).getHexString(), x + Math.cos(a) * h * R, y + v * R * sy, z + Math.sin(a) * h * R, w, w, w, { rx: e.x, ry: e.y, rz: e.z + caso() * 3, tipo: 0 }); } return this;
  }
  punte(c, x, y, z, r, h, o) { return this.metti(rami(), c, x, y + h / 2, z, r, h, r, { tipo: 7, ...o }); }
  fronda(c, x, y, z, ry, s, giu = 0) { return this.metti(palmata(), c, x, y, z, s, s, s, { ry, rz: giu, tipo: 0 }); }
  // Finestre su tutti e quattro i lati di un blocco largo w e profondo d
  finestre(w, d, y, h, righe, col, o = {}) {
    const colD = o.colD || Math.max(1, Math.round((col * d) / w)), ph = h / righe;
    const ww = o.w || Math.min(0.24, (w / col) * 0.5), wh = o.h || ph * 0.58, x0 = o.x || 0, z0 = o.z || 0, bordo = o.bordo || '#fff8ea';
    for (let r = 0; r < righe; r++) {
      const cy = y + ph * r + (ph - wh) / 2;
      const una = (x, z, ry) => this.dentro(x0 + x, cy, z0 + z, ry, 1, (k) => {
        k.box(bordo, 0, -0.03, 0, ww + 0.07, wh + 0.07, 0.03); k.box(0, 0, 0, 0.012, ww, wh, 0.03, { mat: 'luce' });
        if (o.arco) { k.metti(cil(1, 1, 14), bordo, 0, wh, 0, ww / 2 + 0.035, 0.03, ww / 2 + 0.035, { rx: Math.PI / 2 }); k.metti(cil(1, 1, 14), 0, 0, wh, 0.012, ww / 2, 0.03, ww / 2, { rx: Math.PI / 2, mat: 'luce' }); }
        if (o.imposte) { k.box(o.imposte, -ww / 2 - 0.06, 0, 0.01, 0.07, wh, 0.03); k.box(o.imposte, ww / 2 + 0.06, 0, 0.01, 0.07, wh, 0.03); }
        if (o.balcone && r > 0) k.box(o.balcone, 0, -0.05, 0.05, ww + 0.12, 0.1, 0.1);
      });
      for (let c = 0; c < col; c++) { const x = ((c + 0.5) / col - 0.5) * w * 0.94; if (!(r === 0 && o.porta && Math.abs(x) < 0.3)) una(x, d / 2 + 0.01, 0); una(x, -d / 2 - 0.01, Math.PI); }
      for (let c = 0; c < colD; c++) { const z = ((c + 0.5) / colD - 0.5) * d * 0.94; una(w / 2 + 0.01, z, Math.PI / 2); una(-w / 2 - 0.01, z, -Math.PI / 2); }
    }
    return this;
  }
  porta(c, z, w = 0.42, h = 0.62) {
    this.box('#fff3d6', 0, 0, z, w + 0.14, h + 0.08, 0.05); this.box(c, 0, 0, z + 0.03, w, h, 0.04);
    this.box('#ffd98a', 0, h * 0.45, z + 0.06, w * 0.5, h * 0.35, 0.02, { mat: 'lampada' }); return this;
  }
  oggetto() {
    const g = new THREE.Group();
    for (const nome in this.parti) {
      const parti = this.parti[nome]; if (!parti.length) continue;
      const tot = parti.reduce((a, [q]) => a + q.attributes.position.count, 0);
      const P = new Float32Array(tot * 3), Q = new Float32Array(tot * 3), C = new Float32Array(tot * 3), K = new Float32Array(tot); let i = 0;
      for (const [q, m, c, tipo] of parti) {
        _n.getNormalMatrix(m); const a = q.attributes.position, b = q.attributes.normal;
        for (let j = 0; j < a.count; j++, i += 3) {
          _v.fromBufferAttribute(a, j).applyMatrix4(m).toArray(P, i); _v.fromBufferAttribute(b, j).applyMatrix3(_n).normalize().toArray(Q, i);
          C[i] = c.r; C[i + 1] = c.g; C[i + 2] = c.b; K[i / 3] = tipo;
        }
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); geo.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (nome === 'solido') geo.setAttribute('aTipo', new THREE.BufferAttribute(K, 1));
      const mesh = new THREE.Mesh(geo, MAT[nome]); mesh.castShadow = nome === 'solido'; mesh.receiveShadow = true; mesh.userData.vetro = nome !== 'solido'; g.add(mesh);
    }
    return g;
  }
}
export const crea = (f, scoperchiato = false) => { const k = new Kit(); k.scoperchiato = scoperchiato; f(k); return k.oggetto(); };
const quadra = (a) => { const g = new THREE.CylinderGeometry(a, 1, 1, 4, 1).rotateY(Math.PI / 4).toNonIndexed(); g.computeVertexNormals(); return g; };
crea.quadro = quadra(0.84);      // tetto tronco (lato = raggio per 1.414)
crea.quadroAlto = quadra(0.8);
crea.piramide = quadra(0);
crea.tronco = new THREE.CylinderGeometry(0.2, 1, 1, 18).toNonIndexed();
