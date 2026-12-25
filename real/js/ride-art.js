import { load as loadPerson, Person, lit } from './people.js';
// Night-traffic art for the ride chapter. Everything is generated here: one PBR material carries
// roughness, metal, emission and grime per vertex, so a whole car or street block is a single draw.
const FONT = '"Noto Sans Thai","Noto Sans TC",Mitr,sans-serif';
const PI = Math.PI, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), smooth = (a, b, v) => { const t = clamp((v - a) / (b - a)); return t * t * (3 - 2 * t); };
/** surface: colour, roughness, metalness, emission (negative = only the bright texels glow), grime 0..1, takes the instance paint */
export const X = (c, r = .6, m = 0, e = 0, g = .5, t = 0) => [c, r, m, e, g, t];
export const S = {
  rubber: X('#121212', .88, 0, 0, .7), black: X('#15161a', .5, 0, 0, .4), glass: X('#07090c', .07, 0, 0, .12), chrome: X('#b9bcc0', .2, 1, 0, .3), steel: X('#8b8f93', .38, .9, 0, .6),
  concrete: X('#77736c', .9, 0, 0, 1), dark: X('#24252a', .7, 0, 0, .6), skin: X('#9a6444', .55, 0, 0, .12), hair: X('#0d0b0c', .48, 0, 0, .5), paint: X('#ffffff', .2, .12, 0, .38, 1),
  red: X('#ff1606', .18, 0, 2.6, 0), core: X('#ff4a20', .2, 0, 8, 0), amber: X('#ff8a1e', .2, 0, .5, 0), bulb: X('#ffd09a', .3, 0, 9, 0), tube: X('#dfeaff', .3, 0, 6, 0),
};

export function createArt(THREE) {
  const trash = [], keep = o => (trash.push(o), o);
  const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3(), n3 = new THREE.Matrix3();
  const hash = n => { const x = Math.sin(n * 91.17 + 3.1) * 47453.5; return x - Math.floor(x); };

  /* ---------- geometry ---------- */
  class Mesher {
    constructor(lite = false) { this.lite = lite; this.p = []; this.n = []; this.c = []; this.u = []; this.m = []; }
    get tris() { return this.p.length / 9; }
    surf(X, k, cm = 1) { for (let i = 0; i < k; i++) { this.c.push(col.r * cm, col.g * cm, col.b * cm); this.m.push(X[1], X[2], X[3], X[5] * 2 + Math.min(.99, X[4])); } }
    add(geo, X, { p = [0, 0, 0], r = [0, 0, 0], s = 1, uv = null } = {}) {
      if (typeof X === 'string') X = [X, .6, 0, 0, .5, 0];
      e.set(...r); q.setFromEuler(e); v.set(...p); typeof s === 'number' ? s3.setScalar(s) : s3.set(...s); m4.compose(v, q, s3); n3.getNormalMatrix(m4); col.set(X[0]);
      const P = geo.attributes.position, N = geo.attributes.normal, U = geo.attributes.uv, I = geo.index, k = I ? I.count : P.count;
      for (let j = 0; j < k; j++) {
        const i = I ? I.array[j] : j; v.fromBufferAttribute(P, i).applyMatrix4(m4); this.p.push(v.x, v.y, v.z); v.fromBufferAttribute(N, i).applyMatrix3(n3).normalize(); this.n.push(v.x, v.y, v.z);
        uv ? this.u.push(uv[0] + U.getX(i) * (uv[2] - uv[0]), uv[1] + U.getY(i) * (uv[3] - uv[1])) : this.u.push(WHITE[0], WHITE[1]);
      }
      this.surf(X, k); return this;
    }
    /** parametric sheet with smooth normals; mat may be a surface or (i, j) => surface | null */
    grid(nu, nv, f, mat, { wrap = false, flip = null, uv = null, shade = null } = {}) {
      const W = nu + 1, pos = new Float32Array(W * (nv + 1) * 3), nor = new Float32Array(pos.length), c = [0, 0, 0];
      for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const a = f(i / nu, j / nv, i, j), o = (j * W + i) * 3; for (let k = 0; k < 3; k++) { pos[o + k] = a[k]; c[k] += a[k]; } }
      for (let k = 0; k < 3; k++) c[k] /= W * (nv + 1);
      let out = 0; const id = (i, j) => (j * W + i) * 3;
      const fn = (a, b, d) => { const ux = pos[b] - pos[a], uy = pos[b + 1] - pos[a + 1], uz = pos[b + 2] - pos[a + 2], wx = pos[d] - pos[a], wy = pos[d + 1] - pos[a + 1], wz = pos[d + 2] - pos[a + 2], x = uy * wz - uz * wy, y = uz * wx - ux * wz, z = ux * wy - uy * wx; for (const t of [a, b, d]) { nor[t] += x; nor[t + 1] += y; nor[t + 2] += z; } out += x * (pos[a] - c[0]) + y * (pos[a + 1] - c[1]) + z * (pos[a + 2] - c[2]); };
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { fn(id(i, j), id(i + 1, j), id(i + 1, j + 1)); fn(id(i, j), id(i + 1, j + 1), id(i, j + 1)); }
      if (wrap) for (let j = 0; j <= nv; j++) { const a = id(0, j), b = id(nu, j); for (let k = 0; k < 3; k++) nor[a + k] = nor[b + k] = nor[a + k] + nor[b + k]; }
      const sg = (flip ?? out < 0) ? -1 : 1; for (let i = 0; i < nor.length; i += 3) { const l = sg / (Math.hypot(nor[i], nor[i + 1], nor[i + 2]) || 1); nor[i] *= l; nor[i + 1] *= l; nor[i + 2] *= l; }
      for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) {
        const M = typeof mat === 'function' ? mat(i, j) : mat; if (!M) continue; col.set(M[0]); const L = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]; if (sg < 0) L.reverse();
        for (const [a, b] of L) { const o = id(a, b); this.p.push(pos[o], pos[o + 1], pos[o + 2]); this.n.push(nor[o], nor[o + 1], nor[o + 2]); const t = uv ? uv(a / nu, b / nv, pos[o], pos[o + 1], pos[o + 2]) : WHITE; this.u.push(t[0], t[1]); this.surf(M, 1, shade ? shade(a / nu, b / nv) : 1); }
      }
      return this;
    }
    /** swept tube; points are [x, y, z, rx, ry?] */
    tube(pts, mat, { n = 9, seg = 4, ref = null, cap = true, wr = 0, uv = null } = {}) {
      if (this.lite) { seg = Math.min(seg, pts.length > 3 ? 1 : 2); n = Math.min(n, 6); }
      const a = pts[0], b = pts[pts.length - 1], R = ref || (Math.abs(b[2] - a[2]) > Math.max(Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])) ? [0, 1, 0] : [0, 0, 1]), ring = [];
      const at = (i, k) => { const g = j => pts[clamp(j, 0, pts.length - 1)][k] ?? pts[clamp(j, 0, pts.length - 1)][3]; return t => { const p0 = g(i - 1), p1 = g(i), p2 = g(i + 1), p3 = g(i + 2); return .5 * (2 * p1 + (p2 - p0) * t + (2 * p0 - 5 * p1 + 4 * p2 - p3) * t * t + (3 * p1 - p0 - 3 * p2 + p3) * t * t * t); }; };
      for (let i = 0; i < pts.length - 1; i++) { const F = [0, 1, 2, 3, 4].map(k => at(i, k)); for (let s = 0; s < seg + (i === pts.length - 2 ? 1 : 0); s++) ring.push(F.map(h => h(s / seg))); }
      const T = ring.map((r, i) => { const x = ring[Math.max(0, i - 1)], y = ring[Math.min(ring.length - 1, i + 1)], d = [y[0] - x[0], y[1] - x[1], y[2] - x[2]], l = Math.hypot(...d) || 1; return d.map(k => k / l); });
      if (cap) for (const end of [0, 1]) { const r = ring[end ? ring.length - 1 : 0], t = T[end ? T.length - 1 : 0], g = end ? 1 : -1; for (const k of this.lite ? [1] : n < 7 ? [.8, 1] : [.5, .85, 1]) { const o = Math.min(r[3], r[4]) * k * g, w = Math.sqrt(1 - k * k) + .001, x = [r[0] + t[0] * o, r[1] + t[1] * o, r[2] + t[2] * o, r[3] * w, r[4] * w]; end ? (ring.push(x), T.push(t)) : (ring.unshift(x), T.unshift(t)); } }
      const fr = T.map(t => { let x = t[1] * R[2] - t[2] * R[1], y = t[2] * R[0] - t[0] * R[2], z = t[0] * R[1] - t[1] * R[0], l = Math.hypot(x, y, z) || 1; x /= l; y /= l; z /= l; return [x, y, z, y * t[2] - z * t[1], z * t[0] - x * t[2], x * t[1] - y * t[0]]; });
      return this.grid(n, ring.length - 1, (_, __, i, j) => { const r = ring[j], f = fr[j], a = i / n * PI * 2, k = 1 + wr * (Math.sin(a * 2 + j * 1.9) + Math.sin(a * 5 - j * 1.3) * .6), x = Math.cos(a) * r[3] * k, y = Math.sin(a) * r[4] * k; return [r[0] + f[0] * x + f[3] * y, r[1] + f[1] * x + f[4] * y, r[2] + f[2] * x + f[5] * y]; }, mat, { wrap: true, uv });
    }
    quad4(a, b, c, d, X, uv = null) { // counter-clockwise from lower left
      const U = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], V = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], n = [U[1] * V[2] - U[2] * V[1], U[2] * V[0] - U[0] * V[2], U[0] * V[1] - U[1] * V[0]], l = Math.hypot(...n) || 1; col.set(X[0]);
      const K = uv ? [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]] : [WHITE, WHITE, WHITE, WHITE], P = [a, b, c, d]; for (const i of [0, 1, 2, 0, 2, 3]) { this.p.push(...P[i]); this.n.push(n[0] / l, n[1] / l, n[2] / l); this.u.push(K[i][0], K[i][1]); } this.surf(X, 6); return this;
    }
    join(o, { p = [0, 0, 0], r = [0, 0, 0], s = 1 } = {}) {
      e.set(...r); q.setFromEuler(e); v.set(...p); typeof s === 'number' ? s3.setScalar(s) : s3.set(...s); m4.compose(v, q, s3); n3.getNormalMatrix(m4);
      for (let i = 0; i < o.p.length; i += 3) { v.set(o.p[i], o.p[i + 1], o.p[i + 2]).applyMatrix4(m4); this.p.push(v.x, v.y, v.z); v.set(o.n[i], o.n[i + 1], o.n[i + 2]).applyMatrix3(n3).normalize(); this.n.push(v.x, v.y, v.z); }
      for (const k of ['c', 'u', 'm']) for (let i = 0; i < o[k].length; i++) this[k].push(o[k][i]); return this;
    }
    build() {
      const g = keep(new THREE.BufferGeometry()), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
      g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('uv', f(this.u, 2)); g.setAttribute('aM', f(this.m, 4)); g.computeBoundingSphere(); return g;
    }
  }
  const M = lite => new Mesher(lite), memo = {}, mk = (k, f) => memo[k] || (memo[k] = keep(f()));
  const box = (w, h, d) => mk(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
  const cyl = (a, b, h, n = 12) => mk(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
  const sph = (r, n = 12) => mk(`s${r},${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n * .7)));
  const tor = (r, t, arc = 6.2832, n = 18) => mk(`t${r},${t},${arc},${n}`, () => new THREE.TorusGeometry(r, t, 6, n, arc));
  const cone = (r, h, n = 10) => mk(`o${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
  const quad = (w, h) => mk(`q${w},${h}`, () => new THREE.PlaneGeometry(w, h));
  const rbox = (w, h, d, r = .03, k = 2) => mk(`r${w},${h},${d},${r},${k}`, () => {
    const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, c = Math.min(r, x * .9, y * .9);
    s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.quadraticCurveTo(x, -y, x, -y + c); s.lineTo(x, y - c); s.quadraticCurveTo(x, y, x - c, y); s.lineTo(-x + c, y); s.quadraticCurveTo(-x, y, -x, y - c); s.lineTo(-x, -y + c); s.quadraticCurveTo(-x, -y, -x + c, -y);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelThickness: r, bevelSize: r, bevelSegments: k, curveSegments: k }); g.translate(0, 0, -(d - 2 * r) / 2); return g;
  });

  /* ---------- textures ---------- */
  function tex(w, h, draw, { repeat = false, srgb = true } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = keep(new THREE.CanvasTexture(c)); if (srgb) t.colorSpace = THREE.SRGBColorSpace; if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; t.userData = { c }; return t;
  }
  // tiling noise: r soft stains, g vertical runs, b grain, a cracks
  const N = 256, lattice = (P, s) => { const a = new Float32Array(P * P); for (let i = 0; i < a.length; i++) a[i] = hash(i * 1.37 + s); return a; };
  const noise = (() => {
    const d = new Uint8Array(N * N * 4), layer = (Px, Py, s) => { const a = lattice(Math.max(Px, Py), s), P = Math.max(Px, Py); return (x, y) => { const fx = x / N * Px, fy = y / N * Py, ix = fx | 0, iy = fy | 0, tx = fx - ix, ty = fy - iy, u = tx * tx * (3 - 2 * tx), w = ty * ty * (3 - 2 * ty), A = (i, j) => a[(j % Py) * P + i % Px]; return (A(ix, iy) * (1 - u) + A(ix + 1, iy) * u) * (1 - w) + (A(ix, iy + 1) * (1 - u) + A(ix + 1, iy + 1) * u) * w; }; };
    const L = [4, 8, 16, 32, 64].map((p, i) => layer(p, p, i * 900)), G = [layer(64, 4, 77), layer(32, 8, 78), layer(128, 8, 79)], B = [layer(128, 128, 5), layer(64, 64, 6)];
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = (y * N + x) * 4, f = L[0](x, y) * .42 + L[1](x, y) * .27 + L[2](x, y) * .16 + L[3](x, y) * .1 + L[4](x, y) * .05, r = Math.abs(L[1](x, y) - .5) + Math.abs(L[2](x, y) - .5) * .5; d[i] = f * 255; d[i + 1] = (G[0](x, y) * .5 + G[1](x, y) * .3 + G[2](x, y) * .2) * 255; d[i + 2] = (B[0](x, y) * .6 + B[1](x, y) * .4) * 255; d[i + 3] = smooth(.05, .012, r) * 255; }
    const t = keep(new THREE.DataTexture(d, N, N)); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.generateMipmaps = true; t.anisotropy = 8; t.needsUpdate = true; return t;
  })();
  // what paint and glass reflect: lit shopfronts left and right, tail lights ahead, headlights behind
  const env = (() => {
    const w = 256, h = 128, d = new Uint16Array(w * h * 4), H = THREE.DataUtils.toHalfFloat, put = []; const A = (u0, u1, v0, v1, c) => put.push([u0, u1, v0, v1, c]);
    for (let i = 0; i < 26; i++) { const side = i % 2 ? 0 : .5, u = side + (hash(i) - .5) * .34, warm = hash(i + 40); A(u, u + .008 + hash(i + 9) * .03, .5 + hash(i + 3) * .03, .53 + hash(i + 5) * .09, warm < .55 ? [5, 2.7, 1.1] : warm < .75 ? [1, 3, 3.4] : warm < .9 ? [4, .6, 1.3] : [4, 4, 4.4]); }
    for (let i = 0; i < 9; i++) { A(.25 + (i - 4) * .018, .255 + (i - 4) * .018, .475, .49, [7, .5, .2]); A(.75 + (i - 4) * .022, .756 + (i - 4) * .022, .465, .485, [6, 5.6, 5]); }
    for (const [u, y] of [[.12, .68], [.38, .68], [.62, .7], [.88, .7], [.2, .6], [.3, .6]]) A(u - .012, u + .012, y, y + .022, [16, 11, 6.5]);
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const V = (y + .5) / h, U = (x + .5) / w, el = V - .5, g = Math.exp(-Math.abs(el) * 11), c = el < 0 ? [.05 + .1 * g, .043 + .07 * g, .04 + .05 * g] : [.035 + .34 * g, .038 + .22 * g, .06 + .17 * g];
      for (const [a, b, y0, y1, k] of put) if (V > y0 && V < y1) { const t = ((U - a) % 1 + 1) % 1; if (t < b - a) for (let j = 0; j < 3; j++) c[j] = k[j]; } else if (V < .5 && V > .5 - (y1 - .5) * 1.4 && y0 < .53) { const t = ((U - a) % 1 + 1) % 1; if (t < b - a) for (let j = 0; j < 3; j++) c[j] += k[j] * .12; }
      const i = (y * w + x) * 4; d[i] = H(c[0]); d[i + 1] = H(c[1]); d[i + 2] = H(c[2]); d[i + 3] = H(1);
    }
    const t = keep(new THREE.DataTexture(d, w, h, THREE.RGBAFormat, THREE.HalfFloatType)); t.mapping = THREE.EquirectangularReflectionMapping; t.minFilter = t.magFilter = THREE.LinearFilter; t.needsUpdate = true; return t;
  })();

  /* ---------- the atlas: facades, shopfronts, signs, plates ---------- */
  const AT = 2048, UV = (x, y, w, h) => [(x + 1) / AT, 1 - (y + h - 1) / AT, (x + w - 1) / AT, 1 - (y + 1) / AT], WHITE = [2032 / AT, 1 - 2032 / AT];
  const faceUV = i => UV(i % 4 * 512, 0, 512, 896), shopUV = i => UV(i % 4 * 512, 896, 512, 512), signUV = i => UV(i % 4 * 512, 1408 + (i / 4 | 0) * 170, 512, 170);
  const DEC = { plate: i => UV(i % 4 * 150, 1920, 148, 64), taxi: UV(600, 1920, 256, 64), inside: UV(860, 1920, 256, 126), meter: UV(1120, 1920, 160, 64), win: UV(1290, 1920, 128, 126), tail: UV(1420, 1920, 300, 64), ad: UV(1724, 1920, 290, 100), soft: UV(1120, 1986, 160, 60), bus: UV(1420, 1986, 300, 60), hi: UV(600, 1986, 256, 60) };
  const SIGNS = [['ข้าวมันไก่', 'เปิดถึงตี 2', '#f4f1e6', '#b3201a'], ['นวดแผนไทย', 'THAI MASSAGE 250.-', '#0f4f46', '#f3e7b0'], ['หมูปิ้ง', 'ไม้ละ 10 บาท', '#f2c230', '#8a1712'], ['ก๋วยเตี๋ยวเรือ', 'ชามละ 20 อิ่มจริง', '#a51e1a', '#fff3d6'], ['ซัก อบ รีด', 'LAUNDRY 24 ชม.', '#e9f1f4', '#15498f'], ['ตัดผมชาย', 'BARBER 80.-', '#16181d', '#f0f0ea'], ['ส้มตำแซ่บ', 'เผ็ดน้อยไม่มี', '#256b35', '#ffffff'], ['ซ่อมทุกอย่าง', 'มือถือ พัดลม หัวใจ', '#f0efe8', '#1b1c22'], ['ร้านยาป้าแจ๋ว', 'เภสัชกรประจำร้าน', '#f7faf7', '#0d7a4d'], ['โจ๊กตีสาม', 'เปิด 4 ทุ่ม', '#f5efe0', '#c2410c'], ['ห้ามจอด', '(จอดกันหมด)', '#f5f5f2', '#b3161b'], ['ผัดไทยเจ้าแรก', 'จริง ๆ', '#e8dcc0', '#7a1d12']];
  const atlas = tex(AT, AT, c => {
    const R = (f, x, y, w, h) => { c.fillStyle = f; c.fillRect(x, y, w, h); }, G = (x, y, w, h, a, b, s = 0) => { const g = s ? c.createLinearGradient(x, 0, x + w, 0) : c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); R(g, x, y, w, h); };
    const T = (t, x, y, w, z, f, wt = 700, al = 'center') => { c.textAlign = al; c.textBaseline = 'middle'; c.fillStyle = f; do c.font = `${wt} ${z}px ${FONT}`; while (c.measureText(t).width > w && (z -= 2) > 8); c.fillText(t, x, y); };
    const clip = (x, y, w, h, f) => { c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); f(); c.restore(); };
    const stain = (x, y, w, h, n, a = .12) => { for (let i = 0; i < n; i++) { const X = x + hash(i * 3.1 + x) * w, Y = y + hash(i * 7.3 + y) * h * .8, L = 20 + hash(i + 5) * h * .3, W = 2 + hash(i * 5) * 12, g = c.createLinearGradient(0, Y, 0, Y + L); g.addColorStop(0, `rgba(18,14,10,${a * (.4 + hash(i) * 1.2)})`); g.addColorStop(1, 'rgba(18,14,10,0)'); c.fillStyle = g; c.fillRect(X, Y, W, L); } };
    const blob = (x, y, r, f) => { const g = c.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, f); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
    R('#0b0b0c', 0, 0, AT, AT);
    for (let i = 0; i < 4; i++) clip(i * 512, 0, 512, 896, () => { // upper floors of a shophouse
      const x = i * 512; G(x, 0, 512, 896, ['#5a564c', '#56504a', '#4b5350', '#5c5046'][i], ['#48443c', '#443f3a', '#3c4341', '#4a4038'][i]); for (let k = 0; k < 14; k++) blob(x + hash(k + i * 20) * 512, hash(k * 3 + i) * 896, 60 + hash(k) * 120, `rgba(${hash(k + 2) > .5 ? '20,18,14' : '120,112,98'},.16)`);
      for (let f = 0; f < 4; f++) { const y = 34 + f * 220; R('#3a3630', x, y + 186, 512, 12); R('rgba(255,245,225,.1)', x, y + 184, 512, 3); R('rgba(0,0,0,.4)', x, y + 198, 512, 10);
        for (let k = 0; k < 3; k++) { const id = i * 37 + f * 5 + k, wx = x + 34 + k * 156, w = 124, h = 132, on = hash(id) > .52, cw = hash(id + 2);
          R('#1d1c1b', wx - 7, y + 22, w + 14, h + 16); R('#85827a', wx - 5, y + 24, w + 10, h + 12); R('#0c0e11', wx, y + 29, w, h);
          if (on) { const C = cw < .5 ? ['#ffd79a', '#e0a35c'] : cw < .75 ? ['#e9f3ff', '#a9c2d8'] : ['#ffc27a', '#c97a3c']; G(wx, y + 29, w, h, ...C); if (hash(id + 3) > .4) { for (let z = 0; z < 12; z++) { c.fillStyle = `rgba(${z % 2 ? '70,40,20' : '255,225,180'},.28)`; c.fillRect(wx + z * 5.4, y + 29, 5, h); } } else { R('rgba(50,36,24,.6)', wx + 14, y + 92, 34, 69); blob(wx + 84, y + 50, 26, 'rgba(255,255,240,.8)'); R('rgba(60,40,28,.7)', wx + 62, y + 130, 60, 31); } }
          else { G(wx, y + 29, w, h, '#1a1f27', '#0d0f13'); c.fillStyle = 'rgba(150,170,190,.12)'; c.beginPath(); c.moveTo(wx + 10, y + 161); c.lineTo(wx + 60, y + 29); c.lineTo(wx + 86, y + 29); c.lineTo(wx + 36, y + 161); c.fill(); }
          R('#4a4842', wx + w / 2 - 3, y + 29, 6, h); R('#4a4842', wx, y + 66, w, 4); if (hash(id + 7) > .55) { c.strokeStyle = 'rgba(24,22,20,.9)'; c.lineWidth = 3; for (let z = 0; z < 9; z++) { c.beginPath(); c.moveTo(wx + z * 15.5, y + 24); c.lineTo(wx + z * 15.5, y + 168); c.stroke(); } for (const z of [60, 110]) { c.beginPath(); c.moveTo(wx - 4, y + z); c.lineTo(wx + w + 4, y + z); c.stroke(); } }
        } if (hash(i * 9 + f) > .5) for (let z = 0; z < 6; z++) R(['#6b7480', '#8d8577', '#6e4340', '#394a5e'][(z + f) % 4], x + 60 + z * 62, y + 150 + z % 2 * 2, 34, 40); }
      stain(x, 0, 512, 896, 70, .34); c.strokeStyle = 'rgba(60,58,54,.9)'; c.lineWidth = 9; c.beginPath(); c.moveTo(x + 500, 0); c.lineTo(x + 500, 896); c.stroke();
    });
    for (let i = 0; i < 4; i++) clip(i * 512, 896, 512, 512, () => { // ground floors
      const x = i * 512, y = 896; R('#2a2724', x, y, 512, 512);
      if (i === 1) { G(x + 14, y + 20, 484, 480, '#77787a', '#4d4d4e'); for (let z = 0; z < 34; z++) { R('rgba(0,0,0,.34)', x + 14, y + 22 + z * 14, 484, 4); R('rgba(255,255,255,.13)', x + 14, y + 27 + z * 14, 484, 2); } stain(x, y, 512, 512, 40, .4); T('ให้เช่า', x + 170, y + 210, 200, 62, 'rgba(150,24,20,.85)'); T('08x-555-5555', x + 170, y + 262, 220, 30, 'rgba(30,30,40,.8)'); R('#cfc8b6', x + 340, y + 180, 90, 120); for (let z = 0; z < 6; z++) R('#57534a', x + 350, y + 194 + z * 16, 70 - z % 3 * 14, 4); R('#1a1a1a', x + 240, y + 480, 40, 10); }
      else if (i === 0) { G(x + 10, y + 14, 492, 490, '#f4fbff', '#c8d4d6'); R('#ffffff', x + 10, y + 34, 492, 8); R('#ffffff', x + 10, y + 70, 492, 6); for (let s = 0; s < 3; s++) { const X = x + 30 + s * 160; R('#54606a', X - 6, y + 130, 140, 340); for (let r = 0; r < 6; r++) { R('#dfe7e8', X, y + 136 + r * 55, 128, 49); for (let k = 0; k < 9; k++) { c.fillStyle = `hsl(${hash(s * 60 + r * 9 + k) * 360 | 0} ${45 + hash(k) * 30}% ${38 + hash(k + r) * 25}%)`; c.fillRect(X + 3 + k * 14, y + 146 + r * 55 + hash(k + s) * 10, 11, 37 - hash(k + s) * 10); } } } R('#2c3136', x + 186, y + 100, 8, 404); R('#2c3136', x + 350, y + 100, 8, 404); R('rgba(30,40,46,.6)', x + 222, y + 250, 46, 250); blob(x + 245, y + 232, 24, 'rgba(40,30,26,.95)'); }
      else if (i === 2) { G(x + 10, y + 14, 492, 490, '#ffdca2', '#a8632c'); G(x + 10, y + 300, 492, 204, '#8f7a5c', '#5c4a36'); for (const [X, Y] of [[90, 60], [260, 48], [420, 62]]) { blob(x + X, y + Y, 60, 'rgba(255,255,236,1)'); R('#ffffff', x + X - 42, y + Y - 4, 84, 9); } for (let k = 0; k < 4; k++) { const X = x + 30 + k * 120; R('#a9b2b8', X, y + 350, 94, 8); R('#63686c', X + 8, y + 358, 5, 90); R('#63686c', X + 80, y + 358, 5, 90); R(['#9c2a22', '#27508c'][k % 2], X - 14, y + 396, 34, 8); R(['#9c2a22', '#27508c'][k % 2], X - 12, y + 404, 5, 50); R(['#33302e', '#7b3d34', '#46566b', '#76705e'][k], X + 26, y + 282, 46, 72); blob(X + 49, y + 262, 24, 'rgba(24,18,16,1)'); } R('#c9ced2', x + 30, y + 190, 210, 62); for (let k = 0; k < 7; k++) blob(x + 48 + k * 28, y + 196, 14, 'rgba(150,80,40,1)'); R('#f2ead2', x + 300, y + 130, 160, 92); for (let k = 0; k < 5; k++) R('#6b2a20', x + 312, y + 144 + k * 15, 90 - k % 2 * 24, 5), R('#6b2a20', x + 420, y + 144 + k * 15, 26, 5); }
      else { G(x + 10, y + 14, 492, 490, '#dfe9f2', '#8d9ba8'); R('#1c5da8', x + 10, y + 14, 492, 70); T('มือถือ ซ่อม-ขาย', x + 256, y + 50, 460, 46, '#ffffff'); for (let r = 0; r < 4; r++) for (let k = 0; k < 11; k++) { R('#15171b', x + 24 + k * 43, y + 106 + r * 56, 30, 48); R(`hsl(${hash(r * 11 + k) * 360 | 0} 38% 56%)`, x + 27 + k * 43, y + 111 + r * 56, 24, 36); } G(x + 20, y + 350, 472, 130, '#b9c8d2', '#5d6a74'); for (let k = 0; k < 12; k++) R('#20242a', x + 36 + k * 38, y + 372, 24, 13); R('#2b2f35', x + 330, y + 270, 60, 84); blob(x + 360, y + 252, 26, 'rgba(24,18,16,1)'); }
      R('#1a1817', x, y, 512, 14); R('#1a1817', x, y, 10, 512); R('#1a1817', x + 502, y, 10, 512); G(x, y + 440, 512, 72, 'rgba(0,0,0,0)', 'rgba(8,7,6,.5)');
    });
    SIGNS.forEach(([a, b, bg, f], i) => { const x = i % 4 * 512, y = 1408 + (i / 4 | 0) * 170; clip(x, y, 512, 170, () => { R(bg, x, y, 512, 170); for (let k = 0; k < 3; k++) blob(x + 90 + k * 166, y + 84, 110, 'rgba(255,255,255,.2)'); T(a, x + 256, y + 70, 450, 88, f); T(b, x + 256, y + 136, 420, 30, f, 600); c.strokeStyle = 'rgba(0,0,0,.14)'; c.lineWidth = 2; for (let k = 0; k < 3; k++) { c.beginPath(); c.moveTo(x + hash(i * 4 + k) * 512, y); c.lineTo(x + hash(i * 5 + k + 1) * 512, y + 170); c.stroke(); } G(x, y, 512, 24, 'rgba(0,0,0,.3)', 'rgba(0,0,0,0)'); stain(x, y, 512, 170, 8, .2); c.strokeStyle = '#3b3b3d'; c.lineWidth = 8; c.strokeRect(x + 3, y + 3, 506, 164); }); });
    ['5กก 555', '1ทฎ 3214', '9กษ 808', 'ฮว 4477'].forEach((t, i) => { const x = i * 150, y = 1920; R('#e6e6df', x, y, 148, 64); c.strokeStyle = '#17181a'; c.lineWidth = 3; c.strokeRect(x + 4, y + 4, 140, 56); T(t, x + 74, y + 26, 128, 34, '#17181a', 700); T('กรุงเทพมหานคร', x + 74, y + 50, 120, 13, '#17181a', 600); stain(x, y, 148, 64, 6, .3); });
    R('#f3e9b8', 600, 1920, 256, 64); T('TAXI-METER', 728, 1954, 236, 42, '#a3130f', 800);
    G(860, 1920, 256, 126, '#10151b', '#05070a'); for (const x of [900, 1042]) { c.fillStyle = '#020304'; c.beginPath(); c.roundRect(x, 1966, 46, 40, 10); c.fill(); c.fillRect(x - 14, 1994, 74, 54); } blob(968, 1950, 26, 'rgba(110,130,120,.35)'); c.fillStyle = '#030303'; c.beginPath(); c.arc(1062, 1962, 18, 0, 7); c.arc(928, 1966, 17, 0, 7); c.fill(); R('#c8321c', 975, 1966, 18, 6); blob(984, 1969, 16, 'rgba(255,90,30,.5)');
    R('#0a0a0a', 1120, 1920, 160, 64); T('ว่าง', 1200, 1954, 150, 54, '#ff3a22', 800);
    G(1290, 1920, 128, 126, '#ffe1ae', '#b47a44'); R('#3a2a20', 1290, 1980, 128, 66); for (let k = 0; k < 3; k++) { blob(1312 + k * 42, 1968, 16, 'rgba(26,18,16,1)'); R(['#4a5566', '#7a4038', '#6d6a58'][k], 1298 + k * 42, 1980, 30, 60); }
    R('#e9e4d6', 1420, 1920, 300, 64); T('ใจเย็น ๆ นะพี่', 1570, 1954, 280, 46, '#8a1712', 700); R('#f1c62f', 1420, 1986, 300, 60); T('รถเมล์ ปรับอากาศ 555', 1570, 2018, 280, 36, '#1b1c22', 700);
    G(1724, 1920, 290, 100, '#f2efe6', '#cfe0e4'); T('ชาไทยป้าติ๋ม', 1869, 1954, 270, 44, '#c2500c', 800); T('หวานจนลืมรถติด', 1869, 1994, 270, 24, '#333', 600);
    R('#ffc928', 600, 1986, 256, 60); for (let k = 0; k < 6; k++) { c.fillStyle = '#15161a'; c.beginPath(); c.moveTo(600 + k * 48, 1986); c.lineTo(624 + k * 48, 1986); c.lineTo(604 + k * 48, 2046); c.lineTo(580 + k * 48, 2046); c.fill(); }
    R('#ffffff', 2018, 2018, 30, 30);
  });

  /* ---------- the material ---------- */
  const U = { uN: { value: noise }, uLamp: { value: new THREE.Vector4(7.4, 7.9, 16, 8) }, uLA: { value: new THREE.Color(1, .72, .42).multiplyScalar(66) }, uLB: { value: new THREE.Color(.78, .88, 1).multiplyScalar(50) }, uHead: { value: new THREE.Vector3(0, .9, 0) }, uHeadI: { value: 26 }, uShop: { value: new THREE.Vector3(1.05, .68, .38) }, uWide: { value: 9.5 } };
  const LIGHTS = `
    { IncidentLight L; L.visible = true; float zb = floor((-vWp.z - uLamp.w) / uLamp.z);
      for (int i = 0; i < 4; i++) { float sd = i < 2 ? -1. : 1.; vec3 lp = vec3(sd * uLamp.x, uLamp.y, -((zb + float(i - (i / 2) * 2)) * uLamp.z + uLamp.w)), d = lp - vWp; float r2 = dot(d, d), r = sqrt(r2), w = clamp(1. - r2 * r2 / 48000., 0., 1.); d /= r;
        L.color = (i < 2 ? uLA : uLB) * w * w * smoothstep(.0, .55, d.y) / (r2 + 1.); L.direction = normalize((viewMatrix * vec4(d, 0.)).xyz); RE_Direct(L, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
      vec3 h = uHead - vWp; float hr = length(h); h /= hr; float cone = smoothstep(.8, .975, h.z) * (.45 + .55 * smoothstep(.06, -.04, -h.y)); if (cone > 0. && hr < 40.) { L.color = vec3(1., .93, .8) * uHeadI * cone / (hr * hr * .22 + 1.2); L.direction = normalize((viewMatrix * vec4(h, 0.)).xyz); RE_Direct(L, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight); }
      vec3 wn = inverseTransformDirection(geometryNormal, viewMatrix); float sx = sign(vWp.x), near = smoothstep(uWide + 5., uWide - 1., uWide - abs(vWp.x) + uWide * .3), lo = exp(-max(0., vWp.y - 1.5) * .45);
      reflectedLight.indirectDiffuse += material.diffuseColor * uShop * lo * (.16 + .5 * max(0., wn.x * sx) + .12 * max(0., wn.y)) * (.35 + near) * .62;
      reflectedLight.indirectDiffuse += material.diffuseColor * vec3(.5, .05, .02) * max(0., -wn.z) * lo * .22; }`;
  const HEAD = 'varying vec4 vM;varying vec3 vWp,vOp,vNl;';
  function patch(s) {
    Object.assign(s.uniforms, U);
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM;' + HEAD)
      .replace('#include <color_vertex>', 'vColor = color;\n#ifdef USE_INSTANCING_COLOR\nif (aM.w >= 2.) vColor *= instanceColor;\n#endif')
      .replace('#include <project_vertex>', '#include <project_vertex>\nvM = aM; vOp = position; vNl = normal; vec4 wq = vec4(transformed, 1.);\n#ifdef USE_INSTANCING\nwq = instanceMatrix * wq; vOp += instanceMatrix[3].xyz * .37;\n#endif\nvWp = (modelMatrix * wq).xyz;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>\n${HEAD}uniform sampler2D uN;uniform vec4 uLamp;uniform vec3 uLA,uLB,uHead,uShop;uniform float uHeadI,uWide;float gH,gA;vec4 gN;
      vec3 bmp(vec3 n, float h, float k){vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition),a=cross(dy,n),b=cross(n,dx);float d=dot(dx,a);vec3 g=sign(d)*(dFdx(h)*a+dFdy(h)*b);return normalize(abs(d)*n+k*g);}`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        vec3 gBase = diffuseColor.rgb; gA = fract(vM.w); vec3 an = abs(vNl); vec2 gu = an.y > .65 ? vOp.xz : an.x > an.z ? vOp.zy : vOp.xy; gN = texture2D(uN, gu * .31); vec4 g2 = texture2D(uN, gu * 2.3); gH = g2.b * .6 + texture2D(uN, gu * 7.).b * .4;
        float run = an.y < .65 ? smoothstep(.45, .8, texture2D(uN, gu * vec2(.5, .12)).g) : 0., low = smoothstep(.95, .1, vWp.y) * (1. - an.y * .5);
        float gd = gA * (.62 * smoothstep(.42, .72, gN.r) + .5 * run * gN.r + .45 * low * (.4 + g2.r)); diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * vec3(.3, .26, .21) + vec3(.012, .01, .008), clamp(gd, 0., .85)); diffuseColor.rgb *= 1. + gA * (gH - .5) * .5;
        if (vM.z > 0.) diffuseColor.rgb *= .35;`)
      .replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vM.x + gA * ((gN.r - .42) * .5 + (gH - .5) * .16), .04, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vM.y * (1. - gA * .4 * smoothstep(.5, .7, gN.r));')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\nif (gA > .02) normal = bmp(normal, gH, .0062 * gA * vM.x * smoothstep(.24, .5, vM.x) * smoothstep(16., 3., length(vViewPosition)));')
      .replace('#include <emissivemap_fragment>', 'float lu = max(gBase.r, max(gBase.g, gBase.b)); totalEmissiveRadiance += gBase * (vM.z >= 0. ? vM.z : -vM.z * smoothstep(.3, .62, lu));')
      .replace('#include <lights_fragment_begin>', '#include <lights_fragment_begin>' + LIGHTS);
  }
  const uber = (p = {}) => { const m = keep(new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 1, metalness: 1, map: atlas, envMap: env, envMapIntensity: 1, ...p })); m.onBeforeCompile = patch; m.customProgramCacheKey = () => 'ride'; return m; };
  const mat = { main: uber(), two: uber({ side: THREE.DoubleSide }) }, mesh = (g, m = mat.main) => new THREE.Mesh(g, m);
  const blobTex = tex(64, 64, c => { const g = c.createRadialGradient(32, 32, 2, 32, 32, 31); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.45, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const blobMat = keep(new THREE.MeshBasicMaterial({ map: blobTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 }));
  const shade = (w, d, x = 0, z = 0, y = .015) => { const m = new THREE.Mesh(quad(1, 1), blobMat); m.rotation.x = -PI / 2; m.scale.set(w, d, 1); m.position.set(x, y, z); m.renderOrder = 1; return m; };

  /* ---------- faces ---------- */
  const FACES = ['smile', 'shock', 'sleepy', 'grin', 'grump', 'cool'];
  function drawFace(c, f) { // front projection of the head, multiplied with the skin colour
    const B = (x, y, rx, ry, col) => { c.save(); c.translate(x, y); c.scale(1, ry / rx); const g = c.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, col); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(-rx, -rx, rx * 2, rx * 2); c.restore(); };
    c.fillStyle = '#f4ebe6'; c.fillRect(0, 0, 256, 256); for (let i = 0; i < 900; i++) { c.fillStyle = hash(i) > .5 ? 'rgba(120,50,30,.05)' : 'rgba(255,255,255,.07)'; c.fillRect(hash(i * 2) * 256, hash(i * 3) * 256, 2, 2); }
    B(70, 160, 40, 34, 'rgba(190,70,50,.2)'); B(186, 160, 40, 34, 'rgba(190,70,50,.2)'); B(128, 152, 24, 22, 'rgba(190,70,50,.16)'); B(128, 222, 46, 24, 'rgba(60,40,36,.12)');
    for (const s of [-1, 1]) { const x = 128 + s * 37, y = 116; B(x, y, 27, 17, 'rgba(80,36,26,.42)'); B(128 + s * 13, 168, 7, 5, 'rgba(40,12,8,.9)'); B(128 + s * 24, 160, 7, 14, 'rgba(90,40,28,.3)');
      c.strokeStyle = 'rgba(22,14,12,.9)'; c.lineWidth = 1.6; const up = f === 'shock' ? -10 : 0, tilt = f === 'grump' ? 9 : -2; for (let k = 0; k < 22; k++) { const t = k / 21, X = 128 + s * (17 + t * 42), Y = 96 + up + tilt * (1 - t) - Math.sin(t * 2.6) * 6; c.beginPath(); c.moveTo(X, Y + 3); c.lineTo(X + s * 6, Y - 3 + hash(k) * 2); c.stroke(); }
      if (f === 'cool') continue; const op = f === 'shock' ? 11 : f === 'sleepy' ? 0 : f === 'grin' ? 5 : f === 'grump' ? 6 : 7.5; c.save(); c.beginPath(); c.moveTo(x - 17, y + 1); c.quadraticCurveTo(x, y - op * 1.5, x + 17, y); c.quadraticCurveTo(x, y + op * 1.15, x - 17, y + 1); if (op) { c.clip(); c.fillStyle = '#e9e2dc'; c.fillRect(x - 20, y - 20, 40, 40); B(x, y - op, 20, 8, 'rgba(60,30,24,.6)'); c.fillStyle = '#26130c'; c.beginPath(); c.arc(x, y - .5, 7.6, 0, 7); c.fill(); c.fillStyle = '#060303'; c.beginPath(); c.arc(x, y - .5, 3.6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.95)'; c.beginPath(); c.arc(x + 2.6, y - 3, 1.7, 0, 7); c.fill(); } c.restore();
      c.strokeStyle = 'rgba(20,10,8,.92)'; c.lineWidth = op ? 3 : 3.6; c.beginPath(); c.moveTo(x - 18, y + 1); c.quadraticCurveTo(x, y - op * 1.5 + (op ? 0 : 8), x + 18, y); c.stroke(); c.strokeStyle = 'rgba(100,46,34,.45)'; c.lineWidth = 1.6; c.beginPath(); c.moveTo(x - 17, y - 7 - op * .6); c.quadraticCurveTo(x, y - 12 - op, x + 18, y - 6 - op * .4); c.stroke(); B(x, y + 15, 18, 7, 'rgba(80,36,30,.28)'); }
    const my = 194; B(128, my + 14, 26, 7, 'rgba(70,28,20,.3)'); c.strokeStyle = 'rgba(110,50,36,.35)'; c.lineWidth = 2; for (const s of [-1, 1]) if (f === 'grin' || f === 'smile') { c.beginPath(); c.moveTo(128 + s * 30, 168); c.quadraticCurveTo(128 + s * 46, 182, 128 + s * 42, 200); c.stroke(); }
    if (f === 'shock') { c.fillStyle = '#b56a5c'; c.beginPath(); c.ellipse(128, my + 4, 17, 21, 0, 0, 7); c.fill(); c.fillStyle = '#2a0d0c'; c.beginPath(); c.ellipse(128, my + 4, 12, 16, 0, 0, 7); c.fill(); c.fillStyle = '#e8e0d6'; c.fillRect(119, my - 11, 18, 5); }
    else if (f === 'grin' || f === 'cool') { c.fillStyle = '#b4685a'; c.beginPath(); c.moveTo(94, my - 5); c.quadraticCurveTo(128, my - 8, 162, my - 5); c.quadraticCurveTo(128, my + 30, 94, my - 5); c.fill(); c.save(); c.beginPath(); c.moveTo(99, my - 3); c.quadraticCurveTo(128, my - 3, 157, my - 3); c.quadraticCurveTo(128, my + 19, 99, my - 3); c.clip(); c.fillStyle = '#efe8dc'; c.fillRect(90, my - 8, 80, 30); c.strokeStyle = 'rgba(120,90,80,.35)'; c.lineWidth = 1; for (let k = -4; k < 5; k++) { c.beginPath(); c.moveTo(128 + k * 7 - 3.5, my - 6); c.lineTo(128 + k * 7 - 3.5, my + 14); c.stroke(); } c.restore(); }
    else { const b = f === 'grump' ? -7 : f === 'smile' ? 7 : 1; c.fillStyle = '#b06a5c'; c.beginPath(); c.moveTo(102, my - b * .7); c.quadraticCurveTo(128, my - 8 + b, 154, my - b * .7); c.quadraticCurveTo(128, my + 13 + b, 102, my - b * .7); c.fill(); c.strokeStyle = 'rgba(60,20,16,.85)'; c.lineWidth = 2; c.beginPath(); c.moveTo(102, my - b * .7); c.quadraticCurveTo(128, my + 1 + b, 154, my - b * .7); c.stroke(); }
  }
  const faces = {}; const faceMat = f => faces[f] ||= uber({ map: tex(256, 256, c => drawFace(c, f)) });
  const headAt = (az, ph, k = 1) => { // az 0 = front (+z), ph 0 = chin .. 1 = crown
    const el = (ph - .5) * PI, y = Math.sin(el), c = Math.cos(el), x = Math.sin(az) * c, z = Math.cos(az) * c, F = Math.max(0, z), jaw = smooth(.05, -.95, y), g = (cx, cy, sx, sy) => Math.exp(-((x - cx) ** 2 / sx + (y - cy) ** 2 / sy)) * (z > 0);
    let X = x * .078 * (1 - jaw * .24) * (1 + .06 * smooth(0, .6, y)), Y = y * .118, Z = z * (z > 0 ? .094 - .006 * jaw : .1);
    Z += g(0, -.1, .012, .03) * .02 + g(0, -.24, .02, .006) * .012 + g(0, .22, .25, .02) * .004 - (g(.42, .05, .03, .015) + g(-.42, .05, .03, .015)) * .009 + g(0, -.55, .06, .02) * .007 + g(0, -.9, .1, .03) * .012 - g(0, -.72, .08, .006) * .003 + F * jaw * .004; return [X * k, Y * k, Z * k];
  };
  const headUV = (_, __, x, y, z) => z < .012 ? [.02, .04] : [clamp(.5 + x / .168, .01, .99), clamp(.5 + y / .24, .01, .99)];
  function head(m, skin, { n = 26, hair = '#0d0b0c', style = 'short', uv = headUV, at = [0, 0, 0], k = 1 } = {}) {
    const F = k => (u, w) => { const a = headAt((u - .5) * PI * 2, w, k); return [a[0] + at[0], a[1] + at[1], a[2] + at[2]]; };
    m.grid(n, Math.round(n * .8), (u, w) => F(k)(u, w), X(skin, .5, 0, 0, .1), { wrap: true, uv: uv && ((a, b, x, y, z) => uv(a, b, (x - at[0]) / k, (y - at[1]) / k, (z - at[2]) / k)) });
    for (const s of [-1, 1]) m.add(sph(.02, 8), X(skin, .55, 0, 0, .1), { p: [at[0] + s * .077 * k, at[1] - .006, at[2] - .006], s: [.4 * k, 1.5 * k, .95 * k], r: [0, s * .4, 0] });
    if (hair) m.grid(n, Math.round(n * .8), (u, w, i, j) => { const a = headAt((u - .5) * PI * 2, w, k * (1.075 + (i * 7 + j * 3) % 5 * .007)); return [a[0] + at[0], a[1] + at[1] + .006, a[2] + at[2] - .006]; }, (i, j) => { const az = Math.abs(i / n - .5) * 2, ph = j / Math.round(n * .8); return ph > (az < .34 ? .76 : az < .5 ? .62 : style === 'long' ? .2 : .42) ? X(hair, .45, 0, 0, .8) : null; }, { wrap: true });
    if (style === 'long') m.tube([[at[0], at[1] + .02, at[2] - .07, .085, .04], [at[0], at[1] - .12, at[2] - .075, .095, .035], [at[0], at[1] - .26, at[2] - .07, .07, .02]], X(hair, .45, 0, 0, .8), { n: 10 });
    return m;
  }
  function hand(m, at, s, X1, { grip = false, k = 1, dir = [0, -1, 0] } = {}) { // relaxed hand hanging along -y, thumb forward
    const [x, y, z] = at; if (m.lite) return m.tube([[x, y, z, .022, .03], [x, y - .07, z + .006, .02, .042], [x - s * .01, y - .15, z + .01, .012, .03]], X1, { n: 5 });
    m.tube([[x, y, z, .024 * k, .03 * k], [x, y - .05 * k, z + .004, .016 * k, .042 * k], [x, y - .092 * k, z + .006, .012 * k, .04 * k]], X1, { n: 8, seg: 2 });
    for (let i = 0; i < 4; i++) { const Z = z + (-.028 + i * .019) * k, l = (i === 1 || i === 2 ? .074 : .06) * k; m.tube(grip ? [[x, y - .09 * k, Z, .0095 * k], [x - s * .03 * k, y - .115 * k, Z, .009 * k], [x - s * .048 * k, y - .085 * k, Z, .008 * k]] : [[x, y - .09 * k, Z, .0095 * k], [x - s * .006, y - .09 * k - l * .55, Z, .0088 * k], [x - s * .018, y - .09 * k - l, Z, .007 * k]], X1, { n: 6, seg: 2 }); }
    m.tube([[x - s * .004, y - .02 * k, z + .03 * k, .013 * k], [x - s * .022 * k, y - .055 * k, z + .05 * k, .011 * k], [x - s * .03 * k, y - .088 * k, z + .05 * k, .0085 * k]], X1, { n: 6, seg: 2 }); return m;
  }

  /* ---------- people: 1.68 m, about seven heads tall, facing +z ---------- */
  function human(m, { skin = '#9a6444', shirt = '#5b6a78', pants = '#2c313a', shoe = '#2a2826', hair = '#0d0b0c', style = 'short', sleeve = .5, sit = false, arms = [0, 1], reach = null, fat = 1, shorts = false, n = 10, hd = true, seed = 1 } = {}) {
    const C = X(shirt, .86, 0, 0, .55), P = X(pants, .9, 0, 0, .6), K = X(skin, .55, 0, 0, .14), h = sit ? -.36 : 0, sg = n > 8 ? 4 : 2;
    for (const s of [-1, 1]) {
      const hip = [s * .085, .9 + h, 0], kn = sit ? [s * .15, .56, .42] : [s * .1, .5, .025], an = sit ? [s * .15, .12, .4] : [s * .105, .09, -.01];
      if (shorts) m.tube([[...hip, .096, .1], [(hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2, (hip[2] + kn[2]) / 2, .086], [...kn, .074]], P, { n, seg: sg, wr: .03, cap: false }).tube([[...kn, .052], [kn[0], (kn[1] + an[1]) / 2 + .06, (kn[2] + an[2]) / 2 - .012, .05], [...an, .034]], K, { n, seg: sg });
      else m.tube([[...hip, .098, .104], [(hip[0] + kn[0]) / 2, (hip[1] + kn[1]) / 2, (hip[2] + kn[2]) / 2 + .012, .084], [...kn, .063], [kn[0], (kn[1] + an[1]) / 2, (kn[2] + an[2]) / 2 - .01, .06], [an[0], an[1] - .02, an[2], .05, .058]], P, { n, seg: sg, wr: .035 });
      m.tube([[an[0], .035, an[2] - .06, .036, .034], [an[0], .045, an[2] + .03, .044, .044], [an[0], .03, an[2] + .13, .045, .028], [an[0], .024, an[2] + .17, .034, .02]], X(shoe, .7, 0, 0, .7), { n: 8, seg: 2, ref: [0, 1, 0] });
    }
    m.tube([[0, .86 + h, 0, .13, .1], [0, .95 + h, 0, .146, .108]], P, { n: n + 4, seg: 1, ref: [0, 0, 1] });
    m.tube([[0, .815 + h, .004, .2 * fat, .156 * fat], [0, .9 + h, .006, .186 * fat, .144 * fat], [0, 1.03 + h, .01, .163 * fat, .124 * fat], [0, 1.17 + h, .012, .167, .12], [0, 1.29 + h, .004, .172, .108], [0, 1.365 + h, -.006, .15, .086], [0, 1.41 + h, -.01, .104, .068], [0, 1.44 + h, -.008, .066, .058]], C, { n: n + 8, seg: sg, wr: .026, ref: [0, 0, 1], cap: false });
    if (!m.lite) m.tube([...Array(13)].map((_, i) => { const a = i / 12 * PI * 2; return [Math.cos(a) * .064, 1.438 + h + Math.sin(a) * -.012, -.008 + Math.sin(a) * .056, .008, .011]; }), C, { n: 6, seg: 1, ref: [0, 1, 0], cap: false });
    m.tube([[0, 1.41 + h, -.012, .056], [0, 1.47 + h, -.002, .05], [0, 1.54 + h, .004, .05]], K, { n: 10, seg: 2 });
    for (const i of arms) { const s = i ? 1 : -1; limb(m, s, [s * .154, 1.345 + h, -.004], reach ? reach(s) : [[s * .222, 1.09 + h, -.035], [s * .212, .875 + h, .085]], { C, K, sleeve, n }); }
    if (hd) head(m, skin, { n: m.lite ? 10 : 18, hair, style, uv: null, at: [0, 1.6 + h, .012] }); return m;
  }
  function limb(m, s, a, [b, c], { C, K, sleeve = .5, n = 10, glove = null, grip = false, k = 1, fist = true }) {
    const L = (p, q, t) => [0, 1, 2].map(i => p[i] + (q[i] - p[i]) * t), end = sleeve > .95 ? c : sleeve > .5 ? L(b, c, (sleeve - .5) * 2) : L(a, b, sleeve * 2);
    m.tube([[...a, .052 * k], [...L(a, b, .5), .046 * k], [...b, .037 * k], [...L(b, c, .4), .036 * k], [...c, .026 * k]], K, { n, seg: 3 });
    m.tube(sleeve > .55 ? [[...a, .055 * k, .064 * k], [...L(a, b, .3), .056 * k, .062 * k], [...b, .049 * k], [...L(b, end, .5), .048 * k], [...end, .038 * k]] : [[...a, .054 * k, .064 * k], [...L(a, end, .45), .058 * k, .064 * k], [...end, .061 * k, .066 * k]], C, { n, seg: 3, wr: .04 });
    if (!fist) return m; const d = new THREE.Vector3(c[0] - b[0], c[1] - b[1], c[2] - b[2]).normalize(), Q = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, -1, 0), d), E = new THREE.Euler().setFromQuaternion(Q), h = M(m.lite); hand(h, [0, 0, 0], s, glove || K, { grip, k: k * .98 }); m.join(h, { p: c, r: [E.x, E.y, E.z] }); return m;
  }
  function ghostly(m, tint, glow, i) { // the same skin, seen by moonlight; shares the program of the living
    const c = keep(m.clone()); c.onBeforeCompile = m.onBeforeCompile; c.customProgramCacheKey = m.customProgramCacheKey; if (i !== 2) { c.color.multiply(col.set(tint)); c.emissive.set(glow); c.emissiveIntensity = .22; } return c;
  }
  /** helmet webbing measured on the wearer: in front of the ears, along the jaw, snug under the chin */
  function chinStrap(q, g) {
    g.updateWorldMatrix(true, false); g.updateMatrixWorld(true); const inv = new THREE.Matrix4().copy(g.matrixWorld).invert().multiply(q.mesh.matrixWorld), P = q.mesh.geometry.attributes.position, ix = q.mesh.geometry.index, skin = new Set(), V = [], v = new THREE.Vector3(), top = q.group.position.y + (q.J.head[1] + .075) * q.group.scale.x;
    const G = q.mesh.geometry.groups.filter(a => a.materialIndex === 1); for (const a of G) for (let i = a.start; i < a.start + a.count; i++) skin.add(ix ? ix.getX(i) : i);
    for (let i = 0; i < P.count; i++) { if (G.length && !skin.has(i)) continue; q.mesh.getVertexPosition(i, v).applyMatrix4(inv); if (v.y > top - .2 && v.y < top + .1 && Math.abs(v.x) < .12) V.push(v.clone()); }
    // chin: lowest skin near the middle that still belongs to the front of the face
    let zf = -1, chin = null; for (const p of V) if (Math.abs(p.x) < .012 && p.y < top - .06 && p.y > top - .15) zf = Math.max(zf, p.z); for (const p of V) if (Math.abs(p.x) < .012 && p.z > zf - .03 && p.y < top - .05 && p.y > top - .16 && (!chin || p.y < chin.y)) chin = p; if (!chin) return new THREE.Group();
    const A = new THREE.Vector3(0, top + .01, STRAP.ear), C = new THREE.Vector3(0, chin.y, chin.z + STRAP.chin), dn = C.clone().sub(A).normalize(), W = new THREE.Vector3(1, 0, 0).cross(dn).normalize(), o = A.clone().addScaledVector(dn, .04), N = 48, R = new Array(N + 1).fill(0), pts = [];
    for (const p of V) { const d = p.clone().sub(o); if (Math.abs(d.dot(W)) < .007) pts.push([d.x, d.dot(dn)]); }
    const lo = C.clone().sub(o).dot(dn), sup = a => { const s = Math.sin(a), c = Math.cos(a); let m = 0; for (const [x, y] of pts) if (y < lo + .012) m = Math.max(m, x * s + y * c); return m; }; // support function: a taut band is the hull of what it wraps
    const at = (a, off) => { const e = .02, h = (sup(a) + sup(-a)) / 2, dh = ((sup(a + e) + sup(-a - e)) - (sup(a - e) + sup(-a + e))) / 4 / e, s = Math.sin(a), c = Math.cos(a); return [s * (h + off) + c * dh, c * (h + off) - s * dh]; };
    const L = []; for (let i = 0; i <= 72; i++) L.push(at((i / 72 - .5) * 3.6, .0022)); for (let n = 0; n < 3; n++) for (let i = 1; i < 72; i++) L[i] = [(L[i - 1][0] + L[i][0] * 2 + L[i + 1][0]) / 4, (L[i - 1][1] + L[i][1] * 2 + L[i + 1][1]) / 4];
    const band = (m, u0, u1, hw, ht, c, n = 60) => m.grid(n, 10, (u, w) => { const t = (u0 + (u1 - u0) * u) * 72, i = Math.min(71, Math.floor(t)), k = t - i, x = L[i][0] + (L[i + 1][0] - L[i][0]) * k, y = L[i][1] + (L[i + 1][1] - L[i][1]) * k, j0 = L[Math.max(0, i - 1)], j1 = L[Math.min(72, i + 2)], tx = j1[0] - j0[0], ty = j1[1] - j0[1], l = Math.hypot(tx, ty) || 1, nx = -ty / l, ny = tx / l, sg = nx * x + ny * y > 0 ? 1 : -1, a = w * PI * 2, sq = z => Math.sign(z) * Math.abs(z) ** .5, pw = sq(Math.cos(a)) * hw, pt = sq(Math.sin(a)) * ht * sg, X0 = x + nx * pt, Y0 = y + ny * pt; return [o.x + X0, o.y + dn.y * Y0 + W.y * pw, o.z + dn.z * Y0 + W.z * pw]; }, c, { flip: false });
    const m = M(); band(m, 0, 1, .0078, .0016, X('#15161a', .85, 0, 0, .6)); band(m, .60, .665, .0105, .0042, X('#2b2d33', .35, 0, 0, .8), 6); band(m, .615, .65, .006, .0052, X('#c23a24', .4, 0, 0, .8), 4); return mesh(m.build());
  }
  const STRAP = { ear: .03, chin: -.022 };
  /** group with a swappable face and one free arm (pivot at the shoulder, hanging along -y) */
  function person({ skin = '#b57f5b', face = 'smile', extra, armProp, scale = 1, hair = '#0d0b0c', style, shirt = '#5b6a78', sleeve = .5, n = 12, real, bald, tint, glow = '#1d4f4c', ...o } = {}) {
    const g = new THREE.Group(), b = M(); human(b, { skin, shirt, hair, sleeve, n, arms: [0], hd: false, ...o }); b.fitted = !!real; extra?.(b); g.add(mesh(b.build()));
    const hm = M(); head(hm, skin, { n: 34, hair, style }); const f = mesh(hm.build(), faceMat(face)); f.position.set(0, 1.6 + (o.sit ? -.36 : 0), .012); g.add(f);
    const a = M(); limb(a, 1, [0, 0, 0], [[.04, -.258, -.03], [.03, -.475, .085]], { C: X(shirt, .86, 0, 0, .55), K: X(skin, .55, 0, 0, .14), sleeve, n }); armProp?.(a); const arm = mesh(a.build()); arm.position.set(.154, 1.345 + (o.sit ? -.36 : 0), -.004); g.add(arm);
    const sh = shade(.95, .8); g.add(sh); g.scale.setScalar(scale); g.userData = { face: f, arm, shade: sh, setFace(n) { f.material = faceMat(n); } };
    if (real) loadPerson(real).then(d => { // a real head on the costumed body
      const q = new Person(d), hide = new THREE.MeshBasicMaterial({ visible: false }), hair = bald && d.mats.length > 2; q.mesh.material = d.mats.map((m, i) => i === 0 || (hair && i === 2) ? hide : tint ? ghostly(lit(m, .62), tint, glow, i) : lit(m, .62)); q.mesh.castShadow = false;
      const K = bald ? .97 : 1.04, y = 1.605 + (o.sit ? -.36 : 0); q.group.scale.setScalar(K); q.group.position.set(0, y - (q.J.head[1] + .075) * K, -q.J.head[2] * K + .0); f.visible = false; g.add(q.group); if (b.strapped) g.add(g.userData.strap = chinStrap(q, g));
      const F = { smile: { smile: .7, cheek: .35 }, grin: { smile: 1.1, cheek: .7, browUp: .35, upper: .3 }, grump: { browDown: .8, frown: .6, press: .3 }, cool: { smile: .25, browDown: .25 }, sleepy: { blink: .55, smile: .3, browIn: .3 }, shock: { wide: .9, browUp: .8, jaw: .35 } };
      g.userData.setFace = n => { q.w.fill(0); const e = F[n] || F.smile; for (const k in e) q.w[q.k[k]] = e[k]; }; g.userData.setFace(g.userData.faceName || face); g.userData.real = q;
    }, () => {}); const old = g.userData.setFace; g.userData.setFace = n => { g.userData.faceName = n; old(n); };
    return g;
  }
  /** open-face helmet around a head centred at p */
  function helmet(m, c, p = [0, 1.6, .012], { visor = true, k = 1 } = {}) {
    const H = (j, o) => (u, w) => { const az = (u - .5) * PI * 2, el = -.62 + w * 2.19, r = o * k, cz = Math.cos(az); return [p[0] + Math.sin(az) * Math.cos(el) * .128 * r, p[1] + .022 + Math.sin(el) * .142 * r, p[2] - .006 + cz * Math.cos(el) * (cz > 0 ? .138 : .15) * r]; };
    m.grid(28, 18, H(0, 1), (i, j) => { const az = Math.abs(i / 28 - .5) * 2; return az < .34 && j < 10 ? null : X(c, .27, 0, 0, .8); }, { wrap: true, flip: false }); m.grid(28, 18, H(0, .93), (i, j) => Math.abs(i / 28 - .5) * 2 < .34 && j < 10 ? null : X('#0b0b0c', .95, 0, 0, .3), { wrap: true, flip: true });
    m.tube([...Array(15)].map((_, i) => { const a = (-.34 + i / 14 * .68) * PI; return [p[0] + Math.sin(a) * .131 * k * Math.cos(.6), p[1] + .022 + .142 * k * Math.sin(.6), p[2] - .006 + Math.cos(a) * .141 * k * Math.cos(.6), .006 * k]; }), S.black, { n: 6, seg: 1 });
    m.grid(28, 1, (u, w) => { const az = (u - .5) * PI * 2, el = -.6 - w * .07, cz = Math.cos(az), r = 1.012 * k; return [p[0] + Math.sin(az) * Math.cos(el) * .128 * r, p[1] + .022 + Math.sin(el) * .142 * r, p[2] - .006 + cz * Math.cos(el) * (cz > 0 ? .138 : .15) * r]; }, (i) => Math.abs(i / 28 - .5) * 2 < .34 ? null : S.black, { wrap: true, flip: false });
    m.tube([...Array(9)].map((_, i) => { const e = -.55 + i / 8 * 2.1; return [p[0], p[1] + .022 + Math.sin(e) * .1425 * k, p[2] - .006 - Math.cos(e) * .1505 * k, .005, .0016]; }), X('#1a1712', .5, 0, 0, .8), { n: 4, seg: 2, ref: [1, 0, 0] });
    for (const e of [10 / 28, 19 / 28]) { const rim = f => m.grid(12, 1, (u, w) => H(0, 1.004 - w * .08)(e, u * 10 / 18), S.black, { flip: f }); rim(false); rim(true); m.tube([...Array(9)].map((_, i) => [...H(0, .985)(e, i / 8 * 10 / 18), .0062 * k]), S.black, { n: 6, seg: 1 }); }
    if (visor) m.grid(14, 5, (u, w) => { const a = (-.36 + u * .72) * PI, el = .62 + w * .62; return [p[0] + Math.sin(a) * .142 * k * Math.cos(el), p[1] + .03 + .156 * k * Math.sin(el), p[2] + Math.cos(a) * .158 * k * Math.cos(el)]; }, X('#101418', .08, 0, 0, .25), { flip: false });
    for (const s of [-1, 1]) m.add(cyl(.018, .018, .012, 10), S.black, { p: [p[0] + s * .128 * k, p[1] + .03, p[2] + .02], r: [0, 0, PI / 2] });
    if (m.fitted) m.strapped = true; else for (const s of [-1, 1]) m.tube([[p[0] + s * .1 * k, p[1] - .05, p[2] + .01, .007, .003], [p[0] + s * .075, p[1] - .1, p[2] + .045, .007, .003], [p[0], p[1] - .132, p[2] + .07, .007, .003]], S.black, { n: 5, seg: 2 });
    return m;
  }

  /* ---------- vehicles: rear faces +z, built from horizontal outlines ---------- */
  // level: [y, half width, z rear, z front]; corner radius r, bow = plan curvature of the tail
  function outline(q, r, bow) {
    const K = []; for (let i = 0; i < q.e; i++) K.push(['rear', i / q.e]); for (let i = 0; i < q.c; i++) K.push(['rc', i / q.c]); for (let i = 0; i < q.s; i++) K.push(['side', i / q.s]); for (let i = 0; i < q.f; i++) K.push(['fc', i / q.f]); K.push(['front', 0], ['front', 1]);
    const half = K.map(([k, t], i) => ({ k, t, i })), all = [...half.map(h => ({ ...h, s: 1 })), ...half.slice(0, -1).reverse().map(h => ({ ...h, s: -1 }))];
    const pt = (h, [y, a, zr, zf], fy, o = 0) => { const R = Math.min(r, a * .7, (zr - zf) * .3); let x, z; if (h.k === 'rear') { x = h.t * (a - R); z = zr; } else if (h.k === 'rc') { x = a - R + Math.sin(h.t * PI / 2) * R; z = zr - R + Math.cos(h.t * PI / 2) * R; } else if (h.k === 'side') { x = a; z = zr - R + (zf + R - zr + R) * h.t; } else if (h.k === 'fc') { x = a - R + Math.cos(h.t * PI / 2) * R; z = zf + R - Math.sin(h.t * PI / 2) * R; } else { x = (a - R) * (1 - h.t); z = zf; } if (z > 0) z -= bow * (x / a) ** 2; return [x * h.s, fy ? fy(y, z) : y, z]; };
    return { all, pt };
  }
  function shell(m, q, L, surf, { r = .34, bow = .07, fy = null } = {}) { const o = outline(q, r, bow), n = o.all.length - 1; return m.grid(n, L.length - 1, (_, __, i, j) => o.pt(o.all[i], L[j], fy), typeof surf === 'function' ? (i, j) => { const a = o.all[i], b = o.all[i + 1]; return surf(a.s > 0 && b.s > 0 ? a : b, j, a); } : surf, { wrap: true, flip: false }); }
  const HI = { e: 4, c: 7, s: 10, f: 4 }, LO = { e: 2, c: 2, s: 5, f: 1 };
  function wheel(m, q, x, z, r = .32, w = .2) {
    const s = Math.sign(x), hi = q === HI; m.add(cyl(r, r, w * .7, hi ? 22 : 9), S.rubber, { p: [x, r, z], r: [0, 0, PI / 2] }); if (hi) m.add(cyl(r * .94, r * .94, w, 22), S.rubber, { p: [x, r, z], r: [0, 0, PI / 2] });
    m.add(cyl(r * .64, r * .64, w + .012, hi ? 18 : 7), X('#2b2c2e', .6, .5, 0, .8), { p: [x, r, z], r: [0, 0, PI / 2] }); if (hi) { for (let i = 0; i < 5; i++) m.add(box(.016, r * .56, .05), X('#8e9094', .35, .8, 0, .7), { p: [x + s * (w / 2 + .006), r + Math.cos(i * 1.2566) * r * .32, z + Math.sin(i * 1.2566) * r * .32], r: [i * 1.2566, 0, 0] }); m.add(tor(r * .62, .014, 6.2832, 18), X('#9a9ca0', .35, .8, 0, .6), { p: [x + s * (w / 2 + .004), r, z], r: [0, PI / 2, 0] }); }
  }
  const arch = (m, x, z, r) => { m.add(cyl(r, r, .02, 20), X('#08080a', .95, 0, 0, .2), { p: [x, r * .9, z], r: [0, 0, PI / 2] }); };
  const plate = (m, i, y, z, w = .34) => m.add(rbox(w + .03, w * .44 + .03, .02, .006, 1), S.black, { p: [0, y, z] }).add(quad(w, w * .44), X('#ffffff', .45, 0, .35, .4), { p: [0, y, z + .012], uv: DEC.plate(i) });
  const lamps = (m, q, L, pick, o) => { shell(m, q, L, (h, j) => pick(h, j), o); };
  function sedan(m, q, { P = S.paint, T = P, taxi = false, suv = 0, pl = 0 } = {}) {
    const hi = q === HI, u = suv, O = { r: .36, bow: .09, fy: (y, z) => y - Math.max(0, y - .55) * smooth(-.75, -2.15, z) * .42 };
    const L = [[.17, .74, 1.98, -2.02], [.24, .84, 2.15, -2.17], [.42, .88, 2.22, -2.22], [.55, .885, 2.2, -2.21], [.585, .872, 2.15, -2.17], [.7, .895, 2.145, -2.12], [.84 + u * .1, .9, 2.12, -2.04], [.93 + u * .14, .875, 2.09, -1.95], [.985 + u * .16, .82, 2.02, -1.8], [1.005 + u * .16, .7, 1.86, -1.6], [1.01 + u * .16, .3, 1.2, -1]].map(a => [a[0] + u * .1, a[1] * (1 + u * .02), a[2], a[3]]);
    shell(m, q, L, (h, j) => j < 1 ? X('#101113', .8, 0, 0, .8) : j === 3 ? X('#0c0c0e', .7, 0, 0, .4) : P, O);
    const by = 1 + u * .24, G = u ? [[by, .78, 2.0, -1.2], [by + .07, .76, 1.97, -1.05], [by + .34, .68, 1.78, -.62], [by + .43, .64, 1.66, -.42], [by + .49, .54, 1.5, -.2], [by + .51, .2, .9, .2]] : [[.99, .77, 1.7, -1.22], [1.05, .74, 1.56, -1.08], [1.29, .645, 1.08, -.62], [1.385, .6, .86, -.42], [1.44, .5, .66, -.22], [1.462, .2, .45, .05]];
    shell(m, q, G, (h, j) => j < 1 || j > 2 ? T : h.k === 'rear' || h.k === 'front' || h.k === 'fc' && h.t > .6 ? S.glass : h.k === 'side' ? (hi ? h.i === 11 || h.i === 16 || h.i === 20 : h.t === 0) ? T : S.glass : h.k === 'rc' && h.t < .3 ? S.glass : T, { r: .2, bow: .12 });
    const a = u ? 2.0 : 1.47, b = u ? 1.86 : 1.0, y0 = u ? by + .09 : 1.1, y1 = u ? by + .35 : 1.33; m.quad4([-.56, y0, a], [.56, y0, a], [.47, y1, b], [-.47, y1, b], X('#ffffff', .08, 0, .3, .1), DEC.inside);
    const y = .72 + u * .16, lL = [[y - .02, .902, 2.14, -2], [y, .918, 2.165, -2], [y + .07, .922, 2.165, -2], [y + .1, .922, 2.16, -2], [y + .16, .916, 2.145, -2], [y + .18, .892, 2.11, -2]], far = h => h.k === 'rc' && h.t < (hi ? .95 : 1) || h.k === 'rear' && h.t > .6;
    lamps(m, q, lL, (h, j) => far(h) ? j === 2 && h.k === 'rc' ? S.core : h.k === 'rear' && j === 1 ? X('#d8d8d8', .15, 0, .2, 0) : j === 0 || j === 4 ? X('#3a0604', .2, 0, .4, 0) : S.red : null, { r: .36, bow: .09 });
    plate(m, pl, .8 + u * .1, 2.142);
    for (const s of [-1, 1]) { if (!hi) { wheel(m, q, s * .8, 1.32, .315 + u * .04); wheel(m, q, s * .8, -1.34, .315 + u * .04); } if (hi) { arch(m, s * .884, 1.32, .365 + u * .03); arch(m, s * .884, -1.34, .365 + u * .03); wheel(m, q, s * .815, 1.32, .315 + u * .04, .17); wheel(m, q, s * .815, -1.34, .315 + u * .04, .17); }
      m.add(rbox(.17, .12, .09, .03, 1), P, { p: [s * .99, 1.02 + u * .2, -.72], r: [0, s * .15, 0] }); if (hi) { m.add(quad(.124, .078), X('#7f93a6', .08, 1, 0, .45), { p: [s * (.99 + .0070), 1.02 + u * .2, -.6735], r: [0, s * .15, 0] }); m.add(box(.004, .5, .008), S.black, { p: [s * .897, .7, .42] }).add(box(.004, .5, .008), S.black, { p: [s * .897, .7, -.6] }).add(rbox(.02, .025, .16, .008, 1), S.chrome, { p: [s * .905, .84 + u * .1, .28] }).add(box(.01, .014, 2.6), S.chrome, { p: [s * .79, 1.0 + u * .25, .15] }).add(rbox(.14, .035, .02, .006, 1), X('#7a0d08', .2, 0, .5, 0), { p: [s * .62, .36, 2.19], r: [0, s * .12, 0] }); } }
    if (hi) { m.add(rbox(.62, .022, .02, .006, 1), S.chrome, { p: [0, .9 + u * .13, 2.1] }).add(box(1.3, .006, .01), S.black, { p: [0, .62, 2.135] }).add(box(.4, .03, .01), S.core, { p: [0, u ? by + .42 : 1.36, u ? 1.8 : .96] }).add(quad(.15, .05), X('#fff', .5, 0, 0, .3), { p: [-.46, .64 + u * .1, 2.16], uv: DEC.tail }); for (const s of [-1, 1]) m.add(box(.006, .34, .01), S.black, { p: [s * .62, .78, 2.105], r: [-.06, 0, 0] }); m.add(cyl(.03, .03, .12, 10), S.steel, { p: [.5, .23, 2.14], r: [PI / 2, 0, 0] }); }
    if (taxi) { m.add(rbox(.62, .17, .14, .03, 1), X('#e9dda0', .4, 0, .4, .4), { p: [0, 1.56, .12] }); for (const s of [1, -1]) m.add(quad(.58, .14), X('#ffffff', .5, 0, 1.7, .2), { p: [0, 1.56, .12 + s * .072], r: [0, s > 0 ? 0 : PI, 0], uv: DEC.taxi }); if (hi) for (const s of [-1, 1]) m.add(quad(.7, .17), X('#fff', .5, 0, 0, .4), { p: [s * .9, .66, -.1], r: [0, s * PI / 2, 0], uv: DEC.taxi }); }
    return m;
  }
  function van(m, q) {
    const P = S.paint, L = [[.24, .78, 2.12, -2.2], [.3, .88, 2.28, -2.32], [.5, .915, 2.34, -2.36], [.6, .91, 2.3, -2.33], [.95, .925, 2.3, -2.3], [1.2, .92, 2.29, -2.2], [1.24, .915, 2.285, -2.16], [1.72, .865, 2.23, -1.62], [1.78, .85, 2.22, -1.55], [1.95, .8, 2.14, -1.3], [2.03, .66, 1.95, -1.05], [2.06, .2, 1, 0]];
    shell(m, q, L, (h, j) => j < 1 ? X('#0f1012', .8, 0, 0, .8) : j === 2 ? S.black : j === 6 ? (h.k === 'rear' && h.t < .9 || h.k === 'side' && h.t > 0 && h.i !== 15 && h.i !== 18 || h.k === 'front' || h.k === 'fc' ? S.glass : P) : P, { r: .22, bow: .05 });
    m.quad4([-.62, 1.28, 2.29], [.62, 1.28, 2.29], [.58, 1.68, 2.245], [-.58, 1.68, 2.245], X('#fff', .08, 0, .3, .1), DEC.inside);
    for (const s of [-1, 1]) { m.add(rbox(.13, .4, .07, .025, 1), S.red, { p: [s * .845, .98, 2.25], r: [0, s * .5, 0] }).add(rbox(.07, .12, .05, .015, 1), S.core, { p: [s * .835, 1.02, 2.285], r: [0, s * .5, 0] }).add(rbox(.07, .08, .05, .015, 1), S.amber, { p: [s * .835, .85, 2.285], r: [0, s * .5, 0] }); if (q !== HI) wheel(m, q, s * .81, 1.4, .33); wheel(m, q, s * .81, -1.5, .33); if (q === HI) { arch(m, s * .915, 1.4, .375); wheel(m, q, s * .84, 1.4, .33, .17); } m.add(rbox(.15, .26, .08, .03, 1), S.black, { p: [s * 1.04, 1.25, -1.75] }); }
    plate(m, 1, .72, 2.335); m.add(quad(.8, .17), X('#fff', .5, 0, 0, .3), { p: [0, 1.1, 2.312], uv: DEC.tail }); if (q === HI) m.add(box(.006, 1.3, .012), S.black, { p: [0, 1.0, 2.318] }).add(rbox(1.5, .05, .12, .015, 1), S.steel, { p: [0, .34, 2.36] }).add(box(.42, .03, .02), S.core, { p: [0, 1.83, 2.215] }); return m;
  }
  function truckBase(m, q, P, bed) {
    const L = [[.36, .78, 2.2, -2.2], [.46, .87, 2.3, -2.34], [.62, .895, 2.3, -2.36], [.85, .9, 2.3, -2.3], [1.0, .89, 2.29, -2.2], [1.05, .86, 2.27, -2.1]];
    shell(m, q, L, (h, j) => j < 1 ? X('#101113', .8, 0, 0, .9) : P, { r: .1, bow: .01, fy: (y, z) => y - Math.max(0, y - .7) * smooth(-1.3, -2.3, z) * .4 });
    m.add(box(1.6, .03, 2.3), X('#17181a', .8, .2, 0, .9), { p: [0, .86, 1.08] }).add(box(1.7, .04, 1.9), P, { p: [0, 1.02, -1.35], r: [-.07, 0, 0] });
    for (const s of [-1, 1]) m.add(box(.05, .2, 2.32), P, { p: [s * .85, .97, 1.1] }); m.add(box(1.7, .2, .05), P, { p: [0, .97, 2.26] });
    shell(m, q, [[1.0, .78, -.1, -1.35], [1.08, .77, -.12, -1.25], [1.42, .68, -.2, -.85], [1.52, .65, -.24, -.7], [1.59, .52, -.34, -.6], [1.6, .2, -.4, -.5]].map(a => [a[0] + .04, ...a.slice(1)]), (h, j) => j === 1 && (h.k === 'rear' && h.t < .9 || h.k === 'side' && h.t > .05 || h.k === 'front') ? S.glass : P, { r: .12, bow: 0 });
    for (const s of [-1, 1]) { m.add(rbox(.12, .3, .06, .02, 1), S.red, { p: [s * .83, .84, 2.29] }).add(rbox(.07, .09, .04, .012, 1), S.core, { p: [s * .83, .9, 2.31] }).add(rbox(.07, .06, .04, .012, 1), S.amber, { p: [s * .83, .75, 2.31] }); if (q !== HI) wheel(m, q, s * .79, 1.35, .37, .23); wheel(m, q, s * .79, -1.5, .37, .23); if (q === HI) { arch(m, s * .9, 1.35, .42); wheel(m, q, s * .825, 1.35, .37, .18); } m.add(rbox(.16, .2, .07, .03, 1), S.black, { p: [s * 1.0, 1.16, -1.1] }); }
    m.add(rbox(1.75, .13, .12, .03, 1), S.steel, { p: [0, .5, 2.36] }); plate(m, 2, .66, 2.32); if (q === HI) m.add(quad(1.0, .19), X('#fff', .5, 0, 0, .5), { p: [0, .92, 2.305], uv: DEC.tail }).add(cyl(.028, .028, .1, 8), S.steel, { p: [.55, .36, 2.3], r: [PI / 2, 0, 0] }); return m;
  }
  function pickup(m, q) {
    truckBase(m, q, S.paint); const hi = q === HI; for (const s of [-1, 1]) for (const z of [.15, .85, 1.55, 2.2]) m.add(box(.024, .5, .024), X('#4a4d50', .5, .6, 0, .9), { p: [s * .84, 1.3, z] }); for (const s of [-1, 1]) for (const y of [1.28, 1.52]) m.add(box(.02, .024, 2.1), X('#4a4d50', .5, .6, 0, .9), { p: [s * .84, y, 1.18] });
    const G = hi ? durian() : null; for (let i = 0; i < 26; i++) { const a = i % 5 - 2, b = (i / 5 | 0), top = i > 19, c = ['#3f4a17', '#57511a', '#333f14'][i % 3], o = { p: [a * .31 + (b % 2) * .06, 1.06 + (top ? .23 : 0) + hash(i) * .05, .32 + (top ? .5 + (i % 5) * .2 : b * .42)], s: [1, .95, 1.25].map(k => k * (.9 + hash(i + 3) * .2)), r: [hash(i) * 3, hash(i + 1) * 6, 0] }; hi ? m.join(G[i % 3], o) : m.add(sph(.155, 5), X(c, .9, 0, 0, .9), o); } return m;
  }
  function durian() { return ['#3f4a17', '#57511a', '#333f14'].map(c => { const m = M(); return m.grid(16, 10, (u, w, i, j) => { const a = u * PI * 2, e = (w - .5) * PI, r = .145 * (1 + ((i + j) % 2 ? .24 : -.02) * Math.cos(e)); return [Math.cos(a) * Math.cos(e) * r, Math.sin(e) * r, Math.sin(a) * Math.cos(e) * r]; }, X(c, .85, 0, 0, .8), { wrap: true }); }); }
  function song(m, q) {
    const R = X('#8e1a17', .3, .05, 0, .6); truckBase(m, q, R); const hi = q === HI; m.add(rbox(1.78, .08, 2.6, .03, 1), R, { p: [0, 1.98, 1.02] }).add(box(1.7, .02, 2.5), X('#c8c4b8', .8, 0, .25, .8), { p: [0, 1.935, 1.02] }).add(box(1.0, .04, .05), S.tube, { p: [0, 1.91, 1.0] }).add(quad(1.5, .2), X('#fff', .5, 0, .9, .3), { p: [0, 1.99, 2.335], uv: DEC.bus });
    for (const s of [-1, 1]) { for (const z of [-.1, 1.0, 2.2]) m.add(cyl(.02, .02, 1, 6), S.chrome, { p: [s * .84, 1.46, z] }); m.add(box(.3, .06, 2.1), X('#3a2c28', .6, 0, 0, .6), { p: [s * .66, 1.08, 1.1] }); for (let k = 0; k < 3; k++) { const o = { p: [s * .7, .56, .35 + k * .68], r: [0, -s * PI / 2, 0], s: .93 }, i = k * 2 + (s + 1) / 2; if (hi) { const h = M(true); human(h, { sit: true, n: 6, shirt: ['#5f7186', '#8a4a45', '#b7ab90', '#3f5a4a', '#77705e', '#86869a'][i], pants: '#262a33', skin: ['#9a6444', '#8a5638', '#b07a56'][i % 3], style: i % 2 ? 'long' : 'short' }); m.join(h, o); } else m.add(box(.34, .55, .24), X(['#5f7186', '#8a4a45', '#b7ab90'][k], .9), { p: [s * .68, 1.35, .35 + k * .68] }).add(sph(.11, 6), X('#3a241a', .6), { p: [s * .66, 1.74, .35 + k * .68] }); } } return m;
  }
  function tuk(m = M(), q = HI) {
    const B = X('#123f78', .25, .1, 0, .6), Y = X('#b98d18', .35, .05, 0, .6), hi = q === HI; shell(m, q, [[.3, .5, 1.3, -.95], [.36, .6, 1.38, -1.05], [.62, .63, 1.4, -1.05], [.78, .63, 1.38, -.95], [.8, .6, 1.34, -.9]], (h, j) => j < 1 ? S.dark : j === 2 && h.k === 'side' ? Y : B, { r: .12, bow: .03 });
    m.add(box(1.12, .03, 2.1), X('#26221e', .9, 0, 0, .9), { p: [0, .81, .2] }).add(rbox(1.12, .14, .5, .05, 1), X('#5d1a1e', .45, 0, 0, .6), { p: [0, .93, .78] }).add(rbox(1.12, .48, .12, .05, 1), X('#5d1a1e', .45, 0, 0, .6), { p: [0, 1.2, 1.08], r: [-.14, 0, 0] });
    m.grid(8, 10, (u, w) => [(u - .5) * 1.36, 1.93 + Math.cos((u - .5) * PI) * .09 - Math.abs(w - .5) ** 3 * .2, 1.4 - w * 2.5], X('#1d4f86', .7, 0, 0, .9)); m.grid(8, 10, (u, w) => [(u - .5) * 1.35, 1.91 + Math.cos((u - .5) * PI) * .09 - Math.abs(w - .5) ** 3 * .2, 1.4 - w * 2.5], X('#8f8a78', .9, 0, .12, .9), { flip: true });
    for (const s of [-1, 1]) { m.tube([[s * .6, .8, 1.3, .016], [s * .62, 1.4, 1.3, .016], [s * .64, 1.93, 1.3, .016]], S.chrome, { n: 6, seg: 2 }).tube([[s * .56, .8, -.6, .016], [s * .58, 1.4, -.75, .016], [s * .64, 1.93, -1.0, .016]], S.chrome, { n: 6, seg: 2 }).tube([[s * .6, 1.22, 1.25, .013], [s * .61, 1.2, .5, .013], [s * .6, .95, .35, .013]], S.chrome, { n: 6, seg: 2 }); m.add(box(.02, .16, 2.3), Y, { p: [s * .66, 1.86, .2] }).add(box(.018, .018, 2.2), X(s > 0 ? '#58d8ff' : '#ff4a8a', .3, 0, 3.4, 0), { p: [s * .66, 1.77, .2] }).add(rbox(.1, .13, .05, .015, 1), S.red, { p: [s * .5, .68, 1.4] }).add(rbox(.06, .05, .05, .01, 1), S.core, { p: [s * .5, .7, 1.415] }).add(rbox(.1, .05, .04, .01, 1), S.amber, { p: [s * .5, .57, 1.4] }); wheel(m, q, s * .52, .9, .25, .14); }
    m.add(box(1.28, .17, .03), Y, { p: [0, 1.87, 1.39] }).add(quad(1.0, .15), X('#fff', .5, 0, 1.3, .2), { p: [0, 1.87, 1.41], uv: DEC.tail }); plate(m, 3, .5, 1.42, .24); wheel(m, q, 0.001, -1.2, .25, .12); m.add(rbox(.42, .5, .3, .08, 1), B, { p: [0, .7, -1.12] });
    const h = M(!hi); human(h, { sit: true, n: hi ? 9 : 6, shirt: '#7d8a72', pants: '#2b2d34', hd: true, reach: s => [[s * .26, .84, .16], [s * .22, .78, .42]], hair: '#141112' }); m.join(h, { p: [0, .42, -.28], r: [0, PI, 0] }); return m;
  }
  function bus(m, q) {
    const R = X('#8d2019', .3, .05, 0, .75), C = X('#b5a98c', .35, .05, 0, .8), L = [[.35, 1.05, 5.05, -5.1], [.42, 1.18, 5.2, -5.25], [1.0, 1.22, 5.25, -5.3], [1.5, 1.22, 5.24, -5.3], [1.58, 1.215, 5.24, -5.28], [2.4, 1.19, 5.2, -5.2], [2.5, 1.18, 5.19, -5.16], [2.85, 1.12, 5.1, -5.05], [2.98, .95, 4.9, -4.8], [3.0, .2, 1, -1]];
    shell(m, q, L, (h, j) => j < 1 ? S.dark : j < 3 ? R : j === 4 && h.k === 'side' ? S.dark : j === 4 && (h.k === 'rear' || h.k === 'front') ? S.glass : C, { r: .16, bow: .03 });
    m.quad4([-.9, 1.62, 5.235], [.9, 1.62, 5.235], [.88, 2.36, 5.21], [-.88, 2.36, 5.21], X('#fff', .1, 0, .42, .3), DEC.win).add(quad(1.5, .3), X('#fff', .5, 0, 1.2, .3), { p: [0, 2.62, 5.185], uv: DEC.bus }).add(quad(1.7, .6), X('#fff', .55, 0, .12, .6), { p: [0, 1.22, 5.262], uv: DEC.ad });
    for (let i = 0; i < 8; i++) m.add(box(1.2, .025, .03), S.black, { p: [0, .55 + i * .042, 5.25] }); for (const s of [-1, 1]) { m.add(cyl(.085, .085, .05, 14), S.red, { p: [s * 1.0, 1.15, 5.24], r: [PI / 2, 0, 0] }).add(cyl(.045, .045, .06, 10), S.core, { p: [s * 1.0, 1.15, 5.242], r: [PI / 2, 0, 0] }).add(cyl(.085, .085, .05, 14), S.amber, { p: [s * 1.0, .93, 5.24], r: [PI / 2, 0, 0] }).add(cyl(.06, .06, .05, 12), S.red, { p: [s * 1.0, 2.72, 5.12], r: [PI / 2, 0, 0] }); wheel(m, q, s * 1.06, 2.9, .48, .3); wheel(m, q, s * 1.06, -3.2, .48, .3); for (let k = 0; k < 8; k++) m.add(quad(1.0, .74), X('#ffffff', .12, 0, hash(k + s * 3) > .3 ? .85 : .25, .35), { p: [s * 1.212, 2.0, 4.15 - k * 1.16], r: [0, s * PI / 2, 0], uv: DEC.win }); }
    m.add(rbox(2.36, .24, .16, .05, 1), S.dark, { p: [0, .48, 5.24] }); plate(m, 0, .8, 5.29, .4); m.add(tor(.06, .02), S.dark, { p: [-.8, .4, 5.25] }); return m;
  }
  const G1 = X('#0c5a2c', .22, .1, 0, .4), Y1 = X('#d19a06', .22, .08, 0, .35);
  const CARS = {
    sedan: { len: 4.4, w: 1.8, make: (m, q) => sedan(m, q, { pl: 1 }) }, suv: { len: 4.4, w: 1.84, make: (m, q) => sedan(m, q, { suv: 1, pl: 2 }) }, taxi: { len: 4.4, w: 1.8, make: (m, q) => sedan(m, q, { taxi: true }) }, taxi2: { len: 4.4, w: 1.8, baked: true, make: (m, q) => sedan(m, q, { taxi: true, P: G1, T: Y1, pl: 3 }) },
    van: { len: 4.7, w: 1.84, make: van }, pickup: { len: 4.7, w: 1.8, make: pickup }, tuk: { len: 2.8, w: 1.3, baked: true, make: tuk }, song: { len: 4.7, w: 1.8, baked: true, make: song }, bus: { len: 10.5, w: 2.4, baked: true, make: bus },
  };

  /* a small motorbike, front towards +z */
  function moto(m, { c = X('#3d1114', .28, .1, 0, .5), light = 0 } = {}) {
    for (const z of [.62, -.6]) { m.add(tor(.245, .045, 6.2832, m.lite ? 10 : 22), S.rubber, { p: [0, .29, z], r: [0, PI / 2, 0] }).add(cyl(.05, .05, .1, 8), S.steel, { p: [0, .29, z], r: [0, 0, PI / 2] }); if (!m.lite) m.add(tor(.2, .012, 6.2832, 20), S.steel, { p: [0, .29, z], r: [0, PI / 2, 0] }); for (let i = 0; i < (m.lite ? 3 : 6); i++) m.add(box(.008, .4, .008), S.steel, { p: [0, .29, z], r: [i * .524, 0, 0] }); }
    m.tube([[0, .95, .4, .13, .07], [0, .72, .43, .16, .06], [0, .5, .36, .13, .05]], c, { n: 12 }).tube([[0, .42, .25, .12, .06], [0, .42, -.1, .12, .07], [0, .62, -.32, .12, .1], [0, .74, -.7, .09, .06]], c, { n: 12, ref: [0, 1, 0] }).tube([[0, .78, .02, .11, .035], [0, .8, -.3, .13, .045], [0, .83, -.68, .11, .035]], X('#141416', .6, 0, 0, .5), { n: 10, ref: [0, 1, 0] });
    m.tube([[-.33, 1.03, .28, .012], [-.12, 1.0, .36, .012], [.12, 1.0, .36, .012], [.33, 1.03, .28, .012]], S.chrome, { n: 6, ref: [0, 1, 0] }); for (const s of [-1, 1]) m.add(cyl(.018, .018, .12, 8), S.rubber, { p: [s * .34, 1.03, .27], r: [0, s * .5, PI / 2] }).tube([[s * .24, 1.02, .31, .006], [s * .32, 1.22, .34, .006]], S.black, { n: 5, seg: 2 }).add(rbox(.13, .08, .03, .012, 1), S.black, { p: [s * .34, 1.25, .34] }).tube([[s * .05, .66, .5, .02], [s * .05, .29, .62, .018]], S.chrome, { n: 6, seg: 2 });
    m.tube([[.15, .3, .1, .025], [.17, .28, -.3, .035], [.18, .34, -.75, .04]], S.steel, { n: 8 }).add(cyl(.085, .07, .06, 16), light ? X('#fff0d0', .1, 0, light, 0) : X('#c9ccd0', .1, .6, 0, .2), { p: [0, .93, .47], r: [PI / 2, 0, 0] }).add(rbox(.12, .05, .05, .012, 1), S.red, { p: [0, .72, -.8] }); return m;
  }
  function scooter() { // the courier who believes in the wrong way
    const m = M(); moto(m, { c: X('#1f5b50', .28, .1, 0, .5), light: 14 }); const g = new THREE.Group(); g.add(mesh(m.build()));
    const p = person({ sit: true, shirt: '#47698a', pants: '#23262e', sleeve: 1, face: 'grin', hair: null, extra: b => helmet(b, '#b9b4a6', [0, 1.24, .012]), reach: s => [[s * .3, .86, .2], [s * .3, .72, .5]] }); p.position.set(0, .33, -.28); p.userData.shade.visible = false; g.add(p, shade(1, 2.2)); g.userData.p = p; return g;
  }

  function dispose() { for (const o of trash) o.dispose?.(); trash.length = 0; }
  return { M, box, cyl, sph, tor, cone, quad, rbox, tex, mat, mesh, uber, shade, atlas, env, noise, U, UV, DEC, signUV, faceUV, shopUV, CARS, HI, LO, tuk, person, human, limb, hand, head, helmet, moto, scooter, keep, dispose, FONT, hash, LIGHTS, HEAD, faceMat };
}
