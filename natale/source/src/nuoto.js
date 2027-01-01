// Virginia swims: in the canals, in the pool under the great tree, in the sea. She goes in by pushing on towards the water or by
// jumping from the edge, with her ring; she climbs out by pushing towards a bank that is not too high.
const SW = { i: 0, out: false, push: 0, said: 0, splash: 0 };
// the level of the water at (x, z) for someone at height y; NaN on dry ground
function waterAt(x, z, y = 1e8) { const f = footAt(x, z, y); if (ok(f)) return NaN; surfaceAt(x, z, y + 1); if (!COL[2]) return NaN; if (hypot(x, z) >= 445 && abs(COL[0] - CLEAR - landY(x, z)) < 1e-6) return max(0, COL[0] - CLEAR); return COL[0] - CLEAR_W; }
const SW_DIP = 0.5; // how deep her feet hang below the place where she would stand on the water
const splash = (x, y, z, n) => { snowPuff(x, y + 0.1, z, n); for (let i = 0; i < 5; i++) snowPuff(x + 0.35 * cos(i * 1.26), y + 0.05, z + 0.35 * sin(i * 1.26), n / 5 | 0); crunch(0.25); };
function leapTo(x, y, z, then) { const H = HERO; H.leap = { x0: H.x, y0: H.y, z0: H.z, x, y, z, t: 0, d: 0.45 + 0.08 * abs(y - H.y) + 0.06 * hypot(x - H.x, z - H.z), then }; H.yaw = atan2(x - H.x, z - H.z); H.air = false; }
// into the water ahead, in direction (dx, dz): true if there is some, close enough and not too far down
function diveAhead(dx, dz, far = 2.6) {
  const H = HERO, l = hypot(dx, dz) || 1; for (let q = 0.5; q <= far; q += 0.3) { const x = H.x + dx / l * q, z = H.z + dz / l * q, w = waterAt(x, z, H.y); if (ok(w) && H.y - w < 6 && w - H.y < 0.6) { const X = H.x + dx / l * (q + 0.7), Z = H.z + dz / l * (q + 0.7), W = waterAt(X, Z, H.y); if (!ok(W) || blocked(X, Z, 0.3)) continue; H.dry = [H.x, H.z]; leapTo(X, W - SW_DIP, Z, () => { H.swim = true; H.v = 1; splash(X, W, Z, 40); if (!SW.said) { SW.said = 1; tell('Splash! Con il salvagente si nuota benissimo. Per uscire vai verso la riva', 5); } }); return true; } }
  return false;
}
// out of it, on a bank ahead
function climbAhead(dx, dz) {
  const H = HERO, l = hypot(dx, dz) || 1, w = H.y + SW_DIP; for (let q = 0.5; q <= 3.6; q += 0.3) { const x = H.x + dx / l * q, z = H.z + dz / l * q, y = footAt(x, z); if (!ok(y) || y - w > 4.9 || y < w - 1 || blocked(x, z, 0.35)) continue; let n = 0; for (let k = 0; k < 8; k++) n += ok(goAt(x + 0.8 * cos(k * PI / 4), z + 0.8 * sin(k * PI / 4), y)); if (n < 4) continue; leapTo(x, y, z, () => { H.swim = false; H.y = H.fy = y; H.v = 0; snowPuff(x, y + 0.05, z, 14); if (WAYP.P) { const { x: X, z: Z, then } = WAYP; WAYP.P = null; if (near2(H, X, Z) > 1) walkTo(X, Z, then); } }); return true; }
  return false;
}
// one frame of it, in place of walking (cammina.js): dx, dz where she wants to go, sp how fast
function swimFrame(dt, dx, dz, sp) {
  const H = HERO, l = hypot(dx, dz); H.v += (sp * 0.72 - H.v) * (1 - exp(-dt * 2.5)); let y = waterAt(H.x, H.z, H.y + 1);
  if (l > 1e-6 && H.v > 0.05) {
    dx /= l; dz /= l; const d = H.v * dt; let go = false; for (const f of [0, 0.5, -0.5, 1, -1]) { const X = dx * cos(f) - dz * sin(f), Z = dx * sin(f) + dz * cos(f), w = waterAt(H.x + X * (d + 0.4), H.z + Z * (d + 0.4), H.y + 1), u = waterAt(H.x + X * d, H.z + Z * d, H.y + 1); if (ok(w) && ok(u) && abs(u - H.y - SW_DIP) < 1.2 && !blocked(H.x + X * d, H.z + Z * d, 0.35)) { H.x += X * d; H.z += Z * d; H.hx = X; H.hz = Z; y = u; go = f === 0; break; } if (!f) SW.push += dt; }
    if (go) SW.push = max(0, SW.push - dt * 2); H.yaw += angd(atan2(dx, dz), H.yaw) * (1 - exp(-dt * 5)); if (SW.push > 0.25 || hop) { if (climbAhead(dx, dz)) SW.push = 0; else if (SW.push > 1.4) { SW.push = 0; WAYP.P = null; tell('Qui la riva è troppo alta: prova più in là', 2.5); } }
  } else { SW.push = 0; if (hop) splash(H.x, H.y + SW_DIP, H.z, 20); }
  hop = 0; if (ok(y)) H.y += (y - SW_DIP + 0.035 * sin(F[TIME] * 1.9) - H.y) * (1 - exp(-dt * 6)); H.fy = H.y;
  if ((SW.splash -= dt) < 0 && H.v > 1) { SW.splash = 0.24; snowPuff(H.x - 0.5 * sin(H.yaw), H.y + SW_DIP + 0.05, H.z - 0.5 * cos(H.yaw), 2); }
}
function leapFrame(dt) { const H = HERO, L = H.leap, u = min(1, (L.t += dt) / L.d); H.x = mix(L.x0, L.x, u); H.z = mix(L.z0, L.z, u); H.y = mix(L.y0, L.y, u) + 4 * u * (1 - u) * (0.7 + 0.25 * abs(L.y - L.y0)); H.fy = H.y; if (u >= 1) { H.leap = null; L.then(); } }
function swimPose(dt) {
  const H = HERO; H.ph = (H.ph + dt * (0.35 + 0.28 * H.v)) % 1; const q = qYaw(H.yaw); poseQ(H.i, H.x, H.y, H.z, 1.04, q, H.ph, clamp(H.v / 3, 0, 1), H.joy > 0 ? 1 : 0, 10); if (H.joy > 0) H.joy -= dt;
  putAt(SW.i, H.x + 0.03 * sin(H.yaw), H.y + SW_DIP + 0.04, H.z + 0.03 * cos(H.yaw), 1.04, qMul(q, qAxis(1, 0, 0, 0.1 + 0.05 * sin(F[TIME] * 2.1)))); SW.out = true;
}
function swimHide() { if (SW.out) { SW.out = false; hideAt(SW.i); } }
// to a place in the water: to the bank nearest to it, then in
function swimTo(x, z) { const H = HERO, go = () => { Object.assign(WAYP, { P: [[x, z]], ghost: 0, slow: 0, i: 0, x, z, then: null, t: 0, run: near2(H, x, z) > 13 }); }; if (!H.swim && !H.leap) { if (!diveAhead(x - H.x, z - H.z, 3.4)) return false; } go(); return true; }
