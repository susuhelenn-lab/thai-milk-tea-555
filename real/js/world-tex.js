// Surface library: tiling PBR detail maps computed from height fields at load (no image files).
// Two texture arrays: A = albedo modulation (x2) + roughness, B = normal.xy + wear mask + cavity.
import * as THREE from 'three';

export const L = { paint: 0, steel: 1, rust: 2, canvas: 3, wood: 4, plaster: 5, brass: 6, skin: 7, food: 8, asphalt: 9, clean: 10 };
const N = 512, N2 = N * N, TILE = [.55, .5, .7, .42, .8, 1.5, .4, .085, .22, 1.3, .3]; // metres covered by one tile
export const tileOf = l => TILE[l];
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }

function field(seed, fx, fy, oct = 5, gain = .5) { // periodic value noise, 0..1
  const o = new Float32Array(N2), r = rng(seed); let amp = 1, tot = 0;
  for (let k = 0; k < oct && Math.max(fx, fy) <= N; k++) {
    const t = new Float32Array(fx * fy); for (let i = 0; i < t.length; i++) t[i] = r();
    const X0 = new Int16Array(N), X1 = new Int16Array(N), XF = new Float32Array(N);
    for (let x = 0; x < N; x++) { const u = x / N * fx, i = Math.floor(u), f = u - i; X0[x] = i % fx; X1[x] = (i + 1) % fx; XF[x] = f * f * (3 - 2 * f); }
    for (let y = 0; y < N; y++) {
      const v = y / N * fy, j = Math.floor(v), g0 = v - j, g = g0 * g0 * (3 - 2 * g0), a = (j % fy) * fx, b = ((j + 1) % fy) * fx;
      for (let x = 0, q = y * N; x < N; x++, q++) { const p = X0[x], s = X1[x], f = XF[x], c = t[a + p] + (t[a + s] - t[a + p]) * f, d = t[b + p] + (t[b + s] - t[b + p]) * f; o[q] += (c + (d - c) * g) * amp; }
    }
    tot += amp; amp *= gain; fx *= 2; fy *= 2;
  }
  for (let i = 0; i < N2; i++) o[i] /= tot; return o;
}
function drawn(fn) { // wrapped canvas strokes -> 0..1 field
  const c = document.createElement('canvas'); c.width = c.height = N; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#000'; g.fillRect(0, 0, N, N);
  for (const ox of [0, -N]) for (const oy of [0, -N]) { g.save(); g.translate(ox, oy); fn(g, rng(77)); g.restore(); }
  const d = g.getImageData(0, 0, N, N).data, o = new Float32Array(N2); for (let i = 0; i < N2; i++) o[i] = d[i * 4] / 255; return o;
}
const ss = (a, b, x) => { x = (x - a) / (b - a); x = x < 0 ? 0 : x > 1 ? 1 : x; return x * x * (3 - 2 * x); };

let made = null;
export function surfaces() {
  if (made) return made;
  const big = field(11, 3, 3, 6), mid = field(23, 9, 9, 5), fine = field(37, 48, 48, 4, .6), grit = field(41, 170, 170, 2, .7), blot = field(53, 5, 5, 4, .45), brush = field(61, 4, 256, 2, .6), grain = field(67, 3, 60, 4, .55), streak = field(71, 40, 2, 4, .5);
  const scr = drawn((g, r) => { g.lineCap = 'round'; for (let i = 0; i < 210; i++) { const x = r() * N * 1.5, y = r() * N * 1.5, a = r() * 6.3, l = 12 + r() * r() * 190; g.strokeStyle = `rgba(255,255,255,${.12 + r() * .5})`; g.lineWidth = .5 + r() * .7; g.beginPath(); g.moveTo(x, y); g.quadraticCurveTo(x + Math.cos(a) * l * .5 + (r() - .5) * 14, y + Math.sin(a) * l * .5 + (r() - .5) * 14, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke(); } });
  const rings = drawn((g, r) => { for (let i = 0; i < 15; i++) { const x = r() * N * 1.4, y = r() * N * 1.4, R = 14 + r() * 34; g.strokeStyle = `rgba(255,255,255,${.15 + r() * .4})`; g.lineWidth = 1 + r() * 2.2; g.beginPath(); g.arc(x, y, R, r() * 6, r() * 6 + 3.5 + r() * 2.6); g.stroke(); } for (let i = 0; i < 190; i++) { const x = r() * N * 1.4, y = r() * N * 1.4, R = 1 + r() * r() * 9; g.strokeStyle = `rgba(255,255,255,${.1 + r() * .35})`; g.lineWidth = .8; g.beginPath(); g.arc(x, y, R, 0, 7); g.stroke(); } });
  const cracks = drawn((g, r) => { g.strokeStyle = '#fff'; for (let i = 0; i < 13; i++) { let x = r() * N * 1.4, y = r() * N * 1.4, a = r() * 6.3; g.lineWidth = .7 + r() * 1.2; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 22; k++) { a += (r() - .5) * .9; x += Math.cos(a) * 9; y += Math.sin(a) * 9; g.lineTo(x, y); } g.stroke(); } });
  const A = new Uint8Array(N2 * 44), B = new Uint8Array(N2 * 44), H = new Float32Array(N2), sinT = new Float32Array(N); for (let i = 0; i < N; i++) sinT[i] = Math.sin(i / N * Math.PI * 2 * 64);
  // each recipe fills o = [r, g, b (1 = unchanged), rough 0..1, height, wear mask, cavity]
  const o = new Float32Array(7);
  const R = [
    (i) => { const d = (mid[i] - .5) * .22 + (big[i] - .5) * .3; o[0] = 1 + d; o[1] = 1 + d; o[2] = 1 + d * .9; o[3] = .5 + (mid[i] - .5) * .5 + scr[i] * .35; o[4] = fine[i] * .10 - scr[i] * .35; o[5] = blot[i] * .7 + mid[i] * .3 + scr[i] * .12; o[6] = 1; },
    (i) => { const s = (brush[i] - .5); o[0] = o[1] = 1 + s * .10 + (big[i] - .5) * .2 - rings[i] * .1; o[2] = o[1] * (1 - Math.max(0, big[i] - .55) * .5); o[3] = .5 + s * .4 + (mid[i] - .5) * .22 + scr[i] * .5 + rings[i] * .4; o[4] = brush[i] * .12 - scr[i] * .28 + big[i] * .5; o[5] = blot[i] * .65 + fine[i] * .35 + rings[i] * .12; o[6] = 1; },
    (i) => { const m = blot[i] * .55 + mid[i] * .35 + fine[i] * .1, e = ss(.5, .53, m); o[0] = 1 + (big[i] - .5) * .35 - streak[i] * .08; o[1] = 1 + (big[i] - .5) * .35 - streak[i] * .16; o[2] = 1 + (big[i] - .5) * .35 - streak[i] * .22; o[3] = .5 + (mid[i] - .5) * .5; o[4] = -e * .5 + fine[i] * (.12 + e * .6); o[5] = m; o[6] = 1 - e * .25; },
    (i, x, y) => { const w = sinT[(x * 2) % N] * sinT[(y * 2) % N] * ((x >> 2 ^ y >> 2) & 1 ? 1 : -1); const d = (big[i] - .5) * .36 + (mid[i] - .5) * .16; o[0] = 1 + d; o[1] = 1 + d * 1.1; o[2] = 1 + d * 1.35; o[3] = .55 + (fine[i] - .5) * .3; o[4] = w * .13 + big[i] * 2.6 + mid[i] * .5; o[5] = blot[i] * .6 + mid[i] * .4; o[6] = .94 + w * .06; },
    (i) => { const g = grain[i], k = ss(.42, .62, g); o[0] = .80 + k * .26; o[1] = .78 + k * .27; o[2] = .75 + k * .28; o[3] = .5 + (1 - k) * .3; o[4] = k * .5 + fine[i] * .12 - scr[i] * .3; o[5] = blot[i] * .6 + g * .4; o[6] = .75 + .25 * k; },
    (i) => { const c = cracks[i], d = (big[i] - .5) * .5 + (mid[i] - .5) * .25 - (1 - streak[i]) * .12; o[0] = 1 + d - c * .4; o[1] = 1 + d * 1.05 - c * .4; o[2] = 1 + d * 1.15 - c * .4; o[3] = .7; o[4] = fine[i] * .5 + mid[i] * .9 - c * 1.1; o[5] = blot[i] * .5 + streak[i] * .5; o[6] = 1 - c * .5; },
    (i) => { const t = ss(.45, .7, blot[i] * .6 + mid[i] * .4); o[0] = 1 - t * .42; o[1] = 1 - t * .5; o[2] = 1 - t * .5; o[3] = .42 + t * .5 + scr[i] * .3; o[4] = mid[i] * 1.2 + big[i] * 1.2 - scr[i] * .22; o[5] = blot[i]; o[6] = 1; },
    (i) => { const p = ss(.55, .78, grit[i]), m = (mid[i] - .5); o[0] = 1 + m * .16 - p * .05; o[1] = 1 + m * .30 - p * .10; o[2] = 1 + m * .30 - p * .10; o[3] = .5 + (fine[i] - .5) * .5 + p * .2; o[4] = -p * .42 + fine[i] * .8 + mid[i] * .5; o[5] = blot[i]; o[6] = 1 - p * .12; },
    (i) => { const d = (mid[i] - .5) * .9; o[0] = 1 + d; o[1] = 1 + d * .95; o[2] = 1 + d * .8; o[3] = .5 + (fine[i] - .5) * .9; o[4] = mid[i] * 2.4 + fine[i] * 1.1; o[5] = blot[i]; o[6] = .7 + mid[i] * .6; },
    (i) => { const g = grit[i], c = cracks[i], d = (g - .5) * 1.1 + (big[i] - .5) * .5; o[0] = 1 + d - c * .5; o[1] = 1 + d - c * .5; o[2] = 1 + d * .95 - c * .5; o[3] = .6 + (g - .5) * .5; o[4] = g * 1.5 + fine[i] * .8 - c * 1.6; o[5] = blot[i] * .7 + big[i] * .3; o[6] = .7 + g * .4; },
    (i) => { o[0] = o[1] = o[2] = 1 + (mid[i] - .5) * .03; o[3] = .5 + (mid[i] - .5) * .5 + scr[i] * .35; o[4] = -scr[i] * .12; o[5] = 0; o[6] = 1; }, // clean: polished or printed things, hairline marks only
  ];
  const by = v => v < 0 ? 0 : v > 1 ? 255 : v * 255;
  R.forEach((f, l) => {
    const base = l * N2 * 4;
    for (let y = 0, i = 0; y < N; y++) for (let x = 0; x < N; x++, i++) { f(i, x, y); const q = base + i * 4; A[q] = by(o[0] * .5); A[q + 1] = by(o[1] * .5); A[q + 2] = by(o[2] * .5); A[q + 3] = by(o[3]); H[i] = o[4]; B[q + 2] = by(o[5]); B[q + 3] = by(o[6]); }
    for (let y = 0, i = 0; y < N; y++) { const u = ((y + 1) % N) * N, d = ((y + N - 1) % N) * N; for (let x = 0; x < N; x++, i++) { const q = base + i * 4; B[q] = by(.5 - (H[y * N + (x + 1) % N] - H[y * N + (x + N - 1) % N]) * 1.1); B[q + 1] = by(.5 - (H[u + x] - H[d + x]) * 1.1); } }
  });
  const tex = d => { const t = new THREE.DataArrayTexture(d, N, N, R.length); t.format = THREE.RGBAFormat; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; t.onUpdate = () => { t.image.data = null; t.onUpdate = null; }; return t; };
  return made = { tA: { value: tex(A) }, tB: { value: tex(B) } };
}

// Box projection chosen per facet from the object-space position, so nothing needs hand-made UVs.
export const DETAIL_VERT = 'attribute vec4 aPbr; attribute vec4 aLoc; varying vec4 vPbr; varying vec4 vLoc;';
export const DETAIL_FRAG = `precision highp sampler2DArray; uniform sampler2DArray tA,tB; varying vec4 vPbr; varying vec4 vLoc;
  vec4 dA,dB; vec2 dGx,dGy; float dL,dMk;
  const float NK[11]=float[11](.55,.55,.9,.8,.7,1.1,.75,.5,1.2,1.3,.12); const float RK[11]=float[11](.35,.55,.4,.3,.35,.3,.5,.35,.5,.5,.14);
  const vec3 SEC[11]=vec3[11](vec3(.045,.036,.028),vec3(.10,.085,.065),vec3(.115,.042,.016),vec3(.05,.042,.03),vec3(.035,.022,.014),vec3(.04,.038,.03),vec3(.05,.035,.02),vec3(.2,.07,.04),vec3(.02,.01,.006),vec3(.012,.012,.012),vec3(.1));
  void detail(){ dL=floor(vLoc.w+.002); float wear=(vLoc.w-dL)*1.02; vec3 p=vLoc.xyz,px=dFdx(p),py=dFdy(p),n=abs(cross(px,py)); int li=int(dL+.5);
    vec2 uv; if(n.y>=n.x&&n.y>=n.z){uv=p.xz;dGx=px.xz;dGy=py.xz;}else if(n.x>=n.z){uv=p.zy;dGx=px.zy;dGy=py.zy;}else{uv=p.xy;dGx=px.xy;dGy=py.xy;}
    dA=textureGrad(tA,vec3(uv,dL),dGx,dGy); dB=textureGrad(tB,vec3(uv,dL),dGx,dGy); float mm=max(dot(dGx,dGx),dot(dGy,dGy)); if(dL!=7.&&mm<1.6e-5){ float k=1.-smoothstep(4e-6,1.6e-5,mm); vec2 u2=uv.yx*vec2(3.7,-3.7)+.37; if(dL==1.||dL==4.) u2=uv*3.7+.37; vec4 a2=textureGrad(tA,vec3(u2,dL),dGx*3.7,dGy*3.7),b2=textureGrad(tB,vec3(u2,dL),dGx*3.7,dGy*3.7); dA+=(a2-.5)*vec4(.7,.7,.7,.55)*k; dB.xy+=(b2.xy-.5)*.8*k; dB.b+=(b2.b-.5)*.45*k; } dMk=wear<.01?0.:smoothstep(.0,.07,dB.b-(1.0-wear*.50)); }
  vec3 surfCol(vec3 c){ c*=dA.rgb*2.*dB.a; return mix(c,SEC[int(dL+.5)]*(.5+dA.g*1.3),dMk*.9); }
  float surfRough(){ return clamp(mix(vPbr.y+(dA.a-.5)*RK[int(dL+.5)],.88,dMk*(dL==1.?.45:.9)),.045,1.); }
  vec3 surfNormal(vec3 N,vec3 eye){ vec3 q0=dFdx(eye),q1=dFdy(eye),a=cross(q1,N),b=cross(N,q0),T=a*dGx.x+b*dGy.x,B=a*dGx.y+b*dGy.y; float d=max(dot(T,T),dot(B,B)); if(d<1e-20) return N; vec2 m=(dB.xy*2.-1.)*NK[int(dL+.5)]; return normalize((T*m.x+B*m.y)*inversesqrt(d)+N); }`;
