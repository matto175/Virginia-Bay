// People and animals of the Christmas story, modelled with sdf.js. All face +z and stand on y = 0, in metres.
const FINE = QL(1, 1.15, 1.45); // coarser skins on Medium and Low
const lit255 = (hex, k) => [16, 8, 0].reduce((s, b) => s | clamp(round((hex >> b & 255) * k), 0, 255) << b, 0);
const mixHex = (a, b, t) => [16, 8, 0].reduce((s, q) => s | round(mix(a >> q & 255, b >> q & 255, t)) << q, 0);
// a head: skull, jaw, nose, lids, lips and ears as one skin; eyes, brows, hair and what is worn on it
function headOf(mb, o, hy, lod, z0 = 0) {
  const S = o.skin || SKIN, H = o.hair === undefined ? 0x3a2618 : o.hair, k = o.child ? 1.06 : 1, B = o.pose === 'ride' ? 12 : 6, sk = { c: S, s: FLESH, b: B }, y = hy, z = z0, X = (v) => v * k;
  const lip = o.child || o.woman ? 0xc4605c : mixHex(S, 0x9a4038, 0.45), rosy = mixHex(S, 0xe0685c, o.child ? 0.34 : 0.2);
  const P = [
    orb([0, y + 0.012, z - 0.012], [X(0.098), X(0.118), X(0.112)], { ...sk, k: 0.03 }), // skull
    orb([0, y - 0.058, z + 0.026], [X(o.child ? 0.074 : o.woman ? 0.066 : 0.073), X(0.072), X(0.076)], { ...sk, k: 0.045 }), // jaw
    orb([0, y - 0.108, z + 0.062], [0.026, 0.021, 0.024], { ...sk, k: 0.03 }), // chin
    capsule([0, y + 0.022, z + 0.1], [0, y - 0.018, z + (o.child ? 0.113 : 0.123)], 0.009, o.child ? 0.0125 : 0.015, { ...sk, c: mixHex(S, rosy, 0.4), k: 0.02 }),
    ...[1, -1].flatMap((s) => [
      orb([s * 0.05, y - 0.032, z + 0.077], [0.031, 0.026, 0.024], { ...sk, c: rosy, k: 0.03 }), // cheek
      capsule([s * 0.019, y + 0.034, z + 0.099], [s * 0.056, y + 0.036, z + 0.087], 0.008, 0.007, { ...sk, k: 0.012 }), // upper lid and brow bone
      orb([s * X(0.1), y - 0.004, z - 0.012], [0.014, 0.03, 0.02], { ...sk, c: rosy, k: 0.012 }), // ear
    ]),
    // a small smile
    ...[1, -1].map((s) => capsule([0, y - 0.0655, z + 0.1], [s * 0.021, y - 0.058, z + 0.0935], 0.0058, 0.0036, { c: lip, s: FLESH, b: B, k: 0.006, pr: 0.0012 })),
    capsule([0, y - 0.09, z - 0.02], [0, y - 0.24, z - 0.03], o.child ? 0.045 : 0.052, 0.062, { ...sk, b: B, w: (x, Y) => sstep(y - 0.22, y - 0.12, Y), k: 0.03 }),
  ];
  sdfMesh(mb, P, (lod ? 0.026 : 0.0105) * FINE);
  // hair and beard: locks as grooves on soft shapes
  const lock = (f, x, Y, Z) => f + 0.0045 * sin(atan2(x, Z - z) * 26 + Y * 38) + 0.003 * sin(x * 160 + Y * 90), hairy = (c, r, q = {}) => { const e = orb(c, r, {}); return form(e.box.map((v, i) => v + (i < 3 ? -0.008 : 0.008)), (x, Y, Z) => lock(e.f(x, Y, Z), x, Y, Z), { c: (x, Y, Z) => lit255(q.c || H, 0.86 + 0.3 * (0.5 + 0.5 * sin(atan2(x, Z - z) * 26 + Y * 38))), s: FUR, b: B, k: 0.022, ...q }); };
  const hs = [];
  if (H !== null && !o.bald) {
    const cut = (e) => form(e.box, (x, Y, Z) => max(e.f(x, Y, Z), (Z - z - 0.062) * 0.8 + (y + 0.052 - Y) * 0.75, z === 1e9 ? 0 : Z - z - 0.105), e);
    const v = o.wear ? 0.94 : 1; hs.push(cut(hairy([0, y + (o.wear ? 0.022 : 0.036), z - 0.02], [X(0.109) * v, X(0.115) * v, X(0.121) * v])));
    if (o.long) hs.push(hairy([0, y - 0.09, z - 0.085], [0.1, 0.16, 0.05]), hairy([0.082, y - 0.05, z - 0.03], [0.03, 0.1, 0.045]), hairy([-0.082, y - 0.05, z - 0.03], [0.03, 0.1, 0.045]));
    if (o.tails) for (const s of [1, -1]) hs.push(hairy([s * 0.125, y - 0.075, z - 0.03], [0.034, 0.095, 0.036]));
  }
  if (o.beard) {
    const bc = o.beard, L = o.beardLen || 0.1, q = { c: bc, k: 0.024 };
    hs.push(hairy([0, y - 0.105 - L * 0.32, z + 0.058], [0.064, 0.045 + L * 0.62, 0.046], q), hairy([0.058, y - 0.062, z + 0.036], [0.026, 0.055, 0.042], q), hairy([-0.058, y - 0.062, z + 0.036], [0.026, 0.055, 0.042], q));
    for (const s of [1, -1]) hs.push(capsule([s * 0.006, y - 0.044, z + 0.112], [s * 0.044, y - 0.06, z + 0.092], 0.011, 0.007, { c: bc, s: FUR, b: B, k: 0.008 }));
  }
  if (hs.length) sdfMesh(mb, hs, (lod ? 0.028 : 0.0125) * FINE);
  // eyes: white, iris, pupil and a glint, under brows
  for (const s of [1, -1]) {
    const ex = s * 0.0375, ey = y + 0.011, ez = z + 0.0845;
    rig(mb, 0xf4efe8, EYE, B); egg(mb, [ex, ey, ez], 0.0185, 0.0165, 0.0165, lod ? 6 : 10, lod ? 4 : 7);
    if (!lod) { rig(mb, o.eyes || 0x5a3820, EYE, B); egg(mb, [ex * 1.03, ey, ez + 0.0083], 0.0098, 0.0104, 0.0098, 10, 6); rig(mb, 0x0a0808, EYE, B); egg(mb, [ex * 1.04, ey, ez + 0.0136], 0.0056, 0.006, 0.0056, 8, 5); rig(mb, 0xffffff, SHINE, B); egg(mb, [ex * 1.04 + 0.004, ey + 0.0045, ez + 0.0174], 0.0019, 0.0019, 0.0016, 5, 3); }
    rig(mb, o.brow || o.beard || H || 0x6a4a30, FUR, B); rod(mb, [s * 0.018, y + 0.056, z + 0.1], [s * 0.04, y + 0.0615, z + 0.0965], 0.0052, 0.0058, 5); rod(mb, [s * 0.04, y + 0.0615, z + 0.0965], [s * 0.063, y + 0.049, z + 0.0815], 0.0055, 0.003, 5);
  }
  // headgear
  const w = o.wear, C = o.wearC || RED, W2 = o.wearC2 || GILT, h2_ = (lod ? 0.03 : 0.015) * FINE, wr = (c, s = LINEN) => ({ c, s, b: B, k: 0.012 });
  if (w === 'turban' || w === 'crown') {
    const rings = []; if (w === 'turban' || o.under) for (let i = 0; i < 4; i++) { const N = 14, tilt = (i % 2 ? 1 : -1) * 0.16; for (let j = 0; j < N; j++) { const p = (a) => { const r = 0.112 - i * 0.012; return [r * cos(a), y + 0.066 + i * 0.026 + tilt * r * sin(a + i), z - 0.012 + r * 1.06 * sin(a)]; }; rings.push(capsule(p(j / N * TAU), p((j + 1) / N * TAU), 0.027 - i * 0.002, 0.027 - i * 0.002, { c: i % 2 ? lit255(C, 0.82) : C, s: LINEN, b: B, k: 0.006 })); } }
    if (rings.length) { rings.push(orb([0, y + 0.1, z - 0.012], [0.095, 0.092, 0.1], wr(C))); sdfMesh(mb, rings, h2_); }
    if (w === 'turban') { rig(mb, GILT, METAL, B); egg(mb, [0, y + 0.098, z + 0.128], 0.02, 0.026, 0.01, 10, 6); rig(mb, W2, EYE, B); egg(mb, [0, y + 0.098, z + 0.136], 0.011, 0.015, 0.008, 8, 5); }
  }
  if (w === 'crown') {
    const y0 = y + (o.under ? 0.15 : 0.062), R = o.under ? 0.098 : 0.12, n = 8, zz = z - 0.012; rig(mb, GILT, METAL, B);
    for (const q of [1, 0.93]) mb.lathe([[R * q, y0], [R * 1.04 * q, y0 + 0.02], [R * 1.02 * q, y0 + 0.03], [R * 1.1 * q, y0 + 0.062]], { seg: 28, cz: zz });
    for (const t of [0.003, 0.03]) mb.lathe([[R * 1.0, y0 + t], [R * 1.09, y0 + t + 0.004], [R * 1.09, y0 + t + 0.009], [R * 1.0, y0 + t + 0.013]], { seg: 28, cz: zz });
    for (let i = 0; i < n; i++) { const a = i / n * TAU + PI / 2, c = cos(a), s = sin(a), r = R * 1.1; rig(mb, GILT, METAL, B); rod(mb, [r * c, y0 + 0.055, zz + r * s], [r * 1.05 * c, y0 + (i % 2 ? 0.096 : 0.122), zz + r * 1.05 * s], 0.017, 0.004, 6); egg(mb, [r * 1.055 * c, y0 + (i % 2 ? 0.102 : 0.13), zz + r * 1.055 * s], 0.0085, 0.0085, 0.0085, 7, 5); rig(mb, i % 2 ? 0xffffff : W2, EYE, B); egg(mb, [r * 1.0 * c, y0 + 0.036, zz + r * 1.0 * s], 0.0115, 0.0135, 0.0115, 7, 5); }
    rig(mb, C, BROCADE, B); egg(mb, [0, y0 + 0.045, zz], R * 0.98, 0.06, R * 0.98, 16, 9);
  }
  if (w === 'veil' || w === 'keffiyeh') {
    const hem = y - (w === 'veil' ? 0.36 : 0.3), F = (x, Y, Z) => {
      // a cloth hung from the crown: a widening shell, open in front of the face
      const Z0 = Z - z + 0.016, t = clamp((y + 0.03 - Y) / 0.36, 0, 1), a = atan2(x, -Z0), r = 0.118 + 0.085 * t * t + 0.045 * t + 0.008 * sin(a * 9) * t, dome = hypot(x / 0.124, (Y - y - 0.022) / 0.131, Z0 / 0.135) * 0.125 - 0.125;
      const side = (hypot(x * (1 - 0.18 * t), Z0) - r) * 0.93, d = Y > y + 0.022 ? dome : max(side, hem - Y), open = (Z0 - 0.072 - 0.018 * t) * 0.95 - max(0, Y - (y + 0.075)) * 1.1;
      return max(d, open, -(d + 0.03 + 0.14 * t));
    };
    sdfMesh(mb, [form([-0.27, hem, z - 0.3, 0.27, y + 0.16, z + 0.17], F, { c: (x, Y) => (Y < hem + 0.022 || o.wearC2 && abs(F(x, Y, z + 0.09)) < 0 ? W2 : o.stripes && sin(Y * 95) > 0.55 ? W2 : C), s: LINEN, b: B, w: (x, Y) => sstep(hem, y - 0.1, Y) })], h2_);
    if (w === 'keffiyeh') { rig(mb, W2, LEATHER, B); for (const t of [0.058, 0.074]) for (let i = 0; i < 20; i++) { const p = (a) => [0.126 * cos(a), y + t + 0.012 * sin(a) * -1, z - 0.016 + 0.134 * sin(a)]; rod(mb, p(i / 20 * TAU), p((i + 1) / 20 * TAU), 0.0095, 0.0095, 6, false); } }
  }
  if (w === 'hat') { // a knitted hat with a pompom
    const rib = (x, Y, Z) => 0.0035 * sin(atan2(x, Z - z) * 24);
    sdfMesh(mb, [form([-0.14, y + 0.03, z - 0.16, 0.14, y + 0.2, z + 0.14], (x, Y, Z) => max(hypot(x / 0.122, (Y - y - 0.04) / 0.15, (Z - z + 0.014) / 0.132) * 0.124 - 0.124 + rib(x, Y, Z), y + 0.05 - Y), { c: (x, Y) => (floor((Y - y) * 30) % 3 === 0 ? W2 : C), s: WOOL, b: B, k: 0.01 }), form([-0.15, y + 0.03, z - 0.17, 0.15, y + 0.1, z + 0.15], (x, Y, Z) => { const q = hypot(x, (Z - z + 0.014) * 0.94) - 0.122; return hypot(max(abs(Y - y - 0.064) - 0.012, 0), q) - 0.017 + rib(x, Y, Z); }, { c: W2, s: WOOL, b: B, k: 0.004 }), form([-0.06, y + 0.15, z - 0.07, 0.06, y + 0.27, z + 0.05], (x, Y, Z) => hypot(x, Y - y - 0.212, Z - z + 0.014) - 0.04 + 0.006 * sin(x * 190) * sin(Y * 190) * sin(Z * 190), { c: 0xf4f0ea, s: FUR, b: B, k: 0.006 })], h2_ * 0.9);
  }
  if (o.halo) { rig(mb, 0xffd766, SHINE, B); for (let i = 0; i < 26; i++) { const p = (a) => [0.2 * cos(a), y + 0.035 + 0.2 * sin(a), z - 0.13]; rod(mb, p(i / 26 * TAU), p((i + 1) / 26 * TAU), 0.0065, 0.0065, 5, false); } }
}
// a hand: palm, four fingers a little curled, thumb. at wrist w, pointing along d, palm facing side s
function handOf(w, d, s, S, b, o = {}) {
  const D = vnorm(d), T = vnorm(vcross(abs(D[1]) > 0.8 ? [0, 0, 1] : [0, 1, 0], D)), U = vcross(D, T), k = o.k || 1, sk = { c: S, s: FLESH, b, k: 0.012 }, at = (a, q, u) => [w[0] + (D[0] * a + T[0] * q + U[0] * u) * k, w[1] + (D[1] * a + T[1] * q + U[1] * u) * k, w[2] + (D[2] * a + T[2] * q + U[2] * u) * k];
  if (o.mitten) return [capsule(at(0, 0, 0), at(0.075, 0, 0), 0.04 * k, 0.036 * k, { ...sk, c: o.mitten, s: WOOL }), capsule(at(0.02, -s * 0.03, 0), at(0.06, -s * 0.052, 0), 0.017 * k, 0.015 * k, { ...sk, c: o.mitten, s: WOOL })];
  const P = [capsule(at(0, 0, 0), at(0.05, 0, 0), 0.026 * k, 0.033 * k, sk), capsule(at(0.018, -s * 0.026, 0), at(0.07, -s * 0.05, -0.008), 0.0125 * k, 0.0095 * k, sk)];
  for (let i = 0; i < 4; i++) { const q = (i - 1.5) * 0.0155 * s, l = [0.052, 0.06, 0.056, 0.044][i]; P.push(capsule(at(0.062, q, 0), at(0.062 + l * 0.6, q, -0.006), 0.0098 * k, 0.009 * k, { ...sk, k: 0.006 }), capsule(at(0.062 + l * 0.6, q, -0.006), at(0.062 + l, q, -0.022), 0.009 * k, 0.0075 * k, { ...sk, k: 0.004 })); }
  return P;
}
// a robed figure 1.72 m tall. o.pose: 'walk' (limbs swing), 'stand', 'kneel', 'ride'. o.arms: [[elbow, wrist, along], right too]
// (right = +x). o.robe, trim, cloak, sash; the head's options are in headOf. `base` lifts it (onto a saddle).
function figure(mb, o, lod = 0, base = 0) {
  const pose = o.pose || 'stand', k = pose === 'kneel', R = pose === 'ride', walk = pose === 'walk', drop = k ? 0.48 : R ? 0.86 : 0, Y = base - drop + (R ? 0 : 0), h = (lod ? 0.06 : 0.0235) * FINE;
  const robe = o.robe, trim = o.trim || GILT, st = o.style === undefined ? WOOL : o.style, sh = 1.385 + Y, wm = o.woman ? 0.92 : 1, fold = (a, y) => 0.55 * sin(a * 7 + y * 1.5) + 0.3 * sin(a * 12 - y * 2.2 + 1) + 0.15 * sin(a * 19 + 2);
  const rc = (x, y, z) => mixHex(robe, trim, max(z > 0 && o.placket ? sstep(0.036, 0.022, abs(x)) : 0, R ? 0 : sstep(base + 0.1, base + 0.078, y))), P = [];
  P.push(orb([0, 1.18 + Y, 0], [0.178 * wm, 0.27, 0.125], { c: rc, s: st, k: 0.05 }), capsule([-0.135 * wm, sh - 0.012, -0.01], [0.135 * wm, sh - 0.012, -0.01], 0.072, 0.072, { c: robe, s: st, k: 0.05 }));
  if (o.belly) P.push(orb([0, 1.08 + Y, 0.05], [0.2, 0.2, 0.17], { c: robe, s: st, k: 0.06 }));
  if (o.sash) P.push(form([-0.2, 0.93 + Y, -0.17, 0.2, 1.03 + Y, 0.17], (x, y, z) => { const q = hypot(x * 0.8, z * 1.06) - 0.137; return hypot(max(abs(y - 0.985 - Y) - 0.022, 0), q) - 0.013 + 0.003 * sin(y * 330); }, { c: o.sash, s: LINEN, k: 0.006, pr: 0.004 }));
  // skirt of the robe, in folds that deepen towards the hem
  if (!R) {
    const y0 = base + 0.045, y1 = 1.04 + Y, hem = (k ? 0.36 : 0.265) * (o.wide || 1), back = k ? -0.17 : 0, F = (x, y, z) => { const t = clamp((y1 - y) / (y1 - y0), 0, 1), Z = z - back * t * t, a = atan2(x, Z), r = 0.128 + (hem - 0.128) * pow(t, k ? 0.6 : 0.85) + 0.04 * t * fold(a, y); return max((hypot(x, Z * (k ? 0.72 : 1.02)) - r) * 0.86, y0 - y, y - y1); };
    P.push(form([-hem - 0.05, y0, -hem * 1.5 - 0.2, hem + 0.05, y1, hem * 1.4 + 0.05], F, { c: rc, s: st, b: walk ? 5 : 0, w: (x, y) => clamp((y1 - y) / (y1 - y0), 0, 1) ** 1.4, k: 0.035 }));
    if (k) for (const s of [1, -1]) P.push(capsule([s * 0.09, 0.42 + base, 0.02], [s * 0.1, 0.13 + base, 0.2], 0.11, 0.095, { c: robe, s: st, k: 0.07 }));
    else for (const s of [1, -1]) P.push(orb([s * 0.085, 0.045 + base, 0.075], [0.047, 0.045, 0.125], { c: o.shoe || 0x5a3a22, s: LEATHER, b: walk ? (s > 0 ? 3 : 4) : 0, k: 0.004 }), capsule([s * 0.085, 0.06 + base, 0], [s * 0.085, 0.42 + base, 0], 0.045, 0.055, { c: robe, s: st, b: walk ? (s > 0 ? 3 : 4) : 0 }));
  } else {
    for (const s of [1, -1]) P.push(capsule([s * 0.09, base + 0.06, 0], [s * 0.27, base + 0.02, 0.3], 0.115, 0.095, { c: robe, s: st, k: 0.07 }), capsule([s * 0.27, base + 0.02, 0.3], [s * 0.37, base - 0.4, 0.22], 0.1, 0.105, { c: (x, y) => (y < base - 0.36 ? trim : robe), s: st, k: 0.05 }), orb([s * 0.38, base - 0.53, 0.29], [0.045, 0.043, 0.12], { c: o.shoe || 0x8a2430, s: LEATHER, k: 0.012 }));
    P.push(orb([0, base + 0.08, -0.05], [0.2, 0.15, 0.2], { c: robe, s: st, k: 0.07 }));
  }
  // cloak: a heavier shell behind, over the shoulders, with a border
  if (o.cloak) {
    const y0 = R ? base - 0.28 : base + 0.03, y1 = sh + 0.045, hem = (R ? 0.34 : k ? 0.43 : 0.35) * (o.wide || 1), open = (x, y, z) => { const t = clamp((y1 - y) / (y1 - y0), 0, 1); return (z + (R ? 0.32 : k ? 0.2 : 0.05) * t * t - 0.055 + 0.03 * t - abs(x) * 0.35) * 0.9; }, G = (x, y, z) => { const t = clamp((y1 - y) / (y1 - y0), 0, 1), Z = z + (R ? 0.32 : k ? 0.2 : 0.05) * t * t, a = atan2(x, Z), r = 0.15 + (hem - 0.15) * pow(t, 0.72) + 0.052 * sstep(0, 0.12, t) * (1 - t) + 0.038 * t * fold(a + 1, y), d = (hypot(x * (1 - 0.12 * (1 - t)), Z * 1.05) - r) * 0.85; return max(d, open(x, y, z), y0 - y, y - y1); };
    P.push(form([-hem - 0.1, y0, -hem - 0.45, hem + 0.1, y1, 0.3], G, { c: (x, y, z) => { const f = sstep(-0.024, -0.006, open(x, y, z)), e = sstep(y0 + 0.095, y0 + 0.07, y), er = sin(x * 62) * sin(y * 40) * sin(z * 62) > 0.4 ? 0x1c1818 : 0xf8f4ee; return o.fur ? mixHex(o.cloak, er, max(e, f)) : mixHex(mixHex(o.cloak, lit255(o.cloak, 0.62), f), trim, e); }, s: (x, y, z) => (y < y0 + 0.07 && o.fur ? FUR : o.cloakStyle === undefined ? WOOL : o.cloakStyle), b: walk ? 5 : R ? 11 : 0, w: (x, y) => 0.85 * clamp((y1 - y) / (y1 - y0), 0, 1) ** 1.5, k: 0.012 }));
    if (o.fur) P.push(form([-0.24, sh - 0.12, -0.2, 0.24, sh + 0.08, 0.16], (x, y, z) => { const q = hypot(x * 0.78, (z + 0.01) * 1.05) - 0.128; return hypot(q, (y - sh - 0.012 + abs(x) * 0.22) * 0.8) - 0.043 + 0.004 * sin(x * 120) * sin(y * 130) * sin(z * 120); }, { c: (x, y, z) => (sin(x * 70 + 1) * sin(y * 90) * sin(z * 70) > 0.5 ? 0x1c1818 : 0xf8f4ee), s: FUR, k: 0.01 }));
  }
  // arms: sleeve with a wide cuff, hand
  const arms = o.arms || [[[0.27, 1.1, 0.02], [0.27, 0.86, 0.1], [0, -1, 0.25]], [[-0.27, 1.1, 0.02], [-0.27, 0.86, 0.1], [0, -1, 0.25]]], hd = [];
  arms.forEach(([el, wr, d], i) => {
    const s = i ? -1 : 1, free = walk && !(o.hold && o.hold[i]), b = free ? i + 1 : 0, w = (x, y, z) => sstep(0.02, 0.2, hypot(x - s * 0.15, y - sh, z)), E = [el[0], el[1] + Y, el[2]], V = [wr[0], wr[1] + Y, wr[2]], q = { c: robe, s: st, b, w, k: 0.03 }, cu = vnorm([V[0] - E[0], V[1] - E[1], V[2] - E[2]]);
    P.push(capsule([s * 0.155 * wm, sh - 0.02, -0.005], E, 0.071, 0.06, q), capsule(E, [V[0] - cu[0] * 0.05, V[1] - cu[1] * 0.05, V[2] - cu[2] * 0.05], 0.06, 0.066, q), capsule([V[0] - cu[0] * 0.06, V[1] - cu[1] * 0.06, V[2] - cu[2] * 0.06], [V[0] - cu[0] * 0.025, V[1] - cu[1] * 0.025, V[2] - cu[2] * 0.025], 0.07, 0.074, { c: trim, s: st, b, w, k: 0.008 }));
    hd.push(handOf(V, d, s, o.skin || SKIN, b));
  });
  if (R) for (const L of [P, ...hd]) for (const p of L) if (p.b !== 11 && p.b !== 12) p.b = 0; // the camel's bones are not the rider's
  sdfMesh(mb, P, h); if (!lod) for (const q of hd) sdfMesh(mb, q, 0.0098 * FINE); else hd.forEach((q) => sdfMesh(mb, q.slice(0, 1), 0.03));
  headOf(mb, o, 1.585 + Y, lod);
}
// a child of about 1.2 m in winter clothes: 'sit' on a stool facing +z, or 'walk' (childPose in
// sh_scene.js: bones 1-2 arms, 3-4 thighs, 7-8 below the knee, 6 head). o.skirt: a coat with a full skirt and fur trim
function childFigure(mb, o, lod = 0) {
  const sit = o.pose === 'sit', walk = o.pose === 'walk', y0 = sit ? 0.36 : 0.52, h = (lod ? 0.055 : 0.021) * FINE, J = o.coat, P = [], T = o.pants || 0x2c3a5c, quilt = (y) => 0.006 * abs(sin(y * 42));
  const torso = orb([0, y0 + 0.21, 0], [0.142, 0.235, 0.118], {}); P.push(form(torso.box, (x, y, z) => torso.f(x, y, z) - quilt(y - y0), { c: (x, y, z) => (abs(x) < 0.008 && z > 0 ? 0xe8e4da : J), s: WOOL, k: 0.03 }), orb([0, y0 + 0.03, 0], [0.135, 0.1, 0.12], { c: T, s: WOOL, k: 0.03 }));
  P.push(form([-0.14, y0 + 0.37, -0.13, 0.14, y0 + 0.5, 0.15], (x, y, z) => hypot(hypot(x, z * 1.05) - 0.076, (y - y0 - 0.432) * 0.85) - 0.034, { c: (x, y, z) => (floor(atan2(x, z) * 5) % 2 ? o.scarf || RED : lit255(o.scarf || RED, 1.35)), s: WOOL, k: 0.006 }), capsule([0.045, y0 + 0.4, 0.1], [0.06, y0 + 0.2, 0.135], 0.032, 0.036, { c: (x, y) => (floor(y * 24) % 2 ? o.scarf || RED : lit255(o.scarf || RED, 1.35)), s: WOOL, k: 0.004 }));
  for (const s of [1, -1]) {
    const B1 = walk ? { b: s > 0 ? 3 : 4, w: (x, y) => sstep(y0 + 0.04, y0 - 0.08, y) } : {}, B2 = walk ? { b: s > 0 ? 7 : 8, w: (x, y) => sstep(0.32, 0.24, y) } : {};
    const hip = [s * 0.07, y0 + 0.02, 0.02], kn = sit ? [s * 0.09, y0 + 0.03, 0.3] : [s * 0.075, 0.28, 0.02], ft = sit ? [s * 0.095, 0.1, 0.33] : [s * 0.08, 0.1, 0];
    P.push(capsule(hip, kn, 0.074, 0.06, { c: T, s: WOOL, k: 0.03, ...B1 }), capsule(kn, ft, 0.058, 0.05, { c: T, s: WOOL, k: 0.02, ...B2 }), capsule([ft[0], 0.17, ft[2]], [ft[0], 0.06, ft[2]], 0.062, 0.055, { c: (x, y) => (y > 0.165 ? 0xf0ebe2 : o.boots || 0x7a4a2a), s: LEATHER, k: 0.012, ...B2 }), orb([ft[0], 0.05, ft[2] + 0.05], [0.055, 0.05, 0.1], { c: o.boots || 0x7a4a2a, s: LEATHER, k: 0.02, ...B2 }));
    const S = [s * 0.125, y0 + 0.35, 0], b = s > 0 ? 2 : 1, w = (x, y, z) => sstep(0.02, 0.16, hypot(x - S[0], y - S[1], z)), E = sit ? [s * 0.2, y0 + 0.17, 0.11] : [s * 0.2, y0 + 0.17, 0.02], V = sit ? [s * 0.12, y0 + 0.2, 0.27] : [s * 0.21, y0 + 0.02, 0.08], q = { c: J, s: WOOL, b, w, k: 0.02 };
    const A = chain([[...S, 0.062], [...E, 0.054], [...V, 0.048]], q).map((c) => ({ ...c, f: (x, y, z) => c.f(x, y, z) - 0.005 * abs(sin((y + z) * 46)) })); P.push(...A, ...handOf(V, sit ? [-s * 0.25, -0.1, 1] : [0, -1, 0.2], s, 0, b, { mitten: o.scarf || RED, k: 0.95 }));
  }
  if (o.skirt) { // from the waist to above the knee, in soft pleats; it rides with the body
    const Y0 = y0 - 0.17, Y1 = y0 + 0.2, F = (x, y, z) => { const t = clamp((Y1 - y) / (Y1 - Y0), 0, 1), r = 0.1 + 0.125 * pow(t, 0.8) + 0.011 * t * sin(atan2(x, z) * 9); return max((hypot(x, z * 1.06) - r) * 0.85, Y0 - y, y - Y1); };
    P.push(form([-0.25, Y0, -0.25, 0.25, Y1, 0.25], F, { c: (x, y) => (y < Y0 + 0.045 ? 0xf8f4ee : J), s: WOOL, k: 0.02 }), capsule([-0.1, y0 + 0.385, 0], [0.1, y0 + 0.385, 0], 0.075, 0.075, { c: J, s: WOOL, k: 0.03 }));
  }
  sdfMesh(mb, P, h); headOf(mb, { child: 1, wear: 'hat', ...o }, y0 + 0.605, lod);
}

// a four-legged animal as one skin. Bones 1-4 thighs (left, right fore; left, right hind), 5-8 below the knee, 9 neck and head, 10 tail
function quadruped(mb, a, lod, extra = []) {
  const { coat, legs: LG, B, neck, head, tail } = a, fur = a.fur || 0, h = (a.cell || 0.04) * (lod ? 2.3 : 1) * FINE, soft = a.soft || 0.05, mean = (L) => [16, 8, 0].reduce((s, q) => s | round(L.reduce((t, v) => t + (v >> q & 255), 0) / L.length) << q, 0), c = (x, y, z) => { const n = 0.5 + 0.5 * sin(x * 9 + y * 5) * sin(z * 7 + y * 4), p = a.paint; return lit255(p ? mean([p(x, y, z), p(x, y + soft, z), p(x, y - soft, z), p(x, y, z + soft), p(x, y, z - soft), p(x, y + soft, z + soft), p(x, y - soft, z - soft)]) : coat, 0.9 + 0.16 * n); }, P = [];
  for (const [p, r, kk] of B) P.push(orb(p, r, { c, s: FUR, k: kk || 0.14 }));
  const thick = (L) => L.map((p) => [p[0], p[1], p[2], max(p[3], h * 0.62)]); // no thinner than the grid can catch, or far-off legs vanish
  LG.map(thick).forEach((L, i) => {
    for (const s of [1, -1]) { const b = (i ? 3 : 1) + (s > 0 ? 0 : 1), M_ = (p) => [p[0] * s, p[1], p[2], p[3]], kY = L[2][1];
      P.push(...chain(L.slice(0, 3).map(M_), { c, s: FUR, b, w: (x, y) => sstep(L[0][1] + 0.12, L[0][1] - 0.25 * L[0][1], y), k: a.lk || 0.07 }), ...chain(L.slice(2).map(M_), { c, s: FUR, b: b + 4, w: (x, y) => sstep(kY + 0.03, kY - 0.07, y), k: 0.03 }));
      const f = M_(L[L.length - 1]); P.push(orb([f[0], a.foot[1] * 0.9, f[2] + a.foot[2] * 0.35], a.foot.map((v) => max(v, h * 0.62)), { c: a.hoof, s: LEATHER, b: b + 4, k: 0.012 })); }
  });
  const nw = (x, y, z) => sstep(neck[0][2] - 0.05, neck[1][2] + 0.02, z) * sstep(neck[0][1] - 0.35, neck[0][1] + 0.05, y);
  P.push(...chain(neck, { c, s: FUR, b: 9, w: nw, k: a.nk || 0.1 }), ...head.map(([p, r, q = {}]) => orb(p, r, { c, s: FUR, b: 9, k: 0.05, ...q })), ...chain(thick(tail), { c: a.tailC || c, s: FUR, b: 10, w: (x, y) => sstep(tail[0][1], tail[1][1], y), k: 0.03 }), ...extra);
  if (fur) for (const p of P) if (p.s === FUR && !p.sm) { const f = p.f; p.f = (x, y, z) => f(x, y, z) - fur * (0.5 + 0.5 * sin(x * a.ff + y * 11) * sin(y * a.ff * 0.8 + z * 13) * sin(z * a.ff)); }
  sdfMesh(mb, P, h);
  const e = a.eye; for (const s of [1, -1]) { rig(mb, 0x140e0c, EYE, 9); egg(mb, [s * e[0], e[1], e[2]], e[3], e[3], e[3], 9, 6); rig(mb, 0xffffff, SHINE, 9); if (!lod) egg(mb, [s * (e[0] + e[3] * 0.62), e[1] + e[3] * 0.42, e[2] + e[3] * 0.62], e[3] * 0.17, e[3] * 0.17, e[3] * 0.17, 5, 3); }
}
// a dromedary, 2 m at the shoulder, with saddle cloth, bridle and tassels. load: 0 saddle, 1 packs and chests
const CAMEL = { coat: 0xc69a62, sad: 2.52 };
function camel(mb, o, lod = 0) {
  const coat = o.coat || CAMEL.coat, dk = lit255(coat, 0.72), lt = mixHex(coat, 0xf4e2c0, 0.35), body = [[[0, 1.56, 0.05], [0.36, 0.42, 0.86]], [[0, 1.52, 0.6], [0.3, 0.4, 0.38]], [[0, 1.56, -0.6], [0.32, 0.38, 0.4]], [[0, 2.0, -0.06], [0.24, 0.36, 0.42], 0.2]];
  const near = body.map(([p, r]) => orb(p, r, {})), cloth = (x, y, z) => { let d = 1e3; near.forEach((q, i) => { d = smin(d, q.f(x, y, z), i === 3 ? 0.2 : 0.14); }); return max(abs(d - 0.03) - 0.02, abs(z + 0.06) - 0.62 + 0.012 * sin(x * 40 + y * 40), 1.32 - y + 0.03 * sin(z * 10)); };
  const C1 = o.cloth || RED, C2 = o.cloth2 || GILT, rug = (x, y, z) => { const e = min(0.62 - abs(z + 0.06), y - 1.32); return e < 0.05 ? C2 : e < 0.1 ? C1 : e < 0.13 ? 0xf4ead2 : sin(z * 21) * sin(y * 21) > 0.35 ? C2 : C1; };
  quadruped(mb, {
    coat, soft: 0.12, cell: 0.042, fur: 0.012, ff: 46, hoof: 0x5a4430, foot: [0.115, 0.06, 0.14], lk: 0.09, nk: 0.13, B: body,
    paint: (x, y, z) => (y > 2.16 || (z > 0.7 && y < 1.62 && y > 1.0) ? dk : y < 1.0 && y > 0.86 ? dk : y < 1.3 ? mixHex(coat, lt, 0.5) : coat),
    legs: [[[0.17, 1.5, 0.62, 0.17], [0.18, 1.18, 0.64, 0.105], [0.17, 0.92, 0.65, 0.082], [0.17, 0.5, 0.63, 0.052], [0.17, 0.1, 0.63, 0.058]], [[0.18, 1.55, -0.66, 0.2], [0.2, 1.22, -0.6, 0.125], [0.18, 0.94, -0.74, 0.08], [0.18, 0.5, -0.7, 0.05], [0.18, 0.1, -0.66, 0.056]]],
    neck: [[0, 1.62, 0.82, 0.23], [0, 1.45, 1.16, 0.165], [0, 1.6, 1.44, 0.13], [0, 1.95, 1.58, 0.115], [0, 2.28, 1.62, 0.11]],
    head: [[[0, 2.39, 1.68], [0.115, 0.13, 0.17]], [[0, 2.35, 1.88], [0.083, 0.085, 0.19]], [[0, 2.315, 2.02], [0.078, 0.07, 0.085]], [[0, 2.262, 1.98], [0.06, 0.036, 0.09]], [[0, 2.5, 1.6], [0.07, 0.05, 0.08]], ...[1, -1].map((s) => [[s * 0.12, 2.51, 1.6], [0.024, 0.07, 0.036], { k: 0.02, c: dk }])],
    eye: [0.098, 2.42, 1.76, 0.03], tail: [[0, 1.66, -0.96, 0.05], [0, 1.4, -1.06, 0.032], [0, 1.02, -1.05, 0.045]], tailC: dk,
  }, lod, [form([-0.5, 1.28, -0.74, 0.5, 2.46, 0.62], cloth, { c: rug, s: BROCADE, sm: 1, pr: 0.01 })]);
  // bridle, reins, bells and tassels
  const loop = (cy, cz, rx, ry, tilt, r) => { const n = lod ? 9 : 18; for (let i = 0; i < n; i++) { const p = (q) => { const t = q / n * TAU, Yy = ry * sin(t); return [rx * cos(t), cy + Yy * cos(tilt), cz + Yy * sin(tilt)]; }; rod(mb, p(i), p(i + 1), r, r, 5, false); } };
  rig(mb, C1, LEATHER, 9); loop(2.335, 1.94, 0.09, 0.098, 0.1, 0.012); loop(2.38, 1.7, 0.126, 0.15, -0.35, 0.013); for (const s of [1, -1]) { rod(mb, [s * 0.09, 2.35, 1.93], [s * 0.125, 2.42, 1.7], 0.011, 0.011, 5); rod(mb, [s * 0.09, 2.31, 1.94], [s * 0.14, 1.98, 0.95], 0.009, 0.009, 4); rig(mb, C1, LEATHER, 0); rod(mb, [s * 0.14, 1.98, 0.95], [s * 0.1, 2.62, 0.38], 0.009, 0.009, 4); rig(mb, C2, METAL, 9); egg(mb, [s * 0.128, 2.4, 1.71], 0.026); rig(mb, C1, LEATHER, 9); }
  if (!lod) {
    for (let i = 0; i < 9; i++) { const a = PI + i / 8 * PI, x = 0.2 * cos(a), y = 1.62 + 0.26 * sin(a), z = 1.24 - 0.1 * sin(a); rig(mb, i % 2 ? C2 : C1, i % 2 ? METAL : WOOL, 9, 0.35); egg(mb, [x, y, z], 0.026, 0.026, 0.026, 7, 5); rod(mb, [x, y - 0.02, z], [x, y - 0.11, z], 0.012, 0.022, 6); }
    for (const s of [1, -1]) for (let i = 0; i < 9; i++) { const z = -0.62 + i * 0.14; rig(mb, i % 2 ? C2 : C1, WOOL); rod(mb, [s * 0.385, 1.33, z], [s * 0.39, 1.21, z], 0.013, 0.025, 6); rig(mb, C2, METAL); egg(mb, [s * 0.388, 1.335, z], 0.017, 0.017, 0.017, 6, 4); }
  }
  if (!o.load) { // a padded saddle with carved pommels
    sdfMesh(mb, [orb([0, 2.41, -0.07], [0.25, 0.1, 0.36], { c: C1, s: BROCADE, k: 0.03 }), capsule([-0.17, 2.4, 0.27], [0.17, 2.4, 0.27], 0.04, 0.04, { c: WOOD2, s: LEATHER, k: 0.02 }), capsule([0, 2.42, 0.28], [0, 2.66, 0.32], 0.03, 0.026, { c: WOOD2, s: LEATHER, k: 0.03 }), capsule([-0.2, 2.42, -0.42], [0.2, 2.42, -0.42], 0.045, 0.045, { c: WOOD2, s: LEATHER, k: 0.02 }), capsule([0, 2.42, -0.43], [0, 2.7, -0.5], 0.045, 0.035, { c: WOOD2, s: LEATHER, k: 0.03 })], 0.036 * (lod ? 2 : 1)); rig(mb, GILT, METAL); egg(mb, [0, 2.69, 0.325], 0.04); egg(mb, [0, 2.73, -0.505], 0.045);
  } else {
    const L = []; for (const s of [1, -1]) L.push(form([s * 0.52 - 0.24, 1.3, -0.55, s * 0.52 + 0.24, 1.98, 0.42], (x, y, z) => { const X = abs(x - s * 0.5) / 0.19, Yq = abs(y - 1.64) / 0.29, Z = abs(z + 0.07) / 0.42; return (pow(X ** 4 + Yq ** 4 + Z ** 4, 0.25) - 1) * 0.19 + 0.012 * sin(y * 18 + z * 7); }, { c: (x, y, z) => (abs(sin(z * 11)) < 0.14 ? 0x5a3a22 : o.load === 1 ? 0xb8925e : 0x7a4a78), s: LINEN, k: 0.02 }));
    L.push(capsule([-0.3, 2.42, -0.3], [0.3, 2.42, -0.3], 0.13, 0.13, { c: (x) => (floor(abs(x) * 14) % 2 ? 0x8a2a30 : 0xe0b050), s: BROCADE, k: 0.02 }), capsule([-0.3, 2.42, 0.02], [0.3, 2.42, 0.02], 0.14, 0.14, { c: (x) => (floor(abs(x) * 14) % 2 ? 0x2a5a7a : 0xe8dcc0), s: BROCADE, k: 0.02 }));
    sdfMesh(mb, L, 0.04 * (lod ? 2.2 : 1)); // a chest of gold on top
    rig(mb, WOOD, LEATHER); mb.box(-0.27, 2.52, -0.34, 0.27, 2.76, 0.04, 0.02); rig(mb, GILT, METAL); for (const x of [-0.2, 0, 0.2]) mb.box(x - 0.02, 2.51, -0.352, x + 0.02, 2.772, 0.052, 0.005); mb.box(-0.045, 2.62, 0.04, 0.045, 2.72, 0.065, 0.006);
    for (let i = 0; i < 16; i++) egg(mb, [-0.21 + 0.42 * h2(i, 3), 2.77 + 0.03 * h2(i, 4), -0.29 + 0.28 * h2(i, 5)], 0.035, 0.018, 0.035, 7, 4);
  }
}
function donkey(mb, lod = 0, o = {}) {
  const g = 0x8d8790, lt = 0xe4ded6;
  quadruped(mb, { coat: g, soft: 0.02, cell: 0.032, fur: 0.006, ff: 60, hoof: 0x2c2628, foot: [0.05, 0.05, 0.065], lk: 0.06, B: [[[0, 0.93, 0.02], [0.23, 0.25, 0.5]], [[0, 0.94, 0.34], [0.2, 0.25, 0.22]], [[0, 0.97, -0.34], [0.22, 0.25, 0.25]]],
    paint: (x, y, z) => (y < 0.8 && y > 0.6 && abs(x) < 0.16 ? lt : z > 0.86 && y < 1.27 ? lt : abs(x) < 0.022 && y > 1.05 && z < 0.5 ? 0x3a3034 : abs(z - 0.36) < 0.022 && y > 0.86 ? 0x3a3034 : y < 0.45 ? 0x6e6870 : g),
    legs: [[[0.12, 0.86, 0.36, 0.11], [0.125, 0.66, 0.37, 0.068], [0.12, 0.48, 0.37, 0.05], [0.12, 0.26, 0.36, 0.032], [0.12, 0.09, 0.36, 0.036]], [[0.13, 0.9, -0.38, 0.135], [0.14, 0.68, -0.34, 0.08], [0.13, 0.5, -0.43, 0.052], [0.13, 0.27, -0.41, 0.033], [0.13, 0.09, -0.38, 0.037]]],
    neck: [[0, 1.02, 0.42, 0.17], [0, 1.22, 0.62, 0.12], [0, 1.36, 0.72, 0.1]], head: [[[0, 1.38, 0.78], [0.1, 0.115, 0.14]], [[0, 1.3, 0.94], [0.072, 0.08, 0.15]], [[0, 1.25, 1.04], [0.068, 0.06, 0.06]], ...[1, -1].map((s) => [[s * 0.095, 1.58, 0.72], [0.032, 0.15, 0.03], { k: 0.03, c: (x, y, z) => (z > 0.735 ? 0xd8b8a8 : g) }]), [[0, 1.44, 0.6], [0.028, 0.14, 0.13], { k: 0.02, c: 0x3a3034 }]],
    eye: [0.088, 1.4, 0.86, 0.022], tail: [[0, 1.05, -0.58, 0.03], [0, 0.8, -0.66, 0.02], [0, 0.52, -0.66, 0.036]], tailC: 0x3a3034 }, lod);
  if (o.pack) for (const s of [1, -1]) { sdfMesh(mb, [form([s * 0.3 - 0.18, 0.7, -0.35, s * 0.3 + 0.18, 1.14, 0.25], (x, y, z) => { const r = 0.15 + 0.03 * (y - 0.9) / 0.2; return max((hypot(x - s * 0.31, (z + 0.05) * 0.62) - r) * 0.8, abs(y - 0.92) - 0.17) + 0.006 * sin(y * 70) * sin(atan2(x - s * 0.31, z) * 14); }, { c: 0xc0935a, s: LINEN })], 0.035 * (lod ? 2 : 1)); rig(mb, 0xe8902a, EYE); for (let i = 0; i < 6; i++) egg(mb, [s * 0.31 + 0.12 * (h2(i, 1) - 0.5), 1.12, -0.05 + 0.3 * (h2(i, 2) - 0.5)], 0.045); }
}
function sheepOf(mb, lod = 0, black = false) {
  const wo = black ? 0x4a4040 : 0xf0e8d8, fc = black ? 0x241e1e : 0x5c4a3e;
  quadruped(mb, { coat: wo, cell: 0.027, fur: 0.022, ff: 34, hoof: 0x241c1a, foot: [0.034, 0.035, 0.045], lk: 0.03, nk: 0.06, B: [[[0, 0.52, 0], [0.225, 0.215, 0.38]], [[0, 0.53, 0.22], [0.19, 0.2, 0.2]]], paint: (x, y) => (y < 0.33 ? fc : wo),
    legs: [[[0.1, 0.42, 0.22, 0.06], [0.1, 0.34, 0.22, 0.036], [0.1, 0.24, 0.22, 0.03], [0.1, 0.15, 0.22, 0.024], [0.1, 0.05, 0.22, 0.026]], [[0.11, 0.44, -0.23, 0.07], [0.11, 0.35, -0.22, 0.04], [0.11, 0.24, -0.25, 0.03], [0.11, 0.15, -0.24, 0.024], [0.11, 0.05, -0.23, 0.026]]],
    neck: [[0, 0.62, 0.3, 0.13], [0, 0.72, 0.42, 0.09]], head: [[[0, 0.76, 0.47], [0.07, 0.08, 0.095], { c: fc, sm: 1 }], [[0, 0.71, 0.56], [0.05, 0.055, 0.075], { c: fc, sm: 1 }], [[0, 0.83, 0.43], [0.075, 0.05, 0.07], { c: wo }], ...[1, -1].map((s) => [[s * 0.105, 0.765, 0.43], [0.055, 0.018, 0.028], { k: 0.012, c: fc, sm: 1 }])],
    eye: [0.06, 0.775, 0.53, 0.013], tail: [[0, 0.6, -0.37, 0.05], [0, 0.45, -0.42, 0.04]] }, lod);
}
function oxLying(mb) {
  const c = 0x94603a, P = [], q = { c: (x, y, z) => (z > 0.98 && y < 0.62 ? 0xe0c4a8 : lit255(c, 0.92 + 0.14 * sin(x * 8 + z * 6))), s: FUR, k: 0.12 }, B = (p, r, o) => P.push(orb(p, r, { ...q, ...o }));
  B([0, 0.4, 0], [0.42, 0.38, 0.72]); B([0, 0.44, 0.4], [0.36, 0.38, 0.35]); B([0, 0.42, -0.5], [0.4, 0.36, 0.34]); P.push(capsule([0, 0.62, 0.62], [0, 0.78, 0.86], 0.22, 0.16, q)); B([0, 0.8, 0.92], [0.16, 0.17, 0.2]); B([0, 0.68, 1.08], [0.115, 0.115, 0.17], { k: 0.06 }); B([0, 0.62, 1.2], [0.105, 0.085, 0.07], { k: 0.04 });
  for (const s of [1, -1]) { P.push(...chain([[s * 0.3, 0.22, 0.5, 0.12], [s * 0.34, 0.1, 0.82, 0.075], [s * 0.2, 0.08, 1.02, 0.055]], { ...q, k: 0.05 }), ...chain([[s * 0.4, 0.2, -0.45, 0.15], [s * 0.5, 0.1, -0.1, 0.08], [s * 0.42, 0.07, 0.12, 0.055]], { ...q, k: 0.05 })); B([s * 0.24, 0.82, 0.86], [0.1, 0.035, 0.06], { k: 0.03 }); B([s * 0.18, 0.07, 1.08], [0.06, 0.055, 0.07], { c: 0x2c2422, s: LEATHER, k: 0.01 }); }
  sdfMesh(mb, P, 0.034 * FINE);
  for (const s of [1, -1]) { rig(mb, 0xe8dcc0, EYE); rod(mb, [s * 0.12, 0.93, 0.9], [s * 0.27, 1.02, 0.92], 0.036, 0.029, 9); rod(mb, [s * 0.27, 1.02, 0.92], [s * 0.3, 1.2, 0.98], 0.029, 0.008, 9); rig(mb, 0x140e0c, EYE); egg(mb, [s * 0.135, 0.83, 1.02], 0.026); rig(mb, 0x4a2c24, FLESH); egg(mb, [s * 0.045, 0.64, 1.265], 0.018, 0.014, 0.01, 7, 5); }
}
// a present-day reindeer in harness, flying
function reindeerOf(mb, red, lod = 0) {
  const c = 0x8a6242, dk = 0x5e4230, lt = 0xe8dcc8;
  quadruped(mb, { coat: c, cell: 0.03, fur: 0.006, ff: 55, hoof: 0x1e1816, foot: [0.045, 0.05, 0.06], lk: 0.06, nk: 0.08, B: [[[0, 1.06, 0], [0.235, 0.25, 0.52]], [[0, 1.07, 0.36], [0.2, 0.26, 0.24]], [[0, 1.09, -0.38], [0.22, 0.245, 0.26]]],
    paint: (x, y, z) => (z > 0.42 && y > 0.92 && y < 1.5 && z < 0.82 ? lt : y < 0.9 && y > 0.72 ? lt : z < -0.58 && y > 0.95 ? lt : y < 0.62 ? dk : c),
    legs: [[[0.12, 0.98, 0.38, 0.12], [0.13, 0.76, 0.4, 0.07], [0.12, 0.56, 0.4, 0.05], [0.12, 0.3, 0.4, 0.033], [0.12, 0.1, 0.4, 0.036]], [[0.13, 1.02, -0.42, 0.15], [0.14, 0.78, -0.38, 0.085], [0.13, 0.58, -0.5, 0.05], [0.13, 0.32, -0.47, 0.034], [0.13, 0.1, -0.44, 0.037]]],
    neck: [[0, 1.16, 0.46, 0.19], [0, 1.42, 0.7, 0.14], [0, 1.62, 0.82, 0.105]], head: [[[0, 1.7, 0.9], [0.1, 0.11, 0.14]], [[0, 1.64, 1.06], [0.066, 0.07, 0.15]], [[0, 1.6, 1.17], [0.062, 0.056, 0.06], { c: lt }], ...[1, -1].map((s) => [[s * 0.15, 1.76, 0.8], [0.08, 0.036, 0.03], { k: 0.025, c: dk }])],
    eye: [0.082, 1.735, 0.98, 0.022], tail: [[0, 1.18, -0.62, 0.05], [0, 1.08, -0.7, 0.045]], tailC: lt }, lod);
  for (const s of [1, -1]) { // antlers
    const A = (P, r) => { for (let i = 0; i + 1 < P.length; i++) rod(mb, [s * P[i][0], P[i][1], P[i][2]], [s * P[i + 1][0], P[i + 1][1], P[i + 1][2]], r * (1 - i / P.length * 0.6), r * (1 - (i + 1) / P.length * 0.6), lod ? 4 : 7); };
    rig(mb, 0xc8a878, LEATHER, 9); A([[0.05, 1.8, 0.86], [0.13, 1.98, 0.74], [0.27, 2.2, 0.62], [0.36, 2.44, 0.66], [0.32, 2.64, 0.8]], 0.03); A([[0.1, 1.92, 0.78], [0.13, 2.06, 0.98], [0.1, 2.16, 1.06]], 0.02); A([[0.3, 2.28, 0.63], [0.45, 2.4, 0.56], [0.5, 2.54, 0.6]], 0.018); A([[0.36, 2.44, 0.66], [0.47, 2.6, 0.72]], 0.016); A([[0.22, 2.12, 0.66], [0.3, 2.16, 0.48]], 0.016);
    rig(mb, GILT, METAL); rod(mb, [s * 0.26, 1.1, 0.42], [s * 0.27, 1.1, -3.4], 0.016, 0.016, 4, false);
  }
  // harness with bells
  const band = (z, r, y, c1) => { const n = lod ? 10 : 20; for (let i = 0; i < n; i++) { const p = (a) => [r[0] * cos(a), y + r[1] * sin(a), z]; rig(mb, c1, LEATHER); rod(mb, p(i / n * TAU), p((i + 1) / n * TAU), 0.024, 0.024, 5, false); if (!lod && i % 2) { rig(mb, GILT, METAL); const q = p(i / n * TAU); egg(mb, [q[0] * 1.09, y + (q[1] - y) * 1.09, z], 0.026, 0.026, 0.026, 7, 5); } } };
  band(0.05, [0.255, 0.268], 1.06, RED); band(0.34, [0.235, 0.285], 1.08, RED);
  rig(mb, red ? 0xff2a1a : 0x1a1414, red ? SHINE : EYE, 9); egg(mb, [0, 1.625, 1.225], red ? 0.056 : 0.032, red ? 0.05 : 0.026, red ? 0.05 : 0.026, 10, 7);
}
// Father Christmas sitting in the sleigh (origin of the sleigh); the right arm waves (bone 1)
function santaOf(mb, lod = 0) {
  const R = 0xc4181f, W = 0xf8f5f0, P = [], c = { c: R, s: WOOL, k: 0.07 }, fur = (box, f) => form(box, (x, y, z) => f(x, y, z) + 0.006 * sin(x * 75) * sin(y * 75) * sin(z * 75), { c: W, s: FUR, k: 0.006, pr: 0.004 }), z0 = -0.12;
  P.push(orb([0, 1.12, z0 + 0.04], [0.36, 0.36, 0.33], c), orb([0, 1.4, z0 - 0.01], [0.29, 0.24, 0.23], c), orb([0, 0.92, z0 + 0.04], [0.33, 0.2, 0.3], c));
  for (const s of [1, -1]) P.push(capsule([s * 0.16, 0.92, z0 + 0.12], [s * 0.2, 0.93, 0.44], 0.14, 0.115, c), capsule([s * 0.2, 0.93, 0.44], [s * 0.2, 0.72, 0.52], 0.115, 0.1, { ...c, k: 0.04 }), capsule([s * 0.2, 0.7, 0.53], [s * 0.2, 0.6, 0.55], 0.1, 0.085, { c: 0x17120f, s: LEATHER, k: 0.01 }), orb([s * 0.2, 0.57, 0.64], [0.08, 0.065, 0.14], { c: 0x17120f, s: LEATHER, k: 0.03 }), fur([s * 0.2 - 0.14, 0.7, 0.38, s * 0.2 + 0.14, 0.82, 0.68], (x, y, z) => hypot(hypot(x - s * 0.2, z - 0.525) - 0.098, y - 0.755) - 0.035));
  P.push(fur([-0.42, 0.72, -0.5, 0.42, 0.92, 0.42], (x, y, z) => hypot((hypot(x / 0.35, (z - z0 - 0.04) / 0.325) - 1) * 0.33, y - 0.83) - 0.045), fur([-0.08, 0.8, 0.1, 0.08, 1.6, 0.34], (x, y, z) => hypot(x, z - (z0 + 0.04 + 0.33 * sqrt(max(0, 1 - ((y - 1.12) / 0.4) ** 2))), max(abs(y - 1.2) - 0.34, 0)) - 0.043), fur([-0.26, 1.5, -0.36, 0.26, 1.66, 0.16], (x, y, z) => hypot(hypot(x, z - z0) - 0.13, y - 1.575) - 0.055));
  P.push(form([-0.42, 0.98, -0.5, 0.42, 1.12, 0.36], (x, y, z) => max(abs((hypot(x / 0.36, (z - z0 - 0.04) / 0.335) - 1) * 0.34 - 0.008) - 0.012, abs(y - 1.045) - 0.042), { c: 0x17120f, s: LEATHER, k: 0.004, pr: 0.004 }));
  // left arm holds the reins, right arm raised
  P.push(...chain([[-0.27, 1.46, z0, 0.105], [-0.38, 1.2, 0.1, 0.1], [-0.25, 1.18, 0.34, 0.085]], { ...c, k: 0.05 }), fur([-0.37, 1.06, 0.26, -0.12, 1.31, 0.45], (x, y, z) => hypot(hypot(x + 0.235, y - 1.18) - 0.075, z - 0.36) - 0.034), ...handOf([-0.22, 1.18, 0.4], [0.1, 0, 1], -1, 0, 0, { mitten: 0x1d1713, k: 1.25 }));
  const w = (x, y, z) => sstep(0.05, 0.2, hypot(x - 0.27, y - 1.46, z - z0)); P.push(...chain([[0.27, 1.46, z0, 0.105], [0.5, 1.58, z0 + 0.03, 0.098], [0.57, 1.86, z0 + 0.06, 0.08]], { ...c, b: 1, w, k: 0.05 }), { ...fur([0.44, 1.8, -0.2, 0.7, 1.98, 0.1], (x, y, z) => hypot(hypot(x - 0.575, z - z0 - 0.065) - 0.068, y - 1.885) - 0.034), b: 1 }, ...handOf([0.578, 1.92, z0 + 0.07], [0.02, 1, 0], 1, 0, 1, { mitten: 0x1d1713, k: 1.25 }));
  sdfMesh(mb, P, 0.028 * (lod ? 2.2 : 1) * FINE); rig(mb, GILT, METAL); const bz = z0 + 0.04 + 0.352; for (const [a, b] of [[[-0.06, 1.0], [0.06, 1.0]], [[0.06, 1.0], [0.06, 1.09]], [[0.06, 1.09], [-0.06, 1.09]], [[-0.06, 1.09], [-0.06, 1.0]]]) rod(mb, [a[0], a[1], bz], [b[0], b[1], bz], 0.012, 0.012, 6);
  // head, big beard, hat
  const m2 = new MB(4096); headOf(m2, { skin: 0xf0b898, hair: 0xf8f6f2, beard: 0xf8f6f2, beardLen: 0.24, brow: 0xffffff, eyes: 0x3a6ea8 }, 0, lod); mb.add(m2.build(), 0, 1.74, z0 + 0.01, 0, 1.22);
  const H = []; H.push(form([-0.2, 1.8, -0.36, 0.3, 2.2, 0.1], (x, y, z) => { const t = clamp((y - 1.83) / 0.3, 0, 1); return (hypot(x - 0.05 * t * t, z - z0 + 0.02 + 0.07 * t * t) - 0.145 * (1 - t * 0.72)) * 0.9 + max(0, y - 2.13) + max(0, 1.84 - y); }, { c: R, s: WOOL, b: 6, k: 0.03 }), { ...fur([-0.17, 1.38, 0, 0.17, 1.78, 0.32], (x, y, z) => { const e = hypot(x / (0.15 - 0.09 * clamp((1.68 - y) / 0.3, 0, 1)), (y - 1.6) / 0.19, (z - z0 - 0.19) / 0.1); return (e - 1) * 0.085 + 0.008 * sin(x * 70 + y * 25); }), b: 6 }, ...chain([[0.05, 2.1, z0 - 0.09, 0.05], [0.13, 2.1, z0 - 0.2, 0.038], [0.17, 1.97, z0 - 0.25, 0.026]], { c: R, s: WOOL, b: 6, k: 0.03 }), { ...fur([-0.24, 1.76, -0.36, 0.24, 1.92, 0.14], (x, y, z) => hypot(hypot(x, (z - z0 + 0.012) * 0.96) - 0.14, (y - 1.845) * 0.85) - 0.04), b: 6 }, { ...fur([0.08, 1.85, -0.48, 0.27, 2.03, -0.28], (x, y, z) => hypot(x - 0.175, y - 1.93, z - z0 + 0.255) - 0.058), b: 6 });
  sdfMesh(mb, H, 0.02 * (lod ? 2 : 1) * FINE);
}
