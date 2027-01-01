// On foot with Virginia: walking, the camera that follows her, what the children say, the snowball match, travelling by map.
const store = (k, v) => { try { if (v === undefined) return localStorage[k]; localStorage[k] = v; } catch {} };
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const WC = { a: PI, p: 0.2, d: 4.6, free: 0, ty: LAND + 1, to: null, look: 0, high: 0 }, WAYP = { P: null, i: 0, x: 0, z: 0, then: null, t: 0 }; // the camera: direction, height, distance; the way she follows
const JOY = { x: 0, y: 0, on: false }; let hop = 0;
function placeHero(x, z, yaw = HERO.yaw) {
  let y = footAt(x, z); for (let r = 0.7; (!ok(y) || blocked(x, z, 0.3)) && r < 14; r += 0.7) for (let i = 0; i < 12; i++) { const X = x + r * cos(i * 0.52), Z = z + r * sin(i * 0.52), q = footAt(X, Z); if (ok(q) && !blocked(X, Z, 0.4)) { x = X; z = Z; y = q; r = 99; break; } }
  if (!ok(y)) { x = 1.4; z = 171; y = LAND; } Object.assign(HERO, { x, y, z, yaw, fy: y, v: 0, vy: 0, air: false, seen: true, swim: false, leap: null }); WAYP.P = null; WC.a = yaw; WC.free = 0; WC.cut = 1;
}
// go to (x, z), then do something
function walkTo(x, z, then = null) {
  if (HERO.swim || HERO.leap) { Object.assign(WAYP, { P: [[x, z]], ghost: 0, slow: 0, i: 0, x, z, then, t: 0, run: near2(HERO, x, z) > 13 }); return; }
  if (!then && PM === WALK && ok(waterAt(x, z)) && !blocked(x, z, 0.35)) { // into the water: from the bank nearest to there
    const x0 = HERO.x, z0 = HERO.z, l = hypot(x - x0, z - z0) || 1, X = (q) => x0 + (x - x0) * q / l, Z = (q) => z0 + (z - z0) * q / l; let q = l; while (q > 0.6 && !(ok(footAt(X(q), Z(q))) && !blocked(X(q), Z(q), 0.3))) q -= 0.4;
    const bank = () => { if (!swimTo(x, z)) tell('Qui non si può scendere in acqua', 2.5); }; if (q <= 0.8) bank(); else walkTo(X(q), Z(q), bank); return;
  }
  if (!then && (!ok(footAt(x, z)) || blocked(x, z, 0.26))) { // water, or something standing there: as far as one can go that way
    const x0 = HERO.x, z0 = HERO.z, l = hypot(x - x0, z - z0); let q = l; while (q > 0.6 && !(ok(footAt(x0 + (x - x0) * q / l, z0 + (z - z0) * q / l)) && !blocked(x0 + (x - x0) * q / l, z0 + (z - z0) * q / l, 0.3))) q -= 0.4;
    if (q <= 0.6) { tell('Lì non si arriva a piedi: prova a volare!', 2.5); return; } x = x0 + (x - x0) * q / l; z = z0 + (z - z0) * q / l;
  }
  const near = near2(HERO, x, z), inCity = hypot(x, z) < 455 && hypot(HERO.x, HERO.z) < 455, r = inCity && near > 3 ? findWay(HERO.x, HERO.z, x, z) : null, P = r ? r.way : [[x, z]]; if (!P.length) { tell('Lì non si arriva a piedi: prova a volare!', 2.5); return; }
  if (r && !r.whole && near2({ x: P[P.length - 1][0], z: P[P.length - 1][1] }, x, z) > 6) tell('Fin là non si arriva a piedi: mi avvicino!', 2.5);
  const e = P[P.length - 1]; Object.assign(WAYP, { P, ghost: 0, slow: 0, i: 0, x: e[0], z: e[1], then, t: 0, run: near > 13 });
}
// how far back the camera can stand, seen from direction a at height p, with nothing in between
function roomAt(a, p, D) {
  const H = HERO, cp = cos(p); let d = D; for (let q = 0.8; q <= D + 0.2; q += 0.4) { const X = H.x - sin(a) * cp * q, Z = H.z - cos(a) * cp * q, Y = WC.ty + sin(p) * q; surfaceAt(X, Z, Y + 0.5); if (COL[0] - 0.5 > Y + 1.3 || blocked(X, Z, 0.05) && Y < LAND + 2) { d = max(0.9, q - 0.5); break; } }
  while (d > 0.5 && floorAt2(H.x - sin(a) * cp * d - cos(a) * 0.35, H.z - cos(a) * cp * d + sin(a) * 0.35, WC.ty + 1) - (WC.ty + sin(p) * d) > 1) d -= 0.25; return d; // never up on a wall or a roof
}
// the direction nearest to the present one from which there is room, or the roomiest
function openSide(D, want) { let best = WC.a, m = 0; for (let k = 0; k < 24; k++) { const a = WC.a + (k % 2 ? 1 : -1) * ceil(k / 2) * PI / 12, r = roomAt(a, 0.2, D); if (r >= want) return a; if (r > m) { m = r; best = a; } } return best; }
function walkFrame(dt, t) {
  // the wish: keys, the finger's joystick, or the way being followed
  const H = HERO, fx = sin(WC.a), fz = cos(WC.a); let f = kf - kb, s = kr - kl, run = ks, dx = 0, dz = 0, sp = 0;
  if (JOY.on) { f = -JOY.y; s = JOY.x; run = hypot(f, s) > 0.86; }
  if (f || s) { WAYP.P = null; dx = fx * f - fz * s; dz = fz * f + fx * s; sp = (run ? 7 : 3.7) * min(1, hypot(f, s) + 0.15); }
  else if (WAYP.P) {
    const p = WAYP.P[WAYP.i], last = WAYP.i === WAYP.P.length - 1; dx = p[0] - H.x; dz = p[1] - H.z; const l = hypot(dx, dz), stop = last ? WAYP.then ? 1.5 : 0.25 : 0.7; WAYP.t += dt;
    if (l < stop) { if (last) { const g = WAYP.then; WAYP.P = null; dx = dz = 0; if (g) g(); } else WAYP.i++; } else sp = WAYP.run || run ? (last && l < 3 ? 3.7 : 6.6) : 3.7;
  }
  if (H.leap) { leapFrame(dt); poseKid(H, ACT.BALANCE, 1, dt, 1.04); } else if (H.swim) { swimFrame(dt, dx, dz, sp); if (H.swim) swimPose(dt); } else {
  H.v += (sp - H.v) * (1 - exp(-dt * (sp ? 7 : 11))); let act = 0, k = 0;
  if (WAYP.P && WAYP.ghost > 0) { // caught on something: straight on to the next point of a way known to be good
    const p = WAYP.P[WAYP.i], l = hypot(p[0] - H.x, p[1] - H.z) || 1, d = min(l, 5 * dt), y = footAt(H.x + (p[0] - H.x) / l * d, H.z + (p[1] - H.z) / l * d); H.x += (p[0] - H.x) / l * d; H.z += (p[1] - H.z) / l * d; if (ok(y)) H.fy = y; H.hx = dx; H.hz = dz; H.v = 5; H.yaw += angd(atan2(dx, dz), H.yaw) * (1 - exp(-dt * 11)); WAYP.ghost -= dt;
  } else if (H.v > 0.05 && (dx || dz)) {
    const x0 = H.x, z0 = H.z, dl = hypot(dx, dz); for (let m = ceil(H.v * dt / 0.3), i = 0; i < m; i++) if (!stepOn(H, dx, dz, H.v * dt / m)) { H.v = 0; break; }
    if ((f || s) && PM === WALK && !H.air) { // pushing straight on towards the water: in she goes
      if (((H.x - x0) * dx + (H.z - z0) * dz) / dl < 0.5 * sp * dt && H.y - waterAt(H.x + dx / dl * 1.1, H.z + dz / dl * 1.1, H.y) < 6) { if ((SW.push += dt) > 0.45 || hop) { SW.push = 0; if (diveAhead(dx, dz)) hop = 0; } } else SW.push = 0;
    }
    H.yaw += angd(atan2(H.hx, H.hz), H.yaw) * (1 - exp(-dt * 11)); if (WAYP.P) { WAYP.slow = hypot(H.x - x0, H.z - z0) < 0.4 * sp * dt ? (WAYP.slow || 0) + dt : 0; if (WAYP.slow > 0.5) { WAYP.slow = 0; if (WAYP.P.length > 1 || near2(H, WAYP.x, WAYP.z) < 3) WAYP.ghost = 0.9; else { WAYP.P = null; tell('Di qui non si passa', 2); } } }
  }
  // shut in on every side: out to the nearest open ground
  if (sp && H.v < 0.3 && !WAYP.P) { if ((H.shut = (H.shut || 0) + dt) > 0.8) { H.shut = 0; let free = 0; for (let k = 0; k < 8; k++) free += ok(goAt(H.x + 0.5 * cos(k * PI / 4), H.z + 0.5 * sin(k * PI / 4), H.y)); if (free < 2) { const p = landAt(H.x, H.z), a = WC.a; placeHero(p[0], p[1]); WC.a = a; } } } else H.shut = 0;
  // jumping
  if (hop && !H.air) { H.air = true; H.vy = 4.7; } hop = 0; if (H.air) { H.vy -= 13 * dt; H.y += H.vy * dt; act = ACT.BALANCE; k = 1; if (H.y <= H.fy && H.vy < 0) { H.y = H.fy; H.air = false; snowPuff(H.x, H.y + 0.05, H.z, 10); } }
  if (H.wind > 0) { H.wind -= dt; act = ACT.THROW; k = clamp(1 - H.wind / 0.5, 0.05, 1); if (H.wind <= 0.18 && H.aim) { const a = H.aim; H.aim = null; throwAt(H, a[0], a[1], a[2], H.loose); } }
  else if (H.hurt > 0) { H.hurt -= dt; act = ACT.LAUGH; k = 1; } else if (H.joy > 0) { H.joy -= dt; act = ACT.CHEER; k = 1; } else if (H.hi > 0) { H.hi -= dt; act = ACT.WAVE; k = 1; }
  else if (!H.air && sleighAt() === 0 && H.v < 0.3 && hypot(sky3[0] - H.x, sky3[1] - H.y, sky3[2] - H.z) < 150) { act = ACT.UP; k = 1; }
  if (H.v > 5.4 && !H.air && Math.random() < dt * 9) snowPuff(H.x, H.y + 0.03, H.z, 2);
  if (WAYP.P) footShade(WAYP.x, floorAt2(WAYP.x, WAYP.z, H.y + 2), WAYP.z, -0.5);
  const st0 = floor(H.ph * 2); poseKid(H, act, k, dt, 1.04); if (floor(H.ph * 2) !== st0 && H.v > 0.6 && !H.air) crunch(0.1 + 0.02 * H.v);
  }
  // a present that has come down: she opens it
  for (let i = 0; i < S_GIFTS; i++) { const g = gifts[i]; if (g[6] === 3 && near2(H, g[0], g[2]) < 1.3) { g[6] = 0; hideAt(SANTA.gift + i); puff(g[0], g[1] + 0.5, g[2], 60, 1.6, t); chime([0, 4, 7, 12], 0.08, 0.1); H.joy = 1.6; tell(oneOf(SURPRISE), 3.5); rocket(g[0], g[1] + 48, g[2], oneOf([3, 4, 1])); } }
  // the camera: turned by dragging; behind her again a moment after, while she walks
  WC.a -= mdx * 0.0045; WC.p = clamp(WC.p + mdy * 0.0035, -0.42, 1.25); if (mdx || mdy) WC.free = 1.6; const mdx0 = mdx || mdy; if (mdx0) sLook = 0; mdx = mdy = 0; WC.free -= dt;
  if (BT.on) { const c = foesAt(); WC.a += angd(atan2(c[0] - H.x, c[1] - H.z), WC.a) * (1 - exp(-dt * 1.6)); }
  else if (WC.free < 0 && sLook <= 0 && WC.to === null && H.v > 0.8 && !(f < 0)) { WC.a += angd(H.yaw, WC.a) * (1 - exp(-dt * (JOY.on || f || s ? 0.15 + 1.05 * max(0, f) / (hypot(f, s) || 1) : 1.5))); if (!WC.high) WC.p += (0.2 - WC.p) * (1 - exp(-dt * 0.7)); }
  if (mdx0) WC.up = 0; else if (sLook > 0) WC.up = 1; else if (WC.up) { WC.p += (0.2 - WC.p) * (1 - exp(-dt * 1.4)); if (abs(WC.p - 0.2) < 0.01) WC.up = 0; } // done looking: down again
  if (sLook > 0) { sLook -= dt; const G = gazeAt(); if (G) { const X = G[0] - H.x, Z = G[2] - H.z; if (abs(angd(atan2(X, Z), WC.a)) < 1.2) WC.p += (clamp(0.12 - atan2(G[1] - H.y, hypot(X, Z)) * 0.8, -0.42, 0.2) - WC.p) * (1 - exp(-dt * 2)); } }
  let cp = cos(WC.p); const D = BT.on ? 5.4 : WC.d; WC.ty += (H.y + 1.02 - WC.ty) * (WC.cut ? 1 : 1 - exp(-dt * 9)); let d = roomAt(WC.a, WC.p, D);
  // a wall or a roof close behind: look from the side that is most open, or from higher up while she walks
  if (!BT.on) {
    if (WC.cut && d < 3.4) { WC.a = openSide(D, 3.4); d = roomAt(WC.a, WC.p, D); }
    else if (d < 2.6 && WC.free < 0 && sLook <= 0) { if (H.v < 0.8) { if ((WC.look -= dt) < 0) { WC.look = 0.4; WC.to = openSide(D, 3.4); } } else WC.to = null; WC.high = 1; }
    if (WC.to !== null && (mdx0 || H.v > 0.8 || abs(angd(WC.to, WC.a)) < 0.03)) WC.to = null; if (WC.to !== null) WC.a += angd(WC.to, WC.a) * (1 - exp(-dt * 3));
    if (WC.high) { const open = roomAt(WC.a, 0.2, D) > 3; if (mdx0 || sLook > 0) WC.high = 0; else { WC.p += ((open ? 0.2 : 0.8) - WC.p) * (1 - exp(-dt * 2.5)); if (open && abs(WC.p - 0.2) < 0.02) WC.high = 0; } }
  }
  cp = cos(WC.p); WC.now = WC.cut ? d : (WC.now || d) + (d - (WC.now || d)) * (1 - exp(-dt * (d < WC.now ? 14 : 2.5))); d = WC.now;
  const off = 0.35, x = H.x - sin(WC.a) * cp * d - cos(WC.a) * off, z = H.z - cos(WC.a) * cp * d + sin(WC.a) * off, y0 = WC.ty + 0.35 + sin(WC.p) * d, y = clamp(floorAt2(x, z, WC.ty + 1) + 0.35, y0, y0 + 1.3);
  P6[0] = x; P6[1] = y; P6[2] = z; P6[3] = H.x - cos(WC.a) * off + sin(WC.a) * 1.2; P6[4] = WC.ty + 0.25 - 1.15 * TK.view - sin(WC.p) * 0.9 + max(0, -WC.p - 0.05) * 5; P6[5] = H.z + sin(WC.a) * off + cos(WC.a) * 1.2; aim(); if (WC.cut) { WC.cut = 0; F[RESET] = 1; }
}
// the ray through a point of the page: its direction
const rayAt = (px, py) => { const U = UB[V_MAIN], u = (px / canvas.offsetWidth * 2 - 1) * U[O_RIGHT + 3], v = (1 - py / canvas.offsetHeight * 2) * TANH; return vnorm([0, 1, 2].map((i) => U[O_FWD + i] + U[O_RIGHT + i] * u + U[O_UP + i] * v)); };
// what is under the pointer: a child, or a place on the ground
function pick(px, py) {
  const d = rayAt(px, py), o = [F[CX], F[CY], F[CZ]]; let kid = null, b = 0.75; for (const e of KD) { const v = [e.x - o[0], e.y + 0.7 - o[1], e.z - o[2]], l = v[0] * d[0] + v[1] * d[1] + v[2] * d[2]; if (l < 1 || l > 60) continue; const q = hypot(v[0] - d[0] * l, (v[1] - d[1] * l) * 0.7, v[2] - d[2] * l) - l * 0.012; if (q < b) { b = q; kid = e; } }
  let g = null; for (let l = 0.6, h = 0.15; l < 160; l += h, h = min(h * 1.04, 1.2)) { const x = o[0] + d[0] * l, y = o[1] + d[1] * l, z = o[2] + d[2] * l; if (y < floorAt2(x, z, y - 0.4)) { g = [x, floorAt2(x, z, y - 0.4), z]; break; } }
  return { kid, g, d, o };
}
function tapScene(px, py) {
  const { kid, g, d, o } = pick(px, py);
  if (BT.on) { const T = kid || g && KD.filter((e) => e.foe && near2(e, g[0], g[2]) < 1.8)[0]; hurl(T ? null : g || [o[0] + d[0] * 30, o[1] + d[1] * 30, o[2] + d[2] * 30], T); return; }
  if (kid) { walkTo(kid.x, kid.z, () => { const c = parlaChi('b' + kid.n, 'bimbo', kid.x, kid.z, 0, kid); if (near2(HERO, kid.x, kid.z) > 2.4) { walkTo(kid.x, kid.z, () => parlaApri(c)); return; } parlaApri(c); }); return; }
  { const c = parlaTocco(d, o, g); if (c) { parlaVai(c); return; } } // someone else to talk to (parla.js)
  if (g) { for (const [i, T] of TABLES.entries()) if (hypot(g[0] - T.x, g[2] - T.z) < 2) { walkTo(T.x + 2.2 * sin(T.yaw), T.z + 2.2 * cos(T.yaw), () => play(i ? TOMB : TRIS)); return; } walkTo(g[0], g[2]); }
}
// throw a snowball at a place, or at a child, a little ahead of where it is going
function hurl(p, e) {
  const H = HERO; if (H.swim || H.leap || H.wind > 0 || BT.on && (F[TIME] < H.load || BT.t > 60)) return; H.load = F[TIME] + 0.95; H.loose = 0; if (!e && !p) { let b = 0.5; for (const o of KD) { const d = near2(H, o.x, o.z), a = abs(angd(atan2(o.x - H.x, o.z - H.z), WC.a)); if (d < 20 && a < b) { b = a; e = o; } } H.loose = BT.on ? 0.8 : 0; if (!e) p = [H.x + 11 * sin(WC.a), H.y, H.z + 11 * cos(WC.a)]; }
  if (e) { const d = near2(H, e.x, e.z) / BALL_V + 0.3, v = e.v; p = [e.x + (e.hx || 0) * v * d * 0.9, e.y + 0.75, e.z + (e.hz || 0) * v * d * 0.9]; }
  H.aim = p; H.wind = 0.5; H.yaw = atan2(p[0] - H.x, p[2] - H.z);
}

// ---- what the children say: a few bubbles over their heads
const BUB = [0, 1, 2].map(() => { const b = el('p', 'bub'); document.body.append(b); return { b, e: null, t: 0 }; });
function bubble(e, text, s = 3.5) { if (menu || PM && PM !== WALK && PM !== BALLGAME) return; const q = BUB.find((q) => q.e === e) || BUB.reduce((a, b) => (a.t < b.t ? a : b)); q.e = e; q.t = s; q.b.textContent = text; }
function moveBubbles(dt) {
  const U = UB[V_MAIN], show = !menu && (!PM || PM === WALK || PM === BALLGAME);
  for (const q of BUB) {
    q.t -= dt; const e = q.e; let on = show && e && q.t > 0; if (on) { const x = e.x, y = e.y + 1.62 * (e.size || 1), z = e.z, w = U[3] * x + U[7] * y + U[11] * z + U[15], X = (U[0] * x + U[4] * y + U[8] * z + U[12]) / w, Y = (U[1] * x + U[5] * y + U[9] * z + U[13]) / w; on = w > 0.5 && w < (PM === WALK || PM === BALLGAME ? 32 : 16) && abs(X) < 1.05 && abs(Y) < 1.1; if (on) { // inside the page, clear of the buttons and of the other bubbles
        const W = canvas.offsetWidth, H = canvas.offsetHeight, w2 = q.b.offsetWidth / 2, h = q.b.offsetHeight, x0 = (X * 0.5 + 0.5) * W; let y1 = max((0.5 - Y * 0.5) * H, h + 62), side = y1 > H * 0.4 && PM === WALK || PM === BALLGAME ? $('wk').offsetWidth + 24 : 10; const x1 = clamp(x0, w2 + 10, max(W - w2 - side, w2 + 10));
        for (const p of BUB) { if (p === q) break; if (p.on && abs(p.x1 - x1) < p.w2 + w2 + 8 && abs(p.y1 - p.h / 2 - y1 + h / 2) < (p.h + h) / 2 + 12) y1 = p.y1 - p.h - 14; }
        on = y1 > h + 40 && y1 < H - 80; q.x1 = x1; q.y1 = y1; q.w2 = w2; q.h = h; if (on) { q.b.style.transform = `translate(-50%, -100%) translate(${x1.toFixed(1)}px, ${y1.toFixed(1)}px)`; q.b.style.setProperty('--tip', `${clamp(x0 - x1, 16 - w2, w2 - 16).toFixed(0)}px`); }
      } }
    if (on !== q.on) { q.on = on; q.b.classList.toggle('on', !!on); }
  }
}
const SURPRISE = ['Un trenino di legno! Che bel regalo!', 'Un pupazzo a forma di renna!', 'Dentro c’è… un fuoco d’artificio!', 'Un sacchetto di caramelle!', 'Una palla di vetro con la neve dentro!', 'Un libro di avventure!'];
const oneOf = (a) => a[(Math.random() * a.length) | 0];
// a line that fits the moment: the first meeting, then news of the caravan, hints about stars and games not tried yet
function chat(e) {
  if (!e.friend) { bubble(e, oneOf([`Ciao Virginia! Io sono ${e.name}.`, `Ciao! Mi chiamo ${e.name}. Giochiamo?`, `Virginia! Sono ${e.name}, buon Natale!`]), 4); return; }
  const c = chapterOf(), L = [c === 3 ? 'I Re Magi sono arrivati alla capanna! Andiamo a vedere?' : c === 2 ? 'I Re Magi sono sul viale, stanno arrivando!' : c === 1 ? 'Hai visto? I Re Magi sono arrivati alla neve!' : 'I Re Magi stanno ancora attraversando il deserto.'], s = nextStar();
  if (s) L.push(`Ho visto una stella d’oro ${s.where}!`, `Cerchi le stelle? Prova ${s.where}.`); const m = MISSIONS.find((m) => !done(m.id)); if (m) L.push(m.tip); L.push(oneOf(['Che freddo! Mi piace la neve.', 'Se resti ferma senti la musica.', 'Attenta alle palle di neve!'])); bubble(e, oneOf(L), 5);
}
function meet(e) { HERO.yaw = atan2(e.x - HERO.x, e.z - HERO.z); HERO.hi = 1.6; e.cool = 0; const first = !e.friend; start_(e, 'greet', 3.4); chat(e); e.friend++; e.cool = F[TIME] + 12; if (first) { AL.friends = min(99, AL.friends + 1); keepAlbum(); chime([7, 12], 0.09, 0.08); if (AL.friends >= 5) finish('amici'); } }
function ballHit(e, by, t) {
  chime([-5], 0, 0.07); if (e === HERO) { HERO.hurt = 1; if (BT.on && BT.safe - BT.t < 2.5) return; if (BT.on) { BT.safe = BT.t; BT.got++; tell(oneOf(['Colpita!', 'Splash!', 'Brrr, che freddo!']), 1.2); } return; }
  e.hurt = 1.1; e.y0 = 0; if (by === HERO) { if (BT.on) { if (e.foe) { BT.n++; e.wind = 1.6; bubble(e, oneOf(['Ahah! Presa in pieno!', 'Uh, che mira!', 'Ancora!', 'Mi hai colpito!']), 1.8); } } else { bubble(e, oneOf(['Ehi! Adesso tocca a me!', 'Ahah, che mira!', 'Ti prendo!']), 2.2); if (e.play > 0.25) { start_(e, 'balls', 8); e.mate = HERO; e.wind = 1.1; } } }
}

// ---- the snowball match: a minute against five children, in the garden avenue to the south-west
const BT = { on: false, t: 0, n: 0, got: 0, foes: [] }, ARENA = (() => { const s = SPOKES[1]; return { x: 262 * cos(s), z: 262 * sin(s), dx: cos(s), dz: sin(s) }; })();
const foesAt = () => { let x = 0, z = 0; for (const e of BT.foes) { x += e.x; z += e.z; } return [x / BT.foes.length, z / BT.foes.length]; };
function startMatch() {
  endMatch(); const A = ARENA; placeHero(A.x, A.z, atan2(A.dx, A.dz)); BT.foes = KD.slice().sort((a, b) => b.play + b.bold - a.play - a.bold).slice(0, 5); Object.assign(BT, { on: true, gap: 99, safe: 99, t: 63, n: 0, got: 0 });
  BT.foes.forEach((e, i) => { const r = 7.6 + (i % 2) * 2.2, l = (i - 2) * 2.3; e.back = [e.x, e.z]; e.x = A.x + A.dx * r - A.dz * l; e.z = A.z + A.dz * r + A.dx * l; e.y = e.fy = footAt(e.x, e.z); e.foe = 1; e.lat = l; e.wind = 6.5 + i * 1.1; e.yaw = atan2(-A.dx, -A.dz); e.stuck = 0; e.spot = null; e.duck = 0; });
  WC.p = 0.16; tell('Pronti… palle di neve!', 2.6);
}
function endMatch() { for (const e of BT.foes) { e.foe = 0; [e.x, e.z] = e.back; e.y = e.fy = footAt(e.x, e.z) || LAND; start_(e, 'idle', 1); } BT.foes = []; BT.on = false; }
// a child in the match: keeps moving, winds up in full view, throws ahead of her, dodges what it sees coming
function foeMind(e, dt, t) {
  const A = ARENA; let tx = null, tz = 0, sp = 0, act = 0, k = 0; e.wind -= dt; if (BT.t <= 0) return [null, 0, 0, BT.n >= 10 ? ACT.CHEER : ACT.WAVE, 1];
  if (!e.spot || near2(e, e.spot[0], e.spot[1]) < 0.4 || (e.pause || 0) < 0) { const r = 6.8 + 4.4 * Math.random(), l = clamp(e.lat + (Math.random() - 0.5) * 5, -6, 6); e.spot = [A.x + A.dx * r - A.dz * l, A.z + A.dz * r + A.dx * l]; e.pause = 1 + 2 * Math.random(); } e.pause -= dt;
  for (const b of BALLS) if (b.on && b.by === HERO && !b[e.n]) { const d = near2(e, b.x, b.z); if (d < 5.5 && (e.x - b.x) * b.vx + (e.z - b.z) * b.vz > 0) { b[e.n] = 1; if (Math.random() < 0.1 + 0.16 * e.bold) e.duck = 0.6; } }
  if ((e.duck -= dt) > 0) { act = ACT.CROUCH; k = 1; } else if (e.wind < 0.7) { act = ACT.THROW; k = clamp((0.7 - e.wind) / 0.7 * 0.6, 0.03, 1); } else { [tx, tz] = e.spot; sp = 3.1; }
  if (e.wind < 0 && (BT.gap - BT.t < 1.5 || BT.safe - BT.t < 2)) e.wind = 0.9 + Math.random(); // one at a time, and not at someone just hit
  if (e.wind < 0) { BT.gap = BT.t; const d = near2(e, HERO.x, HERO.z) / BALL_V, m = 2.1 - 0.9 * e.bold; throwAt(e, HERO.x + (HERO.hx || 0) * HERO.v * d, HERO.y + 0.7, HERO.z + (HERO.hz || 0) * HERO.v * d, m); e.wind = 3 + 3 * Math.random(); }
  return [tx, tz, sp, act, k];
}
function matchFrame(dt) {
  const was = BT.t; BT.t = max(0, BT.t - dt); const go = BT.t <= 60; $('y1').textContent = BT.t > 0 ? `Colpi a segno ${BT.n}` : `Fine! ${BT.n} colpi a segno`;
  const b = +store('vbNeve') || 0; $('y2').textContent = BT.t > 0 ? `${go ? `Tempo ${ceil(BT.t)}` : `${mob ? 'Tocca' : 'Clicca'} un bambino per tirare`} · Colpita ${BT.got} ${BT.got === 1 ? 'volta' : 'volte'}${b ? ` · Record ${b}` : ''}` : 'Ancora una partita?';
  // she stays on her side
  const A = ARENA, d = (HERO.x - A.x) * A.dx + (HERO.z - A.z) * A.dz; if (d > 3) { HERO.x -= A.dx * (d - 3); HERO.z -= A.dz * (d - 3); }
  if (was > 0 && BT.t <= 0) { const rec = BT.n > b; if (rec) store('vbNeve', BT.n); HERO.joy = 4; tell(`${BT.n} colpi a segno!${rec ? ' È il tuo record!' : ''}`, 6); chime([0, 4, 7, 12, 16], 0.12); fireShow(5, A.x + A.dx * 60, A.z + A.dz * 60, 60, 20); if (BT.n >= 10) finish('neve'); }
}

// ---- travelling: the camera rises, crosses the city and comes down
const TV = { t: 0, T: 1, a: new Float64Array(6), b: new Float64Array(6), then: null };
function travel(to, then) { // to: camera x, y, z, looking at x, y, z
  const from = [F[CX], F[CY], F[CZ], F[CX] + 20 * sin(F[YAW]) * cos(F[PIT]), F[CY] + 20 * sin(F[PIT]), F[CZ] - 20 * cos(F[YAW]) * cos(F[PIT])]; if (PM) leave(true); PM = TRAVEL; body.classList.add('y'); $('y').className = 'm' + TRAVEL; $('y1').textContent = $('y2').textContent = ''; btns([]);
  TV.a.set(from); TV.b.set(to); TV.t = 0; TV.T = clamp(hypot(to[0] - from[0], to[2] - from[2]) / 130, 1.6, 4.5); TV.then = then;
}
function travelFrame(dt) {
  TV.t += dt / TV.T; const u = min(1, TV.t), e = u * u * u * (u * (6 * u - 15) + 10), L = hypot(TV.b[0] - TV.a[0], TV.b[2] - TV.a[2]), up = sin(PI * e) * min(95, L * 0.32), P = P6; for (let i = 0; i < 6; i++) P[i] = mix(TV.a[i], TV.b[i], e); P[1] = max(P[1] + up, floorAt2(P[0], P[2], 1e8) + 1); P[4] += up * 0.35;
  aim(); if (u >= 1) { const f = TV.then; PM = FREE; body.classList.remove('y'); F[VX] = F[VY] = F[VZ] = 0; if (f) f(); }
}
// to a place on foot: behind where she will stand
function goPlace(x, z, yaw) { const y = floorAt2(x, z, 1e8), to = [x - 4.6 * sin(yaw), y + 2.3, z - 4.6 * cos(yaw), x + sin(yaw), y + 1.1, z + cos(yaw)]; HERO.seen = false; hideAt(HERO.i); travel(to, () => { placeHero(x, z, yaw); play(WALK); }); }
