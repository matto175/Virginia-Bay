// falling snow and the sleigh's golden dust: camera-facing dots drawn over the finished picture, hidden behind the scene by
// its depth. Flakes fill a box that follows the camera; none fall under roofs or trees (the top-down height map).
const NSNOW = QL(11000, 8000, 4500);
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
  return dot2(p, .014 + .022 * h2.y, i, vec4f(vec3f(.8, .87, 1.), .8 * ss(.6, 2.5, d) * ss(38., 22., d)));
}
@vertex fn vsSpark(@builtin(vertex_index) i: u32, @builtin(instance_index) k: u32) -> SO {
  let s = sparks[k]; let a = view.cam.w - s.w; if (a < 0. || a > 4.5) { return OFF; }
  let h = h22(vec2f(f32(k), 5.)); let l = 1. - a / 4.5;
  return dot2(s.xyz + vec3f(sin(a * 2. + h.x * 9.) * .5, -a * a * .35 - a * .4, cos(a * 1.7 + h.y * 9.) * .5), .05 + .09 * h.x, i, vec4f(mix(vec3f(1., .7, .25), vec3f(1., .95, .75), h.y), l * (.55 + .45 * sin(view.cam.w * 14. + h.x * 60.))));
}
fn shown(p: vec4f) -> bool { return textureLoad(tD, vec2i(p.xy), 0) < p.z; }
@fragment fn fsSnow(i: SO) -> @location(0) vec4f { if (!shown(i.p)) { discard; } let a = i.c.a * ss(1., .25, length(i.uv)); return vec4f(i.c.rgb * a, a); }
@fragment fn fsSpark(i: SO) -> @location(0) vec4f { if (!shown(i.p)) { discard; } return vec4f(i.c.rgb * i.c.a * ss(1., .0, length(i.uv)), 0.); }
`;
