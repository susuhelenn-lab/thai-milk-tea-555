// Original low-poly art for the ride chapter. Everything with one material is merged into one mesh.
export const PAL = { orange: '#F26B1D', pink: '#FF7FA8', night: '#2A1438', jade: '#0E8F77', cream: '#FFE9B8', red: '#ff2a2a', dark: '#1d1526', glass: '#2b2f52', skin: '#d99a6c', chrome: '#c9cfe0' };
const FONT = 'Mitr,"Chiron GoRound TC","Noto Sans TC","Noto Sans Thai",sans-serif';

export function createArt(THREE) {
  const trash = [];
  const keep = o => (trash.push(o), o);
  const col = new THREE.Color(), m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(), v = new THREE.Vector3(), s3 = new THREE.Vector3();

  class Mesher {
    constructor() { this.p = []; this.n = []; this.c = []; this.u = []; }
    add(geo, color, { p = [0, 0, 0], r = [0, 0, 0], s = 1, uv = null } = {}) {
      const g = geo.index ? geo.toNonIndexed() : geo.clone();
      e.set(...r); q.setFromEuler(e); v.set(...p); typeof s === 'number' ? s3.setScalar(s) : s3.set(...s);
      g.applyMatrix4(m4.compose(v, q, s3)); col.set(color);
      const P = g.attributes.position.array, N = g.attributes.normal.array, U = g.attributes.uv?.array;
      for (let i = 0; i < P.length; i++) { this.p.push(P[i]); this.n.push(N[i]); }
      for (let i = 0; i < P.length / 3; i++) {
        this.c.push(col.r, col.g, col.b);
        const a = U ? U[i * 2] : 0, b = U ? U[i * 2 + 1] : 0;
        uv ? this.u.push(uv[0] + a * (uv[2] - uv[0]), uv[1] + b * (uv[3] - uv[1])) : this.u.push(a, b);
      }
      g.dispose(); return this;
    }
    build() {
      const g = keep(new THREE.BufferGeometry()), f = (a, n) => new THREE.Float32BufferAttribute(a, n);
      g.setAttribute('position', f(this.p, 3)); g.setAttribute('normal', f(this.n, 3)); g.setAttribute('color', f(this.c, 3)); g.setAttribute('uv', f(this.u, 2));
      g.computeBoundingSphere(); return g;
    }
  }
  const M = () => new Mesher();

  /* shapes */
  const memo = {}, mk = (k, f) => memo[k] || (memo[k] = keep(f()));
  const box = (w, h, d) => mk(`b${w},${h},${d}`, () => new THREE.BoxGeometry(w, h, d));
  const cyl = (a, b, h, n = 12) => mk(`c${a},${b},${h},${n}`, () => new THREE.CylinderGeometry(a, b, h, n));
  const sph = (r, n = 14) => mk(`s${r},${n}`, () => new THREE.SphereGeometry(r, n, Math.round(n * .75)));
  const cap = (r, l) => mk(`k${r},${l}`, () => new THREE.CapsuleGeometry(r, l, 4, 10));
  const tor = (r, t, arc = 6.2832, n = 16) => mk(`t${r},${t},${arc},${n}`, () => new THREE.TorusGeometry(r, t, 7, n, arc));
  const cone = (r, h, n = 10) => mk(`o${r},${h},${n}`, () => new THREE.ConeGeometry(r, h, n));
  const quad = (w, h) => mk(`q${w},${h}`, () => new THREE.PlaneGeometry(w, h));
  const rbox = (w, h, d, r = .08) => mk(`r${w},${h},${d},${r}`, () => {
    const s = new THREE.Shape(), x = w / 2 - r, y = h / 2 - r, c = Math.min(r * 1.2, Math.max(.001, Math.min(x, y)));
    s.moveTo(-x + c, -y); s.lineTo(x - c, -y); s.quadraticCurveTo(x, -y, x, -y + c); s.lineTo(x, y - c); s.quadraticCurveTo(x, y, x - c, y); s.lineTo(-x + c, y); s.quadraticCurveTo(-x, y, -x, y - c); s.lineTo(-x, -y + c); s.quadraticCurveTo(-x, -y, -x + c, -y);
    const g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.001, d - 2 * r), bevelThickness: r, bevelSize: r, bevelSegments: 2, curveSegments: 3 });
    g.translate(0, 0, -(d - 2 * r) / 2); return g;
  });
  const prof = (pts, w, b = .08) => { // side profile, shape x -> front (-z)
    const s = new THREE.Shape(); pts.forEach(([x, y], i) => i ? s.lineTo(x, y) : s.moveTo(x, y)); s.closePath();
    const g = keep(new THREE.ExtrudeGeometry(s, { depth: w - 2 * b, bevelThickness: b, bevelSize: b, bevelSegments: 1, curveSegments: 2 }));
    g.translate(0, 0, -(w - 2 * b) / 2); g.rotateY(Math.PI / 2); return g;
  };

  /* canvas textures */
  function tex(w, h, draw, { repeat = false, srgb = true } = {}) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
    const t = keep(new THREE.CanvasTexture(c)); if (srgb) t.colorSpace = THREE.SRGBColorSpace;
    if (repeat) t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.userData = { c }; return t;
  }
  const SIGNS = [['ข้าวมันไก่', '#FFE9B8', '#c22b1e'], ['นวดเท้า', '#7dffe0', '#0b5547'], ['หมูปิ้ง', '#ffd23e', '#7a1f4d'], ['ก๋วยเตี๋ยว', '#ffffff', '#d4501a'], ['ซักอบรีด', '#bff3ff', '#234a9c'], ['ตัดผม', '#ff9ac0', '#3a1650'], ['ส้มตำแซ่บ', '#d9ff7a', '#1d6b36'], ['ซ่อมทุกอย่าง', '#ffe36b', '#333a52'], ['ร้านยาป้าแจ๋ว', '#ffffff', '#0E8F77'], ['โจ๊กตีสาม', '#ffb05c', '#401b52'], ['ห้ามจอด (จอดกันหมด)', '#ffffff', '#c22b1e'], ['ผัดไทยเจ้าแรก (จริงๆ)', '#FFE9B8', '#F26B1D']];
  const atlas = tex(1024, 1024, (c, W) => {
    c.fillStyle = '#000'; c.fillRect(0, 0, W, W); c.textAlign = 'center'; c.textBaseline = 'middle';
    SIGNS.forEach(([t, f, b], i) => { // 12 signs, 3 x 4 grid in the top half
      const x = i % 3 * 341 + 4, y = (i / 3 | 0) * 128 + 4, w = 333, h = 120;
      c.fillStyle = b; c.fillRect(x, y, w, h); c.strokeStyle = f; c.lineWidth = 6; c.strokeRect(x + 9, y + 9, w - 18, h - 18);
      let z = 64; c.font = `700 ${z}px ${FONT}`; while (c.measureText(t).width > w - 44) c.font = `700 ${z -= 3}px ${FONT}`;
      c.shadowColor = f; c.shadowBlur = 14; c.fillStyle = f; c.fillText(t, x + w / 2, y + h / 2 + 4); c.shadowBlur = 0;
    });
    for (let i = 0; i < 4; i++) { // facades in the lower half
      const x = i * 256, y = 512, base = ['#5d3560', '#3f3a68', '#6b3a4c', '#2f4a5e'][i];
      c.fillStyle = base; c.fillRect(x, y, 256, 512);
      for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) {
        const on = (r * 7 + k * 5 + i * 3) % 5 < 3, wx = x + 22 + k * 76, wy = y + 22 + r * 94;
        c.fillStyle = '#1f1430'; c.fillRect(wx - 5, wy - 5, 70, 70);
        c.fillStyle = on ? ['#ffcf7a', '#ffe9b8', '#ffa35c', '#9fe8ff'][(r + k + i) % 4] : '#2c2347'; c.fillRect(wx, wy, 60, 60);
        c.fillStyle = '#1f1430'; c.fillRect(wx + 28, wy, 4, 60); c.fillRect(wx, wy + 28, 60, 3);
        if (on && (r + k) % 3 === 0) { c.fillStyle = '#7a3b55'; c.beginPath(); c.arc(wx + 17, wy + 44, 9, 0, 7); c.fill(); c.fillRect(wx + 6, wy + 50, 22, 10); }
        c.fillStyle = '#8b6f86'; c.fillRect(wx - 8, wy + 66, 76, 6); if ((r + k * 2 + i) % 4 === 1) { c.fillStyle = '#cfc6d8'; c.fillRect(wx + 8, wy + 72, 36, 16); c.fillStyle = '#6d6380'; c.fillRect(wx + 12, wy + 76, 28, 8); }
      }
    }
  });
  const signUV = i => { const x = i % 3 * 341 + 4, y = (i / 3 | 0) * 128 + 4; return [x / 1024, 1 - (y + 120) / 1024, (x + 333) / 1024, 1 - y / 1024]; };
  const faceUV = i => [i * .25 + .002, .002, i * .25 + .248, .498];

  const mat = {
    vc: keep(new THREE.MeshLambertMaterial({ vertexColors: true })),
    shiny: keep(new THREE.MeshPhongMaterial({ vertexColors: true, shininess: 70, specular: 0x9a7fb0 })),
    glow: keep(new THREE.MeshBasicMaterial({ vertexColors: true })),
    atlas: keep(new THREE.MeshBasicMaterial({ map: atlas, vertexColors: true, side: THREE.DoubleSide })),
  };
  mat.faces = {};
  const FACES = ['smile', 'shock', 'sleepy', 'grin', 'grump', 'cool'];
  for (const f of FACES) mat.faces[f] = keep(new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: tex(128, 128, c => drawFace(c, f)) }));
  function drawFace(c, f) {
    const ink = '#2b1424'; c.lineCap = 'round'; c.strokeStyle = ink; c.fillStyle = ink; c.lineWidth = 5;
    c.fillStyle = 'rgba(255,90,110,.45)'; c.beginPath(); c.ellipse(22, 78, 12, 8, 0, 0, 7); c.ellipse(106, 78, 12, 8, 0, 0, 7); c.fill();
    for (const x of [40, 88]) {
      if (f === 'sleepy') { c.beginPath(); c.arc(x, 52, 11, .2, 2.94); c.stroke(); }
      else if (f === 'grin') { c.beginPath(); c.arc(x, 62, 12, 3.4, 6.0); c.stroke(); }
      else if (f === 'cool') { c.fillStyle = ink; c.beginPath(); c.roundRect(x - 20, 42, 40, 25, 9); c.fill(); c.fillStyle = '#ff7fa8'; c.fillRect(x - 12, 47, 12, 5); c.fillStyle = ink; c.fillRect(52, 46, 24, 6); }
      else { const R = f === 'shock' ? 18 : 13; c.fillStyle = '#fff'; c.beginPath(); c.arc(x, 54, R, 0, 7); c.fill(); c.lineWidth = 4; c.stroke(); c.fillStyle = ink; c.beginPath(); c.arc(x + (f === 'shock' ? 0 : 2), 55, f === 'shock' ? 5 : 8, 0, 7); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - 1, 51, 3, 0, 7); c.fill(); }
    }
    c.lineWidth = 6; c.beginPath();
    if (f === 'grump') { c.moveTo(24, 30); c.lineTo(52, 40); c.moveTo(104, 30); c.lineTo(76, 40); } else if (f === 'shock') { c.moveTo(26, 24); c.lineTo(48, 20); c.moveTo(102, 24); c.lineTo(80, 20); } else if (f !== 'cool') { c.moveTo(28, 34); c.quadraticCurveTo(40, 26, 52, 33); c.moveTo(76, 33); c.quadraticCurveTo(88, 26, 100, 34); }
    c.stroke(); c.lineWidth = 5; c.beginPath();
    if (f === 'shock') { c.fillStyle = '#7a1f3a'; c.ellipse(64, 98, 12, 18, 0, 0, 7); c.fill(); c.stroke(); }
    else if (f === 'grump') { c.arc(64, 108, 14, 3.6, 5.8); c.stroke(); }
    else if (f === 'grin') { c.fillStyle = '#7a1f3a'; c.arc(64, 82, 22, 0, 3.14); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#fff'; c.fillRect(48, 84, 32, 7); }
    else if (f === 'sleepy') { c.ellipse(64, 94, 6, 8, 0, 0, 7); c.stroke(); } else { c.arc(64, 80, 17, .3, 2.8); c.stroke(); }
  }
  const facePatch = keep(new THREE.SphereGeometry(.262, 14, 12, Math.PI * .18, Math.PI * .64, Math.PI * .25, Math.PI * .52)); // faces +z
  const mesh = (g, m) => new THREE.Mesh(g, m);

  /* cars: rear faces +z, so we ride behind a sea of brake lights */
  function wheels(m, z1, z2, x, r = .33) { for (const z of [z1, z2]) for (const s of [-1, 1]) { m.add(cyl(r, r, .22, 11), PAL.dark, { p: [s * x, r, z], r: [0, 0, 1.5708] }); m.add(cyl(r * .5, r * .5, .24, 6), '#b9b3c6', { p: [s * x, r, z], r: [0, 0, 1.5708] }); } }
  function tail(y, x, z, w = .34, h = .2) { const g = M(); for (const s of [-1, 1]) g.add(rbox(w, h, .08, .03), '#ff1e1e', { p: [s * x, y, z] }).add(box(w * .35, h * .6, .03), '#ffb27a', { p: [s * (x - w * .12), y, z + .05] }); return g; }
  function sedan(two) {
    const m = M(), B = two ? '#ffd21f' : '#ffffff', D = two ? '#12964a' : '#ffffff';
    m.add(prof([[-2.05, .34], [-2.1, .74], [-1.95, .94], [.95, .92], [1.95, .76], [2.1, .58], [2.05, .34]], 1.78, .09), D);
    m.add(prof([[-1.55, .9], [-1.05, 1.36], [.3, 1.36], [1.05, .9]], 1.5, .07), PAL.glass);
    m.add(rbox(1.38, .09, 1.42, .04), B, { p: [0, 1.43, .38] });
    for (const s of [-1, 1]) m.add(box(.1, .62, .12), B, { p: [s * .69, 1.17, 1.32], r: [-.83, 0, 0] }).add(box(.08, .5, .1), B, { p: [s * .73, 1.17, .3] }).add(rbox(.16, .14, .1, .03), B, { p: [s * 1.0, 1.0, -.72] });
    m.add(rbox(1.8, .2, .18, .06), '#3b3348', { p: [0, .42, 2.12] }).add(box(.5, .15, .02), PAL.cream, { p: [0, .66, 2.2] }).add(box(1.0, .05, .03), PAL.chrome, { p: [0, .86, 2.1] });
    m.add(sph(.15, 8), '#3a2338', { p: [-.34, 1.16, .5] }).add(sph(.15, 8), '#51304a', { p: [.34, 1.12, .55] });
    wheels(m, -1.3, 1.3, .82); return m;
  }
  const CARS = {
    sedan: { len: 4.3, body: () => sedan(false), light: () => tail(.74, .66, 2.16) },
    taxi: { len: 4.3, body: () => sedan(false), light: () => tail(.74, .66, 2.16).add(rbox(.6, .2, .2, .05), '#ffe36b', { p: [0, 1.58, .1] }).add(box(.36, .05, .22), '#c22b1e', { p: [0, 1.58, .1] }) },
    taxi2: { len: 4.3, baked: true, body: () => sedan(true), light: () => tail(.74, .66, 2.16).add(rbox(.6, .2, .2, .05), '#ffe36b', { p: [0, 1.58, .1] }).add(box(.36, .05, .22), '#c22b1e', { p: [0, 1.58, .1] }) },
    van: { len: 4.7, body: () => {
      const m = M().add(prof([[-2.2, .36], [-2.25, 1.2], [-2.1, 2.0], [1.2, 2.0], [2.05, 1.15], [2.25, .9], [2.2, .36]], 1.85, .1), '#ffffff');
      m.add(rbox(1.5, .62, .06, .03), PAL.glass, { p: [0, 1.52, 2.24], r: [-.12, 0, 0] }); for (const s of [-1, 1]) m.add(box(.04, .55, 2.7), PAL.glass, { p: [s * .92, 1.5, .4] }).add(rbox(.2, .3, .1, .03), PAL.dark, { p: [s * 1.06, 1.3, -1.5] });
      m.add(box(.5, .15, .02), PAL.cream, { p: [0, .7, 2.32] }).add(rbox(1.85, .22, .16, .06), '#3b3348', { p: [0, .44, 2.27] }); wheels(m, -1.45, 1.45, .84, .35); return m; }, light: () => tail(1.0, .78, 2.3, .16, .44) },
    pickup: { len: 4.7, body: () => {
      const m = M().add(prof([[-2.2, .45], [-2.2, 1.0], [.3, 1.0], [1.4, .98], [2.2, .85], [2.2, .45]], 1.78, .07), '#ffffff').add(prof([[-.25, 1.0], [-.1, 1.62], [.7, 1.62], [1.3, 1.0]], 1.5, .06), PAL.glass).add(rbox(1.42, .09, .86, .04), '#ffffff', { p: [0, 1.67, -.3] });
      const g = ['#a7c23a', '#c7b23a', '#89a93a']; for (let i = 0; i < 17; i++) { const a = i % 4 - 1.5, b = (i / 4 | 0); m.add(sph(.25, 5), g[i % 3], { p: [a * .4 + (b % 2) * .12, 1.12 + (i > 11 ? .33 : 0) + (i % 3) * .04, .55 + b % 3 * .46], s: [1, .9, 1.15], r: [i, i * 2, 0] }); } // durians
      m.add(box(.5, .15, .02), PAL.cream, { p: [0, .62, 2.3] }).add(rbox(1.8, .16, .16, .05), PAL.chrome, { p: [0, .45, 2.26] }); wheels(m, -1.4, 1.4, .82, .38); return m; }, light: () => tail(.82, .74, 2.28, .18, .28) },
    tuk: { len: 3, baked: true, body: () => tuk(), light: () => tail(.62, .5, 1.42, .2, .16).add(rbox(.7, .16, .05, .02), '#ffe36b', { p: [0, 1.84, 1.3] }).add(box(.05, .05, 2.0), '#57e0ff', { p: [.62, 1.78, .25] }).add(box(.05, .05, 2.0), '#ff7fa8', { p: [-.62, 1.78, .25] }) },
    song: { len: 4.7, baked: true, body: () => {
      const m = M().add(prof([[-2.2, .45], [-2.2, .95], [1.3, .95], [2.2, .85], [2.2, .45]], 1.8, .07), '#c9262f').add(prof([[.1, .95], [.2, 1.55], [.9, 1.55], [1.4, .95]], 1.5, .06), PAL.glass).add(rbox(1.75, .12, 3.0, .05), '#e8443f', { p: [0, 2.02, .6] }).add(box(1.7, .16, .05), PAL.cream, { p: [0, 1.88, 2.1] });
      for (const s of [-1, 1]) for (const z of [-.6, .7, 2.0]) m.add(box(.06, 1.05, .06), PAL.chrome, { p: [s * .8, 1.45, z] });
      for (const s of [-1, 1]) for (const z of [.2, .95, 1.6]) { m.add(cap(.17, .28), ['#ff7fa8', '#57a7ff', '#ffd23e', '#7bdc9a'][(z * 3 + s + 2 | 0) % 4], { p: [s * .5, 1.2, z] }).add(sph(.17, 8), PAL.skin, { p: [s * .5, 1.6, z] }).add(sph(.175, 8), '#2a1830', { p: [s * .5, 1.64, z - .03], s: [1, .9, 1] }); }
      wheels(m, -1.4, 1.4, .82, .38); return m; }, light: () => tail(.72, .74, 2.28, .2, .2) },
  };
  function tuk() {
    const m = M().add(prof([[-1.35, .35], [-1.35, .95], [-.2, .95], [-.1, .5], [.6, .5], [.8, .95], [1.15, .8], [1.3, .35]], 1.25, .06), '#1f6fd1').add(rbox(1.35, .1, 2.35, .05), '#ffd23e', { p: [0, 1.94, .2] }).add(rbox(1.3, .12, .12, .04), '#c22b1e', { p: [0, 1.84, 1.33] });
    for (const s of [-1, 1]) { m.add(cyl(.03, .03, 1.05, 6), PAL.chrome, { p: [s * .58, 1.4, 1.25] }).add(cyl(.03, .03, 1.15, 6), PAL.chrome, { p: [s * .5, 1.36, -.75], r: [.12, 0, 0] }).add(cyl(.28, .28, .16, 12), PAL.dark, { p: [s * .55, .28, .9], r: [0, 0, 1.5708] }); }
    m.add(rbox(1.1, .5, .16, .06), '#ff7fa8', { p: [0, 1.18, 1.1] }).add(cyl(.28, .28, .14, 12), PAL.dark, { p: [0, .28, -1.1], r: [0, 0, 1.5708] }).add(cap(.19, .3), '#FFE9B8', { p: [0, 1.05, -.2] }).add(sph(.2, 10), PAL.skin, { p: [0, 1.5, -.2] }).add(cyl(.24, .3, .1, 10), '#8a5a2c', { p: [0, 1.66, -.2] });
    return m;
  }

  /* people: body + face + one arm */
  function person({ shirt = '#57a7ff', pants = '#31406b', skin = PAL.skin, hair = '#24152b', face = 'smile', extra, armProp, scale = 1 }) {
    const b = M(); for (const s of [-1, 1]) b.add(cap(.085, .46), pants, { p: [s * .12, .36, 0] }).add(rbox(.16, .1, .28, .04), '#ff7fa8', { p: [s * .12, .05, .05] });
    b.add(rbox(.5, .58, .3, .12), shirt, { p: [0, .93, 0] }).add(cap(.07, .34), shirt, { p: [-.31, .95, .04], r: [0, 0, -.28] }).add(sph(.085, 8), skin, { p: [-.37, .7, .08] });
    b.add(sph(.25, 16), skin, { p: [0, 1.43, 0], s: [1, .98, .96] }); if (hair) b.add(sph(.262, 14), hair, { p: [0, 1.5, -.05], s: [1.02, .88, 1] }); for (const s of [-1, 1]) b.add(sph(.06, 7), skin, { p: [s * .25, 1.42, 0] });
    extra?.(b);
    const g = new THREE.Group(); g.add(mesh(b.build(), mat.vc));
    const f = mesh(facePatch, mat.faces[face]); f.position.set(0, 1.42, 0); f.rotation.y = 0; f.renderOrder = 2; g.add(f);
    const a = M().add(cap(.07, .34), shirt, { p: [0, -.2, 0] }).add(sph(.09, 8), skin, { p: [0, -.46, 0] }); armProp?.(a);
    const arm = mesh(a.build(), mat.vc); arm.position.set(.3, 1.14, .04); g.add(arm); g.scale.setScalar(scale);
    g.userData = { face: f, arm, setFace(n) { f.material = mat.faces[n]; } }; return g;
  }
  const helmet = (b, c, y = 1.46) => b.add(sph(.31, 16), c, { p: [0, y + .05, -.02], s: [1, .95, 1.02] }).add(sph(.1, 8), PAL.cream, { p: [0, y + .3, .06], s: [1.6, .35, 1.2] });

  /* scooter seen from the front (wrong-way) : front faces +z */
  function scooter() {
    const m = M().add(rbox(.34, .5, .5, .1), PAL.jade, { p: [0, .62, .3] }).add(rbox(.3, .22, .9, .1), PAL.jade, { p: [0, .62, -.4] }).add(cyl(.02, .02, .6, 6), PAL.chrome, { p: [0, 1.02, .35], r: [0, 0, 1.57] });
    for (const z of [.62, -.62]) m.add(tor(.22, .07), PAL.dark, { p: [0, .28, z], r: [0, 1.5708, 0] });
    for (const s of [-1, 1]) m.add(cyl(.012, .012, .26, 5), PAL.chrome, { p: [s * .25, 1.14, .35], r: [0, 0, -s * .3] }).add(rbox(.16, .1, .04, .02), PAL.glass, { p: [s * .3, 1.28, .35] });
    const g = new THREE.Group(); g.add(mesh(m.build(), mat.vc));
    const l = mesh(M().add(sph(.12, 10), '#fff6cf', { p: [0, .82, .55] }).build(), mat.glow); g.add(l);
    const p = person({ shirt: '#ffd23e', face: 'grin', hair: null, extra: b => helmet(b, '#ff7fa8') }); p.position.set(0, .22, -.25); p.scale.setScalar(.9); g.add(p); g.userData.p = p; return g;
  }

  function dispose() { for (const o of trash) o.dispose?.(); trash.length = 0; }
  return { M, box, cyl, sph, cap, tor, cone, quad, rbox, prof, tex, mat, mesh, atlas, signUV, faceUV, CARS, tuk, person, helmet, scooter, keep, dispose, FONT };
}
