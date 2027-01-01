// The guide: a gold arrow for whatever adventure of the album is being followed. At the top of the screen an arrow with the
// distance, on the ground chevrons along the way that can really be walked (bridges included), over the goal an arrow that points
// down. In the sleigh the same arrow flies over the team and points to the next ring (santa.js).
const GU = { id: null, T: null, wait: 0, way: null, kid: null, off: store('vbGuida') === 'no', shown: '' , put: false };
if (MISSIONS.some((m) => m.id === store('vbGuida'))) GU.id = store('vbGuida');
const gu$ = (id) => document.getElementById(id);
const guNow = () => { if (GU.off) return null; if (GU.id && !done(GU.id)) return GU.id; const m = MISSIONS.find((m) => !done(m.id)); return m ? m.id : null; };
function guPick(id) { GU.old = null; GU.id = id; GU.off = id === 'no'; store('vbGuida', id); GU.T = null; GU.wait = 0; GU.kid = null; }
function guNext() { const L = MISSIONS.filter((m) => !done(m.id)), i = L.findIndex((m) => m.id === guNow()); if (L.length) guPick(L[(i + 1) % L.length].id); }

// ---- how many steps from every square of the city to the goal: worked out a few thousand squares a frame, once for each goal
const guD = new Uint16Array(NAVN * NAVN), guQ = new Int32Array(NAVN * NAVN); let guE = [], guUp = false, guA = 0, guB = 0, guX = NaN, guZ = NaN;
function guField(x, z) {
  guX = x; guZ = z; guD.fill(65535); guA = guB = 0; guE = []; guUp = hypot(x, z) < 120; const a = navI(x), b = navI(z); let s = -1, d = 1e9;
  for (let i = -6; i <= 6; i++) for (let j = -6; j <= 6; j++) { const o = (b + j) * NAVN + a + i; if (reach[o] && i * i + j * j < d) { d = i * i + j * j; s = o; } }
  if (s >= 0) { guD[s] = 0; guQ[guB++] = s; }
}
// the stairs of the great tree come last: the way goes round them, unless the goal is up there or she is
const guHigh = (q) => navH[q] > LAND + 6 && hypot(q % NAVN - NAV, (q / NAVN | 0) - NAV) < 62;
function guSpread(n) { if (guA >= guB && guE.length) { guUp = true; for (const [q, v] of guE) if (guD[q] === 65535) { guD[q] = v; guQ[guB++] = q; } guE = []; } for (; guA < guB && n-- > 0;) { const o = guQ[guA++], v = guD[o] + 1, y = navH[o]; for (const q of [o - 1, o + 1, o - NAVN, o + NAVN]) if (reach[q] && guD[q] === 65535 && abs(navH[q] - y) <= 1.9) { if (!guUp && guHigh(q)) guE.push([q, v]); else { guD[q] = v; guQ[guB++] = q; } } } }
const guSees = (x0, z0, x1, z1) => { const n = ceil(hypot(x1 - x0, z1 - z0)); let y = footAt(x0, z0); for (let i = 1; i <= n; i++) { const x = x0 + (x1 - x0) * i / n, z = z0 + (z1 - z0) * i / n, f = footAt(x, z); if (f !== f || abs(f - y) > 1.1 || blocked(x, z, 0.4)) return false; y = f; } return true; };
// the point to head for now: the furthest one of the way that can be seen from here
function guWay(x, z, X, Z) {
  if (hypot(X - x, Z - z) < 30 && guSees(x, z, X, Z)) return [X, Z]; let o = navI(z) * NAVN + navI(x);
  if (guD[o] === 65535) { let b = 65535, s = o; for (let i = -5; i <= 5; i++) for (let j = -5; j <= 5; j++) { const q = o + j * NAVN + i; if (guD[q] < b) { b = guD[q]; s = q; } } o = s; } if (guD[o] === 65535) return null;
  const P = []; for (let k = 0; k < 36 && guD[o] > 0; k++) { let b = guD[o], s = o; for (let i = -1; i <= 1; i++) for (let j = -1; j <= 1; j++) { const q = o + j * NAVN + i; if (guD[q] < b && (!i || !j || reach[o + i] && reach[o + j * NAVN])) { b = guD[q]; s = q; } } if (s === o) break; o = s; P.push([(o % NAVN - NAV) * 2, ((o / NAVN | 0) - NAV) * 2]); }
  for (let k = P.length - 1; k > 0; k -= 5) if (guSees(x, z, P[k][0], P[k][1])) return P[k]; return P[min(1, P.length - 1)] || [X, Z];
}

// ---- where each adventure is, what its button does
function guGoal(id, x, z) {
  const go = (X, Z, yaw = atan2(X - x, Z - z)) => (PM === WALK ? walkTo(X, Z) : goPlace(...landAt(X, Z), yaw)), near = (X, Z) => PM === WALK && hypot(X - x, Z - z) < 9;
  const table = (T, m, text) => { const a = T.x + 2.2 * sin(T.yaw), b = T.z + 2.2 * cos(T.yaw); return { text, x: a, z: b, px: T.x, pz: T.z, h: 2.6, b: near(a, b) ? 'Gioca' : 'Portami', f: () => (near(a, b) ? play(m) : go(a, b)) }; };
  if (id === 'stelle') { const s = nextStar(); return s && { text: `Stella d’oro ${AL.stars.length + 1} di ${STARS.length}`, x: s.x, z: s.z, h: 1.6, b: 'Portami', f: () => go(s.x, s.z) }; }
  if (id === 'amici') {
    let k = GU.kid; if (!k || k.friend || near2(k, x, z) > 60) { k = null; let b = 1e9; for (const e of KD) { const d = near2(e, x, z); if (!e.friend && d < b) { b = d; k = e; } } GU.kid = k; }
    return k && { text: `Saluta ${k.name}`, x: k.x, z: k.z, h: 1.9, b: 'Saluta', f: () => (PM === WALK ? guMeet(k, 2) : go(k.x, k.z)) };
  }
  if (id === 'neve') return { text: 'Sfida a palle di neve', x: ARENA.x, z: ARENA.z, h: 2.2, b: near(ARENA.x, ARENA.z) ? 'Gioca' : 'Portami', f: () => (near(ARENA.x, ARENA.z) ? play(BALLGAME) : go(ARENA.x, ARENA.z)) };
  if (id === 'tris') return table(TABLES[0], TRIS, 'Tavolo del tris'); if (id === 'tombola') return table(TABLES[1], TOMB, 'Tavolo della tombola');
  if (id === 'magi') return { text: 'I Re Magi', x: cLead[0], z: cLead[2], h: 5, b: 'Seguili', f: () => play(KINGS_) };
  if (id === 'slitta') return { text: 'Guida la slitta di Babbo Natale', b: 'Via!', f: () => play(SLEIGH) };
  return { text: 'Chiama Babbo Natale', b: 'Chiama', f: call };
}
const guMeet = (k, n) => walkTo(k.x, k.z, () => { if (near2(HERO, k.x, k.z) < 2.6) meet(k); else if (n) guMeet(k, n - 1); });

const guSet = (e, k, v) => { if (e['_' + k] !== v) { e['_' + k] = v; if (k === 'text') e.textContent = v; else e.style[k] = v; } };
function guFrame(dt, t) {
  const on = !menu && (PM === WALK || PM === FREE) && !poGo && !body.classList.contains('fin'), id = on ? guNow() : null, W = PM === WALK, x = W ? HERO.x : F[CX], z = W ? HERO.z : F[CZ];
  guSet(gu$('gu'), 'visibility', id ? 'visible' : 'hidden'); if (!id) { if (PM !== SLEIGH && GU.put) { hideAt(GUIDE.at); GU.put = false; } GU.T = null; GU.wait = 0; return; }
  if ((GU.wait -= dt) < 0) {
    GU.wait = 0.25; const T = GU.T = guGoal(id, x, z); GU.way = null; if (!T) return;
    if (T.x !== undefined && W && reach && frontAt >= front.length && hypot(T.x, T.z) < 450 && hypot(x, z) < 450) { if (!(hypot(T.x - guX, T.z - guZ) < 7)) guField(T.x, T.z); GU.way = guWay(x, z, T.x, T.z) || GU.old; GU.old = GU.way; }
    else if (T.x !== undefined) GU.way = [T.x, T.z];
    const d = T.x === undefined ? 0 : hypot(T.x - x, T.z - z); guSet(gu$('gt'), 'text', T.text); guSet(gu$('gd'), 'text', d > 4 ? `${d < 30 ? round(d) : round(d / 5) * 5} m` : ''); guSet(gu$('gb'), 'text', T.b); guSet(gu$('ga'), 'display', T.x === undefined || d < 2 ? 'none' : '');
  }
  if (!W) guSpread(0); else guSpread(5000); const T = GU.T; if (!T || T.x === undefined) { if (GU.put) { hideAt(GUIDE.at); GU.put = false; } return; }
  const w = GU.way || [T.x, T.z], dx = w[0] - x, dz = w[1] - z, l = hypot(dx, dz);
  guSet(gu$('ga'), 'transform', `rotate(${round(angd(atan2(dx, -dz), F[YAW]) / DEG)}deg)`);
  // over the goal: bigger from afar, so that it is always seen
  const X = T.px ?? T.x, Z = T.pz ?? T.z, d = hypot(X - F[CX], Z - F[CZ]), s = clamp(d / 34, 0.55, 14), g = W || d < 400 ? floorAt2(X, Z, 1e8) : LAND; putAt(GUIDE.at, X, max(g, 0) + T.h + 1.6 * s + 0.35 * s * sin(t * 3), Z, s, qMul(qYaw(t * 1.5), qAxis(1, 0, 0, PI / 2))); GU.put = true;
  // on the ground: chevrons that run ahead of her
  if (W && !TK.on && GU.way && l > 3) { const a = atan2(dx, dz), y = HERO.y; let h = y; for (let i = 0; i < 5; i++) { const q = 2 + (t * 2.2) % 1.7 + i * 1.7; if (q > l - 0.6) break; const X = x + dx / l * q, Z = z + dz / l * q; h = floorAt2(X, Z, h + 1.2); footShade(X, h, Z, -10 - ((a % TAU) + TAU) % TAU); } }
}
gu$('gb').onclick = () => { gu$('gb').blur(); GU.wait = 0; GU.T?.f(); }; gu$('gn').onclick = () => { gu$('gn').blur(); guNext(); };

// ---- the sleigh's buttons, for a finger: held down, like the arrow keys
for (const b of gu$('dp').children) { const f = (v) => (e) => { e.preventDefault(); if (v) try { b.setPointerCapture(e.pointerId); } catch {} const k = b.dataset.k; if (k === 'l') kl = v; else if (k === 'r') kr = v; else if (k === 'u') kf = v; else if (k === 'd') kb = v; else ks = v; b.className = v ? 'on' : ''; }; b.onpointerdown = f(1); b.onpointerup = b.onpointercancel = f(0); b.oncontextmenu = (e) => e.preventDefault(); }
