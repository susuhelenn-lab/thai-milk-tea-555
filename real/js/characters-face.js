// Heads. One sculpted skin per person (radial cast of a distance field) with blend shapes; eyes, lids, lashes and lips are shaded per pixel in head space.
import { T, K, clamp, lerp, ss, gauss, cnv, rng, noise, smin, smax, ell, cap, nets, fieldNormals, fieldAO, skinLight } from './characters-kit.js';

export const MORPHS = ['jaw', 'smile', 'frown', 'pucker', 'browUp', 'browIn', 'angry', 'sneer', 'puff'];
/* metres, head space: origin between the ears, +y up, +z out of the face */
export const FACE = { w: 1, jawW: 1, jawY: 0, chin: 1, cheek: 1, fat: 0, brow: 1, noseW: 1, noseL: 1, noseB: 1, lip: 1, mouthW: 1, eyeX: .0315, eyeY: 0, eyeW: .0166, eyeH: .0064, eyeLo: .0039, tilt: .08, crease: 1, age: 0, tone: '#b98560', blush: .5, lipC: '#9c5c50', lipGloss: 0, iris: '#2a1608', stubble: 0, freckle: 0, lash: .5, liner: 0, shadow: 0, browW: 1, browC: '#17100c', browY: 0, browTilt: 0, browLen: 1, seed: 1 };
const EZ = .0655, ER = .0122, CY = -.02, MOUTH = .444; // mouth line lies on a cone from the casting centre

export function headField(P) {
  const w = P.w, jw = P.jawW * w, jy = P.jawY, fat = P.fat, ag = P.age;
  return (x, y, z) => {
    const ax = Math.sqrt(x * x + 1e-8), tp = lerp(1, .30 + .70 * P.jawW, ss(-.015, -.085, y));
    let d = ell(x, y - .032, z + .014, .0745 * w, .081, .094);
    d = smin(d, ell(x, y - .048, z - .022, .058 * w, .052, .060), .03);                                   // forehead
    d = smin(d, ell(x / tp, y + .030, z - .022, .0560 * w + fat * .006, .079, .0585) * tp, .035);                     // face mask
    d = smin(d, cap(ax, y, z, .0455 * jw + fat * .004, -.050 + jy, .002, .0165 * jw, -.094 + jy, .052, .0150 + fat * .004, .0135), .030); // jaw bone
    d = smin(d, ell(x, y + .0975 - jy, z - .0665, .0165 * P.chin, .0125, .0115 + .002 * P.chin), .022);                     // chin
    d = smin(d, ell(ax - .0415 * w, y + .0245, z - .0480, .0185, .0135 * P.cheek, .0175), .038);             // cheekbone
    if (fat > 0) d = smin(d, ell(ax - .038 * P.jawW, y + .056, z - .043, .019, .024, .022), .03 * fat + .010);
    d = smin(d, cap(ax, y, z, .010, .0185, .0785 + .002 * P.brow, .046 * w, .0205, .0585, .0040 + .0035 * Math.min(P.brow, 1.3), .0035 + .0025 * Math.min(P.brow, 1.3)), .016);     // brow ridge
    d = smax(d, -ell(ax - P.eyeX, y - .0005 - P.eyeY, z - .0905, .0185, .0115, .0118 + .0032 * Math.min(P.brow, 1.3)), .014);                       // socket
    d = smin(d, Math.hypot(ax - P.eyeX, (y - P.eyeY) * 1.04, z - EZ) - ER - .0012, .0045);                          // lids over the ball
    if (ag > 0) d = smin(d, ell(ax - P.eyeX, y + .0155 - P.eyeY, z - .0715, .0125, .0035, .005), .006 + ag * .004);                  // bags
    // nose
    const nl = -.0335 * P.noseL, nw = P.noseW, nz = .0945 + .007 * P.noseB;
    d = smin(d, cap(x, y, z, 0, .010, .0785 + .003 * P.noseB, 0, nl + .006, nz - .003, .0056, .0078), .013);
    d = smin(d, ell(x, y - nl, z - nz, .0098 * lerp(1, nw, .6), .0085, .0088), .009);
    d = smin(d, ell(ax - .0118 * nw, y - nl + .0015, z - .0885, .0064 * nw, .0066, .0092), .0055);
    d = smax(d, -ell(ax - .0062 * nw, y - nl + .0092, z - .0945, .0036 * nw, .0034, .0062), .003);
    // mouth: muzzle, lips on an arc, philtrum, the parting line
    d = smin(d, ell(x, y + .064, z - .0665, .0285 * P.mouthW, .0215, .0185), .020);
    const t = ax / (.0245 * P.mouthW), arc = -.0115 * t * t, my = y + .0632, lt = Math.max(0, 1 - t * t), full = P.lip;
    d = smin(d, Math.hypot(Math.max(0, ax - .0225 * P.mouthW), (my - .0042 * lt) * 1.05, z - .0812 - arc - .0012 * lt) - .0046 * (.45 + .55 * lt) * full, .006);
    d = smin(d, Math.hypot(Math.max(0, ax - .0205 * P.mouthW), my + .0056 * lt, z - .0800 - arc) - .0056 * (.42 + .58 * lt) * full, .006);
    d = smax(d, -(Math.hypot(my * 1.0, Math.max(0, z < .0905 + arc ? .0905 + arc - z : 0)) - .0011) - (ax > .0265 * P.mouthW ? (ax - .0265 * P.mouthW) * 1.2 : 0), .002);
    d = smax(d, -ell(x, y + .0505, z - .0955, .0030, .0075, .0034), .004);
    d = smax(d, -ell(x, y + .0805, z - .0945, .0155, .0045, .0072), .010);                                             // under the lower lip
    if (ag > 0) { const s = cap(ax, y, z, .0175 * nw, -.036, .0905, .031, -.060, .076, .0016, .0012); d = smax(d, -s - .0016 + (1 - ag) * .002, .011); }
    d = smax(d, -ell(ax - .078 * w, y - .020, z - .046, .012, .026, .026), .02);                                       // temple
    // neck
    const nk = P.neck || .047; d = smin(d, cap(x, y, z, 0, -.05, -.022, 0, -.175, -.040, nk, nk * 1.1), .026);
    d = smin(d, cap(ax, y, z, .043 * jw, -.052, -.024, .016, -.150, .000, .008, .007), .024);
    return d;
  };
}
function earField(P) { return (x, y, z) => { // a left ear, local space
  const a = .28, Y = y * Math.cos(a) - z * Math.sin(a), Z = y * Math.sin(a) + z * Math.cos(a), r = Math.hypot(Y / 1.5, Z + Y * .12); let d = Math.hypot(Math.max(0, Math.abs(r - .0155) - .0005), x - .010 - .22 * Math.max(0, .016 - Math.abs(Z))) - .0033; d = smin(d, ell(x - .004, Y, Z - .002, .0045, .022, .0125), .006); d = smin(d, ell(x - .007, Y + .0255, Z - .004, .0048, .0078, .0068), .006); d = smax(d, -ell(x - .0115, Y + .001, Z - .003, .0062, .0105, .0065), .003); return smin(d, ell(x - .006, Y + .003, Z - .0125, .004, .005, .003), .004); }; }

const LON = 52, rows = (() => { // latitude rows, dense across the face, four of them glued to the mouth line
  const n = 52, w = p => .55 + 1.9 * gauss(p - 1.83, .42), acc = [0]; for (let i = 1; i <= 400; i++) acc.push(acc[i - 1] + w(i / 400 * Math.PI)); const out = []; for (let i = 0; i <= n; i++) { const t = i / n * acc[400]; let j = acc.findIndex(v => v >= t); if (j < 1) j = 1; out.push((j - 1 + (t - acc[j - 1]) / (acc[j] - acc[j - 1])) / 400 * Math.PI); }
  const m = Math.PI / 2 + MOUTH, keep = out.filter(p => Math.abs(p - m) > .024); keep.push(m - .0115, m - .0035, m + .0035, m + .0115); return keep.sort((a, b) => a - b);
})(), J = rows.findIndex(p => p > Math.PI / 2 + MOUTH - .012);

/** displacement of a rest point under one expression; a = row relation to the lips (-2..2, 0 none) */
function shape(name, x, y, z, q, o, P) {
  const ax = Math.abs(x), s = Math.sign(x) || 1, front = ss(.0, .05, z), mw = .0245 * P.mouthW; let X = 0, Y = 0, Z = 0;
  const corner = gauss(ax - mw, .017) * gauss(y + .063, .019) * front;
  if (name === 'jaw') {
    const below = q ? (q > 0 ? 1 : 0) : y < -.0632 ? 1 : 0, span = q ? Math.pow(Math.max(0, 1 - (ax / (mw * .98)) ** 2), .6) : 1, side = ss(.055, .03, ax - clamp((-.07 - y) * .6, 0, .03)), k = below * ss(-.165, -.118, y) * ss(-.02, .045, z) * (q ? span * .94 + .06 * 0 : lerp(side, 1, 0) * ss(-.0632, -.070 - ss(mw * .6, mw * 1.25, ax) * .016, y));
    const A = .30 * k, hy = -.012, hz = .004, cy = y - hy, cz = z - hz; Y = cy * Math.cos(A) - cz * Math.sin(A) + hy - y; Z = cz * Math.cos(A) + cy * Math.sin(A) + hz - z;
    if (q === -1 || q === 1) { Z -= .022 * span; if (q < 0) Y += .003 * span; } X = -s * corner * .004;
    if (!q && y < -.03 && y > -.0632) Y -= .0018 * gauss(y + .06, .01) * front;
  } else if (name === 'smile') {
    X = s * corner * .0118; Y = corner * .0100; Z = -corner * .0060; const ck = gauss(ax - .040, .017) * gauss(y + .032, .017) * front; Y += ck * .0038; Z += ck * .0034; X += s * ck * .001;
    const lip = gauss(y + .063, .012) * front * ss(mw * 1.4, 0, ax); Z -= lip * .0025; Y += (y > -.0632 ? .0012 : .0004) * lip; const lid = gauss(ax - .034, .016) * gauss(y + .014, .006) * front; Y += lid * .002;
  } else if (name === 'frown') { Y = -corner * .0118; X = s * corner * .0020; const ch = gauss(ax, .018) * gauss(y + .086, .010) * front; Y += ch * .0025; Z += ch * .0015; const l = gauss(y + .068, .006) * ss(mw, 0, ax) * front; Y += l * .0015; }
  else if (name === 'pucker') { const l = gauss(y + .0632, .014) * ss(.04, .008, ax) * front; X = -x * .38 * gauss(y + .0632, .013) * front * ss(.05, .02, ax); Z = l * .0065; }
  else if (name === 'browUp') { const b = gauss(y - .026, .013) * ss(.072, .05, ax) * front; Y = b * .0100; const f = gauss(y - .05, .02) * front; Y += f * .003; }
  else if (name === 'browIn') { const b = gauss(y - .024, .012) * gauss(ax - .012, .014) * front; Y = b * .0085; X = -s * b * .002; Z += b * .001; }
  else if (name === 'angry') { const b = gauss(y - .022, .012) * gauss(ax - .014, .017) * front; Y = -b * .0095; X = -s * b * .0055; Z = b * .0024; const u = gauss(y - .024, .010) * gauss(ax - .044, .012) * front; Y += u * .002; }
  else if (name === 'sneer') { const n = gauss(ax - .015, .010) * gauss(y + .036, .012) * front; Y = n * .0042; X = s * n * .0018; const u = gauss(y + .057, .006) * ss(mw * 1.1, .002, ax) * front; if (q ? q < 0 : y > -.0632) Y += u * .0035; }
  else if (name === 'puff') { const c = gauss(ax - .043, .02) * gauss(y + .052, .022) * front; X = s * c * .007; Z = c * .005; }
  return o[0] = X, o[1] = Y, o[2] = Z, o;
}
/** hair(x,y,z) -> 0..1 scalp darkness under the hair */
export function buildHead(P, scalp) {
  P = { ...FACE, ...P }; const f = headField(P), R = rows.length, pos = [], kind = [], idx = [], lipQ = [], rnd = rng(P.seed + 40), as = (rnd() - .5) * .0022;
  for (let j = 0; j < R; j++) for (let i = 0; i <= LON; i++) {
    const u = i / LON * 2 - 1, a = Math.PI * (.36 * u + .64 * u * u * u), ph = rows[j], sy = Math.cos(ph), sr = Math.sin(ph), dx = Math.sin(a) * sr, dz = Math.cos(a) * sr; let r = .36;
    for (let k = 0; k < 90; k++) { const d = f(dx * r, CY + sy * r, dz * r); if (d < .00002 || r < .02) break; r -= d * .8; }
    pos.push(dx * r, CY + sy * r, dz * r); const q = j >= J && j < J + 4 && Math.abs(dx * r) < .0245 * P.mouthW && dz > 0 ? [-2, -1, 1, 2][j - J] : 0; lipQ.push(q); kind.push(0, Math.abs(q) === 1 ? Math.pow(1 - (dx * r / (.0245 * P.mouthW)) ** 2, .5) : 0, scalp ? scalp(dx * r, CY + sy * r, dz * r) : 0);
  }
  for (let j = 0; j < R - 1; j++) for (let i = 0; i < LON; i++) { const a = j * (LON + 1) + i, b = a + LON + 1; idx.push(a, b, a + 1, b, b + 1, a + 1); }
  const n0 = pos.length / 3, nor = [...fieldNormals(f, pos, .0011)], ao = [...fieldAO(f, pos, nor, .012)];
  const gridN = p => { const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(p, 3)); g.setIndex(idx); g.computeVertexNormals(); return g.attributes.normal.array; };
  const base = gridN(pos), mp = [], mn = [], o = [0, 0, 0];
  for (const name of MORPHS) { const d = new Float32Array(n0 * 3), q = new Float32Array(n0 * 3); for (let i = 0; i < n0; i++) { shape(name, pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2], lipQ[i], o, P); for (let k = 0; k < 3; k++) { d[i * 3 + k] = o[k]; q[i * 3 + k] = pos[i * 3 + k] + o[k]; } } const nn = gridN(q), dn = new Float32Array(n0 * 3); for (let i = 0; i < dn.length; i++) dn[i] = clamp(nn[i] - base[i], -1, 1) * (lipQ[i / 3 | 0] ? .9 : .5); mp.push([...d]); mn.push([...dn]); }
  // ears
  const add = (p, n, a, ix, k, mir) => { const s = pos.length / 3; for (let i = 0; i < p.length; i += 3) { pos.push(p[i], p[i + 1], p[i + 2]); nor.push(n[i], n[i + 1], n[i + 2]); ao.push(a[i / 3]); kind.push(k, 0, 0); for (let m = 0; m < MORPHS.length; m++) { mp[m].push(0, 0, 0); mn[m].push(0, 0, 0); } } for (let i = 0; i < ix.length; i += 3) mir ? idx.push(s + ix[i], s + ix[i + 2], s + ix[i + 1]) : idx.push(s + ix[i], s + ix[i + 1], s + ix[i + 2]); };
  if (!P.noEars) { const e = earField(P), g = nets(e, [-.008, -.042, -.026], [.024, .038, .026], .0034), n = fieldNormals(e, g.pos, .001), a = fieldAO(e, g.pos, n, .006), k = .40; for (const s of [1, -1]) { const p = [], m = []; for (let i = 0; i < g.pos.length; i += 3) { const [x, y, z] = [g.pos[i], g.pos[i + 1], g.pos[i + 2]]; p.push(s * (.0655 * P.w + x * Math.cos(k) - z * Math.sin(k) * .9), y - .012, -.012 + z * Math.cos(k) - x * Math.sin(k)); m.push(s * (n[i] * Math.cos(k) - n[i + 2] * Math.sin(k)), n[i + 1], n[i + 2] * Math.cos(k) - n[i] * Math.sin(k)); } add(p, m, a, g.idx, 3, s < 0); } }
  { const p = [], n = [], a = [], ix = [], N = 20; for (let i = 0; i <= N; i++) { const t = i / N * 2 - 1, x = t * .0262 * P.mouthW, z = .0760 - t * t * .0150; for (const [y, dz] of [[-.0530, -.001], [-.0638 + Math.abs(t) * .0016, 0]]) { p.push(x, y, z + dz); n.push(t * .6, 0, .8); a.push(ss(1.25, .5, Math.abs(t)) * .9); } if (i) { const b = i * 2; ix.push(b - 2, b - 1, b, b - 1, b + 1, b); } } const v0 = pos.length / 3; add(p, n, a, ix, 1); const sm = MORPHS.indexOf('smile'); for (let i = 0; i <= N; i++) for (let k = 0; k < 2; k++) { const t = i / N * 2 - 1; mp[sm][(v0 + i * 2 + k) * 3 + 1] = t * t * .0085; } }
  const g = new T.BufferGeometry(), F = (n, a, k) => g.setAttribute(n, new T.Float32BufferAttribute(a, k)), kk = new Float32Array(ao.length * 4); for (let i = 0; i < ao.length; i++) { kk[i * 4] = kind[i * 3]; kk[i * 4 + 1] = kind[i * 3 + 1]; kk[i * 4 + 2] = kind[i * 3 + 2]; kk[i * 4 + 3] = ao[i]; }
  for (let i = 0; i < pos.length; i += 3) { const x = pos[i], y = pos[i + 1]; if (pos[i + 2] > 0) pos[i + 1] += x * as * 3 * gauss(y + .03, .05); }
  F('position', pos, 3); F('normal', nor, 3); F('aK', kk, 4); g.setIndex(idx); g.morphAttributes.position = mp.map(a => new T.Float32BufferAttribute(a, 3)); g.morphAttributes.normal = mn.map(a => new T.Float32BufferAttribute(a, 3)); g.morphTargetsRelative = true;
  return { geo: g, P, field: f };
}

/* ---------------------------------------------------------- painted detail, projected from the front: brows, lines, moles, stubble */
const DS = .2;
export function decal(P, extra) {
  P = { ...FACE, ...P }; const N = 448, c = cnv(N, N), g = c.getContext('2d'), r = rng(P.seed + 9), S = N / DS, X = x => N / 2 + x * S, Y = y => N / 2 - (y + .015) * S;
  g.clearRect(0, 0, N, N); g.lineCap = 'round';
  const line = (pts, w, col, bl = 0) => { g.filter = bl ? `blur(${bl}px)` : 'none'; g.strokeStyle = col; g.lineWidth = w * S; g.beginPath(); pts.forEach(([x, y], i) => i ? g.lineTo(X(x), Y(y)) : g.moveTo(X(x), Y(y))); g.stroke(); g.filter = 'none'; };
  const curve = (a, b, c2, w, col, bl) => { const p = []; for (let i = 0; i <= 14; i++) { const t = i / 14, u = 1 - t; p.push([u * u * a[0] + 2 * u * t * b[0] + t * t * c2[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c2[1]]); } for (let i = 1; i < p.length; i++) line([p[i - 1], p[i]], w * Math.sin(i / 15 * Math.PI) + .0001, col, bl); };
  const A = P.age, dk = a => `rgba(84,44,30,${a * .6})`;
  for (const s of [1, -1]) {
    if (A) { curve([s * .017, -.036], [s * .027, -.044], [s * .032, -.066], .0022, dk(.26 * A), 3); for (let i = 0; i < 4; i++) curve([s * (.049 + i * .0005), .006 - i * .005], [s * .055, .006 - i * .006], [s * .0605, .009 - i * .0078], .0006, dk(.34 * A), .6); curve([s * .020, -.011], [s * .031, -.018], [s * .044, -.010], .0010, dk(.34 * A), 1.2); curve([s * .026, -.073], [s * .029, -.08], [s * .027, -.088], .0009, dk(.2 * A), 1); curve([s * .004, .016], [s * .0055, .022], [s * .004, .028], .0008, dk(.3 * A), .8); }
    // brows: hundreds of short hairs along an arch
    const L = .033 * P.browLen, n = 460 * P.browW; for (let i = 0; i < n; i++) { const t = r(), th = (.0038 * P.browW) * (t < .2 ? .75 + t * 1.2 : 1 - (t - .2) * 1.02), x = .0125 + t * L, arch = .0275 + P.browY + .0052 * Math.sin(Math.min(1, t * 1.35) * Math.PI * .62) - .0058 * Math.max(0, t - .6) * 2.2 + P.browTilt * (t - .5) * .01, y = arch + (r() - .5) * 2 * th, a = lerp(1.25, .12, Math.pow(t, .6)) - (y - arch) / th * .4, l = .0035 + r() * .0035; const al = (.32 + r() * .5) * (t < .08 ? .5 : 1); g.globalAlpha = al; line([[s * x, y], [s * (x + Math.cos(a) * l), y + Math.sin(a) * l]], .00034 + r() * .00026, P.browC); } g.globalAlpha = 1;
  }
  if (A) for (let i = 0; i < 3; i++) { const y = .048 + i * .0105; curve([-.034, y + .001], [0, y + .004 - r() * .006], [.034, y], .0007, dk(.26 * A), 1); }
  const spots = (n, al, rad, col, box) => { for (let i = 0; i < n; i++) { const x = (r() - .5) * box[0], y = box[1] + r() * box[2]; g.fillStyle = col; g.globalAlpha = al * r(); g.beginPath(); g.arc(X(x), Y(y), rad * S * (.4 + r()), 0, 7); g.fill(); } g.globalAlpha = 1; };
  spots(26 + P.freckle * 420, P.freckle ? .42 : .22, .0005 + (P.freckle ? .0003 : 0), '#5a2c17', [.11, -.06, .075]); spots(A * 26, .22, .0017, '#6a3f25', [.13, -.06, .13]); spots(P.age > .1 ? 2 : 0, .6, .0007, '#2e1710', [.1, -.08, .11]);
  if (P.stubble) { const n = 5200 * P.stubble; for (let i = 0; i < n; i++) { const x = (r() - .5) * .13, y = -.118 + r() * .075, ax = Math.abs(x), must = y > -.058 ? gauss(y + .053, .005) * (ax < .029 ? 1 : 0) : 0, jaw = y < -.07 || ax > .026 ? ss(-.052 - (ax > .045 ? -.03 : 0), -.068, y) : 0, ch = ax < .018 && y < -.072 ? 1 : 0; if (r() > Math.max(must, jaw * .72, ch) || (y > -.0715 && y < -.0555 && ax < .0245 * P.mouthW)) continue; g.globalAlpha = .28 + r() * .4; line([[x, y], [x + (r() - .5) * .001, y - .0011]], .00032, '#17110f'); } g.globalAlpha = 1; }
  extra?.(g, X, Y, S, r, line, curve);
  g.globalAlpha = 1; for (const q of [[0, 0, N, 5], [0, N - 5, N, 5], [0, 0, 5, N], [N - 5, 0, 5, N]]) g.clearRect(...q);
  const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; t.premultiplyAlpha = true; t.anisotropy = 4; return t;
}

const FRAG_PARS = `
uniform sampler2D tPore, tDecal; uniform vec3 uTone, uLip, uIris, uHairC, uCamH; uniform vec4 uEye, uEye2, uLook, uLids, uMk, uSkin; uniform mat3 uH2V; uniform float uMouthW, uWet; varying vec3 vR, vH, vRN; varying vec4 vKk;
float eyeM, eyeRough, eyeGlint, fillA; vec3 eyeN; float lipM, gW;
vec3 triN(sampler2D t, vec3 p, vec3 w, float k){ vec3 a=texture2D(t,p.zy).xyz,b=texture2D(t,p.xz).xyz,c=texture2D(t,p.xy).xyz; vec2 x=(a.xy*2.-1.)*k,y=(b.xy*2.-1.)*k,z=(c.xy*2.-1.)*k; gW=dot(w,vec3(a.z,b.z,c.z)); return vec3(0.,x.y,x.x)*w.x+vec3(y.x,0.,y.y)*w.y+vec3(z.x,z.y,0.)*w.z; }
`;
const FRAG_COLOR = `
  eyeGlint = 0.; fillA = 0.; eyeM = 0.; lipM = 0.; eyeRough = .5; eyeN = vec3(0.,0.,1.); vec3 rn = normalize(vRN); vec3 tw = pow(abs(rn), vec3(4.)); tw /= tw.x+tw.y+tw.z; vec3 dN = vec3(0.); float rough = .5; float kd = vKk.x, aoV = vKk.w;
  float sd = vR.x < 0. ? -1. : 1.; float px = abs(vR.x);
  if (kd > .5 && kd < 1.5) { float t = vR.x*235.; float g = smoothstep(.0,.16,abs(fract(t*.5+.5)-.5)); diffuseColor.rgb = mix(vec3(.24,.17,.13), vec3(.42,.355,.28), g) * aoV * mix(.55,1.,smoothstep(-.0540,-.0600,vR.y)); rough = .34; }
  else {
    // skin: tone, mottling, blood
    float m1 = vn(vR*62.), m2 = vn(vR*170.), m3 = vn(vR*21.); vec3 c = uTone; c *= mix(vec3(.95,.925,.92), vec3(1.035,1.03,1.02), m1*.55+m2*.45); c = mix(c, c*vec3(1.02,.965,.94), m3*.45);
    float front = smoothstep(.0,.05,vR.z); float nose = exp(-dot(vec2(vR.x*62.,(vR.y+.032)*55.),vec2(vR.x*62.,(vR.y+.032)*55.)))*front; vec2 ck = vec2((px-.040)*42.,(vR.y+.030)*48.); float cheek = exp(-dot(ck,ck))*front; float ear = step(2.5,kd);
    float red = clamp(nose*.8+cheek*.9+ear*.8,0.,1.)*uSkin.x; c *= mix(vec3(1.), vec3(1.07,.89,.86), red); c = mix(c, c*vec3(1.10,.66,.58), clamp(nose*1.1+cheek*1.0,0.,1.)*uSkin.z); c = mix(c, c*vec3(1.05,1.03,.92), smoothstep(.02,.06,vR.y)*front*.5);
    vec2 ew = vec2((px-uEye.x)*38.,(vR.y-uEye.y+.004)*56.); c *= mix(vec3(1.), vec3(.76,.68,.69), exp(-dot(ew,ew))*front*uSkin.w);                       // thin skin round the eye
    float beard = smoothstep(-.052,-.074,vR.y)*smoothstep(-.135,-.11,vR.y)*smoothstep(-.02,.03,vR.z); beard = max(beard, exp(-pow((vR.y+.053)*170.,2.))*smoothstep(.032,.024,px)*front); c = mix(c, c*vec3(.70,.74,.78), beard*uSkin.y);
    c *= 1. - .30*smoothstep(-.10,-.15,vR.y);
    float oil = clamp(nose*1.1 + smoothstep(.03,.055,vR.y)*smoothstep(.04,.0,px)*.7*front + cheek*.35,0.,1.); rough = mix(.66,.44,oil) + (m1-.5)*.16 - uWet*(.10+.16*step(.62,m2)); dN = triN(tPore, vR*40., tw, .17*(1.-.5*beard)); c *= .94 + .09*gW; sssAmt = 1.;
    // lips
    float tl = vR.x/(.0245*uMouthW), q = max(0.,1.-tl*tl), my = vR.y+.0632; float up = .0088*pow(q,.62)*(1.-.26*exp(-tl*tl*38.)), lo = -.0108*pow(q,.72); float e = .0011; lipM = (my>0. ? smoothstep(up+e,up-e,my) : smoothstep(lo-e*1.4,lo+e,my))*front*step(tl*tl,1.02); float lines = .86+.22*vn(vec3(vR.x*950.,vR.y*130.,1.));
    c = mix(c, uLip*lines*(my>0.?.86:1.04), lipM*.72); rough = mix(rough, mix(.44,.16,uMk.x), lipM); c *= mix(1., .55, exp(-my*my*9e5)*step(tl*tl,1.15)*front);
    // scalp under the hair
    c = mix(c, uHairC*(.55+.6*vn(vec3(vR.x*700.,vR.y*90.,vR.z*700.))), vKk.z); rough = mix(rough,.7,vKk.z);
    if (front > .01 && kd < .5) { vec4 dc = texture2D(tDecal, vec2(vR.x, vR.y+.015)/${DS.toFixed(1)}+.5); dc *= smoothstep(.12,.4,rn.z); c = c*(1.-dc.a)+dc.rgb; }
    // eye: opening is a pair of curves; the ball behind it is ray traced
    if (vR.z > .035 && px < .062 && abs(vR.y-uEye.y) < .025) {
      vec2 q2 = vec2(px-uEye.x, vR.y-uEye.y); float t = q2.x/uEye.z; q2.y -= uEye2.x*q2.x + .0012*(t<0.?t*t*-.6:0.); float s = max(0.,1.-t*t); float lidc = sd > 0. ? uLids.x : uLids.y;
      float hu = uEye.w*pow(s,.62)*(1.-.12*t), hl = -uEye2.y*pow(s,.8)*(1.+.12*t); hl = mix(hl, hu*.45, uLids.z*.55); float u = mix(hu, hl*.82, clamp(lidc,0.,1.)); if (lidc < 0.) u = hu - lidc*.0032*pow(s,.6);
      float aa = max(fwidth(q2.y), .00006); float dTop = u-q2.y, dBot = q2.y-hl; float open = smoothstep(-aa*.5,aa*1.1,min(dTop,dBot))*step(t*t,1.);
      // lid: crease, lash line, liner, lower waterline
      float cr = q2.y-(u + mix(.0016,.0040,clamp(1.-lidc,0.,1.))*pow(max(0.,1.-t*t*.8),.5)); c *= 1. - .38*uEye2.z*exp(-cr*cr*2.2e6)*smoothstep(1.35,.8,abs(t)); float lid = smoothstep(0.,.0008,q2.y-u)*smoothstep(.0048,.001,q2.y-u)*step(abs(t),1.1); c *= 1.-.10*lid;
      c = mix(c, uMk.yzw*(.6+.4*m2), uLids.w*smoothstep(.0095,.001,q2.y-u)*smoothstep(-.001,.0005,q2.y-u)*smoothstep(1.35,.6,abs(t)));
      float la = uEye2.w*(.75+.5*smoothstep(-.4,1.,t)); float ll = smoothstep(.0010*la+.0005,.0001,abs(dTop+.0003)); float st = smoothstep(.35,.6,vn(vec3((q2.x+(-dTop)*.9*t)*2300.,3.,sd)))*smoothstep(.0034*la,.0006,-dTop)*step(0.,-dTop); float ends = smoothstep(1.12,.97,abs(t)); c = mix(c, vec3(.022,.014,.011), clamp(ll*(.66+.34*la)+st*.75*la,0.,1.)*ends);
      float wl = smoothstep(.0011,.0002,abs(dBot+.0004)); c = mix(c, uTone*vec3(.95,.58,.54), wl*.55*ends); c *= 1.-.22*smoothstep(.0030,.0008,abs(dBot+.0022))*ends;
      if (open > 0.) {
        vec3 E = vec3(sd*uEye.x, uEye.y, ${EZ}), ro = uCamH-E, rd = normalize(vH-uCamH); float b = dot(ro,rd), h = b*b-dot(ro,ro)+${(ER * ER).toExponential(5)}; vec3 hp = h > 0. ? ro+rd*(-b-sqrt(h)) : vec3(vH-E); vec3 n = normalize(hp); vec3 g = normalize(vec3(uLook.x - sd*.035, uLook.y, 1.)); float an = acos(clamp(dot(n,g),-1.,1.));
        float ir = smoothstep(.665,.62,an); vec3 sc = vec3(.47,.435,.40); sc *= mix(vec3(1.), vec3(.98,.80,.74), smoothstep(.45,1.,abs(t))*.8); sc *= 1.-.12*smoothstep(.55,.75,vn(n*34.))*smoothstep(.5,.9,an);
        vec3 tx = normalize(cross(g,vec3(0.,1.,0.))), ty = cross(tx,g); float th = atan(dot(n,ty),dot(n,tx)); float fb = vn(vec3(th*7.,an*9.,2.))*.6+vn(vec3(th*19.,an*5.,5.))*.4; vec3 ic = uIris*(.50+.8*fb)*(1.+.5*smoothstep(.34,.22,an)); ic *= mix(1.,.22,smoothstep(.50,.65,an)); float pu = smoothstep(uLook.z+.025,uLook.z-.01,an); ic = mix(ic, vec3(.004), pu); vec3 ec = mix(sc, ic, ir);
        ec *= mix(.58,1.,smoothstep(0.,.0030,dTop))*mix(.72,1.,smoothstep(0.,.0014,dBot)); ec += smoothstep(.0009,.0002,dBot)*.05; eyeM = open; vec3 hl = normalize(vec3(-.30,.36,1.)); vec3 vd = normalize(uCamH-E); vec3 cn = normalize(hl+vd*.55); eyeGlint = open*(smoothstep(.9915,.9965,dot(n,cn))*1.2 + .16*smoothstep(.93,.99,dot(n,normalize(vec3(.35,-.25,1.)+vd*.5)))); c = mix(c, ec, open); n = normalize(mix(n, normalize(n+g*.35), ir)); eyeN = uH2V*n; eyeRough = mix(.42,.50,ir); lipM *= 1.-open;
      }
    }
    float mi = vKk.y; c = mix(c, mix(vec3(.10,.022,.018), vec3(.02,.004,.004), smoothstep(.2,.9,mi)), smoothstep(.04,.35,mi)*uLook.w); rough = mix(rough, .3, mi*uLook.w);
    diffuseColor.rgb = c * mix(1., aoV, mix(.55,.26,front)*(1.-eyeM)); fillA = mix(.045, .105, front) + eyeM*.02; sssAmt = 1.-eyeM;
  }
`;
export function headMaterial(P, dec, hairC, ghost) {
  P = { ...FACE, ...P }; const col = h => new T.Color(h), V4 = (a, b, c, d) => new T.Vector4(a, b, c, d), mk = col(P.shadowC || '#7a4a48');
  const u = { tPore: { value: K.pore }, tDecal: { value: dec }, uTone: { value: col(P.tone).lerp(new T.Color('#9a8474'), .10).multiplyScalar(.84) }, uLip: { value: col(P.lipC) }, uIris: { value: col(P.iris) }, uHairC: { value: col(hairC || '#0d0907') }, uCamH: { value: new T.Vector3(0, 0, 2) }, uEye: { value: V4(P.eyeX, P.eyeY, P.eyeW, P.eyeH) }, uEye2: { value: V4(P.tilt, P.eyeLo, P.crease, P.lash + P.liner) }, uLook: { value: V4(0, 0, .2, 0) }, uLids: { value: V4(0, 0, 0, P.shadow) }, uMk: { value: V4(P.lipGloss, mk.r, mk.g, mk.b) }, uSkin: { value: V4(P.blush, P.stubble * .8, P.burn || 0, .22 + P.age * .4) }, uH2V: { value: new T.Matrix3() }, uMouthW: { value: P.mouthW }, uWet: { value: P.wet ?? .6 } };
  const m = new T.MeshStandardMaterial({ color: '#fff', roughness: .5, metalness: 0, envMapIntensity: .75 }); if (ghost) { m.transparent = true; m.opacity = .84; m.emissive.set('#74c49c'); m.emissiveIntensity = .075; } m.userData.u = u;
  m.onBeforeCompile = sh => {
    Object.assign(sh.uniforms, u);
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aK; varying vec3 vR, vH, vRN; varying vec4 vKk;').replace('#include <skinning_vertex>', 'vR = position; vH = transformed; vRN = normal; vKk = aK;\n#include <skinning_vertex>');
    skinLight(sh);
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + FRAG_PARS).replace('#include <color_fragment>', FRAG_COLOR).replace('#include <roughnessmap_fragment>', 'float roughnessFactor = clamp(mix(rough, eyeRough, eyeM), .05, 1.);')
      .replace('#include <emissivemap_fragment>', 'totalEmissiveRadiance += diffuseColor.rgb*vec3(1.,.86,.72)*fillA + vec3(1.,.9,.74)*eyeGlint;').replace('#include <normal_fragment_maps>', '{ vec3 q1 = dFdx(vR), q2 = dFdy(vR), s1 = dFdx(-vViewPosition), s2 = dFdy(-vViewPosition), rx = normalize(cross(q1,q2)), sN = normalize(cross(s1,s2)), a1 = normalize(q1), b1 = normalize(cross(rx,a1)), a2 = normalize(s1), b2 = normalize(cross(sN,a2)); normal = normalize(normal + (a2*dot(dN,a1) + b2*dot(dN,b1))*(1.-eyeM)); if (eyeM > 0.) normal = normalize(mix(normal, eyeN, eyeM)); }');
  };
  m.customProgramCacheKey = () => 'char-head'; return m;
}
