// Fiocca, the white owl who carries Virginia when she flies: our own character, white with lilac wing tips, blue eyes, a lilac
// scarf and a gold star on her forehead. In free flight the thing that is steered is the owl; the camera follows her.
// Bones (kind 11 in rigPose, sh_scene.js): 1, 2 inner wings (right, left), 3, 4 outer wings, 5 tail, 6 head.
const OW = { on: false, want: false, i: 0, x: 0, y: 0, z: 0, d: 0, ph: 0, amp: 0.5, roll: 0, pit: 0, yaw: 0, turn: 0, cam: [0, 0, 0] };
function owlFigure(mb, lod) {
  const W = 0xf4f6fb, G = 0xc3cbdc, L = 0xb39ae6, h = lod ? 0.075 : 0.034, bars = (x, y, z) => (sin(z * 19 + 2.2 * cos(x * 13)) > 0.72 && y > -0.05 && z < 0.45 ? G : W), P = [], q = { c: bars, s: FUR, k: 0.16 };
  P.push(orb([0, 0, 0], [0.37, 0.34, 0.62], q), orb([0, 0.02, 0.38], [0.33, 0.33, 0.34], q), orb([0, 0.02, -0.5], [0.24, 0.17, 0.34], q));
  for (const s of [1, -1]) P.push(orb([s * 0.3, 0.14, 0.14], [0.17, 0.12, 0.3], q), orb([s * 0.14, -0.3, -0.28], [0.1, 0.11, 0.17], { c: W, s: FUR, k: 0.08 }));
  const H = { s: FUR, b: 6, k: 0.06 }; P.push(orb([0, 0.27, 0.72], [0.33, 0.31, 0.3], { ...H, c: W }));
  for (const s of [1, -1]) P.push(orb([s * 0.135, 0.28, 0.93], [0.155, 0.17, 0.075], { ...H, k: 0.03, c: (x, y) => (hypot(x - s * 0.135, y - 0.28) > 0.125 ? G : 0xffffff) }), capsule([s * 0.17, 0.5, 0.74], [s * 0.25, 0.64, 0.68], 0.07, 0.03, { ...H, c: L }));
  P.push(form([-0.45, -0.12, 0.3, 0.45, 0.45, 0.75], (x, y, z) => { const a = (y - 0.14) * 0.5 + (z - 0.53) * 0.87, b = (y - 0.14) * 0.87 - (z - 0.53) * 0.5; return hypot(hypot(x, b) - 0.31, a) - 0.065; }, { c: (x, y) => (floor(atan2(x, y) * 4) % 2 ? L : 0xe9defc), s: WOOL, k: 0.01 }));
  sdfMesh(mb, P, h);
  for (const s of [1, -1]) { // eyes, big and blue
    const e = [s * 0.135, 0.3, 0.985]; rig(mb, 0x4aa6ea, EYE, 6); egg(mb, e, 0.083, 0.088, 0.045, 14, 8); rig(mb, 0x0a0c14, EYE, 6); egg(mb, [e[0], e[1], e[2] + 0.018], 0.05, 0.054, 0.037, 12, 7); rig(mb, 0xffffff, SHINE, 6); egg(mb, [e[0] + 0.024, e[1] + 0.03, e[2] + 0.046], 0.015, 0.015, 0.01, 6, 4);
    rig(mb, 0xe8a23a, LEATHER); for (const o of [-0.035, 0.035]) rod(mb, [s * 0.14 + o, -0.38, -0.34], [s * 0.14 + o * 1.5, -0.4, -0.5], 0.03, 0.018, 6);
  }
  rig(mb, 0xe8a23a, LEATHER, 6); rod(mb, [0, 0.25, 0.99], [0, 0.15, 1.055], 0.05, 0.012, 8); rig(mb, 0xffcf4a, METAL, 6); star(mb, [0, 0.5, 0.965], 0.085, 0.037, 0.03);
  // a feather from a to b: a long flat leaf, w wide, its tip in another colour
  const plume = (a, b, w, c1, c2, bone) => {
    const d = vnorm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = vnorm(vcross([0, 1, 0], d)), N = lod ? 3 : 6, row = [], n = vcross(d, s);
    for (const u of [1, -1]) { let p = null; for (let i = 0; i <= N; i++) { const t = i / N, k = w * (0.55 + 0.45 * sin(PI * min(1, t * 1.25))) * (t > 0.82 ? sqrt(max(0, 1 - ((t - 0.82) / 0.18) ** 2)) + 0.03 : 1); rig(mb, t > 0.68 ? c2 : c1, FUR, bone); const r = [-1, 0, 1].map((e) => mb.v(...[0, 1, 2].map((j) => a[j] + (b[j] - a[j]) * t + s[j] * e * k + n[j] * u * (e ? 0.004 : 0.022)), ...[0, 1, 2].map((j) => n[j] * u + s[j] * e * 0.25))); if (p) for (let e = 0; e < 2; e++) mb.quad(p[e], p[e + 1], r[e + 1], r[e]); p = r; } }
  };
  for (const s of [1, -1]) {
    const I = s > 0 ? 1 : 2, O = s > 0 ? 3 : 4, n = lod ? 5 : 9;
    rig(mb, W, FUR, I); egg(mb, [s * 0.72, 0.17, 0.2], 0.52, 0.085, 0.17, 12, 7); rig(mb, W, FUR, O); egg(mb, [s * 1.52, 0.17, 0.2], 0.5, 0.07, 0.14, 12, 7);
    for (let i = 0; i < n; i++) { const t = i / (n - 1), x = s * (0.34 + 0.86 * t); plume([x, 0.15, 0.2], [x + s * 0.12 * t, 0.1, -0.62 - 0.1 * t], 0.11 * 9 / n, i % 2 ? W : 0xe6eaf4, G, I); plume([x, 0.19, 0.22], [x + s * 0.06, 0.17, -0.22], 0.1 * 9 / n, W, 0xe2e7f2, I); }
    for (let i = 0; i < n; i++) { const t = i / (n - 1), a = -1.5 + 1.62 * t, x = s * (1.2 + 0.72 * t), l = 0.82 + 0.22 * sin(PI * t); plume([x, 0.15, 0.2], [x + s * l * cos(a), 0.11, 0.2 + l * sin(a)], 0.115 * 9 / n, i % 2 ? W : 0xe6eaf4, L, O); plume([x, 0.19, 0.2], [x + s * 0.42 * cos(a), 0.17, 0.2 + 0.42 * sin(a)], 0.1 * 9 / n, W, 0xe2e7f2, O); }
  }
  for (let i = 0; i < 7; i++) { const a = (i - 3) * 0.17; plume([0, 0.02, -0.66], [0.78 * sin(a), 0.0, -0.66 - 0.72 * cos(a)], 0.12, i % 2 ? W : 0xe6eaf4, L, 5); }
}
// the saddle cloth, and the ring that keeps her afloat (nuoto.js)
function owlCloth(mb) { rig(mb, 0x6b3fb0, BROCADE); egg(mb, [0, 0.07, -0.08], 0.31, 0.31, 0.27, 16, 9); rig(mb, GILT, METAL); for (const z of [0.15, -0.31]) for (let i = 0; i < 12; i++) { const a = -0.2 + i / 12 * (PI + 0.4), b = -0.2 + (i + 1) / 12 * (PI + 0.4), p = (t) => [0.335 * cos(t), 0.04 + 0.32 * sin(t), z]; rod(mb, p(a), p(b), 0.018, 0.018, 5); } }
function swimRing(mb) { for (let i = 0; i < 24; i++) { const p = (k) => [0.3 * cos(k / 24 * TAU), 0, 0.3 * sin(k / 24 * TAU)]; rig(mb, i % 6 < 3 ? 0xf05aa0 : 0xfff6fa, LEATHER); rod(mb, p(i), p(i + 1), 0.1, 0.1, 12, false); } }
function putOwl({ type, put }) {
  const all = ALWAYS | NO_BAKE; OW.i = put(type([0, 1].map((l) => { const mb = new MB(1 << 15); owlFigure(mb, l); owlCloth(mb); return mb.build(); }), K.SOLID, QL(60, 40, 30), 1e9, 1e9, 0, all), 0, -900, 0, 1, Q0, rgb(0, 0, 0, 11 / 255));
  const mb = new MB(4096); swimRing(mb); SW.i = put(type([mb.build()], K.SOLID, 1e9, 1e9, 1e9, 0, all), 0, -900, 0, 1, Q0);
}
// write a figure with any attitude; a, b, c, kind: the four bytes of its tint
function poseQ(i, x, y, z, s, q, a, b, c, kind) { kF[0] = x; kF[1] = y; kF[2] = z; kF[3] = s; kF[4] = q[0]; kF[5] = q[1]; kF[6] = q[2]; kF[7] = q[3]; kU[8] = rgb(a, b, c, kind / 255) >>> 0; Q.writeBuffer(bInst, i * 48, kF, 0, 9); }
const qTurn = (q, v) => { const [x, y, z, w] = q, t = [2 * (y * v[2] - z * v[1]), 2 * (z * v[0] - x * v[2]), 2 * (x * v[1] - y * v[0])]; return [v[0] + w * t[0] + y * t[2] - z * t[1], v[1] + w * t[1] + z * t[0] - x * t[2], v[2] + w * t[2] + x * t[1] - y * t[0]]; };

const OW_S = 1.25, OW_D = 7.6, OW_UP = 2.1;
// before the free camera moves: give it the owl's place. True if she is flying now
function owlBefore(asked) {
  const c = OW.cam; if (OW.on && (abs(F[CX] - c[0]) + abs(F[CY] - c[1]) + abs(F[CZ] - c[2]) > 0.05)) OW.on = false; // taken to a viewpoint: the owl waits
  if (!OW.on && (OW.want || asked)) { OW.on = true; const d0 = +OW.want || 1.5; OW.want = false; OW.x = F[CX]; OW.y = F[CY]; OW.z = F[CZ]; OW.d = d0; OW.roll = OW.turn = 0; OW.pit = F[PIT]; OW.yaw = PI - F[YAW]; }
  if (OW.on) { F[CX] = OW.x; F[CY] = OW.y; F[CZ] = OW.z; } return OW.on;
}
function owlAfter(dt) {
  if (!OW.on) return; OW.x = F[CX]; OW.y = F[CY]; OW.z = F[CZ]; const a = F[YAW], p = F[PIT] * 0.8, cp = cos(p), want = angd(PI - a, OW.yaw), v = hypot(F[VX], F[VY], F[VZ]);
  OW.yaw += want; OW.turn += (clamp(want / max(dt, 1e-3), -2, 2) - OW.turn) * (1 - exp(-dt * 4)); OW.roll += (clamp(-OW.turn * 0.55, -0.75, 0.75) - OW.roll) * (1 - exp(-dt * 4)); OW.pit += (clamp(v > 2 ? atan2(F[VY], hypot(F[VX], F[VZ])) : 0, -0.8, 0.8) - OW.pit) * (1 - exp(-dt * 3));
  // wings: beating when she climbs, starts or hovers, spread when she glides
  const work = v < 3 ? 0.8 : clamp(0.42 + F[VY] * 0.06, 0.16, 1); OW.amp += (work - OW.amp) * (1 - exp(-dt * 2)); OW.ph = (OW.ph + dt * (0.55 + 0.9 * OW.amp)) % 1;
  // the camera, behind and above, closer where something is in the way
  let d = 1; for (let q = 1; q <= OW_D; q += 0.6) { const X = OW.x - sin(a) * cp * q, Z = OW.z + cos(a) * cp * q, Y = OW.y - sin(p) * q + OW_UP * q / OW_D; surfaceAt(X, Z, Y + 0.3); if (COL[0] - 0.3 > Y + 0.8) break; d = q; }
  OW.d += (d - OW.d) * (1 - exp(-dt * (d < OW.d ? 9 : 2.2))); const q = OW.d, X = OW.x - sin(a) * cp * q, Z = OW.z + cos(a) * cp * q; let Y = OW.y - sin(p) * q + OW_UP * min(1, q / OW_D * 1.25); surfaceAt(X, Z, Y + 0.3); Y = max(Y, min(COL[0], Y + 1.2), 0.6);
  F[CX] = X; F[CY] = Y; F[CZ] = Z; OW.cam = [F[CX], F[CY], F[CZ]];
}
// where she is drawn, with Virginia on her back (from moveKids)
function owlPose(dt) {
  const q = qMul(qYaw(OW.yaw), qMul(qAxis(1, 0, 0, -OW.pit), qAxis(0, 0, 1, OW.roll))), b = -0.11 * OW.amp * sin(OW.ph * TAU), o = qTurn(q, [0, b * OW_S, 0]); poseQ(OW.i, OW.x + o[0], OW.y + o[1], OW.z + o[2], OW_S, q, OW.ph, OW.amp, 0, 11);
  const r = qTurn(q, [0, (b + 0.43) * OW_S - 0.52, -0.1]); Object.assign(HERO, { v: 0, air: false, swim: false, leap: null, x: OW.x, y: OW.y, z: OW.z, fy: OW.y }); poseQ(HERO.i, OW.x + r[0], OW.y + r[1], OW.z + r[2], 1.04, q, OW.ph, clamp(hypot(F[VX], F[VZ]) / 40, 0, 1), HERO.joy > 0 ? 1 : 0, 9); if (HERO.joy > 0) HERO.joy -= dt; OW.out = true;
}
function owlHide() { if (OW.out) { OW.out = false; hideAt(OW.i); hideAt(HERO.i); } }

// ---- the stick: always on the screen, at the left; it walks, swims, flies and drives the sleigh, slantwise too
function stickUp() {
  const S = $('js'), N = $('jk'); let id = -1;
  const put = (e) => { const r = S.getBoundingClientRect(), R = r.width * 0.34; let X = (e.clientX - r.left - r.width / 2) / R, Y = (e.clientY - r.top - r.height / 2) / R; if (rot.matches) [X, Y] = [Y, -X]; const l = hypot(X, Y), m = max(1, l); JOY.x = l < 0.14 ? 0 : X / m; JOY.y = l < 0.14 ? 0 : Y / m; JOY.on = true; };
  S.addEventListener('pointerdown', (e) => { e.preventDefault(); if (menu || id >= 0) return; id = e.pointerId; try { S.setPointerCapture(id); } catch {} put(e); });
  S.addEventListener('pointermove', (e) => { if (e.pointerId === id) put(e); });
  const end = (e) => { if (e.pointerId === id) { id = -1; JOY.on = false; JOY.x = JOY.y = 0; } }; for (const n of ['pointerup', 'pointercancel', 'lostpointercapture']) S.addEventListener(n, end); S.addEventListener('contextmenu', (e) => e.preventDefault());
  let was = ''; return () => { const s = JOY.on ? `translate(${(JOY.x * 34).toFixed(0)}%, ${(JOY.y * 34).toFixed(0)}%)` : ''; if (s !== was) { was = s; N.style.transform = s; S.classList.toggle('on', JOY.on); } };
}
