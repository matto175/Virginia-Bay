// Le "materie": tegole, legno, pietra, paglia, foglie, erba, sabbia, neve, acqua. Disegnate dallo shader, senza immagini.
import * as THREE from 'three';

export const T = { liscio: 0, tegole: 1, legno: 2, pietra: 3, ardesia: 4, paglia: 5, mattoni: 6, foglie: 7, intonaco: 8, neve: 9, roccia: 10, oro: 11, vernice: 12, erba: 13, sabbia: 14, suoloNeve: 15, lastre: 16, asfalto: 17, marciapiede: 18 };
const PER_COLORE = {};
const reg = (t, l) => l.split(' ').forEach((c) => (PER_COLORE[c] = T[t]));
reg('tegole', '#d06a43 #b9603c #c66f49 #b9573f #2f6f5e #d8b25a');
reg('legno', '#a4683c #94592f #7a4526 #c98a55 #6b4a2f #8a6238 #c99b62 #a8743f #7a5636 #9a734a');
reg('pietra', '#d6c3a0 #cbb48d #dccbb0 #c9b48c #bda780 #b8a88a #a3927a #ecc98a #e4bd78 #fff0c4 #8d8f98 #d9b06a #e4d3ae #f0e4c8 #c4b08a #d8c6a4 #d8cdb8 #e9dcc2');
reg('ardesia', '#5d6f86 #46566b #4f9a83');
reg('paglia', '#c79a4e #dcb566 #ead08c');
reg('mattoni', '#c4664a #b0573d');
reg('foglie', '#5f9e4a #2f5d3a #4f9a45 #8fa57a #f5a9c0 #2f6b4f #4f8f4a #8cc05a #57b860 #3f9e54');
reg('intonaco', '#f3e6cd #f0dfc6 #efe3d2 #f2dccb #f4dcae #ffd75e #ffb68a #fbf4e4 #eea0a8 #f2c078 #e48f6a #c9d6b4 #efe5d0 #e7b98c #c5352b');
reg('intonaco', '#e9a58c #f0b45c #e5806a #f3d27a #d98a5f #e6a878 #f7c9dc');
reg('foglie', '#ff9fc4 #d9a8f0 #ffc0d8 #c9a0f0 #d9532c');
reg('neve', '#f8fcff #f6fbff #eef8ff');
reg('roccia', '#6b5a50 #9aa39a #b98f55');
reg('oro', '#e6b84a #e6c25a');
export const tipoDi = (c) => (typeof c === 'string' ? PER_COLORE[c] || 0 : 0);

export const ORA = { value: 0 }; // il tempo, per erba e onde

const RUMORE = `
float dado(vec3 p){ p = fract(p*0.3183+vec3(.11,.23,.37)); p *= 17.0; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
float dado2(vec2 p){ return fract(sin(dot(mod(p, 289.0), vec2(127.1,311.7)))*43758.5453); }
float rum(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.0-2.0*f); return mix(mix(mix(dado(i),dado(i+vec3(1,0,0)),f.x),mix(dado(i+vec3(0,1,0)),dado(i+vec3(1,1,0)),f.x),f.y),mix(mix(dado(i+vec3(0,0,1)),dado(i+vec3(1,0,1)),f.x),mix(dado(i+vec3(0,1,1)),dado(i+vec3(1,1,1)),f.x),f.y),f.z); }
float frat(vec3 p){ return rum(p)*.5 + rum(p*2.1+7.)*.3 + rum(p*4.3+3.)*.2; }`;
const PIEGA = `
vec3 piega(vec3 n, vec3 vp, float h, float forza){ vec3 a = dFdx(vp), b = dFdy(vp), r1 = cross(b, n), r2 = cross(n, a); float d = dot(a, r1); return normalize(abs(d)*n - sign(d)*(dFdx(h)*r1 + dFdy(h)*r2)*forza); }`;
// x = altezza (per il rilievo), y = moltiplicatore del colore
const MATERIA = `${RUMORE}${PIEGA}
vec2 blocchi(vec2 uv, vec2 m, float fuga, float irr){ float r = floor(uv.y/m.y); uv.x += (mod(r,2.0)*.5 + dado2(vec2(r,3.))*irr)*m.x; vec2 c = floor(uv/m), f = abs(fract(uv/m)-.5)*2.0; vec2 d = (1.0-f)*m; float j = smoothstep(0.0, fuga, min(d.x,d.y)); return vec2(j, dado2(c+r)); }
vec2 materia(float tipo, vec3 p, vec3 n, out float metallo, out float ruv, out float forza){
  metallo = 0.0; ruv = 0.82; forza = 0.02;
  vec3 uax = abs(n.y) > .97 ? vec3(1,0,0) : normalize(cross(vec3(0,1,0), n)); vec3 vax = abs(n.y) > .97 ? vec3(0,0,1) : cross(n, uax);
  vec2 uv = vec2(dot(p,uax), dot(p,vax)); float px = max(length(dFdx(p)), length(dFdy(p)));
  #define VIC(c) clamp(1.35 - px*2.2/(c), 0.0, 1.0)
  if (tipo < .5) return vec2(0.0, .97 + .06*rum(p*9.));
  if (tipo < 1.5) { float k = VIC(.1); float r = floor(uv.y/.13), c = floor(uv.x/.095); float a = abs(sin(3.1416*uv.x/.095)), f = fract(uv.y/.13); ruv=.7; return vec2((a*.7 + (1.-f)*.5)*k*.03, mix(.98, (.72 + .34*a)*(.8+.3*smoothstep(0.,.35,1.-f))*(.8+.4*dado2(vec2(r,c))), k)); }
  if (tipo < 2.5) { float k = VIC(.05), g = rum(vec3(uv.x*5., uv.y*60., p.z*3.)), h = rum(vec3(uv*vec2(2.,14.), 2.)); return vec2(g*k*.006, mix(1., .74 + .3*g + .18*h, k)); }
  if (tipo < 3.5) { float k = VIC(.14); vec2 b = blocchi(uv, vec2(.27,.135), .02, .8); float g = frat(p*16.); return vec2((b.x + g*.5)*k*.014, mix(.95+.1*g, (.62+.38*b.x)*(.8+.36*b.y)*(.86+.28*g), k)); }
  if (tipo < 4.5) { float k = VIC(.09); vec2 b = blocchi(uv, vec2(.1,.09), .008, .0); ruv = .45; return vec2((b.x*.6 + fract(uv.y/.09)*-.5)*k*.012, mix(1., (.7+.3*b.x)*(.78+.42*b.y), k)); }
  if (tipo < 5.5) { float k = VIC(.05), g = rum(vec3(uv.x*85., uv.y*7., 1.)), s = fract(uv.y/.24 + g*.18); ruv=.95; return vec2((g*.8 + (1.-s)*.4)*k*.022, mix(1., (.58+.6*g)*(.78+.3*(1.-s)), k)); }
  if (tipo < 6.5) { float k = VIC(.07); vec2 b = blocchi(uv, vec2(.16,.07), .012, .0); return vec2(b.x*k*.01, mix(.95, mix(1.35, .78+.36*b.y, b.x), k)); }
  if (tipo < 7.5) { float g = frat(p*11.), q = rum(p*34.); ruv=.9; return vec2((g+q*.5)*.05*VIC(.05), .52 + .72*g + .22*q); }
  if (tipo < 8.5) { float g = frat(p*vec3(5.,3.,5.)), f = rum(p*70.); return vec2(f*.003*VIC(.03), .88 + .17*g + .03*f - .12*smoothstep(.35,.0,p.y)*g); }
  if (tipo < 9.5) { float g = frat(p*6.); ruv=.6; return vec2(g*.05, .9 + .13*g + .5*step(.985, dado(floor(p*70.)))*VIC(.02)); }
  if (tipo < 10.5) { float g = frat(p*vec3(5.,2.2,5.)), q = rum(p*19.); return vec2((g*2.+q*.5)*.06, .55 + .75*g + .15*q); }
  if (tipo < 11.5) { metallo = .85; ruv = .3; return vec2(0., 1.25); }
  if (tipo < 12.5) { ruv = .22; return vec2(0., 1.); }
  if (tipo < 13.5) { float g = frat(p*.9), q = frat(p*vec3(7.,7.,7.)), f = rum(p*46.); ruv=.95; return vec2((q+f*.5)*.03*VIC(.05), (.66+.5*g)*(.78+.42*q)*(.88+.24*f)); }
  if (tipo < 14.5) { float g = frat(p*.8), o = sin((p.z*1.6 + p.x*.5 + g*3.4)*9.) * .5 + .5, f = dado(floor(p*85.)); ruv=.95; return vec2(o*.018*VIC(.2), .86 + .16*g + .07*o + .06*f*VIC(.02)); }
  if (tipo < 15.5) { float g = frat(p*1.1), q = frat(p*5.); ruv=.62; return vec2((g*2.+q)*.05, .86 + .14*g + .05*q + .6*step(.988, dado(floor(p*60.)))*VIC(.025)); }
  if (tipo < 16.5) { float k = VIC(.3); vec2 b = blocchi(uv, vec2(.72,.4), .022, .6); float g = frat(p*9.); ruv=.7; return vec2(b.x*k*.012 + g*.004, mix(.96, (.66+.34*b.x)*(.86+.22*b.y)*(.9+.2*g), k)); }
  if (tipo < 17.5) { float f = dado(floor(p*75.)), g = frat(p*1.4); ruv=.88; return vec2(rum(p*60.)*.006*VIC(.03), .82 + .22*g + .26*(f-.5)*VIC(.02)); }
  { float k = VIC(.2); vec2 b = blocchi(uv, vec2(.42,.42), .02, .0); return vec2(b.x*k*.008, mix(.95, (.72+.28*b.x)*(.93+.12*b.y), k)); }
}`;
// Veste un materiale. fisso = una sola materia per tutto l'oggetto, in coordinate del mondo
export function vesti(mat, fisso = null) {
  mat.onBeforeCompile = (s) => {
    s.vertexShader = s.vertexShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; varying vec3 vQ;${fisso === null ? 'attribute float aTipo; varying float vTipo;' : ''}`).replace('#include <begin_vertex>', `#include <begin_vertex>\n${fisso === null ? 'vP = position; vQ = normal; vTipo = aTipo;' : 'vP = (modelMatrix*vec4(position,1.)).xyz; vQ = normal;'}`);
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; varying vec3 vQ;${fisso === null ? 'varying float vTipo;' : ''}\n${MATERIA}\nfloat mMet, mRuv, mForza; vec2 mat2d;`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat tipo = ${fisso === null ? 'floor(vTipo+.5)' : fisso.toFixed(1)}; mat2d = materia(tipo, vP, normalize(vQ), mMet, mRuv, mForza); diffuseColor.rgb *= mat2d.y; ${fisso === null ? 'if (tipo > .5 && tipo < 11.5) diffuseColor.rgb *= mix(.74, 1., smoothstep(0., .5, vP.y));' : ''}`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = mRuv;').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = mMet;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nnormal = piega(normal, vViewPosition, mat2d.x, 1.0);');
  };
  mat.customProgramCacheKey = () => 'materia' + fisso; return mat;
}
const ONDE = `${RUMORE}
uniform float uOra;
float onda(vec2 p){ float t = uOra; return (rum(vec3(p*.55 + vec2(t*.12,t*.05), t*.12))*1.1 + rum(vec3(p*1.5 - vec2(t*.1,t*.16), t*.2+4.))*.45 + rum(vec3(p*4.2 + vec2(t*.2,-t*.14), t*.35))*.16); }
vec3 increspa(vec2 p, float f, float px){ float e = max(.05, px); float a = onda(p); return normalize(vec3((a-onda(p+vec2(e,0.)))/e*f, 1., (a-onda(p+vec2(0.,e)))/e*f)); }`;
// acqua ferma: canale, laguna, fontane
export function acquaViva(mat, scala = 2.2, forza = 0.16) {
  mat.onBeforeCompile = (s) => { s.uniforms.uOra = ORA;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = (modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP;${ONDE}`).replace('#include <normal_fragment_maps>', `if (abs(dot(normal, (viewMatrix*vec4(0,1,0,0)).xyz)) > .6) normal = normalize((viewMatrix*vec4(increspa(vP.xz*${scala.toFixed(2)}, ${forza.toFixed(3)}, length(fwidth(vP.xz))*${scala.toFixed(2)}),0.)).xyz);`)
      .replace('#include <color_fragment>', `#include <color_fragment>\nfloat o1 = rum(vec3(vP.xz*3.2 + uOra*.18, uOra*.3)), o2 = rum(vec3(vP.xz*3.2 - uOra*.15 + 9., uOra*.3)); diffuseColor.rgb = mix(diffuseColor.rgb, vec3(.8,1.,.96), .26*smoothstep(.07,.0,abs(o1-o2)));`); };
  mat.customProgramCacheKey = () => 'acqua' + scala + forza; return mat;
}
// il mare: colore e schiuma dipendono dalla distanza dalla riva (mappa "riva")
export function mareVivo(riva, lato) {
  const m = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0 }); m.userData.notte = { value: 0 };
  m.onBeforeCompile = (s) => { s.uniforms.uOra = ORA; s.uniforms.uRiva = { value: riva }; s.uniforms.uNotte = m.userData.notte;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvP = (modelMatrix*vec4(position,1.)).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\nvarying vec3 vP; uniform sampler2D uRiva; uniform float uNotte;${ONDE}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
float riva = texture2D(uRiva, vP.xz*vec2(1.,-1.)/${lato.toFixed(1)} + .5).r; float g = rum(vec3(vP.xz*.22, 1.));
vec3 fondo = mix(vec3(.004,.105,.235), vec3(.012,.24,.38), smoothstep(.0,.22,riva + g*.12)); fondo = mix(fondo, vec3(.03,.46,.5), smoothstep(.2,.55,riva+g*.1)); fondo = mix(fondo, vec3(.3,.78,.7), smoothstep(.55,.93,riva));
float c1 = rum(vec3(vP.xz*1.7 + uOra*.16, uOra*.25)), c2 = rum(vec3(vP.xz*1.7 - uOra*.13 + 9., uOra*.25)); fondo += vec3(.35,.5,.42)*smoothstep(.09,.0,abs(c1-c2))*smoothstep(.3,.8,riva)*.3;
float bava = rum(vec3(vP.xz*3.4, uOra*.35)); float fr = riva*9. - uOra*.35; float cresta = smoothstep(.78,.98,fract(fr))*smoothstep(.62,.9,riva)*smoothstep(.35,.6,bava); cresta = max(cresta, smoothstep(.93,.985,riva + (bava-.5)*.06));
float pecore = smoothstep(.73,.8, rum(vec3(vP.xz*vec2(.7,2.2) + vec2(uOra*.25,0.), uOra*.12)))*(1.-smoothstep(.1,.5,riva))*.4;
diffuseColor.rgb = mix(fondo, vec3(.95), clamp(cresta*.9 + pecore, 0., 1.));`)
      .replace('#include <normal_fragment_maps>', 'float px = length(fwidth(vP.xz)); normal = normalize((viewMatrix*vec4(increspa(vP.xz, .22*clamp(1.3-px*1.2,.15,1.), px),0.)).xyz);'); };
  return m;
}
// ciuffi d'erba mossi dal vento
export function materialeErba() {
  const m = new THREE.MeshStandardMaterial({ roughness: 0.9, side: THREE.DoubleSide, vertexColors: true });
  m.onBeforeCompile = (s) => { s.uniforms.uOra = ORA; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nuniform float uOra;').replace('#include <beginnormal_vertex>', 'vec3 objectNormal = vec3(0.,1.,0.);').replace('#include <begin_vertex>', `vec3 transformed = position; vec4 w = instanceMatrix*vec4(0.,0.,0.,1.); float piega2 = position.y*position.y*14.; transformed.x += (sin(uOra*1.6 + w.x*.9 + w.z*.6) + .4*sin(uOra*3.7 + w.x*3.))*.09*piega2; transformed.z += cos(uOra*1.3 + w.z*.8)*.05*piega2;`);
    s.fragmentShader = s.fragmentShader.replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz);'); };
  return m;
}
