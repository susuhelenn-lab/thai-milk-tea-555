// Festival costume for the ghost-mask parade: rice-steamer hat, painted palm-sheath mask, hood, patchwork suit, rag collar and cowbell.
// Loaded lazily by characters.js; geometry, textures and materials are shared between visits. All patterns are our own drawings.
let T, cloth = null, bump = null, bellGeo = null, bellMat = null, ragMat = null; const maps = [], mats = [], shapes = [], bodies = new WeakMap(), rags = new WeakMap(), heads = new WeakMap(), bare = new WeakMap();
const TAU = Math.PI * 2, clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), ss = (a, b, x) => { x = clamp((x - a) / (b - a)); return x * x * (3 - 2 * x); }, mix = (a, b, k) => a + (b - a) * k;
const rng = s => () => (s = (s * 16807) % 2147483647) / 2147483647;
// a soft bounce from the counter, the same one people get
const FILL = `#include <emissivemap_fragment>
  { float f = max(dot(normal, normalize(vViewPosition)), 0.); totalEmissiveRadiance += diffuseColor.rgb * (.05 + .13 * f * f) * vec3(1., .9, .8); }`;
const LIT = `#include <lights_fragment_end>
  { vec3 d = reflectedLight.directDiffuse; float l = max(d.r, max(d.g, d.b)); reflectedLight.directDiffuse = d * (1.15 / (1. + l * 1.1)); reflectedLight.directSpecular *= .6; }`;

/* five carvers, five tempers: ground, line, and the paints in between. 2 is the old style: soot, turmeric, lime white, red earth, and a small nose */
const D = [
  { base: '#a3231a', ink: '#1c1210', c: ['#e8b32c', '#f0e6d0', '#2c7a4a', '#d9582a'], lip: '#1d1513', hat: ['#c43a63', '#e3b545'], horn: 0, brow: 1, seed: 11 },
  { base: '#1f5f3d', ink: '#10160f', c: ['#e9bf3e', '#efe7cf', '#c5371f', '#6fae5a'], lip: '#b3261c', hat: ['#d9a83a', '#2f7d58'], horn: 1, brow: 0, seed: 23 },
  { base: '#d6cbb0', ink: '#1a1512', c: ['#9c4024', '#2a211b', '#c48e2a', '#e6dcc4'], lip: '#8f3a22', hat: ['#b98f55', '#8f6a3a'], horn: 0, brow: 2, seed: 37 },
  { base: '#1d1c22', ink: '#0c0b0d', c: ['#e2662a', '#f2e8d2', '#2b8f94', '#d8a92e'], lip: '#c22c22', hat: ['#2d7f8a', '#d9622c'], horn: 2, brow: 1, seed: 51 },
  { base: '#c08a22', ink: '#21110c', c: ['#a51f18', '#f4ead2', '#1f5b46', '#26346b'], lip: '#8e1712', hat: ['#a82420', '#e0b13c'], horn: 3, brow: 2, seed: 73 },
];
const cv = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const texOf = (c, srgb = true) => { const t = new T.CanvasTexture(c); if (srgb) t.colorSpace = T.SRGBColorSpace; t.anisotropy = 8; return t; };

/* one flame curl, the unit every mask is filled with */
function curl(c, x, y, s, a, f, fill, line) {
  c.save(); c.translate(x, y); c.rotate(a); c.scale(s * f, s); c.beginPath(); c.moveTo(-.46, .5); c.bezierCurveTo(-.62, -.05, -.28, -.5, .12, -.42); c.bezierCurveTo(.46, -.34, .5, .1, .2, .14); c.bezierCurveTo(-.02, .16, -.06, -.12, .12, -.14); c.bezierCurveTo(-.1, -.26, -.3, .02, -.12, .24); c.bezierCurveTo(.02, .42, .34, .4, .56, .16); c.bezierCurveTo(.44, .58, -.08, .72, -.46, .5); c.closePath();
  c.fillStyle = fill; c.fill(); c.lineWidth = 1.7 / s; c.strokeStyle = line; c.stroke(); c.restore();
}
const FW = 336, FH = 432, EX = .031, Y0 = .165, Y1 = .185; // the face's corner of the picture; eye spacing; mask height above and below the eyes
const fx = u => FW * (.5 + u * .5), fy = v => FH * (.5 - v * .5), vOf = y => y > 0 ? y / Y0 : y / Y1;
function paintMap(i) {
  const d = D[i], R = rng(d.seed * 7919), [c0, c] = cv(512, 512); c.fillStyle = d.base; c.fillRect(0, 0, 512, 512);
  c.save(); c.beginPath(); c.rect(0, 0, FW, FH); c.clip();
  for (let k = 0; k < 420; k++) { c.fillStyle = R() < .5 ? 'rgba(0,0,0,.05)' : 'rgba(255,240,210,.045)'; c.fillRect(R() * FW, R() * FH - 60, 1 + R() * 2.5, 40 + R() * 150); }
  const ex = FW * .5 * EX / .118, ey = fy(0), my = fy(vOf(-.098)), both = f => { for (const q of [-1, 1]) f(q, x => FW / 2 + q * x); };
  // forehead crest, cheeks and chin: rows of curls that grow outwards, mirrored
  const field = (x0, x1, y0, y1, st, dir) => { let r = 0; for (let y = y0; y < y1; y += st * .82, r++) for (let x = x0 + (r % 2) * st * .5; x < x1; x += st) { const j = R(), col = d.c[(r + (x / st | 0) + (j > .8 ? 1 : 0)) % d.c.length], sz = st * (.62 + .16 * j); both((q, X) => curl(c, X(x), y, sz, q * (dir + (x / FW) * 1.6 - .3), q, col, d.ink)); } };
  field(14, FW * .52, 6, ey - 62, 27, .2); field(ex + 46, FW * .55, ey - 60, FH, 25, 1.1); field(20, ex + 50, my + 46, FH, 22, 2.2);
  for (let k = 0; k < 5; k++) { const y = ey - 44 - k * 27, w = 15 - k * 1.4; c.beginPath(); c.moveTo(FW / 2, y - 19); c.quadraticCurveTo(FW / 2 + w * 1.5, y - 4, FW / 2, y + 12); c.quadraticCurveTo(FW / 2 - w * 1.5, y - 4, FW / 2, y - 19); c.fillStyle = d.c[k % 2 ? 0 : 1]; c.fill(); c.strokeStyle = d.ink; c.lineWidth = 2.6; c.stroke(); c.beginPath(); c.arc(FW / 2, y - 3, 3.6, 0, TAU); c.fillStyle = d.c[2]; c.fill(); }
  both((q, X) => { // eyes: petals, white, coloured ring, black rim round the hole; then a brow and whisker scrolls
    const cx = X(ex); c.beginPath(); c.ellipse(cx, ey, 50, 45, q * .22, 0, TAU); c.fillStyle = d.ink; c.fill();
    for (let k = 0; k < 18; k++) { const a = k / 18 * TAU, r = 40; c.save(); c.translate(cx + Math.cos(a) * r * 1.06, ey + Math.sin(a) * r * .94); c.rotate(a); c.beginPath(); c.ellipse(0, 0, 8.6, 5.4, 0, 0, TAU); c.fillStyle = d.c[k % 2 ? 0 : 3]; c.fill(); c.restore(); }
    c.beginPath(); c.ellipse(cx, ey, 32, 30, 0, 0, TAU); c.fillStyle = d.ink; c.fill(); c.beginPath(); c.ellipse(cx, ey, 29, 27, 0, 0, TAU); c.fillStyle = '#efe6d2'; c.fill(); c.lineWidth = 4; c.strokeStyle = i === 0 || i === 3 ? d.c[2] : d.c[0]; c.beginPath(); c.ellipse(cx, ey, 22.5, 21.5, 0, 0, TAU); c.stroke(); c.beginPath(); c.ellipse(cx, ey, 19.5, 18.5, 0, 0, TAU); c.fillStyle = '#0d0a09'; c.fill();
    c.beginPath(); const b = d.brow, y = ey - 56; c.moveTo(X(12), y + (b === 1 ? 14 : 2)); c.bezierCurveTo(X(40), y - (b === 1 ? 4 : 26), X(ex + 30), y - (b === 2 ? 34 : 22), X(ex + 66), y - (b === 0 ? -12 : 22)); c.bezierCurveTo(X(ex + 34), y - 2, X(46), y + (b === 1 ? 12 : -4), X(12), y + 18); c.closePath(); c.fillStyle = d.c[1]; c.fill(); c.lineWidth = 3.4; c.strokeStyle = i === 2 ? d.c[2] : d.ink; c.stroke();
    for (let k = 0; k < 3; k++) curl(c, X(66 + k * 21), my - 27 - k * 9, 30 - k * 3, q * (.7 + k * .25), q, d.c[(k + 1) % 4], d.ink);
  });
  // the grin: painted lip, dark throat, big hand-cut teeth
  const lip = (w, h, u) => { c.beginPath(); c.moveTo(FW / 2 - w, my - u); c.quadraticCurveTo(FW / 2, my + h * .28, FW / 2 + w, my - u); c.quadraticCurveTo(FW / 2 + w * .72, my + h, FW / 2, my + h); c.quadraticCurveTo(FW / 2 - w * .72, my + h, FW / 2 - w, my - u); c.closePath(); };
  lip(108, 52, 24); c.fillStyle = d.ink; c.fill(); lip(103, 47, 21); c.fillStyle = d.lip; c.fill(); lip(91, 37, 15); c.fillStyle = '#130a08'; c.fill();
  c.save(); lip(90, 36, 14); c.clip(); for (let k = -5; k <= 5; k++) { const x = FW / 2 + k * 16.4 + (R() - .5) * 2, big = Math.abs(k) === 3, top = my - 26 + 25 * (1 - (k / 5.6) ** 2); c.fillStyle = ['#e9dfc3', '#dfd2ae', '#eee6cf'][R() * 3 | 0]; c.beginPath(); if (big) { c.moveTo(x - 8, top); c.lineTo(x + 8, top); c.lineTo(x + 1, top + 37); c.closePath(); } else c.roundRect(x - 7.2, top, 14.4, 20 + R() * 3, 4); c.fill(); c.lineWidth = 1.4; c.strokeStyle = 'rgba(50,28,14,.7)'; c.stroke(); if (!big) { c.fillStyle = '#d8cba8'; c.beginPath(); c.roundRect(x - 3.4, my + 26 - 10 * (k / 5) ** 2, 12, 20, 3); c.fill(); c.stroke(); } } c.restore();
  for (let k = 0; k < 64; k++) { const a = k / 64 * TAU; c.beginPath(); c.arc(FW / 2 + Math.cos(a) * FW * .465, FH / 2 + Math.sin(a) * FH * .472, 4.6, 0, TAU); c.fillStyle = d.c[k % 2]; c.fill(); c.lineWidth = 1.4; c.strokeStyle = d.ink; c.stroke(); }
  c.restore();
  // nose: rings and scales
  c.save(); c.beginPath(); c.rect(FW + 4, 0, 172, 200); c.clip(); c.fillStyle = d.c[0]; c.fillRect(FW, 0, 176, 204); for (let r = 0; r < 9; r++) for (let k = 0; k < 9; k++) { const x = FW + 4 + (k + (r % 2) * .5) * 21.5, y = 12 + r * 20; c.beginPath(); c.arc(x, y, 12, 0, Math.PI); c.fillStyle = [d.base, d.c[3], d.c[1]][(r + k) % 3]; c.fill(); c.lineWidth = 2; c.strokeStyle = d.ink; c.stroke(); } for (let k = 0; k < 3; k++) { c.fillStyle = d.ink; c.fillRect(FW, 150 + k * 18, 176, 7); c.fillStyle = d.c[1]; c.fillRect(FW, 152 + k * 18, 176, 3); } c.restore();
  // woven bamboo, dyed: over two, under two
  { const x0 = FW + 4, y0 = 204, w = 172, h = 228, n = 24, s = w / n; c.save(); c.beginPath(); c.rect(x0, y0, w, h); c.clip(); c.fillStyle = '#2a1a10'; c.fillRect(x0, y0, w, h); for (let r = 0; r * s < h; r++) for (let k = 0; k < n; k++) { const over = ((k + r) % 4) < 2, band = (r / 5 | 0) % 3; c.fillStyle = over ? (band === 1 ? d.hat[1] : d.hat[0]) : (band === 1 ? d.hat[0] : '#b98f55'); c.globalAlpha = clamp(.8 + R() * .3); over ? c.fillRect(x0 + k * s - .6, y0 + r * s + .9, s + 1, s - 1.6) : c.fillRect(x0 + k * s + .9, y0 + r * s - .6, s - 1.6, s + 1); c.globalAlpha = 1; } c.restore(); }
  // horn of coconut husk, rim cane
  { const g = c.createLinearGradient(0, 0, 160, 0); g.addColorStop(0, i === 4 ? '#7d2216' : '#5b3d22'); g.addColorStop(.6, i === 4 ? '#b5792c' : '#8a6438'); g.addColorStop(1, '#c0a068'); c.fillStyle = g; c.fillRect(0, 436, 160, 76); for (let k = 0; k < 260; k++) { c.fillStyle = R() < .5 ? 'rgba(40,22,8,.3)' : 'rgba(225,185,120,.25)'; c.fillRect(R() * 160 - 10, 436 + R() * 76, 14 + R() * 40, 1); } c.fillStyle = '#b8894e'; c.fillRect(164, 436, 80, 76); for (let k = 0; k < 18; k++) { c.fillStyle = k % 2 ? 'rgba(60,34,14,.5)' : 'rgba(255,230,180,.2)'; c.fillRect(164 + k * 4.5, 436, 2, 76); } }
  // a season of handling: paint rubbed off to the fibre along edges, dust in the strokes
  for (let k = 0; k < 170; k++) { const a = R() * TAU, r = .72 + R() * .3, x = FW / 2 + Math.cos(a) * FW * .5 * r, y = FH / 2 + Math.sin(a) * FH * .5 * r; c.fillStyle = `rgba(150,112,68,${.25 + R() * .4})`; c.fillRect(x, y, 1 + R() * 1.6, 3 + R() * 13); }
  for (let k = 0; k < 260; k++) { c.fillStyle = `rgba(${R() < .5 ? '30,18,10' : '205,175,130'},${.05 + R() * .16})`; c.fillRect(R() * FW, R() * FH, 1 + R(), 4 + R() * 26); }
  c.globalCompositeOperation = 'destination-out'; both((q, X) => { c.beginPath(); c.ellipse(X(ex), ey, 16, 15, 0, 0, TAU); c.fill(); }); // the eye holes
  return texOf(c0);
}
function paintBump() { // vertical palm fibre for the face, weave for the hat
  const R = rng(99), [c0, c] = cv(512, 512); c.fillStyle = '#808080'; c.fillRect(0, 0, 512, 512); for (let k = 0; k < 2600; k++) { const v = R() < .5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${.05 + R() * .11})`; c.fillRect(R() * 512, R() * 512 - 40, 1 + R() * 1.6, 30 + R() * 130); }
  const x0 = FW + 4, s = 172 / 24; for (let r = 0; r * s < 228; r++) for (let k = 0; k < 24; k++) { const over = ((k + r) % 4) < 2, g = over ? c.createLinearGradient(0, 204 + r * s, 0, 204 + r * s + s) : c.createLinearGradient(x0 + k * s, 0, x0 + k * s + s, 0); g.addColorStop(0, '#303030'); g.addColorStop(.5, '#e8e8e8'); g.addColorStop(1, '#303030'); c.fillStyle = g; c.fillRect(x0 + k * s, 204 + r * s, s, s); }
  return texOf(c0, false);
}
function paintCloth() { // sixteen scraps: old sarongs, checked waistcloths, flower prints
  const R = rng(4242), [c0, c] = cv(512, 512), P = [['#8e2230', '#e2b64a', '#efe2c6'], ['#23506b', '#d9d2bd', '#c9502f'], ['#d8a02c', '#7e2220', '#2c5a3e'], ['#2f6b47', '#e8d8a8', '#c43c4e'], ['#b8436a', '#f0dcc0', '#3a4f86'], ['#d8ccae', '#9c2a24', '#28548a'], ['#4a2c5e', '#e0a43a', '#d8d0c0'], ['#c65a26', '#f2e2b8', '#30283a']];
  for (let i = 0; i < 16; i++) { const x = i % 4 * 128, y = (i / 4 | 0) * 128, p = P[(i * 5 + (i >> 3)) % 8], k = (i + (i >> 2)) % 4; c.save(); c.beginPath(); c.rect(x, y, 128, 128); c.clip(); c.translate(x, y); c.fillStyle = p[0]; c.fillRect(0, 0, 128, 128);
    if (k === 0) for (let j = 0; j < 20; j++) { const a = (j % 4) * 32 + (j / 4 & 1) * 16 + 4, b = (j / 4 | 0) * 27 + 8; for (let q = 0; q < 5; q++) { c.fillStyle = p[1]; c.beginPath(); c.arc(a + Math.cos(q * 1.257) * 6, b + Math.sin(q * 1.257) * 6, 4.6, 0, TAU); c.fill(); } c.fillStyle = p[2]; c.beginPath(); c.arc(a, b, 3.4, 0, TAU); c.fill(); }
    else if (k === 1) for (let j = 0; j < 8; j++) { c.globalAlpha = .55; c.fillStyle = p[1]; c.fillRect(j * 16, 0, j % 2 ? 9 : 3, 128); c.fillRect(0, j * 16, 128, j % 2 ? 9 : 3); c.fillStyle = p[2]; c.fillRect(j * 16 + 11, 0, 2, 128); c.fillRect(0, j * 16 + 11, 128, 2); c.globalAlpha = 1; }
    else if (k === 2) for (let j = 0; j < 6; j++) { c.fillStyle = p[1]; c.fillRect(0, j * 22, 128, 6); c.fillStyle = p[2]; for (let q = 0; q < 9; q++) { c.beginPath(); c.moveTo(q * 15, j * 22 + 19); c.lineTo(q * 15 + 6, j * 22 + 9); c.lineTo(q * 15 + 12, j * 22 + 19); c.fill(); } }
    else for (let j = 0; j < 36; j++) { c.fillStyle = p[1 + j % 2]; c.beginPath(); c.arc((j % 6) * 22 + ((j / 6 & 1) * 11), (j / 6 | 0) * 22 + 9, 4.4, 0, TAU); c.fill(); }
    for (let j = 0; j < 500; j++) { c.fillStyle = R() < .5 ? 'rgba(0,0,0,.09)' : 'rgba(255,255,255,.06)'; R() < .5 ? c.fillRect(R() * 128, R() * 128, 1, 12) : c.fillRect(R() * 128, R() * 128, 12, 1); } c.restore(); }
  const t = texOf(c0); t.flipY = false; return t;
}

/* ---- small mesh builder: grids and tubes with colour as dirt and shade */
class Mesh { constructor(skin) { this.P = []; this.U = []; this.C = []; this.I = []; this.S = skin ? [] : null; this.W = skin ? [] : null; }
  grid(nu, nv, f, flip) { const b = this.P.length / 3; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const r = f(i / nu, j / nv, i, j); this.P.push(...r.p); this.U.push(...r.t); const k = r.c ?? 1; this.C.push(...(Array.isArray(k) ? k : [k, k, k])); if (this.S) { this.S.push(...r.s); this.W.push(...r.w); } } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, c = a + nu + 1; flip ? this.I.push(a, a + 1, c, a + 1, c + 1, c) : this.I.push(a, c, a + 1, a + 1, c, c + 1); } return this; }
  tube(pts, rad, seg, uv, col = 1) { const cur = new T.CatmullRomCurve3(pts.map(a => new T.Vector3(...a))), n = pts.length * 4, fr = cur.computeFrenetFrames(n), pt = Array.from({ length: n + 1 }, (_, i) => cur.getPointAt(i / n)); return this.grid(seg, n, (u, v, i, j) => { const a = u * TAU, r = rad(v), N = fr.normals[j], B = fr.binormals[j], p = pt[j], x = Math.cos(a) * r, y = Math.sin(a) * r; return { p: [p.x + N.x * x + B.x * y, p.y + N.y * x + B.y * y, p.z + N.z * x + B.z * y], t: uv(u, v), c: typeof col === 'function' ? col(u, v) : col }; }, true); }
  geo() { const g = new T.BufferGeometry(), f = (k, a, n) => g.setAttribute(k, new T.Float32BufferAttribute(a, n)); f('position', this.P, 3); f('uv', this.U, 2); f('color', this.C, 3); if (this.S) { g.setAttribute('skinIndex', new T.Uint8BufferAttribute(this.S, 4)); f('skinWeight', this.W, 4); } g.setIndex(this.I); g.computeVertexNormals(); return g; }
}
const uvr = (x0, y0, x1, y1) => (u, v) => [mix(x0, x1, u) / 512, 1 - mix(y0, y1, v) / 512];

/* mask surface in "eye space": origin between the eyes, metres for a grown-up */
const halfW = v => .118 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(v), v > 0 ? 3.2 : 2.3)), .42) * (v < 0 ? 1 - .16 * -v : 1);
function face(u, v) {
  const w = Math.max(.012, halfW(v)), x = u * w, y = v > 0 ? v * Y0 : v * Y1, ax = Math.abs(x); let z = .052 - Math.pow(ax / .118, 2) * .055 - Math.pow(Math.abs(v), 3) * (v > 0 ? .026 : .018) + (v < 0 ? .008 * -v : 0);
  const e = Math.hypot(ax - EX, y), m = Math.hypot(x / .07, (y + .1) / .026);
  z += .011 * Math.exp(-Math.pow((e - .031) / .008, 2)) - .010 * Math.exp(-Math.pow(e / .02, 2)); // carved ring round the hole, sunk socket
  z += .010 * Math.exp(-(Math.pow((ax - .056) / .024, 2) + Math.pow((y + .045) / .024, 2))); // cheeks
  z += .009 * Math.exp(-Math.pow((m - 1.05) / .22, 2)) - .004 * Math.exp(-m * m * 2); // lips stand proud
  z += .008 * Math.exp(-Math.pow((y - .052 - .012 * Math.sin(ax * 40)) / .009, 2)) * ss(.1, .07, ax); // brow
  return [x, y, z];
}
function shape(i) {
  if (shapes[i]) return shapes[i]; const d = D[i], b = new Mesh();
  b.grid(34, 40, (a, k) => { const u = a * 2 - 1, v = 1 - k * 2, p = face(u, v), edge = Math.max(Math.abs(u), Math.abs(v)), e = Math.hypot(Math.abs(p[0]) - EX, p[1]); return { p, t: [fx(p[0] / .118) / 512, 1 - fy(v) / 512], c: (1 - .35 * ss(.86, 1, edge)) * (.62 + .38 * ss(.014, .028, e)) }; });
  const flat = uvr(FW + 8, 4, FW + 172, 196), shade = (u, v) => .72 + .28 * ss(0, .2, v);
  if (i === 2) b.tube([[0, .020, .040], [0, -.008, .058], [0, -.030, .076], [0, -.046, .078], [0, -.056, .058]], v => .0085 + .0085 * Math.exp(-Math.pow((v - .66) / .2, 2)), 14, flat, shade); // old style: a small human nose
  else { const L = [1, 1.12, 1, 1.05, 1.22][i], sw = [.007, -.008, 0, -.007, .003][i]; // softwood carved like an elephant's trunk: broad root, hanging, tip curling up
    b.tube([[0, .014, .040], [0, -.014, .058], [sw * .2, -.042, .080 * L], [sw * .6, -.062, .108 * L], [sw, -.064, .138 * L], [sw * 1.3, -.046, .160 * L], [sw * 1.3, -.022, .164 * L]], v => (.0125 + .009 * Math.exp(-Math.pow((v - .24) / .13, 2)) - .007 * v) * (v > .97 ? .45 : 1), 14, flat, shade); }
  const horn = uvr(4, 440, 156, 508), hr = (u, v) => horn(v, u); for (const q of [-1, 1]) {
    if (d.horn === 1) b.tube([[q * .066, .118, .018], [q * .088, .152, .040], [q * .116, .178, .046], [q * .128, .214, .036], [q * .118, .244, .022]], v => .0155 * (1 - v * .86), 10, hr);
    if (d.horn === 2) b.tube([[q * .078, .110, .012], [q * .118, .126, .020], [q * .154, .154, .016], [q * .168, .194, .004], [q * .156, .226, -.006]], v => .0165 * (1 - v * .86), 10, hr);
    if (d.horn === 3) b.tube([[q * .070, .122, .020], [q * .104, .150, .046], [q * .148, .184, .044], [q * .168, .240, .026], [q * .146, .294, .006], [q * .112, .306, .0]], v => .0185 * (1 - v * .88), 12, hr);
    b.grid(6, 5, (s, k) => { const h = (k - .5) * .1 * Math.pow(1 - s, .7) + .035 * s; return { p: [q * (.106 + s * .052), h - .005, -.004 - s * .022 + .006 * Math.cos((k - .5) * 3)], t: uvr(20, 150, 70, 300)(s, 1 - k), c: .85 }; }, q > 0); // ears: flat sheath cut like a flame
  }
  // hat: a sticky-rice steamer, squeezed so the rim rises left and right
  const H = [.185, .175, .2, .18, .235][i], hv = uvr(FW + 6, 206, FW + 174, 430), N = 44, hat = (a, k, off) => { const th = a * TAU + Math.PI, s = Math.sin(th), c = Math.cos(th), f = Math.pow(k, 1.25), rx = mix(.104, i === 4 ? .19 : .172, f) + off, rz = mix(.122, .118, f) + off, lift = Math.pow(Math.abs(s), 1.6) * .062 * f - (1 - Math.abs(s)) * .012 * f; return [s * rx, .098 + k * H + lift, -.066 + c * rz - k * .035]; }, saw = a => Math.abs(((a * 4) % 2) - 1);
  b.grid(N, 9, (a, k) => ({ p: hat(a, k, 0), t: hv(saw(a), 1 - k), c: .7 + .3 * ss(0, .3, k) }), true);
  b.grid(N, 5, (a, k) => ({ p: hat(a, .22 + .78 * (1 - k), -.006), t: hv(saw(a), k), c: .42 - .2 * k }), true);
  { const cane = uvr(168, 440, 240, 508), cur = new T.CatmullRomCurve3(Array.from({ length: N }, (_, k) => new T.Vector3(...hat(k / N, 1, -.003))), true); b.grid(6, 60, (u, v) => { const p = cur.getPointAt(v % 1), o = v * TAU + Math.PI, a = u * TAU; return { p: [p.x + Math.sin(o) * Math.cos(a) * .0062, p.y + Math.sin(a) * .0062, p.z + Math.cos(o) * Math.cos(a) * .0062], t: cane((v * 8) % 1, u) }; });
    b.grid(36, 2, (a, k) => ({ p: hat(a, .01 + k * .11, .004 + .004 * Math.sin(k * Math.PI)), t: uvr(4, 440, 156, 508)((a * 9) % 1, k), c: .8 }), true); }
  if (i === 4) for (let k = -4; k <= 4; k++) { const a = k * .2, l = .15 - Math.abs(k) * .011; b.grid(2, 4, (u, v) => { const x = (u - .5) * 2 * (.013 + .007 * Math.sin(v * 2.6)) * (v > .9 ? .25 : 1), y = v * l; return { p: [k * .016 + x * Math.cos(a) + y * Math.sin(a), .135 + y * Math.cos(a) - x * Math.sin(a), .038 - .004 * Math.abs(k) - v * .012 + (k % 2) * .003], t: uvr(FW + 20 + (k + 4) * 14, 6, FW + 34 + (k + 4) * 14, 140)(u, 1 - v), c: .8 + .2 * v }; }, true); } // the champion's fan of painted slats
  return shapes[i] = b.geo();
}
function maskMaterial(i) {
  if (mats[i]) return mats[i]; const m = mats[i] = new T.MeshStandardMaterial({ map: maps[i] ||= paintMap(i), bumpMap: bump ||= paintBump(), bumpScale: 1.6, roughness: .68, metalness: 0, vertexColors: true, side: T.DoubleSide, alphaTest: .5, envMapIntensity: .7 });
  m.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <map_fragment>', '#include <map_fragment>\n if(!gl_FrontFacing && vMapUv.x < .655 && vMapUv.y > .157) diffuseColor.rgb = vec3(.16,.105,.06);').replace('#include <emissivemap_fragment>', FILL).replace('#include <lights_fragment_end>', LIT); }; m.customProgramCacheKey = () => 'festmask'; return m;
}

/* ---- what the wearer's own body becomes */
const REST = '#include <begin_vertex>\nvRest=position;';
function headMat(d) { // only a band round the eyes is kept behind the mask, so nothing can ever poke through it
  let m = heads.get(d); if (m) return m; const J = d.H.J, src = d.mats[1], k = J.eyeL[0] / EX, n = a => a.toFixed(4); m = src.clone();
  m.onBeforeCompile = s => { src.onBeforeCompile(s); s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <begin_vertex>', REST); s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest;').replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>\n { vec3 r = vRest - vec3(0.,${n(J.eyeL[1])},${n(J.eyeL[2])}); if (abs(r.y) > ${n(.03 * k)} || r.z < ${n(-.012 * k)} || abs(r.x) > ${n(.055 * k)} || r.z > ${n(.030 * k)}) discard; }`); };
  m.customProgramCacheKey = () => src.customProgramCacheKey() + 'band' + d.n; heads.set(d, m); return m;
}
function bodyMat(d) {
  let m = bodies.get(d); if (m) return m; const J = d.H.J, n = a => a.toFixed(4), v3 = a => `vec3(${a.map(n).join(',')})`, k = J.eyeL[0] / EX; m = new T.MeshStandardMaterial({ map: d.mats[0].map, normalMap: d.mats[0].normalMap, normalScale: new T.Vector2(.7, .7), roughness: .9, envMapIntensity: .55 });
  m.onBeforeCompile = s => {
    s.uniforms.uCloth = { value: cloth ||= paintCloth() };
    s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vRest,vRn;').replace('#include <begin_vertex>', REST + ' vRn=normal;');
    s.fragmentShader = s.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vRest,vRn; uniform sampler2D uCloth; float hs(vec2 p){ return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5); }
      vec3 rag(vec2 q){ q/=${n(.105 * k)}; q.x+=q.y*.05; float row=floor(q.y); q.x+=hs(vec2(row,3.))*.7; q.x*=.82+.36*hs(vec2(row,9.)); vec2 c=floor(vec2(q.x,row)),f=fract(q); float h=hs(c),g=floor(h*16.); vec2 t=(vec2(mod(g,4.),floor(g/4.))+.06+.88*f)/4.; vec3 col=textureGrad(uCloth,t,dFdx(q)*.22,dFdy(q)*.22).rgb*(.72+.4*hs(c+7.)); vec2 b=min(f,1.-f); float d=min(b.x,b.y), st=step(.5,fract((b.x<b.y?f.y:f.x)*9.))*smoothstep(.075,.06,d)*smoothstep(.035,.05,d); return mix(col,vec3(.72,.66,.52),st*.7)*(.45+.55*smoothstep(0.,.03,d)); }`)
      .replace('#include <map_fragment>', `#include <map_fragment>
      { vec3 r=vRest,a=abs(normalize(vRn)),m=vec3(abs(r.x),r.yz),wr=${v3([Math.abs(J.haL[0]), J.haL[1], J.haL[2]])},ad=normalize(wr-${v3([Math.abs(J.foL[0]), J.foL[1], J.foL[2]])}); float side=step(0.,r.x),along=dot(m-wr,ad),arm=step(${n(J.arL[0] * 1.03)},m.x)*step(${n(J.haL[1] - .3 * k)},m.y);
        vec2 q=a.z>a.x*.9?r.xy:vec2(r.z+3.,r.y); if(arm>.5) q=vec2(a.z>.6?dot(m.xy,vec2(-ad.y,ad.x))+7.:r.z+5.,dot(m,ad)); q.x+=side*arm*11.;
        float lum=dot(diffuseColor.rgb,vec3(.3,.6,.1)),keep=max(smoothstep(-.012,-.002,along)*arm,smoothstep(${n(.105 * k)},${n(.095 * k)},r.y));
        diffuseColor.rgb=mix(rag(q)*(.82+.3*clamp(lum*1.4,0.,1.)),diffuseColor.rgb,keep); }`).replace('#include <emissivemap_fragment>', FILL).replace('#include <lights_fragment_end>', LIT);
  };
  m.customProgramCacheKey = () => 'rag' + d.n; bodies.set(d, m); return m;
}

/* hood, rag collar, belt and waist fringe: one skinned mesh cut to this person's own outline */
const HOOD = [26, 16];
function ragGeo(d) {
  let e = rags.get(d); if (e) return e; const { J, names } = d.H, B = Object.fromEntries(names.map((n, i) => [n, i])), k = J.eyeL[0] / EX, g = d.geo, P = g.attributes.position, S = g.attributes.skinIndex, W = g.attributes.skinWeight, torso = new Set(['spine', 'spine1', 'pelvis', 'chest', 'clL', 'clR', 'thL', 'thR', 'neck'].map(n => B[n])), cz = (J.pelvis[2] + J.chest[2]) / 2, NA = 32, y0 = J.pelvis[1] - .5 * k, st = .04 * k, NY = Math.ceil((J.head[1] - y0) / st) + 1;
  const prof = new Float32Array(NA * NY); for (let i = 0; i < P.count; i++) { let bw = 0, bb = 0; for (let c = 0; c < 4; c++) { const w = W.getComponent(i, c); if (w > bw) { bw = w; bb = S.getComponent(i, c); } } if (!torso.has(bb)) continue; const j = Math.round((P.getY(i) - y0) / st); if (j < 0 || j >= NY) continue; const x = P.getX(i), z = P.getZ(i) - cz, a = Math.round((Math.atan2(x, z) / TAU + 1) % 1 * NA) % NA; prof[j * NA + a] = Math.max(prof[j * NA + a], Math.hypot(x, z)); }
  for (let j = 0; j < NY; j++) { const r = prof.slice(j * NA, j * NA + NA), q = r.slice(); for (let a = 0; a < NA; a++) if (!r[a]) { let n = 1; while (n < NA && !r[(a + n) % NA] && !r[(a - n + NA) % NA]) n++; q[a] = n < NA ? Math.max(r[(a + n) % NA], r[(a - n + NA) % NA]) : .12 * k; } for (let a = 0; a < NA; a++) prof[j * NA + a] = Math.max(q[a], .96 * q[(a + 1) % NA], .96 * q[(a + NA - 1) % NA]); }
  const at = (th, y) => { const a = ((th / TAU) % 1 + 1) % 1 * NA, a0 = a | 0, f = a - a0, h = clamp((y - y0) / st, 0, NY - 1.001), j = h | 0, s = (jj, aa) => prof[jj * NA + aa % NA]; return mix(mix(s(j, a0), s(j, a0 + 1), f), mix(s(j + 1, a0), s(j + 1, a0 + 1), f), h - j); };
  const b = new Mesh(true), R = rng(d.n.length * 131 + 7), sk = (a, b2, w) => ({ s: [B[a], B[b2], 0, 0], w: [w, 1 - w, 0, 0] }), scrap = (n, u, v) => [((n % 4) + .06 + .88 * clamp(u)) / 4, ((n / 4 | 0) + .06 + .88 * clamp(v)) / 4], ey = J.eyeL[1], ez = J.eyeL[2], sh = J.arL[1], sx = J.arL[0], saw = x => Math.abs((x % 2) - 1), hn = [5, 9, 2, 12, 7, 0][d.n.length % 6];
  // hood: round the skull, flat and dark behind the face, down over the neck
  b.grid(...HOOD, (a, t) => { const th = a * TAU + Math.PI, s = Math.sin(th), c = Math.cos(th); let y, rx, rz, oz; if (t < .55) { const p = t / .55 * Math.PI * .62, r = Math.sin(p); y = ey + (.135 * Math.cos(p) - .004) * k + .002; rx = .118 * k * r; rz = .128 * k * r; oz = ez - .068 * k; } else { const q = (t - .55) / .45, w = 1 - .12 * Math.sin(q * Math.PI); y = mix(ey - .055 * k, sh + .02 * k, q); rx = mix(.110 * k, sx * .78, Math.pow(q, 1.8)) * w; rz = mix(.119, .125, q) * k * w; oz = mix(ez - .068 * k, cz + .012, q * q * (3 - 2 * q)); }
    let z = oz + c * rz, dark = 0; const lim = ez - .016 * k; if (y > ey - .1 * k && z > lim) { z = lim - .004 * (1 - Math.abs(s)); dark = ss(.095 * k, .06 * k, Math.abs(s * rx)); } const pl = 1 + .02 * Math.sin(a * 60) * ss(.5, 1, t);
    return { p: [s * rx * pl, y, z], t: scrap(hn, saw(a * 3), saw(t * 1.7)), c: mix(.8 + .1 * Math.sin(a * 60), .02, dark), ...sk('head', 'chest', clamp((y - sh - .03 * k) / (J.head[1] - sh - .02))) }; }, true);
  // collar: a cloth yoke, then two layers of torn strips
  const yoke = (th, v) => { const s = Math.sin(th), c = Math.cos(th), y = mix(ey - .125 * k, sh + (.050 - .05 * Math.abs(c)) * k, Math.pow(v, 1.15)), o = Math.max(at(th, sh - .06 * k) + .014 * k, .1 * k); return [s * mix(.082 * k, Math.min(sx * .96, o), v), y, cz + mix(.012, 0, v) + c * mix(.082 * k, Math.min(o, .16 * k) * .94, Math.pow(v, .9))]; };
  b.grid(28, 4, (a, v) => ({ p: yoke(a * TAU, v), t: scrap(hn, saw(a * 4), v), c: .55 + .3 * v, ...sk('chest', 'neck', mix(.6, 1, v)) }), true);
  const strip = (th, w, y1, len, out, layer, fn, skin) => { const n = R() * 16 | 0, tilt = (R() - .5) * .25, tone = .7 + R() * .4, cut = (R() - .5) * .05 * k, x0 = R() * .5; b.grid(2, 5, (u, v) => { const q = th + (u - .5) * w * (1 - v * .15) + tilt * v * .4, y = y1 - v * len - (v === 1 ? cut * (u - .5) * 2 : 0), p = fn(q, y, v, out + .004 * k * layer + .01 * k * Math.sin(v * 3 + n) * v + .004 * k * (1 - Math.abs(u - .5) * 2)); return { p, t: scrap(n, x0 + u * .42, v), c: tone * (.78 + .22 * ss(0, .25, v)) * (.62 + .38 * (1 - Math.abs(u - .5) * 2)), ...skin(p, v) }; }, true); };
  for (let l = 0; l < 2; l++) for (let i = 0; i < 28; i++) { const th = (i + l * .5) / 28 * TAU, y1 = sh + (.054 - .05 * Math.abs(Math.cos(th))) * k, sd = Math.abs(Math.sin(th)); strip(th + (R() - .5) * .06, .17 + R() * .07, y1, (.13 + R() * .09 + l * .05) * k, .006 * k, 2 - l, (q, y, v, o) => { const top = yoke(q, 1), s = Math.sin(q), c = Math.cos(q), r = Math.max(at(q, y) + .012 * k, .1 * k), f = ss(0, .3, v); return [mix(top[0], s * Math.min(Math.max(r, sx * .95 * Math.abs(s)), sx + .045 * k), f) + s * o, y, mix(top[2], cz + c * Math.min(r, .24 * k), f) + c * o]; }, (p, v) => { const aw = .55 * ss(.6, .95, sd); return { s: [B.chest, B[p[0] > 0 ? 'arL' : 'arR'], B.spine1, 0], w: [(1 - aw) * (1 - v * .25), aw, (1 - aw) * v * .25, 0] }; }); }
  // rope belt and the skirt of rags
  const by = J.pelvis[1] + .16 * k, wide = (q, y) => { let r = 0; for (let t = 0; t < 5; t++) r = Math.max(r, at(q, y + t * .05 * k)); return r; };
  b.grid(36, 5, (a, u) => { const th = a * TAU, r = at(th, by) + .016 * k, q = u * TAU, o = Math.cos(q) * .011 * k; return { p: [Math.sin(th) * (r + o), by + Math.sin(q) * .011 * k + .003 * Math.sin(a * 200), cz + Math.cos(th) * (r + o)], t: scrap(5, .5 + .1 * Math.sin(a * 220), u), c: .75 + .2 * Math.sin(a * 226 + q * 2), ...sk('spine', 'pelvis', .6) }; });
  for (let l = 0; l < 2; l++) for (let i = 0; i < 26; i++) { const th = (i + l * .5) / 26 * TAU; strip(th + (R() - .5) * .06, .19 + R() * .08, by + .004, (.34 + R() * .1 + l * .09) * k, .014 * k, 2 - l, (q, y, v, o) => { const r = Math.max(wide(q, y), at(q, by)) + o + .02 * k * v; return [Math.sin(q) * r, y, cz + Math.cos(q) * r]; }, (p, v) => { const t = .35 * ss(.4, 1, v); return { s: [B.pelvis, B[p[0] > 0 ? 'thL' : 'thR'], B.spine, 0], w: [(1 - t) * (.55 + .45 * v), t, (1 - t) * .45 * (1 - v), 0] }; }); }
  const geo = b.geo(), fr = at(.42, by - .02 * k) + .03 * k; e = { geo, bell: new T.Vector3(Math.sin(.42) * fr, by - .012 * k, cz + Math.cos(.42) * fr) }; rags.set(d, e); return e;
}
function hoodless(d) { let g = bare.get(d); if (!g) { const s = ragGeo(d).geo; g = new T.BufferGeometry(); for (const k in s.attributes) g.setAttribute(k, s.attributes[k]); g.setIndex(new T.BufferAttribute(s.index.array.slice(HOOD[0] * HOOD[1] * 6), 1)); bare.set(d, g); } return g; } // the same rags once the mask comes off
function ragMaterial() { if (!ragMat) { ragMat = new T.MeshStandardMaterial({ map: cloth ||= paintCloth(), roughness: .93, vertexColors: true, side: T.DoubleSide, envMapIntensity: .5 }); ragMat.onBeforeCompile = s => { s.fragmentShader = s.fragmentShader.replace('#include <emissivemap_fragment>', FILL).replace('#include <lights_fragment_end>', LIT); }; ragMat.customProgramCacheKey = () => 'rags'; } return ragMat; }
function bell() { // หมากกะแหล่ง: a beaten cowbell on a cord, clapper showing below the lip
  if (bellGeo) return bellGeo; const b = new Mesh(), col = [.78, .56, .26], R = v => .021 + .014 * Math.pow(v, 1.6) + (v > .95 ? .003 : 0), o = () => [0, 0];
  b.grid(20, 7, (a, v) => { const th = a * TAU, r = v === 0 ? 0 : R(v); return { p: [Math.sin(th) * r * 1.15, -.04 - Math.max(0, v - .02) * .062, Math.cos(th) * r * .82], t: [0, 0], c: col.map(q => q * (.72 + .28 * v) * (.92 + .1 * Math.sin(a * 37 + v * 9))) }; }, true); b.grid(20, 1, (a, v) => { const th = a * TAU, r = R(1) * (1 - v * .995) * .93; return { p: [Math.sin(th) * r * 1.15, -.1 + v * .02, Math.cos(th) * r * .82], t: [0, 0], c: [.10, .07, .04] }; });
  b.tube([[0, .004, 0], [0, -.02, .001], [0, -.042, 0]], () => .0032, 6, o, [.32, .2, .11]); b.tube([[0, -.08, 0], [0, -.1, .001], [0, -.115, 0]], v => .003 + .0065 * ss(.5, .9, v), 8, o, [.3, .2, .12]); return bellGeo = b.geo();
}

export function initMask(THREE) { T = THREE; }
/** dresses a Person (people.js) made from data d; n = design, ghost = silent bell, glowing eyes */
export function dress(av, d, n, ghost) {
  n = ((n | 0) % 5 + 5) % 5; const J = d.H.J, k = J.eyeL[0] / EX, R = ragGeo(d), own = d.mats, none = own[0].clone(); none.visible = false; const set = own.map((m, i) => i === 0 ? bodyMat(d) : i === 1 && !ghost ? headMat(d) : none); av.mesh.material = set;
  const top = new T.Group(), at = new T.Vector3(0, J.eyeL[1] - J.head[1], J.eyeL[2] - J.head[2]), pick = o => { o.raycast = () => {}; o.frustumCulled = false; o.castShadow = true; return o; }; top.position.copy(at); top.scale.setScalar(k); av.b.head.add(top);
  top.add(pick(new T.Mesh(shape(n), maskMaterial(n))));
  const rag = pick(new T.SkinnedMesh(R.geo, ragMaterial())); rag.receiveShadow = true; rag.bind(av.mesh.skeleton, new T.Matrix4()); av.group.add(rag);
  bellMat ||= new T.MeshStandardMaterial({ vertexColors: true, metalness: .75, roughness: .38, side: T.DoubleSide, envMapIntensity: 1.2 }); const bl = pick(new T.Mesh(bell(), bellMat)); bl.scale.setScalar(1.15 * k); bl.position.copy(R.bell).sub(new T.Vector3(...J.pelvis)); av.b.pelvis.add(bl);
  let glow = null; if (ghost) { glow = pick(new T.Mesh(new T.PlaneGeometry(.16, .07), new T.ShaderMaterial({ uniforms: { k: { value: .35 }, t: { value: 0 } }, transparent: true, depthWrite: false, blending: T.AdditiveBlending, vertexShader: 'varying vec2 v; void main(){ v=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }', fragmentShader: 'varying vec2 v; uniform float k,t; void main(){ vec2 q=vec2(abs(v.x)-.031,v.y); float r=length(q)/.0165, a=(exp(-r*r*5.)*1.5+exp(-r*r*1.1)*.75)*(.88+.12*sin(t*1.7+v.x*30.)); vec3 c=mix(vec3(.10,.95,.55),vec3(.75,1.,.85),exp(-r*r*7.)); gl_FragColor=vec4(c*a*smoothstep(1.6,1.,r)*(.35+2.2*k),1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' }))); glow.castShadow = false; glow.position.z = .05; glow.renderOrder = 6; top.add(glow); }
  let lift = 0, up = false, bx = 0, bz = 0, vx = 0, vz = 0, lx = 0, lz = 0, first = true; const wp = new T.Vector3(), t0 = Math.random() * 9;
  return {
    eyes(v) { if (glow) glow.material.uniforms.k.value = clamp(v); }, unmask() { up = true; }, ring(force) { if (!ghost || force) { vx += 7; vz += 9; } },
    update(dt, t) {
      if (glow) glow.material.uniforms.t.value = t + t0;
      if (up && lift < 1) { lift = Math.min(1, lift + dt / .65); if (lift > .12 && av.mesh.material === set) { av.mesh.material = own.map((m, i) => i ? m : set[0]); rag.geometry = hoodless(d); if (glow) glow.visible = false; } const e = lift * lift * (3 - 2 * lift), w = Math.sin(e * Math.PI); top.rotation.x = -e * 1.02; top.position.set(at.x, at.y + (.075 * e + .03 * w) * k, at.z + (.035 * w - .03 * e) * k); }
      if (!dt) return; bl.parent.getWorldPosition(wp); if (first) { lx = wp.x; lz = wp.z; first = false; } const w = ghost ? 0 : Math.hypot(clamp((wp.x - lx) / dt, -3, 3), clamp((wp.z - lz) / dt, -3, 3)) * 1.1, s = Math.min(dt, .03); lx = wp.x; lz = wp.z; vx += (-bx * 95 - vx * 2.6 + Math.sin(t * 9.5) * w * 24) * s; vz += (-bz * 95 - vz * 2.6 + Math.sin(t * 8.3 + 1) * w * 30) * s; bx = clamp(bx + vx * s, -.35, .9); bz = clamp(bz + vz * s, -.9, .9); bl.rotation.set(-bx, 0, bz);
    },
    dispose() { glow?.material.dispose(); glow?.geometry.dispose(); none.dispose(); },
  };
}
