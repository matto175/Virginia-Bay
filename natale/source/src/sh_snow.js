// falling snow and the sleigh's golden dust: camera-facing dots drawn over the finished picture, hidden behind the scene by
// its depth. Flakes fill a box that follows the camera; none fall under roofs or trees (the top-down height map).
const NSNOW = QL(11000, 8000, 4500);
const NCOMET = 72;
// effects drawn with it: the last sparks are snow; fireworks at a time, dots in each; shadows under feet
const SPARK_GOLD = 560, FIRE_B = 14, FIRE_N = QL(260, 220, 150), BLOB_N = 128;
const W_SNOW = W_COMMON + /*wgsl*/`
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var tD: texture_depth_2d;
@group(0) @binding(2) var tTop: texture_2d<f32>;
@group(0) @binding(3) var<storage, read> sparks: array<vec4f>;
@group(0) @binding(4) var<storage, read> fx: array<vec4f>; // fireworks (two each: place and time, colour and shape), then shadows under feet
struct SO { @builtin(position) p: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) c: vec4f }
fn dot2(w: vec3f, size: f32, i: u32, c: vec4f) -> SO {
  let q = vec2f(f32((0x1au >> i) & 1u), f32((0x2cu >> i) & 1u)) * 2. - 1.;
  // never thinner than a pixel: smaller ones fade instead
  let z = dot(w - view.cam.xyz, view.fwd.xyz); let px = max(z, .01) * view.up.w * view.res.w * 1.5; let s = max(size, px);
  return SO(view.vp * vec4f(w + (view.right.xyz * q.x + view.up.xyz * q.y) * s, 1.), q, vec4f(c.rgb, c.a * sq(size / s)));
}
const OFF = SO(vec4f(2., 2., 2., 1.), vec2f(0.), vec4f(0.));
@vertex fn vsSnow(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> SO {
  let f = f32(k); let h = vec3f(h22(vec2f(f, 3.)), h11(f * .37 + 1.)); let h2 = h22(vec2f(f, 17.)); let t = view.cam.w;
  let box = vec3f(46., 26., 46.); let fall = .9 + .7 * h2.x;
  var p = h * box + vec3f(t * .5 + .6 * sin(t * .7 + h2.y * 40.), -t * fall, t * .22 + .6 * cos(t * .6 + h2.x * 50.));
  let c = view.cam.xyz + view.fwd.xyz * 17.; p = c + (fract((p - c) / box + .5) - .5) * box;
  let d = distance(p, view.cam.xyz); let uv = p.xz / 1024. + .5;
  if (all(uv > vec2f(0.)) && all(uv < vec2f(1.))) { if (p.y < textureLoad(tTop, vec2i(uv * vec2f(textureDimensions(tTop))), 0).r - .4) { return OFF; } }
  return dot2(p, .014 + .022 * h2.y, i, vec4f(vec3f(.8, .87, 1.), .8 * ss(.6, 2.5, d) * ss(38., 22., d) * (1. - desertAt(p.xz))));
}
@vertex fn vsSpark(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> SO {
  let s = sparks[k]; let a = view.cam.w - s.w; if (a < 0. || a > 4.5) { return OFF; }
  let h = h22(vec2f(f32(k), 5.)); let l = 1. - a / 4.5;
  if (k >= ${SPARK_GOLD}u) { // a burst snowball: white, quick, falling
    if (a > .9) { return OFF; } let v = vec3f(h.x - .5, .25 + .5 * h11(f32(k) * .7), h.y - .5) * 4.6; return dot2(s.xyz + v * a - vec3f(0., 4.6 * a * a, 0.), .03 + .05 * h.y, i, vec4f(vec3f(.62, .7, .84), .9 * (1. - a / .9)));
  }
  return dot2(s.xyz + vec3f(sin(a * 2. + h.x * 9.) * .5, -a * a * .35 - a * .4, cos(a * 1.7 + h.y * 9.) * .5), .05 + .09 * h.x, i, vec4f(mix(vec3f(1., .7, .25), vec3f(1., .95, .75), h.y), l * (.55 + .45 * sin(view.cam.w * 14. + h.x * 60.))));
}
// the comet: a glow (0), a star with rays (1), then its tail, streaming away along view.cdir
@vertex fn vsComet(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> SO {
  let c = view.comet; if (c.w <= 0.) { return OFF; } let d = distance(c.xyz, view.cam.xyz); let S = max(.95, d * .011);
  if (k == 0u) { return dot2(c.xyz, S * 5., i, vec4f(vec3f(1., .72, .36) * .3 * c.w, 2.)); }
  if (k == 1u) { return dot2(c.xyz, S * 5.5, i, vec4f(vec3f(1., .93, .75) * c.w, 3.)); }
  let u = f32(k - 2u) / f32(${NCOMET - 2}); let h = h22(vec2f(f32(k), 9.)) - .5; let t = view.cam.w; let L = S * 24.;
  let b = vec3f(sin(t * 1.3 + u * 7. + h.x * 8.), cos(t * 1.1 + u * 5. + h.y * 9.), sin(t * .9 + h.x * 12.));
  let w = c.xyz + view.cdir.xyz * L * u + vec3f(h.x, h.y, -h.x) * S * 2.6 * u + b * S * .3 * u;
  return dot2(w, S * (1.25 - .3 * u), i, vec4f(mix(vec3f(1., .8, .45), vec3f(.45, .62, 1.), u) * .13 * sq(1. - u) * c.w, 2.));
}
@fragment fn fsComet(i: SO) -> @location(0) vec4f {
  if (!shown(i.p)) { discard; } let l = length(i.uv); let g = sq(ss(1., 0., l)); if (i.c.a < 2.5) { return vec4f(i.c.rgb * g, 0.); }
  let a = abs(i.uv); let d = abs(vec2f(i.uv.x + i.uv.y, i.uv.x - i.uv.y)) * .7071; let long = max(0., 1. - l);
  let ray = long * long * (.012 / (min(a.x, a.y) + .012) + .35 * .01 / (min(d.x, d.y) + .01) * ss(.6, 0., l));
  return vec4f(i.c.rgb * (ray + ss(.16, .02, l) * 1.4), 0.);
}
fn shown(p: vec4f) -> bool { return textureLoad(tD, vec2i(p.xy), 0) < p.z; }
@fragment fn fsSnow(i: SO) -> @location(0) vec4f { if (!shown(i.p)) { discard; } let a = i.c.a * ss(1., .25, length(i.uv)); return vec4f(i.c.rgb * a, a); }
@fragment fn fsSpark(i: SO) -> @location(0) vec4f { if (!shown(i.p)) { discard; } return vec4f(i.c.rgb * i.c.a * ss(1., .0, length(i.uv)), 0.); }
// fireworks: FIRE_N dots a burst. A rocket climbs for 1.1 s, then the burst opens, slows in the air and falls.
// fx[2b] = where it opens, when it was lit; fx[2b + 1] = colour, shape (0 sphere, 1 ring, 2 willow, 3 heart, 4 star)
@vertex fn vsFire(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> SO {
  let b = k / ${FIRE_N}u; let j = k % ${FIRE_N}u; let A = fx[b * 2u]; let B = fx[b * 2u + 1u]; let t = view.cam.w - A.w; if (A.w <= 0. || t < 0. || t > 5.) { return OFF; }
  let fj = f32(j); let h = h22(vec2f(fj, f32(b) + 3.)); let far = distance(A.xyz, view.cam.xyz);
  if (t < 1.1) { if (j > 22u) { return OFF; } let u = t - fj * .022; if (u < 0.) { return OFF; } let e = 1. - sq(1. - u / 1.1); return dot2(A.xyz - vec3f((1. - e) * 6. * sin(A.x), 52. * (1. - e), 0.) + (vec3f(h.x, 0., h.y) - .5) * .5 * fj * .06, .16 + far * .0011, i, vec4f(vec3f(1., .75, .4), (1. - fj / 23.) * .9)); }
  let a = t - 1.1; let z = 1. - 2. * (fj + .5) / ${FIRE_N}.; let ang = fj * 2.39996; let r = sqrt(max(1. - z * z, 0.)); var d = vec3f(r * cos(ang), z, r * sin(ang)) * (.92 + .16 * h.x); var life = 2.6; var drop = 2.4; let u = fj / ${FIRE_N}. * 6.2831853;
  // flat shapes face the camera
  let R = view.right.xyz; let U = vec3f(0., 1., 0.);
  if (B.w == 1.) { let q = vec3f(cos(u * 2.), .35 * sin(u * 2. + A.x), sin(u * 2.)); d = q * select(1.1, .62, j % 2u == 0u); }
  if (B.w == 2.) { life = 3.8; drop = 3.6; d *= .8; }
  if (B.w == 3.) { let s3 = sin(u); d = (R * (16. * s3 * s3 * s3) + U * (13. * cos(u) - 5. * cos(2. * u) - 2. * cos(3. * u) - cos(4. * u))) / 15. * (.94 + .06 * h.x); drop = 1.2; }
  if (B.w == 4.) { let c5 = u / 6.2831853 * 10.; let q = fract(c5); let m = floor(c5); let r0 = select(.45, 1.15, u32(m) % 2u == 0u); let r1 = select(1.15, .45, u32(m) % 2u == 0u); let a0 = m * .6283185 + 1.5707963; let a1 = a0 + .6283185; let p = mix(vec2f(cos(a0), sin(a0)) * r0, vec2f(cos(a1), sin(a1)) * r1, q); d = R * p.x + U * p.y; drop = 1.2; }
  let l = a / life * (.85 + .3 * h.y); if (l > 1.) { return OFF; }
  let p = A.xyz + d * 17. * (1. - exp(-a * 2.1)) - vec3f(0., drop * a * a * .5, 0.); let tw = select(1., .35 + .65 * step(.5, fract(a * 9. + h.x)), l > .55);
  let flash = exp(-a * 9.); let c = mix(B.rgb, vec3f(1., .93, .8), max(flash, .35 * step(.8, h.y)));
  return dot2(p, (.34 + far * .0014) * (.22 + .78 * ss(.05, .7, a)) * select(0., 1., h.y <= .12 + a * 2.), i, vec4f(c, (1. - l * l) * tw * (.25 + .75 * ss(.02, .4, a)) * (1. + .5 * flash)));
}
// soft shadows where feet, hooves and boots meet the ground; radius < 0: the gold ring where Virginia is walking to
struct BO { @builtin(position) p: vec4f, @location(0) uv: vec2f, @location(1) @interpolate(flat) k: f32 }
@vertex fn vsBlob(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> BO {
  let s = fx[${FIRE_B * 2}u + k]; let q = vec2f(f32((0x1au >> i) & 1u), f32((0x2cu >> i) & 1u)) * 2. - 1.; let arrow = s.w < -9.; let ring = s.w < 0.; var r = abs(s.w) * select(1., 1. + .15 * sin(view.cam.w * 5.), ring);
  if (arrow) { // a chevron on the ground, turned by the angle kept after the 10
    let a = -s.w - 10.; r = .62; let w = vec2f(q.x * cos(a) + q.y * sin(a), q.y * cos(a) - q.x * sin(a)) * r; return BO(view.vp * vec4f(s.x + w.x, s.y + .05, s.z + w.y, 1.), q, -2.);
  }
  return BO(view.vp * vec4f(s.x + q.x * r, s.y + .035, s.z + q.y * r, 1.), q, select(1. - ss(35., 60., distance(s.xyz, view.cam.xyz)), -1., ring));
}
@fragment fn fsBlob(i: BO) -> @location(0) vec4f {
  if (textureLoad(tD, vec2i(i.p.xy), 0) > i.p.z * 1.012) { discard; } let d = length(i.uv);
  if (i.k < -1.5) { let v = i.uv.y + abs(i.uv.x) * .85; let a = ss(-.3, -.2, v) * ss(.42, .32, v) * ss(.92, .8, abs(i.uv.x)); return vec4f(vec3f(1., .76, .22) * a, a * .9); }
  if (i.k < 0.) { let a = ss(.62, .74, d) * ss(1., .88, d); return vec4f(vec3f(1., .82, .36) * a, a * .6); }
  return vec4f(0., 0., 0., ${LV > 1 ? .5 : .38} * i.k * ss(1., .15, d));
}
@fragment fn fsFire(i: SO) -> @location(0) vec4f { if (!shown(i.p)) { discard; } let d = length(i.uv); return vec4f((i.c.rgb * ss(1., .1, d) + vec3f(.6) * ss(.4, 0., d)) * i.c.a, 0.); }
`;
