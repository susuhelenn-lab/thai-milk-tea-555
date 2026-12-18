// Human hands sculpted as one continuous skin: bones -> smooth distance field -> surface net.
import { THREE, mat, sph, limb, tor, tube, L } from './world-kit.js';

const V = (a, b, c) => new THREE.Vector3(a, b, c), lerp = (a, b, t) => a + (b - a) * t;
const smin = (a, b, k) => { const h = Math.max(k - Math.abs(a - b), 0) / k; return Math.min(a, b) - h * h * k * .25; };
function seg(p, q, rp, rq) { const ax = p.x, ay = p.y, az = p.z, bx = q.x - ax, by = q.y - ay, bz = q.z - az, l = 1 / (bx * bx + by * by + bz * bz); return (x, y, z) => { const px = x - ax, py = y - ay, pz = z - az; let h = (px * bx + py * by + pz * bz) * l; h = h < 0 ? 0 : h > 1 ? 1 : h; const dx = px - bx * h, dy = py - by * h, dz = pz - bz * h; return Math.sqrt(dx * dx + dy * dy + dz * dz) - (rp + (rq - rp) * h); }; }

// joints: wrist, elbow, fingers[4][mcp,pip,dip,tip], thumb[cmc,mcp,ip,tip]; `dorsal(p)` points to the back of a finger
function skin(def) {
  const { wrist: W, elbow: E, fingers: F, thumb: T } = def, parts = [], R = [[.0098, .0088, .0078, .0066], [.0100, .0090, .0080, .0068], [.0095, .0085, .0076, .0064], [.0084, .0074, .0067, .0056]];
  const fing = F.map((f, i) => { const s = [0, 1, 2].map(k => seg(f[k], f[k + 1], R[i][k], R[i][k + 1])), kn = [1, 2].map(k => seg(f[k], V(f[k].x + 1e-5, f[k].y, f[k].z), R[i][k] * 1.07, R[i][k] * 1.07)); return (x, y, z) => smin(Math.min(smin(smin(s[0](x, y, z), s[1](x, y, z), .004), s[2](x, y, z), .003), 9), Math.min(kn[0](x, y, z), kn[1](x, y, z)), .003); });
  const th = [seg(T[0], T[1], .0165, .0122), seg(T[1], T[2], .0118, .0102), seg(T[2], T[3], .0106, .0076)], thenar = seg(T[0].clone().lerp(W, .25), T[1].clone().lerp(F[0][0], .12), .0175, .0125);
  const mc = F.map((f, i) => seg(W.clone().lerp(f[0], .12).add(V(0, (1.5 - i) * .007, 0)), f[0], .0150, [.0122, .0124, .0117, .0108][i])), kk = F.map((f, i) => seg(f[0], V(f[0].x + 1e-5, f[0].y, f[0].z), R[i][0] * 1.16, R[i][0] * 1.16));
  const ax = E.clone().sub(W).normalize(), side = V(0, 1, 0).cross(ax).normalize().multiplyScalar(.0085), up = ax.clone().cross(side).normalize().multiplyScalar(.0085), mid = W.clone().lerp(E, .5);
  const fa = [seg(W.clone().add(up), mid.clone().addScaledVector(up, 1.9), .0185, .029), seg(W.clone().sub(up), mid.clone().addScaledVector(up, -1.9), .0180, .027), seg(mid.clone().addScaledVector(up, 1.7), E.clone().addScaledVector(up, 1.8), .029, .037), seg(mid.clone().addScaledVector(up, -1.7), E.clone().addScaledVector(up, -1.8), .028, .036)];
  const ulna = seg(W.clone().addScaledVector(ax, .012).addScaledVector(def.back || up, 1.1), W.clone().addScaledVector(ax, .016).addScaledVector(def.back || up, 1.1), .0105, .0105);
  return (x, y, z) => {
    let p = smin(smin(mc[0](x, y, z), mc[1](x, y, z), .012), smin(mc[2](x, y, z), mc[3](x, y, z), .012), .012); for (const k of kk) p = smin(p, k(x, y, z), .005);
    let f = 9; for (const g of fing) f = smin(f, g(x, y, z), .0014); p = smin(p, f, .0055);
    let t = smin(smin(th[0](x, y, z), th[1](x, y, z), .006), th[2](x, y, z), .005); p = smin(p, smin(t, thenar(x, y, z), .012), .011);
    const a = smin(smin(fa[0](x, y, z), fa[1](x, y, z), .02), smin(fa[2](x, y, z), fa[3](x, y, z), .02), .02); return smin(smin(p, a, .02), ulna(x, y, z), .008);
  };
}
function net(f, lo, hi, h) { // naive surface nets with coarse skipping
  const nx = Math.ceil((hi.x - lo.x) / h), ny = Math.ceil((hi.y - lo.y) / h), nz = Math.ceil((hi.z - lo.z) / h), sx = nx + 1, sxy = sx * (ny + 1), D = new Float32Array(sxy * (nz + 1)), Q = 5, diag = Q * h * .9;
  for (let c = 0; c <= nz; c += Q) for (let b = 0; b <= ny; b += Q) for (let a = 0; a <= nx; a += Q) { const d = f(lo.x + (a + Q / 2) * h, lo.y + (b + Q / 2) * h, lo.z + (c + Q / 2) * h), skip = Math.abs(d) > diag + .004; for (let k = c; k < c + Q && k <= nz; k++) for (let j = b; j < b + Q && j <= ny; j++) for (let i = a, q = k * sxy + j * sx + a; i < a + Q && i <= nx; i++, q++) D[q] = skip ? d : f(lo.x + i * h, lo.y + j * h, lo.z + k * h); }
  const P = [], I = [], id = new Int32Array(D.length).fill(-1), C = [0, 1, sx, sx + 1, sxy, sxy + 1, sxy + sx, sxy + sx + 1], Ed = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) { const q = k * sxy + j * sx + i; let m = 0; for (let c = 0; c < 8; c++) if (D[q + C[c]] < 0) m |= 1 << c; if (!m || m === 255) continue; let x = 0, y = 0, z = 0, n = 0; for (const [a, b] of Ed) { const da = D[q + C[a]], db = D[q + C[b]]; if ((da < 0) === (db < 0)) continue; const t = da / (da - db); x += lerp(a & 1, b & 1, t); y += lerp(a >> 1 & 1, b >> 1 & 1, t); z += lerp(a >> 2, b >> 2, t); n++; } id[q] = P.length / 3; P.push(lo.x + (i + x / n) * h, lo.y + (j + y / n) * h, lo.z + (k + z / n) * h); }
  const face = (a, b, c, d, fl) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; fl ? I.push(a, b, c, a, c, d) : I.push(a, c, b, a, d, c); };
  for (let k = 1; k < nz; k++) for (let j = 1; j < ny; j++) for (let i = 1; i < nx; i++) { const q = k * sxy + j * sx + i, s = D[q] < 0; if (s !== D[q + 1] < 0) face(id[q], id[q - sx], id[q - sx - sxy], id[q - sxy], !s); if (s !== D[q + sx] < 0) face(id[q], id[q - sxy], id[q - sxy - 1], id[q - 1], !s); if (s !== D[q + sxy] < 0) face(id[q], id[q - 1], id[q - 1 - sx], id[q - sx], !s); }
  const g = new THREE.BufferGeometry(), N = new Float32Array(P.length), e = .0006; for (let i = 0; i < P.length; i += 3) { const x = P[i], y = P[i + 1], z = P[i + 2]; let a = f(x + e, y, z) - f(x - e, y, z), b = f(x, y + e, z) - f(x, y - e, z), c = f(x, y, z + e) - f(x, y, z - e); const l = 1 / (Math.hypot(a, b, c) || 1); N[i] = a * l; N[i + 1] = b * l; N[i + 2] = c * l; }
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setIndex(I); return g;
}

const SK = { pbr: [0, .47, 0, 0], l: L.skin, w: 0 }, NAIL = { pbr: [0, .3, 0, 0], l: L.paint, w: 0 };
function sculpt(def, base) {
  const f = skin(def), lo = V(9, 9, 9), hi = V(-9, -9, -9); for (const p of [def.wrist, def.elbow, ...def.fingers.flat(), ...def.thumb]) { lo.min(p); hi.max(p); } lo.addScalar(-.045); hi.addScalar(.045);
  const g = net(f, lo, hi, .0027), P = g.attributes.position, N = g.attributes.normal, joints = [...def.fingers.flatMap(q => [q[0], q[1], q[2]]), def.thumb[1], def.thumb[2]], tips = [...def.fingers.map(q => q[3]), def.thumb[3]], c = [], v = V(0, 0, 0);
  for (let i = 0; i < P.count; i++) { v.fromBufferAttribute(P, i); let j = 1, t = 1; for (const q of joints) j = Math.min(j, v.distanceTo(q)); for (const q of tips) t = Math.min(t, v.distanceTo(q)); const ao = Math.max(.35, Math.min(1, .3 + .7 * f(v.x + N.getX(i) * .009, v.y + N.getY(i) * .009, v.z + N.getZ(i) * .009) / .009)), r = Math.max(0, 1 - Math.max(0, j - .008) / .007) * .5 + Math.max(0, 1 - t / .016) * .6, arm = Math.min(1, v.distanceTo(def.wrist) / .12); c.push([ao * (1 + r * .10 - arm * .04), ao * (1 - r * .16) * (.97 + .03 * ao), ao * ao * (1 - r * .16)]); }
  const nails = []; for (const [q, w] of [...def.fingers.map((a, i) => [a, [.0059, .0061, .0057, .0048][i]]), [def.thumb, .0078]]) { const a = q[q.length - 2], b = q[q.length - 1], d = b.clone().sub(a).normalize(), o = def.dorsal(b, q === def.thumb).addScaledVector(d, -def.dorsal(b, q === def.thumb).dot(d)).normalize(), s = new THREE.Vector3().crossVectors(o, d), c0 = b.clone().addScaledVector(d, w * .05); let k = .003; while (f(c0.x + o.x * k, c0.y + o.y * k, c0.z + o.z * k) < 0 && k < .02) k += .0004; c0.addScaledVector(o, k - w * .23); nails.push([new THREE.Matrix4().makeBasis(s, o, d).setPosition(c0), w]); }
  return (b, m, color = base) => b.within(m, () => { b.add(g, color, mat(), { ...SK, fn: (x, y, z, i) => c[i] }); for (const [n, w] of nails) b.add(sph(1, 16, 12), '#b07a64', n.clone().multiply(mat(0, 0, 0, 0, 0, 0, w, w * .36, w * 1.35)), NAIL); });
}

export const SKIN = '#946247';
export function makeHands(R0, R1, H, neckY) {
  const rad = y => R0 + (R1 - R0) * y / H, on = (a, y, o) => V(Math.cos(a) * (rad(y) + o), y, -Math.sin(a) * (rad(y) + o)), D = Math.PI / 180;
  // right hand around the cup: thumb on the near side, fingers behind
  const grip = sculpt({ wrist: V(.098, .012, .058), elbow: V(.180, -.185, .205), back: V(.0085, .002, -.003),
    fingers: [0, 1, 2, 3].map(i => { const y = .104 - i * .0215, s = [0, 3, 1, -5][i], l = [1, 1.05, 1, .84][i]; return [on((14 + s) * D, y - .002, .0135), on((14 + s + 40 * l) * D, y + .002, .0105), on((14 + s + 66 * l) * D, y + .003, .0092), on((14 + s + 89 * l) * D, y + .003, .0082)]; }),
    thumb: [V(.084, .034, .046), on(-47 * D, .066, .0135), on(-76 * D, .084, .0112), on(-101 * D, .094, .0100)], dorsal: (p, th) => V(p.x, th ? .004 : 0, p.z).normalize() }, SKIN);
  // fist closed on a thin vertical bar at the origin: bag neck, jug handle
  const bar = (a, y, r) => V(Math.cos(a) * r, y, Math.sin(a) * r);
  const fist = sculpt({ wrist: V(.094, -.030, .034), elbow: V(.205, -.20, .115), back: V(.004, .006, -.006),
    fingers: [0, 1, 2, 3].map(i => { const y = .016 - i * .0185, k = [1, 1, .97, .88][i]; return [V(.056 * k, y + .006 - i * .002, -.026 + i * .002), V(.016 * k, y + .006, -.0335 * k), V(-.0145, y + .002, -.0155), V(-.0125, y - .001, .0085)]; }),
    thumb: [V(.074, -.016, .034), V(.047, .006, .0375), V(.018, .020, .0335), V(-.006, .027, .0215)], dorsal: (p, th) => th ? V(-.1, .25, 1).normalize() : V(-1, .1, .15).normalize() }, SKIN);
  const cord = (b, p, q, r) => { const d = q.clone().sub(p).normalize(), m = new THREE.Matrix4().compose(p, new THREE.Quaternion().setFromUnitVectors(V(0, 0, 1), d), V(1, 1.14, 1)); for (const k of [-.0016, .0016]) b.add(tor(r, .0013, 6, 40), k < 0 ? '#9c1f1a' : '#d9cfb6', m.clone().multiply(mat(0, 0, k, k * 40, 0)), { pbr: [0, .9, 0, 0], l: L.canvas, s: 2 }); };
  return { grip, fist, cord };
}
