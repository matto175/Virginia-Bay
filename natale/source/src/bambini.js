// The children of the city who live their own lives, and Virginia, whom the player walks with (cammina.js): what they look
// like, where feet can stand, how they find their way, and how the children decide what to do. Drawn by childPose (sh_scene.js).
const KID_N = QL(26, 20, 13), VIRGI = { coat: 0x9a4ad0, skirt: 1, wearC: 0xf4eee0, wearC2: 0xe85a9c, scarf: 0xe85a9c, hair: 0x6a3c20, long: 1, eyes: 0x5a3820, boots: 0xf0e6dc, pants: 0x5a2a86, pose: 'walk' };
const NAMES = ['Sofia', 'Omar', 'Giulia', 'Leo', 'Emma', 'Amira', 'Pietro', 'Marta', 'Samuel', 'Chiara', 'Davide', 'Nina', 'Marco', 'Alice', 'Yusuf', 'Bianca', 'Elia', 'Irene', 'Luca', 'Zoe', 'Tommaso', 'Ada', 'Diego', 'Viola', 'Enea', 'Maya'];
const HERO = { x: 1.4, y: LAND, z: 171, yaw: PI, v: 0, ph: 0, act: 0, k: 0, i: 0, vy: 0, side: 1, seen: false }, KD = [];
const GAIT = 8 / 255, ACT = { NONE: 0, WAVE: 1, CHEER: 2, THROW: 3, UP: 4, CROUCH: 5, LAUGH: 6, BALANCE: 7 };

function putKids({ type, put }) {
  const mk = (o) => type([0, 1].map((l) => { const mb = new MB(1 << 15); childFigure(mb, o, l); return mb.build(); }), K.SOLID, QL(20, 14, 10), 1e9, 380, 0, NO_BAKE);
  HERO.i = put(mk(VIRGI), 0, -900, 0, 1, Q0, rgb(0, 0, 0, GAIT));
  const T = LADS.map((o, i) => mk({ ...o, coat: i === 2 ? 0x1f8f9a : o.coat, pose: 'walk', skirt: o.long }));
  for (let n = 0; n < KID_N; n++) {
    // homes: along the avenues, most of them on the south one, where the crib is
    const k = n % 3 ? 0 : 1 + (n / 3 | 0) % 5, s = SPOKES[k], r = k ? 180 + 24 * h2(n, 3) : [206, 156, 172, 262, 190, 268, 178, 150][n % 8] + 5 * h2(n, 5), lat = (h2(n, 7) - 0.5) * 11;
    const e = { n, name: NAMES[n % NAMES.length], x: r * cos(s) - lat * sin(s), y: LAND, z: r * sin(s) + lat * cos(s), yaw: h2(n, 9) * TAU, v: 0, want: 0, ph: h2(n, 1), act: 0, k: 0, size: 0.94 + 0.13 * h2(n, 11), home: [r, k],
      doing: 'idle', t: 1 + 4 * h2(n, 2), tx: 0, tz: 0, side: n & 1 ? 1 : -1, bold: h2(n, 21), play: h2(n, 22), friend: 0, cool: 0, stuck: 0, mate: null, foe: 0, look: null, wind: 0 };
    e.i = put(T[n % T.length], e.x, e.y, e.z, e.size, Q0, rgb(0, 0, 0, GAIT)); KD.push(e);
  }
}

// ---- the ground: how high feet stand at (x, z) for someone at height y; NaN on water
const footAt = (x, z, y = 1e8) => {
  surfaceAt(x, z, y + 1); if (!COL[2]) return COL[0] - CLEAR;
  const r = hypot(x, z); if (r < RB.out(atan2(z, x)) + 0.66) return NaN;
  const h = landY(x, z); return abs(COL[0] - CLEAR - h) < 1e-6 && h > 0.5 ? h : NaN;
};
// round things that are in the way (trees, lamps, tables, the crib): Wd.hard.block, in cells of 4 m
let blk = null; const blkKey = (i, j) => i * 4096 + j;
function blocked(x, z, r) {
  if (!blk) { blk = new Map(); const B = Wd.hard.block; for (let i = 0; i < B.length; i += 3) { const n = B[i + 2] > 1.6 ? 1 : 0, a = floor(B[i] / 4), b = floor(B[i + 1] / 4); for (let p = -n; p <= n; p++) for (let q = -n; q <= n; q++) { const k = blkKey(a + p, b + q), c = blk.get(k); if (c) c.push(i); else blk.set(k, [i]); } } }
  const B = Wd.hard.block, a = floor(x / 4), b = floor(z / 4);
  for (let p = -1; p <= 1; p++) for (let q = -1; q <= 1; q++) { const c = blk.get(blkKey(a + p, b + q)); if (c) for (const i of c) { const dx = x - B[i], dz = z - B[i + 1], R = r + B[i + 2]; if (dx * dx + dz * dz < R * R) return true; } }
  return false;
}
const goAt = (x, z, y) => { const f = footAt(x, z, y); return f - y < 0.62 && y - f < 1.3 && !blocked(x, z, 0.26) ? f : NaN; }; // NaN: cannot step there
const ok = (v) => v === v; // not NaN
// take a step of `d` metres towards (dx, dz), round whatever is in the way; false if there is no way
const FEEL = [0, 0.5, -0.5, 1, -1, 1.6, -1.6];
function stepOn(e, dx, dz, d) {
  const l = hypot(dx, dz); if (l < 1e-6) return false; dx /= l; dz /= l; const a = max(d, 0.45), free = ok(goAt(e.x, e.z, e.y));
  for (const f of FEEL) {
    const c = cos(f * e.side), s = sin(f * e.side), X = dx * c - dz * s, Z = dx * s + dz * c; let y = goAt(e.x + X * d, e.z + Z * d, e.y);
    if (free ? !(y === y && ok(goAt(e.x + X * a, e.z + Z * a, y))) : !ok(y = footAt(e.x + X * d, e.z + Z * d, e.y)) || abs(y - e.y) > 0.62) continue; // whoever stands in something is let out
    e.x += X * d; e.z += Z * d; e.fy = y; e.hx = X; e.hz = Z; return true;
  }
  return false;
}

// ---- finding the way: A* on squares of 2 m over the city, their heights worked out when first asked for
const NAV = 230, NAVN = NAV * 2 + 1, navH = new Float32Array(NAVN * NAVN).fill(Infinity); let navG = null, navP = null;
const navY = (i, j) => { const o = j * NAVN + i; if (navH[o] === Infinity) { const x = (i - NAV) * 2, z = (j - NAV) * 2; navH[o] = blocked(x, z, 0.4) ? NaN : footAt(x, z); } return navH[o]; };
function findWay(x0, z0, x1, z1, most = 70000) {
  const I = (v) => clamp(round(v / 2) + NAV, 1, NAVN - 2), near = (x, z) => { const a = I(x), b = I(z); for (let r = 0; r < 5; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j++) if (max(abs(i), abs(j)) === r && a + i > 0 && b + j > 0 && a + i < NAVN - 1 && b + j < NAVN - 1 && ok(navY(a + i, b + j))) return (b + j) * NAVN + a + i; return -1; };
  const A = near(x0, z0), B = near(x1, z1); if (A < 0 || B < 0) return null; if (!navG) { navG = new Float32Array(NAVN * NAVN); navP = new Int32Array(NAVN * NAVN); } navG.fill(1e9);
  const bx = B % NAVN, bz = B / NAVN | 0, H = (o) => { const a = abs(o % NAVN - bx), b = abs((o / NAVN | 0) - bz); return max(a, b) + 0.414 * min(a, b); };
  const hp = [[H(A), A]], push = (f, o) => { let i = hp.push([f, o]) - 1; while (i) { const p = (i - 1) >> 1; if (hp[p][0] <= f) break; hp[i] = hp[p]; i = p; } hp[i] = [f, o]; }, pop = () => { const t = hp[0], l = hp.pop(); if (hp.length) { let i = 0; for (;;) { let c = 2 * i + 1; if (c >= hp.length) break; if (c + 1 < hp.length && hp[c + 1][0] < hp[c][0]) c++; if (hp[c][0] >= l[0]) break; hp[i] = hp[c]; i = c; } hp[i] = l; } return t; };
  navG[A] = 0; navP[A] = -1; let best = A, bh = H(A), n = 0;
  while (hp.length && n++ < most) {
    const [f, o] = pop(), g = navG[o]; if (f > g + H(o) + 1e-3) continue; if (o === B) { best = B; break; } const h = H(o); if (h < bh) { bh = h; best = o; } const i = o % NAVN, j = o / NAVN | 0, y = navH[o]; if (i < 1 || j < 1 || i > NAVN - 2 || j > NAVN - 2) continue;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!a && !b) continue; const q = (j + b) * NAVN + i + a, Y = navY(i + a, j + b), D = a && b ? 1.414 : 1; if (Y !== Y || abs(Y - y) > 1.9 * D) continue; if (a && b && !(ok(navY(i + a, j)) && ok(navY(i, j + b)))) continue;
      const G = g + D; if (G < navG[q] - 1e-4) { navG[q] = G; navP[q] = o; push(G + H(q), q); }
    }
  }
  const W = []; for (let o = best; o >= 0; o = navP[o]) W.push([(o % NAVN - NAV) * 2, ((o / NAVN | 0) - NAV) * 2]); W.reverse(); if (best === B) W.push([x1, z1]);
  // straighten: skip points that can be seen from the last one kept
  const sees = (p, q) => { const l = hypot(q[0] - p[0], q[1] - p[1]), n = ceil(l); let y = footAt(p[0], p[1]); for (let i = 1; i <= n; i++) { const x = p[0] + (q[0] - p[0]) * i / n, z = p[1] + (q[1] - p[1]) * i / n, f = footAt(x, z); if (f !== f || abs(f - y) > 1.1 || blocked(x, z, 0.5)) return false; y = f; } return true; };
  const O = []; for (let i = 0; i < W.length - 1;) { let j = min(W.length - 1, i + 24); while (j > i + 1 && !sees(i ? W[i] : [x0, z0], W[j])) j--; O.push(W[j]); i = j; } return { way: O, whole: best === B };
}

// ---- every square that can be reached on foot from the avenue, found a few hundred at a time while the city runs: whoever comes
// down from the sky lands on one of these, never on a roof, a tree or an islet with no bridge
let reach = null, front = null, frontAt = 0; const navI = (v) => clamp(round(v / 2) + NAV, 1, NAVN - 2);
function spread(most) {
  if (!reach) { reach = new Uint8Array(NAVN * NAVN); const o = navI(171) * NAVN + navI(0); reach[o] = 1; front = [o]; }
  while (frontAt < front.length && most-- > 0) {
    const o = front[frontAt++], i = o % NAVN, j = o / NAVN | 0, y = navH[o] === Infinity ? navY(i, j) : navH[o]; if (i < 1 || j < 1 || i > NAVN - 2 || j > NAVN - 2) continue;
    for (const [a, b] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const q = (j + b) * NAVN + i + a; if (reach[q]) continue; const Y = navY(i + a, j + b); if (Y === Y && abs(Y - y) <= 1.9) { reach[q] = 1; front.push(q); } }
  }
}
// the nearest point to (x, z) where she can stand and walk away from
function landAt(x, z) {
  const far = hypot(x, z) > 450; if (far) { const y = footAt(x, z); if (ok(y) && y < 45 && !blocked(x, z, 0.4) && [0, 1, 2, 3].every((k) => ok(goAt(x + 1.2 * cos(k * PI / 2), z + 1.2 * sin(k * PI / 2), y)))) return [x, z]; }
  spread(1e9); const a = navI(x), b = navI(z), good = (o, X, Z) => { const y = navH[o]; return [[1, 0], [-1, 0], [0, 1], [0, -1]].filter(([p, q]) => ok(goAt(X + p, Z + q, y))).length > 2; }; let best = null, d = 1e9;
  for (let r = 0; r < NAVN && (r - 1) * 2 < d; r++) for (let i = -r; i <= r; i++) for (let j = -r; j <= r; j += abs(i) === r ? 1 : 2 * r || 1) { const p = a + i, q = b + j; if (p < 1 || q < 1 || p > NAVN - 2 || q > NAVN - 2) continue; const o = q * NAVN + p; if (!reach[o]) continue; const X = (p - NAV) * 2, Z = (q - NAV) * 2, l = hypot(X - x, Z - z); if (l < d && good(o, X, Z)) { d = l; best = [X, Z]; } }
  return best || [1.4, 171];
}

// ---- the children's minds. Each looks round a few times a second, weighs what it could do by what is near, by its nature
// (bold, playful) and by what it has just done, and does the most tempting thing.
const near2 = (e, x, z) => hypot(e.x - x, e.z - z), turnTo = (e, x, z, dt, k = 7) => { e.yaw += angd(atan2(x - e.x, z - e.z), e.yaw) * (1 - exp(-dt * k)); };
const sky3 = new Float64Array(3); // where the sleigh is
const sleighAt = () => { const U = UB[V_MAIN]; if (sT < 0 && !DR.on) return 1e9; sky3[0] = U[O_SANTA]; sky3[1] = U[O_SANTA + 1]; sky3[2] = U[O_SANTA + 2]; return 0; };
const start_ = (e, d, t, x, z) => { e.doing = d; e.t = t; if (x !== undefined) { e.tx = x; e.tz = z; } e.stuck = 0; };
function decide(e, t) {
  if (BT.on && e.foe) return; const dh = HERO.seen ? near2(e, HERO.x, HERO.z) : 1e9; let best = 0, go = null; const want = (s, f) => { s *= 0.8 + 0.4 * Math.random(); if (s > best) { best = s; go = f; } };
  // a present on the ground, or coming down: run for it
  for (let i = 0; i < S_GIFTS; i++) { const g = gifts[i]; if (g[6] < 2 || e.doing === 'gift') continue; const d = near2(e, g[3], g[4]); if (d < 55) want(1.6 - d / 90 + e.bold * 0.3, () => { start_(e, 'gift', 16, g[3], g[4]); e.g = i; }); }
  if (sleighAt() === 0) { const d = hypot(sky3[0] - e.x, sky3[1] - e.y, sky3[2] - e.z); if (d < 210) want(1.35 - d / 400, () => { start_(e, 'sky', 2.5); if (dh < 22) bubble(e, ['Guarda! Babbo Natale!', 'La slitta! La slitta!', 'Ciao, Babbo Natale!'][e.n % 3], 3); }); }
  if (dh < 7 && e.cool < t) want(0.9 + e.friend * 0.15, () => { start_(e, 'greet', 3.4); e.cool = t + 25 + 20 * Math.random(); chat(e); });
  if (dh < 16 && e.friend > 1 && e.cool < t + 12) want(0.55, () => start_(e, 'follow', 9));
  const dk = near2(e, cLead[0], cLead[2]); if (dk < 45 && dk > 7) want(0.62, () => { const a = atan2(e.x - cLead[0], e.z - cLead[2]); start_(e, 'watch', 7, cLead[0] + 6 * sin(a), cLead[2] + 6 * cos(a)); });
  for (const o of KD) if (o !== e && near2(e, o.x, o.z) < 13) {
    if (o.doing === 'idle' || o.doing === 'stroll') { want(0.34 + 0.35 * e.play * o.play, () => { for (const [p, q] of [[e, o], [o, e]]) { start_(p, 'balls', 9 + 5 * Math.random()); p.mate = q; p.wind = 0.4 + Math.random(); } }); want(0.3 * (1 - e.bold) + 0.1, () => { start_(e, 'talk', 6); e.mate = o; start_(o, 'talk', 6); o.mate = e; }); }
    break;
  }
  want(0.3, () => start_(e, 'idle', 2 + 4 * Math.random())); want(0.22 * e.play + 0.1, () => start_(e, 'snow', 6 + 4 * Math.random()));
  want(0.5, () => { // somewhere else along the avenue
    const s = SPOKES[e.home[1]], r = clamp(e.home[0] + (Math.random() - 0.5) * 44, 134, 300), l = (Math.random() - 0.5) * 12; start_(e, 'stroll', 14, r * cos(s) - l * sin(s), r * sin(s) + l * cos(s)); e.run = Math.random() < 0.3 + 0.4 * e.play;
  });
  go();
}
function moveKid(e, dt, t) {
  let tx = null, tz = 0, sp = 0, act = 0, k = 0; e.t -= dt; const d = near2(e, e.tx, e.tz), to = (x, z, v, stop = 1) => { if (near2(e, x, z) > stop) { tx = x; tz = z; sp = v; return false; } return true; };
  if (BT.on && e.foe) { [tx, tz, sp, act, k] = foeMind(e, dt, t); if (tx === null && !act) turnTo(e, HERO.x, HERO.z, dt); }
  else if (TK.on && TK.who.kid === e) { e.t = max(e.t, 1.5); turnTo(e, HERO.x, HERO.z, dt); if (TK.actT > 0) { act = TK.act; k = min(1, TK.actT * 3); } } // talking with Virginia (parla.js)
  else switch (e.doing) {
    case 'stroll': if (to(e.tx, e.tz, e.run ? 4.6 : 1.7)) start_(e, 'idle', 1.5); break;
    case 'gift': { const g = gifts[e.g]; if (g[6] < 2) { start_(e, 'idle', 1); break; } if (to(g[3], g[4], 5.2, g[6] === 3 ? 0.9 : 1.6 + (e.n % 4) * 0.5)) { turnTo(e, g[3], g[4], dt); act = ACT.CHEER; k = 1; if (g[6] === 3) { g[6] = 0; hideAt(SANTA.gift + e.g); puff(g[0], g[1] + 0.4, g[2], 34, 1.2, t); start_(e, 'joy', 3.5); if (near2(e, F[CX], F[CZ]) < 40) bubble(e, ['Un regalo! Evviva!', 'Per me? Grazie!', 'Che bello!'][e.n % 3], 3); } } break; }
    case 'joy': act = ACT.CHEER; k = 1; break;
    case 'sky': { sleighAt(); turnTo(e, sky3[0], sky3[2], dt, 4); act = e.t < 1.6 && e.bold > 0.35 ? ACT.CHEER : ACT.UP; k = min(1, e.t * 3); break; }
    case 'greet': turnTo(e, HERO.x, HERO.z, dt); act = ACT.WAVE; k = min(1, e.t * 3, (3.4 - e.t) * 4); break;
    case 'follow': if (to(HERO.x, HERO.z, near2(e, HERO.x, HERO.z) > 5 ? 5.4 : 2.6, 2.2)) turnTo(e, HERO.x, HERO.z, dt); break;
    case 'watch': if (to(e.tx, e.tz, 3)) { turnTo(e, cLead[0], cLead[2], dt, 3); act = e.bold > 0.5 ? ACT.WAVE : 0; k = 1; } break;
    case 'talk': if (to(e.mate.x, e.mate.z, 1.8, 1.25)) { turnTo(e, e.mate.x, e.mate.z, dt); const a = sin(t * 0.8 + e.n); act = a > 0.55 ? ACT.LAUGH : 0; k = 1; } break;
    case 'snow': act = ACT.CROUCH; k = min(1, e.t * 2, 0.75 + 0.25 * sin(t * 2.6 + e.n)); break; // making a snowball, or a very small snowman
    case 'balls': { const m = e.mate; turnTo(e, m.x, m.z, dt); const dm = near2(e, m.x, m.z); if (dm > 9) to(m.x, m.z, 3.4); else if (dm < 4) { tx = 2 * e.x - m.x; tz = 2 * e.z - m.z; sp = 2.6; }
      e.wind -= dt; if (e.wind < 0.55) { act = ACT.THROW; k = clamp((0.55 - e.wind) / 0.55 * 0.62, 0.03, 1); } if (e.wind < 0) { throwAt(e, m.x, m.y + 0.7, m.z, 0.5); e.wind = 1.3 + 1.6 * Math.random(); } break; }
  }
  if (e.hurt > 0) { e.hurt -= dt; act = ACT.LAUGH; k = 1; sp *= 0.3; }
  if (e.t < 0 || e.stuck > 0.7) { e.stuck = 0; decide(e, t); }
  // keep a little apart from the others and from Virginia
  let dx = 0, dz = 0; if (tx !== null) { const l = hypot(tx - e.x, tz - e.z) || 1; dx = (tx - e.x) / l; dz = (tz - e.z) / l; }
  let px = 0, pz = 0; for (const o of KD) if (o !== e) { const X = e.x - o.x, Z = e.z - o.z, l = X * X + Z * Z; if (l < 0.85 && l > 1e-6) { px += X / l * 0.5; pz += Z / l * 0.5; } } if (HERO.seen) { const X = e.x - HERO.x, Z = e.z - HERO.z, l = X * X + Z * Z; if (l < 0.8 && l > 1e-6) { px += X / l; pz += Z / l; } }
  if (px || pz) { dx += px; dz += pz; sp = max(sp, 1.1); }
  e.v += ((sp && (dx || dz) ? sp : 0) - e.v) * (1 - exp(-dt * 7));
  if (e.v > 0.05 && (dx || dz)) { if (stepOn(e, dx, dz, e.v * dt)) { if (sp > 1.2) e.yaw += angd(atan2(e.hx, e.hz), e.yaw) * (1 - exp(-dt * 8)); } else { e.stuck += dt; e.side = -e.side; e.v = 0; } }
  poseKid(e, act, k, dt);
}
// send the pose to the shader: height eased over steps, the stride turned by the distance covered
const kF = new Float32Array(12), kU = new Uint32Array(kF.buffer);
function poseKid(e, act, k, dt, size = e.size || 1) {
  if (e.fy === undefined) e.fy = e.y; if (!e.air) e.y += (e.fy - e.y) * (1 - exp(-dt * 14)); const g = clamp(e.v / 7, 0, 1); e.ph = (e.ph + e.v * dt / (0.35 + 2.1 * g)) % 1;
  if (act !== e.act) { e.k -= dt * 6; if (e.k <= 0 || act === ACT.THROW) { e.act = act; e.k = act === ACT.THROW ? k : 0; } } else if (act === ACT.THROW) e.k = k; else e.k += (k - e.k) * (1 - exp(-dt * 9));
  kF[0] = e.x; kF[1] = e.y; kF[2] = e.z; kF[3] = size; kF[4] = 0; kF[5] = sin(e.yaw / 2); kF[6] = 0; kF[7] = cos(e.yaw / 2); kU[8] = (rgb(e.ph, g, 0, GAIT) | (e.act * 32 + round(clamp(e.k, 0, 1) * 31)) << 16) >>> 0;
  Q.writeBuffer(bInst, e.i * 48, kF, 0, 9); footShade(e.x, e.air ? e.fy : e.y, e.z, 0.33 * size);
}
// nobody stands between the camera and Virginia: whoever does takes a step aside
function makeWay(e, dt) {
  const dx = HERO.x - F[CX], dz = HERO.z - F[CZ], l = hypot(dx, dz); if (l < 1 || l > 9) return; const ux = dx / l, uz = dz / l, a = (e.x - F[CX]) * ux + (e.z - F[CZ]) * uz, s = (e.x - F[CX]) * -uz + (e.z - F[CZ]) * ux;
  if (a > -0.6 && a < l - 0.5 && abs(s) < 1.25) { const q = s < 0 ? -1 : 1; stepOn(e, -uz * q, ux * q, 1.9 * dt); }
}
function moveKids(dt, t) {
  if (dt > 0) for (const e of KD) {
    const d = near2(e, F[CX], F[CZ]); if (d > 170 && !e.foe) { e.away = (e.away || 0) + dt; if (e.away < 0.25) continue; moveKid(e, min(e.away, 0.3), t); e.away = 0; } else { if (d < 9 && PM === WALK && !menu && !(TK.on && TK.who.kid === e)) makeWay(e, dt); moveKid(e, dt, t); }
  }
  if (OW.on && PM) OW.on = false; if (OW.on) { owlPose(dt); HERO.seen = false; } else owlHide();
  if (HERO.seen && PM && PM !== WALK && PM !== BALLGAME && HERO.leap) { HERO.leap.t = 9; leapFrame(0); } if (!(HERO.swim && HERO.seen)) swimHide();
  if (HERO.seen && HERO.swim && PM !== WALK && PM !== BALLGAME) swimPose(dt);
  else if (HERO.seen && PM !== WALK && PM !== BALLGAME) { HERO.v = 0; HERO.air = false; poseKid(HERO, PM === TRIS && G3.over ? ACT.CHEER : 0, 1, dt, 1.04); }
  moveBalls(dt, t);
}

// ---- snowballs
const BALLS = Array.from({ length: 20 }, () => ({ on: 0, x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, by: null, i: 0 })), BALL_V = 15, G_ = 9.8;
function snowPuff(x, y, z, n) { for (let i = 0; i < n; i++) { snowAt = snowAt + 1 >= SPARKS ? SPARK_GOLD : snowAt + 1; const o = snowAt * 4; sparkData[o] = x; sparkData[o + 1] = y; sparkData[o + 2] = z; sparkData[o + 3] = F[TIME]; } F[SPK] = max(F[SPK], F[TIME] + 1); cPuff = 1; } let snowAt = SPARK_GOLD - 1;
function throwAt(e, x, y, z, miss = 0) {
  const b = BALLS.find((b) => !b.on); if (!b) return; const sx = e.x - cos(e.yaw) * -0.14, sy = e.y + 1.22, sz = e.z - sin(e.yaw) * 0.14, dx = x - sx + (Math.random() - 0.5) * 2 * miss, dz = z - sz + (Math.random() - 0.5) * 2 * miss, d = max(hypot(dx, dz), 0.5), V = max(BALL_V, sqrt(d * G_) * 1.15), dy = y - sy;
  const q = V * V, D = q * q - G_ * (G_ * d * d + 2 * dy * q), tan_ = D > 0 ? (q - sqrt(D)) / (G_ * d) : 1, c = 1 / sqrt(1 + tan_ * tan_); Object.assign(b, { on: 1, x: sx, y: sy, z: sz, vx: dx / d * V * c, vy: V * c * tan_, vz: dz / d * V * c, by: e, age: 0 });
}
function moveBalls(dt, t) {
  for (const b of BALLS) {
    if (!b.on) continue; b.age += dt; const n = ceil(BALL_V * dt / 0.25) || 1, h = dt / n;
    for (let s = 0; s < n && b.on; s++) {
      b.vy -= G_ * h; b.x += b.vx * h; b.y += b.vy * h; b.z += b.vz * h; let hit = null;
      for (const e of KD) if (e !== b.by && abs(b.y - e.y - 0.65) < 0.75 && near2(e, b.x, b.z) < 0.42) { hit = e; break; }
      if (!hit && HERO.seen && b.by !== HERO && abs(b.y - HERO.y - 0.65) < 0.75 && near2(HERO, b.x, b.z) < 0.36) hit = HERO;
      if (hit) { b.on = 0; snowPuff(b.x, b.y, b.z, 16); ballHit(hit, b.by, t); }
      else if (b.y < floorAt2(b.x, b.z, b.y) + 0.04 || b.age > 4) { b.on = 0; snowPuff(b.x, b.y + 0.05, b.z, 9); } else if (blocked(b.x, b.z, -0.05) && b.y < LAND + 2.4) { b.on = 0; snowPuff(b.x, b.y, b.z, 9); }
    }
    if (b.on) putAt(b.i, b.x, b.y, b.z, 1, Q0); else hideAt(b.i);
  }
}
const floorAt2 = (x, z, y) => { surfaceAt(x, z, y + 1); return COL[0] - (COL[2] ? CLEAR_W : CLEAR); };
