// What is drawn over the picture from one small buffer (sh_snow.js): fireworks, and the soft shadows under feet.
const GUIDE = { at: -1 }; // the instance of the guide's arrow
const fxData = new Float32Array((FIRE_B * 2 + BLOB_N) * 4); let nBlob = 0, fireAt = 0, fireEnd = 0, showLeft = 0, showNext = 0, showWait = 100, showAt = [0, 0, 60];
function footShade(x, y, z, r) { if (nBlob >= BLOB_N || abs(x - F[CX]) > 60 || abs(z - F[CZ]) > 60) return; const o = (FIRE_B * 2 + nBlob++) * 4; fxData[o] = x; fxData[o + 1] = y; fxData[o + 2] = z; fxData[o + 3] = r; }
const FIRE_C = [[1, 0.25, 0.2], [1, 0.75, 0.25], [0.3, 0.95, 0.45], [0.35, 0.6, 1], [0.85, 0.4, 1], [1, 0.45, 0.75], [0.95, 0.95, 1]];
// one rocket that opens at (x, y, z); shape: 0 sphere, 1 ring, 2 willow, 3 heart, 4 star
function rocket(x, y, z, shape = 0, c = FIRE_C[(Math.random() * FIRE_C.length) | 0], wait = 0) {
  const o = fireAt * 8, t = max(F[TIME], 0.01) + wait; fireAt = (fireAt + 1) % FIRE_B; fxData.set([x, y, z, t, ...c, shape], o); fireEnd = max(fireEnd, t + 5); boom(wait, hypot(x - F[CX], y - F[CY], z - F[CZ]));
}
// a show of n rockets round (x, z), opening about h metres above the ground
function fireShow(n, x = 0, z = 0, h = 115, wide = 45) { showLeft = max(showLeft, n); showAt = [x, z, h, wide]; showNext = 0; }
function moveFire(dt) {
  if (showLeft > 0 && (showNext -= dt) < 0) {
    const [x, z, h, w] = showAt, a = Math.random() * TAU, r = w * sqrt(Math.random()), end = showLeft < 5; showLeft--; showNext = end ? 0.18 : 0.45 + 0.7 * Math.random();
    rocket(x + r * cos(a), h + 26 * Math.random(), z + r * sin(a), [0, 0, 1, 2, 3, 4, 2, 0][(Math.random() * 8) | 0]);
  }
  // now and then the town lights a few by itself, over the great tree
  if (!showLeft && (showWait -= dt) < 0) { showWait = 150 + 60 * Math.random(); fireShow(7, 0, 0, 150, 60); }
}
