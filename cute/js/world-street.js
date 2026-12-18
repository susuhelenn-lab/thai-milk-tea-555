// Night market street, sky, neon, crowd, tuk-tuk, shrine, weather.
import { THREE, PAL, Batch, mat, rbox, cyl, sph, dome, cap, tor, cone, quad, lathe, tube, halfDisc, sag, uber, shared, text, rr, rng } from './world-kit.js';

const lit = (e, el = 1) => ({ pbr: [0, 0.8, e, el], grad: 0 });
const SIGNS = [
  ['หมูปิ้ง', '烤豬肉串', '#c8281e', '#ffe08a'], ['ก๋วยเตี๋ยว', '船麵', '#f2b01e', '#7a1d0a'], ['ผลไม้สด', '現切水果', '#1f8f4d', '#fff6c8'],
  ['ส้มตำ', '涼拌木瓜', '#e2571c', '#fff'], ['เสื้อยืด 99', '三件不打折', '#3b5fc4', '#ffd23e'], ['โรตี', '香蕉煎餅', '#8a3fa8', '#ffe9b8'], ['ทอดมัน', '炸魚餅', '#d63a6e', '#fff'],
];

export function buildStreet(scene, atlas, halos) {
  const R = rng(1555), B = new Batch(atlas), smoke = [];
  const uvS = SIGNS.map(s => atlas.region(440, 150, (c, w, h) => {
    c.fillStyle = s[2]; c.fillRect(0, 0, w, h); c.strokeStyle = s[3]; c.lineWidth = 7; rr(c, 10, 10, w - 20, h - 20, 18); c.stroke();
    text(c, s[0], w / 2, h * .42, 78, s[3], { max: w - 50, shadow: 'rgba(0,0,0,.4)' }); text(c, s[1], w / 2, h * .8, 32, '#fff', { max: w - 60 });
  }));
  const uvWin = atlas.region(440, 300, (c, w, h) => { // shophouse facade
    c.fillStyle = '#6a4a78'; c.fillRect(0, 0, w, h); const r = rng(9);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) { const x = 14 + i * 71, y = 14 + j * 72, on = r() > .42; c.fillStyle = '#3a2248'; rr(c, x - 4, y - 4, 60, 58, 6); c.fill(); c.fillStyle = on ? ['#ffd27a', '#ffb45e', '#ffe9b8', '#8fe0d0', '#ff9fc0'][Math.floor(r() * 5)] : '#4b3560'; rr(c, x, y, 52, 50, 4); c.fill(); c.fillStyle = 'rgba(42,20,56,.75)'; c.fillRect(x + 24, y, 4, 50); if (r() > .6) c.fillRect(x, y, 22, 50); if (r() > .6) { c.fillStyle = '#cfd3d8'; c.fillRect(x + 8, y + 52, 34, 14); } }
  });

  // ---------- neighbour stalls ----------
  const people = (b, x, z, shirt, hat) => { b.add(cap(.19, .4), shirt, mat(x, 1.0, z)).add(sph(.2, 14, 10), '#d99a6c', mat(x, 1.55, z)).add(dome(.212, 14, 6), hat, mat(x, 1.58, z, -.12)); for (const s of [-1, 1]) { b.add(sph(.02, 6, 5), '#1a0d22', mat(x + s * .07, 1.56, z + .187)); b.add(cap(.055, .3), '#d99a6c', mat(x + s * .24, 1.05, z + .16, -1, 0, s * .3)); } b.add(tor(.05, .012, 5, 10, Math.PI), '#8a2a2a', mat(x, 1.5, z + .185, 0, 0, Math.PI)); };
  const stall = (x, z, ry, i, c1, c2, goods, w = 2.5) => { const M = mat(x, 0, z, 0, ry); B.within(M, b => {
    b.add(rbox(w, .85, .9, .05), c1, mat(0, .45, 0)); b.add(rbox(w + .1, .07, 1, .03), '#fff0d0', mat(0, .9, 0));
    const n = 8; for (let k = 0; k < n; k++) { const xx = -w / 2 - .1 + (k + .5) * (w + .2) / n, ww = (w + .2) / n + .003, c = k % 2 ? '#fff0cf' : c2; b.add(rbox(ww, .04, 1.7, .01, 1), c, mat(xx, 2.3, .1, .28), { pbr: [0, .8, .18, 1], grad: 0 }); b.add(halfDisc(ww / 2, 6), c, mat(xx, 2.08, .92), { pbr: [0, .8, .2, 1], grad: 0 }); }
    for (const s of [-1, 1]) for (const q of [-.6, .75]) b.add(cyl(.03, .03, 2.3, 6), '#d8c8b0', mat(s * w / 2, 1.15, q));
    b.add(rbox(1.75, .64, .07, .03), '#3a1a30', mat(0, 2.86, .5)); b.add(quad(1.66, .56), '#fff', mat(0, 2.86, .54), { uv: uvS[i], pbr: [0, .7, .6, 1] });
    for (let k = 0; k < 5; k++) { b.add(sph(.05, 8, 6), '#ffe3a0', mat(-w / 2 + .25 + k * (w - .5) / 4, 2.02, .55), lit(2.2)); const v = new THREE.Vector3(-w / 2 + .25 + k * (w - .5) / 4, 2.02, .6).applyMatrix4(M); halos.push([v.x, v.y, v.z, '#ffcf80', .6]); }
    people(b, .55, -.55, ['#ff7fa8', '#2f7fd6', '#ffc52e', '#0E8F77'][i % 4], ['#e0322f', '#fff0cf', '#2a1438'][i % 3]);
    goods(b, M);
  }); };
  const gGrill = (b, M) => { b.add(rbox(1.3, .2, .5, .04), '#2e2430', mat(-.4, 1.02, .1)); for (let i = 0; i < 9; i++) { b.add(rbox(.1, .02, .4, .01, 1), '#ff5a1e', mat(-.95 + i * .14, 1.125, .1), lit(1.6, 0)); b.add(cyl(.009, .009, .62, 4), '#e8c88a', mat(-.95 + i * .14, 1.17, .18, Math.PI / 2)); for (let k = 0; k < 3; k++) b.add(sph(.045, 8, 6), k % 2 ? '#a8461c' : '#7d2c12', mat(-.95 + i * .14, 1.175, -.02 + k * .1)); } const v = new THREE.Vector3(-.4, 1.2, .1).applyMatrix4(M); smoke.push([v, 1, 22]); };
  const gNoodle = (b, M) => { for (const x of [-.7, -.05]) { b.add(cyl(.24, .2, .3, 18), '#cfd5db', mat(x, 1.08, .05)); b.add(cyl(.21, .21, .01, 18), '#b5561f', mat(x, 1.235, .05)); const v = new THREE.Vector3(x, 1.3, .05).applyMatrix4(M); smoke.push([v, .7, 8]); } for (let i = 0; i < 4; i++) b.add(lathe([[.04, 0], [.07, .01], [.12, .09], [.105, .09], [0, .03]], 14), i % 2 ? '#fff' : '#2f9be0', mat(.75, .94 + i * .045, .1)); };
  const gFruit = b => { const c = ['#ff5a3c', '#ffc52e', '#7cc53a', '#ff7fa8', '#8a3fa8']; for (let j = 0; j < 3; j++) for (let i = 0; i < 13; i++) b.add(sph(.085, 9, 7), c[Math.floor(i / 2.7)], mat(-1.05 + i * .175, 1.0 + j * .08, .34 - j * .2)); for (let k = 0; k < 3; k++) { b.add(dome(.17, 14, 6), '#2f8f3c', mat(-.8 + k * .8, 1.2, -.22, Math.PI * .6)); b.add(cyl(.155, .155, .012, 16), '#ff4a4a', mat(-.8 + k * .8, 1.2, -.2, 1.9)); } };
  const gShirt = b => { for (let i = 0; i < 6; i++) { const c = [PAL.tea, PAL.pink, '#fff', PAL.jade, PAL.yellow, '#6ac8ff'][i], x = -1.0 + i * .4; b.add(rbox(.27, .4, .03, .015), c, mat(x, 1.72, .68)); b.add(rbox(.4, .13, .028, .013), c, mat(x, 1.84, .68)); } for (let i = 0; i < 5; i++) b.add(rbox(.36, .09, .34, .03), [PAL.blue, PAL.red, PAL.yellow, '#fff', PAL.jade][i], mat(-.9 + i * .45, .98, .15)); };
  const gPan = (b, M) => { b.add(cyl(.42, .36, .1, 22), '#3a3340', mat(-.35, 1.0, .1)); b.add(cyl(.2, .2, .015, 16), '#ffd78a', mat(-.42, 1.06, .12)); for (let i = 0; i < 7; i++) b.add(sph(.06, 8, 6), '#ffd23e', mat(.4 + (i % 4) * .12, 1.0 + (i > 3 ? .07 : 0), .1 + (i % 2) * .1)); const v = new THREE.Vector3(-.35, 1.1, .1).applyMatrix4(M); smoke.push([v, .6, 8]); };
  const gTam = b => { for (const x of [-.75, -.2]) b.add(lathe([[0, 0], [.14, 0], [.12, .05], [.2, .3], [.16, .3], [.1, .1], [0, .08]], 16), '#9a5a34', mat(x, .93, .1)); b.add(cyl(.03, .045, .5, 8), '#d9a066', mat(-.7, 1.35, .1, .2)); for (let i = 0; i < 12; i++) b.add(sph(.05, 8, 6), i % 3 ? '#e0322f' : '#7cc53a', mat(.2 + (i % 5) * .1, .98 + (i > 6 ? .06 : 0), .25 - (i % 3) * .1)); };
  stall(-4.1, -4.9, .95, 0, '#8a2b22', '#e0322f', gGrill); stall(4.1, -4.9, -.95, 2, '#1c7a48', '#37a85c', gFruit);
  stall(-4.6, -8.1, .8, 1, '#b0701c', '#ffb62e', gNoodle); stall(4.6, -8.1, -.8, 4, '#2f4ea8', '#4f86e8', gShirt);
  stall(-5.3, -14.2, .15, 3, '#b8481c', '#ff8a3c', gTam, 2.9); stall(-1.75, -14.6, 0, 5, '#6d3290', '#b06ad0', gPan, 2.9); stall(1.8, -14.6, 0, 6, '#a82c58', '#ff7fa8', gNoodle, 2.9); stall(5.3, -14.2, -.15, 0, '#8a2b22', '#e0322f', gGrill, 2.9);

  // stools and tables
  const stool = (x, z, c) => { B.add(rbox(.32, .04, .32, .016), c, mat(x, .43, z)); for (const a of [-1, 1]) for (const q of [-1, 1]) B.add(cyl(.022, .03, .42, 5), c, mat(x + a * .13, .21, z + q * .13, q * .08, 0, -a * .08)); };
  for (const [x, z] of [[-4.9, -2.3], [-5.7, -.6], [4.9, -2.0], [5.8, -.2]]) { B.add(cyl(.5, .5, .04, 20), '#e8eef2', mat(x, .72, z)).add(cyl(.04, .05, .7, 8), '#9aa', mat(x, .36, z)); for (let i = 0; i < 3; i++) { const a = i * 2.1 + x; stool(x + Math.cos(a) * .75, z + Math.sin(a) * .75, [PAL.red, PAL.blue, PAL.tea, PAL.pink][(i + Math.abs(Math.round(x))) % 4]); } B.add(cyl(.05, .04, .14, 10), PAL.tea, mat(x + .1, .81, z)).add(lathe([[.04, 0], [.11, .08], [.1, .08], [0, .02]], 12), '#ffd23e', mat(x - .15, .74, z + .1)); }
  stool(-2.4, -3.3, PAL.red); stool(2.5, -3.5, PAL.blue);

  // ---------- buildings + poles + tangled cables ----------
  const house = (x, z, w, h, d, ry, c) => B.within(mat(x, 0, z, 0, ry), b => { b.add(rbox(w, h, d, .08), c, mat(0, h / 2, 0), { grad: .5 }); b.add(quad(w * .92, h - 3.5), c, mat(0, (h + 3.1) / 2, d / 2 + .01), { uv: uvWin, pbr: [0, .9, .75, 1] }); const n = 3; for (let i = 0; i < n; i++) { const pw = w / n - .25, px = -w / 2 + (i + .5) * w / n, k = Math.floor(R() * 4), col = ['#ffcf7a', '#2aa58c', '#e0608a', '#4f7fd0'][k]; b.add(rbox(pw, 2.5, .1, .04), col, mat(px, 1.35, d / 2 + .02), { pbr: [0, .9, k ? .22 : .7, 1], grad: .35 }); for (let j = 0; j < (k ? 7 : 3); j++) b.add(rbox(pw - .06, .05, .05, .02, 1), k ? '#3a2248' : '#a8461c', mat(px, .4 + j * (k ? .33 : .75), d / 2 + .08), { grad: 0 }); if (!k) for (let j = 0; j < 8; j++) b.add(rbox(.16, .3, .06, .03, 1), [PAL.red, PAL.jade, PAL.blue, PAL.pink][j % 4], mat(px - pw / 2 + .25 + (j % 4) * (pw - .4) / 3.4, j > 3 ? 1.35 : .6, d / 2 + .1)); }
    b.add(rbox(w + .3, .12, 1.2, .04), '#c8603a', mat(0, 3.2, d / 2 + .4)); b.add(rbox(w + .15, .18, d + .15, .05), '#8a6a98', mat(0, h, 0)); for (let i = 0; i < 2; i++) b.add(cyl(.35, .35, .7, 12), '#b8c4d0', mat(-w / 4 + i * w / 2, h + .4, 0)); });
  [[-13, 7, 8], [-7.6, 5.6, 9.5], [-2.2, 5, 7.4], [2.9, 5, 10.5], [8.2, 5.4, 8], [13.6, 5, 9.6]].forEach((a, i) => house(a[0], -19, a[1], a[2], 4, 0, ['#7a4a86', '#a05a6a', '#4f7a88', '#8a5a9a', '#b0705a', '#5a5aa0'][i]));
  house(-11, -6, 6, 8.2, 4, Math.PI / 2, '#8a4f78'); house(-11, .5, 6, 7, 4, Math.PI / 2, '#4f7488'); house(11, -6, 6, 9, 4, -Math.PI / 2, '#a0605a'); house(11, .5, 6, 7.4, 4, -Math.PI / 2, '#5f5a9a');
  const poles = [[-6.9, -11.6], [-.3, -16.2], [6.9, -11.6], [-7.2, -2.6], [7.2, -2.6]];
  poles.forEach(([x, z]) => { B.add(cyl(.1, .14, 7, 8), '#8d8494', mat(x, 3.5, z)).add(rbox(1.7, .12, .12, .03), '#5a4a5a', mat(x, 6.3, z)).add(rbox(.4, .6, .35, .08), '#9aa4ae', mat(x + .3, 5.4, z)); for (let k = 0; k < 4; k++) B.add(tor(.3 + k * .05, .018, 4, 14), '#1d1222', mat(x - .25, 5.5 - k * .12, z + .1, 0, k, .3)); });
  const links = [[0, 1], [1, 2], [0, 3], [2, 4], [0, 2]];
  links.forEach(([a, b]) => { for (let k = 0; k < 4; k++) B.add(tube(sag([poles[a][0], 6.4 - k * .3, poles[a][1]], [poles[b][0], 6.3 - k * .28, poles[b][1]], .35 + R() * .8, 10), .018, 14, 3), '#1a1020', mat(), { grad: 0 }); });
  // bulb strings zig-zagging over the alley
  const zig = [[-6.9, 4.6, -11.6], [4.2, 3.7, -9.6], [-4.2, 3.6, -7.2], [4.3, 3.6, -5], [-3.8, 3.5, -3.4]];
  for (let i = 0; i < zig.length - 1; i++) { const p = sag(zig[i], zig[i + 1], .35, 14); B.add(tube(p, .012, 24, 3), '#1d1222'); for (let k = 1; k < 14; k++) { const c = ['#ffd98a', '#ff9bbd', '#ffd98a', '#8fe8c8', '#ffb45e'][k % 5]; B.add(sph(.06, 8, 6), c, mat(p[k][0], p[k][1] - .07, p[k][2]), lit(2)); halos.push([p[k][0], p[k][1] - .07, p[k][2], c, .55]); } }
  // paper lanterns
  for (const [x, y, z, c] of [[-2.6, 3.0, -6.1, '#ff6a3c'], [2.6, 3.05, -6.1, '#ff7fa8'], [0, 3.15, -8.3, '#ffc52e'], [-1.9, 3.2, -9.4, '#4fd0b0'], [2.2, 3.2, -9.2, '#ff6a3c']]) { B.add(sph(.2, 14, 10), c, mat(x, y, z, 0, 0, 0, 1, .82, 1), lit(.95)); B.add(cyl(.07, .07, .05, 10), '#5a2a1c', mat(x, y + .17, z)).add(cone(.04, .2, 6), '#ffd23e', mat(x, y - .25, z, Math.PI)); halos.push([x, y, z, c, 1.3]); }
  // parked scooter right, big plants
  B.within(mat(3.0, 0, -3.1, 0, -.5), b => { for (const z of [-.5, .5]) b.add(tor(.2, .06, 8, 18), '#1d1522', mat(0, .25, z, 0, Math.PI / 2)); b.add(rbox(.26, .3, .7, .1), PAL.pink, mat(0, .45, -.25)).add(rbox(.22, .07, .5, .03), '#2a1438', mat(0, .66, -.3)).add(rbox(.3, .6, .08, .04), PAL.pink, mat(0, .55, .36, -.25)).add(rbox(.24, .06, .4, .03), '#333', mat(0, .27, .12)).add(cyl(.018, .018, .6, 6), '#ccc', mat(0, .95, .28, 0, 0, Math.PI / 2)).add(sph(.09, 12, 8), '#fff3c8', mat(0, .86, .4), lit(.8, 0)).add(rbox(.3, .28, .3, .04), PAL.jade, mat(0, .86, -.52)); });

  const matte = uber(atlas, { pbr: false, side: THREE.DoubleSide }), street = B.mesh(matte, false, true); scene.add(street);

  // ---------- shrine (small spirit house, kept dignified) ----------
  const sh = new THREE.Group(); sh.position.set(-2.9, 0, -2.6); sh.rotation.y = Math.atan2(2.9, 2.6);
  const shMat = uber(atlas), sb = new Batch(atlas), G = { pbr: [.6, .3, .12, 0] }, W = { pbr: [0, .35, .06, 0] };
  sb.add(cyl(.07, .09, 1.2, 12), '#fff4dc', mat(0, .6, 0), W).add(cyl(.2, .24, .1, 8), '#fff4dc', mat(0, .05, 0), W).add(rbox(.74, .07, .6, .02), '#fff4dc', mat(0, 1.2, .03), W).add(rbox(.78, .025, .64, .01), '#f5c542', mat(0, 1.24, .03), G);
  sb.add(rbox(.36, .3, .28, .015), '#fffaf0', mat(0, 1.41, -.1), W).add(rbox(.15, .2, .02, .008), '#b3261e', mat(0, 1.37, .045), W).add(rbox(.1, .16, .02, .008), '#ffc860', mat(0, 1.36, .05), lit(.9, 0));
  for (const x of [-.22, .22]) for (const z of [-.24, .08]) sb.add(cyl(.014, .014, .32, 8), '#f5c542', mat(x, 1.41, z), G);
  for (let i = 0; i < 3; i++) { const w = .56 - i * .14, h = .25 - i * .035, d = .5 - i * .1, y = 1.55 + i * .115, sl = Math.atan2(h, w / 2), L = Math.hypot(h, w / 2);
    const tri = new THREE.Shape(); tri.moveTo(-w / 2, 0); tri.lineTo(w / 2, 0); tri.lineTo(0, h); tri.closePath();
    sb.add(new THREE.ExtrudeGeometry(tri, { depth: d, bevelEnabled: false }), i % 2 ? '#fff4dc' : '#b3261e', mat(0, y, -.1 - d / 2), W);
    for (const q of [-1, 1]) { sb.add(rbox(L + .05, .022, d + .04, .01), i % 2 ? '#1f8f6a' : '#d8502a', mat(q * (w / 4 + .008), y + h / 2 + .01, -.1, 0, 0, -q * sl), W); sb.add(rbox(L + .06, .03, .018, .008), '#f5c542', mat(q * (w / 4 + .008), y + h / 2 + .012, -.1 + d / 2 + .02, 0, 0, -q * sl), G); sb.add(cone(.012, .07, 6), '#f5c542', mat(q * (w / 2 + .03), y + .005, -.1 + d / 2 + .02, 0, 0, -q * .5), G); }
    sb.add(sph(.028 - i * .004, 10, 8), '#f5c542', mat(0, y + h * .42, -.1 + d / 2 + .012, 0, 0, 0, 1, 1, .4), G); }
  sb.add(cone(.018, .2, 8), '#f5c542', mat(0, 2.05, -.1), G);
  for (let i = 0; i <= 14; i++) { const t = i / 14; sb.add(sph(.022, 8, 6), i % 4 === 0 ? '#fff' : '#ffa51e', mat(-.2 + .4 * t, 1.56 - .5 * t * (1 - t), .12), { pbr: [0, .8, .15, 0] }); }
  for (const x of [-.27, .27]) { sb.add(cyl(.014, .014, .08, 8), '#fff6d8', mat(x, 1.29, .22), W).add(sph(.012, 8, 6), '#ffb13c', mat(x, 1.345, .22, 0, 0, 0, 1, 2, 1), lit(3, 0)); sb.add(sph(.045, 8, 6), '#ff9ac0', mat(x, 1.31, .08), W).add(cyl(.03, .02, .05, 8), '#5ac8ff', mat(x, 1.27, .08), W); }
  sb.add(cyl(.035, .03, .05, 10), '#b3261e', mat(-.13, 1.275, .2), W); for (const k of [-1, 0, 1]) sb.add(cyl(.0025, .0025, .16, 4), '#c8502a', mat(-.13 + k * .01, 1.36, .2, 0, 0, k * -.12)).add(sph(.006, 6, 4), '#ff7a3c', mat(-.13 + k * .02, 1.44, .2), lit(3, 0));
  const shMesh = sb.mesh(shMat, true, false); sh.add(shMesh);
  const bottle = full => { const b = new Batch(atlas); b.add(lathe([[0, 0], [.035, 0], [.038, .01], [.034, .05], [.038, .09], [.016, .14], [.015, .17], [.019, .172]], 16), full ? '#f0143c' : '#bfe6e0', mat(), { pbr: [0, .06, full ? .35 : .04, 0], grad: 0 }); b.add(cyl(.0365, .0365, .035, 16, true), '#fff', mat(0, .062, 0)); if (full) b.add(cyl(.0045, .0045, .14, 6), '#ffe9b8', mat(.012, .2, 0, 0, 0, -.2)); const m = b.mesh(shMat, false, false); m.position.set(.08, 1.253, .24); m.scale.setScalar(1.25); sh.add(m); return m; };
  const full = bottle(true), empty = bottle(false); empty.rotation.z = 1.5; empty.position.y = 1.29; empty.position.x = .16; scene.add(sh);
  sh.updateMatrixWorld(); smoke.push([new THREE.Vector3(-.13, 1.46, .2).applyMatrix4(sh.matrixWorld), .16, 5]);
  halos.push([-2.75, 1.36, -2.35, '#ffb04a', .55, 1]);
  const shrine = { object: sh, mesh: shMesh, glow: shMat.userData.uGlow, look: new THREE.Vector3(-2.9, 1.5, -2.6), label: new THREE.Vector3(-2.9, 2.15, -2.6), box: new THREE.Box3(new THREE.Vector3(-3.35, .95, -3.05), new THREE.Vector3(-2.4, 2.15, -2.15)), hold: 0, press: 0, full, empty };

  // ---------- neon (additive quads with flicker) ----------
  const nc = document.createElement('canvas'); nc.width = 1024; nc.height = 1024; const nx = nc.getContext('2d');
  const ntex = new THREE.CanvasTexture(nc); ntex.colorSpace = THREE.SRGBColorSpace;
  const nDraw = [
    [0, 0, 1024, 256, '#ff5fa2', c => nt(c, 'ตลาดนัดโต้รุ่ง', 512, 128, 150, '#ff5fa2', 960)], [0, 256, 512, 256, '#ffd23e', c => nt(c, '๕๕๕', 256, 128, 190, '#ffc52e', 470)],
    [512, 256, 512, 256, '#3cf0d0', c => nt(c, 'นวดเท้า', 256, 128, 130, '#3cf0d0', 470)], [0, 512, 512, 256, '#ff7a3c', c => nt(c, '夜市 เปิด', 256, 128, 120, '#ff8a3c', 470)],
    [512, 512, 256, 256, '', c => ns(c, '#ff5fa2', () => { c.moveTo(60, 120); c.lineTo(80, 220); c.lineTo(176, 220); c.lineTo(196, 120); c.closePath(); c.moveTo(70, 160); c.bezierCurveTo(100, 140, 150, 185, 188, 158); c.moveTo(140, 120); c.lineTo(168, 30); c.lineTo(200, 30); })],
    [768, 512, 256, 256, '', c => ns(c, '#3cf0d0', () => { c.arc(110, 140, 70, 0, 6.3); c.moveTo(180, 130); c.lineTo(235, 85); c.lineTo(235, 190); c.lineTo(180, 150); c.moveTo(92, 120); c.arc(84, 120, 8, 0, 6.3); })],
    [0, 768, 256, 256, '', c => ns(c, '#ffc52e', () => { c.moveTo(40, 128); c.lineTo(200, 128); c.moveTo(150, 70); c.lineTo(212, 128); c.lineTo(150, 186); })],
    [256, 768, 256, 256, '', c => ns(c, '#b48aff', () => { c.arc(128, 128, 80, .9, 5.4); c.arc(158, 112, 62, 4.9, 1.4, true); c.closePath(); })],
    [512, 768, 512, 256, '', c => nt(c, 'น้ำชา 24 ชม.', 256, 128, 110, '#6ab8ff', 470)],
  ];
  function ns(c, col, path) { c.lineCap = c.lineJoin = 'round'; for (const [w, s, a, b] of [[22, col, .25, 26], [12, col, .9, 16], [4, '#fff', .95, 0]]) { c.globalAlpha = a; c.shadowColor = col; c.shadowBlur = b; c.lineWidth = w; c.strokeStyle = s; c.beginPath(); path(); c.stroke(); } c.globalAlpha = 1; c.shadowBlur = 0; }
  function nt(c, s, x, y, z, col, max) { c.shadowColor = col; c.shadowBlur = 30; text(c, s, x, y, z, 'rgba(0,0,0,0)', { stroke: col, lw: 13, max }); c.shadowBlur = 8; text(c, s, x, y, z, 'rgba(0,0,0,0)', { stroke: '#fff', lw: 4, max }); c.shadowBlur = 0; }
  const paintNeon = () => { nx.fillStyle = '#000'; nx.fillRect(0, 0, 1024, 1024); nDraw.forEach(a => { nx.save(); nx.beginPath(); nx.rect(a[0], a[1], a[2], a[3]); nx.clip(); nx.translate(a[0], a[1]); a[5](nx); nx.restore(); }); ntex.needsUpdate = true; }; paintNeon();
  const P = [], U = [], F = [], I = []; const v = new THREE.Vector3();
  const neon = (i, x, y, z, w, ry, fl = 0) => { const [a, b, cw, ch] = nDraw[i], h = w * ch / cw, m = mat(x, y, z, 0, ry), o = P.length / 3; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([p, q]) => { v.set(p * w / 2, q * h / 2, 0).applyMatrix4(m); P.push(v.x, v.y, v.z); U.push((a + (p + 1) / 2 * cw) / 1024, 1 - (b + (1 - q) / 2 * ch) / 1024); F.push(fl); }); I.push(o, o + 1, o + 2, o, o + 2, o + 3); };
  neon(0, 0, 4.15, -16.6, 7.2, 0, 0); neon(1, -6.6, 5.4, -16.6, 3, 0, 1); neon(2, 6.9, 5.2, -16.6, 3.2, 0, 0); neon(3, -8.7, 4.4, -6.6, 3.4, Math.PI / 2, 2); neon(8, 8.7, 4.3, -6.4, 3.4, -Math.PI / 2, 0);
  neon(4, 3.6, 6.2, -16.6, 1.7, 0, 3); neon(5, -3.4, 6.4, -16.6, 1.7, 0, 0); neon(6, -8.7, 4.3, -.5, 1.8, Math.PI / 2, 4); neon(7, 8.7, 4.6, -1, 1.9, -Math.PI / 2, 0); neon(1, 8.7, 4.4, 2, 2.2, -Math.PI / 2, 2);
  const ng = new THREE.BufferGeometry(); ng.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); ng.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2)); ng.setAttribute('aF', new THREE.Float32BufferAttribute(F, 1)); ng.setIndex(I);
  const neonMat = new THREE.ShaderMaterial({ uniforms: { map: { value: ntex }, uTime: shared.uTime, uPower: shared.uPower }, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide,
    vertexShader: 'attribute float aF; varying vec2 vUv; varying float vI; uniform float uTime; void main(){ vUv=uv; float b = step(.55, fract(sin(floor(uTime*14.)*(aF+1.)*12.98)*437.5)); float gate = step(.80, fract(uTime*.13+aF*.27)); vI = aF>.5 ? mix(1., .25+.75*b, gate) : 1.; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: 'uniform sampler2D map; uniform float uPower; varying vec2 vUv; varying float vI; void main(){ gl_FragColor = vec4(texture2D(map,vUv).rgb*vI*uPower*1.5,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }' });
  const neonMesh = new THREE.Mesh(ng, neonMat); scene.add(neonMesh);

  // ---------- tuk-tuk ----------
  const tb = new Batch(atlas);
  tb.add(rbox(1.9, .42, 1.05, .14), '#1f5fc8', mat(-.1, .62, 0)).add(rbox(1.95, .09, 1.08, .04), '#ffc52e', mat(-.1, .78, 0)).add(rbox(.8, .5, .7, .2), '#1f5fc8', mat(.95, .75, 0)).add(rbox(2.2, .12, 1.2, .06), '#ffc52e', mat(-.1, 1.86, 0)).add(rbox(1.9, .05, 1.0, .02), '#e0322f', mat(-.1, 1.94, 0));
  for (const [x, z] of [[-.95, .5], [-.95, -.5], [.75, .42], [.75, -.42]]) tb.add(cyl(.025, .025, 1.05, 6), '#e8ecf0', mat(x, 1.32, z));
  tb.add(rbox(.2, .55, .95, .08), '#e0322f', mat(-.85, 1.1, 0)).add(rbox(.55, .16, .95, .07), '#e0322f', mat(-.55, .9, 0)); for (const [x, z] of [[-.7, .55], [-.7, -.55], [1.05, 0]]) tb.add(tor(.22, .09, 8, 18), '#1a1220', mat(x, .3, z)).add(cyl(.12, .12, .1, 12), '#ffc52e', mat(x, .3, z, Math.PI / 2));
  tb.add(sph(.12, 12, 8), '#fff5cf', mat(1.36, .82, 0), lit(2.5, 0)).add(sph(.05, 8, 6), '#ff3a2e', mat(-1.08, .7, .4), lit(2, 0));
  for (let i = 0; i < 9; i++) tb.add(sph(.035, 8, 6), ['#ff5fa2', '#3cf0d0', '#ffd23e'][i % 3], mat(-1.1 + i * .25, 1.8, .6), lit(2.4, 0)).add(sph(.035, 8, 6), ['#ff5fa2', '#3cf0d0', '#ffd23e'][i % 3], mat(-1.1 + i * .25, 1.8, -.6), lit(2.4, 0));
  tb.add(cap(.17, .3), '#ff7fa8', mat(.4, 1.15, 0)).add(sph(.17, 12, 9), '#c98a5c', mat(.42, 1.58, 0)).add(dome(.18, 12, 6), '#0E8F77', mat(.42, 1.6, 0)); tb.add(cap(.16, .28), '#8fe8c8', mat(-.5, 1.2, .2)).add(sph(.16, 12, 9), '#e0ac80', mat(-.5, 1.58, .2)).add(sph(.17, 12, 9), '#3a1a12', mat(-.54, 1.63, .2));
  const tuk = tb.mesh(matte); tuk.position.set(-30, 0, -11.2); scene.add(tuk);

  // ---------- crowd (two instanced meshes) ----------
  const NC = 34, body = new Batch(atlas), top = new Batch(atlas), crowd = [];
  body.add(sph(.19, 12, 9), '#c98f66', mat(0, 1.48, 0)).add(sph(.2, 12, 9), '#2a1620', mat(0, 1.54, -.035)); for (const s of [-1, 1]) body.add(cap(.06, .5, 3, 6), '#33264a', mat(s * .085, .38, 0)).add(cap(.045, .3, 3, 6), '#c98f66', mat(s * .24, .98, .06, -.4, 0, s * .15));
  top.add(cap(.19, .32, 4, 10), '#fff', mat(0, 1.0, 0)).add(cap(.075, .12, 3, 6), '#fff', mat(-.2, 1.12, 0, 0, 0, -.4)).add(cap(.075, .12, 3, 6), '#fff', mat(.2, 1.12, 0, 0, 0, .4));
  const cm = uber(atlas, { pbr: false }), bi = new THREE.InstancedMesh(body.geometry(), cm, NC), ti = new THREE.InstancedMesh(top.geometry(), cm, NC);
  const shirts = [PAL.tea, PAL.pink, PAL.jade, PAL.yellow, '#6ac8ff', '#fff0d8', '#b06ad0', '#e0322f'];
  for (let i = 0; i < NC; i++) { const walk = i < 20; crowd.push(walk ? { x: (R() - .5) * 20, z: -9.9 - (i % 4) * .85 - (i % 4 > 1 ? .6 : 0), s: (i % 2 ? 1 : -1) * (.45 + R() * .5), k: .88 + R() * .22, p: R() * 6 } : { x: 0, z: 0, s: 0, k: .88 + R() * .22, p: R() * 6 }); ti.setColorAt(i, new THREE.Color(shirts[i % 8]).multiplyScalar(.75)); bi.setColorAt(i, new THREE.Color(.8, .72, .85)); }
  [[-3.1, -5.6, -2.2], [-2.75, -5.0, -2.2], [3.0, -5.5, 2.2], [-3.5, -8.9, -2.4], [3.4, -8.8, 2.3], [3.7, -9.3, 2.3], [-5.5, -2.0, 1.4], [-4.3, -2.7, -1.2], [5.6, -1.8, -1.4], [4.6, -2.8, .3], [-1.4, -13.2, Math.PI], [2.1, -13.3, Math.PI], [5, -12.9, 2.9], [-5, -12.8, 3.4]].forEach((a, i) => Object.assign(crowd[20 + i], { x: a[0], z: a[1], ry: a[2] }));
  bi.frustumCulled = ti.frustumCulled = false; scene.add(bi, ti);

  // ---------- mirror for wet ground ----------
  const mirror = new THREE.Group(); mirror.scale.y = -1; const tukM = new THREE.Mesh(tuk.geometry, matte); mirror.add(new THREE.Mesh(street.geometry, matte), new THREE.Mesh(ng, neonMat), tukM); mirror.visible = false; scene.add(mirror);

  // ---------- ground ----------
  const gc = document.createElement('canvas'); gc.width = gc.height = 1024; const g = gc.getContext('2d'), r2 = rng(3);
  g.fillStyle = '#5d4a6a'; g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r2() > .5 ? '255,220,200' : '20,8,30'},${r2() * .13})`; ell(g, r2() * 1024, r2() * 1024, r2() * 7 + 1, r2() * 5 + 1); }
  for (let i = 0; i < 16; i++) { g.fillStyle = `rgba(40,22,54,${.12 + r2() * .16})`; ell(g, r2() * 1024, r2() * 1024, 40 + r2() * 90, 25 + r2() * 60); }
  g.strokeStyle = 'rgba(35,18,48,.55)'; g.lineWidth = 3; for (let i = 0; i < 9; i++) { let x = r2() * 1024, y = r2() * 1024; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r2() - .5) * 120; y += (r2() - .5) * 120; g.lineTo(x, y); } g.stroke(); }
  for (let i = 0; i < 40; i++) { g.fillStyle = ['#F26B1D', '#FF7FA8', '#ffe9b8', '#4fd0b0'][i % 4]; g.globalAlpha = .5; g.save(); g.translate(r2() * 1024, r2() * 1024); g.rotate(r2() * 6); g.fillRect(0, 0, 10, 6); g.restore(); } g.globalAlpha = 1;
  function ell(c, x, y, a, b) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }
  const gt = new THREE.CanvasTexture(gc); gt.colorSpace = THREE.SRGBColorSpace; gt.wrapS = gt.wrapT = THREE.RepeatWrapping; gt.repeat.set(9, 9); gt.anisotropy = 4;
  const ground = new THREE.Mesh(new THREE.PlaneGeometry(70, 70), new THREE.MeshStandardMaterial({ map: gt, roughness: .95, transparent: true })); ground.rotation.x = -Math.PI / 2; ground.position.z = -8; ground.receiveShadow = true; ground.renderOrder = -5; scene.add(ground);

  // ---------- sky ----------
  const skyU = { top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, low: { value: new THREE.Color() }, uTime: shared.uTime, uStars: { value: 1 }, uFlash: { value: 0 }, uPower: shared.uPower };
  const sky = new THREE.Mesh(new THREE.SphereGeometry(80, 32, 20), new THREE.ShaderMaterial({ uniforms: skyU, side: THREE.BackSide, depthWrite: false, fog: false, vertexShader: 'varying vec3 d; void main(){ d=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.); }',
    fragmentShader: `varying vec3 d; uniform vec3 top,mid,low; uniform float uTime,uStars,uFlash,uPower;
    float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);} float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){ vec3 q=normalize(d); float y=q.y; vec3 c=mix(low,mid,smoothstep(-.02,.22,y)); c=mix(c,top,smoothstep(.2,.75,y)); float a=atan(q.x,-q.z);
      float cl=n(vec2(a*3.+uTime*.01,y*9.))*.6+n(vec2(a*8.-uTime*.02,y*22.))*.4; c=mix(c,mid*1.35,smoothstep(.5,.8,cl)*.5*(1.-uStars*.6));
      // skyline: three layers of towers with windows
      for(int k=0;k<3;k++){ float fk=float(k), w=.07-.015*fk, id=floor(a/w+fk*7.), fx=fract(a/w+fk*7.); float ht=(.10+.17*h(vec2(id,fk+3.)))*(1.-.18*fk)+.05; float tip=h(vec2(id,9.))>.7?max(0.,.05-abs(fx-.5)*.5):0.; if(y<ht+tip&&fx>.06&&fx<.94){ c=mix(mix(low,mid,.35)*(.55+.18*fk),low,.12); vec2 g=vec2(fx*6.,y*130.); if(h(floor(g)+id*3.1+fk)>.66&&fract(g.x)>.3&&fract(g.y)>.35&&y>.02) c+=mix(vec3(1.,.62,.25),vec3(.4,.9,.85),step(.8,h(vec2(id,floor(g.y)))))*.55*(.15+.85*uPower); } }
      vec2 s=vec2(a*60.,y*60.); float st=h(floor(s)); if(st>.975&&y>.3){ float r=length(fract(s)-.5); c+=smoothstep(.22,0.,r)*uStars*(.6+.4*sin(uTime*2.+st*900.)); }
      float m=distance(q,normalize(vec3(-.36,.62,-.7))); c+=vec3(1.,.88,.62)*(smoothstep(.072,.066,m)*.95+exp(-m*9.)*.22)*(.15+.85*uStars); c+=uFlash*vec3(.55,.5,.85)*(.4+cl);
      gl_FragColor=vec4(c,1.); \n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }` })); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  // ---------- rain + ripples ----------
  const NR = 1700, rp = new Float32Array(NR * 6), ra = new Float32Array(NR * 4);
  for (let i = 0; i < NR; i++) { let x, z; do { x = (R() - .5) * 17; z = 3 - R() * 15; } while (Math.abs(x) < 2.6 && z > -1.95); if (i % 6 === 0) { x = (R() - .5) * 4.8; z = -1.86; } const y = R(), s = i % 6 === 0 ? .7 : .85 + R() * .5; for (const e of [0, 1]) { rp.set([x, y, z], (i * 2 + e) * 3); ra.set([e, s], (i * 2 + e) * 2); } }
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(rp, 3)); rg.setAttribute('a', new THREE.BufferAttribute(ra, 2));
  const rain = new THREE.LineSegments(rg, new THREE.ShaderMaterial({ uniforms: { uTime: shared.uTime, uAmb: shared.uAmb }, transparent: true, depthWrite: false, vertexShader: 'attribute vec2 a; uniform float uTime; varying float v; void main(){ vec3 p=position; float top=p.z>-1.9&&p.z<-1.8&&abs(p.x)<2.5?2.5:8.; p.y=mod(p.y*top-uTime*9.*a.y,top)+a.x*.5*a.y; p.x+=p.y*.05; v=a.x; gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.); }', fragmentShader: 'varying float v; uniform float uAmb; void main(){ gl_FragColor=vec4(vec3(.72,.82,1.)*uAmb,(1.-v)*.8); }' })); rain.frustumCulled = false; rain.visible = false; scene.add(rain);
  const NP = 120, ig = new THREE.InstancedBufferGeometry().copy(new THREE.PlaneGeometry(1, 1)); const off = new Float32Array(NP * 4); for (let i = 0; i < NP; i++) off.set([(R() - .5) * 13, -2.1 - R() * 10, R(), .6 + R() * .7], i * 4); ig.setAttribute('o', new THREE.InstancedBufferAttribute(off, 4)); ig.instanceCount = NP;
  const ripples = new THREE.Mesh(ig, new THREE.ShaderMaterial({ uniforms: { uTime: shared.uTime }, transparent: true, depthWrite: false, vertexShader: 'attribute vec4 o; uniform float uTime; varying vec2 q; varying float t; void main(){ t=fract(uTime*o.w+o.z); q=uv*2.-1.; float s=.12+t*.5; gl_Position=projectionMatrix*modelViewMatrix*vec4(o.x+position.x*s,.012,o.y+position.y*s,1.); }', fragmentShader: 'varying vec2 q; varying float t; void main(){ float r=length(q); float a=smoothstep(.16,0.,abs(r-.8))*(1.-t)*.85; gl_FragColor=vec4(.85,.9,1.,a); }', side: THREE.DoubleSide })); ripples.frustumCulled = false; ripples.visible = false; scene.add(ripples);

  // ---------- songkran dressing ----------
  const sk = new Batch(atlas), fc = ['#ff5fa2', '#ffd23e', '#3cd0f0', '#7cd84a', '#ff8a3c', '#b06ad0'];
  const flags = (a, b, d, n) => { const p = sag(a, b, d, n * 2); sk.add(tube(p, .01, n * 2, 3), '#fff'); for (let i = 1; i < n * 2; i++) { const t = new THREE.CircleGeometry(.19, 3, -Math.PI / 2); sk.add(t, fc[i % 6], mat(p[i][0], p[i][1] - .12, p[i][2], .1 * (i % 3), 0, 0), { pbr: [0, .8, .35, 0], grad: 0 }); } };
  flags([-4.2, 3.3, -4.2], [4.2, 3.3, -4.2], .5, 12); flags([-4.6, 3.8, -7.4], [4.6, 3.8, -7.4], .6, 13); flags([-6, 4.4, -11], [6, 4.4, -11], .7, 15); flags([-2.3, 2.5, -1.95], [2.3, 2.5, -1.95], .1, 9);
  for (const [x, z, c] of [[-2.55, -4.2, '#2f9be0'], [2.35, -4.5, '#ff5fa2'], [-3, -9.6, '#ffd23e']]) { sk.add(lathe([[.0, 0], [.34, 0], [.4, .1], [.4, .72], [.37, .78], [.33, .78], [.33, .62], [0, .62]], 20), c, mat(x, 0, z)).add(cyl(.33, .33, .01, 20), '#8fe8ff', mat(x, .68, z), { pbr: [0, .2, .5, 0] }); for (let i = 0; i < 3; i++) sk.add(dome(.11, 10, 6), fc[i], mat(x + Math.cos(i * 2) * .18, .69, z + Math.sin(i * 2) * .18, Math.PI)); }
  // giant inflatable duck, because why not
  sk.within(mat(-2.7, 0, -11.9, 0, .45, 0, 1.25), b => { b.add(sph(.8, 20, 14), '#ffd23e', mat(0, .72, 0, 0, 0, 0, 1, .82, 1.15), { pbr: [0, .4, .2, 0] }).add(sph(.5, 18, 12), '#ffd23e', mat(0, 1.65, .45), { pbr: [0, .4, .2, 0] }).add(rbox(.5, .12, .36, .06), '#ff7a2e', mat(0, 1.56, .98)).add(cone(.3, .6, 10), '#ffd23e', mat(0, 1.05, -.95, -1)).add(rbox(.8, .16, .12, .05), '#2a1438', mat(0, 1.78, .88)); for (const s of [-1, 1]) b.add(sph(.4, 12, 8), '#ffc01e', mat(s * .72, .8, -.1, 0, 0, 0, .35, .7, 1.1)); });
  for (const [x, z, s] of [[-.9, -2.95, 1], [1.4, -3.6, .8], [-1.9, -5.6, 1.4], [.8, -6.6, 1.5], [2.1, -8.2, 1.1]]) sk.add(new THREE.CircleGeometry(.55 * s, 20).rotateX(-Math.PI / 2), '#5fb8d8', mat(x, .008, z, 0, x, 0, 1, 1, .6), { pbr: [0, .1, .15, 0], grad: 0 });
  const songkran = sk.mesh(matte); songkran.visible = false; scene.add(songkran);

  const M4 = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler(), S3 = new THREE.Vector3(), P3 = new THREE.Vector3(); let tukT = 4, tukDir = 1;
  return { shrine, smoke, ground, mirror, rain, ripples, songkran, skyU, paintNeon, tuk,
    update(dt, time) {
      for (let i = 0; i < NC; i++) { const c = crowd[i]; if (c.s) { c.x += c.s * dt; if (c.x > 11) c.x = -11; if (c.x < -11) c.x = 11; } const w = c.s ? Math.abs(Math.sin(time * 5 * Math.abs(c.s) + c.p)) * .07 : Math.sin(time * 1.7 + c.p) * .012; E.set(0, c.s ? Math.sign(c.s) * Math.PI / 2 : c.ry + Math.sin(time * .6 + c.p) * .2, c.s ? Math.sin(time * 5 * Math.abs(c.s) + c.p) * .07 : 0); M4.compose(P3.set(c.x, w, c.z), Q.setFromEuler(E), S3.set(c.k, c.k * (1 + w * .25), c.k)); bi.setMatrixAt(i, M4); ti.setMatrixAt(i, M4); }
      bi.instanceMatrix.needsUpdate = ti.instanceMatrix.needsUpdate = true;
      tukT -= dt; if (tukT < 0) { tuk.position.x += tukDir * 5.2 * dt; tuk.position.y = Math.abs(Math.sin(time * 13)) * .03; tuk.rotation.z = Math.sin(time * 9) * .025; if (Math.abs(tuk.position.x) > 22 && Math.sign(tuk.position.x) === tukDir) { tukDir = -tukDir; tuk.rotation.y = tukDir > 0 ? 0 : Math.PI; tukT = 9 + Math.random() * 10; tuk.position.x = -tukDir * 21; } } else if (tukT > 3.9 && tuk.position.x < -25) tuk.position.x = -21;
      tukM.position.copy(tuk.position); tukM.rotation.copy(tuk.rotation);
    } };
}
