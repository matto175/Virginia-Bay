// Shapes, colours and the one material of the sea: everything is built by code, no files to download.
import * as T from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
export const { sin, cos, PI, abs, min, max, hypot, atan2, floor, sqrt, exp, sign, random } = Math;
export const TAU = PI * 2, clamp = (v, a = 0, b = 1) => min(b, max(a, v)), mix = (a, b, t) => a + (b - a) * t, smooth = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const angd = (a, b) => { let d = (a - b) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
let seed = 7; export const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }, reseed = (s) => { seed = s; }, rr = (a, b) => a + (b - a) * rnd(), pick = (l) => l[floor(random() * l.length)];
const hash = (x, y) => { const s = sin(x * 127.1 + y * 311.7) * 43758.5453; return s - floor(s); };
export const noise = (x, y) => { const i = floor(x), j = floor(y); let a = x - i, b = y - j; a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b); return mix(mix(hash(i, j), hash(i + 1, j), a), mix(hash(i, j + 1), hash(i + 1, j + 1), a), b); };
export const fbm = (x, y, o = 4) => { let s = 0, a = 0.5; for (let i = 0; i < o; i++) { s += a * noise(x, y); x = x * 2.03 + 11; y = y * 2.03 + 7; a *= 0.5; } return s; };
const cc = new T.Color(); export const rgb = (h) => { if (Array.isArray(h)) return h; cc.set(h); return [cc.r, cc.g, cc.b]; };
export const mixc = (a, b, t) => { const A = rgb(a), B = rgb(b); return [mix(A[0], B[0], t), mix(A[1], B[1], t), mix(A[2], B[2], t)]; };

// ---- shared uniforms: time, water colours, the singing wave that makes things glow
export const U = { uT: { value: 0 }, uDeep: { value: new T.Color() }, uMid: { value: new T.Color() }, uTop: { value: new T.Color() }, uSun: { value: new T.Vector3(0.35, 0.9, 0.25).normalize() }, uSunC: { value: new T.Color() }, uFog: { value: 0.014 }, uCau: { value: 1 }, uWave: { value: new T.Vector4(0, 0, 0, -1) } };
export const WATER = `
uniform float uT, uFog, uCau; uniform vec3 uDeep, uMid, uTop, uSun, uSunC; uniform vec4 uWave;
vec3 waterCol(vec3 d){ float y=d.y; vec3 c=mix(uDeep,uMid,smoothstep(-.55,.12,y)); c=mix(c,uTop,smoothstep(.05,.95,y)); float s=max(dot(d,uSun),0.); return c+uSunC*(pow(s,6.)*.28+pow(s,40.)*.5); }
float cauL(vec2 p){ mat2 m=mat2(1.6,1.2,-1.2,1.6); float t=uT*.55, s=0., a=1.; vec2 q=p; for(int i=0;i<3;i++){ q+=vec2(sin(q.y*1.3+t),cos(q.x*1.2-t*.9)); s+=a*(1.-abs(sin(q.x)*cos(q.y))); q=m*q*.62+t*.13; a*=.62; } return pow(clamp(s/2.0,0.,1.),5.); }`;
// what a material is made of, by vertex: aux = (light of its own, sway sideways, sway up and down)
function patch(m, o = {}) {
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U); if (o.glow) s.uniforms.uGlow = o.glow;
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nattribute vec3 aux; varying vec3 vAux, vW; uniform float uT;`)
      .replace('#include <begin_vertex>', `#include <begin_vertex>
      vAux=aux; mat4 mm=modelMatrix;
      #ifdef USE_INSTANCING
      mm=mm*instanceMatrix;
      #endif
      float ph=dot(mm[3].xyz,vec3(.7,.0,.9))+uT*${(o.beat || 2.2).toFixed(2)}-position.z*${(o.len || 1.5).toFixed(2)}+position.y*.35;
      transformed.x+=aux.y*sin(ph); transformed.y+=aux.z*sin(ph); transformed.z+=aux.y*.35*cos(ph*.8);`)
      .replace('#include <project_vertex>', `#include <project_vertex>\nvW=(mm*vec4(transformed,1.)).xyz;`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vAux, vW; ${WATER}\n${o.glow ? 'uniform float uGlow;' : ''}`)
      .replace('#include <color_fragment>', `#include <color_fragment>\n${o.color || ''}`).replace('#include <roughnessmap_fragment>', `#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,.75,step(vAux.x,-.01));`)
      .replace('#include <emissivemap_fragment>', `vec3 wn=inverseTransformDirection(normal,viewMatrix), vd=normalize(cameraPosition-vW); float fr=pow(1.-clamp(abs(dot(wn,vd)),0.,1.),3.);
      float ey=step(vAux.x,-.01); fr*=1.-ey*.92; float ca=cauL(vW.xz*.34+vW.y*.12)*smoothstep(-.1,.7,wn.y)*uCau*(1.-ey);
      totalEmissiveRadiance+=diffuseColor.rgb*(uSunC*ca*${(o.cau ?? 0.9).toFixed(2)}+max(vAux.x,0.)*${o.glow ? 'uGlow' : '1.'}+ey*.22+${(o.self || 0).toFixed(2)})+uTop*fr*${(o.rim ?? 0.35).toFixed(2)};
      ${o.pearl ? 'totalEmissiveRadiance+=fr*.4*(.5+.5*cos(6.28*(vec3(0.,.33,.67)+fr*.9+wn.y*.4+.15))); diffuseColor.rgb=mix(diffuseColor.rgb,vec3(1.,.93,.97),.1);' : ''}
      float wd=abs(distance(vW,uWave.xyz)-uWave.w*16.); if(uWave.w>0.) totalEmissiveRadiance+=diffuseColor.rgb*exp(-wd*wd*.25)*(1.-uWave.w*.5)*1.6;`)
      .replace('#include <fog_fragment>', `float fd=distance(vW,cameraPosition), ff=1.-exp(-pow(fd*uFog,1.35)); gl_FragColor.rgb=mix(gl_FragColor.rgb,waterCol(normalize(vW-cameraPosition)),ff);`);
  };
  m.customProgramCacheKey = () => JSON.stringify(o, (k, v) => (k === 'glow' ? 1 : v)); return m;
}
export const mat = (o = {}) => patch(new T.MeshStandardMaterial({ vertexColors: true, roughness: o.rough ?? 0.62, metalness: o.metal || 0, side: o.two === false ? T.FrontSide : T.DoubleSide, transparent: !!o.alpha, opacity: o.alpha || 1, depthWrite: !o.alpha, envMapIntensity: o.env ?? 0.8 }), o);
export const MAT = { skin: mat({ rough: 0.55, self: 0.2, rim: 0.25 }), fish: mat({ rough: 0.4, beat: 7, len: 2.2, self: 0.14 }), slow: mat({ rough: 0.5, beat: 2.6, len: 1.1, self: 0.18, rim: 0.28 }), stone: mat({ rough: 0.85, two: false }), pearl: mat({ rough: 0.22, pearl: 1 }), gold: mat({ rough: 0.34, metal: 0.45, env: 1.5, self: 0.22 }), weed: mat({ rough: 0.6, beat: 1.1, len: 0.2 }), jelly: mat({ alpha: 0.62, rough: 0.2, rim: 1.1, beat: 2, len: 0.6 }) };

// ---- builder: shapes with a colour (or a function of place) added into one mesh
const M4 = new T.Matrix4(), E = new T.Euler(), QQ = new T.Quaternion(), V = new T.Vector3(), W = new T.Vector3();
export const place = (x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, sy = s, sz = s) => new T.Matrix4().compose(new T.Vector3(x, y, z), QQ.setFromEuler(E.set(rx, ry, rz, 'YXZ')).clone(), new T.Vector3(s, sy, sz));
export class Make {
  constructor() { this.g = []; }
  // col: 0xrrggbb or f(x,y,z,n,u)->[r,g,b]|hex ; o: m matrix, e own light, sx/sy sway (number or f(x,y,z))
  add(g, col = 0xffffff, o = {}) {
    if (g.index) { /* keep */ } else { const n = g.attributes.position.count, ix = new Uint32Array(n); for (let i = 0; i < n; i++) ix[i] = i; g.setIndex(new T.BufferAttribute(ix, 1)); }
    const P = g.attributes.position; if (!g.attributes.normal) g.computeVertexNormals(); const N = g.attributes.normal, n = P.count, c = new Float32Array(n * 3), a = new Float32Array(n * 3), uu = g.attributes.uu;
    const f = typeof col === 'function' ? col : null, C = f ? null : Array.isArray(col) ? col : rgb(col), val = (v, x, y, z) => (typeof v === 'function' ? v(x, y, z) : v || 0);
    if (o.m) g.applyMatrix4(o.m);
    for (let i = 0; i < n; i++) { const x = P.getX(i), y = P.getY(i), z = P.getZ(i); let k = C; if (f) { k = f(x, y, z, [N.getX(i), N.getY(i), N.getZ(i)], uu ? uu.getX(i) : 0); if (!Array.isArray(k)) k = rgb(k); } c.set(k, i * 3); a[i * 3] = val(o.e, x, y, z); a[i * 3 + 1] = val(o.sx, x, y, z); a[i * 3 + 2] = val(o.sy, x, y, z); }
    const q = new T.BufferGeometry(); q.setIndex(new T.BufferAttribute(new Uint32Array(g.index.array), 1)); q.setAttribute('position', new T.BufferAttribute(new Float32Array(P.array), 3)); q.setAttribute('normal', new T.BufferAttribute(new Float32Array(N.array), 3)); q.setAttribute('color', new T.BufferAttribute(c, 3)); q.setAttribute('aux', new T.BufferAttribute(a, 3)); this.g.push(q); return this;
  }
  ball(x, y, z, r, col, o = {}) { const [a, b, c] = Array.isArray(r) ? r : [r, r, r], s = o.seg || 16; return this.add(new T.SphereGeometry(1, s, max(6, s * 0.7 | 0)), col, { ...o, m: o.m ? o.m.clone().multiply(place(x, y, z, o.rx, o.ry, o.rz, a, b, c)) : place(x, y, z, o.rx, o.ry, o.rz, a, b, c) }); }
  tube(pts, col, o = {}) { return this.add(tube(pts, o.seg || 12, o.n || 6, o.up), col, o); }
  fin(pts, col, o = {}) { return this.add(fin(pts, o.bow || 0), col, o); }
  lathe(pts, col, o = {}) { return this.add(new T.LatheGeometry(pts.map(([r, y]) => new T.Vector2(r, y)), o.seg || 24), col, o); }
  box(w, h, d, col, o = {}) { return this.add(new T.BoxGeometry(w, h, d, o.n || 1, o.n || 1, o.n || 1), col, o); }
  ring(R, r, col, o = {}) { return this.add(new T.TorusGeometry(R, r, o.seg || 8, o.n || 36, o.arc || TAU), col, o); }
  // eyes that look kind: white, iris, pupil, a spark of light; facing (dx,dy,dz)
  eye(x, y, z, r, d, iris = 0x3a7bd0, o = {}) {
    const l = hypot(...d), [a, b, c] = d.map((v) => v / l), s = { seg: 14, m: o.m }; s.e = -1; this.ball(x, y, z, r, 0xf4f6fa, s);
    this.ball(x + a * r * 0.42, y + b * r * 0.42, z + c * r * 0.42, r * 0.68, iris, s); this.ball(x + a * r * 0.68, y + b * r * 0.68, z + c * r * 0.68, r * 0.46, 0x0a0a14, s);
    return this.ball(x + a * r * 1.0, y + b * r + r * 0.34, z + c * r * 1.0 + (abs(c) < 0.5 ? r * 0.25 : 0), r * 0.19, 0xffffff, { ...s, e: 0.5, seg: 8 });
  }
  geo() { const g = mergeGeometries(this.g); this.g.length = 0; return g; }
  mesh(m = MAT.skin, sh = true) { const q = new T.Mesh(this.geo(), m); q.castShadow = sh; q.receiveShadow = sh; return q; }
}
const cr = (a, b, c, d, t) => 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t * t * t);
// a soft limb through points [x,y,z,rx,ry]; section flattened by rx (sideways) and ry
export function tube(P, seg = 12, sub = 6, up) {
  const L = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < sub; k++) { const t = k / sub, a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(P.length - 1, i + 2)]; L.push([0, 1, 2, 3, 4].map((j) => { const g = (q) => q[j] ?? q[3], v = cr(g(a), g(b), g(c), g(d), t); return j > 2 ? max(0.001, v) : v; })); }
  const e = P[P.length - 1]; L.push([e[0], e[1], e[2], e[3], e[4] ?? e[3]]);
  const n = L.length, pos = [], uu = [], ix = [], dir = [P[P.length - 1][0] - P[0][0], P[P.length - 1][1] - P[0][1], P[P.length - 1][2] - P[0][2]]; const ref = up ? new T.Vector3(...up) : abs(dir[1]) > hypot(dir[0], dir[2]) ? new T.Vector3(0, 0, 1) : new T.Vector3(0, 1, 0);
  for (let i = 0; i < n; i++) {
    const a = L[max(0, i - 1)], b = L[min(n - 1, i + 1)]; V.set(b[0] - a[0], b[1] - a[1], b[2] - a[2]).normalize(); const s = W.crossVectors(ref, V).normalize().clone(), u = new T.Vector3().crossVectors(V, s);
    for (let k = 0; k < seg; k++) { const q = k / seg * TAU, c = cos(q) * L[i][3], d = sin(q) * L[i][4]; pos.push(L[i][0] + s.x * c + u.x * d, L[i][1] + s.y * c + u.y * d, L[i][2] + s.z * c + u.z * d); uu.push(i / (n - 1)); }
    if (i) for (let k = 0; k < seg; k++) { const o = (i - 1) * seg, k2 = (k + 1) % seg; ix.push(o + k, o + k2, o + seg + k, o + k2, o + seg + k2, o + seg + k); }
  }
  for (const [i, f] of [[0, 1], [n - 1, 0]]) { const o = i * seg, c = pos.length / 3; pos.push(L[i][0], L[i][1], L[i][2]); uu.push(i ? 1 : 0); for (let k = 0; k < seg; k++) { const k2 = (k + 1) % seg; if (f) ix.push(c, o + k2, o + k); else ix.push(c, o + k, o + k2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uu', new T.Float32BufferAttribute(uu, 1)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
// a fin: closed outline [x,y] smoothed, in the xy plane, bowed a little
export function fin(P, bow = 0) {
  const c = new T.SplineCurve([...P, P[0]].map(([x, y]) => new T.Vector2(x, y))), q = c.getPoints(P.length * 5); q.pop(); let cx = 0, cy = 0; for (const p of q) { cx += p.x / q.length; cy += p.y / q.length; }
  const pos = [], ix = [], uu = [], R = 4, n = q.length; pos.push(cx, cy, bow); uu.push(0); for (let r = 1; r <= R; r++) for (const p of q) { const t = r / R; pos.push(mix(cx, p.x, t), mix(cy, p.y, t), bow * (1 - t * t)); uu.push(t); }
  for (let k = 0; k < n; k++) { const k2 = (k + 1) % n; ix.push(0, 1 + k, 1 + k2); for (let r = 0; r < R - 1; r++) { const a = 1 + r * n; ix.push(a + k, a + n + k, a + k2, a + k2, a + n + k, a + n + k2); } }
  const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setAttribute('uu', new T.Float32BufferAttribute(uu, 1)); g.setIndex(ix); g.computeVertexNormals(); return g;
}
export const group = (...c) => { const g = new T.Group(); g.add(...c); return g; };
export const many = (geo, m, list, shadow = true) => { const q = new T.InstancedMesh(geo, m, list.length); list.forEach((x, i) => q.setMatrixAt(i, x)); q.castShadow = shadow; q.receiveShadow = true; q.computeBoundingSphere(); return q; };
// shiny points: bubbles, sparks, dust
export function points(n, size, color, soft = 1) {
  const g = new T.BufferGeometry(), p = new Float32Array(n * 3).fill(-999), a = new Float32Array(n * 4); g.setAttribute('position', new T.BufferAttribute(p, 3)); g.setAttribute('q', new T.BufferAttribute(a, 4));
  const m = new T.ShaderMaterial({ transparent: true, depthWrite: false, blending: soft ? T.AdditiveBlending : T.NormalBlending, uniforms: { uS: { value: size }, uH: { value: 800 } }, vertexShader: `attribute vec4 q; varying vec4 vQ; uniform float uS,uH; void main(){ vQ=q; vec4 v=modelViewMatrix*vec4(position,1.); gl_Position=projectionMatrix*v; gl_PointSize=clamp(uS*q.w*uH/max(-v.z,.3),0.,90.); }`,
    fragmentShader: soft ? `varying vec4 vQ; void main(){ float d=length(gl_PointCoord-.5)*2.; float a=exp(-d*d*5.)*step(d,1.); gl_FragColor=vec4(vQ.rgb*a*1.6,a); }` : `varying vec4 vQ; void main(){ vec2 p=gl_PointCoord*2.-1.; float d=length(p); if(d>1.) discard; float r=smoothstep(.62,.97,d)*.75, h=smoothstep(.3,.0,length(p-vec2(-.38,-.4))); gl_FragColor=vec4(vQ.rgb*(.55+r)+h,.1+r*.7+h); }` });
  const q = new T.Points(g, m); q.frustumCulled = false; q.userData = { p, a, i: 0, n, c: rgb(color) }; return q;
}
export { T };
