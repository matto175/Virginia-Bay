// falling snow and the sleigh's golden dust: camera-facing dots drawn over the finished picture, hidden behind the scene by
// its depth. Flakes fill a box that follows the camera; none fall under roofs or trees (the top-down height map).
const NSNOW = QL(11000, 8000, 4500);
const NCOMET = 72;
const W_SNOW = W_COMMON + /*wgsl*/`
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var tD: texture_depth_2d;
@group(0) @binding(2) var tTop: texture_2d<f32>;
@group(0) @binding(3) var<storage, read> sparks: array<vec4f>;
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
`;
