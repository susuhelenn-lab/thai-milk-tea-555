// What says "Thailand" at first sight: the floodlit temple over the roofs, a parked tuk-tuk, silk lanterns over the lane
// (all baked into the street panorama, free at run time) and the fresh garlands on our own awning (one live mesh).
import { THREE, Batch, mat, rbox, cyl, sph, dome, tor, cone, quad, lathe, tube, sag, limb, uber, text, rng, L } from './world-kit.js';

const _m = new THREE.Matrix4(), _n = new THREE.Vector3(), _q = new THREE.Matrix3();
// floodlights: the light comes from the ground in front, so faces turned down and forward catch most of it
const KEY = new THREE.Vector3(-.46, -.22, .86).normalize(), FILL = new THREE.Vector3(.75, -.1, .5).normalize();
function flood(b, geo, col, m, k = 1, o = {}) {
  _m.copy(b.root || _m.identity()).multiply(m || new THREE.Matrix4()); _q.getNormalMatrix(_m); const M = _m.clone(), N = geo.attributes.normal, v = new THREE.Vector3(), nm = _q.clone();
  return b.add(geo, col, m, { pbr: [0, .55, k, 1], l: o.l ?? L.food, w: 0, s: .2, fn: (x, y, z, i) => {
    _n.fromBufferAttribute(N, i).applyMatrix3(nm).normalize(); v.set(x, y, z).applyMatrix4(M);
    const up = o.sky ? .42 + .4 * Math.max(0, _n.z) : 0, s = .10 + up + 1.0 * Math.max(0, _n.dot(KEY)) + .38 * Math.max(0, _n.dot(FILL)), g = 1.2 - .032 * Math.max(0, v.y), t = o.tint ? o.tint(x, y, z) : null, w = .9 + .1 * Math.sin(v.x * 9.1 + v.y * 13.7); const q = s * g * w; return t ? [q * t[0], q * t[1], q * t[2]] : [q, q * (.86 + .14 * s), q * (.7 + .3 * s)];
  } });
}
// a Khmer / Thai redented square plan, pushed along a moulded profile, flat faces
const PLAN = (() => { const q = [[1, .42], [.88, .42], [.88, .62], [.74, .62], [.74, .74], [.62, .74], [.62, .88], [.42, .88], [.42, 1]], a = []; for (let k = 0; k < 4; k++) { const c = Math.cos(k * Math.PI / 2), s = Math.sin(k * Math.PI / 2); for (const [x, y] of q) a.push([x * c - y * s, x * s + y * c]); } return a; })();
function redent(prof) {
  const P = [], n = PLAN.length; for (let j = 0; j < prof.length - 1; j++) { const [r0, y0] = prof[j], [r1, y1] = prof[j + 1]; for (let i = 0; i < n; i++) { const a = PLAN[i], c = PLAN[(i + 1) % n], A = [a[0] * r0, y0, -a[1] * r0], B = [c[0] * r0, y0, -c[1] * r0], C = [c[0] * r1, y1, -c[1] * r1], D = [a[0] * r1, y1, -a[1] * r1]; P.push(...A, ...B, ...C, ...A, ...C, ...D); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(P.length / 3 * 2), 2)); g.computeVertexNormals(); return g;
}
const GOLD = '#ffb52e', PALE = '#ffd98a', CREAM = '#ffe9c4';

function prang(b, x, z, h, k) { b.within(mat(x, 0, z), () => {
  const p = [], tiers = 9; let y = 0, r = h * .2; const step = (dr, dy) => { r += dr; y += dy; p.push([r, y]); };
  p.push([r, 0]); for (let i = 0; i < 4; i++) { step(0, h * .035); step(h * .012, h * .004); step(0, h * .008); step(-h * .030, h * .004); }
  const y0 = y, r0 = r; for (let i = 0; i < tiers; i++) { const t = (i + 1) / tiers, R = r0 * Math.sqrt(1 - Math.pow(t, 2.3) * .93), H = (h * .8 - y0) / tiers; step(0, H * .52); step(h * .009, H * .06); step(0, H * .14); step(R - r, H * .28); }
  flood(b, redent(p), CREAM, mat(), k); const top = y;
  for (let i = 0; i < tiers - 1; i++) { const t = (i + .75) / tiers, R = r0 * Math.sqrt(1 - Math.pow(i / tiers, 2.3) * .93), Y = y0 + (h * .8 - y0) * t; for (let a = 0; a < 4; a++) for (const u of [-.55, 0, .55]) { const A = a * Math.PI / 2; flood(b, cone(h * .012, h * .038, 5), GOLD, mat(Math.cos(A) * R * .97 - Math.sin(A) * u * R * .9, Y, Math.sin(A) * R * .97 + Math.cos(A) * u * R * .9), k * 1.25); } }
  for (const a of [0, 1, 3]) b.within(mat(0, h * .19, 0, 0, a * Math.PI / 2), () => { flood(b, rbox(h * .1, h * .13, h * .03, .02), PALE, mat(0, h * .05, r0 * 1.0), k); b.add(quad(h * .045, h * .085), '#ff8a2a', mat(0, h * .04, r0 + h * .017), { pbr: [0, .6, k * .9, 1], w: 0 }); flood(b, cone(h * .07, h * .08, 4), GOLD, mat(0, h * .15, r0, 0, Math.PI / 4), k * 1.2); });
  flood(b, lathe([[h * .03, 0], [h * .035, h * .01], [h * .018, h * .025], [h * .024, h * .04], [h * .012, h * .055], [h * .014, h * .075], [h * .006, h * .09], [h * .003, h * .2], [0, h * .2]], 14), GOLD, mat(0, top - .02, 0), k * 1.5);
  for (const s of [-1, 1]) flood(b, tube([[0, 0, 0], [s * h * .02, h * .02, 0], [s * h * .018, h * .06, 0]], h * .003, 8, 5), GOLD, mat(0, top + h * .08, 0), k * 1.5);
}); }

function chedi(b, x, z, h, k) { b.within(mat(x, 0, z), () => {
  const R = h * .21, p = [[R, 0]]; let r = R, y = 0; for (let i = 0; i < 3; i++) { y += h * .05; p.push([r, y]); p.push([r + h * .01, y += h * .006], [r + h * .01, y += h * .01], [r -= h * .022, y += h * .006]); } flood(b, redent(p), GOLD, mat(), k);
  const q = [[r * .94, y]]; for (let i = 0; i < 4; i++) { const a = r * (.94 - i * .07); q.push([a, y += h * .008], [a + h * .008, y += h * .006], [a + h * .006, y += h * .010], [a - h * .012, y += h * .006]); }
  const B0 = q[q.length - 1][0], yb = y; for (let i = 1; i <= 12; i++) { const t = i / 12; q.push([B0 * (1 - .10 * t - .52 * Math.pow(t, 4)) + (i < 3 ? h * .006 : 0), yb + h * .19 * t]); } y = yb + h * .19; q.push([0, y + h * .004]); flood(b, lathe(q, 56), GOLD, mat(), k * 1.1);
  flood(b, redent([[h * .045, y - h * .004], [h * .045, y + h * .012], [h * .054, y + h * .016], [h * .054, y + h * .026], [h * .036, y + h * .03]]), PALE, mat(), k); y += h * .03; flood(b, cyl(h * .026, h * .03, h * .03, 20), GOLD, mat(0, y + h * .015, 0), k); y += h * .03;
  const c = []; const N = 17; for (let i = 0; i < N; i++) { const t = i / N, a = h * .040 * (1 - t) + h * .006; c.push([a * .72, y], [a, y + h * .004], [a, y + h * .008], [a * .72, y + h * .012]); y += h * .0125; } c.push([h * .005, y], [h * .009, y + h * .02], [h * .004, y + h * .035], [h * .001, h], [0, h]); flood(b, lathe(c, 24), GOLD, mat(), k * 1.25);
}); }

// one length of tiled roof: concave slopes, green border, gold barge boards with fins, a chofa on the gable
function roof(b, w, yE, yR, z0, z1, k, inner = 0) {
  const curve = t => [inner + (w - inner) * t, yR + (yE - yR) * (t * 1.14 - .14 * t * t)], len = z1 - z0;
  for (const s of [-1, 1]) { const g = new THREE.PlaneGeometry(1, 1, 14, 22), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i), v = p.getX(i) + .5, [x, y] = curve(t); p.setXYZ(i, s * x, y, z0 + v * len); } g.computeVertexNormals(); if (s < 0) for (let i = 0; i < p.count; i++) g.attributes.normal.setXYZ(i, -Math.abs(g.attributes.normal.getX(i)), Math.abs(g.attributes.normal.getY(i)), 0);
    flood(b, g, '#ffffff', mat(), k * .55, { sky: 1, tint: (x, y, z) => { const t = (Math.abs(x) - inner) / (w - inner), v = (z - z0) / len, e = Math.min(t, 1 - t) < .13 || v > .86 || v < .08, r = .8 + .2 * Math.cos(t * 22 * Math.PI); return e ? [.05 * r, .30 * r, .10 * r] : [1.0 * r, .22 * r, .03 * r]; } });
    const e = []; for (let i = 0; i <= 10; i++) { const [x, y] = curve(i / 10); e.push([s * x, y + .1, z1]); } flood(b, tube(e, .13, 24, 6), GOLD, mat(), k * 1.5); const n = 15; for (let i = 1; i < n; i++) { const [x, y] = curve(i / n); flood(b, cone(.11, .42, 5), GOLD, mat(s * x, y + .36, z1, 0, 0, -s * .55), k * 1.4); }
    const [ex, ey] = curve(1); flood(b, tube([[s * ex, ey + .05, z1], [s * (ex + .4), ey - .02, z1], [s * (ex + .72), ey + .35, z1], [s * (ex + .62), ey + .85, z1], [s * (ex + .8), ey + 1.15, z1]], .12, 16, 6), GOLD, mat(), k * 1.5); }
  if (!inner) flood(b, tube([[0, yR - .1, z1 - .1], [0, yR + .7, z1 + .3], [0, yR + 1.25, z1 + .15], [0, yR + 1.7, z1 + .28], [0, yR + 2.5, z1 + .05]], .14, 18, 6), GOLD, mat(), k * 1.7);
}
function viharn(b, x, z, ry, k, S = 1) { b.within(mat(x, 0, z, 0, ry, 0, S), () => {
  const W = '#fff0d2'; flood(b, rbox(8.4, 9.2, 14, .02), W, mat(0, 4.6, -7), k * .8); 
  const part = (w, yE, yR, z0, z1) => { roof(b, w, yE, yR, z0, z1, k); const s = new THREE.Shape([[-w * .93, yE], [w * .93, yE], [w * .45, (yE + yR) / 2 - .1], [0, yR - .15], [-w * .45, (yE + yR) / 2 - .1]].map(a => new THREE.Vector2(...a))); flood(b, new THREE.ShapeGeometry(s), '#8a1a10', mat(0, 0, z1 - .35), k * 1.1);
    const H = yR - yE; flood(b, rbox(w * 1.9, .34, .3, .05), GOLD, mat(0, yE + .1, z1 - .25), k * 1.3); for (let j = 0; j < 6; j++) { const t = (j + .4) / 6.6, hw = w * .86 * (1 - t); for (let i = 0; i <= 10 - j * 1.6; i++) { const n = 10 - j * 1.6, u = n ? (i / n - .5) * 2 : 0; flood(b, sph(.17, 7, 5), GOLD, mat(u * hw, yE + H * t * .92 + .4, z1 - .3, 0, 0, 0, 1.25, 1, .5), k * 1.45); } } flood(b, cone(.42, 1.3, 8), PALE, mat(0, yE + H * .36, z1 - .2), k * 1.5); };
  part(4.9, 9.6, 15.2, -13, -2.2); part(4.1, 8.7, 13.4, -3, 0);
  for (const s of [-1, 1]) b.within(mat(0, 0, 0), () => { roof(b, 6.4, 7.6, 9.4, -13, -1.2, k, 4.6); });
  for (const q of [-3.5, -1.25, 1.25, 3.5]) { flood(b, cyl(.3, .34, 8.4, 14), W, mat(q, 4.2, -.5), k); flood(b, lathe([[.32, 0], [.5, .25], [.42, .4], [.56, .75], [.4, .8]], 12), GOLD, mat(q, 7.8, -.5), k * 1.4); }
  for (const q of [-2.35, 0, 2.35]) { b.add(quad(1.0, 4), '#ff9a3c', mat(q, 4.6, .02), { pbr: [0, .6, k * .9, 1], w: 0 }); flood(b, cone(.75, 1.7, 4), GOLD, mat(q, 7.3, -.1, 0, Math.PI / 4, 0, 1, 1, .4), k * 1.3); }
}); }

/** far layer: the temple stands behind the last shophouses, its spires clear of the lane */
export function temple(A) { const k = .82; prang(A, .6, -66, 22, k * 1.25); for (const [x, z] of [[-3.6, -64], [4.8, -64]]) prang(A, x, z, 11.5, k * .9); chedi(A, 8.7, -53, 18.6, k * 1.15); viharn(A, -6.9, -50, .3, k, .96); }

// ---------- the parked tuk-tuk: blue and gold, facing +z ----------
export function tuktuk(b, atlas, M) {
  const uv = atlas.region(260, 64, (c, w, h) => { c.fillStyle = '#fff3cf'; c.fillRect(0, 0, w, h); c.strokeStyle = '#b3201a'; c.lineWidth = 5; c.strokeRect(4, 4, w - 8, h - 8); text(c, 'ตุ๊กตุ๊ก  TAXI', w / 2, h * .54, 36, '#1d3a86', { max: w - 24 }); });
  const plate = atlas.region(90, 44, (c, w, h) => { c.fillStyle = '#f2c52c'; c.fillRect(0, 0, w, h); c.strokeStyle = '#222'; c.lineWidth = 3; c.strokeRect(2, 2, w - 4, h - 4); text(c, 'ส 555', w / 2, h * .54, 28, '#151515'); });
  const BL = { pbr: [0, .2, .05, 0], l: L.paint, w: .06 }, CH = { pbr: [.9, .16, 0, 0], l: L.steel, w: .05 }, TY = { pbr: [0, .85, 0, 0], l: L.canvas, w: .1 }, VN = { pbr: [0, .4, .05, 0], l: L.canvas, w: .1 }, GO = { pbr: [.4, .28, .12, 0], l: L.paint, w: .05 }, lit = (e, el = 0) => ({ pbr: [0, .6, e, el], w: 0 }), blue = '#1b56b8', gold = '#e8ad2a', red = '#b3201a';
  b.within(M, () => {
    const wheel = (x, z) => { b.add(tor(.2, .075, 10, 28), '#121213', mat(x, .275, z, 0, Math.PI / 2), TY).add(cyl(.145, .145, .09, 24), '#c8ccd0', mat(x, .275, z, 0, 0, Math.PI / 2), CH).add(cyl(.05, .05, .12, 14), '#8b8f94', mat(x, .275, z, 0, 0, Math.PI / 2), CH); };
    wheel(0, 1.12); wheel(-.56, -.82); wheel(.56, -.82);
    // front: fender, nose, headlights, horn-shaped trim, garland for luck
    { const g = new THREE.CylinderGeometry(.325, .325, .2, 22, 1, true, 0, 2.7), g2 = g.clone(); b.add(g, blue, mat(0, .285, 1.12, -.35, 0, Math.PI / 2), BL); for (const s of [-1, 1]) b.add(tor(.325, .014, 6, 22, 2.7), gold, mat(s * .1, .285, 1.12, 0, Math.PI / 2, 0).multiply(mat(0, 0, 0, 0, 0, .1)), GO); } for (const s of [-1, 1]) limb(b, [s * .1, .28, 1.12], [s * .08, .86, .92], .022, .026, '#c8ccd0', CH);
    b.add(rbox(.92, .62, .2, .09), blue, mat(0, .82, .82, -.16), BL).add(rbox(.62, .5, .12, .06), blue, mat(0, .84, .93, -.16), BL).add(rbox(.94, .035, .22, .012), gold, mat(0, 1.12, .77, -.16), GO).add(rbox(.4, .06, .03, .01), gold, mat(0, .68, 1.02, -.16), GO).add(rbox(1.14, .05, .5, .02), '#26282b', mat(0, .42, .62), TY);
    for (const s of [-1, 1]) { b.add(lathe([[.0, 0], [.115, 0], [.12, .05], [.1, .1], [.05, .13]], 24), '#d4d8dc', mat(s * .33, .9, .985, -Math.PI / 2 + Math.PI), CH).add(sph(.1, 20, 12), '#ffeec2', mat(s * .33, .9, .985, 0, 0, 0, 1, 1, .5), lit(7)).add(tor(.112, .014, 8, 26), '#e8ecef', mat(s * .33, .9, 1.0), CH).add(sph(.04, 12, 8), '#ff8a1c', mat(s * .43, .72, .95), lit(3)); limb(b, [s * .46, 1.12, .78], [s * .68, 1.36, .84], .01, .01, '#c8ccd0', CH); b.add(rbox(.13, .18, .02, .02), '#c8ccd0', mat(s * .7, 1.42, .84, 0, -s * .2), CH); }
    b.add(quad(.24, .115), '#fff', mat(0, .56, 1.0), { uv: plate, pbr: [0, .4, .2, 0], w: 0 });
    // windscreen frame and roof
    for (const s of [-1, 1]) { limb(b, [s * .47, 1.12, .76], [s * .5, 1.84, .5], .022, .022, '#d4d8dc', CH); for (const z of [-.12, -1.12]) limb(b, [s * .62, .7, z], [s * .57, 1.84, z], .02, .02, '#d4d8dc', CH); b.add(cyl(.018, .018, .98, 8), '#d4d8dc', mat(s * .61, 1.12, -.62, Math.PI / 2), CH); }
    b.add(cyl(.018, .018, .98, 8), '#d4d8dc', mat(0, 1.47, .63, 0, 0, Math.PI / 2), CH); b.add(rbox(1.28, .075, 2.0, .035), blue, mat(0, 1.88, -.3), BL).add(rbox(1.32, .03, 2.04, .012), gold, mat(0, 1.845, -.3), GO).add(rbox(1.16, .02, 1.86, .01), '#e9e2cf', mat(0, 1.832, -.3), VN);
    b.add(rbox(.78, .2, .1, .03), red, mat(0, 2.02, .6), BL).add(quad(.72, .17), '#fff', mat(0, 2.02, .653), { uv, pbr: [0, .4, 1.9, 0], w: 0 }); for (let i = 0; i < 9; i++) b.add(cone(.05, .1, 3), i % 2 ? gold : red, mat(-.56 + i * .14, 1.79, .73, Math.PI), VN);
    // cabin: driver seat, handlebar, tufted red bench, rear panels with a gold flower
    b.add(rbox(1.24, .1, 1.5, .03), '#2b2d30', mat(0, .42, -.42), TY).add(rbox(.42, .12, .36, .05), red, mat(0, .82, .16), VN).add(rbox(.34, .3, .3, .03), '#24427e', mat(0, .62, .16), BL); limb(b, [-.36, 1.12, .52], [.36, 1.12, .52], .015, .015, '#c8ccd0', CH); for (const s of [-1, 1]) limb(b, [s * .36, 1.12, .52], [s * .42, 1.1, .42], .024, .024, '#151515', TY);
    b.add(rbox(1.1, .16, .5, .06), red, mat(0, .78, -.66), VN).add(rbox(1.1, .62, .14, .06), red, mat(0, 1.12, -.98, -.12), VN); for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) b.add(sph(.02, 8, 6), gold, mat(-.42 + i * .21, .95 + j * .17, -.885 - j * .02), GO);
    for (const s of [-1, 1]) { b.add(rbox(.07, .46, 1.06, .03), blue, mat(s * .62, .72, -.68), BL).add(rbox(.08, .04, 1.08, .012), gold, mat(s * .622, .95, -.68), GO).add(rbox(.075, .035, 1.0, .012), gold, mat(s * .625, .56, -.68), GO); for (let a = 0; a < 8; a++) b.add(sph(.05, 8, 6), gold, mat(s * .66, .75 + Math.sin(a * .785) * .075, -.68 + Math.cos(a * .785) * .075, 0, 0, 0, .25, 1, 1), GO); b.add(sph(.035, 10, 8), red, mat(s * .668, .75, -.68, 0, 0, 0, .4, 1, 1), BL); b.add(cyl(.012, .012, 1.7, 8), s > 0 ? '#ff4f9a' : '#4fe0ff', mat(s * .6, 1.8, -.3, Math.PI / 2), lit(4.5)); }
    marigolds(b, sag([-.3, 1.12, .93], [.3, 1.12, .93], .2, 14), .035, 1);
  });
}
const MG = ['#ff9a10', '#ffb41e', '#f47f08'];
/** a rope of marigold heads: ruffled balls, close enough to touch */
function marigolds(b, pts, r, e = 0) { const G = marigold(r), O = { pbr: [0, .8, e ? .25 : .07, 0], l: L.food, w: 0 }; const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p))), n = Math.round(c.getLength() / (r * 1.45)); for (let i = 0; i <= n; i++) { const p = c.getPointAt(i / n); b.add(G, MG[i % 3], mat(p.x, p.y, p.z, i * 2.1, i * 1.7, i * .9), { ...O, fn: (x, y, z) => { const k = .55 + .45 * Math.min(1, Math.hypot(x, y, z) / r); return [k, k * k, k]; } }); } }
const memo = new Map(); function marigold(r) { if (memo.has(r)) return memo.get(r); const g = new THREE.IcosahedronGeometry(r, r < .03 ? 2 : 3), p = g.attributes.position, v = new THREE.Vector3(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const a = Math.atan2(v.z, v.x), k = r * (.86 + .14 * Math.sin(a * 9 + v.y * 14) * Math.sin(v.y * 17)); p.setXYZ(i, v.x * k, v.y * k * .82, v.z * k); } g.computeVertexNormals(); memo.set(r, g); return g; }

/** silk lanterns over the lane, high enough to clear every head */
export function lanterns(b) {
  const C = ['#ff3a2a', '#ffb01e', '#ff5fa0', '#38c8a0', '#ff7a1c', '#5a8cff'], body = lathe([[.03, -.17], [.07, -.165], [.13, -.12], [.16, -.04], [.16, .04], [.13, .12], [.07, .165], [.03, .17]], 14), G = { pbr: [.5, .35, .25, 1], l: L.food, w: 0 };
  const row = (a, c, n, d, o) => { const p = sag(a, c, d, n); b.add(tube(p, .006, n * 2, 4), '#1a1210'); for (let i = 1; i < n; i++) { const [x, y, z] = p[i], q = C[(i + o) % 6]; if (Math.abs(x) < 1.1) continue; // the temple shows through the middle
      b.within(mat(x, y - .22, z, 0, i, 0, .85), () => { b.add(body, q, mat(), { pbr: [0, .8, 1.25, 1], w: 0, l: L.food, fn: (x, y, z) => { const k = 1.15 - Math.abs(y) * 3.4 + .1 * Math.cos(Math.atan2(z, x) * 14); return [k, k, k]; } }); for (const s of [-1, 1]) b.add(cyl(.045, .045, .025, 12), '#e8b23a', mat(0, s * .175, 0), G); b.add(cyl(.004, .012, .16, 6), q, mat(0, -.27, 0), { pbr: [0, .8, .5, 1], l: L.canvas, w: 0 }); }); } };
  row([-3.0, 3.35, -5.5], [3.0, 3.35, -5.9], 9, .3, 0); row([-3.0, 3.75, -8.3], [3.0, 3.8, -8.9], 9, .35, 3); row([-3.0, 4.3, -13.4], [3.0, 4.3, -14], 9, .4, 1);
}

/** fresh garlands on our own awning: marigold swags along the edge and phuang malai with red ribbons. One draw call. */
export function garlands(scene, atlas) {
  const b = new Batch(atlas), RB = { pbr: [0, .45, .05, 0], l: L.canvas, w: 0 }, JS = { pbr: [0, .7, .10, 0], l: L.food, w: 0 }, bud = lathe([[0, -.0085], [.0052, -.001], [.0034, .0065], [0, .0095]], 5);
  for (let i = 0; i < 6; i++) { const x = -2.25 + i * .75; marigolds(b, sag([x, 2.36, -1.855], [x + .75, 2.36, -1.855], .1, 8), .0165); b.add(sph(.024, 12, 9), '#b8141e', mat(x, 2.362, -1.85), RB); }
  const malai = (x, z, y, k = 1) => { b.within(mat(x, y, z, 0, 0, 0, k), () => { // the ring: tight rows of jasmine buds with marigold and rose bands, then three tassels
    b.add(cyl(.0025, .0025, .14, 5), '#b8141e', mat(0, .165, 0), RB); for (const s of [-1, 1]) { b.add(tube([[0, .11, 0], [s * .03, .135, .012], [s * .055, .12, .012], [s * .03, .1, .008], [0, .105, 0]], .005, 14, 5), '#c4161f', mat(), RB); b.add(tube([[0, .105, 0], [s * .02, .06, .02], [s * .032, .02, .022]], .0045, 8, 5), '#c4161f', mat(), RB); }
    for (let i = 0; i < 36; i++) { const a = i / 36 * Math.PI * 2, band = i % 9 < 2 ? 1 : i % 9 === 5 ? 2 : 0; for (let j = 0; j < 9; j++) { const t = j / 9 * Math.PI * 2 + i * .45, R = .078 + Math.cos(t) * .02; b.add(bud, band === 1 ? MG[j % 3] : band === 2 ? '#c4204a' : '#fff8e6', mat(Math.sin(a) * R, Math.cos(a) * R + .02, Math.sin(t) * .02, 0, 0, -a + Math.cos(t) * 1.2, 1.15), JS); } }
    for (const s of [-1, 0, 1]) { const len = s ? 8 : 11; for (let j = 0; j < len; j++) for (let q = 0; q < 5; q++) b.add(bud, '#fff8e6', mat(s * .024 + Math.cos(q * 1.257 + j) * .005, -.086 - j * .011, Math.sin(q * 1.257 + j) * .005, 0, 0, 0, 1), JS); b.add(marigold(.0145), MG[(s + 1) % 3], mat(s * .024, -.093 - len * .011, 0), JS); b.add(lathe([[0, .02], [.008, .012], [.011, -.008], [.004, -.03], [0, -.034]], 9), '#b5123a', mat(s * .024, -.126 - len * .011, 0), JS); }
  }); };
  malai(-.52, -1.62, 2.14); malai(.52, -1.62, 2.14);
  const m = b.mesh(uber(atlas), false, false); m.name = 'garlands'; scene.add(m); return m;
}
