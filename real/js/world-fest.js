// Dan Sai, Loei, on the days of the mask festival: a street of wooden houses, green hills, woven flags on bamboo.
// The street is baked and blurred like the Bangkok market (see world-far.js); flags, poles and the banner stay live and sway.
import { THREE, Batch, mat, rbox, cyl, sph, tor, quad, lathe, tube, sag, limb, shared, text, uber, rng, L } from './world-kit.js';
import { calm, onPref } from './prefs.js';

const lit = (e, el = 1) => ({ pbr: [0, .6, e, el], w: 0 });
const WD = { pbr: [0, .8, 0, 0], l: L.wood, w: .4 }, WV = { ...WD, up: 1 }, RU = { pbr: [.2, .7, 0, 0], l: L.rust, w: .6 }, PS = { pbr: [0, .9, 0, 0], l: L.plaster, w: .5 }, CV = { pbr: [0, .9, 0, 0], l: L.canvas, w: .2 }, LF = { pbr: [0, .75, 0, 0], l: L.food, w: 0 }, PT = { pbr: [0, .6, 0, 0], l: L.paint, w: .15 };
const PATCH = ['#9c2a2c', '#c98a1e', '#2a6a4a', '#27508c', '#b04a7a', '#c4b8a0', '#5b3480', '#c25a1c'];
const SUND = new THREE.Vector3(-.85, .53, .12).normalize();

/* a mask far away: rice-steamer crown, painted palm sheath, long nose. Only ever seen out of focus. */
function mask(b, m, i, R) {
  const c = ['#b93326', '#e2d6b8', '#2f7a55', '#d59a25', '#2c5a96'][i % 5], d = ['#e8d9a8', '#a32a24', '#e6c34a', '#1d1a18', '#e8dcc0'][i % 5];
  b.within(m, () => {
    b.add(sph(.15, 16, 12), c, mat(0, 0, 0, 0, 0, 0, .82, 1.35, .5), PT);
    b.add(tube([[0, .03, .07], [0, -.0, .15], [0, -.03, .22], [0, .03, .28]], .022, 10, 8), d, mat(), PT);
    for (const s of [-1, 1]) b.add(sph(.03, 10, 8), '#f1ead8', mat(s * .052, .065, .062, 0, 0, 0, 1.2, 1, .5), PT).add(sph(.015, 8, 6), '#0d0b0a', mat(s * .052, .065, .078), PT).add(sph(.03, 8, 6), d, mat(s * .07, -.02, .058, 0, 0, 0, 1, 1, .4), PT);
    b.add(rbox(.13, .035, .02, .006), '#f0e8d4', mat(0, -.105, .064), PT).add(rbox(.15, .012, .02, .004), '#7c1f1b', mat(0, -.08, .066), PT);
    b.add(lathe([[.10, 0], [.115, .04], [.13, .10], [.20, .24], [.19, .24], [.12, .11], [0, .09]], 18), '#c09a5c', mat(0, .15, -.01), WD).add(tor(.125, .012, 6, 20), d, mat(0, .235, -.01, Math.PI / 2), PT);
  });
}
const robe = (b, m, R) => b.within(m, () => { const P = [[.17, .42], [.25, .24], [.245, .36], [.235, .5], [.225, .64], [.215, .78], [.2, .92], [.195, 1.06], [.19, 1.2], [.18, 1.34], [.1, 1.47]]; for (let i = 1; i < P.length - 1; i++) b.add(lathe([[P[i][0] * 1.05, P[i][1] - .04], [P[i + 1][0], P[i + 1][1] + .02]], 12), PATCH[R() * 8 | 0], mat(0, 0, 0, 0, 0, 0, 1, 1, .75), CV); });

export function buildFest(scene, atlas, far) {
  const { stall, person, solidMat, SUN, LU, NL, light } = far.kit, R = rng(2569), pick = a => a[R() * a.length | 0], A = new Batch(atlas), B = new Batch(atlas), H = new Batch(atlas), lamps = []; A.folk = []; B.folk = [];
  const lamp = (x, y, z, c, k, r = 7, down) => lamps.push([x, y, z, down ? -r : r, new THREE.Color(c).multiplyScalar(k)]);

  // ---------- hills: three wooded ridges, each softer than the last ----------
  const nz = (x, k) => Math.sin(x * 3.1 + k) * .5 + Math.sin(x * 7.3 + k * 2.1) * .24 + Math.sin(x * 15.7 + k * 3.7) * .12 + Math.sin(x * 41 + k) * .035 + Math.sin(x * 83 + k * 5) * .02;
  const ridge = (dist, h, k, col, dep) => {
    const N = 220, M = 14, p = [], ix = []; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = (i / N - .5) * 5, v = j / M, r = dist + dep * v, x = Math.sin(a) * r, z = -Math.cos(a) * r, hh = h * (1 + nz(a, k) * .62); p.push(x, hh * Math.pow(v, .8) + (nz(a * 3 + v * 4, k + 9) * .9 + (R() - .5) * .8) * v * h * .06 - .4, z); }
    for (let j = 0; j < M; j++) for (let i = 0; i < N; i++) { const a = j * (N + 1) + i; ix.push(a, a + 1, a + N + 1, a + 1, a + N + 2, a + N + 1); }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(new Float32Array(p.length / 3 * 2), 2)); g.setIndex(ix); g.computeVertexNormals();
    H.add(g, col, mat(), { pbr: [0, 1, 0, 0], l: L.food, w: 0, s: .02, fn: (x, y, z, i) => { const q = .72 + .3 * Math.abs(Math.sin(i * 12.9898) * 43.7 % 1) + .16 * Math.sin(x * .33 + z * .21); return [q * (1 + .2 * Math.sin(x * .11)), q, q * .92]; } });
  };
  ridge(52, 4.6, 1.3, '#6a8f38', 16); ridge(76, 8.5, 4.2, '#4f8038', 26); ridge(112, 17, 7.7, '#4a7a50', 30);

  // ---------- trees ----------
  const tree = (b, x, z, h, r, c = ['#3f6a24', '#55802c', '#2f5520', '#6c8f35']) => { const top = [x + (R() - .5) * .6, h * .55, z]; limb(b, [x, -.1, z], top, .2, .12, '#5a4735', WD); for (let i = 0; i < 4; i++) { const a = i * 1.7 + R(); limb(b, [x + (top[0] - x) * .7, h * .4, z], [x + Math.cos(a) * r * .6, h * .72, z + Math.sin(a) * r * .6], .08, .04, '#5a4735', WD, 6); } for (let i = 0; i < 90; i++) { const a = R() * 6.28, q = Math.acos(1 - 1.7 * R()), k = r * (.72 + R() * .36), s = r * (.11 + R() * .13); b.add(sph(1, 7, 5), pick(c), mat(x + Math.cos(a) * Math.sin(q) * k, h * .74 + Math.cos(q) * k * .62, z + Math.sin(a) * Math.sin(q) * k, R() * 3, R() * 6, 0, s * 1.25, s * .7, s), LF); } };
  const blade = (b, m, len, w, bend, c) => { const g = new THREE.PlaneGeometry(1, 1, 2, 9), p = g.attributes.position; for (let i = 0; i < p.count; i++) { const v = p.getY(i) + .5, u = p.getX(i), t = v * bend; p.setXYZ(i, u * w * Math.pow(Math.sin(Math.PI * Math.min(.98, v * .93 + .05)), .6), Math.sin(t) / bend * len, (1 - Math.cos(t)) / bend * len + Math.abs(u) * w * .35); } g.computeVertexNormals(); b.add(g, c, m, { ...LF, pbr: [0, .5, 0, 0] }); };
  const banana = (b, x, z, k = 1) => { for (let q = 0; q < 3; q++) { const X = x + Math.cos(q * 2.2) * .5 * k, Z = z + Math.sin(q * 2.2) * .4 * k, h = (1.5 + R()) * k; b.add(cyl(.09 * k, .13 * k, h, 9), '#7c8a45', mat(X, h / 2, Z), WV); for (let i = 0; i < 8; i++) blade(b, mat(X, h - .05, Z, .35 + R() * .5, i * .8 + R() * .3, 0), (1.5 + R() * .7) * k, .46 * k, 1.5, pick(['#5f8f2e', '#6f9c38', '#4c7d28'])); } };
  const palm = (b, x, z, h) => { const t = tube([[x, 0, z], [x + .25, h * .5, z], [x + .8, h, z]], .11, 12, 8); b.add(t, '#7d6a52', mat(), WD); for (let i = 0; i < 15; i++) blade(b, mat(x + .8, h, z, .5 + (i % 3) * .38, i * .84, 0), 2.6, .62, 1.7, pick(['#5a842f', '#6f9238', '#4b7328'])); for (let i = 0; i < 6; i++) b.add(sph(.14, 8, 6), '#7a8a35', mat(x + .8 + Math.cos(i) * .2, h - .15, z + Math.sin(i) * .2), LF); };

  // ---------- two-storey wooden shop-houses, tin roofs, open fronts ----------
  const house = (b, x, z, ry, i) => b.within(mat(x, 0, z, 0, ry), () => {
    const w = 4.3, e = 4.7 + (i % 3) * .35, c = ['#7a5232', '#8c6540', '#5f4630', '#94714c', '#6d4a34'][i % 5], tin = ['#8b4a2c', '#8f9590', '#7d3c2c', '#777f7c'][i % 4];
    b.add(rbox(w, e, .12, .01), c, mat(0, e / 2, -.4), WV); for (const s of [-1, 1]) b.add(rbox(.12, e, 3.6, .01), c, mat(s * w / 2, e / 2, -2.2), WV);
    for (let k = 0; k < 28; k++) b.add(rbox(.012, e - 2.65, .02, .003, 1), '#2f2218', mat(-w / 2 + .08 + k * .153, 2.6 + (e - 2.65) / 2, -.33), WD);
    b.add(rbox(w - .5, 2.2, .06, .01), '#1a120d', mat(0, 1.15, -.33), WD).add(quad(w - .7, 1.9), '#6a4526', mat(0, 1.2, -.29), lit(.12)); for (let k = 0; k < 3; k++) { b.add(rbox(w - .8, .03, .1, .005), '#8c6540', mat(0, .95 + k * .4, -.24), WD); for (let j = 0; j < 13; j++) b.add(rbox(.12 + R() * .1, .14 + R() * .16, .08, .02), pick(['#c49a58', '#a8332a', '#6d8c34', '#d6c9a4', '#c77d22', '#2f5a8a', '#e2d8c0']), mat(-1.55 + j * .26, 1.07 + k * .4, -.22), PT); } b.add(cyl(.02, .02, .9, 8), '#ffe2b8', mat(0, 2.2, -.2, 0, 0, Math.PI / 2), lit(5)); // the lit room behind the folding doors
    for (let k = 0; k < 6; k++) { const s = k < 3 ? -1 : 1, q = k % 3; b.add(rbox(.34, 2.25, .035, .006), ['#4e7a78', '#7a5232', '#96713f', '#567a52'][i % 4], mat(s * (w / 2 - .3 - q * .2), 1.15, -.1 + q * .1, 0, s * (.9 + q * .15)), WV); }
    b.add(rbox(w - 1.4, .5, .5, .02), '#8c6540', mat(0, .3, .25), WD); for (let k = 0; k < 9; k++) b.add(k % 2 ? sph(.1, 8, 6) : cyl(.09, .11, .22, 10), pick(['#c49a58', '#a8332a', '#6d8c34', '#d6c9a4', '#c77d22']), mat(-1.1 + k * .28, .66, .25), PT);
    for (const q of [-1.05, 1.05]) { const on = R() > .45; b.add(rbox(1.0, 1.15, .06, .01), '#3a2a1c', mat(q, 3.55, -.32), WD).add(quad(.86, 1.0), on ? '#ffc788' : '#1d1713', mat(q, 3.55, -.28), on ? lit(1.0) : PT); for (const s of [-1, 1]) b.add(rbox(.46, 1.1, .035, .006), ['#4e7a78', '#5d7a4c', '#96713f'][i % 3], mat(q + s * .7, 3.55, -.18, 0, s * .5), WV); }
    b.add(rbox(w, .1, .95, .01), '#5d432e', mat(0, 2.62, .1), WD); for (let k = 0; k < 20; k++) b.add(rbox(.035, .6, .03, .006, 1), c, mat(-w / 2 + .12 + k * .214, 2.98, .52), WD); b.add(rbox(w, .06, .07, .01), '#5d432e', mat(0, 3.3, .52), WD); for (const s of [-1, 1]) b.add(cyl(.06, .07, e, 8), '#5d432e', mat(s * (w / 2 - .06), e / 2, .52), WV);
    for (const [q, y, d, a, t] of [[1, e + .55, 3.1, .42, 1.55], [-1, e + .55, 3.1, -.42, -4.25]]) { b.add(rbox(w + .5, .05, d, .01), tin, mat(0, y - (q > 0 ? .28 : .28), q > 0 ? -.35 : -3.15, a), RU); for (let k = 0; k < 24; k++) b.add(cyl(.022, .022, d, 5), tin, mat(-w / 2 - .2 + k * .205, y - .25, q > 0 ? -.35 : -3.15, a + Math.PI / 2), RU); }
    b.add(rbox(w + .2, .04, 1.3, .01), tin, mat(0, 2.52, .85, .2), RU);
    const p = sag([-w / 2, 2.35, 1.4], [w / 2, 2.35, 1.4], .22, 12); for (let k = 1; k < 12; k++) b.add(new THREE.CircleGeometry(.13, 3, -Math.PI / 2), PATCH[(k + i) % 8], mat(p[k][0], p[k][1], p[k][2]), CV);
    if (i % 2) for (let k = 0; k < 3; k++) mask(b, mat(-.9 + k * .9, 1.95, .55), i + k, R);
    if (i % 3 === 0) banana(b, w / 2 + .5, .3, .8);
  });
  for (let i = 0; i < 9; i++) { const z = 5 - i * 4.7, b = z > -10 ? B : A; if (i !== 5) house(b, -8.4, z, Math.PI / 2, i * 2 + 1); if (i !== 4) house(b, 8.4, z, -Math.PI / 2, i * 3); }
  tree(A, -9.4, -18.4, 7, 3); tree(A, 9.2, -13.8, 6.4, 2.6); palm(A, 12, -20, 9); palm(A, -13, -12, 9.5); palm(A, 13.5, -8, 8.5); palm(A, -12.5, -27, 9);
  for (const [x, z, h, r] of [[-7.5, -38, 7, 3.4], [6.8, -40, 6, 3], [12, -44, 8, 4], [-13, -44, 8, 4.2], [-20, -30, 8, 4], [20, -28, 8, 4]]) tree(A, x, z, h, r); banana(A, -4.6, -34, 1); banana(A, 4.8, -34.5, 1); palm(A, 4.2, -42, 8); palm(A, -5.4, -44, 9);

  // ---------- food stalls, further back so the parade can cross ----------
  light(lamps, () => { const K = ['grill', 'papaya', 'fruit', 'pan', 'noodle']; [[-8.1, 5], [-10.9, 1], [-17, 3], [-19.8, 7], [-22.6, 2]].forEach(([z, i], n) => { stall(z > -9.2 ? B : A, -4.2, z, Math.PI / 2, i, K[n % 5]); stall(z > -9.2 ? B : A, 4.2, z, -Math.PI / 2, i + 2, K[(n + 1) % 5]); }); });

  // ---------- the mask maker's bench on the left, drums and rice baskets on the right ----------
  const bench = (b, x, z, ry, fn) => b.within(mat(x, 0, z, 0, ry), () => { b.add(rbox(1.7, .06, .8, .01), '#9a7444', mat(0, .72, 0), WD); for (let k = 0; k < 12; k++) b.add(cyl(.028, .028, 1.7, 6), '#b08c50', mat(0, .765, -.36 + k * .065, 0, 0, Math.PI / 2), WD); for (const s of [-1, 1]) for (const q of [-1, 1]) b.add(cyl(.035, .04, .72, 8), '#8c6a3c', mat(s * .75, .36, q * .32), WV); fn(); });
  bench(B, -4.9, -2.5, .75, () => { for (let k = 0; k < 3; k++) mask(B, mat(-.55 + k * .55, 1.02, .1, -.25), k + 1, R); for (let k = 0; k < 6; k++) B.add(cyl(.045, .045, .09, 12), PATCH[k], mat(-.7 + k * .12, .84, .33), PT); for (const s of [-1, 1]) B.add(cyl(.03, .035, 2.3, 8), '#b08c50', mat(s * .85, 1.15, -.45), WV); for (const y of [1.55, 2.05]) { B.add(cyl(.02, .02, 1.8, 6), '#b08c50', mat(0, y + .3, -.45, 0, 0, Math.PI / 2), WD); for (let k = 0; k < 3; k++) mask(B, mat(-.55 + k * .55, y, -.36), k * 2 + (y > 2 ? 1 : 0), R); } });
  bench(B, 4.95, -2.6, -.75, () => { for (let k = 0; k < 4; k++) B.add(lathe([[0, 0], [.09, 0], [.12, .06], [.115, .16], [.1, .19], [.105, .2], [.07, .235], [0, .24]], 16), '#b8904e', mat(-.6 + k * .33, .8, .08), WD).add(tor(.108, .008, 5, 18), '#7c5a2c', mat(-.6 + k * .33, .98, .08, Math.PI / 2), WD); for (let k = 0; k < 8; k++) B.add(cyl(.025, .025, .22, 8), '#d8c890', mat(.55 + (k % 4) * .07, .82 + (k >> 2) * .05, .1, Math.PI / 2), WD); });
  for (const [x, z, a] of [[5.9, -1.0, .2], [6.3, -1.7, -.3], [4.2, -3.5, .1]]) B.within(mat(x, 0, z, 0, 0, a * .3), () => { B.add(lathe([[0, 0], [.13, 0], [.15, .03], [.075, .4], [.09, .5], [.15, .62], [.165, .85], [.15, .97], [0, .985]], 20), '#7c2c20', mat(), { ...PT, pbr: [0, .35, 0, 0] }).add(cyl(.148, .148, .012, 20), '#e0d4b4', mat(0, .985, 0), PT); for (const y of [.62, .92]) B.add(tor(.158, .014, 6, 20), '#d9a83c', mat(0, y, 0, Math.PI / 2), PT); });
  lamp(-4.9, 2.5, -2.3, '#ffbe80', 3, 4.8); lamp(5, 2.5, -2.4, '#ffbe80', 3, 4.8);

  // ---------- people: villagers, and some already in costume ----------
  const SH = ['#8a3a3a', '#c4bda9', '#2f4a6c', '#4f7050', '#a07a3a', '#5a4a70', '#b8b4aa'];
  const folk = (b, x, z, ry, o = {}) => { const m = mat(x, 0, z, 0, ry), dress = o.mask ?? R() < .34; person(b, m, { shirt: pick(SH), pants: pick(['#1f2430', '#33302c', '#2b3a58', '#4b4436']), skin: pick(['#8a5a3c', '#744830', '#9c6a48']), long: R() > .5, k: .9 + R() * .1, arms: pick(['down', 'phone', 'down']), ph: R() > .5 ? R() * 6 : null, body: dress, ...o }); if (dress) { robe(b, m, R); b.within(m, () => mask(b, mat(0, 1.6, .06, 0, 0, 0, 1.15), R() * 5 | 0, R)); } };
  for (const a of [[-3.1, -7.6, -1.2], [3.1, -7.9, 1.3], [-6.4, -5.6, 1.2, { mask: true }], [6.5, -5.4, -1.1, { mask: false }], [6.1, -4.1, -.9, { mask: true }], [-6.6, -3.9, .9, { mask: false }], [-5.9, -1.4, 2.1, { arms: 'work', mask: false }]]) folk(B, ...a);
  for (let i = 0; i < 38; i++) { const z = -11 - R() * 20, x = (R() - .5) * 5; folk(A, x, z, Math.abs(x) > 1.7 ? Math.sign(x) * 1.4 : R() > .35 ? 0 : Math.PI); }

  // ---------- light strings and paper lanterns ----------
  const string = (a, c, n, b, paper) => { const p = sag(a, c, .34, n); b.add(tube(p, .006, n * 2, 4), '#0a0a0a'); for (let i = 1; i < n; i++) { if (paper && i % 2) b.add(sph(.15, 14, 10), ['#ffb05a', '#ff8a55', '#ffd58a', '#ff9aa0'][i % 4], mat(p[i][0], p[i][1] - .2, p[i][2], 0, 0, 0, 1, 1.15, 1), lit(3.2)); else b.add(sph(.03, 8, 6), '#ffc078', mat(p[i][0], p[i][1] - .06, p[i][2]), lit(30)); } const m = p[n >> 1]; lamp(m[0], m[1] - .15, m[2], '#ffb668', paper ? 6 : 3, 9); };
  string([-3, 3.3, -7], [3, 3.4, -7.8], 13, B, true); string([3, 3.5, -12], [-3, 3.5, -11], 11, A, true); for (let i = 0; i < 3; i++) string([-3, 3.9, -16 - i * 6], [3, 3.9, -17.5 - i * 6], 11, A, i % 2 === 0); string([-7.4, 3.0, -4], [-4, 3.3, -7.4], 9, B, true); string([7.4, 3.0, -4], [4, 3.3, -7.4], 9, B, true);
  lamp(0, 2.3, -.4, '#ffb878', 3, 6); lamp(-7, 2.3, -4.6, '#ffc080', 7, 7); lamp(7, 2.3, -4.6, '#ffc080', 7, 7); lamp(-7, 2.4, .6, '#ffc890', 5, 6); lamp(7, 2.4, .6, '#ffc890', 5, 6); lamp(0, 4, -35, '#ffad66', 14, 16); lamp(-6.8, 3.4, -14, '#ffb878', 7, 9); lamp(6.8, 3.4, -18, '#ffb878', 7, 9); lamp(-6.8, 3.4, -28, '#ffb878', 7, 9);
  while (lamps.length < NL) lamps.push([0, -50, 0, .1, new THREE.Color(0, 0, 0)]); if (lamps.length > NL) console.warn('fest lamps', lamps.length);

  const M = solidMat(LU, SUN), hillD = { value: .004 }, HM = solidMat({ ...LU, uDens: hillD }, '1.'), back = new THREE.Group(), front = new THREE.Mesh(B.geometry(), M), a = new THREE.Mesh(A.geometry(), M), hl = new THREE.Mesh(H.geometry(), HM); front.frustumCulled = a.frustumCulled = hl.frustumCulled = false; back.add(hl, a, far.kit.folkMesh(A.folk)); front.add(far.kit.folkMesh(B.folk));
  const base = lamps.map(l => l[4]), C = base.map(c => c.clone()), town = { back, front, L: lamps.map(l => new THREE.Vector4(l[0], l[1], l[2], l[3])), C };

  // ---------- live: bamboo poles, woven flags, pennants, the banner ----------
  const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  const paint = () => {
    const c = c2, q = rng(77); c.clearRect(0, 0, 1024, 1024);
    [['#e9dfc8', ['#a3262a', '#23407c', '#1f6a4a', '#c78a1c']], ['#a92a2c', ['#efe3c4', '#e0a82c', '#1c3a6c', '#efe3c4']], ['#e2ab30', ['#8f1f25', '#1d5a43', '#f3ead2', '#5a2a6c']], ['#25508a', ['#efe3c4', '#e0a82c', '#c23a3a', '#efe3c4']]].forEach(([bg, ink], k) => {
      const x = k * 128, w = 116, h = 780; c.save(); c.translate(x + 6, 0); c.fillStyle = bg; c.fillRect(0, 0, w, h - 34); let y = 14;
      while (y < h - 70) { const t = q() * 5 | 0, col = ink[q() * 4 | 0], col2 = ink[q() * 4 | 0]; c.fillStyle = col;
        if (t === 0) { for (let i = 0; i < 4; i++) c.fillRect(0, y + i * 7, w, i % 2 ? 2 : 4); y += 38; }
        else if (t === 1) { for (let i = 0; i < 4; i++) for (let r = 13; r > 0; r -= 5) { c.fillStyle = r === 8 ? bg : col; c.beginPath(); c.moveTo(14.5 + i * 29, y + 14 - r); c.lineTo(14.5 + i * 29 + r, y + 14); c.lineTo(14.5 + i * 29, y + 14 + r); c.lineTo(14.5 + i * 29 - r, y + 14); c.fill(); } y += 42; }
        else if (t === 2) { c.fillRect(0, y, w, 34); c.strokeStyle = col2 === col ? bg : col2; c.lineWidth = 4; c.beginPath(); for (let i = 0; i <= 12; i++) c.lineTo(i * w / 12, y + (i % 2 ? 8 : 26)); c.stroke(); y += 48; }
        else if (t === 3) { for (const r of [40, 27, 14]) { c.fillStyle = r === 27 ? bg : r === 14 ? col2 : col; c.beginPath(); c.moveTo(w / 2, y + 42 - r); c.lineTo(w / 2 + r * 1.2, y + 42); c.lineTo(w / 2, y + 42 + r); c.lineTo(w / 2 - r * 1.2, y + 42); c.fill(); } y += 96; }
        else { c.fillRect(0, y, w, 12); y += 26; } }
      c.fillStyle = 'rgba(60,35,15,.5)'; for (let i = 1; i < 5; i++) c.fillRect(0, i * 152, w, 5); // bamboo slats that keep it flat
      for (let i = 0; i < 17; i++) { c.fillStyle = ink[i % 4]; c.fillRect(i * 7, h - 34, 4, 18 + q() * 16); }
      c.globalAlpha = .13; for (let i = 0; i < h; i += 3) { c.fillStyle = i % 2 ? '#000' : '#fff'; c.fillRect(0, i, w, 1); } for (let i = 0; i < w; i += 3) { c.fillStyle = '#000'; c.fillRect(i, 0, 1, h - 34); } c.globalAlpha = 1; c.restore();
    });
    for (let i = 0; i < 6; i++) { c.fillStyle = PATCH[[0, 1, 2, 3, 5, 7][i]]; c.fillRect(520 + i * 84, 0, 80, 100); c.fillStyle = 'rgba(255,255,255,.35)'; c.fillRect(520 + i * 84, 14, 80, 6); }
    const g = c.createLinearGradient(0, 800, 0, 1020); g.addColorStop(0, '#a3222a'); g.addColorStop(1, '#7e1822'); c.fillStyle = g; c.fillRect(0, 800, 1024, 220); c.fillStyle = '#e0a82c'; c.fillRect(0, 806, 1024, 7); c.fillRect(0, 1006, 1024, 7); for (let i = 0; i < 40; i++) { c.beginPath(); c.moveTo(i * 26, 813); c.lineTo(i * 26 + 13, 828); c.lineTo(i * 26 + 26, 813); c.fill(); }
    text(c, 'งานประเพณีผีตาโขน', 512, 900, 96, '#fff3d2', { max: 900, weight: 700 }); text(c, 'ด่านซ้าย เลย', 512, 972, 42, '#f4c860', { weight: 500 });
    c.globalAlpha = .1; for (let i = 0; i < 9; i++) { c.fillStyle = i % 2 ? '#fff' : '#000'; c.fillRect((i * 131) % 1024, 800, 3, 220); } c.globalAlpha = 1; tex.needsUpdate = true;
  };
  paint(); document.fonts?.load?.('700 40px Mitr', 'ผีตาโขน').then(r => { if (r.length) paint(); }).catch(() => {});
  const P = [], N = [], U = [], S = [], I = [];
  const cloth = (w, h, nx, ny, uv, m, ph, k, along, tri) => { const g = new THREE.PlaneGeometry(1, 1, nx, ny), p = g.attributes.position, u = g.attributes.uv, o = P.length / 3, v = new THREE.Vector3(), n = new THREE.Vector3(0, 0, 1).transformDirection(m); for (let i = 0; i < p.count; i++) { const t = .5 - p.getY(i); v.set(p.getX(i) * w * (tri ? 1 - t : 1), -t * h, 0).applyMatrix4(m); P.push(v.x, v.y, v.z); N.push(n.x, n.y, n.z); U.push(uv[0] + (uv[2] - uv[0]) * u.getX(i), uv[1] + (uv[3] - uv[1]) * u.getY(i)); S.push(along ? Math.sin(Math.PI * (p.getX(i) + .5)) * (.5 + t * .5) : t, ph + (along ? p.getX(i) * 4 : 0), k, h); } for (const i of g.index.array) I.push(o + i); };
  const S0 = new Batch(atlas), BM = { pbr: [0, .55, 0, 0], l: L.wood, w: .25, up: 1 };
  const tung = (x, z, h, len, k) => { // a leaning bamboo with the flag hanging from its bowed tip
    const s = -Math.sign(x), tip = [x + s * .95, h, z]; S0.add(tube([[x, 0, z], [x + s * .04, h * .5, z], [x + s * .22, h * .85, z], [x + s * .6, h * 1.0, z], tip], .026, 26, 8), '#a88a48', mat(), BM); for (let i = 1; i < 9; i++) S0.add(tor(.028, .006, 5, 12), '#7d6430', mat(x + s * .04 * i / 9, i * h * .09, z, Math.PI / 2), BM);
    const top = h - .16; S0.add(cyl(.004, .004, .17, 4), '#ddd2b4', mat(tip[0], h - .08, z)).add(cyl(.012, .012, .44, 7), '#a88a48', mat(tip[0], top, z, 0, 0, Math.PI / 2), BM);
    cloth(.36, len, 3, 22, [(k * 128 + 7) / 1024, 1 - 778 / 1024, (k * 128 + 121) / 1024, 1 - 1 / 1024], mat(tip[0], top, z, 0, s * .25), x * 3 + z, 1);
  };
  tung(-3.05, -4.15, 3.55, 2.0, 0); tung(3.05, -4.2, 3.6, 2.05, 1); tung(-3.0, -6.5, 4.3, 2.7, 2); tung(3.0, -6.6, 4.25, 2.7, 3); tung(-2.95, -9.6, 5.3, 3.4, 1); tung(2.95, -9.8, 5.4, 3.4, 0); tung(-2.9, -13, 6.3, 4, 3); tung(2.9, -13.2, 6.2, 4, 2);
  const penn = (a, b, d, n) => { const p = sag(a, b, d, n); S0.add(tube(p, .005, n * 2, 4), '#d8cfb8', mat()); for (let i = 1; i < n; i++) { const k = i % 6; cloth(.24, .27, 1, 2, [(522 + k * 84) / 1024, 1 - 98 / 1024, (598 + k * 84) / 1024, 1 - 2 / 1024], mat(p[i][0], p[i][1], p[i][2], 0, Math.sin(i * 7) * .25), i, .35, false, true); } };
  penn([-3.0, 4.0, -6.5], [3.0, 4.0, -6.6], .18, 20); penn([-2.95, 4.25, -9.6], [2.95, 4.25, -9.8], .4, 18); penn([-7.8, 3.6, -5.2], [-3, 3.5, -6.5], .3, 15); penn([3, 3.5, -6.6], [7.8, 3.6, -5.2], .3, 15);
  for (const s of [-1, 1]) S0.add(cyl(.035, .045, 4.6, 9), '#a88a48', mat(s * 2.4, 2.3, -8.7), BM); cloth(4.5, .97, 30, 5, [.002, 5 / 1024, .998, 1 - 801 / 1024], mat(0, 4.36, -8.7), 2, .3, true);
  const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); cg.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); cg.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); cg.setAttribute('aS', new THREE.Float32BufferAttribute(S, 4)); cg.setIndex(I);
  const uK = { value: 1 }, breeze = () => { uK.value = calm() ? .2 : 1; }; breeze(); onPref(breeze);
  const cm = new THREE.MeshStandardMaterial({ map: tex, alphaTest: .5, side: THREE.DoubleSide, roughness: .95, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: .1 });
  cm.onBeforeCompile = s => { s.uniforms.uTime = shared.uTime; s.uniforms.uK = uK; s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aS; uniform float uTime,uK;').replace('#include <beginnormal_vertex>', 'float sw=sin(uTime*1.15+aS.y-aS.x*2.6)+.35*sin(uTime*2.7+aS.y*1.7-aS.x*6.); vec3 objectNormal=normalize(normal+vec3(0.,cos(uTime*1.15+aS.y-aS.x*2.6)*.5*aS.z*uK,0.));').replace('#include <begin_vertex>', 'vec3 transformed=position; { float q=aS.x*(.35+.65*aS.x)*aS.w*aS.z*uK; transformed.z+=(sw*.10+.10)*q; transformed.x+=sin(uTime*.8+aS.y*1.3-aS.x*1.8)*.05*q; transformed.y+=.02*q; }'); };
  cm.customProgramCacheKey = () => 'tung';
  const group = new THREE.Group(), flags = new THREE.Mesh(cg, cm), poles = S0.mesh(uber(atlas)); flags.frustumCulled = false; group.add(poles, flags); group.visible = false; scene.add(group);
  // food stalls hide whoever walks behind them
  const occ = new Batch(atlas); for (const s of [-1, 1]) occ.add(new THREE.BoxGeometry(2.4, 2.6, 5.5), '#fff', mat(s * 4.25, 1.3, -9.55)); const oc = occ.mesh(new THREE.MeshBasicMaterial({ colorWrite: false })); oc.renderOrder = -9; group.add(oc);

  let day = 0; const sunC = new THREE.Color(), tone = new THREE.Color();
  return {
    on: false, group,
    show(b) { this.on = b; group.visible = b; far.town(b ? town : null); },
    look(n) { // 6 afternoon, anything else night
      day = n === 6 ? 1 : 0; base.forEach((c, i) => C[i].copy(c).multiplyScalar(day ? .35 : 1.15)); hillD.value = day ? .0032 : .0065;
      day ? sunC.set('#ffcf95').multiplyScalar(7) : sunC.set('#8aa0e0').multiplyScalar(.10); day ? tone.setRGB(2.5, 2.05, 1.5) : tone.setRGB(1.25, 1.1, .95); far.sun(sunC, SUND, tone, day, day ? 1.35 : 1);
    },
    light(p, n, l) {
      cm.emissiveIntensity = day ? .4 : .02 + .13 * p;
      if (day) { l.hemi.color.set('#e8edf1'); l.hemi.groundColor.set('#9a8468'); l.warm.color.set('#ffe6c8'); l.cool.color.set('#fff3e2'); l.key.color.set('#ffecd6'); l.hemi.intensity = 2.3; l.key.intensity = 6 + 3 * p; l.bulb.intensity = 1 + p; l.warm.intensity = 24; l.cool.intensity = 16; }
      else { l.hemi.color.set('#93a4d0'); l.hemi.groundColor.set('#4a3826'); l.warm.color.set('#ffa778'); l.cool.color.set('#b9ccf6'); l.key.color.set('#ffb878'); }
    },
  };
}
