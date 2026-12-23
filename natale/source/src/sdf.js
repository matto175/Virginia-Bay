// Soft modelling for people and animals. A figure is a list of rounded shapes melted into one another (signed distances,
// smooth union); sdfMesh turns the list into one skin of small quads (surface nets), with normals and contact shade taken
// from the same distances, so necks grow out of shoulders and legs out of bodies without seams.
// Everything uses M.RIG, whose vertex params hold: ea, eb = colour (5, 6, 5 bits); ec = bone, weight; and in place of the
// usual occlusion, style * 8 + occlusion (0-7).
// Styles: 0 wool, 1 skin, 2 gold, 3 fur and hair, 4 eye, 5 brocade, 6 light, 7 leather and wood, 8 linen.
// Bones and how they move: rigPose in sh_scene.js.
const WOOL = 0, FLESH = 1, METAL = 2, FUR = 3, EYE = 4, BROCADE = 5, SHINE = 6, LEATHER = 7, LINEN = 8;
const rig = (mb, hex, style = 0, bone = 0, w = 1) => {
  const r = round((hex >> 16) / 255 * 31), g = round((hex >> 8 & 255) / 255 * 63), b = round((hex & 255) / 255 * 31); mb.mat = M.RIG;
  mb.ea = r << 3 | g >> 3; mb.eb = (g & 7) << 5 | b; mb.ec = bone << 4 | round(clamp(w, 0, 1) * 15); mb.ao = rigAO(style, 1); return mb;
};
const rigAO = (style, ao) => (style * 8 + round(ao * 7)) / 127;
const smin = (a, b, k) => { if (k <= 0) return a < b ? a : b; const h = k - abs(a - b); return h <= 0 ? (a < b ? a : b) : (a < b ? a : b) - h * h * 0.25 / k; };
// shapes. o: c colour or (x, y, z) => colour, s style, b bone, w weight or function, k how widely it melts into the rest
const capsule = (a, b, ra, rb, o) => {
  const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = dx * dx + dy * dy + dz * dz || 1e-9, m = max(ra, rb);
  return { ...o, box: [0, 1, 2].map((i) => min(a[i], b[i]) - m).concat([0, 1, 2].map((i) => max(a[i], b[i]) + m)), f: (x, y, z) => { const px = x - a[0], py = y - a[1], pz = z - a[2], t = clamp((px * dx + py * dy + pz * dz) / L, 0, 1); return hypot(px - dx * t, py - dy * t, pz - dz * t) - (ra + (rb - ra) * t); } };
};
const orb = (c, r, o) => ({ ...o, box: [0, 1, 2].map((i) => c[i] - r[i]).concat([0, 1, 2].map((i) => c[i] + r[i])), f: (x, y, z) => { const X = (x - c[0]) / r[0], Y = (y - c[1]) / r[1], Z = (z - c[2]) / r[2], k = hypot(X, Y, Z), g = hypot(X / r[0], Y / r[1], Z / r[2]); return g < 1e-6 ? -min(...r) : k * (k - 1) / g; } });
const form = (box, f, o) => ({ ...o, box, f });
// chain of capsules through points [x, y, z, radius]
const chain = (P, o) => P.slice(1).map((p, i) => capsule(P[i], p, P[i][3], p[3], o));
function sdfMesh(mb, prims, h) {
  const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; prims = prims.flat(3);
  for (const p of prims) for (let i = 0; i < 3; i++) { lo[i] = min(lo[i], p.box[i]); hi[i] = max(hi[i], p.box[i + 3]); }
  const pad = h * 1.5 + 0.02 + max(...prims.map((p) => p.k || 0)) / 4; // melting and fur swell past the boxes
  const n = [0, 1, 2].map((i) => { lo[i] -= pad; return ceil((hi[i] + pad - lo[i]) / h) + 1; }), [nx, ny, nz] = n, sy = nx, sz = nx * ny, D = new Float32Array(nx * ny * nz).fill(1e3);
  let act = prims; const dist = (x, y, z) => { let d = 1e3; for (const p of act) d = smin(d, p.f(x, y, z), p.k || 0); return d; };
  // blocks of B cells whose middle is far from the surface keep only a sign
  const B = 6, far = B * h * 1.05, nbx = ceil(nx / B), nby = ceil(ny / B), lists = [];
  const near = (i, j, k) => { // shapes whose box comes within reach of the block
    const c = [i, j, k].map((v, a) => lo[a] + (v + B / 2) * h), R = B * h / 2 + 0.2;
    return prims.filter((p) => { const m = R + far * 1.7 + (p.k || 0); for (let a = 0; a < 3; a++) if (p.box[a] - c[a] > m || c[a] - p.box[a + 3] > m) return false; return true; });
  };
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    act = near(i, j, k); lists.push(act); if (!act.length) continue;
    const c = dist(lo[0] + (i + B / 2) * h, lo[1] + (j + B / 2) * h, lo[2] + (k + B / 2) * h), skip = abs(c) > far * 1.7;
    for (let c3 = k; c3 < min(nz, k + B); c3++) for (let b = j; b < min(ny, j + B); b++) for (let a = i; a < min(nx, i + B); a++) D[c3 * sz + b * sy + a] = skip ? c : dist(lo[0] + a * h, lo[1] + b * h, lo[2] + c3 * h);
  }
  const id = new Int32Array(nx * ny * nz).fill(-1), e = h * 0.35;
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    const o = k * sz + j * sy + i; let m = 0; for (let q = 0; q < 8; q++) if (D[o + (q & 1) + (q >> 1 & 1) * sy + (q >> 2) * sz] < 0) m |= 1 << q; if (!m || m === 255) continue;
    act = lists[(floor(k / B) * nby + floor(j / B)) * nbx + floor(i / B)]; let x = 0, y = 0, z = 0, c = 0;
    for (let q = 0; q < 8; q++) for (let a = 0; a < 3; a++) { if (q >> a & 1) continue; const r = q | 1 << a; if ((m >> q & 1) === (m >> r & 1)) continue; const u = D[o + (q & 1) + (q >> 1 & 1) * sy + (q >> 2) * sz], v = D[o + (r & 1) + (r >> 1 & 1) * sy + (r >> 2) * sz], t = u / (u - v); x += (q & 1) + (a === 0 ? t : 0); y += (q >> 1 & 1) + (a === 1 ? t : 0); z += (q >> 2) + (a === 2 ? t : 0); c++; }
    x = lo[0] + (i + x / c) * h; y = lo[1] + (j + y / c) * h; z = lo[2] + (k + z / c) * h;
    let g; for (let s = 0; s < 2; s++) { g = [dist(x + e, y, z) - dist(x - e, y, z), dist(x, y + e, z) - dist(x, y - e, z), dist(x, y, z + e) - dist(x, y, z - e)]; const l = hypot(...g) || 1; g = g.map((v) => v / l); if (!s) { const d = clamp(dist(x, y, z), -h, h) * 0.8; x -= g[0] * d; y -= g[1] * d; z -= g[2] * d; } }
    // the nearest shape gives bone and style; colours of others as near fade in, so seams between them are not jagged
    let bd = 1e9, bp = act[0]; const ds = act.map((p) => { const d = p.f(x, y, z) - (p.pr || 0); if (d < bd) { bd = d; bp = p; } return d; });
    const val = (v, d) => (typeof v === 'function' ? v(x, y, z) : v === undefined ? d : v);
    let cw = 0; const cc = [0, 0, 0]; ds.forEach((d, i) => { const q = 1 - (d - bd) / (h * 0.5); if (q > 0) { const v = val(act[i].c, 0xffffff), w = q * q; cw += w; cc[0] += w * (v >> 16); cc[1] += w * (v >> 8 & 255); cc[2] += w * (v & 255); } });
    rig(mb, round(cc[0] / cw) << 16 | round(cc[1] / cw) << 8 | round(cc[2] / cw), 0, bp.b || 0, val(bp.w, 1)); const style = val(bp.s, 0);
    const ao = clamp(0.3 + 0.35 * dist(x + g[0] * 0.05, y + g[1] * 0.05, z + g[2] * 0.05) / 0.05 + 0.35 * dist(x + g[0] * 0.16, y + g[1] * 0.16, z + g[2] * 0.16) / 0.16, 0.25, 1);
    id[o] = mb.v(x, y, z, g[0], g[1], g[2], rigAO(style, ao));
  }
  const Qd = (a, b, c, d) => { if (a >= 0 && b >= 0 && c >= 0 && d >= 0) mb.quad(a, b, c, d); };
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) {
    const o = k * sz + j * sy + i, s = D[o] < 0;
    if (s !== D[o + 1] < 0) Qd(id[o], id[o - sy], id[o - sy - sz], id[o - sz]);
    if (s !== D[o + sy] < 0) Qd(id[o], id[o - 1], id[o - 1 - sz], id[o - sz]);
    if (s !== D[o + sz] < 0) Qd(id[o], id[o - 1], id[o - 1 - sy], id[o - sy]);
  }
  mb.ea = mb.eb = mb.ec = 0; mb.ao = 1;
}
