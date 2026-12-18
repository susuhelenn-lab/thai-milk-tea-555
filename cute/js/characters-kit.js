// Character kit: merged + skinned geometry builder, shared materials, print atlas, two-bone IK.
// A whole person (body, hair, outfit, props) is ONE skinned draw call; the face is a second one.
export let T;
export const K = {};              // shared materials, prims, textures
const INK = '#2a1228';

export function initKit(THREE) {
  if (T === THREE && K.mat) return K;
  T = THREE;
  K.atlas = buildAtlas();
  const ramp = new T.DataTexture(new Uint8Array([105, 165, 225, 255].flatMap(v => [v, v, v, 255])), 4, 1);
  ramp.minFilter = ramp.magFilter = T.LinearFilter; ramp.needsUpdate = true;
  K.ramp = ramp;
  const patch = (m, rimCol, rimAmt, fill) => {
    m.onBeforeCompile = s => {
      s.uniforms.uRim = { value: new T.Color(rimCol).multiplyScalar(rimAmt) };
      s.uniforms.uFill = { value: fill };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; uniform vec3 uRim; uniform float uFill;')
        .replace('#include <emissivemap_fragment>', `#include <emissivemap_fragment>
          float rimF = pow(1.0 - clamp(dot(normalize(normal), normalize(vViewPosition)), 0.0, 1.0), 3.0);
          totalEmissiveRadiance += diffuseColor.rgb * (uFill + vGlow) + uRim * rimF;`);
    };
    m.customProgramCacheKey = () => 'ch' + rimCol + rimAmt + fill;
    return m;
  };
  const base = { color: '#e2dce4', vertexColors: true, gradientMap: ramp, map: K.atlas };
  K.mat = patch(new T.MeshToonMaterial(base), '#ff9a5c', .2, .05);
  K.ghost = patch(new T.MeshToonMaterial({ ...base, transparent: true, opacity: .82 }), '#5fffd0', .9, .3);
  K.ghostDepth = new T.MeshBasicMaterial({ colorWrite: false });
  K.outline = new T.MeshBasicMaterial({ color: INK, side: T.BackSide });
  K.outline.onBeforeCompile = s => {
    s.vertexShader = s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\ntransformed += normal * 0.0055;');
  };
  // soft contact shadow
  const c = cnv(64, 64), g = c.getContext('2d'), gr = g.createRadialGradient(32, 32, 2, 32, 32, 31);
  gr.addColorStop(0, 'rgba(20,6,30,.55)'); gr.addColorStop(.6, 'rgba(20,6,30,.3)'); gr.addColorStop(1, 'rgba(20,6,30,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
  K.shadowGeo = new T.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  K.shadowMat = new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
  return K;
}
export function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };

/* ------------------------------------------------------------ print atlas */
const N = 4, CELL = 384;
export const CELLS = { white: 0, floral: 1, elepants: 2, plaid: 3, lottery: 4, vest: 5, star: 6, tank: 7, apron: 8, uniform: 9, screen: 10, silk: 11, aloha: 12, stripes: 13, staff: 14, idcard: 15 };
function buildAtlas() {
  const c = cnv(N * CELL, N * CELL), g = c.getContext('2d');
  g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height);
  const rnd = (s => () => (s = (s * 16807) % 2147483647) / 2147483647)(555);
  const cell = (name, f) => {
    const i = CELLS[name]; g.save(); g.translate((i % N) * CELL, (i / N | 0) * CELL);
    g.beginPath(); g.rect(0, 0, CELL, CELL); g.clip(); g.scale(CELL / 256, CELL / 256); f(); g.restore();
  };
  const font = (px, w = 700) => `${w} ${px}px Mitr, Sukhumvit Set, Thonburi, Noto Sans Thai, sans-serif`;
  const txt = (s, x, y, px, col, w, st) => {
    g.font = font(px, w); g.textAlign = 'center'; g.textBaseline = 'middle';
    if (st) { g.lineJoin = 'round'; g.lineWidth = px * .2; g.strokeStyle = st; g.strokeText(s, x, y); }
    g.fillStyle = col; g.fillText(s, x, y);
  };
  const flower = (x, y, r, col, mid = '#ffd23e', n = 5) => {
    g.fillStyle = col; const a0 = rnd() * 6;
    for (let i = 0; i < n; i++) { const a = a0 + i / n * 6.283; g.beginPath(); g.ellipse(x + Math.cos(a) * r * .55, y + Math.sin(a) * r * .55, r * .52, r * .36, a, 0, 7); g.fill(); }
    g.fillStyle = mid; g.beginPath(); g.arc(x, y, r * .26, 0, 7); g.fill();
  };
  const leaf = (x, y, r, a, col) => { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, r, r * .34, a, 0, 7); g.fill(); };
  const scatter = (n, f) => { for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) f((i + .5 + (j % 2) * .5 - .25 + (rnd() - .5) * .3) * 256 / n, (j + .5 + (rnd() - .5) * .3) * 256 / n, i + j * n); };
  cell('floral', () => { scatter(5, (x, y, i) => { leaf(x + 18, y + 14, 13, .7, '#3fa56b'); flower(x, y, 24, ['#ff4f7b', '#ffffff', '#ffb52e', '#b04dff'][i % 4]); }); });
  cell('aloha', () => { scatter(4, (x, y, i) => { for (let k = 0; k < 4; k++) leaf(x + 22 * Math.cos(k * 1.6), y + 22 * Math.sin(k * 1.6), 20, k * 1.6, '#12a37f'); flower(x, y, 30, ['#ffffff', '#ffe14d', '#ff7fa8'][i % 3], '#ff5a1f'); }); });
  cell('elepants', () => {
    g.strokeStyle = '#ffffff'; g.lineWidth = 3;
    for (let y = 8; y < 256; y += 64) {
      g.fillStyle = '#ffffff'; g.fillRect(0, y - 8, 256, 4); g.fillRect(0, y + 48, 256, 4);
      for (let x = 0; x < 256; x += 12) { g.beginPath(); g.moveTo(x, y - 2); g.lineTo(x + 6, y + 4); g.lineTo(x + 12, y - 2); g.fill(); }
      for (let x = 30; x < 256; x += 64) {
        g.beginPath(); g.ellipse(x, y + 24, 17, 12, 0, 0, 7); g.fill(); g.beginPath(); g.arc(x + 17, y + 19, 9, 0, 7); g.fill();
        g.fillRect(x - 14, y + 28, 7, 15); g.fillRect(x + 5, y + 28, 7, 15);
        g.beginPath(); g.moveTo(x + 24, y + 20); g.quadraticCurveTo(x + 33, y + 30, x + 27, y + 38); g.stroke();
      }
    }
  });
  cell('plaid', () => { for (let i = 0; i < 8; i++) { g.fillStyle = 'rgba(30,20,70,.35)'; g.fillRect(i * 32, 0, 14, 256); g.fillRect(0, i * 32, 256, 14); g.fillStyle = 'rgba(255,255,255,.75)'; g.fillRect(i * 32 + 21, 0, 3, 256); g.fillRect(0, i * 32 + 21, 256, 3); } });
  cell('stripes', () => { for (let i = 0; i < 8; i++) { g.fillStyle = i % 2 ? '#ffffff' : '#5b6fd8'; g.fillRect(0, i * 32, 256, 32); } });
  cell('lottery', () => {
    g.fillStyle = '#a9672f'; g.fillRect(0, 0, 256, 256);
    const cols = ['#ffd9e6', '#d8f0ff', '#fff2b8', '#dcf7d2'], nums = ['555555', '123456', '888168', '000007', '246810', '909090', '365365', '555123', '999999'];
    for (let j = 0; j < 4; j++) for (let i = 0; i < 2; i++) {
      const x = 10 + i * 121, y = 9 + j * 61; g.save(); g.translate(x, y); g.rotate((rnd() - .5) * .05);
      g.fillStyle = cols[(i + j) % 4]; g.fillRect(0, 0, 115, 55); g.strokeStyle = '#c23b6b'; g.lineWidth = 2; g.strokeRect(3, 3, 109, 49);
      txt('สลาก ๕๕๕', 57, 14, 13, '#7a2048'); txt(nums[(i + j * 2) % 9], 57, 36, 26, '#231033', 800); g.restore();
    }
  });
  cell('vest', () => {
    g.fillStyle = '#eef7c8'; g.fillRect(0, 150, 256, 20); g.fillRect(30, 0, 20, 256); g.fillRect(206, 0, 20, 256);
    g.fillStyle = '#fff'; g.beginPath(); g.roundRect(72, 50, 112, 74, 10); g.fill();
    txt('วินแซ่บ', 128, 67, 22, '#d6390b'); txt('๕๕', 128, 101, 44, '#231033', 800);
  });
  cell('star', () => {
    g.translate(128, 100); g.beginPath(); for (let i = 0; i < 10; i++) { const r = i % 2 ? 26 : 58, a = -1.571 + i * .6283; g.lineTo(Math.cos(a) * r, Math.sin(a) * r); } g.closePath();
    g.fillStyle = '#ffe14d'; g.fill(); g.lineJoin = 'round'; g.lineWidth = 7; g.strokeStyle = '#2a1228'; g.stroke(); g.translate(-128, -100); txt('LIVE', 128, 104, 25, '#e0245e', 800);
  });
  cell('tank', () => { txt('SAME SAME', 128, 78, 33, '#e8471c', 800); txt('แต่เผ็ดกว่า', 128, 116, 30, '#0e8f77', 800); g.fillStyle = '#e8471c'; g.beginPath(); g.moveTo(84, 148); g.quadraticCurveTo(140, 190, 182, 142); g.quadraticCurveTo(140, 164, 84, 148); g.fill(); g.strokeStyle = '#2c9a4b'; g.lineWidth = 7; g.beginPath(); g.moveTo(180, 144); g.lineTo(192, 130); g.stroke(); });
  cell('apron', () => {
    txt('ชา', 128, 58, 74, '#ffe9b8', 800, '#7a2a08'); txt('๕๕๕', 128, 126, 70, '#fff', 800, '#7a2a08');
    g.strokeStyle = '#7a2a08'; g.lineWidth = 4; g.beginPath(); g.roundRect(64, 176, 128, 62, 8); g.stroke();
    g.fillStyle = 'rgba(110,40,5,.45)'; for (const [x, y, r] of [[52, 160, 10], [204, 90, 7], [214, 200, 13], [40, 40, 6]]) { g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); }
  });
  cell('uniform', () => { g.strokeStyle = 'rgba(80,90,130,.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(128, 0); g.lineTo(128, 256); g.stroke(); g.fillStyle = '#8fa0c8'; for (let y = 60; y < 250; y += 46) { g.beginPath(); g.arc(128, y, 5, 0, 7); g.fill(); } g.strokeRect(158, 92, 42, 46); txt('น.ร. ๕๕', 180, 80, 14, '#22409a'); });
  cell('screen', () => {
    const gr = g.createLinearGradient(0, 0, 256, 256); gr.addColorStop(0, '#5b2bd9'); gr.addColorStop(1, '#ff5c9a'); g.fillStyle = gr; g.fillRect(0, 0, 256, 256);
    g.fillStyle = '#ffe9b8'; g.beginPath(); g.arc(128, 110, 52, 0, 7); g.fill(); g.strokeStyle = '#2a1228'; g.lineWidth = 9; g.lineCap = 'round';
    g.beginPath(); g.arc(106, 104, 13, 3.3, 6.1); g.stroke(); g.beginPath(); g.arc(150, 104, 13, 3.3, 6.1); g.stroke(); g.beginPath(); g.arc(128, 116, 24, .2, 2.94); g.stroke();
    txt('555', 128, 208, 60, '#fff', 800);
  });
  cell('silk', () => {
    g.fillStyle = '#e6fff6'; g.fillRect(0, 0, 256, 256); g.strokeStyle = '#ffd98a'; g.lineWidth = 4;
    for (let y = 0; y <= 256; y += 42.67) for (let x = (y / 42.67 % 2) * 21.3; x <= 270; x += 42.67) { g.beginPath(); g.moveTo(x, y - 18); g.lineTo(x + 18, y); g.lineTo(x, y + 18); g.lineTo(x - 18, y); g.closePath(); g.stroke(); g.fillStyle = '#ffd98a'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); }
  });
  cell('staff', () => { g.fillStyle = '#fff'; g.beginPath(); g.ellipse(128, 120, 112, 96, 0, 0, 7); g.fill(); txt('พนักงาน', 128, 92, 46, '#e0245e', 800); txt('ดีเด่น', 128, 138, 46, '#e0245e', 800); txt('★ ★ ★', 128, 180, 26, '#f2a21b'); });
  cell('idcard', () => { g.fillStyle = '#fff'; g.fillRect(0, 0, 256, 256); g.fillStyle = '#2d6cdf'; g.fillRect(0, 0, 256, 60); txt('OT ๕๕๕ ชม.', 128, 32, 34, '#fff'); g.fillStyle = '#f3c7a0'; g.beginPath(); g.arc(128, 130, 42, 0, 7); g.fill(); g.fillStyle = '#2a1228'; g.beginPath(); g.arc(128, 118, 44, 3.14, 6.28); g.fill(); g.fillRect(50, 196, 156, 14); g.fillRect(74, 220, 108, 10); });
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.flipY = false; t.anisotropy = 4; return t;
}
const cellUV = (name, u, v) => { const i = CELLS[name || 'white'], e = .012; u = e + clamp(u) * (1 - 2 * e); v = e + (1 - clamp(v)) * (1 - 2 * e); return [((i % N) + u) / N, ((i / N | 0) + v) / N]; };

/* ------------------------------------------------------------- primitives */
const cache = new Map();
const memo = (k, f) => { let g = cache.get(k); if (!g) cache.set(k, g = f()); return g; };
export const P = {
  sph: (w = 16, h = 12) => memo(`s${w},${h}`, () => new T.SphereGeometry(1, w, h)),
  dome: (w = 20, h = 8, a = Math.PI / 2) => memo(`d${w},${h},${a}`, () => new T.SphereGeometry(1, w, h, 0, Math.PI * 2, 0, a)),
  cyl: (a = 1, b = 1, s = 14, open = false) => memo(`c${a},${b},${s},${open}`, () => new T.CylinderGeometry(a, b, 1, s, 1, open)),
  tor: (t = .2, a = 8, b = 22, arc = 6.2832) => memo(`t${t},${a},${b},${arc}`, () => new T.TorusGeometry(1, t, a, b, arc)),
  cone: (s = 12) => memo(`k${s}`, () => new T.ConeGeometry(1, 1, s)),
  plane: () => memo('p', () => new T.PlaneGeometry(1, 1)),
  disc: (s = 18) => memo(`o${s}`, () => new T.CircleGeometry(1, s)),
  box: (w, h, d, r = .02) => memo(`b${w},${h},${d},${r}`, () => {
    const g = new T.BoxGeometry(w, h, d, 4, 4, 4), p = g.attributes.position, n = g.attributes.normal, v = new T.Vector3(), q = new T.Vector3();
    for (let i = 0; i < p.count; i++) {
      // push the first inner ring onto the rounded corner
      v.fromBufferAttribute(p, i); const sn = (x, W) => { const k = Math.round((x / W + .5) * 4); return [-W / 2, -W / 2 + r, 0, W / 2 - r, W / 2][k]; };
      v.set(sn(v.x, w), sn(v.y, h), sn(v.z, d));
      q.set(clamp(v.x, -w / 2 + r, w / 2 - r), clamp(v.y, -h / 2 + r, h / 2 - r), clamp(v.z, -d / 2 + r, d / 2 - r));
      v.sub(q); if (v.lengthSq() > 1e-12) v.normalize(); else v.fromBufferAttribute(n, i);
      n.setXYZ(i, v.x, v.y, v.z); v.multiplyScalar(r).add(q); p.setXYZ(i, v.x, v.y, v.z);
    }
    return g;
  }),
  // tapered tube through points; uv.y = t along the length
  tube(pts, rad, n = 7, rs = 7, flat = 1) {
    const cv = new T.CatmullRomCurve3(pts.map(p => new T.Vector3(...p))), fr = cv.computeFrenetFrames(n, false);
    const pos = [], nor = [], uv = [], idx = [], c = new T.Vector3(), d = new T.Vector3();
    const R = t => { const f = t * (rad.length - 1), i = Math.min(f | 0, rad.length - 2); return lerp(rad[i], rad[i + 1], f - i); };
    const rows = []; rows.push([0, 0]); for (let i = 0; i <= n; i++) rows.push([i / n, 1]); rows.push([1, 0]);
    rows.forEach(([t, k], j) => {
      cv.getPointAt(t, c); const i = Math.round(t * n), r = R(t) * k;
      if (!k) c.addScaledVector(fr.tangents[i], (t ? 1 : -1) * R(t) * .45);
      for (let a = 0; a <= rs; a++) {
        const th = a / rs * Math.PI * 2; d.copy(fr.normals[i]).multiplyScalar(Math.cos(th)).addScaledVector(fr.binormals[i], Math.sin(th) * flat);
        pos.push(c.x + d.x * r, c.y + d.y * r, c.z + d.z * r); if (!k) d.copy(fr.tangents[i]).multiplyScalar(t ? 1 : -1); d.normalize(); nor.push(d.x, d.y, d.z); uv.push(a / rs, t);
        if (j && a < rs) { const A = (j - 1) * (rs + 1) + a, B = A + rs + 1; idx.push(A, A + 1, B, B, A + 1, B + 1); }
      }
    });
    return mk(pos, nor, uv, idx);
  },
  // half lathes, front (+Z) and back, each with a full 0..1 uv so prints stay sharp and unmirrored
  lathe(prof, zr = .8, back = false, seg = 12, rows = 12, arc = Math.PI) {
    const cv = new T.CatmullRomCurve3(prof.map(p => new T.Vector3(p[1], p[0], p[2] || 0)), false, 'centripetal'), pos = [], uv = [], idx = [], v = new T.Vector3();
    for (let j = 0; j <= rows; j++) { cv.getPoint(j / rows, v); for (let i = 0; i <= seg; i++) { const a = (back ? Math.PI : 0) + (i / seg - .5) * arc, r = Math.max(v.x, 0); pos.push(Math.sin(a) * r, v.y, Math.cos(a) * r * zr + v.z); uv.push(i / seg, j / rows); if (j && i < seg) { const A = (j - 1) * (seg + 1) + i, B = A + seg + 1; idx.push(A, A + 1, B, B, A + 1, B + 1); } } }
    const g = mk(pos, null, uv, idx); g.computeVertexNormals();
    // weld the side seams so shading is continuous
    const n = g.attributes.normal; if (arc > 3.14) for (let j = 0; j <= rows; j++) for (const i of [0, seg]) { const k = j * (seg + 1) + i; v.fromBufferAttribute(n, k); v.z = 0; v.normalize(); n.setXYZ(k, v.x, v.y, v.z); }
    return g;
  },
};
export function mk(pos, nor, uv, idx) { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); if (nor) g.setAttribute('normal', new T.Float32BufferAttribute(nor, 3)); g.setAttribute('uv', new T.Float32BufferAttribute(uv, 2)); g.setIndex(idx); return g; }

/* head: rounded super-ellipsoid with chubby cheeks */
const HN = 2.35;
export const cheek = (H, y) => 1 + (H.cheek ?? .07) * Math.exp(-Math.pow((y / H.b + .38) / .42, 2)) - (H.crown ?? .03) * ss(.2, 1, y / H.b);
export function headPoint(H, d, out, k = 1) { const r = Math.pow(Math.pow(Math.abs(d.x) / H.a, HN) + Math.pow(Math.abs(d.y) / H.b, HN) + Math.pow(Math.abs(d.z) / H.c, HN), -1 / HN) * k; out.copy(d).multiplyScalar(r); out.x *= cheek(H, out.y / k); return out; }
export function headZ(H, x, y) { x /= cheek(H, y); const s = 1 - Math.pow(Math.abs(x) / H.a, HN) - Math.pow(Math.abs(y) / H.b, HN); return s <= 0 ? 0 : H.c * Math.pow(s, 1 / HN); }
// shell(d) -> radius multiplier; used for skin (1) and for hair / hoods (dips under the skin where there is none)
export function headShell(H, fn, w = 32, h = 22) {
  const g = new T.SphereGeometry(1, w, h); g.rotateY(-Math.PI / 2); const p = g.attributes.position, d = new T.Vector3(), o = new T.Vector3();
  for (let i = 0; i < p.count; i++) { d.fromBufferAttribute(p, i).normalize(); headPoint(H, d, o, fn ? fn(d) : 1); p.setXYZ(i, o.x, o.y, o.z); }
  g.computeVertexNormals(); const n = g.attributes.normal, a = new T.Vector3();
  for (let j = 0; j <= h; j++) { const A = j * (w + 1), B = A + w; a.fromBufferAttribute(n, A).add(d.fromBufferAttribute(n, B)).normalize(); n.setXYZ(A, a.x, a.y, a.z); n.setXYZ(B, a.x, a.y, a.z); }
  return g;
}
export const FACE_R = .235;
export function facePatch(H, hy, hz) {
  const n = 22, pos = [], uv = [], nor = [], idx = [], e = .003, ok = [];
  const Z = (x, y) => headZ(H, x, y), S = H.fs || 1;
  for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) {
    const u = i / n, v = j / n, x = (u * 2 - 1) * FACE_R * S, y = (v * 2 - 1) * FACE_R * S, z = Z(x, y);
    const dx = (Z(x + e, y) - Z(x - e, y)) / (2 * e), dy = (Z(x, y + e) - Z(x, y - e)) / (2 * e), l = Math.hypot(dx, dy, 1);
    pos.push(x - dx / l * .003, y + hy - dy / l * .003, z + hz + .003 / l); nor.push(-dx / l, -dy / l, 1 / l); uv.push(u, v); ok.push(z > H.c * .22);
    if (i && j) { const A = (j - 1) * (n + 1) + i - 1, B = A + n + 1; if (ok[A] && ok[A + 1] && ok[B] && ok[B + 1]) idx.push(A, A + 1, B, B, A + 1, B + 1); }
  }
  return mk(pos, nor, uv, idx);
}

/* ---------------------------------------------------------------- builder */
export class Builder {
  constructor(bones) { // {name:[parent|null, x,y,z]} in model space
    this.names = Object.keys(bones); this.defs = bones; this.id = {}; this.names.forEach((n, i) => this.id[n] = i);
    this.d = { p: [], n: [], c: [], u: [], g: [], si: [], sw: [], i: [] }; this.count = 0;
  }
  // o: p position relative to the bone, r euler, s scale, c colour | fn(x,y,z,uv)->colour, g glow, cell print, w(x,y,z,t)->[boneA,boneB,weightB]
  add(geo, bone, o = {}) {
    const { d } = this, b = bone ? this.defs[bone] : [0, 0, 0, 0], m = new T.Matrix4(), s = o.s ?? 1;
    m.compose(new T.Vector3(...(o.p || [0, 0, 0])), new T.Quaternion().setFromEuler(new T.Euler(...(o.r || [0, 0, 0]))), Array.isArray(s) ? new T.Vector3(...s) : new T.Vector3(s, s, s));
    if (o.pre) m.premultiply(o.pre);
    if (!o.abs) m.premultiply(new T.Matrix4().makeTranslation(b[1], b[2], b[3]));
    const nm = new T.Matrix3().getNormalMatrix(m), P = geo.attributes.position, Nn = geo.attributes.normal, U = geo.attributes.uv, v = new T.Vector3(), col = new T.Color(), flip = m.determinant() < 0;
    if (!o.w && !(bone in this.id)) throw new Error('character part has no bone: ' + bone);
    if (typeof o.c !== 'function') col.set(o.c ?? '#fff');
    for (let i = 0; i < P.count; i++) {
      const lx = P.getX(i), ly = P.getY(i), lz = P.getZ(i), u = U.getX(i), t = U.getY(i);
      v.set(lx, ly, lz).applyMatrix4(m); d.p.push(v.x, v.y, v.z); const X = v.x, Y = v.y, Z = v.z;
      if (typeof o.c === 'function') col.set(o.c(lx, ly, lz, u, t));
      d.c.push(col.r, col.g, col.b); d.g.push(o.g || 0); d.u.push(...cellUV(o.cell, o.cell ? u : .5, o.cell ? t : .5));
      const w = o.w ? o.w(X, Y, Z, t) : null;
      if (w) { d.si.push(this.id[w[0]], this.id[w[1]], 0, 0); d.sw.push(1 - w[2], w[2], 0, 0); } else { d.si.push(this.id[bone], 0, 0, 0); d.sw.push(1, 0, 0, 0); }
      v.fromBufferAttribute(Nn, i).applyMatrix3(nm).normalize(); d.n.push(v.x, v.y, v.z);
    }
    const I = geo.index; for (let i = 0; i < I.count; i += 3) { const a = I.getX(i) + this.count, q = I.getX(i + 1) + this.count, c = I.getX(i + 2) + this.count; flip ? d.i.push(a, c, q) : d.i.push(a, q, c); }
    this.count += P.count; return this;
  }
  build(skinned = true) {
    const g = new T.BufferGeometry(), d = this.d, F = (a, n) => new T.Float32BufferAttribute(a, n);
    g.setAttribute('position', F(d.p, 3)); g.setAttribute('normal', F(d.n, 3)); g.setAttribute('color', F(d.c, 3)); g.setAttribute('uv', F(d.u, 2)); g.setAttribute('glow', F(d.g, 1));
    if (skinned) { g.setAttribute('skinIndex', new T.Uint16BufferAttribute(d.si, 4)); g.setAttribute('skinWeight', F(d.sw, 4)); }
    g.setIndex(d.i); g.computeBoundingSphere(); return g;
  }
}
export const chain = names => (x, y, z, t) => { const f = clamp(t) * (names.length - 1), i = Math.min(f | 0, names.length - 2); return [names[i], names[i + 1], ss(0, 1, f - i)]; };

export function makeSkeleton(model) {
  const bones = {}, list = model.names.map(n => { const b = new T.Bone(); b.name = n; return bones[n] = b; });
  for (const n of model.names) { const [par, x, y, z] = model.defs[n]; if (par) { const q = model.defs[par]; bones[par].add(bones[n]); bones[n].position.set(x - q[1], y - q[2], z - q[3]); } else bones[n].position.set(x, y, z); bones[n].userData.rest = bones[n].position.clone(); }
  model.inv ||= model.names.map(n => new T.Matrix4().makeTranslation(-model.defs[n][1], -model.defs[n][2], -model.defs[n][3]));
  return { bones, skeleton: new T.Skeleton(list, model.inv) };
}

/* ---------------------------------------------------------- two-bone IK */
let _t;
export function ik(upper, lower, S, tx, ty, tz, l1, l2, px, py, pz, sgn) {
  _t ||= { d: new T.Vector3(), p: new T.Vector3(), x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(), e: new T.Vector3(), m: new T.Matrix4(), q2: new T.Quaternion(), s: new T.Vector3() };
  const { d, p, x, y, z, e, m, q2 } = _t;
  d.set(tx - S.x, ty - S.y, tz - S.z); let L = d.length(); if (L < 1e-4) { d.set(0, -1, 0); L = 1e-4; } d.divideScalar(L); L = clamp(L, Math.abs(l1 - l2) + .02, (l1 + l2) * .999);
  p.set(px, py, pz); p.addScaledVector(d, -p.dot(d)); if (p.lengthSq() < 1e-5) p.set(0, 0, -1); p.normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  x.crossVectors(d, p).multiplyScalar(sgn);
  e.copy(d).multiplyScalar(a).addScaledVector(p, h);
  y.copy(e).normalize().negate(); z.crossVectors(x, y); upper.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z));
  y.copy(d).multiplyScalar(L).sub(e).normalize().negate(); z.crossVectors(x, y); q2.setFromRotationMatrix(m.makeBasis(x, y, z));
  lower.quaternion.copy(upper.quaternion).invert().multiply(q2); return q2;
}
