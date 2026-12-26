// The journey of the Wise Men, by itself and for ever: out of the eastern desert, along the outer quay, up the south avenue in
// the snow to the crib. The comet flies ahead and stops over the stable; the caravan adores the child for a while, then, in a
// cloud of golden dust, sets out again. Every member's instance (CARA, city.js) is rewritten each frame.
const C_V = 2.6, C_STAY = 75; // walking speed, m/s; seconds round the crib
const cX = [], cZ = []; // the way, a point every metre
{
  const P = WAY, n = P.length; let L = [], at = (a, b, c, d, u) => 0.5 * (2 * b + (c - a) * u + (2 * a - 5 * b + 4 * c - d) * u * u + (3 * b - a - 3 * c + d) * u * u * u);
  for (let i = 0; i < n - 1; i++) { const a = P[max(0, i - 1)], b = P[i], c = P[i + 1], d = P[min(n - 1, i + 2)], m = ceil(hypot(c[0] - b[0], c[1] - b[1]) * 2); for (let k = 0; k < m; k++) L.push([at(a[0], b[0], c[0], d[0], k / m), at(a[1], b[1], c[1], d[1], k / m)]); }
  L.push(P[n - 1]); let left = 0;
  for (let i = 0; i < L.length - 1; i++) { const [ax, az] = L[i], [bx, bz] = L[i + 1], l = hypot(bx - ax, bz - az); while (left <= l) { cX.push(ax + (bx - ax) * left / l); cZ.push(az + (bz - az) * left / l); left += 1; } left -= l; }
}
const C_LEN = cX.length - 1, cP = new Float64Array(4); // cP: x, z, direction
function wayAt(s) {
  const q = clamp(s, 0, C_LEN - 1e-3), i = q | 0, f = q - i, a = max(0, i - 2), b = min(C_LEN, i + 3), dx = cX[b] - cX[a], dz = cZ[b] - cZ[a], l = hypot(dx, dz);
  cP[0] = cX[i] + (cX[i + 1] - cX[i]) * f; cP[1] = cZ[i] + (cZ[i + 1] - cZ[i]) * f; cP[2] = dx / l; cP[3] = dz / l;
  if (s < 0) { cP[0] += cP[2] * s; cP[1] += cP[3] * s; }
}
const C_SNOW = cX.findIndex((x, i) => hypot(x, cZ[i]) < 452), C_AVE = cX.findIndex((x, i) => x < 5.5 && cZ[i] < 436); // where the desert ends, where the avenue begins
// who walks where: k = cast, d = metres behind the star, lat = to the side, kind = the shader's gait, leave = where it leaves
// the way, tail = the last steps, look = what it turns to in the end, from / to = shown only between these moments (seconds after arriving)
const CARAVAN = [];
{
  const C0 = CRIB.z, add = (k, d, lat, kind, tail, o = {}) => { CARAVAN.push({ k, d, lat, kind, tail, s: 1, leave: C_LEN, look: [0, C0 + 0.4], after: 0, ...o }); return CARAVAN.length - 1; };
  // places round the crib, an aisle left open in the middle
  const arc = (r, a) => [r * sin(a * DEG), C0 + r * cos(a * DEG)], go = (p) => (p[0] < 0 ? [[0.5, C0 + 11], [p[0] * 0.7, C0 + 10.4], p] : [p]);
  add('star', 0, 0, 1, go(arc(5.7, -47)));
  add('torch0', 2.6, 0.75, 1, go(arc(5.6, 58))); add('torch1', 2.6, -0.75, 1, go(arc(5.6, -62)));
  add('drummer', 4.6, 0.6, 1, go(arc(5.2, 33)), { s: 0.68 }); add('drummer', 5.3, -0.6, 1, go(arc(5.2, -32)), { s: 0.64 });
  // the kings ride in, their camels kneel by the avenue, the kings walk on
  const spot = [[-1.45, C0 + 2.55], [1.6, C0 + 2.75], [2.75, C0 + 3.2]], pz = [C0 + 28, C0 + 34, C0 + 40];
  for (let i = 0; i < 3; i++) {
    const leave = C_LEN - (pz[i] + 9 - WAY[WAY.length - 1][1]), d = 9.5 + i * 6.3, park = [[3.2, pz[i] + 6.5], [-3.2, pz[i] + 4], [-4.5, pz[i] + 1.5], [-4.6, pz[i]]];
    const r = add('rider' + i, d, 0, 2, park, { leave, look: [-4.6, 0], to: 2 }); add('camel' + i, d, 0, 2, park, { leave, look: [-4.6, 0], from: 2 });
    CARAVAN[r].king = i; add('king' + i, 0, 0, 1, [[-3.3, pz[i] - 1], [-3.4, C0 + 21], [-2.2, C0 + 11.5], ...(i ? [[0.4, C0 + 8]] : []), spot[i]], { host: r, look: [0, C0 + 0.3], to: i ? 1e9 : 0.6 });
    if (!i) add('kneel', 0, 0, 1, [spot[0]], { host: r, twin: CARAVAN.length - 1, from: 0.6, look: [0, C0 + 0.3] });
    add('torch' + (i & 1), d - 3, i & 1 ? 0.95 : -0.95, 1, go(arc(6.5 + 0.9 * i, i & 1 ? 66 : -68)));
  }
  for (let i = 0; i < 2; i++) { const z = C0 + 46 + i * 6; add('pack' + i, 31 + i * 6.4, 0, 2, [[3.2, z + 6.5], [-3.2, z + 4], [-4.5, z + 1.5], [-4.6, z]], { leave: C_LEN - (z + 9 - WAY[WAY.length - 1][1]), look: [-4.6, 0] }); add(i ? 'shepherd1' : 'merchant', 28.6 + i * 6.4, 0.7, 1, go(arc(7.6, i ? 24 : -25))); }
  for (let i = 0; i < 2; i++) add('donkey', 43.5 + i * 3.4, 0, 6, [[4.9, C0 + 21 + i * 3.6]], { leave: C_LEN - (C0 + 23 + i * 3.6 - WAY[WAY.length - 1][1]), look: [4.9, 0] });
  // the crowd, two by two
  const folk = ['woman0', 'shepherd0', 'woman1', 'shepherd1', 'woman2', 'shepherd2', 'torch1', 'woman1', 'shepherd1', 'woman0', 'merchant', 'woman2', 'shepherd0', 'torch0', 'woman1', 'shepherd2', 'woman0', 'shepherd1', 'woman2', 'shepherd0'];
  const A = [[6.6, 26], [6.6, -27], [6.6, 38], [6.6, -41], [6.7, 51], [6.7, -55], [7.6, 36], [7.6, -37], [7.7, 47], [7.7, -49], [7.8, 58], [7.8, -61], [8.7, 21], [8.7, -22], [8.7, 31], [8.7, -32], [8.8, 41], [8.8, -43], [8.9, 51], [8.9, -54]];
  folk.forEach((k, i) => add(k, 49.5 + floor(i / 2) * 1.75 + (i & 1) * 0.5, (i & 1 ? -0.62 : 0.62) + 0.15 * h2(i, 4), 1, go(arc(...A[i])), { s: 0.9 + 0.13 * h2(i, 8) }));
  for (let i = 0; i < 7; i++) add(i === 3 ? 'sheepB' : 'sheep', 69 + i * 0.75, 0.95 * (h2(i, 2) - 0.5) * 1.8, 7, [[2.6 + 0.95 * (i % 3), C0 + 11.2 + 1.5 * floor(i / 3)]], { s: 0.85 + 0.2 * h2(i, 6), look: [2, C0] });
  add('shepherd2', 74.6, 0.2, 1, [[5.9, C0 + 13.5]]);
  for (const m of CARAVAN) { // the tail as distances
    m.i = CARAVAN.indexOf(m); wayAt(m.leave); let p = m.host === undefined ? [cP[0] + (cP[3]) * m.lat * -0.7, cP[1]] : m.twin !== undefined ? m.tail[0] : CARAVAN[m.host].tail[3]; m.P = [p, ...m.tail]; m.L = [0];
    for (let i = 1; i < m.P.length; i++) m.L.push(m.L[i - 1] + hypot(m.P[i][0] - m.P[i - 1][0], m.P[i][1] - m.P[i - 1][1]));
    m.far = m.L[m.L.length - 1]; m.yaw = null; m.go = 0; m.end = m.host === undefined ? m.d + m.leave + m.far : 0;
  }
  for (const m of CARAVAN) if (m.host !== undefined) { const h = m.twin !== undefined ? CARAVAN[m.twin] : CARAVAN[m.host]; m.d = 0; m.start = m.twin !== undefined ? h.start : h.end + 2.3 * C_V; m.end = m.start + (m.twin !== undefined ? h.far : m.far); }
}
const C_END = max(...CARAVAN.map((m) => m.end)), CARA = { at: 0 }; // CARA.at: first instance
let cS = 120, cI = null, cU = null, cSaid = '', cT0 = -1, cPuff = 0; // how far the star has walked; instance data
const cLead = new Float64Array(7); // for the camera: a king's x, y, z, direction, and the comet's height
// the comet: over the way ahead of the caravan, down over the stable at the end
const comet = new Float64Array([0, 200, 0]);
const floorAt = (x, z) => { surfaceAt(x, z, 1e9); if (!COL[2]) return COL[0] - CLEAR; const h = landY(x, z); return abs(COL[0] - CLEAR - h) < 1e-6 ? h : COL[0] - CLEAR_W; };
function puff(x, y, z, n, w, t) { for (let i = 0; i < n; i++) { const o = sparkAt * 4; sparkAt = (sparkAt + 1) % SPARK_GOLD; sparkData[o] = x + (Math.random() - 0.5) * w; sparkData[o + 1] = y + Math.random() * 2.2; sparkData[o + 2] = z + (Math.random() - 0.5) * w; sparkData[o + 3] = t + Math.random() * 0.6; } F[SPK] = max(F[SPK], t + 5); cPuff = 1; }
const C_THERE = CARAVAN.find((m) => m.king === 1).end + 3 * C_V, chapterOf = () => (cS < C_SNOW ? 0 : cS < C_AVE ? 1 : cS < C_THERE ? 2 : 3); // C_THERE: the kings are before the child
function skipChapter(t) { const c = chapterOf(); cS = [C_SNOW + 30, C_AVE + 25, C_THERE + 1, 60][c]; if (c === 3) for (const m of CARAVAN) m.yaw = null; return (c + 1) % 4; }
function moveCaravan(dt, t) {
  if (!cI) { cI = new Float32Array(Wd.inst.slice(CARA.at * 48, (CARA.at + CARAVAN.length) * 48)); cU = new Uint32Array(cI.buffer); }
  const s0 = cS, wait = TK.on && TK.who.m; if (!wait) cS += dt * C_V; // the caravan stops while Virginia talks with one of them (parla.js)
  if (cS > C_END + C_STAY * C_V) { // off again: golden dust, then the desert
    for (const m of CARAVAN) { const o = m.i * 12; if (cI[o + 1] > -100 && m.i % 2) puff(cI[o], cI[o + 1], cI[o + 2], 10, 1.4, t); m.yaw = null; }
    cS = 0;
  }
  for (const m of CARAVAN) {
    const o = m.i * 12; let q = cS - m.d - (m.host === undefined ? 0 : m.start), x, z, dx, dz, walk = 1, hidden = false, since;
    if (m.host === undefined && q < m.leave) { wayAt(q); const w = m.lat * (q < C_SNOW ? 1.9 : q < C_SNOW + 30 ? mix(1.9, 1, (q - C_SNOW) / 30) : 1); x = cP[0] - cP[3] * w; z = cP[1] + cP[2] * w; dx = cP[2]; dz = cP[3]; since = -1; }
    else {
      const e = m.host === undefined ? q - m.leave : q; since = (cS - m.end) / C_V; if (e < 0) hidden = true;
      let i = 1; while (i < m.P.length - 1 && e > m.L[i]) i++;
      const a = m.P[i - 1], b = m.P[i], l = m.L[i] - m.L[i - 1] || 1e-3, f = clamp((e - m.L[i - 1]) / l, 0, 1); x = mix(a[0], b[0], f); z = mix(a[1], b[1], f); dx = b[0] - a[0]; dz = b[1] - a[1];
      if (e >= m.far) { walk = 0; dx = m.look[0] - x; dz = m.look[1] - z; }
    }
    if (wait) { walk = 0; if (m === wait && m.kind === 1) { dx = HERO.x - x; dz = HERO.z - z; } }
    if (m.to !== undefined && since > m.to || m.from !== undefined && since < m.from) hidden = true;
    const want = atan2(dx, dz); if (m.yaw === null || dt === 0) { m.yaw = want; m.go = walk; } else { m.yaw += angd(want, m.yaw) * (1 - exp(-dt * (walk ? 3.2 : 2))); m.go += (walk - m.go) * (1 - exp(-dt * 5)); }
    if (hidden) { cI[o + 1] = -900; cI[o + 3] = 1e-3; continue; }
    const y = floorAt(x, z), big = m.kind === 2; let tilt = 0; if (big && since < 0) { const h = 1.1; tilt = atan2(floorAt(x + sin(m.yaw) * h, z + cos(m.yaw) * h) - floorAt(x - sin(m.yaw) * h, z - cos(m.yaw) * h), 2 * h); }
    const c = cos(m.yaw / 2), s = sin(m.yaw / 2), tc = cos(tilt / 2), ts = -sin(tilt / 2);
    cI[o] = x; cI[o + 1] = y; cI[o + 2] = z; cI[o + 3] = m.s; cI[o + 4] = c * ts; cI[o + 5] = s * tc; cI[o + 6] = -s * ts; cI[o + 7] = c * tc;
    cU[o + 8] = rgb(h2(m.i, 3), m.go, 0, m.kind / 255); footShade(x, y, z, big ? 1.05 : m.kind === 6 ? 0.6 : m.kind === 7 ? 0.4 : 0.36 * m.s);
    if (m.king === 1) { cLead[0] = x; cLead[1] = y; cLead[2] = z; cLead[3] = sin(m.yaw); cLead[4] = cos(m.yaw); }
  }
  Q.writeBuffer(bInst, CARA.at * 48, cI);
  // comet and torches for the shaders
  const near = sstep(C_LEN - 210, C_LEN - 15, cS); wayAt(min(cS + 75, C_LEN)); const gx = mix(cP[0], 0, near), gz = mix(cP[1], CRIB.z - 0.6, near), gy = mix(LAND + 84, LAND + 15.5, near * near * (3 - 2 * near)), e = dt === 0 || abs(cS - s0) > 10 ? 1 : 1 - exp(-dt * 0.8);
  comet[0] += (gx - comet[0]) * e; comet[1] += (gy - comet[1]) * e; comet[2] += (gz - comet[2]) * e; wayAt(cS + 40);
  const back = vnorm([-cP[2] * (1 - near) + 0.35 * near, 0.32 + 0.62 * near, -cP[3] * (1 - near) - 0.35 * near]), mid = min(cS - 34, C_LEN - 12); wayAt(mid); const my = floorAt(cP[0], cP[1]), len = mix(30, 7, sstep(C_LEN - 20, C_LEN + 40, cS));
  for (const U of [UB[V_MAIN], UB[V_MIR]]) { U.set(comet, 188); U[191] = 1 + 0.12 * sin(t * 2.1); U.set(back, 192); U[195] = 1; U[196] = cP[0]; U[197] = my; U[198] = cP[1]; U[199] = len; U[200] = cP[2]; U[201] = cP[3]; TABLES.forEach((T, i) => { const z = i ? -1.05 : -0.74; U[204 + i * 4] = T.x + z * sin(T.yaw); U[205 + i * 4] = LAND + 2.35; U[206 + i * 4] = T.z + z * cos(T.yaw); U[207 + i * 4] = 1; }); }
}
// the camera that follows the journey: shots of a few seconds, each [seconds, ahead, side, up, look ahead, look side, look up,
// drift ahead], in metres from the second king; at the crib, fixed places
const C_SHOTS = [[11, 5.4, 4.8, 1.8, 0, 0, 2.3, -4], [10, -13, -6, 5.5, 6, 0, 3, 5], [9, 2.4, 6.5, 2.4, 0.3, 0, 2.6, -4], [11, 25, 11, 9, -6, 0, 2, -7], [9, -26, 3.6, 1.6, -40, 0, 1.4, -8], [11, -30, -9, 7, 60, 0, 34, 6]];
const C_FIN = [[10, 0.2, 5.0, 15.5, 0, 1.6, 0, 1.2], [12, -7.5, 3.4, 13, 0.6, 1.6, 3, -1.5], [10, 0.25, 2.3, 6.4, 0, 1.35, 1.2, -1.2], [12, 4.6, 5.2, 16.5, 0, 6, 1, 2.5]]; // seconds, x, up, z, look x, up, z, drift
let shotI = 0, shotT = 0, shotCut = true, shotBad = 0, shotTry = 0;
function followCaravan(dt) {
  const fin = cS > C_THERE, A = fin ? C_FIN : C_SHOTS; shotT += dt; if (shotI >= A.length || shotT > A[shotI][0]) { shotI = (shotI + 1) % A.length; shotT = 0; shotCut = true; }
  const S = A[shotI], u = shotT / S[0], v = u * u * (3 - 2 * u); let x, y, z, tx, ty, tz;
  if (fin) { x = S[1] + (S[1] > 0 ? 1 : -1) * 0.15 * v; y = LAND + S[2]; z = CRIB.z + S[3] + S[7] * v; tx = S[4]; ty = LAND + S[5]; tz = CRIB.z + S[6]; }
  else { const [lx, ly, lz, fx, fz] = cLead, a = S[1] + S[7] * v, at = (f, s) => [lx + fx * f - fz * s, lz + fz * f + fx * s]; [x, z] = at(a, S[2]); const r = hypot(x, z); if (r < 452) { if (x < 14) x = clamp(x, -5.6, 5.6); else if (r > 433) { x *= 433 / r; z *= 433 / r; } } y = max(ly + S[3], floorAt(x, z) + 1.3); [tx, tz] = at(S[4], S[5]); ty = ly + S[6]; }
  if (!fin) { // a tree in the way, or a camel's flank: another shot
    let bad = false; for (let k = 0.08; k < 0.9; k += 0.1) { const X = mix(x, cLead[0], k), Z = mix(z, cLead[2], k); if (blocked(X, Z, hypot(X, Z) < 452 ? 1.3 : 0.4)) { bad = true; break; } }
    if (cI) for (const m of CARAVAN) { const o = m.i * 12; if (cI[o + 1] > -100 && hypot(cI[o] - x, cI[o + 2] - z) < (m.kind === 2 ? 3.1 : 1.3) && y < cI[o + 1] + (m.kind === 2 ? 4.2 : 2.3)) { bad = true; break; } }
    shotBad = bad ? shotBad + (shotCut ? 1 : dt) : 0; if (shotBad > 0.5 && shotTry < A.length) { shotTry++; shotI = (shotI + 1) % A.length; shotT = 0; shotCut = true; followCaravan(0); return; } if (!bad) shotTry = 0;
  }
  const e = shotCut ? 1 : 1 - exp(-dt * 2.2), P = P6; P[0] += (x - P[0]) * e; P[1] += (y - P[1]) * e; P[2] += (z - P[2]) * e; P[3] += (tx - P[3]) * e; P[4] += (ty - P[4]) * e; P[5] += (tz - P[5]) * e; aim(); if (shotCut) { F[RESET] = 1; shotCut = false; }
}
