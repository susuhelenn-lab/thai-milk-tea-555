// World: renderer, lights, public API used by the engine (see docs/CONTRACT.md).
import { THREE, PAL, Batch, createAtlas, shared, uber, mat, rbox, cap, cone, tor, sph, cyl } from './world-kit.js';
import { buildStall } from './world-stall.js';
import { buildStreet } from './world-street.js';
import { buildCup, aimPour } from './world-cup.js';
import { buildFx } from './world-fx.js';

const POUR = { tea: '#c4480f', green: '#4b9a34', coffee: '#3a1a0e', sala: '#e8183f', milk: '#fff6e6', lime: '#cfe86a', soda: '#c8f0ff' };
const NIGHT = [ // sky top, mid, low, hemisphere sky, ground, fog
  ['#1a0d33', '#4a2160', '#a8447a', '#8a6ac0', '#6a3a3a', '#4a2358'], ['#0f1230', '#2a2a58', '#5a3f7a', '#6f80c0', '#3a3550', '#2c2650'], ['#1c1050', '#6a2488', '#f0609a', '#a880e0', '#7a4a4a', '#6a2c78'],
];

export function createWorld(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
  renderer.toneMapping = THREE.NeutralToneMapping; renderer.toneMappingExposure = 1.08;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFSoftShadowMap; renderer.shadowMap.autoUpdate = false;
  const scene = new THREE.Scene(); scene.fog = new THREE.FogExp2('#4a2358', .021);
  const camera = new THREE.PerspectiveCamera(62, 1, .05, 120); camera.rotation.order = 'YXZ'; camera.position.set(0, 1.6, 0); camera.rotation.x = -.12; scene.add(camera);

  // soft studio reflections: warm bulbs + neon strips, baked once
  const envS = new THREE.Scene(); envS.background = new THREE.Color('#3a2050');
  const panel = (c, k, x, y, z, w, h) => { const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ color: new THREE.Color(c).multiplyScalar(k), side: THREE.DoubleSide })); m.position.set(x, y, z); m.lookAt(0, 0, 0); envS.add(m); };
  panel('#ffdfa8', 7, 0, 4, -1, 3, 1.2); panel('#ffdfa8', 5, 2, 3, 3, 1.5, 1.5); panel('#ff6aa8', 3, -5, 1, -2, 1, 4); panel('#3cf0d0', 2.5, 5, 1.5, -2, 1, 3); panel('#ff9a4c', 1.6, 0, .5, 5, 6, 2); panel('#6a3a50', 1, 0, -4, 0, 12, 12);
  const pm = new THREE.PMREMGenerator(renderer); scene.environment = pm.fromScene(envS, .03).texture; pm.dispose(); envS.traverse(o => { o.geometry?.dispose(); o.material?.dispose(); });

  // lights: 1 shadow light + hemisphere + 3 coloured points
  const hemi = new THREE.HemisphereLight('#8a6ac0', '#6a3a3a', 1.5), key = new THREE.DirectionalLight('#ffe2b4', 2.1);
  key.position.set(1.6, 4.2, 3.2); key.target.position.set(0, .8, -2.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); Object.assign(key.shadow.camera, { left: -4.5, right: 4.5, top: 3.6, bottom: -4.5, near: .5, far: 14 }); key.shadow.bias = -.0006; key.shadow.normalBias = .025; key.shadow.radius = 4;
  const bulb = new THREE.PointLight('#ffc680', 5, 8, 1.8), pink = new THREE.PointLight('#ff5fa2', 16, 14, 1.8), teal = new THREE.PointLight('#3cf0d0', 12, 14, 1.8);
  bulb.position.set(0, 2.3, .4); pink.position.set(-3.4, 3.4, -6.2); teal.position.set(3.6, 3.4, -6.8);
  scene.add(hemi, key, key.target, bulb, pink, teal);

  const atlas = createAtlas(renderer), stall = buildStall(scene, atlas), street = buildStreet(scene, atlas, stall.halos), fx = buildFx(scene, camera, renderer);
  const stations = stall.stations; stations.shrine = street.shrine;
  for (const id of ['tea', 'coffee']) street.smoke.push([new THREE.Vector3(...stations[id].object.position).add(new THREE.Vector3(0, .42, 0)), .28, 5]);
  fx.addSteam(street.smoke); fx.addHalos(stall.halos);
  const cup = buildCup(camera, atlas, fx, stall.jug);
  cup.pourS.onBeforeRender = () => { aimPour(cup, camera); cup.pourS.material.uniformsNeedUpdate = true; };
  if (document.fonts?.load) Promise.all([document.fonts.load('700 40px Mitr', 'ชา555'), document.fonts.load('700 40px "Chiron GoRound TC"', '泰奶')]).then(r => { if (r.some(a => a.length)) { atlas.repaint(); street.paintNeon(); fx.redraw(); } }).catch(() => { });

  // pointing arrow + slipper
  const solid = uber(atlas), ab = new Batch(atlas); ab.add(cone(.05, .08, 16), '#ffd23e', mat(0, .04, 0, Math.PI), { pbr: [0, .3, .7, 0], grad: 0 }).add(cyl(.02, .02, .06, 12), '#ffd23e', mat(0, .1, 0), { pbr: [0, .3, .7, 0], grad: 0 });
  const arrow = ab.mesh(solid); arrow.visible = false; scene.add(arrow);
  const slb = new Batch(atlas); slb.add(rbox(.1, .026, .25, .013), '#2f7fd6', mat()).add(rbox(.092, .012, .24, .006), '#ffe9b8', mat(0, .016, 0)); for (const s of [-1, 1]) slb.add(cap(.009, .08), PAL.red, mat(s * .024, .04, .03, 1.0, s * -.55, 0));
  const slipper = slb.mesh(solid, true); slipper.visible = false; scene.add(slipper); let slip = null;

  let hi = null, pw = 1, pwT = 1, weather = 'clear', night = 0, shk = 0, flash = 0, nextFlash = 6, fwT = 2, jetT = 0, slow = 0, frames = 0, last = 0, ratioCap = innerWidth * innerHeight > 5e5 ? 1.25 : 1.6, sf = 0;
  const off = new THREE.Vector3(), ray = new THREE.Raycaster(), nd = new THREE.Vector2(), v = new THREE.Vector3(), v2 = new THREE.Vector3(), b3 = new THREE.Box3(), size = new THREE.Vector2();
  const slots = [-.88, 0, .88].map(x => new THREE.Vector3(x, 0, -2.1));

  const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
  const api = {
    THREE, scene, camera, renderer, stations, slots,
    queueSpot(i) { return new THREE.Vector3([.35, -.4, .55, -.6, .3, -.35][i % 6] * (1 + (i % 3) * .3), 0, Math.max(-9, -3.35 - i * .95)); },
    pick(x, y, only) {
      camera.updateMatrixWorld(); ray.setFromCamera(nd.set(x, y), camera); let best = null, bs = 1e9;
      for (const id in stations) { if (only && !only.includes(id)) continue; const s = stations[id]; b3.copy(s.box).expandByScalar(only ? .07 : .025); if (!ray.ray.intersectBox(b3, v)) continue; b3.getCenter(v); b3.getSize(v2); const sc = ray.ray.distanceToPoint(v) / (v2.length() * .5); if (sc < bs) { bs = sc; best = id; } }
      return best;
    },
    highlight(id) { hi = id && stations[id] ? id : null; },
    pulse(id) { const s = stations[id]; if (s) s.press = 1; },
    setCup: c => cup.set(c),
    setPull: (on, ph = 0) => cup.setPull(on, ph),
    pour(id) { const s = id && stations[id]; cup.pour(s ? (s.tap || s.look) : null, POUR[id] || '#ffffff'); },
    setNight(n) {
      night = Math.max(0, Math.min(2, n | 0)); const p = NIGHT[night]; street.skyU.top.value.set(p[0]); street.skyU.mid.value.set(p[1]); street.skyU.low.value.set(p[2]); hemi.color.set(p[3]); hemi.groundColor.set(p[4]); scene.fog.color.set(p[5]); street.skyU.uStars.value = night === 1 ? 0 : 1;
    },
    setWeather(w) {
      weather = w; const wet = w === 'rain', sk = w === 'songkran'; street.rain.visible = wet; street.ripples.visible = wet || sk; street.songkran.visible = sk; street.mirror.visible = wet || sk;
      const gm = street.ground.material; gm.opacity = wet ? .48 : sk ? .72 : 1; gm.roughness = wet ? .2 : sk ? .4 : .95; gm.color.set(wet ? '#a8a4c8' : sk ? '#d8c8e0' : '#ffffff'); scene.fog.density = wet ? .032 : .021; if (wet) street.skyU.uStars.value = 0;
    },
    setPower(b) { pwT = b ? 1 : 0; },
    setShrine(f) { street.shrine.full.visible = !!f; street.shrine.empty.visible = !f; if (f) street.shrine.press = 1; },
    splash() { camera.getWorldDirection(v); v.y = 0; v.normalize(); fx.splash(v, camera.position); },
    throwSlipper(cb) { camera.updateMatrixWorld(); slip = { t: 0, cb, a: camera.localToWorld(new THREE.Vector3(.25, -.3, -.5)), b: new THREE.Vector3(1.15, 1.0, 1.95) }; slipper.visible = true; },
    burst: (k, p) => fx.burst(k, p || new THREE.Vector3(0, 1.5, -2)),
    shake(a) { if (calm) return; shk = Math.min(1, Math.max(shk, a)); },
    update(dt, time) {
      dt = Math.min(dt, .05); shared.uTime.value = time;
      // power, with a stutter as it comes back
      pw += (pwT - pw) * Math.min(1, dt * (pwT ? 4 : 14)); const flick = !calm && pwT && pw < .93 ? (Math.sin(time * 70) > -.1 ? 1 : .25) : 1, p = pw * flick; shared.uPower.value = p; shared.uAmb.value = .36 + .64 * p + flash * .3;
      if (weather === 'rain' && !calm) { nextFlash -= dt; if (nextFlash < 0) { flash = 1; nextFlash = 7 + Math.random() * 9; } } flash *= Math.exp(-dt * 5); street.skyU.uFlash.value = flash * .8;
      hemi.intensity = .95 + .75 * p + flash * 1.6; key.intensity = .72 + 1.12 * p; key.color.set(p > .4 ? '#ffe2b4' : '#9fb4ff'); bulb.intensity = 4.2 * p; pink.intensity = 16 * p; teal.intensity = 12 * p; scene.environmentIntensity = .12 + .62 * p;
      // stations: glow, hover bounce, squash on press
      for (const id in stations) { const s = stations[id]; s.hold += ((hi === id ? 1 : 0) - s.hold) * Math.min(1, dt * 10); s.press = Math.max(0, s.press - dt * 3.2); if (!s.mesh) continue; const q = s.press, sq = q > 0 ? Math.sin(q * 9.5) * q * .2 : 0, bo = s.hold * Math.abs(Math.sin(time * 4.2)) * .05; s.glow.value = s.hold * (.22 + .18 * Math.sin(time * 6)) + q * .35; const k = id === 'shrine' ? .25 : 1; s.mesh.scale.set(1 + (sq - bo * .4) * k, 1 + (-sq + bo) * k, 1 + (sq - bo * .4) * k); s.mesh.rotation.z = Math.sin(q * 14) * q * .05 * k; }
      arrow.visible = !!hi; if (hi) { const l = stations[hi].label; arrow.position.set(l.x * .97, l.y + .04 + Math.abs(Math.sin(time * 4.2)) * .05, l.z * .97); arrow.rotation.y = time * 3; arrow.scale.setScalar(hi === 'bank' || hi === 'shrine' ? 1.5 : 1); }
      stall.signMesh.rotation.x = Math.sin(time * 1.3) * .03; stall.signMesh.rotation.z = Math.sin(time * .9) * .012;
      street.update(dt, time);
      // camera shake as an offset so the engine stays in charge of yaw/pitch
      camera.position.sub(off); shk = Math.max(0, shk - dt * 1.5); const am = shk * shk; off.set(Math.sin(time * 47) * .05 * am, Math.sin(time * 53 + 1) * .05 * am, 0); camera.position.add(off); camera.rotation.z = Math.sin(time * 41) * .035 * am;
      if (slip) { slip.t += dt / .5; const t = slip.t; if (t < 1) { slipper.position.lerpVectors(slip.a, slip.b, t); slipper.position.y += Math.sin(t * Math.PI) * .55; slipper.rotation.set(t * 15, t * 4, t * 2); } else { if (slip.cb) { const f = slip.cb; slip.cb = null; fx.burst('star', slip.b); f(); } const k = (t - 1) * .5; slipper.position.set(slip.b.x - k * 1.5, Math.max(.12, slip.b.y + k * 2.6 - k * k * 7), slip.b.z - k * 1.2); slipper.rotation.x += dt * 9 * (slipper.position.y > .13 ? 1 : 0); if (t > 4) { slip = null; slipper.visible = false; } } }
      if (weather === 'songkran') { jetT += dt; const ph = jetT % 5; if (ph < .9) fx.jet(v.set(-3.2, 1.2, -5.2), 1); else if (ph > 2.4 && ph < 3.3) fx.jet(v.set(3.2, 1.2, -6.4), -1); fwT -= dt; if (fwT < 0) { fx.firework(); fwT = 1.6 + Math.random() * 2.6; } }
      fx.resize(renderer.getDrawingBufferSize(size).y, camera.fov); fx.update(dt); cup.update(dt, time);
      // adaptive resolution for slow phones
      const now = performance.now(), ft = now - last; last = now; if (ft < 400) { frames++; if (ft > 21) slow++; if (frames >= 45) { if (slow > 24 && ratioCap > .75) { ratioCap = Math.max(.75, ratioCap - .25); api.resize(); } frames = slow = 0; } }
      if (sf++ % 3 === 0) renderer.shadowMap.needsUpdate = true;
    },
    resize() { const w = innerWidth || canvas.clientWidth || 1, h = innerHeight || canvas.clientHeight || 1; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, ratioCap)); renderer.setSize(w, h, false); canvas.style.width = '100%'; canvas.style.height = '100%'; camera.aspect = w / h; camera.updateProjectionMatrix(); },
  };
  api.setNight(0); api.setWeather('clear'); api.setShrine(true); api.resize();
  return api;
}
