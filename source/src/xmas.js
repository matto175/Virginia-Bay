// Natale a Virginia Bay: the great tree, the crib, avenue lights, snowmen, presents, Father Christmas's sleigh.
// Two vertex-coloured materials carry all of it: M.PAINT (matt or satin paint) and M.GLOW (a light that shines by itself),
// both with the colour in the vertex params, sRGB bytes. M.REIN is paint from a small palette with moving parts (sh_scene.js).
const ink = (mb, hex, mat = M.PAINT) => { mb.mat = mat; mb.ea = hex >> 16; mb.eb = hex >> 8 & 255; mb.ec = hex & 255; return mb; };
const RED = 0xc8202a, GREEN = 0x1f6b35, CREAM = 0xf6eeda, SNOW = 0xf2f6ff, WOOD = 0x7a5230, WOOD2 = 0x5e3d22, SKIN = 0xe9b48f, INK = 0x1c1a20, GILT = 0xe8b53c, STRAW = 0xd9b45a, WARM = 0xffc878;
const BULBS = [0xff4a3a, 0xffc24a, 0x4ade6a, 0x5aa8ff, 0xff6ad0, 0xffe9c0];
// rod from a to b, radius r0 to r1, rounded or flat ends
function rod(mb, a, b, r0, r1 = r0, sides = 8, round = true) {
  const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hypot(...d), y = vnorm(d), x = vnorm(vcross(abs(y[1]) > 0.9 ? [1, 0, 0] : [0, 1, 0], y)), z = vcross(x, y);
  const ring = (r, t, ny, nr) => { const i0 = mb.nv; for (let s = 0; s <= sides; s++) { const an = s / sides * TAU, c = cos(an), sn = sin(an), P = (k) => x[k] * c + z[k] * sn; mb.v(a[0] + P(0) * r + y[0] * t, a[1] + P(1) * r + y[1] * t, a[2] + P(2) * r + y[2] * t, P(0) * nr + y[0] * ny, P(1) * nr + y[1] * ny, P(2) * nr + y[2] * ny); } return i0; };
  const join = (p, q) => { for (let s = 0; s < sides; s++) mb.quad(p + s, p + s + 1, q + s + 1, q + s); };
  if (round) join(ring(r0 * 0.05, -r0 * 0.55, -1, 0.1), ring(r0, 0, -0.2, 1)); else join(ring(0.001, 0, -1, 0), ring(r0, 0, -1, 0));
  join(ring(r0, 0, 0, 1), ring(r1, L, 0, 1));
  if (round) join(ring(r1, L, 0.2, 1), ring(r1 * 0.05, L + r1 * 0.55, 1, 0.1)); else join(ring(r1, L, 1, 0), ring(0.001, L, 1, 0));
}
// ellipsoid at c
function egg(mb, c, rx, ry = rx, rz = rx, sides = 10, rows = 7) {
  let prev = -1;
  for (let j = 0; j <= rows; j++) {
    const b = -PI / 2 + PI * j / rows, cb = max(cos(b), 1e-3), sb = sin(b), i0 = mb.nv;
    for (let s = 0; s <= sides; s++) { const an = s / sides * TAU, X = cb * cos(an), Z = cb * sin(an); mb.v(c[0] + X * rx, c[1] + sb * ry, c[2] + Z * rz, X / rx, sb / ry, Z / rz); }
    if (prev >= 0) for (let s = 0; s < sides; s++) mb.quad(prev + s, prev + s + 1, i0 + s + 1, i0 + s);
    prev = i0;
  }
}
const bulb = (mb, x, y, z, r, i) => { ink(mb, BULBS[((i % BULBS.length) + BULBS.length) % BULBS.length], M.GLOW); egg(mb, [x, y, z], r, r, r, 4, 2); };
// steady light (does not twinkle): marked by its occlusion value
const steady = (mb, hex, f) => { ink(mb, hex, M.GLOW); mb.ao = 0.4; f(); mb.ao = 1; };
// flat-faceted star facing +z and -z: n points, outer and inner radius, half depth
function star(mb, c, R, r, dep, n = 5) {
  const P = (i) => { const a = PI / 2 + i * PI / n, q = i % 2 ? r : R; return [c[0] + q * cos(a), c[1] + q * sin(a), c[2]]; };
  for (let i = 0; i < 2 * n; i++) for (const s of [1, -1]) {
    const a = P(i), b = P(i + 1), t = [c[0], c[1], c[2] + s * dep], N = vcross([b[0] - a[0], b[1] - a[1], 0], [t[0] - a[0], t[1] - a[1], t[2] - a[2]]), k = N[2] * s < 0 ? -1 : 1;
    mb.tri(...[a, b, t].map((p) => mb.v(p[0], p[1], p[2], N[0] * k, N[1] * k, N[2] * k)));
  }
}
function wreath(mb, x, y, z, R) {
  for (let i = 0; i < 12; i++) { const a = i / 12 * TAU, b = (i + 1) / 12 * TAU; ink(mb, i & 1 ? 0x2a7a3c : GREEN); rod(mb, [x + R * cos(a), y + R * sin(a), z], [x + R * cos(b), y + R * sin(b), z], R * 0.27, R * 0.27, 6, false); if (i % 3 === 1) { ink(mb, RED); egg(mb, [x + R * cos(a), y + R * sin(a), z + R * 0.26], R * 0.12, R * 0.12, R * 0.12, 5, 3); } }
  ink(mb, RED); for (const s of [1, -1]) { egg(mb, [x + s * R * 0.32, y - R, z + R * 0.3], R * 0.3, R * 0.18, R * 0.1, 7, 4); rod(mb, [x, y - R, z + R * 0.3], [x + s * R * 0.3, y - R * 1.75, z + R * 0.3], R * 0.08, R * 0.12, 5); }
  egg(mb, [x, y - R, z + R * 0.34], R * 0.13);
}

// the great tree on the podium: tiers of boughs, a spiral of ribbon, baubles, strings of lights, a star
const TREE = { y: 44.5, H: 78, R: 18 };
const treeR = (t) => TREE.R * pow(1 - t, 0.9) * (0.8 + 0.2 * (1 - (t * 11) % 1)) + 0.25; // sawtooth: each tier overhangs the next
function meshGreatTree() {
  const mb = new MB(1 << 16), rng = RNG(2412), { H } = TREE, NT = 11;
  ink(mb, WOOD2); rod(mb, [0, -0.6, 0], [0, 9, 0], 2.2, 1.6, 12, false);
  mb.mat = M.CORE; mb.ea = mb.eb = mb.ec = 0;
  for (let i = 0; i < NT; i++) {
    const t0 = i / NT, y0 = 5 + t0 * (H - 5), y1 = 5 + (i + 1.25) / NT * (H - 5), r0 = treeR(t0 + 1e-4) * 0.8, r1 = i === NT - 1 ? 0.1 : treeR((i + 0.99) / NT) * 0.55;
    mb.lathe([[r1 * 0.5, y0 + 1.6], [r0, y0], [r1, min(y1, H)]], { seg: 28, ao: () => 0.5 });
  }
  const n = QL(13000, 9000, 5600), k = 1.2 * sqrt(13000 / n);
  for (let i = 0; i < n; i++) {
    const t = 1 - sqrt(rng() * 0.998 + 0.002), a = rng() * TAU, c = cos(a), s = sin(a), r = treeR(t) * (0.84 + 0.18 * rng()), y = 5 + t * (H - 5) - 0.5, droop = -0.25 - 0.35 * rng();
    const o = vnorm([c, droop, s]), rt = [-s, 0, c], N = vnorm([c, 0.55, s]), w = (0.85 + 0.5 * rng()) * k * (1 - 0.45 * t), h = w * 1.25;
    mb.mat = M.LEAF + LT.PINE; mb.ec = rng() * 255 | 0;
    mb.card([c * r, y, s * r], [rt[0] * w, rt[1] * w, rt[2] * w], [o[0] * h, o[1] * h, o[2] * h], N, 0.25 + 0.75 * rng());
  }
  return mb.build();
}
function meshTreeTrim() {
  const mb = new MB(1 << 15), rng = RNG(77), { H } = TREE, at = (t, a, out) => { const r = treeR(t) + out; return [r * cos(a), 4.6 + t * (H - 5), r * sin(a)]; };
  const TOYS = [RED, GILT, 0xe6ecf6, 0x7b3fc0, 0x2c62c8, RED];
  for (let i = 0; i < 340; i++) { const t = 0.96 * (1 - sqrt(1 - rng() * 0.97)), a = i * 2.39996, r = (0.85 - 0.45 * t) * (0.8 + 0.4 * rng()), p = at(t, a, 0.15); ink(mb, TOYS[i % 6]); egg(mb, [p[0], p[1] - r, p[2]], r, r, r, 10, 7); ink(mb, GILT); rod(mb, p, [p[0], p[1] + 0.12, p[2]], r * 0.2, r * 0.2, 6, false); }
  // lights along a spiral of 15 turns, evenly spaced
  let a = 0, t = 0.005, i = 0; while (t < 0.975) { const p = at(t, a, 0.3); bulb(mb, p[0], p[1], p[2], 0.33, i++); const da = 1.6 / treeR(t); a += da; t += da / TAU / 15; }
  // ribbon, going round the other way
  ink(mb, RED); let pr = -1; const SN = 420;
  for (let j = 0; j <= SN; j++) { const tt = 0.02 + 0.93 * j / SN, an = -tt * TAU * 6.5, p = at(tt, an, 0.42), w = 0.6 * (1 - 0.4 * tt), c = cos(an), s = sin(an), A = mb.v(p[0], p[1] - w, p[2], c, 0.2, s), B = mb.v(p[0], p[1] + w, p[2], c, 0.2, s); if (pr >= 0) mb.quad(pr, A, B, pr + 1); pr = A; }
  steady(mb, 0xffd766, () => { star(mb, [0, H + 3.6, 0], 5, 2.1, 1.1); });
  return mb.build();
}
function meshGift(c1, c2) {
  const mb = new MB(512); ink(mb, c1); mb.box(-0.5, 0, -0.5, 0.5, 0.72, 0.5, 0.03); mb.box(-0.54, 0.7, -0.54, 0.54, 0.88, 0.54, 0.03);
  ink(mb, c2); mb.box(-0.09, 0, -0.56, 0.09, 0.9, 0.56, 0.01); mb.box(-0.56, 0, -0.09, 0.56, 0.9, 0.09, 0.01);
  for (const s of [1, -1]) { egg(mb, [s * 0.2, 1.0, 0], 0.2, 0.11, 0.09, 8, 5); egg(mb, [0, 1.0, s * 0.18], 0.08, 0.1, 0.17, 8, 5); } egg(mb, [0, 1.0, 0], 0.09);
  return mb.build();
}
function meshChute() { // a striped parachute above a present
  const mb = new MB(1024);
  for (let g = 0; g < 8; g++) { ink(mb, g & 1 ? CREAM : RED); mb.lathe([[1.5, 3], [1.42, 3.45], [1.05, 3.9], [0.5, 4.15], [0, 4.2]], { seg: 2, a0: g / 8 * TAU, a1: (g + 1) / 8 * TAU, crease: 80 }); mb.lathe([[0, 4.12], [0.5, 4.07], [1.05, 3.84], [1.4, 3.42], [1.5, 3]], { seg: 2, a0: g / 8 * TAU, a1: (g + 1) / 8 * TAU, crease: 80 }); const a = g / 8 * TAU; ink(mb, CREAM); rod(mb, [0, 0.95, 0], [1.48 * cos(a), 3, 1.48 * sin(a)], 0.012, 0.012, 3, false); }
  return mb.build();
}
function meshCandy() { // candy cane, 8 m
  const mb = new MB(2048), P = [], N = 34; for (let i = 0; i <= N; i++) { const l = i / N * 10.4; P.push(l < 6.6 ? [0, l, 0] : [1.25 - 1.25 * cos((l - 6.6) / 1.25), 6.6 + 1.25 * sin((l - 6.6) / 1.25), 0]); }
  for (let i = 0; i < N; i++) { ink(mb, i % 2 ? RED : CREAM); rod(mb, P[i], P[i + 1], 0.42, 0.42, 12, i === N - 1); }
  wreath(mb, 0, 4.6, 0.42, 0.75);
  return mb.build();
}
function meshSnowman(v) {
  const mb = new MB(1024), sc = [RED, 0x2c62c8, 0x7b3fc0][v]; ink(mb, SNOW); egg(mb, [0, 0.42, 0], 0.55, 0.5, 0.55, 14, 9); egg(mb, [0, 1.12, 0], 0.4, 0.38, 0.4, 14, 9); egg(mb, [0, 1.65, 0], 0.27, 0.26, 0.27, 14, 9);
  ink(mb, INK); for (const s of [1, -1]) egg(mb, [s * 0.09, 1.71, 0.235], 0.033); for (let i = -2; i <= 2; i++) egg(mb, [i * 0.045, 1.55 + abs(i) * 0.013, 0.245], 0.016, 0.016, 0.016, 5, 3); for (let i = 0; i < 3; i++) egg(mb, [0, 0.96 + i * 0.15, 0.4 - abs(i - 1) * 0.02], 0.035);
  ink(mb, 0xf08024); rod(mb, [0, 1.64, 0.25], [0, 1.62, 0.52], 0.045, 0.006, 7);
  ink(mb, sc); mb.lathe([[0.24, 1.36], [0.3, 1.4], [0.29, 1.47], [0.2, 1.5]], { seg: 14 }); rod(mb, [0.12, 1.42, 0.25], [0.18, 1.0, 0.4], 0.05, 0.06, 6);
  if (v === 1) { mb.lathe([[0.28, 1.74], [0.28, 1.83], [0.2, 1.98], [0, 2.05]], { seg: 14 }); ink(mb, CREAM); egg(mb, [0, 2.08, 0], 0.08); } else { ink(mb, INK); mb.lathe([[0.001, 1.83], [0.36, 1.83], [0.36, 1.87], [0.23, 1.88], [0.22, 2.2], [0, 2.2]], { seg: 14 }); ink(mb, sc); mb.lathe([[0.235, 1.88], [0.235, 1.95]], { seg: 14 }); }
  ink(mb, WOOD2); for (const s of [1, -1]) { rod(mb, [s * 0.33, 1.2, 0], [s * 0.85, 1.55, 0.08], 0.025, 0.015, 5); rod(mb, [s * 0.7, 1.45, 0.05], [s * 0.72, 1.65, 0.1], 0.013, 0.008, 4); }
  return mb.build();
}

// avenue lamps: both sides of every avenue, spaced as in layout.js
const LAMP = { w: LAMP_W, h: 4.35 };
function meshLamp(lod) {
  const mb = new MB(1024), n = lod ? 5 : 8; ink(mb, 0x23282e);
  rod(mb, [0, 0, 0], [0, 0.5, 0], 0.17, 0.1, n, false); rod(mb, [0, 0.5, 0], [0, LAMP.h - 0.35, 0], 0.055, 0.045, n, false); mb.lathe([[0.001, LAMP.h - 0.36], [0.17, LAMP.h - 0.33], [0.2, LAMP.h - 0.28], [0, LAMP.h - 0.27]], { seg: n });
  steady(mb, WARM, () => mb.lathe([[0.14, LAMP.h - 0.28], [0.21, LAMP.h + 0.16]], { seg: 6, flat: true }));
  ink(mb, 0x23282e); mb.lathe([[0.27, LAMP.h + 0.15], [0.09, LAMP.h + 0.36], [0, LAMP.h + 0.5]], { seg: 6, flat: true }); ink(mb, SNOW); egg(mb, [0, LAMP.h + 0.29, 0], 0.22, 0.13, 0.22, 8, 5);
  if (!lod) wreath(mb, 0, 3.15, 0.06, 0.3);
  return mb.build();
}
function meshSwag() { // a string of coloured lights across the avenue, along x
  const mb = new MB(1024), N = 22, P = (i) => { const u = i / N * 2 - 1; return [u * LAMP.w, LAMP.h + 0.1 - 1.05 * (1 - u * u), 0]; };
  for (let i = 0; i < N; i++) { ink(mb, 0x15301c); rod(mb, P(i), P(i + 1), 0.018, 0.018, 3, false); if (i) { const p = P(i); bulb(mb, p[0], p[1] - 0.1, p[2], 0.08, i); } }
  return mb.build();
}
// lights on a fir (meshCypress): a spiral and a star
function meshFirLights() {
  const mb = new MB(1024); let i = 0;
  for (let t = 0.04; t < 0.93; t += 0.0145) { const a = t * TAU * 6, r = firR(t) + 0.12; bulb(mb, r * cos(a), 0.5 + t * (FIR_H - 0.9), r * sin(a), 0.085, i++); }
  steady(mb, 0xffd766, () => star(mb, [0, FIR_H + 0.35, 0], 0.62, 0.26, 0.14));
  return mb.build();
}
// lights along the eaves of a villa, from its collision shape: round or square main volume, and the wing
function meshEaves(S) {
  const mb = new MB(2048), D = 0.62, W = [0xffc24a, 0xffe9c0]; let i = 0;
  const lamp = (x, y, z) => { ink(mb, i++ % 4 === 3 ? 0xff4a3a : W[i & 1], M.GLOW); egg(mb, [x, y, z], 0.075, 0.075, 0.075, 4, 2); };
  const rect = (cx, cz, hx, hz, y, keep) => { for (const [ux, uz, L, ox, oz] of [[1, 0, hx, 0, hz], [1, 0, hx, 0, -hz], [0, 1, hz, hx, 0], [0, 1, hz, -hx, 0]]) for (let u = -L; u <= L; u += D) { const x = cx + ux * u + ox, z = cz + uz * u + oz; if (keep(x, z)) lamp(x, y, z); } };
  const o = 0.42, inMain = (x, z) => (S[0] > 0 ? hypot(x, z) < S[0] + o - 0.01 : abs(x) < S[1] + o - 0.01 && abs(z) < S[2] + o - 0.01), y = (h) => h - 0.55;
  if (S[0] > 0) { const n = ceil(TAU * (S[0] + o) / D); for (let k = 0; k < n; k++) lamp((S[0] + o) * cos(k / n * TAU), y(S[3]), (S[0] + o) * sin(k / n * TAU)); } else rect(0, 0, S[1] + o, S[2] + o, y(S[3]), () => true);
  if (S[6] > 0 && S[7] > 0) rect(S[4], S[5], S[6] + o, S[7] + o, y(S[8]), (x, z) => !inMain(x, z));
  return mb.build();
}
function meshDomeLights(R) { // lights up the ribs of a glass dome (profile in meshDome)
  const mb = new MB(4096), y = 0.9 + 8.5 + R * 0.12, Rg = R - 0.25, nm = 12; let i = 0;
  for (let k = 0; k < nm; k++) for (let j = 0; j < 15; j++) { const t = j / 15 * PI / 2 * 0.985, a = k / nm * TAU, r = Rg * pow(cos(t), 0.85) + 0.3 * (1 - j / 15) + 0.28; ink(mb, i++ % 3 ? 0xffd890 : 0x9cc8ff, M.GLOW); egg(mb, [r * cos(a), y + 0.55 + R * 0.92 * sin(t), r * sin(a)], 0.13, 0.13, 0.13, 4, 2); }
  return mb.build();
}
function meshTowerStar() { const mb = new MB(128); steady(mb, 0xffe28a, () => star(mb, [0, 0, 0], 3, 1.25, 0.7)); return mb.build(); }

// the crib. Figures are built at the origin facing +z and placed with mb.fr = [x, y, z, cos yaw, sin yaw, scale]
const place = (mb, x, z, yaw = 0, k = 1, y = 0) => { mb.fr = [x, y, z, cos(yaw), sin(yaw), k]; };
const FRONT = PI / 2; // lathe angle of +z
// robed person. o: robe, cloak, skin, hair, beard, kneel, hands [height, forward, half gap]
function person(mb, o) {
  const k = o.kneel ? 0.62 : 1, H = 1.42 * k + (o.kneel ? 0.06 : 0), S = o.skin || SKIN, hy = H + 0.17;
  ink(mb, o.robe); mb.lathe(o.kneel ? [[0.001, 0], [0.34, 0], [0.33, 0.16], [0.2, 0.42], [0.19, 0.76], [0.13, 0.9], [0, 0.93]] : [[0.001, 0], [0.27, 0], [0.235, 0.35], [0.175, 0.92], [0.2, 1.22], [0.13, 1.38], [0, 1.42]], { seg: 16 });
  if (o.kneel) egg(mb, [0, 0.13, -0.2], 0.27, 0.15, 0.3, 12, 6);
  if (o.belt) { ink(mb, o.belt); mb.lathe([[0.19, 0.9], [0.2, 0.95], [0.19, 1.0]].map(([r, y]) => [r, y]), { seg: 16 }); }
  if (o.cloak) { // seen from inside too, where it hangs open
    ink(mb, o.cloak); const g = 0.75, C = o.kneel ? [[0.4, 0], [0.37, 0.2], [0.24, 0.5], [0.23, 0.78], [0.15, 0.93], [0.06, 0.97]] : [[0.36, 0.02], [0.3, 0.45], [0.225, 0.95], [0.235, 1.24], [0.16, 1.4], [0.06, 1.44]];
    mb.lathe(C, { seg: 16, a0: FRONT + g, a1: FRONT + TAU - g }); mb.lathe(C.map(([r, y]) => [r - 0.008, y]).reverse(), { seg: 16, a0: FRONT + g, a1: FRONT + TAU - g });
  }
  // arms meet in front
  const [ay, az, ag] = o.hands || [1.05 * k, 0.3, 0.05], sy = H - 0.17;
  for (const s of [1, -1]) { ink(mb, o.robe); const el = [s * 0.27, (sy + ay) / 2 - 0.06, az * 0.42]; rod(mb, [s * 0.17, sy, 0], el, 0.062, 0.06, 8); rod(mb, el, [s * ag, ay, az - 0.05], 0.06, 0.068, 8); ink(mb, S); egg(mb, [s * ag, ay, az], 0.04, 0.045, 0.05, 7, 5); }
  ink(mb, S); rod(mb, [0, H - 0.05, 0], [0, H + 0.1, 0], 0.05, 0.05, 8, false); egg(mb, [0, hy, 0], 0.1, 0.122, 0.108, 14, 10); egg(mb, [0, hy - 0.012, 0.108], 0.016, 0.022, 0.018, 6, 4);
  ink(mb, INK); for (const s of [1, -1]) egg(mb, [s * 0.037, hy + 0.018, 0.096], 0.0125, 0.016, 0.01, 6, 4);
  ink(mb, 0xb0564e); egg(mb, [0, hy - 0.05, 0.095], 0.022, 0.008, 0.01, 6, 3);
  if (o.beard) { ink(mb, o.beard); egg(mb, [0, hy - 0.1, 0.045], 0.078, 0.095, 0.066, 10, 7); }
  if (o.hair) { ink(mb, o.hair); egg(mb, [0, hy + 0.03, -0.022], 0.112, 0.118, 0.108, 12, 8); }
  if (o.veil) { ink(mb, o.veil); const g = 0.85; mb.lathe([[0.2, H - 0.18], [0.155, H], [0.135, hy], [0.126, hy + 0.07], [0.09, hy + 0.13], [0, hy + 0.155]], { seg: 16, a0: FRONT + g, a1: FRONT + TAU - g }); mb.lathe([[0.122, hy + 0.075], [0.09, hy + 0.13], [0, hy + 0.155]], { seg: 14 }); }
  if (o.crown) { ink(mb, GILT, M.PAINT); mb.lathe([[0.118, hy + 0.07], [0.128, hy + 0.15]], { seg: 14 }); for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; rod(mb, [0.124 * cos(a), hy + 0.14, 0.124 * sin(a)], [0.135 * cos(a), hy + 0.22, 0.135 * sin(a)], 0.022, 0.006, 5); ink(mb, o.crown); egg(mb, [0.13 * cos(a), hy + 0.115, 0.13 * sin(a)], 0.014); ink(mb, GILT); } ink(mb, o.crown); egg(mb, [0, hy + 0.12, 0], 0.11, 0.07, 0.11, 10, 6); }
  if (o.halo) steady(mb, 0xffd766, () => { for (let i = 0; i < 18; i++) { const a = i / 18 * TAU, b = (i + 1) / 18 * TAU, r = 0.19; rod(mb, [r * cos(a), hy + 0.03 + r * sin(a), -0.13], [r * cos(b), hy + 0.03 + r * sin(b), -0.13], 0.009, 0.009, 4, false); } });
}
// four-legged animal. o: coat, len, h (leg length), r (body radius), neck [up, forward], head length, muzzle, extras
function beast(mb, o) {
  const { L, h, r } = o, y = h + r * 0.8, legs = o.lying ? [] : [[1, 1], [1, -1], [-1, 1], [-1, -1]], yy = o.lying ? r * 0.95 : y;
  ink(mb, o.coat); egg(mb, [0, yy, 0], r, r * 0.95, L / 2, 14, 9);
  for (const [a, b] of legs) { ink(mb, o.leg || o.coat); rod(mb, [a * r * 0.55, y - r * 0.3, b * L * 0.32], [a * r * 0.55, 0.06, b * L * 0.32], r * 0.24, r * 0.15, 7); ink(mb, INK); rod(mb, [a * r * 0.55, 0, b * L * 0.32], [a * r * 0.55, 0.07, b * L * 0.32], r * 0.18, r * 0.17, 7, false); }
  if (o.lying) for (const s of [1, -1]) { ink(mb, o.leg || o.coat); rod(mb, [s * r * 0.6, 0.09, L * 0.22], [s * r * 0.45, 0.07, L * 0.52], 0.085, 0.06, 6); }
  const n0 = [0, yy + r * 0.35, L * 0.38], n1 = [0, yy + r * 0.35 + o.neck[0], L * 0.38 + o.neck[1]];
  ink(mb, o.coat); rod(mb, n0, n1, r * 0.5, r * 0.34, 9); const hd = [0, n1[1] - o.head * 0.12, n1[2] + o.head * 0.35]; egg(mb, [0, n1[1], n1[2] + o.head * 0.1], o.head * 0.3, o.head * 0.33, o.head * 0.42, 10, 7);
  ink(mb, o.muzzle || o.coat); egg(mb, [0, hd[1] - o.head * 0.1, hd[2] + o.head * 0.22], o.head * 0.2, o.head * 0.2, o.head * 0.3, 9, 6);
  ink(mb, INK); for (const s of [1, -1]) { egg(mb, [s * o.head * 0.25, n1[1] + o.head * 0.08, n1[2] + o.head * 0.36], 0.018); egg(mb, [s * o.head * 0.08, hd[1] - o.head * 0.06, hd[2] + o.head * 0.5], 0.012); }
  ink(mb, o.coat); for (const s of [1, -1]) rod(mb, [s * o.head * 0.2, n1[1] + o.head * 0.22, n1[2]], [s * o.head * (o.ear || 0.45), n1[1] + o.head * (o.earUp || 0.3), n1[2] - 0.02], o.head * 0.09, o.head * 0.04, 6);
  if (o.horn) { ink(mb, CREAM); for (const s of [1, -1]) { const a = [s * o.head * 0.16, n1[1] + o.head * 0.3, n1[2] + 0.03], b = [s * o.head * 0.45, n1[1] + o.head * 0.45, n1[2] + 0.05]; rod(mb, a, b, 0.035, 0.028, 6); rod(mb, b, [s * o.head * 0.5, n1[1] + o.head * 0.72, n1[2] + 0.07], 0.028, 0.008, 6); } }
  ink(mb, o.tail || o.coat); rod(mb, [0, yy + r * 0.3, -L * 0.47], [0, yy - r * (o.lying ? 0.4 : 0.9), -L * 0.58], 0.035, 0.03, 5);
}
function sheep(mb) { beast(mb, { coat: 0xeee6d6, leg: 0x4a3c34, L: 0.85, h: 0.3, r: 0.24, neck: [0.14, 0.12], head: 0.3, muzzle: 0x54443a, ear: 0.6, earUp: 0.12 }); ink(mb, 0xf4eee0); for (let i = 0; i < 26; i++) { const a = i * 2.4, u = i / 26 * 1.7 - 0.85, q = sqrt(1 - u * u); egg(mb, [cos(a) * q * 0.22, 0.52 + sin(a) * q * 0.2, u * 0.42], 0.1, 0.09, 0.1, 6, 4); } egg(mb, [0, 0.83, 0.4], 0.09, 0.07, 0.09, 7, 4); }
const CRIB = { z: 146 }; // on the south avenue, before the bridge to the great tree; it opens to the south
function meshCrib() {
  const mb = new MB(1 << 15), rng = RNG(25);
  // floor of straw, posts, plank walls, gable roof under snow
  ink(mb, STRAW); egg(mb, [0, 0, 0.1], 2.75, 0.07, 2.2, 28, 6);
  for (let i = 0; i < 230; i++) { const a = rng() * TAU, q = sqrt(rng()), x = 2.6 * q * cos(a), z = 0.1 + 2.05 * q * sin(a), b = rng() * TAU, l = 0.13 + 0.12 * rng(); ink(mb, i % 3 ? STRAW : 0xb98f3c); rod(mb, [x, 0.05, z], [x + l * cos(b), 0.09 + 0.07 * rng(), z + l * sin(b)], 0.009, 0.007, 3, false); }
  const W = 2.35, D = 1.5, E = 2.3, G = 3.35;
  for (const x of [-W, W]) for (const z of [-D, D]) { ink(mb, WOOD2); rod(mb, [x, 0, z], [x, E, z], 0.1, 0.09, 7, false); }
  ink(mb, WOOD2); rod(mb, [-W - 0.15, E, D], [W + 0.15, E, D], 0.09, 0.09, 7); for (const s of [1, -1]) rod(mb, [s * W, E - 0.7, D], [s * (W - 0.7), E, D], 0.055, 0.055, 6);
  for (let i = 0; i < 15; i++) { const x = -W + (i + 0.5) * 2 * W / 15; ink(mb, i & 1 ? WOOD : 0x6b4627); mb.box(x - 0.15, 0, -D - 0.04, x + 0.15, E + (G - E) * (1 - abs(x) / W) - 0.03, -D + 0.03, 0.01); }
  for (const s of [1, -1]) for (let i = 0; i < 6; i++) { ink(mb, i & 1 ? WOOD : 0x6b4627); mb.box(s * W - 0.035, 0.1 + i * 0.27, -D, s * W + 0.035, 0.34 + i * 0.27, D * 0.35, 0.01); }
  // roof: two slopes of planks, then the snow on them and icicles at the eave
  const slab = (s, y, t, c, over) => { // plate from the ridge to the eave, thickness t, lifted by y
    const ex = W + 0.42, ey = E - (G - E) / W * 0.42 + y, N = vnorm([s * (G - E), W, 0]), z0 = -D - over, z1 = D + 0.45 + over, a = [0, G + y], b = [s * ex, ey]; ink(mb, c);
    const Q = (p, n) => mb.quad(...p.map((q) => mb.v(q[0], q[1], q[2], n[0], n[1], n[2])));
    Q([[a[0], a[1] + t, z0], [b[0], b[1] + t, z0], [b[0], b[1] + t, z1], [a[0], a[1] + t, z1]], N); Q([[a[0], a[1], z0], [b[0], b[1], z0], [b[0], b[1], z1], [a[0], a[1], z1]], [-N[0], -N[1], 0]);
    Q([[b[0], b[1], z0], [b[0], b[1] + t, z0], [b[0], b[1] + t, z1], [b[0], b[1], z1]], [s, 0, 0]); for (const [z, n] of [[z0, -1], [z1, 1]]) Q([[a[0], a[1], z], [b[0], b[1], z], [b[0], b[1] + t, z], [a[0], a[1] + t, z]], [0, 0, n]);
  };
  for (const s of [1, -1]) { slab(s, 0, 0.09, WOOD, 0); slab(s, 0.092, 0.16, SNOW, 0.05); ink(mb, SNOW); for (let i = 0; i < 9; i++) egg(mb, [s * (W + 0.4), E - 0.03, -D + i * 0.42], 0.13, 0.12, 0.24, 7, 5); }
  ink(mb, 0xcfe4ff); for (let i = 0; i < 24; i++) { const u = (i + 0.5) / 12 - 1, x = u * (W + 0.4), y = G - (G - E) / W * abs(x) + 0.02; rod(mb, [x, y, D + 0.46], [x, y - 0.12 - 0.2 * rng(), D + 0.46], 0.025, 0.003, 5); }
  // lantern under the ridge
  ink(mb, INK); rod(mb, [0, G, 0.6], [0, 2.62, 0.6], 0.012, 0.012, 3, false); mb.lathe([[0.1, 2.58], [0, 2.7]], { seg: 6, cz: 0.6 }); steady(mb, WARM, () => mb.lathe([[0.001, 2.34], [0.07, 2.34], [0.09, 2.58], [0, 2.58]], { seg: 6, cz: 0.6 }));
  // the manger and the child
  ink(mb, WOOD); for (const s of [1, -1]) { rod(mb, [-0.3, 0.05, 0.35 + s * 0.3], [0.3, 0.5, 0.35 + s * 0.3], 0.028, 0.028, 5); rod(mb, [0.3, 0.05, 0.35 + s * 0.3], [-0.3, 0.5, 0.35 + s * 0.3], 0.028, 0.028, 5); } mb.box(-0.26, 0.3, 0, 0.26, 0.36, 0.72, 0.01); for (const s of [1, -1]) mb.box(s * 0.28 - 0.025, 0.32, -0.02, s * 0.28 + 0.025, 0.5, 0.74, 0.01);
  ink(mb, STRAW); egg(mb, [0, 0.42, 0.35], 0.27, 0.09, 0.38, 12, 6); for (let i = 0; i < 40; i++) { const x = (rng() - 0.5) * 0.52, z = 0.02 + rng() * 0.68, a = rng() * TAU; rod(mb, [x, 0.46, z], [x + 0.13 * cos(a), 0.52, z + 0.13 * sin(a)], 0.007, 0.005, 3, false); }
  ink(mb, 0xffffff); egg(mb, [0, 0.54, 0.42], 0.105, 0.085, 0.23, 12, 8); ink(mb, 0xbfd8f2); egg(mb, [0, 0.548, 0.5], 0.108, 0.082, 0.16, 12, 8);
  ink(mb, SKIN); egg(mb, [0, 0.6, 0.14], 0.074, 0.078, 0.082, 12, 8); for (const s of [1, -1]) { rod(mb, [s * 0.08, 0.6, 0.3], [s * 0.17, 0.68, 0.24], 0.022, 0.018, 6); egg(mb, [s * 0.18, 0.69, 0.235], 0.024); }
  ink(mb, 0x8a5a30); egg(mb, [0, 0.61, 0.11], 0.075, 0.075, 0.07, 10, 6); ink(mb, INK); for (const s of [1, -1]) egg(mb, [s * 0.026, 0.665, 0.165], 0.009, 0.007, 0.009, 5, 3);
  steady(mb, 0xffd766, () => { for (let i = 0; i < 16; i++) { const a = i / 16 * TAU, b = (i + 1) / 16 * TAU; rod(mb, [0.13 * cos(a), 0.61 + 0.13 * sin(a), 0.055], [0.13 * cos(b), 0.61 + 0.13 * sin(b), 0.055], 0.008, 0.008, 4, false); } });
  // Mary kneels, Joseph stands with his staff
  place(mb, -0.72, 0.36, 0.8); person(mb, { robe: 0xe58a9c, cloak: 0x2f62c4, veil: 0x3a72d8, hair: 0x4a2c1a, kneel: 1, halo: 1, hands: [0.66, 0.27, 0.025] });
  place(mb, 0.78, 0.2, -0.6); person(mb, { robe: 0x8a6a48, cloak: 0xb5782e, hair: 0x4b2f1c, beard: 0x553522, belt: CREAM, halo: 1, hands: [1.02, 0.28, 0.25] }); ink(mb, WOOD2); rod(mb, [0.27, 0, 0.32], [0.27, 1.62, 0.27], 0.02, 0.022, 6);
  place(mb, 1.35, -0.75, -0.75); beast(mb, { coat: 0x8b5a36, L: 1.5, h: 0.6, r: 0.4, neck: [0.1, 0.22], head: 0.52, muzzle: 0xd8b698, horn: 1, lying: 1 });
  place(mb, -1.4, -0.72, 0.8); beast(mb, { coat: 0x8c8a92, L: 1.25, h: 0.62, r: 0.31, neck: [0.32, 0.22], head: 0.46, muzzle: 0xe2ddd6, ear: 0.36, earUp: 0.85, tail: INK });
  // the three kings with gold, frankincense and myrrh
  const king = (x, z, yaw, o, gift) => { place(mb, x, z, yaw, 1.04); person(mb, o); gift(o.hands); };
  king(-1.5, 2.3, 2.45, { robe: 0xb01e2e, cloak: 0x7a1030, skin: SKIN, hair: 0xe8e4dc, beard: 0xf0ece4, crown: RED, belt: GILT, kneel: 1, hands: [0.6, 0.34, 0.09] }, () => { ink(mb, GILT); mb.box(-0.11, 0.6, 0.27, 0.11, 0.72, 0.42, 0.015); egg(mb, [0, 0.73, 0.345], 0.1, 0.05, 0.065, 8, 5); });
  king(1.55, 2.55, PI + 0.5, { robe: 0x2a7d5a, cloak: 0x174f8e, skin: 0xc98f62, hair: 0x35211a, beard: 0x3a241a, crown: 0x2c62c8, belt: GILT, hands: [1.08, 0.34, 0.07] }, () => { ink(mb, GILT); mb.lathe([[0.001, 1.07], [0.06, 1.07], [0.02, 1.12], [0.08, 1.18], [0.07, 1.25], [0.02, 1.32], [0, 1.36]], { seg: 10, cz: 0.36 }); });
  king(2.65, 2.95, PI + 0.75, { robe: 0xe0a030, cloak: 0x5d2a94, skin: 0x5e3822, hair: 0x18100c, beard: 0x1c1410, crown: 0x7b3fc0, belt: 0xffffff, hands: [1.08, 0.34, 0.07] }, () => { ink(mb, 0xdfe6ee); mb.lathe([[0.001, 1.06], [0.08, 1.06], [0.09, 1.2], [0.05, 1.27], [0.05, 1.31], [0, 1.33]], { seg: 10, cz: 0.36 }); });
  // their camel, and the shepherds' sheep
  place(mb, 4.3, 1.3, PI + 1.15); beast(mb, { coat: 0xc79a62, L: 1.9, h: 1.05, r: 0.42, neck: [0.95, 0.62], head: 0.5, muzzle: 0xd8b286, ear: 0.4, earUp: 0.5 }); ink(mb, 0xc79a62); egg(mb, [0, 1.85, -0.05], 0.26, 0.36, 0.36, 10, 7); ink(mb, RED); mb.lathe([[0.45, 1.2], [0.445, 1.5], [0.36, 1.72]], { seg: 14 }); ink(mb, GILT); mb.lathe([[0.462, 1.18], [0.462, 1.25]], { seg: 14 });
  place(mb, -2.95, 1.35, 1.9); sheep(mb); place(mb, -3.35, 2.2, 2.3, 0.8); sheep(mb); place(mb, 3.6, 3.9, 3.9, 0.75); sheep(mb);
  // an angel on the ridge, the comet above
  place(mb, 0, 0.75, 0, 0.62, G + 0.2); person(mb, { robe: 0xfffaf0, hair: 0xd9a848, belt: GILT, halo: 1, hands: [1.12, 0.26, 0.02] }); for (const s of [1, -1]) for (let i = 0; i < 6; i++) { ink(mb, i & 1 ? 0xffffff : 0xe8eefc); const a = 0.25 + i * 0.24; egg(mb, [s * (0.2 + 0.2 * sin(a) + 0.09 * i), 1.42 - 0.13 * i + 0.1, -0.16], 0.13 + 0.02 * i, 0.3 - 0.02 * i, 0.03, 8, 6); }
  mb.fr = null;
  steady(mb, 0xffe9a8, () => { star(mb, [0, 6.6, 0], 0.85, 0.3, 0.2, 8); for (let i = -2; i <= 2; i++) rod(mb, [0.35, 6.75 + i * 0.04, -0.05], [2.5 + 0.35 * (2 - abs(i)), 8.0 + i * 0.27, -0.1], 0.1, 0.012, 5); });
  return mb.build();
}

// Father Christmas: sleigh and reindeer face +z. M.REIN params: ea = colour slot x 20, eb = part (0 fixed, 1/2 front leg,
// 3/4 back leg, 5 waving arm), so the shader can make the reindeer gallop and the hand wave
const rein = (mb, slot, part = 0) => { mb.mat = M.REIN; mb.ea = slot * 20; mb.eb = part; mb.ec = 0; return mb; };
function meshReindeer(red) {
  const mb = new MB(4096), y = 1.06;
  rein(mb, 0); egg(mb, [0, y, 0], 0.27, 0.28, 0.68, 12, 9); rod(mb, [0, y + 0.1, 0.48], [0, y + 0.62, 0.82], 0.17, 0.11, 9); egg(mb, [0, y + 0.7, 0.92], 0.12, 0.13, 0.2, 10, 7); rod(mb, [0, y + 0.67, 1.0], [0, y + 0.61, 1.19], 0.09, 0.065, 8);
  rein(mb, 1); egg(mb, [0, y - 0.02, 0.5], 0.22, 0.24, 0.24, 10, 7); egg(mb, [0, y + 0.12, -0.7], 0.08, 0.12, 0.07);
  for (const s of [1, -1]) {
    rein(mb, 0); rod(mb, [s * 0.09, y + 0.8, 0.84], [s * 0.26, y + 0.86, 0.8], 0.05, 0.02, 6); rein(mb, 2); egg(mb, [s * 0.1, y + 0.75, 1.0], 0.02);
    rein(mb, 3); const A = [[0.05, 0.82, 0.86], [0.2, 1.08, 0.74], [0.34, 1.36, 0.72], [0.3, 1.62, 0.84]].map((p) => [s * p[0], y + p[1], p[2]]); for (let i = 0; i < 3; i++) rod(mb, A[i], A[i + 1], 0.032 - i * 0.006, 0.026 - i * 0.006, 6); rod(mb, A[1], [s * 0.2, y + 1.28, 0.95], 0.02, 0.008, 5); rod(mb, A[2], [s * 0.5, y + 1.55, 0.72], 0.02, 0.008, 5);
    for (const f of [1, -1]) { const id = (f > 0 ? 1 : 3) + (s > 0 ? 0 : 1), x = s * 0.14, z = f * 0.42; rein(mb, 0, id); rod(mb, [x, y - 0.08, z], [x, y - 0.5, z], 0.095, 0.055, 7); rod(mb, [x, y - 0.5, z], [x, 0.12, z], 0.05, 0.036, 7); rein(mb, 2, id); rod(mb, [x, 0.0, z], [x, 0.13, z], 0.05, 0.04, 6, false); }
    rein(mb, 5); rod(mb, [s * 0.27, y + 0.05, 0.42], [s * 0.27, y + 0.05, -3.4], 0.016, 0.016, 4, false);
  }
  rein(mb, 4); egg(mb, [0, y + 0.02, 0], 0.288, 0.285, 0.3, 14, 9); rod(mb, [0, y + 0.3, 0.56], [0, y + 0.42, 0.72], 0.178, 0.165, 10); rein(mb, 5); for (const x of [-0.14, 0, 0.14]) egg(mb, [x, y + 0.27, 0.74], 0.04);
  rein(mb, red ? 6 : 2); egg(mb, [0, y + 0.62, 1.22], red ? 0.085 : 0.045);
  return mb.build();
}
function meshSleigh() {
  const mb = new MB(1 << 13), R = 4, G = 5;
  // runners curl up in front
  for (const s of [1, -1]) { const P = []; for (let i = 0; i <= 10; i++) P.push([s * 0.62, 0.05, -1.35 + i * 0.25]); for (let i = 1; i <= 9; i++) { const a = -PI / 2 + i * 0.42; P.push([s * 0.62, 0.45 + 0.4 * sin(a), 1.15 + 0.4 * cos(a)]); } rein(mb, G); for (let i = 0; i + 1 < P.length; i++) rod(mb, P[i], P[i + 1], 0.045, 0.045, 6); for (const z of [-0.95, 0, 0.85]) rod(mb, [s * 0.62, 0.05, z], [s * 0.5, 0.5, z], 0.035, 0.035, 6); }
  // body: side panels with a swept outline, floor, back and dash
  const O = [[-1.35, 0.45], [1.0, 0.45], [1.3, 0.75], [1.28, 1.15], [1.05, 1.18], [0.75, 0.92], [0.1, 0.85], [-0.55, 1.05], [-1.1, 1.55], [-1.5, 1.62], [-1.45, 1.0]];
  for (const s of [1, -1]) { rein(mb, R); for (const [x, n] of [[0.66, 1], [0.58, -1]]) { const c = mb.v(s * x, 0.72, -0.2, s * n, 0, 0), i0 = mb.nv; for (const p of O) mb.v(s * x, p[1], p[0], s * n, 0, 0); for (let i = 0; i < O.length; i++) mb.tri(c, i0 + i, i0 + (i + 1) % O.length); } rein(mb, G); for (let i = 0; i < O.length; i++) { const a = O[i], b = O[(i + 1) % O.length]; rod(mb, [s * 0.62, a[1], a[0]], [s * 0.62, b[1], b[0]], 0.05, 0.05, 6); } }
  rein(mb, R); mb.box(-0.6, 0.42, -1.35, 0.6, 0.52, 1.0, 0.02); mb.box(-0.6, 0.5, 0.98, 0.6, 1.1, 1.08, 0.03); mb.box(-0.6, 0.5, -1.48, 0.6, 1.55, -1.38, 0.03); rein(mb, 7); mb.box(-0.56, 0.52, -0.5, 0.56, 0.86, 0.05, 0.08);
  // Father Christmas
  rein(mb, R); egg(mb, [0, 1.2, -0.15], 0.38, 0.44, 0.34, 14, 10); for (const s of [1, -1]) { rod(mb, [s * 0.17, 0.95, 0], [s * 0.2, 0.9, 0.48], 0.15, 0.12, 9); rod(mb, [s * 0.2, 0.9, 0.48], [s * 0.2, 0.62, 0.55], 0.11, 0.1, 8); rein(mb, 2); rod(mb, [s * 0.2, 0.58, 0.55], [s * 0.2, 0.58, 0.72], 0.1, 0.09, 8); rein(mb, R); }
  rein(mb, 2); mb.lathe([[0.385, 1.06], [0.395, 1.14]], { seg: 16, cz: -0.15 }); rein(mb, G); mb.box(-0.08, 1.04, 0.2, 0.08, 1.17, 0.26, 0.01); rein(mb, 1); rod(mb, [0, 1.17, 0.2], [0, 1.52, 0.12], 0.05, 0.05, 7);
  rein(mb, 8); egg(mb, [0, 1.77, -0.1], 0.17, 0.18, 0.17, 14, 10); egg(mb, [0, 1.77, 0.08], 0.036); rein(mb, 2); for (const s of [1, -1]) egg(mb, [s * 0.06, 1.82, 0.055], 0.018);
  rein(mb, 1); egg(mb, [0, 1.62, 0.0], 0.16, 0.19, 0.13, 12, 8); for (const s of [1, -1]) egg(mb, [s * 0.055, 1.73, 0.085], 0.065, 0.028, 0.03, 7, 5); mb.lathe([[0.15, 1.86], [0.195, 1.88], [0.195, 1.94], [0.15, 1.96]], { seg: 14, cz: -0.1 });
  rein(mb, R); mb.lathe([[0.17, 1.93], [0.14, 2.06], [0.07, 2.17], [0, 2.22]], { seg: 14, cz: -0.1 }); rod(mb, [0, 2.15, -0.12], [0.16, 2.1, -0.36], 0.07, 0.03, 7); rein(mb, 1); egg(mb, [0.18, 2.06, -0.4], 0.065);
  rein(mb, R); rod(mb, [-0.32, 1.4, -0.12], [-0.4, 1.15, 0.16], 0.11, 0.1, 8); rod(mb, [-0.4, 1.15, 0.16], [-0.24, 1.18, 0.46], 0.1, 0.09, 8); rein(mb, 1); egg(mb, [-0.23, 1.18, 0.49], 0.1, 0.1, 0.06); rein(mb, 2); egg(mb, [-0.21, 1.18, 0.58], 0.08);
  rein(mb, R, 5); rod(mb, [0.32, 1.42, -0.12], [0.55, 1.66, -0.08], 0.11, 0.1, 8); rod(mb, [0.55, 1.66, -0.08], [0.6, 2.0, -0.02], 0.1, 0.09, 8); rein(mb, 1, 5); egg(mb, [0.6, 2.03, -0.02], 0.1, 0.06, 0.1); rein(mb, 2, 5); egg(mb, [0.6, 2.13, -0.01], 0.085, 0.1, 0.05);
  // the sack and presents behind, a lantern on the dash
  rein(mb, 7); egg(mb, [0, 1.3, -0.98], 0.52, 0.6, 0.42, 14, 10); rod(mb, [0, 1.82, -0.98], [0.05, 2.08, -1.0], 0.12, 0.2, 9); rein(mb, G); mb.lathe([[0.15, 1.84], [0.15, 1.9]], { seg: 10, cz: -0.98 });
  for (const [x, yy, z, c] of [[-0.36, 1.66, -0.85, 9], [0.36, 1.62, -0.9, 10], [0.02, 1.75, -0.68, 11]]) { rein(mb, c); mb.box(x - 0.15, yy, z - 0.15, x + 0.15, yy + 0.28, z + 0.15, 0.02); rein(mb, G); mb.box(x - 0.03, yy, z - 0.16, x + 0.03, yy + 0.29, z + 0.16, 0.005); }
  rein(mb, 12); for (const s of [1, -1]) egg(mb, [s * 0.62, 1.3, 1.22], 0.09);
  return mb.build();
}
