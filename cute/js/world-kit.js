// Geometry batching, canvas atlas and shared materials for the 3D world.
import * as THREE from 'three';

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
export function createAtlas(renderer, W = 2048, H = 2048) {
  const canvas = document.createElement('canvas'); canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext('2d');
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const regs = []; let x = 24, y = 4, rowH = 0;
  const paint = r => { ctx.save(); ctx.beginPath(); ctx.rect(r.x, r.y, r.w, r.h); ctx.clip(); ctx.translate(r.x, r.y); r.draw(ctx, r.w, r.h); ctx.restore(); };
  const fillBase = () => { ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, 20, 20); };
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
// pbr = [metalness, roughness, emissive, electric(1 = goes dark in a blackout)]
const _c = new THREE.Color(), _v = new THREE.Vector3(), _n = new THREE.Vector3(), _nm = new THREE.Matrix3();
export class Batch {
  constructor(atlas) { this.a = atlas; this.P = []; this.N = []; this.U = []; this.C = []; this.B = []; this.I = []; this.root = null; }
  within(m, fn) { const prev = this.root; this.root = prev ? prev.clone().multiply(m) : m; fn(this); this.root = prev; return this; }
  add(geo, color, m, o = {}) {
    const M = this.root ? (m ? _m.copy(this.root).multiply(m) : _m.copy(this.root)) : (m ? _m.copy(m) : _m.identity());
    const p = geo.attributes.position, n = geo.attributes.normal, u = geo.attributes.uv, base = this.P.length / 3;
    _nm.getNormalMatrix(M); _c.set(color || '#fff');
    const pbr = o.pbr || [0, 0.6, 0, 0], uv = o.uv, gr = o.grad === undefined ? (uv ? 0 : 0.22) : o.grad;
    if (!geo.boundingBox) geo.computeBoundingBox();
    const y0 = geo.boundingBox.min.y, yh = Math.max(1e-5, geo.boundingBox.max.y - y0);
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i); const k = 1 - gr + gr * 1.25 * (_v.y - y0) / yh;
      let r = _c.r * k, g = _c.g * k, b = _c.b * k;
      if (o.fn) { const q = o.fn(_v.x, _v.y, _v.z); if (q) { r *= q[0]; g *= q[1]; b *= q[2]; } }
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
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.P, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.N, 3));
    g.setAttribute('uv', new THREE.Float32BufferAttribute(this.U, 2));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.C, 3));
    g.setAttribute('aPbr', new THREE.Float32BufferAttribute(this.B, 4));
    g.setIndex(this.I); g.computeBoundingSphere(); g.computeBoundingBox();
    return g;
  }
  mesh(material, cast = false, receive = false) { const m = new THREE.Mesh(this.geometry(), material); m.castShadow = cast; m.receiveShadow = receive; return m; }
}

export const shared = { uPower: { value: 1 }, uTime: { value: 0 }, uAmb: { value: 1 } };
// one material type for all solids; per-vertex metal/rough/emissive, per-material glow
export function uber(atlas, { pbr = true, side = THREE.FrontSide } = {}) {
  const M = pbr ? THREE.MeshStandardMaterial : THREE.MeshLambertMaterial;
  const m = new M({ vertexColors: true, map: atlas.tex, side });
  m.userData.uGlow = { value: 0 };
  m.onBeforeCompile = s => {
    s.uniforms.uGlow = m.userData.uGlow; s.uniforms.uPower = shared.uPower;
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aPbr; varying vec4 vPbr;')
      .replace('#include <begin_vertex>', '#include <begin_vertex>\nvPbr = aPbr;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vPbr; uniform float uGlow; uniform float uPower;')
      .replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vPbr.x;')
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = vPbr.y;')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb * vPbr.z * mix(1.0, 0.04 + 0.96 * uPower, vPbr.w) + (diffuseColor.rgb * 0.55 + vec3(0.30, 0.16, 0.05)) * uGlow;');
  };
  m.customProgramCacheKey = () => 'uber' + pbr;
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
export function rng(seed) { return () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export { THREE };
