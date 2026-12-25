// Toolbox for the people: noise, signed-distance sculpting, skeletons, shared textures and PBR materials.
// Everything is generated; nothing here knows who the characters are.
export let T;
export const K = {};              // shared textures and materials
export const clamp = (x, a = 0, b = 1) => x < a ? a : x > b ? b : x;
export const lerp = (a, b, t) => a + (b - a) * t;
export const ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); };
export const gauss = (x, w) => Math.exp(-(x * x) / (w * w));
export function cnv(w, h) { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
export function rng(seed) { let s = (seed * 2654435761) >>> 0 || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; }

/* ---------------------------------------------------------- value noise (tiles every 32 cells) */
const NT = new Float32Array(32768); { const r = rng(7); for (let i = 0; i < NT.length; i++) NT[i] = r() * 2 - 1; }
const at = (x, y, z) => NT[(x & 31) | (y & 31) << 5 | (z & 31) << 10];
export function noise(x, y, z = 0) {
  const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z); x -= X; y -= Y; z -= Z; x = x * x * (3 - 2 * x); y = y * y * (3 - 2 * y); z = z * z * (3 - 2 * z);
  const a = lerp(lerp(at(X, Y, Z), at(X + 1, Y, Z), x), lerp(at(X, Y + 1, Z), at(X + 1, Y + 1, Z), x), y), b = lerp(lerp(at(X, Y, Z + 1), at(X + 1, Y, Z + 1), x), lerp(at(X, Y + 1, Z + 1), at(X + 1, Y + 1, Z + 1), x), y);
  return lerp(a, b, z);
}

/* ---------------------------------------------------------- signed distances */
export const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
export const smax = (a, b, k) => -smin(-a, -b, k);
export const ell = (x, y, z, rx, ry, rz) => { const a = x / rx, b = y / ry, c = z / rz, k0 = Math.sqrt(a * a + b * b + c * c), d = a / rx, e = b / ry, f = c / rz, k1 = Math.sqrt(d * d + e * e + f * f); return k1 < 1e-9 ? -Math.min(rx, ry, rz) : k0 * (k0 - 1) / k1; };
export function cap(x, y, z, ax, ay, az, bx, by, bz, ra, rb = ra) { const dx = bx - ax, dy = by - ay, dz = bz - az, px = x - ax, py = y - ay, pz = z - az, t = clamp((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)); return Math.hypot(px - dx * t, py - dy * t, pz - dz * t) - lerp(ra, rb, t); }

/* Surface nets over a sparse grid: coarse blocks far from the surface are skipped. */
export function nets(f, lo, hi, s) {
  const B = 4, nx = Math.ceil((hi[0] - lo[0]) / s / B) * B, ny = Math.ceil((hi[1] - lo[1]) / s / B) * B, nz = Math.ceil((hi[2] - lo[2]) / s / B) * B, X = nx + 1, Y = ny + 1, Z = nz + 1;
  const v = new Float32Array(X * Y * Z).fill(1), on = [], R = s * B * .95;
  for (let k = 0; k < nz; k += B) for (let j = 0; j < ny; j += B) for (let i = 0; i < nx; i += B) {
    const c = f(lo[0] + (i + B / 2) * s, lo[1] + (j + B / 2) * s, lo[2] + (k + B / 2) * s); const full = Math.abs(c) < R * 1.35;
    for (let c2 = 0; c2 <= B; c2++) for (let b = 0; b <= B; b++) for (let a = 0; a <= B; a++) { const q = i + a + X * (j + b + Y * (k + c2)); if (full) { if (v[q] === 1 || v[q] === -1) v[q] = f(lo[0] + (i + a) * s, lo[1] + (j + b) * s, lo[2] + (k + c2) * s); } else if (v[q] === 1) v[q] = Math.sign(c) || 1; }
    if (full) on.push(i, j, k);
  }
  const pos = [], idx = [], id = new Int32Array(X * Y * Z).fill(-1), E = [[0, 1], [0, 2], [0, 4], [1, 3], [1, 5], [2, 3], [2, 6], [3, 7], [4, 5], [4, 6], [5, 7], [6, 7]], g = new Float32Array(8);
  for (let n = 0; n < on.length; n += 3) for (let k = on[n + 2]; k < on[n + 2] + B; k++) for (let j = on[n + 1]; j < on[n + 1] + B; j++) for (let i = on[n]; i < on[n] + B; i++) {
    const q = i + X * (j + Y * k); let m = 0; for (let c = 0; c < 8; c++) { g[c] = v[q + (c & 1) + (c >> 1 & 1) * X + (c >> 2) * X * Y]; if (g[c] < 0) m |= 1 << c; } if (!m || m === 255) continue;
    let px = 0, py = 0, pz = 0, cnt = 0; for (const [a, b] of E) if ((m >> a & 1) !== (m >> b & 1)) { const t = g[a] / (g[a] - g[b]); px += lerp(a & 1, b & 1, t); py += lerp(a >> 1 & 1, b >> 1 & 1, t); pz += lerp(a >> 2, b >> 2, t); cnt++; }
    id[q] = pos.length / 3; pos.push(lo[0] + (i + px / cnt) * s, lo[1] + (j + py / cnt) * s, lo[2] + (k + pz / cnt) * s);
  }
  const st = [1, X, X * Y]; for (let n = 0; n < on.length; n += 3) for (let k = on[n + 2]; k < on[n + 2] + B; k++) for (let j = on[n + 1]; j < on[n + 1] + B; j++) for (let i = on[n]; i < on[n] + B; i++) {
    const q = i + X * (j + Y * k), c = [i, j, k]; if (id[q] < 0) continue; for (let a = 0; a < 3; a++) { const b = (a + 1) % 3, d = (a + 2) % 3; if (!c[b] || !c[d]) continue; const s0 = v[q] < 0, s1 = v[q + st[a]] < 0; if (s0 === s1) continue; const A = id[q], Bq = id[q - st[b]], C = id[q - st[b] - st[d]], D = id[q - st[d]]; if (Bq < 0 || C < 0 || D < 0) continue; s0 ? idx.push(A, Bq, C, A, C, D) : idx.push(A, C, Bq, A, D, C); }
  }
  return { pos, idx };
}
/** normals from the field itself: smooth shading that ignores the grid */
export function fieldNormals(f, pos, e = .002) { const n = new Float32Array(pos.length); for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1], z = pos[i + 2], a = f(x + e, y - e, z - e), b = f(x - e, y - e, z + e), c = f(x - e, y + e, z - e), d = f(x + e, y + e, z + e), X = a - b - c + d, Y = -a - b + c + d, Z = -a + b - c + d, l = Math.hypot(X, Y, Z) || 1; n[i] = X / l; n[i + 1] = Y / l; n[i + 2] = Z / l; } return n; }
export function fieldAO(f, pos, nor, r = .05) { const o = new Float32Array(pos.length / 3); for (let i = 0; i < o.length; i++) { let a = 0, j = i * 3; for (const [h, w] of [[r * .3, .9], [r, .7], [r * 2.6, .4]]) a += w * clamp(1 - f(pos[j] + nor[j] * h, pos[j + 1] + nor[j + 1] * h, pos[j + 2] + nor[j + 2] * h) / h); o[i] = clamp(1 - a * .5, .18, 1); } return o; }

/* ---------------------------------------------------------- skeletons and two-bone IK */
export function makeSkeleton(m) {
  const bones = {}, list = m.names.map(n => { const b = new T.Bone(); b.name = n; return bones[n] = b; });
  for (const n of m.names) { const [par, x, y, z] = m.defs[n], q = m.defs[par]; if (par) bones[par].add(bones[n]); bones[n].position.set(x - (q ? q[1] : 0), y - (q ? q[2] : 0), z - (q ? q[3] : 0)); bones[n].userData.rest = bones[n].position.clone(); }
  // bones hang straight in their own frame; bind[] holds the tilted A-pose frames the mesh was sculpted in
  m.inv ||= m.names.map(n => { const d = m.defs[n], M = new T.Matrix4(); if (m.bind?.[n]) M.copy(m.bind[n]); else M.makeTranslation(d[1], d[2], d[3]); return M.invert(); });
  return { bones, skeleton: new T.Skeleton(list, m.inv) };
}
let _t;
export function ik(upper, lower, S, tx, ty, tz, l1, l2, px, py, pz, sgn) {
  _t ||= { d: new T.Vector3(), p: new T.Vector3(), x: new T.Vector3(), y: new T.Vector3(), z: new T.Vector3(), e: new T.Vector3(), m: new T.Matrix4(), q2: new T.Quaternion() };
  const { d, p, x, y, z, e, m, q2 } = _t;
  d.set(tx - S.x, ty - S.y, tz - S.z); let L = d.length(); if (L < 1e-4) { d.set(0, -1, 0); L = 1e-4; } d.divideScalar(L); L = clamp(L, Math.abs(l1 - l2) + .06, (l1 + l2) * .995);
  p.set(px, py, pz); p.addScaledVector(d, -p.dot(d)); if (p.lengthSq() < 1e-5) p.set(0, 0, -1); p.normalize();
  const a = (l1 * l1 - l2 * l2 + L * L) / (2 * L), h = Math.sqrt(Math.max(0, l1 * l1 - a * a));
  x.crossVectors(d, p).multiplyScalar(sgn); e.copy(d).multiplyScalar(a).addScaledVector(p, h);
  y.copy(e).normalize().negate(); z.crossVectors(x, y); upper.quaternion.setFromRotationMatrix(m.makeBasis(x, y, z));
  y.copy(d).multiplyScalar(L).sub(e).normalize().negate(); z.crossVectors(x, y); q2.setFromRotationMatrix(m.makeBasis(x, y, z));
  lower.quaternion.copy(upper.quaternion).invert().multiply(q2); return q2;
}

/* ---------------------------------------------------------- textures */
function normalTex(h, n, k) { // height field -> tangent normal map (RG) with the height in B
  const d = new Uint8Array(n * n * 4); for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const i = y * n + x, dx = (h[y * n + (x + 1) % n] - h[y * n + (x + n - 1) % n]) * k, dy = (h[((y + 1) % n) * n + x] - h[((y + n - 1) % n) * n + x]) * k, l = 1 / Math.hypot(dx, dy, 1); d[i * 4] = (-dx * l * .5 + .5) * 255; d[i * 4 + 1] = (-dy * l * .5 + .5) * 255; d[i * 4 + 2] = clamp(h[i]) * 255; d[i * 4 + 3] = 255; }
  const t = new T.DataTexture(d, n, n); t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}
function heights() {
  const n = 256, r = rng(3), pore = new Float32Array(n * n).fill(.62), weave = new Float32Array(n * n), fold = new Float32Array(n * n);
  for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / n * 32, v = y / n * 32; pore[y * n + x] += noise(u, v, 1) * .12 + noise(u * 3, v * 3, 5) * .1; const a = Math.sin(x / n * Math.PI * 2 * 32), b = Math.sin(y / n * Math.PI * 2 * 32); weave[y * n + x] = .5 + .22 * (((x >> 2) + (y >> 2)) & 1 ? a : b) + noise(u * 2, v * 2, 9) * .2;
}
  const foldAt = (x, y) => { const p = x / n * 5, q = y / n * 5, w = noise(p, q, 3) * .8, a = p * .9 + q * .55 + w, b = (q * .9 - p * .35) * .42, rd = (u, v, c) => Math.pow(1 - Math.abs(noise(u, v, c)), 2.4); return .62 * rd(a * 1.1, b, 21) + .38 * rd(a * 2.1 + 5, b * 1.7, 22); };
const f2 = fold, bl = 60; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const kx = ss(0, bl, x), ky = ss(0, bl, y), v = (a, b) => foldAt(a, b); let c = v(x, y); if (kx < 1) c = lerp(v(x + n, y), c, kx); if (ky < 1) { let d = v(x, y + n); if (kx < 1) d = lerp(v(x + n, y + n), d, kx); c = lerp(d, c, ky); } f2[y * n + x] = c; }
  for (let i = 0; i < 1500; i++) { const cx = r() * n, cy = r() * n, R = 1.3 + r() * 1.6, a = .25 + r() * .3; for (let y = -4; y <= 4; y++) for (let x = -4; x <= 4; x++) { const X = (Math.floor(cx) + x + n) % n, Y = (Math.floor(cy) + y + n) % n, d = Math.hypot(Math.floor(cx) + x - cx, Math.floor(cy) + y - cy); pore[Y * n + X] -= a * Math.exp(-d * d / (R * R)); } }
  K.pore = normalTex(pore, n, 1.5); K.weave = normalTex(weave, n, 1.1); K.fold = normalTex(f2, n, 5);
}
function strandTex() { // R: shade, G: alpha, one lock of hair, roots at v=1
  const w = 128, h = 256, c = cnv(w, h), g = c.getContext('2d'), r = rng(11); g.fillStyle = '#000'; g.fillRect(0, 0, w, h); g.globalCompositeOperation = 'lighten';
  for (let i = 0; i < 210; i++) { const x = (.06 + r() * .88) * w, y0 = h * Math.pow(r(), 1.8) * .17, end = h * (.45 + Math.pow(r(), .5) * .55), sh = 110 + r() * 120 | 0, sway = (r() - .5) * 14; g.strokeStyle = `rgb(${sh},255,0)`; g.lineWidth = .6 + r() * 1.1; g.beginPath(); g.moveTo(x, y0); g.quadraticCurveTo(x + sway, end * .5, x + (w / 2 - x) * .25 + sway * 1.4, end); g.stroke(); }
  const t = new T.CanvasTexture(c); t.anisotropy = 4; t.wrapS = T.RepeatWrapping; return t;
}

/* ---------------------------------------------------------- cloth / hard-surface print layers: 256² each, tinted by vertex colour */
export const LAYERS = ['plain', 'floral', 'elephants', 'stripe', 'silk', 'lace', 'denim', 'tickets', 'screen', 'straw', 'felt', 'vest', 'grime', 'steps'];
export const layer = n => LAYERS.indexOf(n);
function layers() {
  const S = 256, data = new Uint8Array(S * S * 4 * LAYERS.length), r = rng(5);
  const paint = { plain() {}, grime(g) { for (let i = 0; i < 500; i++) { g.fillStyle = `rgba(60,48,36,${r() * .12})`; g.beginPath(); g.arc(r() * S, r() * S, r() * 13, 0, 7); g.fill(); } g.strokeStyle = 'rgba(30,25,20,.25)'; for (let i = 0; i < 40; i++) { g.lineWidth = r() * 1.3; const x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + r() * 40 - 20, y + r() * 40 - 20); g.stroke(); } },
    floral(g) { g.fillStyle = '#5b4668'; g.fillRect(0, 0, S, S); for (let i = 0; i < 46; i++) for (const [X, Y] of [[0, 0], [S, 0], [0, S], [S, S], [-S, 0], [0, -S]]) { if (i === 0 && !X && !Y) g.save(); const q = rng(i + 3), x = q() * S + X, y = q() * S + Y, s = 7 + q() * 15, h = q(); g.save(); g.translate(x, y); g.rotate(q() * 6); if (h < .35) { g.fillStyle = h < .18 ? '#4f6f4e' : '#6d8a63'; g.beginPath(); g.ellipse(0, 0, s * .35, s * 1.2, 0, 0, 7); g.fill(); } else { g.fillStyle = h < .6 ? '#d7a0a4' : h < .85 ? '#e6d3b6' : '#b0525e'; for (let k = 0; k < 5; k++) { g.rotate(1.2566); g.beginPath(); g.ellipse(0, -s * .5, s * .3, s * .48, 0, 0, 7); g.fill(); } g.fillStyle = '#8a5a2c'; g.beginPath(); g.arc(0, 0, s * .17, 0, 7); g.fill(); } g.restore(); } },
    elephants(g) { g.fillStyle = '#eee7d8'; g.fillRect(0, 0, S, S); g.strokeStyle = '#28344e'; g.fillStyle = '#28344e'; g.lineWidth = 2.4; for (const y of [4, 116, 132, 244]) { g.beginPath(); for (let x = 0; x <= S; x += 8) g.lineTo(x, y + (x / 8 % 2 ? 5 : 0)); g.stroke(); } for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const x = 64 + i * 128, y = 66 + j * 128; g.beginPath(); g.ellipse(x, y, 31, 21, 0, 0, 7); g.fill(); g.beginPath(); g.ellipse(x + 30, y - 9, 15, 15, 0, 0, 7); g.fill(); for (const l of [-20, -8, 8, 19]) g.fillRect(x + l - 5, y + 10, 10, 26); g.lineWidth = 7; g.beginPath(); g.moveTo(x + 41, y - 8); g.quadraticCurveTo(x + 54, y + 12, x + 46, y + 28); g.stroke(); g.lineWidth = 2; g.strokeStyle = '#eee7d8'; g.beginPath(); g.ellipse(x + 23, y - 8, 8, 11, 0, 0, 7); g.stroke(); g.strokeRect(x - 13, y - 14, 22, 17); g.strokeStyle = '#28344e'; } },
    stripe(g) { for (let x = 0; x < S; x += 32) { g.fillStyle = 'rgba(40,52,80,.55)'; g.fillRect(x, 0, 3, S); g.fillStyle = 'rgba(40,52,80,.18)'; g.fillRect(x + 12, 0, 2, S); } },
    silk(g) { g.fillStyle = '#6c3a4c'; g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 64) { g.fillStyle = '#b48a4a'; g.fillRect(0, y, S, 3); g.fillRect(0, y + 58, S, 2); for (let x = 0; x < S; x += 32) { g.fillStyle = (x / 32 + y / 64) % 2 ? '#caa25c' : '#94607a'; g.beginPath(); g.moveTo(x + 16, y + 10); g.lineTo(x + 28, y + 31); g.lineTo(x + 16, y + 52); g.lineTo(x + 4, y + 31); g.fill(); g.fillStyle = '#6c3a4c'; g.beginPath(); g.moveTo(x + 16, y + 20); g.lineTo(x + 22, y + 31); g.lineTo(x + 16, y + 42); g.lineTo(x + 10, y + 31); g.fill(); } } },
    lace(g) { g.fillStyle = '#e9e1d2'; g.fillRect(0, 0, S, S); g.strokeStyle = '#b9ab96'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const x = 32 + i * 64, y = 32 + j * 64; for (let k = 0; k < 8; k++) { g.lineWidth = 2; g.beginPath(); g.ellipse(x + Math.cos(k * .785) * 15, y + Math.sin(k * .785) * 15, 9, 5, k * .785, 0, 7); g.stroke(); } g.fillStyle = '#a99a84'; for (let k = 0; k < 12; k++) { g.beginPath(); g.arc(x + Math.cos(k * .5236) * 29, y + Math.sin(k * .5236) * 29, 2.6, 0, 7); g.fill(); } } },
    denim(g) { for (let i = 0; i < 2600; i++) { g.strokeStyle = r() < .5 ? `rgba(20,30,50,${r() * .3})` : `rgba(255,255,255,${r() * .28})`; g.lineWidth = 1; const x = r() * S, y = r() * S; g.beginPath(); g.moveTo(x, y); g.lineTo(x + 7, y + 7); g.stroke(); } },
    tickets(g) { g.fillStyle = '#4c3626'; g.fillRect(0, 0, S, S); for (let j = 0; j < 5; j++) for (let i = 0; i < 3; i++) { g.save(); g.translate(8 + i * 82, 6 + j * 50); g.rotate((r() - .5) * .06); g.fillStyle = ['#dcc9c0', '#d5dccb', '#d8d2b4', '#cfd6dd'][r() * 4 | 0]; g.fillRect(0, 0, 76, 44); g.fillStyle = ['#b35b5b', '#5f8060', '#a98336', '#5a7393'][r() * 4 | 0]; g.globalAlpha = .55; g.fillRect(0, 0, 18, 44); g.beginPath(); g.arc(48, 26, 13, 0, 7); g.fill(); g.globalAlpha = 1; g.fillStyle = '#2a2320'; g.font = '700 15px Arial'; g.fillText(String(100000 + (r() * 899999 | 0)).slice(0, 6), 22, 15); g.font = '6px Arial'; g.fillText('เลขนำโชค ๕๕๕', 22, 40); g.restore(); } },
    screen(g) { const k = g.createLinearGradient(0, 0, 0, S); k.addColorStop(0, '#20242c'); k.addColorStop(1, '#3a3f49'); g.fillStyle = k; g.fillRect(0, 0, S, S); g.fillStyle = '#e8e2d8'; for (let i = 0; i < 6; i++) g.fillRect(i % 2 ? 110 : 18, 30 + i * 36, 100 + i * 5, 22); },
    straw(g) { g.fillStyle = '#c9ac74'; g.fillRect(0, 0, S, S); for (let y = 0; y < S; y += 8) for (let x = 0; x < S; x += 16) { const o = (y / 8 % 2) * 8; g.fillStyle = `rgba(70,45,15,${.18 + r() * .3})`; g.fillRect(x + o, y, 2, 8); g.fillRect(x + o, y + 6, 16, 2); g.fillStyle = `rgba(255,235,180,${r() * .35})`; g.fillRect(x + o + 3, y + 1, 11, 3); } },
    felt(g) { for (let i = 0; i < 9000; i++) { g.strokeStyle = r() < .6 ? `rgba(40,36,40,${r() * .2})` : `rgba(255,250,240,${r() * .25})`; g.lineWidth = .8; const x = r() * S, y = r() * S, a = r() * 6; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.cos(a) * 6, y + Math.sin(a) * 6); g.stroke(); } for (let i = 0; i < 30; i++) { g.fillStyle = `rgba(70,52,40,${r() * .13})`; g.beginPath(); g.arc(r() * S, r() * S, 8 + r() * 28, 0, 7); g.fill(); } },
    vest(g) { g.fillStyle = '#d9581c'; g.fillRect(0, 0, S, S); g.fillStyle = '#e9e7df'; g.fillRect(10, 130, S - 20, 22); g.fillStyle = '#f2efe6'; g.fillRect(54, 40, 148, 74); g.fillStyle = '#23303f'; g.textAlign = 'center'; g.font = '700 56px Arial'; g.fillText('๕๕', 128, 96); g.font = '700 15px Arial'; g.fillText('วินตลาดโต้รุ่ง', 128, 54); },
    steps(g) { g.fillStyle = '#000'; for (let y = 0; y < S; y += 8) { g.globalAlpha = .25; g.fillRect(0, y, S, 2); } } };
  LAYERS.forEach((n, i) => { const c = cnv(S, S), g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = '#fff'; g.fillRect(0, 0, S, S); paint[n](g); const im = g.getImageData(0, 0, S, S).data; for (let y = 0; y < S; y++) data.set(im.subarray(y * S * 4, y * S * 4 + S * 4), (i * S + S - 1 - y) * S * 4); });
  const t = new T.DataArrayTexture(data, S, S, LAYERS.length); t.format = T.RGBAFormat; t.colorSpace = T.SRGBColorSpace; t.wrapS = t.wrapT = T.RepeatWrapping; t.magFilter = T.LinearFilter; t.minFilter = T.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
}

/* ---------------------------------------------------------- materials */
export const NOISE_GLSL = `
float h31(vec3 p){p=fract(p*.1031);p+=dot(p,p.zyx+31.32);return fract((p.x+p.y)*p.z);}
float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
/** light bleeds past the terminator, red travels furthest */
export function skinLight(sh) {
  sh.fragmentShader = sh.fragmentShader.replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('vec3 irradiance = dotNL * directLight.color;', `
	float rawNL = dot( geometryNormal, directLight.direction );
	vec3 sssW = vec3( .34, .24, .19 ) * sssAmt;
	vec3 sssD = clamp( ( rawNL + sssW ) / ( 1. + sssW ), 0., 1. );
	vec3 irradiance = dotNL * directLight.color;
	vec3 sssIrr = sssD * directLight.color;`).replace('reflectedLight.directDiffuse += irradiance * BRDF_Lambert', 'reflectedLight.directDiffuse += sssIrr * BRDF_Lambert')).replace('void main() {', 'float sssAmt = 0.;\nvoid main() {').replace('#include <lights_physical_pars_fragment>', '#include <lights_physical_pars_fragment>');
  // the helper must see sssAmt before its body is parsed
  sh.fragmentShader = sh.fragmentShader.replace('float sssAmt = 0.;\nvoid main() {', 'void main() {').replace('#include <common>', '#include <common>\nfloat sssAmt = 0.;' + NOISE_GLSL);
}
function bodyMaterial(o = {}, fur) {
  const m = new T.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: 1, metalness: 1, envMapIntensity: .8, ...o });
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, { tL: { value: K.layers }, tPore: { value: K.pore }, tWeave: { value: K.weave }, tFold: { value: K.fold } });
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aM; attribute vec4 aN;\nvarying vec3 vR, vRN; varying vec4 vMt, vNt;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvR = position; vRN = normal; vMt = aM; vNt = aN;');
    skinLight(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
uniform highp sampler2DArray tL; uniform sampler2D tPore, tWeave, tFold; varying vec3 vR, vRN; varying vec4 vMt, vNt; float gWear;
vec3 triN(sampler2D t, vec3 p, vec3 w, float k){ vec3 a=texture2D(t,p.zy).xyz,b=texture2D(t,p.xz).xyz,c=texture2D(t,p.xy).xyz; vec2 x=(a.xy*2.-1.)*k,y=(b.xy*2.-1.)*k,z=(c.xy*2.-1.)*k; gWear=dot(w,vec3(a.z,b.z,c.z)); return vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.x,z.y,0.)*w.z; }
`).replace('#include <color_fragment>', `#include <color_fragment>
  vec3 tw = pow(abs(normalize(vRN)), vec3(4.)); tw /= tw.x+tw.y+tw.z; float lay = floor(vMt.z+.5), sc = vMt.w, kindv = vNt.y;
  vec3 pr; if (sc < 0.) pr = texture(tL, vec3(vNt.zw, lay)).rgb; else pr = texture(tL, vec3(vR.zy*sc, lay)).rgb*tw.x + texture(tL, vec3(vR.xz*sc, lay)).rgb*tw.y + texture(tL, vec3(vR.xy*sc, lay)).rgb*tw.z;
  diffuseColor.rgb *= pr; vec3 dN = vec3(0.); float rAdd = 0.;
  if (kindv < .5) { dN = triN(tFold, vR*2.3+vec3(.3), tw, vNt.x*.6); float fo = gWear; dN += triN(tWeave, vR*22., tw, .16); diffuseColor.rgb *= .84 + .28*fo*vNt.x + .1*vn(vR*9.); diffuseColor.rgb *= 1. - .16*smoothstep(.45,.8,vn(vR*5.+3.)); diffuseColor.rgb *= min(1., .56/max(.001,max(diffuseColor.r,max(diffuseColor.g,diffuseColor.b)))); }
  else if (kindv < 1.5) { dN = triN(tPore, vR*34., tw, .18); float mt = vn(vR*38.)*.6+vn(vR*95.)*.4; diffuseColor.rgb *= mix(vec3(.95,.93,.92), vec3(1.035,1.03,1.02), mt); rAdd = (vn(vR*24.)-.5)*.22; diffuseColor.rgb *= .86; sssAmt = 1.; }
  else if (kindv < 2.5) { float g = vn(vR*31.)*.6+vn(vR*120.)*.4; diffuseColor.rgb *= .86+.24*g; rAdd = (g-.4)*.3; }
`).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(vMt.x + rAdd, .06, 1.);').replace('#include <metalnessmap_fragment>', 'float metalnessFactor = vMt.y;')
      .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n  { vec3 q1 = dFdx(vR), q2 = dFdy(vR), s1 = dFdx(-vViewPosition), s2 = dFdy(-vViewPosition); vec3 r0 = normalize(vRN); vec3 rx = normalize(cross(q1,q2)); vec3 sN = normalize(cross(s1,s2));\n  vec3 a1 = normalize(q1), b1 = normalize(cross(rx,a1)), a2 = normalize(s1), b2 = normalize(cross(sN,a2)); normal = normalize(normal + a2*dot(dN,a1) + b2*dot(dN,b1)); }');
  };
  if (fur) { const base = m.onBeforeCompile; m.userData.u = { uLid: { value: 0 }, uPup: { value: .3 } }; m.side = T.DoubleSide; m.onBeforeCompile = sh => { base(sh); Object.assign(sh.uniforms, m.userData.u);
    sh.vertexShader = sh.vertexShader.replace('attribute vec4 aN;', 'attribute vec4 aN; attribute float aShell; attribute vec3 aRoot; varying float vSh; varying vec3 vRt;').replace('vNt = aN;', 'vNt = aN; vSh = aShell; vRt = aRoot;');
    sh.fragmentShader = sh.fragmentShader.replace('float gWear;', 'float gWear; varying float vSh; varying vec3 vRt; uniform float uLid, uPup;').replace('vec3 pr; if (sc', `if (vSh > 1.5) discard;
  if (vSh > .001) { vec3 q = vRt*620.; float hh = h31(floor(q)); vec3 fq = fract(q)-.5; if (hh < vSh*.92 || dot(fq,fq) > .34*(1.-vSh*.75)) discard; diffuseColor.rgb *= .72+.5*hh; }
  if (kindv > 3.5) { vec2 e = vNt.zw; float er = length(e); vec3 ic = mix(vec3(.62,.34,.08), vec3(.30,.14,.04), smoothstep(.5,.95,er)); ic *= .6+.7*vn(vec3(atan(e.y,e.x)*6.,er*5.,1.)); ic *= smoothstep(1.02,.78,er); float pu = length(vec2(e.x/(.42+uPup*.7), e.y/.68)); ic = mix(ic, vec3(.004), smoothstep(1.08,.92,pu)); ic += vec3(1.4)*smoothstep(.22,.13,length(e-vec2(-.26,.32))); float lid = mix(1.2,-1.0,uLid); ic *= .45+.55*smoothstep(lid,lid-.5,e.y); diffuseColor.rgb = mix(ic, vec3(.72,.38,.14)*(.8+.3*vn(vR*700.)), smoothstep(lid-.04,lid+.04,e.y)); diffuseColor.rgb *= 1.-.85*smoothstep(.14,.02,abs(e.y-lid)); }
  vec3 pr; if (sc`); }; }
  m.customProgramCacheKey = () => fur ? 'char-fur' : 'char-body'; return m;
}
function hairMaterial() {
  const m = new T.MeshStandardMaterial({ color: '#fff', vertexColors: true, roughness: .5, metalness: 0, side: T.DoubleSide, envMapIntensity: .6 });
  m.alphaTest = .34; m.alphaMap = K.strand;
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aTan; varying vec3 vTan;').replace('#include <skinnormal_vertex>', '#include <skinnormal_vertex>\n vec3 tn = aTan;\n#ifdef USE_SKINNING\n tn = (skinMatrix * vec4(tn,0.)).xyz;\n#endif\n vTan = normalMatrix * tn;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vTan; float hs;').replace('#include <alphamap_fragment>', 'vec4 hx = texture2D(alphaMap, vAlphaMapUv); hs = hx.r; if (vAlphaMapUv.x > 5.) { hs = .34 + .52*hx.r; hx.g = 1.; } diffuseColor.a *= hx.g; diffuseColor.rgb *= .28 + .8*hs;')
      .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\n normal = normalize(vNormal); ').replace('#include <lights_physical_pars_fragment>', T.ShaderChunk.lights_physical_pars_fragment.replace('reflectedLight.directSpecular += irradiance * BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );', `
	vec3 hT = normalize( vTan + geometryNormal * ( hs - .5 ) * .5 ); vec3 hH = normalize( directLight.direction + geometryViewDir ); float tH = dot( hT, hH ); float sT = sqrt( max( 0., 1. - tH * tH ) );
	reflectedLight.directSpecular += directLight.color * smoothstep( -.2, .5, dot( geometryNormal, directLight.direction ) ) * ( .028 * pow( sT, 70. ) + diffuseColor_h * .10 * pow( sT, 14. ) );`)).replace('float hs;', 'float hs; vec3 diffuseColor_h;').replace('#include <roughnessmap_fragment>', '#include <roughnessmap_fragment>\n diffuseColor_h = diffuseColor.rgb;');
  };
  m.customProgramCacheKey = () => 'char-hair'; return m;
}
export function setThree(THREE) { T = THREE; }
export function initKit(THREE) {
  if (K.body) return; T = THREE; heights(); K.strand = strandTex(); K.layers = layers(); K.body = bodyMaterial(); K.cat = bodyMaterial({ envMapIntensity: 1 }, 1); K.item = K.body; K.hair = hairMaterial();
  K.ghostBody = bodyMaterial({ transparent: true, opacity: .8, emissive: '#74c49c', emissiveIntensity: .075 }); K.ghostHair = hairMaterial(); K.ghostHair.transparent = true; K.ghostHair.opacity = .85;
  K.ghostDepth = new T.MeshBasicMaterial({ colorWrite: false });
  const c = cnv(64, 64), g = c.getContext('2d'), k = g.createRadialGradient(32, 32, 2, 32, 32, 32); k.addColorStop(0, 'rgba(0,0,0,.75)'); k.addColorStop(.45, 'rgba(0,0,0,.4)'); k.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = k; g.fillRect(0, 0, 64, 64); K.blob = new T.CanvasTexture(c);
}
