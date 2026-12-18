// World, obstacles, people and the two first-person rigs of the ride chapter.
import { createArt, PAL } from './ride-art.js';
const PI = Math.PI;
export const LANE = 4.2, COLS = [-6.3, -2.1, 2.1, 6.3], CHUNK = 48;

export function createRideScene(THREE, role) {
  const A = createArt(THREE), { M, box, cyl, sph, cap, tor, cone, quad, rbox, mat, mesh } = A;
  const scene = new THREE.Scene(); scene.fog = new THREE.Fog('#7a3560', 26, 150);
  scene.add(new THREE.HemisphereLight('#ffd6da', '#4f3566', 2.2));
  const sun = new THREE.DirectionalLight('#ffc79a', 1.8); sun.position.set(-4, 6, 5); scene.add(sun);
  const rim = new THREE.DirectionalLight('#ff5f9a', .8); rim.position.set(5, 3, -6); scene.add(rim);
  const camera = new THREE.PerspectiveCamera(74, 1, .05, 420); camera.rotation.order = 'YXZ';
  const bike = new THREE.Group(); bike.add(camera); scene.add(bike);

  /* ---- sky ---- */
  const sky = mesh(A.keep(new THREE.CylinderGeometry(300, 300, 330, 24, 1, true)), A.keep(new THREE.MeshBasicMaterial({ side: THREE.BackSide, fog: false, depthWrite: false, map: A.tex(1024, 512, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); [[0, '#22103a'], [.3, '#4a1f5e'], [.5, '#a83a72'], [.62, '#ff7a5c'], [.71, '#ffc06b'], [.75, '#7a3560']].forEach(([k, v]) => g.addColorStop(k, v)); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.fillStyle = '#ffe9b8'; for (let i = 0; i < 60; i++) { c.globalAlpha = .3 + (i % 5) * .12; c.fillRect(i * 197 % w, i * 71 % 130, 2, 2); } c.globalAlpha = 1;
    c.fillStyle = 'rgba(255,170,130,.16)'; for (let i = 0; i < 9; i++) { c.beginPath(); c.ellipse(i * 137 % w, 215 + i * 29 % 70, 90, 6, 0, 0, 7); c.fill(); }
    for (let l = 0; l < 2; l++) for (let i = 0; i < 52; i++) { const bw = 14 + i * 7 % 18, bh = (l ? 30 : 60) + (i * 53 % (l ? 50 : 95)), x = i * 20 + l * 9, y = 372 - bh; c.fillStyle = l ? '#3a1a4c' : '#6a2c62'; c.fillRect(x, y, bw, bh + 140); if (i % 6 === 2) c.fillRect(x + bw / 2 - 1, y - 22, 2, 22); c.fillStyle = '#ffcf7a'; for (let k = 0; k < 8; k++) if ((i * 3 + k * 5 + l) % 4 < 2) c.fillRect(x + 3 + k % 2 * 6, y + 6 + k * 7, 3, 3); }
  }, { repeat: true }) })));
  sky.material.map.repeat.x = 4; scene.background = new THREE.Color('#22103a'); sky.renderOrder = -10; sky.frustumCulled = false; scene.add(sky);

  /* ---- road ---- */
  const roadTex = A.tex(512, 512, (c, w) => {
    c.fillStyle = '#4b3b58'; c.fillRect(0, 0, w, w); for (let i = 0; i < 1500; i++) { c.fillStyle = i % 2 ? 'rgba(255,200,220,.07)' : 'rgba(20,8,30,.12)'; c.fillRect(i * 73.7 % w, i * 131.3 % w, 3, 3); }
    c.fillStyle = 'rgba(255,120,120,.08)'; for (const x of [.125, .375, .625, .875]) c.fillRect(x * w - 34, 0, 68, w);
    c.fillStyle = 'rgba(25,12,36,.3)'; c.fillRect(110, 80, 46, 70); c.fillRect(330, 300, 70, 40); c.strokeStyle = 'rgba(20,8,30,.5)'; c.lineWidth = 3; c.beginPath(); c.moveTo(190, 0); c.lineTo(205, 90); c.lineTo(180, 170); c.lineTo(212, 260); c.stroke();
    c.fillStyle = '#ffe9c8'; for (const x of [.25, .5, .75]) for (const y of [20, 276]) c.fillRect(x * w - 3, y, 6, 130); c.fillStyle = '#ffc93e'; c.fillRect(5, 0, 5, w); c.fillRect(w - 10, 0, 5, w);
  }, { repeat: true });
  roadTex.repeat.set(1, 100); const road = mesh(A.quad(16.8, 1680), A.keep(new THREE.MeshLambertMaterial({ map: roadTex }))); road.rotation.x = -PI / 2; road.position.z = -800; scene.add(road);

  /* ---- street chunks ---- */
  const chunks = [];
  function chunk(k) {
    const b = M(), g = M(), a = M(), R = i => Math.abs(Math.sin((i + k * 31) * 12.9898) * 43758.5) % 1, spots = [];
    for (const s of [-1, 1]) {
      b.add(box(3.4, .18, CHUNK), '#9a7c92', { p: [s * 10.1, .09, -CHUNK / 2] });
      for (let i = 0; i < 24; i++) b.add(box(.16, .22, 2), i % 2 ? '#d8343f' : '#f3e6ea', { p: [s * 8.46, .11, -1 - i * 2] });
      for (let i = 0; i < 6; i++) {
        const z = -4 - i * 8, id = i + (s > 0 ? 6 : 0), h = 9 + R(id) * 5, x = s * 11.8, rot = [0, -s * PI / 2, 0], hue = ['#8b4f78', '#5c4d8c', '#95505c', '#416a7c'][(id + k) % 4];
        b.add(box(6, h + 2.8, 7.9), hue, { p: [x + s * 3.05, (h + 2.8) / 2, z] });
        a.add(quad(7.7, h), ['#ffffff', '#ffd9e6', '#d9e0ff', '#ffe9c8'][id % 4], { p: [x, 2.8 + h / 2, z], r: rot, uv: A.faceUV((id + k) % 4) });
        g.add(quad(7, 2.3), ['#ffb95c', '#ff9db4', '#ffe2a0', '#8fe6d2'][(id + k * 2) % 4], { p: [x, 1.35, z], r: rot });
        b.add(box(.5, 1.3, .5), '#4a2a4c', { p: [x - s * .2, .8, z - 2] }).add(box(.4, .9, 2.4), '#70405c', { p: [x - s * .2, .6, z + 1.4] }).add(box(.06, 2.4, .16), '#3a2040', { p: [x - s * .03, 1.35, z] });
        b.add(box(1.7, .1, 7.4), ['#F26B1D', '#FF7FA8', '#0E8F77', '#ffd23e'][(id + k) % 4], { p: [x - s * .75, 2.75, z], r: [0, 0, s * .3] });
        for (let j = 0; j < 4; j++) b.add(box(1.72, .11, .9), PAL.cream, { p: [x - s * .75, 2.753, z - 2.8 + j * 1.85], r: [0, 0, s * .3] });
        const sg = (id * 5 + k * 7 + (s > 0 ? 3 : 0)) % 12, sy = 3.9 + R(id + 9) * 2.2;
        a.add(quad(2.7, .98), '#ffffff', { p: [s * 9.95, sy, z + 2.4], uv: A.signUV(sg) }); b.add(box(2.85, 1.12, .1), '#241030', { p: [s * 9.95, sy, z + 2.33] });
        if (R(id + 4) > .4) a.add(quad(1.9, .7), '#ffffff', { p: [s * 10.3, sy + 1.3, z - .6], uv: A.signUV((sg + 5) % 12) });
      }
      for (let i = 0; i < 3; i++) { // street food carts and eaters
        const z = -9 - i * 16 - R(i + s) * 3, x = s * 9.5, cl = ['#F26B1D', '#FF7FA8', '#2bb39a'][(i + k + (s > 0 ? 1 : 0)) % 3];
        b.add(rbox(1.0, .7, 1.7, .06), cl, { p: [x, .85, z] }).add(box(1.05, .06, 1.8), PAL.cream, { p: [x, 1.22, z] }).add(cone(1.35, .5, 8), cl, { p: [x, 2.65, z] }).add(cyl(.03, .03, 1.6, 5), PAL.chrome, { p: [x, 1.8, z] });
        for (let j = 0; j < 5; j++) b.add(sph(.11, 6), ['#b3502c', '#e8a13c', '#7fb23c'][j % 3], { p: [x - s * .25, 1.32, z - .65 + j * .32] });
        g.add(sph(.1, 8), '#fff3c4', { p: [x, 2.2, z + .3] }).add(sph(.1, 8), '#fff3c4', { p: [x, 2.2, z - .4] }); spots.push([x, z]);
        for (let j = 0; j < 2; j++) { const px = x + s * (.2 + j * .4), pz = z - 1.8 - j * .9; b.add(cap(.22, .45), ['#ffd23e', '#57a7ff', '#ff7fa8', '#9be08a'][(i + j * 2 + k) % 4], { p: [px, 1.0, pz] }).add(sph(.24, 9), PAL.skin, { p: [px, 1.6, pz] }).add(sph(.25, 9), '#24152b', { p: [px, 1.66, pz - .03] }).add(cap(.16, .4), '#31406b', { p: [px, .45, pz] }); }
      }
      if (s < 0) { for (const z of [-2, -26]) { b.add(cyl(.12, .15, 7.6, 7), '#8a7d90', { p: [-8.9, 3.8, z] }).add(box(1.5, .1, .1), '#6b5d74', { p: [-8.9, 7, z] }).add(rbox(.5, .7, .4, .06), '#b7aebd', { p: [-8.7, 5.9, z] }).add(tor(.34, .06), '#1a1022', { p: [-8.8, 5.2, z + .2] }); }
        for (let i = 0; i < 7; i++) b.add(box(.035, .035, CHUNK), '#1a1022', { p: [-9.5 + i * .2, 6.5 + (i * 37 % 10) * .07, -CHUNK / 2], r: [(i % 3 - 1) * .006, 0, (i % 2) * .01] }); }
      else { b.add(box(6.4, .7, CHUNK), '#a393ad', { p: [10.4, 9.2, -CHUNK / 2] }).add(box(.25, .9, CHUNK), '#c4b4c9', { p: [7.3, 9.8, -CHUNK / 2] });
        for (const z of [-14, -38]) b.add(cyl(.62, .75, 8.9, 12), '#a393ad', { p: [9.3, 4.45, z] }).add(box(4.4, .8, 1.1), '#8f8099', { p: [10.2, 8.5, z] }).add(box(1.3, .9, .04), ['#F26B1D', '#0E8F77'][k], { p: [9.2, 2.2, z + .77] });
        for (let i = 0; i < 8; i++) g.add(box(.12, .05, 2.2), i % 2 ? '#9fe8ff' : '#ffd9ec', { p: [7.6, 8.8, -3 - i * 6] }); }
    }
    for (const z of k ? [-20] : [-6, -34]) { for (let i = 0; i <= 18; i++) { const t = i / 18 * 2 - 1; g.add(sph(.1, 6), ['#ffe9b8', '#ff9cbd', '#ffb15c'][i % 3], { p: [t * 8.6, 5.4 + t * t * 1.3, z] }); } }
    return { g: [b.build(), g.build(), a.build()], spots };
  }
  const kinds = [chunk(0), chunk(1)], street = new THREE.Group(); scene.add(street);
  for (let i = 0; i < 4; i++) { const c = new THREE.Group(), k = kinds[i % 2]; k.g.forEach((g, j) => c.add(mesh(g, [mat.vc, mat.glow, mat.atlas][j]))); c.userData.k = k; street.add(c); chunks.push(c); }
  // the train that actually moves
  const tr = M(), tg = M(); for (let i = 0; i < 3; i++) { tr.add(rbox(2.5, 2.2, 15, .3), '#efe6f2', { p: [10.4, 11, -i * 15.4] }).add(box(2.56, .3, 14.6), '#F26B1D', { p: [10.4, 10.3, -i * 15.4] }); for (let j = 0; j < 6; j++) tg.add(box(2.58, .8, 1.5), '#ffeec2', { p: [10.4, 11.3, 6 - j * 2.4 - i * 15.4] }); }
  const train = new THREE.Group(); train.add(mesh(tr.build(), mat.vc), mesh(tg.build(), mat.glow)); street.add(train);

  /* ---- cars (instanced) ---- */
  const carRoot = new THREE.Group(); scene.add(carRoot);
  const MAX = 34, types = Object.keys(A.CARS), car = {}, dummy = new THREE.Object3D(), tint = new THREE.Color();
  const PAINT = { taxi: ['#ff4f95', '#ff7a1c', '#2f9bff', '#ff4f95'], sedan: ['#f2eef5', '#d9d4e2', '#4c4664', '#b3233a', '#f2eef5'], van: ['#f5f0f2', '#cfd6e8', '#f5f0f2'], pickup: ['#3b6ea8', '#d9d4e2', '#54506a'] };
  for (const t of types) {
    const d = A.CARS[t], I = (g, m) => { const x = A.keep(new THREE.InstancedMesh(g, m, MAX)); x.frustumCulled = false; x.count = 0; carRoot.add(x); return x; };
    car[t] = { body: I(d.body().build(), mat.shiny), light: I(d.light().build(), mat.glow), len: d.len, baked: d.baked };
    for (let i = 0; i < MAX; i++) car[t].body.setColorAt(i, tint.set('#fff'));
  }
  const radial = (a, b) => A.tex(64, 64, (c) => { const g = c.createRadialGradient(32, 32, 1, 32, 32, 31); g.addColorStop(0, a); g.addColorStop(.35, b); g.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = g; c.fillRect(0, 0, 64, 64); });
  const add = (map, o = 1) => A.keep(new THREE.MeshBasicMaterial({ map, transparent: true, opacity: o, blending: THREE.AdditiveBlending, depthWrite: false, fog: true }));
  const redT = radial('rgba(255,120,90,1)', 'rgba(255,30,40,.5)'), GL = 110;
  const glowI = A.keep(new THREE.InstancedMesh(quad(1, 1), add(redT, .75), GL * 2)), gndI = A.keep(new THREE.InstancedMesh(quad(1, 1), add(redT, .55), GL));
  for (const x of [glowI, gndI]) { x.frustumCulled = false; x.renderOrder = 3; carRoot.add(x); }
  const hash = n => { const x = Math.sin(n * 91.17) * 47453.5; return x - Math.floor(x); };
  const ORDER = ['taxi', 'sedan', 'taxi2', 'van', 'taxi', 'pickup', 'sedan', 'tuk', 'taxi2', 'song', 'taxi', 'sedan'];
  const PITCH = 5.7;
  // free(x column, s) -> should this slot be empty?
  function updateCars(dist, time, free, hop) {
    for (const t of types) car[t].n = 0; let g = 0, n = 0;
    const i0 = Math.floor((dist - 9) / PITCH), i1 = i0 + 23;
    for (let c = 0; c < 4; c++) for (let i = i0; i < i1; i++) {
      const id = i * 4 + c, h = hash(id + 3), s = i * PITCH + (c % 2) * 2.4 + (h - .5) * .7; if (free(c, s)) continue;
      const C = car[ORDER[Math.floor(hash(id * 1.7) * 12)]]; if (C.n >= MAX) continue;
      const near = Math.max(0, 1 - Math.abs(s - dist - 5) / 14);
      dummy.position.set(COLS[c] + (h - .5) * .24, Math.abs(Math.sin(time * 22 + id)) * .012 + hop * near * Math.abs(Math.sin(time * 18 + id)) * .28, -s); dummy.rotation.set(0, (hash(id + 9) - .5) * .07, Math.sin(time * 18 + id) * hop * near * .06); dummy.scale.setScalar(1); dummy.updateMatrix();
      C.body.setMatrixAt(C.n, dummy.matrix); C.light.setMatrixAt(C.n, dummy.matrix);
      if (!C.baked) { const P = PAINT[ORDER[Math.floor(hash(id * 1.7) * 12)]]; C.body.setColorAt(C.n, tint.set(P[Math.floor(hash(id + 5) * P.length)])); }
      C.n++; if (n >= GL || s < dist - 3) continue;
      const z = -s + C.len / 2 + .1, y = C.len > 4.4 ? .92 : C.len < 4 ? .62 : .74; dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(1.25);
      for (const q of [-.68, .68]) { dummy.position.set(COLS[c] + q * (C.len < 4 ? .75 : 1), y, z); dummy.updateMatrix(); glowI.setMatrixAt(g++, dummy.matrix); }
      dummy.position.set(COLS[c], .03, z + 1.1); dummy.rotation.x = -PI / 2; dummy.scale.set(2.6, 3.4, 1); dummy.updateMatrix(); gndI.setMatrixAt(n++, dummy.matrix);
    }
    for (const t of types) { const C = car[t]; C.body.count = C.light.count = C.n; C.body.visible = C.light.visible = C.n > 0; C.body.instanceMatrix.needsUpdate = C.light.instanceMatrix.needsUpdate = true; if (!C.baked) C.body.instanceColor.needsUpdate = true; }
    glowI.count = g; gndI.count = n; glowI.instanceMatrix.needsUpdate = gndI.instanceMatrix.needsUpdate = true;
  }

  /* ---- smoke, speed lines, sparks ---- */
  const puffT = radial('rgba(255,225,215,.55)', 'rgba(255,200,200,.25)'), SM = 40;
  const smoke = A.keep(new THREE.InstancedMesh(quad(1, 1), A.keep(new THREE.MeshBasicMaterial({ map: puffT, transparent: true, depthWrite: false, opacity: .5 })), SM)); smoke.frustumCulled = false; smoke.renderOrder = 4; scene.add(smoke);
  const LN = 34, lines = A.keep(new THREE.InstancedMesh(box(.018, .018, 1), A.keep(new THREE.MeshBasicMaterial({ color: '#ffe9d8', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false, fog: false })), LN)); lines.frustumCulled = false; lines.renderOrder = 5; scene.add(lines);
  const ls = [...Array(LN)].map((_, i) => ({ a: hash(i) * PI * 2, r: 1.7 + hash(i + 50) * 2.3, z: -hash(i + 99) * 30 }));
  const SP = 46, sparkM = A.keep(new THREE.InstancedMesh(sph(.032, 6), A.keep(new THREE.MeshBasicMaterial({ color: '#fff' })), SP)); sparkM.frustumCulled = false; scene.add(sparkM);
  const sp = [...Array(SP)].map(() => ({ l: 0, p: new THREE.Vector3(), v: new THREE.Vector3(), s: 1 })); let spi = 0; for (let i = 0; i < SP; i++) sparkM.setColorAt(i, tint.set('#fff'));
  function burst(x, y, z, color, n = 10, up = 3, size = 1) { for (let i = 0; i < n; i++) { const o = sp[spi]; sparkM.setColorAt(spi, tint.set(Array.isArray(color) ? color[i % color.length] : color)); spi = (spi + 1) % SP; o.l = .9; o.s = size * (.6 + Math.random()); o.p.set(x, y, z); o.v.set((Math.random() - .5) * 4, Math.random() * up + 1, (Math.random() - .8) * 5); } sparkM.instanceColor.needsUpdate = true; }

  /* ---- obstacles ---- */
  const P = A.person, rnd = a => a[Math.random() * a.length | 0];
  const word = (w, h, t, bg, fg, fs = 90) => A.tex(w, h, c => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = fg; c.lineWidth = 8; c.strokeRect(10, 10, w - 20, h - 20); c.fillStyle = fg; c.textAlign = 'center'; c.textBaseline = 'middle'; const T = [].concat(t); c.font = `700 ${fs}px ${A.FONT}`; T.forEach((x, i) => { let z = fs; c.font = `700 ${z}px ${A.FONT}`; while (c.measureText(x).width > w - 44) c.font = `700 ${z -= 4}px ${A.FONT}`; c.fillText(x, w / 2, h * (i + .5) / T.length + 4); }); });
  const panel = (w, h, t) => { const p = mesh(quad(w, h), A.keep(new THREE.MeshBasicMaterial({ map: t }))); return p; };
  const G = (...o) => { const g = new THREE.Group(); g.add(...o); return g; };
  const MAKE = {
    door() { const p = new THREE.Group(), c = '#ff4f95'; p.add(mesh(M().add(rbox(.08, .62, 1.05, .03), c, { p: [0, .68, .52] }).add(box(.05, .45, .8), PAL.glass, { p: [0, 1.17, .5] }).add(box(.06, .07, .95), c, { p: [0, 1.42, .5] }).add(box(.06, .5, .06), c, { p: [0, 1.17, .95] }).add(rbox(.12, .05, .2, .02), PAL.chrome, { p: [0, .85, .82] }).add(box(.1, .4, .6), '#5a3350', { p: [-.03, .66, .5] }).build(), mat.shiny)); return Object.assign(G(p), { userData: { p } }); },
    mirror() { const g = G(mesh(M().add(cyl(.03, .03, .75, 6), PAL.chrome, { p: [.3, 1.42, 0], r: [0, 0, 1.35] }).add(rbox(.42, .62, .14, .06), PAL.dark, { p: [0, 1.5, 0] }).add(box(.34, .52, .02), '#b9e2ff', { p: [0, 1.5, .08] }).add(box(.06, .5, .025), '#ffffff', { p: [-.06, 1.5, .082], r: [0, 0, -.5] }).add(rbox(.5, .08, .16, .03), '#ffd23e', { p: [0, 1.85, 0] }).add(rbox(.5, .08, .16, .03), '#ffd23e', { p: [0, 1.15, 0] }).build(), mat.shiny)); return g; },
    tuk() { return G(mesh(A.tuk().build(), mat.shiny), mesh(A.CARS.tuk.light().build(), mat.glow)); },
    blocker() { const g = G(mesh(A.tuk().build(), mat.shiny), mesh(M().add(rbox(2.2, .5, .08, .03), '#ffd23e', { p: [0, .5, 1.9] }).add(box(.3, .5, .09), PAL.dark, { p: [-.6, .5, 1.91], r: [0, 0, .5] }).add(box(.3, .5, .09), PAL.dark, { p: [.5, .5, 1.91], r: [0, 0, .5] }).add(sph(.1, 8), '#ff3b3b', { p: [-.9, .86, 1.9] }).add(sph(.1, 8), '#ff3b3b', { p: [.9, .86, 1.9] }).build(), mat.glow)); return g; },
    vendor() { return P({ shirt: '#ff7fa8', pants: '#5b3a78', face: 'grin', hair: '#24152b', extra: b => b.add(cone(.46, .24, 14), '#e2b25c', { p: [0, 1.76, 0] }).add(rbox(.6, .05, .36, .02), '#b97a3c', { p: [0, 1.0, .33] }), armProp: a => { a.add(cyl(.015, .015, .9, 5), '#b97a3c', { p: [0, -.3, .1] }); for (let i = 0; i < 4; i++) a.add(tor(.1, .035), i % 2 ? '#fff7e8' : '#ffd23e', { p: [-.15 + i * .1, -.02 - i * .05, .12] }).add(sph(.05, 6), '#ff4f6f', { p: [-.15 + i * .1, -.16 - i * .05, .12] }); } }); },
    walker() { return P({ shirt: rnd(['#ffd23e', '#9be08a', '#57a7ff']), face: 'cool', extra: b => b.add(rbox(.3, .36, .2, .04), PAL.orange, { p: [-.42, .5, .1] }), armProp: a => a.add(rbox(.1, .18, .02, .01), '#9fe8ff', { p: [0, -.5, .12] }) }); },
    cop() { const p = P({ shirt: '#8a7650', pants: '#6b5a3c', face: 'grump', hair: null, extra: b => { A.helmet(b, '#f4eef0'); b.add(box(.52, .07, .32), '#f4eef0', { p: [0, .78, 0] }).add(sph(.05, 6), '#ffd23e', { p: [.09, 1.28, .27] }).add(rbox(.9, .4, .9, .05), '#d8343f', { p: [0, -.2, 0] }).add(box(.92, .12, .92), '#f4eef0', { p: [0, -.2, 0] }); }, armProp: a => a.add(sph(.12, 8), '#ffffff', { p: [0, -.48, 0] }).add(cyl(.035, .035, .45, 8), '#ff4f4f', { p: [0, -.62, .12], r: [1.2, 0, 0] }) }); p.position.y = .4; return Object.assign(G(p), { userData: { p } }); },
    dog() { const c = '#c98a4b', b = M().add(cap(.2, .5), c, { p: [0, .3, 0], r: [0, 0, 1.57] }).add(sph(.2, 10), c, { p: [.42, .42, .08] }).add(sph(.1, 8), '#f3dcb8', { p: [.5, .36, .24] }).add(sph(.045, 6), '#1d1526', { p: [.53, .4, .33] }).add(cone(.07, .18, 6), '#8a5a2c', { p: [.33, .62, .06], r: [0, 0, .3] }).add(cone(.07, .18, 6), '#8a5a2c', { p: [.53, .6, .02], r: [0, 0, -.3] }).add(tor(.17, .03), '#d8343f', { p: [.29, .37, .05], r: [0, 1.3, 0] });
      for (const x of [.34, .5]) b.add(box(.09, .018, .02), '#1d1526', { p: [x, .46, .27] }); for (const x of [-.25, .2]) for (const z of [-.1, .14]) b.add(cap(.05, .16), c, { p: [x, .1, z] }); const t = mesh(M().add(cap(.045, .3), c, { p: [-.12, .12, 0], r: [0, 0, .8] }).build(), mat.vc); t.position.set(-.4, .38, 0); const g = G(mesh(b.build(), mat.vc), t); g.scale.setScalar(1.25); g.userData = { t }; return g; },
    lizard() { const c = '#5f6b3a', d = '#c9b659', b = M().add(cap(.17, .75), c, { p: [0, .25, 0], r: [0, 0, 1.57], s: [1, 1, 1.15] }).add(cap(.1, .34), c, { p: [.68, .34, 0], r: [0, 0, -1.2] }).add(rbox(.34, .14, .17, .05), c, { p: [.93, .42, 0] }).add(box(.16, .015, .03), '#ff4f7f', { p: [1.16, .39, 0] });
      for (const z of [-.08, .08]) b.add(sph(.035, 6), '#fff2b0', { p: [.95, .5, z] }).add(sph(.018, 5), '#111', { p: [.97, .51, z * 1.25] }); for (let i = 0; i < 7; i++) b.add(box(.05, .02, .3), d, { p: [-.42 + i * .15, .42, 0] }).add(sph(.03, 5), d, { p: [-.38 + i * .15, .34, .18] }); for (const x of [-.32, .38]) for (const z of [-.24, .24]) b.add(cap(.055, .18), c, { p: [x, .14, z], r: [z * 2.6, 0, 0] });
      b.add(tor(.11, .02), '#ff7fa8', { p: [.62, .3, 0], r: [0, 1.4, 0] }); const t = M(); for (let i = 0; i < 7; i++) t.add(sph(.15 - i * .018, 7), i % 2 ? d : c, { p: [-i * .15, 0, Math.sin(i * .7) * .07], s: [1.1, .9, .9] }); const tm = mesh(t.build(), mat.vc); tm.position.set(-.55, .22, 0); const g = G(mesh(b.build(), mat.vc), tm); g.scale.setScalar(1.25); g.userData = { t: tm }; return g; },
    puddle() { return G(mesh(M().add(cyl(.85, .85, .02, 18), '#7fb7ff', { p: [0, .02, 0], s: [1, 1, 1.5] }).add(cyl(.5, .5, .022, 14), '#ffb0c8', { p: [-.1, .022, .1], s: [1, 1, 1.3] }).add(cyl(.18, .18, .024, 10), '#fff3d0', { p: [.25, .023, -.3] }).build(), mat.glow)); },
    pothole() { return G(mesh(M().add(cyl(.55, .6, .02, 9), '#170c20', { p: [0, .02, 0], s: [1, 1, 1.3] }).add(tor(.6, .07, 6.283, 9), '#8b7690', { p: [0, .02, 0], r: [1.5708, 0, 0], s: [1, 1.3, 1] }).add(cyl(.02, .03, .7, 5), '#7a5a3a', { p: [.1, .4, 0] }).add(sph(.2, 7), '#4fb06a', { p: [.1, .85, 0] }).add(sph(.14, 7), '#6fd08a', { p: [-.04, .7, .1] }).add(box(.3, .2, .03), PAL.cream, { p: [.1, .5, .05] }).build(), mat.vc)); }, // someone planted a tree in it
    scooter() { return A.scooter(); },
    stool() { const b = M(); [['#ff4f5f', 0, 0, 0], ['#57a7ff', .34, 0, .25], ['#ff4f5f', .02, .42, 0]].forEach(([c, x, y, z]) => { b.add(rbox(.34, .06, .34, .02), c, { p: [x, y + .45, z] }); for (const a of [-.13, .13]) for (const d of [-.13, .13]) b.add(box(.04, .45, .04), c, { p: [x + a, y + .22, z + d] }); }); return G(mesh(b.build(), mat.vc)); },
    laundry() { const b = M(), cs = ['#ff7fa8', '#57a7ff', '#FFE9B8', '#ffd23e']; b.add(cyl(.012, .012, 3.6, 4), '#f4eef0', { p: [0, 2.15, 0], r: [0, 0, 1.5708] }); const w = M(); w.add(rbox(.62, .3, .04, .02), cs[0], { p: [0, 1.96, 0] }); for (const s of [-1, 1]) w.add(rbox(.27, .36, .04, .02), cs[0], { p: [s * .17, 1.68, 0] }); for (let i = 0; i < 5; i++) w.add(sph(.045, 6), '#ffffff', { p: [-.2 + i * .1, 1.9 - i % 2 * .25, .03] }); w.add(rbox(.5, .5, .04, .02), cs[1], { p: [.68, 1.86, 0] }).add(rbox(.14, .26, .04, .02), cs[1], { p: [.38, 1.98, 0], r: [0, 0, -.4] }); for (const x of [-.2, .2, .5, .85]) w.add(box(.03, .12, .06), PAL.orange, { p: [x, 2.14, 0] }); const c = mesh(w.build(), mat.vc); return Object.assign(G(mesh(b.build(), mat.vc), c), { userData: { c } }); },
    sign() { const g = new THREE.Group(), t = word(512, 160, ['ก้มหัวหน่อย', 'อร่อยมาก ↓'], '#c22b1e', '#FFE9B8', 74); g.add(mesh(M().add(rbox(3.1, 1.0, .12, .04), '#5a1420', { p: [0, 2.16, 0] }).add(cyl(.03, .03, 4, 5), PAL.chrome, { p: [-1.1, 4.5, 0], r: [0, 0, .06] }).add(cyl(.03, .03, 4, 5), PAL.chrome, { p: [1.1, 4.5, 0], r: [0, 0, -.06] }).build(), mat.vc)); const p = panel(2.9, .9, t); p.position.set(0, 2.16, .08); g.add(p); const l = M(); for (let i = 0; i < 12; i++) l.add(sph(.06, 6), i % 2 ? '#ffe9b8' : '#ffb15c', { p: [-1.45 + i * .263, 1.66, .06] }); g.add(mesh(l.build(), mat.glow)); return g; },
    plank() { const g = G(mesh(M().add(rbox(4.3, .2, .34, .03), '#d9a15c', { p: [0, 1.83, 0] }).add(box(4.2, .02, .36), '#b97f3e', { p: [0, 1.88, 0] }).add(box(.5, .3, .03), '#ff4f4f', { p: [.3, 1.66, .15] }).build(), mat.vc)); for (const s of [-1, 1]) { const p = P({ shirt: s < 0 ? '#57a7ff' : '#ffd23e', face: s < 0 ? 'sleepy' : 'grin', hair: null, extra: b => b.add(sph(.3, 14), '#ffd23e', { p: [0, 1.5, 0], s: [1, .75, 1] }).add(cyl(.36, .36, .03, 14), '#ffd23e', { p: [0, 1.5, .04] }) }); p.position.set(s * 2.05, .0, 0); p.scale.setScalar(1.02); p.userData.arm.rotation.z = 3.0; g.add(p); } return g; },
    arrow() { const b = M(); for (let i = 0; i < 4; i++) for (const s of [-1, 1]) b.add(box(1.1, .03, .34), i % 2 ? '#57ffd2' : '#ffe36b', { p: [i * 1.15 - 1.7, .05, s * .34], r: [0, s * .75, 0] }); return G(mesh(b.build(), mat.glow)); },
    pad() { const b = M(); for (const [w, d, x, z] of [[2.3, .18, 0, 7], [2.3, .18, 0, -7], [.18, 14, -1.1, 0], [.18, 14, 1.1, 0]]) b.add(box(w, .04, d), '#57ffd2', { p: [x, .05, z] }); for (let i = 0; i < 5; i++) b.add(box(2, .03, .5), '#ff9cbd', { p: [0, .04, -5 + i * 2.5] }); const pole = M(); for (const x of [-1.15, 1.15]) for (const z of [-7, 7]) pole.add(cyl(.03, .03, 2.4, 6), '#ffe36b', { p: [x, 1.2, z] }).add(sph(.13, 8), '#ff7fa8', { p: [x, 2.45, z] }); return G(mesh(b.build(), mat.glow), mesh(pole.build(), mat.glow)); },
    arch() { const b = M(), g = M(); for (const s of [-1, 1]) { b.add(rbox(.8, 6.4, .8, .1), PAL.orange, { p: [s * 7.4, 3.2, 0] }); for (let i = 0; i < 9; i++) g.add(sph(.13, 8), i % 2 ? '#FFE9B8' : '#ff9cbd', { p: [s * 6.9, .8 + i * .65, .45] }); } b.add(rbox(16, 2.3, .6, .12), PAL.night, { p: [0, 6.4, 0] }).add(cone(.5, 1.2, 4), '#ffd23e', { p: [-7.4, 7.4, 0] }).add(cone(.5, 1.2, 4), '#ffd23e', { p: [7.4, 7.4, 0] }); for (let i = 0; i < 34; i++) g.add(sph(.13, 7), ['#FFE9B8', '#ff9cbd', '#ffb15c'][i % 3], { p: [-7.6 + i * .46, i % 2 ? 7.45 : 5.35, .4] }); const p = panel(12, 1.7, word(1024, 148, 'ตลาดนัด ๕๕๕ 夜市', '#2A1438', '#ffb15c', 104)); p.position.set(0, 6.4, .34); return G(mesh(b.build(), mat.vc), mesh(g.build(), mat.glow), p); },
  };
  /* delivery stops, at the left kerb, facing the road (+x) */
  const wall = (c, t) => M().add(box(.3, 4.6, 13), c, { p: [-9.1, 2.3, 0] }).add(box(.5, .25, 13), t, { p: [-9.05, 4.6, 0] }).add(box(2.6, .16, 13), '#a98aa0', { p: [-7.9, .08, 0] });
  const side = (p, x, z) => { p.position.set(x, .14, z); p.rotation.y = PI / 2 - .12; return p; };
  const STOPS = {
    gate() {
      const b = wall('#e8c9a0', '#b3502c'), g = M(); for (const z of [-1.5, 1.5]) { b.add(box(.12, 2.9, 2.5), '#2477d8', { p: [-8.9, 1.5, z] }).add(box(.14, 2.6, .08), '#8cc4ff', { p: [-8.86, 1.5, z] }); for (let i = 0; i < 5; i++) b.add(box(.15, .07, 2.4), '#1858a8', { p: [-8.85, .5 + i * .52, z] }); g.add(sph(.15, 8), '#fff0c0', { p: [-8.7, 3.4, z] }); }
      const dino = P({ shirt: '#4fc46a', pants: '#4fc46a', face: 'smile', hair: null, extra: x => { x.add(sph(.31, 14), '#4fc46a', { p: [0, 1.5, -.06], s: [1.05, .98, 1] }).add(sph(.3, 12), '#c9f2a0', { p: [0, .92, .1], s: [.7, .8, .6] }); for (let i = 0; i < 5; i++) x.add(cone(.07, .18, 5), '#ffd23e', { p: [0, 1.84 - i * .1, -.06 - i * .075], r: [-.4 - i * .3, 0, 0] }); for (const s of [-1, 1]) x.add(sph(.08, 8), '#fff', { p: [s * .14, 1.8, .06] }).add(sph(.04, 6), '#111', { p: [s * .14, 1.82, .13] }); } });
      const chef = P({ shirt: '#f4eef0', face: 'grump', extra: x => x.add(cyl(.22, .2, .26, 12), '#ffffff', { p: [0, 1.8, 0] }).add(sph(.28, 12), '#ffffff', { p: [0, 1.98, 0], s: [1, .65, 1] }) });
      const work = P({ shirt: '#ff8a2c', face: 'cool', hair: null, extra: x => x.add(sph(.3, 14), '#ffd23e', { p: [0, 1.52, 0], s: [1, .75, 1] }).add(cyl(.37, .37, .03, 14), '#ffd23e', { p: [0, 1.52, .04] }) });
      const g0 = G(mesh(b.build(), mat.vc), mesh(g.build(), mat.glow)); const ps = [dino, chef, work].sort(() => Math.random() - .5); ps.forEach((p, i) => g0.add(side(p, -7.45, (1 - i) * .82))); g0.userData = { people: ps, right: ps.indexOf(dino), star: dino }; return g0;
    },
    car() {
      const c = A.CARS.sedan; const body = mesh(c.body().build(), mat.shiny), l = mesh(c.light().build(), mat.glow); body.position.set(-6.75, 0, -.1); l.position.copy(body.position);
      const p = P({ shirt: '#ff7fa8', face: 'grin', hair: '#4a2a1c' }); p.position.set(-6.75, .25, .2); p.rotation.y = PI / 2 - .2; p.userData.arm.rotation.z = 2.5; const r = mesh(M().add(box(1.0, .03, .5), PAL.dark, { p: [-6.75, 1.5, .62] }).build(), mat.vc);
      return Object.assign(G(body, l, p, r), { userData: { star: p, people: [p] } });
    },
    baby() {
      const b = wall('#ffc2d2', '#7a3b6a').add(box(.14, 2.5, 1.5), '#7a3b6a', { p: [-8.9, 1.3, 0] }).add(box(.1, 1.1, 1.6), '#57a7c8', { p: [-8.92, 2.4, 2.6] }).add(box(.1, 1.1, 1.6), '#57a7c8', { p: [-8.92, 2.4, -2.6] }); for (const z of [-2.2, 2.2]) b.add(cyl(.28, .2, .5, 9), '#b3502c', { p: [-8.2, .4, z] }).add(sph(.42, 8), '#3fa860', { p: [-8.2, 1, z] });
      const p = P({ shirt: '#9be0d0', face: 'sleepy', extra: x => x.add(sph(.19, 10), '#ffffff', { p: [.02, .95, .2], s: [1.3, 1, .9] }).add(sph(.13, 10), '#f0c096', { p: [.12, 1.07, .28] }).add(tor(.2, .05), '#ff7fa8', { p: [0, 1.0, .12], r: [.3, 0, .6] }), }); side(p, -7.5, 0); p.userData.arm.rotation.set(-2.3, 0, -.75);
      const s = panel(1.7, .62, word(400, 150, 'ชู่ววว...', '#FFE9B8', '#7a3b6a', 90)); s.position.set(-8.78, 2.95, 0); s.rotation.y = PI / 2; return Object.assign(G(mesh(b.build(), mat.vc), s, p), { userData: { star: p, people: [p] } });
    },
    guard() {
      const b = wall('#b8d4d8', '#0E8F77').add(rbox(1.3, 2.7, 1.5, .06), '#f4eef0', { p: [-8.3, 1.4, 1.5] }).add(box(1.0, .9, 1.2), PAL.glass, { p: [-8.05, 1.8, 1.5] }).add(rbox(1.6, .14, 1.8, .05), PAL.orange, { p: [-8.3, 2.8, 1.5] }).add(cyl(.09, .09, 1, 8), '#ffd23e', { p: [-7.5, .6, -1.5] }); for (let i = 0; i < 6; i++) b.add(box(.09, .09, .4), i % 2 ? '#d8343f' : '#ffffff', { p: [-7.5, 1.05 + i * .24, -1.6 - i * .3], r: [.7, 0, 0] });
      const p = P({ shirt: '#f2f0fa', pants: '#23284a', face: 'grump', extra: x => x.add(cyl(.3, .27, .14, 14), '#23284a', { p: [0, 1.7, 0] }).add(box(.4, .03, .18), '#111522', { p: [0, 1.64, .26] }).add(sph(.05, 6), '#ffd23e', { p: [0, 1.71, .28] }).add(box(.1, .06, .02), '#ffd23e', { p: [.14, 1.05, .16] }), armProp: a => a.add(rbox(.3, .4, .03, .02), '#b97a3c', { p: [0, -.46, .14] }).add(box(.25, .33, .02), '#ffffff', { p: [0, -.46, .16] }) }); side(p, -7.4, 0); p.userData.arm.rotation.x = -1.1;
      const s = panel(2.2, .6, word(512, 140, 'คอนโดสุขใจ', '#0E8F77', '#FFE9B8', 92)); s.position.set(-8.85, 3.4, -1); s.rotation.y = PI / 2; return Object.assign(G(mesh(b.build(), mat.vc), s, p), { userData: { star: p, people: [p] } });
    },
  };
  const pool = {};
  function take(kind) { const o = pool[kind]?.pop() || MAKE[kind](); o.visible = true; o.rotation.set(0, 0, 0); o.userData.setFace && (o.userData.arm.rotation.set(0, 0, 0)); scene.add(o); return o; }
  function give(kind, o) { scene.remove(o); (pool[kind] ||= []).push(o); }

  /* ---- shortcut zones (repeat every 16 m) ---- */
  const zones = {};
  function makeZone(k) {
    const b = M(), g = M(), a = M();
    if (k === 'soi') {
      b.add(box(4, .04, 16), '#6b5568', { p: [0, .02, -8] });
      for (const s of [-1, 1]) {
        b.add(box(.4, 6.5, 16), s < 0 ? '#b0687c' : '#6f8a96', { p: [s * 2.1, 3.25, -8] }).add(box(.1, 1.1, 16), s < 0 ? '#7d3f5c' : '#4b6470', { p: [s * 1.88, .55, -8] });
        for (let i = 0; i < 3; i++) { const z = -2.5 - i * 5.3; b.add(box(.1, 2.1, 1.1), ['#2477d8', '#0E8F77', '#b3502c'][i], { p: [s * 1.87, 1.08, z] }); g.add(box(.08, .9, 1.0), i % 2 ? '#ffcf7a' : '#ffe9b8', { p: [s * 1.88, 2.1, z - 2.2] }); for (let j = 0; j < 4; j++) b.add(box(.1, .95, .04), '#33203c', { p: [s * 1.83, 2.1, z - 2.6 + j * .27] }); b.add(rbox(.3, .5, .8, .05), '#e0d8e4', { p: [s * 1.75, 3.5, z - 1] }).add(cyl(.2, .14, .32, 8), '#b3502c', { p: [s * 1.65, .2, z + 1.1] }).add(sph(.28, 7), '#4fb06a', { p: [s * 1.65, .55, z + 1.1] }); }
        b.add(cyl(.05, .05, 16, 6), '#d8c8d4', { p: [s * 1.82, 4.6, -8], r: [1.5708, 0, 0] });
      }
      for (let i = 0; i < 8; i++) g.add(sph(.07, 6), '#fff0c0', { p: [Math.sin(i * 1.7) * 1.4, 3.4, -1 - i * 2] });
      a.add(quad(1.6, .6), '#ffffff', { p: [-1.0, 3.0, -6], uv: A.signUV(5) }).add(quad(1.6, .6), '#ffffff', { p: [1.0, 3.5, -13], uv: A.signUV(9) });
    } else {
      b.add(box(5, .04, 16), '#b394a4', { p: [0, .02, -8] }); for (let i = 0; i < 8; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) b.add(box(1.1, .045, 1.9), '#c9a8ae', { p: [-1.2 + j * 1.2, .022, -1 - i * 2] });
      for (let i = 0; i < 2; i++) { const z = -4 - i * 8; a.add(quad(7.8, 9), '#ffffff', { p: [-2.6, 7.2, z], r: [0, PI / 2, 0], uv: A.faceUV(i + 1) }); g.add(quad(7.2, 2.6), i ? '#ffb95c' : '#ff9db4', { p: [-2.55, 1.35, z], r: [0, PI / 2, 0] }); b.add(box(1.3, .08, 7.6), i ? '#0E8F77' : '#F26B1D', { p: [-2, 2.75, z], r: [0, 0, -.25] }); a.add(quad(1.9, .7), '#fff', { p: [-1.75, 3.6, z + 3], uv: A.signUV(i * 4) });
        for (let j = 0; j < 4; j++) b.add(rbox(.5, .4, .7, .04), ['#ffd23e', '#ff7fa8', '#57a7ff', '#9be08a'][j], { p: [-2.2, .25 + j % 2 * .4, z - 2.4 + j * 1.3] }).add(sph(.14, 6), ['#ff8a2c', '#7fc24a'][j % 2], { p: [-2.1, .55 + j % 2 * .4, z - 2.4 + j * 1.3] });
        b.add(rbox(.7, .9, 1.6, .05), i ? PAL.pink : PAL.orange, { p: [2.1, .5, z] }).add(cone(1.1, .45, 8), i ? PAL.pink : PAL.orange, { p: [2.2, 2.7, z] }).add(cyl(.03, .03, 2, 5), PAL.chrome, { p: [2.2, 1.7, z] }); g.add(sph(.1, 8), '#fff3c4', { p: [2.1, 2.25, z] }); }
    }
    const G3 = [b.build(), g.build(), a.build()], root = new THREE.Group();
    for (let i = 0; i < 6; i++) { const c = new THREE.Group(); G3.forEach((x, j) => c.add(mesh(x, [mat.vc, mat.glow, mat.atlas][j]))); c.position.z = -i * 16; root.add(c); } scene.add(root); return root;
  }
  function setZone(k, s) { // k: null | 'soi' | 'path'
    for (const z in zones) zones[z].visible = false;
    if (k) { const z = zones[k] ||= makeZone(k); z.visible = true; z.userData.s = s; }
    street.visible = !k; carRoot.visible = k !== 'soi'; carRoot.position.x = road.position.x = k === 'path' ? 10.6 : 0;
  }

  /* ---- first-person rigs ---- */
  const rig = new THREE.Group(); bike.add(rig); const R = {};
  const barParts = (b, c, w, Z = 0) => { b.add(cyl(.018, .018, w * 2, 8), PAL.chrome, { p: [0, 1.1, -.46 + Z], r: [0, 0, 1.5708] }); for (const s of [-1, 1]) b.add(cyl(.027, .027, .15, 10), PAL.dark, { p: [s * w, 1.1, -.44 + Z], r: [0, s * .2, 1.5708] }).add(cyl(.008, .008, .17, 5), PAL.chrome, { p: [s * (w - .02), 1.13, -.52 + Z], r: [0, s * .3, 1.5708] }).add(cyl(.009, .009, .3, 5), PAL.chrome, { p: [s * (w - .03), 1.24, -.5 + Z], r: [0, 0, -s * .25] }).add(sph(.098, 14), c, { p: [s * (w + .015), 1.42, -.5 + Z], s: [1, .74, .3] }); };
  const hand = (b, s, x, y, z, sleeve, dz = .42) => { b.add(sph(.058, 10), '#e0a878', { p: [x, y + .012, z], s: [1.15, .85, 1] }); for (let i = 0; i < 4; i++) b.add(cap(.017, .045), '#e0a878', { p: [x - .036 + i * .025, y + .012, z - .052], r: [.5, 0, 0] }); const dx = s * .14, dy = -.2, l = Math.hypot(dx, dy, dz); e1.set(dx, dy, dz).normalize(); q1.setFromUnitVectors(up, e1); eu.setFromQuaternion(q1); b.add(cap(.05, l), sleeve, { p: [x + dx * .62, y + dy * .62, z + dz * .62], r: [eu.x, eu.y, eu.z] }); };
  const e1 = new THREE.Vector3(), q1 = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), eu = new THREE.Euler();
  const mirrorTex = A.tex(256, 192, c => { // the cat came along
    const g = c.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, '#a83a72'); g.addColorStop(.6, '#ff9a5c'); g.addColorStop(1, '#4b3b58'); c.fillStyle = g; c.fillRect(0, 0, 256, 192); c.fillStyle = '#ffe9b8'; for (let i = 0; i < 7; i++) { c.beginPath(); c.arc(20 + i * 37, 118 + i % 2 * 12, 8, 0, 7); c.fill(); }
    c.fillStyle = '#F26B1D'; c.fillRect(56, 140, 144, 60); c.fillStyle = '#FFE9B8'; c.fillRect(56, 140, 144, 9); c.fillStyle = '#f39a3d'; c.beginPath(); c.ellipse(128, 122, 42, 34, 0, 0, 7); c.fill(); c.beginPath(); c.arc(128, 78, 34, 0, 7); c.fill(); for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128 + s * 32, 70); c.lineTo(128 + s * 30, 30); c.lineTo(128 + s * 8, 50); c.fill(); }
    c.strokeStyle = '#2b1424'; c.lineWidth = 4; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(128 + s * 6, 76); c.lineTo(128 + s * 22, 73); c.stroke(); c.beginPath(); c.moveTo(128 + s * 14, 90); c.lineTo(128 + s * 44, 86); c.stroke(); } c.beginPath(); c.arc(124, 90, 5, 0, 3); c.moveTo(137, 90); c.arc(132, 90, 5, 0, 3); c.stroke(); c.fillStyle = '#d8343f'; c.beginPath(); c.ellipse(128, 50, 30, 12, 0, 3.14, 6.28); c.fill();
  });
  const broTex = A.tex(256, 192, c => { // Moto brother, grinning at you instead of the road
    const g = c.createLinearGradient(0, 0, 0, 192); g.addColorStop(0, '#5c2f74'); g.addColorStop(1, '#ff8f6b'); c.fillStyle = g; c.fillRect(0, 0, 256, 192); c.fillStyle = '#F26B1D'; c.fillRect(50, 160, 156, 40);
    c.fillStyle = '#ffcf3a'; c.beginPath(); c.arc(128, 88, 64, 0, 7); c.fill(); c.fillStyle = '#c58356'; c.beginPath(); c.ellipse(128, 110, 47, 50, 0, 0, 7); c.fill(); c.fillStyle = '#2b1424'; c.fillRect(80, 84, 42, 26); c.fillRect(134, 84, 42, 26); c.fillRect(118, 88, 20, 6); c.fillStyle = '#ff7fa8'; c.fillRect(88, 90, 14, 5); c.fillRect(142, 90, 14, 5);
    c.fillStyle = '#fff'; c.beginPath(); c.arc(128, 122, 25, 0, 3.15); c.fill(); c.strokeStyle = '#2b1424'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.moveTo(103, 122); c.lineTo(153, 122); c.stroke();
  });
  const mGeo = A.keep(new THREE.CircleGeometry(.088, 20));
  const mirrorPair = (w, Z = 0) => { const m = A.keep(new THREE.MeshBasicMaterial({ map: role === 'driver' ? mirrorTex : broTex })); for (const s of [-1, 1]) { const p = mesh(mGeo, m); p.scale.set(1, .74, 1); p.position.set(s * (w + .015), 1.42, -.468 + Z); rig.add(p); } };
  if (role === 'driver') {
    const b = M(), w = .31; barParts(b, PAL.dark, w);
    b.add(rbox(.36, .4, .22, .07), PAL.pink, { p: [0, .97, -.62], r: [-.25, 0, 0] }).add(rbox(.3, .16, .2, .06), PAL.orange, { p: [.02, 1.075, -.55], r: [-.5, 0, 0] }).add(box(.2, .035, .012), '#cfc6d8', { p: [-.06, 1.0, -.488], r: [-.25, 0, .6] }).add(box(.2, .035, .012), '#cfc6d8', { p: [-.06, 1.0, -.486], r: [-.25, 0, -.6] }).add(box(.1, .06, .012), PAL.cream, { p: [.1, .92, -.463], r: [-.25, 0, -.1] }).add(rbox(.5, .16, .5, .06), PAL.pink, { p: [0, .62, -.42] }).add(tor(.035, .01, 4.2), PAL.chrome, { p: [0, 1.02, -.44] });
    hand(b, -1, -w, 1.115, -.435, PAL.orange); hand(b, 1, w, 1.115, -.435, PAL.orange); rig.add(mesh(b.build(), mat.shiny)); mirrorPair(w);
    const dial = mesh(A.keep(new THREE.CircleGeometry(.055, 24)), A.keep(new THREE.MeshBasicMaterial({ map: A.tex(128, 128, c => { c.fillStyle = '#FFE9B8'; c.fillRect(0, 0, 128, 128); c.strokeStyle = '#2A1438'; c.lineWidth = 5; for (let i = 0; i < 9; i++) { const a = 2.4 + i * .58; c.beginPath(); c.moveTo(64 + Math.cos(a) * 44, 64 + Math.sin(a) * 44); c.lineTo(64 + Math.cos(a) * 54, 64 + Math.sin(a) * 54); c.stroke(); } c.fillStyle = '#c22b1e'; c.font = `700 17px ${A.FONT}`; c.textAlign = 'center'; c.fillText('เร็วมั้ง', 64, 100); }) }))); dial.position.set(.1, 1.185, -.45); dial.rotation.x = -.5; rig.add(dial);
    R.needle = mesh(box(.006, .045, .003), A.keep(new THREE.MeshBasicMaterial({ color: '#c22b1e' }))); R.needle.geometry = A.keep(R.needle.geometry.clone().translate(0, .018, 0)); R.needle.position.set(.1, 1.186, -.445); R.needle.rotation.x = -.5; rig.add(R.needle);
    R.phoneTex = A.tex(256, 440, () => { }); const ph = new THREE.Group(); ph.add(mesh(M().add(rbox(.145, .25, .016, .007), PAL.dark).add(box(.17, .03, .02), PAL.orange, { p: [0, -.06, -.004] }).add(cyl(.01, .01, .14, 5), PAL.chrome, { p: [0, -.16, -.02] }).build(), mat.vc)); const sc = mesh(quad(.13, .224), A.keep(new THREE.MeshBasicMaterial({ map: R.phoneTex }))); sc.position.z = .012; ph.add(sc); ph.position.set(-.1, 1.205, -.43); ph.rotation.set(-.62, .08, 0); ph.scale.setScalar(.95); rig.add(ph);
    R.bags = [-.15, .0, .15].map((x, i) => { const c = ['#f2832d', '#ff9ab8', '#6fc48a'][i], d = ['#ffb46b', '#ffd0dd', '#b5e8c0'][i], g = M().add(sph(.066, 12), c, { p: [0, -.2, 0], s: [1, 1.25, .75] }).add(cone(.055, .1, 10), '#f6ead8', { p: [0, -.095, 0] }).add(tor(.018, .008), '#e0403a', { p: [0, -.06, 0], r: [1.57, 0, 0] }).add(cone(.04, .05, 8), '#f6ead8', { p: [0, -.035, 0], r: [PI, 0, 0] }).add(cyl(.007, .007, .17, 6), '#57d0ff', { p: [.022, -.01, 0], r: [0, 0, -.25] }); for (let k = 0; k < 5; k++) g.add(rbox(.026, .026, .026, .004), d, { p: [-.035 + k * .018, -.165 - k % 2 * .03, .043], r: [k, k, 0] }); for (let k = 0; k < 6; k++) g.add(sph(.01, 6), '#2b1424', { p: [-.03 + k * .012, -.255 + k % 2 * .012, .036] }); const m = mesh(g.build(), mat.shiny); m.position.set(x, 1.06, -.38); rig.add(m); return m; });
  } else {
    const bro = new THREE.Group(), b = M(); barParts(b, PAL.dark, .42, -.5); // Moto brother from behind
    b.add(rbox(.52, .6, .3, .08), PAL.orange, { p: [0, .98, -.62] }).add(sph(.11, 12), PAL.orange, { p: [-.22, 1.17, -.62] }).add(sph(.11, 12), PAL.orange, { p: [.22, 1.17, -.62] });
    b.add(cyl(.075, .09, .12, 10), '#b8764c', { p: [0, 1.29, -.62] }).add(cap(.06, .27), '#3f6ea8', { p: [-.33, 1.1, -.62], r: [0, 0, -.5] }).add(cap(.048, .22), '#b8764c', { p: [-.42, 1.05, -.8], r: [1.5, 0, 0] }).add(sph(.055, 8), '#b8764c', { p: [-.42, 1.11, -.95] });
    b.add(rbox(.5, .24, .62, .09), PAL.jade, { p: [0, .62, -.5] }).add(rbox(.34, .12, .5, .05), PAL.dark, { p: [0, .76, -.3] }).add(rbox(.26, .4, .55, .05), PAL.pink, { p: [-.48, .72, -.72], r: [0, 0, .12] }).add(box(.27, .03, .56), '#c9577c', { p: [-.48, .72, -.72], r: [0, 0, .12] }).add(tor(.07, .012, PI), PAL.chrome, { p: [-.51, .93, -.72] }).add(box(.1, .13, .01), PAL.cream, { p: [-.46, .8, -.43] });
    hand(b, -1, -.24, 1.08, -.45, '#8fd0c4', .5); hand(b, 1, .24, 1.08, -.45, '#8fd0c4', .5); bro.add(mesh(b.build(), mat.shiny)); mirrorPair(.42, -.5);
    const back = panel(.38, .42, A.tex(380, 420, c => { c.fillStyle = PAL.orange; c.fillRect(0, 0, 380, 420); c.fillStyle = '#fff6c9'; c.fillRect(0, 338, 380, 30); c.fillRect(0, 22, 380, 12); c.fillStyle = '#ffd23e'; c.fillRect(0, 368, 380, 8); c.translate(25, 22); c.textAlign = 'center'; c.fillStyle = '#fff6c9'; c.font = `700 118px ${A.FONT}`; c.fillText('๕๕', 165, 128); c.font = `700 46px ${A.FONT}`; c.fillText('วินปาดไว', 165, 196); c.font = `500 27px ${A.FONT}`; c.fillText('ถึงไว ถ้าถึง', 165, 238); })); back.position.set(0, 1.0, -.466); bro.add(back);
    const h = M().add(sph(.165, 18), '#ffcf3a', { p: [0, 0, 0], s: [1, .98, 1.1] }).add(box(.05, .015, .34), PAL.red, { p: [0, .157, .0] }).add(tor(.163, .014), PAL.dark, { p: [0, -.06, 0], r: [1.57, 0, 0], s: [1, 1.1, 1] }).add(rbox(.27, .12, .06, .03), PAL.glass, { p: [0, .02, -.16] }).add(sph(.05, 8), '#b8764c', { p: [0, -.13, .07] });
    for (const s of [-1, 1]) h.add(cyl(.05, .05, .03, 12), PAL.dark, { p: [s * .163, -.03, -.02], r: [0, 0, 1.57] }); R.head = new THREE.Group(); R.head.add(mesh(h.build(), mat.shiny)); const st = panel(.15, .075, A.tex(256, 128, c => { c.fillStyle = '#ffcf3a'; c.fillRect(0, 0, 256, 128); c.fillStyle = '#c22b1e'; c.textAlign = 'center'; c.font = `700 50px ${A.FONT}`; c.fillText('ใจเย็น', 128, 58); c.font = `700 34px ${A.FONT}`; c.fillText('冷靜啦', 128, 108); })); st.position.set(0, .025, .182); st.rotation.x = -.05; R.head.add(st); R.head.position.set(0, 1.45, -.62); bro.add(R.head);
    const arm = p => { const a = M().add(cap(.06, .22), '#3f6ea8', { p: [0, -.13, 0] }).add(cap(.048, .18), '#b8764c', { p: [0, -.3, -.08], r: [.9, 0, 0] }).add(sph(.055, 8), '#b8764c', { p: [0, -.36, -.2] }); p?.(a); const m = mesh(a.build(), mat.shiny); m.position.set(.29, 1.2, -.62); m.visible = false; bro.add(m); return m; };
    R.arms = { bar: arm(), skewer: arm(a => { a.add(cyl(.008, .008, .34, 5), '#e8c48a', { p: [0, -.4, -.3], r: [1.4, 0, 0] }); for (let i = 0; i < 4; i++) a.add(sph(.036, 7), i % 2 ? '#9a4a22' : '#c2703a', { p: [0, -.41 + i * .006, -.28 - i * .055] }); }), phone: arm(a => a.add(rbox(.09, .18, .02, .008), '#9fe8ff', { p: [0, -.42, -.26], r: [.6, 0, 0] })), tea: arm(a => a.add(sph(.065, 10), '#f2832d', { p: [0, -.48, -.2], s: [1, 1.25, .8] }).add(cone(.05, .1, 8), '#f6ead8', { p: [0, -.38, -.2] }).add(cyl(.007, .007, .2, 5), '#57d0ff', { p: [.02, -.3, -.2] })) };
    R.arms.bar.visible = true; R.arms.bar.rotation.set(1.0, 0, .35); R.bro = bro; rig.add(bro); R.pose = 'bar';
  }

  function update(dt, time, dist, speed, st) {
    sky.position.set(bike.position.x * .3, 78, bike.position.z); road.position.z = -Math.floor(dist / 16.8) * 16.8 - 800; const k0 = Math.floor((dist - 6) / CHUNK);
    for (let i = 0; i < 4; i++) { const c = chunks[i], k = k0 + ((i - k0) % 4 + 4) % 4; c.position.z = -k * CHUNK; }
    for (const z in zones) if (zones[z].visible) { const b = Math.max(0, Math.floor((dist - zones[z].userData.s - 4) / 16)); zones[z].position.z = -(zones[z].userData.s + b * 16); }
    train.position.z = -dist + 60 - (time * 26 % 420);
    let n = 0; if (!st.zone) for (const c of chunks) for (const [x, z] of c.userData.k.spots) for (let j = 0; j < 2 && n < SM; j++) { const t = (time * .35 + j * .5 + x) % 1; dummy.position.set(x + Math.sin(time + j * 3 + z) * .3, 1.4 + t * 2.6, z + c.position.z); dummy.rotation.set(0, 0, time * .3 + j); dummy.scale.setScalar(.7 + t * 2.2); dummy.updateMatrix(); smoke.setMatrixAt(n++, dummy.matrix); } smoke.count = n; smoke.instanceMatrix.needsUpdate = true;
    const lo = Math.max(0, Math.min(1, (speed - 9) / 7)); lines.material.opacity += ((st.calm ? .15 : .5) * lo - lines.material.opacity) * Math.min(1, dt * 5); lines.visible = lines.material.opacity > .02;
    if (lines.visible) { ls.forEach((l, i) => { l.z += speed * dt * 2.6; if (l.z > 1) l.z -= 30; dummy.position.set(bike.position.x + Math.cos(l.a) * l.r, 1.6 + Math.sin(l.a) * l.r * .9, bike.position.z + l.z - 1.5); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1 + speed * .13); dummy.updateMatrix(); lines.setMatrixAt(i, dummy.matrix); }); lines.instanceMatrix.needsUpdate = true; }
    let any = false; sp.forEach((o, i) => { if (o.l > 0) { any = true; o.l -= dt; o.v.y -= 9 * dt; o.p.addScaledVector(o.v, dt); } dummy.position.copy(o.p); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(Math.max(0, o.l) * o.s + .0001); dummy.updateMatrix(); sparkM.setMatrixAt(i, dummy.matrix); }); sparkM.visible = any; sparkM.instanceMatrix.needsUpdate = true;
  }
  function dispose() { scene.traverse(o => o.isInstancedMesh && o.dispose()); A.dispose(); scene.clear(); }
  return { sun, scene, camera, bike, rig, R, take, give, STOPS, MAKE, setZone, updateCars, update, burst, dispose, A, street, carRoot };
}
