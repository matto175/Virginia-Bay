// The cast of the Christmas story: who is who in the crib and in the Wise Men's caravan (modelled in figures.js, moved in
// caravan.js). Each entry builds a mesh at the origin; `lod` 1 is the plain one for a distance.
const HOLD = { // arms: [[elbow, wrist, hand direction], the other side]
  gift: [[[0.25, 1.12, 0.12], [0.1, 1.13, 0.3], [-0.35, 0, 1]], [[-0.25, 1.12, 0.12], [-0.1, 1.13, 0.3], [0.35, 0, 1]]],
  pray: [[[0.21, 1.13, 0.12], [0.035, 1.2, 0.26], [-0.1, 0.85, 0.45]], [[-0.21, 1.13, 0.12], [-0.035, 1.2, 0.26], [0.1, 0.85, 0.45]]],
  staff: [[[0.3, 1.14, 0.1], [0.27, 1.16, 0.32], [0, 0.35, 1]], [[-0.27, 1.1, 0.02], [-0.27, 0.86, 0.1], [0, -1, 0.25]]],
  torch: [[[0.32, 1.3, 0.12], [0.3, 1.52, 0.27], [0, 0.6, 1]], [[-0.27, 1.1, 0.02], [-0.27, 0.86, 0.1], [0, -1, 0.25]]],
  jar: [[[0.33, 1.44, 0.02], [0.17, 1.76, 0.03], [-0.6, 0.8, 0]], [[-0.27, 1.1, 0.02], [-0.27, 0.86, 0.1], [0, -1, 0.25]]],
  reins: [[[0.26, 1.1, 0.1], [0.12, 1.06, 0.31], [-0.2, 0, 1]], [[-0.26, 1.1, 0.1], [-0.12, 1.06, 0.31], [0.2, 0, 1]]],
};
const KINGS = [
  { robe: 0xb01e2e, cloak: 0x7a1030, fur: 1, skin: 0xe9b48f, hair: 0xe8e4dc, beard: 0xf0ece4, beardLen: 0.19, wearC: RED, wearC2: 0x2c62c8, sash: GILT },
  { robe: 0x1f7a58, cloak: 0x1a4a94, skin: 0xc48a5c, hair: 0x2c1a14, beard: 0x33201a, beardLen: 0.11, wearC: 0x2c62c8, wearC2: 0xd02838, sash: 0xf0e6d0, under: 1 },
  { robe: 0xdc9a2c, cloak: 0x5d2a94, skin: 0x5e3822, hair: 0x18100c, beard: 0x1c1410, beardLen: 0.06, wearC: 0x7b3fc0, wearC2: 0x3ac07a, sash: 0xffffff },
].map((k) => ({ ...k, trim: GILT, cloakStyle: BROCADE, placket: 1, wear: 'crown', eyes: 0x3a2414 }));
// gold in a casket, frankincense in a censer, myrrh in a jar, held at [0, y, z]
const GIFT = [
  (mb, y, z) => { rig(mb, 0x8a2430, BROCADE); mb.box(-0.12, y, z - 0.075, 0.12, y + 0.11, z + 0.075, 0.012); rig(mb, GILT, METAL); for (const x of [-0.115, 0, 0.115]) mb.box(x - 0.011, y - 0.004, z - 0.08, x + 0.011, y + 0.118, z + 0.08, 0.003); for (let i = 0; i < 22; i++) egg(mb, [-0.09 + 0.18 * h2(i, 1), y + 0.115 + 0.022 * h2(i, 2), z - 0.055 + 0.11 * h2(i, 3)], 0.017, 0.009, 0.017, 7, 4); },
  (mb, y, z) => { rig(mb, GILT, METAL); mb.lathe([[0.001, 0], [0.055, 0], [0.05, 0.012], [0.018, 0.035], [0.02, 0.05], [0.07, 0.085], [0.078, 0.12], [0.066, 0.135], [0.05, 0.175], [0.02, 0.215], [0.012, 0.235], [0.018, 0.25], [0, 0.265]], { seg: 20, cy: y, cz: z }); rig(mb, 0xff7a2a, SHINE); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; egg(mb, [0.063 * cos(a), y + 0.152, z + 0.063 * sin(a)], 0.009, 0.013, 0.009, 5, 4); } },
  (mb, y, z) => { rig(mb, 0x3a6aa8, EYE); mb.lathe([[0.001, 0], [0.045, 0], [0.085, 0.06], [0.082, 0.12], [0.04, 0.165], [0.034, 0.195], [0.046, 0.21]], { seg: 20, cy: y, cz: z }); rig(mb, GILT, METAL); mb.lathe([[0.04, 0.205], [0.05, 0.212], [0.03, 0.235], [0.012, 0.25], [0.016, 0.268], [0, 0.28]], { seg: 16, cy: y, cz: z }); mb.lathe([[0.0855, 0.075], [0.09, 0.085], [0.0865, 0.1]], { seg: 20, cy: y, cz: z }); },
];
const pole = (mb, a, b, r, c = WOOD2) => { rig(mb, c, LEATHER); rod(mb, a, b, r, r * 0.9, 7); };
function flame(mb, x, y, z, k = 1) { rig(mb, 0xff8a2a, SHINE); egg(mb, [x, y + 0.075 * k, z], 0.045 * k, 0.1 * k, 0.045 * k, 9, 7); rig(mb, 0xffd070, SHINE); egg(mb, [x, y + 0.05 * k, z], 0.034 * k, 0.062 * k, 0.05 * k, 8, 6); }
const CAST = {
  king: (i, pose) => (mb, l) => { const kn = pose === 'kneel'; figure(mb, { ...KINGS[i], pose, hold: [1, 1], arms: HOLD.gift }, l); GIFT[i](mb, kn ? 0.675 : 1.155, 0.375); },
  rider: (i) => (mb, l) => { camel(mb, { coat: [0xd2ae78, 0xb98654, 0xc79a62][i], cloth: [0x9a1a2c, 0x1a4a94, 0x5d2a94][i] }, l); figure(mb, { ...KINGS[i], pose: 'ride', arms: HOLD.gift }, l, 2.42); GIFT[i](mb, 2.42 + 0.295, 0.375); },
  camel: (i, load) => (mb, l) => camel(mb, { coat: [0xd2ae78, 0xb98654, 0xc79a62, 0xc08c58, 0xd0a870][i], cloth: [0x9a1a2c, 0x1a4a94, 0x5d2a94, 0x2a6a5a, 0xa04a1c][i], load }, l),
  star: (mb, l) => { // the guide, with a gold star on a pole
    figure(mb, { pose: 'walk', robe: 0x2c3a6e, cloak: 0x1c2450, trim: 0xd8dcf0, sash: GILT, skin: 0xb87c50, hair: 0x1c1410, beard: 0x2c1c14, beardLen: 0.12, wear: 'turban', wearC: 0xf4eee0, wearC2: 0x2c62c8, hold: [1, 0], arms: HOLD.torch }, l);
    pole(mb, [0.3, 0.55, 0.37], [0.3, 2.55, 0.33], 0.018); rig(mb, 0xffd766, SHINE); star(mb, [0.3, 2.78, 0.33], 0.27, 0.11, 0.06); for (let i = 0; i < 3; i++) { rig(mb, [RED, GILT, 0x2c62c8][i], LINEN); rod(mb, [0.3, 2.5 - i * 0.03, 0.33], [0.24 - 0.03 * i, 2.1 - i * 0.08, 0.2 - i * 0.03], 0.012, 0.02, 5); }
  },
  torch: (v) => (mb, l) => {
    figure(mb, { pose: 'walk', robe: [0xa8683a, 0x5a6a48][v], trim: [0x5c2c1a, 0xd8c8a0][v], cloak: v ? 0 : 0x6a3a28, sash: [0x2a4a6a, 0x8a2a2a][v], skin: [0x8a5836, 0xd49a70][v], hair: 0x1c1410, beard: v ? 0x4a3020 : 0, beardLen: 0.07, wear: v ? 'keffiyeh' : 'turban', wearC: [0xc03028, 0xf0e6d0][v], wearC2: [GILT, 0x7a2a20][v], stripes: 1, hold: [1, 0], arms: HOLD.torch }, l);
    pole(mb, [0.3, 1.1, 0.35], [0.3, 1.98, 0.35], 0.022); rig(mb, 0x2a2220, LEATHER); mb.lathe([[0.024, 1.88], [0.05, 1.98], [0.055, 2.0]], { seg: 10, cx: 0.3, cz: 0.35 }); flame(mb, 0.3, 2.0, 0.35, 1.25);
  },
  shepherd: (v) => (mb, l) => {
    figure(mb, { pose: 'walk', robe: [0x9a8a6c, 0x7a5a40, 0xc8b48c][v], trim: [0x5a4a34, 0xc8a878, 0x7a5a3a][v], cloak: [0x5c4632, 0, 0x6a4a34][v], sash: [0x8a3a2a, 0xd8c8a0, 0x3a5a5a][v], skin: [0xd0966a, 0xe4b088, 0xa86c44][v], hair: [0x2c1c14, 0x7a4a28, 0x8c8880][v], beard: [0x3a2418, 0, 0x9c9890][v], beardLen: [0.13, 0.05, 0.2][v], wear: 'keffiyeh', wearC: [0xe8dcc0, 0xc86a3a, 0xf4eee0][v], wearC2: [0x7a3a24, 0xf0e0b8, 0x2a2a3a][v], stripes: 1, hold: [1, 0], arms: HOLD.staff }, l);
    pole(mb, [0.27, 0.02, 0.42], [0.27, 1.62, 0.41], 0.017); for (let i = 0; i < 7; i++) { const p = (q) => [0.27, 1.62 + 0.1 * sin(q * 0.52), 0.51 - 0.1 * cos(q * 0.52)]; rig(mb, WOOD2, LEATHER); rod(mb, p(i), p(i + 1), 0.0165, 0.0165, 6, false); }
  },
  woman: (v) => (mb, l) => {
    figure(mb, { pose: 'walk', woman: 1, long: 1, robe: [0xb8483c, 0x3a7a84, 0x8a4a86][v], trim: [GILT, 0xf0e0c0, 0xe8b53c][v], sash: [0x2a5a7a, 0xd8803a, 0xf0e6d0][v], cloak: [0, 0x2a4a5a, 0][v], skin: [0xc88c60, 0xe8b890, 0x7a4a2e][v], hair: 0x241610, wear: 'veil', wearC: [0xf0d8a0, 0xf4eee4, 0xd87a50][v], wearC2: [0xb8483c, 0x3a7a84, GILT][v], hold: v ? [1, 1] : [1, 0], arms: v ? HOLD.gift : HOLD.jar }, l);
    if (!v) { rig(mb, 0xb4623a, LEATHER); mb.lathe([[0.001, 0], [0.07, 0], [0.14, 0.1], [0.145, 0.17], [0.09, 0.25], [0.05, 0.29], [0.065, 0.33]], { seg: 20, cy: 1.735 }); rig(mb, 0xf0dcb0, LEATHER); mb.lathe([[0.146, 0.13], [0.149, 0.14], [0.147, 0.155]], { seg: 20, cy: 1.735 }); } else {
      rig(mb, 0xc0935a, LINEN); mb.lathe([[0.001, 0], [0.12, 0], [0.17, 0.12], [0.175, 0.135], [0.155, 0.13], [0.1, 0.06], [0, 0.06]], { seg: 20, cy: 1.13, cz: 0.4 }); for (let i = 0; i < 13; i++) { rig(mb, v === 1 ? [0xe88a2a, 0xc8302a, 0xf0c040][i % 3] : [0xf0e0c0, 0xd8a868][i % 2], EYE); const a = i * 2.4, r = 0.032 * sqrt(i); egg(mb, [r * cos(a), 1.25 + 0.03 * (1 - i / 13), 0.4 + r * sin(a)], 0.043, 0.04, 0.043, 8, 6); } }
  },
  merchant: (mb, l) => {
    figure(mb, { pose: 'walk', robe: 0x6a3a7a, trim: GILT, cloak: 0xc8702a, cloakStyle: BROCADE, sash: 0x2a8a7a, belly: 1, wide: 1.12, skin: 0xb07448, hair: 0x18100c, beard: 0x241812, beardLen: 0.16, wear: 'turban', wearC: 0x2a8a7a, wearC2: 0xd02838, hold: [1, 1], arms: HOLD.gift }, l);
    for (let i = 0; i < 3; i++) { rig(mb, [0x9a1a2c, 0x1a4a94, 0xe8b53c][i], BROCADE); rod(mb, [-0.2, 1.17 + (i > 1 ? 0.1 : 0), 0.33 + (i === 1 ? 0.13 : i > 1 ? 0.06 : 0)], [0.2, 1.17 + (i > 1 ? 0.1 : 0), 0.33 + (i === 1 ? 0.13 : i > 1 ? 0.06 : 0)], 0.062, 0.062, 10); }
  },
  drummer: (mb, l) => { // the little drummer boy (scaled down where he is placed)
    figure(mb, { pose: 'walk', child: 1, robe: 0xc8b088, trim: 0x8a4a2a, sash: 0xc8302a, skin: 0xb8784c, hair: 0x1c120e, hold: [1, 1], arms: [[[0.27, 1.1, 0.1], [0.13, 1.06, 0.36], [-0.2, -0.3, 1]], [[-0.27, 1.1, 0.1], [-0.13, 1.12, 0.36], [0.2, 0, 1]]] }, l);
    rig(mb, 0xb83a2a, LEATHER); mb.lathe([[0.001, 0.72], [0.16, 0.72], [0.17, 0.74], [0.17, 0.94], [0.16, 0.96]], { seg: 22, cz: 0.36 }); rig(mb, 0xf0e4c8, LINEN); mb.lathe([[0.16, 0.955], [0, 0.957]], { seg: 22, cz: 0.36 }); rig(mb, GILT, METAL); for (let i = 0; i < 10; i++) { const p = (q) => [0.174 * cos(q / 10 * TAU), q % 2 ? 0.93 : 0.75, 0.36 + 0.174 * sin(q / 10 * TAU)]; rod(mb, p(i), p(i + 1), 0.007, 0.007, 4, false); }
    for (const s of [1, -1]) { rig(mb, WOOD, LEATHER); rod(mb, [s * 0.15, 1.08, 0.35], [s * 0.05, 1.0, 0.5], 0.011, 0.009, 6); } rig(mb, 0x8a2a1c, LEATHER); rod(mb, [0.15, 0.93, 0.27], [-0.13, 1.4, 0.13], 0.014, 0.014, 5); rod(mb, [-0.13, 1.4, 0.13], [-0.12, 1.41, -0.1], 0.014, 0.014, 5);
  },
  mary: (mb, l) => figure(mb, { pose: 'kneel', woman: 1, robe: 0xe58a9c, trim: 0xf6e0c0, cloak: 0x2f62c4, skin: 0xecbc98, hair: 0x4a2c1a, long: 1, wear: 'veil', wearC: 0x3a72d8, wearC2: 0xf0e4c8, halo: 1, arms: HOLD.pray }, l),
  joseph: (mb, l) => { figure(mb, { pose: 'stand', robe: 0x8a6a48, trim: 0xd8c8a0, cloak: 0xb5782e, sash: CREAM, skin: 0xe0a47a, hair: 0x4b2f1c, beard: 0x553522, beardLen: 0.12, halo: 1, arms: HOLD.staff }, l); pole(mb, [0.27, 0.02, 0.42], [0.27, 1.75, 0.41], 0.019); },
};
// a bedouin tent, open to +z, and a camp fire
function meshTent(v) {
  const mb = new MB(4096), C = [[0x8a2a2a, 0xe8d8b0], [0x2a4a7a, 0xe8d8b0], [0x7a4a24, 0xf0e0c0]][v], W = 2.6, D = 1.9, H = 2.5, E = 1.45, n = 13;
  const top = (u, w) => [u * W, E + (H - E) * pow(1 - abs(w), 1.35) - 0.14 * sin(PI * abs(u * 2 % 1)) * (1 - abs(w)) + 0.03, w * D];
  for (let s = -1; s < 2; s += 2) for (let i = 0; i < n; i++) for (let j = 0; j < 8; j++) {
    rig(mb, C[i & 1], LINEN); const a = top(-1 + 2 * i / n, s * j / 8), b = top(-1 + 2 * (i + 1) / n, s * j / 8), c = top(-1 + 2 * (i + 1) / n, s * (j + 1) / 8), d = top(-1 + 2 * i / n, s * (j + 1) / 8);
    for (const f of [1, -1]) { const N = vnorm([0, f, f * s * 0.5]), q = [a, b, c, d].map((p) => mb.v(p[0], p[1] + f * 0.012, p[2], ...N)); (f * s > 0) ? mb.quad(q[3], q[2], q[1], q[0]) : mb.quad(q[0], q[1], q[2], q[3]); }
  }
  const wall = (a, b, y) => { const m = 10; for (let i = 0; i < m; i++) { rig(mb, C[i & 1], LINEN); const P = (t) => [mix(a[0], b[0], t), mix(a[1], b[1], t)], p = P(i / m), q = P((i + 1) / m), dx = b[0] - a[0], dz = b[1] - a[1], l = hypot(dx, dz); for (const f of [1, -1]) { const N = [-dz / l * f, 0, dx / l * f], V = [[p, 0], [q, 0], [q, y], [p, y]].map(([w, h]) => mb.v(w[0] + N[0] * 0.012, h, w[1] + N[2] * 0.012, ...N)); f > 0 ? mb.quad(V[3], V[2], V[1], V[0]) : mb.quad(V[0], V[1], V[2], V[3]); } } };
  wall([-W, -D], [W, -D], E + 0.04); wall([-W, D], [-W, -D], E + 0.04); wall([W, -D], [W, D], E + 0.04);
  for (const x of [-W, 0, W]) { pole(mb, [x, 0, 0], [x, H + 0.25, 0], 0.045); pole(mb, [x, 0, D], [x, E + 0.05, D], 0.035); rig(mb, GILT, METAL); egg(mb, [x, H + 0.3, 0], 0.07, 0.09, 0.07, 8, 6); }
  rig(mb, C[0], BROCADE); mb.box(-1.7, 0.1, -1.5, 1.7, 0.17, 1.3, 0.02); [[-1.2, 0xe8b53c], [-0.4, 0x2a8a7a], [0.5, 0xb01e2e], [1.3, 0x5d2a94]].forEach(([x, c]) => { rig(mb, c, BROCADE); egg(mb, [x, 0.34, -1.25], 0.36, 0.2, 0.22, 12, 8); });
  rig(mb, 0xffc870, SHINE); egg(mb, [0, 1.75, 0.2], 0.09, 0.13, 0.09, 8, 6); rig(mb, GILT, METAL); mb.lathe([[0.1, 1.86], [0.03, 1.96], [0.008, 2.3]], { seg: 8, cz: 0.2 }); mb.lathe([[0.1, 1.62], [0.11, 1.65]], { seg: 8, cz: 0.2 });
  return mb.build();
}
function meshFire() {
  const mb = new MB(2048);
  for (let i = 0; i < 11; i++) { const a = i / 11 * TAU; rig(mb, [0x6a5a4c, 0x7d6c5a, 0x57493e][i % 3], LEATHER); egg(mb, [0.72 * cos(a), 0.08, 0.72 * sin(a)], 0.19, 0.15, 0.17, 7, 5); }
  for (let i = 0; i < 6; i++) { const a = i * 1.05; pole(mb, [0.5 * cos(a), 0.06, 0.5 * sin(a)], [-0.1 * cos(a), 0.4, -0.1 * sin(a)], 0.06, 0x3a2418); }
  for (let i = 0; i < 6; i++) flame(mb, 0.17 * cos(i * 2.1), 0.12 + 0.08 * (i % 3), 0.17 * sin(i * 2.1), 2.6 + 1.3 * h2(i, 3));
  return mb.build();
}
