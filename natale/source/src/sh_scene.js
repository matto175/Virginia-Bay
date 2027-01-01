// shaders 2/4: instancing, GPU culling, materials (G-buffer) and shadow casters
// material ids, shared by mesh generators and shaders
const M = { MARBLE: 0, PAVE: 1, PLASTER: 2, GOLD: 3, QUAY: 4, FLOOR: 5, WINDOW: 6, BARK: 7, ALLOY: 8, TRIM: 9, TERRAIN: 10, CORE: 11, TERRACE: 12, GROUND: 13, STEP: 14, ROCK: 15, FALL: 16, SEA: 17, KID: 18, ANIMAL: 19, GLOW: 20, PAINT: 21, REIN: 22, RIG: 23, LEAF: 32 };
// leaf atlas tiles (material = M.LEAF + tile): crowns, then vines (TRAIL fringe, VLEAF / VBLOSSOM carpets)
const LT = { OLIVE: 0, BROAD: 1, PINE: 2, CYPRESS: 3, BLOSSOM: 4, HYDRANGEA: 5, TRAIL: 6, LAVENDER: 7, VLEAF: 8, VBLOSSOM: 9 };

// per view, a compute pass frustum-tests each instance, picks its LOD and appends it to that mesh's list, drawn with one
// indirect draw per mesh
const W_INST = /*wgsl*/`
struct Inst { p: vec4f, q: vec4f, tint: u32, ty: u32, rad: f32, sy: f32 }
`;
const W_CULL = W_COMMON + W_INST + /*wgsl*/`
struct MType { slot: vec4u, d: vec4f, e: vec4f } // slots of up to four LODs; d: two switch distances, far limit, thinning start; e.x: third switch distance
struct Args { ic: u32, n: atomic<u32>, fi: u32, bv: u32, first: u32 }
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var<storage, read> inst: array<Inst>;
@group(0) @binding(2) var<storage, read> types: array<MType>;
@group(0) @binding(3) var<storage, read_write> args: array<Args>;
@group(0) @binding(4) var<storage, read_write> vis: array<u32>;
const NONE = 0xffffffffu;
fn emit(slot: u32, i: u32, f: f32, inv: u32) {
  if (slot == NONE || f <= 0.) { return; }
  let k = atomicAdd(&args[slot].n, 1u);
  vis[args[slot].first + k] = i | (u32(sat(f) * 127.) << 24u) | (inv << 31u);
}
@compute @workgroup_size(64) fn reset(@builtin(global_invocation_id) id: vec3u) { if (id.x < arrayLength(&args)) { atomicStore(&args[id.x].n, 0u); } }
@compute @workgroup_size(64) fn cull(@builtin(global_invocation_id) id: vec3u) {
  let i = id.x; if (i >= arrayLength(&inst)) { return; }
  let it = inst[i]; let mt = types[it.ty]; let c = it.p.xyz;
  for (var k = 0; k < 6; k++) { if (dot(view.planes[k].xyz, c) + view.planes[k].w < -it.rad) { return; } }
  let d = max(max(distance(view.lodc.xyz, c) - it.rad * .5, 0.) * view.misc.z, view.lodb.x);
  // gone beyond the far limit; lodc.w removes the level's LOD scale here, so far forests stay on Medium/Low
  var f = sat((mt.d.z - d * view.lodc.w) / (mt.d.z * .08));
  // small things thin out with distance, each by its own threshold (+1: whole until the density drops below it)
  if (mt.d.w > 0.) { let keep = 1. - .8 * sat((d - mt.d.w) / (mt.d.w * 2.5)); let h = fract(f32(i) * .6180339 + .37); f *= sat((keep - h) * 40. + 1.); }
  if (f <= 0.) { return; }
  // LOD and the next switch distance; each instance switches +-13% off, so changes never sweep a grove as one ring
  let dl = d * (.87 + .26 * fract(f32(i) * .7548777));
  var lv = 0; var edge = mt.d.x;
  if (dl >= mt.d.x && mt.slot.y != NONE) { lv = 1; edge = mt.d.y; if (dl >= mt.d.y && mt.slot.z != NONE) { lv = 2; edge = mt.e.x; if (dl >= mt.e.x && mt.slot.w != NONE) { lv = 3; } } }
  let cur = mt.slot[lv]; var nxt = NONE; if (lv < 3) { nxt = mt.slot[lv + 1]; }
  // cross-fade over the last 22% before each switch with complementary dithers (fixed dither in shadow views)
  if (nxt != NONE && dl > edge * .78) { let t = (dl - edge * .78) / (edge * .22); emit(cur, i, min(f, 1. - t), 0u); emit(nxt, i, min(f, t), 1u); }
  else { emit(cur, i, f, 0u); }
}
`;

// vertex stage shared by all instanced geometry
const W_SCENE_VS = W_COMMON + W_INST + /*wgsl*/`
@group(0) @binding(0) var<uniform> view: View;
@group(0) @binding(1) var sRep: sampler;
@group(0) @binding(2) var sLin: sampler;
@group(0) @binding(3) var<storage, read> inst: array<Inst>;
@group(0) @binding(4) var<storage, read> vis: array<u32>;
@group(0) @binding(5) var tNoiseA: texture_2d<f32>;
@group(0) @binding(6) var tNoiseN: texture_2d<f32>;
@group(0) @binding(7) var tLeaf: texture_2d<f32>;
@group(0) @binding(8) var tMap: texture_2d<f32>;
@group(0) @binding(9) var tLand: texture_2d<f32>;
struct VI { @location(0) pos: vec3f, @location(1) nrm: vec4f, @location(2) ext: vec4f, @builtin(instance_index) ii: u32 }
struct VO {
  ${INV}@builtin(position) clip: vec4f, @location(0) wp: vec3f, @location(1) n: vec3f, @location(2) uv: vec3f, @location(3) ao: f32,
  @location(4) tint: vec4f, @location(5) @interpolate(flat) mi: vec2u, @location(6) lp: vec3f, @location(7) @interpolate(flat) q: vec4f, @location(8) @interpolate(flat) sc: vec4f,
}
// gentle west breeze: plants lean in slow waves that travel across the city
fn sway(wp: vec3f, h: f32, ph: f32, leaf: bool) -> vec3f {
  let t = view.cam.w; let g = dot(wp.xz, vec2f(.05, .021)) - t * .55;
  let b = sq(min(abs(h), 22.) / 13.) * (.16 + .13 * sin(g) + .06 * sin(g * 2.3 + 1.7));
  var o = vec3f(b * .94, -b * b * .04, b * .34);
  if (leaf) { let f = sin(t * 2.6 + ph * 43. + wp.x * .9 + wp.z * .7) * .022 * sat(abs(h) * .4); o += vec3f(f, f * .6, -f * .7); }
  return o * view.misc.w;
}
// sea swell: four trains from the south-west (xy wave vector, z height, w angular speed), each faded where the mesh
// (vertex) or pixel (fragment) can't resolve it. Returns height and slope.
const SEAW = array<vec4f, 4>(vec4f(.159, -.092, .2, 1.34), vec4f(.15, -.26, .12, 1.72), vec4f(.473, .082, .065, 2.17), vec4f(.157, -.77, .035, 2.77));
fn seaWave(p: vec2f, fade: vec4f) -> vec3f {
  var o = vec3f(0.); let t = view.cam.w; let calm = mix(.4, 1., ss(480., 950., length(p))); // sheltered near the city
  for (var k = 0; k < 4; k++) { let w = SEAW[k]; let ph = dot(w.xy, p) - w.w * t; let a = w.z * fade[k] * calm; o += vec3f(a * sin(ph), w.xy * (a * cos(ph))); }
  return o;
}
// bambine e bambini (aggiunta per Virginia Bay): limbs swing about shoulders and hips in each child's own frame, then
// the group moves. Mirrors meshKids()/kidSpot in plants.js. Games: 0 girotondo (side steps holding hands; every 14 s
// "tutti giu per terra": they sit down and stand up), 1 rincorsa (running round a wider ring), 2 palla (a ball thrown
// across the ring), 3 corda (two turn a rope, the third jumps it)
struct KP { p: vec3f, n: vec3f }
fn rotX(p: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(p.x, p.y * c - p.z * s, p.y * s + p.z * c); }
fn rotZ(p: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(p.x * c - p.y * s, p.x * s + p.y * c, p.z); }
fn rotY2(p: vec2f, a: f32) -> vec2f { let c = cos(a); let s = sin(a); return vec2f(p.x * c - p.y * s, p.x * s + p.y * c); }
fn kidR(mode: u32, N: f32) -> f32 { if (mode == 0u) { return .55 / sin(PI / N); } if (mode == 1u) { return 3.2; } return 2.2; }
// centre and facing of child k (see kidSpot)
fn kidSpot(mode: u32, N: f32, k: f32) -> vec3f {
  if (mode == 3u) { if (k < .5) { return vec3f(-1.6, 0., PI / 2.); } if (k < 1.5) { return vec3f(1.6, 0., -PI / 2.); } return vec3f(0.); }
  let a = k / N * 6.2831853; let R = kidR(mode, N);
  return vec3f(R * cos(a), R * sin(a), select(atan2(-cos(a), -sin(a)), -a, mode == 1u));
}
// palla: the ball flies from child 2j to child 2j+2 every 1.3 s; position in the group's frame
fn ballAt(T: f32, N: f32) -> vec3f {
  let j = floor(T / 1.3); let u = T / 1.3 - j; let R = kidR(2u, N) - .32;
  let a0 = (j * 2. % N) / N * 6.2831853; let a1 = ((j * 2. + 2.) % N) / N * 6.2831853;
  let p = mix(R * vec2f(cos(a0), sin(a0)), R * vec2f(cos(a1), sin(a1)), u);
  return vec3f(p.x, 1.05 + 1.3 * u * (1. - u) * 4. * .5, p.y);
}
fn kidPose(pos: vec3f, nrm: vec3f, ext: vec4f, sd: f32) -> KP {
  let code = u32(ext.w * 255. + .5); let mode = code >> 6u; let N = f32((code >> 3u) & 7u); let ki = f32(code & 7u);
  let limb = u32(ext.z * 255. + .5);
  let T = view.cam.w * view.misc.w + sd * 50.;
  if (limb == 5u) { return KP(pos + ballAt(T, N), nrm); }
  let rope = T * 6.; // corda: rope angle, bottom at multiples of 2 pi
  if (limb == 6u) {
    let sg = 1. - sq(pos.x / 1.45); let c = cos(rope); let s = sin(rope);
    return KP(vec3f(pos.x, .85 - .72 * sg * c + (pos.y - .85), .72 * sg * s + pos.z), nrm);
  }
  let sp = kidSpot(mode, N, ki); let cc = sp.xy; let cs = cos(sp.z); let sn = sin(sp.z);
  let d = pos.xz - cc;
  var kp = vec3f(d.x * cs - d.y * sn, pos.y, d.x * sn + d.y * cs); var kn = vec3f(nrm.x * cs - nrm.z * sn, nrm.y, nrm.x * sn + nrm.z * cs);
  // girotondo clock: turning for 10.5 s of every 14, then down and up again
  let cyc = floor(T / 14.); let f = T - cyc * 14.; let te = select(T, cyc * 10.5 + min(f, 10.5), mode == 0u);
  let down = select(0., ss(10.5, 11.2, f) * (1. - ss(12.8, 13.7, f)), mode == 0u);
  let ph = te * select(5.5, 10.5, mode == 1u) + ki * 1.9 + sd * 30.;
  // palla: arms reach out as the ball comes near; corda: the jumper hops as the rope passes under
  let bp = ballAt(T, N); let near = select(0., 1. - ss(.6, 1.6, length(bp.xz - cc)), mode == 2u);
  let hop = select(0., ss(.55, 1., cos(rope)) * .3, mode == 3u && ki > 1.5);
  if (limb > 0u) {
    let arm = limb < 3u; let sx = select(-1., 1., (limb & 1u) == 1u); let pv = vec3f(sx * select(.075, .165, arm), select(.64, .98, arm), 0.);
    var r = kp - pv; var rn = kn;
    if (mode == 1u) {
      let ang = select(.75, -.85, arm) * sx * sin(ph); r = rotX(r, ang); rn = rotX(rn, ang);
      if (arm) { r = rotZ(r, sx * .18); rn = rotZ(rn, sx * .18); }
    } else if (mode == 0u && arm) {
      let up = sx * (1.12 - .5 * down); r = rotX(rotZ(r, up), -.25 - .6 * down); rn = rotX(rotZ(rn, up), -.25 - .6 * down);
    } else if (mode == 0u) {
      let st = sx * .16 * sin(ph) * (1. - down); r = rotZ(r, st); rn = rotZ(rn, st);
      r = rotX(r, -1.45 * down); rn = rotX(rn, -1.45 * down);
    } else if (mode == 2u && arm) {
      let up = -.35 - 1.5 * near; r = rotX(rotZ(r, sx * .15), up); rn = rotX(rotZ(rn, sx * .15), up);
    } else if (mode == 3u && arm && ki < 1.5) {
      // turners: the hand nearer the rope circles with it
      let inner = select(sx > 0., sx < 0., ki < .5); let w = select(.08 * sin(ph * .3), .3, inner);
      let up = -.9 + w * sin(rope); r = rotX(r, up); rn = rotX(rn, up);
    } else if (mode == 3u && arm) {
      let up = sx * (.5 + .6 * hop); r = rotZ(r, up); rn = rotZ(rn, up);
    } else if (mode == 3u && ki > 1.5) {
      let bend = -.5 * hop; r = rotX(r, bend); rn = rotX(rn, bend);
    }
    kp = pv + r; kn = rn;
  }
  if (mode == 1u) { kp = rotX(kp, .14); kn = rotX(kn, .14); kp.y += abs(sin(ph)) * .07; }
  else if (mode == 0u) { kp.y += abs(sin(ph)) * .025 * (1. - down) - .56 * down; }
  else if (mode == 2u) { kp.y += .03 * near * abs(sin(T * 9.)); }
  else { kp.y += hop + select(0., .015 * abs(sin(rope)), ki < 1.5); }
  var o = vec2f(kp.x * cs + kp.z * sn, -kp.x * sn + kp.z * cs) + cc; var on = vec2f(kn.x * cs + kn.z * sn, -kn.x * sn + kn.z * cs);
  // girotondo and rincorsa rings turn: running at ~3 m/s, the girotondo at a walk
  if (mode < 2u) { let th = te * select(.75, 3. / kidR(1u, N), mode == 1u); o = rotY2(o, th); on = rotY2(on, th); }
  return KP(vec3f(o.x, kp.y, o.y), vec3f(on.x, kn.y, on.y));
}
// animali (aggiunta per Virginia Bay): walk round a ring (meshAnimals in plants.js); diagonal legs swing together, the
// tail sways, the head nods. Per species: ring radius, speed m/s, stride m, leg swing, hip pivot (x, y, z)
const ANR = array<vec4f, 3>(vec4f(9., 1.5, 1.7, .42), vec4f(5., 2., .62, .6), vec4f(2.6, .55, .34, .5));
const ANH = array<vec3f, 3>(vec3f(.17, 1.12, .62), vec3f(.065, .3, .2), vec3f(.13, .32, .3));
fn aniPose(pos: vec3f, nrm: vec3f, ext: vec4f, sd: f32) -> KP {
  let code = u32(ext.w * 255. + .5); let spc = min(code >> 6u, 2u); let N = f32((code >> 3u) & 7u); let ki = f32(code & 7u);
  let part = u32(ext.z * 255. + .5); let A = ANR[spc]; let H = ANH[spc];
  let a = ki / N * 6.2831853; let cc = A.x * vec2f(cos(a), sin(a)); let cs = cos(-a); let sn = sin(-a);
  let d = pos.xz - cc;
  var kp = vec3f(d.x * cs - d.y * sn, pos.y, d.x * sn + d.y * cs); var kn = vec3f(nrm.x * cs - nrm.z * sn, nrm.y, nrm.x * sn + nrm.z * cs);
  let T = view.cam.w * view.misc.w + sd * 40.;
  // capybaras stop to graze now and then; the others keep walking
  let gc = T / 23.; let gf = fract(gc); let graze = select(0., ss(.58, .64, gf) * (1. - ss(.9, .96, gf)), spc == 2u);
  // walking clock: capybaras stand still while they graze (f .6 - .94 of each 23 s)
  let tw = select(T, 23. * (floor(gc) * .66 + min(gf, .6) + max(gf - .94, 0.)), spc == 2u);
  let gait = tw * A.y / A.z * 6.2831853 + ki * 2.1;
  let ph = gait;
  if (part >= 1u && part <= 4u) {
    let sx = select(-1., 1., (part & 1u) == 1u); let fz = select(-1., 1., part < 3u);
    let pv = vec3f(sx * H.x, H.y, fz * H.z); let diag = select(0., 3.14159, (part == 2u) || (part == 3u));
    let ang = A.w * sin(ph + diag) * (1. - graze); kp = pv + rotX(kp - pv, ang); kn = rotX(kn, ang);
  } else if (part == 5u) {
    let pv = vec3f(0., H.y + select(.3, select(.08, .1, spc == 2u), spc > 0u), -H.z - select(.26, .1, spc > 0u));
    let w = select(.12, .35, spc == 1u) * sin(T * select(2.5, 5., spc == 1u) + ki); let r = kp - pv;
    kp = pv + vec3f(r.x * cos(w) + r.z * sin(w), r.y, -r.x * sin(w) + r.z * cos(w)); kn = vec3f(kn.x * cos(w) + kn.z * sin(w), kn.y, -kn.x * sin(w) + kn.z * cos(w));
  } else if (part == 6u) {
    let pv = vec3f(0., H.y + select(.26, select(.1, .2, spc == 2u), spc > 0u), H.z);
    let nod = .05 * sin(ph * 2.) + .5 * graze; kp = pv + rotX(kp - pv, nod); kn = rotX(kn, nod);
  }
  kp.y += abs(sin(ph)) * select(.03, .02, spc > 0u) * (1. - graze);
  var o = vec2f(kp.x * cs + kp.z * sn, -kp.x * sn + kp.z * cs) + cc; var on = vec2f(kn.x * cs + kn.z * sn, -kn.x * sn + kn.z * cs);
  // walking round the ring: it turns at speed / radius (capybaras pause while grazing: an eased clock)
  let th = tw * A.y / A.x;
  o = rotY2(o, th); on = rotY2(on, th);
  return KP(vec3f(o.x, kp.y, o.y), vec3f(on.x, kn.y, on.y));
}
// reindeer gallop (parts 1-4: legs in pairs), Father Christmas waves (part 5): see meshReindeer, meshSleigh in xmas.js
fn reinPose(p: vec3f, n: vec3f, part: u32) -> KP {
  let T = view.cam.w * view.misc.w;
  if (part >= 1u && part <= 4u) {
    let fr = part < 3u; let pv = vec3f(0., .98, select(-.42, .42, fr)); let a = select(-.75, .7, fr) * sin(T * 8. + select(.9, 0., fr) + select(.35, 0., (part & 1u) == 1u)) + select(.15, -.35, fr);
    return KP(pv + rotX(p - pv, a), rotX(n, a));
  }
  if (part == 5u) { let pv = vec3f(.34, 1.42, -.12); let a = .28 * sin(T * 6.) - .12; return KP(pv + rotZ(p - pv, a), rotZ(n, a)); }
  return KP(p, n);
}
// figures of sdf.js (M.RIG). The instance tint says what they are doing: a = kind, r = phase, g = how much they walk,
// b = how far a seated child reaches. Vertices carry a bone and how far it pulls them, so limbs bend softly.
// kinds: 0 still, 1 person, 2 camel, 3 flying reindeer, 4 Father Christmas, 5 seated child, 6 donkey, 7 sheep
const RIGD = array<vec4f, 4>(vec4f(1.5, .63, -.66, .92), vec4f(.98, .38, -.42, .56), vec4f(.88, .36, -.38, .48), vec4f(.42, .22, -.23, .24)); // hip height, fore and hind legs, knee height
const RIGM = array<vec4f, 4>(vec4f(6.6, .42, .62, .05), vec4f(8.5, .8, 1.1, .05), vec4f(9.6, .5, .8, .06), vec4f(17., .55, .7, .05)); // steps rad/s, swing, knee bend, nod
fn turnY(p: vec3f, a: f32) -> vec3f { let c = cos(a); let s = sin(a); return vec3f(p.x * c + p.z * s, p.y, p.z * c - p.x * s); }
// a child on foot (bambini.js): tint r = where in the stride, g = how fast (0 still, .5 walk, 1 run), b = action * 32 + how
// much of it (0-31): 1 wave, 2 cheer, 3 throw (wind up, then let go), 4 look up, 5 crouch, 6 laugh, 7 arms out (balance)
fn childPose(p0: vec3f, n0: vec3f, bone: u32, w: f32, tint: vec4f, T: f32) -> KP {
  var p = p0; var n = n0; let ph = tint.r * 6.2831853; let g = tint.g; let bb = u32(tint.b * 255. + .5); let act = bb >> 5u; let k = f32(bb & 31u) / 31.;
  let cr = select(0., k, act == 5u); let hipY = .54;
  if (bone == 6u) { // the head: nods with the steps, looks about when idle, up at the sky, down at the snow
    let pv = vec3f(0., .98, 0.); let nod = select(0., -.55 * k, act == 4u) + select(0., .12 * sin(T * 11.) * k, act == 6u) + .35 * cr + .05 * sin(ph * 2.) * g;
    let a = .4 * sin(T * .5 + ph) * (1. - ss(0., .2, g)) * select(1., 0., act != 0u) * w; p = turnY(p, a); n = turnY(n, a); p = pv + rotX(p - pv, nod * w); n = rotX(n, nod * w);
  }
  if (bone == 1u || bone == 2u) { // arms swing against the legs
    let sx = select(-1., 1., bone == 2u); let pv = vec3f(sx * .125, .87, 0.); let throwing = act == 3u && sx > 0.;
    var a = sx * (.75 * g + .12 * ss(0., .3, g)) * sin(ph) - .55 * ss(.55, 1., g) + .04 * sin(T * 1.7 + sx); var u = sx * (.05 + .04 * sin(T * 1.5));
    if (act == 1u && sx > 0.) { u = mix(u, 2.35 + .38 * sin(T * 9.), k); a *= 1. - k; }
    if (act == 2u) { u = sx * mix(.05, 2.5 + .25 * sin(T * 10. + sx), k); a *= 1. - k; }
    if (throwing) { a = mix(a, select(mix(-2.9, -.7, ss(.55, .8, k)), mix(-.3, -2.9, ss(0., .4, k)), k < .5), ss(0., .1, k) * ss(1., .85, k)); }
    if (act == 5u) { a = mix(a, -1., k); }
    if (act == 7u) { u = sx * (1.35 + .2 * sin(T * 3. + sx)) * k; a *= 1. - k; }
    p = pv + rotX(rotZ(p - pv, u * w), a * w); n = rotX(rotZ(n, u * w), a * w);
  }
  if (bone == 3u || bone == 4u || bone == 7u || bone == 8u) {
    let sx = select(-1., 1., (bone & 3u) == 3u); let o = ph + select(3.14159, 0., sx > 0.); let pv = vec3f(sx * .07, hipY, 0.);
    let a = -.95 * g * sin(o) - 1.25 * cr; let b = (1.5 * g * max(0., cos(o)) + .1 * g) + 2. * cr;
    if (bone > 4u) { let kv = vec3f(sx * .075, .29, .02); p = kv + rotX(p - kv, b * w); n = rotX(n, b * w); p = pv + rotX(p - pv, a); n = rotX(n, a); }
    else { p = pv + rotX(p - pv, a * w); n = rotX(n, a * w); }
  } else { // the body leans into the run, twists a little, breathes
    let up = ss(.5, .62, p.y); let lean = (.16 * g * g + .3 * cr - select(0., .06 * k, act == 6u)) * up; let c = vec3f(0., .52, 0.); p = c + rotX(p - c, lean); n = rotX(n, lean);
    let tw = .12 * g * sin(ph) * up; p = turnY(p, tw); n = turnY(n, tw); p.y += .004 * sin(T * 2.2) * up; p.x += .012 * sin(ph) * g;
  }
  p.y += (.05 + .05 * g) * g * abs(cos(ph)) - .24 * cr; if (act == 2u) { p.y += .16 * k * abs(sin(T * 6.)); } if (act == 6u) { p.y += .02 * k * abs(sin(T * 11.)); }
  return KP(p, n);
}
// Virginia on the owl's back (kind 9), or swimming (kind 10): r = where in the stroke, g = how fast, b = arms up for joy
fn riderPose(p0: vec3f, n0: vec3f, bone: u32, w: f32, tint: vec4f, T: f32, swim: bool) -> KP {
  var p = p0; var n = n0; let ph = tint.r * 6.2831853; let g = tint.g; let joy = tint.b;
  if (bone == 6u) { let pv = vec3f(0., .98, 0.); let a = select(-.08, -.62, swim) * w; let b = w * .25 * sin(T * .6); p = turnY(p, b); n = turnY(n, b); p = pv + rotX(p - pv, a); n = rotX(n, a); }
  if (bone == 1u || bone == 2u) {
    let sx = select(-1., 1., bone == 2u); let pv = vec3f(sx * .125, .87, 0.); var a = -.95 + .05 * sin(T * 2. + sx); var u = -sx * .12;
    if (swim) { a = -1.55 - .75 * sin(ph + select(3.14159, 0., sx > 0.)) * (.35 + .65 * g); u = sx * (.35 + .3 * cos(ph + select(3.14159, 0., sx > 0.))); }
    a *= 1. - joy; u = mix(u, sx * (2.5 + .25 * sin(T * 10. + sx)), joy); p = pv + rotX(rotZ(p - pv, u * w), a * w); n = rotX(rotZ(n, u * w), a * w);
  }
  if (bone == 3u || bone == 4u || bone == 7u || bone == 8u) {
    let sx = select(-1., 1., (bone & 3u) == 3u); let pv = vec3f(sx * .07, .54, 0.); var a = -1.15; var b = 1.25; var u = sx * .62;
    if (swim) { let o = ph * 2. + select(3.14159, 0., sx > 0.); a = (.2 + .3 * g) * sin(o); b = (.15 + .3 * g) * max(0., cos(o)); u = sx * .08; }
    if (bone > 4u) { let kv = vec3f(sx * .075, .29, .02); p = kv + rotX(p - kv, b * w); n = rotX(n, b * w); p = pv + rotZ(rotX(p - pv, a), u); n = rotZ(rotX(n, a), u); }
    else { p = pv + rotZ(rotX(p - pv, a * w), u * w); n = rotZ(rotX(n, a * w), u * w); }
  }
  let c = vec3f(0., .56, 0.); let up = ss(.5, .62, p.y); let lean = select((.12 + .3 * g) * up, .5 + .5 * g, swim); p = c + rotX(p - c, lean); n = rotX(n, lean);
  return KP(p, n);
}
// the white owl (civetta.js): r = where in the beat, g = how wide
fn owlBones(p0: vec3f, n0: vec3f, bone: u32, w: f32, tint: vec4f, T: f32) -> KP {
  var p = p0; var n = n0; let ph = tint.r * 6.2831853; let g = tint.g;
  if (bone >= 1u && bone <= 4u) {
    let sx = select(-1., 1., (bone & 1u) == 1u); let a1 = sx * (.1 + .75 * g * sin(ph)); let a2 = sx * (-.06 + .7 * g * sin(ph - 1.1)); let tw = -.3 * g * cos(ph);
    if (bone > 2u) { let k = vec3f(sx * 1.22, .16, .2); p = k + rotZ(rotX(p - k, tw), a2); n = rotZ(rotX(n, tw), a2); }
    let s = vec3f(sx * .28, .13, .1); p = s + rotZ(p - s, a1); n = rotZ(n, a1);
  }
  if (bone == 5u) { let k = vec3f(0., .02, -.62); let a = .1 * sin(ph - 1.) * g + .04 * sin(T * 1.3); p = k + rotX(p - k, a); n = rotX(n, a); }
  if (bone == 6u) { let k = vec3f(0., .2, .6); let a = .35 * sin(T * .5) * ss(.1, .7, sin(T * .23)); let b = .06 * sin(ph) * g; p = k + turnY(rotX(p - k, b), a); n = turnY(rotX(n, b), a); }
  return KP(p, n);
}
fn rigPose(p0: vec3f, n0: vec3f, ec: f32, tint: vec4f) -> KP {
  let e = u32(ec * 255. + .5); let bone = e >> 4u; let w = f32(e & 15u) / 15.; let kind = u32(tint.a * 255. + .5);
  let T = view.cam.w * view.misc.w; let f0 = tint.r * 6.2831853; let g = tint.g; var p = p0; var n = n0;
  if (kind == 0u || kind > 11u) { return KP(p, n); }
  if (kind == 11u) { return owlBones(p, n, bone, w, tint, T); } if (kind > 8u) { return riderPose(p, n, bone, w, tint, T, kind == 10u); }
  if (kind == 8u) { return childPose(p, n, bone, w, tint, T); }
  if (bone == 12u || (bone == 6u && kind != 2u && kind != 3u && kind < 6u)) { // heads look about, now and then
    let a = w * (.3 * sin(T * .43 + f0) * ss(-.2, .5, sin(T * .27 + f0 * 2.)) ) * (1. - .6 * g); p = turnY(p, a); n = turnY(n, a);
  }
  if (bone == 11u) { p.z -= w * w * (.05 + .04 * sin(T * 3.1 + f0 + p.x * 4.)) * g; }
  if (kind == 2u || kind == 3u || kind >= 6u) {
    let k = select(select(kind - 4u, 1u, kind == 3u), 0u, kind == 2u); let D = RIGD[k]; let Q = RIGM[k]; let go = select(g, 1., kind == 3u); let ph = T * Q.x + f0;
    if (bone >= 1u && bone <= 8u) {
      let i = (bone - 1u) & 3u; let hind = i > 1u; let right = (i & 1u) == 1u;
      // camels pace (both legs of a side together), the others step diagonally, reindeer bound
      var o = select(0., 3.14159, right) + select(.7, 0., hind);
      if (kind >= 6u) { o = select(0., 3.14159, right != hind); } if (kind == 3u) { o = select(0., 2.5, hind) + select(0., .5, right); }
      let a = Q.y * sin(ph + o) * go + select(0., select(-.3, .25, hind), kind == 3u); let b = Q.z * max(0., -cos(ph + o)) * go + select(0., select(.5, .2, hind), kind == 3u);
      let hz = select(D.y, D.z, hind); let pv = vec3f(0., D.x, hz);
      if (bone > 4u) { let kv = vec3f(0., D.w, hz); p = kv + rotX(p - kv, b * w); n = rotX(n, b * w); p = pv + rotX(p - pv, a); n = rotX(n, a); }
      else { p = pv + rotX(p - pv, a * w); n = rotX(n, a * w); }
    }
    if (bone == 9u) { let pv = vec3f(0., D.x, D.y); let a = w * (Q.w * sin(ph * 2. + 1.) * go + .03 * sin(T * .7 + f0)); p = pv + rotX(p - pv, a); n = rotX(n, a); }
    if (bone == 10u) { p.x += w * .12 * sin(T * 2.3 + f0); }
    let r = select(.02, .035, k == 0u) * go; p.y += r * sin(ph * 2.); let pv = vec3f(0., D.x, 0.); p = pv + rotX(p - pv, r * .6 * sin(ph * 2. + .8)); p.x += r * .8 * sin(ph) * p.y / D.x;
  } else if (kind == 1u) {
    let ph = T * 9.6 + f0; let side = clamp(p.x / .12, -1., 1.); let a = .46 * sin(ph) * g;
    if (bone == 1u || bone == 2u) { let sx = select(-1., 1., bone == 1u); let pv = vec3f(sx * .16, 1.36, 0.); let b = w * (-.75 * a * sx + .03 * sin(T * 1.1 + f0)); p = pv + rotX(p - pv, b); n = rotX(n, b); }
    if (bone == 3u || bone == 4u) { let sx = select(-1., 1., bone == 3u); let pv = vec3f(0., .92, 0.); p = pv + rotX(p - pv, a * sx); p.y += .07 * max(0., -cos(ph) * sx) * g; }
    if (bone == 5u) { p.z -= w * (.3 * a * 2. * side) + w * w * .05 * g; p.x += w * .012 * sin(T * 2. + f0 + p.y * 5.); }
    p.y += .022 * abs(cos(ph)) * g; p.x += .02 * sin(ph) * g * p.y; if (bone != 3u && bone != 4u) { p.y += .004 * sin(T * 1.5 + f0) * ss(.9, 1.3, p.y); }
  } else if (kind == 4u) {
    if (bone == 1u) { let pv = vec3f(.28, 1.46, -.12); let a = w * (.3 * sin(T * 6.) - .1); p = pv + rotZ(p - pv, a); n = rotZ(n, a); }
    if (p.y > 1.) { p.y += .012 * sin(T * 6.); }
  } else {
    if (bone == 1u || bone == 2u) { let sx = select(-1., 1., bone == 2u); let pv = vec3f(sx * .125, .71, 0.); let a = -w * (.06 + .05 * sin(T * 1.3 + f0 + sx) + select(0., 1., bone == 2u) * tint.b * .75); p = pv + rotX(p - pv, a); n = rotX(n, a); }
    let sw = .035 * sin(T * .9 + f0) + .16 * tint.b; p = vec3f(0., .4, 0.) + rotX(p - vec3f(0., .4, 0.), sw * ss(.38, .6, p.y)); if (g > 0.) { p.y += .05 * g * abs(sin(T * 7. + f0)) * ss(.4, .7, p.y); }
  }
  return KP(p, n);
}
fn transform(v: VI) -> VO {
  let e = vis[v.ii]; let it = inst[e & 0xffffffu];
  let mat = u32(v.ext.x * 255. + .5);
  let s = vec3f(it.p.w, it.p.w * it.sy, it.p.w);
  var vp = v.pos; var vn = v.nrm.xyz;
  if (mat == 18u) { let k = kidPose(vp, vn, v.ext, f32(it.tint >> 24u) / 255.); vp = k.p; vn = k.n; }
  if (mat == 19u) { let k = aniPose(vp, vn, v.ext, f32(it.tint >> 24u) / 255.); vp = k.p; vn = k.n; }
  if (mat == 22u) { let k = reinPose(vp, vn, u32(v.ext.z * 255. + .5)); vp = k.p; vn = k.n; }
  if (mat == 23u) { let k = rigPose(vp, vn, v.ext.w, unpack4x8unorm(it.tint)); vp = k.p; vn = k.n; }
  let lp = vp * s;
  var q = it.q; var org = it.p.xyz;
  if (mat == 0u && v.ext.w > .99) {
    // podium crystals hover and turn on their own slow clocks (misc.w = 0 while baking shadows: middle height)
    let ph = org.x * .37 + org.z * .61; let t = view.cam.w * view.misc.w; let h = (t * .11 + ph) * .5;
    org.y += .85 + .5 * sin(t * .8 + ph) * view.misc.w; q = qmul(q, vec4f(0., sin(h), 0., cos(h)));
  }
  var wp = org + qrot(q, lp);
  if (mat == 17u) {
    // the sea's rings follow the camera; each train fades where the rings get too coarse
    wp = vec3f(lp.x + view.lodc.x, 0., lp.z + view.lodc.z);
    wp.y = seaWave(wp.xz, clamp(vec4f(2.) - length(lp.xz) * ${((SEA_GROW - 1) * SEAK).toFixed(4)} * vec4f(.1765, .2857, .4615, .75), vec4f(0.), vec4f(1.))).x;
  }
  if ((mat == 7u || mat == 11u || mat >= 32u) && it.rad < 45.) { wp += sway(wp, lp.y, v.ext.w, mat >= 32u); }
  if (it.tint == 0xfffffffeu) { wp += sway(wp, lp.y, 0., false); } // the lights on a tree move with it
  var n = qrot(q, vn / s);
  // small lights swell with distance, so a string of them never falls between pixels
  if (mat == 20u && v.nrm.w > .7) { wp += n * clamp(distance(wp, view.lodc.xyz) * .0011 - .03, 0., .5) * view.misc.w; }
  if (mat == 8u) {
    // hovering craft loop around the rings; moored ones only bob
    let sd = f32(it.tint >> 24u) / 255.; let r = length(it.p.xz); let t = view.cam.w;
    if (r < 450.) { let a = t * (5. + 5. * sd) / r * (1. + .3 * sin(t * .05 + sd * 20.)) * view.misc.w; let c = cos(a); let sn = sin(a); wp = vec3f(wp.x * c - wp.z * sn, wp.y, wp.x * sn + wp.z * c); n = vec3f(n.x * c - n.z * sn, n.y, n.x * sn + n.z * c); }
    wp.y += sin(t * .7 + sd * 40.) * .22 * view.misc.w;
  }
  var o: VO;
  o.clip = view.vp * vec4f(wp, 1.); o.wp = wp; o.n = n; o.uv = v.ext.yzw; o.ao = v.nrm.w;
  o.tint = unpack4x8unorm(it.tint); o.mi = vec2u(mat, e >> 24u); o.lp = v.pos; o.q = q; o.sc = vec4f(s, it.rad);
  if (mat == 23u) { // colour, style and occlusion unpacked here, so they blend between vertices
    let c = (u32(v.ext.y * 255. + .5) << 8u) | u32(v.ext.z * 255. + .5); let a = u32(v.nrm.w * 127. + .5); let rgb = vec3f(f32(c >> 11u) / 31., f32((c >> 5u) & 63u) / 63., f32(c & 31u) / 31.);
    o.uv = rgb * rgb; o.ao = f32(a & 7u) / 7.; o.q = vec4f(f32(a >> 3u), 0., 0., 0.);
  }
  // Low: LODs swap at mid-fade instead of dissolving; the hidden one collapses to a point here, so no fragment shader
  // needs a discard (phone GPUs only reject hidden fragments early for shaders that never discard)
  if (LV > 1) { if (((e >> 24u) & 127u) < 64u) { o.clip = vec4f(2., 2., 2., 1.); } o.mi.y = 127u; }
  return o;
}
@vertex fn vs(v: VI) -> VO { return transform(v); }
// is this a vine tile (foliage lying on a surface)?
fn onWall(tile: u32) -> bool { return tile == 6u || tile >= 8u; }
// how much of a leaf card counts at uv: crowns fade over the outer quarter, vines all but a thin margin
fn cardRim(uv: vec2f, tile: u32) -> f32 { let q = abs(uv - .5) * 2.; return 1. - ss(select(.72, .95, onWall(tile)), 1., max(q.x, q.y)); }
// card uv in the atlas (4 x 3 tiles with a thin margin)
fn atlasUV(tile: u32, uv: vec2f) -> vec2f { return (vec2f(f32(tile % 4u), f32(tile / 4u)) + uv * .98 + .01) / vec2f(4., 3.); }
`;

// shadow casters (depth only)
const W_SHADOW = W_SCENE_VS + /*wgsl*/`
// foliage casts by coverage: the atlas is read near the mip matching the shadow texel, so the cutout becomes the
// sprig's soft shape and doesn't crawl in the wind
@fragment fn fsLeaf(i: VO) {
  let tile = max(i.mi.x, 32u) - 32u;
  // mip chosen by hand for one trilinear tap (the shared sampler is anisotropic, wasted here)
  let lv = max(log2(max(length(dpdx(i.uv.xy)), length(dpdy(i.uv.xy))) * ${502 * LEAFPX / 512}.) - .7, 0.);
  let a = textureSampleLevel(tLeaf, sLin, atlasUV(tile, i.uv.xy), lv).a * cardRim(i.uv.xy, tile);
  if (i.mi.x >= 32u && a < select(.27, .36, onWall(tile))) { discard; }
  // LOD cross-fade with the G-buffer's dither, fixed to map texels so the filter blends it
  let fb = i.mi.y;
  if ((fb & 127u) != 127u) { let f = f32(fb & 127u) / 127.; let d = fract(dot(floor(i.clip.xy), vec2f(.7548777, .5698403))); if ((fb & 128u) != 0u) { if (d < 1. - f) { discard; } } else if (d >= f) { discard; } }
}
// crystal and glass cast a checkerboard the soft filter turns into a pale shadow
@fragment fn fsCrystal(i: VO) { let p = vec2u(i.clip.xy); if (((p.x + p.y) & 1u) == 0u) { discard; } }
@fragment fn fsGlass(i: VO) { let p = vec2u(i.clip.xy); if ((p.x & 1u) + (p.y & 1u) != 0u) { discard; } }
`;

// materials: fills the G-buffer
const W_GBUF =W_SCENE_VS + /*wgsl*/`
override REFL = false; // the mirror view drops everything below the water
struct GO { @location(0) a: vec4f, @location(1) n: vec4f, @location(2) m: vec4f }
struct Mt { alb: vec3f, rough: f32, metal: f32, inlay: f32, nb: vec3f, trans: f32 }
// triplanar noise: seamless on any wall, detail fades with the mips
fn triW(n: vec3f) -> vec3f { var w = pow(abs(n), vec3f(6.)); return w / (w.x + w.y + w.z); }
fn tri(t: texture_2d<f32>, p: vec3f, dx: vec3f, dy: vec3f, w: vec3f, s: f32) -> vec4f {
  var c = vec4f(0.);
  if (w.x > .02) { c += w.x * textureSampleGrad(t, sRep, p.zy * s, dx.zy * s, dy.zy * s); }
  if (w.y > .02) { c += w.y * textureSampleGrad(t, sRep, p.xz * s, dx.xz * s, dy.xz * s); }
  if (w.z > .02) { c += w.z * textureSampleGrad(t, sRep, p.xy * s, dx.xy * s, dy.xy * s); }
  return c;
}
// bump from the slope texture (rg or ba) as a world-space tilt
fn triN(p: vec3f, dx: vec3f, dy: vec3f, w: vec3f, s: f32, rock: bool) -> vec3f {
  var o = vec3f(0.);
  if (w.x > .02) { let c = textureSampleGrad(tNoiseN, sRep, p.zy * s, dx.zy * s, dy.zy * s); let g = select(c.rg, c.ba, rock) - .5; o += w.x * vec3f(0., g.y, g.x); }
  if (w.y > .02) { let c = textureSampleGrad(tNoiseN, sRep, p.xz * s, dx.xz * s, dy.xz * s); let g = select(c.rg, c.ba, rock) - .5; o += w.y * vec3f(g.x, 0., g.y); }
  if (w.z > .02) { let c = textureSampleGrad(tNoiseN, sRep, p.xy * s, dx.xy * s, dy.xy * s); let g = select(c.rg, c.ba, rock) - .5; o += w.z * vec3f(g.x, g.y, 0.); }
  return o;
}
// coverage of a line (half width hw, distance d) for a pixel fw wide: thin lines fade instead of aliasing
fn line(d: f32, hw: f32, fw: f32) -> f32 { return sat((min(d + fw * .5, hw) - max(d - fw * .5, -hw)) / fw); }
const MARB = vec3f(.82, .79, .735);
var<private> gVein: f32; // how veined the last marble() sample was
fn marble(p: vec3f, dx: vec3f, dy: vec3f, w: vec3f, off: vec3f) -> vec4f { // rgb colour factor, a grain
  let A = tri(tNoiseA, p + off, dx, dy, w, .21); let B = tri(tNoiseA, p, dx, dy, w, 1.9); let C = tri(tNoiseA, p + off.zxy, dx, dy, w, .047);
  let v = A.b * .85 + .15 * ss(.5, .75, B.b); gVein = v;
  var c = vec3f(1. - .07 * (C.r - .5) - .05 * (A.r - .5) - .03 * (B.a - .5));
  c = mix(c, vec3f(.62, .65, .7), v * .4);
  c *= mix(vec3f(1.), vec3f(1.03, 1., .95), ss(.4, .65, C.r)); // warm and cool drifts
  return vec4f(c, B.a);
}
// polished paving, 2 m modules: rings and radials near the centre, a grid further out; gold inlay lines
fn pave(p: vec3f, dx: vec3f, dy: vec3f, fw: f32, n: vec3f) -> Mt {
  let r = length(p.xz); let th = atan2(p.z, p.x);
  var jd: f32; var cell: vec2f;
  if (r < 432.) {
    let ri = floor(r / 2.); let nt = max(6., round(PI * (2. * ri + 1.))); let a = th / (2. * PI) * nt + .5 * (ri % 2.);
    jd = min(min(fract(r / 2.), 1. - fract(r / 2.)) * 2., min(fract(a), 1. - fract(a)) * 2. * PI * r / nt); cell = vec2f(ri, floor(a));
  } else { let g = p.xz / 2.; let f = min(fract(g), 1. - fract(g)) * 2.; jd = min(f.x, f.y); cell = floor(g); }
  let hs = h22(cell + 3.);
  let w = triW(n); let m = marble(p, dx, dy, w, vec3f(hs.x, 0., hs.y) * 40.);
  var o: Mt; o.alb = vec3f(.79, .76, .705) * m.rgb * (.93 + .14 * hs.x); o.rough = .13 + .12 * m.a + .08 * hs.y; o.metal = 0.; o.trans = 0.;
  o.nb = triN(p, dx, dy, w, 2.3, false) * .035;
  o.alb = mix(o.alb, o.alb * vec3f(.56, .6, .68), gVein * .55); // polished slabs show grey veins clearly
  let j = line(jd, .005, fw); o.alb *= 1. - .5 * j; o.rough = mix(o.rough, .7, j);
  // inlay: 12 radials and rings on the podium, lines along the six spokes
  let a12 = (fract(th / (PI / 6.) + .5) - .5) * (PI / 6.); let a6 = (fract((th - PI * .5) / (PI / 3.) + .5) - .5) * (PI / 3.);
  let lat = abs(r * sin(a6)); var il = 0.;
  if (r < 58.5 && r > 40.5) { il = max(il, line(abs(r * sin(a12)), .07, fw)); il = max(il, line(min(min(abs(r - 43.), abs(r - 50.5)), abs(r - 56.5)), .09, fw)); }
  if (r > 58.5 && r < 86.) { il = max(il, line(min(abs(r - 64.2), abs(r - 77.7)), .08, fw)); }
  if (r > 60. && lat < 6.9 && cos(a6) > 0.) { il = max(il, line(min(abs(lat - 2.4), abs(lat - 5.6)), .055, fw)); if (abs(th - PI * .5) < .5) { il = max(il, line(lat, .09, fw)); } }
  o.inlay = il; o.alb = mix(o.alb, vec3f(.95, .68, .25), il); o.metal = il * .45; o.rough = mix(o.rough, .34, il);
  return o;
}
// city ground: paving where the map says, else lawn, beds and flagstone paths
fn ground(p: vec3f, dx: vec3f, dy: vec3f, fw: f32, n: vec3f) -> Mt {
  let muv = p.xz / 2048. + .5; let mp = textureSampleGrad(tMap, sLin, muv, dx.xz / 2048., dy.xz / 2048.);
  let w = vec3f(0., 1., 0.);
  let A = tri(tNoiseA, p, dx, dy, w, .45); let B = tri(tNoiseA, p, dx, dy, w, 2.7);
  let edge = (A.r - .5) * .5 + (B.a - .5) * .25;
  if (mp.r + edge * .3 > .5) { return pave(p, dx, dy, fw, n); }
  var o: Mt; o.metal = 0.; o.inlay = 0.; o.trans = 0.;
  let C = tri(tNoiseA, p, dx, dy, w, .06);
  o.alb = mix(vec3f(.07, .115, .035), vec3f(.15, .18, .06), ss(.3, .7, C.r + (A.g - .3) * .4)) * (.7 + .6 * B.a) * (.85 + .3 * A.a); o.rough = .85;
  o.nb = triN(p, dx, dy, w, 1.4, true) * .5;
  // planting beds: dark soil
  let bed = ss(.42, .58, mp.g + edge); o.alb = mix(o.alb, mix(vec3f(.15, .11, .075), vec3f(.07, .11, .04), ss(.4, .6, A.r)) * (.6 + .8 * B.a), bed);
  // paths: pale flagstones, grass in the gaps
  let path = ss(.3, .7, mp.b + edge * 1.1);
  if (path > 0.) {
    let cl = tri(tNoiseA, p, dx, dy, w, .9).g; let st = ss(.035, .09, cl) ; let m = marble(p, dx, dy, w, vec3f(0.));
    let stone = vec3f(.7, .66, .58) * m.rgb * (.85 + .3 * A.r);
    o.alb = mix(o.alb, mix(o.alb * .8, stone, st), path); o.rough = mix(o.rough, mix(.9, .5, st), path); o.nb = mix(o.nb, o.nb * .3, path * st);
  }
  return o;
}
// land beyond the canals: pasture, fields, tracks, limestone, forest floor, river banks, beaches, sea bed.
// tv (meshTerrain): steepness, river proximity, hollow or crest.
fn terrain(p: vec3f, dx: vec3f, dy: vec3f, fw: f32, n: vec3f, tv: vec3f) -> Mt {
  var o: Mt; o.metal = 0.; o.inlay = 0.; o.trans = 0.;
  let w = triW(n); let r = length(p.xz); let th = atan2(p.z, p.x); let h = p.y; let up = vec3f(0., 1., 0.);
  // noise at five scales: R 80 m, L 20 m, M 5 m, A 1 m, B grain
  let R = tri(tNoiseA, p, dx, dy, up, .0031); let L = tri(tNoiseA, p, dx, dy, up, .011); let M = tri(tNoiseA, p, dx, dy, up, .047);
  let A = tri(tNoiseA, p, dx, dy, w, .19); let B = tri(tNoiseA, p, dx, dy, w, 1.6);
  let az = atan2(p.x, -p.z) * 57.2958; let north = ss(-52., -30., az) * (1. - ss(62., 88., az));
  let steep = tv.x * .64; let wet = tv.y; let hollow = tv.z * 2. - 1.;
  // limestone: pale, bedded (broad layers far, finer close), cracked, water-stained, ochre in places
  let st = mix(.5, sin(h * .23 + A.r * 5. + L.r * 14.) * .5 + .5, sat(1. - fw / 2.5) * .7);
  let beds = sin(h * .085 + L.r * 7. + L.g * 3.) * .5 + .5; let bed2 = ss(.35, .65, sin(h * .31 + L.r * 11. + A.r * 2.) * .5 + .5);
  let sq3 = vec3f(1., .13, 1.); let stain = tri(tNoiseA, p * sq3, dx * sq3, dy * sq3, w, .21).r;
  var rock = vec3f(.6, .585, .55) * (.72 + .08 * st + .16 * beds + .06 * bed2 + .2 * (A.b - .3)) * (.85 + .3 * B.a);
  rock = mix(rock, vec3f(.3, .27, .23), .32 * ss(.5, .72, stain + (M.r - .5) * .3) * ss(.25, .45, 1. - n.y) * ss(.35, .6, L.r + R.g * .4));
  rock = mix(rock, vec3f(.5, .4, .29), .14 * ss(.5, .8, L.g + R.r * .5));
  rock *= 1. - .35 * ss(.5, .8, A.b) * sat(1. - fw / 1.5);
  // finer bedding: ledges ~1 m apart with shade lines (and their tilt, below)
  let ledge = h * .9 + L.r * 9. + A.r * 1.2; let lk = sat(1. - fw / 2.5); rock *= 1. - .12 * ss(.55, .95, sin(ledge) * .5 + .5) * lk;
  // relief from three sizes of fractured rock (up to 14 m) and the ledges: a face's crags
  let rn = triN(p, dx, dy, w, .07, true) * 1.7 + triN(p, dx, dy, w, .33, true) * 1.6 + triN(p, dx, dy, w, 2.1, true) * .5 + vec3f(0., cos(ledge) * .4 * lk, 0.);
  // grass: lush in hollows and by the river, dry gold on crests, tussock patches, worn earth, flowers up close
  let dry = sat(.5 + (R.r - .5) * 1.8 + (L.r - .5) * .9 + (M.r - .5) * .35 - hollow * .5 - wet * .7);
  var grass = mix(vec3f(.055, .115, .03), vec3f(.21, .2, .075), dry);
  grass = mix(grass, vec3f(.04, .085, .028), ss(.38, .8, M.r + (L.g - .35) * .6 + (A.r - .5) * .4) * .4);
  grass *= (.7 + .6 * A.a) * (.72 + .56 * B.a);
  grass = mix(grass, vec3f(.21, .16, .105) * (.7 + .6 * B.a), ss(.66, .82, M.b + (A.r - .5) * .35) * (.2 + .5 * dry));
  grass = mix(grass, mix(vec3f(.72, .7, .62), vec3f(.75, .58, .12), step(.5, B.r)), ss(.15, .08, A.g) * ss(.5, .68, M.r + (L.g - .3) * .5) * sat(1. - fw / .05));
  grass = mix(grass, vec3f(.26, .25, .13), ss(240., 520., h + L.r * 200.) * .7);
  // farmland from the load-time maps (world.js): tMap r track, g wide rows, b verge, a tilled; tLand rgb crop colour,
  // a earth between rows. Rows follow the rings; far away they average out.
  let muv = p.xz / 2048. + .5; var mp = vec4f(0.); var crop = vec4f(.3, .4, .2, 0.);
  if (max(abs(muv.x - .5), abs(muv.y - .5)) < .5) { mp = textureSampleGrad(tMap, sLin, muv, dx.xz / 2048., dy.xz / 2048.); crop = textureSampleGrad(tLand, sLin, muv, dx.xz / 2048., dy.xz / 2048.); }
  let field = ss(.35, .6, mp.a + (A.r - .5) * .25) * (1. - ss(.1, .2, steep));
  let wob = L.r * 2.5 + (A.r - .5) * .35;
  let row = mix(mix(.5, ss(.3, .7, sin(r * 4.488 + wob) * .5 + .5 + (B.r - .5) * .5), sat(1. - fw / .45)), mix(.5, ss(.3, .7, sin(r * 2.244 + wob) * .5 + .5 + (B.r - .5) * .4), sat(1. - fw / .9)), mp.g);
  let earth = vec3f(.24, .175, .115) * (.72 + .56 * B.a) * (.85 + .3 * A.a);
  let plant = crop.rgb * crop.rgb * (.74 + .52 * A.a) * (.8 + .4 * B.a) * (.9 + .2 * M.r);
  o.alb = mix(grass, mix(plant, earth, crop.a * (1. - row)), field); o.rough = .88; o.nb = triN(p, dx, dy, w, 1.4, true) * .5;
  // verge: rank darker grass; track: pale trodden earth
  o.alb = mix(o.alb, grass * vec3f(.66, .78, .62), mp.b * .8);
  let track = ss(.35, .6, mp.r + (A.r - .5) * .4 + (M.r - .5) * .2);
  o.alb = mix(o.alb, mix(vec3f(.43, .37, .28), vec3f(.52, .49, .43), ss(.2, .1, B.g)) * (.72 + .5 * B.a) * (.85 + .3 * A.a), track * .9);
  // forest floor under the mountain woods
  let wood = north * ss(25., 60., h) * (1. - ss(260., 430., h + L.r * 160.)) * ss(.3, .5, L.r + A.r * .3);
  o.alb = mix(o.alb, vec3f(.035, .07, .028) * (.6 + .8 * B.a), wood * .9);
  // gravel and pebbles by and in the river
  o.alb = mix(o.alb, mix(vec3f(.5, .47, .4), vec3f(.3, .28, .25), ss(.34, .14, A.g)) * (.7 + .5 * B.a), ss(.6, .82, wet + (A.r - .5) * .35 + (M.r - .5) * .25));
  // rock where steep or above the grass line, with an edge ragged at every scale (a soft gradient reads as haze)
  let mtn = ss(60., 200., h); let edge = mix(.2, .3, mtn);
  let rq = steep + (A.r - .5) * .15 + (M.r - .5) * .2 + (L.r - .5) * .22 * mtn + (B.a - .5) * .05 - hollow * .04;
  let rk = max(ss(edge - .02, edge + .02, rq), ss(360., 600., h + L.r * 220.) * .8);
  // scree on nearly-steep slopes
  let scree = ss(edge - .09, edge - .03, rq) * (1. - rk) * ss(.4, .2, A.g) * mtn;
  o.alb = mix(o.alb, vec3f(.5, .47, .41) * (.7 + .5 * B.a), scree * .8);
  o.alb = mix(o.alb, rock, rk); o.rough = mix(o.rough, .8, rk); o.nb = mix(o.nb, rn, rk);
  // roads: the spokes continue as pale stone ways
  let a6 = (fract((th - PI * .5) / (PI / 3.) + .5) - .5) * (PI / 3.); let lat = abs(r * sin(a6));
  let road = (1. - ss(4.6, 5.4, lat + (B.a - .5) * .6)) * ss(-3., 1., h) * (1. - ss(760., 900., r)) * step(0., cos(a6));
  if (road > 0.) { let m = marble(p, dx, dy, w, vec3f(0.)); let g = p.xz / 1.6; let f = min(fract(g), 1. - fract(g)) * 1.6; o.alb = mix(o.alb, vec3f(.72, .69, .62) * m.rgb * (1. - .4 * line(min(f.x, f.y), .012, fw)), road); o.rough = mix(o.rough, .5, road); o.nb *= 1. - road * .8; }
  // the desert in the east: rippled sand, stones, the caravan's trodden way
  let des = desertAt(p.xz + (vec2f(L.r, M.r) - .5) * 26.);
  if (des > 0.) {
    let wv = dot(p.xz, vec2f(.83, .55)) + (M.r - .5) * 9. + (A.r - .5) * 1.6; let rk2 = sat(1. - fw / .12);
    var sd = mix(vec3f(.62, .4, .2), vec3f(.78, .56, .32), ss(.3, .7, L.r * .6 + M.r * .4)) * (.86 + .24 * B.a) * (1. - .12 * hollow); sd *= 1. - .13 * rk2 * ss(.2, 1., sin(wv * 13.) * .5 + .5);
    sd = mix(sd, vec3f(.36, .25, .16) * (.7 + .6 * B.a), ss(.72, .8, A.g + (M.g - .3) * .5) * .5);
    let dw = ss(.35, .75, des + (M.r - .5) * .3 + (A.r - .5) * .12); o.alb = mix(o.alb, sd, dw); o.rough = mix(o.rough, .93, dw);
    o.nb = mix(o.nb, vec3f(.83, 0., .55) * cos(wv * 13.) * .22 * rk2 + triN(p, dx, dy, w, 2.6, false) * .12, dw);
  }
  // shore: wet rock and sand, then the sea bed with weed
  let sand = vec3f(.6, .56, .46) * (.8 + .4 * B.a);
  let shore = 1. - ss(.3, 2.2, h + (A.r - .5) * 1.5);
  o.alb = mix(o.alb, mix(sand, rock * .8, ss(.4, .62, A.g + L.r * .6 + rk)), shore * (1. - wet));
  if (h < .3) { let dk = ss(.3, -.4, h); o.alb *= mix(1., .62, dk); o.rough = mix(o.rough, .3, dk * ss(-.5, .3, h)); o.alb = mix(o.alb, vec3f(.05, .09, .05), ss(.5, .75, L.g * .5 + A.r) * ss(-.5, -3., h) * .8); }
  return o;
}
// bambini: skin, hair, bright clothes, trousers (linear albedo)
const KSKIN = array<vec3f, 4>(vec3f(.86, .6, .46), vec3f(.7, .44, .3), vec3f(.42, .23, .13), vec3f(.22, .11, .06));
const KHAIR = array<vec3f, 5>(vec3f(.05, .035, .025), vec3f(.16, .08, .035), vec3f(.55, .38, .16), vec3f(.32, .11, .04), vec3f(.025, .02, .018));
const KCLOTH = array<vec3f, 8>(vec3f(.75, .05, .04), vec3f(.85, .62, .04), vec3f(.1, .35, .78), vec3f(.12, .5, .1), vec3f(.85, .25, .45), vec3f(.9, .3, .03), vec3f(.35, .12, .65), vec3f(.8, .8, .76));
// sleigh and reindeer palette (square roots): coat, white, black, antler, red, gold, red nose, green, skin, blue, violet, orange, lantern
const REINC = array<vec3f, 13>(vec3f(.6, .4, .26), vec3f(.96, .95, .93), vec3f(.13, .11, .12), vec3f(.8, .68, .5), vec3f(.8, .1, .13), vec3f(.93, .7, .25), vec3f(1., .16, .1), vec3f(.13, .45, .24), vec3f(.92, .7, .57), vec3f(.2, .42, .85), vec3f(.55, .28, .8), vec3f(.95, .5, .15), vec3f(1., .78, .42));
const SNOWC = vec3f(.84, .885, .96);
const HORSE = array<vec3f, 4>(vec3f(.3, .14, .05), vec3f(.07, .045, .03), vec3f(.75, .72, .66), vec3f(.45, .2, .07));
const KPANTS = array<vec3f, 4>(vec3f(.06, .12, .28), vec3f(.025, .04, .1), vec3f(.4, .33, .2), vec3f(.15, .15, .17));
// winter: poinsettia and holly reds, frosted white, ice blue in place of the summer colours
const FLOWERS = array<vec3f, 8>(vec3f(.55, .025, .03), vec3f(.78, .8, .84), vec3f(.62, .72, .86), vec3f(.72, .8, .9), vec3f(.8, .8, .78), vec3f(.6, .03, .05), vec3f(.68, .74, .86), vec3f(.5, .03, .04));
@fragment fn fs(i: VO) -> GO {
  // all derivatives first, while control flow is uniform
  let p = i.wp; let dx = dpdx(p); let dy = dpdy(p); let fw = max(length(dx), length(dy));
  var N = normalize(i.n); let mat = i.mi.x; let w = triW(N);
  let dnx = dpdx(N); let dny = dpdy(N);
  let tile = max(mat, 32u) - 32u; let luv = atlasUV(tile, i.uv.xy);
  // lux, luy: card uv per pixel in quarter tiles; lg converts to the atlas (three tiles high); lq keeps the cutout
  // distance rule tuned for a 2:1 atlas
  let uvx = dpdx(i.uv.xy); let uvy = dpdy(i.uv.xy);
  let lux = uvx * .245; let luy = uvy * .245; let lq = vec2f(1., 2.); let lg = vec2f(1., 4. / 3.);
  let px = i.clip.xy; let fb = i.mi.y; let nz = ign(px + view.jit.z * 5.588);
  if ((fb & 127u) != 127u) { let f = f32(fb & 127u) / 127.; if ((fb & 128u) != 0u) { if (nz < 1. - f) { discard; } } else if (nz >= f) { discard; } }
  if (REFL && i.wp.y < view.jit.w) { discard; }
  var o: Mt; o.metal = 0.; o.inlay = 0.; o.trans = 0.; o.nb = vec3f(0.); o.rough = .5; o.alb = vec3f(.8);
  var ao = i.ao; var glass = 0.; var shade = 1.;
  if (mat >= 32u) {
    // leaves: crisp atlas cutout (TAA smooths the edges), threshold dropping with distance so far crowns keep density.
    // Nothing may depend on view angle: edge-on fades made whole sprays vanish.
    let c = textureSampleGrad(tLeaf, sLin, luv, lux * lg, luy * lg);
    let v = i.uv.z; let tn = i.tint.rgb * i.tint.rgb; var petal: vec3f; shade = .5 + .6 * c.r;
    if (onWall(tile)) {
      // vine; the distance rule takes the finer screen direction (a slanted card is not a far one)
      let lod = max(0., .5 * log2(min(dot(lux * lq, lux * lq), dot(luy * lq, luy * lq)) * 4194304.));
      if (c.a * cardRim(i.uv.xy, tile) < .5 - .05 * min(lod, 4.)) { discard; }
      // tone and tilt per leaf (atlas b), not per card, or dense cards show as flat plates
      o.alb = tn * (.4 + .9 * c.r) * mix(vec3f(1.16, 1.05, .78), vec3f(.8, .94, 1.03), c.b) * (.92 + .16 * fract(v * 7.31));
      petal = FLOWERS[u32(i.tint.a * 255. + .5) & 7u] * (.75 + .6 * c.r) * (.82 + .36 * c.b); o.rough = .42;
      // the plant's normal gives volume; each leaf tips out of the card plane its own way, so sun and sheen pick out leaves
      let gl = cross(dx, dy); var gn = gl * inverseSqrt(max(dot(gl, gl), 1e-24)); if (dot(gn, N) < 0.) { gn = -gn; }
      let t1 = normalize(cross(gn, vec3f(.31, .9, .29)) + vec3f(1e-4, 0., 0.)); let t2 = cross(gn, t1); let la = c.b * 25.;
      o.nb = -(.2 * gn + .34 * (t1 * cos(la) + t2 * sin(la)));
    } else {
      // crown: one tone per card, shaded with the crown's normal
      let lod = max(0., .5 * log2(max(dot(lux * lq, lux * lq), dot(luy * lq, luy * lq)) * 4194304.));
      if (c.a * cardRim(i.uv.xy, tile) < .5 - .05 * min(lod, 4.) - ${LEAFT}) { discard; }
      o.alb = tn * (.55 + .75 * c.r) * mix(vec3f(1.12, 1.03, .85), vec3f(.85, .97, 1.02), v);
      petal = FLOWERS[u32(i.tint.a * 255. + .5) & 7u] * (.75 + .6 * c.r) * (.85 + .3 * v); o.rough = .5;
    }
    if (c.g > .5) { o.alb = petal; o.trans = .4; } else { o.trans = .75; }
  } else if (mat == 0u || mat == 4u || mat == 9u) {
    // marble: honed walls in courses, smooth trim, quay walls with a waterline
    let m = marble(p, dx, dy, w, vec3f(0.));
    o.alb = MARB * m.rgb; o.rough = select(.47, .3, mat == 9u) + .12 * (m.a - .5); o.nb = triN(p, dx, dy, w, 2.3, false) * .06;
    if (mat != 9u) {
      let wall = 1. - abs(N.y); let cy = p.y / .62; let j = line(min(fract(cy), 1. - fract(cy)) * .62, .004, fw) * wall;
      let ax = select(p.x, p.z, w.x > w.z) / 1.3 + h11(floor(cy)) * 7.; let vj = line(min(fract(ax), 1. - fract(ax)) * 1.3, .004, fw) * wall * ss(.6, .9, max(w.x, w.z));
      o.alb *= (1. - .32 * max(j, vj)) * (.975 + .05 * h21(vec2f(floor(cy), floor(ax))));
    }
    if (mat == 4u) {
      let d = p.y - select(${WATER}, 0., i.uv.x > .5); let B = tri(tNoiseA, p, dx, dy, w, .8);
      let wet = 1. - ss(.02, .3 + .25 * B.r, d);
      let moss = ss(.5, .0, d - B.r * .5) * ss(.35, .6, B.r * .7 + B.a * .4 + .12 * ss(.3, -.3, d));
      o.alb = mix(o.alb, o.alb * vec3f(.5, .56, .5), wet); o.rough = mix(o.rough, .2, wet);
      o.alb = mix(o.alb, vec3f(.07, .1, .03) * (.6 + .8 * B.a), moss * .85); o.rough = mix(o.rough, .7, moss);
      o.alb = mix(o.alb, vec3f(.2, .25, .19), ss(-.2, -2.5, d) * .6);
    }
  } else if (mat == 1u || mat == 14u) {
    o = pave(p, dx, dy, fw, N);
    if (mat == 14u) {
      o.inlay = 0.;
      // a flight drawn as a ramp (uv.y): a faint line per step, fading below a pixel
      if (i.uv.y > .5) { let sy = p.y / .18; o.alb *= 1. - .3 * line(min(fract(sy), 1. - fract(sy)) * .18, .014, fw * .6); o.rough = max(o.rough, .34); }
    }
  }
  else if (mat == 13u) { o = ground(p, dx, dy, fw, N); }
  else if (mat == 10u) { o = terrain(p, dx, dy, fw, N, i.uv); }
  else if (mat == 2u) {
    let A = tri(tNoiseA, p, dx, dy, w, .33); let B = tri(tNoiseA, p, dx, dy, w, 3.1);
    o.alb = mix(vec3f(.79, .76, .7), i.tint.rgb, .55) * (1. - .08 * (A.r - .5) - .05 * (B.a - .5)); o.rough = .78; o.nb = triN(p, dx, dy, w, 3.3, false) * .2;
  } else if (mat == 3u) { o.alb = vec3f(.86, .6, .22); o.metal = 1.; o.rough = .33; o.inlay = .14; } // gold answers the pulse a little
  else if (mat == 5u) {
    let g = p.xz / 1.5; let f = min(fract(g), 1. - fract(g)) * 1.5; let A = tri(tNoiseA, p, dx, dy, w, .31); let B = tri(tNoiseA, p, dx, dy, w, 1.7);
    // canal floor slabs barely differ, or their grid shows through the water
    o.alb = mix(vec3f(.66, .64, .57), vec3f(.74, .7, .58), A.r) * (.82 + .3 * B.a) * (1. - .16 * line(min(f.x, f.y), .015, fw)) * (.98 + .04 * h21(floor(g))); o.rough = .6; o.nb = triN(p, dx, dy, w, 1.1, true) * .35;
  } else if (mat == 6u) {
    // window glass: the dim warm room behind; the lighting pass adds the Fresnel reflection (last G-buffer channel = glass)
    glass = 1.; o.rough = .05; o.alb = vec3f(.034, .031, .028);
    if (i.uv.z > .002) {
      // a wall window's pane has its own uv (0-1) and random (uv.z); the room is a box behind it, ray-traced in the
      // pane's frame, so it shifts with the camera
      let u = i.uv.xy; let T = normalize(cross(vec3f(0., 1., 0.), N) + vec3f(1e-5, 0., 0.));
      let sg = sign(dot(dx, T) * uvx.x + dot(dy, T) * uvy.x + 1e-12); // which way u runs along the wall
      let E = normalize(p - view.cam.xyz); let ez = max(-dot(E, N), .2);
      let sl = vec2f(dot(E, T) * sg * 1.4, E.y * 1.1) / ez; // ray drift across the room, in pane sizes (the room is deeper than wide)
      var t = 1.; var side = 0; // 0 back wall, 1 side wall, 2 floor or ceiling
      if (abs(sl.x) > 1e-4) { let ts = (select(-.6, 1.6, sl.x > 0.) - u.x) / sl.x; if (ts < t) { t = ts; side = 1; } }
      if (abs(sl.y) > 1e-4) { let tf = (select(-.45, 1.25, sl.y > 0.) - u.y) / sl.y; if (tf < t) { t = tf; side = 2; } }
      let q = u + sl * t; let r = h21(vec2f(floor(i.uv.z * 255. + .5), dot(i.q, vec4f(13.1, 71.7, 31.3, 47.9)))); // rounded: interpolation leaves the number slightly off
      // warm grey walls, darker up and in the corners; a paler floor
      var room = vec3f(.17, .15, .125) * (.55 + .45 * sat(1. - q.y)) * mix(.8, 1.15, r);
      if (side == 1) { room *= .7; } else if (side == 2) { room = select(vec3f(.065, .06, .054), vec3f(.27, .22, .16) * (1.3 - t), sl.y < 0.); }
      else {
        // back wall: a doorway or a picture, by the window's number
        let dq = abs(q - vec2f(.2 + .6 * fract(r * 5.3), .1)); if (r < .45 && dq.x < .16 && dq.y < .62) { room *= .35; }
        let pq = abs(q - vec2f(.25 + .5 * fract(r * 9.1), .62)); if (r > .6 && pq.x < .17 && pq.y < .13) { room = vec3f(.2, .16, .1) * (.6 + .8 * fract(r * 31.)); }
      }
      o.alb = room * (1. - .45 * t);
      // some windows have a half-drawn curtain (folds fade before aliasing)
      let fu = max(abs(uvx.x), abs(uvy.x));
      if (r > .42) {
        let cu = select(u.x, 1. - u.x, fract(r * 3.7) > .5); let cw = (.2 + .22 * fract(r * 13.3)) * (1. + .05 * sin(u.y * 7. + r * 20.) * u.y);
        let fold = .5 + .5 * sin(cu / cw * 16. + r * 40.);
        let cur = vec3f(.5, .46, .4) * mix(vec3f(1.), vec3f(.85, .92, 1.05), fract(r * 23.)) * mix(.8, .62 + .36 * fold, sat(1. - fu / (cw * .12)));
        o.alb = mix(o.alb, cur, 1. - ss(cw - fu, cw + fu, cu));
      }
      if (fract(r * 17.3) > .68) { o.alb *= .06; } // nobody home: about one window in three is dark
    }
  } else if (mat == 7u) {
    let s = vec3f(1., .22, 1.); let A = tri(tNoiseA, i.lp * s, dx * s, dy * s, w, 1.3); let B = tri(tNoiseA, p, dx, dy, w, 4.);
    o.alb = mix(vec3f(.13, .1, .075), vec3f(.3, .27, .22), A.r * A.r * 1.6) * (.6 + .7 * B.a) * (.5 + .5 * i.tint.g); o.rough = .9; o.nb = triN(i.lp * s, dx * s, dy * s, w, 2.2, true) * 1.4;
  } else if (mat == 8u) { o.alb = vec3f(.84, .86, .88); o.metal = 1.; o.rough = .2; }
  else if (mat == 18u) {
    // bambini: colours picked per child (group seed in tint.a, child in uv.z); slot in uv.x
    let slot = u32(i.uv.x * 255. + .5) / 20u; let kid = floor(i.uv.z * 255. + .5); let r = h21(vec2f(kid * 3.7 + 1., floor(i.tint.a * 255. + .5) + 11.));
    let pick = u32(r * 1024.); let A = tri(tNoiseA, p, dx, dy, w, 6.);
    if (slot == 0u) { o.alb = KSKIN[pick & 3u]; o.rough = .55; }
    else if (slot == 1u) { o.alb = KHAIR[(pick >> 2u) % 5u] * (.85 + .3 * A.r); o.rough = .45; }
    else if (slot == 2u) { o.alb = KCLOTH[(pick >> 5u) & 7u] * (.9 + .15 * A.r); o.rough = .85; }
    else if (slot == 3u) { o.alb = KPANTS[(pick >> 8u) & 3u] * (.9 + .15 * A.r); o.rough = .8; }
    else if (slot == 5u) { o.alb = KCLOTH[((pick >> 5u) + 3u) & 7u] * (.9 + .15 * A.r); o.rough = .8; }
    else if (slot == 6u) { o.alb = KCLOTH[u32(i.tint.a * 255. + .5) % 6u] * 1.1; o.rough = .35; } // the ball
    else if (slot == 7u) { o.alb = vec3f(.85, .2, .3); o.rough = .7; } // the rope
    else if (slot == 8u) { o.alb = KCLOTH[(pick >> 3u) & 7u] * (.85 + .3 * A.r); o.rough = .95; } // hat, scarf, gloves
    else if (slot == 9u) { o.alb = vec3f(.85, .83, .8); o.rough = .1; } // eyes: white, then iris and pupil
    else if (slot == 10u) { o.alb = vec3f(.03, .018, .012); o.rough = .07; }
    else if (slot == 11u) { o.alb = mix(KSKIN[pick & 3u], vec3f(.62, .12, .1), .5); o.rough = .5; } // cheeks, lips
    else { o.alb = mix(vec3f(.2, .09, .04), vec3f(.06, .05, .05), f32((pick >> 6u) & 1u)); o.rough = .5; }
    let e = 1. - sat(dot(N, normalize(view.cam.xyz - p))); if (slot != 9u && slot != 10u) { o.alb += o.alb * e * e * e * .8; }
  }
  else if (mat == 20u) {
    // lights: colour in uv, strength in the window channel; strings twinkle, lanterns and stars (occlusion below .7) burn steadily
    let ph = dot(i.uv, vec3f(17., 29., 41.)) + floor(dot(i.lp, vec3f(1.7, .9, 1.3))) * 1.9 + i.q.y * 40.;
    o.alb = i.uv * i.uv; o.rough = .7; glass = select(.09 + .13 * ss(-.4, .8, sin(view.cam.w * 2.1 + ph)), .24, i.ao < .7); ao = 1.;
  }
  else if (mat == 21u) { o.alb = i.uv * i.uv; o.rough = .42; }
  else if (mat == 23u) {
    // figures: wool, skin, gold, fur, eyes, brocade, light, leather, linen. Patterns stick to the figure (lp)
    let st = u32(i.q.x + .5); let q = i.lp; let Vw = normalize(view.cam.xyz - p); let fr = 1. - sat(dot(N, Vw)); let rim = fr * fr * fr; let nr = sat(1. - fw / .012);
    let A = tri(tNoiseA, q, dx, dy, w, 1.7); let B = tri(tNoiseA, q, dx, dy, w, 9.); o.alb = i.uv; let L = lum(o.alb);
    if (st == 0u) { o.alb *= .84 + .32 * mix(.5, B.a, nr) * (.8 + .4 * A.r); o.alb += (o.alb * .8 + .02) * rim; o.rough = .92; o.nb = triN(q, dx, dy, w, 12., false) * .5 * nr; }
    else if (st == 1u) { o.alb *= vec3f(1.04, .99, .97) * (.95 + .1 * A.r); o.alb += vec3f(.12, .035, .02) * rim; o.rough = .5; o.trans = .12; ao = mix(ao, 1., .15); }
    else if (st == 2u) { o.metal = .85; o.rough = .26 + .1 * B.r; o.alb = max(o.alb, vec3f(.02)); }
    else if (st == 3u) { let s = mix(.5, tri(tNoiseA, q * vec3f(1., .28, 1.), dx, dy, w, 14.).a, nr); o.alb *= .7 + .6 * s; o.alb += o.alb * rim * .7; o.rough = .8; o.nb = triN(q * vec3f(1., .3, 1.), dx, dy, w, 14., true) * .55 * nr; }
    else if (st == 4u) { o.rough = .07; }
    else if (st == 5u) {
      // brocade: velvet with small gold flowers on a slanted lattice
      let g2 = vec2f(q.x * .8 + q.z * .8, q.y) * 7.5; let c2 = fract(g2 + vec2f(.5 * (floor(g2.y) % 2.), 0.)) - .5; let a = atan2(c2.y, c2.x); let m = (1. - ss(.0, .05 + fw * 6., length(c2) - .17 - .07 * cos(a * 4.))) * sat(1. - fw / .03);
      o.alb *= .8 + .4 * A.r; o.alb += (o.alb + .015) * rim * 1.6; o.alb = mix(o.alb, vec3f(.85, .55, .14), m * .75); o.metal = m * .5; o.rough = mix(.7, .38, m); o.nb = triN(q, dx, dy, w, 7., false) * .22 * nr;
    }
    else if (st == 6u) { glass = .26; o.rough = .7; ao = 1.; }
    else if (st == 7u) { o.alb *= .75 + .5 * A.r; o.rough = .46 + .2 * B.r; o.nb = triN(q, dx, dy, w, 6., false) * .2 * nr; }
    else { o.alb *= .9 + .2 * mix(.5, B.r, nr); o.alb += o.alb * rim * .5; o.rough = .8; o.nb = triN(q, dx, dy, w, 9., false) * .25 * nr; }
    o.alb = min(o.alb, vec3f(.95));
  }
  else if (mat == 22u) { let c = REINC[u32(i.uv.x * 255. + .5) / 20u]; o.alb = c * c; o.rough = .5; let sl = u32(i.uv.x * 255. + .5) / 20u; if (sl == 6u || sl == 12u) { glass = .3; } if (sl == 5u) { o.metal = .6; o.rough = .3; } }
  else if (mat == 19u) {
    // animali: species from uv.z (ext.w); coat per animal; slot in uv.x
    let code = u32(i.uv.z * 255. + .5); let spc = code >> 6u; let slot = u32(i.uv.x * 255. + .5) / 60u;
    let r = h21(vec2f(f32(code & 7u) * 5.3 + 2., floor(i.tint.a * 255. + .5) + 7.)); let pick = u32(r * 1024.); let A = tri(tNoiseA, p, dx, dy, w, 4.);
    var coat = HORSE[pick & 3u]; var dark = vec3f(.03, .025, .02); var light = vec3f(.8, .78, .74);
    if (spc == 1u) { coat = vec3f(.62, .2, .04); light = vec3f(.85, .82, .78); }
    else if (spc == 2u) { coat = vec3f(.26, .14, .07) * (.9 + .2 * r); dark = vec3f(.06, .04, .03); }
    if (slot == 0u) { o.alb = coat * (.95 + .1 * A.r); o.rough = .75; }
    else if (slot == 1u) { o.alb = dark; o.rough = .6; }
    else if (slot == 2u) { o.alb = light; o.rough = .8; }
    else { o.alb = vec3f(.01); o.rough = .15; }
  }
  else if (mat == 11u) { o.alb = i.tint.rgb * i.tint.rgb * .55; o.rough = .9; o.trans = .2; } // cypress core, planter soil
  else if (mat == 12u) {
    let g = p.xz / .9; let f = min(fract(g), 1. - fract(g)) * .9; let m = marble(p, dx, dy, w, vec3f(0.));
    o.alb = vec3f(.76, .72, .64) * m.rgb * (.95 + .1 * h21(floor(g))) * (1. - .4 * line(min(f.x, f.y), .006, fw)); o.rough = .42; o.nb = triN(p, dx, dy, w, 2.3, false) * .05;
  } else if (mat == 15u) {
    let A = tri(tNoiseA, p, dx, dy, w, .5); let B = tri(tNoiseA, p, dx, dy, w, 2.4);
    o.alb = vec3f(.6, .57, .51) * i.tint.rgb * (.7 + .5 * A.r) * (.8 + .4 * B.a); o.rough = .8; o.nb = triN(p, dx, dy, w, .6, true) * 1.5 + triN(p, dx, dy, w, 3., true) * .5;
    let d = p.y; let wet = 1. - ss(.0, .5, d); o.alb = mix(o.alb, o.alb * .5, wet); o.rough = mix(o.rough, .25, wet); o.alb = mix(o.alb, vec3f(.06, .09, .04), ss(.5, .7, A.g + B.a * .4) * ss(.9, -.2, d));
  } else {
    // mountain stream and fall (uv.x across, uv.y bed steepness): white and streaked when falling, glassy with threads
    // when running; ragged edges move with the flow
    let ac = abs(i.uv.x * 2. - 1.); let stp = i.uv.y; let tm = view.cam.w;
    let A = tri(tNoiseA, vec3f(p.x, p.y * .2 + tm * (.35 + .9 * stp), p.z), dx, dy, w, .4); let B = tri(tNoiseA, vec3f(p.x, p.y * .45 + tm * (.8 + 1.6 * stp), p.z), dx, dy, w, 1.5);
    if (ac + (A.r - .5) * .55 + (B.a - .5) * .3 > .84) { discard; }
    let foam = ss(.3, .62, stp * 1.2 + (A.r - .5) * .9 + (B.r - .5) * .4 + ss(.45, .9, ac) * .35);
    o.alb = mix(vec3f(.1, .2, .19), mix(vec3f(.4, .5, .53), vec3f(.88, .9, .92), ss(.3, .72, A.r * .7 + B.a * .6)), foam); o.rough = mix(.1, .6, foam);
  }
  // snow lies on whatever faces up: roofs, walls, lawns, boughs. The avenues are swept (a dusting, drifts at the sides)
  if (mat >= 32u || (mat < 18u && mat != 6u && mat != 5u && mat != 16u && mat != 8u && !(mat == 13u && i.sc.w < 60.))) {
    let s1 = textureSampleGrad(tNoiseA, sRep, p.xz * .11, dx.xz * .11, dy.xz * .11); let s2 = textureSampleGrad(tNoiseA, sRep, p.xz * .9, dx.xz * .9, dy.xz * .9);
    let r = length(p.xz); var sn = 0.;
    if (mat >= 32u) { sn = ss(select(-.4, .0, onWall(tile)), .65, N.y + (i.uv.z - .5) * .45 + (s2.r - .5) * .9) * select(.88, .6, onWall(tile)) * select(1., .16, i.sc.w > 45.); }
    else {
      sn = ss(.42, .72, N.y + (s1.r - .5) * .35 + (s2.a - .5) * .25);
      let mp = textureSampleGrad(tMap, sLin, p.xz / 2048. + .5, dx.xz / 2048., dy.xz / 2048.);
      if ((mat == 13u && mp.r > .5) || mat == 1u || mat == 14u || mat == 12u) {
        let a6 = (fract((atan2(p.z, p.x) - PI * .5) / (PI / 3.) + .5) - .5) * (PI / 3.); let lat = select(20., abs(r * sin(a6)), r > 60.);
        o.rough = max(o.rough, .42); // frosted: no mirror polish in winter
        sn *= mix(.1 + .32 * ss(.5, .62, s1.r + (s2.r - .5) * .35), .97, ss(5.4, 7.6, lat + (s2.r - .5) * 2.4) * ss(100., 126., r) + ss(.52, .6, s1.r + (s2.r - .5) * .3) * .5 * (1. - ss(100., 126., r)));
      }
      // none under water or where waves wash
      sn *= select(ss(.6, 2.4, p.y + (s2.r - .5)), ss(${WATER}, ${WATER + 0.3}, p.y), r < 432.);
    }
    if (r > 440.) { sn *= 1. - ss(.25, .7, desertAt(p.xz) + (s1.r - .5) * .35 + (s2.r - .5) * .15); }
    o.alb = mix(o.alb, SNOWC * (.93 + .1 * s2.r) * shade, sat(sn)); o.rough = mix(o.rough, .62, sn); o.nb = mix(o.nb, triN(p, dx, dy, vec3f(0., 1., 0.), .5, false) * .12, sn * select(1., 0., mat >= 32u)); o.metal *= 1. - sn; o.inlay *= 1. - sn; o.trans *= 1. - .7 * sn;
  }
  N = normalize(N - o.nb);
  // specular AA: in-pixel curvature widens the highlight instead of sparkling
  let kr = min(2. * (dot(dnx, dnx) + dot(dny, dny)) * .25, .18);
  let rough = sqrt(sat(sq(o.rough) + kr));
  var g: GO; g.a = vec4f(sqrt(sat3(o.alb)), o.inlay); g.n = vec4f(N, max(rough, .045)); g.m = vec4f(ao, o.metal, o.trans, glass);
  return g;
}
// depth-only pass for plants (High/Medium), then fs runs with depth "equal", so the material is shaded once per
// pixel, not per card layer. EVERY discard in fs reachable by a plant must be mirrored here exactly (LOD dither, mirror
// clip, leaf cutout), or there are holes.
@fragment fn fsDepth(i: VO) {
  let mat = i.mi.x; let tile = max(mat, 32u) - 32u; let luv = atlasUV(tile, i.uv.xy);
  let uvx = dpdx(i.uv.xy); let uvy = dpdy(i.uv.xy);
  let lux = uvx * .245; let luy = uvy * .245; let lq = vec2f(1., 2.); let lg = vec2f(1., 4. / 3.);
  let px = i.clip.xy; let fb = i.mi.y; let nz = ign(px + view.jit.z * 5.588);
  if ((fb & 127u) != 127u) { let f = f32(fb & 127u) / 127.; if ((fb & 128u) != 0u) { if (nz < 1. - f) { discard; } } else if (nz >= f) { discard; } }
  if (REFL && i.wp.y < view.jit.w) { discard; }
  if (mat >= 32u) {
    let c = textureSampleGrad(tLeaf, sLin, luv, lux * lg, luy * lg);
    if (onWall(tile)) {
      let lod = max(0., .5 * log2(min(dot(lux * lq, lux * lq), dot(luy * lq, luy * lq)) * 4194304.));
      if (c.a * cardRim(i.uv.xy, tile) < .5 - .05 * min(lod, 4.)) { discard; }
    } else {
      let lod = max(0., .5 * log2(max(dot(lux * lq, lux * lq), dot(luy * lq, luy * lq)) * 4194304.));
      if (c.a * cardRim(i.uv.xy, tile) < .5 - .05 * min(lod, 4.) - ${LEAFT}) { discard; }
    }
  }
}
`;
// Low (phones): tile GPUs only skip hidden fragments for shaders without discard. So all discards are stripped (LODs
// hard-switch in the vertex stage, streams lose ragged edges, no mirror), and leaves are drawn twice: depth cut out by
// fsPre, then colour where the depth is theirs by fsLeafLow (plainer, never discards). Both must agree on depth exactly:
// the invariant position (INV in quality.js).
const W_GBUF_LOW = W_GBUF.replace(/discard;/g, '') + /*wgsl*/`
@fragment fn fsPre(i: VO) {
  let tile = max(i.mi.x, 32u) - 32u; let uvx = dpdx(i.uv.xy) * .245; let uvy = dpdy(i.uv.xy) * .245; let lq = vec2f(1., 2.);
  let c = textureSample(tLeaf, sLin, atlasUV(tile, i.uv.xy));
  if (i.mi.x >= 32u) {
    let wall = onWall(tile); let ex = dot(uvx * lq, uvx * lq); let ey = dot(uvy * lq, uvy * lq);
    let lod = max(0., .5 * log2(select(max(ex, ey), min(ex, ey), wall) * 4194304.));
    if (c.a * cardRim(i.uv.xy, tile) < .5 - .05 * min(lod, 4.) - select(${LEAFT}, 0., wall)) { discard; }
  }
}
@fragment fn fsLeafLow(i: VO) -> GO {
  let mat = i.mi.x; let tile = max(mat, 32u) - 32u; let c = textureSample(tLeaf, sLin, atlasUV(tile, i.uv.xy));
  let tn = i.tint.rgb * i.tint.rgb; let v = i.uv.z; var alb = tn * .55; var rough = .9; var trans = .2;
  if (mat == 7u) { alb = vec3f(.19, .16, .125) * (.5 + .5 * i.tint.g); trans = 0.; }
  else if (mat >= 32u) {
    var petal: vec3f; trans = .75;
    if (onWall(tile)) { alb = tn * (.4 + .9 * c.r) * mix(vec3f(1.16, 1.05, .78), vec3f(.8, .94, 1.03), c.b) * (.92 + .16 * fract(v * 7.31)); petal = FLOWERS[u32(i.tint.a * 255. + .5) & 7u] * (.75 + .6 * c.r) * (.82 + .36 * c.b); rough = .42; }
    else { alb = tn * (.55 + .75 * c.r) * mix(vec3f(1.12, 1.03, .85), vec3f(.85, .97, 1.02), v); petal = FLOWERS[u32(i.tint.a * 255. + .5) & 7u] * (.75 + .6 * c.r) * (.85 + .3 * v); rough = .5; }
    if (c.g > .5) { alb = petal; trans = .4; }
    let sn = ss(select(-.4, .0, onWall(tile)), .65, normalize(i.n).y + (v - .5) * .45 + (c.b - .5) * .5) * select(.88, .6, onWall(tile)) * select(1., .16, i.sc.w > 45.) * (1. - desertAt(i.wp.xz)); alb = mix(alb, SNOWC * (.5 + .6 * c.r), sn); trans *= 1. - .7 * sn;
  }
  var g: GO; g.a = vec4f(sqrt(sat3(alb)), 0.); g.n = vec4f(normalize(i.n), rough); g.m = vec4f(i.ao, 0., trans, 0.);
  return g;
}
`;
