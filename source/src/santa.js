// "Chiama Babbo Natale" (key B or the button): the sleigh flies in from ahead of the camera, passes close by, drops presents
// on parachutes, circles the great tree and leaves towards the moon. Its instances (SANTA, city.js) are rewritten every frame.
const S_KEY = 2.3, S_N = 9, S_GIFTS = 6; // seconds between path points; reindeer; presents
const sPath = new Float64Array(3 * 32), sP = new Float64Array(3), sQ = new Float64Array(3), sI = new Float32Array(8);
let sLen = 0, sT = -1, sSaid = 0;
// falling presents: x, y, z, vx, vz, ground, state (0 none, 1 waiting to drop, 2 falling, 3 landed), drop time
const gifts = Array.from({ length: S_GIFTS }, () => new Float64Array(8));
// golden dust behind the sleigh: position, birth time; a ring the shader reads (sh_snow.js)
const SPARKS = 700, sparkData = new Float32Array(SPARKS * 4).fill(-1e3); let sparkAt = 0;
const santaGone = () => sT < 0;
function callSanta() {
  if (sT >= 0) return false;
  const x = F[CX], y = F[CY], z = F[CZ], fx = sin(F[YAW]), fz = -cos(F[YAW]), rx = -fz, rz = fx, P = [];
  const at = (a, r, u) => P.push([x + fx * a + rx * r, max(y + u, u > 60 ? 80 : 28), z + fz * a + rz * r]);
  at(560, -210, 190); at(300, -130, 105); at(135, -62, 44); at(56, -24, 17); at(37, 9, 12.5); at(52, 48, 20); at(95, 95, 45);
  // round the great tree, then off towards the moon
  const l = P[P.length - 1]; let a = atan2(l[2], l[0]); const n = 6;
  for (let i = 0; i < n; i++) { const R = i === 0 ? 75 : 46; a += (i ? 1.05 : 0.5); P.push([R * cos(a), 72 + i * 8, R * sin(a)]); }
  for (const d of [170, 420, 800, 1300]) P.push([SUN[0] * d, 118 + SUN[1] * d * 1.05, SUN[2] * d]);
  // keep the way clear of the great tree
  P.forEach((p, i) => { const d = hypot(p[0], p[2]); if (d < 30 && p[1] < 140) { const k = 30 / max(d, 1e-3); p[0] *= k; p[2] *= k; } sPath.set(p, i * 3); });
  sLen = P.length; sT = 0; sSaid = 0;
  gifts.forEach((g, i) => { g[6] = 1; g[7] = (3.0 + i * 0.28) * S_KEY; hideAt(SANTA.gift + i); hideAt(SANTA.chute + i); });
  return true;
}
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
function moveSanta(dt, t) {
  let light = 0;
  if (sT >= 0) {
    sT += dt; const u = sT / S_KEY, end = sLen - 1.05, K = 1.7;
    if (u > end) { sT = -1; for (let i = 0; i <= S_N; i++) hideAt(SANTA.deer + i); }
    else {
      const k = K * min(1, (end - u) * 1.4) + 1e-3; // shrinks to a point by the moon
      // reindeer ahead of the sleigh, evenly spaced along the path; the last (Rudolph) alone in front
      let v = u; const step = (d) => { sAt(v, sP); sAt(v + 0.02, sQ); v += d * 0.02 / max(hypot(sQ[0] - sP[0], sQ[1] - sP[1], sQ[2] - sP[2]), 1e-3); };
      onPath(SANTA.deer + S_N, u, 0, k); const sx = sP[0], sy = sP[1], sz = sP[2], ahead = vnorm([sQ[0] - sx, sQ[1] - sy, sQ[2] - sz]); step(1.6 * k); step(1.6 * k);
      for (let p = 0; p < 5; p++) { if (p === 4) onPath(SANTA.deer, v, 0, k); else { onPath(SANTA.deer + 1 + p * 2, v, 0.62 * k, k); onPath(SANTA.deer + 2 + p * 2, v, -0.62 * k, k); } step(1.35 * k); step(1.35 * k); }
      light = 1; const U = UB[V_MAIN], M = UB[V_MIR]; U[O_SANTA] = M[O_SANTA] = sx + ahead[0] * 4; U[O_SANTA + 1] = M[O_SANTA + 1] = sy + 4; U[O_SANTA + 2] = M[O_SANTA + 2] = sz + ahead[2] * 4;
      for (let i = 0; i < 4; i++) { const o = sparkAt * 4; sparkAt = (sparkAt + 1) % SPARKS; sAt(u - dt / S_KEY * i / 4, sQ); sparkData[o] = sQ[0] + (Math.random() - 0.5) * 2.4; sparkData[o + 1] = sQ[1] + Math.random() * 1.2; sparkData[o + 2] = sQ[2] + (Math.random() - 0.5) * 2.4; sparkData[o + 3] = t; }
      if (!sSaid && u > 2.7) { sSaid = 1; greet(); }
      for (const g of gifts) if (g[6] === 1 && sT > g[7]) {
        g[6] = 2; g[0] = sx; g[1] = sy + 0.5; g[2] = sz; const a = Math.random() * TAU, q = 5 + Math.random() * 7; // drift to a spot in front of the camera
        g[3] = F[CX] + sin(F[YAW]) * 17 + q * cos(a); g[4] = F[CZ] - cos(F[YAW]) * 17 + q * sin(a); surfaceAt(g[3], g[4], 1e9); g[5] = COL[0] - (COL[2] ? CLEAR_W : CLEAR);
      }
    }
    Q.writeBuffer(bSparks, 0, sparkData);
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
