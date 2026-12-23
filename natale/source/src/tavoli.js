// The game tables beside the south avenue: where they stand and what they are made of. The games are in giochi.js.
// TABLES[i]: place, direction the open side faces, first instance of its children, pieces
const TABLES = [{ x: 11.6, z: 180.5, yaw: -PI / 2 + 0.35, kids: 0, X: 0, O: 0 }, { x: -11.6, z: 184.5, yaw: PI / 2 - 0.35, kids: 0 }];
const T_TOP = 0.6, T_CELL = 0.27; // table height; a cell of the board
const LADS = [
  { coat: 0xc8303a, wearC: 0xf4eee0, scarf: 0x2f8a4a, wearC2: 0xf4eee0, hair: 0x7a4a28, long: 1, eyes: 0x4a78a8 }, { coat: 0x2c62c8, wearC: 0xe8b53c, scarf: 0xc8303a, wearC2: 0xf4eee0, hair: 0x2c1c14, skin: 0xd49a70, eyes: 0x3a2414 },
  { coat: 0x7b3fc0, wearC: 0xf4a0c0, scarf: 0xf4eee0, wearC2: 0xf4eee0, hair: 0xd9a848, long: 1, eyes: 0x4a8a5a }, { coat: 0x2f8a4a, wearC: 0xc8303a, scarf: 0xe8b53c, wearC2: 0xf4eee0, hair: 0x18100c, skin: 0x7a4a2e, eyes: 0x2a1810 },
  { coat: 0xe8883a, wearC: 0x2c62c8, scarf: 0xf4eee0, wearC2: 0xf4eee0, hair: 0x9a4a22, eyes: 0x4a78a8 }, { coat: 0xe85a9c, wearC: 0x7b3fc0, scarf: 0xe8b53c, wearC2: 0xf4eee0, hair: 0x4a2c1a, long: 1, skin: 0xc88c60, eyes: 0x3a2414 },
];
function meshTable(tomb) {
  const mb = new MB(1 << 14), R = tomb ? 1.05 : 0.74;
  rig(mb, 0x7a4a28, LEATHER); mb.lathe([[0.001, T_TOP - 0.07], [R - 0.03, T_TOP - 0.07], [R, T_TOP - 0.055], [R, T_TOP - 0.012], [R - 0.012, T_TOP]], { seg: 40 }); mb.lathe([[R - 0.012, T_TOP], [0, T_TOP]], { seg: 40, flat: true });
  mb.lathe([[0.4, 0], [0.42, 0.05], [0.16, 0.12], [0.11, 0.2], [0.14, 0.34], [0.12, 0.46], [0.24, T_TOP - 0.07]], { seg: 20 });
  // a runner with a gold hem
  rig(mb, tomb ? 0x1f6b35 : 0xb01e2e, WOOL); mb.lathe([[R + 0.012, T_TOP - 0.12], [R + 0.014, T_TOP + 0.002], [R - 0.01, T_TOP + 0.006], [0, T_TOP + 0.006]], { seg: 40 }); rig(mb, GILT, METAL); mb.lathe([[R + 0.02, T_TOP - 0.135], [R + 0.022, T_TOP - 0.115], [R + 0.013, T_TOP - 0.11]], { seg: 40 });
  const stool = (x, z) => { rig(mb, 0x8a5a34, LEATHER); mb.lathe([[0.001, 0.3], [0.18, 0.3], [0.19, 0.325], [0.17, 0.345], [0, 0.35]], { seg: 16, cx: x, cz: z }); for (let i = 0; i < 3; i++) { const a = i * 2.1; rod(mb, [x + 0.17 * cos(a), 0, z + 0.17 * sin(a)], [x + 0.1 * cos(a), 0.31, z + 0.1 * sin(a)], 0.022, 0.022, 6); } };
  for (const [x, z] of seats(tomb)) stool(x, z);
  // a lantern on a tall crook behind
  const zb = -R - 0.75; pole(mb, [0, 0, zb], [0, 2.7, zb], 0.045, 0x2a2624); pole(mb, [0, 2.7, zb], [0, 2.8, zb + 0.75], 0.035, 0x2a2624); rig(mb, 0x2a2624, METAL); mb.lathe([[0.16, 2.55], [0.03, 2.68], [0.01, 2.8]], { seg: 8, cz: zb + 0.75 }); mb.lathe([[0.001, 2.26], [0.13, 2.26], [0.13, 2.29]], { seg: 8, cz: zb + 0.75 }); rig(mb, 0xffc870, SHINE); mb.lathe([[0.1, 2.29], [0.13, 2.54]], { seg: 8, cz: zb + 0.75 });
  const T = T_TOP + 0.008;
  if (!tomb) {
    const h = T_CELL * 1.5; rig(mb, 0xf4e6c8, LEATHER); mb.box(-h - 0.035, T, -h - 0.035, h + 0.035, T + 0.018, h + 0.035, 0.008);
    rig(mb, 0x8a2430, LEATHER); for (const u of [-0.5, 0.5]) { mb.box(u * T_CELL - 0.007, T + 0.017, -h, u * T_CELL + 0.007, T + 0.021, h, 0.001); mb.box(-h, T + 0.017, u * T_CELL - 0.007, h, T + 0.021, u * T_CELL + 0.007, 0.001); }
  } else {
    // the basket with the numbers, cards, beans
    rig(mb, 0xc0935a, LINEN); mb.lathe([[0.001, T], [0.13, T], [0.19, T + 0.13], [0.2, T + 0.15], [0.175, T + 0.145], [0.12, T + 0.05], [0, T + 0.05]], { seg: 24 });
    for (let i = 0; i < 26; i++) { rig(mb, [0xc8303a, 0xf0e0c0, 0x2f8a4a, 0xe8b53c][i % 4], EYE); const a = i * 2.4, r = 0.03 * sqrt(i); egg(mb, [r * cos(a), T + 0.12 + 0.03 * (1 - i / 26), r * sin(a)], 0.028, 0.028, 0.028, 8, 6); }
    seats(1).forEach(([x, z], k) => { const a = atan2(x, z), l = hypot(x, z), c = cos(a), s = sin(a), P = (u, w) => [s * w + c * u, c * w - s * u], w0 = 0.5; for (let i = 0; i < 9; i++) for (let j = 0; j < 3; j++) { rig(mb, h2(i * 3 + j, k + 2) < 0.55 ? 0xfff6e0 : LADS[k].coat, LINEN); const u = (i - 4) * 0.05, w = w0 + 0.12 - j * 0.062, q = [[-0.023, -0.029], [0.023, -0.029], [0.023, 0.029], [-0.023, 0.029]].map(([p, e]) => { const [X, Z] = P(u + p, w + e); return mb.v(X, T + 0.004, Z, 0, 1, 0); }); mb.quad(q[3], q[2], q[1], q[0]); if (h2(i + j * 9, k + 5) < 0.2) { rig(mb, 0x6a2a1c, EYE); const [X, Z] = P(u, w); egg(mb, [X, T + 0.012, Z], 0.013, 0.01, 0.017, 7, 5); } } });
  }
  return mb.build();
}
const seats = (tomb) => (tomb ? [[1.28, 0.25], [-1.28, 0.25], [0.72, -1.05], [-0.72, -1.05]] : [[0.98, 0], [-0.98, 0]]);
function meshMark(o) { // a candy cane crossed with another, or a little wreath
  const mb = new MB(4096), r = 0.085;
  if (!o) { for (const s of [1, -1]) for (let i = 0; i < 12; i++) { const p = (t) => [s * r * (2 * t - 1), 0.022 + (s < 0 ? 0.012 : 0), r * (2 * t - 1)]; rig(mb, i & 1 ? 0xfff6f0 : 0xd8202a, EYE); rod(mb, p(i / 12), p((i + 1) / 12), 0.02, 0.02, 10, i % 11 === 0); } }
  else { for (let i = 0; i < 26; i++) { const a = i / 26 * TAU; rig(mb, [0x1f7a3a, 0x2f9a4a, 0x186030][i % 3], FUR); egg(mb, [r * cos(a), 0.022, r * sin(a)], 0.024, 0.021, 0.024, 7, 5); if (i % 5 === 0) { rig(mb, 0xe02a30, EYE); egg(mb, [r * 1.05 * cos(a), 0.043, r * 1.05 * sin(a)], 0.011, 0.011, 0.011, 7, 5); } } rig(mb, 0xe8b53c, METAL); for (const s of [1, -1]) egg(mb, [s * 0.021, 0.04, r + 0.004], 0.022, 0.013, 0.013, 8, 6); }
  return mb.build();
}
const lad = (o) => { const mk = (l) => { const mb = new MB(1 << 14); childFigure(mb, { pose: 'sit', ...o }, l); return mb.build(); }; return [mk(0), mk(1)]; };
function putTables({ type, put, occ }) {
  let k = 0;
  TABLES.forEach((t, j) => {
    const q = qYaw(t.yaw), c = cos(t.yaw), s = sin(t.yaw), y = LAND + 0.02; put(type([meshTable(j)], K.SOLID, 1e9, 1e9, 420), t.x, y, t.z, 1, q, 0); occ.push([t.x, t.z, 4.2]);
    seats(j).forEach(([x, z], i) => { const n = put(type(lad(LADS[k++]), K.SOLID, 14, 1e9, 300, 0, NO_BAKE), t.x + x * c + z * s, y, t.z - x * s + z * c, 1, qYaw(t.yaw + atan2(-x, -z)), rgb(0.13 + i * 0.27, 0, 0, 5 / 255)); if (!i) t.kids = n; });
    if (!j) for (const o of [0, 1]) { const ty = type([meshMark(o)], K.SOLID, 1e9, 1e9, 120, 0, NO_BAKE); for (let i = 0; i < 5; i++) { const n = put(ty, 0, -900, 0, 1, q, 0); if (!i) t[o ? 'O' : 'X'] = n; } }
  });
}
