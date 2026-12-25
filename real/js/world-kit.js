// Geometry batching, canvas atlas and shared materials for the 3D world.
import * as THREE from 'three';
import { surfaces, tileOf, rng, L, DETAIL_VERT, DETAIL_FRAG } from './world-tex.js';

export const PAL = {
  tea: '#F26B1D', pink: '#FF7FA8', night: '#2A1438', jade: '#0E8F77', cream: '#FFE9B8',
  steel: '#cfd3d8', wood: '#a8623a', woodD: '#6d3a2a', red: '#e0322f', yellow: '#ffc52e', blue: '#2f7fd6', leaf: '#3fa64b',
};
export const FONT = '"Mitr","Sukhumvit Set","Thonburi","Noto Sans Thai","Chiron GoRound TC","PingFang TC","Noto Sans TC",sans-serif';

const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _p = new THREE.Vector3(), _s = new THREE.Vector3();
export function mat(x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  return new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, rz, 'YXZ')), new THREE.Vector3(sx, sy, sz));
}

// ---------- primitives (cached by args) ----------
const cache = new Map();
const memo = (k, f) => { if (!cache.has(k)) cache.set(k, f()); return cache.get(k); };
export function rbox(w, h, d, r = 0.03, seg = 2) {
  return memo(`rb${w},${h},${d},${r},${seg}`, () => {
    r = Math.min(r, w / 2, h / 2, d / 2);
    const n = seg * 2 + 1, g = new THREE.BoxGeometry(1, 1, 1, n, n, n), p = g.attributes.position, nn = g.attributes.normal;
    const bx = w / 2 - r, by = h / 2 - r, bz = d / 2 - r, v = new THREE.Vector3(), o = new THREE.Vector3();
    for (let i = 0; i < p.count; i++) {
      o.fromBufferAttribute(p, i); v.copy(o).normalize();
      p.setXYZ(i, bx * Math.sign(o.x) + v.x * r, by * Math.sign(o.y) + v.y * r, bz * Math.sign(o.z) + v.z * r);
      nn.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  });
}
export const cyl = (rt, rb, h, seg = 14, open = false) => memo(`cy${rt},${rb},${h},${seg},${open}`, () => new THREE.CylinderGeometry(rt, rb, h, seg, 1, open));
export const sph = (r, a = 14, b = 10) => memo(`sp${r},${a},${b}`, () => new THREE.SphereGeometry(r, a, b));
export const dome = (r, a = 14, b = 6, t = Math.PI / 2) => memo(`dm${r},${a},${b},${t}`, () => new THREE.SphereGeometry(r, a, b, 0, Math.PI * 2, 0, t));
export const cap = (r, l, a = 4, b = 10) => memo(`ca${r},${l},${a},${b}`, () => new THREE.CapsuleGeometry(r, l, a, b));
export const tor = (r, t, a = 6, b = 18, arc = Math.PI * 2) => memo(`to${r},${t},${a},${b},${arc}`, () => new THREE.TorusGeometry(r, t, a, b, arc));
export const cone = (r, h, s = 12) => memo(`co${r},${h},${s}`, () => new THREE.ConeGeometry(r, h, s));
export const quad = (w, h) => memo(`qd${w},${h}`, () => new THREE.PlaneGeometry(w, h));
export const lathe = (pts, seg = 20) => new THREE.LatheGeometry(pts.map(a => new THREE.Vector2(a[0], a[1])), seg);
export const tube = (pts, r, n = 16, rs = 5) => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts.map(a => new THREE.Vector3(...a))), n, r, rs);
export const halfDisc = (r, s = 8) => memo(`hd${r},${s}`, () => new THREE.CircleGeometry(r, s, Math.PI, Math.PI));
export function sag(a, b, drop, n = 12) { // hanging cable points
  const out = [];
  for (let i = 0; i <= n; i++) { const t = i / n; out.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 4 * drop * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
  return out;
}

// ---------- atlas ----------
export function createAtlas(renderer, W = 2048, H = 2048) { // laid out on a 2048 grid, painted finer so signs stay readable up close
  const canvas = document.createElement('canvas'), fine = Math.min(innerWidth, innerHeight) < 560 ? 1.5 : 2; canvas.width = W * fine; canvas.height = H * fine;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  const regs = []; let x = 24, y = 4, rowH = 0;
  const paint = r => { ctx.save(); ctx.scale(fine, fine); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.translate(r.x, r.y); r.draw(ctx, r.w, r.h); ctx.restore(); };
  const fillBase = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 20 * fine, 20 * fine); };
  fillBase();
  return {
    tex, white: [8 / W, 1 - 8 / H],
    region(w, h, draw) {
      if (x + w + 8 > W) { x = 4; y += rowH + 8; rowH = 0; }
      const r = { x, y, w, h, draw }; x += w + 8; rowH = Math.max(rowH, h);
      if (y + h > H) console.warn('world atlas overflow');
      regs.push(r); paint(r);
      return [(r.x + 1) / W, 1 - (r.y + h - 1) / H, (r.x + w - 1) / W, 1 - (r.y + 1) / H];
    },
    repaint() { fillBase(); regs.forEach(paint); tex.needsUpdate = true; },
  };
}

// ---------- batch: merges everything into one vertex-coloured mesh ----------
// o.pbr = [metalness, roughness, emissive (may exceed 1), electric(1 = goes dark in a blackout)]
// o.l surface layer, o.w wear 0..1, o.s texture scale, o.up turns the grain vertical
const _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3(), _sc = new THREE.Vector3();
let serial = 0;
export class Batch {
  constructor(atlas) { this.a = atlas; this.P = []; this.N = []; this.U = []; this.C = []; this.B = []; this.K = []; this.I = []; this.root = null; }
  within(m, fn) { const prev = this.root; this.root = prev ? prev.clone().multiply(m) : m; fn(this); this.root = prev; return this; }
  add(geo, color, m, o = {}) {
    const M = this.root ? (m ? _m.copy(this.root).multiply(m) : _m.copy(this.root)) : (m ? _m.copy(m) : _m.identity());
    const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, base = this.P.length / 3;
    _nm.getNormalMatrix(M); _c.set(color || '#fff'); _sc.setFromMatrixScale(M);
    const pbr = o.pbr || [0, 0.6, 0, 0], uv = o.uv, gr = o.grad ?? 0, l = o.l ?? 0, w = l + Math.min(.97, Math.max(0, o.w ?? .12)), ts = (o.s || 1) / tileOf(l), j = serial++, ox = uv ? 0 : (j * .618) % 1, oy = uv ? 0 : (j * .414) % 1;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const y0 = geo.boundingBox.min.y, yh = Math.max(1e-5, geo.boundingBox.max.y - y0);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i); const k = 1 - gr + gr * (_v.y - y0) / yh;
      let r = _c.r * k, g = _c.g * k, b = _c.b * k;
      if (o.fn) { const q = o.fn(_v.x, _v.y, _v.z, i); if (q) { r *= q[0]; g *= q[1]; b *= q[2]; } }
      const lx = _v.x * _sc.x * ts + ox, ly = _v.y * _sc.y * ts + oy, lz = _v.z * _sc.z * ts + ox;
      o.up ? this.K.push(ly, lx, lz, w) : this.K.push(lx, ly, lz, w);
      _v.applyMatrix4(M); this.P.push(_v.x, _v.y, _v.z);
      _n.fromBufferAttribute(n, i).applyMatrix3(_nm).normalize(); this.N.push(_n.x, _n.y, _n.z);
      this.C.push(r, g, b); this.B.push(pbr[0], pbr[1], pbr[2], pbr[3] || 0);
      if (uv) this.U.push(uv[0] + (uv[2] - uv[0]) * u.getX(i), uv[1] + (uv[3] - uv[1]) * u.getY(i)); else this.U.push(this.a.white[0], this.a.white[1]);
    }
    const flip = M.determinant() < 0, ix = geo.index;
    const cnt = ix ? ix.count : p.count, at = i => base + (ix ? ix.getX(i) : i);
    for (let i = 0; i < cnt; i += 3) flip ? this.I.push(at(i), at(i + 2), at(i + 1)) : this.I.push(at(i), at(i + 1), at(i + 2));
    return this;
  }
  geometry() {
    const g = new THREE.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new THREE.Float32BufferAttribute(a, n));
    f('position', this.P, 3); f('normal', this.N, 3); f('uv', this.U, 2); f('color', this.C, 3); f('aPbr', this.B, 4); f('aLoc', this.K, 4);
    g.setIndex(this.I); g.computeBoundingSphere(); g.computeBoundingBox();
    this.P = this.N = this.U = this.C = this.B = this.K = this.I = null; return g;
  }
  mesh(material, cast = false, receive = false) { const m = new THREE.Mesh(this.geometry(), material); m.castShadow = cast; m.receiveShadow = receive; return m; }
}

export const shared = { uPower: { value: 1 }, uTime: { value: 0 }, uAmb: { value: 1 }, uFlash: { value: 0 } };
// one material for all solids: per-vertex metal/rough/emissive, per-facet detail maps, per-material glow
export function uber(atlas, { side = THREE.FrontSide } = {}) {
  const m = new THREE.MeshStandardMaterial({ vertexColors: true, map: atlas.tex, side }), S = surfaces();
  m.userData.uGlow = { value: 0 };
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, S, { uGlow: m.userData.uGlow, uPower: shared.uPower });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\n' + DETAIL_VERT).replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr=aPbr; vLoc=aLoc;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\n' + DETAIL_FRAG + '\nuniform float uGlow,uPower;')
      .replace('#include <color_fragment>', '#include <color_fragment>\ndetail(); vec3 raw=diffuseColor.rgb; diffuseColor.rgb=surfCol(diffuseColor.rgb);')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.x*(1.-dMk*(dL==1.?.5:.95));')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = surfRough();')
      .replace('#include <normal_fragment_maps>', 'normal = surfNormal(normal,-vViewPosition);')
      .replace('#include <lights_fragment_end>', '#include <lights_fragment_end>\nreflectedLight.directSpecular=reflectedLight.directSpecular/(1.+max(reflectedLight.directSpecular.r,max(reflectedLight.directSpecular.g,reflectedLight.directSpecular.b))*1.1);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += raw*vPbr.z*mix(1.,.004+.996*uPower,vPbr.w) + (raw*.35+vec3(.10,.055,.02))*uGlow;');
  };
  m.customProgramCacheKey = () => 'uber2';
  return m;
}

// clear plastic / glass: highlights stay bright while the body stays see-through
export function clear({ tint = '#ffffff', body = .07, rim = .4, rough = .08, drops = 0, crinkle = 0, side = THREE.DoubleSide, vc = false } = {}) {
  const m = new THREE.MeshStandardMaterial({ color: tint, roughness: rough, metalness: 0, transparent: true, depthWrite: false, side, vertexColors: vc, envMapIntensity: 1.5 });
  m.blending = THREE.CustomBlending; m.blendSrc = THREE.OneFactor; m.blendDst = THREE.OneMinusSrcAlphaFactor; m.blendEquation = THREE.AddEquation;
  m.onBeforeCompile = s => {
    Object.assign(s.uniforms, { uK: { value: new THREE.Vector4(body, rim, drops, crinkle) } });
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vO;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvO=position;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vO; uniform vec4 uK; float dropA=0.;
      float hh(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
      float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hh(i),hh(i+vec2(1,0)),f.x),mix(hh(i+vec2(0,1)),hh(i+vec2(1,1)),f.x),f.y);}
      float drp(vec2 u,float k){ vec2 g=u*k,i=floor(g),f=fract(g); float h=0.; for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=vec2(x,y),q=i+c; float r=.03+.42*pow(hh(q+7.),7.); vec2 d=f-c-.15-.7*vec2(hh(q),hh(q+3.)); d.y*=.85; float e=1.-dot(d,d)/(r*r); if(e>0.) h=max(h,sqrt(e)*r);} return h/k; }`)
      .replace('#include <normal_fragment_maps>', `{ float a=atan(vO.z,vO.x); vec2 u=vec2(a*.045,vO.y); float h=0.;
        if(uK.z>0.){ float d=max(drp(u,120.),drp(u+3.1,300.)*.7); dropA=smoothstep(0.,.0006,d)*uK.z; h+=d*uK.z*.34; }
        if(uK.w>0.){ vec2 w=u*vec2(60.,34.); float c=abs(vn(w+vn(w*.7)*2.)-.5)+abs(vn(w*2.3+5.)-.5)*.45; h+=c*.0038*uK.w; }
        vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition),r1=cross(q1,normal),r2=cross(normal,q0); float dt=dot(q0,r1); vec3 gr=sign(dt)*(dFdx(h)*r1+dFdy(h)*r2); normal=normalize(abs(dt)*normal-gr*faceDirection); }`)
      .replace('#include <opaque_fragment>', `float fr=pow(1.-abs(dot(normalize(vViewPosition),normal)),2.6); float al=clamp(uK.x+uK.y*fr+dropA*.10,0.,.95); gl_FragColor=vec4((reflectedLight.directDiffuse+reflectedLight.indirectDiffuse)*al+reflectedLight.directSpecular+reflectedLight.indirectSpecular,al);`);
  };
  m.customProgramCacheKey = () => 'clear' + (drops > 0) + (crinkle > 0);
  return m;
}

// ---------- canvas helpers ----------
export function rr(c, x, y, w, h, r) { c.beginPath(); c.roundRect(x, y, w, h, r); }
export function text(c, s, x, y, size, fill, { stroke, lw = 6, align = 'center', weight = 700, max, shadow, rot = 0 } = {}) {
  c.save(); c.translate(x, y); c.rotate(rot); c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round';
  c.font = `${weight} ${size}px ${FONT}`;
  if (max) { const w = c.measureText(s).width; if (w > max) c.font = `${weight} ${Math.floor(size * max / w)}px ${FONT}`; }
  if (shadow) { c.fillStyle = shadow; c.fillText(s, size * .06, size * .07); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.strokeText(s, 0, 0); }
  c.fillStyle = fill; c.fillText(s, 0, 0); c.restore();
}
// tapered limb between two points
export function limb(b, p, q, rp, rq, color, o, seg = 9) {
  const d = new THREE.Vector3(q[0] - p[0], q[1] - p[1], q[2] - p[2]), len = d.length(), pts = [];
  for (let i = 0; i <= 3; i++) { const a = -Math.PI / 2 + i * Math.PI / 6; pts.push([Math.cos(a) * rp, Math.sin(a) * rp]); }
  for (let i = 0; i <= 3; i++) { const a = i * Math.PI / 6; pts.push([Math.cos(a) * rq, len + Math.sin(a) * rq]); }
  const m = new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1));
  return b.add(lathe(pts, seg), color, m, o);
}
export { THREE, rng, L, surfaces, DETAIL_VERT, DETAIL_FRAG };
