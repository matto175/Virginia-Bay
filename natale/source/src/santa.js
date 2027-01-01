// Father Christmas. Every minute or two he flies a tour over the roofs by himself. "Chiama Babbo Natale" (key B or the button),
// even while he is in the sky: the sleigh passes close to the camera, drops presents on parachutes, circles the great tree and
// leaves towards the moon. "Guida la slitta" (key G): the player has the reins (driveSleigh). Its instances (SANTA, city.js) are rewritten every frame.
const S_KEY = 2.3, S_N = 9, S_GIFTS = 6; // seconds between path points; reindeer; presents
const sPath = new Float64Array(3 * 32), sP = new Float64Array(3), sQ = new Float64Array(3), sI = new Float32Array(8);
let sLen = 0, sT = -1, sSaid = 0;
// falling presents: x, y, z, vx, vz, ground, state (0 none, 1 waiting to drop, 2 falling, 3 landed), drop time
const gifts = Array.from({ length: S_GIFTS }, () => new Float64Array(8));
// golden dust behind the sleigh: position, birth time; a ring the shader reads (sh_snow.js)
const SPARKS = 700, sparkData = new Float32Array(SPARKS * 4).fill(-1e3); let sparkAt = 0;
const santaGone = () => sT < 0 && !DR.on;
let skyPt = null; const lookTo = (x, y, z, s) => { skyPt = [x, y, z]; sLook = s; }, gazeAt = () => skyPt || (sleighAt() === 0 ? sky3 : null); // where the view turns up to: fireworks, or the sleigh
let sLook = 0; // seconds for which the view may turn up towards him by itself
let sAuto = false, sNext = 45, sFlyby = 0; // flying by himself; when he comes next
// near: he was called, and passes close to the camera, even if he is already in the sky. Otherwise a tour over the roofs
function callSanta(near = true) {
  const x = F[CX], y = F[CY], z = F[CZ], fx = sin(F[YAW]), fz = -cos(F[YAW]), rx = -fz, rz = fx, P = [];
  const at = (a, r, u) => P.push([x + fx * a + rx * r, max(y + u, u > 60 ? 80 : 28), z + fz * a + rz * r]);
  if (near) {
    if (sT >= 0) { sAt(sT / S_KEY, sP); sAt(sT / S_KEY + 0.05, sQ); const h = vnorm([sQ[0] - sP[0], 0, sQ[2] - sP[2]]), d = hypot(x - sP[0], z - sP[2]); P.push([sP[0], sP[1], sP[2]], [sP[0] + h[0] * 45, sP[1] + 4, sP[2] + h[2] * 45]); if (d > 260) at(190, -85, 62); } else { at(560, -210, 190); at(300, -130, 105); }
    at(135, -62, 44); at(56, -24, 17); at(37, 9, 12.5); at(52, 48, 20); at(95, 95, 45);
  } else {
    const a0 = Math.random() * TAU; for (const [r, h, k] of [[1500, 420, 0], [900, 230, 0.12], [520, 120, 0.3], [330, 84, 0.75], [285, 74, 1.25], [260, 70, 1.8], [215, 72, 2.4], [130, 76, 3.0]]) P.push([r * cos(a0 + k), h, r * sin(a0 + k)]);
  }
  // round the great tree, then off towards the moon
  const l = P[P.length - 1]; let a = atan2(l[2], l[0]); const n = 6;
  for (let i = 0; i < n; i++) { const R = i === 0 ? 75 : 46; a += (i ? 1.05 : 0.5); P.push([R * cos(a), 72 + i * 8, R * sin(a)]); }
  for (const d of [170, 420, 800, 1300]) P.push([SUN[0] * d, 118 + SUN[1] * d * 1.05, SUN[2] * d]);
  // keep the way clear of the great tree
  P.forEach((p, i) => { const d = hypot(p[0], p[2]); if (d < 30 && p[1] < 140) { const k = 30 / max(d, 1e-3); p[0] *= k; p[2] *= k; } sPath.set(p, i * 3); });
  if (near) { sLook = 9; skyPt = null; } sLen = P.length; sT = 0; sSaid = near ? 0 : 1; sAuto = !near; sFlyby = sLen - 14; // the path point next to the camera
  gifts.forEach((g, i) => { if (near && g[6] === 2) return; g[6] = 1; g[7] = (near ? sFlyby + i * 0.28 : 3.4 + i * 0.75) * S_KEY; hideAt(SANTA.gift + i); hideAt(SANTA.chute + i); });
}
// present i let go at (x, y, z), to land at (tx, tz)
function letGo(i, x, y, z, tx, tz) { const g = gifts[i]; g[6] = 2; g[0] = x; g[1] = y; g[2] = z; g[3] = tx; g[4] = tz; g[5] = floorAt(tx, tz); }
// Catmull-Rom point at path parameter u into o
function sAt(u, o) {
  const m = sLen - 1; u = u < 0 ? 0 : u > m - 1e-3 ? m - 1e-3 : u; const i = u | 0, f = u - i, a = (i ? i - 1 : 0) * 3, b = i * 3, c = b + 3, d = (i + 2 > m ? m : i + 2) * 3;
  for (let k = 0; k < 3; k++) { const A = sPath[a + k], B = sPath[b + k], C = sPath[c + k], D = sPath[d + k]; o[k] = 0.5 * (2 * B + (C - A) * f + (2 * A - 5 * B + 4 * C - D) * f * f + (3 * B - A - 3 * C + D) * f * f * f); }
}
function putAt(i, x, y, z, s, q) { sI[0] = x; sI[1] = y; sI[2] = z; sI[3] = s; sI[4] = q[0]; sI[5] = q[1]; sI[6] = q[2]; sI[7] = q[3]; Q.writeBuffer(bInst, i * 48, sI); }
function hideAt(i) { putAt(i, 0, -900, 0, 1e-3, Q0); }
// place instance i on the path at u, `lat` metres to its side, turned along it
function onPath(i, u, lat, s) {
  sAt(u, sP); sAt(u + 0.03, sQ); const fw = vnorm([sQ[0] - sP[0], (sQ[1] - sP[1]) * 0.8, sQ[2] - sP[2]]), sd = vnorm(vcross([0, 1, 0], fw)), up = vcross(fw, sd);
  putAt(i, sP[0] + sd[0] * lat, sP[1], sP[2] + sd[2] * lat, s, qBasis(sd, up, fw));
}
const sparkle = (x, y, z, t) => { const o = sparkAt * 4; sparkAt = (sparkAt + 1) % SPARK_GOLD; sparkData[o] = x + (Math.random() - 0.5) * 2.4; sparkData[o + 1] = y + Math.random() * 1.2; sparkData[o + 2] = z + (Math.random() - 0.5) * 2.4; sparkData[o + 3] = t; };
const lampOn = (x, y, z) => { for (const U of [UB[V_MAIN], UB[V_MIR]]) { U[O_SANTA] = x; U[O_SANTA + 1] = y; U[O_SANTA + 2] = z; } };
function moveSanta(dt, t) {
  let light = 0;
  if (DR.on) { driveSleigh(dt, t); light = 0.4; }
  else if (sT < 0) { if ((sNext -= dt) < 0) callSanta(false); }
  else {
    sT += dt; const u = sT / S_KEY, end = sLen - 1.05, K = 1.7;
    if (u > end) { sT = -1; sNext = 60 + 55 * Math.random(); for (let i = 0; i <= S_N; i++) hideAt(SANTA.deer + i); }
    else {
      const k = K * min(1, (end - u) * 1.4) + 1e-3; // shrinks to a point by the moon
      // reindeer ahead of the sleigh, evenly spaced along the path; the last (Rudolph) alone in front
      let v = u; const step = (d) => { sAt(v, sP); sAt(v + 0.02, sQ); v += d * 0.02 / max(hypot(sQ[0] - sP[0], sQ[1] - sP[1], sQ[2] - sP[2]), 1e-3); };
      onPath(SANTA.deer + S_N, u, 0, k); const sx = sP[0], sy = sP[1], sz = sP[2], ahead = vnorm([sQ[0] - sx, sQ[1] - sy, sQ[2] - sz]); step(1.6 * k); step(1.6 * k);
      for (let p = 0; p < 5; p++) { if (p === 4) onPath(SANTA.deer, v, 0, k); else { onPath(SANTA.deer + 1 + p * 2, v, 0.62 * k, k); onPath(SANTA.deer + 2 + p * 2, v, -0.62 * k, k); } step(1.35 * k); step(1.35 * k); }
      light = 1; lampOn(sx + ahead[0] * 4, sy + 4, sz + ahead[2] * 4);
      for (let i = 0; i < 4; i++) { sAt(u - dt / S_KEY * i / 4, sQ); sparkle(sQ[0], sQ[1], sQ[2], t); }
      if (!sSaid && u > sFlyby - 0.3) { sSaid = 1; greet(); }
      for (let i = 0; i < S_GIFTS; i++) if (gifts[i][6] === 1 && sT > gifts[i][7]) {
        const a = Math.random() * TAU, q = 5 + Math.random() * 7; // called: to a spot in front of the camera
        letGo(i, sx, sy + 0.5, sz, sAuto ? sx + q * cos(a) : F[CX] + sin(F[YAW]) * 17 + q * cos(a), sAuto ? sz + q * sin(a) : F[CZ] - cos(F[YAW]) * 17 + q * sin(a));
      }
    }
  }
  UB[V_MAIN][O_SANTA + 3] = UB[V_MIR][O_SANTA + 3] = light;
  for (let i = 0; i < S_GIFTS; i++) {
    const g = gifts[i]; if (g[6] !== 2) continue;
    const e = 1 - exp(-dt * 0.55); g[0] += (g[3] - g[0]) * e; g[2] += (g[4] - g[2]) * e; g[1] -= dt * 3.2;
    const w = 0.13 * sin(t * 1.6 + i), q = qMul(qYaw(i * 1.3 + t * 0.3), qAxis(0, 0, 1, w));
    if (g[1] <= g[5]) { g[1] = g[5]; g[6] = 3; hideAt(SANTA.chute + i); putAt(SANTA.gift + i, g[0], g[1], g[2], 0.8, qYaw(i * 1.3)); }
    else { putAt(SANTA.gift + i, g[0], g[1], g[2], 0.8, q); putAt(SANTA.chute + i, g[0], g[1], g[2], 0.8, q); }
  }
}

// The player at the reins. Rudolph's nose (x, y, z) is steered; the team and the sleigh follow along the trail he leaves.
const DR = { on: false, x: 0, y: 0, z: 0, yaw: 0, pit: 0, roll: 0, v: 24, tx: 0, ty: 0, boost: 0, n: 0, clock: 0, best: 0, done: false, goals: [] };
const TR_N = 256, TR_S = 0.4, trail = new Float64Array(TR_N * 3), D_K = 1.3; let trAt = 0, trOver = 0, gAt = 0;
const D_GOALS = 8, D_V = 25, D_EASY = 17; let easy = (() => { try { return localStorage.vbAiuto !== '0'; } catch { return true; } })(); // with help: slower, wider rings, and the team leans towards the next one
function startDrive() {
  // take over where he is, or start behind the camera, over the roofs
  if (sT >= 0) { sAt(sT / S_KEY, sP); sAt(sT / S_KEY + 0.05, sQ); } else { sP[0] = F[CX]; sP[1] = max(F[CY] + 25, 50); sP[2] = F[CZ]; sQ[0] = sP[0] + sin(F[YAW]); sQ[2] = sP[2] - cos(F[YAW]); sQ[1] = sP[1]; }
  let yaw = atan2(sQ[0] - sP[0], sQ[2] - sP[2]); if (hypot(sP[0], sP[2]) > 420) { const k = 420 / hypot(sP[0], sP[2]); sP[0] *= k; sP[2] *= k; yaw = atan2(-sP[0], -sP[2]) + 0.6; } if (hypot(sP[0], sP[2]) < 60) { sP[0] = 0; sP[2] = 210; yaw = 0.8; }
  sT = -1; Object.assign(DR, { on: true, x: sP[0], y: clamp(sP[1], 42, 62), z: sP[2], yaw, pit: 0, roll: 0, v: easy ? D_EASY : D_V, n: 0, clock: 0, done: false });
  for (let i = 0; i < TR_N; i++) { const d = (TR_N - 1 - i) * TR_S; trail[i * 3] = DR.x - sin(yaw) * d; trail[i * 3 + 1] = DR.y; trail[i * 3 + 2] = DR.z - cos(yaw) * d; } trAt = TR_N - 1; trOver = 0;
  for (const g of gifts) { g[6] = 0; } for (let i = 0; i < S_GIFTS; i++) { hideAt(SANTA.gift + i); hideAt(SANTA.chute + i); }
  // eight houses round the city, each a fair way from the last
  const H = []; for (let i = 0; i < HD.length; i += 3) H.push([HD[i], HD[i + 1], HD[i + 2]]); for (let i = 0; i < HV.length; i += 7) if (hypot(HV[i], HV[i + 2]) < 700) H.push([HV[i], HV[i + 2], 9]);
  DR.goals = []; let px = DR.x + sin(yaw) * 90, pz = DR.z + cos(yaw) * 90, h = yaw;
  for (let k = 0; k < D_GOALS; k++) {
    let best = null, bs = 1e9; for (const q of H) { const dx = q[0] - px, dz = q[1] - pz, d = hypot(dx, dz), turn = abs(angd(atan2(dx, dz), h)); if (d < 60 || DR.goals.some((g) => g.h === q)) continue; const s = abs(d - 120) + turn * 70 + Math.random() * 60 + max(0, hypot(q[0], q[1]) - 420) * 0.4; if (s < bs) { bs = s; best = q; } }
    if (!best) break; h = atan2(best[0] - px, best[1] - pz); px = best[0]; pz = best[1]; DR.goals.push({ h: best, x: px, z: pz, y: floorAt(px, pz) + 19 });
  }
}
function stopDrive() { if (!DR.on) return; hideAt(GUIDE.at); DR.on = false; sNext = 40; for (let i = 0; i <= S_N; i++) hideAt(SANTA.deer + i); hideAt(SANTA.ring); hideAt(SANTA.ring + 1); puff(DR.x, DR.y, DR.z, 60, 8, F[TIME]); }
// a point d metres back along the trail into o
function backAt(d, o) { const q = (d - trOver) / TR_S, i = max(0, floor(q)), f = clamp(q - i, 0, 1), a = (trAt - min(i, TR_N - 2) + 2 * TR_N) % TR_N, b = (a - 1 + TR_N) % TR_N; for (let k = 0; k < 3; k++) o[k] = trail[a * 3 + k] + (trail[b * 3 + k] - trail[a * 3 + k]) * f; }
function onTrail(i, d, lat, s, roll) {
  backAt(d + 0.8, sP); backAt(max(0, d - 0.8), sQ); let fw = vnorm([sQ[0] - sP[0], (sQ[1] - sP[1]) * 0.85, sQ[2] - sP[2]]), sd = vnorm(vcross([0, 1, 0], fw)), up = vcross(fw, sd); const c = cos(roll), n = sin(roll), S = sd.map((v, k) => v * c + up[k] * n), U = up.map((v, k) => v * c - sd[k] * n);
  backAt(d, sP); putAt(i, sP[0] + S[0] * lat, sP[1] + S[1] * lat, sP[2] + S[2] * lat, s, qBasis(S, U, fw));
}
function dropGift() { const k = D_K; backAt(17.5 * k, sP); const i = gAt; gAt = (gAt + 1) % S_GIFTS; letGo(i, sP[0], sP[1], sP[2], sP[0] + sin(DR.yaw) * 8, sP[2] + cos(DR.yaw) * 8); chime([19, 12, 7], 0.07, 0.07); return i; }
function driveSleigh(dt, t) {
  const D = DR; let tx = D.tx, ty = D.ty;
  // the way is kept clear: round the great tree and the towers, back towards the city from too far out
  const look = 42 + D.v * 0.7, sn = sin(D.yaw), cs = cos(D.yaw), shun = (x, z, r, top) => { if (D.y > top) return; const dx = x - D.x, dz = z - D.z, f = dx * sn + dz * cs, l = dx * cs - dz * sn; if (f > -5 && f < look + r && abs(l) < r) { const w = (1 - abs(l) / r) * (1 - max(f, 0) / (look + r)) * 2.6 + 0.35; tx = clamp(tx * (1 - min(w, 1)) + (l < 0 ? -1 : 1) * w, -1.7, 1.7); } };
  shun(0, 0, 40, 122); for (let k = 0; k < 6; k++) shun(TWX[k], TWZ[k], 13, 22 + TOWER_HS[k]);
  const R = hypot(D.x, D.z), out = sstep(620, 780, R); if (out > 0) { const home = angd(atan2(-D.x, -D.z), D.yaw); tx = mix(tx, clamp(-home * 1.5, -1, 1), out); }
  const aim_ = D.done ? null : D.goals[D.n]; let slow = 1;
  if (easy && aim_) { // the team knows the way: it helps the turn, and waits while the ring is off to one side
    const a = angd(atan2(aim_.x - D.x, aim_.z - D.z), D.yaw), d = hypot(aim_.x - D.x, aim_.z - D.z); tx = clamp(tx + clamp(-a * 1.6, -0.75, 0.75) * max(0, 1 - 0.75 * abs(tx)), -1.7, 1.7); slow = 1 - 0.4 * sstep(0.35, 1.3, abs(a)) * sstep(150, 50, d);
  }
  D.roll += (tx * 0.55 - D.roll) * (1 - exp(-dt * (easy ? 4.5 : 3))); D.yaw -= D.roll / 0.55 * 0.95 * dt; // to the right: the heading's angle shrinks
  const low = max(floorAt(D.x, D.z), floorAt(D.x + sn * 22, D.z + cs * 22)), ground = R < 45 ? 40 : low; let py = ty * (easy ? 0.45 : 0.55); if (aim_ && abs(ty) < 0.35) py += clamp((aim_.y + 1 - D.y) / max(50, hypot(aim_.x - D.x, aim_.z - D.z)) * 1.3, -0.4, 0.4) * (1 - abs(ty) / 0.35); // hands off: the team finds the height of the next ring
  py = max(py, (ground + 9 - D.y) * 0.09); py = min(py, (175 - D.y) * 0.05); py = clamp(py, -0.7, 0.8); D.pit += (py - D.pit) * (1 - exp(-dt * 3.2));
  D.v += ((D.boost ? (easy ? 34 : 52) : (easy ? D_EASY : D_V) * slow) - D.v) * (1 - exp(-dt * 1.5)); const go = D.v * dt, cp = cos(D.pit); D.x += sin(D.yaw) * cp * go; D.z += cos(D.yaw) * cp * go; D.y = max(D.y + sin(D.pit) * go, ground + 2);
  // the trail, a point every TR_S metres
  trOver += go; let m = floor(trOver / TR_S); trOver -= m * TR_S; const a = trAt * 3, ox = trail[a], oy = trail[a + 1], oz = trail[a + 2], bx = D.x - sin(D.yaw) * cp * trOver, by = D.y - sin(D.pit) * trOver, bz = D.z - cos(D.yaw) * cp * trOver;
  for (let i = 1; i <= m; i++) { trAt = (trAt + 1) % TR_N; const o = trAt * 3, f = i / m; trail[o] = ox + (bx - ox) * f; trail[o + 1] = oy + (by - oy) * f; trail[o + 2] = oz + (bz - oz) * f; }
  const k = D_K; onTrail(SANTA.deer, 0.1, 0, k, D.roll); for (let p = 0; p < 4; p++) for (const s of [0, 1]) onTrail(SANTA.deer + 1 + p * 2 + s, (2.7 + (3 - p) * 2.7) * k, (s ? -0.62 : 0.62) * k, k, D.roll);
  onTrail(SANTA.deer + S_N, 14 * k, 0, k, D.roll * 0.9); const sx = sP[0], sy = sP[1], sz = sP[2]; lampOn(sx + sn * 4, sy + 4, sz + cs * 4); for (let i = 0; i < (D.boost ? 7 : 4); i++) { backAt((14 + 0.7 * i) * k, sQ); sparkle(sQ[0], sQ[1], sQ[2], t); }
  // the camera, behind and above
  backAt(14 * k + 12.5, sQ); sQ[0] -= cos(D.yaw) * 3.6; sQ[2] += sin(D.yaw) * 3.6; const e = D.cut ? 1 : 1 - exp(-dt * 6), P = P6, hi = 6.2 - D.pit * 4; P[0] += (sQ[0] - P[0]) * e; P[1] += (max(sQ[1] + hi, floorAt(P[0], P[2]) + 1.5) - P[1]) * e; P[2] += (sQ[2] - P[2]) * e; const L = [D.x + sin(D.yaw) * 14, D.y + 1 + D.pit * 14, D.z + cos(D.yaw) * 14]; for (let i = 0; i < 3; i++) P[3 + i] += (L[i] - P[3 + i]) * e; if (D.cut) { D.cut = 0; F[RESET] = 1; } aim();
  // the game: fly through the gold ring over a house and the present goes down its chimney
  if (!D.done) D.clock += dt; const g = D.goals[D.n];
  if (g) {
    const dx = g.x - D.x, dz = g.z - D.z, d = hypot(dx, dz), hit = (X, Y, Z) => hypot(X - g.x, (Y - g.y) * 0.9, Z - g.z) < (easy ? 17 : 12.5);
    putAt(SANTA.ring, g.x, g.y, g.z, (easy ? 1.4 : 1) + 0.05 * sin(t * 4), qMul(qYaw(atan2(dx, dz)), qAxis(0, 0, 1, t * 0.7))); const n2 = D.goals[D.n + 1]; if (n2) putAt(SANTA.ring + 1, n2.x, n2.y, n2.z, 0.6, qYaw(atan2(n2.x - g.x, n2.z - g.z))); else hideAt(SANTA.ring + 1);
    if (hit(D.x, D.y, D.z) || hit(sx, sy, sz)) { const i = gAt; gAt = (gAt + 1) % S_GIFTS; letGo(i, sx, sy, sz, g.x, g.z); puff(g.x, g.y - 1, g.z, 90, 13, t); D.n++; chime([0, 4, 7, 12].map((q) => q + D.n)); if (D.n >= D.goals.length) { D.done = true; hideAt(SANTA.ring); hideAt(SANTA.ring + 1); } D.onHit?.(); }
    if (D.done) { hideAt(GUIDE.at); } else { const X = D.x - sin(D.yaw) * 6, Z = D.z - cos(D.yaw) * 6; putAt(GUIDE.at, X, D.y + 7.2 + 0.25 * sin(t * 4), Z, 1.8, qMul(qYaw(atan2(g.x - X, g.z - Z)), qAxis(1, 0, 0, -0.35 - 0.6 * cos(D.dir)))); GU.put = true; }
    D.dir = angd(atan2(dx, dz), D.yaw); D.dist = hypot(d, g.y - D.y); D.up = g.y - D.y;
  }
}
