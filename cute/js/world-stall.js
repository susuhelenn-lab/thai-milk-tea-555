// The tea stall itself: counters, awning, signs, all interactive stations, back area.
import { THREE, PAL, Batch, mat, rbox, cyl, sph, dome, cap, tor, cone, quad, lathe, tube, halfDisc, sag, uber, rr, text, rng } from './world-kit.js';

const STEEL = { pbr: [0.7, 0.24, 0.07, 0] }, GLOSS = { pbr: [0, 0.22, 0, 0] }, SATIN = { pbr: [0, 0.45, 0, 0] };
const lit = (e, electric = 1) => ({ pbr: [0, 0.6, e, electric], grad: 0 });

// ---------- painted icons for labels ----------
const ICON = {
  cup(c) { c.fillStyle = '#fff'; poly(c, [[-30, -34], [30, -34], [21, 40], [-21, 40]]); c.fillStyle = PAL.tea; poly(c, [[-27, -12], [27, -12], [20, 36], [-20, 36]]); line(c, 10, -60, 2, 20, '#e0322f', 8); },
  tea(c) { leafy(c, '#c9501a', '#F26B1D'); }, green(c) { leafy(c, '#2f8f3c', '#7fcf5a'); },
  coffee(c) { c.rotate(.5); c.fillStyle = '#5a2c17'; ell(c, 0, 0, 30, 42); c.strokeStyle = '#d7a26a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, -38); c.quadraticCurveTo(18, -8, 0, 4); c.quadraticCurveTo(-16, 18, 0, 38); c.stroke(); },
  sala(c) { c.fillStyle = '#e8214b'; poly(c, [[-12, -50], [12, -50], [12, -28], [26, -8], [26, 44], [-26, 44], [-26, -8], [-12, -28]]); c.fillStyle = '#ffe9b8'; c.fillRect(-26, 4, 52, 24); c.fillStyle = '#fff'; c.fillRect(-14, -58, 28, 12); },
  milk(c) { c.fillStyle = '#fff'; poly(c, [[-26, -22], [0, -50], [26, -22], [26, 44], [-26, 44]]); c.fillStyle = '#2a1438'; ell(c, -10, 0, 12, 9); ell(c, 12, 22, 12, 10); c.fillStyle = '#ff7fa8'; ell(c, -8, 30, 8, 6); },
  lime(c) { c.fillStyle = '#4aa82f'; ell(c, 0, 0, 44, 44); c.fillStyle = '#eaf7a8'; ell(c, 0, 0, 36, 36); c.fillStyle = '#a8d640'; for (let i = 0; i < 8; i++) { c.save(); c.rotate(i * Math.PI / 4); poly(c, [[0, -4], [9, -30], [-9, -30]]); c.restore(); } },
  soda(c) { c.fillStyle = '#37b6d9'; rr(c, -24, -40, 48, 84, 14); c.fill(); c.fillStyle = '#fff'; [[-8, 20, 7], [8, 4, 9], [-6, -12, 6], [10, -26, 5], [0, -54, 7]].forEach(a => ell(c, a[0], a[1], a[2], a[2])); },
  sugar(c) { c.fillStyle = '#fff'; poly(c, [[-40, 34], [-12, -20], [4, -34], [20, -14], [42, 34]]); c.fillStyle = '#2a1438'; [[-22, 46], [0, 48], [22, 46]].forEach(a => { ell(c, a[0] - 5, a[1], 5, 4); ell(c, a[0] + 4, a[1], 6, 5); }); },
  ice(c) { c.fillStyle = '#bfefff'; rr(c, -40, -8, 44, 44, 9); c.fill(); rr(c, -4, -36, 44, 44, 9); c.fill(); c.strokeStyle = '#fff'; c.lineWidth = 6; c.stroke(); c.beginPath(); c.moveTo(-30, 2); c.lineTo(-18, 2); c.stroke(); },
  pearl(c) { [[-20, 20], [20, 22], [0, -12], [30, -14], [-30, -16]].forEach(a => { c.fillStyle = '#3a1a12'; ell(c, a[0], a[1], 17, 17); c.fillStyle = '#e9b48a'; ell(c, a[0] - 5, a[1] - 6, 5, 4); }); },
  jelly(c) { [['#1f5c3e', -38, -4], ['#2f8f5c', -2, -26], ['#174a32', 0, 12]].forEach(a => { c.fillStyle = a[0]; rr(c, a[1], a[2], 38, 36, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(a[1] + 6, a[2] + 6, 18, 6); }); },
  cream(c) { c.fillStyle = '#fff'; ell(c, 0, 30, 42, 18); ell(c, 0, 6, 31, 17); ell(c, 0, -16, 20, 14); ell(c, 4, -36, 9, 12); c.fillStyle = '#e0322f'; ell(c, 8, -50, 9, 9); },
  pull(c) { c.strokeStyle = PAL.tea; c.lineWidth = 14; c.beginPath(); c.moveTo(-22, -26); c.bezierCurveTo(30, -70, 60, 0, 22, 24); c.stroke(); c.fillStyle = '#dfe4ea'; poly(c, [[-50, -44], [-18, -32], [-30, 0], [-56, -10]]); poly(c, [[2, 18], [40, 18], [34, 50], [8, 50]]); },
  bag(c) { c.fillStyle = 'rgba(255,255,255,.9)'; c.beginPath(); c.moveTo(-8, -26); c.bezierCurveTo(-50, 0, -40, 50, 0, 50); c.bezierCurveTo(40, 50, 50, 0, 8, -26); c.fill(); c.fillStyle = PAL.tea; ell(c, 0, 22, 28, 24); poly(c, [[-5, -24], [5, -24], [22, -50], [-22, -50]]); line(c, 4, -62, 0, 8, '#e0322f', 7); c.fillStyle = '#e0322f'; c.fillRect(-13, -30, 26, 9); },
  lid(c) { c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 14, 38, Math.PI, 0); c.fill(); c.fillStyle = PAL.pink; rr(c, -48, 12, 96, 18, 8); c.fill(); line(c, 14, -54, 4, 0, '#0E8F77', 9); },
  trash(c) { c.fillStyle = '#fff'; poly(c, [[-30, -22], [30, -22], [22, 46], [-22, 46]]); rr(c, -38, -40, 76, 14, 6); c.fill(); c.fillRect(-10, -52, 20, 12);[-12, 0, 12].forEach(x => line(c, x, -8, x * .8, 34, '#7a3a8c', 6)); },
  breaker(c) { c.fillStyle = '#ffc52e'; poly(c, [[10, -54], [-30, 8], [-4, 8], [-12, 52], [30, -12], [4, -12]]); },
  ticket(c) { c.fillStyle = '#fff'; c.rotate(-.5); poly(c, [[-50, 6], [10, -4], [34, -30], [44, -26], [28, 2], [52, 10], [48, 16], [24, 14], [0, 46], [-10, 44], [2, 14], [-34, 18]]); },
};
function poly(c, p) { c.beginPath(); p.forEach((a, i) => i ? c.lineTo(...a) : c.moveTo(...a)); c.closePath(); c.fill(); }
function ell(c, x, y, a, b) { c.beginPath(); c.ellipse(x, y, a, b, 0, 0, 7); c.fill(); }
function line(c, x, y, x2, y2, s, w) { c.strokeStyle = s; c.lineWidth = w; c.lineCap = 'round'; c.beginPath(); c.moveTo(x, y); c.lineTo(x2, y2); c.stroke(); }
function leafy(c, a, b) { [[-.7, b], [.7, b], [0, a]].forEach(([r, f]) => { c.save(); c.translate(0, 36); c.rotate(r); c.fillStyle = f; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-34, -44, 0, -84); c.quadraticCurveTo(34, -44, 0, 0); c.fill(); line(c, 0, -6, 0, -66, 'rgba(255,255,255,.7)', 4); c.restore(); }); }

const LABEL = { // thai, chinese, board colour
  cup: ['แก้ว', '拿杯', '#F26B1D'], tea: ['ชาไทย', '泰式紅茶', '#d9480f'], green: ['ชาเขียว', '綠茶', '#2f8f3c'], coffee: ['โอเลี้ยง', '黑咖啡', '#6b3520'],
  sala: ['น้ำแดง', '紅糖漿', '#d81e46'], milk: ['นม', '牛奶', '#3b78c9'], lime: ['มะนาว', '檸檬', '#4d9a1e'], soda: ['โซดา', '汽水', '#1590b5'],
  sugar: ['น้ำตาล', '甜度', '#d6437a'], ice: ['น้ำแข็ง', '冰塊', '#2a86c9'], pearl: ['ไข่มุก', '珍珠', '#7a3d22'], jelly: ['เฉาก๊วย', '仙草', '#1d6b47'], cream: ['วิปครีม', '奶油', '#c9447c'],
  pull: ['ชักชา', '拉茶', '#b3470f'], bag: ['ใส่ถุง', '袋裝', '#0E8F77'], lid: ['ปิดฝา', '封蓋', '#c9447c'], trash: ['ทิ้ง', '倒掉', '#7a3a8c'], breaker: ['สะพานไฟ', '總電源', '#b3261e'],
};
function paintLabel(id) {
  const [th, zh, col] = LABEL[id];
  return (c, w, h) => {
    c.fillStyle = '#fff3d2'; c.fillRect(0, 0, w, h);
    c.fillStyle = col; rr(c, 9, 9, w - 18, h - 18, 26); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 4; rr(c, 18, 18, w - 36, h - 36, 20); c.stroke();
    c.save(); c.translate(78, h / 2); c.scale(1.05, 1.05); ICON[id](c); c.restore();
    text(c, th, 243, h * .42, 92, '#fff', { max: 200, shadow: 'rgba(0,0,0,.35)' });
    text(c, zh, 243, h * .79, 42, '#ffe9b8', { max: 220 });
  };
}

export function buildStall(scene, atlas) {
  const R = rng(55), stations = {}, uvL = {};
  for (const id in LABEL) uvL[id] = atlas.region(376, 226, paintLabel(id));
  const solid = uber(atlas), B = new Batch(atlas), S = new Batch(atlas); // S casts shadows
  const halos = [];

  // ---- painted surfaces ----
  const uvTop = atlas.region(1000, 150, (c, w, h) => { // tiled counter top
    const s = h / 4, cols = ['#fdf3dc', '#f7d9b0', '#0E8F77', '#fdf3dc', '#f28a4a', '#fdf3dc'];
    c.fillStyle = '#c9a878'; c.fillRect(0, 0, w, h);
    for (let j = 0; j < 4; j++) for (let i = 0; i * s < w; i++) {
      const k = (i + j * 2) % 6; c.fillStyle = cols[k]; rr(c, i * s + 1.5, j * s + 1.5, s - 3, s - 3, 4); c.fill();
      if (k === 0 || k === 3) { c.fillStyle = '#F26B1D'; c.save(); c.translate(i * s + s / 2, j * s + s / 2); for (let a = 0; a < 4; a++) { c.rotate(Math.PI / 2); ell(c, 0, -8, 3.6, 7); } c.fillStyle = '#0E8F77'; ell(c, 0, 0, 3, 3); c.restore(); }
    }
  });
  const uvSign = atlas.region(900, 330, (c, w, h) => {
    const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, '#ff8a2e'); g.addColorStop(1, '#d9430f'); c.fillStyle = g; c.fillRect(0, 0, w, h);
    c.save(); c.translate(w / 2, h * 1.15); for (let i = 0; i < 36; i++) { c.rotate(Math.PI / 18); c.fillStyle = i % 2 ? 'rgba(255,220,120,.20)' : 'rgba(255,255,255,0)'; poly(c, [[0, 0], [-70, -900], [70, -900]]); } c.restore();
    c.strokeStyle = '#ffe9b8'; c.lineWidth = 12; rr(c, 16, 16, w - 32, h - 32, 34); c.stroke();
    text(c, 'ชา', 190, h * .5, 200, '#ffe9b8', { stroke: '#7a1d0a', lw: 24, rot: -.05 });
    [[440, '#ffffff'], [595, '#ffd23e'], [750, '#ffb3cb']].forEach((a, i) => text(c, '๕', a[0], h * (.5 + (i % 2 ? -.04 : .04)), 205, a[1], { stroke: '#7a1d0a', lw: 24, rot: (i - 1) * .1 }));
    text(c, 'หวานน้อยไม่มีจริง', w * .62, h * .88, 34, '#fff', { stroke: '#7a1d0a', lw: 8 });
    ICONat(c, 'cup', 320, h * .54, 1.1);
  });
  function ICONat(c, id, x, y, s) { c.save(); c.translate(x, y); c.scale(s, s); ICON[id](c); c.restore(); }
  const uvTicket = atlas.region(420, 190, (c, w, h) => {
    c.fillStyle = '#fff'; c.fillRect(0, 0, w, h); c.fillStyle = '#5b2a86'; c.fillRect(0, 0, w, 46); text(c, 'RED-EYE AIR  紅眼航空', w / 2, 24, 28, '#fff', { max: w - 20 });
    text(c, 'BKK → TPE', w * .38, 92, 52, '#2A1438'); text(c, '回家機票・單程', w * .38, 138, 26, '#d9480f'); text(c, 'ตั๋วกลับบ้าน', w * .38, 168, 22, '#555');
    c.strokeStyle = '#bbb'; c.setLineDash([8, 8]); c.lineWidth = 3; c.beginPath(); c.moveTo(w * .76, 50); c.lineTo(w * .76, h); c.stroke(); c.setLineDash([]); c.fillStyle = '#2A1438'; for (let i = 0; i < 22; i++) c.fillRect(w * .8 + i * 3.6, 66, i % 3 ? 1.6 : 2.8, 100);
  });
  const poster = (bg, fn) => atlas.region(220, 290, (c, w, h) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 5; c.strokeRect(8, 8, w - 16, h - 16); fn(c, w, h); });
  const uvP = [
    poster('#0E8F77', (c, w) => { text(c, '555', w / 2, 80, 92, '#ffd23e', { stroke: '#07483c', lw: 12, rot: -.08 }); text(c, 'ไม่ได้ร้องไห้', w / 2, 165, 32, '#fff', { max: 190 }); text(c, '不是在哭', w / 2, 205, 32, '#fff'); text(c, 'กำลังหัวเราะ', w / 2, 252, 30, '#ffe9b8', { max: 190 }); }),
    poster('#FF7FA8', (c, w) => { text(c, '班表', w / 2, 45, 42, '#fff'); ['จ. คุณ', 'อ. คุณ', 'พ. คุณ', 'พฤ. คุณ', 'ศ. คุณ'].forEach((s, i) => text(c, s, w * .36, 92 + i * 34, 28, '#7a1038')); text(c, 'แบงค์: พัก', w / 2, 264, 26, '#fff'); line(c, 150, 90, 190, 230, '#e0322f', 6); }),
    poster('#2f5fb0', (c, w) => { text(c, 'กฎร้าน', w / 2, 44, 40, '#ffd23e'); ['1. ใจเย็น', '2. ใจเย็นๆ', '3. เย็นกว่านี้', '4. ถามแมว'].forEach((s, i) => text(c, s, w / 2, 100 + i * 46, 32, '#fff', { max: 190 })); }),
  ];

  // ---- floor, counters ----
  B.add(rbox(4.9, .06, 4.7, .02), '#6b4436', mat(0, .03, .62), { pbr: [0, .7, 0, 0] });
  for (let i = 0; i < 12; i++) B.add(rbox(.36, .02, 4.6, .008, 1), i % 2 ? '#7d5140' : '#8d5d45', mat(-2.1 + i * .385, .065, .62), { pbr: [0, .55, 0, 0] });
  const counter = (w, d, m, face) => S.within(m, b => {
    b.add(rbox(w, .9, d - .06, .03), '#0f7d69', mat(0, .48, 0), SATIN);
    b.add(rbox(w + .04, .075, d + .05, .035), '#fff3d8', mat(0, .962, 0), GLOSS);
    const g = new THREE.PlaneGeometry(w, d - .02); g.rotateX(-Math.PI / 2); // tiled top
    b.add(g, '#d8cfc4', mat(0, 1.001, 0), { uv: [uvTop[0], uvTop[1], uvTop[0] + (uvTop[2] - uvTop[0]) * w / 4.4, uvTop[3]], pbr: [0, .32, 0, 0] });
    const n = Math.round(w / .22);
    for (let i = 0; i < n; i++) for (const s of face) b.add(rbox(w / n - .03, .74, .03, .012, 1), i % 2 ? '#14a085' : '#ffe0ae', mat(-w / 2 + (i + .5) * w / n, .47, s * (d / 2 - .02)), SATIN);
  });
  counter(4.4, .6, mat(0, 0, -1.05), [1, -1]);
  counter(1.62, .62, mat(-1.72, 0, .09, 0, Math.PI / 2), [1]);
  counter(1.62, .62, mat(1.72, 0, .09, 0, -Math.PI / 2), [1]);
  // raised shelf for the urns
  S.add(rbox(.34, .28, 1.62, .03), '#b04a1c', mat(-1.9, 1.14, -.1), SATIN).add(rbox(.4, .04, 1.68, .02), '#fff3d8', mat(-1.9, 1.29, -.1), GLOSS);
  for (let i = 0; i < 8; i++) S.add(sph(.022, 8, 6), '#ffc52e', mat(-1.715, 1.14, -.8 + i * .2), lit(.6));

  // ---- posts, awning, bulbs ----
  for (const x of [-2.27, 2.27]) for (const z of [-1.5, 2.75]) {
    S.add(cyl(.05, .06, 2.7, 10), PAL.jade, mat(x, 1.35, z), SATIN);
    for (let i = 0; i < 5; i++) B.add(tor(.058, .014, 5, 12), '#ffe9b8', mat(x, .5 + i * .42, z, Math.PI / 2), SATIN);
  }
  const N = 14, W = 4.9;
  for (let i = 0; i < N; i++) {
    const c = i % 2 ? '#fff0cf' : '#f4631a', x = -W / 2 + (i + .5) * W / N, w = W / N + .002;
    B.add(new THREE.BoxGeometry(w, .03, 4.7), c, mat(x, 2.87, .55, -.07), { pbr: [0, .8, .10, 1], grad: 0 });
    B.add(new THREE.BoxGeometry(w, .13, .02), c, mat(x, 2.66, -1.8), { pbr: [0, .8, .12, 1], grad: 0 });
    for (const ry of [0, Math.PI]) B.add(halfDisc(w / 2), c, mat(x, 2.6, -1.8, 0, ry), { pbr: [0, .8, .12, 1], grad: 0 });
  }
  const bulb = (b, x, y, z, col = '#ffd98a', r = .035, e = 2.2) => { b.add(sph(r, 10, 8), col, mat(x, y, z), lit(e)); b.add(cyl(r * .5, r * .5, r, 6), '#3a2a3a', mat(x, y + r * 1.3, z)); halos.push([x, y, z, col, r * 11]); };
  const string = (a, b2, drop, n) => { const p = sag(a, b2, drop, n); B.add(tube(p, .006, n * 2, 4), '#2b1a2c'); for (let i = 1; i < n; i++) bulb(B, p[i][0], p[i][1] - .05, p[i][2]); };
  string([-2.27, 2.58, -1.62], [-.62, 2.52, -1.8], .12, 6); string([.62, 2.52, -1.8], [2.27, 2.58, -1.62], .12, 6);
  string([-2.27, 2.6, -1.5], [-2.27, 2.6, 2.7], .18, 9); string([2.27, 2.6, 2.7], [2.27, 2.6, -1.5], .18, 9);
  string([-2.27, 2.5, 2.8], [2.27, 2.5, 2.8], .35, 12);
  for (const x of [-1.15, 1.15]) { // enamel pendant lamps
    B.add(cyl(.006, .006, .35, 4), '#222', mat(x, 2.66, -.2)); B.add(lathe([[.03, .1], [.06, .09], [.19, 0], [.2, -.01]], 18), PAL.jade, mat(x, 2.42, -.2), { pbr: [0, .3, 0, 0] });
    B.add(lathe([[.195, -.01], [.185, 0], [.055, .085], [0, .085]], 18), '#fff0c8', mat(x, 2.42, -.2), lit(.9)); bulb(B, x, 2.4, -.2, '#ffe3a0', .05, 2.5);
  }

  // hanging sign (painted on both sides so the player reads it too)
  const sign = new Batch(atlas);
  sign.add(rbox(1.24, .46, .05, .03), '#7a1d0a', mat(0, -.31, 0), SATIN);
  for (const ry of [0, Math.PI]) sign.add(quad(1.19, .42), '#fff', mat(0, -.31, ry ? -.027 : .027, 0, ry), { uv: uvSign, pbr: [0, .6, .3, 1] });
  for (const x of [-.5, .5]) sign.add(cyl(.008, .008, .26, 5), '#333', mat(x, .04, 0));
  for (let i = 0; i < 16; i++) { const t = i / 16 * 2 * Math.PI, cx = Math.max(-1, Math.min(1, Math.cos(t) * 1.45)) * .6, cy = Math.max(-1, Math.min(1, Math.sin(t) * 1.45)) * .215; sign.add(sph(.015, 8, 6), i % 2 ? '#fff2b0' : '#ff9bd0', mat(cx, -.31 + cy, .035), lit(2)); }
  const signMesh = sign.mesh(solid); signMesh.position.set(0, 2.5, -1.84); scene.add(signMesh);

  // ---- stations ----
  const D = new THREE.Vector3();
  const reg = (id, pos, build, { ly = .3, hit = [.34, .4, .34], hy = .18, ry, lookY } = {}) => {
    const g = new THREE.Group(); g.position.set(...pos);
    g.rotation.y = ry === undefined ? Math.atan2(-pos[0], -pos[2]) : ry;
    const b = new Batch(atlas); build(b); const m = uber(atlas), mesh = b.mesh(m, true, false); g.add(mesh); scene.add(g);
    const c = new THREE.Vector3(pos[0], pos[1] + hy, pos[2]), h = new THREE.Vector3(hit[0] / 2, hit[1] / 2, hit[2] / 2);
    stations[id] = { object: g, mesh, glow: m.userData.uGlow, look: new THREE.Vector3(pos[0], pos[1] + (lookY ?? hy), pos[2]), label: new THREE.Vector3(pos[0], pos[1] + ly, pos[2]), box: new THREE.Box3(c.clone().sub(h), c.clone().add(h)), hold: 0, press: 0, tap: null };
    g.updateMatrixWorld();
    return stations[id];
  };
  const card = (b, id, y, z, w = .27, tilt = -.35, x = 0, post = 0) => b.within(mat(x, y, z, tilt), q => {
    const h = w * .6; q.add(rbox(w + .026, h + .026, .022, .011), '#f0d9a8', mat(0, 0, 0), SATIN); q.add(quad(w, h), '#fff', mat(0, 0, .0125), { uv: uvL[id], pbr: [0, .75, .06, 1] });
    if (post) q.add(cyl(.011, .011, post, 6), PAL.yellow, mat(0, -h / 2 - post / 2 + .01, -.01), SATIN);
  });

  // front counter
  reg('cup', [-1.12, 1, -1.12], b => {
    for (let k = 0; k < 3; k++) for (let i = 0; i < 5 - k; i++) b.add(lathe([[.052, 0], [.056, .004], [.04, .105], [0, .107]], 18), i % 2 ? '#fff' : ['#ffd9b8', '#ffc8da', '#c9f1e4'][k], mat(-.12 + k * .12, i * .026, -.06 + (k === 1 ? .05 : 0)), { pbr: [0, .2, .06, 0] });
    for (let k = 0; k < 3; k++) b.add(tor(.054, .006, 5, 18), [PAL.tea, PAL.pink, PAL.jade][k], mat(-.12 + k * .12, .006, -.06 + (k === 1 ? .05 : 0), Math.PI / 2), GLOSS);
    card(b, 'cup', .075, .16, .24, -.5);
  }, { hit: [.46, .34, .44], hy: .12 });
  const jug = (b, m, s = 1) => b.within(m, q => {
    q.add(lathe([[0, 0], [.056, 0], [.06, .006], [.05, .1], [.058, .155], [.064, .16], [.06, .163], [.05, .15], [.044, .02], [0, .018]].map(a => [a[0] * s, a[1] * s]), 22), '#e6eaee', mat(), { pbr: [.62, .24, .1, 0], grad: .1 });
    q.add(tor(.045 * s, .008 * s, 6, 14, Math.PI), '#d3d8dd', mat(.052 * s, .085 * s, 0, 0, 0, -Math.PI / 2), STEEL);
  });
  reg('pull', [-.66, 1, -1.12], b => {
    jug(b, mat(-.075, 0, -.04, 0, .4)); jug(b, mat(.075, 0, -.04, 0, 2.6));
    b.add(tor(.045, .006, 5, 16), '#b8bec5', mat(0, .21, -.05, Math.PI / 2 - .2), STEEL); b.add(cyl(.005, .005, .14, 5), '#b8bec5', mat(.1, .22, -.05, 0, 0, 1.4), STEEL);
    b.add(lathe([[.045, 0], [.04, -.05], [.02, -.11], [0, -.12]], 14), '#b5561f', mat(0, .21, -.05, -.2), SATIN);
    card(b, 'pull', .075, .16, .24, -.5);
  }, { hit: [.42, .38, .44], hy: .13 });
  reg('bag', [.66, 1, -1.12], b => {
    b.add(cyl(.09, .1, .02, 18), PAL.jade, mat(0, .01, -.05), SATIN).add(cyl(.008, .008, .25, 6), PAL.steel, mat(0, .13, -.09), STEEL).add(cyl(.008, .008, .26, 6), PAL.steel, mat(0, .25, -.06, 0, 0, Math.PI / 2), STEEL);
    const bagG = lathe([[0, 0], [.03, .004], [.042, .03], [.042, .07], [.026, .11], [.012, .128], [.026, .155]], 14);
    [[-.085, '#ff8a3c'], [0, '#ff9dbd'], [.085, '#b6e08c']].forEach((a, i) => { b.add(bagG, a[1], mat(a[0], .09, -.03, 0, 0, (i - 1) * .08), { pbr: [0, .12, .18, 0] }); b.add(tor(.013, .005, 5, 10), PAL.red, mat(a[0], .218, -.03, Math.PI / 2)); b.add(cyl(.004, .004, .1, 5), i % 2 ? PAL.jade : PAL.red, mat(a[0] + .012, .27, -.03, 0, 0, -.2)); });
    card(b, 'bag', .075, .16, .24, -.5);
  }, { hit: [.4, .42, .44], hy: .15 });
  reg('lid', [1.1, 1, -1.12], b => {
    for (let i = 0; i < 6; i++) b.add(lathe([[.056, 0], [.06, .004], [.056, .01], [.05, .012], [.038, .04], [.012, .05], [0, .05]], 18), i % 2 ? '#ffffff' : '#ffc4d8', mat(-.07, i * .02, -.04), { pbr: [0, .15, .08, 0] });
    b.add(rbox(.12, .025, .14, .01), PAL.pink, mat(.085, .015, -.05), GLOSS).add(rbox(.03, .2, .03, .01), PAL.pink, mat(.085, .11, -.11), GLOSS).add(cyl(.045, .045, .03, 16), '#e8ecf0', mat(.085, .14, -.045), STEEL).add(cyl(.014, .014, .06, 8), '#e8ecf0', mat(.085, .18, -.045), STEEL).add(rbox(.03, .025, .16, .012), PAL.yellow, mat(.085, .215, -.02, .3), GLOSS).add(sph(.022, 10, 8), PAL.red, mat(.085, .19, .065), GLOSS);
    card(b, 'lid', .075, .16, .24, -.5);
  }, { hit: [.42, .38, .44], hy: .13 });
  reg('trash', [1.52, 1, -1.05], b => {
    b.add(lathe([[0, 0], [.07, 0], [.088, .16], [.093, .165], [.085, .17], [.08, .15], [0, .1]], 20), '#8b4aa0', mat(0, 0, -.06), SATIN);
    b.add(dome(.088, 18, 8), '#b573c9', mat(0, .165, -.085, -.75), SATIN).add(sph(.015, 8, 6), PAL.yellow, mat(0, .23, -.155), GLOSS);
    for (const x of [-.032, .032]) { b.add(sph(.02, 10, 8), '#fff', mat(x, .125, .015), GLOSS); b.add(sph(.01, 8, 6), '#1a0d22', mat(x + .004, .125, .032), GLOSS); }
    b.add(tor(.022, .005, 5, 10, Math.PI), '#4b1f5c', mat(0, .1, .02, -.1, 0, Math.PI));
    card(b, 'trash', .045, .17, .2, -.6);
  }, { hit: [.36, .38, .42], hy: .13 });

  // left: urns on the shelf
  const urn = (id, z, body, liq) => {
    const s = reg(id, [-1.9, 1.31, z], b => {
      b.add(lathe([[0, 0], [.1, 0], [.105, .02], [.13, .05], [.138, .2], [.13, .3], [.105, .325], [.1, .33]], 26), body, mat(), { pbr: [.35, .28, 0, 0] });
      b.add(tor(.134, .009, 6, 26), '#f3d27a', mat(0, .055, 0, Math.PI / 2), STEEL).add(tor(.131, .009, 6, 26), '#f3d27a', mat(0, .3, 0, Math.PI / 2), STEEL);
      b.add(lathe([[.112, 0], [.112, .012], [.07, .05], [.02, .062], [0, .062]], 22), '#e8ecf0', mat(0, .325, 0), STEEL).add(sph(.022, 10, 8), PAL.red, mat(0, .4, 0), GLOSS);
      for (const x of [-1, 1]) b.add(tor(.035, .009, 6, 12), '#f3d27a', mat(x * .15, .22, 0, 0, Math.PI / 2), STEEL);
      b.add(cyl(.013, .013, .09, 8), '#f3d27a', mat(0, .055, .165, Math.PI / 2), STEEL).add(cyl(.012, .015, .05, 8), '#f3d27a', mat(0, .035, .205), STEEL).add(rbox(.075, .016, .016, .007), liq, mat(0, .088, .19), GLOSS);
      b.add(cyl(.007, .006, .014, 6), liq, mat(0, .005, .205), { pbr: [0, .1, .3, 0] });
      card(b, id, .19, .15, .26, -.06);
    }, { hit: [.36, .52, .4], hy: .2, ly: .45 });
    s.tap = new THREE.Vector3(0, .005, .205).applyMatrix4(s.object.matrixWorld); return s;
  };
  urn('tea', -.72, '#e8702a', '#d9480f'); urn('green', -.34, '#8cc152', '#3f8f2c'); urn('coffee', .04, '#9a6a4a', '#3b1d10'); urn('sala', .42, '#f0587c', '#e0183f');
  // left front row
  const tapOf = (s, x, y, z) => { s.tap = new THREE.Vector3(x, y, z).applyMatrix4(s.object.matrixWorld); };
  tapOf(reg('milk', [-1.56, 1, -.5], b => {
    b.add(lathe([[0, 0], [.062, 0], [.068, .01], [.068, .12], [.045, .16], [.04, .19], [.047, .2], [.04, .2], [0, .19]], 22), '#fffdf6', mat(0, 0, -.03), GLOSS);
    [[.05, .09, .045], [-.055, .05, .035], [-.03, .12, .05], [.03, .035, .06]].forEach(a => b.add(sph(.02, 10, 8), '#3a2440', mat(a[0], a[1], a[2] - .03, 0, 0, 0, 1.1, 1, .6), GLOSS));
    b.add(tor(.035, .009, 6, 12, Math.PI), '#ffb3c8', mat(-.066, .085, -.03, 0, 0, Math.PI / 2), GLOSS).add(cone(.018, .05, 8), '#fffdf6', mat(.045, .2, -.02, 0, 0, -1.1), GLOSS);
    card(b, 'milk', .055, .1, .2, -.5);
  }, { hit: [.28, .3, .34], hy: .11 }), .06, .2, -.02);
  tapOf(reg('lime', [-1.56, 1, -.14], b => {
    b.add(lathe([[0, 0], [.05, 0], [.1, .06], [.105, .07], [.098, .07], [0, .03]], 22), '#ffd95a', mat(0, 0, -.04), GLOSS);
    [[-.045, .075, -.06], [.04, .075, -.07], [0, .08, -.01], [.0, .12, -.05], [.055, .078, -.01]].forEach((a, i) => b.add(sph(.036, 14, 10), i % 2 ? '#5fae2c' : '#7cc53a', mat(...a, .4, i, 0, 1, .92, 1), GLOSS));
    b.add(dome(.034, 14, 6), '#5fae2c', mat(-.05, .1, 0, 2.1), GLOSS).add(cyl(.032, .032, .004, 14), '#eef9b0', mat(-.05, .101, .001, .53 + Math.PI * 0), { pbr: [0, .3, .25, 0] });
    card(b, 'lime', .055, .1, .2, -.5);
  }, { hit: [.28, .3, .34], hy: .1 }), 0, .13, -.02);
  tapOf(reg('soda', [-1.56, 1, .22], b => {
    for (const x of [-.05, .05]) {
      b.add(lathe([[0, 0], [.04, 0], [.043, .01], [.043, .11], [.018, .15], [.016, .17]], 18), x < 0 ? '#38c2e0' : '#57e0c0', mat(x, 0, -.04), { pbr: [0, .08, .18, 0] });
      b.add(rbox(.034, .04, .05, .012), PAL.red, mat(x, .185, -.035), GLOSS).add(cyl(.006, .006, .05, 6), '#eee', mat(x, .188, .005, 1.9), STEEL).add(rbox(.012, .012, .07, .005), '#eee', mat(x, .212, -.06, -.3), STEEL);
      for (let i = 0; i < 5; i++) b.add(sph(.005 + R() * .004, 6, 5), '#fff', mat(x + (R() - .5) * .05, .03 + i * .02, .003), lit(.5, 0));
    }
    card(b, 'soda', .055, .1, .2, -.5);
  }, { hit: [.28, .32, .34], hy: .11 }), .05, .19, .03);

  // right counter
  reg('sugar', [1.66, 1, -.64], b => {
    b.add(lathe([[0, 0], [.085, 0], [.095, .02], [.095, .14], [.08, .165], [.084, .175]], 24), '#e9f7ff', mat(), { pbr: [0, .08, .12, 0] });
    b.add(dome(.082, 18, 8), '#ffffff', mat(0, .15, 0, 0, 0, 0, 1, .7, 1), { pbr: [0, .9, .18, 0] });
    b.add(cyl(.007, .007, .16, 6), '#eee', mat(.05, .25, .01, 0, 0, -.5), STEEL).add(dome(.03, 12, 6), '#eee', mat(.015, .2, .01, Math.PI, 0, .5), STEEL);
    for (let i = 0; i < 9; i++) b.within(mat(-.13 + i * .03, .006 + (i > 5 ? (i - 5) * .022 : 0), .105 - (i > 5 ? .004 : 0) + Math.sin(i * 1.4) * .01, 0, -1.2), q => { q.add(sph(.006, 6, 5), '#3a0d0d', mat(-.008, 0, 0)); q.add(sph(.007, 6, 5), '#3a0d0d', mat(.004, 0, 0)); if (i % 3 === 0) q.add(rbox(.012, .012, .012, .003, 1), '#fff', mat(0, .014, 0)); });
    card(b, 'sugar', .33, -.08, .26, -.1, 0, .2);
  }, { hit: [.34, .5, .38], hy: .18, ly: .45 });
  reg('ice', [1.7, 1, -.24], b => {
    b.add(rbox(.34, .16, .3, .035), '#2f9be0', mat(0, .08, 0), GLOSS).add(rbox(.36, .03, .32, .014), '#fff', mat(0, .165, 0), GLOSS).add(rbox(.29, .03, .25, .01), '#bfe9ff', mat(0, .17, 0), { pbr: [0, .2, .25, 0] });
    b.add(rbox(.36, .05, .3, .025), '#ff7a2e', mat(0, .3, -.2, -1.25), GLOSS);
    for (let i = 0; i < 26; i++) b.add(rbox(.05, .05, .05, .012, 1), i % 3 ? '#d8f5ff' : '#ffffff', mat((R() - .5) * .24, .19 + R() * .06 * (1), (R() - .5) * .2, R() * 3, R() * 3, 0), { pbr: [0, .06, .3, 0] });
    b.add(cyl(.009, .009, .12, 6), PAL.yellow, mat(.13, .3, .03, .3, 0, -.5), GLOSS).add(dome(.045, 12, 6), '#eee', mat(.09, .23, .02, 2.6), STEEL);
    card(b, 'ice', .36, -.14, .26, -.1, 0, .12);
  }, { hit: [.4, .5, .4], hy: .18, ly: .48 });
  const tub = (id, z, fill) => reg(id, [1.68, 1, z], b => {
    b.add(rbox(.25, .05, .27, .02), '#b04a1c', mat(0, .03, 0), SATIN);
    b.within(mat(0, .07, 0, .28), q => { q.add(rbox(.24, .1, .25, .025), '#eef1f4', mat(0, .01, 0), { pbr: [.8, .25, 0, 0] }); q.add(rbox(.205, .01, .215, .02), '#4a2a22', mat(0, .062, 0)); fill(q); });
    card(b, id, .34, -.12, .25, -.1, 0, .17);
  }, { hit: [.32, .5, .38], hy: .18, ly: .46 });
  tub('pearl', .13, q => { for (let i = 0; i < 62; i++) q.add(sph(.0165, 9, 7), i % 4 ? '#3c1a10' : '#5a2a18', mat((R() - .5) * .18, .07 + R() * .022, (R() - .5) * .19), { pbr: [0, .08, 0, 0] }); q.add(dome(.035, 12, 6), '#eee', mat(.05, .12, .05, 2.8), STEEL).add(cyl(.006, .006, .16, 6), '#eee', mat(.09, .17, .02, 0, 0, -.8), STEEL); });
  tub('jelly', .46, q => { for (let i = 0; i < 34; i++) q.add(rbox(.034, .034, .034, .006, 1), ['#12402c', '#1d6b47', '#2f9a66'][i % 3], mat((R() - .5) * .17, .075 + R() * .03, (R() - .5) * .18, R(), R() * 3, R()), { pbr: [0, .05, .12, 0] }); });
  tub('cream', .78, q => { for (let i = 0; i < 4; i++) { const r = .088 - i * .02; q.add(tor(r * .62, r * .42, 8, 20), '#fffaf0', mat(0, .075 + i * .026, 0, Math.PI / 2, 0, 0), { pbr: [0, .5, .15, 0] }); } q.add(cone(.02, .045, 10), '#fffaf0', mat(.004, .175, 0, 0, 0, -.2), { pbr: [0, .5, .15, 0] }).add(sph(.018, 10, 8), PAL.red, mat(.02, .168, .03), GLOSS); });

  // breaker on right post
  reg('breaker', [2.2, 1.74, -1.42], b => {
    b.add(rbox(.2, .25, .08, .02), '#dfe3e8', mat(0, 0, 0), { pbr: [.3, .4, 0, 0] }).add(rbox(.15, .17, .02, .01), '#2b2430', mat(0, -.015, .04)).add(rbox(.045, .09, .04, .01), PAL.red, mat(0, .005, .062, -.45), { pbr: [0, .3, .5, 0] });
    b.add(sph(.012, 8, 6), '#58ff8a', mat(.07, .105, .042), lit(2)).add(sph(.012, 8, 6), '#ff4a4a', mat(-.07, .105, .042), lit(1.4, 0));
    card(b, 'breaker', -.2, .03, .2, -.05);
  }, { hit: [.34, .52, .3], hy: -.06, ly: .22 });

  // ---- back area: wall, ticket, fridge, hammock ----
  for (let i = 0; i < 16; i++) B.add(rbox(.3, 2.5, .05, .012, 1), ['#3f8f86', '#4a9c92', '#378077'][i % 3], mat(-2.25 + i * .3, 1.3, 2.9), { pbr: [0, .8, .28, 1] });
  B.add(rbox(4.7, .08, .08, .02), '#ffe0ae', mat(0, .95, 2.86), SATIN);
  uvP.forEach((u, i) => B.add(quad(.34, .45), '#fff', mat([-.16, .36, 1.95][i], [1.72, 1.78, 1.72][i], 2.868, 0, Math.PI, [.04, -.05, .03][i]), { uv: u, pbr: [0, .8, .12, 1] }));
  reg('ticket', [-.75, 1.62, 2.85], b => { b.add(rbox(.5, .25, .012, .006, 1), '#ffd23e', mat(0, 0, 0)).add(quad(.46, .208), '#fff', mat(0, 0, .0075), { uv: uvTicket, pbr: [0, .7, .2, 1] }).add(sph(.018, 10, 8), PAL.red, mat(0, .115, .015), GLOSS); }, { hit: [.6, .42, .24], hy: 0, ly: .24, ry: Math.PI });
  S.within(mat(-1.75, .07, 2.45, 0, Math.PI), b => { // fridge, full of syrup
    b.add(rbox(.74, 1.75, .6, .05), '#e0322f', mat(0, .875, 0), GLOSS).add(rbox(.6, 1.2, .03, .02), '#dff6ff', mat(0, .92, .3), { pbr: [0, .1, .75, 1], grad: 0 }).add(cyl(.013, .013, .6, 6), '#eee', mat(.33, .95, .35), STEEL);
    for (let j = 0; j < 4; j++) { b.add(rbox(.56, .015, .03, .005, 1), '#9ab', mat(0, .42 + j * .28, .325)); for (let i = 0; i < 6; i++) b.add(lathe([[0, 0], [.034, 0], [.034, .12], [.014, .15], [.014, .19], [0, .19]], 10), ['#ff3f6a', '#ff9a3c', '#8fdc5a', '#5ac8ff', '#ffd23e'][(i + j * 2) % 5], mat(-.23 + i * .092, .43 + j * .28, .33), { pbr: [0, .15, .45, 1] }); }
    b.add(quad(.5, .19), '#fff', mat(0, 1.63, .302), { uv: uvSign, pbr: [0, .4, .6, 1] });
  });
  // hammock: striped cloth between two posts, sagging around (1.2,.75,2.0)
  const hx = 1.2, hz = 2, stripes = ['#ff7fa8', '#ffe9b8', '#0E8F77', '#ffc52e', '#F26B1D', '#ffe9b8', '#7a4ac0'];
  const cloth = new THREE.PlaneGeometry(1, 1, 22, 14), cp = cloth.attributes.position;
  for (let i = 0; i < cp.count; i++) { const u = cp.getX(i) * 2, v = cp.getY(i) * 2, w = .42 * (1 - Math.pow(Math.abs(u), 3) * .86); cp.setXYZ(i, u * .86, .5 + .52 * Math.pow(Math.abs(u), 1.8) + .20 * v * v * (1 - Math.abs(u) * .8), v * w); }
  cloth.computeVertexNormals();
  const strip = new THREE.Color();
  for (const s of [1, -1]) B.add(cloth, '#fff', mat(hx, .02 - (s < 0 ? .006 : 0), hz, 0, 0, 0, 1, 1, s), { pbr: [0, .9, .05, 0], grad: 0, fn: (x, y, z) => { strip.set(stripes[Math.abs(Math.floor((x + 2) * 9)) % 7]); return [strip.r, strip.g, strip.b]; } });
  for (const s of [-1, 1]) { S.add(cyl(.045, .055, 1.6, 10), PAL.woodD, mat(hx + s * 1.14, .8, hz), SATIN); B.add(tube([[hx + s * .84, 1.02, hz], [hx + s * 1.0, 1.2, hz], [hx + s * 1.13, 1.36, hz]], .014, 8, 5), '#f2dcae'); B.add(tor(.06, .014, 5, 12), '#f2dcae', mat(hx + s * 1.14, 1.36, hz, Math.PI / 2)); }
  const bk = { object: new THREE.Object3D(), look: new THREE.Vector3(hx, .95, hz), label: new THREE.Vector3(hx, 1.4, hz), box: new THREE.Box3(new THREE.Vector3(hx - .95, .4, hz - .5), new THREE.Vector3(hx + .95, 1.5, hz + .5)), hold: 0, press: 0 };
  bk.object.position.set(hx, .75, hz); scene.add(bk.object); stations.bank = bk;
  const ct = { object: new THREE.Object3D(), look: new THREE.Vector3(2, 1.18, -1.05), label: new THREE.Vector3(2, 1.5, -1.05), box: new THREE.Box3(new THREE.Vector3(1.76, .98, -1.32), new THREE.Vector3(2.3, 1.48, -.78)), hold: 0, press: 0 };
  ct.object.position.set(2, 1, -1.05); scene.add(ct.object); stations.cat = ct;
  B.add(rbox(.4, .035, .36, .017), '#ff7fa8', mat(2, 1.018, -1.05), { pbr: [0, .95, 0, 0] }).add(rbox(.3, .02, .26, .01), '#ffe9b8', mat(2, 1.036, -1.05), { pbr: [0, .95, 0, 0] });

  // clutter: plants, stools, fan, crates
  const plant = (x, z, s, pot, y = .07) => B.within(mat(x, y, z, 0, R() * 6, 0, s), b => { b.add(lathe([[0, 0], [.12, 0], [.16, .2], [.18, .21], [.17, .24], [0, .22]], 14), pot, mat(), SATIN); for (let i = 0; i < 11; i++) { const a = i * 2.4; b.add(sph(.1, 8, 6), i % 2 ? '#3fa64b' : '#6cc24a', mat(Math.cos(a) * .15, .38 + (i % 4) * .07, Math.sin(a) * .15, .6, -a, 0, .55, 1.7, .22), { pbr: [0, .6, 0, 0] }); } });
  plant(-2.05, 1.35, 1, PAL.tea); plant(2.05, 1.2, .9, PAL.pink); plant(-2.75, -1.6, 1.25, PAL.blue, 0); plant(2.8, -1.75, 1.2, PAL.yellow, 0);
  const stool = (x, y, z, c, m = S) => m.within(mat(x, y, z, 0, R() * 3), b => { b.add(rbox(.32, .035, .32, .016), c, mat(0, .42, 0), GLOSS); for (const a of [-1, 1]) for (const q of [-1, 1]) b.add(cyl(.022, .03, .42, 6), c, mat(a * .13, .21, q * .13, q * .08, 0, -a * .08), GLOSS); });
  stool(-1.0, .07, 1.9, PAL.red); stool(-.95, .5, 1.92, PAL.blue); stool(-.45, .07, 2.25, PAL.jade);
  B.within(mat(-.1, .07, 2.6, 0, Math.PI), b => { for (let j = 0; j < 2; j++) b.add(rbox(.5, .26, .36, .02), j ? '#ffc52e' : '#2f7fd6', mat(0, .13 + j * .27, 0), SATIN); for (let i = 0; i < 6; i++) b.add(cyl(.028, .028, .16, 8), '#ff5a3c', mat(-.18 + i * .07, .6, 0), GLOSS); });
  // condensed-milk style tins and bottles along the front edge of the left shelf back
  for (let i = 0; i < 7; i++) B.add(cyl(.04, .04, .1, 12), [PAL.yellow, PAL.red, '#fff', PAL.jade][i % 4], mat(-2.1, 1.36, -.82 + i * .24), GLOSS);
  B.add(rbox(.05, .35, 1.7, .02), '#8a4a2c', mat(-2.2, 1.18, 0), SATIN).add(rbox(.05, .22, 1.7, .02), '#8a4a2c', mat(2.12, 1.1, .05), SATIN);

  const staticMesh = B.mesh(uber(atlas, { side: THREE.DoubleSide }), false, true), castMesh = S.mesh(solid, true, true);
  scene.add(staticMesh, castMesh);
  return { stations, halos, signMesh, jug };
}
