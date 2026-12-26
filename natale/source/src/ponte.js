// The bridge between the two worlds, off the round head of the south pier: the same shape at the same place here and in
// the other city (Tancredi's Castle), so whoever walks through the gate comes out of its twin.
// Sources of the twin: matto175/Tancredis-Castle, source/src/ponte.js. Change the shared numbers (PO) in both.
const PO = { z0: 622, z1: 660, hw: 5.6, y: 10.26, hump: 2.2, cz: 668, R: 10, ring: 5.1, open: 4.3, far: 2400, side: 430 };
const poTop = (z) => PO.y + 0.06 + PO.hump * sin(PI * clamp((z - PO.z0) / (PO.z1 - PO.z0), 0, 1));
// the floor there (collide.js): deck, landing, the gate's two towers; 0 where there is no bridge
function ponteY(x, z) {
  if (z < PO.z0 || z > PO.cz + PO.R || abs(x) > PO.R) return 0; const a = abs(x);
  if (hypot(x, z - PO.cz) < PO.R - 0.4) return abs(z - PO.cz) < 1.6 && a > PO.open ? PO.y + 14 : PO.y + 0.1;
  return z < PO.z1 && a < PO.hw - 0.4 ? poTop(z) : 0;
}
const poInk = (mb, hex) => { mb.mat = M.GLOW; mb.ea = hex >> 16; mb.eb = hex >> 8 & 255; mb.ec = hex & 255; mb.ao = 0.4; }, poPlain = (mb, mat) => { mb.mat = mat; mb.ea = mb.eb = mb.ec = 0; mb.ao = 1; };
const poRing = (mb, y, R, r, n = 48) => { const p = []; for (let i = 0; i <= n; i++) { const a = i / n * TAU; p.push([R * cos(a), y + R * sin(a), 0, r]); } mb.tube(p, 10, false); };
// the light in the gate: a spiral of colour, pale at the heart, seen from both sides; it turns (ponteFrame)
function meshPortal(A, B) {
  const mb = new MB(1 << 12), nr = 14, na = 72, mixH = (a, b, t) => [16, 8, 0].reduce((o, s) => o | round(mix(a >> s & 255, b >> s & 255, t)) << s, 0);
  for (const f of [1, -1]) {
    const id = []; for (let j = 0; j <= nr; j++) for (let i = 0; i <= na; i++) { const u = j / nr, a = i / na * TAU, k = 0.5 + 0.5 * sin(3 * a + 7 * u); poInk(mb, mixH(mixH(A, B, k), 0xffffff, 0.75 * (1 - u) ** 2)); id.push(mb.v(PO.ring * u * cos(a), PO.ring * u * sin(a), 0.02 * f, 0, 0, f)); }
    for (let j = 0; j < nr; j++) for (let i = 0; i < na; i++) { const k = j * (na + 1) + i, q = [id[k], id[k + na + 1], id[k + na + 2], id[k + 1]]; if (f > 0) mb.quad(...q); else mb.quad(...q.reverse()); }
  }
  return mb.build();
}
// the way beyond: a ribbon of light that climbs from the gate and comes down on the other city, far out at sea
function meshArco(cols) {
  const mb = new MB(1 << 13), n = 64, w = 2, L = PO.far - PO.cz - 60, P = (i) => { const u = i / n; return [PO.cz + 9 + L * u, PO.y - 1 + 60 * u + 300 * 4 * u * (1 - u), PO.side * u * u]; };
  cols.forEach((c, k) => { const x0 = (k - cols.length / 2) * w; poInk(mb, c); for (const f of [1, -1]) for (let i = 0; i < n; i++) { const [z0, y0, a] = P(i), [z1, y1, b] = P(i + 1), s = 1 + 5 * i / n, t = 1 + 5 * (i + 1) / n, N = vnorm([0, z1 - z0, y0 - y1]).map((v) => v * f), q = [mb.v(a + x0 * s, y0, z0, ...N), mb.v(b + x0 * t, y1, z1, ...N), mb.v(b + (x0 + w) * t, y1, z1, ...N), mb.v(a + (x0 + w) * s, y0, z0, ...N)]; if (f > 0) mb.quad(...q); else mb.quad(...q.reverse()); } });
  return mb.build();
}
let poSpin = -1;
// everything of the bridge, put into the world (called by city.js)
function buildPonte({ type, put, balRun }) {
  const mb = new MB(1 << 15), b = bridge(mb, 0, PO.z0, 0, PO.z1, PO.hw, PO.y + 0.06, PO.y + 0.06, PO.hump, 3, -7, 1), S = 5;
  for (const sd of [-1, 1]) for (let i = 0; i < S; i++) { const P = (u) => [sd * (PO.hw - 0.19), b.top(u) + 0.34, PO.z0 + u]; balRun(P(b.L * i / S), P(b.L * (i + 1) / S)); }
  poPlain(mb, M.QUAY); mb.lathe([[PO.R, -7, M.QUAY], [PO.R, PO.y - 0.2, M.TRIM], [PO.R - 0.1, PO.y + 0.1, M.PAVE], [0, PO.y + 0.1]], { seg: 32, cz: PO.cz });
  for (let i = 0; i < 24; i++) { const a = (i + 0.5) / 24 * TAU - PI / 2, c = (i + 1.5) / 24 * TAU - PI / 2; if (abs(cos(a)) * PO.R < PO.hw + 0.5 && sin(a) < 0 || abs(cos(c)) * PO.R < PO.hw + 0.5 && sin(c) < 0) continue; const Q = (t) => [(PO.R - 0.5) * cos(t), PO.y + 0.1, PO.cz + (PO.R - 0.5) * sin(t)]; balRun(Q(a), Q(c)); }
  // lanterns on both sides, two rows to follow from the pier
  for (const sd of [-1, 1]) for (let k = 0; k < 5; k++) {
    const z = k ? PO.z0 + (k - 0.5) * 9.2 : 608, x = sd * (k ? PO.hw + 0.05 : 9), y = k ? poTop(z) + 0.3 : PO.y; poPlain(mb, M.GOLD);
    mb.lathe([[0.32, y], [0.32, y + 0.25], [0.11, y + 0.45], [0.09, y + 2.9], [0.26, y + 3.05], [0.26, y + 3.12]], { seg: 10, cx: x, cz: z });
    poInk(mb, LUCE); mb.lathe([[0.02, y + 3.1], [0.24, y + 3.25], [0.34, y + 3.55], [0.22, y + 3.88], [0.02, y + 3.98]], { seg: 10, cx: x, cz: z });
  }
  put(type([mb.build()], K.SOLID, 1e9, 1e9, 1e9), 0, 0, 0);
  const g = new MB(1 << 15); meshPorta(g); put(type([g.build()], K.SOLID, 1e9, 1e9, 1e9), 0, PO.y + 0.1, PO.cz);
  poSpin = put(type([meshPortal(...VELO)], K.SOLID, 1e9, 1e9, 1e9, 0, NO_SHADOW | NO_BAKE), 0, PO.y + 0.1 + PO.open - 0.4, PO.cz);
  put(type([meshArco(NASTRO)], K.SOLID, 1e9, 1e9, 1e9, 0, NO_SHADOW | NO_BAKE | NO_NEAR), 0, 0, 0);
  const f = new MB(1 << 14); meshLontano(f); put(type([f.build()], K.SOLID, 1e9, 1e9, 1e9, 0, NO_SHADOW | NO_BAKE | NO_NEAR), PO.side, 0, PO.far);
}

// ---- what is Virginia's: the gate built by Tancredi's people (rock, battlements, a sword), his castle on the horizon
const LUCE = 0xffd48a, VELO = [0x2f7dff, 0xffb43c], NASTRO = [0xff5a5a, 0xffa040, 0xffe066, 0x5fe08a, 0x5ab4ff, 0x6a7cff, 0xb070ff];
const ALTRA = '/Tancredis-Castle/?da=virginia', DA = 'tancredi', STOFFA = 'background:radial-gradient(#ffe9b8,#5a86d8 45%,#0b1733);color:#0b1733;';
const INVITO = 'Oltre il portale c’è il Castello di Tancredi!', PARTENZA = 'Verso il Castello di Tancredi…', BENVENUTO = 'Bentornati a Virginia Bay!';
function poTorre(mb, x, z, y, R, H, n = 9) {
  poPlain(mb, M.ROCK); mb.lathe([[R * 1.15, y], [R, y + R], [R, y + H], [R + 0.35 * R, y + H + R * 0.5], [R + 0.35 * R, y + H + R], [R * 0.9, y + H + R], [0, y + H + R]], { seg: 16, cx: x, cz: z });
  for (let i = 0; i < n; i++) { const a = i / n * TAU, X = x + R * 1.18 * cos(a), Z = z + R * 1.18 * sin(a), w = R * 0.2; mb.box(X - w, y + H + R, Z - w, X + w, y + H + R * 1.6, Z + w, 0.03); }
}
function meshPorta(mb) {
  for (const s of [-1, 1]) {
    poTorre(mb, s * 7, 0, 0, 1.7, 11); poInk(mb, 0xffc060); for (const f of [-1, 1]) for (const y of [4.5, 8]) mb.box(s * 7 - 0.28, y, f * 1.7 - 0.06, s * 7 + 0.28, y + 1.3, f * 1.7 + 0.06, 0.02);
  }
  const yc = PO.open - 0.4; poPlain(mb, M.ROCK); poRing(mb, yc, PO.ring + 0.5, 0.75); poPlain(mb, M.GOLD); poRing(mb, yc, PO.ring, 0.2);
  // the Sword of Thunder, upright over the arch
  const y = yc + PO.ring + 1; mb.box(-1.3, y + 1.5, -0.2, 1.3, y + 1.85, 0.2, 0.08); mb.lathe([[0.17, y + 0.2], [0.17, y + 1.5]], { seg: 8 }); mb.lathe([[0.02, y - 0.2], [0.32, y + 0.05], [0.02, y + 0.35]], { seg: 10 });
  poInk(mb, 0xa8d4ff); mb.box(-0.3, y + 1.85, -0.07, 0.3, y + 6.2, 0.07, 0.06); mb.lathe([[0.3, y + 6.2], [0.01, y + 7.1]], { seg: 4 }); mb.ao = 1;
}
function meshLontano(mb) {
  poPlain(mb, M.ROCK); mb.lathe([[190, -8], [150, 14], [110, 26], [95, 50], [0, 52]], { seg: 26 });
  const T = [[0, 0, 15, 120], ...[0, 1, 2, 3, 4, 5].map((k) => [62 * cos(k * PI / 3), 62 * sin(k * PI / 3), 9, k % 2 ? 62 : 46])];
  for (const [x, z, R, H] of T) { poTorre(mb, x, z, 48, R, H, 8); poPlain(mb, M.ROCK); mb.lathe([[R, 48 + H + R], [0.5, 48 + H + R * 4]], { seg: 12, cx: x, cz: z }); poInk(mb, 0xffb850); for (let j = 0; j < H / 18 - 1; j++) for (const o of [-0.45, 0.45]) mb.box(x + o * R - 1.2, 62 + j * 18, z - R - 0.5, x + o * R + 1.2, 68 + j * 18, z - R * 0.6, 0.1); }
  poPlain(mb, M.ROCK); mb.lathe([[66, 48], [66, 74], [58, 74], [58, 48]], { seg: 6 }); mb.ao = 1;
}
// who may cross: she on foot, or the free camera; not in the middle of a game
const pontePos = () => (PM === WALK ? [HERO.x, HERO.y, HERO.z] : PM ? null : [F[CX], F[CY], F[CZ]]);
const ponteDice = (s) => tell(s, 6);
const ponteArrivo = () => { placeHero(0, 654, PI); told = true; if (PM === WALK) WC.cut = 1; };

// ---- crossing: through the gate, on foot or in flight, the page of the other world opens and its hero comes out of the twin
const poQ = new Float32Array(4); let poZ = NaN, poNear = 0, poGo = 0;
function ponteFrame(t) {
  if (poSpin >= 0) { const a = -t * 0.35; poQ[2] = sin(a); poQ[3] = cos(a); Q.writeBuffer(bInst, poSpin * 48 + 16, poQ); }
  if (menu || poGo) { poZ = NaN; return; }
  const p = pontePos(); if (!p) { poZ = NaN; return; }
  const [x, y, z] = p, was = poZ; poZ = z; if (abs(x) > 40 || z < 560 || z > 760) { if (z < 540) poNear = 0; return; }
  if (z > 600 && !poNear) { poNear = 1; ponteDice(INVITO); }
  if (was < PO.cz && z >= PO.cz && z - was < 20 && abs(x) < PO.open + 0.3 && y < PO.y + PO.open + PO.ring) attraversa();
}
function attraversa() {
  if (poGo) return; poGo = 1; release();
  const v = document.createElement('div'); v.id = 'pv'; v.style.cssText = 'position:absolute;inset:0;z-index:20;display:grid;place-items:center;text-align:center;font-size:2em;opacity:0;transition:opacity .9s;' + STOFFA; v.textContent = PARTENZA; document.body.append(v); void v.offsetWidth; v.style.opacity = 1;
  // from a copy of the page kept on the computer, the other world is the one online
  setTimeout(() => { location.href = new URL(ALTRA, location.protocol === 'file:' ? 'https://matto175.github.io' : location.origin).href; }, 1000);
}
// the browser's Back button may bring this page back as it was left: in front of the gate, facing home
addEventListener('pageshow', (e) => { if (e.persisted && poGo) { document.getElementById('pv')?.remove(); poGo = 0; poZ = NaN; ponteArrivo(); } });
const VENGO = !AUTO && QP.get('da') === DA; let poWait = null;
if (VENGO) { poWait = document.createElement('p'); poWait.textContent = 'Stai attraversando il ponte…'; poWait.style.cssText = 'font-size:1.6em;margin-bottom:.8em'; document.getElementById('p').after(poWait); }
// the first frame is ready (end of main.js): straight onto the bridge, without the menu
function ponteFine() {
  if (!VENGO) return; poWait.remove(); const u = new URL(location.href); u.searchParams.delete('da'); history.replaceState(null, '', u.href);
  ponteArrivo(); ui(false); $('d').textContent = 'Riprendi'; ponteDice(BENVENUTO);
}
